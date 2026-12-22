import type {
  CefrLevel,
  GrammarConcept,
  GrammarMasteryRecord,
  LearningEvidenceType,
  LearningEvent,
  SkillDomain,
  SkillEstimate,
} from '../types/domain';

export const LEARNER_MODEL_VERSION = 'rasch-1pl-v2.0';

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

// Documented Bayesian Rasch (1PL IRT) prior & quadrature grid constants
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
 * Explicitly disclosed as provisional heuristics until empirical calibration
 * against external DELE/SIELE performance data becomes available.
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
  /**
   * Dichotomous verified outcome y_i in {0, 1}.
   *
   * IMPORTANT MATHEMATICAL INVARIANT (Phase 2):
   * In a binary 1PL Rasch log-likelihood, d/dtheta log L_i(theta) = y_i - p_i(theta).
   * If fractional partial credit 0 < y_i < 1 were fed directly on an INCORRECT verdict
   * (e.g., y_i = 0.25 on a hard C1 item where p_i(0) = 0.154), then y_i - p_i > 0,
   * which would paradoxically INCREASE theta after an incorrect answer!
   * Therefore, dichotomous verified estimation strictly uses y_i in {0, 1}, while
   * fractional partial credit remains preserved in raw LearningEvents for UI feedback
   * and future polytomous Graded Response Model (GRM) / Partial Credit Model (PCM) work.
   */
  outcome: 0 | 1;
  weight: number; // Non-negative reliability / de-correlation weight w_i >= 0
}

export interface RaschPosterior {
  mean: number; // EAP posterior mean E[theta | y]
  sd: number; // Posterior standard deviation (uncertainty incorporating Fisher info + prior)
  ciLow: number; // 2.5th percentile of posterior (95% credible interval lower bound)
  ciHigh: number; // 97.5th percentile of posterior (95% credible interval upper bound)
  effectiveInformation: number; // Fisher information at posterior mean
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
 * Strictly monotone under dichotomous y in {0, 1} for every item difficulty b_i.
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
    let lp = -0.5 * (theta - priorMean) * (theta - priorMean) * invPriorVar;

    for (let i = 0; i < validObs.length; i += 1) {
      const obs = validObs[i];
      const y = obs.outcome === 1 ? 1 : 0;
      const p = Math.min(1 - 1e-12, Math.max(1e-12, sigmoid(theta - obs.difficulty)));
      lp += obs.weight * (y === 1 ? Math.log(p) : Math.log(1 - p));
    }

    logUnnorm[k] = lp;
    if (lp > maxLog) maxLog = lp;
  }

  const weights = new Array<number>(THETA_GRID.length);
  let sumW = 0;
  for (let k = 0; k < THETA_GRID.length; k += 1) {
    const w = Math.exp(logUnnorm[k] - maxLog);
    weights[k] = w;
    sumW += w;
  }

  let mean = 0;
  for (let k = 0; k < THETA_GRID.length; k += 1) {
    weights[k] /= sumW;
    mean += THETA_GRID[k] * weights[k];
  }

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

/**
 * Base evidence weight for Rasch proficiency estimation.
 *
 * Phase 2 Assessment Integrity:
 *  - `verified_response` (objective choice/cloze/grammar/audio-listening): 1.0 (assessment) / 0.85 (practice)
 *  - `limited_heuristic` (offline free-form writing/speaking/transcript fallback): 0.0
 *      -> NEVER awards verified proficiency credit based solely on keyword coverage or TTR!
 *         Preserved in raw events and displayed separately as descriptive/self-rated evidence.
 *  - `self_rated_fsrs`: 0.0 for verified proficiency (tracked in FSRS scheduling & selfRatedCount).
 *  - `activity_completion`: 0.0 (completion != proficiency).
 */
function baseProficiencyWeight(ev: LearningEvent): number {
  const type = inferEvidenceType(ev);
  if (type !== 'verified_response') return 0;
  return ev.isAssessmentItem ? 1.0 : 0.85;
}

/**
 * Computes de-correlated observation weights accounting for:
 *  1. Repeated exposure to the exact same `itemId` (most recent attempt gets full weight,
 *     older repeats decay geometrically by 0.45^k so drilling 1 item 20x cannot collapse SD).
 *  2. Correlated same-day/same-session cluster items on the same `conceptId` (0.85^clusterRank).
 *  3. Optional recency/inactivity decay for `currentTheta` vs `historicalTheta`.
 */
function buildRaschObservations(
  verifiedEventsNewestFirst: LearningEvent[],
  options: { applyRecencyDecay: boolean; now: Date },
): RaschObservation[] {
  const itemRepeatCount = new Map<string, number>();
  const clusterCount = new Map<string, number>();
  const observations: RaschObservation[] = [];

  for (const ev of verifiedEventsNewestFirst) {
    const baseW = baseProficiencyWeight(ev);
    if (baseW <= 0) continue;

    // 1. Repeated-item diminishing exposure weight (newest attempt k=0 gets 1.0, older gets 0.45^k)
    const itemKey = ev.itemId;
    const repIdx = itemRepeatCount.get(itemKey) ?? 0;
    itemRepeatCount.set(itemKey, repIdx + 1);
    const repeatFactor = Math.pow(0.45, repIdx);

    // 2. Correlated evidence dampening within same day + conceptId / sessionId
    const dayKey = ev.timestamp.slice(0, 10);
    const clusterKey = ev.conceptId
      ? `${dayKey}:concept:${ev.conceptId}`
      : ev.sessionId
        ? `${ev.sessionId}:${ev.skill}`
        : `${dayKey}:${ev.kind}`;
    const clusterIdx = clusterCount.get(clusterKey) ?? 0;
    clusterCount.set(clusterKey, clusterIdx + 1);
    const clusterFactor = Math.pow(0.88, Math.min(clusterIdx, 6));

    // 3. Optional recency/accessibility decay for CURRENT accessible proficiency
    let recencyFactor = 1.0;
    if (options.applyRecencyDecay) {
      const ageDays = Math.max(
        0,
        (options.now.getTime() - new Date(ev.timestamp).getTime()) / (1000 * 60 * 60 * 24),
      );
      // Graceful decay after 14 days (half-life ~75 days for current accessibility; floor 0.15)
      recencyFactor = ageDays <= 14 ? 1.0 : Math.max(0.15, Math.exp(-(ageDays - 14) / 108));
    }

    const dichotomousOutcome: 0 | 1 =
      ev.verifiedCorrect !== undefined && ev.verifiedCorrect !== null
        ? ev.verifiedCorrect
          ? 1
          : 0
        : ev.correct
          ? 1
          : 0;

    observations.push({
      difficulty: typeof ev.difficulty === 'number' ? ev.difficulty : cefrToDifficulty(ev.cefr),
      outcome: dichotomousOutcome,
      weight: Number((baseW * repeatFactor * clusterFactor * recencyFactor).toFixed(4)),
    });
  }

  return observations;
}

export function confidenceFromPosterior(
  verifiedUniqueItems: number,
  posteriorSd: number,
): SkillEstimate['confidence'] {
  if (verifiedUniqueItems === 0) return 'insufficient';
  if (verifiedUniqueItems < 3 || posteriorSd > 0.78) return 'low';
  if (verifiedUniqueItems < 8 || posteriorSd > 0.48) return 'moderate';
  return 'high';
}

/**
 * Event-sourced skill estimation (model version `rasch-1pl-v2.0`).
 *
 * Separates:
 *  - `historicalTheta`: All-time demonstrated proficiency (storage strength baseline)
 *  - `theta` (current accessible proficiency): Recency-weighted posterior that widens
 *    uncertainty and gently softens accessibility after prolonged inactivity (>14 days)
 *    without erasing historical evidence.
 */
export function computeSkillEstimatesFromEvents(
  events: LearningEvent[],
  now: Date = new Date(),
): SkillEstimate[] {
  return ALL_SKILLS.map(({ skill, receptiveOrProductive }) => {
    const skillEvents = events
      .filter((e) => e.skill === skill)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); // newest first

    const verifiedEvents = skillEvents.filter((e) => inferEvidenceType(e) === 'verified_response');
    const limitedEvents = skillEvents.filter((e) => inferEvidenceType(e) === 'limited_heuristic');
    const selfRatedEvents = skillEvents.filter((e) => inferEvidenceType(e) === 'self_rated_fsrs');
    const uniqueVerifiedItems = new Set(verifiedEvents.map((e) => e.itemId)).size;

    if (verifiedEvents.length === 0) {
      const extraNote =
        limitedEvents.length > 0 || selfRatedEvents.length > 0
          ? `Recorded ${limitedEvents.length} offline open-ended response(s) and ${selfRatedEvents.length} self-rated FSRS review(s), which provide descriptive feedback but do not establish verified proficiency.`
          : 'No verified observations recorded yet (ungraded completions and self-ratings are kept separate).';

      return {
        skill,
        receptiveOrProductive,
        modelVersion: LEARNER_MODEL_VERSION,
        theta: RASCH_PRIOR_MEAN,
        cefrBand: 'B1',
        historicalTheta: RASCH_PRIOR_MEAN,
        historicalCefrBand: 'B1',
        scorePct: 50,
        sampleSize: 0,
        uniqueItemCount: 0,
        verifiedSampleSize: 0,
        limitedSampleSize: limitedEvents.length,
        selfRatedCount: selfRatedEvents.length,
        standardError: RASCH_PRIOR_SD,
        historicalStandardError: RASCH_PRIOR_SD,
        ciLow: Number((RASCH_PRIOR_MEAN - 1.96 * RASCH_PRIOR_SD).toFixed(2)),
        ciHigh: Number((RASCH_PRIOR_MEAN + 1.96 * RASCH_PRIOR_SD).toFixed(2)),
        daysSinceLastVerified: null,
        inactivityDecayApplied: false,
        confidence: 'insufficient',
        evidenceSummary: `${extraNote} Model ${LEARNER_MODEL_VERSION} (provisional uncalibrated CEFR thresholds).`,
      };
    }

    const daysSinceLastVerified = Math.max(
      0,
      Math.floor(
        (now.getTime() - new Date(verifiedEvents[0].timestamp).getTime()) / (1000 * 60 * 60 * 24),
      ),
    );
    const inactivityDecayApplied = daysSinceLastVerified > 14;

    const historicalObs = buildRaschObservations(verifiedEvents, { applyRecencyDecay: false, now });
    const currentObs = buildRaschObservations(verifiedEvents, { applyRecencyDecay: true, now });

    const historicalPost = estimateRaschPosterior(historicalObs);
    const currentPost = estimateRaschPosterior(currentObs);

    const confidence = confidenceFromPosterior(uniqueVerifiedItems, currentPost.sd);
    const verifiedCorrectCount = verifiedEvents.filter((e) =>
      e.verifiedCorrect !== undefined && e.verifiedCorrect !== null ? e.verifiedCorrect : e.correct,
    ).length;

    const evidenceParts = [
      `Current accessible θ=${currentPost.mean.toFixed(2)} (95% CI [${currentPost.ciLow}, ${currentPost.ciHigh}], SD ±${currentPost.sd.toFixed(2)})`,
      inactivityDecayApplied
        ? `vs. historical baseline θ=${historicalPost.mean.toFixed(2)} (${daysSinceLastVerified}d since last verified item — accessibility uncertainty widened).`
        : `(historical baseline θ=${historicalPost.mean.toFixed(2)}).`,
      `Verified: ${verifiedEvents.length} across ${uniqueVerifiedItems} unique item(s) (${verifiedCorrectCount}/${verifiedEvents.length} accurate); open/limited: ${limitedEvents.length}; self-rated FSRS: ${selfRatedEvents.length}.`,
      `Model ${LEARNER_MODEL_VERSION} · provisional uncalibrated CEFR thresholds.`,
    ];

    return {
      skill,
      receptiveOrProductive,
      modelVersion: LEARNER_MODEL_VERSION,
      theta: currentPost.mean,
      cefrBand: thetaToCefr(currentPost.mean),
      historicalTheta: historicalPost.mean,
      historicalCefrBand: thetaToCefr(historicalPost.mean),
      scorePct: thetaToPct(currentPost.mean),
      sampleSize: verifiedEvents.length,
      uniqueItemCount: uniqueVerifiedItems,
      verifiedSampleSize: verifiedEvents.length,
      limitedSampleSize: limitedEvents.length,
      selfRatedCount: selfRatedEvents.length,
      standardError: currentPost.sd,
      historicalStandardError: historicalPost.sd,
      ciLow: currentPost.ciLow,
      ciHigh: currentPost.ciHigh,
      daysSinceLastVerified,
      inactivityDecayApplied,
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
  const receptive = estimates.filter((e) => e.receptiveOrProductive === 'receptive' && e.verifiedSampleSize > 0);
  const productive = estimates.filter((e) => e.receptiveOrProductive === 'productive' && e.verifiedSampleSize > 0);

  const receptiveN = receptive.reduce((sum, e) => sum + e.verifiedSampleSize, 0);
  const productiveN = productive.reduce((sum, e) => sum + e.verifiedSampleSize, 0);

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
    'Complete verified receptive and productive items to compare comprehension against spontaneous output.';
  if (receptiveN > 0 && productiveN > 0) {
    const diff = receptiveMeanTheta - productiveMeanTheta;
    if (diff >= 0.35) {
      gapNote =
        'Receptive comprehension currently outpaces active production—classic returning-learner profile. Daily sessions will prioritize unaided recall and pushed output.';
    } else if (diff <= -0.35) {
      gapNote =
        'Productive performance is currently stronger than measured receptive input; adding higher-level reading and listening passages will widen lexical range.';
    } else {
      gapNote = 'Receptive and productive estimates are broadly balanced given current verified evidence.';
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
 * Applies repeated-item exposure dampening so repeating one drill does not over-inflate certainty.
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
          inferEvidenceType(e) === 'verified_response',
      )
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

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

    let alpha = 1.5;
    let beta = 1.5;
    const itemSeen = new Map<string, number>();
    for (const ev of related) {
      const k = itemSeen.get(ev.itemId) ?? 0;
      itemSeen.set(ev.itemId, k + 1);
      const w = Math.pow(0.5, k);
      const y = ev.verifiedCorrect !== undefined && ev.verifiedCorrect !== null ? (ev.verifiedCorrect ? 1 : 0) : ev.correct ? 1 : 0;
      alpha += y * w;
      beta += (1 - y) * w;
    }

    const mastery = Number((alpha / (alpha + beta)).toFixed(3));
    const variance = (alpha * beta) / ((alpha + beta) ** 2 * (alpha + beta + 1));
    const standardError = Number(Math.sqrt(variance).toFixed(3));
    const recentSlice = related.slice(0, 5);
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
      lastPracticedAt: related[0].timestamp,
      updatedAt: isoNow,
    };
  });
}
