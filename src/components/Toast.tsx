import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'error';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const isError = toast.tone === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className="toast-enter fixed right-4 bottom-24 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-emerald-700/50 bg-[#063D32] px-4 py-3 text-sm font-medium text-white shadow-2xl shadow-[#063D32]/40 md:right-6 md:bottom-6 md:left-auto dark:border-emerald-800/80 dark:bg-[#0B201A]"
    >
      <div className="flex items-center gap-2.5">
        {isError ? (
          <Info className="h-4 w-4 shrink-0 text-rose-400" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C8F55A]" />
        )}
        <span>{toast.text}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-emerald-200/70 transition-colors hover:bg-white/10 hover:text-white active:scale-95"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
