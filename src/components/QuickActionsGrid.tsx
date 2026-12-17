import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  ListOrdered,
} from 'lucide-react';

interface QuickActionsGridProps {
  onAddExpense: () => void;
  onAddIncome: () => void;
  onViewTransactions: () => void;
  onViewAnalytics: () => void;
}

export const QuickActionsGrid: React.FC<QuickActionsGridProps> = ({
  onAddExpense,
  onAddIncome,
  onViewTransactions,
  onViewAnalytics,
}) => {
  const actions = [
    {
      id: 'add-expense',
      label: 'Add Expense',
      subtitle: 'Log spending',
      icon: ArrowUpRight,
      iconWrapperClass:
        'bg-[#075B46] text-[#C8F55A] group-hover:bg-[#063D32]',
      onClick: onAddExpense,
    },
    {
      id: 'add-income',
      label: 'Add Income',
      subtitle: 'Record inflow',
      icon: ArrowDownLeft,
      iconWrapperClass:
        'bg-[#EAF5EC] text-[#075B46] ring-1 ring-[#C6E4CE] group-hover:bg-[#C8F55A] group-hover:text-[#063D32] dark:bg-emerald-950/60 dark:text-[#C8F55A] dark:ring-emerald-800',
      onClick: onAddIncome,
    },
    {
      id: 'transactions',
      label: 'Transactions',
      subtitle: 'Full history',
      icon: ListOrdered,
      iconWrapperClass:
        'bg-[#EAF5EC] text-[#075B46] ring-1 ring-[#C6E4CE] group-hover:bg-[#075B46] group-hover:text-white dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800',
      onClick: onViewTransactions,
    },
    {
      id: 'analytics',
      label: 'Analytics',
      subtitle: 'Trends & charts',
      icon: BarChart3,
      iconWrapperClass:
        'bg-[#EAF5EC] text-[#075B46] ring-1 ring-[#C6E4CE] group-hover:bg-[#075B46] group-hover:text-white dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800',
      onClick: onViewAnalytics,
    },
  ];

  return (
    <section aria-label="Quick actions" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.id}
            type="button"
            onClick={action.onClick}
            className="fintech-card group flex min-h-[76px] items-center gap-3 rounded-2xl p-3.5 text-left transition-all active:scale-[0.98] sm:p-4"
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors ${action.iconWrapperClass}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block truncate font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                {action.label}
              </span>
              <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                {action.subtitle}
              </span>
            </div>
          </button>
        );
      })}
    </section>
  );
};
