#!/usr/bin/env node
/**
 * Reproducible Curriculum Quality Assurance & Inventory Validator for Retoma.
 *
 * Runs 9 deterministic QA checks across all generated static JSON files under public/content/:
 *  1. Exact & near-duplicate content detection (normalized exact match + token 3-gram Jaccard)
 *  2. Lemma & inflection consistency (ñ preservation, zero duplicate lemmas, cloze sanity)
 *  3. Grammatical gender & agreement sanity checks
 *  4. Translation consistency (non-empty English, not identical to Spanish, no placeholder text)
 *  5. Accepted alternative answers & exercise target validity
 *  6. Strict diagnostic vs. practice separation (zero ID or normalized text overlap)
 *  7. Topic & CEFR difficulty coverage distribution (vs 15% A1-A2 / 40% B1 / 35% B2 / 10% C1)
 *  8. Source provenance & licensing metadata audit
 *  9. Honest review-status reporting (never claims human linguistic review unless recorded)
 *
 * Outputs:
 *  - public/content/curriculum-inventory.json
 *  - CURRICULUM_INVENTORY.md
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONTENT_DIR = path.resolve(__dirname, '../public/content');
const INVENTORY_MD_PATH = path.resolve(__dirname, '../CURRICULUM_INVENTORY.md');
const INVENTORY_JSON_PATH = path.join(CONTENT_DIR, 'curriculum-inventory.json');

const ENE_PLACEHOLDER = '\uE001';
const VALID_CEFR = new Set(['A1', 'A2', 'B1', 'B2', 'C1']);
const VALID_TOPICS = new Set([
  'astronomy',
  'economics',
  'technology_ai',
  'business_strategy',
  'history_politics',
  'scifi_fantasy',
  'travel_daily',
  'urban_housing',
  'automobiles',
  'math_statistics',
]);
const VALID_GRAMMAR_CATEGORIES = new Set([
  'verb_conjugations',
  'indicative_subjunctive',
  'preterite_imperfect',
  'ser_estar',
  'por_para',
  'object_pronouns',
  'reflexive_constructions',
  'conditional_sentences',
  'compound_tenses',
  'prepositions',
  'agreement',
  'relative_clauses',
  'idiomatic_constructions',
]);
const VALID_PROVENANCE = new Set([
  'curated_original',
  'sourced_reference',
  'user_imported',
  'ai_generated',
]);

function normalizeSpanish(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/ñ/g, ENE_PLACEHOLDER)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(new RegExp(ENE_PLACEHOLDER, 'g'), 'ñ')
    .replace(/[^a-zñ0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function ngrams(normText, n = 3) {
  const toks = normText.split(' ').filter(Boolean);
  if (toks.length < n) return new Set(toks);
  const set = new Set();
  for (let i = 0; i <= toks.length - n; i++) {
    set.add(toks.slice(i, i + n).join(' '));
  }
  return set;
}

function jaccard(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const x of setA) {
    if (setB.has(x)) inter += 1;
  }
  const union = setA.size + setB.size - inter;
  return union === 0 ? 0 : inter / union;
}

function readJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, filename), 'utf8'));
}

function countByCefr(items) {
  const dist = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 };
  for (const item of items) {
    if (dist[item.cefr] !== undefined) dist[item.cefr] += 1;
  }
  const total = items.length || 1;
  const a1a2Pct = Math.round(((dist.A1 + dist.A2) / total) * 1000) / 10;
  const b1Pct = Math.round((dist.B1 / total) * 1000) / 10;
  const b2Pct = Math.round((dist.B2 / total) * 1000) / 10;
  const c1Pct = Math.round((dist.C1 / total) * 1000) / 10;
  return { counts: dist, percentages: { 'A1-A2': a1a2Pct, B1: b1Pct, B2: b2Pct, C1: c1Pct } };
}

function countByTopics(items) {
  const dist = {};
  for (const t of VALID_TOPICS) dist[t] = 0;
  for (const item of items) {
    for (const t of item.topics ?? []) {
      if (dist[t] !== undefined) dist[t] += 1;
    }
  }
  return dist;
}

export function validateCurriculum() {
  const vocabulary = readJson('vocabulary.json');
  const grammar = readJson('grammar.json');
  const passages = readJson('passages.json');
  const listening = readJson('listening.json');
  const scenarios = readJson('conversation-scenarios.json');
  const diagnosticItems = readJson('diagnostic-items.json');
  const benchmark = readJson('benchmark-spanish.json');

  const errors = [];
  const warnings = [];

  // --------------------------------------------------------------------------
  // 1. EXACT & NEAR-DUPLICATE DETECTION
  // --------------------------------------------------------------------------
  const allIds = new Set();
  const registerId = (id, kind) => {
    if (!id || typeof id !== 'string') {
      errors.push(`[ID] Missing id in ${kind}`);
      return;
    }
    if (allIds.has(id)) errors.push(`[DUPLICATE_ID] Duplicate ID "${id}" (${kind})`);
    allIds.add(id);
  };

  const vocabSentences = [];
  const exactSentenceMap = new Map();
  let exactDupSentences = 0;

  for (const lex of vocabulary) {
    registerId(lex.id, 'vocabulary');
    const exList = Array.isArray(lex.examples) && lex.examples.length > 0
      ? lex.examples
      : [{ es: lex.exampleEs, en: lex.exampleEn }];

    if (exList.length < 3) {
      errors.push(`[VOCAB_EXAMPLES] ${lex.id} (${lex.lemma}) has ${exList.length} examples (expected 3)`);
    }
    const localSeen = new Set();
    for (let i = 0; i < exList.length; i++) {
      const ex = exList[i];
      const normEs = normalizeSpanish(ex.es);
      if (!normEs || normEs.split(' ').length < 4) {
        errors.push(`[VOCAB_SENTENCE_SHORT] ${lex.id} example[${i}] too short: "${ex.es}"`);
      }
      if (localSeen.has(normEs)) {
        errors.push(`[VOCAB_LOCAL_DUP] ${lex.id} has duplicate local example: "${ex.es}"`);
      }
      localSeen.add(normEs);

      if (exactSentenceMap.has(normEs)) {
        exactDupSentences += 1;
        errors.push(
          `[EXACT_DUP_SENTENCE] Duplicate sentence between ${exactSentenceMap.get(normEs)} and ${lex.id}[${i}]: "${ex.es}"`,
        );
      } else {
        exactSentenceMap.set(normEs, `${lex.id}[${i}]`);
      }
      vocabSentences.push({ owner: `${lex.id}[${i}]`, es: ex.es, normEs, grams: ngrams(normEs, 3) });
    }
  }

  // Fast inverted-index near-duplicate check (3-gram Jaccard >= 0.72) across all vocab sentences
  const gramIndex = new Map();
  for (let i = 0; i < vocabSentences.length; i++) {
    for (const g of vocabSentences[i].grams) {
      const arr = gramIndex.get(g) ?? [];
      arr.push(i);
      gramIndex.set(g, arr);
    }
  }
  const checkedPairs = new Set();
  const nearDuplicatePairs = [];
  for (let i = 0; i < vocabSentences.length; i++) {
    const candidates = new Set();
    for (const g of vocabSentences[i].grams) {
      const list = gramIndex.get(g);
      if (list && list.length <= 20) {
        for (const j of list) {
          if (j > i) candidates.add(j);
        }
      }
    }
    for (const j of candidates) {
      const key = `${i}:${j}`;
      if (checkedPairs.has(key)) continue;
      checkedPairs.add(key);
      const sim = jaccard(vocabSentences[i].grams, vocabSentences[j].grams);
      if (sim >= 0.72) {
        nearDuplicatePairs.push({
          a: vocabSentences[i].owner,
          b: vocabSentences[j].owner,
          similarity: Math.round(sim * 100) / 100,
          textA: vocabSentences[i].es,
          textB: vocabSentences[j].es,
        });
      }
    }
  }
  if (nearDuplicatePairs.length > 0) {
    for (const p of nearDuplicatePairs.slice(0, 15)) {
      errors.push(
        `[NEAR_DUP_SENTENCE] sim=${p.similarity} (${p.a} vs ${p.b}): "${p.textA}" || "${p.textB}"`,
      );
    }
  }

  // --------------------------------------------------------------------------
  // 2. LEMMA & INFLECTION CONSISTENCY + 3. GENDER & AGREEMENT + 4. TRANSLATIONS
  // --------------------------------------------------------------------------
  const seenLemmas = new Map();
  for (const lex of vocabulary) {
    const normLemma = normalizeSpanish(lex.lemma);
    if (seenLemmas.has(normLemma)) {
      errors.push(`[DUPLICATE_LEMMA] "${lex.lemma}" duplicates ${seenLemmas.get(normLemma)} (${lex.id})`);
    } else {
      seenLemmas.set(normLemma, lex.id);
    }

    if (lex.normalizedLemma !== normLemma) {
      errors.push(`[NORM_LEMMA_MISMATCH] ${lex.id}: stored "${lex.normalizedLemma}" vs computed "${normLemma}"`);
    }
    if (!VALID_CEFR.has(lex.cefr)) {
      errors.push(`[BAD_CEFR] ${lex.id} invalid cefr: ${lex.cefr}`);
    }
    for (const t of lex.topics ?? []) {
      if (!VALID_TOPICS.has(t)) errors.push(`[BAD_TOPIC] ${lex.id} invalid topic: ${t}`);
    }
    // Gender consistency
    if (lex.partOfSpeech === 'noun' && lex.gender !== 'm' && lex.gender !== 'f') {
      errors.push(`[GENDER_MISSING] Noun ${lex.id} (${lex.lemma}) must specify gender 'm' or 'f', got "${lex.gender}"`);
    }
    if (lex.partOfSpeech !== 'noun' && lex.gender !== 'n/a') {
      warnings.push(`[GENDER_NON_NOUN] Non-noun ${lex.id} (${lex.lemma}) has gender "${lex.gender}"`);
    }
    // Article agreement sanity on inflectedForms for nouns
    if (lex.partOfSpeech === 'noun' && Array.isArray(lex.inflectedForms)) {
      for (const form of lex.inflectedForms) {
        const lower = form.toLowerCase().trim();
        // Allow valid feminine counterpart inflections for animate masculine lemmas (e.g. el socio / la socia, el héroe / la heroína)
        const isAnimateFemCounterpart = /^la\s+.*(?:a|ina|esa|isa|triz)$/i.test(lower);
        if (lex.gender === 'm' && /^la\s+/.test(lower) && !isAnimateFemCounterpart) {
          errors.push(`[GENDER_AGREEMENT] Masculine noun ${lex.id} (${lex.lemma}) has feminine article in inflectedForms: "${form}"`);
        }
        // Feminine nouns with stressed initial a-/ha- legitimately take 'el' (el agua, el área, el águila, el arma, el alma, el aula, el hambre, el hada, el hacha)
        if (
          lex.gender === 'f' &&
          /^el\s+/.test(lower) &&
          !/^el\s+(?:[aá]|h[aá])/i.test(lower)
        ) {
          errors.push(`[GENDER_AGREEMENT] Feminine noun ${lex.id} (${lex.lemma}) has masculine article in inflectedForms: "${form}"`);
        }
      }
    }
    // Cloze & acceptedAnswers sanity
    if (!lex.clozePromptEs || !lex.clozePromptEs.includes('___')) {
      errors.push(`[CLOZE_MISSING_BLANK] ${lex.id} clozePromptEs lacks '___'`);
    }
    if (!lex.clozeAnswer || !lex.acceptedAnswers?.some((a) => normalizeSpanish(a) === normalizeSpanish(lex.clozeAnswer))) {
      errors.push(`[CLOZE_ACCEPTED_MISMATCH] ${lex.id} acceptedAnswers does not include clozeAnswer "${lex.clozeAnswer}"`);
    }
    // Translation consistency (allow true exact cognates like eclipse/supernova/variable/utopia)
    if (!lex.english || lex.english.trim().length < 2 || /\b(?:todo|placeholder|tbd)\b/i.test(lex.english)) {
      errors.push(`[TRANSLATION_INVALID] ${lex.id} invalid english gloss: "${lex.english}"`);
    }
    for (const ex of lex.examples ?? []) {
      if (!ex.en || ex.en.trim().length < 8 || /todo|placeholder|tbd/i.test(ex.en)) {
        errors.push(`[TRANSLATION_INVALID] ${lex.id} example English missing/placeholder: "${ex.en}"`);
      }
      if (normalizeSpanish(ex.es) === normalizeSpanish(ex.en)) {
        errors.push(`[TRANSLATION_IDENTICAL] ${lex.id} Spanish and English identical: "${ex.es}"`);
      }
    }
  }

  // --------------------------------------------------------------------------
  // 5. GRAMMAR LESSONS, EXERCISES & TARGET VALIDITY
  // --------------------------------------------------------------------------
  let totalGrammarExercises = 0;
  const grammarCategoriesSeen = new Set();
  const seenExercisePrompts = new Set();

  for (const concept of grammar) {
    registerId(concept.id, 'grammar');
    if (!VALID_GRAMMAR_CATEGORIES.has(concept.category)) {
      errors.push(`[GRAMMAR_CAT] Invalid category "${concept.category}" in ${concept.id}`);
    }
    grammarCategoriesSeen.add(concept.category);
    if (!VALID_CEFR.has(concept.cefr)) {
      errors.push(`[GRAMMAR_CEFR] Invalid cefr "${concept.cefr}" in ${concept.id}`);
    }
    if (!concept.examples || concept.examples.length < 2) {
      errors.push(`[GRAMMAR_EXAMPLES] ${concept.id} needs >=2 examples`);
    }
    if (!concept.counterexamples || concept.counterexamples.length < 1) {
      errors.push(`[GRAMMAR_COUNTEREXAMPLES] ${concept.id} needs >=1 counterexample`);
    }

    for (const ex of concept.exercises ?? []) {
      registerId(ex.id, 'grammar_exercise');
      totalGrammarExercises += 1;
      if (ex.conceptId !== concept.id) {
        errors.push(`[EXERCISE_CONCEPT_MISMATCH] ${ex.id} has conceptId "${ex.conceptId}" inside "${concept.id}"`);
      }
      const normPrompt = normalizeSpanish(ex.promptEs);
      if (seenExercisePrompts.has(normPrompt)) {
        errors.push(`[DUP_EXERCISE_PROMPT] Duplicate grammar exercise prompt on ${ex.id}: "${ex.promptEs}"`);
      }
      seenExercisePrompts.add(normPrompt);

      if (!ex.expectedAnswer || !ex.acceptedAnswers?.some((a) => normalizeSpanish(a) === normalizeSpanish(ex.expectedAnswer))) {
        errors.push(`[EXERCISE_ACCEPTED] ${ex.id} acceptedAnswers must contain expectedAnswer "${ex.expectedAnswer}"`);
      }
      if (ex.gradingStrategy === 'ordered_multi_blank') {
        if (!Array.isArray(ex.expectedBlanks) || ex.expectedBlanks.length < 2) {
          errors.push(`[EXERCISE_BLANKS] ${ex.id} uses ordered_multi_blank without >=2 expectedBlanks`);
        }
      }
      if (Array.isArray(ex.requiredTargets)) {
        const normExp = normalizeSpanish(ex.expectedAnswer);
        for (const req of ex.requiredTargets) {
          if (!normExp.includes(normalizeSpanish(req))) {
            errors.push(`[EXERCISE_TARGET_INVALID] ${ex.id} expectedAnswer "${ex.expectedAnswer}" does not contain requiredTarget "${req}"`);
          }
        }
      }
      if (Array.isArray(ex.forbiddenTargets)) {
        const cmpExp = ex.accentSensitive
          ? ex.expectedAnswer.toLowerCase().trim()
          : normalizeSpanish(ex.expectedAnswer);
        for (const forb of ex.forbiddenTargets) {
          const cmpForb = ex.accentSensitive
            ? String(forb).toLowerCase().trim()
            : normalizeSpanish(forb);
          if (cmpForb && cmpExp === cmpForb) {
            errors.push(`[EXERCISE_FORBIDDEN_COLLISION] ${ex.id} expectedAnswer equals forbiddenTarget "${forb}"`);
          }
        }
      }
    }
  }
  for (const cat of VALID_GRAMMAR_CATEGORIES) {
    if (!grammarCategoriesSeen.has(cat)) {
      errors.push(`[GRAMMAR_COVERAGE] Missing grammar category: ${cat}`);
    }
  }

  // --------------------------------------------------------------------------
  // READING PASSAGES & LISTENING ACTIVITIES & SCENARIOS (PROVENANCE + ANSWERS)
  // --------------------------------------------------------------------------
  const practiceTextSet = new Set();
  for (const lex of vocabulary) {
    for (const ex of lex.examples ?? []) practiceTextSet.add(normalizeSpanish(ex.es));
    practiceTextSet.add(normalizeSpanish(lex.clozePromptEs));
  }
  for (const concept of grammar) {
    for (const ex of concept.exercises ?? []) practiceTextSet.add(normalizeSpanish(ex.promptEs));
  }

  const seenPassageTitles = new Set();
  for (const p of passages) {
    registerId(p.id, 'passage');
    const normTitle = normalizeSpanish(p.title);
    if (seenPassageTitles.has(normTitle)) errors.push(`[DUP_PASSAGE_TITLE] ${p.id}: "${p.title}"`);
    seenPassageTitles.add(normTitle);
    if (!VALID_PROVENANCE.has(p.provenance) || !p.provenanceNote) {
      errors.push(`[PROVENANCE] Passage ${p.id} missing valid provenance/provenanceNote`);
    }
    if (!p.sentences || p.sentences.length < 3) {
      errors.push(`[PASSAGE_SHORT] Passage ${p.id} has <3 sentences`);
    }
    for (const s of p.sentences ?? []) {
      practiceTextSet.add(normalizeSpanish(s.es));
      if (!s.en || s.en.trim().length < 5) {
        errors.push(`[PASSAGE_TRANS] Passage ${p.id} sentence ${s.id} missing English translation`);
      }
    }
    for (const q of p.questions ?? []) {
      if (q.kind === 'choice') {
        if (!Array.isArray(q.optionsEs) || !q.optionsEs.some((o) => normalizeSpanish(o) === normalizeSpanish(q.expectedAnswerEs))) {
          errors.push(`[PASSAGE_Q_OPTION] ${p.id}/${q.id} expectedAnswerEs not in optionsEs`);
        }
      }
    }
  }

  const seenListeningTitles = new Set();
  const seenDictations = new Set();
  for (const l of listening) {
    registerId(l.id, 'listening');
    const normTitle = normalizeSpanish(l.title);
    if (seenListeningTitles.has(normTitle)) errors.push(`[DUP_LISTENING_TITLE] ${l.id}: "${l.title}"`);
    seenListeningTitles.add(normTitle);
    if (!VALID_PROVENANCE.has(l.provenance) || !l.provenanceNote) {
      errors.push(`[PROVENANCE] Listening ${l.id} missing valid provenance/provenanceNote`);
    }
    if (!l.scriptEs || l.scriptEs.split(' ').length < 15) {
      errors.push(`[LISTENING_SHORT] ${l.id} scriptEs too short`);
    }
    if (!l.translationEn || l.translationEn.trim().length < 15) {
      errors.push(`[LISTENING_TRANS] ${l.id} missing translationEn`);
    }
    if (!Array.isArray(l.shadowingSegmentsEs) || l.shadowingSegmentsEs.length < 3) {
      errors.push(`[LISTENING_SHADOW] ${l.id} needs >=3 shadowingSegmentsEs`);
    }
    const normDict = normalizeSpanish(l.dictationTargetEs);
    if (!normDict || seenDictations.has(normDict)) {
      errors.push(`[LISTENING_DICT_DUP] ${l.id} missing or duplicate dictationTargetEs`);
    }
    seenDictations.add(normDict);
    if (!Array.isArray(l.optionsEs) || !l.optionsEs.some((o) => normalizeSpanish(o) === normalizeSpanish(l.expectedAnswerEs))) {
      errors.push(`[LISTENING_OPTION] ${l.id} expectedAnswerEs not in optionsEs`);
    }
    practiceTextSet.add(normalizeSpanish(l.scriptEs));
    practiceTextSet.add(normDict);
  }

  const seenScenarioTitles = new Set();
  for (const s of scenarios) {
    registerId(s.id, 'scenario');
    const normTitle = normalizeSpanish(s.title);
    if (seenScenarioTitles.has(normTitle)) errors.push(`[DUP_SCENARIO_TITLE] ${s.id}: "${s.title}"`);
    seenScenarioTitles.add(normTitle);
    if (!Array.isArray(s.turns) || s.turns.length < 2) {
      errors.push(`[SCENARIO_TURNS] ${s.id} has <2 follow-up turns`);
    }
  }

  // --------------------------------------------------------------------------
  // 6. STRICT DIAGNOSTIC vs PRACTICE SEPARATION
  // --------------------------------------------------------------------------
  const seenDiagPrompts = new Set();
  let diagnosticOverlapCount = 0;
  for (const d of diagnosticItems) {
    registerId(d.id, 'diagnostic');
    if (d.isAssessmentOnly !== true) {
      errors.push(`[DIAG_FLAG] ${d.id} missing isAssessmentOnly: true`);
    }
    const normPrompt = normalizeSpanish(d.promptEs);
    if (seenDiagPrompts.has(normPrompt)) {
      errors.push(`[DUP_DIAG_PROMPT] Duplicate diagnostic prompt on ${d.id}`);
    }
    seenDiagPrompts.add(normPrompt);
    if (practiceTextSet.has(normPrompt)) {
      diagnosticOverlapCount += 1;
      errors.push(`[DIAG_LEAK] Diagnostic ${d.id} promptEs overlaps practice material!`);
    }
    if (d.audioTextEs && practiceTextSet.has(normalizeSpanish(d.audioTextEs))) {
      diagnosticOverlapCount += 1;
      errors.push(`[DIAG_LEAK] Diagnostic ${d.id} audioTextEs overlaps practice material!`);
    }
    if (d.skill === 'listening' && (!d.audioTextEs || d.audioTextEs.trim().length < 10)) {
      errors.push(`[DIAG_LISTENING_AUDIO] Listening diagnostic ${d.id} missing audioTextEs`);
    }
    if (Array.isArray(d.options) && d.options.length > 0) {
      if (!d.options.some((o) => normalizeSpanish(o) === normalizeSpanish(d.expectedAnswer))) {
        errors.push(`[DIAG_OPTION] Diagnostic ${d.id} expectedAnswer not in options`);
      }
    }
  }

  // Benchmark uniqueness
  const seenBenchInputs = new Set();
  for (const b of benchmark) {
    registerId(b.id, 'benchmark');
    const key = `${b.inputChannel}:${b.dialect}:${normalizeSpanish(b.learnerInputEs)}`;
    if (seenBenchInputs.has(key)) {
      warnings.push(`[BENCH_DUP_INPUT] ${b.id} repeats input "${b.learnerInputEs}"`);
    }
    seenBenchInputs.add(key);
  }

  // --------------------------------------------------------------------------
  // 7–9. INVENTORY, COVERAGE & HONEST REVIEW STATUS
  // --------------------------------------------------------------------------
  const inventory = {
    schemaVersion: '2.0.0',
    generatedAt: new Date().toISOString(),
    validationStatus: errors.length === 0 ? 'passed' : 'failed',
    humanLinguisticReviewStatus: 'automated_qa_only_pending_native_review',
    humanReviewDisclosure:
      'All content was authored and validated through Retoma automated linguistic, deduplication, and grading QA pipelines. Independent native-speaker human linguistic review has NOT yet been conducted.',
    counts: {
      vocabularyLemmas: vocabulary.length,
      vocabularyExampleSentences: vocabSentences.length,
      grammarLessons: grammar.length,
      grammarExercises: totalGrammarExercises,
      readingPassages: passages.length,
      listeningActivities: listening.length,
      conversationScenarios: scenarios.length,
      diagnosticItems: diagnosticItems.length,
      benchmarkCases: benchmark.length,
    },
    targets: {
      vocabularyLemmas: 500,
      vocabularyExampleSentences: 1500,
      grammarLessons: 50,
      grammarExercises: 300,
      readingPassages: 50,
      listeningActivities: 50,
      conversationScenarios: 30,
      diagnosticItems: 150,
      benchmarkCases: 200,
    },
    cefrDistribution: {
      vocabulary: countByCefr(vocabulary),
      grammarLessons: countByCefr(grammar),
      readingPassages: countByCefr(passages),
      listeningActivities: countByCefr(listening),
      scenarios: countByCefr(scenarios),
      diagnosticItems: countByCefr(diagnosticItems),
      targetProfile: { 'A1-A2': 15, B1: 40, B2: 35, C1: 10 },
    },
    topicCoverage: {
      vocabulary: countByTopics(vocabulary),
      readingPassages: countByTopics(passages),
      listeningActivities: countByTopics(listening),
      scenarios: countByTopics(scenarios),
    },
    grammarCategoriesCovered: Array.from(grammarCategoriesSeen).sort(),
    qaChecks: {
      exactDuplicateSentences: exactDupSentences,
      nearDuplicateSentencePairs: nearDuplicatePairs.length,
      diagnosticPracticeOverlaps: diagnosticOverlapCount,
      errorCount: errors.length,
      warningCount: warnings.length,
      errors: errors.slice(0, 50),
      warnings: warnings.slice(0, 30),
    },
    provenanceAndLicensing: {
      textContentProvenance: 'curated_original (authored for Retoma; illustrative didactic material)',
      audioArchitecture:
        'Offline Web Speech API synthesis with LicensedAudioAsset schema ready for CC0-1.0 (Mozilla Common Voice) & CC-BY-SA-4.0 (Lingua Libre); see AUDIO_LICENSING.md',
    },
  };

  fs.writeFileSync(INVENTORY_JSON_PATH, `${JSON.stringify(inventory, null, 2)}\n`, 'utf8');

  const md = [
    '# Retoma Curriculum Inventory & Automated QA Report',
    '',
    `- **Validation status:** \`${inventory.validationStatus}\` (${errors.length} errors, ${warnings.length} warnings)`,
    `- **Human linguistic review status:** \`${inventory.humanLinguisticReviewStatus}\``,
    `- **Disclosure:** ${inventory.humanReviewDisclosure}`,
    '',
    '## Cumulative Inventory Counts vs. Phase 2 Targets',
    '',
    '| Asset Category | Actual Count | Phase 2 Target | Status |',
    '| --- | ---: | ---: | --- |',
    ...Object.entries(inventory.counts).map(([k, v]) => {
      const target = inventory.targets[k];
      return `| ${k} | **${v}** | ${target} | ${v >= target ? 'Met' : 'Below target'} |`;
    }),
    '',
    '## CEFR Distribution (Target: ~15% A1–A2 / 40% B1 / 35% B2 / 10% C1)',
    '',
    '| Collection | A1–A2 | B1 | B2 | C1 |',
    '| --- | ---: | ---: | ---: | ---: |',
    ...['vocabulary', 'grammarLessons', 'readingPassages', 'listeningActivities', 'scenarios', 'diagnosticItems'].map(
      (k) => {
        const p = inventory.cefrDistribution[k].percentages;
        return `| ${k} | ${p['A1-A2']}% | ${p.B1}% | ${p.B2}% | ${p.C1}% |`;
      },
    ),
    '',
    '## Automated QA Checks',
    '',
    `- Exact duplicate contextual sentences: **${exactDupSentences}**`,
    `- Near-duplicate contextual sentence pairs (3-gram Jaccard ≥ 0.72): **${nearDuplicatePairs.length}**`,
    `- Diagnostic vs. practice text overlaps: **${diagnosticOverlapCount}**`,
    `- Grammar categories covered: **${inventory.grammarCategoriesCovered.length} / 13**`,
    '',
    '## Provenance & Audio Licensing',
    '',
    `- Text curriculum: ${inventory.provenanceAndLicensing.textContentProvenance}`,
    `- Audio architecture: ${inventory.provenanceAndLicensing.audioArchitecture}`,
    '',
  ].join('\n');

  fs.writeFileSync(INVENTORY_MD_PATH, md, 'utf8');

  if (errors.length > 0) {
    console.error(`❌ Curriculum QA FAILED with ${errors.length} error(s):`);
    for (const e of errors.slice(0, 30)) console.error('  -', e);
    return { ok: false, inventory };
  }

  console.log(
    `✅ Curriculum QA PASSED: ${vocabulary.length} lemmas, ${vocabSentences.length} sentences, ` +
      `${grammar.length} grammar lessons (${totalGrammarExercises} exercises), ${passages.length} passages, ` +
      `${listening.length} listening activities, ${scenarios.length} scenarios, ${diagnosticItems.length} diagnostic items, ` +
      `${benchmark.length} benchmark cases (${warnings.length} warnings).`,
  );
  return { ok: true, inventory };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const res = validateCurriculum();
  if (!res.ok) process.exit(1);
}
