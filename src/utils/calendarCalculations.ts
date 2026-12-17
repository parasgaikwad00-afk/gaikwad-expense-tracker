import type { Transaction } from '../types/expense';

export interface DaySpendSummary {
  day: number;
  dateStr: string; // YYYY-MM-DD
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ...
  expenseINR: number;
  incomeINR: number;
  count: number;
  transactions: Transaction[];
  intensityLevel: 0 | 1 | 2 | 3 | 4;
  isPeakDay: boolean;
  isToday: boolean;
}

export interface MonthCalendarMetrics {
  monthKey: string; // YYYY-MM
  totalExpenseINR: number;
  totalIncomeINR: number;
  transactionCount: number;
  daysInMonth: number;
  firstDayOfWeek: number; // 0 = Sun
  dailyAverageINR: number;
  peakSpendDay: { day: number; amountINR: number } | null;
  zeroSpendDaysCount: number;
  activeSpendDaysCount: number;
  days: DaySpendSummary[];
}

export function formatCompactCurrency(amount: number, symbol: string = '₹'): string {
  if (amount <= 0) return '-';
  if (amount >= 10000000) {
    return `${symbol}${(amount / 10000000).toFixed(1)}Cr`;
  }
  if (amount >= 100000) {
    return `${symbol}${(amount / 100000).toFixed(1)}L`;
  }
  if (amount >= 1000) {
    return `${symbol}${(amount / 1000).toFixed(1)}k`.replace('.0k', 'k');
  }
  return `${symbol}${Math.round(amount)}`;
}

export function calculateMonthCalendarMetrics(
  transactions: Transaction[],
  monthKey: string, // YYYY-MM
  todayDateStr: string = new Date().toISOString().slice(0, 10)
): MonthCalendarMetrics {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = parseInt(yearStr, 10) || new Date().getFullYear();
  const monthNum = parseInt(monthStr, 10) || new Date().getMonth() + 1;
  const monthZeroIdx = monthNum - 1;

  // Number of days in the month
  const daysInMonth = new Date(year, monthZeroIdx + 1, 0).getDate();
  // First day of week (0 = Sunday, 1 = Monday, etc.)
  const firstDayOfWeek = new Date(year, monthZeroIdx, 1).getDay();

  // Group transactions by day
  const dayTxMap = new Map<number, Transaction[]>();
  for (let d = 1; d <= daysInMonth; d++) {
    dayTxMap.set(d, []);
  }

  for (const tx of transactions) {
    if (!tx || !tx.date || !tx.date.startsWith(monthKey)) continue;
    const day = parseInt(tx.date.slice(8, 10), 10);
    if (day >= 1 && day <= daysInMonth) {
      dayTxMap.get(day)?.push(tx);
    }
  }

  let totalExpenseINR = 0;
  let totalIncomeINR = 0;
  let totalTxCount = 0;
  let maxDaySpendINR = 0;
  let peakDayNumber: number | null = null;
  let zeroSpendDaysCount = 0;
  let activeSpendDaysCount = 0;

  const rawDayData: Array<{
    day: number;
    dateStr: string;
    dayOfWeek: number;
    expenseINR: number;
    incomeINR: number;
    count: number;
    transactions: Transaction[];
    isToday: boolean;
  }> = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dayDate = new Date(year, monthZeroIdx, d);
    const dayStr = `${monthKey}-${String(d).padStart(2, '0')}`;
    const txList = dayTxMap.get(d) ?? [];

    let dayExpense = 0;
    let dayIncome = 0;

    for (const t of txList) {
      if (t.type === 'expense') {
        dayExpense += t.amountINR || 0;
      } else if (t.type === 'income') {
        dayIncome += t.amountINR || 0;
      }
    }

    totalExpenseINR += dayExpense;
    totalIncomeINR += dayIncome;
    totalTxCount += txList.length;

    if (dayExpense > maxDaySpendINR) {
      maxDaySpendINR = dayExpense;
      peakDayNumber = d;
    }

    if (dayExpense === 0) {
      zeroSpendDaysCount++;
    } else {
      activeSpendDaysCount++;
    }

    rawDayData.push({
      day: d,
      dateStr: dayStr,
      dayOfWeek: dayDate.getDay(),
      expenseINR: dayExpense,
      incomeINR: dayIncome,
      count: txList.length,
      transactions: txList.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
      isToday: dayStr === todayDateStr,
    });
  }

  const dailyAverageINR = activeSpendDaysCount > 0 ? totalExpenseINR / activeSpendDaysCount : 0;

  // Compute intensity level 0..4
  const days: DaySpendSummary[] = rawDayData.map((d) => {
    let intensityLevel: 0 | 1 | 2 | 3 | 4 = 0;
    if (d.expenseINR <= 0) {
      intensityLevel = 0;
    } else if (d.expenseINR >= maxDaySpendINR && maxDaySpendINR > 0) {
      intensityLevel = 4; // Peak day highlight
    } else if (dailyAverageINR > 0 && d.expenseINR > dailyAverageINR * 1.4) {
      intensityLevel = 3;
    } else if (dailyAverageINR > 0 && d.expenseINR > dailyAverageINR * 0.7) {
      intensityLevel = 2;
    } else {
      intensityLevel = 1;
    }

    return {
      ...d,
      intensityLevel,
      isPeakDay: d.day === peakDayNumber && d.expenseINR > 0,
    };
  });

  return {
    monthKey,
    totalExpenseINR,
    totalIncomeINR,
    transactionCount: totalTxCount,
    daysInMonth,
    firstDayOfWeek,
    dailyAverageINR: Math.round(dailyAverageINR),
    peakSpendDay:
      peakDayNumber && maxDaySpendINR > 0
        ? { day: peakDayNumber, amountINR: maxDaySpendINR }
        : null,
    zeroSpendDaysCount,
    activeSpendDaysCount,
    days,
  };
}
