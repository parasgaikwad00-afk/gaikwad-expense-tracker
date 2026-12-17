import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Minus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { CurrencyCode } from '../types/expense';
import {
  formatMonthLabel,
  formatShortMonthLabel,
  shiftMonthKey,
  type AnalyticsInsightsSummary,
} from '../utils/calculations';
import { formatCurrency } from '../utils/currency';

interface AnalyticsTotalCardProps {
  insights: AnalyticsInsightsSummary;
  currency: CurrencyCode;
}

export const AnalyticsTotalCard: React.FC<AnalyticsTotalCardProps> = ({
  insights,
  currency,
}) => {
  const isExpense = insights.flowType === 'expense';
  const monthLabel = formatMonthLabel(insights.selectedMonthKey);
  const prevMonthShort = formatShortMonthLabel(
    shiftMonthKey(insights.selectedMonthKey, -1)
  );

  const hasDelta =
    insights.hasPrevMonthData &&
    insights.changePercent !== null &&
    Number.isFinite(insights.changePercent);

  const roundedPct = hasDelta ? Math.round(insights.changePercent!) : 0;
  const absPct = Math.abs(roundedPct);
  const isUp = roundedPct > 0;
  const isFavorable = isExpense ? roundedPct <= 0 : roundedPct >= 0;

  return (
    <section
      aria-label={isExpense ? 'Total monthly spending summary' : 'Total monthly income summary'}
      className="emerald-hero-card relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-5 text-white sm:p-6"
    >
      {/* Background Graphic Asset */}
      <img
        src="/src/assets/images/analytics_card_bg_1797242326295.jpg"
        alt="Analytics card background graphic"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-overlay"
      />

      {/* Subtle Decorative Graphics */}
      <div
        className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#C8F55A]/15 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-emerald-400/12 blur-2xl"
        aria-hidden="true"
      />
      <svg
        className="pointer-events-none absolute top-0 right-0 h-44 w-44 text-white/10"
        viewBox="0 0 180 180"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="152" cy="28" r="76" stroke="currentColor" strokeWidth="1.2" />
        <circle
          cx="152"
          cy="28"
          r="46"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="4 6"
        />
        <g fill="#C8F55A" fillOpacity="0.32">
          <circle cx="106" cy="22" r="2" />
          <circle cx="120" cy="22" r="2" />
          <circle cx="134" cy="22" r="2" />
          <circle cx="120" cy="36" r="2" />
          <circle cx="134" cy="36" r="2" />
        </g>
      </svg>

      {/* Top Metadata Row */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/12 text-[#C8F55A]">
            {isExpense ? (
              <ArrowUpRight className="h-4 w-4" />
            ) : (
              <ArrowDownLeft className="h-4 w-4" />
            )}
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-emerald-100/90">
              {isExpense ? 'Total Spending' : 'Total Income'}
            </p>
            <p className="text-xs text-emerald-100/70">{monthLabel}</p>
          </div>
        </div>

        <span className="rounded-xl border border-white/15 bg-black/15 px-2.5 py-1 text-xs font-semibold text-emerald-50 tabular-nums">
          {insights.transactionCount}{' '}
          {insights.transactionCount === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      {/* Primary Numeric Display */}
      <div className="relative z-10 my-6">
        <p
          data-testid="analytics-total-amount"
          className="font-display text-4xl font-extrabold tracking-tight text-white tabular-nums sensitive-amount sm:text-[2.65rem]"
        >
          {formatCurrency(insights.totalAmountINR, currency)}
        </p>

        {/* Trend & Month-over-Month Comparison */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {hasDelta ? (
            <span
              data-testid="analytics-period-change"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tabular-nums ${
                isFavorable
                  ? 'bg-[#C8F55A] text-[#063D32]'
                  : 'bg-white/15 text-white ring-1 ring-white/25'
              }`}
            >
              {roundedPct > 0 ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : roundedPct < 0 ? (
                <TrendingDown className="h-3.5 w-3.5" />
              ) : (
                <Minus className="h-3.5 w-3.5" />
              )}
              <span>
                {roundedPct === 0
                  ? `Same as ${prevMonthShort}`
                  : `${roundedPct > 0 ? `+${roundedPct}%` : `${roundedPct}%`} vs ${prevMonthShort}`}
              </span>
            </span>
          ) : (
            <span
              data-testid="analytics-period-change-empty"
              className="text-xs font-medium text-emerald-100/75"
            >
              No {prevMonthShort} {isExpense ? 'spending' : 'income'} recorded for comparison
            </span>
          )}
        </div>
      </div>

      {/* Footer Context */}
      <div className="relative z-10 grid grid-cols-2 gap-2.5 border-t border-white/12 pt-4">
        <div className="rounded-2xl bg-white/10 px-3 py-2.5 backdrop-blur-xs">
          <span className="block text-[11px] font-medium text-emerald-100/80">
            Previous Month
          </span>
          <span className="mt-0.5 block truncate font-display text-sm font-bold text-white tabular-nums sensitive-amount sm:text-base">
            {insights.hasPrevMonthData
              ? formatCurrency(insights.prevMonthTotalINR, currency)
              : '—'}
          </span>
        </div>

        <div className="rounded-2xl bg-black/15 px-3 py-2.5 backdrop-blur-xs">
          <span className="block text-[11px] font-medium text-emerald-100/80">
            Daily Average
          </span>
          <span className="mt-0.5 block truncate font-display text-sm font-bold text-[#C8F55A] tabular-nums sensitive-amount sm:text-base">
            {insights.averageDailyINR !== null
              ? formatCurrency(insights.averageDailyINR, currency)
              : '—'}
          </span>
        </div>
      </div>

      {hasDelta && absPct > 0 && (
        <p className="relative z-10 mt-3 text-xs text-emerald-100/75">
          {isExpense
            ? isUp
              ? `Spending is ${absPct}% higher than ${prevMonthShort}.`
              : `Spending is ${absPct}% lower than ${prevMonthShort}.`
            : isUp
              ? `Income increased by ${absPct}% compared with ${prevMonthShort}.`
              : `Income is ${absPct}% lower compared with ${prevMonthShort}.`}
        </p>
      )}
    </section>
  );
};
