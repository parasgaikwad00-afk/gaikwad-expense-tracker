import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateMonthCalendarMetrics, formatCompactCurrency } from './calendarCalculations';
import type { Transaction } from '../types/expense';

test('formatCompactCurrency formats various quantities properly', () => {
  assert.equal(formatCompactCurrency(0), '-');
  assert.equal(formatCompactCurrency(80, '$'), '$80');
  assert.equal(formatCompactCurrency(1300, '$'), '$1.3k');
  assert.equal(formatCompactCurrency(100000, '₹'), '₹1.0L');
  assert.equal(formatCompactCurrency(15000000, '₹'), '₹1.5Cr');
});

test('calculateMonthCalendarMetrics aggregates days, calculates peak day, and computes intensity levels', () => {
  const sampleTxs: Transaction[] = [
    {
      id: 'tx_1',
      title: 'Groceries',
      amountINR: 800,
      type: 'expense',
      category: 'Food & Dining',
      paymentMethod: 'Cash',
      date: '2026-12-02',
      recurringMonthly: false,
      createdAt: 1000,
    },
    {
      id: 'tx_2',
      title: 'Salary',
      amountINR: 50000,
      type: 'income',
      category: 'Income / Salary',
      paymentMethod: 'Bank Transfer',
      date: '2026-12-01',
      recurringMonthly: false,
      createdAt: 2000,
    },
    {
      id: 'tx_3',
      title: 'Laptop Repair',
      amountINR: 13000,
      type: 'expense',
      category: 'Shopping',
      paymentMethod: 'Card',
      date: '2026-12-04',
      recurringMonthly: false,
      createdAt: 3000,
    },
  ];

  const metrics = calculateMonthCalendarMetrics(sampleTxs, '2026-12', '2026-12-04');

  assert.equal(metrics.daysInMonth, 31);
  assert.equal(metrics.totalExpenseINR, 13800);
  assert.equal(metrics.totalIncomeINR, 50000);
  assert.equal(metrics.transactionCount, 3);
  assert.equal(metrics.peakSpendDay?.day, 4);
  assert.equal(metrics.peakSpendDay?.amountINR, 13000);

  // Day 4 should have intensity 4 (peak day)
  const day4 = metrics.days.find((d) => d.day === 4);
  assert.ok(day4);
  assert.equal(day4.intensityLevel, 4);
  assert.equal(day4.isPeakDay, true);
  assert.equal(day4.isToday, true);

  // Day 2 should have intensity 1 or 2
  const day2 = metrics.days.find((d) => d.day === 2);
  assert.ok(day2);
  assert.equal(day2.expenseINR, 800);

  // Day 1 should have income 50000 and 0 expense
  const day1 = metrics.days.find((d) => d.day === 1);
  assert.ok(day1);
  assert.equal(day1.incomeINR, 50000);
  assert.equal(day1.expenseINR, 0);
  assert.equal(day1.intensityLevel, 0);
});
