import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Car,
  Check,
  Film,
  Heart,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import {
  CATEGORY_META,
  EXPENSE_CATEGORIES,
  type CategoryName,
  type CurrencyCode,
} from '../types/expense';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { convertFromINR, convertToINR, CURRENCIES, formatCurrency } from '../utils/currency';

interface BudgetModalProps {
  open: boolean;
  category?: CategoryName | null;
  currentLimitINR?: number;
  existingCategoriesWithBudgets: CategoryName[];
  currency: CurrencyCode;
  onClose: () => void;
  onSave: (category: CategoryName, limitINR: number) => void;
  onDelete?: (category: CategoryName) => void;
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

export const BudgetModal: React.FC<BudgetModalProps> = ({
  open,
  category,
  currentLimitINR,
  existingCategoriesWithBudgets,
  currency,
  onClose,
  onSave,
  onDelete,
}) => {
  const isEditing = Boolean(category && currentLimitINR && currentLimitINR > 0);
  const [selectedCategory, setSelectedCategory] = useState<CategoryName>('Food & Dining');
  const [amountInput, setAmountInput] = useState('');
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const currencyCfg = CURRENCIES[currency];

  useEffect(() => {
    if (!open) {
      setShowDeleteConfirm(false);
      return;
    }

    if (category) {
      setSelectedCategory(category);
    } else {
      // Pick first expense category that doesn't yet have a budget set
      const firstAvailable =
        EXPENSE_CATEGORIES.find((c) => !existingCategoriesWithBudgets.includes(c)) ??
        EXPENSE_CATEGORIES[0];
      setSelectedCategory(firstAvailable);
    }

    if (currentLimitINR && currentLimitINR > 0) {
      const converted = convertFromINR(currentLimitINR, currency);
      setAmountInput(
        currencyCfg.decimals === 0 ? String(Math.round(converted)) : converted.toFixed(2)
      );
    } else {
      setAmountInput('');
    }

    setError('');
    setShowDeleteConfirm(false);
  }, [open, category, currentLimitINR, existingCategoriesWithBudgets, currency, currencyCfg.decimals]);

  useEscapeKey(open, onClose);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amountInput);
    if (!Number.isFinite(num) || num <= 0) {
      setError('Please enter a valid monthly limit greater than zero.');
      return;
    }

    onSave(selectedCategory, convertToINR(num, currency));
    onClose();
  };

  const handleDelete = () => {
    if (onDelete && category) {
      onDelete(category);
      onClose();
    }
  };

  const quickPresets = [2000, 5000, 10000, 20000].map((inr) => {
    const val = convertFromINR(inr, currency);
    return currencyCfg.decimals === 0 ? Math.round(val) : Math.round(val);
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
    >
      <div
        className="modal-backdrop-enter fixed inset-0 bg-[#063D32]/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="modal-panel-enter relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-[2.5rem] border border-[#EAF5EC] bg-white p-6 shadow-2xl sm:max-w-lg sm:rounded-[2.5rem] sm:p-8 dark:border-emerald-900/70 dark:bg-[#0B201A]">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-300 sm:hidden dark:bg-emerald-800" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2
              id="budget-modal-title"
              className="font-display text-xl font-bold text-[#063D32] dark:text-emerald-400"
            >
              {isEditing ? `Edit ${selectedCategory} Budget` : 'Set New Category Budget'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Set monthly spending targets to prevent overspending
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close budget modal"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl bg-slate-100 text-slate-600 hover:bg-[#075B46] hover:text-white transition-all dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Category Selection Grid */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#063D32] dark:text-slate-300">
              Select Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {EXPENSE_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat;
                const hasExisting =
                  existingCategoriesWithBudgets.includes(cat) && cat !== category;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setError('');
                    }}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-2xl border transition-all min-h-[76px] relative ${
                      isSelected
                        ? 'border-[#075B46] bg-[#075B46]/10 text-[#075B46] shadow-sm dark:bg-emerald-950/50 dark:border-emerald-500 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <div className="mb-1 flex h-8 w-8 items-center justify-center rounded-xl bg-white shadow-xs dark:bg-slate-900">
                      {CATEGORY_ICONS[cat] || <Tag className="h-4 w-4 text-slate-500" />}
                    </div>
                    <span className="text-[11px] font-semibold text-center leading-tight truncate w-full">
                      {cat}
                    </span>
                    {hasExisting && (
                      <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-emerald-500" title="Budget configured" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amount Visual Entry Card */}
          <div className="rounded-2xl bg-[#EAF5EC]/70 p-4 border border-[#075B46]/15 text-center dark:bg-slate-800/50 dark:border-slate-700">
            <label
              htmlFor="budget-amount-input"
              className="block text-xs font-semibold uppercase tracking-wider text-[#075B46] dark:text-emerald-400 mb-1"
            >
              Monthly Spending Limit ({currency})
            </label>
            <div className="relative flex items-center justify-center">
              <span className="text-3xl font-extrabold text-[#063D32] dark:text-slate-200 mr-1.5">
                {currencyCfg.symbol.trim()}
              </span>
              <input
                id="budget-amount-input"
                type="number"
                step="any"
                min="1"
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  setError('');
                }}
                placeholder="0"
                className="w-44 text-center text-3xl font-extrabold text-[#063D32] bg-transparent focus:outline-none tabular-nums placeholder:text-slate-300 dark:text-slate-100"
                autoFocus
              />
            </div>

            {/* Quick Presets */}
            <div className="mt-3 flex flex-wrap justify-center items-center gap-1.5 pt-2 border-t border-[#075B46]/10 dark:border-slate-700">
              <span className="text-[11px] font-semibold text-[#075B46]/80 dark:text-emerald-400/80 mr-1">
                Presets:
              </span>
              {quickPresets.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setAmountInput(String(val));
                    setError('');
                  }}
                  className="rounded-xl border border-[#075B46]/20 bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#063D32] hover:bg-[#075B46] hover:text-white transition-colors dark:bg-slate-700 dark:text-slate-200"
                >
                  +{currencyCfg.symbol.trim()}{val.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-600 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {error}
            </p>
          )}

          {/* Delete Confirmation Warning (if deleting) */}
          {showDeleteConfirm && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs dark:border-rose-900/60 dark:bg-rose-950/40">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                <div className="flex-1">
                  <p className="font-bold text-rose-900 dark:text-rose-200">
                    Remove {selectedCategory} budget limit?
                  </p>
                  <p className="mt-0.5 text-rose-700 dark:text-rose-300">
                    This will clear the monthly cap for {selectedCategory}. Past transactions will not be deleted.
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="rounded-xl bg-rose-600 px-3 py-1.5 font-bold text-white hover:bg-rose-700"
                    >
                      Yes, Remove Budget
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      className="rounded-xl border border-rose-300 bg-white px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-50 dark:bg-slate-800 dark:text-slate-200"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 pt-2">
            {isEditing && onDelete && !showDeleteConfirm && (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                aria-label="Delete this category budget"
                className="min-h-[48px] rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-600 hover:bg-rose-100 transition-colors dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}

            <button
              type="submit"
              className="flex-1 min-h-[50px] rounded-2xl bg-[#075B46] px-6 py-3 text-base font-bold text-white shadow-lg shadow-emerald-900/20 hover:bg-[#063D32] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
            >
              <Check className="h-5 w-5 text-[#C8F55A]" />
              <span>{isEditing ? 'Update Budget' : 'Save Budget'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
