import { useEffect } from "react";
import { FilePlus, Sparkles, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../utils/cn";

interface StartPromptModalProps {
  open: boolean;
  onLoadSample: () => void;
  onCreateBlank: () => void;
  onDismiss: () => void;
}

interface StartOption {
  readonly id: "sample" | "blank";
  readonly icon: LucideIcon;
  readonly title: string;
  readonly description: string;
}

const START_OPTIONS: readonly StartOption[] = [
  {
    id: "sample",
    icon: Sparkles,
    title: "Load Sample Template",
    description: "Explore a finished invoice to see layouts, totals, and PDF export in action.",
  },
  {
    id: "blank",
    icon: FilePlus,
    title: "Create Blank Invoice",
    description: "Start from an empty draft and fill in only what your client needs.",
  },
];

/** First-run dialog on /app asking how to initialize the workspace. */
export function StartPromptModal({
  open,
  onLoadSample,
  onCreateBlank,
  onDismiss,
}: StartPromptModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onDismiss]);

  if (!open) return null;

  const handleSelect = (id: StartOption["id"]) => {
    if (id === "sample") onLoadSample();
    else onCreateBlank();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" role="presentation">
      <button
        type="button"
        aria-label="Dismiss"
        onClick={onDismiss}
        tabIndex={-1}
        className="absolute inset-0 outline-none"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="start-prompt-title"
        className="animate-toast-in relative w-full max-w-md rounded-xl border border-hairline-strong bg-surface-1 p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04),0_24px_64px_rgba(0,0,0,0.6)]"
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onDismiss}
          className="-m-1.5 absolute top-4 right-4 flex size-8 shrink-0 items-center justify-center rounded-md text-ink-subtle outline-none transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60"
        >
          <X size={15} strokeWidth={1.75} aria-hidden="true" />
        </button>

        <h2 id="start-prompt-title" className="text-lg font-semibold tracking-tight text-ink">
          How would you like to start?
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-subtle">
          Pick a starting point: you can switch templates or start over at any time.
        </p>

        <div className="mt-5 flex flex-col gap-2">
          {START_OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelect(option.id)}
                autoFocus={option.id === "sample"}
                className={cn(
                  "group flex items-start gap-3.5 rounded-lg border border-hairline bg-canvas p-4 text-left outline-none",
                  "transition-colors duration-100 hover:border-hairline-strong hover:bg-surface-2",
                  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60",
                )}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/20 text-primary-hover transition-colors group-hover:bg-primary group-hover:text-white">
                  <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-ink">{option.title}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-subtle">
                    {option.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-4 border-t border-hairline pt-3 text-xs text-ink-tertiary">
          Press <span className="text-ink-subtle">Esc</span> to keep the current draft.
        </p>
      </div>
    </div>
  );
}
