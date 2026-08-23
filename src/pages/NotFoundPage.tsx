import { Link } from "react-router-dom";
import { ArrowRight, FileQuestion } from "lucide-react";
import { cn } from "../utils/cn";

const primaryLink = cn(
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white",
  "transition-colors duration-100 outline-none select-none hover:bg-primary-hover active:bg-primary-focus",
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60",
);

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-xl border border-dashed border-hairline-tertiary text-ink-tertiary">
        <FileQuestion size={24} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <p
        aria-hidden="true"
        className="mt-6 text-[96px] leading-none font-semibold tracking-tighter text-surface-3 select-none sm:text-[140px]"
      >
        404
      </p>
      <h1 className="mt-2 -mt-8 text-xl font-semibold tracking-tight text-ink sm:-mt-12 sm:text-2xl">
        This page doesn't exist
      </h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-subtle">
        The link may be broken, or the page may have been moved. Your invoices are safe: the
        app stores everything locally in your browser.
      </p>
      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
        <Link to="/" className={primaryLink}>
          Back to home
          <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
        </Link>
        <Link
          to="/app"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-hairline bg-surface-1 px-4 text-sm font-medium text-ink transition-colors duration-100 outline-none select-none hover:border-hairline-strong hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60"
        >
          Open Invoice Generator
        </Link>
      </div>
    </div>
  );
}
