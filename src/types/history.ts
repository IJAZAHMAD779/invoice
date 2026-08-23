import { z } from "zod";
import type { Invoice } from "./invoice";
import { InvoiceSchema } from "./invoice";

export interface InvoiceHistoryItem {
  readonly id: string;
  readonly invoiceNumber: string;
  readonly clientName: string;
  readonly totalFormatted: string;
  /** ISO timestamp of the last archive/update. */
  readonly updatedAt: string;
  readonly invoiceData: Invoice;
}

export const InvoiceHistoryItemSchema = z.object({
  id: z.string().min(1),
  invoiceNumber: z.string(),
  clientName: z.string(),
  totalFormatted: z.string(),
  updatedAt: z.string(),
  invoiceData: InvoiceSchema,
});

export const HistoryArraySchema = z.array(InvoiceHistoryItemSchema);
