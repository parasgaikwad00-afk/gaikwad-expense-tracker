import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronRight as BreadcrumbArrow,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  KeyRound,
  Lock,
  Moon,
  Palette,
  Plus,
  Receipt,
  Repeat,
  RotateCcw,
  Settings,
  ShieldAlert,
  Smartphone,
  Sun,
  Upload,
  User,
  X,
} from 'lucide-react';
import type { CurrencyCode, ThemeMode } from '../types/expense';
import {
  getBudgetAlertLevel,
  type CategoryBudgetProgress,
  type RecurringBillTemplate,
} from '../utils/calculations';
import { CURRENCY_LIST, formatCurrency } from '../utils/currency';
import { useEscapeKey } from '../hooks/useEscapeKey';
import type { AppTab } from './DesktopSidebar';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeTab: AppTab;
  onNavigateTab: (tab: AppTab) => void;
  trackerName: string;
  userName?: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenThemeStudio?: () => void;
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
  monthlyBudgetINR: number;
  expensesMonthINR: number;
  budgetUsagePercent: number;
  categoryBudgetProgress: CategoryBudgetProgress[];
  recurringBills: RecurringBillTemplate[];
  onLogRecurringBill: (bill: RecurringBillTemplate) => void;
  selectedMonthLabel: string;
}

const TAB_HEADER_META: Record<AppTab, { title: string; subtitle: string }> = {
  home: {
    title: 'Home Dashboard',
    subtitle: 'Manage your budget and expenses.',
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'Your complete financial activity.',
  },
  calendar: {
    title: 'Spending Calendar',
    subtitle: 'Daily spending heatmap and monthly tracking.',
  },
  analytics: {
    title: 'Financial Analytics',
    subtitle: 'Understand where your money goes.',
  },
  budgets: {
    title: 'My Budgets',
    subtitle: 'Stay in control of your spending.',
  },
  settings: {
    title: 'Profile & Settings',
    subtitle: 'Preferences, theme, security & backups.',
  },
};

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onNavigateTab,
  trackerName,
  userName = 'Paras',
  theme,
  onToggleTheme,
  onOpenThemeStudio,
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
  monthlyBudgetINR,
  expensesMonthINR,
  budgetUsagePercent,
  categoryBudgetProgress,
  recurringBills,
  onLogRecurringBill,
  selectedMonthLabel,
}) => {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const notificationsRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(e.target as Node)
      ) {
        setNotificationsOpen(false);
      }
      if (
        settingsRef.current &&
        !settingsRef.current.contains(e.target as Node)
      ) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEscapeKey(notificationsOpen || settingsOpen, () => {
    setNotificationsOpen(false);
    setSettingsOpen(false);
  });

  const dueRecurringBills = recurringBills.filter((b) => !b.loggedThisMonth);
  const budgetAlertLevel =
    monthlyBudgetINR > 0 ? getBudgetAlertLevel(budgetUsagePercent) : 'normal';
  const alertCategories = categoryBudgetProgress.filter(
    (c) => c.alertLevel === 'warning' || c.alertLevel === 'exceeded'
  );

  const notificationCount =
    (budgetAlertLevel !== 'normal' ? 1 : 0) +
    alertCategories.length +
    dueRecurringBills.length;

  const initials = userName.trim().slice(0, 1).toUpperCase() || 'P';

  const tabMeta = TAB_HEADER_META[activeTab];

  return (
    <header className="sticky top-0 z-30 border-b border-[#DCECE0]/80 bg-[#EAF5EC]/90 backdrop-blur-md transition-colors dark:border-emerald-900/60 dark:bg-[#061813]/90">
      <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left: Profile Avatar + Contextual Title & Breadcrumbs */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={() => onNavigateTab('settings')}
            aria-label="Open profile and settings"
            title="Profile & Settings"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#075B46] to-[#063D32] font-display text-sm font-extrabold text-[#C8F55A] shadow-sm ring-2 ring-white transition-transform hover:scale-105 active:scale-95 sm:h-11 sm:w-11 sm:text-base dark:ring-emerald-800"
          >
            {initials}
          </button>

          <div className="min-w-0">
            {activeTab === 'home' ? (
              <>
                <h1 className="truncate font-display text-base font-extrabold tracking-tight text-slate-900 sm:text-xl dark:text-white">
                  Hello, {userName}!
                </h1>
                <p className="truncate text-[11px] text-slate-600 sm:text-sm dark:text-emerald-100/70">
                  {tabMeta.subtitle}
                </p>
              </>
            ) : (
              <>
                <nav
                  aria-label="Breadcrumb"
                  className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-emerald-200/70"
                >
                  <button
                    type="button"
                    onClick={() => onNavigateTab('home')}
                    className="hover:text-[#075B46] hover:underline dark:hover:text-[#C8F55A]"
                  >
                    Home
                  </button>
                  <BreadcrumbArrow className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
                  <span className="truncate text-[#075B46] dark:text-[#C8F55A]">
                    {tabMeta.title}
                  </span>
                </nav>
                <h1 className="truncate font-display text-base font-extrabold tracking-tight text-slate-900 sm:text-xl dark:text-white">
                  {tabMeta.title}
                </h1>
              </>
            )}
          </div>
        </div>

        {/* Right: Quick Header Actions + Notifications + Settings */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="hidden min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#075B46] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#063D32] active:scale-[0.98] md:flex lg:hidden"
          >
            <Plus className="h-4 w-4 text-[#C8F55A]" />
            <span>Add Entry</span>
          </button>

          {/* Notification Bell Popover */}
          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((prev) => !prev);
                setSettingsOpen(false);
              }}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border border-[#DCECE0] bg-white text-slate-700 shadow-2xs transition-colors hover:bg-[#F4FAF5] dark:border-emerald-800/80 dark:bg-[#0B201A] dark:text-emerald-100 dark:hover:bg-emerald-950"
            >
              <Bell className="h-5 w-5" />
              {notificationCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#075B46] px-1 text-[10px] font-bold text-[#C8F55A]">
                  {notificationCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div
                role="dialog"
                aria-label="Account notifications"
                className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-3xl border border-[#DCECE0] bg-white p-4 shadow-xl dark:border-emerald-800 dark:bg-[#0B201A]"
              >
                <div className="flex items-center justify-between border-b border-[#EAF5EC] pb-2.5 dark:border-emerald-900/60">
                  <div>
                    <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      Notifications
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-emerald-100/60">
                      {selectedMonthLabel} alerts &amp; reminders
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(false)}
                    aria-label="Close notifications"
                    className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-emerald-900/50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 max-h-80 space-y-2.5 overflow-y-auto">
                  {budgetAlertLevel === 'exceeded' && (
                    <button
                      type="button"
                      onClick={() => {
                        setNotificationsOpen(false);
                        onNavigateTab('budgets');
                      }}
                      className="flex w-full items-start gap-2.5 rounded-2xl bg-rose-50 p-3 text-left text-xs text-rose-800 transition-colors hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-200"
                    >
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                      <div>
                        <p className="font-bold">Monthly budget exceeded</p>
                        <p className="mt-0.5 opacity-90 tabular-nums sensitive-amount">
                          Spent {formatCurrency(expensesMonthINR, currency)} of{' '}
                          {formatCurrency(monthlyBudgetINR, currency)} limit.
                        </p>
                      </div>
                    </button>
                  )}

                  {budgetAlertLevel === 'warning' && (
                    <button
                      type="button"
                      onClick={() => {
                        setNotificationsOpen(false);
                        onNavigateTab('budgets');
                      }}
                      className="flex w-full items-start gap-2.5 rounded-2xl bg-amber-50 p-3 text-left text-xs text-amber-900 transition-colors hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-200"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <div>
                        <p className="font-bold">
                          Budget at {Math.round(budgetUsagePercent)}%
                        </p>
                        <p className="mt-0.5 opacity-90 tabular-nums sensitive-amount">
                          {formatCurrency(Math.max(0, monthlyBudgetINR - expensesMonthINR), currency)}{' '}
                          remaining this month.
                        </p>
                      </div>
                    </button>
                  )}

                  {alertCategories.map((cat) => (
                    <button
                      key={cat.category}
                      type="button"
                      onClick={() => {
                        setNotificationsOpen(false);
                        onNavigateTab('budgets');
                      }}
                      className="flex w-full items-start gap-2.5 rounded-2xl bg-amber-50/70 p-3 text-left text-xs text-slate-800 transition-colors hover:bg-amber-100 dark:bg-amber-950/30 dark:text-amber-200"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <div>
                        <p className="font-bold">
                          {cat.category} ({Math.round(cat.usagePercent)}%)
                        </p>
                        <p className="mt-0.5 text-slate-600 tabular-nums sensitive-amount dark:text-amber-200/80">
                          {formatCurrency(cat.spentINR, currency)} of{' '}
                          {formatCurrency(cat.limitINR, currency)}
                        </p>
                      </div>
                    </button>
                  ))}

                  {dueRecurringBills.map((bill) => (
                    <div
                      key={bill.key}
                      className="flex items-center justify-between gap-2 rounded-2xl bg-[#F4FAF5] p-3 text-xs dark:bg-emerald-950/40"
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <Repeat className="mt-0.5 h-4 w-4 shrink-0 text-[#075B46] dark:text-[#C8F55A]" />
                        <div className="min-w-0">
                          <p className="truncate font-bold text-slate-900 dark:text-slate-100">
                            {bill.title} due
                          </p>
                          <p className="text-slate-500 tabular-nums sensitive-amount dark:text-slate-400">
                            {formatCurrency(bill.amountINR, currency)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onLogRecurringBill(bill);
                          setNotificationsOpen(false);
                        }}
                        className="shrink-0 rounded-xl bg-[#075B46] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#063D32]"
                      >
                        Log
                      </button>
                    </div>
                  ))}

                  {notificationCount === 0 && (
                    <div className="flex flex-col items-center py-6 text-center">
                      <CheckCircle2 className="h-7 w-7 text-[#075B46] dark:text-[#C8F55A]" />
                      <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                        All caught up
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        No budget alerts or unpaid recurring bills for {selectedMonthLabel}.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Settings & Tools Popover */}
          <div className="relative" ref={settingsRef}>
            <button
              type="button"
              onClick={() => {
                setSettingsOpen((prev) => !prev);
                setNotificationsOpen(false);
              }}
              aria-label="Settings and tools"
              aria-expanded={settingsOpen}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border border-[#DCECE0] bg-white text-slate-700 shadow-2xs transition-colors hover:bg-[#F4FAF5] dark:border-emerald-800/80 dark:bg-[#0B201A] dark:text-emerald-100 dark:hover:bg-emerald-950"
            >
              <Settings className="h-5 w-5" />
            </button>

            {settingsOpen && (
              <div
                role="dialog"
                aria-label="Settings and tools"
                className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-3xl border border-[#DCECE0] bg-white p-3.5 shadow-xl dark:border-emerald-800 dark:bg-[#0B201A]"
              >
                <div className="flex items-center justify-between border-b border-[#EAF5EC] px-1 pb-2.5 dark:border-emerald-900/60">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                      {trackerName}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-emerald-100/60">
                      Preferences, security &amp; data tools
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    aria-label="Close settings"
                    className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-emerald-900/50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 max-h-[75dvh] space-y-1.5 overflow-y-auto pr-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      onNavigateTab('settings');
                    }}
                    className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl bg-[#EAF5EC] px-3 py-2 text-left text-sm font-bold text-[#075B46] hover:bg-[#d8eedd] dark:bg-emerald-950/60 dark:text-[#C8F55A] dark:hover:bg-emerald-900/60"
                  >
                    <User className="h-4 w-4" />
                    <span>Open Full Profile &amp; Settings</span>
                  </button>

                  {onOpenThemeStudio && (
                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        onOpenThemeStudio();
                      }}
                      className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#075B46] to-[#043329] px-3 py-2 text-left text-sm font-bold text-[#C8F55A] shadow-xs hover:brightness-110"
                    >
                      <Palette className="h-4 w-4" />
                      <span>Theme Studio (12 Themes)</span>
                    </button>
                  )}

                  <div className="px-1 pt-1 pb-2">
                    <label
                      htmlFor="settings-currency-select"
                      className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Display Currency
                    </label>
                    <select
                      id="settings-currency-select"
                      value={currency}
                      onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
                      className="min-h-[42px] w-full rounded-xl border border-[#DCECE0] bg-[#F4FAF5] px-3 py-1.5 text-sm font-semibold text-slate-800 focus:border-[#075B46] focus:outline-none dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-slate-100"
                    >
                      {CURRENCY_LIST.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code} — {c.name} ({c.symbol.trim()})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="flex min-h-[42px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-[#F4FAF5] dark:text-slate-200 dark:hover:bg-emerald-950/50"
                  >
                    <span className="flex items-center gap-2.5">
                      {theme === 'dark' ? (
                        <Sun className="h-4 w-4 text-amber-400" />
                      ) : (
                        <Moon className="h-4 w-4 text-[#075B46]" />
                      )}
                      <span>{theme === 'dark' ? 'Light Mint Mode' : 'Dark Forest Mode'}</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onTogglePrivacyMode}
                    className="flex min-h-[42px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-[#F4FAF5] dark:text-slate-200 dark:hover:bg-emerald-950/50"
                  >
                    <span className="flex items-center gap-2.5">
                      {privacyMode ? (
                        <EyeOff className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
                      ) : (
                        <Eye className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
                      )}
                      <span>{privacyMode ? 'Disable Privacy Blur' : 'Privacy Blur Amounts'}</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      onOpenPinSettings();
                    }}
                    className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-[#F4FAF5] dark:text-slate-200 dark:hover:bg-emerald-950/50"
                  >
                    <KeyRound className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
                    <span>{hasPin ? 'Manage PIN Lock' : 'Set 4-Digit PIN'}</span>
                  </button>

                  {hasPin && (
                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        onLockNow();
                      }}
                      className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#075B46] hover:bg-[#EAF5EC] dark:text-[#C8F55A] dark:hover:bg-emerald-950/50"
                    >
                      <Lock className="h-4 w-4" />
                      <span>Lock App Now</span>
                    </button>
                  )}

                  <div className="my-1 border-t border-[#EAF5EC] pt-1.5 dark:border-emerald-900/60">
                    <PWAInstallButton
                      variant="drawer"
                      onOpenPhoneGuide={() => {
                        setSettingsOpen(false);
                        onOpenPhoneGuide();
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        onOpenPhoneGuide();
                      }}
                      className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-[#F4FAF5] dark:text-slate-200 dark:hover:bg-emerald-950/50"
                    >
                      <Smartphone className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                      <span>Phone App Guide</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        onExportPdf();
                      }}
                      className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-[#F4FAF5] dark:text-slate-200 dark:hover:bg-emerald-950/50"
                    >
                      <FileText className="h-4 w-4 text-rose-500" />
                      <span>Monthly PDF Statement</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        onOpenReceiptGallery();
                      }}
                      className="flex min-h-[42px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-[#F4FAF5] dark:text-slate-200 dark:hover:bg-emerald-950/50"
                    >
                      <span className="flex items-center gap-2.5">
                        <Receipt className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
                        <span>Receipt Gallery</span>
                      </span>
                      <span className="text-xs text-slate-400 tabular-nums">{receiptCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        onExportCsv();
                      }}
                      className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-[#F4FAF5] dark:text-slate-200 dark:hover:bg-emerald-950/50"
                    >
                      <FileSpreadsheet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Export CSV</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        onOpenCsvImport();
                      }}
                      className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-[#F4FAF5] dark:text-slate-200 dark:hover:bg-emerald-950/50"
                    >
                      <Upload className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Import CSV</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        onBackupJson();
                      }}
                      className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-[#F4FAF5] dark:text-slate-200 dark:hover:bg-emerald-950/50"
                    >
                      <Download className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                      <span>Backup JSON</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        onTriggerRestoreJson();
                      }}
                      className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-[#F4FAF5] dark:text-slate-200 dark:hover:bg-emerald-950/50"
                    >
                      <Upload className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
                      <span>Restore JSON</span>
                    </button>
                  </div>

                  {hasDemoData && (
                    <div className="my-1 border-t border-[#EAF5EC] pt-1.5 dark:border-emerald-900/60">
                      <button
                        type="button"
                        onClick={() => {
                          setSettingsOpen(false);
                          onRequestStartFresh();
                        }}
                        className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span>Clear Demo Data</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
