# Retoma — Adaptive Spanish Learning Platform

**Retoma** (*retomar*: to resume, pick up again) is a local-first, offline-capable, AI-optional Progressive Web App built for returning intermediate Spanish learners (CEFR B1 → B2/C1) rebuilding spontaneous retrieval, listening comprehension, and advanced fluency without gamification burnout or recurring infrastructure costs.

**Target static deployment:** `https://eshaanarora.com/lab/retoma/`

---

## Key Capabilities

- **Zero-Cost, Local-First Architecture:** Runs entirely in the browser with IndexedDB (`Dexie.js`), Service Worker offline caching, static JSON curriculum assets, and zero mandatory backend or API costs.
- **Adaptive Diagnostic Assessment:** Starts around B1, adapts across reading, listening, vocabulary recognition, unaided vocabulary production, grammar, writing, and optional speech, separates receptive vs. productive evidence, reports sample size (`n`) and uncertainty, and supports pause/resume.
- **Event-Sourced Learner Model:** Preserves raw `LearningEvent` logs so skill estimates and mastery projections can be recomputed cleanly whenever algorithms evolve.
- **FSRS Vocabulary Engine (`ts-fsrs`):** Tracks four distinct knowledge facets per lexeme (`recognition`, `recall`, `production`, `listening`) with deduplication, contextual sentences, collocations, gender, and overdue-backlog caps.
- **A1–C1 Spanish Grammar Laboratory:** Structured coverage across all 13 core Spanish grammar categories with explanations, examples, counterexamples, sentence transformations, and communicative free responses.
- **Reading & Listening Studio:** Adult-interest Spanish passages (astronomy, economics, AI, urban housing, history, sci-fi, travel, automobiles, statistics) with Web Speech TTS narration, playback speed controls, interactive clickable vocabulary extraction, sentence translations, comprehension checks, and written/spoken summaries.
- **Conversation Tutor (Offline + Optional AI):** 8 communicative scenarios, 3 correction modes (`Immersion`, `Balanced`, `Intensive`), 8-category error classification that never penalizes valid regional variants, plus optional provider-independent AI integration (`Disabled`, `Ollama`, `OpenAI`, `Gemini`, `Custom`) with budget caps and strict response validation.
- **Rust Recovery Mode:** Detects extended inactivity (`>= 7` days), runs a brief recalibration sample without resetting curriculum progress, and constructs a temporary high-leverage reactivation plan.
- **Evidence-Based Analytics:** Recharts dashboards driven strictly by real IndexedDB records with sample sizes, confidence bands, retention curves, error taxonomy, and full JSON backup/restore/export/delete.

---

## Documentation Index

- [`PRD.md`](./PRD.md) — Product requirements, learner profile, and functional scope
- [`PEDAGOGY.md`](./PEDAGOGY.md) — Primary SLA & cognitive psychology evidence, heuristics, and limitations
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Subdirectory PWA architecture, event sourcing, AI gateway, and security
- [`DATABASE.md`](./DATABASE.md) — Dexie/IndexedDB schema, migrations, RLS-ready ownership guards, backup/restore
- [`ROADMAP.md`](./ROADMAP.md) — Phased implementation plan and future extensions
- [`VALIDATION.md`](./VALIDATION.md) — Test strategy, Spanish benchmark dataset, and evaluation methodology
- [`AGENTS.md`](./AGENTS.md) — Engineering conventions and guardrails for AI/human contributors
- [`.env.example`](./.env.example) — Optional local-proxy / AI provider configuration template (no client secrets)

---

## Local Development

```bash
cd apps/retoma
npm install
npm run generate:curriculum   # Validate & regenerate static curriculum JSON
npm run dev                   # Local Vite dev server at /lab/retoma/
```

## Testing & Verification

```bash
npm test                      # Vitest unit, integration, DB, AI, and Spanish benchmark suites
npm run build                 # Production static build -> ../../lab/retoma
npm run test:e2e              # Playwright desktop & mobile E2E user journeys
```

## Security & Privacy Notes

- Never place provider API keys in client `.env` variables prefixed with `VITE_`.
- All learner data remains local in IndexedDB unless explicitly exported by the user.
- Raw audio is not stored; Web Speech API recognition yields transient text transcripts only.
- Imported files and optional AI outputs are validated as untrusted data.
