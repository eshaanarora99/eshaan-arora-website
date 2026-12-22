# ARCHITECTURE.md — Project Retoma Technical Architecture

## 1. Architectural Goals & Constraints

- **Deployment Target:** `https://eshaanarora.com/lab/retoma/` (static subdirectory on existing Vercel static site).
- **Zero Recurring Cost:** No required backend, no remote database, no authentication server, no paid external APIs.
- **Offline-First PWA:** Full core learning experience operates offline after initial load via Service Worker + IndexedDB (`Dexie.js`) + static version-controlled curriculum JSON.
- **Subdirectory Safe:** Vite `base: '/lab/retoma/'`, hash-based or base-aware client routing (hash/state-backed views so direct reloads on static hosting never 404), relative asset/curriculum fetches via `import.meta.env.BASE_URL`, and service worker scoped to `/lab/retoma/`.
- **AI-Optional by Construction:** All AI capabilities live behind a strict `AIProvider` interface with deterministic offline fallbacks, runtime response validation, usage budget caps, and zero embedded client secrets.

---

## 2. Repository & Build Layout

```text
eshaan-arora-website/
├── apps/retoma/                     # Retoma source workspace (Vite + React + TS)
│   ├── README.md, AGENTS.md, PRD.md, ARCHITECTURE.md,
│   │   PEDAGOGY.md, DATABASE.md, ROADMAP.md, VALIDATION.md, .env.example
│   ├── package.json                 # Isolated dependencies (root site stays zero-dep)
│   ├── vite.config.ts               # base: '/lab/retoma/', outDir: '../../lab/retoma'
│   ├── scripts/
│   │   └── generate-curriculum.mjs  # Deterministic curriculum build & integrity validator
│   ├── public/
│   │   ├── manifest.webmanifest     # PWA manifest scoped to /lab/retoma/
│   │   ├── sw.js                    # Subdirectory-scoped offline-first service worker
│   │   ├── icon.svg                 # Crisp brand icon
│   │   └── content/                 # Version-controlled generated static JSON assets
│   │       ├── curriculum-manifest.json
│   │       ├── vocabulary.json
│   │       ├── grammar.json
│   │       ├── passages.json
│   │       ├── diagnostic-items.json
│   │       ├── conversation-scenarios.json
│   │       └── benchmark-spanish.json
│   ├── src/
│   │   ├── types/                   # Canonical domain, DB, curriculum, and AI types
│   │   ├── db/                      # Dexie schema, migrations, backup/export/restore, RLS-ready guards
│   │   ├── engine/                  # Pure deterministic TypeScript learning engines
│   │   │   ├── fsrs.ts              # ts-fsrs wrapper across 4 vocabulary knowledge states
│   │   │   ├── learnerModel.ts      # Event-sourced skill estimation, SE/confidence, recomputation
│   │   │   ├── diagnostic.ts        # Adaptive B1-centered diagnostic & pause/resume logic
│   │   │   ├── sessionPlanner.ts    # Adaptive daily session composer + rationale generator
│   │   │   ├── errorAnalyzer.ts     # Deterministic Spanish morphosyntactic & regional analyzer
│   │   │   ├── recovery.ts          # Inactivity detector, recalibration probe, recovery planner
│   │   │   └── analytics.ts         # Real-data statistical aggregation & retention curves
│   │   ├── ai/                      # Optional modular AI provider layer
│   │   │   ├── types.ts             # Provider-independent interface, schemas, budget model
│   │   │   ├── validator.ts         # Strict runtime validation & sanitization of AI JSON
│   │   │   ├── budget.ts            # Local token/USD session & monthly budget enforcement
│   │   │   ├── providers.ts         # Disabled, Ollama, OpenAI-compat, Gemini, Custom endpoint
│   │   │   └── conversationEngine.ts# Offline deterministic tutor + optional AI delegation
│   │   ├── speech/                  # Web Speech API TTS & STT wrappers with Safari fallbacks
│   │   ├── components/              # Shared accessible design-system primitives & layout
│   │   ├── views/                   # Today, Practice, Conversation, Library, Progress + subflows
│   │   └── App.tsx, main.tsx, index.css
│   └── tests/
│       ├── unit/                    # Vitest tests for FSRS, model, planner, errors, recovery, DB, AI
│       ├── benchmark/               # Spanish benchmark evaluation suite against reference answers
│       └── e2e/                     # Playwright desktop & mobile user-journey tests
└── lab/retoma/                      # Built static production bundle deployed to Vercel
```

---

## 3. System Architecture Diagram

```text
+-----------------------------------------------------------------------------+
|                           React + TypeScript UI                             |
|    Today   |   Practice (Session / SRS / Grammar / Read-Listen / Diag)      |
|    Conversation   |   Library   |   Progress & Settings                     |
+------------------------------------+----------------------------------------+
                                     |
         +---------------------------+----------------------------+
         v                           v                            v
+-------------------+   +-------------------------+   +-----------------------+
| Deterministic     |   | Local Data Layer        |   | Optional AI Gateway   |
| Learning Engine   |   | (Dexie.js / IndexedDB)  |   | (Provider Interface)  |
| - FSRS (ts-fsrs)  |<->| - learnerProfile        |   | - Disabled (default)  |
| - Session Planner |   | - learningEvents (raw)  |   | - Ollama (localhost)  |
| - Diagnostic CAT  |   | - vocabCards (4 states) |   | - OpenAI / Gemini /   |
| - Error Analyzer  |   | - grammarMastery        |   |   Custom Proxy        |
| - Recovery Engine |   | - errorRecords          |   | + Budget Enforcer     |
| - Analytics       |   | - sessions / dialogs    |   | + Schema Validator    |
+-------------------+   +-------------------------+   +-----------------------+
         ^                           |
         |                           v
+-------------------+   +-------------------------+   +-----------------------+
| Static Curriculum |   | Export / Import /       |   | Web Platform APIs     |
| JSON (/content/)  |   | Migration / Sync-Ready  |   | - Service Worker PWA  |
| + Build Pipeline  |   | Envelopes (SHA/Schema)  |   | - Web Speech TTS/STT  |
+-------------------+   +-------------------------+   +-----------------------+
```

---

## 4. Key Architectural Decisions

### 4.1 Event Sourcing + Materialized State
Every meaningful practice item, diagnostic response, FSRS review, reading summary, and conversation turn appends a structured `LearningEvent` row (`id`, `userId`, `timestamp`, `kind`, `skill`, `itemId`, `conceptId`, `modality`, `correct`, `score`, `latencyMs`, `difficulty`, `errorCategories`, `metadata`).
- Materialized projections (`skillEstimates`, `grammarMastery`, `errorRecords`) are updated immediately for snappy UI rendering.
- `recomputeLearnerModelFromEvents()` can rebuild all skill estimates and grammar mastery purely from the immutable `learningEvents` log whenever scoring formulas change.

### 4.2 Local-First Security, Multi-User Guardrails & Future Sync
- **No Client Secrets:** `.env.example` documents server-side / local-proxy variables. Retoma never ships embedded provider API keys. When configuring an optional remote AI provider, Retoma recommends a user-controlled serverless proxy or local Ollama instance; if a user explicitly enters a temporary session key for personal local testing, it stays in volatile memory (`sessionStorage` or in-memory state only, never persisted to IndexedDB or JSON backups) and displays a clear security warning.
- **Row-Level Isolation (`userId` scoping):** Every IndexedDB table includes an indexed `ownerId` column and repository accessors enforce tenant-scoped queries (`assertRecordOwnership`), mirroring PostgreSQL/Supabase Row-Level Security (RLS) semantics so future optional cloud synchronization maps 1:1 without schema redesign.
- **Untrusted Imports:** User-imported backups, CSV word lists, and Spanish reading texts pass through strict runtime validation, size limits, control-character stripping, and React's auto-escaped rendering (zero `dangerouslySetInnerHTML`).
- **Privacy by Default:** Raw audio is never persisted. Web Speech API recognition produces text transcripts only; microphone sessions stop immediately when completed.

### 4.3 Subdirectory & Offline PWA Strategy
- Vite builds with `base: '/lab/retoma/'` and outputs directly into `../../lab/retoma`.
- Fonts (`Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono` latin subsets) are bundled locally via `@fontsource/*` with zero external CDN requests.
- Navigation uses URL hash synchronization (`#/today`, `#/practice`, etc.) so refreshing any deep view on static Vercel hosting loads `/lab/retoma/index.html` with zero server-side rewrite rules needed.
- A Vite build plugin (`retomaOfflinePrecachePlugin`) injects the exact emitted list of hashed JS chunks, CSS bundles, WOFF2 fonts, `index.html`, icons, manifest, and static curriculum JSON files plus a content-derived `CACHE_VERSION` (`retoma-v2-<hash>`) into `lab/retoma/sw.js`. On install, all required assets are precached atomically; on activate, stale `retoma-*` caches are purged cleanly.

### 4.4 Deterministic Content Generation & QA Pipeline (Phase 2)
`scripts/generate-curriculum.mjs` assembles modular domain curriculum packs under `scripts/curriculum/` into version-controlled static JSON assets under `public/content/` (`vocabulary.json`, `grammar.json`, `passages.json`, `listening.json`, `conversation-scenarios.json`, `diagnostic-items.json`, `benchmark-spanish.json`, `curriculum-manifest.json`).
- `scripts/validate-curriculum.mjs` runs automatically during `npm run build` (`npm run validate:curriculum`), enforcing 9 QA checks (exact/near-duplicate detection, lemma & inflection consistency, grammatical gender & agreement, translation sanity, exercise target validity, strict diagnostic/practice separation, CEFR/topic distribution, provenance/licensing metadata, and honest human-review status) and emitting `public/content/curriculum-inventory.json` and `CURRICULUM_INVENTORY.md`.
- `benchmark-spanish.json` is kept out of the runtime browser startup fetch (`curriculumLoader.ts`) and used strictly by automated test/QA suites, keeping initial load lean.
- Native open-licensed audio support (`AUDIO_LICENSING.md`) uses progressive on-demand Cache API storage keyed via `LicensedAudioAsset` metadata alongside zero-cost offline Web Speech synthesis, ensuring core functionality never depends on external hosting or APIs.
