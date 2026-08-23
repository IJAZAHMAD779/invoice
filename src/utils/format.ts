import type { CurrencyCode } from "../types/invoice";
import { currencySymbol } from "../types/invoice";
import { roundMoney } from "./calculations";

/** Format an amount with its currency symbol, e.g. `$1,240.00` / `Rs 84,000.00`. */
export function formatMoney(amount: number, code: CurrencyCode): string {
  const safe = roundMoney(Number.isFinite(amount) ? amount : 0);
  const formatted = Math.abs(safe).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const symbol = currencySymbol(code);
  const gap = /\$/.test(symbol) || symbol.length === 1 ? "" : " ";
  const sign = safe < 0 ? "\u2212" : "";
  return `${sign}${symbol}${gap}${formatted}`;
}

/** Format a percent value without trailing zeros, e.g. `10` -> `10%`, `12.5` -> `12.5%`. */
export function formatPercent(rate: number): string {
  const normalized = Number.isFinite(rate) ? rate : 0;
  const trimmed = String(roundMoney(normalized));
  return `${trimmed}%`;
}

/** Turn an invoice number into a safe download filename. */
export function pdfFileName(invoiceNumber: string): string {
  const slug = invoiceNumber
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `invoice-${slug || "draft"}.pdf`;
}
