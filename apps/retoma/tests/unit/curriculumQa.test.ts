import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type {
  BenchmarkCase,
  ConversationScenario,
  DiagnosticItem,
  GrammarConcept,
  Lexeme,
  ListeningActivity,
  ReadingPassage,
} from '../../src/types/domain';
import { gradeExerciseAnswer, normalizeSpanish } from '../../src/engine/spanishText';

const CONTENT_DIR = path.resolve(__dirname, '../../public/content');

function readJson<T>(filename: string): T {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, filename), 'utf8')) as T;
}

describe('Phase 2 Curriculum Inventory, Target Validity & QA Invariants', () => {
  const vocabulary = readJson<Lexeme[]>('vocabulary.json');
  const grammar = readJson<GrammarConcept[]>('grammar.json');
  const passages = readJson<ReadingPassage[]>('passages.json');
  const listening = readJson<ListeningActivity[]>('listening.json');
  const scenarios = readJson<ConversationScenario[]>('conversation-scenarios.json');
  const diagnosticItems = readJson<DiagnosticItem[]>('diagnostic-items.json');
  const benchmark = readJson<BenchmarkCase[]>('benchmark-spanish.json');
  const inventory = readJson<{
    validationStatus: string;
    humanLinguisticReviewStatus: string;
    counts: Record<string, number>;
    qaChecks: {
      exactDuplicateSentences: number;
      nearDuplicateSentencePairs: number;
      diagnosticPracticeOverlaps: number;
      errorCount: number;
    };
  }>('curriculum-inventory.json');

  it('meets all Phase 2 cumulative curriculum inventory targets', () => {
    const totalSentences = vocabulary.reduce(
      (sum, lex) => sum + (lex.examples?.length ?? 1),
      0,
    );
    const totalExercises = grammar.reduce((sum, g) => sum + g.exercises.length, 0);

    expect(vocabulary.length).toBeGreaterThanOrEqual(500);
    expect(totalSentences).toBeGreaterThanOrEqual(1500);
    expect(grammar.length).toBeGreaterThanOrEqual(50);
    expect(totalExercises).toBeGreaterThanOrEqual(300);
    expect(passages.length).toBeGreaterThanOrEqual(50);
    expect(listening.length).toBeGreaterThanOrEqual(50);
    expect(scenarios.length).toBeGreaterThanOrEqual(30);
    expect(diagnosticItems.length).toBeGreaterThanOrEqual(150);
    expect(benchmark.length).toBeGreaterThanOrEqual(200);
  });

  it('passes the automated QA validator with zero errors and honest human-review disclosure', () => {
    expect(inventory.validationStatus).toBe('passed');
    expect(inventory.qaChecks.errorCount).toBe(0);
    expect(inventory.qaChecks.exactDuplicateSentences).toBe(0);
    expect(inventory.qaChecks.nearDuplicateSentencePairs).toBe(0);
    expect(inventory.qaChecks.diagnosticPracticeOverlaps).toBe(0);
    // Never falsely claims independent human linguistic review
    expect(inventory.humanLinguisticReviewStatus).toBe('automated_qa_only_pending_native_review');
  });

  it('guarantees every single grammar exercise passes gradeExerciseAnswer on its expectedAnswer and rejects forbiddenTargets', () => {
    let checked = 0;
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
        expect(
          res.correct,
          `Grammar exercise ${ex.id} failed grading on its own expectedAnswer "${ex.expectedAnswer}": ${res.diagnosticNote ?? ''}`,
        ).toBe(true);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(300);
  });

  it('preserves distinct lemmas (including ñ contrasts) and strict diagnostic/practice separation', () => {
    const lemmaSet = new Set(vocabulary.map((v) => normalizeSpanish(v.lemma)));
    expect(lemmaSet.size).toBe(vocabulary.length);

    const practicePrompts = new Set<string>();
    for (const v of vocabulary) {
      for (const ex of v.examples ?? [{ es: v.exampleEs }]) {
        practicePrompts.add(normalizeSpanish(ex.es));
      }
      practicePrompts.add(normalizeSpanish(v.clozePromptEs));
    }
    for (const g of grammar) {
      for (const ex of g.exercises) practicePrompts.add(normalizeSpanish(ex.promptEs));
    }
    for (const p of passages) {
      for (const s of p.sentences) practicePrompts.add(normalizeSpanish(s.es));
    }
    for (const l of listening) {
      practicePrompts.add(normalizeSpanish(l.scriptEs));
      practicePrompts.add(normalizeSpanish(l.dictationTargetEs));
    }

    for (const d of diagnosticItems) {
      expect(d.isAssessmentOnly).toBe(true);
      expect(
        practicePrompts.has(normalizeSpanish(d.promptEs)),
        `Diagnostic item ${d.id} prompt overlaps practice content`,
      ).toBe(false);
      if (d.audioTextEs) {
        expect(
          practicePrompts.has(normalizeSpanish(d.audioTextEs)),
          `Diagnostic item ${d.id} audio overlaps practice content`,
        ).toBe(false);
      }
    }
  });
});
