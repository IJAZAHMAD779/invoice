import { CheckCircle2, Clock, DollarSign, Calendar, TrendingUp, ArrowUpRight } from "lucide-react";
import type { InvoiceHistoryItem } from "../../types/history";
import { computeDashboardMetrics } from "../../utils/dashboardAnalytics";
import { formatMoney } from "../../utils/format";
import { formatRelativeTime } from "../../utils/time";
import { cn } from "../../utils/cn";

interface InvoiceDashboardViewProps {
  history: readonly InvoiceHistoryItem[];
  onTogglePaid: (id: string) => void;
  onLoadInvoice: (id: string) => void;
  onSwitchToList: () => void;
}

export function InvoiceDashboardView({
  history,
  onTogglePaid,
  onLoadInvoice,
  onSwitchToList,
}: InvoiceDashboardViewProps) {
  const metrics = computeDashboardMetrics(history);
  const currency = metrics.primaryCurrency;

  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Total Invoiced */}
        <div className="rounded-xl border border-hairline bg-surface-1 p-3 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-ink-tertiary">
              Total Invoiced
            </span>
            <div className="flex size-6 items-center justify-center rounded-md bg-surface-2 text-ink-subtle">
              <DollarSign size={13} strokeWidth={2} />
            </div>
          </div>
          <p className="font-mono text-lg font-bold text-ink mt-1">
            {formatMoney(metrics.totalInvoicedAmount, currency)}
          </p>
          <p className="text-[11px] text-ink-tertiary mt-0.5">
            {metrics.totalInvoicedCount} {metrics.totalInvoicedCount === 1 ? "invoice" : "invoices"} generated
          </p>
        </div>

        {/* This Month */}
        <div className="rounded-xl border border-hairline bg-surface-1 p-3 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-ink-tertiary">
              This Month
            </span>
            <div className="flex size-6 items-center justify-center rounded-md bg-surface-2 text-ink-subtle">
              <Calendar size={13} strokeWidth={2} />
            </div>
          </div>
          <p className="font-mono text-lg font-bold text-ink mt-1">
            {formatMoney(metrics.thisMonthAmount, currency)}
          </p>
          <p className="text-[11px] text-ink-tertiary mt-0.5">
            {metrics.thisMonthCount} {metrics.thisMonthCount === 1 ? "invoice" : "invoices"} this month
          </p>
        </div>

        {/* Paid Revenue */}
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-500">
              Paid Revenue
            </span>
            <div className="flex size-6 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 size={13} strokeWidth={2} />
            </div>
          </div>
          <p className="font-mono text-lg font-bold text-emerald-400 mt-1">
            {formatMoney(metrics.paidAmount, currency)}
          </p>
          <p className="text-[11px] text-emerald-500/80 mt-0.5">
            {metrics.paidCount} {metrics.paidCount === 1 ? "invoice" : "invoices"} settled
          </p>
        </div>

        {/* Outstanding / Pending */}
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-amber-500">
              Outstanding
            </span>
            <div className="flex size-6 items-center justify-center rounded-md bg-amber-500/10 text-amber-400">
              <Clock size={13} strokeWidth={2} />
            </div>
          </div>
          <p className="font-mono text-lg font-bold text-amber-400 mt-1">
            {formatMoney(metrics.unpaidAmount, currency)}
          </p>
          <p className="text-[11px] text-amber-500/80 mt-0.5">
            {metrics.unpaidCount} pending payment
          </p>
        </div>
      </div>

      {/* Cash Collection Progress Bar */}
      <div className="rounded-xl border border-hairline bg-surface-1 p-3.5 shadow-xs space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-ink flex items-center gap-1.5">
            <TrendingUp size={13} className="text-primary-hover" />
            Collection Rate
          </span>
          <span className="font-mono font-bold text-ink">
            {metrics.paidRatioPercentage}%
          </span>
        </div>

        {/* Multi-segment visual bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2 flex">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${metrics.paidRatioPercentage}%` }}
            title={`Paid: ${metrics.paidRatioPercentage}%`}
          />
          <div
            className="h-full bg-amber-500/80 transition-all duration-300"
            style={{ width: `${100 - metrics.paidRatioPercentage}%` }}
            title={`Pending: ${100 - metrics.paidRatioPercentage}%`}
          />
        </div>

        <div className="flex items-center justify-between pt-1 text-[10.5px] text-ink-tertiary">
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-emerald-500" />
            <span>Paid ({metrics.paidCount})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-amber-500" />
            <span>Pending ({metrics.unpaidCount})</span>
          </div>
        </div>
      </div>

      {/* Quick Status Action List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold text-ink">Quick Status Management</span>
          <button
            type="button"
            onClick={onSwitchToList}
            className="text-[11px] text-primary-hover hover:underline flex items-center gap-0.5 cursor-pointer"
          >
            View all invoices <ArrowUpRight size={11} />
          </button>
        </div>

        {history.length === 0 ? (
          <p className="rounded-lg border border-hairline bg-surface-1 p-4 text-center text-xs text-ink-tertiary">
            No invoices available yet. Generate an invoice to see real-time metrics.
          </p>
        ) : (
          <div className="divide-y divide-hairline rounded-xl border border-hairline bg-surface-1 overflow-hidden">
            {history.slice(0, 5).map((item) => {
              const isPaid = Boolean(item.invoiceData.isPaid);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3 transition-colors hover:bg-surface-2/60"
                >
                  <div
                    onClick={() => onLoadInvoice(item.id)}
                    className="min-w-0 flex-1 cursor-pointer group"
                    title="Click to load into editor"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-ink truncate group-hover:text-primary-hover transition-colors">
                        {item.invoiceNumber}
                      </span>
                      <span className="font-mono text-xs text-ink-muted">
                        {item.totalFormatted}
                      </span>
                    </div>
                    <p className="text-[11px] text-ink-subtle truncate mt-0.5">
                      {item.clientName || "No client"} · {formatRelativeTime(item.updatedAt)}
                    </p>
                  </div>

                  {/* Status Toggle Pill Button */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTogglePaid(item.id)}
                      className={cn(
                        "flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer outline-none",
                        "focus-visible:ring-2 focus-visible:ring-primary-focus",
                        isPaid
                          ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 border border-amber-500/30",
                      )}
                      title={`Click to mark as ${isPaid ? "Unpaid" : "Paid"}`}
                    >
                      {isPaid ? (
                        <>
                          <CheckCircle2 size={11} strokeWidth={2.5} />
                          <span>Paid</span>
                        </>
                      ) : (
                        <>
                          <Clock size={11} strokeWidth={2} />
                          <span>Unpaid</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
