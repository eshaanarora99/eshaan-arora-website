import Dexie, { type Table } from 'dexie';
import type {
  AIUsageLogRecord,
  ConversationRecord,
  CustomLexemeRecord,
  DiagnosticRunRecord,
  ErrorRecord,
  GrammarMasteryRecord,
  ImportedPassageRecord,
  InactivityPeriodRecord,
  LearnerBackupEnvelope,
  LearnerProfile,
  LearningEvent,
  PracticeSessionRecord,
  VocabCardRecord,
} from '../types/domain';
import { computeSimpleHash, sanitizeUntrustedText } from '../engine/spanishText';

export const CURRENT_SCHEMA_VERSION = 1;
export const DEFAULT_OWNER_ID = 'local-learner';

export class AuthorizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthorizationError';
  }
}

export class BackupValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BackupValidationError';
  }
}

export class RetomaDatabase extends Dexie {
  profiles!: Table<LearnerProfile, string>;
  learningEvents!: Table<LearningEvent, string>;
  vocabCards!: Table<VocabCardRecord, string>;
  customLexemes!: Table<CustomLexemeRecord, string>;
  grammarMastery!: Table<GrammarMasteryRecord, string>;
  errorRecords!: Table<ErrorRecord, string>;
  sessions!: Table<PracticeSessionRecord, string>;
  diagnosticRuns!: Table<DiagnosticRunRecord, string>;
  conversations!: Table<ConversationRecord, string>;
  inactivityPeriods!: Table<InactivityPeriodRecord, string>;
  importedPassages!: Table<ImportedPassageRecord, string>;
  aiUsageLogs!: Table<AIUsageLogRecord, string>;

  constructor(name = 'RetomaDB') {
    super(name);
    this.version(CURRENT_SCHEMA_VERSION).stores({
      profiles: 'id, updatedAt',
      learningEvents: 'id, ownerId, timestamp, [ownerId+timestamp], [ownerId+skill], itemId, conceptId, kind',
      vocabCards: 'id, ownerId, lexemeId, facet, due, [ownerId+due], [ownerId+lexemeId], state, source',
      customLexemes: 'id, ownerId, normalizedLemma, [ownerId+normalizedLemma]',
      grammarMastery: 'id, ownerId, conceptId, cefr, lastPracticedAt',
      errorRecords: 'id, ownerId, category, conceptId, timestamp, [ownerId+category]',
      sessions: 'id, ownerId, startedAt, completedAt, mode, energy',
      diagnosticRuns: 'id, ownerId, status, startedAt, completedAt',
      conversations: 'id, ownerId, scenarioId, updatedAt, correctionMode',
      inactivityPeriods: 'id, ownerId, startedAt, detectedAt, recovered',
      importedPassages: 'id, ownerId, cefr, createdAt',
      aiUsageLogs: 'id, ownerId, timestamp, provider, monthKey',
    });
  }
}

export const db = new RetomaDatabase();

export function createDefaultProfile(ownerId = DEFAULT_OWNER_ID, now = new Date()): LearnerProfile {
  const iso = now.toISOString();
  return {
    id: ownerId,
    displayName: 'Learner',
    nativeLanguage: 'English',
    otherLanguages: ['Hindi'],
    targetCefr: 'B2',
    dialect: 'es-419',
    interests: [
      'astronomy',
      'economics',
      'technology_ai',
      'business_strategy',
      'urban_housing',
      'travel_daily',
      'math_statistics',
    ],
    defaultDurationMinutes: 10,
    defaultEnergy: 'normal',
    inactivityThresholdDays: 7,
    theme: 'light',
    lastActiveAt: iso,
    aiSettings: {
      provider: 'disabled',
      endpointUrl: 'http://localhost:11434',
      model: 'llama3.1:8b',
      maxSessionUsd: 0.15,
      maxMonthlyUsd: 5.0,
      allowSessionKeyInMemory: false,
    },
    createdAt: iso,
    updatedAt: iso,
  };
}

/**
 * Row-level ownership guard mirroring database RLS semantics.
 * All reads and writes are strictly scoped to `ownerId`.
 */
export class ScopedLearnerRepository {
  readonly ownerId: string;
  readonly database: RetomaDatabase;

  constructor(ownerId = DEFAULT_OWNER_ID, database: RetomaDatabase = db) {
    if (!ownerId || !ownerId.trim()) {
      throw new AuthorizationError('A valid ownerId is required for repository access.');
    }
    this.ownerId = ownerId;
    this.database = database;
  }

  private assertOwner(recordOwnerId: string | undefined, resource: string): void {
    if (recordOwnerId !== this.ownerId) {
      throw new AuthorizationError(
        `Row-level access denied on ${resource}: record owner "${recordOwnerId}" does not match active learner "${this.ownerId}".`,
      );
    }
  }

  async getOrCreateProfile(): Promise<LearnerProfile> {
    const existing = await this.database.profiles.get(this.ownerId);
    if (existing) return existing;
    const created = createDefaultProfile(this.ownerId);
    await this.database.profiles.put(created);
    return created;
  }

  async saveProfile(profile: LearnerProfile): Promise<LearnerProfile> {
    this.assertOwner(profile.id, 'profiles');
    const sanitized: LearnerProfile = {
      ...profile,
      displayName: sanitizeUntrustedText(profile.displayName || 'Learner', 64),
      updatedAt: new Date().toISOString(),
    };
    await this.database.profiles.put(sanitized);
    return sanitized;
  }

  async touchActivity(now = new Date()): Promise<void> {
    const profile = await this.getOrCreateProfile();
    await this.database.profiles.put({
      ...profile,
      lastActiveAt: now.toISOString(),
      simulatedDaysInactive: undefined,
      updatedAt: now.toISOString(),
    });
  }

  // ---- Learning Events (Immutable Append-Only) ----
  async appendEvent(event: LearningEvent): Promise<void> {
    this.assertOwner(event.ownerId, 'learningEvents');
    await this.database.learningEvents.add(event);
  }

  async listEvents(): Promise<LearningEvent[]> {
    return this.database.learningEvents
      .where('ownerId')
      .equals(this.ownerId)
      .sortBy('timestamp');
  }

  // ---- Vocabulary Cards & Custom Lexemes ----
  async listVocabCards(): Promise<VocabCardRecord[]> {
    return this.database.vocabCards.where('ownerId').equals(this.ownerId).toArray();
  }

  async getVocabCard(cardId: string): Promise<VocabCardRecord | undefined> {
    const card = await this.database.vocabCards.get(cardId);
    if (!card) return undefined;
    this.assertOwner(card.ownerId, 'vocabCards');
    return card;
  }

  async putVocabCard(card: VocabCardRecord): Promise<void> {
    this.assertOwner(card.ownerId, 'vocabCards');
    await this.database.vocabCards.put(card);
  }

  async bulkPutVocabCards(cards: VocabCardRecord[]): Promise<void> {
    for (const c of cards) this.assertOwner(c.ownerId, 'vocabCards');
    await this.database.vocabCards.bulkPut(cards);
  }

  async listCustomLexemes(): Promise<CustomLexemeRecord[]> {
    return this.database.customLexemes.where('ownerId').equals(this.ownerId).toArray();
  }

  async addCustomLexeme(lexeme: CustomLexemeRecord): Promise<{ added: boolean; duplicate: boolean }> {
    this.assertOwner(lexeme.ownerId, 'customLexemes');
    const existing = await this.database.customLexemes
      .where('[ownerId+normalizedLemma]')
      .equals([this.ownerId, lexeme.normalizedLemma])
      .first();
    if (existing) {
      return { added: false, duplicate: true };
    }
    await this.database.customLexemes.add(lexeme);
    return { added: true, duplicate: false };
  }

  // ---- Grammar Mastery ----
  async listGrammarMastery(): Promise<GrammarMasteryRecord[]> {
    return this.database.grammarMastery.where('ownerId').equals(this.ownerId).toArray();
  }

  async putGrammarMastery(record: GrammarMasteryRecord): Promise<void> {
    this.assertOwner(record.ownerId, 'grammarMastery');
    await this.database.grammarMastery.put(record);
  }

  async replaceAllGrammarMastery(records: GrammarMasteryRecord[]): Promise<void> {
    for (const r of records) this.assertOwner(r.ownerId, 'grammarMastery');
    await this.database.transaction('rw', this.database.grammarMastery, async () => {
      await this.database.grammarMastery.where('ownerId').equals(this.ownerId).delete();
      if (records.length > 0) {
        await this.database.grammarMastery.bulkPut(records);
      }
    });
  }

  // ---- Error History ----
  async appendError(record: ErrorRecord): Promise<void> {
    this.assertOwner(record.ownerId, 'errorRecords');
    await this.database.errorRecords.add(record);
  }

  async listErrors(): Promise<ErrorRecord[]> {
    const rows = await this.database.errorRecords
      .where('ownerId')
      .equals(this.ownerId)
      .sortBy('timestamp');
    return rows.reverse();
  }

  // ---- Practice Sessions ----
  async putSession(session: PracticeSessionRecord): Promise<void> {
    this.assertOwner(session.ownerId, 'sessions');
    await this.database.sessions.put(session);
  }

  async listSessions(): Promise<PracticeSessionRecord[]> {
    const rows = await this.database.sessions
      .where('ownerId')
      .equals(this.ownerId)
      .sortBy('startedAt');
    return rows.reverse();
  }

  // ---- Diagnostic Runs ----
  async putDiagnosticRun(run: DiagnosticRunRecord): Promise<void> {
    this.assertOwner(run.ownerId, 'diagnosticRuns');
    await this.database.diagnosticRuns.put(run);
  }

  async listDiagnosticRuns(): Promise<DiagnosticRunRecord[]> {
    const rows = await this.database.diagnosticRuns
      .where('ownerId')
      .equals(this.ownerId)
      .sortBy('startedAt');
    return rows.reverse();
  }

  // ---- Conversations ----
  async putConversation(conv: ConversationRecord): Promise<void> {
    this.assertOwner(conv.ownerId, 'conversations');
    await this.database.conversations.put(conv);
  }

  async listConversations(): Promise<ConversationRecord[]> {
    const rows = await this.database.conversations
      .where('ownerId')
      .equals(this.ownerId)
      .sortBy('updatedAt');
    return rows.reverse();
  }

  // ---- Inactivity Periods ----
  async putInactivityPeriod(record: InactivityPeriodRecord): Promise<void> {
    this.assertOwner(record.ownerId, 'inactivityPeriods');
    await this.database.inactivityPeriods.put(record);
  }

  async listInactivityPeriods(): Promise<InactivityPeriodRecord[]> {
    const rows = await this.database.inactivityPeriods
      .where('ownerId')
      .equals(this.ownerId)
      .sortBy('detectedAt');
    return rows.reverse();
  }

  // ---- Imported Passages ----
  async addImportedPassage(passage: ImportedPassageRecord): Promise<void> {
    this.assertOwner(passage.ownerId, 'importedPassages');
    await this.database.importedPassages.put(passage);
  }

  async listImportedPassages(): Promise<ImportedPassageRecord[]> {
    return this.database.importedPassages.where('ownerId').equals(this.ownerId).toArray();
  }

  // ---- AI Usage Logs ----
  async appendAIUsage(log: AIUsageLogRecord): Promise<void> {
    this.assertOwner(log.ownerId, 'aiUsageLogs');
    await this.database.aiUsageLogs.add(log);
  }

  async listAIUsageLogs(): Promise<AIUsageLogRecord[]> {
    return this.database.aiUsageLogs.where('ownerId').equals(this.ownerId).toArray();
  }

  // ---- Backup Export, Validation, Migration, Restore & Full Deletion ----
  async exportBackup(): Promise<LearnerBackupEnvelope> {
    const [
      profile,
      learningEvents,
      vocabCards,
      customLexemes,
      grammarMastery,
      errorRecords,
      sessions,
      diagnosticRuns,
      conversations,
      inactivityPeriods,
      importedPassages,
      aiUsageLogs,
    ] = await Promise.all([
      this.database.profiles.get(this.ownerId),
      this.listEvents(),
      this.listVocabCards(),
      this.listCustomLexemes(),
      this.listGrammarMastery(),
      this.listErrors(),
      this.listSessions(),
      this.listDiagnosticRuns(),
      this.listConversations(),
      this.listInactivityPeriods(),
      this.listImportedPassages(),
      this.listAIUsageLogs(),
    ]);

    const data: LearnerBackupEnvelope['data'] = {
      profile: profile ?? null,
      learningEvents,
      vocabCards,
      customLexemes,
      grammarMastery,
      errorRecords,
      sessions,
      diagnosticRuns,
      conversations,
      inactivityPeriods,
      importedPassages,
      aiUsageLogs,
    };

    const checksum = computeSimpleHash(JSON.stringify(data));
    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      app: 'retoma',
      exportedAt: new Date().toISOString(),
      ownerId: this.ownerId,
      checksum,
      data,
    };
  }

  async restoreBackup(rawUnknown: unknown): Promise<{ restoredEvents: number; restoredCards: number }> {
    const envelope = validateAndMigrateBackup(rawUnknown);

    // Re-scope imported records cleanly to the active ownerId inside a single atomic transaction
    const owner = this.ownerId;
    const { data } = envelope;

    await this.database.transaction(
      'rw',
      [
        this.database.profiles,
        this.database.learningEvents,
        this.database.vocabCards,
        this.database.customLexemes,
        this.database.grammarMastery,
        this.database.errorRecords,
        this.database.sessions,
        this.database.diagnosticRuns,
        this.database.conversations,
        this.database.inactivityPeriods,
        this.database.importedPassages,
        this.database.aiUsageLogs,
      ],
      async () => {
        await this.deleteAllDataInternal();

        if (data.profile) {
          await this.database.profiles.put({
            ...data.profile,
            id: owner,
            displayName: sanitizeUntrustedText(data.profile.displayName || 'Learner', 64),
          });
        }
        if (data.learningEvents.length > 0) {
          await this.database.learningEvents.bulkPut(
            data.learningEvents.map((e) => ({ ...e, ownerId: owner })),
          );
        }
        if (data.vocabCards.length > 0) {
          await this.database.vocabCards.bulkPut(
            data.vocabCards.map((c) => ({
              ...c,
              ownerId: owner,
              id: `${owner}:${c.lexemeId}:${c.facet}`,
            })),
          );
        }
        if (data.customLexemes.length > 0) {
          await this.database.customLexemes.bulkPut(
            data.customLexemes.map((l) => ({ ...l, ownerId: owner })),
          );
        }
        if (data.grammarMastery.length > 0) {
          await this.database.grammarMastery.bulkPut(
            data.grammarMastery.map((g) => ({
              ...g,
              ownerId: owner,
              id: `${owner}:${g.conceptId}`,
            })),
          );
        }
        if (data.errorRecords.length > 0) {
          await this.database.errorRecords.bulkPut(
            data.errorRecords.map((e) => ({ ...e, ownerId: owner })),
          );
        }
        if (data.sessions.length > 0) {
          await this.database.sessions.bulkPut(
            data.sessions.map((s) => ({ ...s, ownerId: owner })),
          );
        }
        if (data.diagnosticRuns.length > 0) {
          await this.database.diagnosticRuns.bulkPut(
            data.diagnosticRuns.map((d) => ({ ...d, ownerId: owner })),
          );
        }
        if (data.conversations.length > 0) {
          await this.database.conversations.bulkPut(
            data.conversations.map((c) => ({ ...c, ownerId: owner })),
          );
        }
        if (data.inactivityPeriods.length > 0) {
          await this.database.inactivityPeriods.bulkPut(
            data.inactivityPeriods.map((i) => ({ ...i, ownerId: owner })),
          );
        }
        if (data.importedPassages.length > 0) {
          await this.database.importedPassages.bulkPut(
            data.importedPassages.map((p) => ({ ...p, ownerId: owner })),
          );
        }
        if (data.aiUsageLogs.length > 0) {
          await this.database.aiUsageLogs.bulkPut(
            data.aiUsageLogs.map((a) => ({ ...a, ownerId: owner })),
          );
        }
      },
    );

    return {
      restoredEvents: data.learningEvents.length,
      restoredCards: data.vocabCards.length,
    };
  }

  private async deleteAllDataInternal(): Promise<void> {
    await Promise.all([
      this.database.profiles.delete(this.ownerId),
      this.database.learningEvents.where('ownerId').equals(this.ownerId).delete(),
      this.database.vocabCards.where('ownerId').equals(this.ownerId).delete(),
      this.database.customLexemes.where('ownerId').equals(this.ownerId).delete(),
      this.database.grammarMastery.where('ownerId').equals(this.ownerId).delete(),
      this.database.errorRecords.where('ownerId').equals(this.ownerId).delete(),
      this.database.sessions.where('ownerId').equals(this.ownerId).delete(),
      this.database.diagnosticRuns.where('ownerId').equals(this.ownerId).delete(),
      this.database.conversations.where('ownerId').equals(this.ownerId).delete(),
      this.database.inactivityPeriods.where('ownerId').equals(this.ownerId).delete(),
      this.database.importedPassages.where('ownerId').equals(this.ownerId).delete(),
      this.database.aiUsageLogs.where('ownerId').equals(this.ownerId).delete(),
    ]);
  }

  async deleteAllData(): Promise<void> {
    await this.database.transaction(
      'rw',
      [
        this.database.profiles,
        this.database.learningEvents,
        this.database.vocabCards,
        this.database.customLexemes,
        this.database.grammarMastery,
        this.database.errorRecords,
        this.database.sessions,
        this.database.diagnosticRuns,
        this.database.conversations,
        this.database.inactivityPeriods,
        this.database.importedPassages,
        this.database.aiUsageLogs,
      ],
      async () => {
        await this.deleteAllDataInternal();
      },
    );
  }
}

export function validateAndMigrateBackup(rawUnknown: unknown): LearnerBackupEnvelope {
  if (!rawUnknown || typeof rawUnknown !== 'object') {
    throw new BackupValidationError('Backup payload must be a JSON object.');
  }
  const obj = rawUnknown as Record<string, unknown>;
  if (obj.app !== 'retoma') {
    throw new BackupValidationError('Invalid backup: missing or mismatched app identifier.');
  }
  if (typeof obj.schemaVersion !== 'number' || obj.schemaVersion < 1 || obj.schemaVersion > CURRENT_SCHEMA_VERSION) {
    throw new BackupValidationError(`Unsupported schemaVersion: ${String(obj.schemaVersion)}`);
  }
  if (!obj.data || typeof obj.data !== 'object') {
    throw new BackupValidationError('Invalid backup: missing data section.');
  }
  const data = obj.data as Record<string, unknown>;
  const arrayKeys = [
    'learningEvents',
    'vocabCards',
    'customLexemes',
    'grammarMastery',
    'errorRecords',
    'sessions',
    'diagnosticRuns',
    'conversations',
    'inactivityPeriods',
    'importedPassages',
    'aiUsageLogs',
  ] as const;

  for (const key of arrayKeys) {
    if (!Array.isArray(data[key])) {
      throw new BackupValidationError(`Invalid backup: data.${key} must be an array.`);
    }
    if ((data[key] as unknown[]).length > 100_000) {
      throw new BackupValidationError(`Backup table data.${key} exceeds safety limit.`);
    }
  }

  if (typeof obj.checksum === 'string' && obj.checksum.length > 0) {
    const expected = computeSimpleHash(JSON.stringify(obj.data));
    if (obj.checksum !== expected) {
      throw new BackupValidationError('Backup checksum mismatch: file may be corrupted or tampered with.');
    }
  }

  return obj as unknown as LearnerBackupEnvelope;
}
