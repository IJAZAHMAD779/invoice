import { useId, useState, type ReactNode } from "react";
import { ChevronDown, CircleAlert } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../utils/cn";

export interface SectionCardProps {
  title: string;
  icon: LucideIcon;
  /** Right-aligned meta text in the header (e.g. item count). */
  meta?: string;
  /** Pre-flight validation message; renders an inline error badge when set. */
  error?: string;
  defaultOpen?: boolean;
  className?: string;
  children: ReactNode;
}

export function SectionCard({
  title,
  icon: Icon,
  meta,
  error,
  defaultOpen = true,
  className,
  children,
}: SectionCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();

  return (
    <section
      className={cn(
        "flex flex-col rounded-xl border border-hairline bg-surface-1 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] transition-all duration-200 overflow-hidden",
        open ? className : "h-auto min-h-0",
      )}
    >
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((prev) => !prev)}
          className={cn(
            "flex w-full cursor-pointer items-center gap-3 rounded-xl px-5 py-3.5 text-left outline-none",
            "transition-colors hover:bg-surface-2/60",
            "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60",
          )}
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-canvas text-ink-subtle ring-1 ring-hairline">
            <Icon size={14} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="text-sm font-medium tracking-tight text-ink">{title}</span>
          <span className="ml-auto flex min-w-0 items-center gap-3">
            {error ? (
              <span
                role="status"
                title={error}
                className="flex max-w-[200px] items-center gap-1 rounded-full bg-[#eb5757]/12 px-2 py-0.5 text-[11px] font-medium text-[#eb5757] sm:max-w-[280px]"
              >
                <CircleAlert size={11} strokeWidth={2.25} aria-hidden="true" />
                <span className="truncate">{error}</span>
              </span>
            ) : null}
            {meta && !error ? (
              <span className="font-mono text-xs text-ink-subtle truncate max-w-[150px] sm:max-w-[220px]">{meta}</span>
            ) : null}
            <ChevronDown
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className={cn(
                "shrink-0 text-ink-subtle transition-transform duration-200",
                open && "rotate-180",
              )}
            />
          </span>
        </button>
      </h2>

      {open ? (
        <div id={bodyId} className="border-t border-hairline px-5 pt-4 pb-5 flex-1 flex flex-col">
          {children}
        </div>
      ) : null}
    </section>
  );
}
