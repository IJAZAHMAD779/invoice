import { formatMoney, formatPercent } from "../../utils/format";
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

export function EditorialTemplate({ invoice, totals, itemCalculations }: PreviewTemplateProps) {
  const { freelancer, client } = invoice;
  const accent = invoice.template.accentColor;
  const status = statusOf(invoice);
  const calculations = itemCalcMap(itemCalculations);
  const qrData = resolvePaymentQrData(invoice, totals);

  return (
    <div className="text-stone-900">
      {/* Header */}
      <header className="pdf-avoid-break border-b-2 border-stone-900 pb-6">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex items-center gap-4">
            {freelancer.logoUrl ? (
              <img
                src={freelancer.logoUrl}
                alt={`${freelancer.businessName} logo`}
                className="h-14 max-w-40 object-contain object-left"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-none border border-stone-900 text-base font-semibold tracking-wider text-stone-900 uppercase"
              >
                {senderInitials(freelancer.businessName)}
              </span>
            )}
            <div>
              <h1 className="text-2xl font-normal tracking-tight">
                {freelancer.businessName || "Creative Studio"}
              </h1>
              <p className="text-xs font-light tracking-wide text-stone-500 uppercase">
                {freelancer.senderName || "Studio Practice"}
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-3xl font-light tracking-tight text-stone-900">
              INVOICE
            </p>
            <p className="font-mono text-xs tracking-widest text-stone-500 uppercase">
              NO. {invoice.number}
            </p>
            <div className="mt-1 flex items-center justify-end gap-1.5 text-xs text-stone-600">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: STATUS_DOT_COLOR[status] }}
              />
              <span className="capitalize">{status}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Editorial 3-Column Info Bar */}
      <section className="pdf-avoid-break grid gap-6 border-b border-stone-300 py-6 sm:grid-cols-3">
        <div>
          <p className="text-[10px] font-semibold tracking-[2px] text-stone-400 uppercase">
            From
          </p>
          <p className="mt-2 text-sm font-medium text-stone-800">{freelancer.businessName}</p>
          {freelancer.email ? (
            <p className="text-xs text-stone-500">{freelancer.email}</p>
          ) : null}
          {freelancer.address ? (
            <p className="mt-1 text-xs whitespace-pre-line text-stone-500">
              {freelancer.address}
            </p>
          ) : null}
          {freelancer.taxId ? (
            <p className="mt-1.5 text-xs text-stone-400">VAT/Tax: {freelancer.taxId}</p>
          ) : null}
        </div>

        <div>
          <p className="text-[10px] font-semibold tracking-[2px] text-stone-400 uppercase">
            Billed To
          </p>
          <p className="mt-2 text-sm font-medium text-stone-800">{client.name || "Client Name"}</p>
          {client.email ? (
            <p className="text-xs text-stone-500">{client.email}</p>
          ) : null}
          {client.address ? (
            <p className="mt-1 text-xs whitespace-pre-line text-stone-500">
              {client.address}
            </p>
          ) : null}
          {client.taxId ? (
            <p className="mt-1.5 text-xs text-stone-400">Tax ID: {client.taxId}</p>
          ) : null}
        </div>

        <div className="space-y-2 sm:text-right">
          <div>
            <p className="text-[10px] font-semibold tracking-[2px] text-stone-400 uppercase">
              Date Issued
            </p>
            <p className="mt-0.5 text-sm font-medium text-stone-800">
              {formatDate(invoice.issueDate)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-[2px] text-stone-400 uppercase">
              Payment Due
            </p>
            <p className="mt-0.5 text-sm font-semibold" style={{ color: accent }}>
              {formatDate(invoice.dueDate)}
            </p>
          </div>
        </div>
      </section>

      {/* Table */}
      <table className="mt-6 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-stone-900 text-left text-[11px] font-medium tracking-wider text-stone-500 uppercase">
            <th className="py-3 pr-4 font-normal">Service Description</th>
            <th className="py-3 px-3 text-right font-normal">Qty</th>
            <th className="py-3 px-3 text-right font-normal">Rate</th>
            <th className="py-3 px-3 text-right font-normal">Tax</th>
            <th className="py-3 pl-3 text-right font-normal">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200">
          {invoice.items.map((item, index) => {
            const itemCalc = calculations.get(item.id);
            const lineTotal = itemCalc?.lineTotal ?? item.quantity * item.unitPrice;
            const lineTax = itemCalc?.taxAmount ?? 0;

            return (
              <tr key={item.id} className="break-inside-avoid">
                <td className="py-3.5 pr-4 align-top">
                  <span className="font-medium text-stone-900">
                    {item.description || `Item ${index + 1}`}
                  </span>
                </td>
                <td className="py-3.5 px-3 text-right align-top text-stone-600 tabular-nums">
                  {item.quantity}
                </td>
                <td className="py-3.5 px-3 text-right align-top text-stone-600 tabular-nums">
                  {formatMoney(item.unitPrice, invoice.currency)}
                </td>
                <td className="py-3.5 px-3 text-right align-top text-xs text-stone-500 tabular-nums">
                  {item.taxRate > 0
                    ? `${formatPercent(item.taxRate)} (${formatMoney(lineTax, invoice.currency)})`
                    : "-"}
                </td>
                <td className="py-3.5 pl-3 text-right align-top font-medium text-stone-900 tabular-nums">
                  {formatMoney(lineTotal, invoice.currency)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Editorial Totals */}
      <div className="pdf-avoid-break mt-6 flex items-end justify-between gap-4">
        {invoice.isPaid ? (
          <div className="pb-1 pl-2">
            <PaidStamp />
          </div>
        ) : <div />}

        <div className="w-full max-w-75 border-t-2 border-stone-900 pt-4">
          <div className="flex justify-between py-1 text-xs text-stone-600">
            <span className="tracking-wide uppercase">Subtotal</span>
            <span className="font-medium text-stone-800 tabular-nums">
              {formatMoney(totals.subtotal, invoice.currency)}
            </span>
          </div>

          {totals.discountAmount > 0 ? (
            <div className="flex justify-between py-1 text-xs text-emerald-800">
              <span className="tracking-wide uppercase">Discount</span>
              <span className="font-medium tabular-nums">
                -{formatMoney(totals.discountAmount, invoice.currency)}
              </span>
            </div>
          ) : null}

          {totals.taxAmount > 0 ? (
            <div className="flex justify-between py-1 text-xs text-stone-600">
              <span className="tracking-wide uppercase">Tax</span>
              <span className="font-medium text-stone-800 tabular-nums">
                +{formatMoney(totals.taxAmount, invoice.currency)}
              </span>
            </div>
          ) : null}

          <div className="mt-3 flex items-baseline justify-between border-t border-stone-300 pt-3">
            <span className="text-xs font-semibold tracking-[1.5px] uppercase">
              Total Due
            </span>
            <span className="font-serif text-2xl font-bold tracking-tight text-stone-900 tabular-nums">
              {formatMoney(totals.total, invoice.currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="pdf-avoid-break mt-10 grid gap-8 border-t border-stone-200 pt-6 sm:grid-cols-2">
        <div>
          <p className="text-[10px] font-semibold tracking-[2px] text-stone-400 uppercase">
            Transfer Information
          </p>
          <div className="mt-2 flex items-start gap-4">
            <p className="min-w-0 flex-1 text-xs leading-relaxed whitespace-pre-line text-stone-600">
              {invoice.paymentInstructions || "Direct bank transfer appreciated upon receipt."}
            </p>
            <PaymentQr url={qrData.url} image={qrData.image} size={96} />
          </div>
        </div>

        {invoice.notes.trim() !== "" ? (
          <div>
            <p className="text-[10px] font-semibold tracking-[2px] text-stone-400 uppercase">
              Client Memorandum
            </p>
            <p className="mt-2 text-xs leading-relaxed whitespace-pre-line text-stone-600">
              {invoice.notes}
            </p>
          </div>
        ) : null}
      </footer>
    </div>
  );
}
