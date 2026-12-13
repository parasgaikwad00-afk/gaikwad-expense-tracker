import {
  CATEGORIES,
  PAYMENT_METHODS,
  type CategoryBudgetsINR,
  type CategoryName,
  type ChartTimeframe,
  type CurrencyCode,
  type FilterState,
  type PaymentMethod,
  type QuickShortcut,
  type SavingsGoal,
  type StoredAppState,
  type Transaction,
} from '../types/expense';
import { convertFromINR, CURRENCIES } from './currency';
import { isValidReceiptDataUrl } from './imageCompress';

export function formatLocalDateISO(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getMonthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1 + deltaMonths, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function formatShortMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

export function parseISODateLocal(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysISO(baseISO: string, deltaDays: number): string {
  const d = parseISODateLocal(baseISO);
  d.setDate(d.getDate() + deltaDays);
  return formatLocalDateISO(d);
}

export function isSameDayISO(dateISO: string, referenceISO: string): boolean {
  return dateISO === referenceISO;
}

export function isInCurrentWeekISO(dateISO: string, referenceISO: string): boolean {
  const target = parseISODateLocal(dateISO);
  const ref = parseISODateLocal(referenceISO);
  const dayOfWeek = ref.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const weekStart = new Date(ref);
  weekStart.setDate(ref.getDate() + diffToMonday);
  weekStart.setHours(0, 0, 0, 0);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  return target >= weekStart && target <= weekEnd;
}

export function isInMonthKey(dateISO: string, monthKey: string): boolean {
  return dateISO.slice(0, 7) === monthKey;
}

export function isInCurrentMonthISO(dateISO: string, referenceISO: string): boolean {
  return dateISO.slice(0, 7) === referenceISO.slice(0, 7);
}

export function getDaysRemainingInMonth(referenceISO: string): number {
  const ref = parseISODateLocal(referenceISO);
  const lastDayOfMonth = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
  return Math.max(1, lastDayOfMonth - ref.getDate() + 1);
}

export function getDaysInMonth(monthKey: string): number {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m || 1, 0).getDate();
}

export interface KpiSummary {
  expensesTodayINR: number;
  expensesWeekINR: number;
  expensesMonthINR: number;
  incomeMonthINR: number;
  netCashflowMonthINR: number;
  savingsRatePercent: number;
  remainingBudgetINR: number;
  dailySafeSpendINR: number;
  budgetUsagePercent: number;
  totalTransactions: number;
  monthTransactionsCount: number;
  expenseCount: number;
  averageExpenseINR: number;
}

export function calculateKpis(
  transactions: Transaction[],
  monthlyBudgetINR: number,
  referenceISO: string = formatLocalDateISO(),
  selectedMonthKey: string = referenceISO.slice(0, 7)
): KpiSummary {
  let expensesTodayINR = 0;
  let expensesWeekINR = 0;
  let expensesMonthINR = 0;
  let incomeMonthINR = 0;
  let monthExpenseSumINR = 0;
  let monthExpenseCount = 0;
  let monthTransactionsCount = 0;

  for (const tx of transactions) {
    const inSelectedMonth = isInMonthKey(tx.date, selectedMonthKey);
    if (inSelectedMonth) {
      monthTransactionsCount += 1;
    }

    if (tx.type === 'expense') {
      if (isSameDayISO(tx.date, referenceISO)) {
        expensesTodayINR += tx.amountINR;
      }
      if (isInCurrentWeekISO(tx.date, referenceISO)) {
        expensesWeekINR += tx.amountINR;
      }
      if (inSelectedMonth) {
        expensesMonthINR += tx.amountINR;
        monthExpenseSumINR += tx.amountINR;
        monthExpenseCount += 1;
      }
    } else if (tx.type === 'income') {
      if (inSelectedMonth) {
        incomeMonthINR += tx.amountINR;
      }
    }
  }

  const netCashflowMonthINR = incomeMonthINR - expensesMonthINR;
  const savingsRatePercent =
    incomeMonthINR > 0 ? (netCashflowMonthINR / incomeMonthINR) * 100 : 0;
  const remainingBudgetINR = monthlyBudgetINR - expensesMonthINR;
  const isViewingCurrentMonth = selectedMonthKey === referenceISO.slice(0, 7);
  const daysRemaining = isViewingCurrentMonth
    ? getDaysRemainingInMonth(referenceISO)
    : getDaysInMonth(selectedMonthKey);
  const dailySafeSpendINR =
    remainingBudgetINR > 0 && isViewingCurrentMonth
      ? remainingBudgetINR / daysRemaining
      : 0;
  const budgetUsagePercent =
    monthlyBudgetINR > 0 ? (expensesMonthINR / monthlyBudgetINR) * 100 : 0;
  const averageExpenseINR =
    monthExpenseCount > 0 ? monthExpenseSumINR / monthExpenseCount : 0;

  return {
    expensesTodayINR,
    expensesWeekINR,
    expensesMonthINR,
    incomeMonthINR,
    netCashflowMonthINR,
    savingsRatePercent,
    remainingBudgetINR,
    dailySafeSpendINR,
    budgetUsagePercent,
    totalTransactions: transactions.length,
    monthTransactionsCount,
    expenseCount: monthExpenseCount,
    averageExpenseINR,
  };
}

export type BudgetAlertLevel = 'normal' | 'warning' | 'exceeded';

export function getBudgetAlertLevel(usagePercent: number): BudgetAlertLevel {
  if (usagePercent >= 100) return 'exceeded';
  if (usagePercent >= 80) return 'warning';
  return 'normal';
}

export interface CategoryBudgetProgress {
  category: CategoryName;
  limitINR: number;
  spentINR: number;
  remainingINR: number;
  usagePercent: number;
  alertLevel: BudgetAlertLevel;
}

export function getCategoryBudgetProgress(
  transactions: Transaction[],
  categoryBudgetsINR: CategoryBudgetsINR,
  monthKey: string
): CategoryBudgetProgress[] {
  const spentByCategory = new Map<CategoryName, number>();

  for (const tx of transactions) {
    if (tx.type !== 'expense' || !isInMonthKey(tx.date, monthKey)) continue;
    spentByCategory.set(
      tx.category,
      (spentByCategory.get(tx.category) ?? 0) + tx.amountINR
    );
  }

  const result: CategoryBudgetProgress[] = [];
  for (const cat of CATEGORIES) {
    const limitINR = categoryBudgetsINR[cat];
    if (!limitINR || limitINR <= 0) continue;
    const spentINR = spentByCategory.get(cat) ?? 0;
    const usagePercent = (spentINR / limitINR) * 100;
    result.push({
      category: cat,
      limitINR,
      spentINR,
      remainingINR: limitINR - spentINR,
      usagePercent,
      alertLevel: getBudgetAlertLevel(usagePercent),
    });
  }

  return result.sort((a, b) => b.usagePercent - a.usagePercent);
}

export interface CategoryBreakdownItem {
  category: CategoryName;
  totalINR: number;
  count: number;
  percentage: number;
}

export function getCategoryBreakdown(
  transactions: Transaction[],
  timeframe: ChartTimeframe,
  referenceISO: string = formatLocalDateISO(),
  selectedMonthKey: string = referenceISO.slice(0, 7)
): { items: CategoryBreakdownItem[]; totalExpensesINR: number } {
  const totals = new Map<CategoryName, { totalINR: number; count: number }>();

  let totalExpensesINR = 0;
  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    const matchesTimeframe =
      timeframe === 'all' ||
      (timeframe === 'today' && isSameDayISO(tx.date, referenceISO)) ||
      (timeframe === 'week' && isInCurrentWeekISO(tx.date, referenceISO)) ||
      (timeframe === 'month' && isInMonthKey(tx.date, selectedMonthKey));

    if (!matchesTimeframe) continue;

    totalExpensesINR += tx.amountINR;
    const prev = totals.get(tx.category) ?? { totalINR: 0, count: 0 };
    totals.set(tx.category, {
      totalINR: prev.totalINR + tx.amountINR,
      count: prev.count + 1,
    });
  }

  const items: CategoryBreakdownItem[] = Array.from(totals.entries())
    .map(([category, data]) => ({
      category,
      totalINR: data.totalINR,
      count: data.count,
      percentage: totalExpensesINR > 0 ? (data.totalINR / totalExpensesINR) * 100 : 0,
    }))
    .sort((a, b) => b.totalINR - a.totalINR);

  return { items, totalExpensesINR };
}

export interface DailySpendPoint {
  dayLabel: string;
  dateISO: string;
  expenseINR: number;
}

export function getDailySpendSeries(
  transactions: Transaction[],
  monthKey: string
): DailySpendPoint[] {
  const totalDays = getDaysInMonth(monthKey);
  const dailyMap = new Map<number, number>();

  for (const tx of transactions) {
    if (tx.type !== 'expense' || !isInMonthKey(tx.date, monthKey)) continue;
    const dayNum = Number(tx.date.slice(8, 10));
    dailyMap.set(dayNum, (dailyMap.get(dayNum) ?? 0) + tx.amountINR);
  }

  const points: DailySpendPoint[] = [];
  for (let d = 1; d <= totalDays; d++) {
    const dayStr = String(d).padStart(2, '0');
    points.push({
      dayLabel: String(d),
      dateISO: `${monthKey}-${dayStr}`,
      expenseINR: dailyMap.get(d) ?? 0,
    });
  }
  return points;
}

export interface MonthlyCashflowPoint {
  monthKey: string;
  label: string;
  incomeINR: number;
  expenseINR: number;
}

export function getMonthlyCashflowSeries(
  transactions: Transaction[],
  endMonthKey: string,
  monthCount: number = 6
): MonthlyCashflowPoint[] {
  const points: MonthlyCashflowPoint[] = [];
  for (let i = monthCount - 1; i >= 0; i--) {
    const mk = shiftMonthKey(endMonthKey, -i);
    let incomeINR = 0;
    let expenseINR = 0;
    for (const tx of transactions) {
      if (!isInMonthKey(tx.date, mk)) continue;
      if (tx.type === 'income') incomeINR += tx.amountINR;
      else expenseINR += tx.amountINR;
    }
    points.push({
      monthKey: mk,
      label: formatShortMonthLabel(mk),
      incomeINR,
      expenseINR,
    });
  }
  return points;
}

export interface RecurringBillTemplate {
  key: string;
  title: string;
  amountINR: number;
  category: CategoryName;
  paymentMethod: PaymentMethod;
  lastDate: string;
  loggedThisMonth: boolean;
}

export function getRecurringBills(
  transactions: Transaction[],
  selectedMonthKey: string = formatLocalDateISO().slice(0, 7)
): RecurringBillTemplate[] {
  const byKey = new Map<string, RecurringBillTemplate>();

  const sorted = [...transactions].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt - a.createdAt;
  });

  for (const tx of sorted) {
    if (!tx.recurringMonthly || tx.type !== 'expense') continue;
    const key = `${tx.title.trim().toLowerCase()}__${tx.category}`;
    const inThisMonth = isInMonthKey(tx.date, selectedMonthKey);
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, {
        key,
        title: tx.title,
        amountINR: tx.amountINR,
        category: tx.category,
        paymentMethod: tx.paymentMethod,
        lastDate: tx.date,
        loggedThisMonth: inThisMonth,
      });
    } else if (inThisMonth) {
      existing.loggedThisMonth = true;
    }
  }

  return Array.from(byKey.values());
}

export function filterAndSortTransactions(
  transactions: Transaction[],
  filters: FilterState
): Transaction[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = transactions.filter((tx) => {
    if (filters.category !== 'All' && tx.category !== filters.category) {
      return false;
    }
    if (filters.paymentMethod !== 'All' && tx.paymentMethod !== filters.paymentMethod) {
      return false;
    }
    if (filters.dateFrom && tx.date < filters.dateFrom) {
      return false;
    }
    if (filters.dateTo && tx.date > filters.dateTo) {
      return false;
    }
    if (filters.tagFilter === 'taxDeductible' && !tx.taxDeductible) {
      return false;
    }
    if (filters.tagFilter === 'reimbursable' && !tx.reimbursable) {
      return false;
    }
    if (filters.tagFilter === 'hasReceipt' && !tx.receiptImage) {
      return false;
    }
    if (query) {
      const haystack = `${tx.title} ${tx.category} ${tx.paymentMethod} ${tx.notes ?? ''}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  return filtered.sort((a, b) => {
    switch (filters.sortBy) {
      case 'oldest':
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.createdAt - b.createdAt;
      case 'highest':
        return b.amountINR - a.amountINR;
      case 'lowest':
        return a.amountINR - b.amountINR;
      case 'newest':
      default:
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.createdAt - a.createdAt;
    }
  });
}

export function transactionFingerprint(
  tx: Pick<Transaction, 'date' | 'title' | 'amountINR' | 'type'>
): string {
  const normalizedTitle = tx.title.trim().toLowerCase().replace(/\s+/g, ' ');
  return `${tx.date}|${normalizedTitle}|${Math.round(tx.amountINR)}|${tx.type}`;
}

export function deduplicateTransactions(
  candidates: Transaction[],
  existing: Transaction[]
): { unique: Transaction[]; duplicateCount: number } {
  const seen = new Set(existing.map((tx) => transactionFingerprint(tx)));
  const unique: Transaction[] = [];
  let duplicateCount = 0;

  for (const item of candidates) {
    const fp = transactionFingerprint(item);
    if (seen.has(fp)) {
      duplicateCount += 1;
    } else {
      seen.add(fp);
      unique.push(item);
    }
  }

  return { unique, duplicateCount };
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function transactionsToCsv(
  transactions: Transaction[],
  currency: CurrencyCode
): string {
  const header = [
    'Date',
    'Title',
    'Type',
    'Category',
    'Payment Method',
    `Amount (${currency})`,
    'Amount (INR)',
    'Recurring Monthly',
    'Tax-Deductible',
    'Reimbursable',
    'Notes',
  ];

  const rows = transactions.map((tx) => {
    const converted = convertFromINR(tx.amountINR, currency);
    return [
      tx.date,
      tx.title,
      tx.type,
      tx.category,
      tx.paymentMethod,
      converted.toFixed(currency === 'INR' || currency === 'JPY' ? 0 : 2),
      tx.amountINR.toFixed(2),
      tx.recurringMonthly ? 'Yes' : 'No',
      tx.taxDeductible ? 'Yes' : 'No',
      tx.reimbursable ? 'Yes' : 'No',
      tx.notes ?? '',
    ]
      .map((cell) => escapeCsvCell(String(cell)))
      .join(',');
  });

  return [header.join(','), ...rows].join('\n');
}

export function parseBackupJson(rawJson: string): StoredAppState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Invalid JSON file. Please select a valid backup file.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Backup data must be a JSON object.');
  }

  const obj = parsed as Record<string, unknown>;
  if (!Array.isArray(obj.transactions)) {
    throw new Error('Backup file is missing a transactions list.');
  }

  const validTransactions: Transaction[] = [];
  for (const item of obj.transactions) {
    if (!item || typeof item !== 'object') continue;
    const t = item as Record<string, unknown>;
    const amount = Number(t.amountINR);
    if (!Number.isFinite(amount) || amount <= 0) continue;
    const title = typeof t.title === 'string' ? t.title.trim() : '';
    if (!title) continue;
    const date =
      typeof t.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.date)
        ? t.date
        : formatLocalDateISO();
    const category = CATEGORIES.includes(t.category as CategoryName)
      ? (t.category as CategoryName)
      : 'Food & Dining';
    const paymentMethod = PAYMENT_METHODS.includes(t.paymentMethod as PaymentMethod)
      ? (t.paymentMethod as PaymentMethod)
      : 'Digital Wallet / UPI';
    const type = t.type === 'income' ? 'income' : 'expense';

    validTransactions.push({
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
      recurringMonthly: Boolean(t.recurringMonthly),
      notes: typeof t.notes === 'string' ? t.notes : '',
      receiptImage: isValidReceiptDataUrl(t.receiptImage) ? t.receiptImage : undefined,
      taxDeductible: type === 'expense' ? Boolean(t.taxDeductible) : false,
      reimbursable: type === 'expense' ? Boolean(t.reimbursable) : false,
      createdAt: typeof t.createdAt === 'number' ? t.createdAt : Date.now(),
    });
  }

  const validShortcuts: QuickShortcut[] = Array.isArray(obj.shortcuts)
    ? obj.shortcuts
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .map((s) => ({
          id: typeof s.id === 'string' ? s.id : `sc_${Math.random().toString(36).slice(2, 9)}`,
          label: typeof s.label === 'string' && s.label.trim() ? s.label.trim() : 'Quick Item',
          amountINR: Number(s.amountINR) > 0 ? Number(s.amountINR) : 50,
          category: CATEGORIES.includes(s.category as CategoryName)
            ? (s.category as CategoryName)
            : 'Food & Dining',
          paymentMethod: PAYMENT_METHODS.includes(s.paymentMethod as PaymentMethod)
            ? (s.paymentMethod as PaymentMethod)
            : 'Digital Wallet / UPI',
        }))
    : [];

  const validCategoryBudgets: CategoryBudgetsINR = {};
  if (obj.categoryBudgetsINR && typeof obj.categoryBudgetsINR === 'object') {
    const rawBudgets = obj.categoryBudgetsINR as Record<string, unknown>;
    for (const cat of CATEGORIES) {
      const val = Number(rawBudgets[cat]);
      if (Number.isFinite(val) && val > 0) {
        validCategoryBudgets[cat] = val;
      }
    }
  }

  const validGoals: SavingsGoal[] = Array.isArray(obj.savingsGoals)
    ? obj.savingsGoals
        .filter((g): g is Record<string, unknown> => Boolean(g && typeof g === 'object'))
        .filter((g) => typeof g.name === 'string' && g.name.trim() && Number(g.targetINR) > 0)
        .map((g) => ({
          id: typeof g.id === 'string' ? g.id : `goal_${Math.random().toString(36).slice(2, 9)}`,
          name: String(g.name).trim(),
          targetINR: Number(g.targetINR),
          savedINR: Math.max(0, Number(g.savedINR) || 0),
          deadline: typeof g.deadline === 'string' ? g.deadline : undefined,
          color: typeof g.color === 'string' ? g.color : '#8B5CF6',
        }))
    : [];

  return {
    trackerName:
      typeof obj.trackerName === 'string' && obj.trackerName.trim()
        ? obj.trackerName.trim()
        : 'Gaikwad Expense Tracker',
    theme: obj.theme === 'dark' ? 'dark' : 'light',
    currency:
      typeof obj.currency === 'string' && obj.currency in CURRENCIES
        ? (obj.currency as CurrencyCode)
        : 'INR',
    monthlyBudgetINR:
      typeof obj.monthlyBudgetINR === 'number' && obj.monthlyBudgetINR > 0
        ? obj.monthlyBudgetINR
        : 25000,
    categoryBudgetsINR: validCategoryBudgets,
    savingsGoals: validGoals,
    transactions: validTransactions,
    shortcuts: validShortcuts,
    hasDemoData: Boolean(obj.hasDemoData),
    welcomeDismissed: Boolean(obj.welcomeDismissed),
    privacyMode: Boolean(obj.privacyMode),
    pinSalt:
      typeof obj.pinSalt === 'string' && /^[a-f0-9]{16,64}$/i.test(obj.pinSalt)
        ? obj.pinSalt
        : undefined,
    pinHash:
      typeof obj.pinHash === 'string' && /^[a-f0-9]{64}$/i.test(obj.pinHash)
        ? obj.pinHash
        : undefined,
  };
}
