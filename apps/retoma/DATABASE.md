# DATABASE.md — Local Persistence Schema, Migrations & Sync Design

Retoma stores all learner state locally in browser **IndexedDB** via **Dexie.js** (`RetomaDB`). No remote database is required, and every table is structured with deterministic IDs, `ownerId` scoping, and `updatedAt` timestamps to support optional future synchronization and PostgreSQL/Supabase Row-Level Security (RLS) parity.

---

## 1. Schema Overview (`RetomaDB`, Version 1)

| Table | Primary Key | Indexes | Purpose |
|---|---|---|---|
| `profiles` | `id` (`ownerId`) | `updatedAt` | Learner profile, regional dialect (`es-419`, `es-MX`, `es-AR`, `es-CO`, `es-ES`), interests, daily session defaults, theme, AI config (non-secret), and inactivity settings. |
| `learningEvents` | `id` (UUID) | `ownerId`, `timestamp`, `[ownerId+timestamp]`, `[ownerId+skill]`, `itemId`, `conceptId`, `kind` | Immutable append-only log of all learning interactions. Source of truth for recomputing learner estimates. |
| `vocabCards` | `id` (`${ownerId}:${lexemeId}:${facet}`) | `ownerId`, `lexemeId`, `facet`, `due`, `[ownerId+due]`, `[ownerId+lexemeId]`, `state`, `source` | Individual FSRS-scheduled knowledge cards per lexeme and facet (`recognition`, `recall`, `production`, `listening`). |
| `customLexemes` | `id` | `ownerId`, `normalizedLemma`, `[ownerId+normalizedLemma]` | User-imported or extracted vocabulary items merged cleanly with static curriculum lexemes; enforces deduplication. |
| `grammarMastery` | `id` (`${ownerId}:${conceptId}`) | `ownerId`, `conceptId`, `cefr`, `lastPracticedAt` | Materialized mastery score (`0..1`), standard error/uncertainty, sample count `n`, recent accuracy, and error trend per grammar concept. |
| `errorRecords` | `id` (UUID) | `ownerId`, `category`, `conceptId`, `timestamp`, `[ownerId+category]` | Persistent structured error history (objective grammar, preposition, conjugation, vocabulary, unnatural, stylistic, regional note, transcription note). |
| `sessions` | `id` (UUID) | `ownerId`, `startedAt`, `completedAt`, `mode`, `energy` | Practice session history, duration, energy mode, items completed, accuracy, and selection rationales. |
| `diagnosticRuns` | `id` (UUID) | `ownerId`, `status`, `startedAt`, `completedAt` | Pausable/resumable diagnostic and rust-recalibration runs with full item response state and skill estimates. |
| `conversations` | `id` (UUID) | `ownerId`, `scenarioId`, `updatedAt`, `correctionMode` | Conversation tutor transcripts, per-turn feedback classifications, end-of-session synthesis, and estimated AI cost (when AI enabled). |
| `inactivityPeriods` | `id` (UUID) | `ownerId`, `startedAt`, `endedAt`, `recovered` | Recorded gaps of inactivity (`>= 7` days) and post-gap recovery plan outcomes. |
| `importedPassages` | `id` (UUID) | `ownerId`, `cefr`, `createdAt` | User-imported Spanish reading passages (sanitized, provenance explicitly marked `user_imported`). |
| `aiUsageLogs` | `id` (UUID) | `ownerId`, `timestamp`, `provider`, `monthKey` | Local token and cost tracking for optional AI budget enforcement. |

---

## 2. Core Data Contracts

### 2.1 `VocabCardRecord` (4 Knowledge Facets + FSRS)
Each lexeme can maintain up to 4 independent FSRS scheduling tracks:
- `recognition`: Spanish → English meaning in sentence context.
- `recall`: English cue / cloze → unaided Spanish production of target lexeme.
- `production`: Active contextual sentence transformation or free use.
- `listening`: Spoken Spanish audio prompt → comprehension / transcription without text first.

Stored FSRS fields align with `ts-fsrs` `Card` state:
- `due: string` (ISO-8601)
- `stability: number`
- `difficulty: number`
- `elapsedDays: number`
- `scheduledDays: number`
- `reps: number`
- `lapses: number`
- `state: 0 | 1 | 2 | 3` (`New`, `Learning`, `Review`, `Relearning`)
- `lastReview?: string` (ISO-8601)

### 2.2 `LearningEvent` (Immutable Raw Log)
```ts
interface LearningEvent {
  id: string;
  ownerId: string;
  timestamp: string;
  kind: 'diagnostic' | 'vocab_review' | 'grammar_drill' | 'reading_comp' | 'listening_comp' | 'writing_summary' | 'speaking_summary' | 'conversation_turn' | 'recalibration';
  skill: 'reading' | 'listening' | 'vocab_recognition' | 'vocab_production' | 'grammar' | 'writing' | 'speaking';
  receptiveOrProductive: 'receptive' | 'productive';
  itemId: string;
  conceptId?: string;
  lexemeId?: string;
  cefr: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  score: number;         // 0.0 to 1.0
  correct: boolean;
  latencyMs?: number;
  fsrsRating?: 1 | 2 | 3 | 4;
  errorCategories?: ErrorCategory[];
  isAssessmentItem?: boolean;
  sessionId?: string;
  metadata?: Record<string, string | number | boolean>;
}
```

---

## 3. Row-Level Ownership & Future Sync Parity

Even in single-user local-first mode, every query flows through a scoped repository layer (`ScopedLearnerRepository(ownerId)`):
- Reads filter strictly by `ownerId === currentOwnerId`.
- Writes enforce `record.ownerId === currentOwnerId` and reject cross-tenant mutations with `AuthorizationError`.
- Backup exports strip volatile credentials and stamp `schemaVersion`, `exportedAt`, and a deterministic integrity checksum (`sha256` or canonical hash).

If an optional cloud sync adapter (e.g., Supabase Postgres) is added in a later phase, the schema maps directly to tables with:
```sql
ALTER TABLE learning_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY learner_isolation ON learning_events
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());
```

---

## 4. Schema Migration, Backup & Restoration

- **Schema Versioning:** Managed declaratively via `db.version(N).stores(...).upgrade(...)` in Dexie. Export envelopes carry `schemaVersion: 1` and pass through `migrateBackupEnvelope()` before restoration so older backups remain forward-compatible.
- **Backup & Restore:**
  - `exportLearnerBackup(ownerId)` serializes all scoped tables to a versioned JSON envelope (excluding any volatile API keys).
  - `validateBackupEnvelope(raw)` rejects malformed JSON, oversized payloads, invalid enums, or missing required fields.
  - `restoreLearnerBackup(ownerId, envelope, mode)` runs inside a single Dexie `rw` transaction so a failed import never leaves partial corruption.
- **Full Deletion:** `deleteAllLearnerData(ownerId)` atomically purges all rows belonging to `ownerId` across every table and clears volatile session storage.
