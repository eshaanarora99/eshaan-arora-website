import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { DiagnosticItem, GrammarConcept, LearningEvent, Lexeme } from '../../src/types/domain';
import {
  computeSkillEstimatesFromEvents,
  recomputeGrammarMasteryFromEvents,
  summarizeReceptiveVsProductive,
} from '../../src/engine/learnerModel';
import {
  applyDiagnosticResponse,
  createDiagnosticRun,
  selectNextDiagnosticItem,
} from '../../src/engine/diagnostic';

const CONTENT_DIR = path.resolve(__dirname, '../../public/content');
const diagnosticItems = JSON.parse(
  fs.readFileSync(path.join(CONTENT_DIR, 'diagnostic-items.json'), 'utf8'),
) as DiagnosticItem[];
const grammarConcepts = JSON.parse(
  fs.readFileSync(path.join(CONTENT_DIR, 'grammar.json'), 'utf8'),
) as GrammarConcept[];
const vocabLexemes = JSON.parse(
  fs.readFileSync(path.join(CONTENT_DIR, 'vocabulary.json'), 'utf8'),
) as Lexeme[];

describe('Learner Model & Adaptive Diagnostic', () => {
  it('keeps diagnostic item bank strictly disjoint from ordinary practice items', () => {
    const practiceIds = new Set([
      ...vocabLexemes.map((v) => v.id),
      ...grammarConcepts.flatMap((g) => g.exercises.map((e) => e.id)),
    ]);
    for (const item of diagnosticItems) {
      expect(item.isAssessmentOnly).toBe(true);
      expect(practiceIds.has(item.id)).toBe(false);
    }
  });

  it('starts diagnostic centered at B1 and adapts upward after accurate answers and downward after misses', () => {
    let run = createDiagnosticRun('learner-1');
    expect(run.currentTheta).toBe(0);

    const first = selectNextDiagnosticItem(run, diagnosticItems, false)!;
    expect(first.cefr).toBe('B1');

    // Correct response increases theta
    const res1 = applyDiagnosticResponse(run, first, first.expectedAnswer, 2500);
    expect(res1.event.correct).toBe(true);
    expect(res1.updatedRun.currentTheta).toBeGreaterThan(0);

    // Wrong response on a fresh run lowers theta
    const runLow = createDiagnosticRun('learner-1');
    const resLow = applyDiagnosticResponse(runLow, first, 'respuesta incorrecta', 5000);
    expect(resLow.event.correct).toBe(false);
    expect(resLow.updatedRun.currentTheta).toBeLessThan(0);
  });

  it('distinguishes receptive vs productive proficiency and shrinks uncertainty with larger n', () => {
    const now = new Date('2026-12-20T12:00:00.000Z');
    const events: LearningEvent[] = [
      // Strong receptive performance (B2/C1)
      ...Array.from({ length: 6 }, (_, i) => ({
        id: `r-${i}`,
        ownerId: 'u1',
        timestamp: now.toISOString(),
        kind: 'reading_comp' as const,
        skill: 'reading' as const,
        receptiveOrProductive: 'receptive' as const,
        itemId: `read-${i}`,
        cefr: 'B2' as const,
        score: 0.95,
        correct: true,
      })),
      // Rustier productive grammar performance (B1/A2)
      {
        id: 'p-1',
        ownerId: 'u1',
        timestamp: now.toISOString(),
        kind: 'grammar_drill',
        skill: 'grammar',
        receptiveOrProductive: 'productive',
        itemId: 'g-1',
        conceptId: grammarConcepts[0].id,
        cefr: 'B1',
        score: 0.25,
        correct: false,
      },
    ];

    const estimates = computeSkillEstimatesFromEvents(events, now);
    const reading = estimates.find((e) => e.skill === 'reading')!;
    const grammar = estimates.find((e) => e.skill === 'grammar')!;
    const speaking = estimates.find((e) => e.skill === 'speaking')!;

    expect(reading.sampleSize).toBe(6);
    expect(reading.standardError).toBeLessThan(grammar.standardError);
    expect(speaking.confidence).toBe('insufficient');

    const split = summarizeReceptiveVsProductive(estimates);
    expect(split.receptiveMeanTheta).toBeGreaterThan(split.productiveMeanTheta);
    expect(split.gapNote).toContain('Receptive comprehension currently outpaces active production');

    // Event-sourced grammar mastery recomputation
    const recomputed = recomputeGrammarMasteryFromEvents('u1', grammarConcepts, events, now);
    const firstMastery = recomputed.find((m) => m.conceptId === grammarConcepts[0].id)!;
    expect(firstMastery.sampleSize).toBe(1);
    expect(firstMastery.mastery).toBeLessThan(0.5);
  });
});
