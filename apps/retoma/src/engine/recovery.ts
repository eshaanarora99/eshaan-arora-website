import type {
  CurriculumBundle,
  GrammarMasteryRecord,
  LearnerProfile,
  Lexeme,
  VocabCardRecord,
} from '../types/domain';
import { estimateRetrievability } from './fsrs';

export interface InactivityStatus {
  daysInactive: number;
  isRusty: boolean;
  severity: 'active' | 'mild_rust' | 'moderate_rust' | 'extended_gap';
  headline: string;
  guidance: string;
}

export interface RecalibrationProbeItem {
  id: string;
  kind: 'vocab_recall' | 'grammar_check';
  promptEs: string;
  instructionEn: string;
  expectedAnswer: string;
  acceptedAnswers: string[];
  cefr: string;
  lexemeId?: string;
  conceptId?: string;
}

export interface RecoveryPlanSummary {
  estimatedRetentionPct: number;
  sampleSize: number;
  reactivationFocus: string[];
  planSessions: Array<{
    sessionNumber: number;
    focusTitle: string;
    description: string;
    recommendedMinutes: number;
  }>;
}

export function detectInactivity(profile: LearnerProfile, now: Date = new Date()): InactivityStatus {
  let daysInactive: number;
  if (typeof profile.simulatedDaysInactive === 'number' && profile.simulatedDaysInactive >= 0) {
    daysInactive = Math.floor(profile.simulatedDaysInactive);
  } else {
    const last = new Date(profile.lastActiveAt).getTime();
    daysInactive = Math.max(0, Math.floor((now.getTime() - last) / (1000 * 60 * 60 * 24)));
  }

  const threshold = Math.max(3, profile.inactivityThresholdDays || 7);

  if (daysInactive < threshold) {
    return {
      daysInactive,
      isRusty: false,
      severity: 'active',
      headline: 'Active rhythm',
      guidance: 'No inactivity gap detected. Continue with your regular adaptive schedule.',
    };
  }

  if (daysInactive < 21) {
    return {
      daysInactive,
      isRusty: true,
      severity: 'mild_rust',
      headline: `${daysInactive} days away — quick reactivation recommended`,
      guidance:
        'Your underlying Spanish foundation is still intact (storage strength remains high). A 3-minute recalibration check will identify what needs refreshing—no restart needed.',
    };
  }

  if (daysInactive < 60) {
    return {
      daysInactive,
      isRusty: true,
      severity: 'moderate_rust',
      headline: `${daysInactive} days away — Rust Recovery Mode ready`,
      guidance:
        'Spontaneous recall naturally slows after several weeks away, while reading recognition stays strong. Run a brief sample check so Retoma can build a gentle 3-session reactivation plan.',
    };
  }

  return {
    daysInactive,
    isRusty: true,
    severity: 'extended_gap',
    headline: `${daysInactive} days away — welcome back`,
    guidance:
      'Extended breaks are normal for adult learners. Retoma never resets your curriculum; instead, we sample previously known material and ease overdue reviews back in safely.',
  };
}

/**
 * Samples previously studied vocabulary and grammar concepts (never resetting progress)
 * to create a short 6-item recalibration check.
 */
export function buildRecalibrationProbe(params: {
  curriculum: CurriculumBundle;
  allLexemes: Lexeme[];
  vocabCards: VocabCardRecord[];
  grammarMastery: GrammarMasteryRecord[];
  now?: Date;
}): RecalibrationProbeItem[] {
  const now = params.now ?? new Date();
  const lexMap = new Map(params.allLexemes.map((l) => [l.id, l]));
  const items: RecalibrationProbeItem[] = [];

  // Sample up to 3 previously studied vocab items (prioritizing those with highest past reps/stability)
  const studiedCards = params.vocabCards
    .filter((c) => c.reps > 0 && lexMap.has(c.lexemeId))
    .sort((a, b) => estimateRetrievability(a, now) - estimateRetrievability(b, now));

  const usedLexemes = new Set<string>();
  for (const card of studiedCards) {
    if (items.length >= 3) break;
    if (usedLexemes.has(card.lexemeId)) continue;
    const lex = lexMap.get(card.lexemeId)!;
    usedLexemes.add(lex.id);
    items.push({
      id: `recal-lex-${lex.id}`,
      kind: 'vocab_recall',
      promptEs: lex.clozePromptEs,
      instructionEn: `Recall the Spanish word meaning "${lex.english}".`,
      expectedAnswer: lex.clozeAnswer,
      acceptedAnswers: lex.acceptedAnswers,
      cefr: lex.cefr,
      lexemeId: lex.id,
    });
  }

  // Fallback to representative B1/B2 lexemes if user has few studied cards yet
  if (items.length < 3) {
    for (const lex of params.allLexemes) {
      if (items.length >= 3) break;
      if (usedLexemes.has(lex.id)) continue;
      usedLexemes.add(lex.id);
      items.push({
        id: `recal-lex-${lex.id}`,
        kind: 'vocab_recall',
        promptEs: lex.clozePromptEs,
        instructionEn: `Recall the Spanish word meaning "${lex.english}".`,
        expectedAnswer: lex.clozeAnswer,
        acceptedAnswers: lex.acceptedAnswers,
        cefr: lex.cefr,
        lexemeId: lex.id,
      });
    }
  }

  // Sample up to 3 grammar concepts (preferring previously practiced ones)
  const practicedIds = new Set(
    params.grammarMastery.filter((g) => g.sampleSize > 0).map((g) => g.conceptId),
  );
  const sortedGrammar = [...params.curriculum.grammar].sort((a, b) => {
    const aP = practicedIds.has(a.id) ? 1 : 0;
    const bP = practicedIds.has(b.id) ? 1 : 0;
    return bP - aP;
  });

  for (const concept of sortedGrammar.slice(0, 3)) {
    const ex = concept.exercises[0];
    if (!ex) continue;
    items.push({
      id: `recal-gram-${concept.id}`,
      kind: 'grammar_check',
      promptEs: ex.promptEs,
      instructionEn: ex.instructionEn,
      expectedAnswer: ex.expectedAnswer,
      acceptedAnswers: ex.acceptedAnswers,
      cefr: concept.cefr,
      conceptId: concept.id,
    });
  }

  return items;
}

export function generateRecoveryPlan(
  probeResults: Array<{ item: RecalibrationProbeItem; correct: boolean; score: number }>,
  daysInactive: number,
): RecoveryPlanSummary {
  const sampleSize = probeResults.length;
  const avgScore =
    sampleSize > 0
      ? probeResults.reduce((sum, r) => sum + r.score, 0) / sampleSize
      : 0.65;
  const estimatedRetentionPct = Math.round(avgScore * 100);

  const missedGrammar = probeResults
    .filter((r) => !r.correct && r.item.kind === 'grammar_check')
    .map((r) => r.item.conceptId ?? 'grammar');
  const missedVocab = probeResults.filter((r) => !r.correct && r.item.kind === 'vocab_recall').length;

  const reactivationFocus: string[] = [];
  if (missedVocab > 0) {
    reactivationFocus.push(`Unaided lexical retrieval (${missedVocab} rusty vocabulary probe item${missedVocab > 1 ? 's' : ''})`);
  }
  if (missedGrammar.length > 0) {
    reactivationFocus.push(`Targeted structural refresh (${missedGrammar.length} grammar contrast${missedGrammar.length > 1 ? 's' : ''})`);
  }
  if (reactivationFocus.length === 0) {
    reactivationFocus.push('High retained accuracy—focus directly on listening speed and spontaneous conversation.');
  }

  return {
    estimatedRetentionPct,
    sampleSize,
    reactivationFocus,
    planSessions: [
      {
        sessionNumber: 1,
        focusTitle: 'Low-friction reactivation & capped review',
        description: `Cap overdue reviews to 8 high-leverage items after ${daysInactive} days away, plus 1 short reading/listening passage.`,
        recommendedMinutes: 5,
      },
      {
        sessionNumber: 2,
        focusTitle: 'Interleaved contrast drills',
        description: 'Refresh rusty verb stems, ser/estar, por/para, and subjunctive triggers without restarting A1 basics.',
        recommendedMinutes: 10,
      },
      {
        sessionNumber: 3,
        focusTitle: 'Spontaneous output warm-up',
        description: 'Run a 4-turn Immersion conversation scenario to rebuild retrieval speed and transition back to regular B1→B2 progression.',
        recommendedMinutes: 10,
      },
    ],
  };
}
