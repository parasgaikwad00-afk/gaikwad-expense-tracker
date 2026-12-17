import React, { useEffect, useRef, useState } from 'react';
import { Camera, Loader2, Mic, Sparkles, Square, Trash2, Volume2, X } from 'lucide-react';
import type { CategoryName, CurrencyCode, PaymentMethod, TransactionType } from '../types/expense';
import { formatLocalDateISO } from '../utils/calculations';
import { convertToINR } from '../utils/currency';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { compressReceiptImage, splitDataUrlPayload } from '../utils/imageCompress';

export interface ParsedEntryPrefill {
  title: string;
  amountINR: number;
  type: TransactionType;
  category: CategoryName;
  paymentMethod: PaymentMethod;
  date: string;
  notes: string;
  receiptImage?: string;
}

interface SmartEntryModalProps {
  open: boolean;
  currency: CurrencyCode;
  onClose: () => void;
  onExtracted: (prefill: ParsedEntryPrefill) => void;
}

const EXAMPLE_PROMPTS = [
  'Paid 240 for lunch by UPI',
  'Debited Rs 1,299 for Netflix & Spotify via Card',
  'Auto rickshaw 85 cash to office',
  'Received 1500 cashback refund in bank account',
];

function chooseSupportedAudioMime(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  return candidates.find((c) => MediaRecorder.isTypeSupported(c)) ?? '';
}

export const SmartEntryModal: React.FC<SmartEntryModalProps> = ({
  open,
  currency,
  onClose,
  onExtracted,
}) => {
  const [text, setText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{ mimeType: string; data: string } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioPayload, setAudioPayload] = useState<{
    mimeType: string;
    data: string;
    durationSec: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const secondsRef = useRef(0);

  const cleanupRecording = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore stop error
      }
    }
    mediaRecorderRef.current = null;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setIsRecording(false);
  };

  useEffect(() => {
    if (!open) {
      cleanupRecording();
    }
    return () => {
      cleanupRecording();
    };
  }, [open]);

  useEscapeKey(open && !loading, onClose);

  if (!open) return null;

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const compressedDataUrl = await compressReceiptImage(file);
      const split = splitDataUrlPayload(compressedDataUrl);
      if (!split) {
        setError('Could not process receipt image.');
        return;
      }
      setImagePreview(compressedDataUrl);
      setImagePayload({ mimeType: split.mimeType, data: split.base64Data });
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to attach receipt photo.');
    }
  };

  const handleStartVoice = async () => {
    setError('');
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setError('Voice recording is not supported in this browser. Type your expense note instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      secondsRef.current = 0;
      setRecordSeconds(0);
      setAudioPayload(null);

      const preferredMime = chooseSupportedAudioMime();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (evt: BlobEvent) => {
        if (evt.data && evt.data.size > 0) {
          audioChunksRef.current.push(evt.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || preferredMime || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const durationSec = Math.max(1, secondsRef.current);
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;
        }
        if (blob.size === 0) {
          setError('No audio captured. Please try speaking again or type your note.');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result ?? '');
          const commaIdx = result.indexOf(',');
          if (commaIdx === -1) return;
          const base64 = result.slice(commaIdx + 1);
          setAudioPayload({
            mimeType: mimeType.split(';')[0].trim(),
            data: base64,
            durationSec,
          });
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        secondsRef.current += 1;
        setRecordSeconds(secondsRef.current);
        if (secondsRef.current >= 45) {
          handleStopVoice();
        }
      }, 1000);
    } catch {
      cleanupRecording();
      setError('Microphone permission denied or unavailable. Type your expense note instead.');
    }
  };

  const handleStopVoice = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRecording) {
      handleStopVoice();
      return;
    }
    if (!text.trim() && !imagePayload && !audioPayload) {
      setError('Type a note, record your voice, paste a bank/UPI SMS, or attach a receipt photo.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/parse-entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          image: imagePayload ?? undefined,
          audio: audioPayload
            ? { mimeType: audioPayload.mimeType, data: audioPayload.data }
            : undefined,
          defaultCurrency: currency,
          todayISO: formatLocalDateISO(),
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        title?: string;
        amount?: number;
        currencyCode?: CurrencyCode;
        type?: TransactionType;
        category?: CategoryName;
        paymentMethod?: PaymentMethod;
        date?: string;
        notes?: string;
      };

      if (!response.ok) {
        setError(data.error || 'Could not extract transaction details.');
        return;
      }

      const detectedCurrency = data.currencyCode || currency;
      const amountINR = convertToINR(Number(data.amount) || 0, detectedCurrency);

      onExtracted({
        title: data.title || 'Parsed Entry',
        amountINR,
        type: data.type === 'income' ? 'income' : 'expense',
        category: data.category || 'Food & Dining',
        paymentMethod: data.paymentMethod || 'Digital Wallet / UPI',
        date: data.date || formatLocalDateISO(),
        notes: data.notes || '',
        receiptImage: imagePreview ?? undefined,
      });

      setText('');
      setImagePreview(null);
      setImagePayload(null);
      setAudioPayload(null);
    } catch {
      setError('Network error while connecting to the parser. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="smart-entry-title"
    >
      <div
        className="modal-backdrop-enter fixed inset-0 bg-[#04120E]/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="modal-panel-enter relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[#DCECE0] bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-3xl sm:p-6 dark:border-emerald-900/70 dark:bg-[#0B201A]">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden dark:bg-emerald-800" />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EAF5EC] text-[#075B46] dark:bg-emerald-950/60 dark:text-[#C8F55A]">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="smart-entry-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-slate-100"
              >
                Smart Quick Entry
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Speak an expense, paste SMS alerts, or attach a receipt photo
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close smart entry modal"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="smart-entry-text"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Describe expense, speak, or paste alert
              </label>

              {isRecording ? (
                <button
                  type="button"
                  onClick={handleStopVoice}
                  aria-label="Stop voice recording"
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 sm:min-h-[36px]"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span className="tabular-nums">Stop ({recordSeconds}s)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStartVoice}
                  aria-label="Record voice expense"
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#C6E4CE] bg-[#EAF5EC] px-3 py-1.5 text-xs font-semibold text-[#075B46] transition-all hover:bg-[#d7ecd9] active:scale-[0.98] sm:min-h-[36px] dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-[#C8F55A] dark:hover:bg-emerald-900/60"
                >
                  <Mic className="h-3.5 w-3.5" />
                  <span>Record Voice</span>
                </button>
              )}
            </div>

            <textarea
              id="smart-entry-text"
              rows={3}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setError('');
              }}
              placeholder='e.g., "Paid 240 for lunch by UPI" or tap Record Voice above'
              className="w-full rounded-2xl border border-[#DCECE0] bg-[#F4FAF5] p-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#075B46] focus:bg-white focus:outline-none dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-slate-100"
            />
          </div>

          {audioPayload && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#C6E4CE] bg-[#EAF5EC] px-3.5 py-2.5 dark:border-emerald-800 dark:bg-emerald-950/50">
              <div className="flex items-center gap-2.5">
                <Volume2 className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
                <span className="text-xs font-semibold text-[#063D32] tabular-nums dark:text-emerald-200">
                  Voice note recorded ({audioPayload.durationSec}s) — ready to extract
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAudioPayload(null)}
                aria-label="Remove voice recording"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 sm:min-h-[36px] sm:min-w-[36px] dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Quick Example Chips */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-500 dark:text-slate-400">
              Try an example:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_PROMPTS.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => {
                    setText(example);
                    setError('');
                  }}
                  className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100 sm:min-h-[38px] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          {/* Receipt Upload */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
              className="sr-only"
              aria-label="Upload receipt image"
            />

            {imagePreview ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
                <div className="flex items-center gap-3">
                  <img
                    src={imagePreview}
                    alt="Receipt preview"
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <div>
                    <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Receipt photo attached
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                      Saved automatically with this entry
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview(null);
                    setImagePayload(null);
                  }}
                  aria-label="Remove receipt image"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[#C6E4CE] bg-[#F4FAF5]/80 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-[#075B46] hover:bg-[#EAF5EC] dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-slate-300 dark:hover:border-[#C8F55A]"
              >
                <Camera className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
                <span>Attach Receipt Photo (Optional)</span>
              </button>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
              {error}
            </p>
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
              type="submit"
              disabled={loading}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#075B46] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#063D32] active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Extracting...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Extract Details</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
