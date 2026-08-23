import { Link, useLocation, useNavigate } from "react-router-dom";
import { FileText } from "lucide-react";

interface FooterLink {
  readonly label: string;
  readonly to?: string;
  readonly sectionId?: string;
}

const PRODUCT_LINKS: readonly FooterLink[] = [
  { label: "Invoice Generator", to: "/app" },
  { label: "Features", sectionId: "features" },
  { label: "How it works", sectionId: "how-it-works" },
  { label: "FAQ", sectionId: "faq" },
];

const LEGAL_LINKS: readonly FooterLink[] = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms of Service", to: "/terms" },
];

function scrollToSection(sectionId: string): void {
  document
    .getElementById(sectionId)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function FooterColumn({
  heading,
  links,
  onJumpToSection,
}: {
  heading: string;
  links: readonly FooterLink[];
  onJumpToSection: (sectionId: string) => void;
}) {
  return (
    <div>
      <p className="text-xs font-medium tracking-[0.4px] text-ink-tertiary uppercase">
        {heading}
      </p>
      <ul className="mt-3 flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.label}>
            {link.to !== undefined ? (
              <Link
                to={link.to}
                className="text-[13px] text-ink-subtle outline-none transition-colors hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60"
              >
                {link.label}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => onJumpToSection(link.sectionId ?? "")}
                className="text-left text-[13px] text-ink-subtle outline-none transition-colors hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60"
              >
                {link.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  /** Section anchors live on the landing page: route there first if needed. */
  const jumpToSection = (sectionId: string) => {
    if (pathname !== "/") {
      navigate("/");
      window.setTimeout(() => scrollToSection(sectionId), 80);
      return;
    }
    scrollToSection(sectionId);
  };

  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-10 py-12 md:flex-row md:gap-16">
          <div className="max-w-xs">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-md outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60 text-ink"
            >
              <FileText
                size={20}
                strokeWidth={2}
                className="text-ink"
                aria-hidden="true"
              />
              <span className="text-[15px] leading-none font-semibold tracking-tight text-ink">
                InvoiceNow
              </span>
            </Link>
            <p className="mt-4 text-[13px] leading-relaxed text-ink-subtle">
              Lightning-fast client-side invoicing for freelancers. Your data stays in your
              browser: no accounts, no servers.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-16 gap-y-8 sm:gap-x-24"
          >
            <FooterColumn heading="Product" links={PRODUCT_LINKS} onJumpToSection={jumpToSection} />
            <FooterColumn heading="Legal" links={LEGAL_LINKS} onJumpToSection={jumpToSection} />
          </nav>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-hairline py-6 sm:flex-row sm:items-center">
          <p className="text-xs text-ink-tertiary">
            © {new Date().getFullYear()} InvoiceNow. All rights reserved.
          </p>
          <p className="text-xs text-ink-tertiary">Built for freelancers · Client-side only</p>
        </div>
      </div>
    </footer>
  );
}
