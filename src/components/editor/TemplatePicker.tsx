import { useState, useRef, useEffect } from "react";
import { Check, Palette } from "lucide-react";
import { useInvoice } from "../../hooks/useInvoice";
import { Button } from "../ui/Button";
import { Kbd } from "../ui/Kbd";
import { modKeyLabel } from "../../utils/env";
import { isLightHex } from "../../utils/color";
import { cn } from "../../utils/cn";
import { FOCUS_TEMPLATE_EVENT } from "../../utils/events";
import { ACCENT_COLORS, TEMPLATE_LAYOUTS } from "../../types/invoice";

function CustomAccentInput({
  activeAccent,
  onCommit,
}: {
  activeAccent: string;
  onCommit: (hex: string) => void;
}) {
  const [draft, setDraft] = useState(activeAccent);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(activeAccent);
  }, [activeAccent]);

  const isValidHex = /^#[0-9A-Fa-f]{6}$/.test(draft);

  return (
    <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-hairline bg-surface-1 px-2.5 py-1.5">
      <input
        ref={inputRef}
        type="color"
        value={isValidHex ? draft : "#5e6ad2"}
        aria-label="Custom accent color picker"
        onChange={(e) => {
          setDraft(e.target.value);
          onCommit(e.target.value);
        }}
        className="size-5 shrink-0 cursor-pointer appearance-none rounded-full border-0 bg-transparent p-0 outline-none"
      />
      <input
        type="text"
        value={draft}
        maxLength={7}
        placeholder="#5e6ad2"
        aria-label="Custom hex code"
        onChange={(e) => {
          const val = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`;
          setDraft(val);
          if (/^#[0-9A-Fa-f]{6}$/.test(val)) onCommit(val);
        }}
        className="min-w-0 flex-1 bg-transparent font-mono text-xs text-ink placeholder:text-ink-tertiary focus:outline-none uppercase"
      />
    </div>
  );
}

export interface TemplatePickerProps {
  className?: string;
  size?: "sm" | "md";
  variant?: "primary" | "secondary";
  align?: "left" | "right" | "auto";
  showLabel?: boolean;
}

export function TemplatePicker({
  className,
  size = "md",
  align = "auto",
  showLabel = true,
}: TemplatePickerProps = {}) {
  const { invoice, updateInvoiceField } = useInvoice();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleFocusTemplate = () => {
      setOpen(true);
      toggleRef.current?.focus();
    };

    window.addEventListener(FOCUS_TEMPLATE_EVENT, handleFocusTemplate);
    return () => {
      window.removeEventListener(FOCUS_TEMPLATE_EVENT, handleFocusTemplate);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const activeAccent = invoice.template.accentColor;

  const alignClass = (() => {
    if (align === "left") return "left-0";
    if (align === "right") return "right-0";
    return "left-0 sm:left-auto sm:right-0";
  })();

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <Button
        ref={toggleRef}
        id="template-picker"
        variant="secondary"
        size={size}
        className="w-full justify-center"
        aria-haspopup="true"
        aria-expanded={open}
        title={`Template options (${modKeyLabel()} + K)`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <Palette size={size === "sm" ? 13 : 15} strokeWidth={1.75} aria-hidden="true" />
        {showLabel ? (
          <>
            <span className="capitalize">{size === "sm" ? invoice.template.layout : "Template"}</span>
            {size === "md" ? (
              <span className="hidden lg:inline-flex">
                <Kbd>{modKeyLabel()} + K</Kbd>
              </span>
            ) : null}
          </>
        ) : null}
        <span
          aria-hidden="true"
          className={cn(
            "rounded-full ring-1 ring-white/20",
            size === "sm" ? "size-2.5" : "size-3",
            open && "ring-2 ring-primary-focus",
          )}
          style={{ backgroundColor: activeAccent }}
        />
      </Button>

      {open ? (
        <div
          className={cn(
            "absolute z-50 mt-2 w-72 sm:w-80 rounded-xl border border-hairline-strong bg-surface-3 p-3.5 shadow-2xl shadow-black/80",
            alignClass,
          )}
          role="group"
          aria-label="Invoice template"
        >
          <p className="text-[11px] font-medium tracking-[0.4px] text-ink-subtle uppercase">
            Layout (8 Styles)
          </p>
          <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-lg bg-canvas p-1">
            {TEMPLATE_LAYOUTS.map((layout) => {
              const selected = invoice.template.layout === layout.id;
              return (
                <button
                  key={layout.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    updateInvoiceField("template", {
                      ...invoice.template,
                      layout: layout.id,
                    })
                  }
                  className={cn(
                    "flex h-8 items-center justify-center gap-1 rounded-md px-1.5 text-xs font-medium capitalize transition-colors outline-none cursor-pointer",
                    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60",
                    selected
                      ? "bg-surface-2 text-ink ring-1 ring-hairline-strong font-semibold"
                      : "text-ink-subtle hover:bg-surface-1 hover:text-ink-muted",
                  )}
                >
                  {selected ? (
                    <Check size={11} strokeWidth={2.5} aria-hidden="true" />
                  ) : null}
                  <span className="truncate">{layout.label}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-3 text-[11px] font-medium tracking-[0.4px] text-ink-subtle uppercase">
            Accent
          </p>
          <ul className="mt-2 grid grid-cols-4 gap-1.5">
            {ACCENT_COLORS.map((accent) => {
              const selected = accent.value === activeAccent;
              return (
                <li key={accent.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    title={accent.name}
                    onClick={() =>
                      updateInvoiceField("template", {
                        ...invoice.template,
                        accentColor: accent.value,
                      })
                    }
                    className={cn(
                      "flex size-full h-8 items-center justify-center rounded-md border transition-colors outline-none cursor-pointer",
                      "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60",
                      selected
                        ? "border-hairline-strong"
                        : "border-transparent hover:border-hairline-strong",
                    )}
                  >
                    <span
                      className="flex size-5 items-center justify-center rounded-full"
                      style={{ backgroundColor: accent.value }}
                    >
                      {selected ? (
                        <Check
                          size={12}
                          strokeWidth={3}
                          className={isLightHex(accent.value) ? "text-black" : "text-white"}
                        />
                      ) : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <CustomAccentInput
            activeAccent={activeAccent}
            onCommit={(hex) =>
              updateInvoiceField("template", {
                ...invoice.template,
                accentColor: hex,
              })
            }
          />

          <p className="mt-3 text-[11px] font-medium tracking-[0.4px] text-ink-subtle uppercase">
            Font
          </p>
          <div className="mt-2 grid grid-cols-2 gap-0.5 rounded-lg bg-canvas p-0.5">
            {(["sans", "mono"] as const).map((family) => {
              const selected = invoice.template.fontFamily === family;
              return (
                <button
                  key={family}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateInvoiceField("template", { ...invoice.template, fontFamily: family })}
                  className={cn(
                    "h-7 rounded-md text-xs font-medium capitalize transition-colors outline-none cursor-pointer",
                    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60",
                    selected ? "bg-surface-2 text-ink" : "text-ink-subtle hover:text-ink-muted",
                  )}
                >
                  {family}
                </button>
              );
            })}
          </div>
          <p className="mt-3 flex items-center justify-end gap-1.5 text-[11px] text-ink-tertiary">
            <Kbd>ESC</Kbd> to close
          </p>
        </div>
      ) : null}
    </div>
  );
}
