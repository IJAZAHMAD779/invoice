import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";

interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "Is my invoice data sent anywhere?",
    answer:
      "No. InvoiceNow is a fully client-side application. Your draft and archived invoices are stored in your browser's localStorage under the keys invoicenow_draft and invoicenow_history, and nothing is ever transmitted to a server. Clearing your browser's site data removes everything permanently.",
  },
  {
    question: "Do I need an account to create an invoice?",
    answer:
      "No: there is no signup, login, email verification, or credit card. Open the editor and start typing. Your session persists automatically in your browser, so you can close the tab and pick up where you left off on the same device.",
  },
  {
    question: "How is the PDF generated?",
    answer:
      "The live preview is rasterized at double resolution with html2canvas-pro and laid out across one or more A4 pages (210 × 297 mm) with jsPDF. Line-item rows and totals are protected from page-break slicing, so text never gets cut across pages. If rasterization fails, InvoiceNow falls back to your browser's native print dialog.",
  },
  {
    question: "Which currencies are supported?",
    answer:
      "US Dollar ($), Euro (€), British Pound (£), Canadian Dollar (CA$), Australian Dollar (A$), Pakistani Rupee (Rs), Indian Rupee (₹), and UAE Dirham (AED) - with correct symbol spacing in the editor, the preview, and the exported PDF.",
  },
  {
    question: "Can I use my own logo and colors?",
    answer:
      "Yes. Upload a PNG/JPG/SVG up to 512 KB (stored as a Base64 data URL) or paste an image URL. Choose from eight Linear-inspired accent presets or type any custom HEX/RGB value, and switch between Sans (Inter) and Mono typography per invoice.",
  },
  {
    question: "How do I send an invoice to my client?",
    answer:
      "Click Download PDF to export a pixel-perfect A4 document and attach it directly to your email or message. Because InvoiceNow operates completely in your browser, no data is ever processed by external servers.",
  },
  {
    question: "Can I keep copies of past invoices?",
    answer:
      "Yes. Every invoice you export is archived automatically in the Invoices drawer. From there you can reload a past draft into the editor, duplicate it as a starting point, delete entries, export the whole archive to CSV, or back it up to a JSON file you can restore later.",
  },
  {
    question: "Does it work offline?",
    answer:
      "After the first load, the app keeps working from cached assets, and all editing, previewing, archiving, and PDF export happen locally. The Inter/Geist webfonts fall back to system fonts when offline.",
  },
];

function FaqCard({
  item,
}: {
  item: FaqItem;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const buttonId = `${id}-btn`;
  const panelId = `${id}-panel`;

  return (
    <div className="h-fit rounded-xl border border-hairline bg-surface-1 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] transition-colors hover:border-hairline-strong">
      <h3>
        <button
          type="button"
          id={buttonId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left outline-none transition-colors hover:bg-surface-2/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60"
        >
          <span className="text-sm font-medium text-ink">{item.question}</span>
          <ChevronDown
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className={cn(
              "shrink-0 text-ink-subtle transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
        {...(open ? {} : { inert: true })}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-4 text-sm leading-relaxed text-ink-subtle">{item.answer}</p>
        </div>
      </div>
    </div>
  );
}

export function FaqAccordion() {
  const midpoint = Math.ceil(FAQ_ITEMS.length / 2);
  const leftColumn = FAQ_ITEMS.slice(0, midpoint);
  const rightColumn = FAQ_ITEMS.slice(midpoint);

  return (
    <section id="faq" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24">
      <p className="text-center text-[13px] font-medium tracking-[0.4px] text-primary-hover uppercase">
        FAQ
      </p>
      <h2 className="mt-2 text-center text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Answers, before you ask.
      </h2>

      <div className="mt-10 grid items-start gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          {leftColumn.map((item) => (
            <FaqCard key={item.question} item={item} />
          ))}
        </div>
        <div className="flex flex-col gap-4">
          {rightColumn.map((item) => (
            <FaqCard key={item.question} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
