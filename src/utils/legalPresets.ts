/**
 * Preset boilerplate terms and payment notes for freelancers & agencies.
 */

export interface LegalPreset {
  readonly id: string;
  readonly label: string;
  readonly text: string;
}

export const LEGAL_TERMS_PRESETS: readonly LegalPreset[] = [
  {
    id: "net-30",
    label: "Net 30 Terms",
    text: "Payment is due within 30 days of invoice date. Late payments accrue a 1.5% monthly financing fee on outstanding balances.",
  },
  {
    id: "net-14",
    label: "Net 14 Terms",
    text: "Payment is due within 14 calendar days. Please reference the invoice number with your payment transfer.",
  },
  {
    id: "deposit-50",
    label: "50% Milestone",
    text: "50% upfront deposit required prior to project kickoff. Final deliverables and assets released upon settlement of remaining balance.",
  },
  {
    id: "ip-transfer",
    label: "IP Rights Transfer",
    text: "All intellectual property, codebases, and design assets transfer exclusively to the client upon full settlement of this invoice.",
  },
  {
    id: "kill-fee",
    label: "Cancellation / Kill Fee",
    text: "In the event of project cancellation by the client after kickoff, a 25% kill fee plus hours logged to date will apply.",
  },
];
