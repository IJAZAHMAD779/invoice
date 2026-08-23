import { LegalPage } from "../../components/marketing/LegalPage";

export function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="August 2026"
      intro="InvoiceNow was built so freelancers never have to hand their billing data to a stranger. This page explains exactly what the app stores, where it lives, and what it never does."
      sections={[
        {
          heading: "Everything stays on your device",
          body: (
            <p>
              InvoiceNow is a fully client-side application. There is no backend, no database,
              and no account system. All invoice data you enter (business details, client
              details, line items, notes, and logos) is processed in your browser and persisted
              only in your own browser profile using the localStorage API.
            </p>
          ),
        },
        {
          heading: "What is stored locally",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <span className="font-mono text-ink-muted">invoicenow_draft</span>: the invoice
                you are currently editing, auto-saved as you type.
              </li>
              <li>
                <span className="font-mono text-ink-muted">invoicenow_history</span>: archived
                invoices created when you export a PDF (capped at 50 entries).
              </li>
            </ul>
          ),
        },
        {
          heading: "How to delete your data",
          body: (
            <p>
              You can remove individual archived invoices from the Invoices drawer at any time.
              To erase everything, clear this site's data in your browser settings: both keys
              are removed with it, and nothing survives elsewhere because nothing exists
              elsewhere.
            </p>
          ),
        },
        {
          heading: "Third-party requests",
          body: (
            <p>
              The app loads the Inter and Geist Mono webfonts from Google Fonts on first visit;
              these requests do not include your invoice data. If you paste an external image URL
              as your logo, that image is fetched directly by your browser from that host when
              previewing or exporting. Uploaded logo files are converted to a Base64 data URL and
              stored locally instead of being uploaded anywhere.
            </p>
          ),
        },
        {
          heading: "No tracking, ever",
          body: (
            <p>
              InvoiceNow ships no analytics, no cookies for tracking, no fingerprinting, and no
              advertising. We have nothing to sell because we never collect anything to sell.
            </p>
          ),
        },
        {
          heading: "Changes to this policy",
          body: (
            <p>
              If the architecture ever changes in a way that affects this policy, the change will
              be described here with an updated revision date before it ships.
            </p>
          ),
        },
      ]}
    />
  );
}
