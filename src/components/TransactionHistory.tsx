import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  Pencil,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_META,
  PAYMENT_METHODS,
  type CategoryName,
  type CurrencyCode,
  type FilterState,
  type PaymentMethod,
  type SortOption,
  type TagFilterOption,
  type Transaction,
} from '../types/expense';
import { formatCurrency } from '../utils/currency';

interface TransactionHistoryProps {
  transactions: Transaction[];
  totalCount: number;
  receiptCount: number;
  filters: FilterState;
  onChangeFilters: (next: FilterState) => void;
  onResetFilters: () => void;
  currency: CurrencyCode;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (tx: Transaction) => void;
  onOpenAddModal: () => void;
  onOpenReceiptGallery: (txId?: string) => void;
  onExportPdf: () => void;
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  transactions,
  totalCount,
  receiptCount,
  filters,
  onChangeFilters,
  onResetFilters,
  currency,
  onEditTransaction,
  onDeleteTransaction,
  onOpenAddModal,
  onOpenReceiptGallery,
  onExportPdf,
}) => {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.category !== 'All' ||
    filters.paymentMethod !== 'All' ||
    filters.dateFrom !== '' ||
    filters.dateTo !== '' ||
    filters.tagFilter !== 'all' ||
    filters.sortBy !== 'newest';

  return (
    <section
      aria-label="Transaction history"
      className="soft-card border border-slate-200/70 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            Transaction History
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 tabular-nums dark:text-slate-400">
            Showing {transactions.length} of {totalCount} entries
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenReceiptGallery()}
            className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 sm:min-h-[38px] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Receipt className="h-3.5 w-3.5 text-violet-500" />
            <span>Receipts ({receiptCount})</span>
          </button>

          <button
            type="button"
            onClick={onExportPdf}
            className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 sm:min-h-[38px] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <FileText className="h-3.5 w-3.5 text-rose-500" />
            <span>Export PDF</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 sm:min-h-[38px] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5 text-violet-500" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
        {/* Live Search */}
        <div className="relative sm:col-span-2">
          <label htmlFor="tx-search" className="sr-only">
            Search transactions
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="tx-search"
            type="search"
            value={filters.search}
            onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
            placeholder="Search title, notes, category..."
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-10 text-base text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
          />
        </div>

        {/* Category Filter */}
        <div>
          <label htmlFor="tx-category-filter" className="sr-only">
            Filter by category
          </label>
          <select
            id="tx-category-filter"
            value={filters.category}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                category: e.target.value as CategoryName | 'All',
              })
            }
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-800 focus:border-violet-500 focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Payment Method Filter */}
        <div>
          <label htmlFor="tx-payment-filter" className="sr-only">
            Filter by payment method
          </label>
          <select
            id="tx-payment-filter"
            value={filters.paymentMethod}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                paymentMethod: e.target.value as PaymentMethod | 'All',
              })
            }
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-800 focus:border-violet-500 focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="All">All Payments</option>
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </select>
        </div>

        {/* Tag Filter (Tax / Reimbursable / Receipt) */}
        <div>
          <label htmlFor="tx-tag-filter" className="sr-only">
            Filter by tag or receipt
          </label>
          <select
            id="tx-tag-filter"
            value={filters.tagFilter}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                tagFilter: e.target.value as TagFilterOption,
              })
            }
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-800 focus:border-violet-500 focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Tags</option>
            <option value="taxDeductible">Tax-Deductible</option>
            <option value="reimbursable">Reimbursable</option>
            <option value="hasReceipt">Has Receipt</option>
          </select>
        </div>

        {/* Date From */}
        <div>
          <label htmlFor="tx-date-from" className="sr-only">
            From date
          </label>
          <input
            id="tx-date-from"
            type="date"
            aria-label="From date"
            value={filters.dateFrom}
            onChange={(e) => onChangeFilters({ ...filters, dateFrom: e.target.value })}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-800 focus:border-violet-500 focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          />
        </div>

        {/* Sort Order */}
        <div>
          <label htmlFor="tx-sort" className="sr-only">
            Sort transactions
          </label>
          <select
            id="tx-sort"
            value={filters.sortBy}
            onChange={(e) =>
              onChangeFilters({ ...filters, sortBy: e.target.value as SortOption })
            }
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-800 focus:border-violet-500 focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Amount</option>
            <option value="lowest">Lowest Amount</option>
          </select>
        </div>
      </div>

      {/* Optional Date To row when Date From is active */}
      {(filters.dateFrom || filters.dateTo) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <label htmlFor="tx-date-to" className="font-medium">
            To date:
          </label>
          <input
            id="tx-date-to"
            type="date"
            value={filters.dateTo}
            onChange={(e) => onChangeFilters({ ...filters, dateTo: e.target.value })}
            className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-base text-slate-800 sm:min-h-[38px] sm:text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          />
        </div>
      )}

      {/* List / Empty States */}
      {totalCount === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-12 text-center dark:border-slate-800">
          <p className="font-display text-base font-semibold text-slate-800 dark:text-slate-200">
            No transactions yet
          </p>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Tap any 1-tap shortcut above or add your first expense or income entry to start tracking.
          </p>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="mt-4 flex min-h-[44px] items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-600"
          >
            <Plus className="h-4 w-4" />
            <span>Log First Entry</span>
          </button>
        </div>
      ) : transactions.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-12 text-center dark:border-slate-800">
          <p className="font-display text-base font-semibold text-slate-800 dark:text-slate-200">
            No matching transactions
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try adjusting your search keywords, category, tag, or date range.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
          {transactions.map((tx) => {
            const isIncome = tx.type === 'income';
            const meta = CATEGORY_META[tx.category];
            return (
              <li
                key={tx.id}
                className="flex flex-col justify-between gap-3 py-3.5 transition-colors sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                      isIncome
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400'
                        : `${meta?.softBgLight ?? 'bg-slate-100'} ${meta?.softBgDark ?? 'dark:bg-slate-800'} ${meta?.textLight ?? 'text-slate-600'} ${meta?.textDark ?? 'dark:text-slate-300'}`
                    }`}
                  >
                    {isIncome ? (
                      <ArrowDownLeft className="h-5 w-5" />
                    ) : (
                      <ArrowUpRight className="h-5 w-5" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-100">
                      {tx.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span>{tx.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{tx.paymentMethod}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{tx.date}</span>
                      {tx.recurringMonthly && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="font-medium text-sky-600 dark:text-sky-400">
                            Recurring monthly
                          </span>
                        </>
                      )}
                      {tx.taxDeductible && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            Tax-Deductible
                          </span>
                        </>
                      )}
                      {tx.reimbursable && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="font-semibold text-sky-600 dark:text-sky-400">
                            Reimbursable
                          </span>
                        </>
                      )}
                    </p>
                    {tx.notes && (
                      <p className="mt-1 truncate text-xs text-slate-500 italic dark:text-slate-400">
                        {tx.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pl-13 sm:justify-end sm:pl-0">
                  <span
                    className={`font-display text-base font-bold tabular-nums sensitive-amount ${
                      isIncome
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatCurrency(tx.amountINR, currency)}
                  </span>

                  <div className="flex items-center gap-1">
                    {tx.receiptImage && (
                      <button
                        type="button"
                        onClick={() => onOpenReceiptGallery(tx.id)}
                        aria-label={`View receipt for ${tx.title}`}
                        title="View attached receipt"
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-violet-600 transition-colors hover:bg-violet-50 dark:text-violet-400 dark:hover:bg-violet-950/40"
                      >
                        <Receipt className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onEditTransaction(tx)}
                      aria-label={`Edit ${tx.title}`}
                      title={`Edit ${tx.title}`}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-violet-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-violet-400"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTransaction(tx)}
                      aria-label={`Delete ${tx.title}`}
                      title={`Delete ${tx.title}`}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
