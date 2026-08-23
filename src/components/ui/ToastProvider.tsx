import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import {
  ToastContext,
  type ToastInput,
  type ToastVariant,
} from "./toast-context";
import { cn } from "../../utils/cn";

interface ToastItem {
  readonly id: number;
  readonly variant: ToastVariant;
  readonly title: string;
  readonly description?: string;
  /** Set right before removal so the exit animation can play. */
  exiting?: boolean;
}

const variantDot: Record<ToastVariant, string> = {
  info: "bg-primary-hover",
  success: "bg-success",
  error: "bg-[#eb5757]",
};

const EXIT_MS = 150;

function autoDismissMs(_variant: ToastVariant): number {
  return 3000;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const timers = useRef<Map<number, number>>(new Map());

  const clearTimer = useCallback((id: number) => {
    const pending = timers.current.get(id);
    if (pending !== undefined) window.clearTimeout(pending);
    timers.current.delete(id);
  }, []);

  const remove = useCallback(
    (id: number) => {
      clearTimer(id);
      setItems((prev) => prev.map((toast) => (toast.id === id ? { ...toast, exiting: true } : toast)));
      window.setTimeout(() => {
        setItems((prev) => prev.filter((toast) => toast.id !== id));
      }, EXIT_MS);
    },
    [clearTimer],
  );

  const push = useCallback(
    (input: ToastInput) => {
      const variant: ToastVariant = input.variant ?? "info";
      const toast: ToastItem = {
        id: Date.now() + Math.random(),
        variant,
        title: input.title,
        description: input.description,
      };
      setItems((prev) => [...prev.slice(-3), toast]);
      timers.current.set(
        toast.id,
        window.setTimeout(() => remove(toast.id), autoDismissMs(variant)),
      );
    },
    [remove],
  );

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="region"
        aria-label="Notifications"
        aria-live="polite"
        className="no-print pointer-events-none fixed bottom-6 right-6 z-50 flex w-[min(340px,calc(100vw-2rem))] flex-col gap-2"
      >
        {items.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-lg border border-hairline-strong bg-surface-3 p-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.5)]",
              toast.exiting ? "animate-toast-out" : "animate-toast-in",
            )}
          >
            <span
              aria-hidden="true"
              className={cn("mt-1 size-2 shrink-0 rounded-full", variantDot[toast.variant])}
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  {toast.description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => remove(toast.id)}
              className="-m-1 flex size-6 shrink-0 items-center justify-center rounded-md p-1 text-ink-subtle outline-none transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60"
            >
              <X size={13} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
