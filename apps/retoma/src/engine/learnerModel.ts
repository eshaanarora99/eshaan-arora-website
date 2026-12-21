import type {
  CefrLevel,
  GrammarConcept,
  GrammarMasteryRecord,
  LearningEvent,
  SkillDomain,
  SkillEstimate,
} from '../types/domain';

export const ALL_SKILLS: Array<{
  skill: SkillDomain;
  label: string;
  receptiveOrProductive: 'receptive' | 'productive';
}> = [
  { skill: 'reading', label: 'Reading Comprehension', receptiveOrProductive: 'receptive' },
  { skill: 'listening', label: 'Listening Comprehension', receptiveOrProductive: 'receptive' },
  { skill: 'vocab_recognition', label: 'Vocabulary Recognition', receptiveOrProductive: 'receptive' },
  { skill: 'vocab_production', label: 'Unaided Vocabulary Production', receptiveOrProductive: 'productive' },
  { skill: 'grammar', label: 'Grammar & Morphosyntax', receptiveOrProductive: 'productive' },
  { skill: 'writing', label: 'Written Production', receptiveOrProductive: 'productive' },
  { skill: 'speaking', label: 'Spoken Production', receptiveOrProductive: 'productive' },
];

export function cefrToDifficulty(cefr: CefrLevel): number {
  switch (cefr) {
    case 'A1':
      return -1.6;
    case 'A2':
      return -0.9;
    case 'B1':
      return 0.0;
    case 'B2':
      return 0.9;
    case 'C1':
      return 1.7;
  }
}

export function thetaToCefr(theta: number): CefrLevel {
  if (theta < -1.25) return 'A1';
  if (theta < -0.45) return 'A2';
  if (theta < 0.45) return 'B1';
  if (theta < 1.25) return 'B2';
  return 'C1';
}

export function thetaToPct(theta: number): number {
  // Maps [-2.0, +2.0] smoothly to [0, 100]
  const clamped = Math.max(-2, Math.min(2, theta));
  return Math.round(((clamped + 2) / 4) * 100);
}

export function confidenceFromSample(n: number, standardError: number): SkillEstimate['confidence'] {
  if (n === 0) return 'insufficient';
  if (n < 3 || standardError > 0.7) return 'low';
  if (n < 8 || standardError > 0.42) return 'moderate';
  return 'high';
}

/**
 * Event-sourced skill estimation.
 * Recomputes every skill estimate purely from immutable LearningEvents so
 * scoring algorithms can evolve without corrupting historical data.
 */
export function computeSkillEstimatesFromEvents(
  events: LearningEvent[],
  now: Date = new Date(),
): SkillEstimate[] {
  return ALL_SKILLS.map(({ skill, receptiveOrProductive }) => {
    const skillEvents = events
      .filter((e) => e.skill === skill)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    const n = skillEvents.length;
    if (n === 0) {
      return {
        skill,
        receptiveOrProductive,
        theta: 0.0,
        cefrBand: 'B1',
        scorePct: 50,
        sampleSize: 0,
        standardError: 1.2,
        confidence: 'insufficient',
        evidenceSummary: 'No observations recorded yet. Run the diagnostic or practice to establish an estimate.',
      };
    }

    // Recency-weighted IRT-inspired heuristic update starting from B1 prior (theta = 0.0)
    // Prior weight prevents a single observation from snapping to extreme C1/A1.
    let weightedSum = 0; // prior mean 0.0 * priorWeight 1.2
    let totalWeight = 1.2;
    let correctCount = 0;
    let totalScore = 0;
    const diagnosticCount = skillEvents.filter((e) => e.isAssessmentItem).length;

    for (const ev of skillEvents) {
      const ageDays = Math.max(
        0,
        (now.getTime() - new Date(ev.timestamp).getTime()) / (1000 * 60 * 60 * 24),
      );
      // Gentle recency decay (half-life ~90 days) so older evidence fades smoothly
      const recencyWeight = Math.exp(-ageDays / 130);
      // Independent assessment items carry slightly higher diagnostic weight
      const assessmentWeight = ev.isAssessmentItem ? 1.35 : 1.0;
      const w = recencyWeight * assessmentWeight;

      const itemDiff = cefrToDifficulty(ev.cefr);
      // Implied ability contribution centered on item difficulty
      const impliedTheta = itemDiff + (ev.score - 0.5) * 1.6;
      weightedSum += w * impliedTheta;
      totalWeight += w;

      if (ev.correct) correctCount += 1;
      totalScore += ev.score;
    }

    const theta = Number(Math.max(-2.0, Math.min(2.0, weightedSum / totalWeight)).toFixed(2));
    // Standard error shrinks with sqrt(effective sample size)
    const standardError = Number(Math.max(0.18, 1.15 / Math.sqrt(n + 0.8)).toFixed(2));
    const confidence = confidenceFromSample(n, standardError);
    const cefrBand = thetaToCefr(theta);
    const avgScorePct = Math.round((totalScore / n) * 100);

    const evidenceSummary = `Based on n=${n} observations (${correctCount}/${n} accurate, avg ${avgScorePct}%, ${diagnosticCount} assessment items; SE ±${standardError}). Informal estimate only—not formal CEFR certification.`;

    return {
      skill,
      receptiveOrProductive,
      theta,
      cefrBand,
      scorePct: thetaToPct(theta),
      sampleSize: n,
      standardError,
      confidence,
      evidenceSummary,
    };
  });
}

export function summarizeReceptiveVsProductive(estimates: SkillEstimate[]): {
  receptiveMeanTheta: number;
  productiveMeanTheta: number;
  receptiveCefr: CefrLevel;
  productiveCefr: CefrLevel;
  receptiveN: number;
  productiveN: number;
  gapNote: string;
} {
  const receptive = estimates.filter((e) => e.receptiveOrProductive === 'receptive' && e.sampleSize > 0);
  const productive = estimates.filter((e) => e.receptiveOrProductive === 'productive' && e.sampleSize > 0);

  const receptiveN = receptive.reduce((sum, e) => sum + e.sampleSize, 0);
  const productiveN = productive.reduce((sum, e) => sum + e.sampleSize, 0);

  const receptiveMeanTheta =
    receptive.length > 0
      ? Number((receptive.reduce((s, e) => s + e.theta, 0) / receptive.length).toFixed(2))
      : 0;
  const productiveMeanTheta =
    productive.length > 0
      ? Number((productive.reduce((s, e) => s + e.theta, 0) / productive.length).toFixed(2))
      : 0;

  let gapNote = 'Complete both receptive and productive items to compare comprehension against spontaneous output.';
  if (receptiveN > 0 && productiveN > 0) {
    const diff = receptiveMeanTheta - productiveMeanTheta;
    if (diff >= 0.35) {
      gapNote =
        'Receptive comprehension currently outpaces active production—classic returning-learner profile. Daily sessions will prioritize unaided recall and pushed output.';
    } else if (diff <= -0.35) {
      gapNote =
        'Productive performance is currently stronger than measured receptive input; adding higher-level reading and listening passages will widen lexical range.';
    } else {
      gapNote = 'Receptive and productive estimates are broadly balanced given current evidence.';
    }
  }

  return {
    receptiveMeanTheta,
    productiveMeanTheta,
    receptiveCefr: thetaToCefr(receptiveMeanTheta),
    productiveCefr: thetaToCefr(productiveMeanTheta),
    receptiveN,
    productiveN,
    gapNote,
  };
}

/**
 * Recompute per-concept grammar mastery from immutable LearningEvents.
 */
export function recomputeGrammarMasteryFromEvents(
  ownerId: string,
  concepts: GrammarConcept[],
  events: LearningEvent[],
  now: Date = new Date(),
): GrammarMasteryRecord[] {
  const isoNow = now.toISOString();
  return concepts.map((concept) => {
    const related = events
      .filter((e) => e.conceptId === concept.id)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    const n = related.length;
    if (n === 0) {
      return {
        id: `${ownerId}:${concept.id}`,
        ownerId,
        conceptId: concept.id,
        cefr: concept.cefr,
        mastery: 0.5, // Neutral uninformative prior
        standardError: 0.45,
        sampleSize: 0,
        recentCorrect: 0,
        updatedAt: isoNow,
      };
    }

    // Beta-binomial style smoothing with recency decay
    let alpha = 1.5;
    let beta = 1.5;
    for (const ev of related) {
      const ageDays = Math.max(
        0,
        (now.getTime() - new Date(ev.timestamp).getTime()) / (1000 * 60 * 60 * 24),
      );
      const decay = Math.exp(-ageDays / 90);
      alpha += ev.score * decay;
      beta += (1 - ev.score) * decay;
    }

    const mastery = Number((alpha / (alpha + beta)).toFixed(3));
    const variance = (alpha * beta) / ((alpha + beta) ** 2 * (alpha + beta + 1));
    const standardError = Number(Math.sqrt(variance).toFixed(3));
    const recentSlice = related.slice(-5);
    const recentCorrect = recentSlice.filter((e) => e.correct).length;

    return {
      id: `${ownerId}:${concept.id}`,
      ownerId,
      conceptId: concept.id,
      cefr: concept.cefr,
      mastery,
      standardError,
      sampleSize: n,
      recentCorrect,
      lastPracticedAt: related[related.length - 1].timestamp,
      updatedAt: isoNow,
    };
  });
}
