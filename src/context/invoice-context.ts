import { createContext } from "react";
import type {
  Client,
  Freelancer,
  Invoice,
  InvoiceItem,
  InvoiceTotals,
  ItemCalculation,
} from "../types/invoice";
import type { InvoiceHistoryItem } from "../types/history";

export interface InvoiceContextValue {
  readonly invoice: Invoice;
  readonly totals: InvoiceTotals;
  readonly itemCalculations: ItemCalculation[];
  readonly history: readonly InvoiceHistoryItem[];
  updateInvoiceField: <K extends keyof Invoice>(field: K, value: Invoice[K]) => void;
  updateSender: (patch: Partial<Freelancer>) => void;
  updateClient: (patch: Partial<Client>) => void;
  addItem: () => void;
  updateItem: (id: string, patch: Partial<Omit<InvoiceItem, "id">>) => void;
  removeItem: (id: string) => void;
  duplicateItem: (id: string) => void;
  reorderItems: (fromIndex: number, toIndex: number) => void;
  loadSample: () => void;
  resetBlank: () => void;
  saveCurrentToHistory: () => void;
  /** Load an archived invoice into the editor; unknown ids are ignored. */
  loadFromHistory: (id: string) => void;
  deleteFromHistory: (id: string) => void;
  /** Clone an archived invoice into the editor and archive the duplicate. */
  duplicateInvoice: (id: string) => void;
  /** Toggle paid / unpaid status for an invoice in history. */
  toggleInvoicePaid: (id: string) => void;
  /** Replace the archive with a validated list (backup restore). */
  restoreHistory: (items: readonly InvoiceHistoryItem[]) => void;
}

export const InvoiceContext = createContext<InvoiceContextValue | null>(null);
