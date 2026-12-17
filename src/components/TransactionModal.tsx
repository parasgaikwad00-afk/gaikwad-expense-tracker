import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Trash2,
  X,
  Check,
  Utensils,
  Car,
  ShoppingBag,
  Zap,
  Heart,
  Film,
  BookOpen,
  Wallet,
  Calendar,
  CreditCard,
  Banknote,
  Building2,
  Tag,
} from 'lucide-react';
import {
  CATEGORIES,
  EXPENSE_CATEGORIES,
  PAYMENT_METHODS,
  type CategoryName,
  type CurrencyCode,
  type PaymentMethod,
  type Transaction,
  type TransactionType,
} from '../types/expense';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { formatLocalDateISO } from '../utils/calculations';
import { convertFromINR, convertToINR, CURRENCIES } from '../utils/currency';
import { compressReceiptImage } from '../utils/imageCompress';

import type { ParsedEntryPrefill } from './SmartEntryModal';

interface TransactionModalProps {
  open: boolean;
  editingTransaction: Transaction | null;
  prefill?: ParsedEntryPrefill | null;
  initialType?: TransactionType;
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

const CATEGORY_ICONS: Record<CategoryName, React.ReactNode> = {
  'Food & Dining': <Utensils className="h-5 w-5 text-rose-500" />,
  Transport: <Car className="h-5 w-5 text-sky-500" />,
  Shopping: <ShoppingBag className="h-5 w-5 text-violet-500" />,
  'Bills & Utilities': <Zap className="h-5 w-5 text-amber-500" />,
  'Health & Fitness': <Heart className="h-5 w-5 text-emerald-500" />,
  Entertainment: <Film className="h-5 w-5 text-pink-500" />,
  Education: <BookOpen className="h-5 w-5 text-indigo-500" />,
  'Income / Salary': <Wallet className="h-5 w-5 text-teal-600" />,
};

export const TransactionModal: React.FC<TransactionModalProps> = ({
  open,
  editingTransaction,
  prefill,
  initialType = 'expense',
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
      const nextType: TransactionType = initialType === 'income' ? 'income' : 'expense';
      setType(nextType);
      setTitle('');
      setAmountInput('');
      setCategory(nextType === 'income' ? 'Income / Salary' : 'Food & Dining');
      setPaymentMethod(nextType === 'income' ? 'Bank Transfer' : 'Digital Wallet / UPI');
      setDate(formatLocalDateISO());
      setRecurringMonthly(false);
      setTaxDeductible(false);
      setReimbursable(false);
      setReceiptImage(undefined);
      setNotes('');
    }
    setError('');
  }, [open, editingTransaction, prefill, initialType, currency, currencyCfg.decimals]);

  useEscapeKey(open, onClose);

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
      setError('Please enter a description for this entry.');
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

  const availableCategories = type === 'income' ? ['Income / Salary' as CategoryName] : EXPENSE_CATEGORIES;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div
        className="modal-backdrop-enter fixed inset-0 bg-[#063D32]/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="modal-panel-enter relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-[2.5rem] border border-[#EAF5EC] bg-white p-6 shadow-2xl sm:max-w-xl sm:rounded-[2.5rem] sm:p-8 dark:border-emerald-900/70 dark:bg-[#0B201A]">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-300 sm:hidden dark:bg-emerald-800" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2
              id="tx-modal-title"
              className="font-display text-xl font-bold text-[#063D32] dark:text-emerald-400"
            >
              {editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Securely log your income or expenses
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close transaction modal"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl bg-slate-100 text-slate-600 hover:bg-[#075B46] hover:text-white transition-all dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-700 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-6">
          {/* Income / Expense Segmented Toggle */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#EAF5EC] p-1.5 dark:bg-slate-800/80">
            <button
              type="button"
              onClick={() => handleTypeSwitch('expense')}
              className={`min-h-[48px] rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                type === 'expense'
                  ? 'bg-[#075B46] text-white shadow-md shadow-emerald-900/10'
                  : 'text-[#063D32] hover:bg-white/60 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              <span>Expense</span>
              {type === 'expense' && <span className="h-2 w-2 rounded-full bg-[#C8F55A]" />}
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('income')}
              className={`min-h-[48px] rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                type === 'income'
                  ? 'bg-[#075B46] text-white shadow-md shadow-emerald-900/10'
                  : 'text-[#063D32] hover:bg-white/60 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              <span>Income</span>
              {type === 'income' && <span className="h-2 w-2 rounded-full bg-[#C8F55A]" />}
            </button>
          </div>

          {/* Amount Visual Centrepiece */}
          <div className="rounded-2xl bg-[#EAF5EC]/70 p-4 border border-[#075B46]/10 dark:bg-slate-800/50 dark:border-slate-700 text-center">
            <label
              htmlFor="tx-amount"
              className="block text-xs font-semibold uppercase tracking-wider text-[#075B46] dark:text-emerald-400 mb-1"
            >
              Amount ({currency})
            </label>
            <div className="relative flex items-center justify-center">
              <span className="text-3xl font-extrabold text-[#063D32] dark:text-slate-200 mr-1.5">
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
                placeholder="0.00"
                className="w-48 text-center text-3xl font-extrabold text-[#063D32] bg-transparent focus:outline-none tabular-nums placeholder:text-slate-300 dark:text-slate-100"
                autoFocus
              />
            </div>
          </div>

          {/* Title / Description */}
          <div>
            <label
              htmlFor="tx-title"
              className="mb-1.5 block text-sm font-semibold text-[#063D32] dark:text-slate-300"
            >
              Transaction Title / Description
            </label>
            <input
              id="tx-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder={type === 'income' ? 'e.g., Monthly Salary, Freelance project' : 'e.g., Grocery shopping, Morning Coffee'}
              maxLength={80}
              className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-base font-medium text-slate-900 focus:border-[#075B46] focus:bg-white focus:ring-2 focus:ring-[#075B46]/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Category Selection Grid */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#063D32] dark:text-slate-300">
              Select Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {availableCategories.map((cat) => {
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all min-h-[80px] ${
                      isSelected
                        ? 'border-[#075B46] bg-[#075B46]/10 text-[#075B46] shadow-sm dark:bg-emerald-950/50 dark:border-emerald-500 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-750'
                    }`}
                  >
                    <div className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-xs dark:bg-slate-900">
                      {CATEGORY_ICONS[cat] || <Tag className="h-5 w-5 text-slate-500" />}
                    </div>
                    <span className="text-xs font-semibold text-center leading-tight truncate w-full">
                      {cat}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Payment Method */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-date"
                className="mb-1.5 block text-sm font-semibold text-[#063D32] dark:text-slate-300 flex items-center gap-1.5"
              >
                <Calendar className="h-4 w-4 text-[#075B46]" />
                <span>Date</span>
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-base text-slate-900 focus:border-[#075B46] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="tx-payment"
                className="mb-1.5 block text-sm font-semibold text-[#063D32] dark:text-slate-300 flex items-center gap-1.5"
              >
                <CreditCard className="h-4 w-4 text-[#075B46]" />
                <span>Payment Method</span>
              </label>
              <select
                id="tx-payment"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-base text-slate-900 focus:border-[#075B46] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Expense Flags: Recurring, Tax, Reimbursable */}
          {type === 'expense' && (
            <div className="space-y-3 pt-1">
              <label className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60 transition-colors hover:border-[#075B46]/40">
                <div>
                  <span className="block text-sm font-bold text-[#063D32] dark:text-slate-200">
                    Recurring Monthly
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Add to Recurring Bills for 1-click monthly logging
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={recurringMonthly}
                  onChange={(e) => setRecurringMonthly(e.target.checked)}
                  className="h-5 w-5 rounded border-slate-300 text-[#075B46] focus:ring-[#075B46]"
                />
              </label>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Tax-Deductible
                  </span>
                  <input
                    type="checkbox"
                    checked={taxDeductible}
                    onChange={(e) => setTaxDeductible(e.target.checked)}
                    className="h-5 w-5 rounded border-slate-300 text-[#075B46] focus:ring-[#075B46]"
                  />
                </label>

                <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Reimbursable
                  </span>
                  <input
                    type="checkbox"
                    checked={reimbursable}
                    onChange={(e) => setReimbursable(e.target.checked)}
                    className="h-5 w-5 rounded border-slate-300 text-[#075B46] focus:ring-[#075B46]"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Receipt Photo Capture / Upload */}
          <div>
            <input
              ref={receiptInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              capture="environment"
              onChange={handleReceiptUpload}
              className="sr-only"
              aria-label="Attach receipt photo"
            />
            {receiptImage ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#075B46]/20 bg-[#EAF5EC]/40 p-3.5 dark:border-slate-700 dark:bg-slate-800">
                <div className="flex items-center gap-3">
                  <img
                    src={receiptImage}
                    alt="Attached receipt"
                    className="h-14 w-14 rounded-xl object-cover border border-white shadow-xs"
                  />
                  <div>
                    <span className="block text-sm font-bold text-[#063D32] dark:text-emerald-400">
                      Receipt attached successfully
                    </span>
                    <button
                      type="button"
                      onClick={() => receiptInputRef.current?.click()}
                      className="text-xs font-semibold text-[#075B46] hover:underline dark:text-emerald-300"
                    >
                      Take another photo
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
                className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-2xl border border-dashed border-[#075B46]/40 bg-[#EAF5EC]/50 px-4 py-3 text-sm font-semibold text-[#075B46] transition-all hover:bg-[#EAF5EC] dark:border-emerald-700 dark:bg-slate-800/50 dark:text-emerald-300"
              >
                <Camera className="h-5 w-5 text-[#075B46] dark:text-emerald-400" />
                <span>Snap Receipt Photo / Upload Image</span>
              </button>
            )}
          </div>

          {/* Notes */}
          <div>
            <label
              htmlFor="tx-notes"
              className="mb-1.5 block text-sm font-semibold text-[#063D32] dark:text-slate-300"
            >
              Notes <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea
              id="tx-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Merchant name, invoice number, or reminder..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-base text-slate-900 focus:border-[#075B46] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-600 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {error}
            </p>
          )}

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full min-h-[52px] rounded-2xl bg-[#075B46] px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-900/20 hover:bg-[#063D32] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
            >
              <Check className="h-5 w-5 text-[#C8F55A]" />
              <span>{editingTransaction ? 'Save Changes' : 'Create Transaction +'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
