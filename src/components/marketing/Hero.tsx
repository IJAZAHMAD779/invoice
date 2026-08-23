import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FileText } from "lucide-react";
import { CURRENCY_OPTIONS, TEMPLATE_LAYOUTS, type TemplateLayout } from "../../types/invoice";
import { formatMoney } from "../../utils/format";
import { hslToHex } from "../../utils/color";
import { cn } from "../../utils/cn";

const MOCK_ITEMS = [
  { id: "m1", description: "Product design sprint", quantity: 1, unitPrice: 3200 },
  { id: "m2", description: "Frontend implementation (React)", quantity: 40, unitPrice: 85 },
];

function InteractiveMock() {
  const [hue, setHue] = useState(235);
  const [accent, setAccent] = useState("#5e6ad2");
  const [layout, setLayout] = useState<TemplateLayout>("compact");
  const [mono, setMono] = useState(false);

  const subtotal = 6600;
  const tax = 660;
  const total = 7260;
  const symbol = "$";
  const minimal = layout === "minimal";
  const classic = layout === "classic";
  const executive = layout === "executive";
  const tech = layout === "tech";

  return (
    <div className="rounded-2xl border border-hairline bg-surface-1 p-3 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] sm:p-3.5 flex flex-col justify-between overflow-hidden">
      <div className="mb-2.5 flex flex-col gap-2 px-0.5 pt-0.5">
        <div className="w-full overflow-x-auto no-scrollbar py-0.5">
          <div className="flex w-max rounded-lg bg-canvas p-0.5 ring-1 ring-hairline" role="group" aria-label="Preview layout">
            {TEMPLATE_LAYOUTS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={layout === option.id}
                onClick={() => setLayout(option.id)}
                className={cn(
                  "h-6 shrink-0 rounded-md px-2.5 text-xs font-medium transition-colors outline-none",
                  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/60",
                  layout === option.id ? "bg-surface-2 text-ink shadow-sm" : "text-ink-subtle hover:text-ink-muted",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-1 items-center gap-2 max-w-52.5 sm:max-w-60">
            <span
              className="size-4 shrink-0 rounded-full ring-2 ring-white/30 shadow-sm transition-colors duration-75"
              style={{ backgroundColor: accent }}
              title={`Accent: ${accent.toUpperCase()}`}
            />
            <input
              type="range"
              min="0"
              max="360"
              value={hue}
              aria-label="Color hue slider"
              onChange={(e) => {
                const nextHue = Number(e.target.value);
                setHue(nextHue);
                setAccent(hslToHex(nextHue, 75, 55));
              }}
              className="h-2 w-full cursor-pointer appearance-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/60 [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:ring-1 [&::-webkit-slider-thumb]:ring-black/25 [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:shadow-md"
              style={{
                background:
                  "linear-gradient(to right, #ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #30b0c7, #007aff, #5856d6, #af52de, #ff2d55, #ff3b30)",
              }}
            />
          </div>

          <button
            type="button"
            aria-pressed={mono}
            onClick={() => setMono((prev) => !prev)}
            className={cn(
              "h-6 rounded-md px-2.5 text-xs font-medium outline-none transition-colors",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/60",
              mono ? "bg-surface-2 text-ink" : "text-ink-subtle hover:text-ink-muted",
            )}
          >
            {mono ? "Mono" : "Sans"}
          </button>
        </div>
      </div>

      <div
        aria-hidden="true"
        className={cn(
          "invoice-paper mx-auto w-full max-w-120 rounded-sm bg-white p-4.5 text-slate-900 shadow-2xl sm:p-5.5",
          (mono || tech) && "font-mono text-[10px]",
        )}
        style={{ fontFamily: (mono || tech) ? "var(--font-mono)" : undefined }}
      >
        {!minimal && !classic && !executive ? (
          <div className="-m-4.5 mb-4 h-1.5 sm:-m-5.5 sm:mb-4.5" style={{ backgroundColor: accent }} />
        ) : null}

        <header className={cn("flex flex-wrap items-start justify-between gap-3 pb-3", executive ? "-m-4.5 sm:-m-5.5 mb-3 bg-slate-900 p-4 text-white" : minimal ? "" : "border-b border-slate-200")}>
          <div className="flex items-center gap-2">
            <span className="flex size-6.5 items-center justify-center rounded-sm text-[10px] font-bold text-white" style={{ backgroundColor: executive ? "#3b82f6" : accent }}>
              AS
            </span>
            <span className={cn("text-[13px] font-semibold tracking-tight", executive && "text-white")}>Acme Studio</span>
          </div>
          <div className="text-right">
            <p className={cn("text-[8.5px] font-bold tracking-[1.5px] uppercase", executive ? "text-slate-400" : undefined)} style={!executive ? { color: accent } : undefined}>
              Invoice
            </p>
            <p className={cn("font-mono text-[11px] font-semibold", executive && "text-white")}>INV-2026-0042</p>
          </div>
        </header>

        <section className={cn("flex justify-between py-2.5 text-[10.5px]", classic && "-mx-4.5 mb-1 grid grid-cols-2 gap-0 border border-slate-300 px-3.5 sm:-mx-5.5")}>
          <div>
            <p className="text-[7.5px] font-bold tracking-[1.2px] text-slate-400 uppercase">Bill to</p>
            <p className="mt-0.5 font-semibold text-slate-900">Horizon Labs Inc.</p>
            <p className="text-slate-500">accounts@horizonlabs.io</p>
          </div>
          <dl className="space-y-0.5 text-right text-slate-600">
            <div className="flex justify-end gap-2.5">
              <dt className="text-slate-400">Issued</dt>
              <dd>Aug 18, 2026</dd>
            </div>
            <div className="flex justify-end gap-2.5">
              <dt className="text-slate-400">Due</dt>
              <dd>Sep 1, 2026</dd>
            </div>
          </dl>
        </section>

        <table className="w-full border-collapse text-[10.5px]">
          <thead>
            <tr className={cn(classic && "bg-slate-100", tech && "bg-slate-50")}>
              <th className={cn("pt-1 pb-1 pr-2 text-left text-[7.5px] font-bold tracking-[1px] text-slate-400 uppercase", minimal ? "border-b border-slate-200" : classic ? "border border-slate-300 px-2 py-1" : "border-b-2")} style={!minimal && !classic ? { borderColor: accent } : undefined}>
                Description
              </th>
              <th className={cn("w-10 pb-1 text-right text-[7.5px] font-bold tracking-[1px] text-slate-400 uppercase", minimal ? "border-b border-slate-200" : classic ? "border border-slate-300 px-2 py-1" : "border-b-2")} style={!minimal && !classic ? { borderColor: accent } : undefined}>
                Qty
              </th>
              <th className={cn("w-14 pl-2 pb-1 text-right text-[7.5px] font-bold tracking-[1px] text-slate-400 uppercase", minimal ? "border-b border-slate-200" : classic ? "border border-slate-300 px-2 py-1" : "border-b-2")} style={!minimal && !classic ? { borderColor: accent } : undefined}>
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {MOCK_ITEMS.map((item) => (
              <tr key={item.id} className={classic ? undefined : "border-b border-slate-100"}>
                <td className={cn("py-1.25 pr-2 font-medium", classic && "border border-slate-300 px-2")}>
                  {item.description}
                </td>
                <td className={cn("py-1.25 text-right tabular-nums text-slate-500", classic && "border border-slate-300 px-2")}>
                  {item.quantity}
                </td>
                <td className={cn("py-1.25 pl-2 text-right font-medium tabular-nums", classic && "border border-slate-300 px-2")}>
                  {formatMoney(item.unitPrice * item.quantity, "USD")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className={cn("mt-2.5 flex justify-end", classic && "-mx-4.5 sm:-mx-5.5 mt-3")}>
          <div className={cn("w-full max-w-42.5 space-y-0.75 text-[10px]", classic && "border border-slate-300 divide-y divide-slate-200")}>
            <div className={cn("flex justify-between", classic && "px-2 py-0.75")}>
              <span className="text-slate-500">Subtotal</span>
              <span className="tabular-nums">{symbol}{subtotal.toLocaleString("en-US")}.00</span>
            </div>
            <div className={cn("flex justify-between", classic && "px-2 py-0.75")}>
              <span className="text-slate-500">Tax (10%)</span>
              <span className="tabular-nums">{symbol}{tax.toLocaleString("en-US")}.00</span>
            </div>
            <div
              className={cn(
                "mt-1 flex justify-between px-2 py-1",
                minimal
                  ? "border-t border-slate-200 px-0 pt-1.5 font-semibold"
                  : "rounded font-semibold text-white",
              )}
              style={
                minimal
                  ? undefined
                  : { backgroundColor: accent }
              }
            >
              <span>Total due</span>
              <span className="font-mono tabular-nums">{formatMoney(total, "USD")}</span>
            </div>
          </div>
        </div>

        <footer className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[8.5px] text-slate-400">
          <span>{CURRENCY_OPTIONS.length} currencies · 8 layouts · PDF export</span>
          <FileText size={10} aria-hidden="true" />
        </footer>
      </div>

      <p className="mt-2 text-center text-[11px] text-ink-tertiary">
        Try it: the controls above edit this live mock.
      </p>
    </div>
  );
}

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="animate-fade-in lg:col-span-7">
          <h1 className="max-w-xl text-4xl leading-[1.08] font-semibold tracking-tighter text-ink sm:text-5xl md:text-6xl">
            Invoicing that moves at your speed.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-subtle sm:text-lg">
            Build a polished, print-ready invoice in under two minutes. Live preview,
            eight layouts, multi-currency totals, and your data never leaves your device.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/app"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white px-5 text-[15px] font-medium text-black transition-colors duration-100 outline-none select-none hover:bg-neutral-200 active:bg-neutral-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/60 sm:w-auto"
            >
              Create Free Invoice
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </Link>
            <a
              href="#how-it-works"
              onClick={(event) => {
                event.preventDefault();
                document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-hairline bg-surface-1 px-5 text-[15px] font-medium whitespace-nowrap text-ink transition-colors duration-100 outline-none select-none hover:border-hairline-strong hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/60 sm:w-auto"
            >
              See how it works
            </a>
          </div>
        </div>

        <div className="min-w-0 animate-mockup lg:col-span-5">
          <InteractiveMock />
        </div>
      </div>
    </section>
  );
}
