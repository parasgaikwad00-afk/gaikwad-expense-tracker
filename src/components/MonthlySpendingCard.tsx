import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  Check,
  Edit3,
  PiggyBank,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import type { CurrencyCode, Transaction } from '../types/expense';
import { getBudgetAlertLevel } from '../utils/calculations';
import {
  BUDGET_PRESETS_INR,
  convertFromINR,
  convertToINR,
  CURRENCIES,
  formatCurrency,
} from '../utils/currency';
import { SpendingCalendar } from './SpendingCalendar';

interface MonthlySpendingCardProps {
  monthlyBudgetINR: number;
  expensesMonthINR: number;
  remainingBudgetINR: number;
  budgetUsagePercent: number;
  dailySafeSpendINR: number;
  selectedMonthLabel: string;
  isCurrentMonth: boolean;
  currency: CurrencyCode;
  onUpdateBudgetINR: (newBudgetINR: number) => void;
  transactions?: Transaction[];
  selectedMonthKey?: string;
  onSelectMonthKey?: (key: string) => void;
  onOpenAddModalWithDate?: (dateISO: string) => void;
  onSelectTransactionDetail?: (tx: Transaction) => void;
}

export const MonthlySpendingCard: React.FC<MonthlySpendingCardProps> = ({
  monthlyBudgetINR,
  expensesMonthINR,
  remainingBudgetINR,
  budgetUsagePercent,
  dailySafeSpendINR,
  selectedMonthLabel,
  isCurrentMonth,
  currency,
  onUpdateBudgetINR,
  transactions = [],
  selectedMonthKey,
  onSelectMonthKey,
  onOpenAddModalWithDate,
  onSelectTransactionDetail,
}) => {
  const [viewMode, setViewMode] = useState<'overview' | 'calendar'>('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [draftAmount, setDraftAmount] = useState('');
  const [inputError, setInputError] = useState('');

  const currencyCfg = CURRENCIES[currency];
  const hasBudget = monthlyBudgetINR > 0;
  const alertLevel = hasBudget ? getBudgetAlertLevel(budgetUsagePercent) : 'normal';
  const clampedRatio = hasBudget ? Math.min(1, Math.max(0, budgetUsagePercent / 100)) : 0;

  useEffect(() => {
    if (isEditing) {
      if (monthlyBudgetINR > 0) {
        const converted = convertFromINR(monthlyBudgetINR, currency);
        setDraftAmount(
          currencyCfg.decimals === 0 ? String(Math.round(converted)) : converted.toFixed(2)
        );
      } else {
        setDraftAmount('');
      }
      setInputError('');
    }
  }, [isEditing, monthlyBudgetINR, currency, currencyCfg.decimals]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(draftAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setInputError('Enter a valid monthly budget greater than 0.');
      return;
    }
    onUpdateBudgetINR(convertToINR(numeric, currency));
    setIsEditing(false);
  };

  const progressBarColor =
    alertLevel === 'exceeded'
      ? 'bg-rose-500'
      : alertLevel === 'warning'
        ? 'bg-amber-500'
        : 'bg-gradient-to-r from-[#075B46] to-[#10B981]';

  const percentBadgeClass =
    alertLevel === 'exceeded'
      ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-800'
      : alertLevel === 'warning'
        ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800'
        : 'bg-[#EAF5EC] text-[#075B46] ring-1 ring-[#C6E4CE] dark:bg-emerald-950/60 dark:text-[#C8F55A] dark:ring-emerald-800';

  return (
    <section
      aria-label="Monthly spending and budget"
      className="fintech-card flex h-full flex-col justify-between p-5 sm:p-6"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {viewMode === 'calendar' ? 'Spending Calendar' : 'Monthly Spending'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {selectedMonthLabel} {viewMode === 'calendar' ? 'daily spend breakdown' : 'budget overview'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Switcher [📈 Overview | 📅 Calendar] matching Image 3 */}
            <div className="flex items-center rounded-xl border border-slate-200 bg-white/70 p-0.5 shadow-2xs dark:border-emerald-800 dark:bg-emerald-950/50">
              <button
                type="button"
                onClick={() => setViewMode('overview')}
                title="Overview & Budget"
                aria-label="View budget overview"
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                  viewMode === 'overview'
                    ? 'bg-[#075B46] text-[#C8F55A] shadow-2xs dark:bg-[#C8F55A] dark:text-[#063D32]'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <TrendingUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                title="Spending Calendar"
                aria-label="View spending calendar"
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                  viewMode === 'calendar'
                    ? 'bg-[#075B46] text-[#C8F55A] shadow-2xs dark:bg-[#C8F55A] dark:text-[#063D32]'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <CalendarIcon className="h-4 w-4" />
              </button>
            </div>

            {viewMode === 'overview' && !isEditing && hasBudget && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                aria-label="Edit monthly budget"
                className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DCECE0] bg-[#F4FAF5] px-3 py-1.5 text-xs font-semibold text-[#075B46] transition-colors hover:bg-[#E4F3E7] sm:min-h-[36px] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
            )}
          </div>
        </div>

        {/* View Mode: Calendar */}
        {viewMode === 'calendar' ? (
          <div className="mt-4">
            <SpendingCalendar
              transactions={transactions}
              selectedMonthKey={selectedMonthKey || new Date().toISOString().slice(0, 7)}
              onSelectMonthKey={onSelectMonthKey || (() => {})}
              currency={currency}
              onOpenAddModalWithDate={onOpenAddModalWithDate}
              onSelectTransactionDetail={onSelectTransactionDetail}
              compactView
            />
          </div>
        ) : (
          <>

        {/* Inline Edit Form */}
        {isEditing && (
          <form onSubmit={handleSave} className="mt-4 space-y-3 rounded-2xl border border-[#DCECE0] bg-[#F4FAF5] p-3.5 dark:border-emerald-800/70 dark:bg-emerald-950/30">
            <div>
              <label
                htmlFor="hero-budget-input"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Monthly Budget Limit ({currency})
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-slate-500">
                  {currencyCfg.symbol.trim()}
                </span>
                <input
                  id="hero-budget-input"
                  type="number"
                  step="any"
                  min="1"
                  value={draftAmount}
                  onChange={(e) => {
                    setDraftAmount(e.target.value);
                    setInputError('');
                  }}
                  placeholder="25000"
                  className="min-h-[44px] w-full rounded-xl border border-[#C6E4CE] bg-white py-2 pr-3 pl-9 text-base font-semibold text-slate-900 tabular-nums outline-none focus:border-[#075B46] focus:ring-2 focus:ring-[#075B46]/20 dark:border-emerald-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              {inputError && (
                <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {inputError}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {BUDGET_PRESETS_INR.map((presetINR) => (
                <button
                  key={presetINR}
                  type="button"
                  onClick={() => {
                    onUpdateBudgetINR(presetINR);
                    setIsEditing(false);
                  }}
                  className="min-h-[34px] rounded-lg border border-[#DCECE0] bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 tabular-nums hover:border-[#075B46] hover:text-[#075B46] dark:border-emerald-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  {formatCurrency(presetINR, currency)}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#075B46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#063D32]"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Save Budget</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  Cancel
                </button>
              </div>

              {hasBudget && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateBudgetINR(0);
                    setIsEditing(false);
                  }}
                  aria-label="Clear monthly budget"
                  className="flex min-h-[40px] items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </form>
        )}

        {/* Configured Budget View vs Useful Empty State */}
        {hasBudget ? (
          <div className="mt-5 space-y-5">
            {/* Key Figures Grid */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-[#F4FAF5] p-3 dark:bg-emerald-950/35">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Monthly Budget
                </span>
                <span
                  data-testid="monthly-budget-value"
                  className="mt-1 block truncate font-display text-sm font-bold text-slate-900 tabular-nums sensitive-amount sm:text-base dark:text-slate-100"
                >
                  {formatCurrency(monthlyBudgetINR, currency)}
                </span>
              </div>

              <div className="rounded-2xl bg-[#F4FAF5] p-3 dark:bg-emerald-950/35">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Amount Spent
                </span>
                <span
                  data-testid="amount-spent-value"
                  className="mt-1 block truncate font-display text-sm font-bold text-slate-900 tabular-nums sensitive-amount sm:text-base dark:text-slate-100"
                >
                  {formatCurrency(expensesMonthINR, currency)}
                </span>
              </div>

              <div className="rounded-2xl bg-[#F4FAF5] p-3 dark:bg-emerald-950/35">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {remainingBudgetINR >= 0 ? 'Remaining' : 'Over Budget'}
                </span>
                <span
                  data-testid="remaining-budget-value"
                  className={`mt-1 block truncate font-display text-sm font-bold tabular-nums sensitive-amount sm:text-base ${
                    remainingBudgetINR >= 0
                      ? 'text-[#075B46] dark:text-[#C8F55A]'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {formatCurrency(Math.abs(remainingBudgetINR), currency)}
                </span>
              </div>
            </div>

            {/* Animated Budget Progress Bar & Percentage */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Spending Progress
                </span>
                <span
                  data-testid="spending-percentage"
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${percentBadgeClass}`}
                >
                  {Math.round(budgetUsagePercent)}% spent
                </span>
              </div>

              <div
                className="h-3.5 w-full overflow-hidden rounded-full bg-[#EAF5EC] dark:bg-emerald-950"
                role="progressbar"
                aria-valuenow={Math.min(100, Math.round(budgetUsagePercent))}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Monthly budget progress"
              >
                <div
                  className={`h-full w-full origin-left rounded-full transition-transform duration-500 ease-out ${progressBarColor}`}
                  style={{ transform: `scaleX(${clampedRatio})` }}
                />
              </div>
            </div>
          </div>
        ) : (
          !isEditing && (
            <div
              data-testid="budget-empty-state"
              className="mt-5 rounded-2xl border border-dashed border-[#C6E4CE] bg-[#F4FAF5] p-4 text-center dark:border-emerald-800/70 dark:bg-emerald-950/30"
            >
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#075B46] shadow-xs dark:bg-emerald-900/60 dark:text-[#C8F55A]">
                <PiggyBank className="h-5 w-5" />
              </div>
              <p className="mt-2.5 font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                No monthly budget configured
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Spent so far in {selectedMonthLabel}:{' '}
                <strong className="font-semibold text-slate-900 tabular-nums sensitive-amount dark:text-slate-100">
                  {formatCurrency(expensesMonthINR, currency)}
                </strong>
                . Set a target limit to track remaining room.
              </p>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="mt-3.5 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#075B46] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#063D32]"
              >
                <Plus className="h-4 w-4" />
                <span>Set Monthly Budget</span>
              </button>
            </div>
          )
        )}
        </>
      )}
      </div>

      {/* Footer Insight / Alert Note */}
      {viewMode === 'overview' && hasBudget && (
        <div className="mt-5 border-t border-[#EAF5EC] pt-3.5 dark:border-emerald-900/60">
          {alertLevel === 'exceeded' ? (
            <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>
                Over budget by{' '}
                <strong className="tabular-nums sensitive-amount">
                  {formatCurrency(Math.max(0, expensesMonthINR - monthlyBudgetINR), currency)}
                </strong>
              </span>
            </p>
          ) : isCurrentMonth && dailySafeSpendINR > 0 ? (
            <p className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Safe daily pace</span>
              <span className="font-semibold text-[#075B46] tabular-nums sensitive-amount dark:text-[#C8F55A]">
                {formatCurrency(dailySafeSpendINR, currency)} / day
              </span>
            </p>
          ) : (
            <p className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Budget status</span>
              <span className="font-semibold text-[#075B46] dark:text-emerald-300">
                {alertLevel === 'warning' ? 'Approaching limit' : 'On track'}
              </span>
            </p>
          )}
        </div>
      )}
    </section>
  );
};
