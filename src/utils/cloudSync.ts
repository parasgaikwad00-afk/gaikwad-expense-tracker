import { loadStoredState } from './storage';
import { upsertAuthenticatedTransaction } from './firestoreService';
import { toFirestoreTransactionPayload } from './firestoreSchema';
import type { Transaction } from '../types/expense';

export interface CloudSyncProgress {
  total: number;
  completed: number;
  successful: number;
  failed: number;
  currentTitle?: string;
  errorDetails: Array<{ txId: string; title: string; error: string }>;
  isSyncing: boolean;
  isComplete: boolean;
}

export async function uploadLocalTransactionsToCloud(
  userId: string,
  onProgress?: (progress: CloudSyncProgress) => void
): Promise<CloudSyncProgress> {
  const safeUserId = typeof userId === 'string' ? userId.trim() : '';
  if (!safeUserId) {
    throw new Error('Authenticated user UID is required for cloud upload.');
  }

  const stored = loadStoredState();
  const transactions: Transaction[] = stored?.transactions ?? [];

  const progress: CloudSyncProgress = {
    total: transactions.length,
    completed: 0,
    successful: 0,
    failed: 0,
    errorDetails: [],
    isSyncing: true,
    isComplete: false,
  };

  onProgress?.({ ...progress });

  for (const tx of transactions) {
    progress.currentTitle = tx.title || tx.id;
    onProgress?.({ ...progress });

    try {
      // Validate against Firestore schema rules prior to uploading
      toFirestoreTransactionPayload(tx, safeUserId, 'web');

      // Upsert using stable transaction ID and document path (users/{uid}/transactions/{id})
      await upsertAuthenticatedTransaction(tx, 'web');

      progress.successful++;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      progress.failed++;
      progress.errorDetails.push({
        txId: tx.id,
        title: tx.title || 'Untitled Transaction',
        error: errorMessage,
      });
    } finally {
      progress.completed++;
      onProgress?.({ ...progress });
    }
  }

  progress.isSyncing = false;
  progress.isComplete = true;
  delete progress.currentTitle;
  onProgress?.({ ...progress });

  return progress;
}
