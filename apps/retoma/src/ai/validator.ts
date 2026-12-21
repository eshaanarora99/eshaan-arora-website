import type { ErrorCategory, FeedbackIssue } from '../types/domain';
import { sanitizeUntrustedText } from '../engine/spanishText';

export class AIResponseValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AIResponseValidationError';
  }
}

const VALID_CATEGORIES = new Set<ErrorCategory>([
  'objective_grammar',
  'vocabulary',
  'preposition',
  'conjugation',
  'unnatural_expression',
  'stylistic_optional',
  'regional_variation',
  'transcription_possible',
]);

export interface ValidatedTutorPayload {
  replyEs: string;
  translationHintEn?: string;
  recastEs?: string;
  feedback: FeedbackIssue[];
}

/**
 * Strictly validates and sanitizes untrusted JSON returned by an optional LLM provider.
 * Ensures regional variations are never marked penalized even if an LLM misclassifies them.
 */
export function validateTutorResponsePayload(raw: unknown): ValidatedTutorPayload {
  let obj: unknown = raw;
  if (typeof raw === 'string') {
    const trimmed = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    try {
      obj = JSON.parse(trimmed);
    } catch {
      throw new AIResponseValidationError('AI provider returned non-JSON response.');
    }
  }

  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    throw new AIResponseValidationError('AI response must be a JSON object.');
  }

  const record = obj as Record<string, unknown>;
  if (typeof record.replyEs !== 'string' || record.replyEs.trim().length < 2) {
    throw new AIResponseValidationError('AI response missing required non-empty "replyEs".');
  }

  const replyEs = sanitizeUntrustedText(record.replyEs, 1600);
  const translationHintEn =
    typeof record.translationHintEn === 'string' && record.translationHintEn.trim()
      ? sanitizeUntrustedText(record.translationHintEn, 800)
      : undefined;
  const recastEs =
    typeof record.recastEs === 'string' && record.recastEs.trim()
      ? sanitizeUntrustedText(record.recastEs, 800)
      : undefined;

  const feedback: FeedbackIssue[] = [];
  if (Array.isArray(record.feedback)) {
    for (const item of record.feedback.slice(0, 12)) {
      if (!item || typeof item !== 'object') continue;
      const f = item as Record<string, unknown>;
      const category = VALID_CATEGORIES.has(f.category as ErrorCategory)
        ? (f.category as ErrorCategory)
        : 'stylistic_optional';
      const span = sanitizeUntrustedText(String(f.span ?? ''), 200);
      const explanationEn = sanitizeUntrustedText(String(f.explanationEn ?? ''), 400);
      if (!span || !explanationEn) continue;

      // Safety invariant: valid regional variations, optional style, and possible STT slips are NEVER penalized
      const nonPenalizedCategories: ErrorCategory[] = [
        'regional_variation',
        'stylistic_optional',
        'unnatural_expression',
        'transcription_possible',
      ];
      const penalized = nonPenalizedCategories.includes(category)
        ? false
        : Boolean(f.penalized);

      feedback.push({
        category,
        penalized,
        span,
        suggestion:
          typeof f.suggestion === 'string' && f.suggestion.trim()
            ? sanitizeUntrustedText(f.suggestion, 200)
            : undefined,
        explanationEn,
        conceptId:
          typeof f.conceptId === 'string' && f.conceptId.trim()
            ? sanitizeUntrustedText(f.conceptId, 64)
            : undefined,
      });
    }
  }

  return { replyEs, translationHintEn, recastEs, feedback };
}
