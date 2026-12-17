import test from 'node:test';
import assert from 'node:assert/strict';
import { downloadCloudTransactionsToLocal } from './cloudDownloadSync';

test('downloadCloudTransactionsToLocal validates empty userId', async () => {
  await assert.rejects(
    async () => {
      await downloadCloudTransactionsToLocal('   ', []);
    },
    /Authenticated user UID is required/
  );
});
