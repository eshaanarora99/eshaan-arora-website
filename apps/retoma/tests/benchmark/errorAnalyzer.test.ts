import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { BenchmarkCase } from '../../src/types/domain';
import { analyzeSpanishText } from '../../src/engine/errorAnalyzer';

const BENCHMARK_PATH = path.resolve(__dirname, '../../public/content/benchmark-spanish.json');
const benchmarkCases = JSON.parse(fs.readFileSync(BENCHMARK_PATH, 'utf8')) as BenchmarkCase[];

describe('Independent Spanish Evaluation Benchmark (200 Reference Cases + Minimal Pairs)', () => {
  it('contains all required strata including held-out minimal pairs and abstention cases', () => {
    expect(benchmarkCases.length).toBeGreaterThanOrEqual(200);
    const strata = new Set(benchmarkCases.map((c) => c.stratum));
    expect(strata.has('correct_standard')).toBe(true);
    expect(strata.has('valid_alternative')).toBe(true);
    expect(strata.has('regional_variation')).toBe(true);
    expect(strata.has('common_error')).toBe(true);
    expect(strata.has('transcription_slip')).toBe(true);
    expect(strata.has('held_out_minimal_pair')).toBe(true);
    expect(strata.has('ambiguous_abstention')).toBe(true);
  });

  it('REGRESSION: never falsely penalizes embedded si, depender+adverbial PP, activity ser cansado, or noun poni', () => {
    const validReviewSentences = [
      'No sé si podría ir mañana.',
      'Depende en gran medida del precio.',
      'Subir escaleras es cansado.',
      'Mi hija tiene un poni.',
    ];
    for (const sentence of validReviewSentences) {
      const res = analyzeSpanishText(sentence, { inputChannel: 'text' });
      expect(
        res.objectiveErrorCount,
        `False positive on valid sentence "${sentence}": ${JSON.stringify(res.issues)}`,
      ).toBe(0);
      expect(
        res.abstainedRules.length,
        `Expected explicit abstention log for ambiguous/valid construction in "${sentence}"`,
      ).toBeGreaterThan(0);
    }
  });

  it('REGRESSION: detects He echo la tarea, Ayer yo fui al tienda, and Mis amigos está aquí', () => {
    const echo = analyzeSpanishText('He echo la tarea.', { inputChannel: 'text' });
    expect(echo.objectiveErrorCount).toBe(1);
    expect(echo.issues[0].category).toBe('conjugation');

    const tienda = analyzeSpanishText('Ayer yo fui al tienda.', { inputChannel: 'text' });
    expect(tienda.objectiveErrorCount).toBe(1);
    expect(tienda.issues[0].category).toBe('objective_grammar');
    expect(tienda.issues[0].suggestion).toBe('a la tienda');

    const amigos = analyzeSpanishText('Mis amigos está aquí.', { inputChannel: 'text' });
    expect(amigos.objectiveErrorCount).toBe(1);
    expect(amigos.issues[0].category).toBe('objective_grammar');
    expect(amigos.issues[0].suggestion).toContain('están');
  });

  it('PHASE 2 REGRESSION: abstains on valid event+estar non-venue idioms and cleanly recasts La fiesta está en casa', () => {
    const validEventEstar = [
      'La reunión está en marcha.',
      'La clase está en silencio.',
      'La reunión está en mi calendario.',
      'El concierto está en Spotify.',
    ];
    for (const sentence of validEventEstar) {
      const res = analyzeSpanishText(sentence, { inputChannel: 'text' });
      expect(
        res.objectiveErrorCount,
        `False positive penalty on valid event+estar sentence "${sentence}": ${JSON.stringify(res.issues)}`,
      ).toBe(0);
      expect(
        res.abstainedRules.some((a) => a.ruleId === 'ser-estar-event'),
        `Expected ser-estar-event abstention on "${sentence}"`,
      ).toBe(true);
    }

    const fiesta = analyzeSpanishText('La fiesta está en casa.', { inputChannel: 'text' });
    expect(fiesta.objectiveErrorCount).toBe(1);
    expect(fiesta.issues[0].suggestion).toBe('La fiesta es en casa');
    expect(fiesta.recastEs).toBe('La fiesta es en casa.');
    expect(fiesta.recastEs).not.toContain('fies ');
  });

  it('never penalizes standard Spanish, valid alternatives, regional variants, voice STT slips, or abstention cases', () => {
    const nonPenalized = benchmarkCases.filter((c) => !c.expectedPenalized);
    for (const tc of nonPenalized) {
      const result = analyzeSpanishText(tc.learnerInputEs, {
        dialect: tc.dialect,
        inputChannel: tc.inputChannel,
      });
      expect(
        result.objectiveErrorCount,
        `False positive penalty on ${tc.id} (${tc.stratum}): "${tc.learnerInputEs}" -> ${JSON.stringify(result.issues)}`,
      ).toBe(0);

      for (const expectedCat of tc.expectedCategories) {
        expect(
          result.issues.map((i) => i.category),
          `Missing informational category ${expectedCat} on ${tc.id}`,
        ).toContain(expectedCat);
      }

      if (tc.expectAbstention) {
        expect(
          result.abstainedRules.length,
          `Expected explicit abstention note on ${tc.id}: "${tc.learnerInputEs}"`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it('detects all benchmarked objective intermediate Spanish errors with expected categories', () => {
    const errorCases = benchmarkCases.filter((c) => c.expectedPenalized);
    for (const tc of errorCases) {
      const result = analyzeSpanishText(tc.learnerInputEs, {
        dialect: tc.dialect,
        inputChannel: tc.inputChannel,
      });
      expect(
        result.objectiveErrorCount,
        `Missed objective error on ${tc.id}: "${tc.learnerInputEs}"`,
      ).toBeGreaterThan(0);

      const detectedCategories = result.issues.filter((i) => i.penalized).map((i) => i.category);
      for (const expectedCat of tc.expectedCategories) {
        expect(
          detectedCategories,
          `Category mismatch on ${tc.id}: expected ${expectedCat}, got ${JSON.stringify(detectedCategories)}`,
        ).toContain(expectedCat);
      }
    }
  });
});
