import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { CurriculumBundle, ErrorRecord } from '../../src/types/domain';
import { createDefaultProfile } from '../../src/db/database';
import { createNewVocabCard, scheduleVocabReview } from '../../src/engine/fsrs';
import { buildAdaptiveSessionPlan } from '../../src/engine/sessionPlanner';

const CONTENT_DIR = path.resolve(__dirname, '../../public/content');
function loadBundle(): CurriculumBundle {
  return {
    version: '1.0.0',
    generatedAt: '2026-12-20T00:00:00.000Z',
    vocabulary: JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'vocabulary.json'), 'utf8')),
    grammar: JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'grammar.json'), 'utf8')),
    passages: JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'passages.json'), 'utf8')),
    listeningActivities: fs.existsSync(path.join(CONTENT_DIR, 'listening.json'))
      ? JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'listening.json'), 'utf8'))
      : [],
    diagnosticItems: JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'diagnostic-items.json'), 'utf8')),
    scenarios: JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'conversation-scenarios.json'), 'utf8')),
    benchmark: JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'benchmark-spanish.json'), 'utf8')),
  };
}

describe('Adaptive Session Planner', () => {
  const curriculum = loadBundle();

  it('scales session size by duration and energy and supplies transparent rationales', () => {
    const profile = createDefaultProfile('u1');
    const shortLow = buildAdaptiveSessionPlan({
      profile,
      curriculum,
      allLexemes: curriculum.vocabulary,
      vocabCards: [],
      grammarMastery: [],
      recentErrors: [],
      skillEstimates: [],
      daysInactive: 0,
      durationMinutes: 3,
      energy: 'low',
    });

    const longIntensive = buildAdaptiveSessionPlan({
      profile,
      curriculum,
      allLexemes: curriculum.vocabulary,
      vocabCards: [],
      grammarMastery: [],
      recentErrors: [],
      skillEstimates: [],
      daysInactive: 0,
      durationMinutes: 20,
      energy: 'intensive',
    });

    expect(shortLow.items.length).toBeLessThan(longIntensive.items.length);
    for (const item of longIntensive.items) {
      expect(item.selectionReason.length).toBeGreaterThan(10);
    }
  });

  it('prioritizes recurring error concepts and caps overdue reviews', () => {
    const profile = createDefaultProfile('u1');
    const past = new Date('2026-10-01T12:00:00.000Z');
    const now = new Date('2026-12-20T12:00:00.000Z');

    const overdueCards = curriculum.vocabulary.slice(0, 30).map((lex) => {
      const c = createNewVocabCard('u1', lex.id, 'recall', 'curriculum', past);
      return scheduleVocabReview(c, 3, past).updatedCard;
    });

    const recentErrors: ErrorRecord[] = [
      {
        id: 'e1',
        ownerId: 'u1',
        timestamp: now.toISOString(),
        category: 'preposition',
        penalized: true,
        conceptId: 'gram-por-para',
        learnerText: 'Gracias para tu ayuda',
        explanationEn: 'Use gracias por',
        source: 'conversation',
      },
      {
        id: 'e2',
        ownerId: 'u1',
        timestamp: now.toISOString(),
        category: 'preposition',
        penalized: true,
        conceptId: 'gram-por-para',
        learnerText: 'Gracias para todo',
        explanationEn: 'Use gracias por',
        source: 'grammar',
      },
    ];

    const plan = buildAdaptiveSessionPlan({
      profile,
      curriculum,
      allLexemes: curriculum.vocabulary,
      vocabCards: overdueCards,
      grammarMastery: [],
      recentErrors,
      skillEstimates: [],
      daysInactive: 14,
      durationMinutes: 10,
      energy: 'normal',
      now,
    });

    expect(plan.totalDueVocab).toBe(30);
    expect(plan.deferredDueVocab).toBeGreaterThan(0);
    const grammarItems = plan.items.filter((i) => i.kind === 'grammar_drill');
    expect(grammarItems[0]?.conceptId).toBe('gram-por-para');
    expect(grammarItems[0]?.selectionReason).toContain('recurring error pattern');
  });
});
