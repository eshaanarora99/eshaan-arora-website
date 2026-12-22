import type {
  DiagnosticItem,
  DiagnosticMode,
  DiagnosticResponseRecord,
  DiagnosticRunRecord,
  LearningEvidenceType,
  LearningEvent,
  SkillDomain,
  SkillEstimate,
} from '../types/domain';
import { analyzeSpanishText } from './errorAnalyzer';
import {
  computeSkillEstimatesFromEvents,
  estimateRaschPosterior,
  RASCH_PRIOR_MEAN,
  RASCH_PRIOR_SD,
} from './learnerModel';
import {
  containsOrderedSequence,
  gradeExerciseAnswer,
  normalizeSpanish,
  tokenizeSpanish,
} from './spanishText';

export const DIAGNOSTIC_CORE_SKILLS: SkillDomain[] = [
  'reading',
  'listening',
  'vocab_recognition',
  'vocab_production',
  'grammar',
  'writing',
];

// Common Spanish function/stop words excluded when measuring unique lexical content
const SPANISH_STOP_WORDS = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'a', 'al', 'en',
  'por', 'para', 'con', 'sin', 'sobre', 'entre', 'y', 'e', 'o', 'u', 'que', 'si', 'no',
  'me', 'te', 'se', 'nos', 'lo', 'le', 'les', 'mi', 'mis', 'tu', 'tus', 'su', 'sus',
  'yo', 'tú', 'él', 'ella', 'nosotros', 'ellos', 'ellas', 'es', 'son', 'muy', 'más',
  'mas', 'ya', 'también', 'tambien', 'pero', 'como', 'este', 'esta', 'esto', 'ese', 'esa',
]);

// Unambiguous finite Spanish verbs (excluding noun homographs like trabajo/estudio/uso/ayuda/mejora)
const SPANISH_CLAUSE_VERBS = new Set([
  'quiero', 'quiere', 'queremos', 'espero', 'espera', 'esperamos', 'estudié', 'estudie',
  'deseo', 'necesito', 'necesita', 'necesitamos', 'puedo', 'puede', 'podemos', 'pueden',
  'tengo', 'tiene', 'tenemos', 'tienen', 'soy', 'eres', 'es', 'somos', 'son', 'estoy',
  'está', 'esta', 'estamos', 'están', 'estan', 'trabaja', 'trabajamos', 'hago', 'hace',
  'hacemos', 'hacen', 'voy', 'va', 'vamos', 'van', 'suelo', 'suele', 'suelen', 'gustaría',
  'gustaria', 'creo', 'cree', 'creemos', 'pienso', 'piensa', 'aumenta', 'aumentan',
  'reduce', 'reducen', 'exige', 'exigen', 'permite', 'permiten', 'genera', 'generan',
  'debe', 'deben', 'debemos', 'hablo', 'habla', 'hablamos', 'practico', 'practica',
  'retomo', 'retoma', 'leo', 'lee', 'escucho', 'escucha', 'vivo', 'vive', 'utilizo',
  'utiliza', 'prefiero', 'prefiere', 'parece', 'parecen', 'resulta', 'resultan',
  'sería', 'seria', 'había', 'habia', 'fue', 'fui', 'fuimos', 'tuve', 'tuvo', 'hice',
]);

export interface DiagnosticGradeResult {
  score: number;
  correct: boolean;
  taskCompleted: boolean;
  evidenceType: LearningEvidenceType;
  requiresSelfAssessment: boolean;
  feedbackEn: string;
}

export function getDiagnosticSkillTargets(
  mode: DiagnosticMode = 'quick',
  includeSpeaking = true,
): Record<SkillDomain, number> {
  if (mode === 'comprehensive') {
    // 49 items (47 without speaking): ~9 verified items per objective skill for tighter posterior SD!
    return {
      reading: 9,
      listening: 9,
      vocab_recognition: 9,
      vocab_production: 9,
      grammar: 9,
      writing: 2,
      speaking: includeSpeaking ? 2 : 0,
    };
  }
  // Quick mode: 11–12 items
  return {
    reading: 2,
    listening: 2,
    vocab_recognition: 2,
    vocab_production: 2,
    grammar: 2,
    writing: 1,
    speaking: includeSpeaking ? 1 : 0,
  };
}

export function getDiagnosticTargetCount(
  mode: DiagnosticMode = 'quick',
  includeSpeaking = true,
): number {
  const targets = getDiagnosticSkillTargets(mode, includeSpeaking);
  return Object.values(targets).reduce((sum, n) => sum + n, 0);
}

export function createDiagnosticRun(
  ownerId: string,
  kind: 'initial_diagnostic' | 'recalibration' = 'initial_diagnostic',
  now: Date = new Date(),
  mode: DiagnosticMode = 'quick',
): DiagnosticRunRecord {
  const iso = now.toISOString();
  return {
    id: `diag-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ownerId,
    kind,
    mode,
    status: 'in_progress',
    startedAt: iso,
    updatedAt: iso,
    currentTheta: RASCH_PRIOR_MEAN, // Centered at B1
    currentPosteriorSd: RASCH_PRIOR_SD,
    responses: [],
  };
}

/**
 * Selects the next adaptive diagnostic item using Bayesian Rasch Fisher information
 * while preventing excessive reuse of items answered in previous diagnostic sessions.
 */
export function selectNextDiagnosticItem(
  run: DiagnosticRunRecord,
  itemBank: DiagnosticItem[],
  includeSpeaking: boolean,
  priorRuns: DiagnosticRunRecord[] = [],
): DiagnosticItem | null {
  const answeredIds = new Set(run.responses.map((r) => r.itemId));
  const mode: DiagnosticMode = run.mode ?? 'quick';
  const targetSkills: SkillDomain[] = includeSpeaking
    ? [...DIAGNOSTIC_CORE_SKILLS, 'speaking']
    : [...DIAGNOSTIC_CORE_SKILLS];

  const desiredPerSkill = getDiagnosticSkillTargets(mode, includeSpeaking);

  const counts = targetSkills.map((skill) => ({
    skill,
    count: run.responses.filter((r) => r.skill === skill).length,
    target: desiredPerSkill[skill],
  }));

  const remaining = counts.filter((c) => c.count < c.target);
  if (remaining.length === 0) return null;

  remaining.sort((a, b) => a.count / a.target - b.count / b.target || a.count - b.count);
  const nextSkill = remaining[0].skill;

  const candidates = itemBank.filter((item) => item.skill === nextSkill && !answeredIds.has(item.id));
  if (candidates.length === 0) return null;

  // Track cross-session item exposure counts and recency so reassessments draw fresh items first
  const priorExposureCount = new Map<string, number>();
  const priorLastSeen = new Map<string, string>();
  for (const prev of priorRuns) {
    if (prev.id === run.id) continue;
    for (const resp of prev.responses) {
      priorExposureCount.set(resp.itemId, (priorExposureCount.get(resp.itemId) ?? 0) + 1);
      const prevTs = priorLastSeen.get(resp.itemId);
      if (!prevTs || resp.answeredAt > prevTs) {
        priorLastSeen.set(resp.itemId, resp.answeredAt);
      }
    }
  }

  // Estimate skill-local Rasch posterior if prior skill responses exist; otherwise start near global theta clamped to B1 window
  const skillResponses = run.responses.filter(
    (r) => r.skill === nextSkill && r.evidenceType === 'verified_response',
  );
  let targetDiff: number;
  if (skillResponses.length === 0) {
    targetDiff = Math.max(-0.3, Math.min(0.4, run.currentTheta));
  } else {
    const skillPosterior = estimateRaschPosterior(
      skillResponses.map((r) => ({
        difficulty: r.difficulty,
        outcome: (r.correct ? 1 : 0) as 0 | 1,
        weight: 1.0,
      })),
      run.currentTheta,
      0.95,
    );
    targetDiff = skillPosterior.mean;
  }

  // Strictly prefer lowest cross-session exposure count first (0 = never seen in prior assessments),
  // then maximize Fisher information (|b_i - theta| minimal), then prefer oldest last-seen if reuse is unavoidable.
  candidates.sort((a, b) => {
    const aExp = priorExposureCount.get(a.id) ?? 0;
    const bExp = priorExposureCount.get(b.id) ?? 0;
    if (aExp !== bExp) return aExp - bExp;

    const diffDelta = Math.abs(a.difficulty - targetDiff) - Math.abs(b.difficulty - targetDiff);
    if (Math.abs(diffDelta) > 0.001) return diffDelta;

    const aTs = priorLastSeen.get(a.id) ?? '';
    const bTs = priorLastSeen.get(b.id) ?? '';
    return aTs.localeCompare(bTs);
  });
  return candidates[0];
}

function hasBasicSpanishVerb(tokens: string[]): boolean {
  for (const t of tokens) {
    if (SPANISH_CLAUSE_VERBS.has(t)) return true;
    // Regular Spanish present/past/future/infinitive-in-context verb endings (length >= 5)
    if (
      t.length >= 5 &&
      /(?:amos|emos|imos|aron|eron|aban|ando|iendo|aría|ería|iría|ar[eé]|er[eé]|ir[eé])$/.test(t)
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Anti-gaming offline rubric for open-ended writing & speaking tasks.
 *
 * Explicitly separates:
 *  - Task completion (anti-repetition, lexical diversity, non-salad clause presence, topic relevance)
 *  - Linguistic proficiency (marked as `limited_heuristic` offline; never awards 100% definitive mastery
 *    and recommends optional learner self-assessment).
 */
export function gradeOpenResponseOffline(
  item: DiagnosticItem,
  userAnswer: string,
  selfAssessment?: 1 | 2 | 3 | 4,
): DiagnosticGradeResult {
  const trimmed = userAnswer.trim();
  const tokens = tokenizeSpanish(trimmed, false);
  const totalWords = tokens.length;

  if (totalWords === 0) {
    return {
      score: 0,
      correct: false,
      taskCompleted: false,
      evidenceType: 'limited_heuristic',
      requiresSelfAssessment: false,
      feedbackEn: 'No response provided.',
    };
  }

  const minWords = item.minWords ?? 12;
  const minUniqueWords = item.minUniqueWords ?? Math.max(8, Math.ceil(minWords * 0.7));

  // Frequency distribution & Type-Token Ratio (TTR)
  const counts = new Map<string, number>();
  for (const tok of tokens) {
    counts.set(tok, (counts.get(tok) ?? 0) + 1);
  }
  const uniqueWords = counts.size;
  const ttr = uniqueWords / totalWords;

  // Content word diversity (excluding function words)
  const contentTokens = tokens.filter((t) => !SPANISH_STOP_WORDS.has(t) && t.length >= 3);
  const uniqueContentCounts = new Map<string, number>();
  for (const ct of contentTokens) {
    uniqueContentCounts.set(ct, (uniqueContentCounts.get(ct) ?? 0) + 1);
  }
  const uniqueContentWords = uniqueContentCounts.size;
  const maxContentRepeat = Math.max(0, ...Array.from(uniqueContentCounts.values()));
  const maxContentShare = contentTokens.length > 0 ? maxContentRepeat / contentTokens.length : 1;

  // Reject repetitive text / token stuffing immediately!
  // E.g. "español espanol ...", "sin embargo aunque ...", "semana trabajo ..."
  if (
    uniqueWords < Math.min(6, minUniqueWords) ||
    ttr < 0.52 ||
    (contentTokens.length >= 6 && maxContentShare > 0.34) ||
    uniqueContentWords < 5
  ) {
    return {
      score: 0,
      correct: false,
      taskCompleted: false,
      evidenceType: 'limited_heuristic',
      requiresSelfAssessment: false,
      feedbackEn: `Response flagged as repetitive or too low in lexical diversity (${uniqueWords} unique words out of ${totalWords}, TTR ${Math.round(ttr * 100)}%). Write complete, varied Spanish sentences.`,
    };
  }

  // Reject non-sentential keyword salads: require both an unambiguous Spanish verb AND basic grammatical glue
  const hasClauseVerb = hasBasicSpanishVerb(tokens);
  const functionWordCount = tokens.filter((t) => SPANISH_STOP_WORDS.has(t)).length;
  const hasSyntacticGlue = totalWords < 8 ? true : functionWordCount >= 2;
  if (!hasClauseVerb || !hasSyntacticGlue) {
    return {
      score: 0.1,
      correct: false,
      taskCompleted: false,
      evidenceType: 'limited_heuristic',
      requiresSelfAssessment: false,
      feedbackEn:
        'Could not detect a complete Spanish sentence with finite verbs and clause structure. Please answer in complete sentences rather than isolated keywords.',
    };
  }

  // Deduplicated, whole-word/phrase boundary keyword matching (NEVER raw substring .includes!)
  const uniqueKeywords = Array.from(
    new Set((item.requiredKeywords ?? []).map((kw) => normalizeSpanish(kw)).filter(Boolean)),
  );
  const matchedKeywords = uniqueKeywords.filter((kw) =>
    containsOrderedSequence(tokens, kw.split(' ')),
  );
  // Require minimum length AND unique words for task completion
  const taskCompleted =
    totalWords >= Math.ceil(minWords * 0.75) &&
    uniqueWords >= Math.ceil(minUniqueWords * 0.75) &&
    hasClauseVerb &&
    matchedKeywords.length >= (uniqueKeywords.length > 0 ? 1 : 0);

  // Morphosyntactic check via deterministic Spanish analyzer
  const analysis = analyzeSpanishText(trimmed, {
    inputChannel: item.skill === 'speaking' ? 'voice' : 'text',
  });

  // Phase 2 Assessment Integrity:
  // Offline open-ended responses NEVER award verified semantic correctness (`correct: false`,
  // `verifiedCorrect: null`) based solely on keyword coverage or lexical diversity.
  // Instead, they report communicative task completion, descriptive structural observations,
  // and invite optional learner self-assessment.
  const structuralObservations: string[] = [
    `Length & lexical diversity: ${totalWords} words, ${uniqueWords} unique (TTR ${Math.round(ttr * 100)}%).`,
    `Topic markers matched: ${matchedKeywords.length} on-topic term(s) via whole-word matching.`,
    analysis.objectiveErrorCount === 0
      ? 'Targeted local grammar checks: 0 objective errors detected.'
      : `Targeted local grammar checks: ${analysis.objectiveErrorCount} objective error(s) — ${analysis.issues
          .filter((i) => i.penalized)
          .map((i) => i.explanationEn)
          .join(' ')}`,
    ...(analysis.abstainedRules.length > 0
      ? [`Abstained on ${analysis.abstainedRules.length} context-dependent construction(s) rather than guessing.`]
      : []),
    selfAssessment
      ? `Learner self-rating recorded: ${selfAssessment}/4.`
      : 'Semantic & pragmatic adequacy cannot be verified offline; use optional self-assessment or an optional AI/human reviewer.',
  ];

  // Descriptive completion score kept separate from verified proficiency (weight = 0 in Rasch model)
  const score = 0;
  const correct = false;

  return {
    score,
    correct,
    taskCompleted,
    evidenceType: 'limited_heuristic',
    requiresSelfAssessment: true,
    feedbackEn: `Task completion: ${taskCompleted ? 'Completed' : 'Incomplete'} (unverified offline semantic assessment). ${structuralObservations.join(' ')}`,
  };
}

export function gradeDiagnosticItem(
  item: DiagnosticItem,
  userAnswer: string,
  latencyMs: number,
  options: {
    transcriptUsed?: boolean;
    selfAssessment?: 1 | 2 | 3 | 4;
  } = {},
): DiagnosticGradeResult {
  const trimmed = userAnswer.trim();
  if (!trimmed) {
    return {
      score: 0,
      correct: false,
      taskCompleted: false,
      evidenceType: 'verified_response',
      requiresSelfAssessment: false,
      feedbackEn: 'No response provided.',
    };
  }

  // Open writing / speaking rubric (anti-gaming + explicit limited-offline disclosure)
  if (item.skill === 'writing' || item.skill === 'speaking') {
    return gradeOpenResponseOffline(item, trimmed, options.selfAssessment);
  }

  // Objective choice / lexical / conjugation item using strict strategy grading (NO token overlap!)
  const strategy =
    item.gradingStrategy ??
    (item.options && item.options.length > 0
      ? 'exact_choice'
      : item.skill === 'grammar'
        ? 'conjugation_target'
        : 'exact_lexical');

  const evalResult = gradeExerciseAnswer(trimmed, {
    strategy,
    expectedAnswer: item.expectedAnswer,
    acceptedAnswers: item.acceptedAnswers,
    accentSensitive: strategy === 'conjugation_target' && /[áéíóú]/.test(item.expectedAnswer),
  });

  // Listening item answered with text transcript visible does NOT receive verified audio-only listening credit
  const isListeningWithTranscript = item.skill === 'listening' && Boolean(options.transcriptUsed);
  const evidenceType: LearningEvidenceType = isListeningWithTranscript
    ? 'limited_heuristic'
    : 'verified_response';

  const latencyNote =
    latencyMs > 30_000 && evalResult.correct
      ? ' Correct, though retrieval took >30s—good candidate for fluency speed drills.'
      : '';
  const transcriptNote = isListeningWithTranscript
    ? ' (Answered using text transcript fallback — excluded from verified audio-only listening proficiency.)'
    : '';

  return {
    score: evalResult.score,
    correct: evalResult.correct,
    taskCompleted: true,
    evidenceType,
    requiresSelfAssessment: false,
    feedbackEn:
      (evalResult.correct
        ? evalResult.accentWarning
          ? `Accepted (watch written accent marks: "${item.expectedAnswer}"). ${item.explanationEn}`
          : `Correct. ${item.explanationEn}`
        : `${evalResult.diagnosticNote ? `${evalResult.diagnosticNote} ` : ''}Expected "${item.expectedAnswer}". ${item.explanationEn}`) +
      latencyNote +
      transcriptNote,
  };
}

export function applyDiagnosticResponse(
  run: DiagnosticRunRecord,
  item: DiagnosticItem,
  userAnswer: string,
  latencyMs: number,
  now: Date = new Date(),
  options: { transcriptUsed?: boolean; selfAssessment?: 1 | 2 | 3 | 4 } = {},
): {
  updatedRun: DiagnosticRunRecord;
  event: LearningEvent;
  feedbackEn: string;
  grade: DiagnosticGradeResult;
} {
  const graded = gradeDiagnosticItem(item, userAnswer, latencyMs, options);
  const iso = now.toISOString();

  const response: DiagnosticResponseRecord = {
    itemId: item.id,
    skill: item.skill,
    receptiveOrProductive: item.receptiveOrProductive,
    cefr: item.cefr,
    difficulty: item.difficulty,
    userAnswer,
    score: graded.score,
    correct: graded.correct,
    taskCompleted: graded.taskCompleted,
    evidenceType: graded.evidenceType,
    selfAssessment: options.selfAssessment,
    transcriptUsed: options.transcriptUsed,
    latencyMs,
    answeredAt: iso,
  };

  const allResponses = [...run.responses, response];
  // Recompute global diagnostic theta using strictly dichotomous verified outcomes y in {0, 1}
  const verifiedRaschObs = allResponses
    .filter((r) => r.evidenceType === 'verified_response')
    .map((r) => ({
      difficulty: r.difficulty,
      outcome: (r.correct ? 1 : 0) as 0 | 1,
      weight: 1.0,
    }));
  const posterior = estimateRaschPosterior(verifiedRaschObs);

  const updatedRun: DiagnosticRunRecord = {
    ...run,
    currentTheta: posterior.mean,
    currentPosteriorSd: posterior.sd,
    updatedAt: iso,
    responses: allResponses,
  };

  const event: LearningEvent = {
    id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ownerId: run.ownerId,
    timestamp: iso,
    kind: run.kind === 'recalibration' ? 'recalibration' : 'diagnostic',
    skill: item.skill,
    receptiveOrProductive: item.receptiveOrProductive,
    evidenceType: graded.evidenceType,
    completed: graded.taskCompleted,
    verifiedCorrect: graded.evidenceType === 'verified_response' ? graded.correct : null,
    itemId: item.id,
    conceptId: item.conceptId,
    cefr: item.cefr,
    difficulty: item.difficulty,
    score: graded.score,
    correct: graded.correct,
    latencyMs,
    selfAssessment: options.selfAssessment,
    isAssessmentItem: true,
    metadata: {
      diagnosticRunId: run.id,
      thetaAfter: posterior.mean,
      posteriorSdAfter: posterior.sd,
      transcriptUsed: Boolean(options.transcriptUsed),
    },
  };

  return { updatedRun, event, feedbackEn: graded.feedbackEn, grade: graded };
}

export function finalizeDiagnosticRun(
  run: DiagnosticRunRecord,
  allLearnerEvents: LearningEvent[],
  now: Date = new Date(),
): DiagnosticRunRecord {
  const estimates: SkillEstimate[] = computeSkillEstimatesFromEvents(allLearnerEvents, now);
  return {
    ...run,
    status: 'completed',
    completedAt: now.toISOString(),
    updatedAt: now.toISOString(),
    skillEstimates: estimates,
  };
}
