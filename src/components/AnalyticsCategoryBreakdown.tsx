import React, { useEffect, useRef } from 'react';
import {
  ArcElement,
  Chart,
  DoughnutController,
  Legend,
  Tooltip,
  type ChartConfiguration,
} from 'chart.js';
import {
  Car,
  Clapperboard,
  FilterX,
  GraduationCap,
  HeartPulse,
  PieChart,
  Receipt,
  ShoppingBag,
  Utensils,
  Wallet,
} from 'lucide-react';
import {
  CATEGORY_META,
  type CategoryName,
  type ChartTimeframe,
  type CurrencyCode,
  type ThemeMode,
  type TransactionType,
} from '../types/expense';
import type { CategoryBreakdownItem } from '../utils/calculations';
import { convertFromINR, formatCurrency } from '../utils/currency';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

const CATEGORY_ICON_MAP: Record<CategoryName, React.FC<{ className?: string }>> = {
  'Food & Dining': Utensils,
  Transport: Car,
  Shopping: ShoppingBag,
  'Bills & Utilities': Receipt,
  'Health & Fitness': HeartPulse,
  Entertainment: Clapperboard,
  Education: GraduationCap,
  'Income / Salary': Wallet,
};

interface AnalyticsCategoryBreakdownProps {
  items: CategoryBreakdownItem[];
  totalAmountINR: number;
  flowType: TransactionType;
  timeframe: ChartTimeframe;
  onChangeTimeframe: (tf: ChartTimeframe) => void;
  selectedCategory: CategoryName | 'All';
  onSelectCategory: (category: CategoryName | 'All') => void;
  onViewTransactions?: () => void;
  monthTabLabel: string;
  currency: CurrencyCode;
  theme: ThemeMode;
}

const TIMEFRAME_TABS: Array<{ id: ChartTimeframe; label: string }> = [
  { id: 'month', label: 'This Month' },
  { id: 'week', label: 'This Week' },
  { id: 'today', label: 'Today' },
  { id: 'all', label: 'All Time' },
];

export const AnalyticsCategoryBreakdown: React.FC<AnalyticsCategoryBreakdownProps> = ({
  items,
  totalAmountINR,
  flowType,
  timeframe,
  onChangeTimeframe,
  selectedCategory,
  onSelectCategory,
  onViewTransactions,
  monthTabLabel,
  currency,
  theme,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart<'doughnut'> | null>(null);

  const itemsRef = useRef(items);
  const selectedCategoryRef = useRef(selectedCategory);
  const onSelectCategoryRef = useRef(onSelectCategory);

  itemsRef.current = items;
  selectedCategoryRef.current = selectedCategory;
  onSelectCategoryRef.current = onSelectCategory;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    if (items.length === 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const labels = items.map((i) => i.category);
    const dataValues = items.map((i) => convertFromINR(i.totalINR, currency));
    const colors = items.map((i) => {
      const base = CATEGORY_META[i.category]?.color ?? '#075B46';
      if (selectedCategory !== 'All' && selectedCategory !== i.category) {
        return `${base}4D`;
      }
      return base;
    });

    const borderColor = theme === 'dark' ? '#0B201A' : '#FFFFFF';

    const config: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            data: dataValues,
            backgroundColor: colors,
            borderColor,
            borderWidth: 3,
            hoverOffset: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        animation: {
          duration: prefersReducedMotion ? 0 : 400,
        },
        onClick: (_event, elements) => {
          if (!elements || elements.length === 0) return;
          const clicked = itemsRef.current[elements[0].index]?.category;
          if (!clicked) return;
          const next = selectedCategoryRef.current === clicked ? 'All' : clicked;
          onSelectCategoryRef.current(next);
        },
        onHover: (event, elements) => {
          const target = event.native?.target as HTMLElement | null;
          if (target) {
            target.style.cursor = elements.length > 0 ? 'pointer' : 'default';
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#063D32',
            titleColor: '#C8F55A',
            bodyColor: '#FFFFFF',
            borderColor: 'rgba(200, 245, 90, 0.35)',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 12,
            callbacks: {
              label: (ctx) => {
                const item = itemsRef.current[ctx.dataIndex];
                if (!item) return '';
                return ` ${formatCurrency(item.totalINR, currency)} (${item.percentage.toFixed(1)}%)`;
              },
            },
          },
        },
      },
    };

    chartRef.current = new Chart(canvas, config);

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [items, selectedCategory, currency, theme]);

  const isExpense = flowType === 'expense';

  return (
    <section
      aria-label="Category breakdown analysis"
      className="fintech-card p-5 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <PieChart className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {isExpense ? 'Category Breakdown' : 'Income Breakdown'}
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
            Select a donut slice or category row to filter your Transactions ledger.
          </p>
        </div>

        {/* Timeframe Tabs */}
        <div
          role="tablist"
          aria-label="Category breakdown timeframe"
          className="inline-flex flex-wrap items-center gap-1 rounded-2xl bg-[#EAF5EC] p-1 dark:bg-emerald-950/60"
        >
          {TIMEFRAME_TABS.map((tab) => {
            const active = timeframe === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeTimeframe(tab.id)}
                className={`min-h-[40px] whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition-all sm:min-h-[36px] ${
                  active
                    ? 'bg-[#075B46] text-[#C8F55A] shadow-xs dark:bg-[#C8F55A] dark:text-[#063D32]'
                    : 'text-[#063D32]/75 hover:text-[#063D32] dark:text-emerald-200/80 dark:hover:text-white'
                }`}
              >
                {tab.id === 'month' ? monthTabLabel : tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {selectedCategory !== 'All' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C6E4CE] bg-[#EAF5EC] px-4 py-2.5 text-sm text-[#063D32] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-100">
          <span>
            Filtering transaction history by <strong>{selectedCategory}</strong>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {onViewTransactions && (
              <button
                type="button"
                onClick={onViewTransactions}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#075B46] px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#063D32] sm:min-h-[36px]"
              >
                <span>View in Transactions</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onSelectCategory('All')}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#075B46] shadow-xs hover:bg-[#F4FAF5] sm:min-h-[36px] dark:bg-emerald-900 dark:text-[#C8F55A]"
            >
              <FilterX className="h-3.5 w-3.5" />
              <span>Clear Category Filter</span>
            </button>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div
          data-testid="analytics-category-empty"
          className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C6E4CE] bg-[#F4FAF5] py-12 text-center dark:border-emerald-800/70 dark:bg-emerald-950/30"
        >
          <PieChart className="h-8 w-8 text-[#075B46]/40 dark:text-emerald-400/50" />
          <p className="mt-2 font-display text-sm font-bold text-slate-800 dark:text-slate-100">
            No {isExpense ? 'expenses' : 'income'} recorded for this timeframe
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
            Switch timeframe to All Time or add a {isExpense ? 'spending' : 'income'} entry to inspect category shares.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* Interactive Donut Chart */}
          <div className="relative mx-auto h-60 w-full max-w-[260px] sm:h-64 sm:max-w-[280px] lg:col-span-5">
            <canvas
              ref={canvasRef}
              data-testid="analytics-category-donut"
              aria-label="Category breakdown donut chart"
            />
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isExpense ? 'Total Spend' : 'Total Income'}
              </span>
              <span
                data-testid="analytics-donut-total"
                className="mt-0.5 font-display text-xl font-extrabold text-slate-900 tabular-nums sensitive-amount dark:text-slate-100"
              >
                {formatCurrency(totalAmountINR, currency)}
              </span>
              <span className="mt-0.5 text-[11px] font-medium text-[#075B46] dark:text-[#C8F55A]">
                {items.length} {items.length === 1 ? 'category' : 'categories'}
              </span>
            </div>
          </div>

          {/* Category List with Icons, Amounts, Percentages, and Color Indicators */}
          <div className="space-y-2.5 lg:col-span-7">
            {items.map((item) => {
              const meta = CATEGORY_META[item.category];
              const Icon = CATEGORY_ICON_MAP[item.category] ?? Wallet;
              const isSelected = selectedCategory === item.category;
              const accentColor = meta?.color ?? '#075B46';
              const ratio = Math.min(1, Math.max(0, item.percentage / 100));

              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => onSelectCategory(isSelected ? 'All' : item.category)}
                  aria-pressed={isSelected}
                  className={`group flex min-h-[60px] w-full flex-col justify-center gap-2 rounded-2xl px-4 py-3 text-left transition-all ${
                    isSelected
                      ? 'bg-[#EAF5EC] ring-1 ring-[#075B46] dark:bg-emerald-950/70 dark:ring-[#C8F55A]'
                      : 'bg-[#F4FAF5] hover:bg-[#EAF5EC] dark:bg-emerald-950/35 dark:hover:bg-emerald-950/60'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${
                          meta?.softBgLight ?? 'bg-emerald-50'
                        } ${meta?.softBgDark ?? 'dark:bg-emerald-950/40'} ${
                          meta?.textLight ?? 'text-[#075B46]'
                        } ${meta?.textDark ?? 'dark:text-emerald-300'}`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: accentColor }}
                            aria-hidden="true"
                          />
                          <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                            {item.category}
                          </p>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {item.count} {item.count === 1 ? 'entry' : 'entries'}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="font-display text-sm font-bold text-slate-900 tabular-nums sensitive-amount sm:text-base dark:text-slate-100">
                        {formatCurrency(item.totalINR, currency)}
                      </p>
                      <p className="text-xs font-bold text-[#075B46] tabular-nums dark:text-[#C8F55A]">
                        {item.percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  {/* Proportional Share Indicator Bar */}
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/90 dark:bg-slate-900/70">
                    <div
                      className="h-full w-full origin-left rounded-full transition-transform duration-500 ease-out"
                      style={{
                        backgroundColor: accentColor,
                        transform: `scaleX(${ratio})`,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
