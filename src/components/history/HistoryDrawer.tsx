import { useEffect, useMemo, useRef, useState } from "react";
import {
  Archive,
  BarChart3,
  CheckCircle2,
  Clock,
  CopyPlus,
  FileDown,
  FileJson,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useInvoice } from "../../hooks/useInvoice";
import { Button } from "../ui/Button";
import { ConfirmDialog } from "../modals/ConfirmDialog";
import { InvoiceDashboardView } from "./InvoiceDashboardView";
import { formatRelativeTime } from "../../utils/time";
import { computeDashboardMetrics } from "../../utils/dashboardAnalytics";
import {
  exportHistoryToCsv,
  exportHistoryToJson,
  importHistoryFromJson,
} from "../../utils/portability";
import { cn } from "../../utils/cn";

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
}

type DrawerView = "list" | "dashboard";
type StatusFilter = "all" | "paid" | "unpaid";

export function HistoryDrawer({ open, onClose }: HistoryDrawerProps) {
  const {
    history,
    loadFromHistory,
    deleteFromHistory,
    duplicateInvoice,
    toggleInvoicePaid,
    restoreHistory,
  } = useInvoice();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<DrawerView>("list");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    readonly id: string;
    readonly invoiceNumber: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const metrics = useMemo(() => computeDashboardMetrics(history), [history]);

  const sorted = useMemo(
    () => [...history].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [history],
  );

  const filteredInvoices = useMemo(() => {
    return sorted.filter((item) => {
      const isPaid = Boolean(item.invoiceData.isPaid);
      if (statusFilter === "paid" && !isPaid) return false;
      if (statusFilter === "unpaid" && isPaid) return false;

      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const matchNum = item.invoiceNumber.toLowerCase().includes(q);
        const matchClient = (item.clientName || "").toLowerCase().includes(q);
        if (!matchNum && !matchClient) return false;
      }

      return true;
    });
  }, [sorted, statusFilter, searchQuery]);

  if (!open) return null;

  const handleLoad = (id: string) => {
    loadFromHistory(id);
    onClose();
  };

  const handleRestoreFile = async (file: File) => {
    setRestoreError(null);
    try {
      const result = await importHistoryFromJson(file);
      restoreHistory(result.invoices);
    } catch (error) {
      setRestoreError(error instanceof Error ? error.message : "Restore failed.");
    }
  };

  return (
    <div className="fixed inset-0 z-75" role="presentation">
      <button
        type="button"
        aria-label="Close invoice history"
        onClick={onClose}
        tabIndex={-1}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm outline-none cursor-pointer"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Invoice history and dashboard"
        className="animate-drawer-in absolute top-0 right-0 flex h-full w-full max-w-lg flex-col border-l border-hairline-strong bg-canvas shadow-[0_0_64px_rgba(0,0,0,0.6)]"
      >
        {/* Header with Navigation Tabs */}
        <header className="flex shrink-0 items-center justify-between border-b border-hairline px-4 py-3 sm:px-5">
          <div className="flex items-center gap-1 rounded-lg bg-surface-2 p-0.5 border border-hairline">
            <button
              type="button"
              onClick={() => setActiveTab("list")}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors outline-none cursor-pointer",
                activeTab === "list"
                  ? "bg-surface-1 text-ink shadow-xs"
                  : "text-ink-tertiary hover:text-ink-subtle",
              )}
            >
              <Archive size={13} strokeWidth={2} />
              <span>Invoices</span>
              {sorted.length > 0 ? (
                <span className="rounded-full bg-surface-3 px-1.5 py-0.2 text-[10px] text-ink-muted">
                  {sorted.length}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("dashboard")}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors outline-none cursor-pointer",
                activeTab === "dashboard"
                  ? "bg-surface-1 text-primary-hover shadow-xs"
                  : "text-ink-tertiary hover:text-ink-subtle",
              )}
            >
              <BarChart3 size={13} strokeWidth={2} />
              <span>Dashboard</span>
            </button>
          </div>

          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-8 shrink-0 items-center justify-center rounded-md text-ink-subtle outline-none transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60 cursor-pointer"
          >
            <X size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </header>

        {/* View Switcher: Dashboard View vs Invoices List View */}
        {activeTab === "dashboard" ? (
          <InvoiceDashboardView
            history={sorted}
            onTogglePaid={toggleInvoicePaid}
            onLoadInvoice={handleLoad}
            onSwitchToList={() => setActiveTab("list")}
          />
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Search & Filter Pills Bar */}
            <div className="border-b border-hairline px-4 py-2.5 space-y-2 bg-surface-1/40">
              <div className="relative">
                <Search
                  size={13}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-tertiary pointer-events-none"
                />
                <input
                  type="text"
                  placeholder="Filter by invoice # or client..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-md bg-surface-1 border border-hairline py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-tertiary outline-none focus:border-primary-focus"
                />
              </div>

              {/* Status Filter Buttons */}
              <div className="flex items-center gap-1 text-[11px]" role="group" aria-label="Filter by payment status">
                <button
                  type="button"
                  onClick={() => setStatusFilter("all")}
                  className={cn(
                    "rounded-md px-2.5 py-0.75 font-medium transition-colors cursor-pointer",
                    statusFilter === "all"
                      ? "bg-surface-2 text-ink border border-hairline font-semibold"
                      : "text-ink-tertiary hover:text-ink-subtle",
                  )}
                >
                  All ({sorted.length})
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter("paid")}
                  className={cn(
                    "flex items-center gap-1 rounded-md px-2.5 py-0.75 font-medium transition-colors cursor-pointer",
                    statusFilter === "paid"
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-semibold"
                      : "text-ink-tertiary hover:text-emerald-400",
                  )}
                >
                  <CheckCircle2 size={11} strokeWidth={2} />
                  <span>Paid ({metrics.paidCount})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter("unpaid")}
                  className={cn(
                    "flex items-center gap-1 rounded-md px-2.5 py-0.75 font-medium transition-colors cursor-pointer",
                    statusFilter === "unpaid"
                      ? "bg-amber-500/15 text-amber-400 border border-amber-500/30 font-semibold"
                      : "text-ink-tertiary hover:text-amber-400",
                  )}
                >
                  <Clock size={11} strokeWidth={2} />
                  <span>Unpaid ({metrics.unpaidCount})</span>
                </button>
              </div>
            </div>

            {/* List Body */}
            {filteredInvoices.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
                <span className="flex size-12 items-center justify-center rounded-xl border border-dashed border-hairline-tertiary text-ink-tertiary">
                  <Archive size={20} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <p className="text-sm font-medium text-ink-muted">
                  {sorted.length === 0 ? "No saved invoices yet" : "No matching invoices found"}
                </p>
                <p className="max-w-60 text-xs leading-relaxed text-ink-subtle">
                  {sorted.length === 0
                    ? "Download a PDF and it will be archived here automatically."
                    : "Try adjusting your search or status filter."}
                </p>
              </div>
            ) : (
              <ul className="flex-1 divide-y divide-hairline overflow-y-auto px-2 py-2">
                {filteredInvoices.map((item) => {
                  const isPaid = Boolean(item.invoiceData.isPaid);
                  return (
                    <li
                      key={item.id}
                      className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-surface-1"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-mono text-xs font-bold text-ink">
                            {item.invoiceNumber}
                          </p>
                          {/* Interactive 1-click status badge */}
                          <button
                            type="button"
                            onClick={() => toggleInvoicePaid(item.id)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition-all cursor-pointer",
                              isPaid
                                ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30"
                                : "bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 border border-amber-500/30",
                            )}
                            title={`Click to switch to ${isPaid ? "Unpaid" : "Paid"}`}
                          >
                            {isPaid ? (
                              <>
                                <CheckCircle2 size={10} strokeWidth={2.5} />
                                <span>Paid</span>
                              </>
                            ) : (
                              <>
                                <Clock size={10} strokeWidth={2} />
                                <span>Unpaid</span>
                              </>
                            )}
                          </button>
                        </div>

                        <p className="truncate text-xs text-ink-subtle mt-0.5">
                          {item.clientName || "No client set"}
                        </p>

                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] text-ink-subtle">
                            {formatRelativeTime(item.updatedAt)}
                          </span>
                          <span className="rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[10px] text-ink-muted tabular-nums font-semibold">
                            {item.totalFormatted}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleLoad(item.id)}
                          title="Load into the editor"
                          className="h-7 px-2 text-xs"
                        >
                          Load
                        </Button>
                        <button
                          type="button"
                          aria-label={`Duplicate ${item.invoiceNumber}`}
                          title="Duplicate invoice"
                          onClick={() => {
                            duplicateInvoice(item.id);
                            onClose();
                          }}
                          className="flex size-7 items-center justify-center rounded-md text-ink-subtle outline-none transition-colors hover:bg-surface-2 hover:text-ink cursor-pointer"
                        >
                          <CopyPlus size={14} strokeWidth={1.75} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${item.invoiceNumber}`}
                          title="Delete invoice"
                          onClick={() =>
                            setDeleteTarget({ id: item.id, invoiceNumber: item.invoiceNumber })
                          }
                          className="flex size-7 items-center justify-center rounded-md text-ink-subtle outline-none transition-colors hover:bg-surface-2 hover:text-[#eb5757] cursor-pointer"
                        >
                          <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* Footer with Backup & Export Tools */}
        <footer className="shrink-0 border-t border-hairline px-4 py-3 bg-surface-1/30">
          <div className="flex flex-wrap items-center justify-between gap-1.5" role="group" aria-label="Archive data tools">
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => exportHistoryToCsv(history)}
                disabled={sorted.length === 0}
                className="text-xs h-7"
              >
                <FileDown size={13} strokeWidth={1.75} aria-hidden="true" />
                CSV
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => exportHistoryToJson(history)}
                disabled={sorted.length === 0}
                className="text-xs h-7"
              >
                <FileJson size={13} strokeWidth={1.75} aria-hidden="true" />
                Backup (JSON)
              </Button>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="text-xs h-7"
            >
              <Upload size={13} strokeWidth={1.75} aria-hidden="true" />
              Restore
            </Button>
          </div>

          {restoreError ? (
            <p className="mt-2 text-xs text-[#eb5757]">{restoreError}</p>
          ) : null}

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void handleRestoreFile(file);
            }}
            className="hidden"
          />
        </footer>
      </aside>

      {deleteTarget ? (
        <ConfirmDialog
          open
          title="Delete saved invoice?"
          description={`Are you sure you want to delete invoice ${deleteTarget.invoiceNumber}? This action cannot be undone.`}
          confirmLabel="Delete Invoice"
          onConfirm={() => {
            deleteFromHistory(deleteTarget.id);
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      ) : null}
    </div>
  );
}
