import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  SAMPLE_INVOICE,
  createBlankInvoice,
  createBlankItem,
  createItemId,
} from "../data/initialInvoice";
import { InvoiceSchema } from "../types/invoice";
import type { Invoice, InvoiceItem } from "../types/invoice";
import type { InvoiceHistoryItem } from "../types/history";
import { InvoiceContext, type InvoiceContextValue } from "./invoice-context";
import {
  createHistoryEntry,
  readHistory,
  upsertHistoryEntry,
  writeHistory,
} from "../utils/historyStorage";
import { calculateInvoice, calculateItems } from "../utils/calculations";
import { nextInvoiceNumber } from "../utils/invoiceNumber";

// ---------------------------------------------------------------------------
// Draft persistence (key: invoicenow_draft)
// ---------------------------------------------------------------------------

const STORAGE_KEY = "invoicenow_draft";
const DEBOUNCE_MS = 400;

/** Corrupt or unreadable storage degrades gracefully to the sample document. */
function readStoredDraft(): Invoice | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    const result = InvoiceSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

/** Quota errors / private-mode denials are swallowed; the app stays usable. */
function writeStoredDraft(invoice: Invoice): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(invoice));
  } catch {
    /* draft remains memory-only */
  }
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function InvoiceProvider({ children }: { children: ReactNode }) {
  const [invoice, setInvoice] = useState<Invoice>(
    () => readStoredDraft() ?? createBlankInvoice("INV-0001"),
  );
  const [history, setHistory] = useState<readonly InvoiceHistoryItem[]>(() =>
    readHistory(),
  );

  const invoiceRef = useRef(invoice);

  useEffect(() => {
    invoiceRef.current = invoice;
  }, [invoice]);

  useEffect(() => {
    const timer = window.setTimeout(() => writeStoredDraft(invoiceRef.current), DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [invoice]);

  useEffect(() => {
    const flush = () => writeStoredDraft(invoiceRef.current);
    window.addEventListener("beforeunload", flush);
    return () => {
      window.removeEventListener("beforeunload", flush);
      flush();
    };
  }, []);

  useEffect(() => {
    writeHistory(history);
  }, [history]);

  const value = useMemo<InvoiceContextValue>(() => ({
    invoice,
    totals: calculateInvoice(invoice),
    itemCalculations: calculateItems(invoice.items),
    history,

    updateInvoiceField: (field, val) =>
      setInvoice((prev) => Object.assign({ ...prev }, { [field]: val })),
    updateSender: (patch) =>
      setInvoice((prev) => ({ ...prev, freelancer: { ...prev.freelancer, ...patch } })),
    updateClient: (patch) =>
      setInvoice((prev) => ({ ...prev, client: { ...prev.client, ...patch } })),
    addItem: () =>
      setInvoice((prev) => ({ ...prev, items: [...prev.items, createBlankItem()] })),
    updateItem: (id, patch) =>
      setInvoice((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      })),
    removeItem: (id) =>
      setInvoice((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.id !== id),
      })),
    duplicateItem: (id) =>
      setInvoice((prev) => {
        const index = prev.items.findIndex((item) => item.id === id);
        if (index === -1) return prev;
        const target = prev.items[index];
        const clone: InvoiceItem = {
          ...target,
          id: createItemId(),
          description: target.description ? `${target.description} (Copy)` : "",
        };
        const nextItems = [...prev.items];
        nextItems.splice(index + 1, 0, clone);
        return { ...prev, items: nextItems };
      }),
    reorderItems: (fromIndex, toIndex) =>
      setInvoice((prev) => {
        if (
          fromIndex === toIndex ||
          !Number.isInteger(fromIndex) ||
          !Number.isInteger(toIndex) ||
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= prev.items.length ||
          toIndex >= prev.items.length
        ) {
          return prev;
        }
        const items = [...prev.items];
        const [moved] = items.splice(fromIndex, 1);
        items.splice(toIndex, 0, moved);
        return { ...prev, items };
      }),
    loadSample: () => setInvoice(structuredClone(SAMPLE_INVOICE)),
    resetBlank: () =>
      setInvoice((prev) => createBlankInvoice(nextInvoiceNumber(prev.number))),

    saveCurrentToHistory: () =>
      setHistory((prev) => upsertHistoryEntry(prev, createHistoryEntry(invoiceRef.current))),
    loadFromHistory: (id) => {
      const entry = history.find((item) => item.id === id);
      if (!entry) return;
      setInvoice(structuredClone(entry.invoiceData));
    },
    deleteFromHistory: (id) =>
      setHistory((prev) => prev.filter((item) => item.id !== id)),
    duplicateInvoice: (id) => {
      const entry = history.find((item) => item.id === id);
      if (!entry) return;
      const copy: Invoice = {
        ...structuredClone(entry.invoiceData),
        id: createItemId(),
        number: nextInvoiceNumber(entry.invoiceNumber),
        items: entry.invoiceData.items.map((item) => ({
          ...item,
          id: createItemId(),
        })),
      };
      setInvoice(copy);
      setHistory((prev) => upsertHistoryEntry(prev, createHistoryEntry(copy)));
    },
    toggleInvoicePaid: (id) => {
      setHistory((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextPaid = !item.invoiceData.isPaid;
          const updatedInvoiceData: Invoice = {
            ...item.invoiceData,
            isPaid: nextPaid,
            paidAt: nextPaid ? new Date().toISOString() : undefined,
          };
          return {
            ...item,
            invoiceData: updatedInvoiceData,
          };
        }),
      );
      if (invoiceRef.current.id === id) {
        const nextPaid = !invoiceRef.current.isPaid;
        setInvoice((prev) => ({
          ...prev,
          isPaid: nextPaid,
          paidAt: nextPaid ? new Date().toISOString() : undefined,
        }));
      }
    },
    restoreHistory: (items) =>
      setHistory(
        [...items]
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
          .slice(0, 50),
      ),
  }), [invoice, history]);

  return <InvoiceContext.Provider value={value}>{children}</InvoiceContext.Provider>;
}
