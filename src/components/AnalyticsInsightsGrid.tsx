import React from 'react';
import {
  Activity,
  Award,
  CalendarClock,
  Flame,
  Minus,
  Plus,
  Receipt,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { CurrencyCode } from '../types/expense';
import {
  formatMonthLabel,
  formatShortMonthLabel,
  parseISODateLocal,
  shiftMonthKey,
  type AnalyticsInsightsSummary,
} from '../utils/calculations';
import { formatCurrency } from '../utils/currency';

interface AnalyticsInsightsGridProps {
  insights: AnalyticsInsightsSummary;
  currency: CurrencyCode;
  onAddEntry: () => void;
}

function formatReadableDate(isoDate: string): string {
  return parseISODateLocal(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const AnalyticsInsightsGrid: React.FC<AnalyticsInsightsGridProps> = ({
  insights,
  currency,
  onAddEntry,
}) => {
  const isExpense = insights.flowType === 'expense';
  const monthLabel = formatMonthLabel(insights.selectedMonthKey);
  const prevMonthShort = formatShortMonthLabel(
    shiftMonthKey(insights.selectedMonthKey, -1)
  );

  const hasData = insights.transactionCount > 0;

  return (
    <section
      aria-label="Data-driven financial insights"
      className="fintech-card p-5 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            Financial Insights
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
            Calculated directly from your recorded {monthLabel}{' '}
            {isExpense ? 'expenses' : 'income'}
          </p>
        </div>
      </div>

      {!hasData ? (
        <div
          data-testid="analytics-insights-empty"
          className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C6E4CE] bg-[#F4FAF5] px-4 py-10 text-center dark:border-emerald-800/70 dark:bg-emerald-950/30"
        >
          <Activity className="h-8 w-8 text-[#075B46]/45 dark:text-emerald-400/50" />
          <p className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            Not enough {isExpense ? 'expense' : 'income'} data for {monthLabel}
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
            Insights such as highest category, largest transaction, daily average, and peak day appear once transactions are logged for this month.
          </p>
          <button
            type="button"
            onClick={onAddEntry}
            className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#075B46] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#063D32]"
          >
            <Plus className="h-4 w-4" />
            <span>{isExpense ? 'Add Expense' : 'Add Income'}</span>
          </button>
        </div>
      ) : (
        <div
          data-testid="analytics-insights-grid"
          className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {/* 1. Highest Spending / Income Category */}
          {insights.topCategory && (
            <div className="rounded-2xl bg-[#F4FAF5] p-4 dark:bg-emerald-950/35">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#075B46] dark:text-[#C8F55A]">
                <Award className="h-4 w-4 shrink-0" />
                <span>
                  {isExpense ? 'Highest Spending Category' : 'Top Income Category'}
                </span>
              </div>
              <p className="mt-2 truncate font-display text-base font-bold text-slate-900 dark:text-slate-100">
                {insights.topCategory.category}
              </p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums dark:text-slate-300">
                <strong className="font-bold text-slate-900 sensitive-amount dark:text-white">
                  {formatCurrency(insights.topCategory.amountINR, currency)}
                </strong>{' '}
                · {insights.topCategory.percentage.toFixed(1)}% of total (
                {insights.topCategory.count}{' '}
                {insights.topCategory.count === 1 ? 'entry' : 'entries'})
              </p>
            </div>
          )}

          {/* 2. Most Expensive Transaction / Largest Income */}
          {insights.largestTransaction && (
            <div className="rounded-2xl bg-[#F4FAF5] p-4 dark:bg-emerald-950/35">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#075B46] dark:text-[#C8F55A]">
                <Receipt className="h-4 w-4 shrink-0" />
                <span>
                  {isExpense ? 'Most Expensive Transaction' : 'Largest Income Entry'}
                </span>
              </div>
              <p className="mt-2 truncate font-display text-base font-bold text-slate-900 dark:text-slate-100">
                {insights.largestTransaction.title}
              </p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums dark:text-slate-300">
                <strong className="font-bold text-slate-900 sensitive-amount dark:text-white">
                  {formatCurrency(insights.largestTransaction.amountINR, currency)}
                </strong>{' '}
                · {formatReadableDate(insights.largestTransaction.date)}
              </p>
            </div>
          )}

          {/* 3. Average Daily Spending / Income */}
          {insights.averageDailyINR !== null && (
            <div className="rounded-2xl bg-[#F4FAF5] p-4 dark:bg-emerald-950/35">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#075B46] dark:text-[#C8F55A]">
                <CalendarClock className="h-4 w-4 shrink-0" />
                <span>
                  {isExpense ? 'Average Daily Spending' : 'Average Daily Income'}
                </span>
              </div>
              <p className="mt-2 font-display text-base font-bold text-slate-900 tabular-nums sensitive-amount dark:text-slate-100">
                {formatCurrency(insights.averageDailyINR, currency)} / day
              </p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums dark:text-slate-300">
                Calculated across {insights.activePeriodDays}{' '}
                {insights.activePeriodDays === 1 ? 'day' : 'days'} in {monthLabel}
              </p>
            </div>
          )}

          {/* 4. Highest Spending / Earning Day */}
          {insights.highestDay && (
            <div className="rounded-2xl bg-[#F4FAF5] p-4 dark:bg-emerald-950/35">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#075B46] dark:text-[#C8F55A]">
                <Flame className="h-4 w-4 shrink-0" />
                <span>
                  {isExpense ? 'Highest Spending Day' : 'Highest Earning Day'}
                </span>
              </div>
              <p className="mt-2 font-display text-base font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {formatReadableDate(insights.highestDay.dateISO)}
              </p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums dark:text-slate-300">
                <strong className="font-bold text-slate-900 sensitive-amount dark:text-white">
                  {formatCurrency(insights.highestDay.amountINR, currency)}
                </strong>{' '}
                across {insights.highestDay.count}{' '}
                {insights.highestDay.count === 1 ? 'entry' : 'entries'}
              </p>
            </div>
          )}

          {/* 5. Comparison with Previous Month */}
          <div className="rounded-2xl bg-[#F4FAF5] p-4 sm:col-span-2 lg:col-span-2 dark:bg-emerald-950/35">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#075B46] dark:text-[#C8F55A]">
              {insights.changePercent !== null && Math.round(insights.changePercent) < 0 ? (
                <TrendingDown className="h-4 w-4 shrink-0" />
              ) : insights.changePercent !== null && Math.round(insights.changePercent) > 0 ? (
                <TrendingUp className="h-4 w-4 shrink-0" />
              ) : (
                <Minus className="h-4 w-4 shrink-0" />
              )}
              <span>Comparison with Previous Month</span>
            </div>

            {insights.hasPrevMonthData &&
            insights.changePercent !== null &&
            insights.changeDiffINR !== null ? (
              <>
                <p className="mt-2 font-display text-base font-bold text-slate-900 tabular-nums dark:text-slate-100">
                  {insights.changePercent > 0 ? '+' : ''}
                  {Math.round(insights.changePercent)}% vs {prevMonthShort} (
                  <span className="sensitive-amount">
                    {insights.changeDiffINR > 0 ? '+' : '-'}
                    {formatCurrency(Math.abs(insights.changeDiffINR), currency)}
                  </span>
                  )
                </p>
                <p className="mt-1 text-xs text-slate-600 tabular-nums dark:text-slate-300">
                  {prevMonthShort} total:{' '}
                  <strong className="font-semibold text-slate-900 sensitive-amount dark:text-white">
                    {formatCurrency(insights.prevMonthTotalINR, currency)}
                  </strong>{' '}
                  compared with{' '}
                  <strong className="font-semibold text-slate-900 sensitive-amount dark:text-white">
                    {formatCurrency(insights.totalAmountINR, currency)}
                  </strong>{' '}
                  in {formatShortMonthLabel(insights.selectedMonthKey)}
                </p>
              </>
            ) : (
              <>
                <p className="mt-2 font-display text-base font-bold text-slate-700 dark:text-slate-200">
                  No prior month baseline available
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  No {isExpense ? 'expenses' : 'income'} recorded in {prevMonthShort} to compute a month-over-month comparison.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
