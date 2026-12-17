import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Flame,
  Plus,
  Sparkles,
  TrendingUp,
  X,
  CreditCard,
  Tag,
  Receipt,
  ArrowDownLeft,
  ArrowUpRight,
} from 'lucide-react';
import type { CurrencyCode, Transaction } from '../types/expense';
import {
  calculateMonthCalendarMetrics,
  formatCompactCurrency,
  type DaySpendSummary,
} from '../utils/calendarCalculations';
import { formatCurrency } from '../utils/currency';
import { formatMonthLabel } from '../utils/calculations';

interface SpendingCalendarProps {
  transactions: Transaction[];
  selectedMonthKey: string;
  onSelectMonthKey: (monthKey: string) => void;
  currency: CurrencyCode;
  onOpenAddModalWithDate?: (dateISO: string) => void;
  onSelectTransactionDetail?: (tx: Transaction) => void;
  compactView?: boolean;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const SpendingCalendar: React.FC<SpendingCalendarProps> = ({
  transactions,
  selectedMonthKey,
  onSelectMonthKey,
  currency,
  onOpenAddModalWithDate,
  onSelectTransactionDetail,
  compactView = false,
}) => {
  const [selectedDayNumber, setSelectedDayNumber] = useState<number | null>(null);

  const todayISO = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const metrics = useMemo(
    () => calculateMonthCalendarMetrics(transactions, selectedMonthKey, todayISO),
    [transactions, selectedMonthKey, todayISO]
  );

  const selectedDayData: DaySpendSummary | undefined = useMemo(() => {
    if (selectedDayNumber === null) return undefined;
    return metrics.days.find((d) => d.day === selectedDayNumber);
  }, [selectedDayNumber, metrics.days]);

  // Navigate months
  const handlePrevMonth = () => {
    const [y, m] = selectedMonthKey.split('-').map(Number);
    const prevDate = new Date(y, m - 2, 1);
    const prevKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
    onSelectMonthKey(prevKey);
    setSelectedDayNumber(null);
  };

  const handleNextMonth = () => {
    const [y, m] = selectedMonthKey.split('-').map(Number);
    const nextDate = new Date(y, m, 1);
    const nextKey = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`;
    onSelectMonthKey(nextKey);
    setSelectedDayNumber(null);
  };

  const currentMonthKey = todayISO.slice(0, 7);
  const isCurrentMonth = selectedMonthKey === currentMonthKey;

  // Compute blank leading cells for calendar alignment (firstDayOfWeek)
  const leadingEmptyCells = Array.from({ length: metrics.firstDayOfWeek });

  return (
    <div className="flex flex-col space-y-4">
      {/* Calendar Header Card (Styled after Image 3) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 dark:border-emerald-900/60">
        <div>
          <span className="block text-[11px] font-bold tracking-widest text-slate-500 uppercase dark:text-emerald-200/70">
            Spend This Month
          </span>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span
              data-testid="calendar-total-spend"
              className="font-display text-2xl font-black tracking-tight text-slate-900 tabular-nums sm:text-3xl dark:text-white"
            >
              {formatCurrency(metrics.totalExpenseINR, currency)}
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              in {formatMonthLabel(selectedMonthKey)}
            </span>
          </div>
        </div>

        {/* Month Navigation & Action Controls */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl border border-slate-200 bg-white/70 p-0.5 shadow-2xs dark:border-emerald-800/80 dark:bg-emerald-950/50">
            <button
              type="button"
              onClick={handlePrevMonth}
              title="Previous Month"
              aria-label="Previous Month"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-emerald-900/60"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectMonthKey(currentMonthKey)}
              disabled={isCurrentMonth}
              className={`px-2 text-xs font-bold transition-opacity ${
                isCurrentMonth
                  ? 'text-[#075B46] dark:text-[#C8F55A]'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {formatMonthLabel(selectedMonthKey)}
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              title="Next Month"
              aria-label="Next Month"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-emerald-900/60"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {onOpenAddModalWithDate && (
            <button
              type="button"
              onClick={() => onOpenAddModalWithDate(`${selectedMonthKey}-01`)}
              title="Add Transaction"
              aria-label="Add transaction"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#075B46] text-[#C8F55A] shadow-sm transition-all hover:bg-[#063D32] active:scale-95 dark:bg-[#C8F55A] dark:text-[#063D32]"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Weekday Column Headers */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {WEEKDAYS.map((dayName, idx) => (
          <div
            key={dayName}
            className={`text-center text-[11px] font-bold tracking-wider uppercase ${
              idx === 0 || idx === 6
                ? 'text-rose-500/80 dark:text-rose-400/80'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {dayName}
          </div>
        ))}
      </div>

      {/* 7-Column Calendar Days Grid (Exact recreation of Image 3 aesthetic) */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {/* Leading empty spacers for month day offset */}
        {leadingEmptyCells.map((_, i) => (
          <div
            key={`empty-${i}`}
            className="aspect-square rounded-xl bg-slate-100/30 dark:bg-black/10"
            aria-hidden="true"
          />
        ))}

        {/* Days of Month */}
        {metrics.days.map((daySummary) => {
          const isSelected = selectedDayNumber === daySummary.day;

          // Intensity styling inspired by Image 3:
          // Level 4 (peak day): Bright solid white card with bold black text!
          // Level 3 (high spend): Light gray card with dark text
          // Level 2 (medium spend): Muted warm background
          // Level 1 (low spend): Soft translucent card
          // Level 0 (no spend): Subtle dark outline card with '-'
          let tileBgClass =
            'bg-slate-50/70 border-slate-200 text-slate-700 dark:bg-emerald-950/20 dark:border-emerald-900/50 dark:text-slate-400';
          let amountColorClass = 'text-slate-400 dark:text-slate-500';

          if (daySummary.intensityLevel === 4) {
            tileBgClass =
              'bg-white text-slate-950 shadow-md border-white ring-2 ring-amber-400 dark:bg-white dark:text-slate-900';
            amountColorClass = 'text-slate-950 font-black dark:text-slate-950';
          } else if (daySummary.intensityLevel === 3) {
            tileBgClass =
              'bg-[#EAF5EC] border-[#A7D6B9] text-[#063D32] dark:bg-emerald-800/60 dark:border-emerald-600 dark:text-emerald-100';
            amountColorClass = 'text-[#075B46] font-bold dark:text-[#C8F55A]';
          } else if (daySummary.intensityLevel === 2) {
            tileBgClass =
              'bg-slate-100 border-slate-300 text-slate-800 dark:bg-emerald-900/40 dark:border-emerald-800 dark:text-slate-200';
            amountColorClass = 'text-slate-800 font-bold dark:text-slate-200';
          } else if (daySummary.intensityLevel === 1) {
            tileBgClass =
              'bg-slate-50/90 border-slate-200 text-slate-700 dark:bg-emerald-950/40 dark:border-emerald-900/70 dark:text-slate-300';
            amountColorClass = 'text-slate-700 font-semibold dark:text-slate-300';
          }

          return (
            <button
              key={daySummary.day}
              type="button"
              onClick={() =>
                setSelectedDayNumber(selectedDayNumber === daySummary.day ? null : daySummary.day)
              }
              aria-label={`Day ${daySummary.day}: ${daySummary.expenseINR > 0 ? formatCurrency(daySummary.expenseINR, currency) : 'No spend'}`}
              aria-pressed={isSelected}
              className={`relative flex aspect-square flex-col justify-between rounded-xl border p-1 sm:p-2 text-left transition-all duration-150 active:scale-95 ${tileBgClass} ${
                isSelected
                  ? 'ring-2 ring-[#075B46] shadow-md dark:ring-[#C8F55A]'
                  : 'hover:border-[#075B46]/50 dark:hover:border-emerald-500'
              }`}
            >
              {/* Day Number and Today/Income Indicator */}
              <div className="flex items-center justify-between w-full">
                <span
                  className={`text-xs font-extrabold tabular-nums ${
                    daySummary.intensityLevel === 4 ? 'text-slate-900' : ''
                  }`}
                >
                  {daySummary.day}
                </span>

                <div className="flex items-center gap-1">
                  {daySummary.isToday && (
                    <span
                      title="Today"
                      className="h-1.5 w-1.5 rounded-full bg-[#075B46] dark:bg-[#C8F55A]"
                    />
                  )}
                  {daySummary.incomeINR > 0 && (
                    <span
                      title="Income received"
                      className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                    />
                  )}
                  {daySummary.isPeakDay && (
                    <span title="Peak spend day">
                      <Flame className="h-3 w-3 text-amber-500" />
                    </span>
                  )}
                </div>
              </div>

              {/* Amount Display (Formatted cleanly like $1.3k or ₹80 as in Image 3) */}
              <div className="mt-auto overflow-hidden">
                <span
                  className={`block truncate text-[10px] sm:text-xs tabular-nums ${amountColorClass}`}
                >
                  {daySummary.expenseINR > 0
                    ? formatCompactCurrency(daySummary.expenseINR, currency === 'INR' ? '₹' : '$')
                    : '-'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Inspector Panel */}
      {selectedDayData && (
        <div className="mt-4 animate-fadeIn rounded-2xl border border-[#075B46]/20 bg-[#F4FAF5] p-4 shadow-sm dark:border-emerald-800/80 dark:bg-emerald-950/40">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCECE0] pb-3 dark:border-emerald-900/60">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Selected Date
              </p>
              <h4 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                {new Date(selectedDayData.dateStr).toLocaleDateString(undefined, {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </h4>
            </div>

            <div className="flex items-center gap-2">
              {onOpenAddModalWithDate && (
                <button
                  type="button"
                  onClick={() => onOpenAddModalWithDate(selectedDayData.dateStr)}
                  className="flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#075B46] px-3 py-1.5 text-xs font-bold text-[#C8F55A] shadow-xs hover:bg-[#063D32] dark:bg-[#C8F55A] dark:text-[#063D32]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Expense for Day {selectedDayData.day}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedDayNumber(null)}
                aria-label="Close day inspector"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-white p-2.5 shadow-2xs dark:bg-slate-900/60">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">Total Spent</span>
              <span className="font-display text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                {formatCurrency(selectedDayData.expenseINR, currency)}
              </span>
            </div>

            <div className="rounded-xl bg-white p-2.5 shadow-2xs dark:bg-slate-900/60">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">Total Income</span>
              <span className="font-display text-sm font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                {formatCurrency(selectedDayData.incomeINR, currency)}
              </span>
            </div>

            <div className="rounded-xl bg-white p-2.5 shadow-2xs dark:bg-slate-900/60">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">Transactions</span>
              <span className="font-display text-sm font-bold text-slate-800 tabular-nums dark:text-slate-200">
                {selectedDayData.count} recorded
              </span>
            </div>
          </div>

          {/* List of day transactions */}
          <div className="mt-3 space-y-2">
            {selectedDayData.transactions.length > 0 ? (
              selectedDayData.transactions.map((tx) => (
                <div
                  key={tx.id}
                  onClick={() => onSelectTransactionDetail?.(tx)}
                  role="button"
                  tabIndex={0}
                  className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-3 text-left transition-all hover:border-[#075B46]/40 hover:shadow-xs active:scale-[0.99] dark:border-emerald-900/60 dark:bg-emerald-950/60"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                        tx.type === 'income'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {tx.type === 'income' ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {tx.title}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{tx.category}</span>
                        <span>·</span>
                        <span>{tx.paymentMethod}</span>
                        {tx.receiptImage && (
                          <span className="flex items-center gap-0.5 text-sky-600 dark:text-sky-400">
                            <Receipt className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`font-display text-xs font-extrabold tabular-nums ${
                        tx.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amountINR, currency)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-2 text-center text-xs text-slate-500 italic dark:text-slate-400">
                No transactions recorded on this date.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Footer KPI Stats Bar (Highest Day, Daily Average, Zero-Spend Days) */}
      {!compactView && (
        <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/70 p-3 shadow-2xs dark:border-emerald-900/50 dark:bg-emerald-950/30">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Flame className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Highest Spend Day
              </span>
              <span className="block truncate text-xs font-extrabold text-slate-900 dark:text-white">
                {metrics.peakSpendDay
                  ? `Day ${metrics.peakSpendDay.day} (${formatCurrency(metrics.peakSpendDay.amountINR, currency)})`
                  : 'None yet'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/70 p-3 shadow-2xs dark:border-emerald-900/50 dark:bg-emerald-950/30">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Daily Average Pace
              </span>
              <span className="block truncate text-xs font-extrabold text-slate-900 dark:text-white">
                {formatCurrency(metrics.dailyAverageINR, currency)} / active day
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/70 p-3 shadow-2xs dark:border-emerald-900/50 dark:bg-emerald-950/30">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Zero-Spend Streak Days
              </span>
              <span className="block truncate text-xs font-extrabold text-slate-900 dark:text-white">
                {metrics.zeroSpendDaysCount} days without spend
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
