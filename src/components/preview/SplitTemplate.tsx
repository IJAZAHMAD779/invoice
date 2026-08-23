import { formatMoney, formatPercent } from "../../utils/format";
import { isLightHex } from "../../utils/color";
import {
  formatDate,
  itemCalcMap,
  PaidStamp,
  resolvePaymentQrData,
  senderInitials,
  statusOf,
  STATUS_DOT_COLOR,
  type PreviewTemplateProps,
} from "./template-shared";
import { PaymentQr } from "./PaymentQr";

export function SplitTemplate({ invoice, totals, itemCalculations }: PreviewTemplateProps) {
  const { freelancer, client } = invoice;
  const accent = invoice.template.accentColor;
  const status = statusOf(invoice);
  const onAccent = isLightHex(accent) ? "#0f172a" : "#ffffff";
  const calculations = itemCalcMap(itemCalculations);
  const qrData = resolvePaymentQrData(invoice, totals);

  return (
    <div className="text-slate-800">
      {/* Top Accent Strip */}
      <div
        aria-hidden="true"
        className="paper-accent-strip -mx-8 -mt-8 mb-6 h-2 md:-mx-12 md:-mt-12 md:mb-8"
        style={{ backgroundColor: accent }}
      />

      {/* Split Top Header Block */}
      <header className="pdf-avoid-break grid gap-4 sm:grid-cols-2">
        {/* Left Split Card: Sender & Branding */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/75 p-4.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3.5">
              {freelancer.logoUrl ? (
                <img
                  src={freelancer.logoUrl}
                  alt={`${freelancer.businessName} logo`}
                  className="h-12 max-w-35 object-contain object-left"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-lg font-bold shadow-sm"
                  style={{ backgroundColor: accent, color: onAccent }}
                >
                  {senderInitials(freelancer.businessName)}
                </span>
              )}
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold text-slate-900">
                  {freelancer.businessName || "Business Services"}
                </h1>
                <p className="truncate text-xs text-slate-500">{freelancer.senderName}</p>
              </div>
            </div>

            <div className="mt-3.5 space-y-0.5 text-xs text-slate-600">
              {freelancer.email ? <p>{freelancer.email}</p> : null}
              {freelancer.address ? (
                <p className="whitespace-pre-line text-slate-500">{freelancer.address}</p>
              ) : null}
              {freelancer.taxId ? (
                <p className="text-[11px] font-medium text-slate-400">Tax ID: {freelancer.taxId}</p>
              ) : null}
            </div>
          </div>

          <div className="mt-3 border-t border-slate-200 pt-2 text-[11px] text-slate-500">
            <span>Issued: </span>
            <strong className="font-semibold text-slate-800">{formatDate(invoice.issueDate)}</strong>
          </div>
        </div>

        {/* Right Split Card: Client & Invoice Info */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/75 p-4.5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Billed To
                </p>
                <p className="mt-1 font-bold text-slate-900 text-sm">{client.name || "Client Name"}</p>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                  Invoice
                </p>
                <p className="font-mono text-base font-bold text-slate-900">{invoice.number}</p>
              </div>
            </div>

            <div className="mt-3 space-y-0.5 text-xs text-slate-600">
              {client.email ? <p>{client.email}</p> : null}
              {client.address ? (
                <p className="whitespace-pre-line text-slate-500">{client.address}</p>
              ) : null}
              {client.taxId ? (
                <p className="text-[11px] font-medium text-slate-400">Tax ID: {client.taxId}</p>
              ) : null}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: STATUS_DOT_COLOR[status] }}
              />
              <span className="font-medium text-slate-600">{status}</span>
            </div>
            <div>
              <span className="text-slate-500">Due: </span>
              <strong className="font-semibold" style={{ color: accent }}>
                {formatDate(invoice.dueDate)}
              </strong>
            </div>
          </div>
        </div>
      </header>

      {/* Full Width Table (Never distorted) */}
      <table className="mt-6 w-full border-collapse text-sm">
        <thead>
          <tr className="border-y-2 border-slate-800 bg-slate-100/80 text-left text-xs font-bold text-slate-700 uppercase">
            <th className="py-2.5 px-3">Item Description</th>
            <th className="py-2.5 px-3 text-right">Qty</th>
            <th className="py-2.5 px-3 text-right">Unit Price</th>
            <th className="py-2.5 px-3 text-right">Tax</th>
            <th className="py-2.5 px-3 text-right">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {invoice.items.map((item, index) => {
            const itemCalc = calculations.get(item.id);
            const lineTotal = itemCalc?.lineTotal ?? item.quantity * item.unitPrice;
            const lineTax = itemCalc?.taxAmount ?? 0;

            return (
              <tr key={item.id} className="break-inside-avoid">
                <td className="py-3 px-3 align-top font-medium text-slate-900">
                  {item.description || `Item ${index + 1}`}
                </td>
                <td className="py-3 px-3 text-right align-top text-slate-600 tabular-nums">
                  {item.quantity}
                </td>
                <td className="py-3 px-3 text-right align-top text-slate-600 tabular-nums">
                  {formatMoney(item.unitPrice, invoice.currency)}
                </td>
                <td className="py-3 px-3 text-right align-top text-xs text-slate-500 tabular-nums">
                  {item.taxRate > 0
                    ? `${formatPercent(item.taxRate)} (${formatMoney(lineTax, invoice.currency)})`
                    : "0%"}
                </td>
                <td className="py-3 px-3 text-right align-top font-bold text-slate-900 tabular-nums">
                  {formatMoney(lineTotal, invoice.currency)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Split Bottom Block: Instructions & QR on Left, Ledger on Right */}
      <footer className="pdf-avoid-break mt-6 grid gap-6 border-t-2 border-slate-800 pt-5 sm:grid-cols-12">
        {/* Left: Payment Info with Guaranteed QR */}
        <div className="sm:col-span-7 space-y-3">
          <div>
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Payment Instructions
            </p>
            <div className="mt-1.5 flex items-start gap-4">
              <p className="min-w-0 flex-1 text-xs leading-relaxed whitespace-pre-line text-slate-600">
                {invoice.paymentInstructions || "Please remit payment via bank transfer or scan the QR code."}
              </p>
              <PaymentQr url={qrData.url} image={qrData.image} size={100} />
            </div>
            {invoice.isPaid ? (
              <div className="mt-3 flex justify-start">
                <PaidStamp />
              </div>
            ) : null}
          </div>

          {invoice.notes.trim() !== "" ? (
            <div className="border-t border-slate-200 pt-2.5">
              <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Notes
              </p>
              <p className="mt-1 text-xs leading-relaxed whitespace-pre-line text-slate-600">
                {invoice.notes}
              </p>
            </div>
          ) : null}
        </div>

        {/* Right: Totals Ledger */}
        <div className="sm:col-span-5 sm:justify-self-end w-full max-w-70 space-y-2 rounded-xl bg-slate-50 p-4 border border-slate-200">
          <div className="flex justify-between text-xs text-slate-600">
            <span>Subtotal</span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {formatMoney(totals.subtotal, invoice.currency)}
            </span>
          </div>

          {totals.discountAmount > 0 ? (
            <div className="flex justify-between text-xs text-emerald-700">
              <span>Discount</span>
              <span className="font-semibold tabular-nums">
                -{formatMoney(totals.discountAmount, invoice.currency)}
              </span>
            </div>
          ) : null}

          {totals.taxAmount > 0 ? (
            <div className="flex justify-between text-xs text-slate-600">
              <span>Tax Total</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                +{formatMoney(totals.taxAmount, invoice.currency)}
              </span>
            </div>
          ) : null}

          <div
            className="flex items-baseline justify-between rounded-lg p-2.5 font-bold"
            style={{ backgroundColor: accent, color: onAccent }}
          >
            <span className="text-xs uppercase tracking-wide">Total Due</span>
            <span className="font-mono text-base tabular-nums">
              {formatMoney(totals.total, invoice.currency)}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
