import React from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onOpenPhoneGuide: () => void;
  variant?: 'header' | 'drawer';
  onActionComplete?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  onOpenPhoneGuide,
  variant = 'header',
  onActionComplete,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={async () => {
          await install();
          onActionComplete?.();
        }}
        className={
          variant === 'drawer'
            ? 'flex min-h-[44px] w-full items-center gap-3 rounded-xl bg-sky-50 px-3 py-2.5 text-left text-base font-semibold text-sky-700 hover:bg-sky-100 dark:bg-sky-950/40 dark:text-sky-300 dark:hover:bg-sky-900/50'
            : 'flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-sm font-semibold text-sky-700 transition-colors hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300 dark:hover:bg-sky-900/60'
        }
      >
        <Download className={variant === 'drawer' ? 'h-5 w-5' : 'h-4 w-4'} />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <button
        type="button"
        onClick={() => {
          onActionComplete?.();
          onOpenPhoneGuide();
        }}
        className={
          variant === 'drawer'
            ? 'flex min-h-[44px] w-full items-center gap-3 rounded-xl bg-sky-50 px-3 py-2.5 text-left text-base font-semibold text-sky-700 hover:bg-sky-100 dark:bg-sky-950/40 dark:text-sky-300'
            : 'flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-sm font-semibold text-sky-700 transition-colors hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300'
        }
      >
        <Download className={variant === 'drawer' ? 'h-5 w-5' : 'h-4 w-4'} />
        <span>Install on iOS</span>
      </button>
    );
  }

  return null;
};
