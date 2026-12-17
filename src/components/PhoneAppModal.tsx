import React, { useState } from 'react';
import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PhoneAppModalProps {
  open: boolean;
  onClose: () => void;
}

export const PhoneAppModal: React.FC<PhoneAppModalProps> = ({ open, onClose }) => {
  const [platform, setPlatform] = useState<'ios' | 'android'>('ios');
  const { isInstallable, isInstalled, install } = usePWAInstall();

  useEscapeKey(open, onClose);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="phone-app-title"
    >
      <div
        className="modal-backdrop-enter fixed inset-0 bg-[#04120E]/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="modal-panel-enter relative z-10 max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl border border-[#DCECE0] bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-3xl sm:p-6 dark:border-emerald-900/70 dark:bg-[#0B201A]">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden dark:bg-emerald-800" />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EAF5EC] text-[#075B46] dark:bg-emerald-950/60 dark:text-[#C8F55A]">
              <Smartphone className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="phone-app-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-slate-100"
              >
                Use as a Phone App
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Install offline on your phone or desktop for 1-tap access
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close phone app guide"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-[#EAF5EC] dark:text-slate-400 dark:hover:bg-emerald-900/40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isInstallable && !isInstalled && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C6E4CE] bg-[#EAF5EC] p-3.5 dark:border-emerald-800 dark:bg-emerald-950/50">
            <div className="text-xs text-[#063D32] dark:text-emerald-200">
              <p className="font-semibold">Direct Install Ready</p>
              <p className="mt-0.5 text-[#075B46] dark:text-emerald-300">
                Add GaikwadPay directly to your Home Screen with offline caching.
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                const ok = await install();
                if (ok) onClose();
              }}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#075B46] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-[#063D32] active:scale-[0.98]"
            >
              <Download className="h-4 w-4 text-[#C8F55A]" />
              <span>Install App</span>
            </button>
          </div>
        )}

        {/* Platform Switch */}
        <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setPlatform('ios')}
            className={`min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
              platform === 'ios'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            iPhone (Safari)
          </button>
          <button
            type="button"
            onClick={() => setPlatform('android')}
            className={`min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
              platform === 'android'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Android (Chrome)
          </button>
        </div>

        {platform === 'ios' ? (
          <ol className="mt-5 space-y-3.5 text-sm text-slate-700 dark:text-slate-300">
            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF5EC] font-display text-xs font-bold text-[#075B46] dark:bg-emerald-950 dark:text-[#C8F55A]">
                1
              </span>
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Open in Safari on your iPhone
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Make sure you are viewing this page in Apple Safari (not an in-app browser).
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF5EC] font-display text-xs font-bold text-[#075B46] dark:bg-emerald-950 dark:text-[#C8F55A]">
                2
              </span>
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                  <span>Tap the Share icon</span>
                  <Share className="inline h-4 w-4 text-sky-500" />
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Located at the bottom toolbar (or top right on iPad).
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF5EC] font-display text-xs font-bold text-[#075B46] dark:bg-emerald-950 dark:text-[#C8F55A]">
                3
              </span>
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                  <span>Select &ldquo;Add to Home Screen&rdquo;</span>
                  <PlusSquare className="inline h-4 w-4 text-emerald-500" />
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Scroll down the share sheet, tap Add to Home Screen, and confirm Add. Your expenses stay saved locally on your device.
                </p>
              </div>
            </li>
          </ol>
        ) : (
          <ol className="mt-5 space-y-3.5 text-sm text-slate-700 dark:text-slate-300">
            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-display text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                1
              </span>
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Open in Google Chrome on Android
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Visit this page directly in the Chrome browser on your Android phone.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-display text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                2
              </span>
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                  <span>Tap the three-dot menu</span>
                  <MoreVertical className="inline h-4 w-4 text-sky-500" />
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Located in the top-right corner of Chrome next to the address bar.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-display text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                3
              </span>
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Tap &ldquo;Add to Home screen&rdquo; or &ldquo;Install app&rdquo;
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Confirm the shortcut name and tap Add. Launch it anytime directly from your phone&apos;s app launcher.
                </p>
              </div>
            </li>
          </ol>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl bg-[#075B46] px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-[#063D32] active:scale-[0.98]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
