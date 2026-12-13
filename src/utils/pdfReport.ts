import { jsPDF } from 'jspdf';
import type { CategoryName, CurrencyCode, Transaction } from '../types/expense';
import {
  formatLocalDateISO,
  formatMonthLabel,
  getCategoryBreakdown,
  isInMonthKey,
} from './calculations';
import { convertFromINR, CURRENCIES } from './currency';

export interface MonthlyReportSummary {
  totalIncomeINR: number;
  totalExpenseINR: number;
  netCashflowINR: number;
  monthlyBudgetINR: number;
  budgetUsagePercent: number;
  transactionCount: number;
  taxDeductibleTotalINR: number;
  reimbursableTotalINR: number;
}

export interface MonthlyReportCategoryRow {
  category: CategoryName;
  totalINR: number;
  percentage: number;
  count: number;
}

export interface MonthlyReportTransactionRow {
  date: string;
  title: string;
  category: CategoryName;
  paymentMethod: string;
  type: 'expense' | 'income';
  amountINR: number;
  tags: string[];
}

export interface MonthlyReportData {
  trackerName: string;
  monthKey: string;
  monthLabel: string;
  currency: CurrencyCode;
  generatedDate: string;
  summary: MonthlyReportSummary;
  categoryRows: MonthlyReportCategoryRow[];
  transactionRows: MonthlyReportTransactionRow[];
}

/**
 * Formats an amount using ASCII-safe currency codes so jsPDF standard fonts
 * (Helvetica) never render garbled Unicode glyphs for symbols like Rupee or Yen.
 */
export function formatPdfAmount(amountINR: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.INR;
  const converted = convertFromINR(amountINR, currency);
  const absVal = Math.abs(converted);
  const sign = converted < 0 ? '-' : '';
  const maxDigits =
    cfg.decimals === 0 ? 0 : absVal % 1 === 0 && absVal >= 10 ? 0 : 2;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: maxDigits === 2 && absVal % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: maxDigits,
  }).format(absVal);
  return `${sign}${cfg.code} ${formatted}`;
}

export function buildMonthlyReportData(params: {
  transactions: Transaction[];
  selectedMonthKey: string;
  monthlyBudgetINR: number;
  currency: CurrencyCode;
  trackerName: string;
  generatedDate?: string;
}): MonthlyReportData {
  const {
    transactions,
    selectedMonthKey,
    monthlyBudgetINR,
    currency,
    trackerName,
    generatedDate = formatLocalDateISO(),
  } = params;

  const monthTransactions = transactions
    .filter((tx) => isInMonthKey(tx.date, selectedMonthKey))
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt - a.createdAt;
    });

  let totalIncomeINR = 0;
  let totalExpenseINR = 0;
  let taxDeductibleTotalINR = 0;
  let reimbursableTotalINR = 0;

  for (const tx of monthTransactions) {
    if (tx.type === 'income') {
      totalIncomeINR += tx.amountINR;
    } else {
      totalExpenseINR += tx.amountINR;
      if (tx.taxDeductible) taxDeductibleTotalINR += tx.amountINR;
      if (tx.reimbursable) reimbursableTotalINR += tx.amountINR;
    }
  }

  const netCashflowINR = totalIncomeINR - totalExpenseINR;
  const budgetUsagePercent =
    monthlyBudgetINR > 0 ? (totalExpenseINR / monthlyBudgetINR) * 100 : 0;

  const breakdown = getCategoryBreakdown(
    monthTransactions,
    'month',
    `${selectedMonthKey}-01`,
    selectedMonthKey
  );

  const transactionRows: MonthlyReportTransactionRow[] = monthTransactions.map((tx) => {
    const tags: string[] = [];
    if (tx.taxDeductible) tags.push('Tax-Deductible');
    if (tx.reimbursable) tags.push('Reimbursable');
    if (tx.recurringMonthly) tags.push('Recurring');
    if (tx.receiptImage) tags.push('Receipt');
    return {
      date: tx.date,
      title: tx.title,
      category: tx.category,
      paymentMethod: tx.paymentMethod,
      type: tx.type,
      amountINR: tx.amountINR,
      tags,
    };
  });

  return {
    trackerName: trackerName.trim() || 'Gaikwad Expense Tracker',
    monthKey: selectedMonthKey,
    monthLabel: formatMonthLabel(selectedMonthKey),
    currency,
    generatedDate,
    summary: {
      totalIncomeINR,
      totalExpenseINR,
      netCashflowINR,
      monthlyBudgetINR,
      budgetUsagePercent,
      transactionCount: monthTransactions.length,
      taxDeductibleTotalINR,
      reimbursableTotalINR,
    },
    categoryRows: breakdown.items,
    transactionRows,
  };
}

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 3)}...`;
}

export function generateMonthlyStatementPdf(params: {
  transactions: Transaction[];
  selectedMonthKey: string;
  monthlyBudgetINR: number;
  currency: CurrencyCode;
  trackerName: string;
}): MonthlyReportData {
  const report = buildMonthlyReportData(params);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight <= pageHeight - 16) return;
    doc.addPage();
    y = 18;
  };

  // Top Header Strip
  doc.setFillColor(139, 92, 246); // Lavender #8B5CF6
  doc.roundedRect(margin, y, contentWidth, 24, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(truncateText(report.trackerName, 44), margin + 6, y + 9.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Monthly Statement: ${report.monthLabel}`, margin + 6, y + 17);
  doc.text(`Generated ${report.generatedDate}`, pageWidth - margin - 6, y + 17, {
    align: 'right',
  });
  y += 31;

  // Summary KPI Cards Row
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Cashflow & Budget Summary', margin, y);
  y += 4;

  const boxWidth = (contentWidth - 6) / 3;
  const boxes = [
    {
      label: 'Total Income',
      value: formatPdfAmount(report.summary.totalIncomeINR, report.currency),
      color: [16, 185, 129] as const,
    },
    {
      label: 'Total Expenses',
      value: formatPdfAmount(report.summary.totalExpenseINR, report.currency),
      color: [244, 63, 94] as const,
    },
    {
      label: 'Net Cashflow',
      value: `${report.summary.netCashflowINR >= 0 ? '+' : ''}${formatPdfAmount(
        report.summary.netCashflowINR,
        report.currency
      )}`,
      color: [14, 165, 233] as const,
    },
  ];

  boxes.forEach((box, idx) => {
    const x = margin + idx * (boxWidth + 3);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, y, boxWidth, 18, 2, 2, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(box.label, x + 4, y + 6);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(box.color[0], box.color[1], box.color[2]);
    doc.text(box.value, x + 4, y + 13.5);
  });
  y += 23;

  // Secondary Metrics Line
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  const secondaryLine = [
    `Budget: ${formatPdfAmount(report.summary.monthlyBudgetINR, report.currency)} (${Math.round(
      report.summary.budgetUsagePercent
    )}% used)`,
    `Tax-Deductible: ${formatPdfAmount(report.summary.taxDeductibleTotalINR, report.currency)}`,
    `Reimbursable: ${formatPdfAmount(report.summary.reimbursableTotalINR, report.currency)}`,
  ].join('   |   ');
  doc.text(secondaryLine, margin, y);
  y += 9;

  // Category Breakdown Section
  ensureSpace(24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Spending by Category', margin, y);
  y += 4;

  if (report.categoryRows.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text('No expenses recorded for this month.', margin, y + 4);
    y += 10;
  } else {
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentWidth, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text('Category', margin + 3, y + 4.8);
    doc.text('Entries', margin + 98, y + 4.8, { align: 'right' });
    doc.text('Share', margin + 125, y + 4.8, { align: 'right' });
    doc.text('Amount', pageWidth - margin - 3, y + 4.8, { align: 'right' });
    y += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    for (const row of report.categoryRows) {
      ensureSpace(7);
      doc.setTextColor(15, 23, 42);
      doc.text(row.category, margin + 3, y + 4.5);
      doc.text(String(row.count), margin + 98, y + 4.5, { align: 'right' });
      doc.text(`${row.percentage.toFixed(1)}%`, margin + 125, y + 4.5, { align: 'right' });
      doc.text(formatPdfAmount(row.totalINR, report.currency), pageWidth - margin - 3, y + 4.5, {
        align: 'right',
      });
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + 6.5, pageWidth - margin, y + 6.5);
      y += 7;
    }
    y += 5;
  }

  // Itemized Transactions Table
  ensureSpace(22);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(`Itemized Transactions (${report.transactionRows.length})`, margin, y);
  y += 4;

  const drawTableHeader = () => {
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentWidth, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    doc.text('Date', margin + 2, y + 4.8);
    doc.text('Description', margin + 24, y + 4.8);
    doc.text('Category', margin + 88, y + 4.8);
    doc.text('Tags', margin + 124, y + 4.8);
    doc.text('Amount', pageWidth - margin - 2, y + 4.8, { align: 'right' });
    y += 8;
  };

  if (report.transactionRows.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text('No transactions recorded for this month.', margin, y + 4);
  } else {
    drawTableHeader();
    doc.setFontSize(8.5);
    for (const tx of report.transactionRows) {
      if (y + 8 > pageHeight - 16) {
        doc.addPage();
        y = 18;
        drawTableHeader();
      }
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(tx.date, margin + 2, y + 4.6);

      doc.setTextColor(15, 23, 42);
      doc.text(truncateText(tx.title, 33), margin + 24, y + 4.6);

      doc.setTextColor(71, 85, 105);
      doc.text(truncateText(tx.category, 18), margin + 88, y + 4.6);

      const tagSummary = tx.tags.length > 0 ? tx.tags.join(', ') : '-';
      doc.text(truncateText(tagSummary, 22), margin + 124, y + 4.6);

      doc.setFont('helvetica', 'bold');
      if (tx.type === 'income') {
        doc.setTextColor(16, 185, 129);
      } else {
        doc.setTextColor(15, 23, 42);
      }
      const prefix = tx.type === 'income' ? '+' : '-';
      doc.text(
        `${prefix}${formatPdfAmount(tx.amountINR, report.currency)}`,
        pageWidth - margin - 2,
        y + 4.6,
        { align: 'right' }
      );
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + 6.8, pageWidth - margin, y + 6.8);
      y += 7.2;
    }
  }

  // Footer pagination on all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `${report.trackerName} · ${report.monthLabel} Statement`,
      margin,
      pageHeight - 8
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 8, {
      align: 'right',
    });
  }

  doc.save(`gaikwad-statement-${report.monthKey}.pdf`);
  return report;
}
