import type { ComponentType } from "react";
import type {
  Invoice,
  InvoiceTotals,
  ItemCalculation,
} from "../../types/invoice";
import type { InvoiceStatus } from "../../utils/invoiceStatus";
import { deriveStatus } from "../../utils/invoiceStatus";

export { PaidStamp } from "./PaidStamp";
export { SignatureWell } from "./SignatureWell";

export interface PreviewTemplateProps {
  readonly invoice: Invoice;
  readonly totals: InvoiceTotals;
  readonly itemCalculations: ItemCalculation[];
}

export type PreviewTemplateComponent = ComponentType<PreviewTemplateProps>;

export function formatDate(iso: string): string {
  if (!iso) return "-";
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function senderInitials(businessName: string): string {
  return (
    businessName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "IN"
  );
}

export function statusOf(invoice: Invoice): InvoiceStatus {
  return deriveStatus(invoice.issueDate, invoice.dueDate);
}

export const STATUS_DOT_COLOR: Record<InvoiceStatus, string> = {
  Draft: "#94a3b8",
  Issued: "#27a644",
  Overdue: "#eb5757",
};

export function itemCalcMap(
  calculations: readonly ItemCalculation[],
): Map<string, ItemCalculation> {
  return new Map(calculations.map((calc) => [calc.itemId, calc]));
}

export interface PaymentQrData {
  url?: string;
  image?: string;
}

export function resolvePaymentQrData(invoice: Invoice, _totals?: InvoiceTotals): PaymentQrData {
  const isImageMode =
    invoice.paymentQrMode === "image" ||
    (!invoice.paymentQrMode && Boolean(invoice.paymentQrImage && invoice.paymentQrImage.trim() !== ""));

  if (isImageMode && invoice.paymentQrImage && invoice.paymentQrImage.trim() !== "") {
    return { image: invoice.paymentQrImage.trim() };
  }

  if (invoice.paymentQrUrl && invoice.paymentQrUrl.trim() !== "") {
    return { url: invoice.paymentQrUrl.trim() };
  }

  return {};
}

export function resolvePaymentQrUrl(invoice: Invoice, _totals?: InvoiceTotals): string {
  if (invoice.paymentQrUrl && invoice.paymentQrUrl.trim() !== "") {
    return invoice.paymentQrUrl.trim();
  }
  return "";
}
