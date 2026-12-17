import React, { useMemo, useRef, useState } from 'react';
import { CheckCircle2, FileSpreadsheet, Upload, X } from 'lucide-react';
import type { CurrencyCode, Transaction } from '../types/expense';
import { deduplicateTransactions } from '../utils/calculations';
import {
  buildTransactionsFromCsv,
  guessCsvMapping,
  parseCsvText,
  type CsvColumnMapping,
} from '../utils/csvImport';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { CURRENCY_LIST, formatCurrency } from '../utils/currency';

interface CsvImportModalProps {
  open: boolean;
  defaultCurrency: CurrencyCode;
  existingTransactions: Transaction[];
  onClose: () => void;
  onImport: (newTransactions: Transaction[], skippedDuplicates: number) => void;
}

const SAMPLE_CSV = `Date,Description,Amount,Type,Payment
2026-12-12,Metro Card Recharge,300,Expense,UPI
2026-12-12,Neighborhood Pharmacy,420,Expense,Card
2026-12-11,Freelance Design Bonus,5500,Income,Bank Transfer`;

export const CsvImportModal: React.FC<CsvImportModalProps> = ({
  open,
  defaultCurrency,
  existingTransactions,
  onClose,
  onImport,
}) => {
  const [rawCsv, setRawCsv] = useState('');
  const [sourceCurrency, setSourceCurrency] = useState<CurrencyCode>(defaultCurrency);
  const [mapping, setMapping] = useState<CsvColumnMapping | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parsed = useMemo(() => parseCsvText(rawCsv), [rawCsv]);

  const activeMapping: CsvColumnMapping | null = useMemo(() => {
    if (parsed.headers.length === 0) return null;
    return mapping ?? guessCsvMapping(parsed.headers);
  }, [parsed.headers, mapping]);

  const preview = useMemo(() => {
    if (!activeMapping || parsed.rows.length === 0) {
      return { built: [] as Transaction[], unique: [] as Transaction[], duplicateCount: 0 };
    }
    const built = buildTransactionsFromCsv(parsed.rows, activeMapping, sourceCurrency);
    const { unique, duplicateCount } = deduplicateTransactions(built, existingTransactions);
    return { built, unique, duplicateCount };
  }, [activeMapping, parsed.rows, sourceCurrency, existingTransactions]);

  useEscapeKey(open, onClose);

  if (!open) return null;

  const handleLoadText = (text: string) => {
    setRawCsv(text);
    const res = parseCsvText(text);
    setMapping(res.headers.length > 0 ? guessCsvMapping(res.headers) : null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      handleLoadText(String(reader.result ?? ''));
    };
    reader.readAsText(file);
  };

  const updateMapField = (field: keyof CsvColumnMapping, value: number) => {
    if (!activeMapping) return;
    setMapping({ ...activeMapping, [field]: value });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="csv-import-title"
    >
      <div
        className="modal-backdrop-enter fixed inset-0 bg-[#04120E]/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="modal-panel-enter relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[#DCECE0] bg-white p-5 shadow-2xl sm:max-w-2xl sm:rounded-3xl sm:p-6 dark:border-emerald-900/70 dark:bg-[#0B201A]">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden dark:bg-emerald-800" />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <FileSpreadsheet className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="csv-import-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-slate-100"
              >
                Import CSV Statement
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Map columns and automatically skip duplicate transactions
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close CSV import modal"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Upload / Sample Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Upload CSV file"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCECE0] bg-[#F4FAF5] px-4 py-2 text-sm font-semibold text-[#075B46] transition-all hover:bg-[#EAF5EC] active:scale-[0.98] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-[#C8F55A] dark:hover:bg-emerald-900/50"
            >
              <Upload className="h-4 w-4" />
              <span>Choose CSV File</span>
            </button>

            <button
              type="button"
              onClick={() => handleLoadText(SAMPLE_CSV)}
              className="min-h-[44px] rounded-xl border border-[#DCECE0] px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-[#F4FAF5] dark:border-emerald-800 dark:text-slate-300 dark:hover:bg-emerald-950/50"
            >
              Load Sample CSV
            </button>

            <div className="ml-auto flex items-center gap-2">
              <label htmlFor="csv-source-currency" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                CSV Currency:
              </label>
              <select
                id="csv-source-currency"
                value={sourceCurrency}
                onChange={(e) => setSourceCurrency(e.target.value as CurrencyCode)}
                className="min-h-[44px] rounded-xl border border-[#DCECE0] bg-[#F4FAF5] px-2.5 py-1.5 text-base text-slate-800 sm:min-h-[38px] sm:text-xs dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-slate-200"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="csv-paste-area" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Or paste CSV rows directly (first row must be column headers)
            </label>
            <textarea
              id="csv-paste-area"
              rows={4}
              value={rawCsv}
              onChange={(e) => handleLoadText(e.target.value)}
              placeholder="Date,Description,Amount,Type,Category"
              className="w-full rounded-2xl border border-[#DCECE0] bg-[#F4FAF5] p-3 font-mono text-base text-slate-900 focus:border-[#075B46] focus:bg-white focus:outline-none sm:text-xs dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-slate-100"
            />
          </div>

          {/* Column Mapping */}
          {activeMapping && parsed.headers.length > 0 && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <h3 className="text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-300">
                Column Mapping
              </h3>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {[
                  { key: 'dateCol' as const, label: 'Date Column', optional: false },
                  { key: 'titleCol' as const, label: 'Description / Title', optional: false },
                  { key: 'amountCol' as const, label: 'Amount Column', optional: false },
                  { key: 'typeCol' as const, label: 'Type (Expense/Income)', optional: true },
                  { key: 'categoryCol' as const, label: 'Category', optional: true },
                  { key: 'paymentCol' as const, label: 'Payment Method', optional: true },
                ].map((field) => (
                  <div key={field.key}>
                    <label
                      htmlFor={`map-${field.key}`}
                      className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
                    >
                      {field.label}
                    </label>
                    <select
                      id={`map-${field.key}`}
                      value={activeMapping[field.key]}
                      onChange={(e) => updateMapField(field.key, Number(e.target.value))}
                      className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-base text-slate-900 sm:min-h-[38px] sm:text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {field.optional && <option value={-1}>Auto-detect</option>}
                      {parsed.headers.map((h, idx) => (
                        <option key={`${h}_${idx}`} value={idx}>
                          {h || `Column ${idx + 1}`}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Duplicate-Safe Preview */}
          {preview.built.length > 0 && (
            <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span>{preview.unique.length} new entries ready to import</span>
                </span>
                {preview.duplicateCount > 0 && (
                  <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    {preview.duplicateCount} duplicate{preview.duplicateCount === 1 ? '' : 's'} skipped
                  </span>
                )}
              </div>

              <ul className="mt-3 max-h-40 divide-y divide-slate-100 overflow-y-auto text-xs dark:divide-slate-800">
                {preview.unique.slice(0, 6).map((tx) => (
                  <li key={tx.id} className="flex items-center justify-between gap-2 py-2">
                    <span className="truncate text-slate-700 dark:text-slate-300">
                      {tx.date} · <strong>{tx.title}</strong> ({tx.category})
                    </span>
                    <span
                      className={`shrink-0 font-semibold tabular-nums ${
                        tx.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amountINR, defaultCurrency)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-[#DCECE0] px-4 py-2 text-sm font-semibold text-slate-700 transition-all hover:bg-[#F4FAF5] active:scale-[0.98] dark:border-emerald-800 dark:text-slate-200 dark:hover:bg-emerald-950/50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={preview.unique.length === 0}
              onClick={() => {
                onImport(preview.unique, preview.duplicateCount);
                setRawCsv('');
                setMapping(null);
              }}
              className="min-h-[44px] rounded-xl bg-[#075B46] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#063D32] active:scale-[0.98] disabled:opacity-50"
            >
              Import {preview.unique.length} New {preview.unique.length === 1 ? 'Entry' : 'Entries'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
