import type {
  Discount,
  Invoice,
  InvoiceItem,
  InvoiceTotals,
  ItemCalculation,
} from "../types/invoice";

// ---------------------------------------------------------------------------
// Rounding: all monetary values are normalized to 2 decimal places so float
// inaccuracies do not compound across line items or tax tallies.
// ---------------------------------------------------------------------------

const SCALE = 10 ** 2;

/** Round to 2 decimal places, half-away-from-zero; non-finite input yields 0. */
export function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(Math.abs(amount) * SCALE + Number.EPSILON) / SCALE * Math.sign(amount);
}

// ---------------------------------------------------------------------------
// Line items
// ---------------------------------------------------------------------------

/** Per-line result: gross (qty x price), item discount, tax, and the payable line total. */
export function calculateItem(item: InvoiceItem): ItemCalculation {
  const grossAmount = roundMoney(item.quantity * item.unitPrice);
  const discountAmount = calculateDiscount(grossAmount, item.discount);
  const taxableAmount = roundMoney(Math.max(grossAmount - discountAmount, 0));
  const taxAmount = roundMoney((taxableAmount * item.taxRate) / 100);
  return {
    itemId: item.id,
    grossAmount,
    discountAmount,
    taxableAmount,
    taxAmount,
    lineTotal: roundMoney(taxableAmount + taxAmount),
  };
}

export function calculateItems(items: readonly InvoiceItem[]): ItemCalculation[] {
  return items.map(calculateItem);
}

// ---------------------------------------------------------------------------
// Discounts
// ---------------------------------------------------------------------------

/**
 * Resolve a discount against the subtotal.
 * Percentage discounts scale with the subtotal; fixed discounts are capped at
 * the subtotal so an invoice can never go negative from over-discounting.
 */
export function calculateDiscount(
  subtotal: number,
  discount: Discount | null | undefined,
): number {
  if (!discount || !(subtotal > 0)) return 0;
  const raw =
    discount.type === "percentage" ? (subtotal * discount.value) / 100 : discount.value;
  return roundMoney(Math.min(Math.max(raw, 0), subtotal));
}

// ---------------------------------------------------------------------------
// Invoice totals
// ---------------------------------------------------------------------------

export const EMPTY_TOTALS: InvoiceTotals = {
  subtotal: 0,
  itemDiscountsTotal: 0,
  globalDiscountAmount: 0,
  totalDiscount: 0,
  discountAmount: 0,
  tax1Label: "Tax",
  tax1Amount: 0,
  tax2Label: "Secondary Tax",
  tax2Amount: 0,
  taxAmount: 0,
  total: 0,
  deposit: 0,
  balanceDue: 0,
};

/**
 * Compute invoice-level totals.
 */
export function calculateInvoice(invoice: Invoice): InvoiceTotals {
  if (invoice.items.length === 0) return EMPTY_TOTALS;

  const calculations = calculateItems(invoice.items);

  const subtotal = roundMoney(
    calculations.reduce((sum, calc) => sum + calc.grossAmount, 0),
  );
  const itemDiscountsTotal = roundMoney(
    calculations.reduce((sum, calc) => sum + calc.discountAmount, 0),
  );
  const postItemDiscountSubtotal = roundMoney(Math.max(subtotal - itemDiscountsTotal, 0));

  const globalDiscountAmount = calculateDiscount(postItemDiscountSubtotal, invoice.discount);
  const totalDiscount = roundMoney(itemDiscountsTotal + globalDiscountAmount);
  const taxableBase = roundMoney(Math.max(postItemDiscountSubtotal - globalDiscountAmount, 0));

  const lineTaxTotal = roundMoney(
    calculations.reduce((sum, calc) => sum + calc.taxAmount, 0),
  );
  const tax1Amount = roundMoney(lineTaxTotal + (taxableBase * (invoice.taxRate ?? 0)) / 100);
  const tax2Amount = invoice.taxMode === "dual" && (invoice.taxRate2 ?? 0) > 0
    ? roundMoney((taxableBase * (invoice.taxRate2 ?? 0)) / 100)
    : 0;

  const taxAmount = roundMoney(tax1Amount + tax2Amount);
  const total = roundMoney(Math.max(taxableBase + taxAmount, 0));
  const deposit = roundMoney(Math.min(Math.max(invoice.deposit ?? 0, 0), total));
  const balanceDue = roundMoney(Math.max(total - deposit, 0));

  return {
    subtotal,
    itemDiscountsTotal,
    globalDiscountAmount,
    totalDiscount,
    discountAmount: totalDiscount,
    tax1Label: invoice.taxLabel1?.trim() || "Tax",
    tax1Amount,
    tax2Label: invoice.taxLabel2?.trim() || "Secondary Tax",
    tax2Amount,
    taxAmount,
    total,
    deposit,
    balanceDue,
  };
}
