import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { DiagnosticItem } from '../../src/types/domain';
import {
  applyDiagnosticResponse,
  createDiagnosticRun,
  getDiagnosticTargetCount,
  gradeDiagnosticItem,
  selectNextDiagnosticItem,
} from '../../src/engine/diagnostic';

const diagnosticItems = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../public/content/diagnostic-items.json'), 'utf8'),
) as DiagnosticItem[];

function getDiag(id: string): DiagnosticItem {
  const found = diagnosticItems.find((d) => d.id === id);
  if (!found) throw new Error(`Missing diagnostic item ${id}`);
  return found;
}

describe('Anti-Gaming Diagnostic Open-Response Rubric, Modes & Cross-Session Integrity', () => {
  it('REGRESSION: rejects repeated keyword spam across writing and speaking prompts', () => {
    const writeB1 = gradeDiagnosticItem(
      getDiag('diag-write-b1'),
      'español espanol '.repeat(8).trim(),
      1200,
    );
    expect(writeB1.score).toBe(0);
    expect(writeB1.correct).toBe(false);
    expect(writeB1.taskCompleted).toBe(false);

    const writeB2 = gradeDiagnosticItem(
      getDiag('diag-write-b2'),
      'sin embargo aunque '.repeat(7).trim(),
      1200,
    );
    expect(writeB2.score).toBe(0);
    expect(writeB2.correct).toBe(false);
    expect(writeB2.taskCompleted).toBe(false);

    const speakB1 = gradeDiagnosticItem(
      getDiag('diag-speak-b1'),
      'semana trabajo '.repeat(7).trim(),
      1200,
    );
    expect(speakB1.score).toBe(0);
    expect(speakB1.correct).toBe(false);
    expect(speakB1.taskCompleted).toBe(false);
  });

  it('rejects non-sentential keyword salads that lack verbs', () => {
    const salad = gradeDiagnosticItem(
      getDiag('diag-write-b2'),
      'sin embargo aunque no obstante pero riesgo ventaja trabajo datos errores tecnología oficina economía',
      2000,
    );
    expect(salad.correct).toBe(false);
    expect(salad.taskCompleted).toBe(false);
    expect(salad.score).toBeLessThanOrEqual(0.2);
  });

  it('reports task completion and structural observations for valid writing without awarding verified semantic correctness', () => {
    const goodWriting = gradeDiagnosticItem(
      getDiag('diag-write-b2'),
      'La inteligencia artificial mejora la productividad en tareas repetitivas; sin embargo, exige supervisión humana para evitar errores graves en los datos.',
      15_000,
    );
    expect(goodWriting.taskCompleted).toBe(true);
    expect(goodWriting.correct).toBe(false);
    expect(goodWriting.score).toBe(0);
    expect(goodWriting.evidenceType).toBe('limited_heuristic');
    expect(goodWriting.requiresSelfAssessment).toBe(true);
    expect(goodWriting.feedbackEn).toContain('Task completion: Completed');
    expect(goodWriting.feedbackEn).toContain('unverified offline semantic assessment');
  });

  it('downgrades listening evidence when answered via text transcript fallback', () => {
    const listItem = getDiag('diag-list-b1');
    const audioOnly = gradeDiagnosticItem(listItem, listItem.expectedAnswer, 4000, {
      transcriptUsed: false,
    });
    expect(audioOnly.evidenceType).toBe('verified_response');
    expect(audioOnly.correct).toBe(true);

    const withTranscript = gradeDiagnosticItem(listItem, listItem.expectedAnswer, 4000, {
      transcriptUsed: true,
    });
    expect(withTranscript.evidenceType).toBe('limited_heuristic');
    expect(withTranscript.feedbackEn).toContain('transcript fallback');
  });

  it('PHASE 2.1: supports Quick (11-12 items) and Comprehensive (47-49 items) modes with tighter posterior SD on Comprehensive', () => {
    expect(getDiagnosticTargetCount('quick', true)).toBe(12);
    expect(getDiagnosticTargetCount('quick', false)).toBe(11);
    expect(getDiagnosticTargetCount('comprehensive', true)).toBe(49);
    expect(getDiagnosticTargetCount('comprehensive', false)).toBe(47);

    // Run Quick vs Comprehensive to completion and verify posterior SD shrinks substantially more in Comprehensive
    const runMode = (mode: 'quick' | 'comprehensive') => {
      let run = createDiagnosticRun('u1', 'initial_diagnostic', new Date(), mode);
      let next = selectNextDiagnosticItem(run, diagnosticItems, true, []);
      while (next) {
        const ans =
          next.options && next.options.length > 0
            ? next.expectedAnswer
            : next.expectedAnswer ||
              'Creo que estudiar español con regularidad mejora la memoria y permite mantener conversaciones reales con menos pausas.';
        const applied = applyDiagnosticResponse(run, next, ans, 2500, new Date(), {
          transcriptUsed: false,
        });
        run = applied.updatedRun;
        next = selectNextDiagnosticItem(run, diagnosticItems, true, []);
      }
      return run;
    };

    const quickRun = runMode('quick');
    const compRun = runMode('comprehensive');

    expect(quickRun.responses.length).toBe(12);
    expect(compRun.responses.length).toBe(49);
    expect(compRun.currentPosteriorSd!).toBeLessThan(quickRun.currentPosteriorSd!);
  });

  it('PHASE 2.1: prevents diagnostic item reuse across consecutive assessment sessions', () => {
    // Complete Run 1 (Quick, 12 items)
    let run1 = createDiagnosticRun('u1', 'initial_diagnostic', new Date('2026-12-01T10:00:00Z'), 'quick');
    let next = selectNextDiagnosticItem(run1, diagnosticItems, true, []);
    while (next) {
      const ans = next.expectedAnswer || 'Pienso que practicar español todos los días ayuda mucho a mantener la fluidez.';
      run1 = applyDiagnosticResponse(run1, next, ans, 2000, new Date('2026-12-01T10:05:00Z')).updatedRun;
      next = selectNextDiagnosticItem(run1, diagnosticItems, true, []);
    }
    const run1Ids = new Set(run1.responses.map((r) => r.itemId));

    // Complete Run 2 (Quick, 12 items) passing [run1] as priorRuns -> MUST pick 12 completely fresh items!
    let run2 = createDiagnosticRun('u1', 'initial_diagnostic', new Date('2026-12-15T10:00:00Z'), 'quick');
    next = selectNextDiagnosticItem(run2, diagnosticItems, true, [run1]);
    while (next) {
      const ans = next.expectedAnswer || 'Pienso que practicar español todos los días ayuda mucho a mantener la fluidez.';
      run2 = applyDiagnosticResponse(run2, next, ans, 2000, new Date('2026-12-15T10:05:00Z')).updatedRun;
      next = selectNextDiagnosticItem(run2, diagnosticItems, true, [run1]);
    }
    const overlap = run2.responses.filter((r) => run1Ids.has(r.itemId));
    expect(overlap.length).toBe(0);
  });
});
