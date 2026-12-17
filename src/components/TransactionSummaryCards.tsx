import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import type { CurrencyCode } from '../types/expense';
import { formatCurrency } from '../utils/currency';
import type { TransactionSummaryMetrics } from '../utils/calculations';

interface TransactionSummaryCardsProps {
  metrics: TransactionSummaryMetrics;
  currency: CurrencyCode;
}

export const TransactionSummaryCards: React.FC<TransactionSummaryCardsProps> = ({
  metrics,
  currency,
}) => {
  return (
    <div
      aria-label="Transaction summary metrics"
      className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
    >
      {/* Total Income */}
      <div className="fintech-card flex items-center justify-between p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Total Income
          </p>
          <p
            data-testid="tx-summary-income"
            className="mt-1 truncate font-display text-xl font-extrabold text-[#075B46] tabular-nums sensitive-amount sm:text-2xl dark:text-[#C8F55A]"
          >
            +{formatCurrency(metrics.totalIncomeINR, currency)}
          </p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EAF5EC] text-[#075B46] dark:bg-emerald-950/70 dark:text-[#C8F55A]">
          <ArrowDownLeft className="h-5 w-5" />
        </div>
      </div>

      {/* Total Expenses */}
      <div className="fintech-card flex items-center justify-between p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Total Expenses
          </p>
          <p
            data-testid="tx-summary-expenses"
            className="mt-1 truncate font-display text-xl font-extrabold text-slate-900 tabular-nums sensitive-amount sm:text-2xl dark:text-slate-100"
          >
            -{formatCurrency(metrics.totalExpensesINR, currency)}
          </p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
          <ArrowUpRight className="h-5 w-5" />
        </div>
      </div>

      {/* Net Balance */}
      <div className="fintech-card flex items-center justify-between p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Net Balance
          </p>
          <p
            data-testid="tx-summary-net"
            className={`mt-1 truncate font-display text-xl font-extrabold tabular-nums sensitive-amount sm:text-2xl ${
              metrics.netBalanceINR >= 0
                ? 'text-[#075B46] dark:text-[#C8F55A]'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {metrics.netBalanceINR >= 0 ? '+' : ''}
            {formatCurrency(metrics.netBalanceINR, currency)}
          </p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#075B46]/10 text-[#075B46] dark:bg-emerald-900/40 dark:text-emerald-300">
          <Wallet className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
};
