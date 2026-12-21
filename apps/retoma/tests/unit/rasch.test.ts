import { describe, expect, it } from 'vitest';
import type { LearningEvent } from '../../src/types/domain';
import {
  computeSkillEstimatesFromEvents,
  estimateRaschPosterior,
  type RaschObservation,
} from '../../src/engine/learnerModel';
import { computeAnalyticsSnapshot } from '../../src/engine/analytics';

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function raschProb(theta: number, b: number): number {
  return 1 / (1 + Math.exp(-(theta - b)));
}

describe('Bayesian Rasch (1PL IRT) Estimation & Learning-Event Integrity', () => {
  it('GUARANTEES strict monotonicity: wrong answers never increase theta and right answers never decrease theta', () => {
    const difficulties = [-1.6, -0.9, 0.0, 0.9, 1.7];
    const baseHistories: RaschObservation[][] = [
      [],
      [{ difficulty: 0.0, outcome: 1, weight: 1 }],
      [{ difficulty: 0.0, outcome: 0, weight: 1 }],
      [
        { difficulty: -0.9, outcome: 1, weight: 1 },
        { difficulty: 0.9, outcome: 1, weight: 1 },
      ],
      [
        { difficulty: -0.9, outcome: 0, weight: 1 },
        { difficulty: 0.0, outcome: 0, weight: 1 },
      ],
    ];

    for (const base of baseHistories) {
      const before = estimateRaschPosterior(base);
      for (const b of difficulties) {
        const afterWrong = estimateRaschPosterior([
          ...base,
          { difficulty: b, outcome: 0, weight: 1 },
        ]);
        const afterRight = estimateRaschPosterior([
          ...base,
          { difficulty: b, outcome: 1, weight: 1 },
        ]);

        expect(
          afterWrong.mean,
          `Wrong answer on b=${b} increased theta (${before.mean} -> ${afterWrong.mean})`,
        ).toBeLessThan(before.mean);

        expect(
          afterRight.mean,
          `Right answer on b=${b} decreased theta (${before.mean} -> ${afterRight.mean})`,
        ).toBeGreaterThan(before.mean);
      }
    }

    // Specifically test the exact Phase 1 failure case: failing a C1 item (b=1.7) from prior 0
    const failedC1 = estimateRaschPosterior([{ difficulty: 1.7, outcome: 0, weight: 1 }]);
    expect(failedC1.mean).toBeLessThan(0);
  });

  it('shrinks posterior SD more for well-targeted items (high Fisher information) than far-off items', () => {
    const targeted = estimateRaschPosterior([
      { difficulty: 0.0, outcome: 1, weight: 1 },
      { difficulty: 0.0, outcome: 0, weight: 1 },
      { difficulty: 0.1, outcome: 1, weight: 1 },
      { difficulty: -0.1, outcome: 0, weight: 1 },
    ]);

    const poorlyTargeted = estimateRaschPosterior([
      { difficulty: -2.8, outcome: 1, weight: 1 },
      { difficulty: 2.8, outcome: 0, weight: 1 },
      { difficulty: -2.6, outcome: 1, weight: 1 },
      { difficulty: 2.6, outcome: 0, weight: 1 },
    ]);

    expect(targeted.effectiveInformation).toBeGreaterThan(poorlyTargeted.effectiveInformation);
    expect(targeted.sd).toBeLessThan(poorlyTargeted.sd);
  });

  it('recovers simulated learner abilities across levels and difficulty distributions with calibrated 95% credible intervals', () => {
    const rng = mulberry32(20261221);
    const trueAbilities = [-1.4, -0.5, 0.2, 1.0, 1.6];
    const itemDistributions = {
      mixed: [-1.5, -1.0, -0.5, 0.0, 0.0, 0.5, 1.0, 1.5, -0.8, 0.8, -0.2, 0.4, 1.2, -1.2, 0.2, 0.6],
      hard: [0.5, 0.8, 0.9, 1.0, 1.2, 1.4, 1.6, 1.7, 0.6, 1.1, 1.3, 1.5, 0.7, 0.9, 1.2, 1.6],
      easy: [-1.6, -1.4, -1.2, -1.0, -0.9, -0.8, -0.5, -0.2, -1.5, -1.1, -0.9, -0.7, -0.4, -0.1, -1.3, -0.6],
    };

    for (const [distName, bank] of Object.entries(itemDistributions)) {
      const recoveredMeans: number[] = [];
      let coveredCount = 0;

      for (const trueTheta of trueAbilities) {
        const obs: RaschObservation[] = bank.map((b) => ({
          difficulty: b,
          outcome: rng() < raschProb(trueTheta, b) ? 1 : 0,
          weight: 1.0,
        }));
        const post = estimateRaschPosterior(obs);
        recoveredMeans.push(post.mean);
        if (trueTheta >= post.ciLow && trueTheta <= post.ciHigh) {
          coveredCount += 1;
        }
      }

      // Highest ability learner should strictly exceed lowest ability learner across every bank distribution
      expect(
        recoveredMeans[recoveredMeans.length - 1],
        `Ability ordering failed on ${distName} bank: ${JSON.stringify(recoveredMeans)}`,
      ).toBeGreaterThan(recoveredMeans[0] + 1.0);
      // At least 4 of 5 simulated learners fall inside their 95% credible intervals
      expect(coveredCount, `Poor CI coverage on ${distName} bank`).toBeGreaterThanOrEqual(4);
    }
  });

  it('excludes ungraded activity_completion events from ability estimates and accuracy charts, and separates self-rated FSRS from verified accuracy', () => {
    const now = new Date('2026-12-21T10:00:00.000Z');
    const events: LearningEvent[] = [
      // Manual activity completion (MUST NOT affect ability or empirical accuracy!)
      {
        id: 'ev-comp-1',
        ownerId: 'u1',
        timestamp: now.toISOString(),
        kind: 'activity_completion',
        skill: 'reading',
        receptiveOrProductive: 'receptive',
        evidenceType: 'activity_completion',
        completed: true,
        verifiedCorrect: null,
        itemId: 'plan-read-1',
        cefr: 'B2',
        score: 0,
        correct: false,
      },
      // Self-rated FSRS review (tracked in limitedSampleSize, NOT verifiedSampleSize)
      {
        id: 'ev-self-1',
        ownerId: 'u1',
        timestamp: now.toISOString(),
        kind: 'vocab_review',
        skill: 'vocab_production',
        receptiveOrProductive: 'productive',
        evidenceType: 'self_rated_fsrs',
        completed: true,
        verifiedCorrect: null,
        itemId: 'u1:lex-1:recall',
        cefr: 'B2',
        score: 0.9,
        correct: true,
        fsrsRating: 3,
      },
      // Verified recall check (tracked in verifiedSampleSize)
      {
        id: 'ev-ver-1',
        ownerId: 'u1',
        timestamp: now.toISOString(),
        kind: 'vocab_review',
        skill: 'vocab_production',
        receptiveOrProductive: 'productive',
        evidenceType: 'verified_response',
        completed: true,
        verifiedCorrect: true,
        itemId: 'u1:lex-2:recall',
        cefr: 'B2',
        score: 1,
        correct: true,
        fsrsRating: 4,
      },
    ];

    const estimates = computeSkillEstimatesFromEvents(events, now);
    const reading = estimates.find((e) => e.skill === 'reading')!;
    const vprod = estimates.find((e) => e.skill === 'vocab_production')!;

    // Activity completion contributed ZERO evidence to reading proficiency!
    expect(reading.sampleSize).toBe(0);
    expect(reading.confidence).toBe('insufficient');

    // Verified vs. self-rated vocab counts are strictly separated
    expect(vprod.verifiedSampleSize).toBe(1);
    expect(vprod.limitedSampleSize).toBe(1);

    const analytics = computeAnalyticsSnapshot({
      events,
      vocabCards: [],
      grammarMastery: [],
      grammarConcepts: [],
      errors: [],
      sessions: [],
      inactivityPeriods: [],
      now,
    });
    // Accuracy series includes only the 2 graded events (not the 0-score activity_completion)
    expect(analytics.retentionSeries[0]?.sampleSize).toBe(2);
    expect(analytics.retentionSeries[0]?.empiricalAccuracyPct).toBe(95);
  });
});
