import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { CurrencyCode } from '../types/expense';
import {
  formatMonthLabel,
  type DashboardBalanceSummary,
} from '../utils/calculations';
import { formatCurrency } from '../utils/currency';

interface BalanceHeroCardProps {
  summary: DashboardBalanceSummary;
  currency: CurrencyCode;
  selectedMonthKey: string;
  currentMonthKey: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onJumpCurrentMonth: () => void;
  onOpenSmartEntry: () => void;
}

export const BalanceHeroCard: React.FC<BalanceHeroCardProps> = ({
  summary,
  currency,
  selectedMonthKey,
  currentMonthKey,
  onPrevMonth,
  onNextMonth,
  onJumpCurrentMonth,
  onOpenSmartEntry,
}) => {
  const isCurrentMonth = selectedMonthKey === currentMonthKey;
  const monthLabel = formatMonthLabel(selectedMonthKey);

  // Determine real month-over-month percentage badge if prior month data exists
  let deltaBadge: { label: string; positive: boolean } | null = null;
  if (summary.hasPrevMonthData) {
    if (
      summary.netChangePercent !== null &&
      Number.isFinite(summary.netChangePercent) &&
      Math.abs(summary.netChangePercent) <= 500
    ) {
      const rounded = Math.round(summary.netChangePercent);
      const sign = rounded > 0 ? '+' : '';
      deltaBadge = {
        label: `${sign}${rounded}% net vs last month`,
        positive: rounded >= 0,
      };
    } else if (
      summary.expenseChangePercent !== null &&
      Number.isFinite(summary.expenseChangePercent)
    ) {
      const rounded = Math.round(summary.expenseChangePercent);
      const sign = rounded > 0 ? '+' : '';
      deltaBadge = {
        label: `${sign}${rounded}% spend vs last month`,
        positive: rounded <= 0,
      };
    }
  }

  return (
    <section
      aria-label="Account balance overview"
      className="emerald-hero-card relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-5 text-white sm:p-7"
    >
      {/* Background Graphic Asset */}
      <img
        src="/src/assets/images/fintech_hero_bg_1797242324627.jpg"
        alt="Fintech emerald background graphic"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40 mix-blend-overlay"
      />

      {/* Decorative Geometric Accents */}
      <div
        className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-[#C8F55A]/15 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-emerald-400/10 blur-2xl"
        aria-hidden="true"
      />
      <svg
        className="pointer-events-none absolute top-0 right-0 h-52 w-52 text-white/10"
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="170" cy="30" r="88" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="170" cy="30" r="56" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 6" />
        <g fill="#C8F55A" fillOpacity="0.28">
          <circle cx="122" cy="24" r="2.2" />
          <circle cx="136" cy="24" r="2.2" />
          <circle cx="150" cy="24" r="2.2" />
          <circle cx="122" cy="38" r="2.2" />
          <circle cx="136" cy="38" r="2.2" />
          <circle cx="150" cy="38" r="2.2" />
          <circle cx="136" cy="52" r="2.2" />
          <circle cx="150" cy="52" r="2.2" />
        </g>
      </svg>

      {/* Top Row: Label + Month Controls */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#C8F55A]" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100/90 sm:text-sm sm:normal-case sm:tracking-normal">
            Total Available Balance
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center rounded-xl border border-white/15 bg-black/15 p-0.5 backdrop-blur-xs">
            <button
              type="button"
              onClick={onPrevMonth}
              aria-label="Previous month"
              className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-emerald-100 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5 px-2 text-xs font-semibold text-white sm:text-sm">
              <Calendar className="h-3.5 w-3.5 text-[#C8F55A]" />
              <span className="whitespace-nowrap">{monthLabel}</span>
            </div>
            <button
              type="button"
              onClick={onNextMonth}
              aria-label="Next month"
              className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-emerald-100 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {!isCurrentMonth && (
            <button
              type="button"
              onClick={onJumpCurrentMonth}
              className="min-h-[38px] rounded-xl border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              Current
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSmartEntry}
            title="Smart AI Text or Receipt Scan"
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#C8F55A] px-3 py-1.5 text-xs font-bold text-[#063D32] shadow-xs transition-all hover:bg-[#d5f87a] active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Smart Entry</span>
            <span className="sm:hidden">Scan</span>
          </button>
        </div>
      </div>

      {/* Main Balance Centerpiece */}
      <div className="relative z-10 my-6 sm:my-7">
        <div className="flex flex-wrap items-baseline gap-3">
          <p
            data-testid="available-balance"
            className="font-display text-4xl font-extrabold tracking-tight text-white tabular-nums sensitive-amount sm:text-5xl"
          >
            {formatCurrency(summary.availableBalanceINR, currency)}
          </p>

          {deltaBadge && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                deltaBadge.positive
                  ? 'bg-[#C8F55A] text-[#063D32]'
                  : 'bg-white/15 text-emerald-50 ring-1 ring-white/20'
              }`}
            >
              {deltaBadge.positive ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              <span>{deltaBadge.label}</span>
            </span>
          )}
        </div>
        <p className="mt-1.5 text-xs text-emerald-100/80 sm:text-sm">
          Cumulative ledger balance across all recorded income and expenses
        </p>
      </div>

      {/* Monthly Income & Expenses Breakdown Row */}
      <div className="relative z-10 grid grid-cols-2 gap-2.5 sm:gap-3">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-xs transition-colors hover:bg-white/15 xl:gap-3 xl:px-4 xl:py-3.5">
          <div className="flex min-w-0 items-center gap-2.5 xl:gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C8F55A]/20 text-[#C8F55A] xl:h-10 xl:w-10 xl:rounded-xl">
              <ArrowDownLeft className="h-4 w-4 xl:h-5 xl:w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] leading-tight font-medium text-emerald-100/85 sm:text-xs">
                Monthly Income
              </p>
              <p
                data-testid="monthly-income"
                className="mt-0.5 font-display text-base font-bold text-white tabular-nums sensitive-amount sm:text-lg xl:text-xl"
              >
                {formatCurrency(summary.monthIncomeINR, currency)}
              </p>
            </div>
          </div>
          <span className="hidden rounded-lg bg-[#C8F55A]/15 px-2 py-0.5 text-[11px] font-semibold text-[#C8F55A] xl:inline-block">
            Inflow
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-black/15 p-3 backdrop-blur-xs transition-colors hover:bg-black/20 xl:gap-3 xl:px-4 xl:py-3.5">
          <div className="flex min-w-0 items-center gap-2.5 xl:gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/12 text-rose-200 xl:h-10 xl:w-10 xl:rounded-xl">
              <ArrowUpRight className="h-4 w-4 xl:h-5 xl:w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] leading-tight font-medium text-emerald-100/85 sm:text-xs">
                Monthly Expenses
              </p>
              <p
                data-testid="monthly-expenses"
                className="mt-0.5 font-display text-base font-bold text-white tabular-nums sensitive-amount sm:text-lg xl:text-xl"
              >
                {formatCurrency(summary.monthExpensesINR, currency)}
              </p>
            </div>
          </div>
          <span className="hidden rounded-lg bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-100/90 xl:inline-block">
            Outflow
          </span>
        </div>
      </div>
    </section>
  );
};
