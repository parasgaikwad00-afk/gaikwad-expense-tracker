import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react';
import type { CurrencyCode, FinancialInsightsReport } from '../types/expense';
import type { MonthlyInsightsPayload } from '../utils/calculations';

interface FinancialInsightsCardProps {
  insightsPayload: MonthlyInsightsPayload;
  currency: CurrencyCode;
  selectedMonthLabel: string;
  report: FinancialInsightsReport | null;
  loading: boolean;
  error: string | null;
  onAnalyze: () => void;
}

export const FinancialInsightsCard: React.FC<FinancialInsightsCardProps> = ({
  insightsPayload,
  currency,
  selectedMonthLabel,
  report,
  loading,
  error,
  onAnalyze,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const getScoreColor = (score: number) => {
    if (score >= 75) {
      return {
        bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
        bar: 'bg-emerald-500',
        text: 'text-emerald-600 dark:text-emerald-400',
      };
    }
    if (score >= 60) {
      return {
        bg: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
        bar: 'bg-sky-500',
        text: 'text-sky-600 dark:text-sky-400',
      };
    }
    if (score >= 45) {
      return {
        bg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
        bar: 'bg-amber-500',
        text: 'text-amber-600 dark:text-amber-400',
      };
    }
    return {
      bg: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
      bar: 'bg-rose-500',
      text: 'text-rose-600 dark:text-rose-400',
    };
  };

  const getImpactBadge = (impact: string) => {
    switch (impact) {
      case 'High':
        return 'bg-[#075B46]/10 text-[#075B46] border-[#075B46]/25 dark:bg-[#C8F55A]/15 dark:text-[#C8F55A] dark:border-[#C8F55A]/30';
      case 'Quick Win':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    }
  };

  const scoreColor = report ? getScoreColor(report.healthScore) : null;

  return (
    <section
      aria-label="AI financial insights"
      className="fintech-card relative overflow-hidden p-5 sm:p-6"
    >
      {/* Background AI Neural Graphic */}
      <img
        src="/src/assets/images/ai_insights_bg_1797242328458.jpg"
        alt="AI Neural background graphic"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-8 dark:opacity-20"
      />

      {/* Ambient background glow accent */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#C8F55A]/15 blur-3xl dark:bg-[#C8F55A]/10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-emerald-500/10 blur-2xl dark:bg-emerald-500/10"
        aria-hidden="true"
      />

      {/* Header Row */}
      <div className="relative flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#075B46] to-[#063D32] text-[#C8F55A] shadow-md shadow-[#063D32]/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-slate-100">
                AI Financial Health &amp; Saving Recommendations
              </h2>
              <span className="inline-flex items-center rounded-md border border-[#C6E4CE] bg-[#EAF5EC] px-2 py-0.5 text-xs font-semibold text-[#075B46] dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-[#C8F55A]">
                Smart Engine
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Personalized cashflow habit analysis for {selectedMonthLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {report && (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Expand AI insights' : 'Collapse AI insights'}
              className="flex min-h-[40px] items-center gap-1 rounded-xl border border-[#DCECE0] bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-all hover:bg-[#F4FAF5] active:scale-[0.98] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-slate-200 dark:hover:bg-emerald-900/50"
            >
              {collapsed ? (
                <>
                  <span>Show</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  <span>Hide</span>
                  <ChevronUp className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onAnalyze}
            disabled={loading}
            className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#075B46] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#063D32] active:scale-[0.98] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#C8F55A] ${loading ? 'animate-spin' : ''}`} />
            <span>{report ? 'Re-Analyze Habits' : 'Analyze Month'}</span>
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && !loading && (
        <div className="relative mt-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs sm:text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <div className="flex-1">
            <p className="font-semibold">{error}</p>
            <p className="mt-1 text-xs opacity-90">
              Make sure your Gemini API key is configured or retry to diagnose habits.
            </p>
          </div>
          <button
            type="button"
            onClick={onAnalyze}
            className="shrink-0 font-semibold underline hover:opacity-80"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading state skeleton */}
      {loading && (
        <div className="relative mt-5 space-y-4">
          <div className="flex items-center gap-3 rounded-2xl border border-[#C6E4CE] bg-[#EAF5EC]/80 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#075B46] text-[#C8F55A]">
              <Zap className="h-4 w-4 animate-bounce" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#063D32] dark:text-emerald-200">
                Evaluating spending patterns...
              </p>
              <p className="text-xs text-[#075B46] dark:text-emerald-400">
                Comparing {selectedMonthLabel} outflows, category thresholds, and recurring commitments.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800/60" />
            <div className="h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800/60" />
            <div className="h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800/60" />
          </div>
        </div>
      )}

      {/* Initial Empty / Idle State */}
      {!report && !loading && !error && (
        <div className="relative mt-5 rounded-2xl border border-[#DCECE0] bg-[#F4FAF5]/80 p-5 sm:p-6 dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                Ready to analyze your {selectedMonthLabel} spending
              </h3>
              <p className="text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                {insightsPayload.totalExpenses > 0
                  ? `Analyze your ${currency} ${insightsPayload.totalExpenses.toLocaleString()} spend across ${insightsPayload.categories.length} categories to spot hidden cash leaks and calculate personalized savings.`
                  : 'Log a few expenses this month, then tap analyze for instant spending habits diagnosis.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onAnalyze}
              className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-[#075B46] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#063D32] active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4 text-[#C8F55A]" />
              <span>Generate Insights</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 pt-4 border-t border-slate-200/60 sm:grid-cols-4 dark:border-slate-800">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Monthly Spend
              </span>
              <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums sensitive-amount dark:text-slate-100">
                {currency} {insightsPayload.totalExpenses.toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Savings Rate
              </span>
              <p className="mt-0.5 text-sm font-bold text-emerald-600 tabular-nums sensitive-amount dark:text-emerald-400">
                {Math.round(insightsPayload.savingsRatePercent)}%
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Budget Buffer
              </span>
              <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums sensitive-amount dark:text-slate-100">
                {currency} {insightsPayload.remainingBudget.toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Recurring Bills
              </span>
              <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {insightsPayload.recurringBillsCount} active
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Analyzed Report Content */}
      {report && !loading && !collapsed && (
        <div className="relative mt-5 space-y-5">
          {/* Executive Score & Headline Banner */}
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:p-5 dark:border-slate-800 dark:bg-slate-900/50">
            {/* Financial Health Score Dial */}
            <div
              className={`flex shrink-0 items-center gap-3 rounded-2xl border px-4 py-3 sm:flex-col sm:items-center sm:justify-center sm:px-5 ${scoreColor?.bg}`}
            >
              <div className="flex items-center gap-1.5">
                <span className="font-display text-3xl font-extrabold tabular-nums">
                  {report.healthScore}
                </span>
                <span className="text-xs font-semibold opacity-75">/100</span>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider">
                {report.healthScore >= 75 ? (
                  <ShieldCheck className="h-3.5 w-3.5" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5" />
                )}
                <span>{report.healthStatus}</span>
              </div>
            </div>

            {/* Headline & Summary */}
            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="font-display text-sm font-bold text-slate-900 sm:text-base dark:text-slate-100">
                &ldquo;{report.headline}&rdquo;
              </p>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                {report.summary}
              </p>
            </div>
          </div>

          {/* Strengths & Vulnerabilities Row */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Strengths */}
            <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-4 dark:border-emerald-900/40 dark:bg-emerald-950/20">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  Observed Financial Strengths
                </h3>
              </div>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {report.strengths.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Risk Areas / Leaks */}
            <div className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Spending Leaks &amp; Risk Areas
                </h3>
              </div>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {report.riskAreas.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Personalized Recommendations Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-[#075B46] dark:text-[#C8F55A]" />
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  Tailored Saving Recommendations
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {report.recommendations.length} actionable adjustments
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {report.recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-2xl border border-[#DCECE0] bg-white/90 p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#075B46]/50 hover:shadow-md dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:hover:border-[#C8F55A]/50"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getImpactBadge(
                          rec.impact
                        )}`}
                      >
                        {rec.impact}
                      </span>
                      <span className="truncate rounded-md bg-[#F4FAF5] px-2 py-0.5 text-[11px] font-medium text-[#075B46] dark:bg-emerald-950/60 dark:text-emerald-300">
                        {rec.category}
                      </span>
                    </div>

                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                      {rec.title}
                    </h4>

                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {rec.action}
                    </p>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between pt-3 border-t border-slate-100 dark:border-emerald-900/40">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Potential Saving:
                    </span>
                    <span className="font-display text-xs font-bold text-[#075B46] tabular-nums sensitive-amount dark:text-[#C8F55A]">
                      {rec.potentialSavings}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Metric Takeaway Callout */}
          <div className="flex items-center gap-3 rounded-2xl border border-[#C6E4CE] bg-gradient-to-r from-[#EAF5EC] via-[#F4FAF5] to-white p-3.5 text-xs text-slate-700 dark:border-emerald-800/70 dark:from-emerald-950/50 dark:via-emerald-950/30 dark:to-[#0B201A] dark:text-slate-300">
            <Zap className="h-4 w-4 shrink-0 text-[#075B46] dark:text-[#C8F55A]" />
            <p className="flex-1 font-medium">
              <span className="font-bold text-[#063D32] dark:text-[#C8F55A]">
                Rule of Thumb:{' '}
              </span>
              {report.keyMetricTakeaway}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
