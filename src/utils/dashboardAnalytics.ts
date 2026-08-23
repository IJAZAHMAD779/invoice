import type { InvoiceHistoryItem } from "../types/history";
import type { CurrencyCode } from "../types/invoice";
import { calculateInvoice } from "./calculations";

export interface DashboardMetrics {
  totalInvoicedAmount: number;
  totalInvoicedCount: number;
  paidAmount: number;
  paidCount: number;
  unpaidAmount: number;
  unpaidCount: number;
  thisMonthAmount: number;
  thisMonthCount: number;
  paidRatioPercentage: number;
  averageInvoiceValue: number;
  primaryCurrency: CurrencyCode;
}

export function computeDashboardMetrics(history: readonly InvoiceHistoryItem[]): DashboardMetrics {
  let totalInvoicedAmount = 0;
  let paidAmount = 0;
  let paidCount = 0;
  let unpaidAmount = 0;
  let unpaidCount = 0;
  let thisMonthAmount = 0;
  let thisMonthCount = 0;

  const currentYearMonth = new Date().toISOString().slice(0, 7); // e.g. "2026-08"
  let primaryCurrency: CurrencyCode = "USD";

  for (const item of history) {
    const inv = item.invoiceData;
    if (inv.currency) {
      primaryCurrency = inv.currency;
    }
    const totals = calculateInvoice(inv);
    const amt = totals.total;

    totalInvoicedAmount += amt;

    if (inv.isPaid) {
      paidAmount += amt;
      paidCount++;
    } else {
      unpaidAmount += amt;
      unpaidCount++;
    }

    const itemYearMonth = (inv.issueDate || item.updatedAt || "").slice(0, 7);
    if (itemYearMonth === currentYearMonth) {
      thisMonthAmount += amt;
      thisMonthCount++;
    }
  }

  const totalInvoicedCount = history.length;
  const paidRatioPercentage =
    totalInvoicedAmount > 0 ? Math.round((paidAmount / totalInvoicedAmount) * 100) : 0;
  const averageInvoiceValue =
    totalInvoicedCount > 0 ? totalInvoicedAmount / totalInvoicedCount : 0;

  return {
    totalInvoicedAmount,
    totalInvoicedCount,
    paidAmount,
    paidCount,
    unpaidAmount,
    unpaidCount,
    thisMonthAmount,
    thisMonthCount,
    paidRatioPercentage,
    averageInvoiceValue,
    primaryCurrency,
  };
}
