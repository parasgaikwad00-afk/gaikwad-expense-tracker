import {
  DEFAULT_CATEGORY_BUDGETS,
  DEFAULT_SAVINGS_GOALS,
  DEFAULT_SHORTCUTS,
} from '../data/seedData';
import type { CurrencyCode, StoredAppState, Transaction } from '../types/expense';
import { CURRENCIES } from './currency';
import { isValidReceiptDataUrl } from './imageCompress';

const STORAGE_KEY = 'gaikwad_expense_tracker_v1';
let memoryFallback: string | null = null;

export function safeGetItem(key: string = STORAGE_KEY): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Fallback for sandboxed iframes or disabled storage
  }
  return memoryFallback;
}

export function safeSetItem(value: string, key: string = STORAGE_KEY): boolean {
  memoryFallback = value;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
      return true;
    }
  } catch {
    // Fallback silently handled
  }
  return false;
}

export function clearStoredState(key: string = STORAGE_KEY): void {
  memoryFallback = null;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage clear errors
  }
}

export function loadStoredState(): StoredAppState | null {
  const raw = safeGetItem();
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredAppState>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!Array.isArray(parsed.transactions)) return null;

    const hasDemoData = Boolean(parsed.hasDemoData);
    const currency: CurrencyCode =
      typeof parsed.currency === 'string' && parsed.currency in CURRENCIES
        ? (parsed.currency as CurrencyCode)
        : 'INR';

    const sanitizedTransactions: Transaction[] = parsed.transactions.map((tx) => ({
      ...tx,
      receiptImage: isValidReceiptDataUrl(tx.receiptImage) ? tx.receiptImage : undefined,
      taxDeductible: tx.type === 'expense' ? Boolean(tx.taxDeductible) : false,
      reimbursable: tx.type === 'expense' ? Boolean(tx.reimbursable) : false,
    }));

    const pinSalt =
      typeof parsed.pinSalt === 'string' && /^[a-f0-9]{16,64}$/i.test(parsed.pinSalt)
        ? parsed.pinSalt
        : undefined;
    const pinHash =
      typeof parsed.pinHash === 'string' && /^[a-f0-9]{64}$/i.test(parsed.pinHash)
        ? parsed.pinHash
        : undefined;

    return {
      trackerName:
        typeof parsed.trackerName === 'string' && parsed.trackerName.trim()
          ? parsed.trackerName.trim()
          : 'Gaikwad Expense Tracker',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      currency,
      monthlyBudgetINR:
        typeof parsed.monthlyBudgetINR === 'number' && parsed.monthlyBudgetINR > 0
          ? parsed.monthlyBudgetINR
          : 25000,
      categoryBudgetsINR:
        parsed.categoryBudgetsINR && typeof parsed.categoryBudgetsINR === 'object'
          ? parsed.categoryBudgetsINR
          : hasDemoData
            ? DEFAULT_CATEGORY_BUDGETS
            : {},
      savingsGoals: Array.isArray(parsed.savingsGoals)
        ? parsed.savingsGoals
        : hasDemoData
          ? DEFAULT_SAVINGS_GOALS
          : [],
      transactions: sanitizedTransactions,
      shortcuts:
        Array.isArray(parsed.shortcuts) && parsed.shortcuts.length > 0
          ? parsed.shortcuts
          : DEFAULT_SHORTCUTS,
      hasDemoData,
      welcomeDismissed: Boolean(parsed.welcomeDismissed),
      privacyMode: Boolean(parsed.privacyMode),
      pinSalt: pinSalt && pinHash ? pinSalt : undefined,
      pinHash: pinSalt && pinHash ? pinHash : undefined,
    };
  } catch {
    return null;
  }
}

export function saveStoredState(state: StoredAppState): void {
  try {
    safeSetItem(JSON.stringify(state));
  } catch {
    // Ignore serialization errors
  }
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
