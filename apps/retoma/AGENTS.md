# AGENTS.md — Contributor & Agent Guidelines for Project Retoma

## Core Non-Negotiables

1. **Zero Recurring Cost Baseline:** Every core learning workflow (diagnostic, daily adaptive session, FSRS vocabulary review, grammar lab, reading & listening, conversation tutor, rust recovery, analytics, backup/restore) MUST function completely offline with `AIProvider = disabled`, zero backend servers, and zero paid APIs.
2. **Subdirectory Compatibility:** Production output targets `https://eshaanarora.com/lab/retoma/` (`base: '/lab/retoma/'` in `vite.config.ts`, outputting to `../../lab/retoma`). Never hardcode root-relative paths like `/content/...` or `/assets/...`; always resolve through `import.meta.env.BASE_URL`.
3. **No Fabricated Data or Claims:**
   - Never display hardcoded dashboard statistics, fake streaks, synthetic progress bars, or placeholder metrics. All charts and metrics must compute directly from IndexedDB records, explicitly showing empty states and sample sizes (`n`).
   - Never claim formal CEFR certification. Always frame skill estimates as informal diagnostic indicators with explicit uncertainty.
   - Never invent academic citations in `PEDAGOGY.md` or UI explanations.
4. **Assessment Integrity:** Keep diagnostic/recalibration items (`isAssessmentOnly: true`) strictly separate from daily practice items so longitudinal measurement is not contaminated by item memorization.
5. **Respect Valid Spanish Alternatives:** The deterministic analyzer and AI prompt contracts must never penalize valid regional varieties (`es-419`, `es-MX`, `es-AR` voseo, `es-CO`, `es-ES` vosotros/distinción) or grammatically valid synonyms/word orders.
6. **Security & Secrets:**
   - Never embed provider API keys in client code or `VITE_` build variables.
   - Treat all imported JSON/CSV/text and all AI API responses as untrusted input—validate schemas strictly before rendering or persisting.
   - Enforce `ownerId` scoping in the repository layer (`ScopedLearnerRepository`) for every read and write.
   - Never persist raw audio recordings by default.
7. **Host Website Preservation:** Do not modify root `package.json`, `docs/preserved-assets.json`, résumé PDFs, or existing static pages in a way that breaks `python3 -m unittest discover -s tests -p 'test_*.py'` at the repository root.

---

## Development Conventions

- **TypeScript:** Strict mode (`strict: true`). Keep domain engines in `src/engine/` pure and side-effect-free so they are exhaustively unit-testable in Node/Vitest without DOM dependencies.
- **Curriculum Pipeline:** Edit source curriculum definitions or generators in `scripts/generate-curriculum.mjs`, then run `npm run generate:curriculum` to regenerate and validate `public/content/*.json`.
- **Styling:** Tailwind CSS v4 + CSS custom properties in `src/index.css` implementing warm off-white light mode (`#F7F5F0`), deep navy ink (`#132238`), restrained teal/emerald accents (`#0F766E`), and a calm slate/navy dark theme. Avoid cartoon mascots, purple-on-dark tropes, noisy gradients, or cramped tap targets (<44px).
- **Verification Before Commit:**
  1. `npm run generate:curriculum`
  2. `npm run typecheck`
  3. `npm test` (unit + integration + Spanish benchmark)
  4. `npm run build`
  5. `npm run test:e2e` (Playwright desktop & mobile checks)
  6. Root repo check: `python3 -m unittest discover -s tests -p 'test_*.py'`
