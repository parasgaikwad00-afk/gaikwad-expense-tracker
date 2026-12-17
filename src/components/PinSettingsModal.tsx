import React, { useEffect, useState } from 'react';
import { KeyRound, Lock, ShieldCheck, Trash2, X } from 'lucide-react';
import { useEscapeKey } from '../hooks/useEscapeKey';
import {
  generatePinSalt,
  hashPin,
  isValidPinFormat,
  verifyPin,
} from '../utils/pinLock';

interface PinSettingsModalProps {
  open: boolean;
  hasPin: boolean;
  pinSalt?: string;
  pinHash?: string;
  onClose: () => void;
  onSavePin: (salt: string, hash: string) => void;
  onRemovePin: () => void;
  onLockNow: () => void;
}

export const PinSettingsModal: React.FC<PinSettingsModalProps> = ({
  open,
  hasPin,
  pinSalt,
  pinHash,
  onClose,
  onSavePin,
  onRemovePin,
  onLockNow,
}) => {
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      setError('');
    }
  }, [open]);

  useEscapeKey(open, onClose);

  if (!open) return null;

  const handleSetOrChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (hasPin) {
      if (!pinSalt || !pinHash || !(await verifyPin(currentPin, pinSalt, pinHash))) {
        setError('Current PIN is incorrect.');
        return;
      }
    }

    if (!isValidPinFormat(newPin)) {
      setError('New PIN must be exactly 4 digits.');
      return;
    }

    if (newPin !== confirmPin) {
      setError('New PIN and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      const salt = generatePinSalt();
      const hash = await hashPin(newPin, salt);
      onSavePin(salt, hash);
      onClose();
    } catch {
      setError('Unable to save PIN on this device.');
    } finally {
      setSaving(false);
    }
  };

  const handleDisablePin = async () => {
    setError('');
    if (!pinSalt || !pinHash || !(await verifyPin(currentPin, pinSalt, pinHash))) {
      setError('Enter your current 4-digit PIN above to remove the lock.');
      return;
    }
    onRemovePin();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-settings-title"
    >
      <div
        className="modal-backdrop-enter fixed inset-0 bg-[#04120E]/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="modal-panel-enter relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[#DCECE0] bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-6 dark:border-emerald-900/70 dark:bg-[#0B201A]">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden dark:bg-emerald-800" />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EAF5EC] text-[#075B46] dark:bg-emerald-950/60 dark:text-[#C8F55A]">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="pin-settings-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-slate-100"
              >
                {hasPin ? 'Manage App PIN Lock' : 'Set 4-Digit PIN Lock'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {hasPin
                  ? 'PIN lock protects local dashboard access'
                  : 'Require a 4-digit PIN whenever you open the tracker'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close PIN settings"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {hasPin && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-emerald-50 p-3.5 dark:bg-emerald-950/40">
            <div className="flex items-center gap-2.5 text-xs text-emerald-900 dark:text-emerald-200">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="font-semibold">PIN Lock Active</span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onLockNow();
              }}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 sm:min-h-[36px]"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Lock Now</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSetOrChangePin} className="mt-4 space-y-3.5">
          {hasPin && (
            <div>
              <label
                htmlFor="current-pin-input"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Current 4-Digit PIN
              </label>
              <input
                id="current-pin-input"
                type="password"
                inputMode="numeric"
                pattern="\d{4}"
                maxLength={4}
                value={currentPin}
                onChange={(e) => {
                  setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setError('');
                }}
                placeholder="••••"
                className="min-h-[44px] w-full rounded-xl border border-[#DCECE0] bg-[#F4FAF5] px-3.5 py-2 text-base tracking-[0.4em] text-slate-900 focus:border-[#075B46] focus:bg-white focus:outline-none dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-slate-100"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="new-pin-input"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              {hasPin ? 'New 4-Digit PIN' : 'Choose 4-Digit PIN'}
            </label>
            <input
              id="new-pin-input"
              type="password"
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              value={newPin}
              onChange={(e) => {
                setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                setError('');
              }}
              placeholder="••••"
              className="min-h-[44px] w-full rounded-xl border border-[#DCECE0] bg-[#F4FAF5] px-3.5 py-2 text-base tracking-[0.4em] text-slate-900 focus:border-[#075B46] focus:bg-white focus:outline-none dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-pin-input"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Confirm 4-Digit PIN
            </label>
            <input
              id="confirm-pin-input"
              type="password"
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              value={confirmPin}
              onChange={(e) => {
                setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                setError('');
              }}
              placeholder="••••"
              className="min-h-[44px] w-full rounded-xl border border-[#DCECE0] bg-[#F4FAF5] px-3.5 py-2 text-base tracking-[0.4em] text-slate-900 focus:border-[#075B46] focus:bg-white focus:outline-none dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-slate-100"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {hasPin ? (
              <button
                type="button"
                onClick={handleDisablePin}
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 active:scale-[0.98] dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-950/70"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove PIN</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl border border-[#DCECE0] px-4 py-2 text-sm font-semibold text-slate-700 transition-all hover:bg-[#F4FAF5] active:scale-[0.98] dark:border-emerald-800 dark:text-slate-200 dark:hover:bg-emerald-950/50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] rounded-xl bg-[#075B46] px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-[#063D32] active:scale-[0.98] disabled:opacity-60"
              >
                {hasPin ? 'Update PIN' : 'Enable PIN'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
