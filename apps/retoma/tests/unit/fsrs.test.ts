import { describe, expect, it } from 'vitest';
import {
  ALL_VOCAB_FACETS,
  createNewVocabCard,
  estimateRetrievability,
  previewIntervals,
  scheduleVocabReview,
  selectTriagedDueCards,
} from '../../src/engine/fsrs';

describe('FSRS Spaced Repetition Engine', () => {
  it('tracks all four distinct knowledge facets independently per lexeme', () => {
    const now = new Date('2026-12-01T12:00:00.000Z');
    const cards = ALL_VOCAB_FACETS.map((facet) =>
      createNewVocabCard('learner-1', 'lex-plantear', facet, 'curriculum', now),
    );
    expect(cards.map((c) => c.id)).toEqual([
      'learner-1:lex-plantear:recognition',
      'learner-1:lex-plantear:recall',
      'learner-1:lex-plantear:production',
      'learner-1:lex-plantear:listening',
    ]);

    const { updatedCard: goodCard } = scheduleVocabReview(cards[1], 3, now);
    const { updatedCard: againCard } = scheduleVocabReview(cards[2], 1, now);
    expect(goodCard.reps).toBe(1);
    expect(goodCard.stability).toBeGreaterThan(againCard.stability);
  });

  it('produces monotonic interval ordering across Again <= Hard <= Good <= Easy', () => {
    const t0 = new Date('2026-12-01T12:00:00.000Z');
    let card = createNewVocabCard('learner-1', 'lex-sesgo', 'recall', 'curriculum', t0);
    card = scheduleVocabReview(card, 3, t0).updatedCard;

    const t1 = new Date('2026-12-05T12:00:00.000Z');
    const preview = previewIntervals(card, t1);
    expect(preview[1]).toBeLessThanOrEqual(preview[2]);
    expect(preview[2]).toBeLessThanOrEqual(preview[3]);
    expect(preview[3]).toBeLessThanOrEqual(preview[4]);
  });

  it('models retrievability decay over elapsed time', () => {
    const t0 = new Date('2026-12-01T12:00:00.000Z');
    let card = createNewVocabCard('learner-1', 'lex-orbita', 'recall', 'curriculum', t0);
    card = scheduleVocabReview(card, 4, t0).updatedCard;

    const rDay1 = estimateRetrievability(card, new Date('2026-12-02T12:00:00.000Z'));
    const rDay20 = estimateRetrievability(card, new Date('2026-12-21T12:00:00.000Z'));
    expect(rDay1).toBeGreaterThan(rDay20);
    expect(rDay1).toBeLessThanOrEqual(1);
    expect(rDay20).toBeGreaterThan(0);
  });

  it('caps overdue backlogs gracefully to prevent learner overwhelm', () => {
    const past = new Date('2026-10-01T12:00:00.000Z');
    const now = new Date('2026-12-20T12:00:00.000Z');
    const overdueCards = Array.from({ length: 45 }, (_, idx) => {
      const c = createNewVocabCard('learner-1', `lex-${idx}`, idx % 2 === 0 ? 'recall' : 'recognition', 'curriculum', past);
      return scheduleVocabReview(c, 3, past).updatedCard;
    });

    const triage = selectTriagedDueCards(overdueCards, 12, now);
    expect(triage.totalDue).toBe(45);
    expect(triage.selected).toHaveLength(12);
    expect(triage.deferredCount).toBe(33);
  });
});
