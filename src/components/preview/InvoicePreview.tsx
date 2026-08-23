import { useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Download, FileText, LoaderCircle, Maximize2, X } from "lucide-react";
import { useInvoice } from "../../hooks/useInvoice";
import { Button } from "../ui/Button";
import { TemplatePicker } from "../editor/TemplatePicker";
import { modKeyLabel } from "../../utils/env";
import {
  ClassicTemplate,
} from "./ClassicTemplate";
import {
  MinimalTemplate,
} from "./MinimalTemplate";
import {
  ModernTemplate,
} from "./ModernTemplate";
import {
  ExecutiveTemplate,
} from "./ExecutiveTemplate";
import {
  EditorialTemplate,
} from "./EditorialTemplate";
import {
  TechTemplate,
} from "./TechTemplate";
import {
  SplitTemplate,
} from "./SplitTemplate";
import {
  CompactTemplate,
} from "./CompactTemplate";
import type { PreviewTemplateComponent } from "./template-shared";
import { cn } from "../../utils/cn";

const TEMPLATES: Readonly<Record<string, PreviewTemplateComponent>> = {
  modern: ModernTemplate,
  minimal: MinimalTemplate,
  classic: ClassicTemplate,
  executive: ExecutiveTemplate,
  editorial: EditorialTemplate,
  tech: TechTemplate,
  split: SplitTemplate,
  compact: CompactTemplate,
};

interface InvoicePreviewProps {
  paperRef: RefObject<HTMLDivElement | null>;
  exporting: boolean;
  onExportPdf: () => void;
}

export function InvoicePreview({ paperRef, exporting, onExportPdf }: InvoicePreviewProps) {
  const { invoice, totals, itemCalculations } = useInvoice();
  const accent = invoice.template.accentColor;
  const isMono = invoice.template.fontFamily === "mono";
  const Template = TEMPLATES[invoice.template.layout] ?? ModernTemplate;

  const [zoomLevel, setZoomLevel] = useState<"fit" | "75" | "100">("fit");
  const [fullscreen, setFullscreen] = useState(false);

  // Dynamic estimated page count based on items count & layout density
  const estimatedPages = (() => {
    const isCompact = invoice.template.layout === "compact";
    const threshold = isCompact ? 12 : 7;
    return invoice.items.length > threshold ? Math.ceil((invoice.items.length - threshold) / 10) + 1 : 1;
  })();

  const zoomStyle = (() => {
    if (zoomLevel === "75") return { transform: "scale(0.75)", transformOrigin: "top center" };
    if (zoomLevel === "100") return { maxWidth: "794px" };
    return {};
  })();

  return (
    <div className="print-area flex flex-col h-full">
      <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="relative flex size-2" aria-hidden="true">
            <span
              className="absolute inline-flex size-full animate-ping rounded-full opacity-60"
              style={{ backgroundColor: accent }}
            />
            <span
              className="relative inline-flex size-2 rounded-full"
              style={{ backgroundColor: accent }}
            />
          </span>
          <p className="text-xs font-medium tracking-[0.4px] text-ink-subtle uppercase">
            Live preview
          </p>
          <TemplatePicker size="sm" align="left" className="shrink-0" />
          <span
            title="Estimated print page count for this document"
            className="hidden sm:inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] text-ink-tertiary"
          >
            <FileText size={10} aria-hidden="true" />
            {estimatedPages === 1 ? "1 Page (A4)" : `${estimatedPages} Pages`}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Zoom Controls */}
          <div className="hidden sm:flex items-center rounded-lg bg-canvas p-0.5 ring-1 ring-hairline" role="group" aria-label="Preview zoom">
            <button
              type="button"
              onClick={() => setZoomLevel("fit")}
              aria-pressed={zoomLevel === "fit"}
              className={cn(
                "rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors outline-none",
                zoomLevel === "fit" ? "bg-surface-2 text-ink" : "text-ink-tertiary hover:text-ink-subtle",
              )}
            >
              Fit
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel("100")}
              aria-pressed={zoomLevel === "100"}
              className={cn(
                "rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors outline-none",
                zoomLevel === "100" ? "bg-surface-2 text-ink" : "text-ink-tertiary hover:text-ink-subtle",
              )}
            >
              100%
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFullscreen(true)}
            aria-label="Full screen preview"
            title="Open full screen preview"
            className="flex size-8 items-center justify-center rounded-lg border border-hairline text-ink-subtle transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <Maximize2 size={13} strokeWidth={1.75} aria-hidden="true" />
          </button>

          <Button
            variant="primary"
            size="sm"
            onClick={onExportPdf}
            disabled={exporting}
            title={`Save as PDF (${modKeyLabel()} + S or ${modKeyLabel()} + Enter)`}
          >
            {exporting ? (
              <LoaderCircle size={15} strokeWidth={2} className="animate-spin" aria-hidden="true" />
            ) : (
              <Download size={15} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{exporting ? "Rendering…" : "Download PDF"}</span>
          </Button>
        </div>
      </div>

      <div
        ref={paperRef}
        role="document"
        aria-label={`Invoice ${invoice.number} preview`}
        style={{ ...zoomStyle, fontFamily: isMono ? "var(--font-mono)" : undefined }}
        className={cn(
          "invoice-paper mx-auto aspect-210/297 w-full max-w-198.5 rounded-sm bg-white p-6 text-slate-900 shadow-2xl transition-transform duration-150 md:p-8 sm:p-10",
          isMono && "font-mono text-[13px]",
        )}
      >
        <Template invoice={invoice} totals={totals} itemCalculations={itemCalculations} />
      </div>

      {/* Fullscreen Preview Modal */}
      {fullscreen && typeof document !== "undefined"
        ? createPortal(
          <div
            className="fixed inset-0 z-100 flex flex-col bg-black/85 backdrop-blur-md p-4 sm:p-6 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Fullscreen invoice preview"
          >
            <div className="mx-auto flex w-full max-w-4xl items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2 text-white">
                <span className="font-mono text-sm font-bold">INV #{invoice.number}</span>
                <TemplatePicker size="sm" align="left" />
              </div>
              <div className="flex items-center gap-2">
                <Button variant="primary" size="sm" onClick={onExportPdf} disabled={exporting}>
                  <Download size={14} strokeWidth={2} aria-hidden="true" />
                  Download PDF
                </Button>
                <button
                  type="button"
                  onClick={() => setFullscreen(false)}
                  aria-label="Close fullscreen"
                  className="flex size-8 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
                >
                  <X size={16} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="my-auto py-6">
              <div className="mx-auto aspect-210/297 w-full max-w-3xl rounded bg-white p-8 md:p-12 text-slate-900 shadow-2xl">
                <Template invoice={invoice} totals={totals} itemCalculations={itemCalculations} />
              </div>
            </div>
          </div>,
          document.body,
        )
        : null}
    </div>
  );
}
