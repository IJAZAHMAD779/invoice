import { LegalPage } from "../../components/marketing/LegalPage";

export function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="August 2026"
      intro="These terms govern your use of InvoiceNow, a free client-side invoice generator. By using the app you agree to them."
      sections={[
        {
          heading: "1. The service",
          body: (
            <p>
              InvoiceNow provides browser-based tools for creating, previewing, and exporting
              invoice documents. The software runs entirely on your device and is
              provided free of charge, without registration.
            </p>
          ),
        },
        {
          heading: "2. Your content and responsibility",
          body: (
            <p>
              You retain full ownership of every invoice, logo, and detail you create. You are
              solely responsible for the accuracy of the information you enter, for issuing
              invoices in compliance with the tax and invoicing laws that apply to you, and for
              keeping your own backups. Because data lives only in your browser, clearing site
              data or using private browsing will erase it.
            </p>
          ),
        },
        {
          heading: "3. Acceptable use",
          body: (
            <p>
              Do not use InvoiceNow to produce fraudulent, misleading, or unlawful documents, and
              do not attempt to misrepresent amounts, taxes, or identities in invoices you issue.
            </p>
          ),
        },
        {
          heading: "4. No warranty",
          body: (
            <p>
              The service is provided "as is", without warranties of any kind, express or
              implied, including merchantability, fitness for a particular purpose, and
              non-infringement. We do not guarantee uninterrupted availability, error-free
              operation, or fitness of generated PDFs for any specific legal jurisdiction.
            </p>
          ),
        },
        {
          heading: "5. Limitation of liability",
          body: (
            <p>
              To the maximum extent permitted by law, InvoiceNow's creators shall not be liable
              for any indirect, incidental, special, consequential, or punitive damages, or any
              loss of profits, data, or business arising from your use of - or inability to use -
              the service.
            </p>
          ),
        },
        {
          heading: "6. Changes to the service or terms",
          body: (
            <p>
              We may improve, change, or discontinue parts of the service at any time, and may
              update these terms; material changes will be reflected in the revision date above.
              Continued use after an update constitutes acceptance of the revised terms.
            </p>
          ),
        },
      ]}
    />
  );
}
