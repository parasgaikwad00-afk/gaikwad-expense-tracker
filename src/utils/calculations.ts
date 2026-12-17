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
  type TransactionType,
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

export function formatDateGroupHeading(
  isoDate: string,
  referenceISO: string = formatLocalDateISO()
): string {
  if (isoDate === referenceISO) return 'Today';
  const yesterdayISO = addDaysISO(referenceISO, -1);
  if (isoDate === yesterdayISO) return 'Yesterday';

  const d = parseISODateLocal(isoDate);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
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
  const hasBudget = monthlyBudgetINR > 0;
  const remainingBudgetINR = hasBudget ? monthlyBudgetINR - expensesMonthINR : 0;
  const isViewingCurrentMonth = selectedMonthKey === referenceISO.slice(0, 7);
  const daysRemaining = isViewingCurrentMonth
    ? getDaysRemainingInMonth(referenceISO)
    : getDaysInMonth(selectedMonthKey);
  const dailySafeSpendINR =
    hasBudget && remainingBudgetINR > 0 && isViewingCurrentMonth
      ? remainingBudgetINR / daysRemaining
      : 0;
  const budgetUsagePercent =
    hasBudget ? (expensesMonthINR / monthlyBudgetINR) * 100 : 0;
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

export interface DashboardBalanceSummary {
  availableBalanceINR: number;
  monthIncomeINR: number;
  monthExpensesINR: number;
  monthNetINR: number;
  prevMonthIncomeINR: number;
  prevMonthExpensesINR: number;
  prevMonthNetINR: number;
  hasPrevMonthData: boolean;
  expenseChangePercent: number | null;
  netChangePercent: number | null;
}

export function calculateDashboardBalanceSummary(
  transactions: Transaction[],
  selectedMonthKey: string
): DashboardBalanceSummary {
  const prevMonthKey = shiftMonthKey(selectedMonthKey, -1);

  let allTimeIncomeINR = 0;
  let allTimeExpensesINR = 0;
  let monthIncomeINR = 0;
  let monthExpensesINR = 0;
  let prevMonthIncomeINR = 0;
  let prevMonthExpensesINR = 0;

  for (const tx of transactions) {
    if (tx.type === 'income') {
      allTimeIncomeINR += tx.amountINR;
      if (isInMonthKey(tx.date, selectedMonthKey)) {
        monthIncomeINR += tx.amountINR;
      } else if (isInMonthKey(tx.date, prevMonthKey)) {
        prevMonthIncomeINR += tx.amountINR;
      }
    } else {
      allTimeExpensesINR += tx.amountINR;
      if (isInMonthKey(tx.date, selectedMonthKey)) {
        monthExpensesINR += tx.amountINR;
      } else if (isInMonthKey(tx.date, prevMonthKey)) {
        prevMonthExpensesINR += tx.amountINR;
      }
    }
  }

  const availableBalanceINR = allTimeIncomeINR - allTimeExpensesINR;
  const monthNetINR = monthIncomeINR - monthExpensesINR;
  const prevMonthNetINR = prevMonthIncomeINR - prevMonthExpensesINR;
  const hasPrevMonthData = prevMonthIncomeINR > 0 || prevMonthExpensesINR > 0;

  const expenseChangePercent =
    prevMonthExpensesINR > 0
      ? ((monthExpensesINR - prevMonthExpensesINR) / prevMonthExpensesINR) * 100
      : null;

  const netChangePercent =
    hasPrevMonthData && Math.abs(prevMonthNetINR) > 0
      ? ((monthNetINR - prevMonthNetINR) / Math.abs(prevMonthNetINR)) * 100
      : null;

  return {
    availableBalanceINR,
    monthIncomeINR,
    monthExpensesINR,
    monthNetINR,
    prevMonthIncomeINR,
    prevMonthExpensesINR,
    prevMonthNetINR,
    hasPrevMonthData,
    expenseChangePercent,
    netChangePercent,
  };
}

export function getRecentTransactions(
  transactions: Transaction[],
  limit: number = 5
): Transaction[] {
  if (limit <= 0) return [];
  return [...transactions]
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt - a.createdAt;
    })
    .slice(0, limit);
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

export interface BudgetDashboardInsights {
  totalUtilizationPercent: number;
  remainingBudgetINR: number;
  highestSpendingCategory: {
    category: CategoryName;
    spentINR: number;
  } | null;
  lowestRemainingCategory: {
    category: CategoryName;
    remainingINR: number;
    limitINR: number;
    usagePercent: number;
  } | null;
  approachingCount: number;
  exceededCount: number;
  approachingCategories: CategoryName[];
  exceededCategories: CategoryName[];
  activeBudgetCount: number;
}

export function calculateBudgetDashboardInsights(
  transactions: Transaction[],
  monthlyBudgetINR: number,
  expensesMonthINR: number,
  categoryBudgetProgress: CategoryBudgetProgress[],
  monthKey: string
): BudgetDashboardInsights {
  const totalUtilizationPercent =
    monthlyBudgetINR > 0 ? (expensesMonthINR / monthlyBudgetINR) * 100 : 0;
  const remainingBudgetINR =
    monthlyBudgetINR > 0 ? monthlyBudgetINR - expensesMonthINR : 0;

  // Highest spending category across all expenses in this month
  const spentMap = new Map<CategoryName, number>();
  for (const tx of transactions) {
    if (tx.type === 'expense' && isInMonthKey(tx.date, monthKey)) {
      spentMap.set(tx.category, (spentMap.get(tx.category) ?? 0) + tx.amountINR);
    }
  }

  let highestSpendingCategory: { category: CategoryName; spentINR: number } | null = null;
  for (const [cat, spent] of spentMap.entries()) {
    if (!highestSpendingCategory || spent > highestSpendingCategory.spentINR) {
      highestSpendingCategory = { category: cat, spentINR: spent };
    }
  }

  // Lowest remaining budget category among categories with set limits
  let lowestRemainingCategory: {
    category: CategoryName;
    remainingINR: number;
    limitINR: number;
    usagePercent: number;
  } | null = null;

  const approachingCategories: CategoryName[] = [];
  const exceededCategories: CategoryName[] = [];

  for (const item of categoryBudgetProgress) {
    if (item.alertLevel === 'warning') {
      approachingCategories.push(item.category);
    } else if (item.alertLevel === 'exceeded') {
      exceededCategories.push(item.category);
    }

    if (!lowestRemainingCategory || item.remainingINR < lowestRemainingCategory.remainingINR) {
      lowestRemainingCategory = {
        category: item.category,
        remainingINR: item.remainingINR,
        limitINR: item.limitINR,
        usagePercent: item.usagePercent,
      };
    }
  }

  return {
    totalUtilizationPercent,
    remainingBudgetINR,
    highestSpendingCategory,
    lowestRemainingCategory,
    approachingCount: approachingCategories.length,
    exceededCount: exceededCategories.length,
    approachingCategories,
    exceededCategories,
    activeBudgetCount: categoryBudgetProgress.length,
  };
}

export interface CategoryBreakdownItem {
  category: CategoryName;
  totalINR: number;
  count: number;
  percentage: number;
}

export function getCategoryBreakdownForFlow(
  transactions: Transaction[],
  flowType: TransactionType,
  timeframe: ChartTimeframe,
  referenceISO: string = formatLocalDateISO(),
  selectedMonthKey: string = referenceISO.slice(0, 7)
): { items: CategoryBreakdownItem[]; totalAmountINR: number; entryCount: number } {
  const totals = new Map<CategoryName, { totalINR: number; count: number }>();

  let totalAmountINR = 0;
  let entryCount = 0;
  for (const tx of transactions) {
    if (tx.type !== flowType) continue;
    const matchesTimeframe =
      timeframe === 'all' ||
      (timeframe === 'today' && isSameDayISO(tx.date, referenceISO)) ||
      (timeframe === 'week' && isInCurrentWeekISO(tx.date, referenceISO)) ||
      (timeframe === 'month' && isInMonthKey(tx.date, selectedMonthKey));

    if (!matchesTimeframe) continue;

    totalAmountINR += tx.amountINR;
    entryCount += 1;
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
      percentage: totalAmountINR > 0 ? (data.totalINR / totalAmountINR) * 100 : 0,
    }))
    .sort((a, b) => b.totalINR - a.totalINR);

  return { items, totalAmountINR, entryCount };
}

export function getCategoryBreakdown(
  transactions: Transaction[],
  timeframe: ChartTimeframe,
  referenceISO: string = formatLocalDateISO(),
  selectedMonthKey: string = referenceISO.slice(0, 7)
): { items: CategoryBreakdownItem[]; totalExpensesINR: number } {
  const result = getCategoryBreakdownForFlow(
    transactions,
    'expense',
    timeframe,
    referenceISO,
    selectedMonthKey
  );
  return {
    items: result.items,
    totalExpensesINR: result.totalAmountINR,
  };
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

export type AnalyticsPeriod = 'daily' | 'weekly' | 'monthly';

export interface AnalyticsBarPoint {
  key: string;
  label: string;
  fullLabel: string;
  amountINR: number;
  count: number;
  isPeak: boolean;
}

export interface AnalyticsSeriesResult {
  points: AnalyticsBarPoint[];
  peakIndex: number;
  maxAmountINR: number;
  totalINR: number;
}

export function getAnalyticsSeries(
  transactions: Transaction[],
  flowType: TransactionType,
  period: AnalyticsPeriod,
  selectedMonthKey: string
): AnalyticsSeriesResult {
  const points: AnalyticsBarPoint[] = [];

  if (period === 'daily') {
    const totalDays = getDaysInMonth(selectedMonthKey);
    const byDay = new Map<number, { amountINR: number; count: number }>();

    for (const tx of transactions) {
      if (tx.type !== flowType || !isInMonthKey(tx.date, selectedMonthKey)) continue;
      const dayNum = Number(tx.date.slice(8, 10));
      const prev = byDay.get(dayNum) ?? { amountINR: 0, count: 0 };
      byDay.set(dayNum, {
        amountINR: prev.amountINR + tx.amountINR,
        count: prev.count + 1,
      });
    }

    for (let d = 1; d <= totalDays; d++) {
      const dayStr = String(d).padStart(2, '0');
      const dateISO = `${selectedMonthKey}-${dayStr}`;
      const bucket = byDay.get(d) ?? { amountINR: 0, count: 0 };
      const parsed = parseISODateLocal(dateISO);
      points.push({
        key: dateISO,
        label: String(d),
        fullLabel: parsed.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        amountINR: bucket.amountINR,
        count: bucket.count,
        isPeak: false,
      });
    }
  } else if (period === 'weekly') {
    const totalDays = getDaysInMonth(selectedMonthKey);
    const weekRanges: Array<{ start: number; end: number; label: string }> = [
      { start: 1, end: 7, label: 'Wk 1' },
      { start: 8, end: 14, label: 'Wk 2' },
      { start: 15, end: 21, label: 'Wk 3' },
      { start: 22, end: 28, label: 'Wk 4' },
    ];
    if (totalDays > 28) {
      weekRanges.push({ start: 29, end: totalDays, label: 'Wk 5' });
    }

    const monthShort = parseISODateLocal(`${selectedMonthKey}-01`).toLocaleDateString('en-US', {
      month: 'short',
    });

    const totals = weekRanges.map(() => ({ amountINR: 0, count: 0 }));
    for (const tx of transactions) {
      if (tx.type !== flowType || !isInMonthKey(tx.date, selectedMonthKey)) continue;
      const dayNum = Number(tx.date.slice(8, 10));
      const idx = Math.min(weekRanges.length - 1, Math.floor((dayNum - 1) / 7));
      if (idx >= 0) {
        totals[idx].amountINR += tx.amountINR;
        totals[idx].count += 1;
      }
    }

    weekRanges.forEach((range, idx) => {
      points.push({
        key: `${selectedMonthKey}-w${idx + 1}`,
        label: range.label,
        fullLabel: `${monthShort} ${range.start}–${range.end}`,
        amountINR: totals[idx].amountINR,
        count: totals[idx].count,
        isPeak: false,
      });
    });
  } else {
    for (let i = 5; i >= 0; i--) {
      const mk = shiftMonthKey(selectedMonthKey, -i);
      let amountINR = 0;
      let count = 0;
      for (const tx of transactions) {
        if (tx.type !== flowType || !isInMonthKey(tx.date, mk)) continue;
        amountINR += tx.amountINR;
        count += 1;
      }
      points.push({
        key: mk,
        label: formatShortMonthLabel(mk),
        fullLabel: formatMonthLabel(mk),
        amountINR,
        count,
        isPeak: false,
      });
    }
  }

  let peakIndex = -1;
  let maxAmountINR = 0;
  let totalINR = 0;

  points.forEach((pt, idx) => {
    totalINR += pt.amountINR;
    if (pt.amountINR > maxAmountINR) {
      maxAmountINR = pt.amountINR;
      peakIndex = idx;
    }
  });

  if (peakIndex >= 0 && maxAmountINR > 0) {
    points[peakIndex].isPeak = true;
  } else {
    peakIndex = -1;
  }

  return {
    points,
    peakIndex,
    maxAmountINR,
    totalINR,
  };
}

export interface AnalyticsInsightsSummary {
  flowType: TransactionType;
  selectedMonthKey: string;
  totalAmountINR: number;
  transactionCount: number;
  prevMonthTotalINR: number;
  prevMonthCount: number;
  hasPrevMonthData: boolean;
  changePercent: number | null;
  changeDiffINR: number | null;
  topCategory: {
    category: CategoryName;
    amountINR: number;
    percentage: number;
    count: number;
  } | null;
  largestTransaction: {
    id: string;
    title: string;
    amountINR: number;
    date: string;
    category: CategoryName;
  } | null;
  averageDailyINR: number | null;
  activePeriodDays: number;
  highestDay: {
    dateISO: string;
    amountINR: number;
    count: number;
  } | null;
}

export function calculateAnalyticsInsights(
  transactions: Transaction[],
  flowType: TransactionType,
  selectedMonthKey: string,
  referenceISO: string = formatLocalDateISO()
): AnalyticsInsightsSummary {
  const prevMonthKey = shiftMonthKey(selectedMonthKey, -1);

  let totalAmountINR = 0;
  let transactionCount = 0;
  let prevMonthTotalINR = 0;
  let prevMonthCount = 0;

  const categoryTotals = new Map<CategoryName, { amountINR: number; count: number }>();
  const dayTotals = new Map<string, { amountINR: number; count: number }>();
  let largestTx: Transaction | null = null;

  for (const tx of transactions) {
    if (tx.type !== flowType) continue;

    if (isInMonthKey(tx.date, selectedMonthKey)) {
      totalAmountINR += tx.amountINR;
      transactionCount += 1;

      const catPrev = categoryTotals.get(tx.category) ?? { amountINR: 0, count: 0 };
      categoryTotals.set(tx.category, {
        amountINR: catPrev.amountINR + tx.amountINR,
        count: catPrev.count + 1,
      });

      const dayPrev = dayTotals.get(tx.date) ?? { amountINR: 0, count: 0 };
      dayTotals.set(tx.date, {
        amountINR: dayPrev.amountINR + tx.amountINR,
        count: dayPrev.count + 1,
      });

      if (!largestTx || tx.amountINR > largestTx.amountINR) {
        largestTx = tx;
      }
    } else if (isInMonthKey(tx.date, prevMonthKey)) {
      prevMonthTotalINR += tx.amountINR;
      prevMonthCount += 1;
    }
  }

  let topCategory: AnalyticsInsightsSummary['topCategory'] = null;
  for (const [category, stats] of categoryTotals.entries()) {
    if (!topCategory || stats.amountINR > topCategory.amountINR) {
      topCategory = {
        category,
        amountINR: stats.amountINR,
        percentage: totalAmountINR > 0 ? (stats.amountINR / totalAmountINR) * 100 : 0,
        count: stats.count,
      };
    }
  }

  let highestDay: AnalyticsInsightsSummary['highestDay'] = null;
  for (const [dateISO, stats] of dayTotals.entries()) {
    if (!highestDay || stats.amountINR > highestDay.amountINR) {
      highestDay = {
        dateISO,
        amountINR: stats.amountINR,
        count: stats.count,
      };
    }
  }

  const currentMonthKey = referenceISO.slice(0, 7);
  const daysInMonth = getDaysInMonth(selectedMonthKey);
  const activePeriodDays =
    selectedMonthKey === currentMonthKey
      ? Math.max(1, Math.min(daysInMonth, Number(referenceISO.slice(8, 10)) || 1))
      : daysInMonth;

  const averageDailyINR =
    transactionCount > 0 ? totalAmountINR / activePeriodDays : null;

  const hasPrevMonthData = prevMonthCount > 0 && prevMonthTotalINR > 0;
  const changePercent = hasPrevMonthData
    ? ((totalAmountINR - prevMonthTotalINR) / prevMonthTotalINR) * 100
    : null;
  const changeDiffINR = hasPrevMonthData ? totalAmountINR - prevMonthTotalINR : null;

  return {
    flowType,
    selectedMonthKey,
    totalAmountINR,
    transactionCount,
    prevMonthTotalINR,
    prevMonthCount,
    hasPrevMonthData,
    changePercent,
    changeDiffINR,
    topCategory,
    largestTransaction: largestTx
      ? {
          id: largestTx.id,
          title: largestTx.title,
          amountINR: largestTx.amountINR,
          date: largestTx.date,
          category: largestTx.category,
        }
      : null,
    averageDailyINR,
    activePeriodDays,
    highestDay,
  };
}

export function getAvailableMonthKeys(
  transactions: Transaction[],
  currentMonthKey: string,
  selectedMonthKey?: string
): string[] {
  const keys = new Set<string>([
    currentMonthKey,
    shiftMonthKey(currentMonthKey, -1),
    shiftMonthKey(currentMonthKey, -2),
  ]);
  if (selectedMonthKey) {
    keys.add(selectedMonthKey);
  }
  for (const tx of transactions) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(tx.date)) {
      keys.add(tx.date.slice(0, 7));
    }
  }
  return Array.from(keys).sort((a, b) => b.localeCompare(a));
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

export interface TransactionSummaryMetrics {
  totalIncomeINR: number;
  totalExpensesINR: number;
  netBalanceINR: number;
  filteredCount: number;
}

export function calculateTransactionSummaryMetrics(
  transactions: Transaction[]
): TransactionSummaryMetrics {
  let totalIncomeINR = 0;
  let totalExpensesINR = 0;

  for (const tx of transactions) {
    if (tx.type === 'income') {
      totalIncomeINR += tx.amountINR;
    } else {
      totalExpensesINR += tx.amountINR;
    }
  }

  return {
    totalIncomeINR,
    totalExpensesINR,
    netBalanceINR: totalIncomeINR - totalExpensesINR,
    filteredCount: transactions.length,
  };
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
          color: typeof g.color === 'string' ? g.color : '#0EA5E9',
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
      typeof obj.monthlyBudgetINR === 'number' &&
      Number.isFinite(obj.monthlyBudgetINR) &&
      obj.monthlyBudgetINR >= 0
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

export interface MonthlyInsightsPayload {
  monthKey: string;
  monthLabel: string;
  currency: CurrencyCode;
  monthlyBudget: number;
  totalExpenses: number;
  totalIncome: number;
  netCashflow: number;
  savingsRatePercent: number;
  remainingBudget: number;
  dailySafeSpend: number;
  budgetUsagePercent: number;
  categories: Array<{
    category: CategoryName;
    amount: number;
    percentage: number;
    count: number;
    budgetCap?: number;
  }>;
  topExpenses: Array<{
    title: string;
    amount: number;
    category: CategoryName;
    date: string;
    recurring: boolean;
  }>;
  recurringBillsCount: number;
  recurringBillsTotal: number;
}

export function prepareMonthlyInsightsPayload(params: {
  transactions: Transaction[];
  selectedMonthKey: string;
  monthlyBudgetINR: number;
  categoryBudgetsINR: CategoryBudgetsINR;
  currency: CurrencyCode;
}): MonthlyInsightsPayload {
  const { transactions, selectedMonthKey, monthlyBudgetINR, categoryBudgetsINR, currency } = params;
  const kpis = calculateKpis(transactions, monthlyBudgetINR, formatLocalDateISO(), selectedMonthKey);
  const monthTransactions = transactions.filter((t) => isInMonthKey(t.date, selectedMonthKey));
  const categoryBreakdown = getCategoryBreakdown(transactions, 'month', formatLocalDateISO(), selectedMonthKey);
  const recurringBills = getRecurringBills(transactions, selectedMonthKey);

  const convertedBudget = Math.round(convertFromINR(monthlyBudgetINR, currency));
  const convertedExpenses = Math.round(convertFromINR(kpis.expensesMonthINR, currency));
  const convertedIncome = Math.round(convertFromINR(kpis.incomeMonthINR, currency));
  const convertedNet = Math.round(convertFromINR(kpis.netCashflowMonthINR, currency));
  const convertedRemaining = Math.round(convertFromINR(kpis.remainingBudgetINR, currency));
  const convertedSafeDaily = Math.round(convertFromINR(kpis.dailySafeSpendINR, currency));

  const categories = categoryBreakdown.items.map((item) => {
    const rawCap = categoryBudgetsINR[item.category];
    const budgetCap = typeof rawCap === 'number' ? Math.round(convertFromINR(rawCap, currency)) : undefined;
    return {
      category: item.category,
      amount: Math.round(convertFromINR(item.totalINR, currency)),
      percentage: item.percentage,
      count: item.count,
      ...(budgetCap !== undefined ? { budgetCap } : {}),
    };
  });

  const expenseTx = monthTransactions
    .filter((t) => t.type === 'expense')
    .sort((a, b) => b.amountINR - a.amountINR)
    .slice(0, 8)
    .map((t) => ({
      title: t.title,
      amount: Math.round(convertFromINR(t.amountINR, currency)),
      category: t.category,
      date: t.date,
      recurring: Boolean(t.recurringMonthly),
    }));

  const recurringTotal = recurringBills.reduce(
    (sum, b) => sum + Math.round(convertFromINR(b.amountINR, currency)),
    0
  );

  return {
    monthKey: selectedMonthKey,
    monthLabel: formatMonthLabel(selectedMonthKey),
    currency,
    monthlyBudget: convertedBudget,
    totalExpenses: convertedExpenses,
    totalIncome: convertedIncome,
    netCashflow: convertedNet,
    savingsRatePercent: Math.round(kpis.savingsRatePercent),
    remainingBudget: convertedRemaining,
    dailySafeSpend: convertedSafeDaily,
    budgetUsagePercent: Math.round(kpis.budgetUsagePercent),
    categories,
    topExpenses: expenseTx,
    recurringBillsCount: recurringBills.length,
    recurringBillsTotal: recurringTotal,
  };
}

