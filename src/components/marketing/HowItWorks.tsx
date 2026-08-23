const STEPS = [
  {
    number: "01",
    title: "Fill in the details",
    description:
      "Add your business and client, dates, currency, and line items. The spreadsheet-style table supports Enter and arrow-key navigation.",
  },
  {
    number: "02",
    title: "Tune the look, watch it live",
    description:
      "Choose from 8 distinct layout presets, customize accent colors, and flip typography: the preview updates as you type.",
  },
  {
    number: "03",
    title: "Export or print it",
    description:
      "Download a pixel-perfect A4 PDF, or print directly from your browser. Invoices archive automatically in your local history.",
  },
] as const;

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24">
      <p className="text-[13px] font-medium tracking-[0.4px] text-primary-hover uppercase">
        How it works
      </p>
      <h2 className="mt-2 max-w-xl text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        From blank draft to paid invoice in three steps.
      </h2>

      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {STEPS.map((step) => (
          <li
            key={step.number}
            className="rounded-xl border border-hairline bg-surface-1 p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]"
          >
            <span className="font-mono text-xs font-medium text-primary-hover">{step.number}</span>
            <h3 className="mt-3 text-[15px] font-medium tracking-tight text-ink">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-subtle">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
