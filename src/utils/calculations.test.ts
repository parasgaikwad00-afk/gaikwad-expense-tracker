import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateKpis,
  deduplicateTransactions,
  filterAndSortTransactions,
  getBudgetAlertLevel,
  getCategoryBreakdown,
  getCategoryBudgetProgress,
  getDailySpendSeries,
  getMonthlyCashflowSeries,
  getRecurringBills,
  parseBackupJson,
  shiftMonthKey,
  transactionsToCsv,
} from './calculations';
import { convertFromINR, convertToINR, formatCurrency } from './currency';
import { buildTransactionsFromCsv, guessCsvMapping, parseCsvText } from './csvImport';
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
