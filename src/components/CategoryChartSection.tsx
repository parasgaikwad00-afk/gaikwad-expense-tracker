import React, { useEffect, useRef } from 'react';
import {
  ArcElement,
  Chart,
  DoughnutController,
  Legend,
  Tooltip,
  type ChartConfiguration,
} from 'chart.js';
import { FilterX, PieChart } from 'lucide-react';
import {
  CATEGORY_META,
  type CategoryName,
  type ChartTimeframe,
  type CurrencyCode,
  type ThemeMode,
} from '../types/expense';
import type { CategoryBreakdownItem } from '../utils/calculations';
import { convertFromINR, formatCurrency } from '../utils/currency';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

interface CategoryChartSectionProps {
  items: CategoryBreakdownItem[];
  totalExpensesINR: number;
  timeframe: ChartTimeframe;
  onChangeTimeframe: (tf: ChartTimeframe) => void;
  selectedCategory: CategoryName | 'All';
  onSelectCategory: (category: CategoryName | 'All') => void;
  monthTabLabel?: string;
  currency: CurrencyCode;
  theme: ThemeMode;
}

const TIMEFRAME_TABS: { id: ChartTimeframe; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'all', label: 'All Time' },
];

export const CategoryChartSection: React.FC<CategoryChartSectionProps> = ({
  items,
  totalExpensesINR,
  timeframe,
  onChangeTimeframe,
  selectedCategory,
  onSelectCategory,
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

    if (items.length === 0) {
      return;
    }

    const labels = items.map((i) => i.category);
    const dataValues = items.map((i) => convertFromINR(i.totalINR, currency));
    const colors = items.map((i) => {
      const base = CATEGORY_META[i.category]?.color ?? '#8B5CF6';
      if (selectedCategory !== 'All' && selectedCategory !== i.category) {
        return `${base}4D`; // dim unselected slices
      }
      return base;
    });

    const borderColor = theme === 'dark' ? '#0F172A' : '#FFFFFF';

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
        cutout: '66%',
        animation: {
          duration: 350,
        },
        onClick: (_event, elements) => {
          if (!elements || elements.length === 0) return;
          const idx = elements[0].index;
          const clicked = itemsRef.current[idx]?.category;
          if (!clicked) return;
          const next = selectedCategoryRef.current === clicked ? 'All' : clicked;
          onSelectCategoryRef.current(next);
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: theme === 'dark' ? '#1E293B' : '#0F172A',
            titleColor: '#F8FAFC',
            bodyColor: '#E2E8F0',
            padding: 10,
            cornerRadius: 10,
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

  return (
    <section
      aria-label="Spending by category"
      className="soft-card border border-slate-200/70 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <PieChart className="h-4 w-4 text-violet-500" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Spending Breakdown
            </h2>
          </div>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Click any chart slice or category row to filter your transaction history below.
          </p>
        </div>

        {/* Timeframe Tabs */}
        <div
          role="tablist"
          aria-label="Chart timeframe"
          className="inline-flex flex-wrap items-center gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800"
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
                className={`min-h-[44px] min-w-[44px] whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors sm:min-h-[38px] sm:px-3.5 sm:text-sm ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {tab.id === 'month' && monthTabLabel ? monthTabLabel : tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {selectedCategory !== 'All' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-violet-50 px-4 py-2.5 text-sm text-violet-900 dark:bg-violet-950/40 dark:text-violet-200">
          <span>
            Filtering transaction history by <strong>{selectedCategory}</strong>
          </span>
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-xs hover:bg-violet-100 sm:min-h-[38px] dark:bg-slate-800 dark:text-violet-300 dark:hover:bg-slate-700"
          >
            <FilterX className="h-3.5 w-3.5" />
            <span>Clear Category Filter</span>
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-12 text-center dark:border-slate-800">
          <PieChart className="h-8 w-8 text-slate-300 dark:text-slate-600" />
          <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
            No expenses recorded for this timeframe
          </p>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Log an expense or switch to All Time to view category proportions.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* Doughnut Canvas */}
          <div className="relative mx-auto h-64 w-full max-w-[280px] lg:col-span-5">
            <canvas ref={canvasRef} data-testid="category-chart" aria-label="Spending by category chart" />
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Spend
              </span>
              <span className="mt-0.5 font-display text-xl font-bold text-slate-900 tabular-nums sensitive-amount dark:text-slate-100">
                {formatCurrency(totalExpensesINR, currency)}
              </span>
            </div>
          </div>

          {/* Interactive Category Breakdown Rows */}
          <div className="space-y-2 lg:col-span-7">
            {items.map((item) => {
              const meta = CATEGORY_META[item.category];
              const isSelected = selectedCategory === item.category;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() =>
                    onSelectCategory(isSelected ? 'All' : item.category)
                  }
                  aria-pressed={isSelected}
                  className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'bg-violet-50 ring-1 ring-violet-300 dark:bg-violet-950/50 dark:ring-violet-700'
                      : 'bg-slate-50/80 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full"
                      style={{ backgroundColor: meta?.color ?? '#8B5CF6' }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.category}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        {item.count} {item.count === 1 ? 'entry' : 'entries'} · {item.percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-display text-sm font-bold text-slate-900 tabular-nums sensitive-amount dark:text-slate-100">
                    {formatCurrency(item.totalINR, currency)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
