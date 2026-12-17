import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type {
  CategoryName,
  ChartTimeframe,
  CurrencyCode,
  ThemeMode,
  Transaction,
  TransactionType,
} from '../types/expense';
import {
  calculateAnalyticsInsights,
  formatMonthLabel,
  formatShortMonthLabel,
  getAnalyticsSeries,
  getAvailableMonthKeys,
  getCategoryBreakdownForFlow,
  type AnalyticsPeriod,
} from '../utils/calculations';
import { AnalyticsBarChart } from './AnalyticsBarChart';
import { AnalyticsCategoryBreakdown } from './AnalyticsCategoryBreakdown';
import { AnalyticsInsightsGrid } from './AnalyticsInsightsGrid';
import { AnalyticsTotalCard } from './AnalyticsTotalCard';

interface AnalyticsSectionProps {
  transactions: Transaction[];
  selectedMonthKey: string;
  currentMonthKey: string;
  todayISO: string;
  onSelectMonthKey: (monthKey: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onJumpCurrentMonth: () => void;
  chartTimeframe: ChartTimeframe;
  onChangeChartTimeframe: (tf: ChartTimeframe) => void;
  selectedCategory: CategoryName | 'All';
  onSelectCategory: (category: CategoryName | 'All') => void;
  onViewTransactions?: () => void;
  currency: CurrencyCode;
  theme: ThemeMode;
  onAddTransaction: (type: TransactionType) => void;
}

export const AnalyticsSection: React.FC<AnalyticsSectionProps> = ({
  transactions,
  selectedMonthKey,
  currentMonthKey,
  todayISO,
  onSelectMonthKey,
  onPrevMonth,
  onNextMonth,
  onJumpCurrentMonth,
  chartTimeframe,
  onChangeChartTimeframe,
  selectedCategory,
  onSelectCategory,
  onViewTransactions,
  currency,
  theme,
  onAddTransaction,
}) => {
  const [flowType, setFlowType] = useState<TransactionType>('expense');
  const [barPeriod, setBarPeriod] = useState<AnalyticsPeriod>('daily');

  const isCurrentMonth = selectedMonthKey === currentMonthKey;
  const selectedShortMonth = formatShortMonthLabel(selectedMonthKey);
  const monthTabLabel = isCurrentMonth ? 'This Month' : selectedShortMonth;

  const availableMonths = useMemo(
    () => getAvailableMonthKeys(transactions, currentMonthKey, selectedMonthKey),
    [transactions, currentMonthKey, selectedMonthKey]
  );

  const insights = useMemo(
    () =>
      calculateAnalyticsInsights(
        transactions,
        flowType,
        selectedMonthKey,
        todayISO
      ),
    [transactions, flowType, selectedMonthKey, todayISO]
  );

  const barSeries = useMemo(
    () => getAnalyticsSeries(transactions, flowType, barPeriod, selectedMonthKey),
    [transactions, flowType, barPeriod, selectedMonthKey]
  );

  const categoryBreakdown = useMemo(
    () =>
      getCategoryBreakdownForFlow(
        transactions,
        flowType,
        chartTimeframe,
        todayISO,
        selectedMonthKey
      ),
    [transactions, flowType, chartTimeframe, todayISO, selectedMonthKey]
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* 1. Analytics Header + Date/Month Selector */}
      <div className="fintech-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-lg font-extrabold tracking-tight text-[#063D32] sm:text-xl dark:text-white">
              Spending &amp; Income Breakdown
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
              Select a month to inspect daily, weekly, and category trends.
            </p>
          </div>

          {/* Clean Date / Month Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-2xl border border-[#C6E4CE] bg-[#F4FAF5] p-1 dark:border-emerald-800 dark:bg-emerald-950/60">
              <button
                type="button"
                onClick={onPrevMonth}
                aria-label="Analytics previous month"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#075B46] transition-colors hover:bg-white dark:text-emerald-200 dark:hover:bg-emerald-900"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="relative flex items-center gap-1.5 px-2">
                <Calendar className="pointer-events-none h-4 w-4 shrink-0 text-[#075B46] dark:text-[#C8F55A]" />
                <select
                  value={selectedMonthKey}
                  onChange={(e) => onSelectMonthKey(e.target.value)}
                  aria-label="Select analytics month"
                  className="min-h-[38px] cursor-pointer appearance-none bg-transparent pr-2 font-display text-sm font-bold text-[#063D32] outline-none dark:text-white"
                >
                  {availableMonths.map((mk) => (
                    <option key={mk} value={mk} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                      {formatMonthLabel(mk)}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={onNextMonth}
                aria-label="Analytics next month"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#075B46] transition-colors hover:bg-white dark:text-emerald-200 dark:hover:bg-emerald-900"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {!isCurrentMonth && (
              <button
                type="button"
                onClick={onJumpCurrentMonth}
                className="min-h-[42px] rounded-2xl border border-[#C6E4CE] bg-white px-3.5 py-2 text-xs font-bold text-[#075B46] transition-colors hover:bg-[#EAF5EC] dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-[#C8F55A] dark:hover:bg-emerald-900"
              >
                Current Month
              </button>
            )}
          </div>
        </div>

        {/* 2. Income & Expense Segmented Toggle */}
        <div className="mt-5">
          <div
            role="tablist"
            aria-label="Analytics flow type"
            className="grid w-full grid-cols-2 gap-1.5 rounded-2xl bg-[#063D32] p-1.5 shadow-inner sm:max-w-md"
          >
            <button
              type="button"
              role="tab"
              aria-selected={flowType === 'income'}
              onClick={() => setFlowType('income')}
              className={`flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 font-display text-sm font-bold transition-all ${
                flowType === 'income'
                  ? 'bg-[#C8F55A] text-[#063D32] shadow-xs'
                  : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <ArrowDownLeft className="h-4 w-4" />
              <span>Income</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={flowType === 'expense'}
              onClick={() => setFlowType('expense')}
              className={`flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 font-display text-sm font-bold transition-all ${
                flowType === 'expense'
                  ? 'bg-[#C8F55A] text-[#063D32] shadow-xs'
                  : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <ArrowUpRight className="h-4 w-4" />
              <span>Expense</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3 & 4. Total Summary Emerald Card + Spending/Income Bar Chart */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-5">
          <AnalyticsTotalCard insights={insights} currency={currency} />
        </div>
        <div className="lg:col-span-7">
          <AnalyticsBarChart
            series={barSeries}
            period={barPeriod}
            onChangePeriod={setBarPeriod}
            flowType={flowType}
            selectedMonthKey={selectedMonthKey}
            currency={currency}
            theme={theme}
          />
        </div>
      </div>

      {/* 5. Category Breakdown Donut + Category Rows */}
      <AnalyticsCategoryBreakdown
        items={categoryBreakdown.items}
        totalAmountINR={categoryBreakdown.totalAmountINR}
        flowType={flowType}
        timeframe={chartTimeframe}
        onChangeTimeframe={onChangeChartTimeframe}
        selectedCategory={selectedCategory}
        onSelectCategory={onSelectCategory}
        onViewTransactions={onViewTransactions}
        monthTabLabel={monthTabLabel}
        currency={currency}
        theme={theme}
      />

      {/* 6. Data-Driven Financial Insights */}
      <AnalyticsInsightsGrid
        insights={insights}
        currency={currency}
        onAddEntry={() => onAddTransaction(flowType)}
      />
    </div>
  );
};
