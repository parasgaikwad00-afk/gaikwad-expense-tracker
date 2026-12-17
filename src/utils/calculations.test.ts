import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAnalyticsInsights,
  calculateBudgetDashboardInsights,
  calculateDashboardBalanceSummary,
  calculateKpis,
  calculateTransactionSummaryMetrics,
  deduplicateTransactions,
  filterAndSortTransactions,
  formatDateGroupHeading,
  formatLocalDateISO,
  getAnalyticsSeries,
  getAvailableMonthKeys,
  getBudgetAlertLevel,
  getCategoryBreakdown,
  getCategoryBreakdownForFlow,
  getCategoryBudgetProgress,
  getDailySpendSeries,
  getMonthlyCashflowSeries,
  getRecentTransactions,
  getRecurringBills,
  parseBackupJson,
  prepareMonthlyInsightsPayload,
  shiftMonthKey,
  transactionsToCsv,
} from './calculations';
import { convertFromINR, convertToINR, formatCurrency } from './currency';
import { buildTransactionsFromCsv, guessCsvMapping, normalizeCsvDate, parseCsvText } from './csvImport';
import { isValidReceiptDataUrl } from './imageCompress';
import { buildMonthlyReportData, formatPdfAmount } from './pdfReport';
import { generatePinSalt, hashPin, isValidPinFormat, verifyPin } from './pinLock';
import type { Transaction } from '../types/expense';

const SAFE_PNG_DATA_URL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

const SAMPLE_TXS: Transaction[] = [
  {
    id: '1',
    title: 'Morning Chai',
    amountINR: 50,
    type: 'expense',
    category: 'Food & Dining',
    paymentMethod: 'Digital Wallet / UPI',
    date: '2026-12-13',
    recurringMonthly: false,
    notes: 'Station stall',
    createdAt: 1000,
  },
  {
    id: '2',
    title: 'Broadband',
    amountINR: 1000,
    type: 'expense',
    category: 'Bills & Utilities',
    paymentMethod: 'Card',
    date: '2026-12-10',
    recurringMonthly: true,
    taxDeductible: true,
    notes: 'Monthly plan',
    receiptImage: SAFE_PNG_DATA_URL,
    createdAt: 900,
  },
  {
    id: '3',
    title: 'Metro Pass',
    amountINR: 500,
    type: 'expense',
    category: 'Transport',
    paymentMethod: 'Cash',
    date: '2026-12-02',
    recurringMonthly: false,
    reimbursable: true,
    createdAt: 800,
  },
  {
    id: '4',
    title: 'Salary',
    amountINR: 50000,
    type: 'income',
    category: 'Income / Salary',
    paymentMethod: 'Bank Transfer',
    date: '2026-12-01',
    recurringMonthly: false,
    createdAt: 700,
  },
  {
    id: '5',
    title: 'Nov Groceries',
    amountINR: 2400,
    type: 'expense',
    category: 'Food & Dining',
    paymentMethod: 'Card',
    date: '2026-11-15',
    recurringMonthly: false,
    createdAt: 600,
  },
];

test('calculateKpis computes today, week, selected month, net cashflow, and safe spend accurately', () => {
  const kpis = calculateKpis(SAMPLE_TXS, 10000, '2026-12-13', '2026-12');
  assert.equal(kpis.expensesTodayINR, 50);
  assert.equal(kpis.expensesWeekINR, 1050);
  assert.equal(kpis.expensesMonthINR, 1550);
  assert.equal(kpis.incomeMonthINR, 50000);
  assert.equal(kpis.netCashflowMonthINR, 48450);
  assert.equal(kpis.remainingBudgetINR, 8450);
  assert.equal(kpis.totalTransactions, 5);
  assert.equal(kpis.monthTransactionsCount, 4);
  assert.ok(Math.abs(kpis.averageExpenseINR - 1550 / 3) < 0.01);

  const novKpis = calculateKpis(SAMPLE_TXS, 10000, '2026-12-13', '2026-11');
  assert.equal(novKpis.expensesMonthINR, 2400);
  assert.equal(novKpis.incomeMonthINR, 0);
  assert.equal(novKpis.netCashflowMonthINR, -2400);
});

test('getBudgetAlertLevel and getCategoryBudgetProgress detect thresholds accurately', () => {
  assert.equal(getBudgetAlertLevel(79.9), 'normal');
  assert.equal(getBudgetAlertLevel(80), 'warning');
  assert.equal(getBudgetAlertLevel(100), 'exceeded');

  const catBudgets = getCategoryBudgetProgress(
    SAMPLE_TXS,
    { 'Food & Dining': 50, 'Bills & Utilities': 1200 },
    '2026-12'
  );
  assert.equal(catBudgets.length, 2);
  assert.equal(catBudgets[0].category, 'Food & Dining');
  assert.equal(catBudgets[0].alertLevel, 'exceeded');
  assert.equal(catBudgets[1].category, 'Bills & Utilities');
  assert.equal(catBudgets[1].alertLevel, 'warning');
});

test('getDailySpendSeries and getMonthlyCashflowSeries compute chart series cleanly', () => {
  const daily = getDailySpendSeries(SAMPLE_TXS, '2026-12');
  assert.equal(daily.length, 31);
  assert.equal(daily[12].expenseINR, 50); // Dec 13
  assert.equal(daily[9].expenseINR, 1000); // Dec 10

  const monthly = getMonthlyCashflowSeries(SAMPLE_TXS, '2026-12', 3);
  assert.equal(monthly.length, 3);
  assert.equal(monthly[1].monthKey, '2026-11');
  assert.equal(monthly[1].expenseINR, 2400);
  assert.equal(monthly[2].monthKey, '2026-12');
  assert.equal(monthly[2].incomeINR, 50000);
  assert.equal(shiftMonthKey('2026-01', -1), '2025-12');
});

test('getCategoryBreakdown excludes income and sorts categories descending', () => {
  const breakdown = getCategoryBreakdown(SAMPLE_TXS, 'month', '2026-12-13', '2026-12');
  assert.equal(breakdown.totalExpensesINR, 1550);
  assert.equal(breakdown.items.length, 3);
  assert.equal(breakdown.items[0].category, 'Bills & Utilities');
});

test('getRecurringBills identifies recurring expense templates and month status', () => {
  const bills = getRecurringBills(SAMPLE_TXS, '2026-12');
  assert.equal(bills.length, 1);
  assert.equal(bills[0].title, 'Broadband');
  assert.equal(bills[0].loggedThisMonth, true);
});

test('filterAndSortTransactions handles search, tax/reimbursable/receipt tagFilter, and sort', () => {
  const base = {
    search: '',
    category: 'All' as const,
    paymentMethod: 'All' as const,
    dateFrom: '',
    dateTo: '',
    sortBy: 'newest' as const,
    tagFilter: 'all' as const,
  };

  const bySearch = filterAndSortTransactions(SAMPLE_TXS, { ...base, search: 'chai' });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].id, '1');

  const byTax = filterAndSortTransactions(SAMPLE_TXS, { ...base, tagFilter: 'taxDeductible' });
  assert.equal(byTax.length, 1);
  assert.equal(byTax[0].id, '2');

  const byReimb = filterAndSortTransactions(SAMPLE_TXS, { ...base, tagFilter: 'reimbursable' });
  assert.equal(byReimb.length, 1);
  assert.equal(byReimb[0].id, '3');

  const byReceipt = filterAndSortTransactions(SAMPLE_TXS, { ...base, tagFilter: 'hasReceipt' });
  assert.equal(byReceipt.length, 1);
  assert.equal(byReceipt[0].id, '2');
});

test('currency conversion and formatting scales values cleanly', () => {
  assert.equal(convertFromINR(1000, 'INR'), 1000);
  assert.equal(convertFromINR(1000, 'USD'), 12);
  assert.ok(Math.abs(convertToINR(12, 'USD') - 1000) < 0.01);
  assert.ok(formatCurrency(1000, 'INR').includes('1,000'));
  assert.ok(formatCurrency(1000, 'USD').includes('$12'));
});

test('CSV import parser, mapping, and duplicate detection work reliably', () => {
  const csv = 'Date,Description,Amount,Payment\n2026-12-13,"Morning Chai",50,UPI\n2026-12-13,"Metro Ride",60,Cash';
  const parsed = parseCsvText(csv);
  assert.equal(parsed.headers.length, 4);
  assert.equal(parsed.rows.length, 2);

  const mapping = guessCsvMapping(parsed.headers);
  const built = buildTransactionsFromCsv(parsed.rows, mapping, 'INR');
  assert.equal(built.length, 2);
  assert.equal(built[0].title, 'Morning Chai');

  const dedup = deduplicateTransactions(built, SAMPLE_TXS);
  assert.equal(dedup.duplicateCount, 1);
  assert.equal(dedup.unique.length, 1);
  assert.equal(dedup.unique[0].title, 'Metro Ride');
});

test('isValidReceiptDataUrl strictly permits safe raster images and blocks SVGs/URIs', () => {
  assert.equal(isValidReceiptDataUrl(SAFE_PNG_DATA_URL), true);
  assert.equal(isValidReceiptDataUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isValidReceiptDataUrl('javascript:alert(1)'), false);
  assert.equal(isValidReceiptDataUrl('https://example.com/a.png'), false);
});

test('buildMonthlyReportData summarizes tax-deductible, reimbursable, and categories cleanly', () => {
  const report = buildMonthlyReportData({
    transactions: SAMPLE_TXS,
    selectedMonthKey: '2026-12',
    monthlyBudgetINR: 10000,
    currency: 'INR',
    trackerName: 'Gaikwad Tracker',
    generatedDate: '2026-12-13',
  });
  assert.equal(report.summary.totalIncomeINR, 50000);
  assert.equal(report.summary.totalExpenseINR, 1550);
  assert.equal(report.summary.taxDeductibleTotalINR, 1000);
  assert.equal(report.summary.reimbursableTotalINR, 500);
  assert.equal(report.transactionRows.length, 4);
  assert.equal(formatPdfAmount(1550, 'INR'), 'INR 1,550');
});

test('PIN hashing and verification validate 4-digit PINs with SHA-256 salt', async () => {
  assert.equal(isValidPinFormat('1234'), true);
  assert.equal(isValidPinFormat('123'), false);
  assert.equal(isValidPinFormat('abcd'), false);

  const salt = generatePinSalt();
  assert.ok(/^[a-f0-9]{32}$/.test(salt));
  const hash = await hashPin('2468', salt);
  assert.ok(/^[a-f0-9]{64}$/.test(hash));
  assert.equal(await verifyPin('2468', salt, hash), true);
  assert.equal(await verifyPin('1111', salt, hash), false);
});

test('transactionsToCsv and parseBackupJson round-trip safely including tags, receipts, and privacyMode', () => {
  const csv = transactionsToCsv(SAMPLE_TXS, 'INR');
  assert.ok(csv.includes('Morning Chai'));
  assert.ok(csv.includes('Tax-Deductible'));
  assert.ok(csv.includes('Reimbursable'));

  const backupWithUnsafeReceipt = SAMPLE_TXS.map((tx, idx) =>
    idx === 0 ? { ...tx, receiptImage: 'data:image/svg+xml;base64,PHN2Zz4=' } : tx
  );

  const backupStr = JSON.stringify({
    trackerName: 'My Ledger',
    theme: 'dark',
    currency: 'USD',
    monthlyBudgetINR: 30000,
    categoryBudgetsINR: { 'Food & Dining': 5000 },
    savingsGoals: [{ id: 'g1', name: 'Trip', targetINR: 10000, savedINR: 2500, color: '#8B5CF6' }],
    transactions: backupWithUnsafeReceipt,
    shortcuts: [{ id: 's1', label: 'Tea', amountINR: 25, category: 'Food & Dining', paymentMethod: 'Cash' }],
    privacyMode: true,
  });
  const parsed = parseBackupJson(backupStr);
  assert.equal(parsed.trackerName, 'My Ledger');
  assert.equal(parsed.privacyMode, true);
  assert.equal(parsed.transactions[0].receiptImage, undefined);
  assert.equal(parsed.transactions[1].receiptImage, SAFE_PNG_DATA_URL);
  assert.equal(parsed.transactions[1].taxDeductible, true);
  assert.equal(parsed.transactions[2].reimbursable, true);
});

test('prepareMonthlyInsightsPayload accurately aggregates budget, categories, and top expenses for Gemini', () => {
  const payload = prepareMonthlyInsightsPayload({
    transactions: SAMPLE_TXS,
    selectedMonthKey: '2026-12',
    monthlyBudgetINR: 10000,
    categoryBudgetsINR: { 'Food & Dining': 2000 },
    currency: 'INR',
  });

  assert.equal(payload.monthKey, '2026-12');
  assert.equal(payload.monthlyBudget, 10000);
  assert.equal(payload.totalExpenses, 1550);
  assert.equal(payload.totalIncome, 50000);
  assert.equal(payload.netCashflow, 48450);
  assert.ok(payload.categories.length > 0);
  assert.ok(payload.topExpenses.length > 0);
  assert.equal(payload.topExpenses[0].title, 'Broadband');
  assert.equal(payload.topExpenses[0].recurring, true);
});

test('calculateDashboardBalanceSummary computes available balance and previous-month change accurately', () => {
  const decSummary = calculateDashboardBalanceSummary(SAMPLE_TXS, '2026-12');
  assert.equal(decSummary.availableBalanceINR, 50000 - (50 + 1000 + 500 + 2400));
  assert.equal(decSummary.monthIncomeINR, 50000);
  assert.equal(decSummary.monthExpensesINR, 1550);
  assert.equal(decSummary.hasPrevMonthData, true);
  assert.ok(decSummary.expenseChangePercent !== null);
  assert.ok(Math.abs(decSummary.expenseChangePercent! - ((1550 - 2400) / 2400) * 100) < 0.01);
  assert.ok(decSummary.netChangePercent !== null);

  const octSummary = calculateDashboardBalanceSummary(SAMPLE_TXS, '2026-10');
  assert.equal(octSummary.hasPrevMonthData, false);
  assert.equal(octSummary.expenseChangePercent, null);
  assert.equal(octSummary.netChangePercent, null);
});

test('getRecentTransactions returns latest entries sorted by date then createdAt', () => {
  const recent = getRecentTransactions(SAMPLE_TXS, 3);
  assert.equal(recent.length, 3);
  assert.deepEqual(
    recent.map((tx) => tx.id),
    ['1', '2', '3']
  );
  assert.equal(getRecentTransactions(SAMPLE_TXS, 0).length, 0);
});

test('zero monthlyBudgetINR yields clean zero percentage and round-trips through parseBackupJson', () => {
  const zeroBudgetKpis = calculateKpis(SAMPLE_TXS, 0, '2026-12-13', '2026-12');
  assert.equal(zeroBudgetKpis.budgetUsagePercent, 0);
  assert.equal(zeroBudgetKpis.remainingBudgetINR, 0);
  assert.equal(zeroBudgetKpis.dailySafeSpendINR, 0);

  const parsed = parseBackupJson(
    JSON.stringify({
      monthlyBudgetINR: 0,
      transactions: SAMPLE_TXS,
    })
  );
  assert.equal(parsed.monthlyBudgetINR, 0);
});

test('getCategoryBreakdownForFlow supports both expense and income flows with accurate percentages', () => {
  const expenseBreak = getCategoryBreakdownForFlow(SAMPLE_TXS, 'expense', 'month', '2026-12-13', '2026-12');
  assert.equal(expenseBreak.totalAmountINR, 1550);
  assert.equal(expenseBreak.entryCount, 3);
  const pctSum = expenseBreak.items.reduce((s, i) => s + i.percentage, 0);
  assert.ok(Math.abs(pctSum - 100) < 0.01);

  const incomeBreak = getCategoryBreakdownForFlow(SAMPLE_TXS, 'income', 'month', '2026-12-13', '2026-12');
  assert.equal(incomeBreak.totalAmountINR, 50000);
  assert.equal(incomeBreak.entryCount, 1);
  assert.equal(incomeBreak.items[0].category, 'Income / Salary');
  assert.equal(incomeBreak.items[0].percentage, 100);
});

test('getAnalyticsSeries computes daily, weekly, and monthly bars with accurate peak detection', () => {
  const daily = getAnalyticsSeries(SAMPLE_TXS, 'expense', 'daily', '2026-12');
  assert.equal(daily.points.length, 31);
  assert.equal(daily.totalINR, 1550);
  assert.equal(daily.peakIndex, 9); // Dec 10 (Broadband 1000)
  assert.equal(daily.points[9].isPeak, true);
  assert.equal(daily.points[9].amountINR, 1000);

  const weekly = getAnalyticsSeries(SAMPLE_TXS, 'expense', 'weekly', '2026-12');
  assert.equal(weekly.points.length, 5);
  assert.equal(weekly.totalINR, 1550);
  assert.equal(weekly.points[0].amountINR, 500); // Dec 2 -> Wk 1
  assert.equal(weekly.points[1].amountINR, 1050); // Dec 10 + Dec 13 -> Wk 2
  assert.equal(weekly.peakIndex, 1);
  assert.equal(weekly.points[1].isPeak, true);

  const monthlyIncome = getAnalyticsSeries(SAMPLE_TXS, 'income', 'monthly', '2026-12');
  assert.equal(monthlyIncome.points.length, 6);
  assert.equal(monthlyIncome.peakIndex, 5);
  assert.equal(monthlyIncome.points[5].amountINR, 50000);
});

test('calculateAnalyticsInsights computes real insights and avoids inventing metrics when data is missing', () => {
  const decExpense = calculateAnalyticsInsights(SAMPLE_TXS, 'expense', '2026-12', '2026-12-13');
  assert.equal(decExpense.totalAmountINR, 1550);
  assert.equal(decExpense.transactionCount, 3);
  assert.equal(decExpense.topCategory?.category, 'Bills & Utilities');
  assert.equal(decExpense.largestTransaction?.title, 'Broadband');
  assert.equal(decExpense.highestDay?.dateISO, '2026-12-10');
  assert.equal(decExpense.highestDay?.amountINR, 1000);
  assert.equal(decExpense.activePeriodDays, 13);
  assert.ok(decExpense.averageDailyINR !== null && Math.abs(decExpense.averageDailyINR - 1550 / 13) < 0.01);
  assert.equal(decExpense.hasPrevMonthData, true);
  assert.ok(decExpense.changePercent !== null && Math.abs(decExpense.changePercent - ((1550 - 2400) / 2400) * 100) < 0.01);

  const octEmpty = calculateAnalyticsInsights(SAMPLE_TXS, 'expense', '2026-10', '2026-12-13');
  assert.equal(octEmpty.transactionCount, 0);
  assert.equal(octEmpty.topCategory, null);
  assert.equal(octEmpty.largestTransaction, null);
  assert.equal(octEmpty.highestDay, null);
  assert.equal(octEmpty.averageDailyINR, null);
  assert.equal(octEmpty.hasPrevMonthData, false);
  assert.equal(octEmpty.changePercent, null);
});

test('getAvailableMonthKeys returns descending unique month keys including current and transaction months', () => {
  const keys = getAvailableMonthKeys(SAMPLE_TXS, '2026-12');
  assert.deepEqual(keys, ['2026-12', '2026-11', '2026-10']);
});

test('calculateTransactionSummaryMetrics computes income, expenses, and net balance correctly', () => {
  const metrics = calculateTransactionSummaryMetrics(SAMPLE_TXS);
  assert.equal(metrics.totalIncomeINR, 50000);
  assert.equal(metrics.totalExpensesINR, 50 + 1000 + 500 + 2400);
  assert.equal(metrics.netBalanceINR, 50000 - 3950);
  assert.equal(metrics.filteredCount, 5);
});

test('calculateBudgetDashboardInsights computes utilization, top category, tightest budget, and alerts', () => {
  const progress = getCategoryBudgetProgress(
    SAMPLE_TXS,
    { 'Food & Dining': 1000, 'Bills & Utilities': 800 },
    '2026-12'
  );
  // Food & Dining has 50 spent of 1000 => 5% (normal)
  // Bills & Utilities has 1000 spent of 800 => 125% (exceeded)
  const insights = calculateBudgetDashboardInsights(SAMPLE_TXS, 2000, 1550, progress, '2026-12');

  assert.equal(insights.totalUtilizationPercent, (1550 / 2000) * 100);
  assert.equal(insights.remainingBudgetINR, 450);
  assert.equal(insights.highestSpendingCategory?.category, 'Bills & Utilities');
  assert.equal(insights.highestSpendingCategory?.spentINR, 1000);
  assert.equal(insights.lowestRemainingCategory?.category, 'Bills & Utilities');
  assert.equal(insights.lowestRemainingCategory?.remainingINR, -200);
  assert.equal(insights.exceededCount, 1);
  assert.deepEqual(insights.exceededCategories, ['Bills & Utilities']);
  assert.equal(insights.approachingCount, 0);
  assert.equal(insights.activeBudgetCount, 2);
});

test('formatDateGroupHeading groups Today, Yesterday, and earlier dates in local calendar time', () => {
  assert.equal(formatDateGroupHeading('2026-12-15', '2026-12-15'), 'Today');
  assert.equal(formatDateGroupHeading('2026-12-14', '2026-12-15'), 'Yesterday');
  assert.equal(formatDateGroupHeading('2026-12-01', '2026-12-15'), 'Dec 1, 2026');
  assert.equal(formatDateGroupHeading('2025-12-31', '2026-01-01'), 'Yesterday');
});

test('normalizeCsvDate and buildTransactionsFromCsv handle slash dates and accounting negatives', () => {
  assert.equal(normalizeCsvDate('2026-12-15'), '2026-12-15');
  assert.equal(normalizeCsvDate('15/12/2026'), '2026-12-15');
  assert.equal(normalizeCsvDate('12/25/2026'), '2026-12-25');
  assert.equal(normalizeCsvDate('not-a-date'), formatLocalDateISO());

  const csv = 'Date,Title,Amount\n15/12/2026,"Coffee Shop","(120.50)"\n2026-12-14,"Refund Credit","+500"';
  const parsed = parseCsvText(csv);
  const map = guessCsvMapping(parsed.headers);
  const txs = buildTransactionsFromCsv(parsed.rows, map, 'INR');
  assert.equal(txs.length, 2);
  assert.equal(txs[0].date, '2026-12-15');
  assert.equal(txs[0].amountINR, 120.5);
  assert.equal(txs[0].type, 'expense');
  assert.equal(txs[1].amountINR, 500);
});

test('parseBackupJson rejects malformed JSON, missing arrays, and strips malformed entries', () => {
  assert.throws(() => parseBackupJson('{bad json'), /Invalid JSON/);
  assert.throws(() => parseBackupJson('{}'), /missing a transactions list/);

  const mixed = parseBackupJson(
    JSON.stringify({
      transactions: [
        { id: 'bad1', title: 'Zero', amountINR: 0, type: 'expense' },
        { id: 'bad2', title: '   ', amountINR: 100, type: 'expense' },
        { id: 'ok1', title: 'Valid Meal', amountINR: 250, type: 'expense', date: '2026-12-15' },
      ],
    })
  );
  assert.equal(mixed.transactions.length, 1);
  assert.equal(mixed.transactions[0].title, 'Valid Meal');
});

test('getRecurringBills tracks loggedThisMonth per selected month and formatPdfAmount formats currencies', () => {
  const janBills = getRecurringBills(SAMPLE_TXS, '2027-01');
  assert.equal(janBills.length, 1);
  assert.equal(janBills[0].loggedThisMonth, false);

  assert.equal(formatPdfAmount(1000, 'USD'), 'USD 12');
  assert.equal(formatPdfAmount(-500, 'INR'), '-INR 500');
});
