import type { Invoice } from "../types/invoice";
import type { InvoiceHistoryItem } from "../types/history";
import { HistoryArraySchema } from "../types/history";
import { calculateInvoice } from "./calculations";
import { formatMoney } from "./format";

export const HISTORY_STORAGE_KEY = "invoicenow_history";
const MAX_HISTORY_ITEMS = 50;

/** Corrupt or unreadable storage degrades gracefully to an empty archive. */
export function readHistory(): InvoiceHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    const result = HistoryArraySchema.safeParse(parsed);
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

/** Quota errors / private-mode denials are swallowed; the session stays usable. */
export function writeHistory(items: readonly InvoiceHistoryItem[]): void {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* archive remains memory-only */
  }
}

/** Snapshot the current invoice into an archive entry (stable id = invoice id). */
export function createHistoryEntry(invoice: Invoice): InvoiceHistoryItem {
  const totals = calculateInvoice(invoice);
  return {
    id: invoice.id,
    invoiceNumber: invoice.number,
    clientName: invoice.client.name.trim(),
    totalFormatted: formatMoney(totals.total, invoice.currency),
    updatedAt: new Date().toISOString(),
    invoiceData: structuredClone(invoice),
  };
}

/**
 * Insert or refresh an entry by invoice identity, newest first, capped at
 * MAX_HISTORY_ITEMS.
 */
export function upsertHistoryEntry(
  items: readonly InvoiceHistoryItem[],
  entry: InvoiceHistoryItem,
): InvoiceHistoryItem[] {
  const rest = items.filter((item) => item.id !== entry.id);
  return [entry, ...rest].slice(0, MAX_HISTORY_ITEMS);
}
