import { useEffect } from "react";
import { createPortal } from "react-dom";
import { TriangleAlert } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "../ui/Button";
import { cn } from "../../utils/cn";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Danger confirmations render the destructive red accent on the action. */
  tone?: "default" | "danger";
  icon?: LucideIcon;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Linear-styled replacement for native `window.confirm` portaled to document.body. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  icon: Icon = TriangleAlert,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onCancel]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      role="presentation"
    >
      <button
        type="button"
        aria-label={cancelLabel}
        onClick={onCancel}
        tabIndex={-1}
        className="absolute inset-0 outline-none"
      />

      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby={description ? "confirm-dialog-description" : undefined}
        className="animate-toast-in relative w-full max-w-sm rounded-xl border border-hairline-strong bg-surface-1 p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04),0_24px_64px_rgba(0,0,0,0.6)]"
      >
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-lg",
              tone === "danger"
                ? "bg-[#eb5757]/15 text-[#eb5757]"
                : "bg-primary/20 text-primary-hover",
            )}
          >
            <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="confirm-dialog-title" className="text-[15px] font-semibold tracking-tight text-ink">
              {title}
            </h2>
            {description ? (
              <p id="confirm-dialog-description" className="mt-1 text-sm leading-relaxed text-ink-subtle">
                {description}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 border-t border-hairline pt-4 sm:flex-row sm:justify-end">
          <Button variant="secondary" size="md" onClick={onCancel} autoFocus>
            {cancelLabel}
          </Button>
          <Button
            size="md"
            onClick={onConfirm}
            className={cn(
              tone === "danger" &&
                "border border-transparent bg-[#eb5757] text-white hover:bg-[#f05a5a] active:bg-[#d94f4f]",
            )}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
