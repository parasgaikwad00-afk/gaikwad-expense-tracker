import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  KeyRound,
  Lock,
  Menu,
  Moon,
  Pencil,
  Plus,
  Receipt,
  RotateCcw,
  Smartphone,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import type { CurrencyCode, ThemeMode } from '../types/expense';
import { CURRENCY_LIST } from '../utils/currency';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  trackerName: string;
  onUpdateTrackerName: (name: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  privacyMode: boolean;
  onTogglePrivacyMode: () => void;
  hasPin: boolean;
  onOpenPinSettings: () => void;
  onLockNow: () => void;
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onOpenAddModal: () => void;
  onOpenPhoneGuide: () => void;
  onExportCsv: () => void;
  onExportPdf: () => void;
  onOpenReceiptGallery: () => void;
  receiptCount: number;
  onOpenCsvImport: () => void;
  onBackupJson: () => void;
  onTriggerRestoreJson: () => void;
  hasDemoData: boolean;
  onRequestStartFresh: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  trackerName,
  onUpdateTrackerName,
  theme,
  onToggleTheme,
  privacyMode,
  onTogglePrivacyMode,
  hasPin,
  onOpenPinSettings,
  onLockNow,
  currency,
  onChangeCurrency,
  onOpenAddModal,
  onOpenPhoneGuide,
  onExportCsv,
  onExportPdf,
  onOpenReceiptGallery,
  receiptCount,
  onOpenCsvImport,
  onBackupJson,
  onTriggerRestoreJson,
  hasDemoData,
  onRequestStartFresh,
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(trackerName);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dataMenuOpen, setDataMenuOpen] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const dataMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftTitle(trackerName);
  }, [trackerName]);

  useEffect(() => {
    if (isEditingTitle) {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dataMenuRef.current && !dataMenuRef.current.contains(e.target as Node)) {
        setDataMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const commitTitle = () => {
    const trimmed = draftTitle.trim();
    if (trimmed) {
      onUpdateTrackerName(trimmed);
    } else {
      setDraftTitle(trackerName);
    }
    setIsEditingTitle(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6">
          {/* Brand / Editable Tracker Title */}
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {isEditingTitle ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commitTitle();
                }}
                className="flex min-w-0 items-center gap-1.5"
              >
                <label htmlFor="tracker-title-input" className="sr-only">
                  Tracker title
                </label>
                <input
                  id="tracker-title-input"
                  ref={titleInputRef}
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  onBlur={commitTitle}
                  maxLength={42}
                  className="min-h-[40px] w-48 rounded-xl border border-violet-400 bg-white px-3 py-1.5 text-base font-bold text-slate-900 outline-none focus:ring-2 focus:ring-violet-500/30 sm:w-64 dark:border-violet-500 dark:bg-slate-800 dark:text-slate-100"
                />
                <button
                  type="submit"
                  aria-label="Save tracker title"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-violet-500 text-white hover:bg-violet-600"
                >
                  <Check className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <div className="flex min-w-0 items-center gap-1.5">
                <h1 className="truncate font-display text-base font-bold tracking-tight text-slate-900 sm:text-xl dark:text-slate-100">
                  {trackerName}
                </h1>
                <button
                  type="button"
                  onClick={() => setIsEditingTitle(true)}
                  aria-label="Edit tracker title"
                  title="Edit tracker title"
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Desktop Controls */}
          <div className="hidden items-center gap-2 md:flex">
            <div className="flex items-center">
              <label htmlFor="desktop-currency-select" className="sr-only">
                Currency
              </label>
              <select
                id="desktop-currency-select"
                value={currency}
                onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
                className="min-h-[40px] cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol.trim()})
                  </option>
                ))}
              </select>
            </div>

            <PWAInstallButton variant="header" onOpenPhoneGuide={onOpenPhoneGuide} />

            <button
              type="button"
              onClick={onOpenPhoneGuide}
              className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Smartphone className="h-4 w-4 text-sky-500" />
              <span>Phone App</span>
            </button>

            <div className="relative" ref={dataMenuRef}>
              <button
                type="button"
                onClick={() => setDataMenuOpen((prev) => !prev)}
                aria-expanded={dataMenuOpen}
                className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Download className="h-4 w-4 text-emerald-500" />
                <span>Reports &amp; Data</span>
              </button>

              {dataMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      onExportPdf();
                      setDataMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <FileText className="h-4 w-4 text-rose-500" />
                    <span>Monthly PDF Statement</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenReceiptGallery();
                      setDataMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <span className="flex items-center gap-2.5">
                      <Receipt className="h-4 w-4 text-violet-500" />
                      <span>Receipt Gallery</span>
                    </span>
                    <span className="text-xs text-slate-400 tabular-nums">{receiptCount}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onExportCsv();
                      setDataMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenCsvImport();
                      setDataMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Upload className="h-4 w-4 text-emerald-500" />
                    <span>Import CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBackupJson();
                      setDataMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Download className="h-4 w-4 text-sky-500" />
                    <span>Backup JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTriggerRestoreJson();
                      setDataMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Upload className="h-4 w-4 text-violet-500" />
                    <span>Restore JSON</span>
                  </button>
                  <div className="my-1 border-t border-slate-100 pt-1 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => {
                        setDataMenuOpen(false);
                        onOpenPinSettings();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <KeyRound className="h-4 w-4 text-violet-500" />
                      <span>{hasPin ? 'Manage PIN Lock' : 'Set 4-Digit PIN'}</span>
                    </button>
                  </div>
                  {hasDemoData && (
                    <div className="my-1 border-t border-slate-100 pt-1 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => {
                          setDataMenuOpen(false);
                          onRequestStartFresh();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span>Start Fresh (Clear Demo)</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onTogglePrivacyMode}
              aria-pressed={privacyMode}
              aria-label={privacyMode ? 'Disable privacy blur' : 'Enable privacy blur'}
              title={privacyMode ? 'Show amounts' : 'Blur sensitive amounts'}
              className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border transition-colors ${
                privacyMode
                  ? 'border-violet-300 bg-violet-50 text-violet-700 dark:border-violet-700 dark:bg-violet-950/60 dark:text-violet-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {privacyMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={hasPin ? onLockNow : onOpenPinSettings}
              aria-label={hasPin ? 'Lock app with PIN' : 'Configure PIN lock'}
              title={hasPin ? 'Lock app now' : 'Set 4-digit PIN lock'}
              className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border transition-colors ${
                hasPin
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {hasPin ? <Lock className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-violet-500" />}
            </button>

            <button
              type="button"
              onClick={onOpenAddModal}
              className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:bg-violet-500 dark:hover:bg-violet-600"
            >
              <Plus className="h-4 w-4" />
              <span>Add Entry</span>
            </button>
          </div>

          {/* Mobile Controls (Privacy blur + Theme toggle + Hamburger Drawer Trigger) */}
          <div className="flex items-center gap-1 md:hidden">
            <button
              type="button"
              onClick={onTogglePrivacyMode}
              aria-pressed={privacyMode}
              aria-label={privacyMode ? 'Disable privacy blur' : 'Enable privacy blur'}
              className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors ${
                privacyMode
                  ? 'bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {privacyMode ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-violet-500" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Hamburger Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <span className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                Menu &amp; Tools
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 flex-1 space-y-5 overflow-y-auto">
              <div>
                <label
                  htmlFor="mobile-currency-select"
                  className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-400"
                >
                  Display Currency
                </label>
                <select
                  id="mobile-currency-select"
                  value={currency}
                  onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {CURRENCY_LIST.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name} ({c.symbol.trim()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <PWAInstallButton
                  variant="drawer"
                  onOpenPhoneGuide={() => {
                    setMobileMenuOpen(false);
                    onOpenPhoneGuide();
                  }}
                />

                <button
                  type="button"
                  onClick={onTogglePrivacyMode}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {privacyMode ? (
                    <EyeOff className="h-5 w-5 text-violet-500" />
                  ) : (
                    <Eye className="h-5 w-5 text-violet-500" />
                  )}
                  <span>{privacyMode ? 'Disable Privacy Blur' : 'Privacy Blur Amounts'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenPinSettings();
                  }}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <KeyRound className="h-5 w-5 text-violet-500" />
                  <span>{hasPin ? 'Manage PIN Lock' : 'Set 4-Digit PIN'}</span>
                </button>

                {hasPin && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLockNow();
                    }}
                    className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base font-medium text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                  >
                    <Lock className="h-5 w-5" />
                    <span>Lock App Now</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenPhoneGuide();
                  }}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Smartphone className="h-5 w-5 text-sky-500" />
                  <span>Phone App Guide</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenReceiptGallery();
                  }}
                  className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-base font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span className="flex items-center gap-3">
                    <Receipt className="h-5 w-5 text-violet-500" />
                    <span>Receipt Gallery</span>
                  </span>
                  <span className="text-xs text-slate-400 tabular-nums">{receiptCount}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onExportPdf();
                  }}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <FileText className="h-5 w-5 text-rose-500" />
                  <span>Monthly PDF Statement</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onExportCsv();
                  }}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <FileSpreadsheet className="h-5 w-5 text-emerald-500" />
                  <span>Export CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenCsvImport();
                  }}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Upload className="h-5 w-5 text-emerald-500" />
                  <span>Import CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onBackupJson();
                  }}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Download className="h-5 w-5 text-sky-500" />
                  <span>Backup JSON</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onTriggerRestoreJson();
                  }}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Upload className="h-5 w-5 text-violet-500" />
                  <span>Restore JSON</span>
                </button>
              </div>

              {hasDemoData && (
                <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onRequestStartFresh();
                    }}
                    className="flex min-h-[44px] w-full items-center gap-3 whitespace-nowrap rounded-xl bg-rose-50 px-3 py-2.5 text-left text-base font-medium text-rose-600 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-950/70"
                  >
                    <RotateCcw className="h-5 w-5 shrink-0" />
                    <span>Clear Demo Data</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
