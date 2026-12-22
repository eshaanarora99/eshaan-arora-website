import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { DiagnosticItem } from '../../src/types/domain';
import { gradeDiagnosticItem } from '../../src/engine/diagnostic';

const diagnosticItems = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../public/content/diagnostic-items.json'), 'utf8'),
) as DiagnosticItem[];

function getDiag(id: string): DiagnosticItem {
  const found = diagnosticItems.find((d) => d.id === id);
  if (!found) throw new Error(`Missing diagnostic item ${id}`);
  return found;
}

describe('Anti-Gaming Diagnostic Open-Response Rubric & Listening Integrity', () => {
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
});
