import React, { useEffect, useState } from 'react';
import { Delete, Lock, ShieldAlert } from 'lucide-react';
import { verifyPin } from '../utils/pinLock';

interface PinLockScreenProps {
  trackerName: string;
  pinSalt: string;
  pinHash: string;
  onUnlock: () => void;
  onResetWorkspace: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({
  trackerName,
  pinSalt,
  pinHash,
  onUnlock,
  onResetWorkspace,
}) => {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const attemptVerify = async (candidate: string) => {
    setChecking(true);
    try {
      const ok = await verifyPin(candidate, pinSalt, pinHash);
      if (ok) {
        setDigits('');
        setError('');
        onUnlock();
      } else {
        setDigits('');
        setError('Incorrect PIN. Please try again.');
      }
    } catch {
      setDigits('');
      setError('Unable to verify PIN right now.');
    } finally {
      setChecking(false);
    }
  };

  const pushDigit = (digit: string) => {
    if (checking || digits.length >= 4) return;
    const next = `${digits}${digit}`;
    setDigits(next);
    setError('');
    if (next.length === 4) {
      void attemptVerify(next);
    }
  };

  const handleBackspace = () => {
    if (checking) return;
    setDigits((prev) => prev.slice(0, -1));
    setError('');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showResetConfirm) {
        if (e.key === 'Escape') {
          setShowResetConfirm(false);
        }
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        pushDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center finance-canvas p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-lock-title"
    >
      <div className="modal-panel-enter w-full max-w-sm rounded-3xl border border-[#DCECE0] bg-white p-6 text-center shadow-2xl dark:border-emerald-900/70 dark:bg-[#0B201A]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF5EC] text-[#075B46] dark:bg-emerald-950/70 dark:text-[#C8F55A]">
          <Lock className="h-6 w-6" />
        </div>

        <h1
          id="pin-lock-title"
          className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-slate-100"
        >
          {trackerName}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Enter your 4-digit PIN to unlock
        </p>

        {/* PIN Dot Indicators */}
        <div
          className="mt-6 flex items-center justify-center gap-4"
          aria-label={`Entered ${digits.length} of 4 digits`}
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < digits.length;
            return (
              <span
                key={idx}
                className={`h-4 w-4 rounded-full border-2 transition-all ${
                  filled
                    ? 'scale-110 border-[#075B46] bg-[#075B46] dark:border-[#C8F55A] dark:bg-[#C8F55A]'
                    : 'border-slate-300 bg-transparent dark:border-emerald-700'
                }`}
              />
            );
          })}
        </div>

        {error ? (
          <p role="alert" className="mt-3 text-sm font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        ) : (
          <div className="mt-3 h-5" aria-hidden="true" />
        )}

        {/* Numeric Keypad */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              type="button"
              disabled={checking}
              onClick={() => pushDigit(num)}
              className="flex min-h-[52px] items-center justify-center rounded-2xl border border-[#DCECE0] bg-[#F4FAF5] font-display text-lg font-bold text-slate-900 transition-colors hover:bg-[#EAF5EC] hover:text-[#075B46] active:scale-95 disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-slate-100 dark:hover:bg-emerald-900/60 dark:hover:text-[#C8F55A]"
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={checking || digits.length === 0}
            onClick={() => {
              setDigits('');
              setError('');
            }}
            className="flex min-h-[52px] items-center justify-center rounded-2xl text-xs font-semibold text-slate-500 hover:bg-slate-100 disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            Clear
          </button>

          <button
            type="button"
            disabled={checking}
            onClick={() => pushDigit('0')}
            className="flex min-h-[52px] items-center justify-center rounded-2xl border border-[#DCECE0] bg-[#F4FAF5] font-display text-lg font-bold text-slate-900 transition-colors hover:bg-[#EAF5EC] hover:text-[#075B46] active:scale-95 disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-slate-100 dark:hover:bg-emerald-900/60 dark:hover:text-[#C8F55A]"
          >
            0
          </button>

          <button
            type="button"
            disabled={checking || digits.length === 0}
            onClick={handleBackspace}
            aria-label="Delete last digit"
            className="flex min-h-[52px] items-center justify-center rounded-2xl text-slate-600 hover:bg-slate-100 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>

        {/* Forgot PIN Escape Hatch */}
        <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
          {!showResetConfirm ? (
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="min-h-[44px] px-3 text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
            >
              Forgot PIN? Reset local workspace
            </button>
          ) : (
            <div className="rounded-2xl bg-rose-50 p-3 text-left dark:bg-rose-950/40">
              <div className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <p className="text-xs text-rose-800 dark:text-rose-200">
                  Resetting clears your local PIN and entries in this browser so you can regain access.
                </p>
              </div>
              <div className="mt-2.5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="min-h-[40px] rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onResetWorkspace}
                  className="min-h-[40px] rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Reset &amp; Unlock
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
