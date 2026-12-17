import React, { useEffect, useRef, useState } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  Tooltip,
  type ChartConfiguration,
} from 'chart.js';
import { BarChart3, Sparkles } from 'lucide-react';
import type { CurrencyCode, ThemeMode, TransactionType } from '../types/expense';
import {
  formatMonthLabel,
  type AnalyticsPeriod,
  type AnalyticsSeriesResult,
} from '../utils/calculations';
import { convertFromINR, formatCurrency } from '../utils/currency';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

interface AnalyticsBarChartProps {
  series: AnalyticsSeriesResult;
  period: AnalyticsPeriod;
  onChangePeriod: (period: AnalyticsPeriod) => void;
  flowType: TransactionType;
  selectedMonthKey: string;
  currency: CurrencyCode;
  theme: ThemeMode;
}

const PERIOD_OPTIONS: Array<{ id: AnalyticsPeriod; label: string }> = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

export const AnalyticsBarChart: React.FC<AnalyticsBarChartProps> = ({
  series,
  period,
  onChangePeriod,
  flowType,
  selectedMonthKey,
  currency,
  theme,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart<'bar'> | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const seriesRef = useRef(series);
  seriesRef.current = series;

  // Reset active selection cleanly to peak whenever series data or mode changes
  useEffect(() => {
    setActiveIndex(series.peakIndex >= 0 ? series.peakIndex : null);
  }, [period, flowType, selectedMonthKey, series.peakIndex]);

  const highlightedIndex =
    activeIndex !== null && activeIndex >= 0 && activeIndex < series.points.length
      ? activeIndex
      : series.peakIndex >= 0
        ? series.peakIndex
        : null;

  const activePoint =
    highlightedIndex !== null ? series.points[highlightedIndex] : null;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    if (series.points.length === 0 || series.totalINR === 0) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const tickColor = theme === 'dark' ? '#94A3B8' : '#475569';
    const gridColor =
      theme === 'dark' ? 'rgba(148, 163, 184, 0.12)' : 'rgba(6, 61, 50, 0.08)';

    const labels = series.points.map((pt) => pt.label);
    const values = series.points.map((pt) => convertFromINR(pt.amountINR, currency));

    const regularColor =
      theme === 'dark' ? 'rgba(16, 185, 129, 0.55)' : 'rgba(7, 91, 70, 0.78)';
    const hoverRegularColor = theme === 'dark' ? '#34D399' : '#063D32';
    const peakColor = '#C8F55A';
    const selectedBorderColor = theme === 'dark' ? '#FFFFFF' : '#063D32';

    const backgroundColors = series.points.map((pt, idx) => {
      if (pt.isPeak) return peakColor;
      if (idx === highlightedIndex && pt.amountINR > 0) {
        return theme === 'dark' ? '#34D399' : '#0E8A68';
      }
      return regularColor;
    });

    const borderWidths = series.points.map((pt, idx) => {
      if (pt.isPeak || (idx === highlightedIndex && pt.amountINR > 0)) {
        return 2;
      }
      return 0;
    });

    const borderColors = series.points.map((pt, idx) => {
      if (pt.isPeak) return '#075B46';
      if (idx === highlightedIndex) return selectedBorderColor;
      return 'transparent';
    });

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: flowType === 'expense' ? 'Expenses' : 'Income',
            data: values,
            backgroundColor: backgroundColors,
            hoverBackgroundColor: series.points.map((pt) =>
              pt.isPeak ? '#D8FA7E' : hoverRegularColor
            ),
            borderColor: borderColors,
            borderWidth: borderWidths,
            borderRadius: period === 'daily' ? 6 : 10,
            borderSkipped: false,
            maxBarThickness: period === 'daily' ? 16 : period === 'weekly' ? 40 : 34,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: prefersReducedMotion ? 0 : 420,
          easing: 'easeOutQuart',
        },
        onClick: (_event, elements) => {
          if (elements && elements.length > 0) {
            setActiveIndex(elements[0].index);
          }
        },
        onHover: (event, elements) => {
          const target = event.native?.target as HTMLElement | null;
          if (target) {
            target.style.cursor = elements.length > 0 ? 'pointer' : 'default';
          }
          if (elements.length > 0) {
            setActiveIndex(elements[0].index);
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
            displayColors: false,
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const pt = seriesRef.current.points[idx];
                if (!pt) return '';
                return pt.isPeak ? `${pt.fullLabel} · Peak` : pt.fullLabel;
              },
              label: (ctx) => {
                const pt = seriesRef.current.points[ctx.dataIndex];
                if (!pt) return '';
                return ` ${formatCurrency(pt.amountINR, currency)} (${pt.count} ${
                  pt.count === 1 ? 'entry' : 'entries'
                })`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: tickColor,
              maxRotation: 0,
              autoSkip: period === 'daily',
              maxTicksLimit: period === 'daily' ? 12 : 8,
              font: { size: 11, weight: 600 },
            },
          },
          y: {
            beginAtZero: true,
            grid: { color: gridColor },
            ticks: {
              color: tickColor,
              font: { size: 11 },
              callback: (val) => {
                const n = Number(val);
                return n >= 1000
                  ? `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`
                  : String(val);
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
  }, [series, period, flowType, currency, theme, highlightedIndex]);

  const monthLabel = formatMonthLabel(selectedMonthKey);
  const subtitleText =
    period === 'daily'
      ? `Day-by-day ${flowType === 'expense' ? 'spending' : 'income'} across ${monthLabel}`
      : period === 'weekly'
        ? `Weekly ${flowType === 'expense' ? 'spending' : 'income'} buckets in ${monthLabel}`
        : `6-month ${flowType === 'expense' ? 'spending' : 'income'} trend ending ${monthLabel}`;

  return (
    <section
      aria-label="Period spending and income bar chart"
      className="fintech-card flex h-full flex-col justify-between p-5 sm:p-6"
    >
      <div>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                {flowType === 'expense' ? 'Spending Trend' : 'Income Trend'}
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
              {subtitleText}
            </p>
          </div>

          {/* Daily / Weekly / Monthly Selector */}
          <div
            role="tablist"
            aria-label="Chart granularity"
            className="inline-flex items-center gap-1 rounded-2xl bg-[#EAF5EC] p-1 dark:bg-emerald-950/60"
          >
            {PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangePeriod(opt.id)}
                  className={`min-h-[40px] whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all sm:min-h-[36px] ${
                    active
                      ? 'bg-[#075B46] text-[#C8F55A] shadow-xs dark:bg-[#C8F55A] dark:text-[#063D32]'
                      : 'text-[#063D32]/75 hover:text-[#063D32] dark:text-emerald-200/80 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Callout & Legend Strip */}
        {series.totalINR > 0 && activePoint && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DCECE0] bg-[#F4FAF5] px-3.5 py-2.5 dark:border-emerald-800/70 dark:bg-emerald-950/35">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-bold ${
                  activePoint.isPeak
                    ? 'bg-[#C8F55A] text-[#063D32]'
                    : 'bg-[#075B46] text-white'
                }`}
              >
                {activePoint.isPeak && <Sparkles className="h-3 w-3" />}
                <span>{activePoint.isPeak ? 'Highest' : 'Selected'}</span>
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {activePoint.fullLabel}
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span
                data-testid="analytics-active-bar-value"
                className="font-display font-bold text-[#075B46] tabular-nums sensitive-amount dark:text-[#C8F55A]"
              >
                {formatCurrency(activePoint.amountINR, currency)}
              </span>
              <span className="text-slate-500 tabular-nums dark:text-slate-400">
                ({activePoint.count} {activePoint.count === 1 ? 'entry' : 'entries'})
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#C8F55A] ring-1 ring-[#075B46]" />
                <span>Peak</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#075B46] dark:bg-emerald-500" />
                <span>Period</span>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bar Canvas or Empty State */}
      {series.totalINR === 0 ? (
        <div
          data-testid="analytics-barchart-empty"
          className="mt-5 flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-[#C6E4CE] bg-[#F4FAF5] px-4 text-center dark:border-emerald-800/70 dark:bg-emerald-950/30"
        >
          <BarChart3 className="h-8 w-8 text-[#075B46]/40 dark:text-emerald-400/50" />
          <p className="mt-2 font-display text-sm font-bold text-slate-800 dark:text-slate-100">
            No {flowType} activity in this view
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
            Switch to Monthly view or record a {flowType} entry for {monthLabel} to visualize trends.
          </p>
        </div>
      ) : (
        <div className="mt-4 h-56 w-full sm:h-60">
          <canvas
            ref={canvasRef}
            data-testid="analytics-bar-chart"
            aria-label={`${period} ${flowType} bar chart`}
          />
        </div>
      )}
    </section>
  );
};
