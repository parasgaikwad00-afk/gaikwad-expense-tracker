import React from 'react';
import { Plus, SlidersHorizontal, Zap } from 'lucide-react';
import type { CurrencyCode, QuickShortcut } from '../types/expense';
import { formatCurrency } from '../utils/currency';

interface QuickAddBarProps {
  shortcuts: QuickShortcut[];
  currency: CurrencyCode;
  onQuickAdd: (shortcut: QuickShortcut) => void;
  onOpenCustomModal: () => void;
}

export const QuickAddBar: React.FC<QuickAddBarProps> = ({
  shortcuts,
  currency,
  onQuickAdd,
  onOpenCustomModal,
}) => {
  return (
    <section
      aria-label="1-tap quick add"
      className="soft-card border border-slate-200/70 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-violet-500" />
          <h2 className="font-display text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-slate-100">
            1-Tap Quick Add
          </h2>
          <span className="hidden text-xs text-slate-500 sm:inline dark:text-slate-400">
            · Instant log for today
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenCustomModal}
          className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 sm:min-h-[38px] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-violet-500" />
          <span>+ Custom</span>
        </button>
      </div>

      <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto pb-1">
        {shortcuts.map((shortcut) => (
          <button
            key={shortcut.id}
            type="button"
            onClick={() => onQuickAdd(shortcut)}
            className="flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border border-slate-200/90 bg-slate-50/90 px-4 py-2 text-sm font-medium text-slate-800 transition-all hover:border-violet-300 hover:bg-violet-50 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:border-violet-600 dark:hover:bg-violet-950/40"
          >
            <Plus className="h-3.5 w-3.5 text-violet-500" />
            <span>{shortcut.label}</span>
            <span className="tabular-nums text-slate-500 sensitive-amount dark:text-slate-400">
              {formatCurrency(shortcut.amountINR, currency)}
            </span>
          </button>
        ))}
        {shortcuts.length === 0 && (
          <p className="py-2 text-sm text-slate-500 dark:text-slate-400">
            No quick shortcuts yet. Tap + Custom to create one.
          </p>
        )}
      </div>
    </section>
  );
};
