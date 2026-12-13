import React, { useEffect, useRef, useState } from 'react';
import { Camera, Trash2, X } from 'lucide-react';
import {
  CATEGORIES,
  PAYMENT_METHODS,
  type CategoryName,
  type CurrencyCode,
  type PaymentMethod,
  type Transaction,
  type TransactionType,
} from '../types/expense';
import { formatLocalDateISO } from '../utils/calculations';
import { convertFromINR, convertToINR, CURRENCIES } from '../utils/currency';
import { compressReceiptImage } from '../utils/imageCompress';

import type { ParsedEntryPrefill } from './SmartEntryModal';

interface TransactionModalProps {
  open: boolean;
  editingTransaction: Transaction | null;
  prefill?: ParsedEntryPrefill | null;
  currency: CurrencyCode;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    title: string;
    amountINR: number;
    type: TransactionType;
    category: CategoryName;
    paymentMethod: PaymentMethod;
    date: string;
    recurringMonthly: boolean;
    notes: string;
    receiptImage?: string;
    taxDeductible: boolean;
    reimbursable: boolean;
  }) => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  open,
  editingTransaction,
  prefill,
  currency,
  onClose,
  onSave,
}) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [category, setCategory] = useState<CategoryName>('Food & Dining');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Digital Wallet / UPI');
  const [date, setDate] = useState(formatLocalDateISO());
  const [recurringMonthly, setRecurringMonthly] = useState(false);
  const [taxDeductible, setTaxDeductible] = useState(false);
  const [reimbursable, setReimbursable] = useState(false);
  const [receiptImage, setReceiptImage] = useState<string | undefined>(undefined);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const receiptInputRef = useRef<HTMLInputElement>(null);
  const currencyCfg = CURRENCIES[currency];

  useEffect(() => {
    if (!open) return;
    if (editingTransaction) {
      setType(editingTransaction.type);
      setTitle(editingTransaction.title);
      const displayVal = convertFromINR(editingTransaction.amountINR, currency);
      setAmountInput(
        currencyCfg.decimals === 0 ? String(Math.round(displayVal)) : displayVal.toFixed(2)
      );
      setCategory(editingTransaction.category);
      setPaymentMethod(editingTransaction.paymentMethod);
      setDate(editingTransaction.date);
      setRecurringMonthly(editingTransaction.recurringMonthly);
      setTaxDeductible(Boolean(editingTransaction.taxDeductible));
      setReimbursable(Boolean(editingTransaction.reimbursable));
      setReceiptImage(editingTransaction.receiptImage);
      setNotes(editingTransaction.notes ?? '');
    } else if (prefill) {
      setType(prefill.type);
      setTitle(prefill.title);
      const displayVal = convertFromINR(prefill.amountINR, currency);
      setAmountInput(
        currencyCfg.decimals === 0 ? String(Math.round(displayVal)) : displayVal.toFixed(2)
      );
      setCategory(prefill.category);
      setPaymentMethod(prefill.paymentMethod);
      setDate(prefill.date);
      setRecurringMonthly(false);
      setTaxDeductible(false);
      setReimbursable(false);
      setReceiptImage(prefill.receiptImage);
      setNotes(prefill.notes ?? '');
    } else {
      setType('expense');
      setTitle('');
      setAmountInput('');
      setCategory('Food & Dining');
      setPaymentMethod('Digital Wallet / UPI');
      setDate(formatLocalDateISO());
      setRecurringMonthly(false);
      setTaxDeductible(false);
      setReimbursable(false);
      setReceiptImage(undefined);
      setNotes('');
    }
    setError('');
  }, [open, editingTransaction, prefill, currency, currencyCfg.decimals]);

  if (!open) return null;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    if (nextType === 'income') {
      setCategory('Income / Salary');
      setRecurringMonthly(false);
      setTaxDeductible(false);
      setReimbursable(false);
    } else if (category === 'Income / Salary') {
      setCategory('Food & Dining');
    }
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const compressed = await compressReceiptImage(file);
      setReceiptImage(compressed);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to attach receipt image.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const numericAmount = Number(amountInput);

    if (!trimmedTitle) {
      setError('Please enter a short description for this entry.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount greater than zero.');
      return;
    }
    if (!date) {
      setError('Please select a date.');
      return;
    }

    onSave({
      id: editingTransaction?.id,
      title: trimmedTitle,
      amountINR: convertToINR(numericAmount, currency),
      type,
      category,
      paymentMethod,
      date,
      recurringMonthly: type === 'expense' ? recurringMonthly : false,
      notes: notes.trim(),
      receiptImage,
      taxDeductible: type === 'expense' ? taxDeductible : false,
      reimbursable: type === 'expense' ? reimbursable : false,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-3xl sm:p-6 dark:bg-slate-900">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden dark:bg-slate-700" />

        <div className="flex items-center justify-between gap-3">
          <h2
            id="tx-modal-title"
            className="font-display text-lg font-bold text-slate-900 dark:text-slate-100"
          >
            {editingTransaction ? 'Edit Transaction' : 'New Transaction'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close transaction modal"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Expense vs Income segmented toggle */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => handleTypeSwitch('expense')}
              className={`min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
                type === 'expense'
                  ? 'bg-white text-rose-600 shadow-xs dark:bg-slate-700 dark:text-rose-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('income')}
              className={`min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
                type === 'income'
                  ? 'bg-white text-emerald-600 shadow-xs dark:bg-slate-700 dark:text-emerald-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Income / Refund
            </button>
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-amount"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Amount ({currency})
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-semibold text-slate-500">
                  {currencyCfg.symbol.trim()}
                </span>
                <input
                  id="tx-amount"
                  type="number"
                  step="any"
                  min="0.01"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    setError('');
                  }}
                  placeholder="0"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-base font-semibold text-slate-900 tabular-nums focus:border-violet-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="tx-title"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Description
            </label>
            <input
              id="tx-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder={type === 'income' ? 'e.g., Monthly Salary or Refund' : 'e.g., Afternoon Chai & Snacks'}
              maxLength={80}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-base text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Category & Payment Method */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-category"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Category
              </label>
              <select
                id="tx-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryName)}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tx-payment"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Payment Method
              </label>
              <select
                id="tx-payment"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Expense Flags: Recurring, Tax-Deductible, Reimbursable */}
          {type === 'expense' && (
            <div className="space-y-2">
              <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
                <div>
                  <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Recurring Monthly
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Add to Recurring Bills for 1-click logging each month
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={recurringMonthly}
                  onChange={(e) => setRecurringMonthly(e.target.checked)}
                  className="h-5 w-5 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                />
              </label>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 dark:border-slate-800 dark:bg-slate-800/60">
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Tax-Deductible
                  </span>
                  <input
                    type="checkbox"
                    checked={taxDeductible}
                    onChange={(e) => setTaxDeductible(e.target.checked)}
                    className="h-5 w-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                </label>

                <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 dark:border-slate-800 dark:bg-slate-800/60">
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Reimbursable
                  </span>
                  <input
                    type="checkbox"
                    checked={reimbursable}
                    onChange={(e) => setReimbursable(e.target.checked)}
                    className="h-5 w-5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Receipt Photo Attachment */}
          <div>
            <input
              ref={receiptInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleReceiptUpload}
              className="sr-only"
              aria-label="Attach receipt photo"
            />
            {receiptImage ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
                <div className="flex items-center gap-3">
                  <img
                    src={receiptImage}
                    alt="Attached receipt"
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                      Receipt attached
                    </span>
                    <button
                      type="button"
                      onClick={() => receiptInputRef.current?.click()}
                      className="text-xs font-medium text-violet-600 hover:underline dark:text-violet-400"
                    >
                      Replace photo
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReceiptImage(undefined)}
                  aria-label="Remove attached receipt"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => receiptInputRef.current?.click()}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-violet-400 hover:bg-violet-50/40 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:border-violet-600"
              >
                <Camera className="h-4 w-4 text-violet-500" />
                <span>Attach Receipt Photo (Optional)</span>
              </button>
            )}
          </div>

          {/* Optional Notes */}
          <div>
            <label
              htmlFor="tx-notes"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Notes <span className="text-slate-400">(optional)</span>
            </label>
            <textarea
              id="tx-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Merchant, split details, or reminder..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-600"
            >
              {editingTransaction ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
