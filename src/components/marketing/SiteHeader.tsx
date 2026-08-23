import { Link } from "react-router-dom";
import { ArrowRight, FileText } from "lucide-react";
import { cn } from "../../utils/cn";

const NAV_LINKS = [
  { to: "/privacy", label: "Privacy" },
  { to: "/terms", label: "Terms" },
] as const;

const ctaClassName = cn(
  "inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3.5 text-sm font-medium whitespace-nowrap text-black",
  "transition-colors duration-100 outline-none select-none",
  "hover:bg-neutral-200 active:bg-neutral-300",
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/60",
);

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-md outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60 text-ink"
        >
          <FileText size={20} strokeWidth={2} className="text-ink" aria-hidden="true" />
          <span className="text-[15px] leading-none font-semibold tracking-tight text-ink">
            InvoiceNow
          </span>
        </Link>

        <nav aria-label="Site" className="ml-auto flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-md px-3 py-2 text-sm text-ink-subtle outline-none transition-colors hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60"
            >
              {link.label}
            </Link>
          ))}
          <Link to="/app" className={cn(ctaClassName, "ml-2")}>
            Create Free Invoice
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
