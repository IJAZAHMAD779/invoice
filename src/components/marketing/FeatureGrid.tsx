import { FileDown, Globe, LayoutGrid, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

const FEATURES: readonly Feature[] = [
  {
    icon: ShieldCheck,
    title: "Client-side privacy",
    description:
      "Drafts and archives live in your browser's localStorage. No accounts, no servers, no tracking: your rates stay yours.",
  },
  {
    icon: Globe,
    title: "Multi-currency",
    description:
      "USD, EUR, GBP, CAD, AUD, PKR, INR, AED and more, with symbols formatted correctly across the editor, preview, and PDF.",
  },
  {
    icon: LayoutGrid,
    title: "3 layout templates",
    description:
      "Switch between Modern, Minimal, and Classic layouts instantly. Pick an accent color and Sans/Mono typography.",
  },
  {
    icon: FileDown,
    title: "Instant PDF",
    description:
      "One click renders a crisp A4 document at 2× DPI with multi-page support, or fall back to native printing.",
  },
];

export function FeatureGrid() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24">
      <p className="text-[13px] font-medium tracking-[0.4px] text-primary-hover uppercase">
        Features
      </p>
      <h2 className="mt-2 max-w-xl text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Everything a freelancer needs, nothing they don't.
      </h2>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature) => (
          <article
            key={feature.title}
            className="rounded-xl border border-hairline bg-surface-1 p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] transition-colors hover:border-hairline-strong"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-canvas text-primary-hover ring-1 ring-hairline">
              <feature.icon size={17} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[15px] font-medium tracking-tight text-ink">
              {feature.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-subtle">
              {feature.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
