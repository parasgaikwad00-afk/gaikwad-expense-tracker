import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { BudgetAndRecurring } from './components/BudgetAndRecurring';
import { CategoryChartSection } from './components/CategoryChartSection';
import { ConfirmModal } from './components/ConfirmModal';
import { CsvImportModal } from './components/CsvImportModal';
import { CustomShortcutsModal } from './components/CustomShortcutsModal';
import { Header } from './components/Header';
import { KpiGrid } from './components/KpiGrid';
import { MonthSwitcher } from './components/MonthSwitcher';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PhoneAppModal } from './components/PhoneAppModal';
import { PinLockScreen } from './components/PinLockScreen';
import { PinSettingsModal } from './components/PinSettingsModal';
import { QuickAddBar } from './components/QuickAddBar';
import { ReceiptGalleryModal } from './components/ReceiptGalleryModal';
import { RestoreModeModal } from './components/RestoreModeModal';
import { SavingsGoalsSection } from './components/SavingsGoalsSection';
import { SmartEntryModal, type ParsedEntryPrefill } from './components/SmartEntryModal';
import { Toast, type ToastMessage } from './components/Toast';
import { TransactionHistory } from './components/TransactionHistory';
import { TransactionModal } from './components/TransactionModal';
import { TrendChartsSection } from './components/TrendChartsSection';
import { WelcomeBanner } from './components/WelcomeBanner';
import { createFreshAppState, createInitialAppState } from './data/seedData';
import type {
  CategoryName,
  ChartTimeframe,
  CurrencyCode,
  FilterState,
  QuickShortcut,
  SavingsGoal,
  StoredAppState,
  Transaction,
} from './types/expense';
import {
  calculateKpis,
  deduplicateTransactions,
  filterAndSortTransactions,
  formatLocalDateISO,
  formatMonthLabel,
  formatShortMonthLabel,
  getCategoryBreakdown,
  getCategoryBudgetProgress,
  getDailySpendSeries,
  getMonthlyCashflowSeries,
  getRecurringBills,
  parseBackupJson,
  shiftMonthKey,
  transactionsToCsv,
  type RecurringBillTemplate,
} from './utils/calculations';
import { formatCurrency } from './utils/currency';
import { generateMonthlyStatementPdf } from './utils/pdfReport';
import { clearStoredState, loadStoredState, saveStoredState, triggerFileDownload } from './utils/storage';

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

  const hasPin = Boolean(appState.pinHash && appState.pinSalt);
  const [isLocked, setIsLocked] = useState<boolean>(() =>
    Boolean(appState.pinHash && appState.pinSalt)
  );

  const todayISO = formatLocalDateISO();
  const currentMonthKey = todayISO.slice(0, 7);

  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(currentMonthKey);
  const [chartTimeframe, setChartTimeframe] = useState<ChartTimeframe>('month');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [txPrefill, setTxPrefill] = useState<ParsedEntryPrefill | null>(null);
  const [smartEntryOpen, setSmartEntryOpen] = useState(false);
  const [csvImportOpen, setCsvImportOpen] = useState(false);
  const [pendingRestoreBackup, setPendingRestoreBackup] = useState<StoredAppState | null>(null);

  const [receiptGalleryOpen, setReceiptGalleryOpen] = useState(false);
  const [initialReceiptTxId, setInitialReceiptTxId] = useState<string | null>(null);
  const [pinSettingsOpen, setPinSettingsOpen] = useState(false);

  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [confirmFreshOpen, setConfirmFreshOpen] = useState(false);
  const [pendingDeleteTx, setPendingDeleteTx] = useState<Transaction | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const restoreInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Persist app state safely
  useEffect(() => {
    saveStoredState(appState);
  }, [appState]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (appState.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [appState.theme]);

  const showToast = (text: string, tone: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  };

  const isCurrentMonth = selectedMonthKey === currentMonthKey;
  const selectedMonthLabel = formatMonthLabel(selectedMonthKey);
  const selectedShortMonth = formatShortMonthLabel(selectedMonthKey);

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

  const chartData = useMemo(
    () =>
      getCategoryBreakdown(
        appState.transactions,
        chartTimeframe,
        todayISO,
        selectedMonthKey
      ),
    [appState.transactions, chartTimeframe, todayISO, selectedMonthKey]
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

  const dailySeries = useMemo(
    () => getDailySpendSeries(appState.transactions, selectedMonthKey),
    [appState.transactions, selectedMonthKey]
  );

  const monthlySeries = useMemo(
    () => getMonthlyCashflowSeries(appState.transactions, selectedMonthKey, 6),
    [appState.transactions, selectedMonthKey]
  );

  const filteredTransactions = useMemo(
    () => filterAndSortTransactions(appState.transactions, filters),
    [appState.transactions, filters]
  );

  const restorePreview = useMemo(() => {
    if (!pendingRestoreBackup) {
      return { unique: [] as Transaction[], duplicateCount: 0 };
    }
    return deduplicateTransactions(pendingRestoreBackup.transactions, appState.transactions);
  }, [pendingRestoreBackup, appState.transactions]);

  const handleQuickAdd = (shortcut: QuickShortcut) => {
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
      createdAt: Date.now(),
    };

    setAppState((prev) => ({
      ...prev,
      transactions: [newTx, ...prev.transactions],
    }));

    showToast(
      `Added ${shortcut.label} (${formatCurrency(shortcut.amountINR, appState.currency)}) for today`
    );
  };

  const handleLogRecurringBill = (bill: RecurringBillTemplate) => {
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
      createdAt: Date.now(),
    };

    setAppState((prev) => ({
      ...prev,
      transactions: [newTx, ...prev.transactions],
    }));

    showToast(
      `Logged ${bill.title} (${formatCurrency(bill.amountINR, appState.currency)})`
    );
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
    if (payload.id) {
      setAppState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((t) =>
          t.id === payload.id
            ? {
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
              }
            : t
        ),
      }));
      showToast(`Updated "${payload.title}"`);
    } else {
      const newTx: Transaction = {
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
        createdAt: Date.now(),
      };
      setAppState((prev) => ({
        ...prev,
        transactions: [newTx, ...prev.transactions],
      }));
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
    const deletedTitle = pendingDeleteTx.title;
    setAppState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== pendingDeleteTx.id),
    }));
    setPendingDeleteTx(null);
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
      className={`min-h-dvh bg-[#F8FAFC] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 ${
        appState.privacyMode ? 'privacy-masked' : ''
      }`}
    >
      <Header
        trackerName={appState.trackerName}
        onUpdateTrackerName={(name) =>
          setAppState((prev) => ({ ...prev, trackerName: name }))
        }
        theme={appState.theme}
        onToggleTheme={() =>
          setAppState((prev) => ({
            ...prev,
            theme: prev.theme === 'dark' ? 'light' : 'dark',
          }))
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
        currency={appState.currency}
        onChangeCurrency={(currency: CurrencyCode) =>
          setAppState((prev) => ({ ...prev, currency }))
        }
        onOpenAddModal={() => {
          setEditingTx(null);
          setTxPrefill(null);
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

      <main className="mx-auto max-w-7xl space-y-5 px-4 pt-5 pb-24 sm:space-y-6 sm:px-6 sm:pt-6 md:pb-12">
        <OfflineIndicator />

        <WelcomeBanner
          visible={appState.hasDemoData && !appState.welcomeDismissed}
          onStartFresh={() => setConfirmFreshOpen(true)}
          onDismiss={() =>
            setAppState((prev) => ({ ...prev, welcomeDismissed: true }))
          }
        />

        <MonthSwitcher
          selectedMonthKey={selectedMonthKey}
          currentMonthKey={currentMonthKey}
          netCashflowINR={kpis.netCashflowMonthINR}
          savingsRatePercent={kpis.savingsRatePercent}
          currency={appState.currency}
          onPrevMonth={() => setSelectedMonthKey((prev) => shiftMonthKey(prev, -1))}
          onNextMonth={() => setSelectedMonthKey((prev) => shiftMonthKey(prev, 1))}
          onJumpCurrentMonth={() => setSelectedMonthKey(currentMonthKey)}
          onOpenSmartEntry={() => setSmartEntryOpen(true)}
        />

        <QuickAddBar
          shortcuts={appState.shortcuts}
          currency={appState.currency}
          onQuickAdd={handleQuickAdd}
          onOpenCustomModal={() => setShortcutsModalOpen(true)}
        />

        <KpiGrid
          kpis={kpis}
          currency={appState.currency}
          selectedMonthKey={selectedMonthKey}
          isCurrentMonth={isCurrentMonth}
        />

        <BudgetAndRecurring
          monthlyBudgetINR={appState.monthlyBudgetINR}
          expensesMonthINR={kpis.expensesMonthINR}
          budgetUsagePercent={kpis.budgetUsagePercent}
          selectedMonthLabel={selectedMonthLabel}
          currency={appState.currency}
          onUpdateBudgetINR={(newBudgetINR) => {
            setAppState((prev) => ({ ...prev, monthlyBudgetINR: newBudgetINR }));
            showToast('Monthly budget limit updated');
          }}
          categoryBudgetsINR={appState.categoryBudgetsINR}
          categoryBudgetProgress={categoryBudgetProgress}
          onSetCategoryBudgetINR={handleSetCategoryBudgetINR}
          onRemoveCategoryBudget={handleRemoveCategoryBudget}
          recurringBills={recurringBills}
          onLogRecurringBill={handleLogRecurringBill}
        />

        <TrendChartsSection
          selectedMonthKey={selectedMonthKey}
          dailySeries={dailySeries}
          monthlySeries={monthlySeries}
          currency={appState.currency}
          theme={appState.theme}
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

        <CategoryChartSection
          items={chartData.items}
          totalExpensesINR={chartData.totalExpensesINR}
          timeframe={chartTimeframe}
          onChangeTimeframe={setChartTimeframe}
          selectedCategory={filters.category}
          onSelectCategory={(category) =>
            setFilters((prev) => ({ ...prev, category }))
          }
          monthTabLabel={isCurrentMonth ? 'This Month' : selectedShortMonth}
          currency={appState.currency}
          theme={appState.theme}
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
          onOpenAddModal={() => {
            setEditingTx(null);
            setTxPrefill(null);
            setTxModalOpen(true);
          }}
          onOpenReceiptGallery={(txId) => {
            setInitialReceiptTxId(txId ?? null);
            setReceiptGalleryOpen(true);
          }}
          onExportPdf={handleExportPdf}
        />
      </main>

      {/* Mobile Floating "+" Button */}
      <button
        type="button"
        onClick={() => {
          setEditingTx(null);
          setTxPrefill(null);
          setTxModalOpen(true);
        }}
        aria-label="Add transaction"
        className="fixed right-5 bottom-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-violet-600 text-white shadow-lg shadow-violet-600/30 transition-transform hover:bg-violet-700 active:scale-95 md:hidden dark:bg-violet-500 dark:hover:bg-violet-600"
      >
        <Plus className="h-6 w-6" />
      </button>

      <TransactionModal
        open={txModalOpen}
        editingTransaction={editingTx}
        prefill={txPrefill}
        currency={appState.currency}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
          setTxPrefill(null);
        }}
        onSave={handleSaveTransaction}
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

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
