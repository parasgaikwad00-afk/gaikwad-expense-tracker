import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Edit3,
  Plus,
  Repeat,
  ShieldAlert,
  Sliders,
  Trash2,
} from 'lucide-react';
import {
  CATEGORY_META,
  EXPENSE_CATEGORIES,
  type CategoryBudgetsINR,
  type CategoryName,
  type CurrencyCode,
} from '../types/expense';
import {
  getBudgetAlertLevel,
  type CategoryBudgetProgress,
  type RecurringBillTemplate,
} from '../utils/calculations';
import {
  BUDGET_PRESETS_INR,
  convertFromINR,
  convertToINR,
  CURRENCIES,
  formatCurrency,
} from '../utils/currency';

interface BudgetAndRecurringProps {
  monthlyBudgetINR: number;
  expensesMonthINR: number;
  budgetUsagePercent: number;
  selectedMonthLabel: string;
  currency: CurrencyCode;
  onUpdateBudgetINR: (newBudgetINR: number) => void;
  categoryBudgetsINR: CategoryBudgetsINR;
  categoryBudgetProgress: CategoryBudgetProgress[];
  onSetCategoryBudgetINR: (category: CategoryName, limitINR: number) => void;
  onRemoveCategoryBudget: (category: CategoryName) => void;
  recurringBills: RecurringBillTemplate[];
  onLogRecurringBill: (bill: RecurringBillTemplate) => void;
}

export const BudgetAndRecurring: React.FC<BudgetAndRecurringProps> = ({
  monthlyBudgetINR,
  expensesMonthINR,
  budgetUsagePercent,
  selectedMonthLabel,
  currency,
  onUpdateBudgetINR,
  categoryBudgetsINR,
  categoryBudgetProgress,
  onSetCategoryBudgetINR,
  onRemoveCategoryBudget,
  recurringBills,
  onLogRecurringBill,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftAmount, setDraftAmount] = useState('');
  const [inputError, setInputError] = useState('');

  const [showCatEditor, setShowCatEditor] = useState(false);
  const [catSelected, setCatSelected] = useState<CategoryName>('Food & Dining');
  const [catAmountInput, setCatAmountInput] = useState('');
  const [catError, setCatError] = useState('');

  const currencyCfg = CURRENCIES[currency];
  const alertLevel = getBudgetAlertLevel(budgetUsagePercent);
  const clampedRatio = Math.min(1, Math.max(0, budgetUsagePercent / 100));

  useEffect(() => {
    if (isEditing) {
      const converted = convertFromINR(monthlyBudgetINR, currency);
      setDraftAmount(
        currencyCfg.decimals === 0 ? String(Math.round(converted)) : converted.toFixed(2)
      );
      setInputError('');
    }
  }, [isEditing, monthlyBudgetINR, currency, currencyCfg.decimals]);

  useEffect(() => {
    if (showCatEditor) {
      const existingINR = categoryBudgetsINR[catSelected];
      if (existingINR && existingINR > 0) {
        const converted = convertFromINR(existingINR, currency);
        setCatAmountInput(
          currencyCfg.decimals === 0 ? String(Math.round(converted)) : converted.toFixed(2)
        );
      } else {
        setCatAmountInput('');
      }
      setCatError('');
    }
  }, [showCatEditor, catSelected, categoryBudgetsINR, currency, currencyCfg.decimals]);

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(draftAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setInputError('Enter a valid amount greater than 0.');
      return;
    }
    onUpdateBudgetINR(convertToINR(numeric, currency));
    setIsEditing(false);
  };

  const handleSaveCategoryBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(catAmountInput);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setCatError('Enter a valid limit greater than 0.');
      return;
    }
    onSetCategoryBudgetINR(catSelected, convertToINR(numeric, currency));
    setShowCatEditor(false);
  };

  const progressColorClass =
    alertLevel === 'exceeded'
      ? 'bg-rose-500'
      : alertLevel === 'warning'
        ? 'bg-amber-500'
        : 'bg-emerald-500';

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Monthly Budget & Category Caps Card */}
      <section
        aria-label="Monthly budget limit"
        className="soft-card border border-slate-200/70 bg-white p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Monthly Spending Limit · {selectedMonthLabel}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-800 tabular-nums sensitive-amount dark:text-slate-200">
                {formatCurrency(expensesMonthINR, currency)}
              </span>{' '}
              spent of{' '}
              <span className="font-semibold text-slate-800 tabular-nums sensitive-amount dark:text-slate-200">
                {formatCurrency(monthlyBudgetINR, currency)}
              </span>{' '}
              ({Math.round(budgetUsagePercent)}%)
            </p>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 sm:min-h-[38px] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Edit3 className="h-3.5 w-3.5 text-violet-500" />
              <span>Edit Limit</span>
            </button>
          )}
        </div>

        {/* Editable limit form */}
        {isEditing && (
          <form onSubmit={handleSaveBudget} className="mt-4 flex flex-wrap items-start gap-2">
            <div className="min-w-[180px] flex-1">
              <label htmlFor="monthly-budget-input" className="sr-only">
                Monthly budget limit in {currency}
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-slate-500">
                  {currencyCfg.symbol.trim()}
                </span>
                <input
                  id="monthly-budget-input"
                  type="number"
                  step="any"
                  min="1"
                  value={draftAmount}
                  onChange={(e) => {
                    setDraftAmount(e.target.value);
                    setInputError('');
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-violet-300 bg-white py-2 pr-3 pl-9 text-base font-semibold text-slate-900 tabular-nums outline-none focus:ring-2 focus:ring-violet-500/30 dark:border-violet-600 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              {inputError && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {inputError}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-600"
            >
              <Check className="h-4 w-4" />
              <span>Save</span>
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="flex min-h-[44px] items-center rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
          </form>
        )}

        {/* Animated Progress Bar */}
        <div
          className="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={Math.min(100, Math.round(budgetUsagePercent))}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Monthly budget progress"
        >
          <div
            className={`h-full w-full origin-left rounded-full transition-transform duration-500 ease-out ${progressColorClass}`}
            style={{ transform: `scaleX(${clampedRatio})` }}
          />
        </div>

        {/* Quick Budget Preset Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Quick presets:
          </span>
          {BUDGET_PRESETS_INR.map((presetINR) => {
            const isActive = Math.abs(monthlyBudgetINR - presetINR) < 1;
            return (
              <button
                key={presetINR}
                type="button"
                onClick={() => {
                  onUpdateBudgetINR(presetINR);
                  setIsEditing(false);
                }}
                className={`min-h-[44px] min-w-[44px] rounded-xl px-3.5 py-2 text-xs font-semibold tabular-nums transition-colors sm:min-h-[38px] sm:px-3 sm:py-1.5 ${
                  isActive
                    ? 'bg-violet-600 text-white dark:bg-violet-500'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {formatCurrency(presetINR, currency)}
              </button>
            );
          })}
        </div>

        {/* Warning Banners at >=80% and >=100% */}
        {alertLevel === 'exceeded' && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
          >
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
            <div>
              <p className="font-semibold">Monthly budget exceeded (100%+)</p>
              <p className="mt-0.5 text-xs text-rose-700 dark:text-rose-300">
                You have crossed your limit by{' '}
                <span className="font-semibold tabular-nums">
                  {formatCurrency(Math.max(0, expensesMonthINR - monthlyBudgetINR), currency)}
                </span>
                . Review non-essential categories or adjust your limit.
              </p>
            </div>
          </div>
        )}

        {alertLevel === 'warning' && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold">Approaching monthly limit ({Math.round(budgetUsagePercent)}% used)</p>
              <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
                You have{' '}
                <span className="font-semibold tabular-nums">
                  {formatCurrency(Math.max(0, monthlyBudgetINR - expensesMonthINR), currency)}
                </span>{' '}
                remaining for the rest of the month.
              </p>
            </div>
          </div>
        )}

        {/* Category-Level Budgets */}
        <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                Category-Level Budgets
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Track individual monthly caps per category
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCatEditor((prev) => !prev)}
              className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 sm:min-h-[36px] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Sliders className="h-3.5 w-3.5 text-violet-500" />
              <span>{showCatEditor ? 'Close Editor' : 'Set Category Limit'}</span>
            </button>
          </div>

          {showCatEditor && (
            <form
              onSubmit={handleSaveCategoryBudget}
              className="mt-3 flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-end dark:border-slate-800 dark:bg-slate-800/50"
            >
              <div className="flex-1">
                <label htmlFor="cat-budget-select" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Category
                </label>
                <select
                  id="cat-budget-select"
                  value={catSelected}
                  onChange={(e) => setCatSelected(e.target.value as CategoryName)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base text-slate-900 sm:min-h-[38px] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label htmlFor="cat-budget-amount" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Monthly Cap ({currency})
                </label>
                <input
                  id="cat-budget-amount"
                  type="number"
                  step="any"
                  min="1"
                  value={catAmountInput}
                  onChange={(e) => {
                    setCatAmountInput(e.target.value);
                    setCatError('');
                  }}
                  placeholder="5000"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base text-slate-900 tabular-nums sm:min-h-[38px] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700 sm:min-h-[38px] dark:bg-violet-500 dark:hover:bg-violet-600"
              >
                Save Cap
              </button>
            </form>
          )}
          {catError && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              {catError}
            </p>
          )}

          {categoryBudgetProgress.length > 0 ? (
            <div className="mt-3 space-y-3">
              {categoryBudgetProgress.map((item) => {
                const ratio = Math.min(1, Math.max(0, item.usagePercent / 100));
                const barColor =
                  item.alertLevel === 'exceeded'
                    ? 'bg-rose-500'
                    : item.alertLevel === 'warning'
                      ? 'bg-amber-500'
                      : undefined;
                const dotColor = CATEGORY_META[item.category]?.color ?? '#8B5CF6';

                return (
                  <div key={item.category}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: dotColor }}
                          aria-hidden="true"
                        />
                        <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
                          {item.category}
                        </span>
                        {item.alertLevel === 'exceeded' && (
                          <span className="font-semibold text-rose-600 dark:text-rose-400">
                            · Exceeded
                          </span>
                        )}
                        {item.alertLevel === 'warning' && (
                          <span className="font-semibold text-amber-600 dark:text-amber-400">
                            · Near limit
                          </span>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-slate-600 tabular-nums sensitive-amount dark:text-slate-300">
                          {formatCurrency(item.spentINR, currency)} /{' '}
                          {formatCurrency(item.limitINR, currency)} ({Math.round(item.usagePercent)}%)
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveCategoryBudget(item.category)}
                          aria-label={`Remove ${item.category} budget limit`}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 sm:min-h-[36px] sm:min-w-[36px] dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full w-full origin-left rounded-full transition-transform duration-500 ${barColor ?? ''}`}
                        style={{
                          transform: `scaleX(${ratio})`,
                          backgroundColor: barColor ? undefined : dotColor,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              No category limits set yet. Click &ldquo;Set Category Limit&rdquo; to cap specific spending areas.
            </p>
          )}
        </div>
      </section>

      {/* Recurring Monthly Bills Card */}
      <section
        aria-label="Recurring monthly bills"
        className="soft-card border border-slate-200/70 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Repeat className="h-4 w-4 text-sky-500" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Recurring Monthly Bills
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
            {recurringBills.length} active
          </span>
        </div>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {recurringBills.map((bill) => (
            <div
              key={bill.key}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {bill.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  <span className="sensitive-amount">{formatCurrency(bill.amountINR, currency)}</span> · {bill.category} ·{' '}
                  {bill.loggedThisMonth ? 'Logged this month' : 'Due this month'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLogRecurringBill(bill)}
                aria-label={`Log ${bill.title} now`}
                className="flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-100 sm:min-h-[38px] dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300 dark:hover:bg-sky-900/60"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Log Now</span>
              </button>
            </div>
          ))}

          {recurringBills.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Toggle &ldquo;Recurring Monthly&rdquo; when adding a bill to see 1-click reminders here.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
