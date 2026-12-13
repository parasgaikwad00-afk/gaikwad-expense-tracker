import type {
  CategoryBudgetsINR,
  QuickShortcut,
  SavingsGoal,
  StoredAppState,
  Transaction,
} from '../types/expense';
import { addDaysISO, formatLocalDateISO, shiftMonthKey } from '../utils/calculations';

export const DEFAULT_SHORTCUTS: QuickShortcut[] = [
  {
    id: 'sc_chai',
    label: 'Chai',
    amountINR: 30,
    category: 'Food & Dining',
    paymentMethod: 'Digital Wallet / UPI',
  },
  {
    id: 'sc_lunch',
    label: 'Lunch',
    amountINR: 180,
    category: 'Food & Dining',
    paymentMethod: 'Digital Wallet / UPI',
  },
  {
    id: 'sc_auto',
    label: 'Auto',
    amountINR: 60,
    category: 'Transport',
    paymentMethod: 'Cash',
  },
  {
    id: 'sc_groceries',
    label: 'Groceries',
    amountINR: 450,
    category: 'Food & Dining',
    paymentMethod: 'Digital Wallet / UPI',
  },
  {
    id: 'sc_fuel',
    label: 'Fuel',
    amountINR: 500,
    category: 'Transport',
    paymentMethod: 'Card',
  },
];

export const DEFAULT_CATEGORY_BUDGETS: CategoryBudgetsINR = {
  'Food & Dining': 6000,
  Transport: 3000,
  Shopping: 5000,
};

export const DEFAULT_SAVINGS_GOALS: SavingsGoal[] = [
  {
    id: 'goal_emergency',
    name: 'Emergency Fund',
    targetINR: 50000,
    savedINR: 35000,
    color: '#10B981',
  },
  {
    id: 'goal_trip',
    name: 'Weekend Getaway',
    targetINR: 15000,
    savedINR: 6000,
    color: '#8B5CF6',
  },
];

export function createDemoTransactions(referenceISO: string = formatLocalDateISO()): Transaction[] {
  const monthKey = referenceISO.slice(0, 7);
  const prevMonthKey = shiftMonthKey(monthKey, -1);
  const twoMonthsAgoKey = shiftMonthKey(monthKey, -2);
  const monthStartISO = `${monthKey}-01`;
  const dayOfMonth = Number(referenceISO.slice(8, 10));
  const safeOffset = (daysBack: number) => {
    const candidate = addDaysISO(referenceISO, -daysBack);
    return candidate.slice(0, 7) === monthKey ? candidate : monthStartISO;
  };

  const now = Date.now();

  const items: Transaction[] = [
    {
      id: 'demo_1',
      title: 'Morning Masala Chai & Poha',
      amountINR: 75,
      type: 'expense',
      category: 'Food & Dining',
      paymentMethod: 'Digital Wallet / UPI',
      date: referenceISO,
      recurringMonthly: false,
      notes: 'Breakfast near metro station',
      createdAt: now - 1000 * 60 * 60,
    },
    {
      id: 'demo_2',
      title: 'Metro & Auto Commute',
      amountINR: 120,
      type: 'expense',
      category: 'Transport',
      paymentMethod: 'Digital Wallet / UPI',
      date: referenceISO,
      recurringMonthly: false,
      reimbursable: true,
      notes: 'Office round trip',
      createdAt: now - 1000 * 60 * 120,
    },
    {
      id: 'demo_3',
      title: 'Fresh Vegetables & Dairy',
      amountINR: 640,
      type: 'expense',
      category: 'Food & Dining',
      paymentMethod: 'Digital Wallet / UPI',
      date: safeOffset(1),
      recurringMonthly: false,
      notes: 'Weekly produce restock',
      createdAt: now - 1000 * 60 * 60 * 24,
    },
    {
      id: 'demo_4',
      title: 'Fiber Broadband Plan',
      amountINR: 999,
      type: 'expense',
      category: 'Bills & Utilities',
      paymentMethod: 'Card',
      date: safeOffset(Math.min(dayOfMonth - 1, 3)),
      recurringMonthly: true,
      notes: 'High-speed home Wi-Fi',
      createdAt: now - 1000 * 60 * 60 * 72,
    },
    {
      id: 'demo_5',
      title: 'Gym & Strength Studio',
      amountINR: 1800,
      type: 'expense',
      category: 'Health & Fitness',
      paymentMethod: 'Card',
      date: safeOffset(Math.min(dayOfMonth - 1, 5)),
      recurringMonthly: true,
      notes: 'Monthly membership renewal',
      createdAt: now - 1000 * 60 * 60 * 120,
    },
    {
      id: 'demo_6',
      title: 'Running Shoes & Socks',
      amountINR: 3490,
      type: 'expense',
      category: 'Shopping',
      paymentMethod: 'Card',
      date: safeOffset(Math.min(dayOfMonth - 1, 4)),
      recurringMonthly: false,
      notes: 'End-of-season discount',
      createdAt: now - 1000 * 60 * 60 * 96,
    },
    {
      id: 'demo_7',
      title: 'Electricity & Water Bill',
      amountINR: 2150,
      type: 'expense',
      category: 'Bills & Utilities',
      paymentMethod: 'Bank Transfer',
      date: monthStartISO,
      recurringMonthly: true,
      notes: 'Auto-debit utility bill',
      createdAt: now - 1000 * 60 * 60 * 160,
    },
    {
      id: 'demo_8',
      title: 'Cloud Storage & Streaming',
      amountINR: 499,
      type: 'expense',
      category: 'Entertainment',
      paymentMethod: 'Card',
      date: safeOffset(Math.min(dayOfMonth - 1, 6)),
      recurringMonthly: true,
      notes: 'Family digital bundle',
      createdAt: now - 1000 * 60 * 60 * 144,
    },
    {
      id: 'demo_9',
      title: 'System Design Book & Notes',
      amountINR: 850,
      type: 'expense',
      category: 'Education',
      paymentMethod: 'Digital Wallet / UPI',
      date: safeOffset(Math.min(dayOfMonth - 1, 2)),
      recurringMonthly: false,
      taxDeductible: true,
      notes: 'Technical reading',
      createdAt: now - 1000 * 60 * 60 * 48,
    },
    {
      id: 'demo_10',
      title: 'Monthly Salary Credit',
      amountINR: 65000,
      type: 'income',
      category: 'Income / Salary',
      paymentMethod: 'Bank Transfer',
      date: monthStartISO,
      recurringMonthly: false,
      notes: 'Primary monthly paycheck',
      createdAt: now - 1000 * 60 * 60 * 180,
    },
    // Previous month entries for Month Switcher & 6-Month Cashflow Chart
    {
      id: 'demo_prev_1',
      title: 'Monthly Salary Credit',
      amountINR: 65000,
      type: 'income',
      category: 'Income / Salary',
      paymentMethod: 'Bank Transfer',
      date: `${prevMonthKey}-01`,
      recurringMonthly: false,
      notes: 'Previous month salary',
      createdAt: now - 1000 * 60 * 60 * 24 * 35,
    },
    {
      id: 'demo_prev_2',
      title: 'Grocery & Pantry Stockup',
      amountINR: 4850,
      type: 'expense',
      category: 'Food & Dining',
      paymentMethod: 'Digital Wallet / UPI',
      date: `${prevMonthKey}-08`,
      recurringMonthly: false,
      notes: 'Supermarket run',
      createdAt: now - 1000 * 60 * 60 * 24 * 28,
    },
    {
      id: 'demo_prev_3',
      title: 'Electricity & Fiber Bundle',
      amountINR: 3149,
      type: 'expense',
      category: 'Bills & Utilities',
      paymentMethod: 'Card',
      date: `${prevMonthKey}-12`,
      recurringMonthly: false,
      notes: 'Monthly utilities',
      createdAt: now - 1000 * 60 * 60 * 24 * 24,
    },
    {
      id: 'demo_prev_4',
      title: 'Winter Jacket',
      amountINR: 4200,
      type: 'expense',
      category: 'Shopping',
      paymentMethod: 'Card',
      date: `${prevMonthKey}-18`,
      recurringMonthly: false,
      notes: 'Seasonal wardrobe',
      createdAt: now - 1000 * 60 * 60 * 24 * 18,
    },
    // Two months ago for trend chart depth
    {
      id: 'demo_prev2_1',
      title: 'Monthly Salary Credit',
      amountINR: 62000,
      type: 'income',
      category: 'Income / Salary',
      paymentMethod: 'Bank Transfer',
      date: `${twoMonthsAgoKey}-01`,
      recurringMonthly: false,
      notes: 'Salary credit',
      createdAt: now - 1000 * 60 * 60 * 24 * 62,
    },
    {
      id: 'demo_prev2_2',
      title: 'Festival Travel & Dining',
      amountINR: 9800,
      type: 'expense',
      category: 'Transport',
      paymentMethod: 'Card',
      date: `${twoMonthsAgoKey}-14`,
      recurringMonthly: false,
      notes: 'Family trip',
      createdAt: now - 1000 * 60 * 60 * 24 * 50,
    },
  ];

  return items;
}

export function createInitialAppState(): StoredAppState {
  return {
    trackerName: 'Gaikwad Expense Tracker',
    theme: 'light',
    currency: 'INR',
    monthlyBudgetINR: 25000,
    categoryBudgetsINR: DEFAULT_CATEGORY_BUDGETS,
    savingsGoals: DEFAULT_SAVINGS_GOALS,
    transactions: createDemoTransactions(),
    shortcuts: DEFAULT_SHORTCUTS,
    hasDemoData: true,
    welcomeDismissed: false,
    privacyMode: false,
  };
}

export function createFreshAppState(
  current: Pick<
    StoredAppState,
    'trackerName' | 'theme' | 'currency' | 'monthlyBudgetINR' | 'shortcuts' | 'privacyMode' | 'pinSalt' | 'pinHash'
  >
): StoredAppState {
  return {
    trackerName: current.trackerName,
    theme: current.theme,
    currency: current.currency,
    monthlyBudgetINR: current.monthlyBudgetINR,
    categoryBudgetsINR: {},
    savingsGoals: [],
    transactions: [],
    shortcuts: current.shortcuts.length > 0 ? current.shortcuts : DEFAULT_SHORTCUTS,
    hasDemoData: false,
    welcomeDismissed: true,
    privacyMode: Boolean(current.privacyMode),
    pinSalt: current.pinSalt,
    pinHash: current.pinHash,
  };
}
