import {
  DEFAULT_CATEGORY_BUDGETS,
  DEFAULT_SAVINGS_GOALS,
  DEFAULT_SHORTCUTS,
} from '../data/seedData';
import {
  CATEGORIES,
  PAYMENT_METHODS,
  type CategoryBudgetsINR,
  type CategoryName,
  type CurrencyCode,
  type PaymentMethod,
  type QuickShortcut,
  type SavingsGoal,
  type StoredAppState,
  type Transaction,
} from '../types/expense';
import { formatLocalDateISO } from './calculations';
import { CURRENCIES } from './currency';
import { isValidReceiptDataUrl } from './imageCompress';

const STORAGE_KEY = 'gaikwad_expense_tracker_v1';
const memoryFallbackMap = new Map<string, string>();

export function safeGetItem(key: string = STORAGE_KEY): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Fallback for sandboxed iframes or disabled storage
  }
  return memoryFallbackMap.get(key) ?? null;
}

export function safeSetItem(value: string, key: string = STORAGE_KEY): boolean {
  memoryFallbackMap.set(key, value);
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
  memoryFallbackMap.delete(key);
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

    const sanitizedTransactions: Transaction[] = [];
    for (const item of parsed.transactions) {
      if (!item || typeof item !== 'object') continue;
      const t = item as unknown as Record<string, unknown>;
      const amount = Number(t.amountINR);
      if (!Number.isFinite(amount) || amount <= 0) continue;
      const title = typeof t.title === 'string' ? t.title.trim() : '';
      if (!title) continue;
      const type = t.type === 'income' ? 'income' : 'expense';
      const category = CATEGORIES.includes(t.category as CategoryName)
        ? (t.category as CategoryName)
        : type === 'income'
          ? 'Income / Salary'
          : 'Food & Dining';
      const paymentMethod = PAYMENT_METHODS.includes(t.paymentMethod as PaymentMethod)
        ? (t.paymentMethod as PaymentMethod)
        : 'Digital Wallet / UPI';
      const date =
        typeof t.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.date)
          ? t.date
          : formatLocalDateISO();

      sanitizedTransactions.push({
        id:
          typeof t.id === 'string' && t.id
            ? t.id
            : `tx_${Math.random().toString(36).slice(2, 10)}`,
        title,
        amountINR: amount,
        type,
        category,
        paymentMethod,
        date,
        recurringMonthly: type === 'expense' ? Boolean(t.recurringMonthly) : false,
        notes: typeof t.notes === 'string' ? t.notes : '',
        receiptImage: isValidReceiptDataUrl(t.receiptImage) ? t.receiptImage : undefined,
        taxDeductible: type === 'expense' ? Boolean(t.taxDeductible) : false,
        reimbursable: type === 'expense' ? Boolean(t.reimbursable) : false,
        createdAt:
          typeof t.createdAt === 'number' && Number.isFinite(t.createdAt)
            ? t.createdAt
            : Date.now(),
        updatedAt:
          typeof t.updatedAt === 'number' && Number.isFinite(t.updatedAt)
            ? t.updatedAt
            : undefined,
      });
    }

    let sanitizedCategoryBudgets: CategoryBudgetsINR;
    if (parsed.categoryBudgetsINR && typeof parsed.categoryBudgetsINR === 'object') {
      sanitizedCategoryBudgets = {};
      const rawBudgets = parsed.categoryBudgetsINR as Record<string, unknown>;
      for (const cat of CATEGORIES) {
        const val = Number(rawBudgets[cat]);
        if (Number.isFinite(val) && val > 0) {
          sanitizedCategoryBudgets[cat] = val;
        }
      }
    } else {
      sanitizedCategoryBudgets = hasDemoData ? DEFAULT_CATEGORY_BUDGETS : {};
    }

    const sanitizedGoals: SavingsGoal[] = Array.isArray(parsed.savingsGoals)
      ? (parsed.savingsGoals as unknown[])
          .filter((g): g is Record<string, unknown> => Boolean(g && typeof g === 'object'))
          .filter((g) => typeof g.name === 'string' && g.name.trim() && Number(g.targetINR) > 0)
          .map((g) => ({
            id: typeof g.id === 'string' && g.id ? g.id : `goal_${Math.random().toString(36).slice(2, 9)}`,
            name: String(g.name).trim(),
            targetINR: Number(g.targetINR),
            savedINR: Math.max(0, Number(g.savedINR) || 0),
            deadline: typeof g.deadline === 'string' ? g.deadline : undefined,
            color: typeof g.color === 'string' && g.color ? g.color : '#0EA5E9',
          }))
      : hasDemoData
        ? DEFAULT_SAVINGS_GOALS
        : [];

    const sanitizedShortcuts: QuickShortcut[] =
      Array.isArray(parsed.shortcuts) && parsed.shortcuts.length > 0
        ? (parsed.shortcuts as unknown[])
            .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
            .filter((s) => typeof s.label === 'string' && s.label.trim() && Number(s.amountINR) > 0)
            .map((s) => ({
              id: typeof s.id === 'string' && s.id ? s.id : `sc_${Math.random().toString(36).slice(2, 9)}`,
              label: String(s.label).trim(),
              amountINR: Number(s.amountINR),
              category: CATEGORIES.includes(s.category as CategoryName)
                ? (s.category as CategoryName)
                : 'Food & Dining',
              paymentMethod: PAYMENT_METHODS.includes(s.paymentMethod as PaymentMethod)
                ? (s.paymentMethod as PaymentMethod)
                : 'Digital Wallet / UPI',
            }))
        : DEFAULT_SHORTCUTS;

    const pinSalt =
      typeof parsed.pinSalt === 'string' && /^[a-f0-9]{16,64}$/i.test(parsed.pinSalt)
        ? parsed.pinSalt
        : undefined;
    const pinHash =
      typeof parsed.pinHash === 'string' && /^[a-f0-9]{64}$/i.test(parsed.pinHash)
        ? parsed.pinHash
        : undefined;

    const validThemeIds = [
      'emerald-finance',
      'midnight-navy',
      'pure-white',
      'ocean-blue',
      'sunset-orange',
      'cyberpunk-neon',
      'amethyst-purple',
      'rose-gold',
      'slate-minimal',
      'forest-mint',
      'crimson-velvet',
      'glass-lumina',
    ];
    const themeId =
      typeof parsed.themeId === 'string' && validThemeIds.includes(parsed.themeId)
        ? parsed.themeId
        : parsed.theme === 'dark'
          ? 'emerald-finance'
          : 'pure-white';

    const themeCustomization =
      parsed.themeCustomization && typeof parsed.themeCustomization === 'object'
        ? {
            themeId:
              validThemeIds.includes(parsed.themeCustomization.themeId)
                ? parsed.themeCustomization.themeId
                : themeId,
            backgroundStyle:
              typeof parsed.themeCustomization.backgroundStyle === 'string'
                ? parsed.themeCustomization.backgroundStyle
                : 'default',
            glassBlurIntensity:
              typeof parsed.themeCustomization.glassBlurIntensity === 'string'
                ? parsed.themeCustomization.glassBlurIntensity
                : 'frosted',
            highContrastCards: Boolean(parsed.themeCustomization.highContrastCards),
          }
        : undefined;

    return {
      trackerName:
        typeof parsed.trackerName === 'string' && parsed.trackerName.trim()
          ? parsed.trackerName.trim()
          : 'Gaikwad Expense Tracker',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      themeId: themeId as any,
      themeCustomization: themeCustomization as any,
      currency,
      monthlyBudgetINR:
        typeof parsed.monthlyBudgetINR === 'number' &&
        Number.isFinite(parsed.monthlyBudgetINR) &&
        parsed.monthlyBudgetINR >= 0
          ? parsed.monthlyBudgetINR
          : 25000,
      categoryBudgetsINR: sanitizedCategoryBudgets,
      savingsGoals: sanitizedGoals,
      transactions: sanitizedTransactions,
      shortcuts: sanitizedShortcuts.length > 0 ? sanitizedShortcuts : DEFAULT_SHORTCUTS,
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

export function saveStoredState(state: StoredAppState): boolean {
  try {
    return safeSetItem(JSON.stringify(state));
  } catch {
    return false;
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
