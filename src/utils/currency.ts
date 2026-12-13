import type { CurrencyCode } from '../types/expense';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
  /** Units of this currency per 1 INR */
  rateFromINR: number;
  decimals: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN', rateFromINR: 1, decimals: 0 },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US', rateFromINR: 0.012, decimals: 2 },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'en-IE', rateFromINR: 0.011, decimals: 2 },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB', rateFromINR: 0.0094, decimals: 2 },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', locale: 'ja-JP', rateFromINR: 1.8, decimals: 0 },
  AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', locale: 'en-AU', rateFromINR: 0.0185, decimals: 2 },
  CAD: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', locale: 'en-CA', rateFromINR: 0.0165, decimals: 2 },
  SGD: { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', locale: 'en-SG', rateFromINR: 0.016, decimals: 2 },
  AED: { code: 'AED', symbol: 'AED ', name: 'UAE Dirham', locale: 'en-AE', rateFromINR: 0.044, decimals: 2 },
};

export const CURRENCY_LIST: CurrencyConfig[] = Object.values(CURRENCIES);

export function convertFromINR(amountINR: number, currency: CurrencyCode): number {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.INR;
  return amountINR * cfg.rateFromINR;
}

export function convertToINR(displayAmount: number, currency: CurrencyCode): number {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.INR;
  if (cfg.rateFromINR <= 0) return displayAmount;
  return Math.round((displayAmount / cfg.rateFromINR) * 100) / 100;
}

export function formatCurrency(
  amountINR: number,
  currency: CurrencyCode,
  options?: { compact?: boolean; forceDecimals?: number }
): string {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.INR;
  const converted = convertFromINR(amountINR, currency);
  const absVal = Math.abs(converted);
  const sign = converted < 0 ? '-' : '';

  if (options?.compact && absVal >= 100000 && currency === 'INR') {
    const lakhs = absVal / 100000;
    return `${sign}${cfg.symbol}${lakhs.toFixed(1).replace(/\.0$/, '')}L`;
  }

  const maxDigits =
    options?.forceDecimals !== undefined
      ? options.forceDecimals
      : cfg.decimals === 0
        ? 0
        : absVal % 1 === 0 && absVal >= 10
          ? 0
          : 2;

  try {
    const formatted = new Intl.NumberFormat(cfg.locale, {
      minimumFractionDigits: maxDigits === 2 && absVal % 1 !== 0 ? 2 : 0,
      maximumFractionDigits: maxDigits,
    }).format(absVal);
    return `${sign}${cfg.symbol}${formatted}`;
  } catch {
    return `${sign}${cfg.symbol}${absVal.toFixed(maxDigits)}`;
  }
}

/**
 * Budget quick preset values in INR (scaled naturally to display currency in UI)
 */
export const BUDGET_PRESETS_INR = [15000, 25000, 40000, 60000];
