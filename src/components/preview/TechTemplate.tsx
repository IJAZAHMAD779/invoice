import { formatMoney, formatPercent } from "../../utils/format";
import {
  formatDate,
  itemCalcMap,
  PaidStamp,
  resolvePaymentQrData,
  senderInitials,
  statusOf,
  type PreviewTemplateProps,
} from "./template-shared";
import { PaymentQr } from "./PaymentQr";

export function TechTemplate({ invoice, totals, itemCalculations }: PreviewTemplateProps) {
  const { freelancer, client } = invoice;
  const accent = invoice.template.accentColor;
  const status = statusOf(invoice);
  const calculations = itemCalcMap(itemCalculations);
  const qrData = resolvePaymentQrData(invoice, totals);

  return (
    <div className="font-mono text-xs text-slate-800">
      {/* Terminal Header */}
      <header className="pdf-avoid-break rounded-t-lg border-2 border-slate-800 bg-slate-900 p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {freelancer.logoUrl ? (
              <img
                src={freelancer.logoUrl}
                alt={`${freelancer.businessName} logo`}
                className="h-10 max-w-32.5 object-contain object-left"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded bg-slate-800 font-bold"
                style={{ color: accent }}
              >
                {senderInitials(freelancer.businessName)}
              </span>
            )}
            <div>
              <p className="text-sm font-bold tracking-tight text-white">
                {freelancer.businessName || "DEV_STUDIO"}
              </p>
              <p className="text-[11px] text-slate-400">
                // {freelancer.senderName || "developer.billing"}
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="inline-flex items-center gap-2 rounded bg-slate-800 px-2.5 py-1 text-[11px]">
              <span className="text-slate-400">[INV_NO]</span>
              <span className="font-bold text-white">{invoice.number}</span>
            </div>
            <p className="mt-1 text-[10px] text-slate-400">
              STATUS: <span className="font-bold text-emerald-400 uppercase">{status}</span>
            </p>
          </div>
        </div>
      </header>

      {/* Metadata Terminal Box */}
      <section className="pdf-avoid-break border-x-2 border-b-2 border-slate-800 bg-slate-50 p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase">// SENDER_PROFILE</p>
            <p className="mt-1 font-bold text-slate-900">{freelancer.businessName}</p>
            {freelancer.email ? (
              <p className="text-[11px] text-slate-600">contact: {freelancer.email}</p>
            ) : null}
            {freelancer.address ? (
              <p className="text-[11px] whitespace-pre-line text-slate-600">
                loc: {freelancer.address}
              </p>
            ) : null}
            {freelancer.taxId ? (
              <p className="text-[10px] text-slate-500">tax_id: {freelancer.taxId}</p>
            ) : null}
          </div>

          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase">// TARGET_CLIENT</p>
            <p className="mt-1 font-bold text-slate-900">{client.name || "CLIENT_ENTITY"}</p>
            {client.email ? (
              <p className="text-[11px] text-slate-600">contact: {client.email}</p>
            ) : null}
            {client.address ? (
              <p className="text-[11px] whitespace-pre-line text-slate-600">
                loc: {client.address}
              </p>
            ) : null}
            <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-1.5 text-[10px]">
              <span className="text-slate-500">ISSUED: {formatDate(invoice.issueDate)}</span>
              <span className="font-bold" style={{ color: accent }}>
                DUE: {formatDate(invoice.dueDate)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Table */}
      <div className="mt-6 overflow-hidden rounded border-2 border-slate-800">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b-2 border-slate-800 bg-slate-800 text-[11px] font-bold text-white">
              <th className="py-2.5 px-3"># MODULE / DESCRIPTION</th>
              <th className="py-2.5 px-3 text-right">QTY</th>
              <th className="py-2.5 px-3 text-right">RATE</th>
              <th className="py-2.5 px-3 text-right">TAX</th>
              <th className="py-2.5 px-3 text-right">AMOUNT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {invoice.items.map((item, index) => {
              const itemCalc = calculations.get(item.id);
              const lineTotal = itemCalc?.lineTotal ?? item.quantity * item.unitPrice;
              const lineTax = itemCalc?.taxAmount ?? 0;

              return (
                <tr key={item.id} className="break-inside-avoid">
                  <td className="py-2.5 px-3 align-top font-medium text-slate-900">
                    <span className="mr-2 text-slate-400">
                      {String(index + 1).padStart(2, "0")}.
                    </span>
                    {item.description || `Module_${index + 1}`}
                  </td>
                  <td className="py-2.5 px-3 text-right align-top text-slate-700">
                    {item.quantity}
                  </td>
                  <td className="py-2.5 px-3 text-right align-top text-slate-700">
                    {formatMoney(item.unitPrice, invoice.currency)}
                  </td>
                  <td className="py-2.5 px-3 text-right align-top text-[11px] text-slate-500">
                    {item.taxRate > 0
                      ? `${formatPercent(item.taxRate)} (${formatMoney(lineTax, invoice.currency)})`
                      : "0%"}
                  </td>
                  <td className="py-2.5 px-3 text-right align-top font-bold text-slate-900">
                    {formatMoney(lineTotal, invoice.currency)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Ledger */}
      <div className="pdf-avoid-break mt-6 flex items-end justify-between gap-4">
        {invoice.isPaid ? (
          <div className="pb-1 pl-2">
            <PaidStamp />
          </div>
        ) : <div />}

        <div className="w-full max-w-[320px] rounded border-2 border-slate-800 bg-slate-50 p-4 space-y-1.5">
          <div className="flex justify-between text-slate-600">
            <span>subtotal:</span>
            <span className="font-semibold text-slate-900">
              {formatMoney(totals.subtotal, invoice.currency)}
            </span>
          </div>

          {totals.discountAmount > 0 ? (
            <div className="flex justify-between text-emerald-700">
              <span>discount:</span>
              <span className="font-semibold">
                -{formatMoney(totals.discountAmount, invoice.currency)}
              </span>
            </div>
          ) : null}

          {totals.taxAmount > 0 ? (
            <div className="flex justify-between text-slate-600">
              <span>tax_tally:</span>
              <span className="font-semibold text-slate-900">
                +{formatMoney(totals.taxAmount, invoice.currency)}
              </span>
            </div>
          ) : null}

          <div className="flex justify-between border-t-2 border-slate-800 pt-2 text-sm font-bold text-slate-900">
            <span>TOTAL_PAYABLE:</span>
            <span style={{ color: accent }}>
              {formatMoney(totals.total, invoice.currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="pdf-avoid-break mt-8 grid gap-4 rounded border border-slate-300 bg-slate-50 p-4 sm:grid-cols-2">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase">// REMITTANCE_INSTRUCTIONS</p>
          <div className="mt-2 flex items-start gap-4">
            <p className="min-w-0 flex-1 text-[11px] leading-relaxed whitespace-pre-line text-slate-700">
              {invoice.paymentInstructions || "Wire transfer protocol: transfer directly to account."}
            </p>
            <PaymentQr url={qrData.url} image={qrData.image} size={92} />
          </div>
        </div>

        {invoice.notes.trim() !== "" ? (
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase">// SYSTEM_NOTES</p>
            <p className="mt-2 text-[11px] leading-relaxed whitespace-pre-line text-slate-700">
              {invoice.notes}
            </p>
          </div>
        ) : null}
      </footer>
    </div>
  );
}
