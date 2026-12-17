import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FIRESTORE_MAX_AMOUNT_INR,
  fromFirestoreTransactionDoc,
  getUserDocPath,
  getUserTransactionDocPath,
  getUserTransactionsCollectionPath,
  getUserUpiInboxCollectionPath,
  normalizeCreatedAtMs,
  toFirestoreTransactionPayload,
} from './firestoreSchema';
import type { Transaction } from '../types/expense';

test('Firestore user-scoped path builders reject empty identifiers', () => {
  assert.equal(getUserDocPath('uid_123'), 'users/uid_123');
  assert.equal(getUserTransactionsCollectionPath('uid_123'), 'users/uid_123/transactions');
  assert.equal(getUserTransactionDocPath('uid_123', 'tx_1'), 'users/uid_123/transactions/tx_1');
  assert.equal(getUserUpiInboxCollectionPath('uid_123'), 'users/uid_123/upiInbox');
  assert.throws(() => getUserDocPath('   '));
  assert.throws(() => getUserTransactionDocPath('uid_123', ''));
});

test('toFirestoreTransactionPayload maps local transaction safely without embedding base64 receipt', () => {
  const localTx: Transaction = {
    id: 'tx_abc',
    title: '  UPI Dinner  ',
    amountINR: 420.5,
    type: 'expense',
    category: 'Food & Dining',
    paymentMethod: 'Digital Wallet / UPI',
    date: '2026-12-15',
    recurringMonthly: false,
    notes: 'Paid at cafe',
    receiptImage: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
    taxDeductible: false,
    reimbursable: true,
    createdAt: 1765770000123.8,
  };

  const payload = toFirestoreTransactionPayload(localTx, 'uid_999', 'web');
  assert.equal(payload.ownerId, 'uid_999');
  assert.equal(payload.title, 'UPI Dinner');
  assert.equal(payload.amountINR, 420.5);
  assert.equal(payload.hasReceipt, true);
  assert.equal('receiptImage' in payload, false);
  assert.equal(payload.source, 'web');
  assert.equal(payload.createdAt, 1765770000123);
  assert.equal(Number.isInteger(payload.createdAt), true);
});

test('normalizeCreatedAtMs and toFirestoreTransactionPayload enforce rules-compatible validation', () => {
  assert.equal(normalizeCreatedAtMs(1700000000999.7), 1700000000999);
  for (const invalidTimestamp of [0, -100, 0.5, Number.NaN, Number.POSITIVE_INFINITY, undefined]) {
    const normalized = normalizeCreatedAtMs(invalidTimestamp);
    assert.equal(Number.isInteger(normalized), true);
    assert.ok(normalized > 0);
  }

  const baseTx: Transaction = {
    id: 'tx_val',
    title: 'Valid Expense',
    amountINR: 250,
    type: 'expense',
    category: 'Food & Dining',
    paymentMethod: 'Digital Wallet / UPI',
    date: '2026-12-15',
    recurringMonthly: false,
    createdAt: 1765770000000,
  };

  assert.throws(() => toFirestoreTransactionPayload({ ...baseTx, title: '   ' }, 'uid_1'));
  assert.throws(() => toFirestoreTransactionPayload({ ...baseTx, amountINR: 0 }, 'uid_1'));
  assert.throws(() => toFirestoreTransactionPayload({ ...baseTx, amountINR: -50 }, 'uid_1'));
  assert.throws(() =>
    toFirestoreTransactionPayload({ ...baseTx, amountINR: FIRESTORE_MAX_AMOUNT_INR + 1 }, 'uid_1')
  );
  assert.throws(() => toFirestoreTransactionPayload({ ...baseTx, amountINR: Number.NaN }, 'uid_1'));
});

test('fromFirestoreTransactionDoc validates documents and strips invalid entries', () => {
  const valid = fromFirestoreTransactionDoc('doc_1', {
    title: 'Salary Credit',
    amountINR: 55000,
    type: 'income',
    category: 'Income / Salary',
    paymentMethod: 'Bank Transfer',
    date: '2026-12-01',
    createdAt: 1764547200000,
  });

  assert.ok(valid);
  assert.equal(valid.id, 'doc_1');
  assert.equal(valid.type, 'income');
  assert.equal(valid.recurringMonthly, false);

  const invalid = fromFirestoreTransactionDoc('doc_bad', {
    title: '',
    amountINR: -10,
    date: 'invalid',
  });
  assert.equal(invalid, null);
});
