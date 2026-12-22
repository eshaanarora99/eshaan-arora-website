import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating,
  State,
  type Card,
  type Grade,
} from 'ts-fsrs';
import type { VocabCardRecord, VocabFacet } from '../types/domain';

const schedulerParams = generatorParameters({
  enable_fuzz: false, // Deterministic scheduling for transparent analytics & reproducible tests
  request_retention: 0.9,
  maximum_interval: 365,
});

const scheduler = fsrs(schedulerParams);

export type FsrsRatingValue = 1 | 2 | 3 | 4;

export const ALL_VOCAB_FACETS: VocabFacet[] = [
  'recognition',
  'recall',
  'production',
  'listening',
];

export function makeVocabCardId(ownerId: string, lexemeId: string, facet: VocabFacet): string {
  return `${ownerId}:${lexemeId}:${facet}`;
}

export function createNewVocabCard(
  ownerId: string,
  lexemeId: string,
  facet: VocabFacet,
  source: VocabCardRecord['source'] = 'curriculum',
  now: Date = new Date(),
): VocabCardRecord {
  const empty = createEmptyCard(now);
  const iso = now.toISOString();
  return {
    id: makeVocabCardId(ownerId, lexemeId, facet),
    ownerId,
    lexemeId,
    facet,
    due: empty.due.toISOString(),
    stability: empty.stability,
    difficulty: empty.difficulty,
    elapsedDays: empty.elapsed_days,
    scheduledDays: empty.scheduled_days,
    learningSteps: empty.learning_steps,
    reps: empty.reps,
    lapses: empty.lapses,
    state: empty.state as 0 | 1 | 2 | 3,
    lastReview: empty.last_review ? empty.last_review.toISOString() : undefined,
    source,
    createdAt: iso,
    updatedAt: iso,
  };
}

export function toTsFsrsCard(record: VocabCardRecord): Card {
  return {
    due: new Date(record.due),
    stability: record.stability,
    difficulty: record.difficulty,
    elapsed_days: record.elapsedDays,
    scheduled_days: record.scheduledDays,
    learning_steps: record.learningSteps ?? 0,
    reps: record.reps,
    lapses: record.lapses,
    state: record.state as State,
    last_review: record.lastReview ? new Date(record.lastReview) : undefined,
  };
}

export function toGrade(rating: FsrsRatingValue): Grade {
  switch (rating) {
    case 1:
      return Rating.Again;
    case 2:
      return Rating.Hard;
    case 3:
      return Rating.Good;
    case 4:
      return Rating.Easy;
  }
}

export function scheduleVocabReview(
  record: VocabCardRecord,
  rating: FsrsRatingValue,
  now: Date = new Date(),
): { updatedCard: VocabCardRecord; nextIntervalDays: number; retrievabilityBefore: number } {
  const retrievabilityBefore = estimateRetrievability(record, now);
  const card = toTsFsrsCard(record);
  const outcomes = scheduler.repeat(card, now);
  const outcome = outcomes[toGrade(rating)];
  const next = outcome.card;

  const updatedCard: VocabCardRecord = {
    ...record,
    due: next.due.toISOString(),
    stability: Number(next.stability.toFixed(4)),
    difficulty: Number(next.difficulty.toFixed(4)),
    elapsedDays: next.elapsed_days,
    scheduledDays: next.scheduled_days,
    learningSteps: next.learning_steps,
    reps: next.reps,
    lapses: next.lapses,
    state: next.state as 0 | 1 | 2 | 3,
    lastReview: next.last_review ? next.last_review.toISOString() : now.toISOString(),
    updatedAt: now.toISOString(),
  };

  return {
    updatedCard,
    nextIntervalDays: next.scheduled_days,
    retrievabilityBefore,
  };
}

export function previewIntervals(
  record: VocabCardRecord,
  now: Date = new Date(),
): Record<FsrsRatingValue, number> {
  const outcomes = scheduler.repeat(toTsFsrsCard(record), now);
  return {
    1: outcomes[Rating.Again].card.scheduled_days,
    2: outcomes[Rating.Hard].card.scheduled_days,
    3: outcomes[Rating.Good].card.scheduled_days,
    4: outcomes[Rating.Easy].card.scheduled_days,
  };
}

/**
 * Estimates current recall probability R(t, S) in [0, 1].
 * Uses ts-fsrs forgetting curve when the card has stability > 0.
 */
export function estimateRetrievability(record: VocabCardRecord, now: Date = new Date()): number {
  if (record.state === State.New || record.stability <= 0 || !record.lastReview) {
    return 0;
  }
  const elapsedMs = Math.max(0, now.getTime() - new Date(record.lastReview).getTime());
  const elapsedDays = elapsedMs / (1000 * 60 * 60 * 24);
  const r = scheduler.forgetting_curve(elapsedDays, record.stability);
  return Number(Math.max(0, Math.min(1, r)).toFixed(4));
}

export function isCardDue(record: VocabCardRecord, now: Date = new Date()): boolean {
  return new Date(record.due).getTime() <= now.getTime();
}

/**
 * Overdue triage queue: prevents backlog shock after inactivity by capping
 * session reviews and prioritizing high-leverage, moderately decayed cards
 * (the Bjork "savings" sweet spot) ahead of completely cold items.
 */
export function selectTriagedDueCards(
  cards: VocabCardRecord[],
  maxCards: number,
  now: Date = new Date(),
): { selected: VocabCardRecord[]; totalDue: number; deferredCount: number } {
  const dueCards = cards.filter((c) => isCardDue(c, now));
  const scored = dueCards.map((card) => {
    const r = estimateRetrievability(card, now);
    // Prioritize cards near the optimal retrieval threshold (R ~ 0.65-0.88),
    // and slightly boost productive facets (recall/production) for returning learners.
    const facetBoost = card.facet === 'recall' || card.facet === 'production' ? 0.08 : 0;
    const distanceFromOptimal = Math.abs(r - 0.78);
    const stabilityBonus = Math.min(0.15, Math.log1p(card.stability) * 0.04);
    const priority = 1 - distanceFromOptimal + facetBoost + stabilityBonus;
    return { card, priority };
  });

  scored.sort((a, b) => b.priority - a.priority);
  const selected = scored.slice(0, maxCards).map((s) => s.card);
  return {
    selected,
    totalDue: dueCards.length,
    deferredCount: Math.max(0, dueCards.length - selected.length),
  };
}
