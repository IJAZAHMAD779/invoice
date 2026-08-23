import { CalendarDays, CheckCircle2, Clock, Hash, ReceiptText } from "lucide-react";
import { useInvoice } from "../../hooks/useInvoice";
import { SectionCard } from "./SectionCard";
import { TextField } from "../ui/fields";
import {
  deriveStatus,
  TODAY_ISO,
  type InvoiceStatus,
} from "../../utils/invoiceStatus";
import {
  computeEndOfMonth,
  computeNetDate,
  DATE_PRESETS,
} from "../../utils/datePresets";
import { cn } from "../../utils/cn";

const statusStyles: Record<InvoiceStatus, string> = {
  Draft: "bg-surface-2 text-ink-subtle",
  Issued: "bg-surface-2 text-ink-muted",
  Overdue: "bg-surface-2 text-ink",
};

export function InvoiceMetaSection() {
  const { invoice, updateInvoiceField } = useInvoice();
  const status = deriveStatus(invoice.issueDate, invoice.dueDate);

  const dueInDays = (() => {
    if (invoice.dueDate === "" || status !== "Issued") return null;
    const diffMs = Date.parse(`${invoice.dueDate}T00:00:00`) - Date.parse(`${TODAY_ISO}T00:00:00`);
    return Math.ceil(diffMs / (24 * 60 * 60 * 1000));
  })();

  return (
    <SectionCard
      title="Invoice Details"
      icon={ReceiptText}
      meta={`${invoice.number} · ${invoice.issueDate || "Draft"}`}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TextField
          label="Invoice number"
          id="invoice-number"
          placeholder="INV-2026-0001"
          value={invoice.number}
          spellCheck={false}
          onChange={(event) => updateInvoiceField("number", event.target.value)}
        />
        <TextField
          label="Issue date"
          id="issue-date"
          type="date"
          value={invoice.issueDate}
          onChange={(event) => updateInvoiceField("issueDate", event.target.value)}
        />
        <div>
          <TextField
            label="Due date"
            id="due-date"
            type="date"
            value={invoice.dueDate}
            hint={dueInDays !== null ? `Due in ${dueInDays} day${dueInDays === 1 ? "" : "s"}` : undefined}
            onChange={(event) => updateInvoiceField("dueDate", event.target.value)}
          />
          <div className="mt-1.5 flex flex-wrap items-center gap-1" role="group" aria-label="Due date presets">
            {DATE_PRESETS.map((preset) => {
              const targetDate = "isEndOfMonth" in preset && preset.isEndOfMonth
                ? computeEndOfMonth(invoice.issueDate)
                : computeNetDate(invoice.issueDate, "days" in preset ? preset.days : 0);
              const isActive = invoice.dueDate === targetDate;

              return (
                <button
                  key={preset.label}
                  type="button"
                  title={preset.title}
                  onClick={() => updateInvoiceField("dueDate", targetDate)}
                  className={cn(
                    "rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors outline-none",
                    isActive
                      ? "bg-primary text-white"
                      : "bg-surface-2 text-ink-subtle hover:bg-surface-3 hover:text-ink",
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium tracking-[0.3px] text-ink-subtle uppercase">
            Payment Status
          </span>
          <div className="flex h-9.5 flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const next = !invoice.isPaid;
                updateInvoiceField("isPaid", next);
                updateInvoiceField("paidAt", next ? new Date().toISOString() : undefined);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer outline-none",
                invoice.isPaid
                  ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30"
                  : "bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 border border-amber-500/30",
              )}
              title="Click to toggle Paid / Unpaid status"
            >
              {invoice.isPaid ? (
                <>
                  <CheckCircle2 size={12} strokeWidth={2.5} />
                  <span>Paid</span>
                </>
              ) : (
                <>
                  <Clock size={12} strokeWidth={2} />
                  <span>Unpaid</span>
                </>
              )}
            </button>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${statusStyles[status]}`}
            >
              <Hash size={10} strokeWidth={2.5} aria-hidden="true" />
              {status}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-4 hidden items-center gap-1.5 text-xs text-ink-tertiary sm:flex">
        <CalendarDays size={13} strokeWidth={1.75} aria-hidden="true" />
        Dates follow your local timezone; leave the due date empty for a flexible draft.
      </p>
    </SectionCard>
  );
}
