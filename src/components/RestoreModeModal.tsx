import React from 'react';
import { GitMerge, RefreshCw, X } from 'lucide-react';
import { useEscapeKey } from '../hooks/useEscapeKey';
import type { StoredAppState } from '../types/expense';

interface RestoreModeModalProps {
  pendingBackup: StoredAppState | null;
  duplicateCount: number;
  newCount: number;
  onCancel: () => void;
  onMerge: () => void;
  onReplaceAll: () => void;
}

export const RestoreModeModal: React.FC<RestoreModeModalProps> = ({
  pendingBackup,
  duplicateCount,
  newCount,
  onCancel,
  onMerge,
  onReplaceAll,
}) => {
  useEscapeKey(Boolean(pendingBackup), onCancel);

  if (!pendingBackup) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="restore-mode-title"
    >
      <div
        className="modal-backdrop-enter fixed inset-0 bg-[#04120E]/60 backdrop-blur-xs"
        onClick={onCancel}
      />

      <div className="modal-panel-enter relative z-10 w-full max-w-md rounded-3xl border border-[#DCECE0] bg-white p-6 shadow-2xl dark:border-emerald-900/70 dark:bg-[#0B201A]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="restore-mode-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              Restore JSON Backup
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Found {pendingBackup.transactions.length} transactions in backup ({newCount} new,{' '}
              {duplicateCount} matching existing entries).
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close restore options"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-[#EAF5EC] dark:hover:bg-emerald-900/40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={onMerge}
            className="flex min-h-[52px] w-full items-center gap-3 rounded-2xl border border-[#C6E4CE] bg-[#EAF5EC] px-4 py-3 text-left transition-all hover:bg-[#d7ecd9] active:scale-[0.98] dark:border-emerald-800 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50"
          >
            <GitMerge className="h-5 w-5 shrink-0 text-[#075B46] dark:text-[#C8F55A]" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Merge &amp; Skip Duplicates (Recommended)
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Adds {newCount} new entries while keeping your current records intact.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onReplaceAll}
            className="flex min-h-[52px] w-full items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-5 w-5 shrink-0 text-rose-500" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Replace Entire Workspace
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Overwrites current transactions, goals, and settings with this backup.
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
