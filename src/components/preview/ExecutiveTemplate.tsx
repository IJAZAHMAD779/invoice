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

export function ExecutiveTemplate({ invoice, totals, itemCalculations }: PreviewTemplateProps) {
  const { freelancer, client } = invoice;
  const accent = invoice.template.accentColor;
  const status = statusOf(invoice);
  const onAccent = isLightHex(accent) ? "#0f172a" : "#ffffff";
  const calculations = itemCalcMap(itemCalculations);
  const qrData = resolvePaymentQrData(invoice, totals);

  return (
    <div className="text-slate-900">
      {/* Executive Top Banner */}
      <div
        className="pdf-avoid-break -mx-8 -mt-8 mb-8 p-6 md:-mx-12 md:-mt-12 md:mb-8 md:p-8"
        style={{ backgroundColor: accent, color: onAccent }}
      >
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {freelancer.logoUrl ? (
              <div className="rounded-lg bg-white/95 p-2 shadow-sm">
                <img
                  src={freelancer.logoUrl}
                  alt={`${freelancer.businessName} logo`}
                  className="h-12 max-w-37.5 object-contain object-left"
                />
              </div>
            ) : (
              <span
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-white/20 text-lg font-bold backdrop-blur-sm"
              >
                {senderInitials(freelancer.businessName)}
              </span>
            )}
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                {freelancer.businessName || "Executive Services"}
              </h1>
              <p className="text-xs opacity-85">
                {freelancer.senderName || "Official Invoice"}
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-[11px] font-semibold tracking-[3px] uppercase opacity-85">
              Invoice Statement
            </p>
            <p className="font-mono text-2xl font-bold tracking-tight">{invoice.number}</p>
            <div className="mt-1 flex items-center justify-end gap-1.5 text-xs font-medium">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: STATUS_DOT_COLOR[status] }}
              />
              <span className="opacity-90">{status}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Corporate Metadata Cards */}
      <section className="pdf-avoid-break grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
          <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            From / Entity
          </p>
          <p className="mt-1 font-semibold text-slate-800">
            {freelancer.businessName || "Your Business"}
          </p>
          {freelancer.senderName ? (
            <p className="text-xs text-slate-600">{freelancer.senderName}</p>
          ) : null}
          {freelancer.email ? (
            <p className="text-xs text-slate-500">{freelancer.email}</p>
          ) : null}
          {freelancer.address ? (
            <p className="mt-1 text-xs whitespace-pre-line text-slate-500">
              {freelancer.address}
            </p>
          ) : null}
          {freelancer.taxId ? (
            <p className="mt-1.5 text-[11px] font-medium text-slate-500">
              Tax ID: {freelancer.taxId}
            </p>
          ) : null}
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Billed Recipient
            </p>
            <div className="text-right text-[11px] text-slate-500">
              <span>Issued: </span>
              <strong className="font-semibold text-slate-700">{formatDate(invoice.issueDate)}</strong>
            </div>
          </div>
          <p className="mt-1 font-semibold text-slate-800">{client.name || "Client Name"}</p>
          {client.email ? <p className="text-xs text-slate-500">{client.email}</p> : null}
          {client.address ? (
            <p className="mt-1 text-xs whitespace-pre-line text-slate-500">{client.address}</p>
          ) : null}
          <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-[11px]">
            {client.taxId ? (
              <span className="text-slate-500">Tax ID: {client.taxId}</span>
            ) : (
              <span />
            )}
            <span className="text-slate-600">
              Due Date: <strong className="font-semibold text-slate-900">{formatDate(invoice.dueDate)}</strong>
            </span>
          </div>
        </div>
      </section>

      {/* Table */}
      <table className="mt-6 w-full border-collapse text-sm">
        <thead>
          <tr className="border-y-2 border-slate-800 bg-slate-100/75 text-left text-xs font-bold text-slate-700 uppercase">
            <th className="py-2.5 pr-4 pl-3">Description</th>
            <th className="py-2.5 px-3 text-right">Qty</th>
            <th className="py-2.5 px-3 text-right">Price</th>
            <th className="py-2.5 px-3 text-right">Tax</th>
            <th className="py-2.5 pr-3 pl-3 text-right">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {invoice.items.map((item, index) => {
            const itemCalc = calculations.get(item.id);
            const lineTotal = itemCalc?.lineTotal ?? item.quantity * item.unitPrice;
            const lineTax = itemCalc?.taxAmount ?? 0;

            return (
              <tr
                key={item.id}
                className={`break-inside-avoid ${index % 2 === 1 ? "bg-slate-50/40" : ""}`}
              >
                <td className="py-3 pr-4 pl-3 align-top font-medium text-slate-800">
                  {item.description || `Line Item ${index + 1}`}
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
                <td className="py-3 pr-3 pl-3 text-right align-top font-semibold text-slate-900 tabular-nums">
                  {formatMoney(lineTotal, invoice.currency)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Totals Ledger */}
      <div className="pdf-avoid-break mt-6 flex items-end justify-between gap-4">
        {invoice.isPaid ? (
          <div className="pb-1 pl-2">
            <PaidStamp />
          </div>
        ) : <div />}

        <div className="w-full max-w-[320px] space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="flex justify-between text-xs text-slate-600">
            <span>Subtotal</span>
            <span className="font-semibold text-slate-800 tabular-nums">
              {formatMoney(totals.subtotal, invoice.currency)}
            </span>
          </div>

          {totals.discountAmount > 0 ? (
            <div className="flex justify-between text-xs text-emerald-700">
              <span>
                Discount{" "}
                {invoice.discount?.type === "percentage"
                  ? `(${invoice.discount.value}%)`
                  : ""}
              </span>
              <span className="font-semibold tabular-nums">
                -{formatMoney(totals.discountAmount, invoice.currency)}
              </span>
            </div>
          ) : null}

          {totals.taxAmount > 0 ? (
            <div className="flex justify-between text-xs text-slate-600">
              <span>Tax Total</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                +{formatMoney(totals.taxAmount, invoice.currency)}
              </span>
            </div>
          ) : null}

          <div
            className="flex items-center justify-between rounded-md p-2.5 font-bold"
            style={{ backgroundColor: accent, color: onAccent }}
          >
            <span className="text-xs uppercase tracking-wide">Total Amount Due</span>
            <span className="font-mono text-base tabular-nums">
              {formatMoney(totals.total, invoice.currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer / Instructions */}
      <footer className="pdf-avoid-break mt-8 grid gap-6 border-t border-slate-200 pt-6 sm:grid-cols-2">
        <div>
          <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            Payment Method & Terms
          </p>
          <div className="mt-1.5 flex items-start gap-4">
            <p className="min-w-0 flex-1 text-xs leading-relaxed whitespace-pre-line text-slate-600">
              {invoice.paymentInstructions || "Please remit payment before the due date."}
            </p>
            <PaymentQr url={qrData.url} image={qrData.image} size={96} />
          </div>
        </div>

        {invoice.notes.trim() !== "" ? (
          <div>
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Special Notes
            </p>
            <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-line text-slate-600">
              {invoice.notes}
            </p>
          </div>
        ) : null}
      </footer>
    </div>
  );
}
