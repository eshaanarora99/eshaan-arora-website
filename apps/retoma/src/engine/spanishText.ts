/**
 * Normalization, sanitization, and accent-aware Spanish text comparison helpers.
 */

export function sanitizeUntrustedText(input: string, maxLength = 4000): string {
  return String(input ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n/g, '\n')
    .slice(0, maxLength)
    .trim();
}

export function normalizeSpanish(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[¡!¿?.,;:()«»"“”'’—–-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizePreserveAccents(text: string): string {
  return text
    .toLowerCase()
    .replace(/[¡!¿?.,;:()«»"“”'’—–-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface AnswerEvaluation {
  correct: boolean;
  exactMatch: boolean;
  accentWarning: boolean;
  score: number; // 0..1
  matchedTarget?: string;
}

export function evaluateShortSpanishAnswer(
  userRaw: string,
  expected: string,
  acceptedAnswers: string[] = [],
): AnswerEvaluation {
  const userAccented = normalizePreserveAccents(userRaw);
  const userPlain = normalizeSpanish(userRaw);
  if (!userPlain) {
    return { correct: false, exactMatch: false, accentWarning: false, score: 0 };
  }

  const candidates = [expected, ...acceptedAnswers].filter(Boolean);
  for (const cand of candidates) {
    if (userAccented === normalizePreserveAccents(cand)) {
      return {
        correct: true,
        exactMatch: true,
        accentWarning: false,
        score: 1,
        matchedTarget: cand,
      };
    }
  }

  for (const cand of candidates) {
    if (userPlain === normalizeSpanish(cand)) {
      return {
        correct: true,
        exactMatch: false,
        accentWarning: true,
        score: 0.9,
        matchedTarget: cand,
      };
    }
  }

  // Partial overlap check for multi-word transformations
  const userTokens = new Set(userPlain.split(' ').filter(Boolean));
  let bestOverlap = 0;
  for (const cand of candidates) {
    const candTokens = normalizeSpanish(cand).split(' ').filter(Boolean);
    if (candTokens.length === 0) continue;
    const hits = candTokens.filter((t) => userTokens.has(t)).length;
    bestOverlap = Math.max(bestOverlap, hits / candTokens.length);
  }

  if (bestOverlap >= 0.85) {
    return {
      correct: true,
      exactMatch: false,
      accentWarning: false,
      score: 0.85,
      matchedTarget: expected,
    };
  }

  return {
    correct: false,
    exactMatch: false,
    accentWarning: false,
    score: Number((bestOverlap * 0.6).toFixed(2)),
  };
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function computeSimpleHash(input: string): string {
  // Deterministic FNV-1a 64-bit-like hex digest (works synchronously in Node & browser)
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const c = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
  }
  return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
}
