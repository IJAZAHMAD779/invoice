import type { ReactNode } from "react";
import { SiteLayout } from "../../components/marketing/SiteLayout";

export interface LegalPageProps {
  readonly title: string;
  readonly updated: string;
  readonly intro: string;
  readonly sections: ReadonlyArray<{ heading: string; body: ReactNode }>;
}

function LegalPageInner({ title, updated, intro, sections }: LegalPageProps) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-[13px] font-medium tracking-[0.4px] text-primary-hover uppercase">
        Legal
      </p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-ink">{title}</h1>
      <p className="mt-2 text-xs text-ink-tertiary">Last updated {updated}</p>
      <p className="mt-6 text-base leading-relaxed text-ink-muted">{intro}</p>

      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-lg font-semibold tracking-tight text-ink">{section.heading}</h2>
            <div className="mt-2 space-y-3 text-sm leading-relaxed text-ink-subtle">
              {section.body}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}

export function LegalPage(props: LegalPageProps) {
  return (
    <SiteLayout>
      <LegalPageInner {...props} />
    </SiteLayout>
  );
}
