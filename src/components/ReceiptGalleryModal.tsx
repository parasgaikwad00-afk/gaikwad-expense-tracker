import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Camera, Pencil, Receipt, Trash2, X } from 'lucide-react';
import type { CurrencyCode, Transaction } from '../types/expense';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { formatCurrency } from '../utils/currency';

interface ReceiptGalleryModalProps {
  open: boolean;
  transactions: Transaction[];
  currency: CurrencyCode;
  initialTxId?: string | null;
  onClose: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onRemoveReceipt: (txId: string) => void;
}

export const ReceiptGalleryModal: React.FC<ReceiptGalleryModalProps> = ({
  open,
  transactions,
  currency,
  initialTxId,
  onClose,
  onEditTransaction,
  onRemoveReceipt,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(initialTxId ?? null);

  const receipts = useMemo(
    () =>
      transactions
        .filter((tx) => Boolean(tx.receiptImage))
        .sort((a, b) => {
          if (a.date !== b.date) return b.date.localeCompare(a.date);
          return b.createdAt - a.createdAt;
        }),
    [transactions]
  );

  useEffect(() => {
    if (open) {
      setSelectedId(initialTxId ?? null);
    }
  }, [open, initialTxId]);

  useEscapeKey(open, onClose);

  if (!open) return null;

  const selectedTx = selectedId
    ? receipts.find((r) => r.id === selectedId) ?? null
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-gallery-title"
    >
      <div
        className="modal-backdrop-enter fixed inset-0 bg-[#04120E]/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="modal-panel-enter relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[#DCECE0] bg-white p-5 shadow-2xl sm:max-w-3xl sm:rounded-3xl sm:p-6 dark:border-emerald-900/70 dark:bg-[#0B201A]">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden dark:bg-emerald-800" />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {selectedTx ? (
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Back to receipt gallery"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#F4FAF5] text-[#075B46] hover:bg-[#EAF5EC] dark:bg-emerald-950/60 dark:text-[#C8F55A] dark:hover:bg-emerald-900/60"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EAF5EC] text-[#075B46] dark:bg-emerald-950/60 dark:text-[#C8F55A]">
                <Receipt className="h-5 w-5" />
              </span>
            )}
            <div>
              <h2
                id="receipt-gallery-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-slate-100"
              >
                {selectedTx ? selectedTx.title : 'Receipt Photo Gallery'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {selectedTx
                  ? `${selectedTx.date} · ${selectedTx.category} · ${selectedTx.paymentMethod}`
                  : `${receipts.length} attached receipt${receipts.length === 1 ? '' : 's'}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt gallery"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {selectedTx && selectedTx.receiptImage ? (
          <div className="mt-5 space-y-4">
            <div className="flex max-h-[55dvh] items-center justify-center overflow-hidden rounded-2xl bg-slate-100 p-3 dark:bg-slate-800">
              <img
                src={selectedTx.receiptImage}
                alt={`Receipt for ${selectedTx.title}`}
                className="max-h-[50dvh] rounded-xl object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <div>
                <p className="font-display text-xl font-bold text-slate-900 tabular-nums sensitive-amount dark:text-slate-100">
                  {formatCurrency(selectedTx.amountINR, currency)}
                </p>
                {selectedTx.notes && (
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {selectedTx.notes}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditTransaction(selectedTx);
                  }}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DCECE0] bg-white px-3.5 py-2 text-xs font-semibold text-[#075B46] transition-all hover:bg-[#F4FAF5] active:scale-[0.98] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-[#C8F55A] dark:hover:bg-emerald-900/50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit Entry</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRemoveReceipt(selectedTx.id);
                    setSelectedId(null);
                  }}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-950/70"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove Photo</span>
                </button>
              </div>
            </div>
          </div>
        ) : receipts.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DCECE0] py-14 text-center dark:border-emerald-900/60">
            <Camera className="h-9 w-9 text-slate-300 dark:text-emerald-800" />
            <p className="mt-3 font-display text-base font-semibold text-slate-800 dark:text-slate-200">
              No receipt photos yet
            </p>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Attach a photo when creating or editing a transaction, or scan one via Smart Quick Entry.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {receipts.map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => setSelectedId(tx.id)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#DCECE0] bg-[#F4FAF5]/70 text-left transition-all hover:border-[#075B46]/50 hover:shadow-md active:scale-[0.99] dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:hover:border-[#C8F55A]/50"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                  <img
                    src={tx.receiptImage}
                    alt={`Receipt for ${tx.title}`}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {tx.title}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="tabular-nums">{tx.date}</span>
                    <span className="font-bold text-slate-800 tabular-nums sensitive-amount dark:text-slate-200">
                      {formatCurrency(tx.amountINR, currency)}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
