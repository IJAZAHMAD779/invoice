import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SiteLayout } from "../components/marketing/SiteLayout";
import { Hero } from "../components/marketing/Hero";
import { FeatureGrid } from "../components/marketing/FeatureGrid";
import { HowItWorks } from "../components/marketing/HowItWorks";
import { FaqAccordion } from "../components/marketing/FaqAccordion";

export function LandingPage() {
  return (
    <SiteLayout>
      <Hero />
      <FeatureGrid />
      <HowItWorks />
      <FaqAccordion />

      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="rounded-2xl border border-hairline bg-surface-1 px-6 py-12 text-center shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] sm:px-12 sm:py-16">
          <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Ready to send your first invoice?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-base text-ink-subtle">
            No account. No credit card. Just a fast editor and a clean PDF.
          </p>
          <Link
            to="/app"
            className="mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-6 text-[15px] font-medium text-black transition-colors duration-100 outline-none select-none hover:bg-neutral-200 active:bg-neutral-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/60"
          >
            Create Free Invoice
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
}
