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
| **Diagnostic Anti-Gaming & Assessment Integrity (`diagnosticRubric.test.ts`)** | Vitest | Rejects repeated keyword spam (`español espanol`, `sin embargo aunque`, `semana trabajo`) and verb-less keyword salads, enforces whole-word keyword matching, ensures offline open-ended writing/speaking reports task completion + structural observations + optional self-assessment without awarding verified semantic correctness, verifies **sticky transcript exposure** for the entire listening attempt even after hiding the transcript, verifies **Quick (11–12 item)** vs. **Comprehensive (47–49 item)** modes with strictly smaller posterior SD, and verifies **0/12 cross-session item reuse** across consecutive runs. |
| **Spaced Repetition (`fsrs.test.ts`)** | Vitest | `ts-fsrs` interval progression across `Again/Hard/Good/Easy`, 4 distinct knowledge facets (`recognition`, `recall`, `production`, `listening`), retrievability decay, overdue triage capping, and card deduplication. |
| **Learner Model (`learnerModel.test.ts`)** | Vitest | Diagnostic/practice disjointness, Bayesian Rasch adaptive stepping, receptive vs. productive separation, and event-sourced grammar mastery recomputation. |
| **Adaptive Session Planner (`sessionPlanner.test.ts`)** | Vitest | Duration scaling (3–30 min), energy-mode shaping (`Low`, `Normal`, `Intensive`), overdue review cap, interest weighting, interleaving of categories, and non-empty selection rationales. |
| **90-Day Longitudinal Simulation & Reachability (`longitudinalSimulation.test.ts`)** | Vitest | Simulates 90 days across 4 synthetic learner profiles (`Steady Returning B1`, `Busy Low-Energy Professional`, `Intensive B2→C1 Climber`, `Intermittent Learner with 21-day Rust Gap`) with FSRS retention decay; verifies **100% reachability** of all 300/300 grammar exercises, 50/50 reading passages, 50/50 listening activities, and 30/30 conversation scenarios through `buildAdaptiveSessionPlan()`, zero unnecessary consecutive repetitions, 10/10 topic coverage, and bounded return-from-rust backlog triage. |
| **Error Analyzer & 200-Case Spanish Benchmark (`errorAnalyzer.test.ts`)** | Vitest | Evaluates all **200 cases** (48 Phase 1/1.5 cases preserved untouched + 152 new Phase 2 cases across all 7 strata): zero false-positive penalties on valid alternatives, regional variants, embedded *si*, adverbial *depender en*, activity *ser cansado*, noun *poni*, PP-embedded plurals, and non-venue event+*estar* (*La reunión está en marcha*, *La clase está en silencio*, *La reunión está en mi calendario*, *El concierto está en Spotify*); clean recast of *La fiesta está en casa.* → *La fiesta es en casa.*; detection of *he echo*, *al tienda*, *Mis amigos está aquí*, and intermediate contrasts. |
| **Inactivity & Rust Recovery (`recovery.test.ts`)** | Vitest | Gap detection (`>= 7` days), non-destructive recalibration probe sampling previously studied items, retention estimate calculation, and temporary recovery plan generation without resetting progress. |
| **Database Integrity & Row-Level Guardrails (`db.test.ts`)** | Vitest + `fake-indexeddb` | Dexie CRUD, transactional export/import/restore, schema migration, corrupted/untrusted import rejection, complete data deletion, and strict `ownerId` tenant isolation (`AuthorizationError`). |
| **AI Validation, Budgets & Failures (`ai.test.ts`)** | Vitest | Provider configuration, strict schema validation, non-penalty regional invariant, session & monthly USD budget enforcement, and automatic offline fallback on network/API failure. |
| **Desktop, Mobile & Offline PWA E2E (`retoma.spec.ts`)** | Playwright (Chromium) | Desktop (`1280×800`) journey including daily session start, Spanish accent bar (`Insert ñ`), specialized workspace jump & session-progress preservation banner, Quick vs. Comprehensive diagnostic selector, sticky transcript notice, neutral descriptive feedback (`data-feedback-status="descriptive"`), Listening & Dictation Lab, and Productive Fluency Studio; Mobile Safari viewport (`390×844`) 1-tap start above the fold with zero horizontal overflow; full offline reload, cold restart, stale cache upgrade, `listening.json` precache check, and IndexedDB preservation. |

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

## 4. Phase 2.1 — 90-Day Longitudinal Simulation & Reachability Proof

Executed via `apps/retoma/tests/unit/longitudinalSimulation.test.ts` using deterministic seeded tie-breaking (`FNV-1a`), real `ts-fsrs` scheduling, and event-sourced grammar mastery updates:

### Automated Reachability Proof
Through repeated exposure-aware calls to `buildAdaptiveSessionPlan()` alone (zero manual overrides):
- **Grammar Exercises:** **300 / 300 (100%)** reachable across all 50 concepts (up from 50 / 300 prior to Phase 2.1).
- **Reading Passages:** **50 / 50 (100%)** reachable.
- **Listening Activities:** **50 / 50 (100%)** reachable (newly integrated directly into the daily planner).
- **Conversation Scenarios:** **30 / 30 (100%)** reachable.

### 90-Day Synthetic Learner Profile Results

| Synthetic Profile | Cadence & Mode | Total Items | Unique Grammar Drills (Concepts) | Passages / Listening / Scenarios | Unique Lexemes | Topics Covered | Unnecessary Consecutive Repeats | Productive / Receptive | Key Behavior |
|---|---|---:|---:|---|---:|---:|---:|---|---|
| **Steady Returning B1** | 15m Normal (90 active days) | 976 | 106 (41/50) | 50 / 50 / 30 | 84 | 10 / 10 | **0** | 562 / 414 | Balanced B1→B2/C1 mix (`A2:37, B1:230, B2:387, C1:322`) |
| **Busy Low-Energy Professional** | 10m Low (60 active days) | 295 | 29 (12/50) | 30 / 30 / 0 | 35 | 10 / 10 | **0** | 60 / 235 | Receptive-heavy low-friction maintenance (no high-effort scenarios) |
| **Intensive B2→C1 Climber** | 30m Intensive (90 active days) | 1,835 | 273 (50/50) | 50 / 50 / 30 | 224 | 10 / 10 | **0** | 1,294 / 541 | Production-forward progression spanning 91% of all grammar drills |
| **Intermittent Learner (21d Rust Gap)** | 15m Normal (69 active days, 21d gap) | 746 | 78 (26/50) | 50 / 50 / 30 | 62 | 10 / 10 | **0** | 405 / 341 | `rustDetectedAfterGap: true`, `deferredPeakOnReturn: 23` cards triaged automatically without overwhelming learner |

### Simulation Limitations
- Synthetic learners follow parameterized accuracy and FSRS rating distributions rather than empirical longitudinal human memory curves.
- Passages (50), listening activities (50), and scenarios (30) cycle gracefully with cooldown spacing once a high-volume learner completes 100% of each bank within 90 days; fresh content beyond 90 days of daily 30-minute intensive use relies on user imports, custom conversation topics, or Phase 3 content additions.

---

## 5. Phase 2.1 Footprint, Load Performance & Deployment Readiness Audit

Measured on the production build emitted to `lab/retoma/`:
- **JavaScript bundles:** `1,037.6 KB` uncompressed / **`298.3 KB` gzipped** (`index` 143.40 KB gz, `charts` 115.17 KB gz, `storage` 39.69 KB gz).
- **CSS bundle:** `35.0 KB` uncompressed / **`7.05 KB` gzipped**.
- **Self-hosted offline fonts (WOFF2/WOFF):** `280.6 KB` uncompressed.
- **Static curriculum JSON assets:** `1,926.3 KB` uncompressed / **`452.3 KB` gzipped** across 9 JSON files (`vocabulary.json` 179.2 KB gz, `grammar.json` 85.9 KB gz, `passages.json` 70.1 KB gz, `listening.json` 38.4 KB gz, `conversation-scenarios.json` 32.7 KB gz, `diagnostic-items.json` 29.4 KB gz; `benchmark-spanish.json` 14.9 KB gz is excluded from runtime browser boot fetches).
- **Total offline PWA Cache Storage footprint:** **`3.17 MB`** (`3,174,722` bytes across 24 precached files; **`~1.04 MB` gzipped** over the wire).
- **Measured Chromium Playwright load timings (local preview):** **`109 ms`** cold load; **`41 ms`** offline cold-tab launch from Service Worker cache.
- **Automated Verification Summary:**
  - `npm run typecheck` (`tsc --noEmit`): **PASS (0 errors)**
  - `npm test` (Vitest): **12/12 files, 48/48 tests PASS**
  - `npm run build` (curriculum build + 9-check QA + `tsc` + Vite production bundle): **PASS (0 QA errors, 0 warnings)**
  - `npm run test:e2e` (Playwright Chromium desktop, mobile, offline PWA): **3/3 PASS**
  - Host site tests (`python3 -m unittest discover -s tests -p 'test_*.py'` & `node tests/financial-tools.test.js`): **4/4 Python + 5/5 JS PASS**

### Deployment Readiness Checklist (`https://eshaanarora.com/lab/retoma/`)
- [x] **Subdirectory Static Hosting:** Vite `base: '/lab/retoma/'`, relative manifest/SW paths, and hash-based view routing require zero server-side rewrites on static hosting.
- [x] **Service Worker Cache Lifecycle:** Content-hashed `CACHE_VERSION` generated at build time (`retoma-v2-<hash>`), atomic 24-file precache, stale cache deletion on `activate`, zero impact on IndexedDB (`retoma_db`).
- [x] **Local Data Preservation & Backup/Restore:** Verified across cache upgrades, offline cold restarts, schema migrations, and JSON export/import validation with untrusted-input rejection.
- [x] **Mobile Safari Ergonomics:** `16px` (`text-base`) Spanish input sizing (prevents iOS focus zoom), focus-preserving `SpanishAccentBar`, `apple-touch-icon` + `mobile-web-app-capable`, 1-tap `Begin Session` above the fold at `390×844`, and `env(safe-area-inset-bottom)` sticky navigation.
- [x] **Host Website Integration:** Retoma linked as `01 / Language` on `/lab/` (`scripts/build.py` + `lab/index.html`) with zero changes to root `package.json`, résumé PDFs, or preserved host assets.
- [x] **Zero Incremental Cost & Privacy:** Zero external runtime API calls when AI is disabled, zero raw audio persistence, zero client secrets.

---

## 6. Known Validation & Linguistic Limitations

- **Human Linguistic Review Pending:** All Phase 2 curriculum assets pass automated 9-check linguistic, deduplication, and grading QA (`CURRICULUM_INVENTORY.md`), and carry `humanLinguisticReviewStatus: "automated_qa_only_pending_native_review"` until independent native-speaker editorial review occurs.
- **Deterministic Offline Analyzer Boundaries:** Rule-based analysis prioritizes high precision and explicit abstention over risky guessing; subtle pragmatic, discourse-coherence, or novel semantic errors outside targeted B1–C1 rules require either learner self-check or an optional reviewed AI/human tutor.
- **Speech Synthesis & Native Audio:** Headless Chromium and desktop/mobile browsers differ in native Web Speech API Spanish voices; open-licensed native audio integration (`AUDIO_LICENSING.md`) is schema-ready and scheduled for progressive asset curation in Phase 3, and manual physical-iPhone Safari spot-checking is recommended before public promotion.
- **Uncalibrated Psychometric Cutoffs:** `rasch-1pl-v2.0` uses provisional item difficulties ($b_i$) and CEFR logit cutoffs until empirically calibrated against DELE/SIELE reference performance data.

