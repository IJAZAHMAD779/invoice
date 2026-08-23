import { z } from "zod";

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

/** Dates bound to <input type="date"> stay editable mid-draft, so an empty
 *  string is a valid persisted state; anything present must be ISO YYYY-MM-DD. */
const DateStringSchema = z
  .string()
  .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), {
    error: "Date must be empty or an ISO YYYY-MM-DD string",
  });

/** Logo sources accepted by the uploader: empty, Base64 data URL, or remote URL. */
const LogoSourceSchema = z
  .string()
  .refine(
    (value) =>
      value === "" ||
      value.startsWith("data:image/") ||
      value.startsWith("http://") ||
      value.startsWith("https://"),
    { error: "Logo must be empty, a Base64 data URL, or an image URL" },
  );

const NonEmptyStringSchema = z.string().trim().min(1);

const PercentSchema = z.number().min(0).max(100);
const MoneySchema = z.number().min(0);

// ---------------------------------------------------------------------------
// Currency registry (PRD: USD $, EUR €, GBP £, CAD $, AUD $, PKR Rs, ...)
// ---------------------------------------------------------------------------

const CURRENCIES = [
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "EUR", symbol: "\u20AC", label: "Euro" },
  { code: "GBP", symbol: "\u00A3", label: "British Pound" },
  { code: "CAD", symbol: "CA$", label: "Canadian Dollar" },
  { code: "AUD", symbol: "A$", label: "Australian Dollar" },
  { code: "PKR", symbol: "Rs", label: "Pakistani Rupee" },
  { code: "INR", symbol: "\u20B9", label: "Indian Rupee" },
  { code: "AED", symbol: "AED", label: "UAE Dirham" },
] as const;

type CurrencyEntry = (typeof CURRENCIES)[number];

export type CurrencyCode = CurrencyEntry["code"];

export const CurrencyCodeSchema = z.enum(
  CURRENCIES.map((entry) => entry.code) as [CurrencyCode, ...CurrencyCode[]],
);

interface CurrencyMeta {
  readonly code: CurrencyCode;
  readonly symbol: string;
  readonly label: string;
}

export const CURRENCY_OPTIONS: readonly CurrencyMeta[] = CURRENCIES;

export function currencySymbol(code: CurrencyCode): string {
  return CURRENCY_OPTIONS.find((entry) => entry.code === code)?.symbol ?? code;
}

// ---------------------------------------------------------------------------
// Template customization (PRD: accent color from Linear palette, font toggle)
// ---------------------------------------------------------------------------

export const ACCENT_COLORS = [
  { name: "Black", value: "#0f172a" },
  { name: "Lavender", value: "#5e6ad2" },
  { name: "Iris", value: "#828fff" },
  { name: "Steel", value: "#7a7fad" },
  { name: "Emerald", value: "#27a644" },
  { name: "Amber", value: "#f2c94c" },
  { name: "Coral", value: "#eb5757" },
  { name: "Azure", value: "#4ea7fc" },
  { name: "Violet", value: "#9b7afb" },
] as const;

export type AccentColor = (typeof ACCENT_COLORS)[number]["value"];

const HexColorSchema = z
  .string()
  .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, { error: "Invalid hex color" });

export const FontFamilySchema = z.enum(["sans", "mono"]);

export type FontFamily = z.infer<typeof FontFamilySchema>;

// ---------------------------------------------------------------------------
// Preview layout variants
// ---------------------------------------------------------------------------

export const TemplateLayoutSchema = z.enum([
  "modern",
  "minimal",
  "classic",
  "executive",
  "editorial",
  "tech",
  "split",
  "compact",
]);

export type TemplateLayout = z.infer<typeof TemplateLayoutSchema>;

export const TEMPLATE_LAYOUTS: readonly {
  readonly id: TemplateLayout;
  readonly label: string;
}[] = [
  { id: "modern", label: "Modern" },
  { id: "minimal", label: "Minimal" },
  { id: "classic", label: "Classic" },
  { id: "executive", label: "Executive" },
  { id: "editorial", label: "Editorial" },
  { id: "tech", label: "Tech" },
  { id: "split", label: "Split" },
  { id: "compact", label: "Compact" },
];

// ---------------------------------------------------------------------------
// Domain models
// ---------------------------------------------------------------------------

export const FreelancerSchema = z.object({
  businessName: NonEmptyStringSchema,
  senderName: NonEmptyStringSchema,
  email: z.string(),
  address: z.string(),
  taxId: z.string(),
  logoUrl: LogoSourceSchema,
});

export const ClientSchema = z.object({
  name: NonEmptyStringSchema,
  email: z.string(),
  address: z.string(),
  taxId: z.string(),
});

export const DiscountTypeSchema = z.enum(["percentage", "fixed"]);

export const DiscountSchema = z.object({
  type: DiscountTypeSchema,
  /** Percentage (0-100) when type is "percentage"; absolute amount otherwise. */
  value: MoneySchema,
});

export const InvoiceItemSchema = z.object({
  id: NonEmptyStringSchema,
  description: z.string(),
  quantity: MoneySchema,
  unitPrice: MoneySchema,
  /** Optional line item discount */
  discount: DiscountSchema.nullable().optional(),
  /** Per-line tax/VAT rate in percent (0-100). */
  taxRate: PercentSchema,
});

export const InvoiceTemplateSchema = z.object({
  accentColor: HexColorSchema,
  fontFamily: FontFamilySchema,
  layout: TemplateLayoutSchema.default("modern"),
});

export const InvoiceSchema = z.object({
  id: NonEmptyStringSchema,
  number: NonEmptyStringSchema,
  issueDate: DateStringSchema,
  dueDate: DateStringSchema,
  currency: CurrencyCodeSchema,
  freelancer: FreelancerSchema,
  client: ClientSchema,
  items: z.array(InvoiceItemSchema),
  discount: DiscountSchema.nullable().optional(),
  /** Invoice-level tax/VAT applied after discount, in addition to line rates. */
  taxRate: PercentSchema,
  taxMode: z.enum(["single", "dual"]).optional(),
  taxLabel1: z.string().optional(),
  taxRate2: PercentSchema.optional(),
  taxLabel2: z.string().optional(),
  deposit: MoneySchema.nullable().optional(),
  isPaid: z.boolean().optional(),
  paidAt: z.string().optional(),
  paymentMethod: z.string().optional(),
  signatureUrl: z.string().optional(),
  signatoryName: z.string().optional(),
  notes: z.string(),
  paymentInstructions: z.string(),
  /** Optional payment link (PayPal.me, Stripe, crypto address, ...) rendered as a QR code. */
  paymentQrUrl: z.string().optional(),
  /** Optional uploaded custom QR code image (Base64 data URL or external URL). */
  paymentQrImage: z.string().optional(),
  /** Toggle between generating QR from payment link ("url") vs uploaded custom image ("image"). */
  paymentQrMode: z.enum(["url", "image"]).optional(),
  template: InvoiceTemplateSchema,
});

// ---------------------------------------------------------------------------
// Inferred types (single source of truth for the app)
// ---------------------------------------------------------------------------

export type DiscountType = z.infer<typeof DiscountTypeSchema>;
export type Discount = z.infer<typeof DiscountSchema>;
export type InvoiceTemplate = z.infer<typeof InvoiceTemplateSchema>;
export type Freelancer = z.infer<typeof FreelancerSchema>;
export type Client = z.infer<typeof ClientSchema>;
export type InvoiceItem = z.infer<typeof InvoiceItemSchema>;
export type Invoice = z.infer<typeof InvoiceSchema>;

// ---------------------------------------------------------------------------
// Computed results produced by the calculation engine (never persisted)
// ---------------------------------------------------------------------------

export interface ItemCalculation {
  readonly itemId: string;
  readonly grossAmount: number;
  readonly discountAmount: number;
  readonly taxableAmount: number;
  readonly taxAmount: number;
  readonly lineTotal: number;
}

export interface InvoiceTotals {
  readonly subtotal: number;
  readonly itemDiscountsTotal: number;
  readonly globalDiscountAmount: number;
  readonly totalDiscount: number;
  readonly discountAmount: number; // backward compatibility
  readonly tax1Label: string;
  readonly tax1Amount: number;
  readonly tax2Label: string;
  readonly tax2Amount: number;
  readonly taxAmount: number;
  readonly total: number;
  readonly deposit: number;
  readonly balanceDue: number;
}
