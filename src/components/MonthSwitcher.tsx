import React from 'react';
import { CalendarRange, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import type { CurrencyCode } from '../types/expense';
import { formatMonthLabel } from '../utils/calculations';
import { formatCurrency } from '../utils/currency';

interface MonthSwitcherProps {
  selectedMonthKey: string;
  currentMonthKey: string;
  netCashflowINR: number;
  savingsRatePercent: number;
  currency: CurrencyCode;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onJumpCurrentMonth: () => void;
  onOpenSmartEntry: () => void;
}

export const MonthSwitcher: React.FC<MonthSwitcherProps> = ({
  selectedMonthKey,
  currentMonthKey,
  netCashflowINR,
  savingsRatePercent,
  currency,
  onPrevMonth,
  onNextMonth,
  onJumpCurrentMonth,
  onOpenSmartEntry,
}) => {
  const isCurrentMonth = selectedMonthKey === currentMonthKey;
  const isPositiveNet = netCashflowINR >= 0;

  return (
    <section
      aria-label="Month navigation and cashflow"
      className="soft-card flex flex-col justify-between gap-3 border border-slate-200/70 bg-white p-4 sm:flex-row sm:items-center sm:px-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={onPrevMonth}
            aria-label="Previous month"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-white hover:text-slate-900 sm:min-h-[38px] sm:min-w-[38px] dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2 px-3 py-1.5">
            <CalendarRange className="h-4 w-4 text-violet-500" />
            <span className="font-display text-sm font-bold whitespace-nowrap text-slate-900 sm:text-base dark:text-slate-100">
              {formatMonthLabel(selectedMonthKey)}
            </span>
          </div>

          <button
            type="button"
            onClick={onNextMonth}
            aria-label="Next month"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-white hover:text-slate-900 sm:min-h-[38px] sm:min-w-[38px] dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {!isCurrentMonth && (
          <button
            type="button"
            onClick={onJumpCurrentMonth}
            className="min-h-[44px] whitespace-nowrap rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100 sm:min-h-[38px] dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-300 dark:hover:bg-violet-900/60"
          >
            Current Month
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
        <div className="text-sm text-slate-600 dark:text-slate-300">
          <span className="text-slate-500 dark:text-slate-400">Net cashflow: </span>
          <span
            className={`font-display font-bold tabular-nums sensitive-amount ${
              isPositiveNet
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {isPositiveNet ? '+' : ''}
            {formatCurrency(netCashflowINR, currency)}
          </span>
          {savingsRatePercent > 0 && (
            <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {' '}
              · {Math.round(savingsRatePercent)}% saved
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenSmartEntry}
          className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-sm font-semibold text-sky-700 transition-colors hover:bg-sky-100 sm:min-h-[38px] dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300 dark:hover:bg-sky-900/60"
        >
          <Sparkles className="h-4 w-4" />
          <span>Smart Entry (AI)</span>
        </button>
      </div>
    </section>
  );
};
