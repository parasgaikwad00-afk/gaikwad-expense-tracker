import type { Transaction } from '../types/expense';
import { upsertAuthenticatedTransaction, deleteAuthenticatedTransaction } from './firestoreService';
import { safeGetItem, safeSetItem } from './storage';

export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'sync-error';

export interface PendingSyncItem {
  id: string;
  type: 'upsert' | 'delete';
  transaction?: Transaction;
  timestamp: number;
  attempts: number;
  lastError?: string;
}

const PENDING_QUEUE_PREFIX = 'gaikwad_pending_sync_queue_v1_';
const TOMBSTONES_PREFIX = 'gaikwad_deleted_tombstones_v1_';
const LEGACY_PENDING_QUEUE_KEY = 'gaikwad_pending_sync_queue_v1';
const LEGACY_TOMBSTONES_KEY = 'gaikwad_deleted_tombstones_v1';

function getPendingQueueKey(userId?: string): string {
  const safeUid = typeof userId === 'string' ? userId.trim() : '';
  return safeUid ? `${PENDING_QUEUE_PREFIX}${safeUid}` : LEGACY_PENDING_QUEUE_KEY;
}

function getTombstonesKey(userId?: string): string {
  const safeUid = typeof userId === 'string' ? userId.trim() : '';
  return safeUid ? `${TOMBSTONES_PREFIX}${safeUid}` : LEGACY_TOMBSTONES_KEY;
}

export function getPendingSyncQueue(userId?: string): PendingSyncItem[] {
  const key = getPendingQueueKey(userId);
  const raw = safeGetItem(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePendingSyncQueue(queue: PendingSyncItem[], userId?: string): void {
  const key = getPendingQueueKey(userId);
  safeSetItem(JSON.stringify(queue), key);
}

export function getDeletedTombstones(userId?: string): string[] {
  const key = getTombstonesKey(userId);
  const raw = safeGetItem(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function addDeletedTombstone(txId: string, userId?: string): void {
  const tombstones = getDeletedTombstones(userId);
  if (!tombstones.includes(txId)) {
    tombstones.push(txId);
    const key = getTombstonesKey(userId);
    safeSetItem(JSON.stringify(tombstones), key);
  }
}

export function queueSyncOperation(
  item: Omit<PendingSyncItem, 'timestamp' | 'attempts'>,
  userId?: string
): void {
  const queue = getPendingSyncQueue(userId);
  const filtered = queue.filter((q) => q.id !== item.id);
  filtered.push({
    ...item,
    timestamp: Date.now(),
    attempts: 0,
  });
  savePendingSyncQueue(filtered, userId);
}

export async function processSyncQueue(
  userId: string,
  isOnline: boolean
): Promise<{ successCount: number; failCount: number; remainingQueue: PendingSyncItem[] }> {
  const safeUserId = typeof userId === 'string' ? userId.trim() : '';
  if (!safeUserId || !isOnline) {
    return { successCount: 0, failCount: 0, remainingQueue: getPendingSyncQueue(userId) };
  }

  const queue = getPendingSyncQueue(userId);
  if (queue.length === 0) {
    return { successCount: 0, failCount: 0, remainingQueue: [] };
  }

  const remaining: PendingSyncItem[] = [];
  let successCount = 0;
  let failCount = 0;

  for (const item of queue) {
    try {
      if (item.type === 'upsert' && item.transaction) {
        await upsertAuthenticatedTransaction(item.transaction, 'web');
        successCount++;
      } else if (item.type === 'delete') {
        await deleteAuthenticatedTransaction(item.id);
        successCount++;
      }
    } catch (err) {
      failCount++;
      remaining.push({
        ...item,
        attempts: item.attempts + 1,
        lastError: err instanceof Error ? err.message : String(err),
      });
    }
  }

  savePendingSyncQueue(remaining, userId);
  return { successCount, failCount, remainingQueue: remaining };
}
