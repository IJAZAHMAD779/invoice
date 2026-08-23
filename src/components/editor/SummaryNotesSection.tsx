import { useRef, useState, type DragEvent } from "react";
import {
  Banknote,
  CheckCircle2,
  ImagePlus,
  Link2,
  PenTool,
  QrCode,
  Trash2,
  Upload,
} from "lucide-react";
import { useInvoice } from "../../hooks/useInvoice";
import { SectionCard } from "./SectionCard";
import { SuffixTextField, TextAreaField } from "../ui/fields";
import { SignatureModal } from "../modals/SignatureModal";
import { LEGAL_TERMS_PRESETS } from "../../utils/legalPresets";
import { currencySymbol } from "../../types/invoice";
import { formatMoney } from "../../utils/format";
import { cn } from "../../utils/cn";

function SwitchToggle({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        "relative h-5 w-9 shrink-0 rounded-full outline-none transition-colors duration-150 cursor-pointer",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60",
        checked ? "bg-primary" : "bg-hairline-strong hover:bg-hairline-tertiary",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-0.5 left-0.5 size-4 rounded-full transition-transform duration-150",
          checked ? "translate-x-4 bg-white" : "translate-x-0 bg-ink-subtle",
        )}
      />
    </button>
  );
}

function PaymentQrField() {
  const { invoice, updateInvoiceField } = useInvoice();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const mode = invoice.paymentQrMode ?? (invoice.paymentQrImage ? "image" : "url");

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please choose a valid image file (PNG, JPG, SVG, WebP).");
      return;
    }
    if (file.size > 1024 * 1024) {
      setError("Image file is too large (1 MB max).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateInvoiceField("paymentQrImage", reader.result);
        updateInvoiceField("paymentQrMode", "image");
        setError(null);
      }
    };
    reader.onerror = () => setError("Failed to read image file.");
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileUpload(file);
  };

  return (
    <div className="rounded-lg border border-hairline bg-surface-2/40 p-3.5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-hairline/60">
        <div className="flex items-center gap-1.5 min-w-0">
          <QrCode size={14} className="text-ink-subtle shrink-0" />
          <span className="text-xs font-medium text-ink truncate">Payment QR</span>
        </div>

        {/* Mode Toggle: Link vs Custom Image */}
        <div
          className="inline-flex rounded-md bg-surface-1 p-0.5 ring-1 ring-hairline shrink-0"
          role="group"
          aria-label="Payment QR source mode"
        >
          <button
            type="button"
            aria-pressed={mode === "url"}
            onClick={() => updateInvoiceField("paymentQrMode", "url")}
            className={cn(
              "flex items-center gap-1 rounded px-2 py-0.5 text-[10.5px] font-medium transition-colors outline-none",
              mode === "url"
                ? "bg-surface-2 text-ink shadow-xs"
                : "text-ink-tertiary hover:text-ink-subtle",
            )}
          >
            <Link2 size={11} />
            <span>Link</span>
          </button>
          <button
            type="button"
            aria-pressed={mode === "image"}
            onClick={() => updateInvoiceField("paymentQrMode", "image")}
            className={cn(
              "flex items-center gap-1 rounded px-2 py-0.5 text-[10.5px] font-medium transition-colors outline-none",
              mode === "image"
                ? "bg-surface-2 text-ink shadow-xs"
                : "text-ink-tertiary hover:text-ink-subtle",
            )}
          >
            <ImagePlus size={11} />
            <span>Custom QR</span>
          </button>
        </div>
      </div>

      <div className="mt-2.5">
        {mode === "url" ? (
          <div>
            <input
              type="text"
              placeholder="https://paypal.me/handle or payment URL"
              value={invoice.paymentQrUrl ?? ""}
              onChange={(e) => updateInvoiceField("paymentQrUrl", e.target.value)}
              className="w-full rounded bg-surface-1 border border-hairline px-2.5 py-1 text-xs text-ink placeholder:text-ink-tertiary focus:border-primary-focus outline-none"
            />
            <p className="mt-1 text-[10px] text-ink-tertiary leading-tight">
              Auto-generates a QR code linking to this payment URL.
            </p>
          </div>
        ) : (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) handleFileUpload(file);
              }}
              className="hidden"
            />

            {invoice.paymentQrImage ? (
              <div className="flex items-center justify-between gap-2 rounded border border-hairline bg-surface-1 p-1.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="size-10 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-white p-1 shadow-xs">
                    <img
                      src={invoice.paymentQrImage}
                      alt="Custom QR preview"
                      className="size-full object-contain [image-rendering:crisp-edges]"
                    />
                  </div>
                  <div className="min-w-0 text-[11px]">
                    <span className="font-medium text-ink truncate block">Custom QR Image</span>
                    <span className="text-[9.5px] text-emerald-400">Placed on invoice & PDF</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded border border-hairline px-2 py-0.5 text-[10px] font-medium text-ink-subtle hover:bg-surface-2 hover:text-ink transition-colors"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateInvoiceField("paymentQrImage", undefined);
                      setError(null);
                    }}
                    className="rounded p-1 text-ink-tertiary hover:text-[#eb5757] transition-colors"
                    title="Remove custom QR"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "flex cursor-pointer items-center justify-center gap-2 rounded border border-dashed px-3 py-1.75 text-center transition-colors",
                  dragActive
                    ? "border-primary-focus bg-surface-2"
                    : "border-hairline bg-surface-1/60 hover:border-hairline-strong hover:bg-surface-1",
                )}
              >
                <Upload size={13} className="text-ink-tertiary" />
                <span className="text-xs text-ink-subtle">
                  Upload QR image (or drag & drop)
                </span>
              </div>
            )}

            {error ? (
              <p className="mt-1 text-[10px] text-[#eb5757]">{error}</p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

export function SummaryNotesSection() {
  const { invoice, totals, updateInvoiceField } = useInvoice();
  const symbol = currencySymbol(invoice.currency);
  const discount = invoice.discount;
  const [sigModalOpen, setSigModalOpen] = useState(false);

  const setDiscount = (patch: Partial<NonNullable<typeof discount>>) => {
    if (!discount) return;
    updateInvoiceField("discount", { ...discount, ...patch });
  };

  const appendLegalPreset = (text: string) => {
    const existing = invoice.notes.trim();
    const nextNotes = existing ? `${existing}\n\n${text}` : text;
    updateInvoiceField("notes", nextNotes);
  };

  return (
    <SectionCard title="Summary & Financial Settings" icon={Banknote}>
      <div className="flex flex-col gap-5">
        {/* Row 1: Financial Adjustments (Discount, Tax, Deposit) */}
        <div className="grid gap-4 sm:grid-cols-3">
          {/* Global Discount */}
          <div className="flex flex-col justify-between rounded-lg border border-hairline bg-surface-2/40 p-3.5">
            <div className="flex items-center justify-between pb-2">
              <span className="text-xs font-medium uppercase tracking-wider text-ink-subtle">Discount</span>
              <SwitchToggle
                checked={discount !== null && discount !== undefined}
                label="Enable discount"
                onToggle={() =>
                  updateInvoiceField(
                    "discount",
                    discount ? null : { type: "percentage", value: 0 },
                  )
                }
              />
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              <div className="flex-1">
                <SuffixTextField
                  label="Discount value"
                  labelHidden
                  id="discount-value"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={discount?.type === "percentage" ? 100 : undefined}
                  step={discount?.type === "percentage" ? "0.5" : "0.01"}
                  placeholder="0"
                  suffix={discount?.type === "percentage" ? "%" : symbol}
                  disabled={!discount}
                  value={discount ? String(discount.value === 0 ? "" : discount.value) : ""}
                  onChange={(event) => {
                    const parsed = event.target.value === "" ? Number.NaN : Number(event.target.value);
                    if (!Number.isFinite(parsed)) {
                      setDiscount({ value: 0 });
                    } else if (discount?.type === "percentage") {
                      setDiscount({ value: Math.min(100, Math.max(0, parsed)) });
                    } else {
                      setDiscount({ value: Math.max(0, parsed) });
                    }
                  }}
                />
              </div>
              {discount ? (
                <button
                  type="button"
                  title="Toggle percentage or fixed amount"
                  onClick={() =>
                    updateInvoiceField("discount", {
                      type: discount.type === "percentage" ? "fixed" : "percentage",
                      value: 0,
                    })
                  }
                  className="rounded-lg bg-surface-2 px-2 py-2 text-xs font-bold text-ink hover:bg-surface-3 ring-1 ring-hairline"
                >
                  {discount.type === "percentage" ? "%" : symbol}
                </button>
              ) : null}
            </div>
          </div>

          {/* Tax Rate */}
          <div className="flex flex-col justify-between rounded-lg border border-hairline bg-surface-2/40 p-3.5">
            <div className="flex items-center justify-between pb-2">
              <span className="text-xs font-medium uppercase tracking-wider text-ink-subtle">
                {invoice.taxLabel1 || "Global Tax"}
              </span>
              <div className="flex items-center gap-1" role="group">
                {[0, 5, 10, 18, 20].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => updateInvoiceField("taxRate", rate)}
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors",
                      invoice.taxRate === rate ? "bg-primary text-white" : "text-ink-subtle hover:text-ink",
                    )}
                  >
                    {rate}%
                  </button>
                ))}
              </div>
            </div>
            <div className="pt-1">
              <SuffixTextField
                label="Tax Rate"
                labelHidden
                id="global-tax"
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step="0.1"
                suffix="%"
                placeholder="0"
                value={invoice.taxRate === 0 ? "" : String(invoice.taxRate)}
                onChange={(event) => {
                  const parsed = event.target.value === "" ? Number.NaN : Number(event.target.value);
                  updateInvoiceField("taxRate", Number.isFinite(parsed) ? Math.min(100, Math.max(0, parsed)) : 0);
                }}
              />
            </div>
          </div>

          {/* Deposit / Advance Paid */}
          <div className="flex flex-col justify-between rounded-lg border border-hairline bg-surface-2/40 p-3.5">
            <div className="flex items-center justify-between pb-2">
              <span className="text-xs font-medium uppercase tracking-wider text-ink-subtle">Deposit Paid</span>
              <span className="text-[10px] text-ink-tertiary">Advance</span>
            </div>
            <div className="pt-1">
              <SuffixTextField
                label="Deposit Paid"
                labelHidden
                id="deposit-paid"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                suffix={symbol}
                placeholder="0.00"
                value={invoice.deposit ? String(invoice.deposit) : ""}
                onChange={(e) => {
                  const parsed = e.target.value === "" ? 0 : Number(e.target.value);
                  updateInvoiceField("deposit", Math.max(0, parsed));
                }}
              />
            </div>
          </div>
        </div>

        {/* Row 2: Status, Signature & Payment Link in clean horizontal strip */}
        <div className="grid gap-4 sm:grid-cols-3">
          {/* Mark as Paid / Receipt Switch */}
          <div className="rounded-lg border border-hairline bg-surface-2/40 p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className={invoice.isPaid ? "text-emerald-400" : "text-ink-tertiary"} />
                <span className="text-xs font-medium text-ink">Mark as PAID</span>
              </div>
              <SwitchToggle
                checked={invoice.isPaid ?? false}
                label="Mark invoice as paid"
                onToggle={() => {
                  const nextPaid = !invoice.isPaid;
                  updateInvoiceField("isPaid", nextPaid);
                  if (nextPaid && !invoice.paidAt) {
                    updateInvoiceField("paidAt", new Date().toISOString().slice(0, 10));
                  }
                }}
              />
            </div>
            {invoice.isPaid ? (
              <div className="mt-2.5 flex items-center gap-2 pt-2 border-t border-hairline">
                <input
                  type="date"
                  value={invoice.paidAt ?? ""}
                  onChange={(e) => updateInvoiceField("paidAt", e.target.value)}
                  className="w-full rounded bg-surface-1 border border-hairline px-2 py-1 text-xs text-ink"
                />
              </div>
            ) : null}
          </div>

          {/* Digital Signature */}
          <div className="rounded-lg border border-hairline bg-surface-2/40 p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PenTool size={14} className="text-ink-subtle" />
                <span className="text-xs font-medium text-ink">Signature</span>
              </div>
              {invoice.signatureUrl ? (
                <button
                  type="button"
                  aria-label="Remove signature"
                  onClick={() => {
                    updateInvoiceField("signatureUrl", undefined);
                    updateInvoiceField("signatoryName", undefined);
                  }}
                  className="text-ink-tertiary hover:text-[#eb5757]"
                >
                  <Trash2 size={13} strokeWidth={2} />
                </button>
              ) : null}
            </div>

            <div className="mt-2 flex items-center justify-between">
              {invoice.signatureUrl ? (
                <div className="flex items-center gap-2 truncate">
                  <img
                    src={invoice.signatureUrl}
                    alt="Signature"
                    className="h-6 max-w-20 object-contain rounded bg-white px-1"
                  />
                  <button
                    type="button"
                    onClick={() => setSigModalOpen(true)}
                    className="text-[11px] text-primary-focus hover:underline font-medium truncate"
                  >
                    {invoice.signatoryName || "Edit"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setSigModalOpen(true)}
                  className="w-full rounded bg-surface-1 border border-hairline py-1 text-xs font-medium text-ink-subtle hover:text-ink transition-colors"
                >
                  + Add Signature
                </button>
              )}
            </div>
          </div>

          {/* Payment QR / Custom QR Image Control */}
          <PaymentQrField />
        </div>

        {/* Row 3: Totals Ledger Banner */}
        <div className="rounded-xl border border-hairline bg-canvas p-4 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-ink-tertiary block">Gross Subtotal</span>
              <p className="font-mono text-sm font-semibold text-ink mt-0.5">
                {formatMoney(totals.subtotal, invoice.currency)}
              </p>
            </div>

            {totals.totalDiscount > 0 ? (
              <div className="text-left sm:text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500 block">Discount</span>
                <p className="font-mono text-sm font-semibold text-emerald-400 mt-0.5">
                  -{formatMoney(totals.totalDiscount, invoice.currency)}
                </p>
              </div>
            ) : null}

            <div className="text-left sm:text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-ink-tertiary block">
                Tax ({invoice.taxRate}%)
              </span>
              <p className="font-mono text-sm font-semibold text-ink mt-0.5">
                +{formatMoney(totals.taxAmount, invoice.currency)}
              </p>
            </div>

            <div className="rounded-lg bg-surface-2/60 px-5 py-2.5 border border-hairline text-left sm:text-right sm:min-w-60 md:min-w-70 shadow-xs">
              <span className="text-[10px] font-black uppercase tracking-wider text-ink-subtle block">
                {totals.deposit > 0 ? "Balance Due" : "Total Amount"}
              </span>
              <p className="font-mono text-lg font-black text-ink mt-0.5">
                {formatMoney(totals.deposit > 0 ? totals.balanceDue : totals.total, invoice.currency)}
              </p>
            </div>
          </div>
        </div>

        {/* Row 4: Payment Instructions & Public Notes with Legal Presets */}
        <div className="grid gap-4 lg:grid-cols-2 border-t border-hairline pt-4">
          <div>
            <TextAreaField
              label="Payment instructions"
              id="payment-instructions"
              rows={4}
              placeholder={"Bank transfer - Bank Name\nAccount / IBAN: 1234 5678 9012 3456\nRouting / SWIFT: BANKUS33\nReference: invoice number"}
              value={invoice.paymentInstructions}
              onChange={(event) => updateInvoiceField("paymentInstructions", event.target.value)}
            />
          </div>

          <div>
            <div className="flex items-center justify-between pb-1.5">
              <span className="text-xs font-medium tracking-[0.3px] text-ink-subtle uppercase">
                Public Notes & Legal Terms
              </span>
              <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Legal terms presets">
                {LEGAL_TERMS_PRESETS.slice(0, 3).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => appendLegalPreset(preset.text)}
                    title={preset.text}
                    className="rounded bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium text-ink-subtle transition-colors hover:bg-surface-3 hover:text-ink"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <TextAreaField
              label="Public notes"
              labelHidden
              id="public-notes"
              rows={4}
              placeholder="Thank you for your business! Payment is due within 14 days of issue."
              value={invoice.notes}
              onChange={(event) => updateInvoiceField("notes", event.target.value)}
            />
          </div>
        </div>
      </div>

      <SignatureModal
        open={sigModalOpen}
        currentSignatureUrl={invoice.signatureUrl}
        currentSignatoryName={invoice.signatoryName}
        onSave={(url, name) => {
          updateInvoiceField("signatureUrl", url || undefined);
          updateInvoiceField("signatoryName", name || undefined);
        }}
        onClose={() => setSigModalOpen(false)}
      />
    </SectionCard>
  );
}
