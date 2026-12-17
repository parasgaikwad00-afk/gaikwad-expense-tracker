import React from 'react';
import {
  Check,
  CheckCircle2,
  Cloud,
  CloudUpload,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  Moon,
  Receipt,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sun,
  Upload,
  User,
  AlertCircle,
  Palette,
  Sparkles,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import type { CurrencyCode, ThemeId, ThemeMode } from '../types/expense';
import type { FirestoreConnectionCheckResult } from '../utils/firestoreErrors';
import type { CloudSyncProgress } from '../utils/cloudSync';
import type { CloudDownloadSyncResult } from '../utils/cloudDownloadSync';
import { CURRENCY_LIST } from '../utils/currency';
import { THEMES_CATALOG } from '../data/themes';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileSettingsScreenProps {
  userName: string;
  trackerName: string;
  theme: ThemeMode;
  currentThemeId?: ThemeId;
  onSelectTheme: (theme: ThemeMode) => void;
  onSelectThemeId?: (themeId: ThemeId) => void;
  onOpenThemeStudio?: () => void;
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  privacyMode: boolean;
  onTogglePrivacyMode: () => void;
  hasPin: boolean;
  onOpenPinSettings: () => void;
  onLockNow: () => void;
  onOpenPhoneGuide: () => void;
  onExportCsv: () => void;
  onExportPdf: () => void;
  onOpenReceiptGallery: () => void;
  receiptCount: number;
  transactionCount: number;
  onOpenCsvImport: () => void;
  onBackupJson: () => void;
  onTriggerRestoreJson: () => void;
  hasDemoData: boolean;
  onRequestStartFresh: () => void;
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  firestoreStatus: FirestoreConnectionCheckResult;
  checkingFirestore: boolean;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onRecheckFirestore: () => void;
  onStartCloudSync: () => void;
  syncProgress: CloudSyncProgress | null;
  onStartCloudDownloadSync: () => void;
  downloadSyncProgress: CloudDownloadSyncResult | null;
  syncStatus: 'synced' | 'syncing' | 'offline' | 'sync-error';
  pendingQueueCount: number;
  onProcessSyncQueue: () => void;
}

export const ProfileSettingsScreen: React.FC<ProfileSettingsScreenProps> = ({
  userName,
  trackerName,
  theme,
  currentThemeId,
  onSelectTheme,
  onSelectThemeId,
  onOpenThemeStudio,
  currency,
  onChangeCurrency,
  privacyMode,
  onTogglePrivacyMode,
  hasPin,
  onOpenPinSettings,
  onLockNow,
  onOpenPhoneGuide,
  onExportCsv,
  onExportPdf,
  onOpenReceiptGallery,
  receiptCount,
  transactionCount,
  onOpenCsvImport,
  onBackupJson,
  onTriggerRestoreJson,
  hasDemoData,
  onRequestStartFresh,
  firebaseUser,
  authReady,
  authLoading,
  authError,
  firestoreStatus,
  checkingFirestore,
  onGoogleSignIn,
  onGoogleSignOut,
  onRecheckFirestore,
  onStartCloudSync,
  syncProgress,
  onStartCloudDownloadSync,
  downloadSyncProgress,
  syncStatus,
  pendingQueueCount,
  onProcessSyncQueue,
}) => {
  const initials = userName.trim().slice(0, 1).toUpperCase() || 'P';

  return (
    <div className="space-y-6">
      {/* Profile Identity Hero Card */}
      <section
        aria-label="User profile overview"
        className="emerald-hero-card relative overflow-hidden rounded-3xl p-6 text-white sm:p-7"
      >
        <div
          className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#C8F55A]/15 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#C8F55A] font-display text-2xl font-extrabold text-[#063D32] shadow-lg">
              {initials}
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-100/80">
                Personal Finance Workspace
              </p>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-white">
                {userName} Gaikwad
              </h2>
              <p className="mt-0.5 text-xs text-emerald-100/75 sm:text-sm">
                {trackerName} · {transactionCount} recorded entries · {receiptCount} receipts
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenPinSettings}
              className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-white/20 active:scale-95"
            >
              <ShieldCheck className="h-4 w-4 text-[#C8F55A]" />
              <span>{hasPin ? 'PIN Protected' : 'Enable PIN Lock'}</span>
            </button>
            {hasPin && (
              <button
                type="button"
                onClick={onLockNow}
                className="flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#C8F55A] px-4 py-2 text-xs font-bold text-[#063D32] shadow-sm transition-all hover:bg-[#d5f87a] active:scale-95"
              >
                <Lock className="h-4 w-4" />
                <span>Lock Now</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Theme & Appearance Preferences */}
        <section
          aria-label="Theme and display preferences"
          className="fintech-card p-5 sm:p-6 lg:col-span-6"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EAF5EC] text-[#075B46] dark:bg-emerald-950/60 dark:text-[#C8F55A]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Appearance &amp; Display
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose your visual theme, display currency, and privacy controls
              </p>
            </div>
          </div>

          {/* Theme Studio Launcher Banner */}
          {onOpenThemeStudio && (
            <div className="mt-5 overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-[#075B46] to-[#04281F] p-4 text-white shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C8F55A] text-[#063D32] shadow-sm">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-display text-sm font-extrabold text-white sm:text-base">
                      Complete Theme Studio
                    </h4>
                    <p className="text-xs text-emerald-100/80">
                      12 Designer themes, ambient background presets, and live phone preview
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenThemeStudio}
                  className="flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-[#C8F55A] px-4 py-2 text-xs font-extrabold text-[#063D32] shadow-md transition-all hover:bg-[#d5f87a] active:scale-95"
                >
                  <Palette className="h-4 w-4" />
                  <span>Open Theme Studio &rarr;</span>
                </button>
              </div>
            </div>
          )}

          {/* Quick Theme Selection Grid */}
          <div className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Preset Themes
              </span>
              {currentThemeId && (
                <span className="text-[11px] font-bold text-[#075B46] dark:text-[#C8F55A]">
                  Active: {THEMES_CATALOG.find((t) => t.id === currentThemeId)?.name || currentThemeId}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {THEMES_CATALOG.slice(0, 6).map((item) => {
                const isSelected = currentThemeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (onSelectThemeId) onSelectThemeId(item.id);
                      onSelectTheme(item.mode);
                    }}
                    className={`flex items-center justify-between rounded-xl border p-2.5 text-left transition-all active:scale-95 ${
                      isSelected
                        ? 'border-[#075B46] bg-[#EAF5EC] shadow-2xs ring-1 ring-[#075B46]/30 dark:border-[#C8F55A] dark:bg-emerald-950/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-emerald-900/60 dark:bg-[#081914] dark:hover:bg-emerald-950/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex items-center -space-x-1 shrink-0">
                        {item.previewColors.map((c, i) => (
                          <span
                            key={i}
                            className="h-2.5 w-2.5 rounded-full border border-black/30"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {item.name}
                      </span>
                    </div>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#075B46] dark:text-[#C8F55A]" />
                    )}
                  </button>
                );
              })}
            </div>
            {onOpenThemeStudio && (
              <button
                type="button"
                onClick={onOpenThemeStudio}
                className="mt-2 text-[11px] font-bold text-[#075B46] dark:text-[#C8F55A] hover:underline"
              >
                + View all 12 themes, custom art &amp; glass controls in Theme Studio
              </button>
            )}
          </div>

          {/* Base Light/Dark Quick Switch */}
          <div className="mt-4">
            <span className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Quick Mode
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onSelectTheme('light')}
                aria-pressed={theme === 'light'}
                className={`flex min-h-[48px] items-center justify-between rounded-xl border p-2.5 text-left transition-all active:scale-[0.98] ${
                  theme === 'light'
                    ? 'border-[#075B46] bg-[#EAF5EC] text-[#063D32] shadow-xs ring-1 ring-[#075B46]/20 dark:border-[#C8F55A] dark:bg-emerald-950/60 dark:text-white'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100 dark:border-emerald-900/70 dark:bg-[#081914] dark:text-emerald-100/80 dark:hover:bg-emerald-950/70'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Sun className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
                  <span className="text-xs font-bold">Light Mint</span>
                </div>
                {theme === 'light' && (
                  <Check className="h-3.5 w-3.5 text-[#075B46] dark:text-[#C8F55A]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onSelectTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`flex min-h-[48px] items-center justify-between rounded-xl border p-2.5 text-left transition-all active:scale-[0.98] ${
                  theme === 'dark'
                    ? 'border-[#075B46] bg-[#063D32] text-white shadow-xs ring-1 ring-[#C8F55A]/40'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100 dark:border-emerald-900/70 dark:bg-[#081914] dark:text-emerald-100/80 dark:hover:bg-emerald-950/70'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Moon className="h-4 w-4 text-[#C8F55A]" />
                  <span className="text-xs font-bold">Dark Forest</span>
                </div>
                {theme === 'dark' && (
                  <Check className="h-3.5 w-3.5 text-[#C8F55A]" />
                )}
              </button>
            </div>
          </div>

          {/* Currency & Privacy Controls */}
          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="profile-currency-select"
                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Display Currency
              </label>
              <select
                id="profile-currency-select"
                value={currency}
                onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
                className="min-h-[46px] w-full rounded-2xl border border-[#DCECE0] bg-[#F4FAF5] px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors focus:border-[#075B46] focus:bg-white focus:outline-none dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-white"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name} ({c.symbol.trim()})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#DCECE0] bg-[#F4FAF5]/80 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex items-center gap-3">
                {privacyMode ? (
                  <EyeOff className="h-5 w-5 text-[#075B46] dark:text-[#C8F55A]" />
                ) : (
                  <Eye className="h-5 w-5 text-[#075B46] dark:text-[#C8F55A]" />
                )}
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Privacy Blur Mode
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Mask balances and amounts in public spaces
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onTogglePrivacyMode}
                aria-pressed={privacyMode}
                className={`min-h-[40px] rounded-xl px-4 py-2 text-xs font-bold transition-all active:scale-95 ${
                  privacyMode
                    ? 'bg-[#075B46] text-[#C8F55A]'
                    : 'border border-[#DCECE0] bg-white text-slate-700 hover:bg-slate-50 dark:border-emerald-800/80 dark:bg-[#0D261F] dark:text-emerald-100 dark:hover:bg-emerald-900/60'
                }`}
              >
                {privacyMode ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#DCECE0] bg-[#F4FAF5]/80 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex items-center gap-3">
                <KeyRound className="h-5 w-5 text-[#075B46] dark:text-[#C8F55A]" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    App PIN Security
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {hasPin
                      ? '4-digit PIN lock is currently active'
                      : 'Protect your local financial records with a 4-digit PIN'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenPinSettings}
                className="min-h-[40px] rounded-xl border border-[#DCECE0] bg-white px-4 py-2 text-xs font-bold text-[#075B46] transition-all hover:bg-[#EAF5EC] active:scale-95 dark:border-emerald-800/80 dark:bg-[#0D261F] dark:text-[#C8F55A] dark:hover:bg-emerald-900/60"
              >
                {hasPin ? 'Manage PIN' : 'Set PIN'}
              </button>
            </div>
          </div>
        </section>

        {/* Data Management, Exports & App Install */}
        <section
          aria-label="Data backups and reports"
          className="fintech-card p-5 sm:p-6 lg:col-span-6"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EAF5EC] text-[#075B46] dark:bg-emerald-950/60 dark:text-[#C8F55A]">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Reports, Backups &amp; Mobile App
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Export statements, manage receipts, or install on your device
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={onExportPdf}
              className="flex min-h-[52px] items-center gap-3 rounded-2xl border border-[#DCECE0] bg-white px-4 py-3 text-left transition-all hover:border-[#075B46]/40 hover:bg-[#F4FAF5] active:scale-[0.98] dark:border-emerald-900/70 dark:bg-[#081914] dark:hover:bg-emerald-950/60"
            >
              <FileText className="h-5 w-5 shrink-0 text-rose-500" />
              <div className="min-w-0">
                <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">
                  Monthly PDF
                </span>
                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                  Formatted statement
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenReceiptGallery}
              className="flex min-h-[52px] items-center gap-3 rounded-2xl border border-[#DCECE0] bg-white px-4 py-3 text-left transition-all hover:border-[#075B46]/40 hover:bg-[#F4FAF5] active:scale-[0.98] dark:border-emerald-900/70 dark:bg-[#081914] dark:hover:bg-emerald-950/60"
            >
              <Receipt className="h-5 w-5 shrink-0 text-[#075B46] dark:text-[#C8F55A]" />
              <div className="min-w-0">
                <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">
                  Receipt Gallery
                </span>
                <span className="block truncate text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {receiptCount} attached photos
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={onExportCsv}
              className="flex min-h-[52px] items-center gap-3 rounded-2xl border border-[#DCECE0] bg-white px-4 py-3 text-left transition-all hover:border-[#075B46]/40 hover:bg-[#F4FAF5] active:scale-[0.98] dark:border-emerald-900/70 dark:bg-[#081914] dark:hover:bg-emerald-950/60"
            >
              <FileSpreadsheet className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div className="min-w-0">
                <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">
                  Export CSV
                </span>
                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                  Spreadsheet archive
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenCsvImport}
              className="flex min-h-[52px] items-center gap-3 rounded-2xl border border-[#DCECE0] bg-white px-4 py-3 text-left transition-all hover:border-[#075B46]/40 hover:bg-[#F4FAF5] active:scale-[0.98] dark:border-emerald-900/70 dark:bg-[#081914] dark:hover:bg-emerald-950/60"
            >
              <Upload className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div className="min-w-0">
                <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">
                  Import CSV
                </span>
                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                  Bank statements
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={onBackupJson}
              className="flex min-h-[52px] items-center gap-3 rounded-2xl border border-[#DCECE0] bg-white px-4 py-3 text-left transition-all hover:border-[#075B46]/40 hover:bg-[#F4FAF5] active:scale-[0.98] dark:border-emerald-900/70 dark:bg-[#081914] dark:hover:bg-emerald-950/60"
            >
              <Download className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
              <div className="min-w-0">
                <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">
                  Backup JSON
                </span>
                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                  Full workspace file
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={onTriggerRestoreJson}
              className="flex min-h-[52px] items-center gap-3 rounded-2xl border border-[#DCECE0] bg-white px-4 py-3 text-left transition-all hover:border-[#075B46]/40 hover:bg-[#F4FAF5] active:scale-[0.98] dark:border-emerald-900/70 dark:bg-[#081914] dark:hover:bg-emerald-950/60"
            >
              <Upload className="h-5 w-5 shrink-0 text-[#075B46] dark:text-[#C8F55A]" />
              <div className="min-w-0">
                <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">
                  Restore JSON
                </span>
                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                  Merge or replace
                </span>
              </div>
            </button>
          </div>

          <div className="mt-4 space-y-2.5 border-t border-[#EAF5EC] pt-4 dark:border-emerald-900/60">
            <PWAInstallButton variant="drawer" onOpenPhoneGuide={onOpenPhoneGuide} />

            <button
              type="button"
              onClick={onOpenPhoneGuide}
              className="flex min-h-[46px] w-full items-center justify-between rounded-2xl border border-[#DCECE0] bg-[#F4FAF5]/80 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-[#EAF5EC] dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-slate-200 dark:hover:bg-emerald-950/60"
            >
              <span className="flex items-center gap-2.5">
                <Smartphone className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                <span>Phone App Setup Guide</span>
              </span>
              <span className="text-xs font-bold text-[#075B46] dark:text-[#C8F55A]">
                iOS &amp; Android
              </span>
            </button>

            {hasDemoData && (
              <button
                type="button"
                onClick={onRequestStartFresh}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-400"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Clear Demo Data &amp; Start Fresh</span>
              </button>
            )}
          </div>
        </section>

        {/* Google Account & Cloud Sync Readiness */}
        <section
          aria-label="Google account and cloud database preparation"
          className="fintech-card p-5 sm:p-6 lg:col-span-12"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EAF5EC] text-[#075B46] dark:bg-emerald-950/60 dark:text-[#C8F55A]">
                <Cloud className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Google Account &amp; Cloud Readiness
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Connect Google Authentication for upcoming Automatic UPI sync. All current records remain safely stored on this device.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {firebaseUser ? (
                <button
                  type="button"
                  onClick={onGoogleSignOut}
                  disabled={authLoading}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#DCECE0] bg-white px-4 py-2 text-xs font-bold text-slate-700 transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-60 dark:border-emerald-800/80 dark:bg-[#0D261F] dark:text-emerald-100 dark:hover:bg-emerald-900/60"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{authLoading ? 'Signing out...' : 'Sign Out'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  disabled={!authReady || authLoading}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#075B46] px-4 py-2 text-xs font-bold text-[#C8F55A] shadow-sm transition-all hover:bg-[#063D32] active:scale-95 disabled:opacity-60"
                >
                  <User className="h-4 w-4" />
                  <span>{authLoading ? 'Connecting Google...' : 'Sign in with Google'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onRecheckFirestore}
                disabled={checkingFirestore}
                className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#DCECE0] bg-[#F4FAF5] px-4 py-2 text-xs font-bold text-[#075B46] transition-all hover:bg-[#EAF5EC] active:scale-95 disabled:opacity-60 dark:border-emerald-800/80 dark:bg-emerald-950/50 dark:text-[#C8F55A]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${checkingFirestore ? 'animate-spin' : ''}`} />
                <span>{checkingFirestore ? 'Checking...' : 'Check Firestore'}</span>
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#DCECE0] bg-[#F4FAF5]/80 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Authentication Status
              </p>
              {firebaseUser ? (
                <div className="mt-1">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {firebaseUser.displayName || 'Google User'}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {firebaseUser.email || `UID: ${firebaseUser.uid}`}
                  </p>
                </div>
              ) : (
                <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {authReady ? 'Not signed in — Local device storage active' : 'Initializing Firebase Auth...'}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-[#DCECE0] bg-[#F4FAF5]/80 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Cloud Firestore Readiness
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {firestoreStatus.status === 'connected'
                  ? 'Connected'
                  : firestoreStatus.status === 'auth-required'
                    ? 'Reachable (Sign-In Required)'
                    : firestoreStatus.status === 'permission-denied'
                      ? 'Access Denied (Verify Rules)'
                      : firestoreStatus.status === 'unprovisioned'
                        ? 'Database Not Provisioned Yet'
                        : firestoreStatus.status === 'offline'
                          ? 'Offline / Unreachable'
                          : firestoreStatus.status === 'error'
                            ? 'Connection Error'
                            : 'Checking...'}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {firestoreStatus.message}
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCECE0] bg-[#F4FAF5]/80 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/30 sm:col-span-2 lg:col-span-1">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Bidirectional Sync Status
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${
                  syncStatus === 'synced' ? 'bg-emerald-500' :
                  syncStatus === 'syncing' ? 'bg-sky-500 animate-ping' :
                  syncStatus === 'offline' ? 'bg-amber-500' : 'bg-rose-500'
                }`} />
                <span className="capitalize">{syncStatus.replace('-', ' ')}</span>
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {pendingQueueCount > 0 ? `${pendingQueueCount} pending operation(s) in queue` : 'All changes synchronized'}
              </p>
              {pendingQueueCount > 0 && (
                <button
                  type="button"
                  onClick={onProcessSyncQueue}
                  className="mt-2 text-[11px] font-bold text-[#075B46] dark:text-[#C8F55A] hover:underline"
                >
                  Process Queue Now &rarr;
                </button>
              )}
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              {authError}
            </div>
          )}
        </section>

        {/* Sync Local Data to Cloud (Phase 1) */}
        {firebaseUser && firestoreStatus.status === 'connected' && (
          <section
            aria-label="Sync local transactions to cloud"
            className="fintech-card p-5 sm:p-6 lg:col-span-12 border-2 border-[#075B46]/20 bg-gradient-to-br from-[#EAF5EC] to-white dark:border-emerald-500/30 dark:from-emerald-950/40 dark:to-[#081914]"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#075B46] text-[#C8F55A] shadow-md dark:bg-emerald-900 dark:text-emerald-200">
                  <CloudUpload className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Sync Local Data to Cloud
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Upload your {transactionCount} local transactions to Cloud Firestore securely. Local records remain safely intact.
                  </p>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={onStartCloudSync}
                  disabled={Boolean(syncProgress && syncProgress.isSyncing)}
                  className="flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#075B46] px-5 py-2.5 text-xs font-extrabold text-[#C8F55A] shadow-md transition-all hover:bg-[#063D32] active:scale-95 disabled:opacity-60"
                >
                  <CloudUpload className="h-4 w-4" />
                  <span>{syncProgress?.isSyncing ? 'Uploading Transactions...' : 'Sync Local Data to Cloud'}</span>
                </button>
              </div>
            </div>

            {syncProgress && (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-white/90 p-4 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-950/60">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {syncProgress.isSyncing
                      ? `Uploading "${syncProgress.currentTitle ?? ''}" (${syncProgress.completed}/${syncProgress.total})...`
                      : syncProgress.isComplete
                        ? 'Upload Session Complete'
                        : 'Upload Ready'}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                    {syncProgress.successful} succeeded · {syncProgress.failed} failed ({syncProgress.completed}/{syncProgress.total})
                  </span>
                </div>

                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-emerald-900/40">
                  <div
                    className="h-full bg-[#075B46] transition-all duration-300 dark:bg-[#C8F55A]"
                    style={{
                      width: `${Math.round((syncProgress.completed / Math.max(1, syncProgress.total)) * 100)}%`,
                    }}
                  />
                </div>

                {syncProgress.errorDetails.length > 0 && (
                  <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                    <p className="font-bold">Upload Errors Encountered:</p>
                    <ul className="mt-1 list-disc pl-4 space-y-1">
                      {syncProgress.errorDetails.map((err) => (
                        <li key={err.txId}>
                          <span className="font-semibold">{err.title}</span>: {err.error}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {syncProgress.isComplete && syncProgress.failed === 0 && (
                  <div className="mt-3 flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>All {syncProgress.total} local transactions uploaded successfully to Cloud Firestore! Local storage is untouched.</span>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Sync Cloud Data to Local (Phase 2) */}
        {firebaseUser && firestoreStatus.status === 'connected' && (
          <section
            aria-label="Download and merge cloud transactions"
            className="fintech-card p-5 sm:p-6 lg:col-span-12 border-2 border-sky-500/20 bg-gradient-to-br from-sky-50/80 to-white dark:border-sky-500/30 dark:from-sky-950/30 dark:to-[#081914]"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-md dark:bg-sky-900 dark:text-sky-200">
                  <Download className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Sync Cloud Data to Local
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Fetch your cloud transactions from Firestore and safely merge them with local storage using stable ID deduplication and newer-timestamp conflict resolution. Local records are never deleted.
                  </p>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={onStartCloudDownloadSync}
                  disabled={Boolean(downloadSyncProgress && downloadSyncProgress.isSyncing)}
                  className="flex min-h-[46px] items-center gap-2 rounded-2xl bg-sky-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition-all hover:bg-sky-700 active:scale-95 disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  <span>{downloadSyncProgress?.isSyncing ? 'Fetching Cloud Data...' : 'Sync Cloud Data to Local'}</span>
                </button>
              </div>
            </div>

            {downloadSyncProgress && (
              <div className="mt-4 rounded-2xl border border-sky-200 bg-white/90 p-4 shadow-sm dark:border-sky-900/60 dark:bg-emerald-950/60">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {downloadSyncProgress.isSyncing
                      ? 'Fetching and merging cloud transactions...'
                      : downloadSyncProgress.isComplete
                        ? 'Cloud Sync Complete'
                        : 'Cloud Sync Ready'}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                    {downloadSyncProgress.downloadedCount} downloaded · {downloadSyncProgress.mergedCount} added · {downloadSyncProgress.conflictsResolvedCount} conflicts resolved
                  </span>
                </div>

                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-sky-900/40">
                  <div
                    className="h-full bg-sky-600 transition-all duration-300 dark:bg-sky-400"
                    style={{
                      width: downloadSyncProgress.isComplete ? '100%' : '60%',
                    }}
                  />
                </div>

                {downloadSyncProgress.errors.length > 0 && (
                  <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                    <p className="font-bold">Download Errors Encountered:</p>
                    <ul className="mt-1 list-disc pl-4 space-y-1">
                      {downloadSyncProgress.errors.map((err) => (
                        <li key={err.txId}>
                          <span className="font-semibold">{err.title}</span>: {err.error}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {downloadSyncProgress.isComplete && downloadSyncProgress.errorCount === 0 && (
                  <div className="mt-3 flex items-center gap-2 text-xs font-bold text-sky-700 dark:text-sky-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Successfully synchronized cloud transactions! Downloaded {downloadSyncProgress.totalCloud} records, added {downloadSyncProgress.mergedCount} new items, and preserved all existing local entries.</span>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
