import type { GradingSpec } from '../types/domain';

/**
 * Normalization, sanitization, and exercise-specific Spanish grading strategies.
 *
 * Key invariants:
 * 1. Preserves ñ as a distinct Spanish letter (año !== ano; mañana !== manana).
 * 2. Never uses unordered bag-of-words token overlap to mark an answer correct.
 * 3. Preserves blank ordering, word order, negation polarity, and required
 *    morphological/grammatical targets.
 * 4. Partial credit is strictly bounded (< 1) and ALWAYS sets `correct: false`.
 */

const ENE_PLACEHOLDER = '\uE001';
const NEGATION_TOKENS = new Set(['no', 'nunca', 'jamas', 'tampoco', 'ni', 'nada', 'nadie', 'ningun', 'ninguno', 'ninguna']);

export function sanitizeUntrustedText(input: string, maxLength = 4000): string {
  return String(input ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n/g, '\n')
    .slice(0, maxLength)
    .trim();
}

/**
 * Strips acute/diaeresis diacritics for secondary comparison while STRICTLY
 * preserving `ñ` as a distinct letter of the Spanish alphabet.
 */
export function normalizeSpanish(text: string): string {
  return text
    .toLowerCase()
    .replace(/ñ/g, ENE_PLACEHOLDER)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(new RegExp(ENE_PLACEHOLDER, 'g'), 'ñ')
    .replace(/[¡!¿?.,;:()«»"“”'’—–-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizePreserveAccents(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFC')
    .replace(/[¡!¿?.,;:()«»"“”'’—–-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeSpanish(text: string, preserveAccents = false): string[] {
  const norm = preserveAccents ? normalizePreserveAccents(text) : normalizeSpanish(text);
  return norm ? norm.split(' ').filter(Boolean) : [];
}

/**
 * Checks if `phraseTokens` appears contiguously in `haystackTokens` in exact order.
 */
export function containsOrderedSequence(haystackTokens: string[], phraseTokens: string[]): boolean {
  if (phraseTokens.length === 0 || phraseTokens.length > haystackTokens.length) return false;
  for (let i = 0; i <= haystackTokens.length - phraseTokens.length; i += 1) {
    let matched = true;
    for (let j = 0; j < phraseTokens.length; j += 1) {
      if (haystackTokens[i + j] !== phraseTokens[j]) {
        matched = false;
        break;
      }
    }
    if (matched) return true;
  }
  return false;
}

function hasNegation(tokens: string[]): boolean {
  return tokens.some((t) => NEGATION_TOKENS.has(t));
}

export interface AnswerEvaluation {
  correct: boolean;
  exactMatch: boolean;
  accentWarning: boolean;
  eneError?: boolean;
  score: number; // 0..1
  matchedTarget?: string;
  diagnosticNote?: string;
}

/**
 * Checks whether user replaced `ñ` with `n` relative to a candidate.
 */
function differsOnlyByEne(userRaw: string, candidate: string): boolean {
  const userNorm = normalizeSpanish(userRaw);
  const candNorm = normalizeSpanish(candidate);
  if (userNorm === candNorm) return false;
  return userNorm.replace(/ñ/g, 'n') === candNorm.replace(/ñ/g, 'n');
}

/**
 * Checks whether two strings match exactly (with accents) or up to non-ñ diacritics.
 */
function matchAgainstCandidates(
  userRaw: string,
  candidates: string[],
  accentSensitive: boolean,
): AnswerEvaluation | null {
  const userAccented = normalizePreserveAccents(userRaw);
  const userNoAcute = normalizeSpanish(userRaw); // preserves ñ!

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
    if (userNoAcute === normalizeSpanish(cand)) {
      if (accentSensitive) {
        return {
          correct: false,
          exactMatch: false,
          accentWarning: true,
          score: 0.7,
          matchedTarget: cand,
          diagnosticNote: `Written accent is morphologically contrastive here (expected "${cand}").`,
        };
      }
      return {
        correct: true,
        exactMatch: false,
        accentWarning: true,
        score: 0.9,
        matchedTarget: cand,
        diagnosticNote: `Accepted, but watch the written accent mark ("${cand}").`,
      };
    }
  }

  for (const cand of candidates) {
    if (differsOnlyByEne(userRaw, cand)) {
      return {
        correct: false,
        exactMatch: false,
        accentWarning: false,
        eneError: true,
        score: 0.5,
        matchedTarget: cand,
        diagnosticNote: `Spanish "ñ" is a distinct letter from "n" (expected "${cand}").`,
      };
    }
  }

  return null;
}

function splitMultiBlankInput(raw: string, expectedCount: number): string[] {
  const cleaned = raw.trim();
  if (!cleaned) return [];
  if (/[,;/|]/.test(cleaned)) {
    return cleaned
      .split(/[,;/|]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  const spaceParts = cleaned.split(/\s+/).filter(Boolean);
  if (spaceParts.length === expectedCount) {
    return spaceParts;
  }
  return [cleaned];
}

/**
 * Exercise-specific deterministic Spanish grading engine.
 * Replaces unordered bag-of-words overlap with strategy-specific validation.
 */
export function gradeExerciseAnswer(userRaw: string, spec: GradingSpec): AnswerEvaluation {
  const trimmed = sanitizeUntrustedText(userRaw, 600);
  if (!trimmed) {
    return {
      correct: false,
      exactMatch: false,
      accentWarning: false,
      score: 0,
      diagnosticNote: 'No answer entered.',
    };
  }

  const candidates = [spec.expectedAnswer, ...(spec.acceptedAnswers ?? [])].filter(Boolean);

  // 1. EXACT CHOICE
  if (spec.strategy === 'exact_choice') {
    const match = matchAgainstCandidates(trimmed, candidates, false);
    if (match) return match;
    return { correct: false, exactMatch: false, accentWarning: false, score: 0 };
  }

  // 2. ORDERED MULTI-BLANK (e.g. "estaba, empezó")
  if (spec.strategy === 'ordered_multi_blank') {
    const expectedBlanks =
      spec.expectedBlanks && spec.expectedBlanks.length > 0
        ? spec.expectedBlanks
        : spec.expectedAnswer
            .split(/[,;/|]+/)
            .map((part) => [part.trim()])
            .filter((arr) => arr[0].length > 0);

    const userParts = splitMultiBlankInput(trimmed, expectedBlanks.length);
    if (userParts.length !== expectedBlanks.length) {
      return {
        correct: false,
        exactMatch: false,
        accentWarning: false,
        score: 0,
        diagnosticNote: `Expected ${expectedBlanks.length} ordered answers separated by a comma.`,
      };
    }

    let exactAll = true;
    let accentWarnAny = false;
    let eneErrAny = false;
    let positionalScoreSum = 0;
    let positionalCorrectCount = 0;

    for (let i = 0; i < expectedBlanks.length; i += 1) {
      const slotRes = matchAgainstCandidates(
        userParts[i],
        expectedBlanks[i],
        Boolean(spec.accentSensitive),
      );
      if (slotRes) {
        positionalScoreSum += slotRes.score;
        if (slotRes.correct) positionalCorrectCount += 1;
        if (!slotRes.exactMatch) exactAll = false;
        if (slotRes.accentWarning) accentWarnAny = true;
        if (slotRes.eneError) eneErrAny = true;
      } else {
        exactAll = false;
      }
    }

    const avgScore = Number((positionalScoreSum / expectedBlanks.length).toFixed(2));
    if (positionalCorrectCount === expectedBlanks.length) {
      return {
        correct: true,
        exactMatch: exactAll,
        accentWarning: accentWarnAny,
        score: exactAll ? 1 : avgScore,
        matchedTarget: spec.expectedAnswer,
      };
    }

    // Check if the learner reversed the blanks so we give crystal-clear diagnostic feedback
    const reversedMatch =
      expectedBlanks.length === 2 &&
      matchAgainstCandidates(userParts[0], expectedBlanks[1], false)?.correct &&
      matchAgainstCandidates(userParts[1], expectedBlanks[0], false)?.correct;

    return {
      correct: false,
      exactMatch: false,
      accentWarning: accentWarnAny,
      eneError: eneErrAny,
      score: reversedMatch ? 0 : Math.min(0.6, avgScore),
      diagnosticNote: reversedMatch
        ? 'Blank order is reversed: the first blank requires the background state and the second requires the foreground event.'
        : eneErrAny
          ? 'Check Spanish "ñ" spelling and blank order.'
          : `${positionalCorrectCount} of ${expectedBlanks.length} blanks accurate in the required order.`,
    };
  }

  // 3. CONJUGATION TARGET OR EXACT LEXICAL
  if (spec.strategy === 'conjugation_target' || spec.strategy === 'exact_lexical') {
    const direct = matchAgainstCandidates(trimmed, candidates, Boolean(spec.accentSensitive));
    if (direct) return direct;

    return {
      correct: false,
      exactMatch: false,
      accentWarning: false,
      score: 0,
      diagnosticNote:
        spec.strategy === 'conjugation_target'
          ? `Morphological form does not match required target "${spec.expectedAnswer}".`
          : `Expected "${spec.expectedAnswer}".`,
    };
  }

  // 4. SENTENCE TRANSFORMATION / ERROR FIX
  // Strict preservation of negation polarity, forbidden error rejection, required target order,
  // and full ordered sequence matching (never bag-of-words overlap!).
  const userTokens = tokenizeSpanish(trimmed, false);
  const expectedTokens = tokenizeSpanish(spec.expectedAnswer, false);

  // Check negation polarity first
  if (spec.preservePolarity !== false) {
    const expNeg = hasNegation(expectedTokens);
    const usrNeg = hasNegation(userTokens);
    if (expNeg !== usrNeg) {
      return {
        correct: false,
        exactMatch: false,
        accentWarning: false,
        score: 0.25,
        diagnosticNote: expNeg
          ? 'Negation was omitted — preserve the negative polarity of the target sentence.'
          : 'Unexpected negation changes the sentence polarity.',
      };
    }
  }

  // Reject any explicit forbidden error form (e.g., "lo se", "le lo", "baja", "la sistema")
  if (spec.forbiddenTargets && spec.forbiddenTargets.length > 0) {
    for (const forbidden of spec.forbiddenTargets) {
      const fTokens = tokenizeSpanish(forbidden, false);
      if (containsOrderedSequence(userTokens, fTokens)) {
        return {
          correct: false,
          exactMatch: false,
          accentWarning: false,
          score: 0.25,
          diagnosticNote: `Contains ungrammatical target sequence "${forbidden}". Expected "${spec.expectedAnswer}".`,
        };
      }
    }
  }

  // Verify every required grammatical target appears in exact contiguous order
  const required = spec.requiredTargets ?? [];
  const missingTargets: string[] = [];
  for (const target of required) {
    const tTokens = tokenizeSpanish(target, false);
    if (!containsOrderedSequence(userTokens, tTokens)) {
      missingTargets.push(target);
    }
  }

  if (missingTargets.length > 0) {
    return {
      correct: false,
      exactMatch: false,
      accentWarning: false,
      score: 0.2,
      diagnosticNote: `Missing required grammatical form(s): ${missingTargets.join(', ')}.`,
    };
  }

  // Check full exact or accepted-alternative sequence match (preserving word order & ñ!)
  const direct = matchAgainstCandidates(trimmed, candidates, Boolean(spec.accentSensitive));
  if (direct) return direct;

  // If all required grammatical targets ARE present in exact order, award bounded partial credit
  // while keeping `correct: false` if the surrounding clause/word order diverges from accepted forms.
  if (required.length > 0) {
    return {
      correct: false,
      exactMatch: false,
      accentWarning: false,
      score: 0.5,
      diagnosticNote: `Target structure (${required.join(', ')}) present, but full sentence structure/order does not match "${spec.expectedAnswer}".`,
    };
  }

  return {
    correct: false,
    exactMatch: false,
    accentWarning: false,
    score: 0,
    diagnosticNote: `Sentence structure or word order does not match "${spec.expectedAnswer}".`,
  };
}

/**
 * Backward-compatible strict wrapper for short lexical/cloze checks.
 * Uses exact_lexical (no unordered token-overlap fallback!).
 */
export function evaluateShortSpanishAnswer(
  userRaw: string,
  expected: string,
  acceptedAnswers: string[] = [],
  options: { accentSensitive?: boolean } = {},
): AnswerEvaluation {
  return gradeExerciseAnswer(userRaw, {
    strategy: 'exact_lexical',
    expectedAnswer: expected,
    acceptedAnswers,
    accentSensitive: options.accentSensitive,
  });
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function computeSimpleHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const c = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}
