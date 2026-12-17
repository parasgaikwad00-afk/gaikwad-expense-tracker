import React from 'react';
import {
  Calendar,
  Check,
  CreditCard,
  FileText,
  Pencil,
  Receipt,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORY_META,
  type CurrencyCode,
  type Transaction,
} from '../types/expense';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { formatCurrency } from '../utils/currency';
import { parseISODateLocal } from '../utils/calculations';

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  currency: CurrencyCode;
  onClose: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
  onViewReceipt: (txId: string) => void;
}

function formatDetailDate(isoDate: string): string {
  const d = parseISODateLocal(isoDate);
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  currency,
  onClose,
  onEdit,
  onDelete,
  onViewReceipt,
}) => {
  useEscapeKey(Boolean(transaction), onClose);

  if (!transaction) return null;

  const isIncome = transaction.type === 'income';
  const meta = CATEGORY_META[transaction.category];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Transaction details"
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-[#04120E]/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="modal-panel-enter relative w-full max-w-lg rounded-3xl border border-[#DCECE0] bg-white p-6 shadow-2xl dark:border-emerald-800/80 dark:bg-[#0B201A]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close transaction details"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header Badge & Title */}
        <div className="flex items-center gap-3 pr-10">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
              isIncome
                ? 'bg-[#EAF5EC] text-[#075B46] dark:bg-emerald-950/80 dark:text-[#C8F55A]'
                : `${meta?.softBgLight ?? 'bg-slate-100'} ${meta?.softBgDark ?? 'dark:bg-slate-800'} ${meta?.textLight ?? 'text-slate-700'} ${meta?.textDark ?? 'dark:text-slate-300'}`
            }`}
          >
            <span className="font-display text-lg font-extrabold">
              {transaction.title.slice(0, 1).toUpperCase()}
            </span>
          </div>

          <div className="min-w-0">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                isIncome
                  ? 'bg-[#EAF5EC] text-[#075B46] dark:bg-emerald-950/70 dark:text-[#C8F55A]'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {isIncome ? 'Income Inflow' : 'Expense Outflow'}
            </span>
            <h3 className="mt-1 truncate font-display text-xl font-bold text-slate-900 dark:text-slate-100">
              {transaction.title}
            </h3>
          </div>
        </div>

        {/* Amount Centerpiece */}
        <div className="my-6 rounded-2xl bg-[#F4FAF5] p-5 text-center dark:bg-emerald-950/35">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Transaction Amount
          </p>
          <p
            className={`mt-1 font-display text-3xl font-extrabold tabular-nums sensitive-amount sm:text-4xl ${
              isIncome
                ? 'text-[#075B46] dark:text-[#C8F55A]'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {isIncome ? '+' : '-'}
            {formatCurrency(transaction.amountINR, currency)}
          </p>
        </div>

        {/* Attributes List */}
        <div className="space-y-3.5 text-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-emerald-900/50">
            <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <Tag className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
              <span>Category</span>
            </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {transaction.category}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-emerald-900/50">
            <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <CreditCard className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
              <span>Payment Method</span>
            </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {transaction.paymentMethod}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-emerald-900/50">
            <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <Calendar className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
              <span>Date</span>
            </span>
            <span className="font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {formatDetailDate(transaction.date)}
            </span>
          </div>

          {transaction.notes && (
            <div className="border-b border-slate-100 pb-3 dark:border-emerald-900/50">
              <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <FileText className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
                <span>Description / Notes</span>
              </span>
              <p className="mt-1 text-slate-800 dark:text-slate-200">
                {transaction.notes}
              </p>
            </div>
          )}

          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {transaction.recurringMonthly && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                <Check className="h-3 w-3" /> Recurring Monthly
              </span>
            )}
            {transaction.taxDeductible && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Check className="h-3 w-3" /> Tax-Deductible
              </span>
            )}
            {transaction.reimbursable && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                <Check className="h-3 w-3" /> Reimbursable
              </span>
            )}
            {transaction.receiptImage && (
              <button
                type="button"
                onClick={() => onViewReceipt(transaction.id)}
                className="inline-flex items-center gap-1 rounded-xl bg-[#075B46]/10 px-2.5 py-1 text-xs font-semibold text-[#075B46] hover:bg-[#075B46]/20 dark:bg-emerald-900/50 dark:text-[#C8F55A]"
              >
                <Receipt className="h-3 w-3" /> Attached Receipt
              </button>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-emerald-900/60">
          <button
            type="button"
            onClick={() => {
              onClose();
              onDelete(transaction);
            }}
            className="flex min-h-[44px] items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(transaction);
            }}
            className="flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#075B46] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#063D32]"
          >
            <Pencil className="h-4 w-4" />
            <span>Edit Transaction</span>
          </button>
        </div>
      </div>
    </div>
  );
};
