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
      className="fintech-card p-4 sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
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
          className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DCECE0] bg-[#F4FAF5] px-3.5 py-2 text-sm font-semibold text-[#075B46] transition-all hover:bg-[#EAF5EC] active:scale-[0.98] sm:min-h-[38px] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-[#C8F55A] dark:hover:bg-emerald-900/50"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>+ Custom</span>
        </button>
      </div>

      <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto pb-1">
        {shortcuts.map((shortcut) => (
          <button
            key={shortcut.id}
            type="button"
            onClick={() => onQuickAdd(shortcut)}
            className="flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border border-[#DCECE0] bg-[#F4FAF5]/90 px-4 py-2 text-sm font-semibold text-slate-800 transition-all hover:border-[#075B46]/50 hover:bg-[#EAF5EC] active:scale-[0.98] dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-slate-100 dark:hover:border-[#C8F55A]/50 dark:hover:bg-emerald-950/60"
          >
            <Plus className="h-3.5 w-3.5 text-[#075B46] dark:text-[#C8F55A]" />
            <span>{shortcut.label}</span>
            <span className="tabular-nums text-slate-500 sensitive-amount dark:text-emerald-200/70">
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
