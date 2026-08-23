import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import { Kbd } from "../ui/Kbd";
import { modKeyLabel } from "../../utils/env";
import { FOCUS_TEMPLATE_EVENT } from "../../utils/events";
import { cn } from "../../utils/cn";

interface FooterCommandsProps {
  className?: string;
  onExportPdf?: () => void;
  onOpenHistory?: () => void;
}

export function FooterCommands({
  className,
  onExportPdf,
  onOpenHistory,
}: FooterCommandsProps) {
  const { theme, setTheme } = useTheme();

  const handleOpenTemplates = () => {
    window.dispatchEvent(new CustomEvent(FOCUS_TEMPLATE_EVENT));
  };

  return (
    <footer
      className={cn(
        "no-print mt-8 flex flex-col gap-4 border-t border-hairline pt-4 text-xs sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      {/* Keyboard Commands & Autosave Indicator */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-ink-subtle">
        <div className="flex items-center gap-1.5 text-ink-muted font-medium">
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          <span>Drafts auto-saved</span>
        </div>

        <div className="hidden h-3.5 w-px bg-hairline sm:block" aria-hidden="true" />

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-ink-tertiary">
          <button
            type="button"
            onClick={handleOpenTemplates}
            className="group flex items-center gap-1.5 transition-colors hover:text-ink outline-none cursor-pointer"
            title={`Templates (${modKeyLabel()} + K)`}
          >
            <Kbd>{modKeyLabel()} + K</Kbd>
            <span>Templates</span>
          </button>

          {onExportPdf ? (
            <button
              type="button"
              onClick={onExportPdf}
              className="group flex items-center gap-1.5 transition-colors hover:text-ink outline-none cursor-pointer"
              title={`Export PDF (${modKeyLabel()} + S)`}
            >
              <Kbd>{modKeyLabel()} + S</Kbd>
              <span>Export PDF</span>
            </button>
          ) : null}

          {onOpenHistory ? (
            <button
              type="button"
              onClick={onOpenHistory}
              className="group flex items-center gap-1.5 transition-colors hover:text-ink outline-none cursor-pointer"
              title={`Invoices & Reports (${modKeyLabel()} + H)`}
            >
              <Kbd>{modKeyLabel()} + H</Kbd>
              <span>Invoices & Reports</span>
            </button>
          ) : null}

          <span className="hidden items-center gap-1 md:inline-flex" title="Search or focus">
            <Kbd>/</Kbd>
            <span>Quick focus</span>
          </span>
        </div>
      </div>

      {/* Theme Mode Selector */}
      <div className="flex items-center gap-2">
        <div
          className="inline-flex items-center rounded-lg bg-surface-1 p-0.5 ring-1 ring-hairline shadow-xs"
          role="group"
          aria-label="Theme mode switcher"
        >
          <button
            type="button"
            aria-pressed={theme === "light"}
            onClick={() => setTheme("light")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors outline-none cursor-pointer",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60",
              theme === "light"
                ? "bg-surface-2 text-ink shadow-xs font-semibold"
                : "text-ink-tertiary hover:text-ink-subtle",
            )}
            title="Light mode"
          >
            <Sun size={13} className={theme === "light" ? "text-amber-500" : undefined} />
            <span className="hidden sm:inline">Light</span>
          </button>

          <button
            type="button"
            aria-pressed={theme === "dark"}
            onClick={() => setTheme("dark")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors outline-none cursor-pointer",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60",
              theme === "dark"
                ? "bg-surface-2 text-ink shadow-xs font-semibold"
                : "text-ink-tertiary hover:text-ink-subtle",
            )}
            title="Dark mode"
          >
            <Moon size={13} className={theme === "dark" ? "text-primary-hover" : undefined} />
            <span className="hidden sm:inline">Dark</span>
          </button>

          <button
            type="button"
            aria-pressed={theme === "system"}
            onClick={() => setTheme("system")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors outline-none cursor-pointer",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60",
              theme === "system"
                ? "bg-surface-2 text-ink shadow-xs font-semibold"
                : "text-ink-tertiary hover:text-ink-subtle",
            )}
            title="System theme"
          >
            <Monitor size={13} />
            <span className="hidden sm:inline">System</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
