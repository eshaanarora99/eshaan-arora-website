import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { CurriculumBundle } from '../../src/types/domain';
import { createDefaultProfile } from '../../src/db/database';
import { createNewVocabCard, scheduleVocabReview } from '../../src/engine/fsrs';
import {
  buildRecalibrationProbe,
  detectInactivity,
  generateRecoveryPlan,
} from '../../src/engine/recovery';

const CONTENT_DIR = path.resolve(__dirname, '../../public/content');
const curriculum: CurriculumBundle = {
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

describe('Inactivity Detection & Rust Recovery Mode', () => {
  it('detects extended inactivity gaps accurately without resetting learner progress', () => {
    const now = new Date('2026-12-20T12:00:00.000Z');
    const activeProfile = createDefaultProfile('u1', new Date('2026-12-18T12:00:00.000Z'));
    expect(detectInactivity(activeProfile, now).isRusty).toBe(false);

    const rustyProfile = createDefaultProfile('u1', new Date('2026-11-25T12:00:00.000Z'));
    const status = detectInactivity(rustyProfile, now);
    expect(status.isRusty).toBe(true);
    expect(status.daysInactive).toBe(25);
    expect(status.severity).toBe('moderate_rust');
  });

  it('samples previously studied items for recalibration and generates a temporary 3-session recovery plan', () => {
    const past = new Date('2026-11-01T12:00:00.000Z');
    const studied = curriculum.vocabulary.slice(0, 4).map((lex) => {
      const c = createNewVocabCard('u1', lex.id, 'recall', 'curriculum', past);
      return scheduleVocabReview(c, 3, past).updatedCard;
    });

    const probe = buildRecalibrationProbe({
      curriculum,
      allLexemes: curriculum.vocabulary,
      vocabCards: studied,
      grammarMastery: [],
    });

    expect(probe.length).toBe(6);
    const plan = generateRecoveryPlan(
      probe.map((item, idx) => ({ item, correct: idx < 4, score: idx < 4 ? 1 : 0 })),
      25,
    );

    expect(plan.estimatedRetentionPct).toBe(67);
    expect(plan.sampleSize).toBe(6);
    expect(plan.planSessions).toHaveLength(3);
  });
});
