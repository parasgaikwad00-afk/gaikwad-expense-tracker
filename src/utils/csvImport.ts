import {
  CATEGORIES,
  PAYMENT_METHODS,
  type CategoryName,
  type CurrencyCode,
  type PaymentMethod,
  type Transaction,
  type TransactionType,
} from '../types/expense';
import { formatLocalDateISO } from './calculations';
import { convertToINR } from './currency';

export interface CsvParseResult {
  headers: string[];
  rows: string[][];
}

export interface CsvColumnMapping {
  dateCol: number;
  titleCol: number;
  amountCol: number;
  typeCol: number; // -1 if none (infer from sign)
  categoryCol: number; // -1 if none
  paymentCol: number; // -1 if none
  notesCol: number; // -1 if none
}

export function parseCsvText(rawText: string): CsvParseResult {
  const clean = rawText.replace(/^\uFEFF/, '').trim();
  if (!clean) return { headers: [], rows: [] };

  const allRows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (ch === '\r' && next === '\n') {
        currentRow.push(currentField.trim());
        allRows.push(currentRow);
        currentRow = [];
        currentField = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        currentRow.push(currentField.trim());
        allRows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        currentField += ch;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    allRows.push(currentRow);
  }

  const nonEmpty = allRows.filter((row) => row.some((cell) => cell.length > 0));
  if (nonEmpty.length < 2) {
    return { headers: nonEmpty[0] ?? [], rows: [] };
  }

  return {
    headers: nonEmpty[0],
    rows: nonEmpty.slice(1),
  };
}

export function guessCsvMapping(headers: string[]): CsvColumnMapping {
  const lower = headers.map((h) => h.toLowerCase());
  const findCol = (patterns: string[]) =>
    lower.findIndex((h) => patterns.some((p) => h.includes(p)));

  const dateCol = Math.max(0, findCol(['date', 'time', 'posted']));
  const titleCol = (() => {
    const idx = findCol(['title', 'description', 'merchant', 'narration', 'particular', 'name']);
    return idx >= 0 ? idx : Math.min(1, Math.max(0, headers.length - 1));
  })();
  const amountCol = (() => {
    const idx = findCol(['amount', 'amt', 'value', 'debit', 'total']);
    return idx >= 0 ? idx : Math.min(2, Math.max(0, headers.length - 1));
  })();

  return {
    dateCol,
    titleCol,
    amountCol,
    typeCol: findCol(['type', 'dr/cr', 'credit/debit', 'direction']),
    categoryCol: findCol(['category', 'group', 'tag']),
    paymentCol: findCol(['payment', 'method', 'mode', 'account']),
    notesCol: findCol(['note', 'memo', 'remark']),
  };
}

export function normalizeCsvDate(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]);
    const year = Number(dmy[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return formatLocalDateISO(parsed);
  }
  return formatLocalDateISO();
}

function inferCategoryFromText(text: string, type: TransactionType): CategoryName {
  if (type === 'income') return 'Income / Salary';
  const lower = text.toLowerCase();
  for (const cat of CATEGORIES) {
    if (cat.toLowerCase() === lower) return cat;
  }
  if (/chai|coffee|lunch|dinner|swiggy|zomato|food|grocer|cafe|restaurant|milk/.test(lower)) {
    return 'Food & Dining';
  }
  if (/uber|ola|metro|auto|fuel|petrol|flight|bus|train|cab|toll/.test(lower)) {
    return 'Transport';
  }
  if (/amazon|flipkart|myntra|shoe|cloth|mall|shop/.test(lower)) {
    return 'Shopping';
  }
  if (/electric|water|wifi|broadband|jio|airtel|rent|bill|gas/.test(lower)) {
    return 'Bills & Utilities';
  }
  if (/gym|pharma|med|doctor|health|clinic|hospital/.test(lower)) {
    return 'Health & Fitness';
  }
  if (/netflix|spotify|movie|bookmyshow|prime|game/.test(lower)) {
    return 'Entertainment';
  }
  if (/book|course|udemy|tuition|school|college|exam/.test(lower)) {
    return 'Education';
  }
  return 'Food & Dining';
}

function inferPaymentMethod(raw: string): PaymentMethod {
  const lower = raw.toLowerCase();
  for (const pm of PAYMENT_METHODS) {
    if (pm.toLowerCase() === lower) return pm;
  }
  if (/upi|gpay|phonepe|paytm|wallet/.test(lower)) return 'Digital Wallet / UPI';
  if (/card|visa|master|rupay|credit|debit/.test(lower)) return 'Card';
  if (/cash/.test(lower)) return 'Cash';
  if (/neft|imps|rtgs|bank|transfer/.test(lower)) return 'Bank Transfer';
  return 'Digital Wallet / UPI';
}

export function buildTransactionsFromCsv(
  rows: string[][],
  mapping: CsvColumnMapping,
  sourceCurrency: CurrencyCode
): Transaction[] {
  const results: Transaction[] = [];
  const now = Date.now();

  rows.forEach((row, index) => {
    const rawAmount = (row[mapping.amountCol] ?? '').replace(/[^0-9.-]/g, '');
    const numericAmount = Number(rawAmount);
    if (!Number.isFinite(numericAmount) || numericAmount === 0) return;

    const rawTitle = (row[mapping.titleCol] ?? '').trim();
    if (!rawTitle) return;

    const rawType = mapping.typeCol >= 0 ? (row[mapping.typeCol] ?? '').toLowerCase() : '';
    let type: TransactionType = 'expense';
    if (
      rawType.includes('income') ||
      rawType.includes('credit') ||
      rawType === 'cr' ||
      (mapping.typeCol < 0 && numericAmount > 0 && rawTitle.toLowerCase().includes('salary'))
    ) {
      type = 'income';
    } else if (numericAmount < 0) {
      type = 'expense';
    }

    const absAmount = Math.abs(numericAmount);
    const amountINR = convertToINR(absAmount, sourceCurrency);
    const rawDate = row[mapping.dateCol] ?? '';
    const rawCat = mapping.categoryCol >= 0 ? (row[mapping.categoryCol] ?? '') : '';
    const rawPay = mapping.paymentCol >= 0 ? (row[mapping.paymentCol] ?? '') : '';
    const rawNotes = mapping.notesCol >= 0 ? (row[mapping.notesCol] ?? '') : '';

    results.push({
      id: `csv_${now}_${index}_${Math.random().toString(36).slice(2, 6)}`,
      title: rawTitle.slice(0, 80),
      amountINR,
      type,
      category: inferCategoryFromText(rawCat || rawTitle, type),
      paymentMethod: inferPaymentMethod(rawPay || rawTitle),
      date: normalizeCsvDate(rawDate),
      recurringMonthly: false,
      notes: rawNotes || 'Imported from CSV',
      createdAt: now - index,
    });
  });

  return results;
}
