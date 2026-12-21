# ROADMAP.md — Project Retoma Implementation Roadmap

## Phase 1 — Local-First Vertical Slice (Current Scope)
- [x] Research primary SLA & memory literature and document in `PEDAGOGY.md`
- [x] Author `PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `VALIDATION.md`, `AGENTS.md`, `README.md`, `.env.example`
- [ ] Subdirectory-safe Vite + React + TypeScript + Tailwind PWA targeting `/lab/retoma/`
- [ ] Static Spanish curriculum generation & integrity pipeline (`vocabulary.json`, `grammar.json`, `passages.json`, `diagnostic-items.json`, `conversation-scenarios.json`, `benchmark-spanish.json`)
- [ ] IndexedDB persistence via Dexie.js with `ownerId` row-level guards, immutable `LearningEvent` log, recomputation engine, and full JSON export/import/migration/deletion
- [ ] Adaptive B1-centered diagnostic assessment (receptive vs. productive, confidence bands, pause/resume, disjoint item bank)
- [ ] `ts-fsrs` vocabulary scheduler tracking 4 distinct knowledge states (`recognition`, `recall`, `production`, `listening`) with deduplication and overdue backlog triage
- [ ] Adaptive daily session planner supporting flexible durations (3–30 min + unrestricted), energy modes (`Low`, `Normal`, `Intensive`), and transparent per-item selection rationales
- [ ] Structured A1–C1 Spanish grammar laboratory across all 13 core domains (explanations, examples, counterexamples, transformations, free responses)
- [ ] Reading & Listening studio with Web Speech TTS narration, speed controls, clickable vocabulary extraction, sentence translations, comprehension checks, and written/spoken summaries
- [ ] Conversation tutor (8 scenarios, 3 correction modes, 8-category error classification) with full deterministic offline engine and modular optional AI gateway (`Disabled`, `Ollama`, `OpenAI`, `Gemini`, `Custom` + budget guardrails + strict response validator)
- [ ] Rust Recovery mode (inactivity detection, recalibration probe, temporary reactivation plan without curriculum reset)
- [ ] Real-data Recharts analytics dashboard with uncertainty/sample-size reporting and error history
- [ ] Offline PWA service worker (`sw.js`) + manifest scoped to `/lab/retoma/`
- [ ] Automated Vitest unit/integration suite, Spanish response evaluation benchmark suite, and Playwright desktop/mobile E2E verification

---

## Phase 2 — Deeper Linguistic Coverage & Audio Quality
- Expand static curriculum bank to 1,500+ high-frequency B1–C2 lemmas and 60+ domain passages across regional varieties (Mexican, Rioplatense, Colombian, Peninsular).
- Add pre-recorded Creative Commons / Wikimedia native regional audio clips alongside Web Speech API fallback for authentic connected-speech listening comprehension.
- Implement personal FSRS weight optimization (browser Web Worker / WASM) once a learner accumulates >= 500 review logs.
- Add Anki `.apkg` / CSV bidirectional import with automated lemma normalization and Spanish verb-form lemmatization.

---

## Phase 3 — Optional Zero-Trust Sync & Edge AI Proxy
- Optional end-to-end encrypted cloud sync adapter (e.g., Supabase Postgres with native RLS policies matching `ownerId` contracts in `DATABASE.md` or user-owned WebDAV/GitHub Gist sync).
- Reference Cloudflare Worker / Vercel Edge Function proxy template so users who choose to connect OpenAI or Gemini keep provider API keys strictly server-side with per-session rate and spend limits.
- Cross-device conflict resolution using append-only `LearningEvent` CRDT-style union merge and deterministic state replay.

---

## Phase 4 — Psychometric Calibration & Longitudinal Validation
- Collect anonymized/self-logged longitudinal alignment checks against official DELE B2 / C1 practice exams to calibrate Retoma's heuristic CEFR thresholds.
- Expand the Spanish evaluation benchmark to 300+ annotated learner utterances including regional idioms, code-switching, and subtle subjunctive/pragmatic edge cases.
