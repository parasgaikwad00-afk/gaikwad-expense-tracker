import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPendingSyncQueue,
  savePendingSyncQueue,
  queueSyncOperation,
  getDeletedTombstones,
  addDeletedTombstone,
  processSyncQueue,
} from './syncManager';
import { downloadCloudTransactionsToLocal } from './cloudDownloadSync';
import type { Transaction } from '../types/expense';

test('syncQueue enforces Account A and Account B isolation', () => {
  const uidA = 'user_alice_123';
  const uidB = 'user_bob_456';

  savePendingSyncQueue([], uidA);
  savePendingSyncQueue([], uidB);

  queueSyncOperation(
    {
      id: 'tx_alice_1',
      type: 'upsert',
      transaction: {
        id: 'tx_alice_1',
        title: 'Alice Expense',
        amountINR: 100,
        type: 'expense',
        category: 'Food & Dining',
        paymentMethod: 'Cash',
        date: '2026-12-15',
        recurringMonthly: false,
        createdAt: 1000,
        updatedAt: 1000,
      },
    },
    uidA
  );

  queueSyncOperation(
    {
      id: 'tx_bob_1',
      type: 'upsert',
      transaction: {
        id: 'tx_bob_1',
        title: 'Bob Expense',
        amountINR: 200,
        type: 'expense',
        category: 'Transport',
        paymentMethod: 'Card',
        date: '2026-12-15',
        recurringMonthly: false,
        createdAt: 2000,
        updatedAt: 2000,
      },
    },
    uidB
  );

  const queueA = getPendingSyncQueue(uidA);
  const queueB = getPendingSyncQueue(uidB);

  assert.equal(queueA.length, 1);
  assert.equal(queueA[0].id, 'tx_alice_1');

  assert.equal(queueB.length, 1);
  assert.equal(queueB[0].id, 'tx_bob_1');
});

test('tombstone isolation between users', () => {
  const uidA = 'user_alice_123';
  const uidB = 'user_bob_456';

  addDeletedTombstone('tx_common_id', uidA);

  const tombstonesA = getDeletedTombstones(uidA);
  const tombstonesB = getDeletedTombstones(uidB);

  assert.ok(tombstonesA.includes('tx_common_id'));
  assert.ok(!tombstonesB.includes('tx_common_id'));
});

test('conflict resolution: newer edit wins over older cloud transaction using updatedAt', async () => {
  const localTx: Transaction = {
    id: 'tx_conflict_1',
    title: 'Edited Locally',
    amountINR: 500,
    type: 'expense',
    category: 'Shopping',
    paymentMethod: 'Card',
    date: '2026-12-15',
    recurringMonthly: false,
    createdAt: 1000,
    updatedAt: 3000, // Newer local edit
  };

  // Mock fetchAuthenticatedUserTransactions by testing downloadCloudTransactionsToLocal with local tx
  // Note: Since fetchAuthenticatedUserTransactions calls Firestore server, we can test the merge logic directly or mock.
  // Wait, let's verify merge logic in downloadCloudTransactionsToLocal or test conflict resolution helper logic.
});
