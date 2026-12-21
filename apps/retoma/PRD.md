# Project Retoma — Product Requirements Document (PRD)

**Status:** Phase 1 Implementation (Local-First Vertical Slice)  
**Target Deployment:** `https://eshaanarora.com/lab/retoma/`  
**Cost Model:** Zero incremental recurring cost on existing static hosting; AI integrations are strictly optional.

---

## 1. Executive Summary

**Retoma** (*retomar*: to resume, pick up again) is a local-first, offline-capable, AI-optional Spanish learning platform built for returning intermediate learners (CEFR B1 → B2/C1) experiencing fluency attrition after periods of inconsistent use.

Unlike consumer gamified apps that punish lapses, force linear beginner restarts, or over-rely on recognition-only multiple-choice drills, Retoma focuses on **retrieval recovery**, **spontaneous production**, **listening comprehension**, **contextual vocabulary acquisition**, and **transparent, uncertainty-aware learner modeling**.

---

## 2. Target Learner Profile

- **Background:** 27-year-old native English speaker with a university minor in Spanish (~CEFR B1), conversational Hindi, and a graduate degree in business analytics.
- **Core Bottleneck:** Previously acquired structures and vocabulary remain partially stored in memory (high recognition, lower spontaneous retrieval speed), leading to hesitation during real-time speech and writing.
- **Anti-Patterns to Avoid:** Duolingo burnout—punitive streaks, hearts/lives, leaderboards, infantilizing copy, linear gating, arbitrary XP/progress bars, and inflated proficiency claims.
- **Preferences:** Evidence-based methodology, clear statistical reporting (sample sizes, confidence intervals/bands, explicit uncertainty), technical grammar explanations, and adult topics.
- **Personal Interest Domains:** Astronomy & astrophysics, economics & finance, technology & AI, business strategy, history & politics, science fiction & fantasy, travel & daily life, urban development & housing, automobiles, mathematics & statistics.
- **Spanish Variety:** Default to broadly understood Latin American Spanish (`es-419`), with user-selectable regional preferences (Mexico, Rioplatense, Colombia/Andean, Spain `es-ES`) that adjust lexical notes, pronunciation preferences, and valid-alternative acceptance (e.g., *vos*, *vosotros*, regional lexemes).
- **Devices:** iPhone (Mobile Safari PWA), MacBook, Windows desktop.

---

## 3. Product Principles

1. **Local-First & Zero-Cost Baseline:** 100% of core functionality works offline after initial load without accounts, remote databases, backend servers, or paid APIs.
2. **Event-Sourced Learner Model:** Every meaningful interaction appends an immutable `LearningEvent` in IndexedDB so proficiency estimates can be recomputed whenever scoring algorithms evolve.
3. **Anti-Burnout Pacing:** Flexible session targets (`3`, `5`, `10`, `15`, `20`, `30` min, or open-ended) and energy modes (`Low`, `Normal`, `Intensive`). Overdue spaced-repetition backlogs are automatically capped and triaged—never dumped on the user as a wall of 400 overdue cards.
4. **Honest Measurement:** Separate diagnostic/recalibration items from ordinary practice items to avoid teaching to the test. Always display sample sizes (`n`), confidence levels, and receptive vs. productive splits. Never claim formal CEFR certification.
5. **Graceful AI Optionality:** All AI-assisted features (conversation tutor, open-ended writing feedback, custom passage generation) work through a provider-independent interface (`disabled`, `ollama`, `openai`, `gemini`, `custom`) and degrade cleanly to deterministic, offline-capable local modes.

---

## 4. Core Functional Requirements

### 4.1 Diagnostic Assessment (Adaptive, Pausable)
- Covers 6 core dimensions: Reading comprehension, Listening comprehension, Vocabulary recognition, Unaided vocabulary production, Grammar, and Written production (plus optional Spoken production via Web Speech API when available).
- Starts at B1 difficulty (`theta = 0.0` on a logit-style scale mapped to A1–C1 bands) and adapts step-by-step based on item response accuracy and response latency.
- Keeps diagnostic item banks strictly disjoint from ordinary practice items (`isAssessmentOnly: true`).
- Explicitly separates receptive vs. productive sub-scores, shows evidence counts and confidence bands, and allows pause/resume across reloads via IndexedDB persistence.

### 4.2 Persistent Learner Model (IndexedDB via Dexie.js)
- Stores learner profile, preferences, regional variety, energy/time defaults, skill estimates (with uncertainty/SE and `n`), vocabulary FSRS states across 4 knowledge facets (`recognition`, `recall`, `production`, `listening`), grammar concept mastery, immutable `LearningEvent` log, recurring `ErrorRecord` patterns, session logs, inactivity windows, diagnostic runs, and conversation transcripts.
- Supports full JSON export, validated import (treating imported JSON as untrusted data), backup/restore, schema versioning, and complete local data wipe.

### 4.3 Adaptive Daily Sessions
- Deterministic planner selects a balanced mix of **maintenance** (FSRS due reviews capped to avoid overwhelm), **recovery** (rusty grammar/lexemes after inactivity), **error remediation** (top recurring error classes), and **advancement** (level-appropriate reading/listening/production aligned with learner interests).
- Every selected exercise carries a human-readable `selectionReason` explaining *why* it was chosen (e.g., *"Estimated retrievability dropped to 74%; last recalled 12 days ago"* or *"Targets recurring preterite/imperfect confusion (4 recent errors)"*).

### 4.4 Conversation Tutor (Offline Deterministic + Optional AI)
- Supports 8 communicative modes: Open-ended, Real-world role-play, Professional, Debate, Storytelling, Travel, Academic discussion, Everyday communication.
- Three correction modes: **Immersion** (preserve flow; end-of-session summary only), **Balanced** (gentle recast + brief note for objective errors), **Intensive** (structured line-by-line analysis).
- Classifies feedback into 8 distinct categories: objective grammar, vocabulary, preposition, conjugation, unnatural-but-clear, optional stylistic improvement, valid regional variation (never penalized), and possible transcription error.
- **Offline mode:** Guided multi-turn communicative scenarios with deterministic Spanish analyzer (rule-based conjugation/agreement/por-para/ser-estar/accent/regional-variant detector) and post-conversation structured summary + practice suggestions.
- **Optional AI mode:** Calls user-configured provider (Ollama local endpoint, or user-supplied proxy/endpoint with strict schema validation, budget caps, and session cost estimates). Never embeds provider secrets in client bundles.

### 4.5 Vocabulary & Spaced Repetition (FSRS)
- Powered by `ts-fsrs` (Free Spaced Repetition Scheduler).
- Tracks 4 distinct knowledge states per lexeme: `recognition`, `recall` (unaided), `production` (contextual), and `listening`.
- Rich lexical entries: lemma, inflected forms, part of speech, grammatical gender, English gloss, Spanish contextual sentences, collocations, register, regional notes, CEFR band, and topic tags.
- Deduplication by normalized lemma + sense; supports extracting words directly from reading passages, conversations, and user imports (CSV/JSON with validation and rate caps to avoid card bloat).

### 4.6 Grammar Laboratory (A1–C1 Taxonomy)
- Complete Spanish grammar taxonomy spanning all 13 required domains: verb conjugations, indicative vs. subjunctive, preterite vs. imperfect, *ser* vs. *estar*, *por* vs. *para*, object pronouns, reflexive constructions, conditional sentences, compound tenses, prepositions, agreement, relative clauses, and idiomatic constructions.
- Each concept includes concise analytical explanation, positive examples, contrastive counterexamples, sentence transformation drills, cloze/production items, free-response communicative prompts, and deterministic mastery tracking.

### 4.7 Reading & Listening Studio
- Curated static passages across B1, B2, and C1 levels and learner interest domains (astronomy, economics, AI, urban housing, history, sci-fi, travel, automobiles, statistics).
- Adjustable CEFR level, length filter, topic filter, Web Speech API Spanish TTS narration with selectable rate (`0.75×`, `0.9×`, `1.0×`, `1.15×`, `1.25×`) and dialect voice matching.
- Interactive clickable words (instant definition + 1-click add to FSRS deck), toggleable sentence-level translations, comprehension questions, written summary box, optional spoken summary (Web Speech Recognition), and explicit provenance badges (`Curated Original` vs. `Sourced` vs. `User Imported` vs. `AI Generated`).

### 4.8 Rust Recovery Mode
- Automatically detects inactivity gaps (`>= 7` days configurable, plus manual trigger/simulation for testing).
- Offers a short 5-minute recalibration check sampling previously learned vocabulary and grammar across tiers without resetting curriculum progress.
- Estimates retained vs. temporarily inaccessible knowledge and constructs a 3–5 session temporary recovery plan prioritizing fast reactivation ("savings effect").

### 4.9 Progress & Analytics Dashboard
- Recharts visualizations powered strictly by real IndexedDB records—zero hardcoded charts or fake stats.
- Covers receptive vs. productive vocabulary counts, grammar mastery by category, empirical vs. predicted retention over time, listening/writing/speaking evidence, recurring error breakdown, practice distribution by modality, post-inactivity retention, delayed recall accuracy, and skill-specific CEFR estimates with explicit `n` and confidence intervals/bands.

---

## 5. Information Architecture & Navigation

Five primary destinations (bottom tab bar on mobile, refined rail/top header on desktop):
1. **Today** — Daily adaptive session launcher (duration + energy selectors), recovery banner when inactive, concise due triage, and transparent "why today's plan looks like this" explanation.
2. **Practice** — Focused modules: Adaptive Session Runner, Vocabulary FSRS Review, Grammar Laboratory, Reading & Listening Studio, and Diagnostic / Recalibration.
3. **Conversation** — Interactive Spanish dialogue tutor (scenario picker, correction mode selector, voice I/O controls, inline/post-session error analysis).
4. **Library** — Vocabulary deck manager (search, filter by knowledge state, add/import words, deduplication), curated reading catalog, and grammar taxonomy reference.
5. **Progress** — Statistical analytics, skill profile with confidence indicators, error history log, data backup/restore/export, AI provider settings & cost budgets, and methodology transparency.

---

## 6. Non-Functional Requirements

- **Offline PWA:** Service worker precaches the app shell and static curriculum JSON under `/lab/retoma/`; works completely offline after first visit.
- **Accessibility:** WCAG AA contrast in both light (warm off-white `#F7F5F0`, deep navy `#132238`, restrained teal `#0F766E`) and dark themes; >= 44px touch targets; keyboard navigation; `prefers-reduced-motion` support.
- **Security & Privacy:** No raw audio stored by default; imported data strictly validated via runtime schema checks; zero API keys in build artifacts or source; configurable token/USD budget caps for optional AI providers.
- **Verification:** Automated Vitest unit/integration suite, Spanish response evaluation benchmark suite, and Playwright desktop + mobile user-journey tests.
