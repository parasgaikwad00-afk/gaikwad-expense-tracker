import React, { useMemo } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Car,
  Clapperboard,
  FileText,
  FilterX,
  GraduationCap,
  HeartPulse,
  Pencil,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  Utensils,
  Wallet,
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
import { formatDateGroupHeading } from '../utils/calculations';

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
  onSelectTransaction: (tx: Transaction) => void;
  onOpenAddModal: () => void;
  onOpenReceiptGallery: (txId?: string) => void;
  onExportPdf: () => void;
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
  onSelectTransaction,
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

  // Group transactions by date heading
  const groupedTransactions = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const tx of transactions) {
      const heading = formatDateGroupHeading(tx.date);
      const list = map.get(heading) ?? [];
      list.push(tx);
      map.set(heading, list);
    }
    return Array.from(map.entries());
  }, [transactions]);

  return (
    <section
      aria-label="Transaction history"
      className="fintech-card p-5 sm:p-6"
    >
      {/* Header & Actions */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h2 className="font-display text-lg font-extrabold tracking-tight text-[#063D32] sm:text-xl dark:text-white">
            Activity Ledger
          </h2>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
            Showing {transactions.length} of {totalCount} recorded entries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenReceiptGallery()}
            className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-2xl border border-[#C6E4CE] bg-white px-3.5 py-2 text-xs font-bold text-[#075B46] transition-colors hover:bg-[#EAF5EC] sm:min-h-[40px] dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-[#C8F55A]"
          >
            <Receipt className="h-4 w-4" />
            <span>Receipts ({receiptCount})</span>
          </button>

          <button
            type="button"
            onClick={onExportPdf}
            className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-2xl border border-[#C6E4CE] bg-white px-3.5 py-2 text-xs font-bold text-[#075B46] transition-colors hover:bg-[#EAF5EC] sm:min-h-[40px] dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-[#C8F55A]"
          >
            <FileText className="h-4 w-4" />
            <span>Export PDF</span>
          </button>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-2xl bg-[#075B46] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#063D32] sm:min-h-[40px]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {/* Modern Search & Filtering Interface */}
      <div className="mt-5 space-y-3.5 rounded-2xl border border-[#DCECE0] bg-[#F4FAF5] p-4 dark:border-emerald-800/70 dark:bg-emerald-950/30">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {/* Live Search */}
          <div className="relative lg:col-span-4">
            <label htmlFor="tx-search" className="sr-only">
              Search transactions
            </label>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="tx-search"
              type="search"
              value={filters.search}
              onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
              placeholder="Search title, description, category..."
              className="min-h-[44px] w-full rounded-xl border border-[#C6E4CE] bg-white py-2 pr-3 pl-10 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#075B46] focus:bg-white focus:outline-none sm:text-sm dark:border-emerald-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          {/* Category Filter */}
          <div className="lg:col-span-2">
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
              className="min-h-[44px] w-full rounded-xl border border-[#C6E4CE] bg-white px-3 py-2 text-base text-slate-800 focus:border-[#075B46] focus:outline-none sm:text-sm dark:border-emerald-700 dark:bg-slate-900 dark:text-slate-200"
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
          <div className="lg:col-span-2">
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
              className="min-h-[44px] w-full rounded-xl border border-[#C6E4CE] bg-white px-3 py-2 text-base text-slate-800 focus:border-[#075B46] focus:outline-none sm:text-sm dark:border-emerald-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="All">All Payments</option>
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm} value={pm}>
                  {pm}
                </option>
              ))}
            </select>
          </div>

          {/* Tag Filter */}
          <div className="lg:col-span-2">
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
              className="min-h-[44px] w-full rounded-xl border border-[#C6E4CE] bg-white px-3 py-2 text-base text-slate-800 focus:border-[#075B46] focus:outline-none sm:text-sm dark:border-emerald-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="all">All Tags</option>
              <option value="taxDeductible">Tax-Deductible</option>
              <option value="reimbursable">Reimbursable</option>
              <option value="hasReceipt">Has Receipt</option>
            </select>
          </div>

          {/* Sort Order */}
          <div className="lg:col-span-2">
            <label htmlFor="tx-sort" className="sr-only">
              Sort transactions
            </label>
            <select
              id="tx-sort"
              value={filters.sortBy}
              onChange={(e) =>
                onChangeFilters({ ...filters, sortBy: e.target.value as SortOption })
              }
              className="min-h-[44px] w-full rounded-xl border border-[#C6E4CE] bg-white px-3 py-2 text-base text-slate-800 focus:border-[#075B46] focus:outline-none sm:text-sm dark:border-emerald-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
          </div>
        </div>

        {/* Date Range Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">Date Range:</span>
            <input
              type="date"
              aria-label="From date"
              value={filters.dateFrom}
              onChange={(e) => onChangeFilters({ ...filters, dateFrom: e.target.value })}
              className="min-h-[38px] rounded-xl border border-[#C6E4CE] bg-white px-3 py-1 text-sm text-slate-800 dark:border-emerald-700 dark:bg-slate-900 dark:text-slate-200"
            />
            <span>to</span>
            <input
              type="date"
              aria-label="To date"
              value={filters.dateTo}
              onChange={(e) => onChangeFilters({ ...filters, dateTo: e.target.value })}
              className="min-h-[38px] rounded-xl border border-[#C6E4CE] bg-white px-3 py-1 text-sm text-slate-800 dark:border-emerald-700 dark:bg-slate-900 dark:text-slate-200"
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-xs font-bold text-[#075B46] shadow-xs hover:bg-[#EAF5EC] dark:bg-emerald-900 dark:text-[#C8F55A]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Transaction List / Empty States */}
      {totalCount === 0 ? (
        <div
          data-testid="tx-empty-state"
          className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C6E4CE] bg-[#F4FAF5] py-14 text-center dark:border-emerald-800/70 dark:bg-emerald-950/30"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#075B46] shadow-xs dark:bg-emerald-900 dark:text-[#C8F55A]">
            <Wallet className="h-6 w-6" />
          </div>
          <p className="mt-3 font-display text-base font-bold text-slate-900 dark:text-slate-100">
            No transactions yet
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
            Tap Add Entry above or Add Transaction below to record your first income or expense.
          </p>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="mt-4 flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#075B46] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#063D32]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Transaction</span>
          </button>
        </div>
      ) : transactions.length === 0 ? (
        <div
          data-testid="tx-filtered-empty-state"
          className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C6E4CE] bg-[#F4FAF5] py-14 text-center dark:border-emerald-800/70 dark:bg-emerald-950/30"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#075B46] shadow-xs dark:bg-emerald-900 dark:text-[#C8F55A]">
            <FilterX className="h-6 w-6" />
          </div>
          <p className="mt-3 font-display text-base font-bold text-slate-900 dark:text-slate-100">
            No transactions match your filters
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
            Try clearing your search terms, changing the category, or resetting active filters.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#C6E4CE] bg-white px-4 py-2 text-xs font-bold text-[#075B46] shadow-xs hover:bg-[#EAF5EC] dark:border-emerald-800 dark:bg-emerald-900 dark:text-[#C8F55A]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset All Filters</span>
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {groupedTransactions.map(([heading, group]) => (
            <div key={heading} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold tracking-wider uppercase text-[#075B46] dark:text-[#C8F55A]">
                  {heading}
                </span>
                <span className="h-px flex-1 bg-[#DCECE0] dark:bg-emerald-900/60" aria-hidden="true" />
                <span className="text-xs font-medium text-slate-400 tabular-nums">
                  {group.length} {group.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              <ul className="space-y-2.5">
                {group.map((tx) => {
                  const isIncome = tx.type === 'income';
                  const meta = CATEGORY_META[tx.category];
                  const CategoryIcon = CATEGORY_ICON_MAP[tx.category] ?? Wallet;

                  return (
                    <li key={tx.id}>
                      <div className="group fintech-card flex items-center justify-between gap-2 rounded-2xl p-3.5 transition-all hover:border-[#075B46]/40 sm:gap-3 sm:p-4">
                        <button
                          type="button"
                          onClick={() => onSelectTransaction(tx)}
                          aria-label={`View details for ${tx.title}`}
                          className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-xl text-left focus-visible:outline-none"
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
                              <p className="truncate text-sm font-bold text-slate-900 sm:text-base dark:text-slate-100">
                                {tx.title}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                <span>{tx.category}</span>
                                <span aria-hidden="true"> · </span>
                                <span>{tx.paymentMethod}</span>
                                {tx.notes && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span className="italic">{tx.notes}</span>
                                  </>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="shrink-0 text-right">
                            <p
                              className={`font-display text-sm font-extrabold tabular-nums sensitive-amount sm:text-base ${
                                isIncome
                                  ? 'text-[#075B46] dark:text-[#C8F55A]'
                                  : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {isIncome ? '+' : '-'}
                              {formatCurrency(tx.amountINR, currency)}
                            </p>
                            <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                              {isIncome ? 'Income' : 'Expense'}
                            </p>
                          </div>
                        </button>

                        <div className="flex shrink-0 items-center gap-1 opacity-90 sm:opacity-0 sm:transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                          {tx.receiptImage && (
                            <button
                              type="button"
                              onClick={() => onOpenReceiptGallery(tx.id)}
                              aria-label="View receipt"
                              title="View receipt"
                              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#075B46] hover:bg-[#EAF5EC] dark:text-[#C8F55A] dark:hover:bg-emerald-950/60"
                            >
                              <Receipt className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onEditTransaction(tx)}
                            aria-label={`Edit ${tx.title}`}
                            title="Edit"
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-[#075B46] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-[#C8F55A]"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTransaction(tx)}
                            aria-label={`Delete ${tx.title}`}
                            title="Delete"
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
