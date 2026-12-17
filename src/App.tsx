import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { AnalyticsSection } from './components/AnalyticsSection';
import { BalanceHeroCard } from './components/BalanceHeroCard';
import { BudgetAndRecurring } from './components/BudgetAndRecurring';
import { ConfirmModal } from './components/ConfirmModal';
import { CsvImportModal } from './components/CsvImportModal';
import { CustomShortcutsModal } from './components/CustomShortcutsModal';
import { DesktopSidebar, type AppTab } from './components/DesktopSidebar';
import { FinancialInsightsCard } from './components/FinancialInsightsCard';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MonthlySpendingCard } from './components/MonthlySpendingCard';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PhoneAppModal } from './components/PhoneAppModal';
import { PinLockScreen } from './components/PinLockScreen';
import { PinSettingsModal } from './components/PinSettingsModal';
import { ProfileSettingsScreen } from './components/ProfileSettingsScreen';
import { QuickActionsGrid } from './components/QuickActionsGrid';
import { QuickAddBar } from './components/QuickAddBar';
import { ReceiptGalleryModal } from './components/ReceiptGalleryModal';
import { RecentTransactionsCard } from './components/RecentTransactionsCard';
import { RestoreModeModal } from './components/RestoreModeModal';
import { SavingsGoalsSection } from './components/SavingsGoalsSection';
import { SmartEntryModal, type ParsedEntryPrefill } from './components/SmartEntryModal';
import { SpendingCalendar } from './components/SpendingCalendar';
import { ThemeStudioModal } from './components/ThemeStudioModal';
import { Toast, type ToastMessage } from './components/Toast';
import { TransactionHistory } from './components/TransactionHistory';
import { TransactionDetailModal } from './components/TransactionDetailModal';
import { TransactionModal } from './components/TransactionModal';
import { TransactionSummaryCards } from './components/TransactionSummaryCards';
import { WelcomeBanner } from './components/WelcomeBanner';
import { createFreshAppState, createInitialAppState, DEFAULT_SEED_INSIGHTS } from './data/seedData';
import { applyThemeToDocument, getThemeById } from './data/themes';
import type {
  CategoryName,
  ChartTimeframe,
  CurrencyCode,
  FilterState,
  FinancialInsightsReport,
  QuickShortcut,
  SavingsGoal,
  StoredAppState,
  ThemeCustomization,
  ThemeId,
  Transaction,
  TransactionType,
} from './types/expense';
import {
  calculateDashboardBalanceSummary,
  calculateKpis,
  deduplicateTransactions,
  filterAndSortTransactions,
  formatLocalDateISO,
  formatMonthLabel,
  getCategoryBudgetProgress,
  getRecurringBills,
  parseBackupJson,
  prepareMonthlyInsightsPayload,
  shiftMonthKey,
  calculateTransactionSummaryMetrics,
  transactionsToCsv,
  type RecurringBillTemplate,
} from './utils/calculations';
import { formatCurrency } from './utils/currency';
import { generateMonthlyStatementPdf } from './utils/pdfReport';
import { clearStoredState, loadStoredState, saveStoredState, triggerFileDownload } from './utils/storage';
import { useFirebaseAuth } from './hooks/useFirebaseAuth';
import { uploadLocalTransactionsToCloud, type CloudSyncProgress } from './utils/cloudSync';
import { downloadCloudTransactionsToLocal, type CloudDownloadSyncResult } from './utils/cloudDownloadSync';
import {
  queueSyncOperation,
  addDeletedTombstone,
  processSyncQueue,
  getPendingSyncQueue,
  type SyncStatus,
} from './utils/syncManager';
import { upsertAuthenticatedTransaction, deleteAuthenticatedTransaction } from './utils/firestoreService';

const DEFAULT_FILTERS: FilterState = {
  search: '',
  category: 'All',
  paymentMethod: 'All',
  dateFrom: '',
  dateTo: '',
  sortBy: 'newest',
  tagFilter: 'all',
};

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [appState, setAppState] = useState<StoredAppState>(() => {
    const loaded = loadStoredState();
    return loaded ?? createInitialAppState();
  });
  const firebaseAuth = useFirebaseAuth();

  const hasPin = Boolean(appState.pinHash && appState.pinSalt);
  const [isLocked, setIsLocked] = useState<boolean>(() =>
    Boolean(appState.pinHash && appState.pinSalt)
  );

  const todayISO = formatLocalDateISO();
  const currentMonthKey = todayISO.slice(0, 7);

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(currentMonthKey);
  const [chartTimeframe, setChartTimeframe] = useState<ChartTimeframe>('month');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const navigateToTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txInitialType, setTxInitialType] = useState<TransactionType>('expense');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [txPrefill, setTxPrefill] = useState<ParsedEntryPrefill | null>(null);
  const [smartEntryOpen, setSmartEntryOpen] = useState(false);
  const [csvImportOpen, setCsvImportOpen] = useState(false);
  const [pendingRestoreBackup, setPendingRestoreBackup] = useState<StoredAppState | null>(null);

  const [receiptGalleryOpen, setReceiptGalleryOpen] = useState(false);
  const [initialReceiptTxId, setInitialReceiptTxId] = useState<string | null>(null);
  const [pinSettingsOpen, setPinSettingsOpen] = useState(false);

  const [themeStudioOpen, setThemeStudioOpen] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [confirmFreshOpen, setConfirmFreshOpen] = useState(false);
  const [pendingDeleteTx, setPendingDeleteTx] = useState<Transaction | null>(null);
  const [selectedTxDetail, setSelectedTxDetail] = useState<Transaction | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [insightsCache, setInsightsCache] = useState<Record<string, FinancialInsightsReport>>(() => {
    const initial: Record<string, FinancialInsightsReport> = {};
    if (appState.hasDemoData) {
      initial['2026-12'] = DEFAULT_SEED_INSIGHTS;
    }
    return initial;
  });
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsError, setInsightsError] = useState<string | null>(null);
  const [syncProgress, setSyncProgress] = useState<CloudSyncProgress | null>(null);
  const [downloadSyncProgress, setDownloadSyncProgress] = useState<CloudDownloadSyncResult | null>(null);
  const [pendingQueueCount, setPendingQueueCount] = useState<number>(() => getPendingSyncQueue(firebaseAuth.user?.uid).length);
  const [isSyncQueueProcessing, setIsSyncQueueProcessing] = useState(false);

  useEffect(() => {
    const uid = firebaseAuth.user?.uid;
    setPendingQueueCount(getPendingSyncQueue(uid).length);

    const isConnected = firebaseAuth.firestoreStatus.status === 'connected' && navigator.onLine;
    if (!uid || !isConnected || isSyncQueueProcessing) return;

    const queue = getPendingSyncQueue(uid);
    if (queue.length === 0) return;

    const runQueue = async () => {
      setIsSyncQueueProcessing(true);
      try {
        await processSyncQueue(uid, true);
        setPendingQueueCount(getPendingSyncQueue(uid).length);
      } finally {
        setIsSyncQueueProcessing(false);
      }
    };
    runQueue();
  }, [firebaseAuth.user?.uid, firebaseAuth.firestoreStatus.status, isSyncQueueProcessing]);

  const syncStatus: SyncStatus = useMemo(() => {
    const uid = firebaseAuth.user?.uid;
    if (!navigator.onLine || firebaseAuth.firestoreStatus.status === 'offline' || !uid) {
      return 'offline';
    }
    if (isSyncQueueProcessing || (syncProgress && syncProgress.isSyncing) || (downloadSyncProgress && downloadSyncProgress.isSyncing)) {
      return 'syncing';
    }
    const queue = getPendingSyncQueue(uid);
    if (queue.some((q) => (q.attempts || 0) > 0)) {
      return 'sync-error';
    }
    return 'synced';
  }, [firebaseAuth.user?.uid, firebaseAuth.firestoreStatus.status, isSyncQueueProcessing, syncProgress, downloadSyncProgress]);

  const restoreInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const storageWarningShownRef = useRef(false);

  const showToast = (text: string, tone: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Clear stale AI insights error when switching months
  useEffect(() => {
    setInsightsError(null);
  }, [selectedMonthKey]);

  // Persist app state safely and alert once if browser storage quota is exceeded
  useEffect(() => {
    const saved = saveStoredState(appState);
    if (!saved && !storageWarningShownRef.current) {
      storageWarningShownRef.current = true;
      showToast(
        'Browser storage is nearly full. Export a JSON backup or remove large receipt photos to keep data saved.',
        'error'
      );
    } else if (saved) {
      storageWarningShownRef.current = false;
    }
  }, [appState]);

  // Sync theme palette and document attributes
  useEffect(() => {
    const themeId = appState.themeId || (appState.theme === 'dark' ? 'emerald-finance' : 'pure-white');
    applyThemeToDocument(themeId, appState.themeCustomization);
  }, [appState.themeId, appState.themeCustomization, appState.theme]);

  const handleApplyTheme = (themeId: ThemeId, customization: ThemeCustomization) => {
    const themeDef = getThemeById(themeId);
    setAppState((prev) => ({
      ...prev,
      themeId,
      themeCustomization: customization,
      theme: themeDef.mode,
    }));
    applyThemeToDocument(themeId, customization);
    showToast(`Theme applied: ${themeDef.name}`);
  };

  const isCurrentMonth = selectedMonthKey === currentMonthKey;
  const selectedMonthLabel = formatMonthLabel(selectedMonthKey);

  const receiptCount = useMemo(
    () => appState.transactions.filter((tx) => Boolean(tx.receiptImage)).length,
    [appState.transactions]
  );

  const kpis = useMemo(
    () =>
      calculateKpis(
        appState.transactions,
        appState.monthlyBudgetINR,
        todayISO,
        selectedMonthKey
      ),
    [appState.transactions, appState.monthlyBudgetINR, todayISO, selectedMonthKey]
  );

  const balanceSummary = useMemo(
    () => calculateDashboardBalanceSummary(appState.transactions, selectedMonthKey),
    [appState.transactions, selectedMonthKey]
  );

  const recurringBills = useMemo(
    () => getRecurringBills(appState.transactions, selectedMonthKey),
    [appState.transactions, selectedMonthKey]
  );

  const categoryBudgetProgress = useMemo(
    () =>
      getCategoryBudgetProgress(
        appState.transactions,
        appState.categoryBudgetsINR,
        selectedMonthKey
      ),
    [appState.transactions, appState.categoryBudgetsINR, selectedMonthKey]
  );

  const filteredTransactions = useMemo(
    () => filterAndSortTransactions(appState.transactions, filters),
    [appState.transactions, filters]
  );

  const txSummaryMetrics = useMemo(
    () => calculateTransactionSummaryMetrics(filteredTransactions),
    [filteredTransactions]
  );

  const restorePreview = useMemo(() => {
    if (!pendingRestoreBackup) {
      return { unique: [] as Transaction[], duplicateCount: 0 };
    }
    return deduplicateTransactions(pendingRestoreBackup.transactions, appState.transactions);
  }, [pendingRestoreBackup, appState.transactions]);

  const monthlyInsightsPayload = useMemo(
    () =>
      prepareMonthlyInsightsPayload({
        transactions: appState.transactions,
        selectedMonthKey,
        monthlyBudgetINR: appState.monthlyBudgetINR,
        categoryBudgetsINR: appState.categoryBudgetsINR,
        currency: appState.currency,
      }),
    [
      appState.transactions,
      selectedMonthKey,
      appState.monthlyBudgetINR,
      appState.categoryBudgetsINR,
      appState.currency,
    ]
  );

  const handleAnalyzeInsights = async () => {
    setInsightsLoading(true);
    setInsightsError(null);
    try {
      const response = await fetch('/api/financial-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(monthlyInsightsPayload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Unable to generate financial insights right now.');
      }

      setInsightsCache((prev) => ({
        ...prev,
        [selectedMonthKey]: data as FinancialInsightsReport,
      }));
      showToast(`Generated Gemini financial insights for ${selectedMonthLabel}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to analyze monthly habits.';
      setInsightsError(msg);
      showToast(msg, 'error');
    } finally {
      setInsightsLoading(false);
    }
  };

  const handleQuickAdd = (shortcut: QuickShortcut) => {
    const now = Date.now();
    const newTx: Transaction = {
      id: generateId('tx'),
      title: shortcut.label,
      amountINR: shortcut.amountINR,
      type: 'expense',
      category: shortcut.category,
      paymentMethod: shortcut.paymentMethod,
      date: formatLocalDateISO(),
      recurringMonthly: false,
      notes: 'Quick add',
      createdAt: now,
      updatedAt: now,
    };

    setAppState((prev) => ({
      ...prev,
      transactions: [newTx, ...prev.transactions],
    }));

    syncTransactionChange(newTx);

    showToast(
      `Added ${shortcut.label} (${formatCurrency(shortcut.amountINR, appState.currency)}) for today`
    );
  };

  const handleLogRecurringBill = (bill: RecurringBillTemplate) => {
    const now = Date.now();
    const newTx: Transaction = {
      id: generateId('tx'),
      title: bill.title,
      amountINR: bill.amountINR,
      type: 'expense',
      category: bill.category,
      paymentMethod: bill.paymentMethod,
      date: formatLocalDateISO(),
      recurringMonthly: true,
      notes: 'Logged from recurring bill',
      createdAt: now,
      updatedAt: now,
    };

    setAppState((prev) => ({
      ...prev,
      transactions: [newTx, ...prev.transactions],
    }));

    syncTransactionChange(newTx);

    showToast(
      `Logged ${bill.title} (${formatCurrency(bill.amountINR, appState.currency)})`
    );
  };

  const syncTransactionChange = async (tx: Transaction) => {
    const uid = firebaseAuth.user?.uid;
    const isConnected = firebaseAuth.firestoreStatus.status === 'connected' && navigator.onLine;
    if (uid && isConnected) {
      try {
        await upsertAuthenticatedTransaction(tx, 'web');
      } catch {
        queueSyncOperation({ id: tx.id, type: 'upsert', transaction: tx }, uid);
      }
    } else {
      queueSyncOperation({ id: tx.id, type: 'upsert', transaction: tx }, uid);
    }
    setPendingQueueCount(getPendingSyncQueue(uid).length);
  };

  const syncTransactionDeletion = async (txId: string) => {
    const uid = firebaseAuth.user?.uid;
    if (uid) {
      addDeletedTombstone(txId, uid);
    }
    const isConnected = firebaseAuth.firestoreStatus.status === 'connected' && navigator.onLine;
    if (uid && isConnected) {
      try {
        await deleteAuthenticatedTransaction(txId);
      } catch {
        queueSyncOperation({ id: txId, type: 'delete' }, uid);
      }
    } else {
      queueSyncOperation({ id: txId, type: 'delete' }, uid);
    }
    setPendingQueueCount(getPendingSyncQueue(uid).length);
  };

  const handleSaveTransaction = (payload: {
    id?: string;
    title: string;
    amountINR: number;
    type: Transaction['type'];
    category: CategoryName;
    paymentMethod: Transaction['paymentMethod'];
    date: string;
    recurringMonthly: boolean;
    notes: string;
    receiptImage?: string;
    taxDeductible: boolean;
    reimbursable: boolean;
  }) => {
    let savedTx: Transaction;
    if (payload.id) {
      setAppState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((t) => {
          if (t.id === payload.id) {
            savedTx = {
              ...t,
              title: payload.title,
              amountINR: payload.amountINR,
              type: payload.type,
              category: payload.category,
              paymentMethod: payload.paymentMethod,
              date: payload.date,
              recurringMonthly: payload.recurringMonthly,
              notes: payload.notes,
              receiptImage: payload.receiptImage,
              taxDeductible: payload.taxDeductible,
              reimbursable: payload.reimbursable,
              updatedAt: Date.now(),
            };
            return savedTx;
          }
          return t;
        }),
      }));
      if (savedTx!) syncTransactionChange(savedTx!);
      showToast(`Updated "${payload.title}"`);
    } else {
      const now = Date.now();
      savedTx = {
        id: generateId('tx'),
        title: payload.title,
        amountINR: payload.amountINR,
        type: payload.type,
        category: payload.category,
        paymentMethod: payload.paymentMethod,
        date: payload.date,
        recurringMonthly: payload.recurringMonthly,
        notes: payload.notes,
        receiptImage: payload.receiptImage,
        taxDeductible: payload.taxDeductible,
        reimbursable: payload.reimbursable,
        createdAt: now,
        updatedAt: now,
      };
      setAppState((prev) => ({
        ...prev,
        transactions: [savedTx!, ...prev.transactions],
      }));
      syncTransactionChange(savedTx!);
      showToast(`Added "${payload.title}"`);
    }
    setTxModalOpen(false);
    setEditingTx(null);
    setTxPrefill(null);
  };

  const handleRemoveReceipt = (txId: string) => {
    setAppState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx.id === txId ? { ...tx, receiptImage: undefined } : tx
      ),
    }));
    showToast('Receipt photo removed');
  };

  const handleConfirmDeleteTransaction = () => {
    if (!pendingDeleteTx) return;
    const deletedId = pendingDeleteTx.id;
    const deletedTitle = pendingDeleteTx.title;
    setAppState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== deletedId),
    }));
    setPendingDeleteTx(null);
    syncTransactionDeletion(deletedId);
    showToast(`Deleted "${deletedTitle}"`);
  };

  const handleAddShortcut = (shortcut: Omit<QuickShortcut, 'id'>) => {
    const newShortcut: QuickShortcut = {
      ...shortcut,
      id: generateId('sc'),
    };
    setAppState((prev) => ({
      ...prev,
      shortcuts: [...prev.shortcuts, newShortcut],
    }));
    showToast(`Shortcut "${shortcut.label}" added`);
  };

  const handleRemoveShortcut = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      shortcuts: prev.shortcuts.filter((s) => s.id !== id),
    }));
    showToast('Shortcut removed');
  };

  const handleSetCategoryBudgetINR = (category: CategoryName, limitINR: number) => {
    setAppState((prev) => ({
      ...prev,
      categoryBudgetsINR: {
        ...prev.categoryBudgetsINR,
        [category]: limitINR,
      },
    }));
    showToast(`${category} monthly cap saved`);
  };

  const handleRemoveCategoryBudget = (category: CategoryName) => {
    setAppState((prev) => {
      const nextBudgets = { ...prev.categoryBudgetsINR };
      delete nextBudgets[category];
      return {
        ...prev,
        categoryBudgetsINR: nextBudgets,
      };
    });
    showToast(`Removed ${category} cap`);
  };

  const handleAddGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    const newGoal: SavingsGoal = {
      ...goal,
      id: generateId('goal'),
    };
    setAppState((prev) => ({
      ...prev,
      savingsGoals: [...prev.savingsGoals, newGoal],
    }));
    showToast(`Created goal "${goal.name}"`);
  };

  const handleAddFundsToGoal = (goalId: string, amountINR: number) => {
    setAppState((prev) => ({
      ...prev,
      savingsGoals: prev.savingsGoals.map((g) =>
        g.id === goalId ? { ...g, savedINR: g.savedINR + amountINR } : g
      ),
    }));
    showToast(`Added ${formatCurrency(amountINR, appState.currency)} to savings goal`);
  };

  const handleDeleteGoal = (goalId: string) => {
    setAppState((prev) => ({
      ...prev,
      savingsGoals: prev.savingsGoals.filter((g) => g.id !== goalId),
    }));
    showToast('Savings goal removed');
  };

  const handleStartFreshConfirm = () => {
    setAppState((prev) => createFreshAppState(prev));
    setFilters(DEFAULT_FILTERS);
    setSelectedMonthKey(currentMonthKey);
    setConfirmFreshOpen(false);
    showToast('Demo data cleared — ready for your own entries');
  };

  const handleExportCsv = () => {
    const csv = transactionsToCsv(filteredTransactions, appState.currency);
    triggerFileDownload(
      `gaikwad-expenses-${formatLocalDateISO()}.csv`,
      csv,
      'text/csv;charset=utf-8;'
    );
    showToast(`Exported ${filteredTransactions.length} entries to CSV`);
  };

  const handleExportPdf = () => {
    try {
      const report = generateMonthlyStatementPdf({
        transactions: appState.transactions,
        selectedMonthKey,
        monthlyBudgetINR: appState.monthlyBudgetINR,
        currency: appState.currency,
        trackerName: appState.trackerName,
      });
      showToast(
        `Downloaded ${report.monthLabel} PDF statement (${report.summary.transactionCount} entries)`
      );
    } catch {
      showToast('Unable to generate PDF statement right now.', 'error');
    }
  };

  const handleImportCsvTransactions = (
    newTransactions: Transaction[],
    skippedDuplicates: number
  ) => {
    setAppState((prev) => ({
      ...prev,
      transactions: [...newTransactions, ...prev.transactions],
    }));
    setCsvImportOpen(false);
    const dupNote =
      skippedDuplicates > 0 ? ` (${skippedDuplicates} duplicate${skippedDuplicates === 1 ? '' : 's'} skipped)` : '';
    showToast(`Imported ${newTransactions.length} transactions${dupNote}`);
  };

  const handleBackupJson = () => {
    const json = JSON.stringify(appState, null, 2);
    triggerFileDownload(
      `gaikwad-expense-backup-${formatLocalDateISO()}.json`,
      json,
      'application/json'
    );
    showToast('JSON backup downloaded');
  };

  const handleRestoreFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '');
        const restored = parseBackupJson(text);
        setPendingRestoreBackup(restored);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to restore backup.';
        showToast(message, 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleRestoreMerge = () => {
    if (!pendingRestoreBackup) return;
    const { unique, duplicateCount } = deduplicateTransactions(
      pendingRestoreBackup.transactions,
      appState.transactions
    );

    setAppState((prev) => {
      const existingShortcutLabels = new Set(
        prev.shortcuts.map((s) => s.label.trim().toLowerCase())
      );
      const mergedShortcuts = [
        ...prev.shortcuts,
        ...pendingRestoreBackup.shortcuts.filter(
          (s) => !existingShortcutLabels.has(s.label.trim().toLowerCase())
        ),
      ];

      const existingGoalNames = new Set(
        prev.savingsGoals.map((g) => g.name.trim().toLowerCase())
      );
      const mergedGoals = [
        ...prev.savingsGoals,
        ...pendingRestoreBackup.savingsGoals.filter(
          (g) => !existingGoalNames.has(g.name.trim().toLowerCase())
        ),
      ];

      return {
        ...prev,
        transactions: [...unique, ...prev.transactions],
        shortcuts: mergedShortcuts,
        savingsGoals: mergedGoals,
        categoryBudgetsINR: {
          ...pendingRestoreBackup.categoryBudgetsINR,
          ...prev.categoryBudgetsINR,
        },
      };
    });

    setPendingRestoreBackup(null);
    const dupNote =
      duplicateCount > 0 ? ` (${duplicateCount} duplicate${duplicateCount === 1 ? '' : 's'} skipped)` : '';
    showToast(`Merged ${unique.length} new entries${dupNote}`);
  };

  const handleRestoreReplaceAll = () => {
    if (!pendingRestoreBackup) return;
    const count = pendingRestoreBackup.transactions.length;
    setAppState(pendingRestoreBackup);
    setFilters(DEFAULT_FILTERS);
    setSelectedMonthKey(currentMonthKey);
    setPendingRestoreBackup(null);
    showToast(`Restored ${count} transactions from backup`);
  };

  const handleSavePin = (salt: string, hash: string) => {
    setAppState((prev) => ({
      ...prev,
      pinSalt: salt,
      pinHash: hash,
    }));
    showToast('4-digit PIN lock enabled');
  };

  const handleRemovePin = () => {
    setAppState((prev) => ({
      ...prev,
      pinSalt: undefined,
      pinHash: undefined,
    }));
    setIsLocked(false);
    showToast('PIN lock removed');
  };

  const handleResetWorkspaceFromPin = () => {
    clearStoredState();
    const fresh = createInitialAppState();
    setAppState(fresh);
    setFilters(DEFAULT_FILTERS);
    setSelectedMonthKey(currentMonthKey);
    setIsLocked(false);
    showToast('Local workspace reset with PIN cleared');
  };

  if (isLocked && appState.pinSalt && appState.pinHash) {
    return (
      <PinLockScreen
        trackerName={appState.trackerName}
        pinSalt={appState.pinSalt}
        pinHash={appState.pinHash}
        onUnlock={() => setIsLocked(false)}
        onResetWorkspace={handleResetWorkspaceFromPin}
      />
    );
  }

  return (
    <div
      className={`relative min-h-dvh finance-canvas text-slate-900 transition-colors dark:text-slate-100 ${
        appState.privacyMode ? 'privacy-masked' : ''
      }`}
    >
      {/* Ambient background watermark/texture */}
      <img
        src="/src/assets/images/subtle_app_mesh_1797242325571.jpg"
        alt=""
        role="presentation"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover opacity-20 mix-blend-multiply dark:opacity-5"
      />
      <div className="relative z-1 flex min-h-dvh">
        <DesktopSidebar
          activeTab={activeTab}
          collapsed={sidebarCollapsed}
          trackerName={appState.trackerName}
          userName="Paras"
          theme={appState.theme}
          onSelectTab={navigateToTab}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          onToggleTheme={() =>
            setAppState((prev) => ({
              ...prev,
              theme: prev.theme === 'dark' ? 'light' : 'dark',
            }))
          }
          onOpenAddModal={() => {
            setEditingTx(null);
            setTxPrefill(null);
            setTxInitialType('expense');
            setTxModalOpen(true);
          }}
          onOpenThemeStudio={() => setThemeStudioOpen(true)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            activeTab={activeTab}
            onNavigateTab={navigateToTab}
            trackerName={appState.trackerName}
            userName="Paras"
            theme={appState.theme}
            onToggleTheme={() =>
              setAppState((prev) => ({
                ...prev,
                theme: prev.theme === 'dark' ? 'light' : 'dark',
              }))
            }
            onOpenThemeStudio={() => setThemeStudioOpen(true)}
            privacyMode={appState.privacyMode}
            onTogglePrivacyMode={() =>
              setAppState((prev) => ({
                ...prev,
                privacyMode: !prev.privacyMode,
              }))
            }
            hasPin={hasPin}
            onOpenPinSettings={() => setPinSettingsOpen(true)}
            onLockNow={() => {
              if (hasPin) setIsLocked(true);
            }}
            currency={appState.currency}
            onChangeCurrency={(currency: CurrencyCode) =>
              setAppState((prev) => ({ ...prev, currency }))
            }
            onOpenAddModal={() => {
              setEditingTx(null);
              setTxPrefill(null);
              setTxInitialType('expense');
              setTxModalOpen(true);
            }}
            onOpenPhoneGuide={() => setPhoneModalOpen(true)}
            onExportCsv={handleExportCsv}
            onExportPdf={handleExportPdf}
            onOpenReceiptGallery={() => {
              setInitialReceiptTxId(null);
              setReceiptGalleryOpen(true);
            }}
            receiptCount={receiptCount}
            onOpenCsvImport={() => setCsvImportOpen(true)}
            onBackupJson={handleBackupJson}
            onTriggerRestoreJson={() => restoreInputRef.current?.click()}
            hasDemoData={appState.hasDemoData}
            onRequestStartFresh={() => setConfirmFreshOpen(true)}
            monthlyBudgetINR={appState.monthlyBudgetINR}
            expensesMonthINR={kpis.expensesMonthINR}
            budgetUsagePercent={kpis.budgetUsagePercent}
            categoryBudgetProgress={categoryBudgetProgress}
            recurringBills={recurringBills}
            onLogRecurringBill={handleLogRecurringBill}
            selectedMonthLabel={selectedMonthLabel}
          />

          {/* Hidden JSON file input for Restore Backup */}
          <input
            ref={restoreInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleRestoreFileChange}
            className="sr-only"
            aria-label="Restore JSON backup file"
          />

          <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 pt-5 pb-28 sm:space-y-6 sm:px-6 sm:pt-6 md:pb-12">
            <OfflineIndicator />

            <WelcomeBanner
              visible={appState.hasDemoData && !appState.welcomeDismissed}
              onStartFresh={() => setConfirmFreshOpen(true)}
              onDismiss={() =>
                setAppState((prev) => ({ ...prev, welcomeDismissed: true }))
              }
            />

            <div key={activeTab} className="page-enter space-y-5 sm:space-y-6">
              {activeTab === 'home' && (
                <>
                  {/* Redesigned Main Home Dashboard Overview */}
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
                    <div className="lg:col-span-7">
                      <BalanceHeroCard
                        summary={balanceSummary}
                        currency={appState.currency}
                        selectedMonthKey={selectedMonthKey}
                        currentMonthKey={currentMonthKey}
                        onPrevMonth={() => setSelectedMonthKey((prev) => shiftMonthKey(prev, -1))}
                        onNextMonth={() => setSelectedMonthKey((prev) => shiftMonthKey(prev, 1))}
                        onJumpCurrentMonth={() => setSelectedMonthKey(currentMonthKey)}
                        onOpenSmartEntry={() => setSmartEntryOpen(true)}
                      />
                    </div>

                    <div className="lg:col-span-5">
                      <MonthlySpendingCard
                        monthlyBudgetINR={appState.monthlyBudgetINR}
                        expensesMonthINR={kpis.expensesMonthINR}
                        remainingBudgetINR={kpis.remainingBudgetINR}
                        budgetUsagePercent={kpis.budgetUsagePercent}
                        dailySafeSpendINR={kpis.dailySafeSpendINR}
                        selectedMonthLabel={selectedMonthLabel}
                        isCurrentMonth={isCurrentMonth}
                        currency={appState.currency}
                        onUpdateBudgetINR={(newBudgetINR) => {
                          setAppState((prev) => ({ ...prev, monthlyBudgetINR: newBudgetINR }));
                          showToast(
                            newBudgetINR > 0
                              ? 'Monthly budget limit updated'
                              : 'Monthly budget cleared'
                          );
                        }}
                        transactions={appState.transactions}
                        selectedMonthKey={selectedMonthKey}
                        onSelectMonthKey={setSelectedMonthKey}
                        onOpenAddModalWithDate={(dateISO) => {
                          setEditingTx(null);
                          setTxPrefill({
                            title: '',
                            amountINR: 0,
                            type: 'expense',
                            category: 'Food & Dining',
                            paymentMethod: 'Digital Wallet / UPI',
                            date: dateISO,
                            notes: '',
                          });
                          setTxModalOpen(true);
                        }}
                        onSelectTransactionDetail={(tx) => setSelectedTxDetail(tx)}
                      />
                    </div>
                  </div>

                  {/* 4 Quick Actions */}
                  <QuickActionsGrid
                    onAddExpense={() => {
                      setEditingTx(null);
                      setTxPrefill(null);
                      setTxInitialType('expense');
                      setTxModalOpen(true);
                    }}
                    onAddIncome={() => {
                      setEditingTx(null);
                      setTxPrefill(null);
                      setTxInitialType('income');
                      setTxModalOpen(true);
                    }}
                    onViewTransactions={() => navigateToTab('transactions')}
                    onViewAnalytics={() => navigateToTab('analytics')}
                  />

                  {/* Recent 5 Transactions */}
                  <RecentTransactionsCard
                    transactions={appState.transactions}
                    currency={appState.currency}
                    onSeeAll={() => {
                      setFilters(DEFAULT_FILTERS);
                      navigateToTab('transactions');
                    }}
                    onEditTransaction={(tx) => {
                      setEditingTx(tx);
                      setTxPrefill(null);
                      setTxModalOpen(true);
                    }}
                    onAddTransaction={() => {
                      setEditingTx(null);
                      setTxPrefill(null);
                      setTxInitialType('expense');
                      setTxModalOpen(true);
                    }}
                  />

                  <QuickAddBar
                    shortcuts={appState.shortcuts}
                    currency={appState.currency}
                    onQuickAdd={handleQuickAdd}
                    onOpenCustomModal={() => setShortcutsModalOpen(true)}
                  />

                  <FinancialInsightsCard
                    insightsPayload={monthlyInsightsPayload}
                    currency={appState.currency}
                    selectedMonthLabel={selectedMonthLabel}
                    report={insightsCache[selectedMonthKey] ?? null}
                    loading={insightsLoading}
                    error={insightsError}
                    onAnalyze={handleAnalyzeInsights}
                  />
                </>
              )}

              {activeTab === 'transactions' && (
                <div id="transactions-section" className="space-y-5 sm:space-y-6">
                  <TransactionSummaryCards
                    metrics={txSummaryMetrics}
                    currency={appState.currency}
                  />

                  <TransactionHistory
                    transactions={filteredTransactions}
                    totalCount={appState.transactions.length}
                    receiptCount={receiptCount}
                    filters={filters}
                    onChangeFilters={setFilters}
                    onResetFilters={() => setFilters(DEFAULT_FILTERS)}
                    currency={appState.currency}
                    onEditTransaction={(tx) => {
                      setEditingTx(tx);
                      setTxPrefill(null);
                      setTxModalOpen(true);
                    }}
                    onDeleteTransaction={(tx) => setPendingDeleteTx(tx)}
                    onSelectTransaction={(tx) => setSelectedTxDetail(tx)}
                    onOpenAddModal={() => {
                      setEditingTx(null);
                      setTxPrefill(null);
                      setTxInitialType('expense');
                      setTxModalOpen(true);
                    }}
                    onOpenReceiptGallery={(txId) => {
                      setInitialReceiptTxId(txId ?? null);
                      setReceiptGalleryOpen(true);
                    }}
                    onExportPdf={handleExportPdf}
                  />
                </div>
              )}

              {activeTab === 'calendar' && (
                <div id="calendar-section" className="space-y-5 sm:space-y-6">
                  <SpendingCalendar
                    transactions={appState.transactions}
                    selectedMonthKey={selectedMonthKey}
                    onSelectMonthKey={setSelectedMonthKey}
                    currency={appState.currency}
                    onOpenAddModalWithDate={(dateISO) => {
                      setEditingTx(null);
                      setTxPrefill({
                        title: '',
                        amountINR: 0,
                        type: 'expense',
                        category: 'Food & Dining',
                        paymentMethod: 'Digital Wallet / UPI',
                        date: dateISO,
                        notes: '',
                      });
                      setTxModalOpen(true);
                    }}
                    onSelectTransactionDetail={(tx) => setSelectedTxDetail(tx)}
                  />
                </div>
              )}

              {activeTab === 'analytics' && (
                <div id="analytics-section" className="space-y-5 sm:space-y-6">
                  <AnalyticsSection
                    transactions={appState.transactions}
                    selectedMonthKey={selectedMonthKey}
                    currentMonthKey={currentMonthKey}
                    todayISO={todayISO}
                    onSelectMonthKey={setSelectedMonthKey}
                    onPrevMonth={() => setSelectedMonthKey((prev) => shiftMonthKey(prev, -1))}
                    onNextMonth={() => setSelectedMonthKey((prev) => shiftMonthKey(prev, 1))}
                    onJumpCurrentMonth={() => setSelectedMonthKey(currentMonthKey)}
                    chartTimeframe={chartTimeframe}
                    onChangeChartTimeframe={setChartTimeframe}
                    selectedCategory={filters.category}
                    onSelectCategory={(category) =>
                      setFilters((prev) => ({ ...prev, category }))
                    }
                    onViewTransactions={() => navigateToTab('transactions')}
                    currency={appState.currency}
                    theme={appState.theme}
                    onAddTransaction={(type) => {
                      setEditingTx(null);
                      setTxPrefill(null);
                      setTxInitialType(type);
                      setTxModalOpen(true);
                    }}
                  />

                  <SavingsGoalsSection
                    goals={appState.savingsGoals}
                    netCashflowINR={kpis.netCashflowMonthINR}
                    incomeMonthINR={kpis.incomeMonthINR}
                    expensesMonthINR={kpis.expensesMonthINR}
                    selectedMonthLabel={selectedMonthLabel}
                    currency={appState.currency}
                    onAddGoal={handleAddGoal}
                    onAddFunds={handleAddFundsToGoal}
                    onDeleteGoal={handleDeleteGoal}
                  />
                </div>
              )}

              {activeTab === 'budgets' && (
                <BudgetAndRecurring
                  monthlyBudgetINR={appState.monthlyBudgetINR}
                  expensesMonthINR={kpis.expensesMonthINR}
                  budgetUsagePercent={kpis.budgetUsagePercent}
                  selectedMonthLabel={selectedMonthLabel}
                  currency={appState.currency}
                  onUpdateBudgetINR={(newBudgetINR) => {
                    setAppState((prev) => ({ ...prev, monthlyBudgetINR: newBudgetINR }));
                    showToast(
                      newBudgetINR > 0
                        ? 'Monthly budget limit updated'
                        : 'Monthly budget cleared'
                    );
                  }}
                  categoryBudgetsINR={appState.categoryBudgetsINR}
                  categoryBudgetProgress={categoryBudgetProgress}
                  onSetCategoryBudgetINR={handleSetCategoryBudgetINR}
                  onRemoveCategoryBudget={handleRemoveCategoryBudget}
                  recurringBills={recurringBills}
                  onLogRecurringBill={handleLogRecurringBill}
                  transactions={appState.transactions}
                  selectedMonthKey={selectedMonthKey}
                  onPrevMonth={() => setSelectedMonthKey((prev) => shiftMonthKey(prev, -1))}
                  onNextMonth={() => setSelectedMonthKey((prev) => shiftMonthKey(prev, 1))}
                />
              )}

              {activeTab === 'settings' && (
                <ProfileSettingsScreen
                  userName="Paras"
                  trackerName={appState.trackerName}
                  theme={appState.theme}
                  currentThemeId={appState.themeId || (appState.theme === 'dark' ? 'emerald-finance' : 'pure-white')}
                  onSelectTheme={(theme) =>
                    setAppState((prev) => ({ ...prev, theme }))
                  }
                  onSelectThemeId={(id) =>
                    handleApplyTheme(
                      id,
                      appState.themeCustomization || {
                        themeId: id,
                        backgroundStyle: 'default',
                        glassBlurIntensity: 'frosted',
                      }
                    )
                  }
                  onOpenThemeStudio={() => setThemeStudioOpen(true)}
                  currency={appState.currency}
                  onChangeCurrency={(currency: CurrencyCode) =>
                    setAppState((prev) => ({ ...prev, currency }))
                  }
                  privacyMode={appState.privacyMode}
                  onTogglePrivacyMode={() =>
                    setAppState((prev) => ({
                      ...prev,
                      privacyMode: !prev.privacyMode,
                    }))
                  }
                  hasPin={hasPin}
                  onOpenPinSettings={() => setPinSettingsOpen(true)}
                  onLockNow={() => {
                    if (hasPin) setIsLocked(true);
                  }}
                  onOpenPhoneGuide={() => setPhoneModalOpen(true)}
                  onExportCsv={handleExportCsv}
                  onExportPdf={handleExportPdf}
                  onOpenReceiptGallery={() => {
                    setInitialReceiptTxId(null);
                    setReceiptGalleryOpen(true);
                  }}
                  receiptCount={receiptCount}
                  transactionCount={appState.transactions.length}
                  onOpenCsvImport={() => setCsvImportOpen(true)}
                  onBackupJson={handleBackupJson}
                  onTriggerRestoreJson={() => restoreInputRef.current?.click()}
                  hasDemoData={appState.hasDemoData}
                  onRequestStartFresh={() => setConfirmFreshOpen(true)}
                  firebaseUser={firebaseAuth.user}
                  authReady={firebaseAuth.authReady}
                  authLoading={firebaseAuth.authLoading}
                  authError={firebaseAuth.authError}
                  firestoreStatus={firebaseAuth.firestoreStatus}
                  checkingFirestore={firebaseAuth.checkingFirestore}
                  onGoogleSignIn={async () => {
                    const signedInUser = await firebaseAuth.signIn();
                    if (signedInUser) {
                      showToast(`Signed in as ${signedInUser.email || signedInUser.displayName || 'Google user'}`);
                    }
                  }}
                  onGoogleSignOut={async () => {
                    await firebaseAuth.signOut();
                    showToast('Signed out of Google account');
                  }}
                  onRecheckFirestore={async () => {
                    const result = await firebaseAuth.recheckFirestoreConnection();
                    showToast(result.message, result.ok ? 'success' : 'error');
                  }}
                  onStartCloudSync={async () => {
                    const uid = firebaseAuth.user?.uid;
                    if (!uid) {
                      showToast('Please sign in with Google first.', 'error');
                      return;
                    }
                    const confirmed = window.confirm(
                      `Start uploading ${appState.transactions.length} local transactions to Cloud Firestore for your account? Your local records will remain safely intact.`
                    );
                    if (!confirmed) return;

                    showToast('Starting secure cloud upload...');
                    try {
                      const res = await uploadLocalTransactionsToCloud(uid, (progress) => {
                        setSyncProgress({ ...progress });
                      });
                      if (res.failed === 0) {
                        showToast(`Successfully uploaded all ${res.total} transactions to Cloud Firestore!`);
                      } else {
                        showToast(`Uploaded ${res.successful} transactions, ${res.failed} failed. Check details below.`, 'error');
                      }
                    } catch (err) {
                      const msg = err instanceof Error ? err.message : 'Cloud upload failed.';
                      showToast(msg, 'error');
                    }
                  }}
                  syncProgress={syncProgress}
                  onStartCloudDownloadSync={async () => {
                    const uid = firebaseAuth.user?.uid;
                    if (!uid) {
                      showToast('Please sign in with Google first.', 'error');
                      return;
                    }
                    const confirmed = window.confirm(
                      'Download cloud transactions from Firestore and safely merge them with local storage? Existing local entries and newer local edits will be preserved.'
                    );
                    if (!confirmed) return;

                    showToast('Fetching and merging cloud transactions...');
                    try {
                      const { result, mergedTransactions } = await downloadCloudTransactionsToLocal(
                        uid,
                        appState.transactions,
                        (progress) => {
                          setDownloadSyncProgress({ ...progress });
                        }
                      );
                      if (result.errorCount === 0) {
                        setAppState((prev) => ({
                          ...prev,
                          transactions: mergedTransactions,
                        }));
                        showToast(
                          `Successfully synchronized cloud transactions! Downloaded ${result.totalCloud}, added ${result.mergedCount} new items.`
                        );
                      } else {
                        showToast(`Cloud sync finished with ${result.errorCount} error(s). Check details below.`, 'error');
                      }
                    } catch (err) {
                      const msg = err instanceof Error ? err.message : 'Cloud download sync failed.';
                      showToast(msg, 'error');
                    }
                  }}
                  downloadSyncProgress={downloadSyncProgress}
                  syncStatus={syncStatus}
                  pendingQueueCount={pendingQueueCount}
                  onProcessSyncQueue={async () => {
                    const uid = firebaseAuth.user?.uid;
                    if (!uid) {
                      showToast('Please sign in with Google first.', 'error');
                      return;
                    }
                    showToast('Processing pending sync queue...');
                    try {
                      const res = await processSyncQueue(uid, navigator.onLine);
                      setPendingQueueCount(res.remainingQueue.length);
                      showToast(`Processed queue: ${res.successCount} succeeded, ${res.failCount} failed.`);
                    } catch (err) {
                      const msg = err instanceof Error ? err.message : 'Sync queue processing failed.';
                      showToast(msg, 'error');
                    }
                  }}
                />
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Mobile Floating "+" Button positioned cleanly above MobileBottomNav */}
      <button
        type="button"
        onClick={() => {
          setEditingTx(null);
          setTxPrefill(null);
          setTxInitialType('expense');
          setTxModalOpen(true);
        }}
        aria-label="Add transaction"
        className="fixed right-4 bottom-24 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#075B46] text-[#C8F55A] shadow-lg shadow-[#063D32]/35 ring-2 ring-white/85 transition-transform hover:bg-[#063D32] active:scale-95 md:hidden dark:ring-emerald-800"
      >
        <Plus className="h-6 w-6" />
      </button>

      <MobileBottomNav activeTab={activeTab} onSelectTab={navigateToTab} />

      <TransactionModal
        open={txModalOpen}
        editingTransaction={editingTx}
        prefill={txPrefill}
        initialType={txInitialType}
        currency={appState.currency}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
          setTxPrefill(null);
        }}
        onSave={handleSaveTransaction}
      />

      <TransactionDetailModal
        transaction={selectedTxDetail}
        currency={appState.currency}
        onClose={() => setSelectedTxDetail(null)}
        onEdit={(tx) => {
          setSelectedTxDetail(null);
          setEditingTx(tx);
          setTxPrefill(null);
          setTxModalOpen(true);
        }}
        onDelete={(tx) => {
          setSelectedTxDetail(null);
          setPendingDeleteTx(tx);
        }}
        onViewReceipt={(txId) => {
          setSelectedTxDetail(null);
          setInitialReceiptTxId(txId);
          setReceiptGalleryOpen(true);
        }}
      />

      <SmartEntryModal
        open={smartEntryOpen}
        currency={appState.currency}
        onClose={() => setSmartEntryOpen(false)}
        onExtracted={(prefill) => {
          setSmartEntryOpen(false);
          setEditingTx(null);
          setTxPrefill(prefill);
          setTxModalOpen(true);
        }}
      />

      <ReceiptGalleryModal
        open={receiptGalleryOpen}
        transactions={appState.transactions}
        currency={appState.currency}
        initialTxId={initialReceiptTxId}
        onClose={() => {
          setReceiptGalleryOpen(false);
          setInitialReceiptTxId(null);
        }}
        onEditTransaction={(tx) => {
          setEditingTx(tx);
          setTxPrefill(null);
          setTxModalOpen(true);
        }}
        onRemoveReceipt={handleRemoveReceipt}
      />

      <PinSettingsModal
        open={pinSettingsOpen}
        hasPin={hasPin}
        pinSalt={appState.pinSalt}
        pinHash={appState.pinHash}
        onClose={() => setPinSettingsOpen(false)}
        onSavePin={handleSavePin}
        onRemovePin={handleRemovePin}
        onLockNow={() => setIsLocked(true)}
      />

      <CsvImportModal
        open={csvImportOpen}
        defaultCurrency={appState.currency}
        existingTransactions={appState.transactions}
        onClose={() => setCsvImportOpen(false)}
        onImport={handleImportCsvTransactions}
      />

      <RestoreModeModal
        pendingBackup={pendingRestoreBackup}
        duplicateCount={restorePreview.duplicateCount}
        newCount={restorePreview.unique.length}
        onCancel={() => setPendingRestoreBackup(null)}
        onMerge={handleRestoreMerge}
        onReplaceAll={handleRestoreReplaceAll}
      />

      <CustomShortcutsModal
        open={shortcutsModalOpen}
        shortcuts={appState.shortcuts}
        currency={appState.currency}
        onClose={() => setShortcutsModalOpen(false)}
        onAddShortcut={handleAddShortcut}
        onRemoveShortcut={handleRemoveShortcut}
      />

      <PhoneAppModal
        open={phoneModalOpen}
        onClose={() => setPhoneModalOpen(false)}
      />

      <ConfirmModal
        open={confirmFreshOpen}
        title="Clear Demo Data?"
        message="This will remove all sample transactions so you can start fresh with your own records. Your custom quick shortcuts and budget limit will be preserved."
        confirmLabel="Clear Demo Data"
        onCancel={() => setConfirmFreshOpen(false)}
        onConfirm={handleStartFreshConfirm}
      />

      <ConfirmModal
        open={Boolean(pendingDeleteTx)}
        title="Delete Transaction?"
        message={
          pendingDeleteTx
            ? `Are you sure you want to delete "${pendingDeleteTx.title}" (${formatCurrency(pendingDeleteTx.amountINR, appState.currency)})? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        onCancel={() => setPendingDeleteTx(null)}
        onConfirm={handleConfirmDeleteTransaction}
      />

      <ThemeStudioModal
        open={themeStudioOpen}
        onClose={() => setThemeStudioOpen(false)}
        currentThemeId={appState.themeId || (appState.theme === 'dark' ? 'emerald-finance' : 'pure-white')}
        currentCustomization={appState.themeCustomization}
        onApplyTheme={handleApplyTheme}
        currency={appState.currency}
        userName="Paras"
        totalBalanceINR={balanceSummary.availableBalanceINR}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
