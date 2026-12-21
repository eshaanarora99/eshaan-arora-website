import type {
  ErrorCategory,
  ErrorRecord,
  GrammarConcept,
  GrammarMasteryRecord,
  InactivityPeriodRecord,
  LearningEvent,
  PracticeSessionRecord,
  VocabCardRecord,
} from '../types/domain';
import { estimateRetrievability } from './fsrs';

export interface AnalyticsSnapshot {
  totalEvents: number;
  totalSessions: number;
  totalPracticeMinutes: number;
  vocabStats: {
    receptiveActiveCount: number; // recognition + listening with reps > 0
    productiveActiveCount: number; // recall + production with reps > 0
    matureCards: number; // stability >= 21 days
    dueNow: number;
    avgRetrievabilityPct: number | null;
  };
  grammarChartData: Array<{
    conceptId: string;
    shortTitle: string;
    cefr: string;
    masteryPct: number;
    sampleSize: number;
    errorBarPct: number;
  }>;
  retentionSeries: Array<{
    dayLabel: string;
    empiricalAccuracyPct: number;
    predictedRetentionPct: number | null;
    sampleSize: number;
  }>;
  errorBreakdown: Array<{
    category: ErrorCategory;
    label: string;
    count: number;
    penalized: boolean;
  }>;
  modalityDistribution: Array<{
    modality: string;
    events: number;
    accuracyPct: number;
  }>;
  delayedRecallStats: {
    sampleSize: number;
    accuracyPct: number | null;
    note: string;
  };
  postInactivityStats: {
    gapsRecorded: number;
    avgRetainedPct: number | null;
    note: string;
  };
}

const ERROR_LABELS: Record<ErrorCategory, string> = {
  objective_grammar: 'Objective Grammar',
  vocabulary: 'Vocabulary',
  preposition: 'Prepositions',
  conjugation: 'Conjugation / Mood',
  unnatural_expression: 'Unnatural (Understood)',
  stylistic_optional: 'Stylistic (Optional)',
  regional_variation: 'Regional Variant (Valid)',
  transcription_possible: 'Possible STT Slip',
};

export function computeAnalyticsSnapshot(params: {
  events: LearningEvent[];
  vocabCards: VocabCardRecord[];
  grammarMastery: GrammarMasteryRecord[];
  grammarConcepts: GrammarConcept[];
  errors: ErrorRecord[];
  sessions: PracticeSessionRecord[];
  inactivityPeriods: InactivityPeriodRecord[];
  now?: Date;
}): AnalyticsSnapshot {
  const now = params.now ?? new Date();
  const { events, vocabCards, grammarMastery, grammarConcepts, errors, sessions, inactivityPeriods } = params;

  // 1. Receptive vs. Productive Vocabulary
  const receptiveLexemes = new Set<string>();
  const productiveLexemes = new Set<string>();
  let matureCards = 0;
  let dueNow = 0;
  const retrievabilities: number[] = [];

  for (const card of vocabCards) {
    if (card.reps > 0) {
      if (card.facet === 'recognition' || card.facet === 'listening') {
        receptiveLexemes.add(card.lexemeId);
      } else {
        productiveLexemes.add(card.lexemeId);
      }
      if (card.stability >= 21) matureCards += 1;
      retrievabilities.push(estimateRetrievability(card, now));
    }
    if (new Date(card.due).getTime() <= now.getTime()) {
      dueNow += 1;
    }
  }

  const avgRetrievabilityPct =
    retrievabilities.length > 0
      ? Math.round((retrievabilities.reduce((a, b) => a + b, 0) / retrievabilities.length) * 100)
      : null;

  // 2. Grammar performance chart data
  const masteryMap = new Map(grammarMastery.map((m) => [m.conceptId, m]));
  const grammarChartData = grammarConcepts.map((c) => {
    const m = masteryMap.get(c.id);
    const shortTitle = c.title.split('(')[0].trim().slice(0, 26);
    return {
      conceptId: c.id,
      shortTitle,
      cefr: c.cefr,
      masteryPct: m && m.sampleSize > 0 ? Math.round(m.mastery * 100) : 0,
      sampleSize: m?.sampleSize ?? 0,
      errorBarPct: m ? Math.round(m.standardError * 100) : 45,
    };
  });

  // 3. Retention over time (grouped by UTC calendar day from graded events ONLY — excludes manual completions!)
  const gradedEvents = events.filter(
    (ev) => ev.kind !== 'activity_completion' && ev.evidenceType !== 'activity_completion',
  );
  const dayBuckets = new Map<string, { sumScore: number; count: number }>();
  for (const ev of gradedEvents) {
    const dayKey = ev.timestamp.slice(0, 10);
    const bucket = dayBuckets.get(dayKey) ?? { sumScore: 0, count: 0 };
    bucket.sumScore += ev.score;
    bucket.count += 1;
    dayBuckets.set(dayKey, bucket);
  }
  const retentionSeries = Array.from(dayBuckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([day, b]) => ({
      dayLabel: day.slice(5),
      empiricalAccuracyPct: Math.round((b.sumScore / b.count) * 100),
      predictedRetentionPct: avgRetrievabilityPct,
      sampleSize: b.count,
    }));

  // 4. Recurring error breakdown
  const errCounts = new Map<ErrorCategory, { count: number; penalized: boolean }>();
  for (const err of errors) {
    const prev = errCounts.get(err.category) ?? { count: 0, penalized: err.penalized };
    prev.count += 1;
    errCounts.set(err.category, prev);
  }
  const errorBreakdown = Array.from(errCounts.entries())
    .map(([category, info]) => ({
      category,
      label: ERROR_LABELS[category],
      count: info.count,
      penalized: info.penalized,
    }))
    .sort((a, b) => b.count - a.count);

  // 5. Practice distribution by modality (graded events only for accuracy%)
  const modMap = new Map<string, { count: number; sumScore: number }>();
  for (const ev of gradedEvents) {
    const label = ev.skill.replace('_', ' ');
    const prev = modMap.get(label) ?? { count: 0, sumScore: 0 };
    prev.count += 1;
    prev.sumScore += ev.score;
    modMap.set(label, prev);
  }
  const modalityDistribution = Array.from(modMap.entries())
    .map(([modality, m]) => ({
      modality,
      events: m.count,
      accuracyPct: Math.round((m.sumScore / m.count) * 100),
    }))
    .sort((a, b) => b.events - a.events);

  // 6. Delayed recall (reviews where elapsed days >= 1)
  const delayedEvents = events.filter(
    (e) =>
      e.kind === 'vocab_review' &&
      typeof e.metadata?.elapsedDays === 'number' &&
      (e.metadata.elapsedDays as number) >= 1,
  );
  const delayedRecallStats =
    delayedEvents.length > 0
      ? {
          sampleSize: delayedEvents.length,
          accuracyPct: Math.round(
            (delayedEvents.filter((e) => e.correct).length / delayedEvents.length) * 100,
          ),
          note: `Measured across n=${delayedEvents.length} reviews with ≥1 day elapsed since prior recall.`,
        }
      : {
          sampleSize: 0,
          accuracyPct: null,
          note: 'Insufficient delayed-review evidence yet (requires reviews ≥24h after initial encoding).',
        };

  // 7. Post-inactivity retention
  const measuredGaps = inactivityPeriods.filter((p) => typeof p.estimatedRetentionPct === 'number');
  const postInactivityStats =
    measuredGaps.length > 0
      ? {
          gapsRecorded: inactivityPeriods.length,
          avgRetainedPct: Math.round(
            measuredGaps.reduce((s, p) => s + (p.estimatedRetentionPct ?? 0), 0) /
              measuredGaps.length,
          ),
          note: `Average retained performance across ${measuredGaps.length} recalibration check(s).`,
        }
      : {
          gapsRecorded: inactivityPeriods.length,
          avgRetainedPct: null,
          note: 'No post-inactivity recalibration runs completed yet.',
        };

  const totalPracticeMinutes = Math.round(
    sessions.reduce((sum, s) => sum + (s.actualSeconds || 0), 0) / 60,
  );

  return {
    totalEvents: events.length,
    totalSessions: sessions.length,
    totalPracticeMinutes,
    vocabStats: {
      receptiveActiveCount: receptiveLexemes.size,
      productiveActiveCount: productiveLexemes.size,
      matureCards,
      dueNow,
      avgRetrievabilityPct,
    },
    grammarChartData,
    retentionSeries,
    errorBreakdown,
    modalityDistribution,
    delayedRecallStats,
    postInactivityStats,
  };
}
