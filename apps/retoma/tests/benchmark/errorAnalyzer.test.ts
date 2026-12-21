import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { BenchmarkCase } from '../../src/types/domain';
import { analyzeSpanishText } from '../../src/engine/errorAnalyzer';

const BENCHMARK_PATH = path.resolve(__dirname, '../../public/content/benchmark-spanish.json');
const benchmarkCases = JSON.parse(fs.readFileSync(BENCHMARK_PATH, 'utf8')) as BenchmarkCase[];

describe('Independent Spanish Evaluation Benchmark (30 Reference Cases)', () => {
  it('contains all 5 required strata including regional variants and valid alternatives', () => {
    expect(benchmarkCases.length).toBeGreaterThanOrEqual(30);
    const strata = new Set(benchmarkCases.map((c) => c.stratum));
    expect(strata.has('correct_standard')).toBe(true);
    expect(strata.has('valid_alternative')).toBe(true);
    expect(strata.has('regional_variation')).toBe(true);
    expect(strata.has('common_error')).toBe(true);
    expect(strata.has('transcription_slip')).toBe(true);
  });

  it('never penalizes standard Spanish, valid alternatives, regional variants, or voice STT slips', () => {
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
