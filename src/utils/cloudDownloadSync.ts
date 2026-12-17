import type { Transaction } from '../types/expense';
import { fetchAuthenticatedUserTransactions } from './firestoreService';
import { getDeletedTombstones } from './syncManager';

export interface CloudDownloadSyncResult {
  totalCloud: number;
  downloadedCount: number;
  mergedCount: number;
  conflictsResolvedCount: number;
  skippedCount: number;
  errorCount: number;
  errors: Array<{ txId: string; title: string; error: string }>;
  isSyncing: boolean;
  isComplete: boolean;
}

export async function downloadCloudTransactionsToLocal(
  userId: string,
  currentLocalTransactions: Transaction[],
  onProgress?: (progress: CloudDownloadSyncResult) => void
): Promise<{ result: CloudDownloadSyncResult; mergedTransactions: Transaction[] }> {
  const safeUserId = typeof userId === 'string' ? userId.trim() : '';
  if (!safeUserId) {
    throw new Error('Authenticated user UID is required for cloud download synchronization.');
  }

  const result: CloudDownloadSyncResult = {
    totalCloud: 0,
    downloadedCount: 0,
    mergedCount: 0,
    conflictsResolvedCount: 0,
    skippedCount: 0,
    errorCount: 0,
    errors: [],
    isSyncing: true,
    isComplete: false,
  };

  onProgress?.({ ...result });

  let cloudTransactions: Transaction[] = [];
  try {
    cloudTransactions = await fetchAuthenticatedUserTransactions(250);
    result.totalCloud = cloudTransactions.length;
    result.downloadedCount = cloudTransactions.length;
  } catch (err) {
    const errMessage = err instanceof Error ? err.message : String(err);
    result.errorCount++;
    result.errors.push({
      txId: 'fetch_error',
      title: 'Fetch Cloud Transactions',
      error: errMessage,
    });
    result.isSyncing = false;
    result.isComplete = true;
    onProgress?.({ ...result });
    return { result, mergedTransactions: [...currentLocalTransactions] };
  }

  onProgress?.({ ...result });

  const tombstones = getDeletedTombstones(safeUserId);

  // Index local transactions by ID
  const localMap = new Map<string, Transaction>();
  for (const tx of currentLocalTransactions) {
    if (tx && tx.id && !tombstones.includes(tx.id)) {
      localMap.set(tx.id, tx);
    }
  }

  const mergedMap = new Map<string, Transaction>(localMap);

  for (const cloudTx of cloudTransactions) {
    if (!cloudTx || !cloudTx.id || tombstones.includes(cloudTx.id)) {
      result.skippedCount++;
      continue;
    }

    const existingLocal = localMap.get(cloudTx.id);
    if (!existingLocal) {
      // New cloud transaction not in local storage
      mergedMap.set(cloudTx.id, cloudTx);
      result.mergedCount++;
    } else {
      // Conflict: compare updatedAt (with createdAt fallback) for robust monotonic versioning
      const localVersion = Math.max(existingLocal.updatedAt || 0, existingLocal.createdAt || 0);
      const cloudVersion = Math.max(cloudTx.updatedAt || 0, cloudTx.createdAt || 0);

      if (cloudVersion > localVersion) {
        // Cloud is newer, cloud wins
        mergedMap.set(cloudTx.id, cloudTx);
        result.conflictsResolvedCount++;
      } else {
        // Local is newer or equal, preserve local version
        mergedMap.set(cloudTx.id, existingLocal);
        result.skippedCount++;
      }
    }
  }

  const mergedTransactions = Array.from(mergedMap.values()).sort(
    (a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)
  );

  result.isSyncing = false;
  result.isComplete = true;
  onProgress?.({ ...result });

  return { result, mergedTransactions };
}
