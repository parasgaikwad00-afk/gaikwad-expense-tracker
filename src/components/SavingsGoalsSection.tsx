import React, { useState } from 'react';
import { PiggyBank, Plus, Trash2, TrendingUp } from 'lucide-react';
import type { CurrencyCode, SavingsGoal } from '../types/expense';
import { convertToINR, CURRENCIES, formatCurrency } from '../utils/currency';

interface SavingsGoalsSectionProps {
  goals: SavingsGoal[];
  netCashflowINR: number;
  incomeMonthINR: number;
  expensesMonthINR: number;
  selectedMonthLabel: string;
  currency: CurrencyCode;
  onAddGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onAddFunds: (goalId: string, amountINR: number) => void;
  onDeleteGoal: (goalId: string) => void;
}

const GOAL_COLORS = ['#10B981', '#8B5CF6', '#0EA5E9', '#F43F5E'];

export const SavingsGoalsSection: React.FC<SavingsGoalsSectionProps> = ({
  goals,
  netCashflowINR,
  incomeMonthINR,
  expensesMonthINR,
  selectedMonthLabel,
  currency,
  onAddGoal,
  onAddFunds,
  onDeleteGoal,
}) => {
  const [showNewForm, setShowNewForm] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [targetInput, setTargetInput] = useState('');
  const [initialSavedInput, setInitialSavedInput] = useState('');
  const [formError, setFormError] = useState('');

  const [fundingGoalId, setFundingGoalId] = useState<string | null>(null);
  const [fundInput, setFundInput] = useState('');

  const currencyCfg = CURRENCIES[currency];

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = goalName.trim();
    const targetVal = Number(targetInput);
    const initialVal = initialSavedInput.trim() ? Number(initialSavedInput) : 0;

    if (!trimmed) {
      setFormError('Enter a goal name.');
      return;
    }
    if (!Number.isFinite(targetVal) || targetVal <= 0) {
      setFormError('Enter a target amount greater than 0.');
      return;
    }
    if (!Number.isFinite(initialVal) || initialVal < 0) {
      setFormError('Initial saved amount cannot be negative.');
      return;
    }

    onAddGoal({
      name: trimmed,
      targetINR: convertToINR(targetVal, currency),
      savedINR: convertToINR(initialVal, currency),
      color: GOAL_COLORS[goals.length % GOAL_COLORS.length],
    });

    setGoalName('');
    setTargetInput('');
    setInitialSavedInput('');
    setFormError('');
    setShowNewForm(false);
  };

  const handleCommitFunds = (e: React.FormEvent, goalId: string) => {
    e.preventDefault();
    const val = Number(fundInput);
    if (!Number.isFinite(val) || val <= 0) return;
    onAddFunds(goalId, convertToINR(val, currency));
    setFundInput('');
    setFundingGoalId(null);
  };

  const totalSavedINR = goals.reduce((sum, g) => sum + g.savedINR, 0);
  const totalTargetINR = goals.reduce((sum, g) => sum + g.targetINR, 0);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Net Cashflow Summary Card */}
      <section
        aria-label="Monthly net cashflow"
        className="soft-card border border-slate-200/70 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-emerald-500" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            Net Cashflow · {selectedMonthLabel}
          </h2>
        </div>

        <p
          className={`mt-4 font-display text-3xl font-bold tracking-tight tabular-nums sensitive-amount ${
            netCashflowINR >= 0
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-rose-600 dark:text-rose-400'
          }`}
        >
          {netCashflowINR >= 0 ? '+' : ''}
          {formatCurrency(netCashflowINR, currency)}
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {netCashflowINR >= 0
            ? 'Surplus retained after monthly expenses'
            : 'Expenses exceeded income this month'}
        </p>

        <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Total Income</span>
            <span className="font-semibold text-emerald-600 tabular-nums sensitive-amount dark:text-emerald-400">
              +{formatCurrency(incomeMonthINR, currency)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Total Expenses</span>
            <span className="font-semibold text-slate-900 tabular-nums sensitive-amount dark:text-slate-100">
              -{formatCurrency(expensesMonthINR, currency)}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Goals Saved Total</span>
            <span className="font-semibold text-violet-600 tabular-nums sensitive-amount dark:text-violet-400">
              {formatCurrency(totalSavedINR, currency)}
              {totalTargetINR > 0 && (
                <span className="font-normal text-slate-400">
                  {' '}
                  / {formatCurrency(totalTargetINR, currency)}
                </span>
              )}
            </span>
          </div>
        </div>
      </section>

      {/* Savings Goals Card */}
      <section
        aria-label="Savings goals"
        className="soft-card border border-slate-200/70 bg-white p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PiggyBank className="h-4 w-4 text-violet-500" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Savings Goals
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowNewForm((prev) => !prev);
              setFormError('');
            }}
            className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 sm:min-h-[38px] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Plus className="h-4 w-4 text-violet-500" />
            <span>{showNewForm ? 'Close' : 'New Goal'}</span>
          </button>
        </div>

        {showNewForm && (
          <form
            onSubmit={handleCreateGoal}
            className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="goal-name" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Goal Name
                </label>
                <input
                  id="goal-name"
                  type="text"
                  value={goalName}
                  onChange={(e) => {
                    setGoalName(e.target.value);
                    setFormError('');
                  }}
                  placeholder="e.g., New Laptop"
                  maxLength={40}
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base text-slate-900 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="goal-target" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Target ({currency})
                </label>
                <input
                  id="goal-target"
                  type="number"
                  step="any"
                  min="1"
                  value={targetInput}
                  onChange={(e) => {
                    setTargetInput(e.target.value);
                    setFormError('');
                  }}
                  placeholder="50000"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base text-slate-900 tabular-nums sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="goal-initial" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Already Saved ({currency})
                </label>
                <input
                  id="goal-initial"
                  type="number"
                  step="any"
                  min="0"
                  value={initialSavedInput}
                  onChange={(e) => {
                    setInitialSavedInput(e.target.value);
                    setFormError('');
                  }}
                  placeholder="0"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base text-slate-900 tabular-nums sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
            {formError && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {formError}
              </p>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 sm:min-h-[38px] dark:bg-violet-500 dark:hover:bg-violet-600"
              >
                Create Goal
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {goals.map((goal) => {
            const pct = goal.targetINR > 0 ? Math.min(100, (goal.savedINR / goal.targetINR) * 100) : 0;
            const ratio = Math.min(1, Math.max(0, pct / 100));
            const isFunding = fundingGoalId === goal.id;

            return (
              <div key={goal.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {goal.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 tabular-nums sensitive-amount dark:text-slate-400">
                      {formatCurrency(goal.savedINR, currency)} of{' '}
                      {formatCurrency(goal.targetINR, currency)} ({Math.round(pct)}%)
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setFundingGoalId(isFunding ? null : goal.id);
                        setFundInput('');
                      }}
                      className="flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 sm:min-h-[36px] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Funds</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(goal.id)}
                      aria-label={`Delete ${goal.name} goal`}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 sm:min-h-[36px] sm:min-w-[36px] dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full w-full origin-left rounded-full transition-transform duration-500"
                    style={{
                      transform: `scaleX(${ratio})`,
                      backgroundColor: goal.color,
                    }}
                  />
                </div>

                {isFunding && (
                  <form
                    onSubmit={(e) => handleCommitFunds(e, goal.id)}
                    className="mt-2.5 flex items-center gap-2"
                  >
                    <label htmlFor={`fund-${goal.id}`} className="sr-only">
                      Amount to add in {currency}
                    </label>
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-semibold text-slate-500">
                        {currencyCfg.symbol.trim()}
                      </span>
                      <input
                        id={`fund-${goal.id}`}
                        type="number"
                        step="any"
                        min="1"
                        value={fundInput}
                        onChange={(e) => setFundInput(e.target.value)}
                        placeholder="Amount to add"
                        className="min-h-[44px] w-full rounded-xl border border-emerald-300 bg-white py-1.5 pr-3 pl-8 text-base text-slate-900 tabular-nums sm:min-h-[38px] sm:text-sm dark:border-emerald-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <button
                      type="submit"
                      className="min-h-[44px] rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 sm:min-h-[38px]"
                    >
                      Save
                    </button>
                  </form>
                )}
              </div>
            );
          })}

          {goals.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No savings goals yet. Tap &ldquo;New Goal&rdquo; to track an emergency fund, trip, or purchase target.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
