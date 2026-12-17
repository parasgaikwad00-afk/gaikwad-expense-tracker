import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import type { Transaction } from '../types/expense';
import { handleFirestoreError, OperationType } from './firestoreErrors';
import {
  fromFirestoreTransactionDoc,
  getUserDocPath,
  getUserTransactionDocPath,
  getUserTransactionsCollectionPath,
  toFirestoreTransactionPayload,
  type FirestoreUserProfileRecord,
  type TransactionSource,
} from './firestoreSchema';

function requireAuthenticatedUid(expectedUid?: string): string {
  const currentUid = auth.currentUser?.uid;
  if (!currentUid) {
    throw new Error('Authentication required before accessing Cloud Firestore.');
  }
  if (expectedUid && expectedUid !== currentUid) {
    throw new Error('Authenticated user mismatch.');
  }
  return currentUid;
}

export async function syncAuthenticatedUserProfile(
  user: User,
  trackerName: string
): Promise<FirestoreUserProfileRecord> {
  const uid = requireAuthenticatedUid(user.uid);
  const path = getUserDocPath(uid);

  const profilePayload: FirestoreUserProfileRecord = {
    uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    providerIds: user.providerData.map((p) => p.providerId).filter(Boolean),
    trackerName: trackerName.trim() || 'Gaikwad Expense Tracker',
  };

  try {
    await setDoc(
      doc(db, 'users', uid),
      {
        ...profilePayload,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return profilePayload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAuthenticatedUserTransactions(
  maxItems: number = 100
): Promise<Transaction[]> {
  const uid = requireAuthenticatedUid();
  const path = getUserTransactionsCollectionPath(uid);

  try {
    const q = query(
      collection(db, 'users', uid, 'transactions'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(Math.max(1, Math.min(maxItems, 250)))
    );
    const snapshot = await getDocs(q);
    const items: Transaction[] = [];
    snapshot.forEach((docSnap) => {
      const parsed = fromFirestoreTransactionDoc(
        docSnap.id,
        docSnap.data() as Record<string, unknown>
      );
      if (parsed) {
        items.push(parsed);
      }
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertAuthenticatedTransaction(
  tx: Transaction,
  source: TransactionSource = 'web'
): Promise<void> {
  const uid = requireAuthenticatedUid();
  const path = getUserTransactionDocPath(uid, tx.id);
  const payload = toFirestoreTransactionPayload(tx, uid, source);

  try {
    await setDoc(
      doc(db, 'users', uid, 'transactions', tx.id),
      {
        ...payload,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAuthenticatedTransaction(txId: string): Promise<void> {
  const uid = requireAuthenticatedUid();
  const path = getUserTransactionDocPath(uid, txId);

  try {
    await deleteDoc(doc(db, 'users', uid, 'transactions', txId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function checkAuthenticatedUserProfileDoc(): Promise<boolean> {
  const uid = requireAuthenticatedUid();
  const path = getUserDocPath(uid);

  try {
    const snap = await getDocFromServer(doc(db, 'users', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}
