import React from 'react';
import { Calendar, CalendarDays, ListOrdered, TrendingUp, Wallet } from 'lucide-react';
import type { CurrencyCode } from '../types/expense';
import { formatShortMonthLabel, type KpiSummary } from '../utils/calculations';
import { formatCurrency } from '../utils/currency';

interface KpiGridProps {
  kpis: KpiSummary;
  currency: CurrencyCode;
  selectedMonthKey: string;
  isCurrentMonth: boolean;
}

export const KpiGrid: React.FC<KpiGridProps> = ({
  kpis,
  currency,
  selectedMonthKey,
  isCurrentMonth,
}) => {
  const isOverBudget = kpis.remainingBudgetINR < 0;
  const shortMonth = formatShortMonthLabel(selectedMonthKey);

  return (
    <section aria-label="Spending summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {/* 1. Expenses Today */}
      <article className="soft-card border border-slate-200/70 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Expenses Today
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-500 dark:bg-rose-950/50 dark:text-rose-400">
            <Calendar className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums sensitive-amount dark:text-slate-100">
          {formatCurrency(kpis.expensesTodayINR, currency)}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          Daily spend logged today
        </p>
      </article>

      {/* 2. This Week */}
      <article className="soft-card border border-slate-200/70 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            This Week
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-500 dark:bg-sky-950/50 dark:text-sky-400">
            <CalendarDays className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums sensitive-amount dark:text-slate-100">
          {formatCurrency(kpis.expensesWeekINR, currency)}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          Monday through Sunday
        </p>
      </article>

      {/* 3. Selected Month + Monthly Income */}
      <article className="soft-card border border-slate-200/70 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {isCurrentMonth ? 'This Month' : `${shortMonth} Spend`}
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-500 dark:bg-violet-950/50 dark:text-violet-400">
            <TrendingUp className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums sensitive-amount dark:text-slate-100">
          {formatCurrency(kpis.expensesMonthINR, currency)}
        </p>
        <p className="mt-1.5 text-xs font-medium text-emerald-600 tabular-nums sensitive-amount dark:text-emerald-400">
          Income: +{formatCurrency(kpis.incomeMonthINR, currency)}
        </p>
      </article>

      {/* 4. Remaining Monthly Budget + Daily Safe Spend */}
      <article className="soft-card border border-slate-200/70 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Remaining Budget
          </span>
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              isOverBudget
                ? 'bg-rose-50 text-rose-500 dark:bg-rose-950/50 dark:text-rose-400'
                : 'bg-emerald-50 text-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-400'
            }`}
          >
            <Wallet className="h-4 w-4" />
          </span>
        </div>
        <p
          className={`mt-3 font-display text-2xl font-bold tracking-tight tabular-nums sensitive-amount ${
            isOverBudget
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-slate-900 dark:text-slate-100'
          }`}
        >
          {formatCurrency(kpis.remainingBudgetINR, currency)}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 tabular-nums sensitive-amount dark:text-slate-400">
          {isCurrentMonth
            ? `Safe daily: ${formatCurrency(kpis.dailySafeSpendINR, currency)}/day`
            : `For ${shortMonth}`}
        </p>
      </article>

      {/* 5. Total Transactions + Average Expense */}
      <article className="soft-card border border-slate-200/70 bg-white p-5 sm:col-span-2 lg:col-span-1 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {isCurrentMonth ? 'Total Transactions' : `${shortMonth} Entries`}
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <ListOrdered className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
          {isCurrentMonth ? kpis.totalTransactions : kpis.monthTransactionsCount}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 tabular-nums sensitive-amount dark:text-slate-400">
          Avg expense: {formatCurrency(kpis.averageExpenseINR, currency)}
        </p>
      </article>
    </section>
  );
};
