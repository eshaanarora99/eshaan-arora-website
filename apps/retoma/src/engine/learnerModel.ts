import type {
  CefrLevel,
  GrammarConcept,
  GrammarMasteryRecord,
  LearningEvidenceType,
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

// Documented Bayesian Rasch (1PL IRT) prior & grid constants
export const RASCH_PRIOR_MEAN = 0.0; // B1 returning-learner prior center
export const RASCH_PRIOR_SD = 1.15; // Weakly informative regularizing prior
const GRID_MIN = -3.5;
const GRID_MAX = 3.5;
const GRID_STEP = 0.05;
const THETA_GRID: number[] = [];
for (let x = GRID_MIN; x <= GRID_MAX + 1e-9; x += GRID_STEP) {
  THETA_GRID.push(Number(x.toFixed(4)));
}

/**
 * Provisional, uncalibrated Rasch item difficulty parameters b_i by CEFR band.
 * Explicitly disclosed as provisional heuristics until calibrated empirically
 * against external DELE/SIELE performance data.
 */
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

/**
 * Provisional, uncalibrated logit thresholds mapping posterior mean theta to CEFR bands.
 */
export function thetaToCefr(theta: number): CefrLevel {
  if (theta < -1.25) return 'A1';
  if (theta < -0.45) return 'A2';
  if (theta < 0.45) return 'B1';
  if (theta < 1.25) return 'B2';
  return 'C1';
}

export function thetaToPct(theta: number): number {
  const clamped = Math.max(-2.5, Math.min(2.5, theta));
  return Math.round(((clamped + 2.5) / 5) * 100);
}

export interface RaschObservation {
  difficulty: number; // Provisional item difficulty b_i
  outcome: number; // y_i in [0, 1] (0 = incorrect, 1 = correct, or fractional graded score)
  weight: number; // Evidence reliability weight w_i >= 0
}

export interface RaschPosterior {
  mean: number; // EAP posterior mean E[theta | y]
  sd: number; // Posterior standard deviation (uncertainty incorporating Fisher info + prior)
  ciLow: number; // 2.5th percentile of posterior (95% credible interval lower bound)
  ciHigh: number; // 97.5th percentile of posterior (95% credible interval upper bound)
  effectiveInformation: number; // Posterior precision minus prior precision
}

function sigmoid(z: number): number {
  if (z >= 0) {
    const e = Math.exp(-z);
    return 1 / (1 + e);
  }
  const e = Math.exp(z);
  return e / (1 + e);
}

/**
 * Exact numerical Bayesian 1PL (Rasch) posterior estimation over a fine grid.
 *
 * Model:
 *   Prior:       theta ~ N(priorMean, priorSd^2)
 *   Likelihood:  log L_i(theta) = w_i * [ y_i * log(sigmoid(theta - b_i))
 *                                       + (1 - y_i) * log(1 - sigmoid(theta - b_i)) ]
 *
 * Monotonicity theorem (Monotone Likelihood Ratio):
 *   Because d/dtheta log(sigmoid(theta - b)) = 1 - p > 0 everywhere and
 *   d/dtheta log(1 - sigmoid(theta - b)) = -p < 0 everywhere, adding any
 *   correct observation (y = 1, w > 0) STRICTLY increases the posterior mean
 *   and adding any incorrect observation (y = 0, w > 0) STRICTLY decreases it,
 *   regardless of item difficulty b_i.
 */
export function estimateRaschPosterior(
  observations: RaschObservation[],
  priorMean = RASCH_PRIOR_MEAN,
  priorSd = RASCH_PRIOR_SD,
): RaschPosterior {
  const validObs = observations.filter((o) => o.weight > 0);
  const invPriorVar = 1 / (priorSd * priorSd);
  const logUnnorm = new Array<number>(THETA_GRID.length);
  let maxLog = -Infinity;

  for (let k = 0; k < THETA_GRID.length; k += 1) {
    const theta = THETA_GRID[k];
    // Gaussian log prior (up to additive constant)
    let lp = -0.5 * (theta - priorMean) * (theta - priorMean) * invPriorVar;

    for (let i = 0; i < validObs.length; i += 1) {
      const obs = validObs[i];
      const y = Math.max(0, Math.min(1, obs.outcome));
      const p = Math.min(1 - 1e-12, Math.max(1e-12, sigmoid(theta - obs.difficulty)));
      lp += obs.weight * (y * Math.log(p) + (1 - y) * Math.log(1 - p));
    }

    logUnnorm[k] = lp;
    if (lp > maxLog) maxLog = lp;
  }

  // Log-sum-exp normalization
  const weights = new Array<number>(THETA_GRID.length);
  let sumW = 0;
  for (let k = 0; k < THETA_GRID.length; k += 1) {
    const w = Math.exp(logUnnorm[k] - maxLog);
    weights[k] = w;
    sumW += w;
  }

  // Posterior mean (EAP)
  let mean = 0;
  for (let k = 0; k < THETA_GRID.length; k += 1) {
    weights[k] /= sumW;
    mean += THETA_GRID[k] * weights[k];
  }

  // Posterior variance & SD + 95% credible interval from CDF
  let variance = 0;
  let cdf = 0;
  let ciLow = THETA_GRID[0];
  let ciHigh = THETA_GRID[THETA_GRID.length - 1];
  let foundLow = false;
  let foundHigh = false;

  for (let k = 0; k < THETA_GRID.length; k += 1) {
    const theta = THETA_GRID[k];
    const pk = weights[k];
    variance += (theta - mean) * (theta - mean) * pk;
    cdf += pk;
    if (!foundLow && cdf >= 0.025) {
      ciLow = theta;
      foundLow = true;
    }
    if (!foundHigh && cdf >= 0.975) {
      ciHigh = theta;
      foundHigh = true;
    }
  }

  const sd = Math.sqrt(Math.max(1e-6, variance));
  const fisherInfo = validObs.reduce((acc, obs) => {
    const p = sigmoid(mean - obs.difficulty);
    return acc + obs.weight * p * (1 - p);
  }, 0);

  return {
    mean: Number(mean.toFixed(3)),
    sd: Number(sd.toFixed(3)),
    ciLow: Number(ciLow.toFixed(2)),
    ciHigh: Number(ciHigh.toFixed(2)),
    effectiveInformation: Number(fisherInfo.toFixed(3)),
  };
}

export function inferEvidenceType(ev: LearningEvent): LearningEvidenceType {
  if (ev.evidenceType) return ev.evidenceType;
  if (ev.kind === 'activity_completion') return 'activity_completion';
  if (ev.kind === 'vocab_review') {
    return ev.verifiedCorrect !== undefined && ev.verifiedCorrect !== null
      ? 'verified_response'
      : 'self_rated_fsrs';
  }
  if (ev.kind === 'writing_summary' || ev.kind === 'speaking_summary' || ev.kind === 'conversation_turn') {
    return 'limited_heuristic';
  }
  if (ev.kind === 'diagnostic' && (ev.skill === 'writing' || ev.skill === 'speaking')) {
    return 'limited_heuristic';
  }
  return 'verified_response';
}

function evidenceWeightForEvent(ev: LearningEvent): number {
  const type = inferEvidenceType(ev);
  switch (type) {
    case 'activity_completion':
      // Completing an ungraded activity NEVER counts as evidence of ability
      return 0;
    case 'verified_response':
      return ev.isAssessmentItem ? 1.0 : 0.85;
    case 'limited_heuristic':
      // Offline open-ended heuristics have limited semantic visibility -> lower information weight
      return 0.35;
    case 'self_rated_fsrs':
      // Self-rated recall informs SRS scheduling primarily; modest weight in proficiency estimate
      return 0.3;
  }
}

export function confidenceFromPosterior(
  verifiedN: number,
  totalContributingN: number,
  posteriorSd: number,
): SkillEstimate['confidence'] {
  if (totalContributingN === 0) return 'insufficient';
  if (verifiedN === 0 && totalContributingN > 0) return 'low';
  if (verifiedN < 3 || posteriorSd > 0.78) return 'low';
  if (verifiedN < 8 || posteriorSd > 0.48) return 'moderate';
  return 'high';
}

/**
 * Event-sourced skill estimation powered by Bayesian 1PL (Rasch) numerical integration.
 * Recomputes every skill estimate purely from immutable LearningEvents.
 */
export function computeSkillEstimatesFromEvents(
  events: LearningEvent[],
  _now: Date = new Date(),
): SkillEstimate[] {
  return ALL_SKILLS.map(({ skill, receptiveOrProductive }) => {
    const skillEvents = events
      .filter((e) => e.skill === skill)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    const contributingEvents = skillEvents.filter((e) => evidenceWeightForEvent(e) > 0);
    const verifiedEvents = contributingEvents.filter(
      (e) => inferEvidenceType(e) === 'verified_response',
    );
    const limitedEvents = contributingEvents.filter(
      (e) => inferEvidenceType(e) !== 'verified_response',
    );

    const n = contributingEvents.length;
    if (n === 0) {
      return {
        skill,
        receptiveOrProductive,
        theta: RASCH_PRIOR_MEAN,
        cefrBand: 'B1',
        scorePct: 50,
        sampleSize: 0,
        verifiedSampleSize: 0,
        limitedSampleSize: 0,
        standardError: RASCH_PRIOR_SD,
        ciLow: Number((RASCH_PRIOR_MEAN - 1.96 * RASCH_PRIOR_SD).toFixed(2)),
        ciHigh: Number((RASCH_PRIOR_MEAN + 1.96 * RASCH_PRIOR_SD).toFixed(2)),
        confidence: 'insufficient',
        evidenceSummary:
          'No graded evidence recorded yet (ungraded completions are excluded). Run the diagnostic or verified drills to establish an estimate.',
      };
    }

    const observations: RaschObservation[] = contributingEvents.map((ev) => ({
      difficulty: typeof ev.difficulty === 'number' ? ev.difficulty : cefrToDifficulty(ev.cefr),
      outcome: ev.score,
      weight: evidenceWeightForEvent(ev),
    }));

    const posterior = estimateRaschPosterior(observations);
    const confidence = confidenceFromPosterior(verifiedEvents.length, n, posterior.sd);
    const cefrBand = thetaToCefr(posterior.mean);
    const verifiedCorrectCount = verifiedEvents.filter((e) =>
      e.verifiedCorrect !== undefined && e.verifiedCorrect !== null ? e.verifiedCorrect : e.correct,
    ).length;

    const evidenceParts = [
      `Bayesian Rasch EAP θ=${posterior.mean.toFixed(2)} (95% CI [${posterior.ciLow}, ${posterior.ciHigh}], posterior SD ±${posterior.sd.toFixed(2)}).`,
      `Verified items: ${verifiedEvents.length} (${verifiedCorrectCount}/${verifiedEvents.length} accurate); limited/self-rated items: ${limitedEvents.length}.`,
      'Provisional uncalibrated CEFR thresholds — not formal CEFR certification.',
    ];

    return {
      skill,
      receptiveOrProductive,
      theta: posterior.mean,
      cefrBand,
      scorePct: thetaToPct(posterior.mean),
      sampleSize: n,
      verifiedSampleSize: verifiedEvents.length,
      limitedSampleSize: limitedEvents.length,
      standardError: posterior.sd,
      ciLow: posterior.ciLow,
      ciHigh: posterior.ciHigh,
      confidence,
      evidenceSummary: evidenceParts.join(' '),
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

  // Precision-weighted mean across skills within each modality
  const precisionMean = (list: SkillEstimate[]) => {
    if (list.length === 0) return 0;
    let num = 0;
    let den = 0;
    for (const s of list) {
      const prec = 1 / Math.max(0.04, s.standardError * s.standardError);
      num += s.theta * prec;
      den += prec;
    }
    return Number((num / den).toFixed(2));
  };

  const receptiveMeanTheta = precisionMean(receptive);
  const productiveMeanTheta = precisionMean(productive);

  let gapNote =
    'Complete both receptive and productive items to compare comprehension against spontaneous output.';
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
 * Recompute per-concept grammar mastery from immutable verified LearningEvents.
 * Excludes ungraded activity completions.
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
      .filter(
        (e) =>
          e.conceptId === concept.id &&
          inferEvidenceType(e) !== 'activity_completion',
      )
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    const n = related.length;
    if (n === 0) {
      return {
        id: `${ownerId}:${concept.id}`,
        ownerId,
        conceptId: concept.id,
        cefr: concept.cefr,
        mastery: 0.5,
        standardError: 0.45,
        sampleSize: 0,
        recentCorrect: 0,
        updatedAt: isoNow,
      };
    }

    // Beta-binomial conjugate posterior with weak Beta(1.5, 1.5) prior
    let alpha = 1.5;
    let beta = 1.5;
    for (const ev of related) {
      const w = inferEvidenceType(ev) === 'verified_response' ? 1.0 : 0.4;
      alpha += ev.score * w;
      beta += (1 - ev.score) * w;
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
