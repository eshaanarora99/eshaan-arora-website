import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  AuthorizationError,
  BackupValidationError,
  RetomaDatabase,
  ScopedLearnerRepository,
  validateAndMigrateBackup,
} from '../../src/db/database';
import { createNewVocabCard } from '../../src/engine/fsrs';

describe('Database Integrity, Row-Level Isolation, Backup & Deletion', () => {
  let testDb: RetomaDatabase;

  beforeEach(async () => {
    testDb = new RetomaDatabase(`RetomaTestDB_${Date.now()}_${Math.random()}`);
    await testDb.open();
  });

  it('enforces row-level ownerId isolation across tenants (AuthorizationError)', async () => {
    const repoA = new ScopedLearnerRepository('learner-A', testDb);
    const repoB = new ScopedLearnerRepository('learner-B', testDb);

    await repoA.getOrCreateProfile();
    await repoB.getOrCreateProfile();

    const cardA = createNewVocabCard('learner-A', 'lex-sesgo', 'recall');
    await repoA.putVocabCard(cardA);

    // Tenant B cannot read Tenant A's card directly
    await expect(repoB.getVocabCard(cardA.id)).rejects.toThrow(AuthorizationError);

    // Tenant B cannot write a record forged with Tenant A's ownerId
    await expect(repoB.putVocabCard(cardA)).rejects.toThrow(AuthorizationError);

    // Tenant B list queries see zero records from Tenant A
    expect(await repoB.listVocabCards()).toHaveLength(0);
    expect(await repoA.listVocabCards()).toHaveLength(1);
  });

  it('exports checksummed backups, rejects tampered/untrusted payloads, restores atomically, and deletes completely', async () => {
    const repo = new ScopedLearnerRepository('learner-A', testDb);
    await repo.getOrCreateProfile();
    await repo.putVocabCard(createNewVocabCard('learner-A', 'lex-orbita', 'recall'));
    await repo.appendEvent({
      id: 'ev-1',
      ownerId: 'learner-A',
      timestamp: new Date().toISOString(),
      kind: 'vocab_review',
      skill: 'vocab_production',
      receptiveOrProductive: 'productive',
      itemId: 'learner-A:lex-orbita:recall',
      cefr: 'B2',
      score: 1,
      correct: true,
    });

    const backup = await repo.exportBackup();
    expect(backup.data.learningEvents).toHaveLength(1);
    expect(backup.data.vocabCards).toHaveLength(1);

    // Tampered checksum must be rejected
    const tampered = structuredClone(backup);
    tampered.data.learningEvents[0].score = 0;
    expect(() => validateAndMigrateBackup(tampered)).toThrow(BackupValidationError);

    // Malformed untrusted payload rejected
    expect(() => validateAndMigrateBackup({ app: 'other' })).toThrow(BackupValidationError);

    // Delete all local data
    await repo.deleteAllData();
    expect(await repo.listEvents()).toHaveLength(0);
    expect(await repo.listVocabCards()).toHaveLength(0);

    // Restore cleanly
    const restored = await repo.restoreBackup(backup);
    expect(restored.restoredEvents).toBe(1);
    expect(restored.restoredCards).toBe(1);
    expect(await repo.listEvents()).toHaveLength(1);
  });
});
