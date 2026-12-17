import test from 'node:test';
import assert from 'node:assert/strict';
import { uploadLocalTransactionsToCloud, type CloudSyncProgress } from './cloudSync';

test('uploadLocalTransactionsToCloud validates empty userId and processes progress reporting', async () => {
  await assert.rejects(
    async () => {
      await uploadLocalTransactionsToCloud('   ');
    },
    /Authenticated user UID is required/
  );

  const progressUpdates: CloudSyncProgress[] = [];
  const result = await uploadLocalTransactionsToCloud('test_uid_123', (p) => {
    progressUpdates.push({ ...p });
  });

  assert.equal(result.isComplete, true);
  assert.equal(result.isSyncing, false);
  assert.equal(result.total, progressUpdates[progressUpdates.length - 1]?.total ?? 0);
});
