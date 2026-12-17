import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  CATEGORIES,
  PAYMENT_METHODS,
  type CategoryName,
  type CurrencyCode,
  type PaymentMethod,
  type QuickShortcut,
} from '../types/expense';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { convertToINR, CURRENCIES, formatCurrency } from '../utils/currency';

interface CustomShortcutsModalProps {
  open: boolean;
  shortcuts: QuickShortcut[];
  currency: CurrencyCode;
  onClose: () => void;
  onAddShortcut: (shortcut: Omit<QuickShortcut, 'id'>) => void;
  onRemoveShortcut: (id: string) => void;
}

export const CustomShortcutsModal: React.FC<CustomShortcutsModalProps> = ({
  open,
  shortcuts,
  currency,
  onClose,
  onAddShortcut,
  onRemoveShortcut,
}) => {
  const [label, setLabel] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [category, setCategory] = useState<CategoryName>('Food & Dining');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Digital Wallet / UPI');
  const [error, setError] = useState('');

  useEscapeKey(open, onClose);

  if (!open) return null;

  const currencyCfg = CURRENCIES[currency];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = label.trim();
    const numeric = Number(amountInput);

    if (!trimmed) {
      setError('Enter a shortcut name (e.g., Coffee or Parking).');
      return;
    }
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Enter an amount greater than 0.');
      return;
    }

    onAddShortcut({
      label: trimmed,
      amountINR: convertToINR(numeric, currency),
      category,
      paymentMethod,
    });
    setLabel('');
    setAmountInput('');
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-shortcuts-title"
    >
      <div
        className="modal-backdrop-enter fixed inset-0 bg-[#04120E]/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="modal-panel-enter relative z-10 max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl border border-[#DCECE0] bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-3xl sm:p-6 dark:border-emerald-900/70 dark:bg-[#0B201A]">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden dark:bg-emerald-800" />

        <div className="flex items-center justify-between gap-3">
          <h2
            id="custom-shortcuts-title"
            className="font-display text-lg font-bold text-slate-900 dark:text-slate-100"
          >
            Manage Quick Add Shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts modal"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Add New Shortcut Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-b border-slate-100 pb-5 dark:border-slate-800">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="shortcut-label"
                className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                Shortcut Name
              </label>
              <input
                id="shortcut-label"
                type="text"
                value={label}
                onChange={(e) => {
                  setLabel(e.target.value);
                  setError('');
                }}
                placeholder="e.g., Cold Coffee"
                maxLength={24}
                className="min-h-[44px] w-full rounded-xl border border-[#DCECE0] bg-[#F4FAF5] px-3 py-2 text-base text-slate-900 focus:border-[#075B46] focus:bg-white focus:outline-none dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="shortcut-amount"
                className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                Default Amount ({currency})
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-slate-500">
                  {currencyCfg.symbol.trim()}
                </span>
                <input
                  id="shortcut-amount"
                  type="number"
                  step="any"
                  min="0.01"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    setError('');
                  }}
                  placeholder="100"
                  className="min-h-[44px] w-full rounded-xl border border-[#DCECE0] bg-[#F4FAF5] py-2 pr-3 pl-9 text-base font-semibold text-slate-900 tabular-nums focus:border-[#075B46] focus:bg-white focus:outline-none dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="shortcut-category"
                className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                Category
              </label>
              <select
                id="shortcut-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryName)}
                className="min-h-[44px] w-full rounded-xl border border-[#DCECE0] bg-[#F4FAF5] px-3 py-2 text-base text-slate-900 focus:border-[#075B46] focus:outline-none dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-slate-100"
              >
                {CATEGORIES.filter((c) => c !== 'Income / Salary').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="shortcut-payment"
                className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                Payment Method
              </label>
              <select
                id="shortcut-payment"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="min-h-[44px] w-full rounded-xl border border-[#DCECE0] bg-[#F4FAF5] px-3 py-2 text-base text-slate-900 focus:border-[#075B46] focus:outline-none dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-slate-100"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#075B46] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-[#063D32] active:scale-[0.98]"
          >
            <Plus className="h-4 w-4 text-[#C8F55A]" />
            <span>Add Custom Shortcut</span>
          </button>
        </form>

        {/* Existing Shortcuts List */}
        <div className="mt-4">
          <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Active Shortcuts ({shortcuts.length})
          </h3>

          <ul className="mt-2 divide-y divide-slate-100 dark:divide-emerald-900/40">
            {shortcuts.map((sc) => (
              <li
                key={sc.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {sc.label} ·{' '}
                    <span className="tabular-nums text-[#075B46] dark:text-[#C8F55A]">
                      {formatCurrency(sc.amountINR, currency)}
                    </span>
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {sc.category} · {sc.paymentMethod}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveShortcut(sc.id)}
                  aria-label={`Remove ${sc.label} shortcut`}
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          {shortcuts.length === 0 && (
            <p className="py-4 text-center text-sm text-slate-500 dark:text-slate-400">
              No shortcuts configured. Add one above.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
