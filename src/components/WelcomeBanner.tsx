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
      className="soft-card flex flex-col justify-between gap-4 border border-violet-200/70 bg-gradient-to-r from-violet-50 via-sky-50/70 to-emerald-50/60 p-5 sm:flex-row sm:items-center dark:border-violet-900/50 dark:from-violet-950/40 dark:via-sky-950/30 dark:to-emerald-950/20"
    >
      <div className="space-y-1">
        <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg dark:text-slate-100">
          Welcome to your daily cashflow workspace
        </h2>
        <p className="text-sm text-slate-600 sm:text-base dark:text-slate-300">
          Sample transactions and recurring bills are preloaded so you can explore the charts and budget alerts right away.
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onStartFresh}
          className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-white px-4 py-2 text-sm font-semibold text-rose-600 shadow-xs ring-1 ring-slate-200 transition-colors hover:bg-rose-50 dark:bg-slate-800 dark:text-rose-400 dark:ring-slate-700 dark:hover:bg-rose-950/40"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Start Fresh (Clear Demo Data)</span>
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss welcome banner"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-white/70 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
};
