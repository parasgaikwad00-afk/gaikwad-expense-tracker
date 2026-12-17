import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Calendar,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Film,
  Heart,
  Plus,
  Repeat,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  TrendingDown,
  TrendingUp,
  Utensils,
  Zap,
} from 'lucide-react';
import {
  CATEGORY_META,
  EXPENSE_CATEGORIES,
  type CategoryBudgetsINR,
  type CategoryName,
  type CurrencyCode,
  type Transaction,
} from '../types/expense';
import {
  calculateBudgetDashboardInsights,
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
import { BudgetModal } from './BudgetModal';
import { ConfirmModal } from './ConfirmModal';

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
  transactions?: Transaction[];
  selectedMonthKey?: string;
  onPrevMonth?: () => void;
  onNextMonth?: () => void;
}

const CATEGORY_ICONS: Record<CategoryName, React.ReactNode> = {
  'Food & Dining': <Utensils className="h-5 w-5 text-rose-500" />,
  Transport: <Car className="h-5 w-5 text-sky-500" />,
  Shopping: <ShoppingBag className="h-5 w-5 text-violet-500" />,
  'Bills & Utilities': <Zap className="h-5 w-5 text-amber-500" />,
  'Health & Fitness': <Heart className="h-5 w-5 text-emerald-500" />,
  Entertainment: <Film className="h-5 w-5 text-pink-500" />,
  Education: <BookOpen className="h-5 w-5 text-indigo-500" />,
  'Income / Salary': <Sparkles className="h-5 w-5 text-teal-600" />,
};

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
  transactions = [],
  selectedMonthKey = '',
  onPrevMonth,
  onNextMonth,
}) => {
  const [isEditingOverall, setIsEditingOverall] = useState(false);
  const [draftOverallAmount, setDraftOverallAmount] = useState('');
  const [overallError, setOverallError] = useState('');

  // Category Budget Modal State
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryName | null>(null);
  const [editingLimitINR, setEditingLimitINR] = useState<number | undefined>(undefined);

  // Category deletion confirmation
  const [confirmDeleteCat, setConfirmDeleteCat] = useState<CategoryName | null>(null);

  const currencyCfg = CURRENCIES[currency];
  const overallAlertLevel = getBudgetAlertLevel(budgetUsagePercent);
  const clampedUsageRatio = Math.min(1, Math.max(0, budgetUsagePercent / 100));
  const remainingOverallINR = Math.max(0, monthlyBudgetINR - expensesMonthINR);

  // Compute calculated budget insights from actual transactions and category progress
  const insights = calculateBudgetDashboardInsights(
    transactions,
    monthlyBudgetINR,
    expensesMonthINR,
    categoryBudgetProgress,
    selectedMonthKey
  );

  const existingCategoriesWithBudgets = Object.keys(categoryBudgetsINR).filter(
    (k) => (categoryBudgetsINR[k as CategoryName] ?? 0) > 0
  ) as CategoryName[];

  useEffect(() => {
    if (isEditingOverall) {
      const converted = convertFromINR(monthlyBudgetINR, currency);
      setDraftOverallAmount(
        currencyCfg.decimals === 0 ? String(Math.round(converted)) : converted.toFixed(2)
      );
      setOverallError('');
    }
  }, [isEditingOverall, monthlyBudgetINR, currency, currencyCfg.decimals]);

  const handleSaveOverallBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(draftOverallAmount);
    if (!Number.isFinite(num) || num <= 0) {
      setOverallError('Please enter a valid amount greater than zero.');
      return;
    }
    onUpdateBudgetINR(convertToINR(num, currency));
    setIsEditingOverall(false);
  };

  const openAddCategoryBudget = () => {
    setEditingCategory(null);
    setEditingLimitINR(undefined);
    setBudgetModalOpen(true);
  };

  const openEditCategoryBudget = (cat: CategoryName, limitINR: number) => {
    setEditingCategory(cat);
    setEditingLimitINR(limitINR);
    setBudgetModalOpen(true);
  };

  return (
    <div id="budgets-section" className="scroll-mt-24 space-y-6">
      {/* 1. BUDGET DASHBOARD HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#075B46] dark:bg-[#C8F55A]" />
            <h2 className="font-display text-lg font-bold tracking-tight text-[#063D32] sm:text-xl dark:text-white">
              Budget Controls &amp; Limits
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
            Track monthly caps and recurring bills for {selectedMonthLabel}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Month Selector */}
          <div className="flex items-center rounded-2xl border border-emerald-900/10 bg-white/90 p-1 shadow-xs dark:border-slate-700 dark:bg-slate-800">
            {onPrevMonth && (
              <button
                type="button"
                onClick={onPrevMonth}
                aria-label="Previous month"
                className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-[#EAF5EC] hover:text-[#075B46] dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            <div className="flex items-center gap-1.5 px-3 text-xs font-bold text-[#063D32] sm:text-sm dark:text-emerald-300">
              <Calendar className="h-4 w-4 text-[#075B46] dark:text-emerald-400" />
              <span className="whitespace-nowrap">{selectedMonthLabel}</span>
            </div>
            {onNextMonth && (
              <button
                type="button"
                onClick={onNextMonth}
                aria-label="Next month"
                className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-[#EAF5EC] hover:text-[#075B46] dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Add Category Budget Button */}
          <button
            type="button"
            onClick={openAddCategoryBudget}
            className="flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#075B46] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-900/15 hover:bg-[#063D32] active:scale-95 transition-all dark:bg-emerald-600 dark:hover:bg-emerald-700 sm:text-sm"
          >
            <Plus className="h-4 w-4 text-[#C8F55A]" />
            <span>Add Budget</span>
          </button>
        </div>
      </div>

      {/* 2. MONTHLY BUDGET OVERVIEW (EMERALD GRADIENT HERO CARD) */}
      <section
        aria-label="Monthly budget overview"
        className="emerald-hero-card relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 text-white sm:p-7"
      >
        {/* Background Graphic Asset */}
        <img
          src="/src/assets/images/fintech_hero_bg_1797242324627.jpg"
          alt=""
          role="presentation"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-overlay"
        />

        {/* Ambient glow & geometry */}
        <div
          className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#C8F55A]/15 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-emerald-400/12 blur-2xl"
          aria-hidden="true"
        />

        {/* Top Meta Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#C8F55A]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100 sm:text-sm">
              Monthly Budget Overview · {selectedMonthLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditingOverall((prev) => !prev)}
              className="flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Edit3 className="h-3.5 w-3.5 text-[#C8F55A]" />
              <span>{isEditingOverall ? 'Close Editor' : 'Edit Limit'}</span>
            </button>
          </div>
        </div>

        {/* Editable Overall Budget Limit Form */}
        {isEditingOverall && (
          <form
            onSubmit={handleSaveOverallBudget}
            className="relative z-10 mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-black/25 p-3.5 backdrop-blur-xs border border-white/15"
          >
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="overall-budget-input" className="sr-only">
                Set monthly budget limit in {currency}
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-bold text-[#C8F55A]">
                  {currencyCfg.symbol.trim()}
                </span>
                <input
                  id="overall-budget-input"
                  type="number"
                  step="any"
                  min="1"
                  value={draftOverallAmount}
                  onChange={(e) => {
                    setDraftOverallAmount(e.target.value);
                    setOverallError('');
                  }}
                  placeholder="Set limit"
                  className="min-h-[42px] w-full rounded-xl border border-white/25 bg-black/30 py-2 pr-3 pl-9 text-base font-bold text-white tabular-nums outline-none focus:border-[#C8F55A]"
                />
              </div>
              {overallError && (
                <p className="mt-1 text-xs font-medium text-rose-300">{overallError}</p>
              )}
            </div>
            <button
              type="submit"
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#C8F55A] px-4 py-2 text-sm font-bold text-[#063D32] hover:bg-[#d5f87a]"
            >
              <Check className="h-4 w-4" />
              <span>Save Limit</span>
            </button>
            <button
              type="button"
              onClick={() => setIsEditingOverall(false)}
              className="min-h-[42px] rounded-xl border border-white/20 px-3 py-2 text-sm font-semibold text-emerald-100 hover:bg-white/10"
            >
              Cancel
            </button>
          </form>
        )}

        {/* Numbers Display */}
        <div className="relative z-10 my-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100/80">
                Monthly Budget
              </span>
              <p
                data-testid="budget-overview-total"
                className="mt-1 font-display text-3xl font-extrabold text-white tabular-nums sensitive-amount sm:text-4xl"
              >
                {monthlyBudgetINR > 0
                  ? formatCurrency(monthlyBudgetINR, currency)
                  : 'Not Configured'}
              </p>
            </div>

            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100/80">
                Amount Spent
              </span>
              <p
                data-testid="budget-overview-spent"
                className="mt-1 font-display text-3xl font-extrabold text-[#C8F55A] tabular-nums sensitive-amount sm:text-4xl"
              >
                {formatCurrency(expensesMonthINR, currency)}
              </p>
            </div>

            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100/80">
                Remaining Balance
              </span>
              <p
                data-testid="budget-overview-remaining"
                className="mt-1 font-display text-3xl font-extrabold text-white tabular-nums sensitive-amount sm:text-4xl"
              >
                {monthlyBudgetINR > 0
                  ? formatCurrency(monthlyBudgetINR - expensesMonthINR, currency)
                  : '—'}
              </p>
            </div>
          </div>

          {/* Progress Bar & Percentage */}
          {monthlyBudgetINR > 0 && (
            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-emerald-100">
                  {Math.round(budgetUsagePercent)}% of budget utilized
                </span>
                <span
                  className={
                    overallAlertLevel === 'exceeded'
                      ? 'text-rose-300 font-extrabold'
                      : overallAlertLevel === 'warning'
                        ? 'text-amber-300 font-extrabold'
                        : 'text-[#C8F55A]'
                  }
                >
                  {overallAlertLevel === 'exceeded'
                    ? 'Budget Exceeded (100%+)'
                    : overallAlertLevel === 'warning'
                      ? 'Approaching Limit (80%+)'
                      : 'On Track (<80%)'}
                </span>
              </div>

              <div
                className="h-3.5 w-full overflow-hidden rounded-full bg-black/25 backdrop-blur-xs p-0.5 border border-white/15"
                role="progressbar"
                aria-valuenow={Math.min(100, Math.round(budgetUsagePercent))}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Monthly budget usage progress"
              >
                <div
                  className={`h-full rounded-full transition-transform duration-700 ease-out origin-left ${
                    overallAlertLevel === 'exceeded'
                      ? 'bg-rose-400'
                      : overallAlertLevel === 'warning'
                        ? 'bg-amber-400'
                        : 'bg-[#C8F55A]'
                  }`}
                  style={{ transform: `scaleX(${clampedUsageRatio})` }}
                />
              </div>
            </div>
          )}

          {/* Quick Preset Buttons */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-white/12">
            <span className="text-xs font-medium text-emerald-100/70 mr-1">
              Quick presets:
            </span>
            {BUDGET_PRESETS_INR.map((presetINR) => (
              <button
                key={presetINR}
                type="button"
                onClick={() => onUpdateBudgetINR(presetINR)}
                className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-bold tabular-nums transition-colors ${
                  Math.abs(monthlyBudgetINR - presetINR) < 1
                    ? 'bg-[#C8F55A] text-[#063D32]'
                    : 'border border-white/15 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {formatCurrency(presetINR, currency)}
              </button>
            ))}
          </div>
        </div>

        {/* 4. BUDGET ALERTS NOTIFICATION (INTELLIGENT INDICATORS) */}
        {overallAlertLevel === 'exceeded' && (
          <div
            role="alert"
            className="relative z-10 flex items-start gap-3 rounded-2xl border border-rose-300/40 bg-rose-950/60 p-4 text-xs sm:text-sm text-rose-100 backdrop-blur-xs"
          >
            <ShieldAlert className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-rose-200">
                Monthly Spending Limit Exceeded
              </p>
              <p className="mt-0.5 text-rose-300">
                You have crossed your total monthly limit by{' '}
                <span className="font-bold underline tabular-nums">
                  {formatCurrency(Math.max(0, expensesMonthINR - monthlyBudgetINR), currency)}
                </span>
                . Review category expenditures below to adjust or curb discretionary spends.
              </p>
            </div>
          </div>
        )}

        {overallAlertLevel === 'warning' && (
          <div
            role="alert"
            className="relative z-10 flex items-start gap-3 rounded-2xl border border-amber-300/40 bg-amber-950/60 p-4 text-xs sm:text-sm text-amber-100 backdrop-blur-xs"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-amber-200">
                Approaching Monthly Budget Limit
              </p>
              <p className="mt-0.5 text-amber-300">
                You have used {Math.round(budgetUsagePercent)}% of your limit. Only{' '}
                <span className="font-bold tabular-nums">
                  {formatCurrency(remainingOverallINR, currency)}
                </span>{' '}
                remains for {selectedMonthLabel}.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* 6. BUDGET INSIGHTS (CALCULATED FROM REAL TRANSACTION DATA) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {/* Total Utilization */}
        <div className="fintech-card p-4">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider">Utilization</span>
            <TrendingUp className="h-4 w-4 text-[#075B46] dark:text-emerald-400" />
          </div>
          <p className="font-display text-xl sm:text-2xl font-bold text-[#063D32] dark:text-emerald-300 tabular-nums">
            {monthlyBudgetINR > 0 ? `${Math.round(insights.totalUtilizationPercent)}%` : '—'}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {monthlyBudgetINR > 0 ? 'Of monthly budget' : 'No limit set'}
          </span>
        </div>

        {/* Highest Spending Category */}
        <div className="fintech-card p-4">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider">Top Spender</span>
            <Zap className="h-4 w-4 text-amber-500" />
          </div>
          <p className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
            {insights.highestSpendingCategory?.category ?? 'None yet'}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 sensitive-amount tabular-nums">
            {insights.highestSpendingCategory
              ? `${formatCurrency(insights.highestSpendingCategory.spentINR, currency)} spent`
              : 'No expenses'}
          </span>
        </div>

        {/* Lowest Remaining / Tightest Category */}
        <div className="fintech-card p-4">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider">Tightest Cap</span>
            <ShieldAlert className="h-4 w-4 text-rose-500" />
          </div>
          <p className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
            {insights.lowestRemainingCategory?.category ?? 'None set'}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 sensitive-amount tabular-nums">
            {insights.lowestRemainingCategory
              ? `${formatCurrency(insights.lowestRemainingCategory.remainingINR, currency)} left`
              : 'Add category caps'}
          </span>
        </div>

        {/* Categories Approaching or Over Limit */}
        <div className="fintech-card p-4">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Alerts</span>
            <AlertCircle className="h-4 w-4 text-rose-500" />
          </div>
          <p className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {insights.approachingCount + insights.exceededCount}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {insights.exceededCount > 0
              ? `${insights.exceededCount} exceeded limit`
              : insights.approachingCount > 0
                ? `${insights.approachingCount} near threshold`
                : 'All within caps'}
          </span>
        </div>
      </div>

      {/* 3. CATEGORY BUDGET CARDS GRID */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#063D32] dark:text-emerald-400">
              Category Budgets ({categoryBudgetProgress.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track individual limits per expenditure area
            </p>
          </div>

          <button
            type="button"
            onClick={openAddCategoryBudget}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-emerald-900/15 bg-white px-3 py-1.5 text-xs font-bold text-[#075B46] hover:bg-[#EAF5EC] transition-all dark:bg-slate-800 dark:border-emerald-800 dark:text-emerald-300"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Set New Category Limit</span>
          </button>
        </div>

        {categoryBudgetProgress.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categoryBudgetProgress.map((item) => {
              const meta = CATEGORY_META[item.category];
              const ratio = Math.min(1, Math.max(0, item.usagePercent / 100));
              const isExceeded = item.alertLevel === 'exceeded';
              const isWarning = item.alertLevel === 'warning';

              return (
                <div
                  key={item.category}
                  className="fintech-card flex flex-col justify-between p-5 rounded-3xl relative overflow-hidden"
                >
                  <div>
                    {/* Header: Icon, Name & Actions */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-12 w-12 items-center justify-center rounded-2xl shadow-xs"
                          style={{ backgroundColor: meta ? `${meta.color}15` : '#075B4615' }}
                        >
                          {CATEGORY_ICONS[item.category] || <Tag className="h-5 w-5 text-slate-500" />}
                        </div>
                        <div>
                          <h4 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                            {item.category}
                          </h4>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isExceeded
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                : isWarning
                                  ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                                  : 'bg-emerald-100 text-[#075B46] dark:bg-emerald-950/60 dark:text-emerald-300'
                            }`}
                          >
                            {isExceeded
                              ? 'Exceeded (100%+)'
                              : isWarning
                                ? 'Near Limit (80%+)'
                                : 'Normal'}
                          </span>
                        </div>
                      </div>

                      {/* Edit & Delete actions */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditCategoryBudget(item.category, item.limitINR)}
                          aria-label={`Edit ${item.category} budget`}
                          className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 hover:bg-[#EAF5EC] hover:text-[#075B46] transition-colors dark:text-slate-400 dark:hover:bg-slate-800"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCat(item.category)}
                          aria-label={`Delete ${item.category} budget`}
                          className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Numeric details */}
                    <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-slate-100 dark:border-slate-800">
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                          Spent / Limit
                        </span>
                        <span className="font-bold text-slate-900 dark:text-slate-100 sensitive-amount tabular-nums">
                          {formatCurrency(item.spentINR, currency)} / {formatCurrency(item.limitINR, currency)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                          {item.remainingINR >= 0 ? 'Remaining' : 'Overspent'}
                        </span>
                        <span
                          className={`font-bold tabular-nums sensitive-amount ${
                            item.remainingINR < 0
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-[#075B46] dark:text-emerald-400'
                          }`}
                        >
                          {formatCurrency(Math.abs(item.remainingINR), currency)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      <span>Progress</span>
                      <span className="tabular-nums">{Math.round(item.usagePercent)}%</span>
                    </div>
                    <div
                      className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                      role="progressbar"
                      aria-valuenow={Math.min(100, Math.round(item.usagePercent))}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${item.category} budget progress`}
                    >
                      <div
                        className={`h-full rounded-full transition-transform duration-500 origin-left ${
                          isExceeded
                            ? 'bg-rose-500'
                            : isWarning
                              ? 'bg-amber-500'
                              : 'bg-[#075B46]'
                        }`}
                        style={{ transform: `scaleX(${ratio})` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="fintech-card p-8 text-center rounded-3xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF5EC] text-[#075B46] dark:bg-emerald-950/60 dark:text-emerald-400 mb-3">
              <Tag className="h-6 w-6" />
            </div>
            <h4 className="font-display text-base font-bold text-[#063D32] dark:text-emerald-300">
              No Category Budgets Configured
            </h4>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Setting category limits for Food, Transport, and Shopping gives you precise control over cash leaks and alerts you before you overspend.
            </p>
            <button
              type="button"
              onClick={openAddCategoryBudget}
              className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-[#075B46] px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#063D32] transition-all"
            >
              <Plus className="h-4 w-4 text-[#C8F55A]" />
              <span>Configure First Category Budget</span>
            </button>
          </div>
        )}
      </div>

      {/* Confirmation Dialog for Category Deletion */}
      <ConfirmModal
        open={Boolean(confirmDeleteCat)}
        title={confirmDeleteCat ? `Remove ${confirmDeleteCat} Budget?` : 'Remove Budget?'}
        message={
          confirmDeleteCat
            ? `This will remove the monthly spending limit for ${confirmDeleteCat}. Your transactions and records will remain completely intact.`
            : ''
        }
        confirmLabel="Remove Limit"
        onCancel={() => setConfirmDeleteCat(null)}
        onConfirm={() => {
          if (confirmDeleteCat) {
            onRemoveCategoryBudget(confirmDeleteCat);
          }
          setConfirmDeleteCat(null);
        }}
      />

      {/* 5. ADD / EDIT BUDGET MODAL */}
      <BudgetModal
        open={budgetModalOpen}
        category={editingCategory}
        currentLimitINR={editingLimitINR}
        existingCategoriesWithBudgets={existingCategoriesWithBudgets}
        currency={currency}
        onClose={() => setBudgetModalOpen(false)}
        onSave={(cat, limitINR) => {
          onSetCategoryBudgetINR(cat, limitINR);
          setBudgetModalOpen(false);
        }}
        onDelete={(cat) => {
          onRemoveCategoryBudget(cat);
          setBudgetModalOpen(false);
        }}
      />

      {/* 7. RECURRING MONTHLY BILLS SECTION */}
      <section
        aria-label="Recurring monthly bills"
        className="fintech-card p-5 sm:p-6 rounded-3xl"
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#075B46]/10 text-[#075B46] dark:bg-emerald-950/60 dark:text-emerald-400">
              <Repeat className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#063D32] dark:text-emerald-400">
                Recurring Monthly Bills
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                One-click logging for regular subscriptions & utilities
              </p>
            </div>
          </div>
          <span className="rounded-xl bg-[#EAF5EC] px-3 py-1 text-xs font-bold text-[#075B46] dark:bg-emerald-950/60 dark:text-emerald-300 tabular-nums">
            {recurringBills.length} active
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {recurringBills.map((bill) => (
            <div
              key={bill.key}
              className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                  {bill.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  <span className="sensitive-amount font-semibold">{formatCurrency(bill.amountINR, currency)}</span> · {bill.category} ·{' '}
                  <span
                    className={
                      bill.loggedThisMonth
                        ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                        : 'text-amber-600 dark:text-amber-400 font-semibold'
                    }
                  >
                    {bill.loggedThisMonth ? 'Logged this month' : 'Due this month'}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLogRecurringBill(bill)}
                aria-label={`Log ${bill.title} now`}
                className="flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl border border-[#075B46]/20 bg-[#EAF5EC]/70 px-4 py-2 text-xs font-bold text-[#075B46] transition-all hover:bg-[#075B46] hover:text-white dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-700 dark:hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Log Now</span>
              </button>
            </div>
          ))}

          {recurringBills.length === 0 && (
            <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Toggle &ldquo;Recurring Monthly&rdquo; when adding a transaction to enable 1-click reminders here.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
