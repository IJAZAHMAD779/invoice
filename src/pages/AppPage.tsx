import { useEffect, useMemo, useRef, useState } from "react";
import { Eye, PencilLine } from "lucide-react";
import { InvoiceProvider } from "../context/InvoiceContext";
import { useInvoice } from "../hooks/useInvoice";
import { Navbar } from "../components/editor/Navbar";
import { InvoiceMetaSection } from "../components/editor/InvoiceMetaSection";
import { SenderClientSection } from "../components/editor/SenderClientSection";
import { LineItemsTable } from "../components/editor/LineItemsTable";
import { SummaryNotesSection } from "../components/editor/SummaryNotesSection";
import { InvoicePreview } from "../components/preview/InvoicePreview";
import { HistoryDrawer } from "../components/history/HistoryDrawer";
import { StartPromptModal } from "../components/modals/StartPromptModal";
import { FooterCommands } from "../components/editor/FooterCommands";
import { usePdfExport } from "../hooks/usePdfExport";
import { useToast } from "../hooks/useToast";
import { validateForExport } from "../utils/validation";
import { pdfFileName } from "../utils/format";
import { FOCUS_TEMPLATE_EVENT } from "../utils/events";
import { cn } from "../utils/cn";

type MobileView = "editor" | "preview";

const DRAFT_STORAGE_KEY = "invoicenow_draft";
const START_PROMPT_DISMISS_KEY = "invoicenow_start_prompt_dismissed";

/**
 * Show the start dialog only on a genuinely fresh session: no persisted
 * draft exists and the user has not dismissed the prompt in this tab.
 */
function shouldShowStartPrompt(): boolean {
  try {
    if (window.sessionStorage.getItem(START_PROMPT_DISMISS_KEY) !== null) return false;
    return window.localStorage.getItem(DRAFT_STORAGE_KEY) === null;
  } catch {
    return false;
  }
}

function dismissStartPrompt(): void {
  try {
    window.sessionStorage.setItem(START_PROMPT_DISMISS_KEY, "1");
  } catch {
    /* session-only flag is best-effort */
  }
}

const MOBILE_TABS: ReadonlyArray<{
  id: MobileView;
  label: string;
  icon: typeof Eye;
  controls: string;
}> = [
    { id: "editor", label: "Editor", icon: PencilLine, controls: "editor-panel" },
    { id: "preview", label: "Live Preview", icon: Eye, controls: "preview-panel" },
  ];

function Workspace() {
  const { invoice, saveCurrentToHistory, loadSample, resetBlank } = useInvoice();
  const toast = useToast();
  const paperRef = useRef<HTMLDivElement>(null);
  const { exporting, exportPdf } = usePdfExport(paperRef);
  const [mobileView, setMobileView] = useState<MobileView>("editor");
  const [exportAttempted, setExportAttempted] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [startPromptOpen, setStartPromptOpen] = useState(shouldShowStartPrompt);

  const closeStartPrompt = () => {
    dismissStartPrompt();
    setStartPromptOpen(false);
  };

  const issues = useMemo(() => validateForExport(invoice), [invoice]);

  const handleExportPdf = async () => {
    if (exporting) return;
    const current = validateForExport(invoice);
    if (current.length > 0) {
      setExportAttempted(true);
      setMobileView("editor");
      document
        .getElementById("editor-panel")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      toast.push({
        variant: "error",
        title: "Cannot export yet",
        description: current.map((issue) => issue.message).join(" "),
      });
      return;
    }

    setExportAttempted(false);
    try {
      await exportPdf(invoice.number);
      if (paperRef.current) {
        saveCurrentToHistory();
        toast.push({
          variant: "success",
          title: "PDF saved",
          description: `${pdfFileName(invoice.number)} is downloading.`,
        });
      }
    } catch {
      /* fallback already handled inside the hook */
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingContext =
        target !== null &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();

      if (mod && (key === "s" || key === "enter")) {
        event.preventDefault();
        void handleExportPdf();
        return;
      }
      if (mod && key === "k") {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent(FOCUS_TEMPLATE_EVENT));
        return;
      }
      if (mod && key === "h") {
        event.preventDefault();
        setHistoryOpen((prev) => !prev);
        return;
      }
      if (!mod && event.key === "/" && !isTypingContext) {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent(FOCUS_TEMPLATE_EVENT));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const senderIssue = exportAttempted
    ? issues.find((issue) => issue.scope === "sender")?.message
    : undefined;
  const clientIssue = exportAttempted
    ? issues.find((issue) => issue.scope === "client")?.message
    : undefined;
  const itemsIssue = exportAttempted
    ? issues.find((issue) => issue.scope === "items")?.message
    : undefined;

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar
        exporting={exporting}
        onExportPdf={() => void handleExportPdf()}
        onToggleHistory={() => setHistoryOpen((prev) => !prev)}
      />

      <div className="no-print sticky top-14 z-30 border-b border-hairline bg-canvas/90 backdrop-blur lg:hidden">
        <div
          role="tablist"
          aria-label="Workspace view"
          className="mx-auto flex max-w-375 items-center gap-1 px-4 py-2 sm:px-6"
        >
          {MOBILE_TABS.map((tab) => {
            const selected = mobileView === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={tab.controls}
                onClick={() => setMobileView(tab.id)}
                className={cn(
                  "flex h-9 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors outline-none sm:flex-none sm:px-5",
                  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60",
                  selected
                    ? "bg-surface-2 text-ink ring-1 ring-hairline-strong"
                    : "text-ink-subtle hover:bg-surface-1 hover:text-ink-muted",
                )}
              >
                <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <main className="print-workspace mx-auto w-full max-w-[1550px] px-4 py-6 sm:px-6 sm:py-8 space-y-6">
        {/* Top Row: Meta + Sender & Client cards on Left, Live Preview on Right */}
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          {/* Top Left: Meta & Sender/Client Cards */}
          <section
            id="editor-panel-top"
            aria-label="Invoice sender and client"
            className={cn(
              "no-print min-w-0 flex flex-col gap-4 lg:col-span-6 xl:col-span-7",
              mobileView === "preview" ? "hidden lg:flex" : "flex",
            )}
          >
            <InvoiceMetaSection />
            <SenderClientSection senderError={senderIssue} clientError={clientIssue} />
          </section>

          {/* Top Right: Live Preview Stretched to Match Client/Sender */}
          <aside
            id="preview-panel"
            aria-label="Live invoice preview"
            className={cn(
              "min-w-0 print-area lg:col-span-6 xl:col-span-5 flex flex-col",
              mobileView === "editor" ? "hidden lg:flex" : "flex",
            )}
          >
            <div className="print-area rounded-xl bg-surface-1 p-3 ring-1 ring-hairline flex-1 flex flex-col justify-between overflow-y-auto max-h-160 lg:max-h-none">
              <InvoicePreview
                paperRef={paperRef}
                exporting={exporting}
                onExportPdf={() => void handleExportPdf()}
              />
            </div>
          </aside>
        </div>

        {/* Below Two Sections: Line Items Table & Summary/Notes Stretched Full Width */}
        <section
          id="editor-panel-bottom"
          aria-label="Line items and summary"
          className={cn(
            "no-print w-full flex flex-col gap-6",
            mobileView === "preview" ? "hidden lg:flex" : "flex",
          )}
        >
          <LineItemsTable itemsError={itemsIssue} />
          <SummaryNotesSection />

          <FooterCommands
            onExportPdf={() => void handleExportPdf()}
            onOpenHistory={() => setHistoryOpen(true)}
          />
        </section>
      </main>

      <StartPromptModal
        open={startPromptOpen}
        onLoadSample={() => {
          loadSample();
          closeStartPrompt();
        }}
        onCreateBlank={() => {
          resetBlank();
          closeStartPrompt();
        }}
        onDismiss={closeStartPrompt}
      />
      <HistoryDrawer open={historyOpen} onClose={() => setHistoryOpen(false)} />
    </div>
  );
}

export function AppPage() {
  return (
    <InvoiceProvider>
      <Workspace />
    </InvoiceProvider>
  );
}
