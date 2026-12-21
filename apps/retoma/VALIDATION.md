# VALIDATION.md — Verification Strategy, Benchmark Dataset & Evaluation Policy

## 1. Validation Principles

1. **Independent Reference Evaluation:** The Spanish error analyzer and optional AI tutor are evaluated against an independently authored, human-reviewed benchmark dataset (`public/content/benchmark-spanish.json`). Retoma never relies on an LLM's self-grade as sole evidence of correctness.
2. **Assessment Contamination Prevention:** Diagnostic and recalibration items (`isAssessmentOnly: true`) are validated at build time to have zero ID or prompt overlap with ordinary practice items (`grammar.json`, `vocabulary.json`, `passages.json`).
3. **Real Persistence & Real Engines:** Automated tests exercise real Dexie IndexedDB transactions (via `fake-indexeddb` in Vitest and real Chromium IndexedDB in Playwright), real `ts-fsrs` scheduling, and real Recharts/DOM rendering—never mocked static stats.
4. **Graceful Degradation Testing:** AI failure modes (network timeout, HTTP 429/500, malformed JSON, budget exceeded, disabled provider) are explicitly tested to confirm seamless fallback to deterministic local operation.

---

## 2. Automated Test Matrix

| Area | Runner | What Is Verified |
|---|---|---|
| **Exercise Grading (`grading.test.ts`)** | Vitest | Strategy-specific grading (`ordered_multi_blank`, `conjugation_target`, `sentence_transformation`, `exact_lexical`, `exact_choice`), `ñ` preservation, negation polarity, partial credit (`correct: false`), and explicit regressions (`empezó, estaba`, `Lo se envié`, `baja` vs `baje`). |
| **Bayesian Rasch & Event Integrity (`rasch.test.ts`)** | Vitest | Strict monotonicity across all difficulties $b_i$, Fisher-information posterior SD reduction, simulated learner recovery across difficulty distributions with 95% CI coverage, exclusion of `activity_completion` from ability/accuracy, and separation of `self_rated_fsrs` from `verified_response`. |
| **Diagnostic Anti-Gaming (`diagnosticRubric.test.ts`)** | Vitest | Rejects repeated keyword spam (`español espanol`, `sin embargo aunque`, `semana trabajo`) and verb-less keyword salads, enforces whole-word keyword matching, caps offline open-response heuristics with self-assessment, and downgrades transcript-assisted listening. |
| **Spaced Repetition (`fsrs.test.ts`)** | Vitest | `ts-fsrs` interval progression across `Again/Hard/Good/Easy`, 4 distinct knowledge facets (`recognition`, `recall`, `production`, `listening`), retrievability decay, overdue triage capping, and card deduplication. |
| **Learner Model (`learnerModel.test.ts`)** | Vitest | Diagnostic/practice disjointness, Bayesian Rasch adaptive stepping, receptive vs. productive separation, and event-sourced grammar mastery recomputation. |
| **Adaptive Session Planner (`sessionPlanner.test.ts`)** | Vitest | Duration scaling (3–30 min), energy-mode shaping (`Low`, `Normal`, `Intensive`), overdue review cap, interest weighting, interleaving of categories, and non-empty selection rationales. |
| **Error Analyzer & 48-Case Spanish Benchmark (`errorAnalyzer.test.ts`)** | Vitest | Evaluates 30 original cases + 18 held-out minimal pairs & abstention cases: zero false-positive penalties on valid alternatives, regional variants, embedded *si*, adverbial *depender en*, activity *ser cansado*, noun *poni*, and PP-embedded plurals; detection of *he echo*, *al tienda*, *Mis amigos está aquí*, and intermediate contrasts. |
| **Inactivity & Rust Recovery (`recovery.test.ts`)** | Vitest | Gap detection (`>= 7` days), non-destructive recalibration probe sampling previously studied items, retention estimate calculation, and temporary recovery plan generation without resetting progress. |
| **Database Integrity & Row-Level Guardrails (`db.test.ts`)** | Vitest + `fake-indexeddb` | Dexie CRUD, transactional export/import/restore, schema migration, corrupted/untrusted import rejection, complete data deletion, and strict `ownerId` tenant isolation (`AuthorizationError`). |
| **AI Validation, Budgets & Failures (`ai.test.ts`)** | Vitest | Provider configuration, strict schema validation, non-penalty regional invariant, session & monthly USD budget enforcement, and automatic offline fallback on network/API failure. |
| **Desktop, Mobile & Offline PWA E2E (`retoma.spec.ts`)** | Playwright (Chromium) | Desktop (`1280×800`) and mobile (`390×844`) journeys, audio-required listening lock, plus full offline reload, cold restart, precache asset check (JS/CSS/WOFF2/JSON), and IndexedDB preservation. |

---

## 3. Spanish Benchmark Dataset (`public/content/benchmark-spanish.json`)

The benchmark dataset contains **48 independently reviewed cases** across 7 strata (all original 30 cases preserved unmodified, plus 18 held-out minimal pairs and abstention cases):
1. **Correct standard Latin American Spanish (`es-419`)** — expected: zero objective errors.
2. **Valid grammatical alternatives** — different valid word order, synonym choice, or tense aspect with valid pragmatic reading — expected: zero penalties.
3. **Valid regional variations** — Rioplatense *voseo* (*vos tenés*, *vos sabés*), Peninsular *vosotros* (*habláis*, *coche*, *ordenador*), Mexican (*camión*, *ahorita*, *computadora*), Colombian (*chévere*, *tinto*) — expected: classified as `regional_variation` (informational, never penalized as error).
4. **Common intermediate (B1→B2) objective errors** — *ser/estar* confusion (*soy cansado*, *la fiesta está en mi casa*), *por/para* confusion (*gracias para tu ayuda*, *trabajo por una empresa* / *estudio por ser médico*), subjunctive omission (*espero que tienes tiempo*, *es importante que vas*), preterite/imperfect mismatches, gender/number agreement (*el problema grande* vs *la problema*, *el agua fría* vs *la agua*), verb conjugation errors (*sabo*, *poní*, *hací*).
5. **Possible speech-to-text transcription artifacts** — homophone slips (*haber/a ver*, *echo/hecho*, *valla/vaya*) flagged as `transcription_possible` when audio input is active.

### Evaluating Optional External AI Tutors
When evaluating an optional LLM tutor (Ollama/OpenAI/Gemini):
- Run the exact same benchmark prompts through the AI provider and compare its structured `feedbackItems` against the independent gold labels in `benchmark-spanish.json`.
- Measure:
  - **Objective Error Recall & Precision** on known error cases.
  - **False-Positive Penalty Rate** on valid alternatives and regional variations (target: `< 5%`).
  - **Schema Compliance Rate** under `validateTutorResponse()`.

---

## 4. Known Validation Limitations

- Deterministic offline Spanish parsing cannot achieve 100% recall on arbitrary open-ended semantic/pragmatic errors; its test suite targets high precision on high-frequency B1–C1 structural contrasts and zero unfair penalties on valid regional forms.
- Browser E2E tests validate Web Speech API graceful handling and controls, but headless Chromium lacks full native iOS Safari voice synthesis; manual spot-checking on iOS Safari is recommended before public promotion.
- Psychometric calibration of CEFR band boundaries remains heuristic until benchmarked against external DELE/SIELE performance data.
