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
| **Curriculum QA & Target Validity (`curriculumQa.test.ts`)** | Vitest | Verifies all Phase 2 cumulative counts (500 lemmas, 1,500 sentences, 50 grammar lessons / 300 exercises, 50 passages, 50 listening activities, 30 scenarios, 150 diagnostic items, 200 benchmark cases), 0 QA errors/warnings, 0 duplicate/near-duplicate sentences, strict diagnostic/practice separation, honest `automated_qa_only_pending_native_review` status, and live `gradeExerciseAnswer()` passing on all 300 grammar exercises. |
| **Exercise Grading (`grading.test.ts`)** | Vitest | Strategy-specific grading (`ordered_multi_blank`, `conjugation_target`, `sentence_transformation`, `exact_lexical`, `exact_choice`), `ñ` preservation, negation polarity, partial credit (`correct: false`), and explicit regressions (`empezó, estaba`, `Lo se envié`, `baja` vs `baje`). |
| **Bayesian Rasch v2.0 & Event Integrity (`rasch.test.ts`)** | Vitest | Strictly dichotomous verified outcomes (`0 | 1`, guaranteeing partial credit on incorrect verdicts never increases $\theta$), Fisher-information posterior SD reduction, simulated learner recovery with 95% CI coverage, zero Rasch weight on `activity_completion`, `self_rated_fsrs`, and offline `limited_heuristic`, repeated-item weight decay ($0.45^k$), and >14d inactivity separation of current vs. historical $\theta$. |
| **Diagnostic Anti-Gaming & Assessment Integrity (`diagnosticRubric.test.ts`)** | Vitest | Rejects repeated keyword spam (`español espanol`, `sin embargo aunque`, `semana trabajo`) and verb-less keyword salads, enforces whole-word keyword matching, ensures offline open-ended writing/speaking reports task completion + structural observations + optional self-assessment without awarding verified semantic correctness, and downgrades transcript-assisted listening. |
| **Spaced Repetition (`fsrs.test.ts`)** | Vitest | `ts-fsrs` interval progression across `Again/Hard/Good/Easy`, 4 distinct knowledge facets (`recognition`, `recall`, `production`, `listening`), retrievability decay, overdue triage capping, and card deduplication. |
| **Learner Model (`learnerModel.test.ts`)** | Vitest | Diagnostic/practice disjointness, Bayesian Rasch adaptive stepping, receptive vs. productive separation, and event-sourced grammar mastery recomputation. |
| **Adaptive Session Planner (`sessionPlanner.test.ts`)** | Vitest | Duration scaling (3–30 min), energy-mode shaping (`Low`, `Normal`, `Intensive`), overdue review cap, interest weighting, interleaving of categories, and non-empty selection rationales. |
| **Error Analyzer & 200-Case Spanish Benchmark (`errorAnalyzer.test.ts`)** | Vitest | Evaluates all **200 cases** (48 Phase 1/1.5 cases preserved untouched + 152 new Phase 2 cases across all 7 strata): zero false-positive penalties on valid alternatives, regional variants, embedded *si*, adverbial *depender en*, activity *ser cansado*, noun *poni*, PP-embedded plurals, and non-venue event+*estar* (*La reunión está en marcha*, *La clase está en silencio*, *La reunión está en mi calendario*, *El concierto está en Spotify*); clean recast of *La fiesta está en casa.* → *La fiesta es en casa.*; detection of *he echo*, *al tienda*, *Mis amigos está aquí*, and intermediate contrasts. |
| **Inactivity & Rust Recovery (`recovery.test.ts`)** | Vitest | Gap detection (`>= 7` days), non-destructive recalibration probe sampling previously studied items, retention estimate calculation, and temporary recovery plan generation without resetting progress. |
| **Database Integrity & Row-Level Guardrails (`db.test.ts`)** | Vitest + `fake-indexeddb` | Dexie CRUD, transactional export/import/restore, schema migration, corrupted/untrusted import rejection, complete data deletion, and strict `ownerId` tenant isolation (`AuthorizationError`). |
| **AI Validation, Budgets & Failures (`ai.test.ts`)** | Vitest | Provider configuration, strict schema validation, non-penalty regional invariant, session & monthly USD budget enforcement, and automatic offline fallback on network/API failure. |
| **Desktop, Mobile & Offline PWA E2E (`retoma.spec.ts`)** | Playwright (Chromium) | Desktop (`1280×800`) journey including Listening & Dictation Lab and Productive Fluency Studio (no STT/API), Mobile Safari viewport (`390×844`) 1-tap start above the fold with zero horizontal overflow, plus full offline reload, cold restart, stale cache upgrade, `listening.json` precache check, and IndexedDB preservation. |

---

## 3. Spanish Benchmark Dataset (`public/content/benchmark-spanish.json`)

The benchmark dataset contains **200 reference cases** across 7 strata (all 48 original cases preserved unmodified, plus 152 independently constructed Phase 2 cases; **200/200 passing** against `analyzeSpanishText()`):
1. **Correct standard Latin American Spanish (`es-419`)** — expected: zero objective errors.
2. **Valid grammatical alternatives** — `-ra`/`-se` subjunctive, pro-drop vs. explicit pronoun, synthetic vs. periphrastic future, proclisis/enclisis, valid discourse connectors — expected: zero penalties.
3. **Valid regional variations** — Rioplatense *voseo* (*vos tenés*, *vos sabés*), Peninsular *vosotros* (*habláis*, *coche*, *ordenador*), Mexican (*camión*, *ahorita*, *computadora*), Colombian (*chévere*, *tinto*) — expected: classified as `regional_variation` (informational, never penalized).
4. **Common intermediate (B1→B2) objective errors** — *ser/estar* physical-venue event confusion (*La fiesta está en casa.* → *La fiesta es en casa.*), *por/para* traps (*gracias para*), verb regimes (*depender en* + direct NP, *consistir de*, *soñar sobre*), subjunctive omission, counterfactual *si* + conditional, determiner-noun gender agreement (*al tienda*, *la problema*, *el mano*, *el área metropolitano*), subject-verb number agreement, and irregular forms (*sabo*, *poní*, *hací*, *he echo*).
5. **Possible speech-to-text transcription artifacts** — homophone slips (*haber/a ver*, *echo/hecho*, *valla/vaya*) flagged as `transcription_possible` when voice input is active.
6. **Held-out minimal grammatical pairs** — tightly matched contrasting valid vs. invalid pairs.
7. **Ambiguous abstention cases** — context-dependent constructions where deterministic analysis abstains explicitly (`abstainedRules.length > 0`, `objectiveErrorCount === 0`), including *La reunión está en marcha.*, *La clase está en silencio.*, *La reunión está en mi calendario.*, and *El concierto está en Spotify.*

### Evaluating Optional External AI Tutors
When evaluating an optional LLM tutor (Ollama/OpenAI/Gemini):
- Run the exact same benchmark prompts through the AI provider and compare its structured `feedbackItems` against the gold labels in `benchmark-spanish.json`.
- Measure **Objective Error Recall & Precision**, **False-Positive Penalty Rate** on valid alternatives and regional variations (target: `< 5%`), and **Schema Compliance Rate** under `validateTutorResponse()`.

---

## 4. Phase 2 Footprint & Load Performance Audit

Measured on the production build emitted to `lab/retoma/`:
- **JavaScript bundles:** `999.8 KB` uncompressed / **`287.0 KB` gzipped** (`index` 137.6 KB gz, `charts` 115.2 KB gz, `storage` 39.7 KB gz).
- **CSS bundle:** `33.6 KB` uncompressed / **`6.8 KB` gzipped**.
- **Self-hosted offline fonts (WOFF2/WOFF):** `280.6 KB` uncompressed.
- **Static curriculum JSON assets:** `1,926.3 KB` uncompressed / **`452.3 KB` gzipped** across 9 JSON files (`vocabulary.json` 179.2 KB gz, `grammar.json` 85.9 KB gz, `passages.json` 70.1 KB gz, `listening.json` 38.4 KB gz, `conversation-scenarios.json` 32.7 KB gz, `diagnostic-items.json` 29.4 KB gz; `benchmark-spanish.json` 14.9 KB gz is excluded from runtime browser boot fetches).
- **Total offline PWA Cache Storage footprint:** **`3.16 MB`** (`3,155,724` bytes across 24 precached files; **`~1.03 MB` gzipped** over the wire).
- **Measured Chromium Playwright load timings (local preview):** **`113 ms`** cold load; **`44 ms`** offline cold-tab launch from Service Worker cache.

---

## 5. Known Validation & Linguistic Limitations

- **Human Linguistic Review Pending:** All Phase 2 curriculum assets pass automated 9-check linguistic, deduplication, and grading QA (`CURRICULUM_INVENTORY.md`), and carry `humanLinguisticReviewStatus: "automated_qa_only_pending_native_review"` until independent native-speaker editorial review occurs.
- **Deterministic Offline Analyzer Boundaries:** Rule-based analysis prioritizes high precision and explicit abstention over risky guessing; subtle pragmatic, discourse-coherence, or novel semantic errors outside targeted B1–C1 rules require either learner self-check or an optional reviewed AI/human tutor.
- **Speech Synthesis & Native Audio:** Headless Chromium and desktop/mobile browsers differ in native Web Speech API Spanish voices; open-licensed native audio integration (`AUDIO_LICENSING.md`) is schema-ready and scheduled for progressive asset curation in Phase 3, and manual iOS Safari device spot-checking is still recommended before public promotion.
- **Uncalibrated Psychometric Cutoffs:** `rasch-1pl-v2.0` uses provisional item difficulties ($b_i$) and CEFR logit cutoffs until empirically calibrated against DELE/SIELE reference performance data.
