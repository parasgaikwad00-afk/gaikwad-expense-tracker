import {
  CATEGORIES,
  PAYMENT_METHODS,
  type CategoryName,
  type PaymentMethod,
  type Transaction,
} from '../types/expense';

export type TransactionSource = 'web' | 'android_upi' | 'csv_import';

export interface FirestoreTransactionRecord {
  id: string;
  ownerId: string;
  title: string;
  amountINR: number;
  type: 'expense' | 'income';
  category: CategoryName;
  paymentMethod: PaymentMethod;
  date: string;
  recurringMonthly: boolean;
  notes: string;
  hasReceipt: boolean;
  taxDeductible: boolean;
  reimbursable: boolean;
  source: TransactionSource;
  createdAt: number;
}

export interface FirestoreUserProfileRecord {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  providerIds: string[];
  trackerName: string;
}

export function getUserDocPath(uid: string): string {
  const safeUid = uid.trim();
  if (!safeUid) {
    throw new Error('Authenticated user UID is required.');
  }
  return `users/${safeUid}`;
}

export function getUserTransactionsCollectionPath(uid: string): string {
  return `${getUserDocPath(uid)}/transactions`;
}

export function getUserTransactionDocPath(uid: string, transactionId: string): string {
  const safeTxId = transactionId.trim();
  if (!safeTxId) {
    throw new Error('Transaction ID is required.');
  }
  return `${getUserTransactionsCollectionPath(uid)}/${safeTxId}`;
}

export function getUserUpiInboxCollectionPath(uid: string): string {
  return `${getUserDocPath(uid)}/upiInbox`;
}

export const FIRESTORE_MAX_TITLE_LENGTH = 160;
export const FIRESTORE_MAX_AMOUNT_INR = 100000000;
export const FIRESTORE_MAX_NOTES_LENGTH = 500;

export function normalizeCreatedAtMs(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const truncated = Math.trunc(value);
    if (truncated > 0) {
      return truncated;
    }
  }
  return Date.now();
}

export function toFirestoreTransactionPayload(
  tx: Transaction,
  ownerId: string,
  source: TransactionSource = 'web'
): FirestoreTransactionRecord {
  const safeOwnerId = ownerId.trim();
  if (!safeOwnerId) {
    throw new Error('Authenticated ownerId is required to prepare Firestore transaction payload.');
  }

  const normalizedTitle =
    typeof tx.title === 'string' ? tx.title.trim().slice(0, FIRESTORE_MAX_TITLE_LENGTH) : '';
  if (normalizedTitle.length < 1 || normalizedTitle.length > FIRESTORE_MAX_TITLE_LENGTH) {
    throw new Error(
      `Transaction title must be between 1 and ${FIRESTORE_MAX_TITLE_LENGTH} characters.`
    );
  }

  const numericAmount = Number(tx.amountINR);
  if (
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0 ||
    numericAmount > FIRESTORE_MAX_AMOUNT_INR
  ) {
    throw new Error(
      `Transaction amountINR must be greater than 0 and at most ${FIRESTORE_MAX_AMOUNT_INR}.`
    );
  }

  return {
    id: tx.id,
    ownerId: safeOwnerId,
    title: normalizedTitle,
    amountINR: numericAmount,
    type: tx.type === 'income' ? 'income' : 'expense',
    category: CATEGORIES.includes(tx.category) ? tx.category : 'Food & Dining',
    paymentMethod: PAYMENT_METHODS.includes(tx.paymentMethod)
      ? tx.paymentMethod
      : 'Digital Wallet / UPI',
    date: /^\d{4}-\d{2}-\d{2}$/.test(tx.date) ? tx.date : new Date().toISOString().slice(0, 10),
    recurringMonthly: tx.type === 'expense' ? Boolean(tx.recurringMonthly) : false,
    notes: typeof tx.notes === 'string' ? tx.notes.trim().slice(0, FIRESTORE_MAX_NOTES_LENGTH) : '',
    hasReceipt: Boolean(tx.receiptImage),
    taxDeductible: tx.type === 'expense' ? Boolean(tx.taxDeductible) : false,
    reimbursable: tx.type === 'expense' ? Boolean(tx.reimbursable) : false,
    source,
    createdAt: normalizeCreatedAtMs(tx.createdAt),
  };
}

export function fromFirestoreTransactionDoc(
  docId: string,
  data: Record<string, unknown>
): Transaction | null {
  const title = typeof data.title === 'string' ? data.title.trim() : '';
  const amountINR = Number(data.amountINR);
  const date = typeof data.date === 'string' ? data.date : '';

  if (!title || !Number.isFinite(amountINR) || amountINR <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return null;
  }

  const type = data.type === 'income' ? 'income' : 'expense';
  const category = CATEGORIES.includes(data.category as CategoryName)
    ? (data.category as CategoryName)
    : type === 'income'
      ? 'Income / Salary'
      : 'Food & Dining';
  const paymentMethod = PAYMENT_METHODS.includes(data.paymentMethod as PaymentMethod)
    ? (data.paymentMethod as PaymentMethod)
    : 'Digital Wallet / UPI';

  return {
    id: typeof data.id === 'string' && data.id.trim() ? data.id : docId,
    title,
    amountINR,
    type,
    category,
    paymentMethod,
    date,
    recurringMonthly: type === 'expense' ? Boolean(data.recurringMonthly) : false,
    notes: typeof data.notes === 'string' ? data.notes : '',
    taxDeductible: type === 'expense' ? Boolean(data.taxDeductible) : false,
    reimbursable: type === 'expense' ? Boolean(data.reimbursable) : false,
    createdAt:
      typeof data.createdAt === 'number' && Number.isFinite(data.createdAt)
        ? data.createdAt
        : Date.now(),
  };
}
