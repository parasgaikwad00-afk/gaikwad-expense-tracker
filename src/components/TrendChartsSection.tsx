import React, { useEffect, useRef, useState } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  Tooltip,
  type ChartConfiguration,
} from 'chart.js';
import { BarChart3 } from 'lucide-react';
import type { CurrencyCode, ThemeMode } from '../types/expense';
import {
  formatMonthLabel,
  type DailySpendPoint,
  type MonthlyCashflowPoint,
} from '../utils/calculations';
import { convertFromINR, formatCurrency } from '../utils/currency';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

interface TrendChartsSectionProps {
  selectedMonthKey: string;
  dailySeries: DailySpendPoint[];
  monthlySeries: MonthlyCashflowPoint[];
  currency: CurrencyCode;
  theme: ThemeMode;
}

export const TrendChartsSection: React.FC<TrendChartsSectionProps> = ({
  selectedMonthKey,
  dailySeries,
  monthlySeries,
  currency,
  theme,
}) => {
  const [mode, setMode] = useState<'daily' | 'monthly'>('daily');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart<'bar'> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const tickColor = theme === 'dark' ? '#94A3B8' : '#64748B';
    const gridColor = theme === 'dark' ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.06)';

    let config: ChartConfiguration<'bar'>;

    if (mode === 'daily') {
      const labels = dailySeries.map((p) => p.dayLabel);
      const values = dailySeries.map((p) => convertFromINR(p.expenseINR, currency));

      config = {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Daily Spend',
              data: values,
              backgroundColor: '#8B5CF6',
              hoverBackgroundColor: '#7C3AED',
              borderRadius: 6,
              maxBarThickness: 18,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 300 },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: theme === 'dark' ? '#1E293B' : '#0F172A',
              padding: 10,
              cornerRadius: 10,
              callbacks: {
                title: (items) => {
                  const idx = items[0]?.dataIndex ?? 0;
                  return dailySeries[idx]?.dateISO ?? '';
                },
                label: (ctx) => {
                  const idx = ctx.dataIndex;
                  const valINR = dailySeries[idx]?.expenseINR ?? 0;
                  return ` Spend: ${formatCurrency(valINR, currency)}`;
                },
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: tickColor, maxRotation: 0, autoSkip: true, maxTicksLimit: 15 },
            },
            y: {
              beginAtZero: true,
              grid: { color: gridColor },
              ticks: {
                color: tickColor,
                callback: (val) => {
                  const n = Number(val);
                  return n >= 1000 ? `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : String(val);
                },
              },
            },
          },
        },
      };
    } else {
      const labels = monthlySeries.map((p) => p.label);
      const incomeVals = monthlySeries.map((p) => convertFromINR(p.incomeINR, currency));
      const expenseVals = monthlySeries.map((p) => convertFromINR(p.expenseINR, currency));

      config = {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Income',
              data: incomeVals,
              backgroundColor: '#10B981',
              borderRadius: 6,
              maxBarThickness: 26,
            },
            {
              label: 'Expenses',
              data: expenseVals,
              backgroundColor: '#F43F5E',
              borderRadius: 6,
              maxBarThickness: 26,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 300 },
          plugins: {
            legend: {
              display: true,
              position: 'top',
              align: 'end',
              labels: {
                color: tickColor,
                usePointStyle: true,
                pointStyle: 'circle',
                boxWidth: 8,
              },
            },
            tooltip: {
              backgroundColor: theme === 'dark' ? '#1E293B' : '#0F172A',
              padding: 10,
              cornerRadius: 10,
              callbacks: {
                label: (ctx) => {
                  const pt = monthlySeries[ctx.dataIndex];
                  const valINR = ctx.datasetIndex === 0 ? pt?.incomeINR ?? 0 : pt?.expenseINR ?? 0;
                  return ` ${ctx.dataset.label}: ${formatCurrency(valINR, currency)}`;
                },
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: tickColor },
            },
            y: {
              beginAtZero: true,
              grid: { color: gridColor },
              ticks: {
                color: tickColor,
                callback: (val) => {
                  const n = Number(val);
                  return n >= 1000 ? `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : String(val);
                },
              },
            },
          },
        },
      };
    }

    chartRef.current = new Chart(canvas, config);

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [mode, dailySeries, monthlySeries, currency, theme]);

  return (
    <section
      aria-label="Spending and cashflow trends"
      className="soft-card border border-slate-200/70 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-sky-500" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Cashflow &amp; Spending Trends
            </h2>
          </div>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {mode === 'daily'
              ? `Day-by-day expenses across ${formatMonthLabel(selectedMonthKey)}`
              : '6-month comparison of total income vs. expenses'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Trend chart view"
          className="inline-flex items-center gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'daily'}
            onClick={() => setMode('daily')}
            className={`min-h-[44px] whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors sm:min-h-[38px] sm:text-sm ${
              mode === 'daily'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Daily Spend
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'monthly'}
            onClick={() => setMode('monthly')}
            className={`min-h-[44px] whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors sm:min-h-[38px] sm:text-sm ${
              mode === 'monthly'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            6-Month Cashflow
          </button>
        </div>
      </div>

      <div className="mt-5 h-60 w-full sm:h-64">
        <canvas
          ref={canvasRef}
          data-testid="trend-chart"
          aria-label="Daily and monthly cashflow trend chart"
        />
      </div>
    </section>
  );
};
