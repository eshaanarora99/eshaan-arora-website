import type {
  CurriculumBundle,
  EnergyMode,
  ErrorRecord,
  GrammarMasteryRecord,
  LearnerProfile,
  Lexeme,
  SessionDurationOption,
  SkillEstimate,
  VocabCardRecord,
  VocabFacet,
} from '../types/domain';
import { estimateRetrievability, selectTriagedDueCards } from './fsrs';

export type PlannedExerciseKind =
  | 'vocab_review'
  | 'grammar_drill'
  | 'reading_listening'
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
  passageId?: string;
  scenarioId?: string;
}

export interface AdaptiveSessionPlan {
  durationMinutes: SessionDurationOption;
  energy: EnergyMode;
  totalEstimatedMinutes: number;
  totalDueVocab: number;
  deferredDueVocab: number;
  summaryRationale: string;
  items: PlannedExercise[];
}

function durationItemBudget(duration: SessionDurationOption, energy: EnergyMode): number {
  const baseByDuration: Record<SessionDurationOption, number> = {
    3: 3,
    5: 5,
    10: 8,
    15: 11,
    20: 14,
    30: 18,
    0: 16, // unrestricted default batch (can always continue)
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

export function buildAdaptiveSessionPlan(params: {
  profile: LearnerProfile;
  curriculum: CurriculumBundle;
  allLexemes: Lexeme[];
  vocabCards: VocabCardRecord[];
  grammarMastery: GrammarMasteryRecord[];
  recentErrors: ErrorRecord[];
  skillEstimates: SkillEstimate[];
  daysInactive: number;
  durationMinutes?: SessionDurationOption;
  energy?: EnergyMode;
  now?: Date;
}): AdaptiveSessionPlan {
  const now = params.now ?? new Date();
  const duration = params.durationMinutes ?? params.profile.defaultDurationMinutes;
  const energy = params.energy ?? params.profile.defaultEnergy;
  const totalBudget = durationItemBudget(duration, energy);
  const vocabCap = dueCapForSession(duration, energy);

  const lexemeMap = new Map(params.allLexemes.map((l) => [l.id, l]));
  const items: PlannedExercise[] = [];

  // 1. Maintenance: triaged FSRS due reviews (capped to prevent overwhelm)
  const triage = selectTriagedDueCards(params.vocabCards, vocabCap, now);
  for (const card of triage.selected) {
    const lex = lexemeMap.get(card.lexemeId);
    if (!lex) continue;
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
    });
  }

  // If no vocab cards exist yet, seed 2-3 high-leverage interest-matched B1/B2 items
  if (items.length === 0) {
    const interestSet = new Set(params.profile.interests);
    const seeded = [...params.allLexemes]
      .sort((a, b) => {
        const aHit = a.topics.some((t) => interestSet.has(t)) ? 1 : 0;
        const bHit = b.topics.some((t) => interestSet.has(t)) ? 1 : 0;
        return bHit - aHit;
      })
      .slice(0, Math.min(3, totalBudget));

    for (const lex of seeded) {
      const facet: VocabFacet = energy === 'low' ? 'recognition' : 'recall';
      items.push({
        id: `plan-seed-${lex.id}-${facet}`,
        kind: 'vocab_review',
        title: `${lex.lemma} (${facet})`,
        cefr: lex.cefr,
        estimatedMinutes: 0.75,
        categoryBucket: 'new_material',
        selectionReason: `High-value ${lex.cefr} lexeme matched to your interest in ${lex.topics[0]?.replace('_', ' ') ?? 'everyday Spanish'}.`,
        lexemeId: lex.id,
        vocabFacet: facet,
      });
    }
  }

  // 2. Recovery / Error-targeted Grammar Drills (interleaved across distinct concepts)
  const errorCountsByConcept = new Map<string, number>();
  for (const err of params.recentErrors.filter((e) => e.penalized && e.conceptId)) {
    errorCountsByConcept.set(err.conceptId!, (errorCountsByConcept.get(err.conceptId!) ?? 0) + 1);
  }

  const masteryMap = new Map(params.grammarMastery.map((m) => [m.conceptId, m]));
  const rankedConcepts = [...params.curriculum.grammar].sort((a, b) => {
    const aErr = errorCountsByConcept.get(a.id) ?? 0;
    const bErr = errorCountsByConcept.get(b.id) ?? 0;
    if (aErr !== bErr) return bErr - aErr;
    const aM = masteryMap.get(a.id)?.mastery ?? 0.5;
    const bM = masteryMap.get(b.id)?.mastery ?? 0.5;
    return aM - bM;
  });

  const grammarQuota =
    energy === 'low' ? 1 : duration <= 5 ? 1 : duration <= 15 ? 2 : 3;

  for (const concept of rankedConcepts.slice(0, grammarQuota)) {
    const ex = concept.exercises[0];
    if (!ex) continue;
    const errCount = errorCountsByConcept.get(concept.id) ?? 0;
    const m = masteryMap.get(concept.id);
    const reason =
      errCount > 0
        ? `Targets a recurring error pattern (${errCount} recent penalized slip${errCount > 1 ? 's' : ''} in ${concept.title}).`
        : m && m.sampleSize > 0
          ? `Current mastery is ${Math.round(m.mastery * 100)}% (n=${m.sampleSize}); interleaved to reinforce discrimination.`
          : `Core ${concept.cefr} structural contrast frequently rusty after periods of inconsistent Spanish use.`;

    items.push({
      id: `plan-gram-${ex.id}`,
      kind: 'grammar_drill',
      title: concept.title,
      cefr: concept.cefr,
      estimatedMinutes: 1.5,
      categoryBucket: errCount > 0 || params.daysInactive >= params.profile.inactivityThresholdDays ? 'recovery' : 'maintenance',
      selectionReason: reason,
      conceptId: concept.id,
      grammarExerciseId: ex.id,
    });
  }

  // 3. Comprehensible Input (Reading & Listening aligned with learner interests & level)
  if (duration === 0 || duration >= 5) {
    const interestSet = new Set(params.profile.interests);
    const readingEstimate = params.skillEstimates.find((s) => s.skill === 'reading');
    const targetCefr = readingEstimate?.sampleSize ? readingEstimate.cefrBand : 'B1';

    const rankedPassages = [...params.curriculum.passages].sort((a, b) => {
      const aInt = a.topics.filter((t) => interestSet.has(t)).length;
      const bInt = b.topics.filter((t) => interestSet.has(t)).length;
      const aLevel = a.cefr === targetCefr ? 1 : 0;
      const bLevel = b.cefr === targetCefr ? 1 : 0;
      return bInt + bLevel - (aInt + aLevel);
    });

    const chosenPassage = rankedPassages[0];
    if (chosenPassage) {
      items.push({
        id: `plan-read-${chosenPassage.id}`,
        kind: 'reading_listening',
        title: chosenPassage.title,
        cefr: chosenPassage.cefr,
        estimatedMinutes: energy === 'low' ? 3 : 4,
        categoryBucket: 'new_material',
        selectionReason: `Matched to your ${chosenPassage.topics[0]?.replace('_', ' ')} interest at ${chosenPassage.cefr} for contextual input + listening.`,
        passageId: chosenPassage.id,
      });
    }
  }

  // 4. Communicative Pushed Output (Conversation) for >= 10 min or intensive mode
  if ((duration === 0 || duration >= 10) && energy !== 'low') {
    const interestSet = new Set(params.profile.interests);
    const rankedScenarios = [...params.curriculum.scenarios].sort((a, b) => {
      const aInt = a.topics.filter((t) => interestSet.has(t)).length;
      const bInt = b.topics.filter((t) => interestSet.has(t)).length;
      return bInt - aInt;
    });
    const scen = rankedScenarios[0];
    if (scen) {
      items.push({
        id: `plan-conv-${scen.id}`,
        kind: 'conversation_prompt',
        title: scen.title,
        cefr: scen.cefr,
        estimatedMinutes: 4,
        categoryBucket: 'new_material',
        selectionReason: `Spontaneous output practice (${scen.mode.replace('_', ' ')}) to close the receptive–productive gap.`,
        scenarioId: scen.id,
      });
    }
  }

  // Interleave vocab and grammar items so drills are not rigidly blocked
  const interleaved = interleavePlannedItems(items).slice(0, totalBudget);
  const totalEstimatedMinutes = Number(
    interleaved.reduce((sum, i) => sum + i.estimatedMinutes, 0).toFixed(1),
  );

  const rationaleParts: string[] = [];
  if (params.daysInactive >= params.profile.inactivityThresholdDays) {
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
        : 'Balanced mix of spaced maintenance, error remediation, and interest-aligned input.',
  );

  return {
    durationMinutes: duration,
    energy,
    totalEstimatedMinutes,
    totalDueVocab: triage.totalDue,
    deferredDueVocab: triage.deferredCount,
    summaryRationale: rationaleParts.join(' '),
    items: interleaved,
  };
}

function interleavePlannedItems(items: PlannedExercise[]): PlannedExercise[] {
  const vocab = items.filter((i) => i.kind === 'vocab_review');
  const grammar = items.filter((i) => i.kind === 'grammar_drill');
  const longer = items.filter(
    (i) => i.kind === 'reading_listening' || i.kind === 'conversation_prompt',
  );

  const result: PlannedExercise[] = [];
  let v = 0;
  let g = 0;
  while (v < vocab.length || g < grammar.length) {
    if (v < vocab.length) result.push(vocab[v++]);
    if (v < vocab.length) result.push(vocab[v++]);
    if (g < grammar.length) result.push(grammar[g++]);
  }
  result.push(...longer);
  return result;
}
