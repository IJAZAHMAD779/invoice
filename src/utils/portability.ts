import { z } from "zod";
import { HistoryArraySchema, type InvoiceHistoryItem } from "../types/history";
import { calculateInvoice } from "./calculations";
import { deriveStatus } from "./invoiceStatus";

// ---------------------------------------------------------------------------
// Shared download plumbing
// ---------------------------------------------------------------------------

function triggerDownload(fileName: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function todayStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// JSON backup / restore
// ---------------------------------------------------------------------------

const BackupFileSchema = z.object({
  app: z.literal("InvoiceNow"),
  kind: z.literal("invoice-history-backup"),
  version: z.number(),
  exportedAt: z.string(),
  invoices: HistoryArraySchema,
});

/**
 * Download every archived invoice (plus metadata) as a portable JSON file.
 */
export function exportHistoryToJson(history: readonly InvoiceHistoryItem[]): void {
  const payload = {
    app: "InvoiceNow",
    kind: "invoice-history-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    invoices: history,
  };
  triggerDownload(
    `invoicenow_backup_${todayStamp()}.json`,
    JSON.stringify(payload, null, 2),
    "application/json",
  );
}

export interface ImportResult {
  /** Validated backup entries ready to merge into the archive. */
  readonly invoices: InvoiceHistoryItem[];
}

/**
 * Parse and Zod-validate a backup produced by {@link exportHistoryToJson}
 * (a bare array of history items is also accepted). Throws on invalid
 * structure; merging into localStorage is the caller's job via the context.
 */
export async function importHistoryFromJson(file: File): Promise<ImportResult> {
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("That file is not valid JSON.");
  }

  const objectResult = BackupFileSchema.safeParse(parsed);
  if (objectResult.success) {
    return { invoices: objectResult.data.invoices };
  }

  const arrayResult = HistoryArraySchema.safeParse(parsed);
  if (arrayResult.success) {
    return { invoices: arrayResult.data };
  }

  throw new Error("The backup structure is not a recognized InvoiceNow export.");
}

// ---------------------------------------------------------------------------
// CSV export
// ---------------------------------------------------------------------------

const CSV_HEADERS = [
  "Invoice Number",
  "Client Name",
  "Issue Date",
  "Due Date",
  "Currency",
  "Subtotal",
  "Tax",
  "Total",
  "Status",
] as const;

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/** Convert archived invoices to an accounting-friendly CSV download. */
export function exportHistoryToCsv(history: readonly InvoiceHistoryItem[]): void {
  const rows: string[] = [CSV_HEADERS.join(",")];

  for (const item of history) {
    const invoice = item.invoiceData;
    const totals = calculateInvoice(invoice);
    const cells = [
      item.invoiceNumber,
      item.clientName,
      invoice.issueDate,
      invoice.dueDate,
      invoice.currency,
      totals.subtotal.toFixed(2),
      totals.taxAmount.toFixed(2),
      totals.total.toFixed(2),
      deriveStatus(invoice.issueDate, invoice.dueDate),
    ];
    rows.push(cells.map(csvEscape).join(","));
  }

  triggerDownload(
    `invoicenow_invoices_${todayStamp()}.csv`,
    `${rows.join("\r\n")}\r\n`,
    "text/csv;charset=utf-8",
  );
}
