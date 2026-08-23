import type { Invoice, InvoiceItem } from "../types/invoice";

export function createItemId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `item-${Date.now()}-${Math.round(Math.random() * 1e9).toString(36)}`;
}

export function createBlankItem(): InvoiceItem {
  return {
    id: createItemId(),
    description: "",
    quantity: 1,
    unitPrice: 0,
    taxRate: 0,
  };
}

/** Fresh draft used by initial state and "New Blank" action. */
export function createBlankInvoice(number = "INV-0001"): Invoice {
  return {
    id: createItemId(),
    number,
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: "",
    currency: "USD",
    freelancer: {
      businessName: "",
      senderName: "",
      email: "",
      address: "",
      taxId: "",
      logoUrl: "",
    },
    client: {
      name: "",
      email: "",
      address: "",
      taxId: "",
    },
    items: [createBlankItem()],
    discount: null,
    taxRate: 0,
    notes: "",
    paymentInstructions: "",
    template: {
      accentColor: "#0f172a",
      fontFamily: "sans",
      layout: "compact",
    },
  };
}

/** Mock document used by the "Load Sample" action and first-run preview. */
export const SAMPLE_INVOICE: Invoice = {
  id: "sample-invoice-0001",
  number: "INV-2026-0042",
  issueDate: "2026-08-18",
  dueDate: "2026-09-01",
  currency: "USD",
  freelancer: {
    businessName: "Acme Studio",
    senderName: "Alex Morgan",
    email: "billing@acmestudio.com",
    address: "123 Market Street, Suite 400\nSan Francisco, CA 94105, USA",
    taxId: "TAX-12345678",
    logoUrl: "",
  },
  client: {
    name: "Horizon Labs Inc.",
    email: "accounts@horizonlabs.io",
    address: "456 Innovation Parkway\nNew York, NY 10001, USA",
    taxId: "EIN-88-1234567",
  },
  items: [
    {
      id: "sample-item-001",
      description: "Product design sprint: dashboard & design system",
      quantity: 1,
      unitPrice: 3200,
      taxRate: 0,
    },
    {
      id: "sample-item-002",
      description: "Frontend implementation (React + Tailwind)",
      quantity: 40,
      unitPrice: 85,
      taxRate: 10,
    },
    {
      id: "sample-item-003",
      description: "Illustration pack: onboarding & empty states",
      quantity: 3,
      unitPrice: 250,
      taxRate: 10,
    },
  ],
  discount: { type: "percentage", value: 5 },
  taxRate: 0,
  notes:
    "Thank you for your business! Payment is due within 14 days of issue.\nLate payments accrue a 1.5% monthly fee.",
  paymentInstructions:
    "Bank transfer - Global Bank Corp\nAccount: 1234 5678 9012 3456\nSWIFT: BANKUS33\nReference: INV-2026-0042",
  template: {
    accentColor: "#0f172a",
    fontFamily: "sans",
    layout: "compact",
  },
};
