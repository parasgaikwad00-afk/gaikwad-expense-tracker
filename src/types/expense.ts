export type TransactionType = 'expense' | 'income';

export type CategoryName =
  | 'Food & Dining'
  | 'Transport'
  | 'Shopping'
  | 'Bills & Utilities'
  | 'Health & Fitness'
  | 'Entertainment'
  | 'Education'
  | 'Income / Salary';

export type PaymentMethod =
  | 'Card'
  | 'Digital Wallet / UPI'
  | 'Cash'
  | 'Bank Transfer';

export type CurrencyCode =
  | 'INR'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'JPY'
  | 'AUD'
  | 'CAD'
  | 'SGD'
  | 'AED';

export type ThemeMode = 'light' | 'dark';

export type ChartTimeframe = 'today' | 'week' | 'month' | 'all';

export type SortOption = 'newest' | 'oldest' | 'highest' | 'lowest';

export type TagFilterOption = 'all' | 'taxDeductible' | 'reimbursable' | 'hasReceipt';

export interface Transaction {
  id: string;
  title: string;
  amountINR: number;
  type: TransactionType;
  category: CategoryName;
  paymentMethod: PaymentMethod;
  date: string; // YYYY-MM-DD
  recurringMonthly: boolean;
  notes?: string;
  receiptImage?: string;
  taxDeductible?: boolean;
  reimbursable?: boolean;
  createdAt: number;
  updatedAt?: number;
}

export interface QuickShortcut {
  id: string;
  label: string;
  amountINR: number;
  category: CategoryName;
  paymentMethod: PaymentMethod;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetINR: number;
  savedINR: number;
  deadline?: string; // YYYY-MM-DD
  color: string;
}

export type CategoryBudgetsINR = Partial<Record<CategoryName, number>>;

export interface FilterState {
  search: string;
  category: CategoryName | 'All';
  paymentMethod: PaymentMethod | 'All';
  dateFrom: string;
  dateTo: string;
  sortBy: SortOption;
  tagFilter: TagFilterOption;
}

export type ThemeId =
  | 'emerald-finance'
  | 'midnight-navy'
  | 'pure-white'
  | 'ocean-blue'
  | 'sunset-orange'
  | 'cyberpunk-neon'
  | 'amethyst-purple'
  | 'rose-gold'
  | 'slate-minimal'
  | 'forest-mint'
  | 'crimson-velvet'
  | 'glass-lumina';

export type BackgroundStyle =
  | 'default'
  | 'mesh-aurora'
  | 'cyber-purple'
  | 'revolut-art'
  | 'gradient-minimal'
  | 'none';

export type GlassBlurIntensity = 'none' | 'subtle' | 'frosted' | 'ultra';

export interface ThemeCustomization {
  themeId: ThemeId;
  backgroundStyle: BackgroundStyle;
  glassBlurIntensity: GlassBlurIntensity;
  highContrastCards?: boolean;
}

export interface StoredAppState {
  trackerName: string;
  theme: ThemeMode;
  themeId?: ThemeId;
  themeCustomization?: ThemeCustomization;
  currency: CurrencyCode;
  monthlyBudgetINR: number;
  categoryBudgetsINR: CategoryBudgetsINR;
  savingsGoals: SavingsGoal[];
  transactions: Transaction[];
  shortcuts: QuickShortcut[];
  hasDemoData: boolean;
  welcomeDismissed: boolean;
  privacyMode: boolean;
  pinSalt?: string;
  pinHash?: string;
}

export interface CategoryMeta {
  name: CategoryName;
  color: string;
  softBgLight: string;
  softBgDark: string;
  textLight: string;
  textDark: string;
}

export const CATEGORIES: CategoryName[] = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Bills & Utilities',
  'Health & Fitness',
  'Entertainment',
  'Education',
  'Income / Salary',
];

export const EXPENSE_CATEGORIES: CategoryName[] = CATEGORIES.filter(
  (c) => c !== 'Income / Salary'
);

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Digital Wallet / UPI',
  'Card',
  'Cash',
  'Bank Transfer',
];

export const CATEGORY_META: Record<CategoryName, CategoryMeta> = {
  'Food & Dining': {
    name: 'Food & Dining',
    color: '#F43F5E',
    softBgLight: 'bg-rose-50',
    softBgDark: 'dark:bg-rose-950/40',
    textLight: 'text-rose-600',
    textDark: 'dark:text-rose-300',
  },
  Transport: {
    name: 'Transport',
    color: '#0EA5E9',
    softBgLight: 'bg-sky-50',
    softBgDark: 'dark:bg-sky-950/40',
    textLight: 'text-sky-600',
    textDark: 'dark:text-sky-300',
  },
  Shopping: {
    name: 'Shopping',
    color: '#8B5CF6',
    softBgLight: 'bg-violet-50',
    softBgDark: 'dark:bg-violet-950/40',
    textLight: 'text-violet-600',
    textDark: 'dark:text-violet-300',
  },
  'Bills & Utilities': {
    name: 'Bills & Utilities',
    color: '#F59E0B',
    softBgLight: 'bg-amber-50',
    softBgDark: 'dark:bg-amber-950/40',
    textLight: 'text-amber-600',
    textDark: 'dark:text-amber-300',
  },
  'Health & Fitness': {
    name: 'Health & Fitness',
    color: '#10B981',
    softBgLight: 'bg-emerald-50',
    softBgDark: 'dark:bg-emerald-950/40',
    textLight: 'text-emerald-600',
    textDark: 'dark:text-emerald-300',
  },
  Entertainment: {
    name: 'Entertainment',
    color: '#EC4899',
    softBgLight: 'bg-pink-50',
    softBgDark: 'dark:bg-pink-950/40',
    textLight: 'text-pink-600',
    textDark: 'dark:text-pink-300',
  },
  Education: {
    name: 'Education',
    color: '#6366F1',
    softBgLight: 'bg-indigo-50',
    softBgDark: 'dark:bg-indigo-950/40',
    textLight: 'text-indigo-600',
    textDark: 'dark:text-indigo-300',
  },
  'Income / Salary': {
    name: 'Income / Salary',
    color: '#14B8A6',
    softBgLight: 'bg-teal-50',
    softBgDark: 'dark:bg-teal-950/40',
    textLight: 'text-teal-600',
    textDark: 'dark:text-teal-300',
  },
};

export interface SavingRecommendation {
  title: string;
  potentialSavings: string;
  category: string;
  action: string;
  impact: 'High' | 'Medium' | 'Quick Win';
}

export interface FinancialInsightsReport {
  healthScore: number; // 1-100
  healthStatus: 'Excellent' | 'Good' | 'Fair' | 'Needs Attention';
  headline: string;
  summary: string;
  strengths: string[];
  riskAreas: string[];
  recommendations: SavingRecommendation[];
  keyMetricTakeaway: string;
  monthKey: string;
  analyzedAt: number;
}

