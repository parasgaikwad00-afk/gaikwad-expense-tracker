import React from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Car,
  Clapperboard,
  GraduationCap,
  HeartPulse,
  Plus,
  Receipt,
  ShoppingBag,
  Utensils,
  Wallet,
} from 'lucide-react';
import {
  CATEGORY_META,
  type CategoryName,
  type CurrencyCode,
  type Transaction,
} from '../types/expense';
import { getRecentTransactions, parseISODateLocal } from '../utils/calculations';
import { formatCurrency } from '../utils/currency';

interface RecentTransactionsCardProps {
  transactions: Transaction[];
  currency: CurrencyCode;
  onSeeAll: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onAddTransaction: () => void;
}

const CATEGORY_ICON_MAP: Record<CategoryName, React.FC<{ className?: string }>> = {
  'Food & Dining': Utensils,
  Transport: Car,
  Shopping: ShoppingBag,
  'Bills & Utilities': Receipt,
  'Health & Fitness': HeartPulse,
  Entertainment: Clapperboard,
  Education: GraduationCap,
  'Income / Salary': Wallet,
};

function formatShortDate(isoDate: string): string {
  const date = parseISODateLocal(isoDate);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const RecentTransactionsCard: React.FC<RecentTransactionsCardProps> = ({
  transactions,
  currency,
  onSeeAll,
  onEditTransaction,
  onAddTransaction,
}) => {
  const recent = getRecentTransactions(transactions, 5);

  return (
    <section
      aria-label="Recent transactions"
      className="fintech-card p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            Recent Transactions
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {recent.length > 0
              ? `Latest ${recent.length} ${recent.length === 1 ? 'transaction' : 'transactions'} from your ledger`
              : 'Your recent activity appears here'}
          </p>
        </div>

        <button
          type="button"
          onClick={onSeeAll}
          className="flex min-h-[44px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-[#075B46] transition-colors hover:bg-[#EAF5EC] sm:min-h-[36px] sm:text-sm dark:text-[#C8F55A] dark:hover:bg-emerald-950/60"
        >
          <span>See All</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {recent.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C6E4CE] bg-[#F4FAF5] py-10 text-center dark:border-emerald-800/70 dark:bg-emerald-950/30">
          <p className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            No transactions yet
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
            Add your first expense or income entry to see recent activity here.
          </p>
          <button
            type="button"
            onClick={onAddTransaction}
            className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#075B46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#063D32]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Transaction</span>
          </button>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-[#EAF5EC] dark:divide-emerald-900/60">
          {recent.map((tx) => {
            const isIncome = tx.type === 'income';
            const meta = CATEGORY_META[tx.category];
            const CategoryIcon = CATEGORY_ICON_MAP[tx.category] ?? Wallet;

            return (
              <li key={tx.id}>
                <button
                  type="button"
                  onClick={() => onEditTransaction(tx)}
                  className="group -mx-2 flex w-[calc(100%+1rem)] items-center justify-between gap-3 rounded-2xl px-2 py-3 text-left transition-colors hover:bg-[#F4FAF5] dark:hover:bg-emerald-950/40"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${
                        isIncome
                          ? 'bg-[#EAF5EC] text-[#075B46] dark:bg-emerald-950/70 dark:text-[#C8F55A]'
                          : `${meta?.softBgLight ?? 'bg-slate-100'} ${meta?.softBgDark ?? 'dark:bg-slate-800'} ${meta?.textLight ?? 'text-slate-700'} ${meta?.textDark ?? 'dark:text-slate-300'}`
                      }`}
                    >
                      <CategoryIcon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {tx.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        <span>{tx.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{formatShortDate(tx.date)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end">
                    <span
                      className={`font-display text-sm font-bold tabular-nums sensitive-amount sm:text-base ${
                        isIncome
                          ? 'text-[#075B46] dark:text-[#C8F55A]'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatCurrency(tx.amountINR, currency)}
                    </span>

                    <span
                      className={`mt-0.5 inline-flex items-center gap-0.5 text-[11px] font-semibold ${
                        isIncome
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowDownLeft className="h-3 w-3" />
                      ) : (
                        <ArrowUpRight className="h-3 w-3" />
                      )}
                      <span>{isIncome ? 'Income' : 'Expense'}</span>
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
