import React from 'react';
import { RotateCcw, X } from 'lucide-react';

interface WelcomeBannerProps {
  visible: boolean;
  onStartFresh: () => void;
  onDismiss: () => void;
}

export const WelcomeBanner: React.FC<WelcomeBannerProps> = ({
  visible,
  onStartFresh,
  onDismiss,
}) => {
  if (!visible) return null;

  return (
    <section
      aria-label="Welcome banner"
      className="fintech-card flex flex-col justify-between gap-4 border border-[#C6E4CE] !bg-[#F4FAF5] p-4 sm:flex-row sm:items-center sm:p-5 dark:border-emerald-800/70 dark:!bg-[#0B201A]"
    >
      <div className="space-y-1">
        <h2 className="font-display text-sm font-bold text-[#063D32] sm:text-base dark:text-white">
          Welcome to your daily cashflow workspace
        </h2>
        <p className="text-xs text-slate-600 sm:text-sm dark:text-emerald-100/75">
          Sample transactions and recurring bills are preloaded so you can explore the charts and budget alerts right away.
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onStartFresh}
          className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 shadow-2xs ring-1 ring-rose-200 transition-colors hover:bg-rose-50 sm:text-sm dark:bg-emerald-950/60 dark:text-rose-300 dark:ring-rose-900/60 dark:hover:bg-rose-950/40"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Start Fresh (Clear Demo Data)</span>
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss welcome banner"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-white hover:text-slate-800 dark:text-emerald-200/70 dark:hover:bg-emerald-900/50 dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
};
