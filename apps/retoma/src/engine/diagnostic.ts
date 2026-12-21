import type {
  DiagnosticItem,
  DiagnosticResponseRecord,
  DiagnosticRunRecord,
  LearningEvent,
  SkillDomain,
  SkillEstimate,
} from '../types/domain';
import { analyzeSpanishText } from './errorAnalyzer';
import { computeSkillEstimatesFromEvents } from './learnerModel';
import { countWords, evaluateShortSpanishAnswer, normalizeSpanish } from './spanishText';

export const DIAGNOSTIC_CORE_SKILLS: SkillDomain[] = [
  'reading',
  'listening',
  'vocab_recognition',
  'vocab_production',
  'grammar',
  'writing',
];

export function createDiagnosticRun(
  ownerId: string,
  kind: 'initial_diagnostic' | 'recalibration' = 'initial_diagnostic',
  now: Date = new Date(),
): DiagnosticRunRecord {
  const iso = now.toISOString();
  return {
    id: `diag-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ownerId,
    kind,
    status: 'in_progress',
    startedAt: iso,
    updatedAt: iso,
    currentTheta: 0.0, // Always starts centered at CEFR B1
    responses: [],
  };
}

/**
 * Selects the next adaptive diagnostic item:
 * - Covers all 6 core skills (plus optional speaking when includeSpeaking=true)
 * - Starts each skill near B1 (or current adaptive theta)
 * - Adapts up toward B2/C1 after correct answers and down toward A2 after misses
 * - Guarantees 2 items per receptive/short-answer skill and 1-2 items for writing/speaking
 */
export function selectNextDiagnosticItem(
  run: DiagnosticRunRecord,
  itemBank: DiagnosticItem[],
  includeSpeaking: boolean,
): DiagnosticItem | null {
  const answeredIds = new Set(run.responses.map((r) => r.itemId));
  const targetSkills: SkillDomain[] = includeSpeaking
    ? [...DIAGNOSTIC_CORE_SKILLS, 'speaking']
    : [...DIAGNOSTIC_CORE_SKILLS];

  const desiredPerSkill: Record<SkillDomain, number> = {
    reading: 2,
    listening: 2,
    vocab_recognition: 2,
    vocab_production: 2,
    grammar: 2,
    writing: 1,
    speaking: includeSpeaking ? 1 : 0,
  };

  // Round-robin by fewest responses so pausing early still yields broad coverage
  const counts = targetSkills.map((skill) => ({
    skill,
    count: run.responses.filter((r) => r.skill === skill).length,
    target: desiredPerSkill[skill],
  }));

  const remaining = counts.filter((c) => c.count < c.target);
  if (remaining.length === 0) return null;

  remaining.sort((a, b) => a.count - b.count);
  const nextSkill = remaining[0].skill;

  const candidates = itemBank.filter((item) => item.skill === nextSkill && !answeredIds.has(item.id));
  if (candidates.length === 0) return null;

  // Estimate target difficulty for this skill
  const skillResponses = run.responses.filter((r) => r.skill === nextSkill);
  let targetDiff = run.currentTheta;
  if (skillResponses.length === 0) {
    // First item in a skill starts near current global theta clamped around B1 ([-0.3, 0.4])
    targetDiff = Math.max(-0.3, Math.min(0.4, run.currentTheta));
  } else {
    const last = skillResponses[skillResponses.length - 1];
    targetDiff = last.correct ? last.difficulty + 0.9 : last.difficulty - 0.9;
  }

  candidates.sort((a, b) => Math.abs(a.difficulty - targetDiff) - Math.abs(b.difficulty - targetDiff));
  return candidates[0];
}

export function gradeDiagnosticItem(
  item: DiagnosticItem,
  userAnswer: string,
  latencyMs: number,
): { score: number; correct: boolean; feedbackEn: string } {
  const trimmed = userAnswer.trim();
  if (!trimmed) {
    return { score: 0, correct: false, feedbackEn: 'No response provided.' };
  }

  // Open writing / speaking rubric (deterministic, transparent)
  if (item.skill === 'writing' || item.skill === 'speaking') {
    const words = countWords(trimmed);
    const minWords = item.minWords ?? 12;
    const lengthScore = Math.min(1, words / minWords);

    const normalized = normalizeSpanish(trimmed);
    const keywords = item.requiredKeywords ?? [];
    const hits = keywords.filter((kw) => normalized.includes(normalizeSpanish(kw))).length;
    const keywordScore = keywords.length > 0 ? Math.min(1, hits / Math.min(2, keywords.length)) : 0.8;

    const analysis = analyzeSpanishText(trimmed, {
      inputChannel: item.skill === 'speaking' ? 'voice' : 'text',
    });
    const errorPenalty = Math.min(0.45, analysis.objectiveErrorCount * 0.18);

    const rawScore = Math.max(0, Math.min(1, lengthScore * 0.45 + keywordScore * 0.55 - errorPenalty));
    const score = Number(rawScore.toFixed(2));
    const correct = score >= 0.65;

    const parts: string[] = [
      `Word count: ${words} (target ≥ ${minWords}).`,
      analysis.objectiveErrorCount === 0
        ? 'No objective morphosyntactic errors detected.'
        : `Detected ${analysis.objectiveErrorCount} objective error(s): ${analysis.issues
            .filter((i) => i.penalized)
            .map((i) => i.explanationEn)
            .join(' ')}`,
    ];

    return { score, correct, feedbackEn: parts.join(' ') };
  }

  // Objective choice or short-answer production
  const evalResult = evaluateShortSpanishAnswer(trimmed, item.expectedAnswer, item.acceptedAnswers);
  // Slight fluency bonus/penalty never overrides correctness; kept transparent
  const latencyNote =
    latencyMs > 30_000 && evalResult.correct
      ? ' Correct, though retrieval took >30s—good candidate for fluency speed drills.'
      : '';

  return {
    score: evalResult.score,
    correct: evalResult.correct,
    feedbackEn: evalResult.correct
      ? (evalResult.accentWarning
          ? `Accepted (watch written accent marks: "${item.expectedAnswer}"). ${item.explanationEn}`
          : `Correct. ${item.explanationEn}`) + latencyNote
      : `Expected "${item.expectedAnswer}". ${item.explanationEn}`,
  };
}

export function applyDiagnosticResponse(
  run: DiagnosticRunRecord,
  item: DiagnosticItem,
  userAnswer: string,
  latencyMs: number,
  now: Date = new Date(),
): {
  updatedRun: DiagnosticRunRecord;
  event: LearningEvent;
  feedbackEn: string;
} {
  const graded = gradeDiagnosticItem(item, userAnswer, latencyMs);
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
    latencyMs,
    answeredAt: iso,
  };

  // Adaptive global theta step (diminishing step size as evidence accrues)
  const stepSize = Math.max(0.2, 0.55 / Math.sqrt(run.responses.length + 1));
  const delta = (graded.score - 0.5) * 2 * stepSize;
  const nextTheta = Number(Math.max(-2.0, Math.min(2.0, run.currentTheta + delta)).toFixed(2));

  const updatedRun: DiagnosticRunRecord = {
    ...run,
    currentTheta: nextTheta,
    updatedAt: iso,
    responses: [...run.responses, response],
  };

  const event: LearningEvent = {
    id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ownerId: run.ownerId,
    timestamp: iso,
    kind: run.kind === 'recalibration' ? 'recalibration' : 'diagnostic',
    skill: item.skill,
    receptiveOrProductive: item.receptiveOrProductive,
    itemId: item.id,
    conceptId: item.conceptId,
    cefr: item.cefr,
    score: graded.score,
    correct: graded.correct,
    latencyMs,
    isAssessmentItem: true,
    metadata: {
      diagnosticRunId: run.id,
      thetaAfter: nextTheta,
    },
  };

  return { updatedRun, event, feedbackEn: graded.feedbackEn };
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
