import type {
  CefrLevel,
  CurriculumBundle,
  EnergyMode,
  ErrorRecord,
  GrammarConcept,
  GrammarExercise,
  GrammarMasteryRecord,
  LearnerProfile,
  LearningEvent,
  Lexeme,
  ListeningActivity,
  ReadingPassage,
  SessionDurationOption,
  SkillEstimate,
  TopicDomain,
  VocabCardRecord,
  VocabFacet,
} from '../types/domain';
import { estimateRetrievability, selectTriagedDueCards } from './fsrs';

export type PlannedExerciseKind =
  | 'vocab_review'
  | 'grammar_drill'
  | 'reading_listening'
  | 'listening_activity'
  | 'conversation_prompt';

export interface PlannedExercise {
  id: string;
  kind: PlannedExerciseKind;
  title: string;
  cefr: string;
  estimatedMinutes: number;
  categoryBucket: 'maintenance' | 'recovery' | 'new_material';
  selectionReason: string;
  lexemeId?: string;
  vocabCardId?: string;
  vocabFacet?: VocabFacet;
  conceptId?: string;
  grammarExerciseId?: string;
  exerciseKind?: GrammarExercise['kind'];
  gradingStrategy?: GrammarExercise['gradingStrategy'];
  passageId?: string;
  listeningActivityId?: string;
  scenarioId?: string;
  topics?: TopicDomain[];
}

export interface AdaptiveSessionPlan {
  durationMinutes: SessionDurationOption;
  energy: EnergyMode;
  totalEstimatedMinutes: number;
  totalDueVocab: number;
  deferredDueVocab: number;
  summaryRationale: string;
  selectionSeed: string;
  items: PlannedExercise[];
}

interface ItemExposureStats {
  count: number;
  lastSeenMs: number;
  lastCorrect: boolean | null;
  incorrectCount: number;
  verifiedMissCount: number;
}

const CEFR_LOGIT: Record<CefrLevel, number> = {
  A1: -1.45,
  A2: -0.9,
  B1: 0.0,
  B2: 0.85,
  C1: 1.6,
};

const MS_PER_DAY = 86_400_000;

/**
 * Deterministic 32-bit FNV-1a hash mapped to [0, 1) for reproducible tie-breaking.
 */
export function seededUnit(seed: string, key: string): number {
  let h = 2166136261;
  const input = `${seed}::${key}`;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

function durationItemBudget(duration: SessionDurationOption, energy: EnergyMode): number {
  const baseByDuration: Record<SessionDurationOption, number> = {
    3: 3,
    5: 5,
    10: 8,
    15: 11,
    20: 14,
    30: 18,
    0: 16,
  };
  const energyMultiplier = energy === 'low' ? 0.75 : energy === 'intensive' ? 1.25 : 1.0;
  return Math.max(2, Math.round(baseByDuration[duration] * energyMultiplier));
}

function dueCapForSession(duration: SessionDurationOption, energy: EnergyMode): number {
  const raw =
    duration === 3
      ? 2
      : duration === 5
        ? 3
        : duration === 10
          ? 5
          : duration === 15
            ? 7
            : duration === 20
              ? 9
              : 12;
  if (energy === 'low') return Math.max(2, Math.floor(raw * 0.7));
  if (energy === 'intensive') return Math.min(18, Math.ceil(raw * 1.25));
  return raw;
}

function canonicalItemKey(itemId: string): string {
  // Strip activity sub-suffixes like ":comp", ":dictation", ":shadowing", ":oral-summary", ":turn-2"
  return itemId
    .replace(/^plan-(?:gram|read|list|conv|vocab|seed)-/, '')
    .replace(/:(?:comp|dictation|shadowing|oral-summary|summary|turn-\d+)$/, '');
}

function buildExposureIndex(events: LearningEvent[]): {
  byItem: Map<string, ItemExposureStats>;
  byConcept: Map<string, ItemExposureStats>;
  recentTopics: string[];
  recentListeningFormats: string[];
  recentScenarioModes: string[];
  recentGrammarKinds: string[];
} {
  const byItem = new Map<string, ItemExposureStats>();
  const byConcept = new Map<string, ItemExposureStats>();

  // Sort ascending so lastSeenMs and lastCorrect reflect chronological order
  const ordered = [...events].sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const updateMap = (map: Map<string, ItemExposureStats>, key: string, ev: LearningEvent) => {
    const ms = new Date(ev.timestamp).getTime();
    const prev = map.get(key) ?? {
      count: 0,
      lastSeenMs: -Infinity,
      lastCorrect: null,
      incorrectCount: 0,
      verifiedMissCount: 0,
    };
    const isVerifiedMiss = ev.evidenceType === 'verified_response' && ev.verifiedCorrect === false;
    map.set(key, {
      count: prev.count + 1,
      lastSeenMs: Math.max(prev.lastSeenMs, ms),
      lastCorrect: ev.verifiedCorrect !== undefined ? ev.verifiedCorrect : ev.correct,
      incorrectCount: prev.incorrectCount + (ev.correct ? 0 : 1),
      verifiedMissCount: prev.verifiedMissCount + (isVerifiedMiss ? 1 : 0),
    });
  };

  const recentTopics: string[] = [];
  const recentListeningFormats: string[] = [];
  const recentScenarioModes: string[] = [];
  const recentGrammarKinds: string[] = [];

  for (const ev of ordered) {
    if (ev.itemId) {
      updateMap(byItem, ev.itemId, ev);
      const canonical = canonicalItemKey(ev.itemId);
      if (canonical !== ev.itemId) {
        updateMap(byItem, canonical, ev);
      }
    }
    if (ev.conceptId) {
      updateMap(byConcept, ev.conceptId, ev);
    }
    if (typeof ev.metadata?.topic === 'string') {
      recentTopics.push(ev.metadata.topic);
    }
    if (typeof ev.metadata?.format === 'string') {
      recentListeningFormats.push(ev.metadata.format);
    }
    if (typeof ev.metadata?.scenarioMode === 'string') {
      recentScenarioModes.push(ev.metadata.scenarioMode);
    }
    if (typeof ev.metadata?.exerciseKind === 'string') {
      recentGrammarKinds.push(ev.metadata.exerciseKind);
    }
  }

  return {
    byItem,
    byConcept,
    recentTopics: recentTopics.slice(-6),
    recentListeningFormats: recentListeningFormats.slice(-4),
    recentScenarioModes: recentScenarioModes.slice(-4),
    recentGrammarKinds: recentGrammarKinds.slice(-6),
  };
}

function targetThetaForSkill(
  skillEstimates: SkillEstimate[],
  skill: SkillEstimate['skill'],
  energy: EnergyMode,
  isRusty: boolean,
): number {
  const est = skillEstimates.find((s) => s.skill === skill);
  const base = est && est.verifiedSampleSize > 0 ? est.theta : 0.0; // default B1
  if (isRusty) return Math.max(-1.2, base - 0.35);
  if (energy === 'low') return Math.max(-1.2, base - 0.25);
  if (energy === 'intensive') return Math.min(1.7, base + 0.3);
  return Math.min(1.6, base + 0.1);
}

function proficiencyFit(cefr: CefrLevel, targetTheta: number): number {
  const diff = Math.abs(CEFR_LOGIT[cefr] - targetTheta);
  return Math.exp(-diff * 0.85);
}

function daysSince(stats: ItemExposureStats | undefined, nowMs: number): number {
  if (!stats || !Number.isFinite(stats.lastSeenMs)) return Infinity;
  return Math.max(0, (nowMs - stats.lastSeenMs) / MS_PER_DAY);
}

export function buildAdaptiveSessionPlan(params: {
  profile: LearnerProfile;
  curriculum: CurriculumBundle;
  allLexemes: Lexeme[];
  vocabCards: VocabCardRecord[];
  grammarMastery: GrammarMasteryRecord[];
  recentErrors: ErrorRecord[];
  skillEstimates: SkillEstimate[];
  daysInactive: number;
  learningEvents?: LearningEvent[];
  durationMinutes?: SessionDurationOption;
  energy?: EnergyMode;
  now?: Date;
  seed?: string;
}): AdaptiveSessionPlan {
  const now = params.now ?? new Date();
  const nowMs = now.getTime();
  const duration = params.durationMinutes ?? params.profile.defaultDurationMinutes;
  const energy = params.energy ?? params.profile.defaultEnergy;
  const isRusty = params.daysInactive >= params.profile.inactivityThresholdDays;
  const totalBudget = durationItemBudget(duration, energy);
  const vocabCap = dueCapForSession(duration, energy);
  const events = params.learningEvents ?? [];
  const dayKey = now.toISOString().slice(0, 10);
  const selectionSeed =
    params.seed ?? `${params.profile.id}:${dayKey}:${events.length}:${duration}:${energy}`;

  const exposure = buildExposureIndex(events);
  const interestSet = new Set(params.profile.interests);
  const lexemeMap = new Map(params.allLexemes.map((l) => [l.id, l]));
  const items: PlannedExercise[] = [];

  // --------------------------------------------------------------------------
  // 1. VOCABULARY: Intentional FSRS Due Reviews + Exposure-Aware New Lexemes
  // --------------------------------------------------------------------------
  const grammarQuota =
    energy === 'low' ? 1 : duration <= 5 ? 1 : duration <= 15 ? 2 : duration <= 20 ? 3 : 4;
  const expectedLongerSlots =
    (duration === 0 || duration >= 5 ? (duration === 0 || duration >= 15 ? 2 : 1) : 0) +
    ((duration === 0 || duration >= 10) && energy !== 'low' ? 1 : 0);
  const effectiveVocabCap = Math.max(
    1,
    Math.min(vocabCap, totalBudget - grammarQuota - expectedLongerSlots),
  );

  const trackedLexemeIds = new Set(params.vocabCards.map((c) => c.lexemeId));
  const preliminaryTriage = selectTriagedDueCards(params.vocabCards, effectiveVocabCap, now);
  const backlogHeavy = isRusty || preliminaryTriage.totalDue > effectiveVocabCap * 2;
  const reservedNewLexemes =
    backlogHeavy || effectiveVocabCap <= 2
      ? 0
      : energy === 'low'
        ? 1
        : duration >= 20 || duration === 0
          ? 2
          : 1;
  const dueAllowance = Math.max(1, effectiveVocabCap - reservedNewLexemes);
  const triage = selectTriagedDueCards(params.vocabCards, dueAllowance, now);
  const selectedLexemesInSession = new Set<string>();

  for (const card of triage.selected) {
    const lex = lexemeMap.get(card.lexemeId);
    if (!lex) continue;
    selectedLexemesInSession.add(lex.id);
    const r = estimateRetrievability(card, now);
    const rPct = Math.round(r * 100);
    const reason =
      card.reps === 0
        ? `New ${card.facet} item aligned with your ${lex.topics[0]?.replace('_', ' ') ?? 'core'} focus.`
        : `Estimated retrievability is ${rPct}% on ${card.facet} (stability ${card.stability.toFixed(1)}d) — scheduled near the FSRS sweet spot.`;

    items.push({
      id: `plan-vocab-${card.id}`,
      kind: 'vocab_review',
      title: `${lex.lemma} (${card.facet})`,
      cefr: lex.cefr,
      estimatedMinutes: 0.75,
      categoryBucket: card.reps > 0 ? 'maintenance' : 'new_material',
      selectionReason: reason,
      lexemeId: lex.id,
      vocabCardId: card.id,
      vocabFacet: card.facet,
      topics: lex.topics,
    });
  }

  // Introduce unseen lexemes alongside due reviews (unless backlog is heavy or rusty)
  // so learners steadily acquire new words from the 500-lemma bank!
  const remainingVocabRoom = Math.max(0, effectiveVocabCap - items.length);
  const targetNewLexemes = backlogHeavy
    ? 0
    : energy === 'low'
      ? 1
      : duration <= 5
        ? 1
        : duration <= 15
          ? 2
          : 3;
  const newVocabNeeded =
    items.length === 0
      ? Math.min(effectiveVocabCap, Math.max(2, targetNewLexemes || 2))
      : Math.min(remainingVocabRoom, Math.max(reservedNewLexemes, targetNewLexemes));

  if (newVocabNeeded > 0) {
    const vocabTheta = targetThetaForSkill(
      params.skillEstimates,
      energy === 'low' ? 'vocab_recognition' : 'vocab_production',
      energy,
      isRusty,
    );
    const unseenCandidates = params.allLexemes
      .filter((l) => !selectedLexemesInSession.has(l.id) && !trackedLexemeIds.has(l.id))
      .map((lex) => {
        const exp = exposure.byItem.get(lex.id);
        const ageDays = daysSince(exp, nowMs);
        const interestMatch = lex.topics.some((t) => interestSet.has(t)) ? 1.15 : 0.25;
        const novelty = !exp ? 5.0 : -3.5 * exp.count;
        const cooldown = ageDays < 1 ? -16 : ageDays < 3 ? -6 : 0;
        const fit = proficiencyFit(lex.cefr, vocabTheta) * 1.4;
        const noise = seededUnit(selectionSeed, `vocab:${lex.id}`) * 0.45;
        return { lex, score: novelty + cooldown + interestMatch + fit + noise };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, newVocabNeeded);

    const facetRotation: VocabFacet[] =
      energy === 'low'
        ? ['recognition', 'listening']
        : energy === 'intensive'
          ? ['recall', 'production', 'listening']
          : ['recall', 'recognition', 'listening', 'production'];

    unseenCandidates.forEach(({ lex }, idx) => {
      const facetIdx = Math.floor(
        seededUnit(selectionSeed, `facet:${lex.id}:${idx}`) * facetRotation.length,
      );
      const facet = facetRotation[facetIdx] ?? 'recall';
      selectedLexemesInSession.add(lex.id);
      items.push({
        id: `plan-seed-${lex.id}-${facet}`,
        kind: 'vocab_review',
        title: `${lex.lemma} (${facet})`,
        cefr: lex.cefr,
        estimatedMinutes: 0.75,
        categoryBucket: 'new_material',
        selectionReason: `Unseen ${lex.cefr} lexeme (${lex.topics[0]?.replace('_', ' ') ?? 'core'}) selected for novelty & proficiency fit.`,
        lexemeId: lex.id,
        vocabFacet: facet,
        topics: lex.topics,
      });
    });
  }

  // --------------------------------------------------------------------------
  // 2. EXPOSURE-AWARE ADAPTIVE GRAMMAR DRILLS (ALL 300 EXERCISES REACHABLE!)
  // --------------------------------------------------------------------------
  const errorCountsByConcept = new Map<string, number>();
  for (const err of params.recentErrors.filter((e) => e.penalized && e.conceptId)) {
    errorCountsByConcept.set(err.conceptId!, (errorCountsByConcept.get(err.conceptId!) ?? 0) + 1);
  }
  const masteryMap = new Map(params.grammarMastery.map((m) => [m.conceptId, m]));
  const grammarTheta = targetThetaForSkill(params.skillEstimates, 'grammar', energy, isRusty);

  const allExerciseCandidates: Array<{
    concept: GrammarConcept;
    exercise: GrammarExercise;
    baseScore: number;
    isSpacedRetry: boolean;
    expCount: number;
    ageDays: number;
    errCount: number;
  }> = [];

  for (const concept of params.curriculum.grammar) {
    const errCount = errorCountsByConcept.get(concept.id) ?? 0;
    const masteryRec = masteryMap.get(concept.id);
    const masteryVal = masteryRec && masteryRec.sampleSize > 0 ? masteryRec.mastery : 0.5;
    const conceptExp = exposure.byConcept.get(concept.id);
    const conceptAge = daysSince(conceptExp, nowMs);

    for (const ex of concept.exercises) {
      const exExp = exposure.byItem.get(ex.id);
      const expCount = exExp?.count ?? 0;
      const ageDays = daysSince(exExp, nowMs);

      // Intentional spaced repetition of previously missed exercises with expanding cooldown
      // (prevents a single hard item from monopolizing consecutive daily sessions!)
      const minRetryDays =
        exExp && exExp.verifiedMissCount >= 3 ? 10 : exExp && exExp.verifiedMissCount === 2 ? 5 : 2;
      const isSpacedRetry =
        Boolean(exExp) &&
        exExp!.lastCorrect === false &&
        ageDays >= minRetryDays &&
        ageDays <= 45;

      let score = 0;
      if (isSpacedRetry) {
        score += 4.35 + Math.min(1.0, (ageDays - minRetryDays) / 10);
      } else if (expCount === 0) {
        score += 4.5; // Unseen exercises stay slightly prioritized unless a retry is genuinely overdue
      } else {
        // Penalize repeated exposure while gradually recovering eligibility over weeks
        score += -3.6 * Math.log2(1 + expCount) + Math.min(2.2, ageDays / 18);
      }

      // Hard anti-consecutive-repetition cooldown
      if (ageDays < 1.5) {
        score -= 24.0;
      } else if (ageDays < 4.0 && !isSpacedRetry) {
        score -= 9.0;
      }

      // Concept-level error remediation & mastery targeting (still picking varied exercises!)
      score += Math.min(2.4, errCount * 0.85);
      score += (1 - masteryVal) * 1.1;

      // Gentle concept rotation so a single concept doesn't dominate consecutive days
      if (conceptAge < 0.75) score -= 2.4;
      else if (conceptAge === Infinity) score += 0.9;

      // Proficiency fit
      score += proficiencyFit(ex.cefr, grammarTheta) * 1.45;

      // Format diversity vs recently seen exercise kinds
      const recentKindFreq = exposure.recentGrammarKinds.filter((k) => k === ex.kind).length;
      score -= recentKindFreq * 0.35;

      // Reproducible seeded tie-breaker
      score += seededUnit(selectionSeed, `gex:${ex.id}`) * 0.55;

      allExerciseCandidates.push({
        concept,
        exercise: ex,
        baseScore: score,
        isSpacedRetry,
        expCount,
        ageDays,
        errCount,
      });
    }
  }

  // Greedy diverse selection: prevent duplicate conceptId, cap spaced retries at 1/session so novelty stays alive
  const chosenConcepts = new Set<string>();
  const chosenExerciseKinds = new Set<GrammarExercise['kind']>();
  const chosenStrategies = new Set<GrammarExercise['gradingStrategy']>();
  const pickedGrammar: typeof allExerciseCandidates = [];
  let retriesPicked = 0;

  for (let slot = 0; slot < grammarQuota; slot += 1) {
    let bestIdx = -1;
    let bestAdjScore = -Infinity;

    for (let i = 0; i < allExerciseCandidates.length; i += 1) {
      const cand = allExerciseCandidates[i];
      if (pickedGrammar.some((p) => p.exercise.id === cand.exercise.id)) continue;

      let adj = cand.baseScore;
      if (cand.isSpacedRetry && retriesPicked >= 1) adj -= 6.5;
      if (chosenConcepts.has(cand.concept.id)) adj -= 9.5;
      if (!chosenExerciseKinds.has(cand.exercise.kind)) adj += 0.7;
      if (!chosenStrategies.has(cand.exercise.gradingStrategy)) adj += 0.45;

      if (adj > bestAdjScore) {
        bestAdjScore = adj;
        bestIdx = i;
      }
    }

    if (bestIdx === -1) break;
    const winner = allExerciseCandidates[bestIdx];
    pickedGrammar.push(winner);
    if (winner.isSpacedRetry) retriesPicked += 1;
    chosenConcepts.add(winner.concept.id);
    chosenExerciseKinds.add(winner.exercise.kind);
    chosenStrategies.add(winner.exercise.gradingStrategy);
  }

  for (const pick of pickedGrammar) {
    const { concept, exercise, isSpacedRetry, expCount, ageDays, errCount } = pick;
    const m = masteryMap.get(concept.id);
    let reason: string;
    if (isSpacedRetry) {
      reason = `Spaced retry (${Math.max(1, Math.round(ageDays))}d since last miss) on ${concept.title} (${exercise.kind.replace('_', ' ')}).`;
    } else if (errCount > 0) {
      reason = `Targets a recurring error pattern (${errCount} recent penalized slip${errCount > 1 ? 's' : ''} in ${concept.title}) with a fresh ${exercise.kind.replace('_', ' ')} drill.`;
    } else if (expCount === 0) {
      reason = `Unseen ${exercise.cefr} ${exercise.kind.replace('_', ' ')} drill in ${concept.title}${m && m.sampleSize > 0 ? ` (concept mastery ${Math.round(m.mastery * 100)}%)` : ''}.`;
    } else {
      reason = `Maintenance review (${Math.round(ageDays)}d since last seen) reinforcing ${concept.title}.`;
    }

    items.push({
      id: `plan-gram-${exercise.id}`,
      kind: 'grammar_drill',
      title: `${concept.title} · ${exercise.kind.replace('_', ' ')}`,
      cefr: exercise.cefr,
      estimatedMinutes: 1.5,
      categoryBucket:
        isSpacedRetry || errCount > 0 || isRusty
          ? 'recovery'
          : expCount === 0
            ? 'new_material'
            : 'maintenance',
      selectionReason: reason,
      conceptId: concept.id,
      grammarExerciseId: exercise.id,
      exerciseKind: exercise.kind,
      gradingStrategy: exercise.gradingStrategy,
    });
  }

  // --------------------------------------------------------------------------
  // 3. EXPOSURE-AWARE COMPREHENSIBLE INPUT (50 READING PASSAGES + 50 LISTENING)
  // --------------------------------------------------------------------------
  const includeBothReceptive = duration === 0 || duration >= 15;
  const includeAnyReceptive = duration === 0 || duration >= 5;

  // On shorter 5–10m sessions, alternate between reading and listening based on recency
  const readingEventsCount = events.filter((e) => e.skill === 'reading').length;
  const listeningEventsCount = events.filter((e) => e.skill === 'listening').length;
  const preferListeningFirst =
    (params.curriculum.listeningActivities?.length ?? 0) > 0 &&
    listeningEventsCount <= readingEventsCount &&
    seededUnit(selectionSeed, 'receptive-balance') < 0.65;

  const shouldPickReading =
    includeAnyReceptive && (includeBothReceptive || !preferListeningFirst);
  const shouldPickListening =
    includeAnyReceptive &&
    (params.curriculum.listeningActivities?.length ?? 0) > 0 &&
    (includeBothReceptive || preferListeningFirst);

  const sessionTopicsUsed = new Set<string>(exposure.recentTopics.slice(-2));

  if (shouldPickReading && params.curriculum.passages.length > 0) {
    const readingTheta = targetThetaForSkill(params.skillEstimates, 'reading', energy, isRusty);
    const chosenPassage = selectBestPassage(
      params.curriculum.passages,
      exposure.byItem,
      interestSet,
      sessionTopicsUsed,
      readingTheta,
      nowMs,
      selectionSeed,
    );
    if (chosenPassage) {
      const exp = exposure.byItem.get(chosenPassage.id);
      chosenPassage.topics.forEach((t) => sessionTopicsUsed.add(t));
      items.push({
        id: `plan-read-${chosenPassage.id}`,
        kind: 'reading_listening',
        title: chosenPassage.title,
        cefr: chosenPassage.cefr,
        estimatedMinutes: energy === 'low' ? 3 : 4,
        categoryBucket: !exp ? 'new_material' : 'maintenance',
        selectionReason: !exp
          ? `Unseen ${chosenPassage.cefr} reading passage (${chosenPassage.topics[0]?.replace('_', ' ')}) selected for level fit & topic freshness.`
          : `Spaced re-reading (${Math.round(daysSince(exp, nowMs))}d ago) to consolidate fluency in ${chosenPassage.topics[0]?.replace('_', ' ')}.`,
        passageId: chosenPassage.id,
        topics: chosenPassage.topics,
      });
    }
  }

  if (shouldPickListening && params.curriculum.listeningActivities.length > 0) {
    const listeningTheta = targetThetaForSkill(params.skillEstimates, 'listening', energy, isRusty);
    const chosenListening = selectBestListeningActivity(
      params.curriculum.listeningActivities,
      exposure.byItem,
      interestSet,
      sessionTopicsUsed,
      exposure.recentListeningFormats,
      listeningTheta,
      nowMs,
      selectionSeed,
    );
    if (chosenListening) {
      const exp = exposure.byItem.get(chosenListening.id);
      chosenListening.topics.forEach((t) => sessionTopicsUsed.add(t));
      items.push({
        id: `plan-list-${chosenListening.id}`,
        kind: 'listening_activity',
        title: chosenListening.title,
        cefr: chosenListening.cefr,
        estimatedMinutes: energy === 'low' ? 2.5 : 3.5,
        categoryBucket: !exp ? 'new_material' : 'maintenance',
        selectionReason: !exp
          ? `Unseen ${chosenListening.cefr} audio-first ${chosenListening.format.replace('_', ' ')} (${chosenListening.dialect}) for listening & dictation.`
          : `Listening maintenance (${Math.round(daysSince(exp, nowMs))}d ago) in ${chosenListening.format.replace('_', ' ')} format.`,
        listeningActivityId: chosenListening.id,
        topics: chosenListening.topics,
      });
    }
  }

  // --------------------------------------------------------------------------
  // 4. EXPOSURE-AWARE COMMUNICATIVE OUTPUT (30 CONVERSATION SCENARIOS)
  // --------------------------------------------------------------------------
  if ((duration === 0 || duration >= 10) && energy !== 'low' && params.curriculum.scenarios.length > 0) {
    const speakingTheta = targetThetaForSkill(params.skillEstimates, 'speaking', energy, isRusty);
    const chosenScenario = selectBestScenario(
      params.curriculum.scenarios,
      exposure.byItem,
      interestSet,
      sessionTopicsUsed,
      exposure.recentScenarioModes,
      speakingTheta,
      nowMs,
      selectionSeed,
    );
    if (chosenScenario) {
      const exp = exposure.byItem.get(chosenScenario.id);
      items.push({
        id: `plan-conv-${chosenScenario.id}`,
        kind: 'conversation_prompt',
        title: chosenScenario.title,
        cefr: chosenScenario.cefr,
        estimatedMinutes: 4,
        categoryBucket: !exp ? 'new_material' : 'maintenance',
        selectionReason: !exp
          ? `Unseen ${chosenScenario.cefr} ${chosenScenario.mode.replace('_', ' ')} dialogue to build spontaneous production.`
          : `Revisited ${chosenScenario.mode.replace('_', ' ')} scenario (${Math.round(daysSince(exp, nowMs))}d ago) for fluency transfer.`,
        scenarioId: chosenScenario.id,
        topics: chosenScenario.topics,
      });
    }
  }

  // Interleave vocab and grammar drills while preserving longer input/output slots within totalBudget
  const interleaved = interleavePlannedItems(items, totalBudget);
  const totalEstimatedMinutes = Number(
    interleaved.reduce((sum, i) => sum + i.estimatedMinutes, 0).toFixed(1),
  );

  const rationaleParts: string[] = [];
  if (isRusty) {
    rationaleParts.push(
      `${params.daysInactive} days since last practice: prioritizing high-leverage reactivation over heavy new intake.`,
    );
  }
  if (triage.deferredCount > 0) {
    rationaleParts.push(
      `Triaged ${triage.selected.length} of ${triage.totalDue} due cards (${triage.deferredCount} deferred automatically to prevent review fatigue).`,
    );
  }
  rationaleParts.push(
    energy === 'low'
      ? 'Low-energy pacing favors manageable comprehension and light retrieval.'
      : energy === 'intensive'
        ? 'Intensive mode emphasizes unaided recall, interleaved grammar contrasts, and pushed output.'
        : 'Balanced mix of exposure-aware grammar, FSRS spaced review, listening/reading input, and communicative output.',
  );

  return {
    durationMinutes: duration,
    energy,
    totalEstimatedMinutes,
    totalDueVocab: triage.totalDue,
    deferredDueVocab: triage.deferredCount,
    summaryRationale: rationaleParts.join(' '),
    selectionSeed,
    items: interleaved,
  };
}

function selectBestPassage(
  passages: ReadingPassage[],
  byItem: Map<string, ItemExposureStats>,
  interestSet: Set<TopicDomain>,
  recentTopics: Set<string>,
  targetTheta: number,
  nowMs: number,
  seed: string,
): ReadingPassage | null {
  let best: ReadingPassage | null = null;
  let bestScore = -Infinity;

  for (const p of passages) {
    const exp = byItem.get(p.id);
    const count = exp?.count ?? 0;
    const age = daysSince(exp, nowMs);

    let score = count === 0 ? 5.2 : -3.8 * Math.log2(1 + count) + Math.min(2.5, age / 20);
    if (age < 2) score -= 24;
    else if (age < 7) score -= 9;

    const interestHits = p.topics.filter((t) => interestSet.has(t)).length;
    score += Math.min(1.6, interestHits * 0.9);

    if (p.topics.some((t) => recentTopics.has(t))) score -= 1.25;

    score += proficiencyFit(p.cefr, targetTheta) * 1.4;
    score += seededUnit(seed, `passage:${p.id}`) * 0.55;

    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best;
}

function selectBestListeningActivity(
  activities: ListeningActivity[],
  byItem: Map<string, ItemExposureStats>,
  interestSet: Set<TopicDomain>,
  recentTopics: Set<string>,
  recentFormats: string[],
  targetTheta: number,
  nowMs: number,
  seed: string,
): ListeningActivity | null {
  let best: ListeningActivity | null = null;
  let bestScore = -Infinity;

  for (const a of activities) {
    const exp = byItem.get(a.id);
    const count = exp?.count ?? 0;
    const age = daysSince(exp, nowMs);

    let score = count === 0 ? 5.2 : -3.8 * Math.log2(1 + count) + Math.min(2.5, age / 20);
    if (age < 2) score -= 24;
    else if (age < 7) score -= 9;

    const interestHits = a.topics.filter((t) => interestSet.has(t)).length;
    score += Math.min(1.5, interestHits * 0.85);
    if (a.topics.some((t) => recentTopics.has(t))) score -= 1.2;

    const recentFormatHits = recentFormats.filter((f) => f === a.format).length;
    score -= recentFormatHits * 0.7;

    score += proficiencyFit(a.cefr, targetTheta) * 1.4;
    score += seededUnit(seed, `listening:${a.id}`) * 0.55;

    if (score > bestScore) {
      bestScore = score;
      best = a;
    }
  }
  return best;
}

function selectBestScenario(
  scenarios: CurriculumBundle['scenarios'],
  byItem: Map<string, ItemExposureStats>,
  interestSet: Set<TopicDomain>,
  recentTopics: Set<string>,
  recentModes: string[],
  targetTheta: number,
  nowMs: number,
  seed: string,
) {
  let best = scenarios[0] ?? null;
  let bestScore = -Infinity;

  for (const s of scenarios) {
    const exp = byItem.get(s.id);
    const count = exp?.count ?? 0;
    const age = daysSince(exp, nowMs);

    let score = count === 0 ? 5.2 : -3.8 * Math.log2(1 + count) + Math.min(2.5, age / 20);
    if (age < 2) score -= 24;
    else if (age < 7) score -= 9;

    const interestHits = s.topics.filter((t) => interestSet.has(t)).length;
    score += Math.min(1.4, interestHits * 0.8);
    if (s.topics.some((t) => recentTopics.has(t))) score -= 1.1;

    const recentModeHits = recentModes.filter((m) => m === s.mode).length;
    score -= recentModeHits * 1.1;

    score += proficiencyFit(s.cefr, targetTheta) * 1.25;
    score += seededUnit(seed, `scenario:${s.id}`) * 0.55;

    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return best;
}

function interleavePlannedItems(items: PlannedExercise[], totalBudget: number): PlannedExercise[] {
  const vocab = items.filter((i) => i.kind === 'vocab_review');
  const grammar = items.filter((i) => i.kind === 'grammar_drill');
  const longer = items.filter(
    (i) =>
      i.kind === 'reading_listening' ||
      i.kind === 'listening_activity' ||
      i.kind === 'conversation_prompt',
  );

  // Reserve slots for longer input/output activities AND grammar drills so vocab due reviews never starve grammar or input
  const reservedLonger = longer.slice(0, Math.min(longer.length, Math.max(1, totalBudget - 2)));
  const drillBudget = Math.max(0, totalBudget - reservedLonger.length);
  const reservedGrammar = grammar.slice(0, Math.min(grammar.length, Math.max(1, Math.floor(drillBudget * 0.45))));
  const reservedVocab = vocab.slice(0, Math.max(0, drillBudget - reservedGrammar.length));

  const interleavedDrills: PlannedExercise[] = [];
  let v = 0;
  let g = 0;
  while (v < reservedVocab.length || g < reservedGrammar.length) {
    if (v < reservedVocab.length) interleavedDrills.push(reservedVocab[v++]);
    if (v < reservedVocab.length) interleavedDrills.push(reservedVocab[v++]);
    if (g < reservedGrammar.length) interleavedDrills.push(reservedGrammar[g++]);
  }

  return [...interleavedDrills, ...reservedLonger];
}
