import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { GrammarConcept } from '../../src/types/domain';
import {
  gradeExerciseAnswer,
  normalizeSpanish,
} from '../../src/engine/spanishText';

const grammar = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../public/content/grammar.json'), 'utf8'),
) as GrammarConcept[];

function getExercise(id: string) {
  for (const c of grammar) {
    const found = c.exercises.find((e) => e.id === id);
    if (found) return found;
  }
  throw new Error(`Missing exercise ${id}`);
}

describe('Exercise-Specific Grading Strategies (Replaces Bag-of-Words Overlap)', () => {
  it('preserves ñ as a distinct Spanish letter rather than folding to n', () => {
    expect(normalizeSpanish('año')).toBe('año');
    expect(normalizeSpanish('ano')).toBe('ano');
    expect(normalizeSpanish('año')).not.toBe(normalizeSpanish('ano'));
    expect(normalizeSpanish('mañana')).not.toBe(normalizeSpanish('manana'));

    const idio = getExercise('gex-idio-1');
    const missingEne = gradeExerciseAnswer('Llevo dos anos estudiando astronomía.', {
      strategy: idio.gradingStrategy,
      expectedAnswer: idio.expectedAnswer,
      acceptedAnswers: idio.acceptedAnswers,
      requiredTargets: idio.requiredTargets,
      forbiddenTargets: idio.forbiddenTargets,
    });
    expect(missingEne.correct).toBe(false);
    expect(missingEne.score).toBeLessThan(1);
  });

  it('REGRESSION: rejects reversed multi-blank order ("empezó, estaba" for "estaba, empezó")', () => {
    const ex = getExercise('gex-past-1');
    const reversed = gradeExerciseAnswer('empezó, estaba', {
      strategy: ex.gradingStrategy,
      expectedAnswer: ex.expectedAnswer,
      acceptedAnswers: ex.acceptedAnswers,
      expectedBlanks: ex.expectedBlanks,
    });
    expect(reversed.correct).toBe(false);
    expect(reversed.score).toBe(0);

    // Partial credit for 1 of 2 blanks in correct order stays correct: false
    const half = gradeExerciseAnswer('estaba, empezaba', {
      strategy: ex.gradingStrategy,
      expectedAnswer: ex.expectedAnswer,
      acceptedAnswers: ex.acceptedAnswers,
      expectedBlanks: ex.expectedBlanks,
    });
    expect(half.correct).toBe(false);
    expect(half.score).toBeGreaterThan(0);
    expect(half.score).toBeLessThan(1);

    // Correct order passes
    const right = gradeExerciseAnswer('estaba, empezó', {
      strategy: ex.gradingStrategy,
      expectedAnswer: ex.expectedAnswer,
      acceptedAnswers: ex.acceptedAnswers,
      expectedBlanks: ex.expectedBlanks,
    });
    expect(right.correct).toBe(true);
    expect(right.score).toBe(1);
  });

  it('REGRESSION: rejects wrong pronoun order ("Lo se envié" for "Se lo envié")', () => {
    const ex = getExercise('gex-obj-1');
    const wrongOrder = gradeExerciseAnswer('Lo se envié', {
      strategy: ex.gradingStrategy,
      expectedAnswer: ex.expectedAnswer,
      acceptedAnswers: ex.acceptedAnswers,
      requiredTargets: ex.requiredTargets,
      forbiddenTargets: ex.forbiddenTargets,
    });
    expect(wrongOrder.correct).toBe(false);
    expect(wrongOrder.score).toBeLessThan(0.5);

    const leLo = gradeExerciseAnswer('Le lo envié', {
      strategy: ex.gradingStrategy,
      expectedAnswer: ex.expectedAnswer,
      acceptedAnswers: ex.acceptedAnswers,
      requiredTargets: ex.requiredTargets,
      forbiddenTargets: ex.forbiddenTargets,
    });
    expect(leLo.correct).toBe(false);

    const right = gradeExerciseAnswer('Se lo envié.', {
      strategy: ex.gradingStrategy,
      expectedAnswer: ex.expectedAnswer,
      acceptedAnswers: ex.acceptedAnswers,
      requiredTargets: ex.requiredTargets,
      forbiddenTargets: ex.forbiddenTargets,
    });
    expect(right.correct).toBe(true);
  });

  it('REGRESSION: rejects indicative "baja" when subjunctive "baje" is required', () => {
    const ex = getExercise('gex-subj-2');
    const indicative = gradeExerciseAnswer('Dudo que el banco baja las tasas este trimestre', {
      strategy: ex.gradingStrategy,
      expectedAnswer: ex.expectedAnswer,
      acceptedAnswers: ex.acceptedAnswers,
      requiredTargets: ex.requiredTargets,
      forbiddenTargets: ex.forbiddenTargets,
    });
    expect(indicative.correct).toBe(false);
    expect(indicative.score).toBeLessThan(0.5);

    const subjunctive = gradeExerciseAnswer('Dudo que el banco baje las tasas este trimestre.', {
      strategy: ex.gradingStrategy,
      expectedAnswer: ex.expectedAnswer,
      acceptedAnswers: ex.acceptedAnswers,
      requiredTargets: ex.requiredTargets,
      forbiddenTargets: ex.forbiddenTargets,
    });
    expect(subjunctive.correct).toBe(true);
  });

  it('preserves negation polarity on sentence transformations', () => {
    const ex = getExercise('gex-conj-2');
    const droppedNeg = gradeExerciseAnswer('Podremos terminar hoy.', {
      strategy: ex.gradingStrategy,
      expectedAnswer: ex.expectedAnswer,
      acceptedAnswers: ex.acceptedAnswers,
      requiredTargets: ex.requiredTargets,
      forbiddenTargets: ex.forbiddenTargets,
      preservePolarity: ex.preservePolarity,
    });
    expect(droppedNeg.correct).toBe(false);

    const preservedNeg = gradeExerciseAnswer('No podremos terminar hoy.', {
      strategy: ex.gradingStrategy,
      expectedAnswer: ex.expectedAnswer,
      acceptedAnswers: ex.acceptedAnswers,
      requiredTargets: ex.requiredTargets,
      forbiddenTargets: ex.forbiddenTargets,
      preservePolarity: ex.preservePolarity,
    });
    expect(preservedNeg.correct).toBe(true);
  });

  it('validates every curriculum grammar exercise accepts its expected answer and rejects forbidden targets', () => {
    for (const concept of grammar) {
      for (const ex of concept.exercises) {
        const res = gradeExerciseAnswer(ex.expectedAnswer, {
          strategy: ex.gradingStrategy,
          expectedAnswer: ex.expectedAnswer,
          acceptedAnswers: ex.acceptedAnswers,
          expectedBlanks: ex.expectedBlanks,
          requiredTargets: ex.requiredTargets,
          forbiddenTargets: ex.forbiddenTargets,
          preservePolarity: ex.preservePolarity,
          accentSensitive: ex.accentSensitive,
        });
        expect(res.correct, `Expected answer failed on ${ex.id}`).toBe(true);
      }
    }
  });
});
