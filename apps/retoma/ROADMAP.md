# ROADMAP.md — Project Retoma Implementation Roadmap

## Phase 1 & Phase 1.5 — Local-First Foundation & Review Remediation (Completed)
- [x] Research primary SLA & memory literature and document in `PEDAGOGY.md`
- [x] Author `PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `VALIDATION.md`, `AGENTS.md`, `README.md`, `.env.example`
- [x] Subdirectory-safe Vite + React + TypeScript + Tailwind PWA targeting `/lab/retoma/` with locally bundled `@fontsource/*` fonts
- [x] IndexedDB persistence via Dexie.js with `ownerId` row-level guards, immutable `LearningEvent` log, recomputation engine, and full JSON export/import/migration/deletion
- [x] Exercise-specific deterministic grading strategies preserving `ñ` + rule-based Spanish error analyzer with explicit abstention
- [x] Bayesian 1PL Rasch posterior estimation with Fisher-information uncertainty and strict learning-event integrity
- [x] `ts-fsrs` vocabulary scheduler tracking 4 distinct knowledge states with 4 distinct facet UIs, deduplication, and overdue backlog triage
- [x] Build-time Service Worker precache manifest injection verified for offline reload, cold restart, cache upgrades, and data persistence

---

## Phase 2 — Curriculum Expansion, Reliability & Productive Fluency (Completed)
- [x] Event+`estar` positive physical-venue matching & capture-group recast fix (`La fiesta está en casa.` → `La fiesta es en casa.`) with abstention on non-venue idioms
- [x] `rasch-1pl-v2.0`: strictly dichotomous verified outcomes (eliminating fractional partial-credit monotonicity violation), repeated-item & cluster dampening, historical vs. current inactivity decay, and zero Rasch weight on unverified offline open responses / FSRS self-ratings
- [x] Substantial static curriculum expansion: 500 distinct lemmas, 1,500 contextual example sentences, 50 grammar lessons, 300 grammar/production exercises, 50 reading passages, 50 listening activities, 30 multi-turn scenarios, 150 disjoint diagnostic items, and 200 linguistic benchmark cases
- [x] Reproducible 9-check curriculum QA validator (`scripts/validate-curriculum.mjs`) + `CURRICULUM_INVENTORY.md` with honest human-review disclosure
- [x] Listening & Dictation Lab (audio-first comprehension, `ñ`-preserving dictation, cadence shadowing, no-STT oral summaries) and Productive Fluency Studio (guided monologues, timed lexical recall sprints, constrained sentence production)
- [x] Legally reusable native Spanish audio licensing analysis & `LicensedAudioAsset` schema (`AUDIO_LICENSING.md`)
- [x] Streamlined 1–2 interaction Mobile Safari start on `Today` with advanced analytics cleanly placed in `Progress`

---

## Phase 3 — Native Audio Pack, Personal FSRS Optimization & Optional Sync
- Curate and verify a compact, optional CC0-1.0 (Mozilla Common Voice) / CC-BY-SA-4.0 (Lingua Libre) regional Spanish audio pack cached progressively on demand.
- Conduct independent native-speaker linguistic editorial review of the 500-lemma curriculum and 200-case benchmark, updating `humanLinguisticReviewStatus` once completed.
- Implement browser-local personal FSRS parameter optimization once a learner accrues ≥ 500 review logs.
- Optional end-to-end encrypted cloud sync adapter (Supabase Postgres RLS matching `ownerId` contracts in `DATABASE.md` or user-owned WebDAV/GitHub Gist) and optional user-controlled edge proxy for AI providers.

---

## Phase 4 — Psychometric Calibration & Longitudinal Validation
- Anchor provisional Rasch item difficulties ($b_i$) and CEFR logit cutoffs against empirical learner calibration data and DELE/SIELE reference benchmarks.
- Explore polytomous Graded Response / Partial Credit IRT models over stored raw `LearningEvent` logs once sufficient item calibration data exists.
