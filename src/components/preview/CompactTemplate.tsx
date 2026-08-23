import { formatMoney, formatPercent } from "../../utils/format";
import {
  formatDate,
  itemCalcMap,
  PaidStamp,
  resolvePaymentQrData,
  senderInitials,
  SignatureWell,
  statusOf,
  STATUS_DOT_COLOR,
  type PreviewTemplateProps,
} from "./template-shared";
import { PaymentQr } from "./PaymentQr";

export function CompactTemplate({ invoice, totals, itemCalculations }: PreviewTemplateProps) {
  const { freelancer, client } = invoice;
  const accent = invoice.template.accentColor;
  const status = statusOf(invoice);
  const calculations = itemCalcMap(itemCalculations);
  const qrData = resolvePaymentQrData(invoice, totals);

  return (
    <div className="text-slate-900 text-xs">
      {/* Compact Header */}
      <header className="pdf-avoid-break flex items-center justify-between border-b border-slate-300 pb-3">
        <div className="flex items-center gap-3">
          {freelancer.logoUrl ? (
            <img
              src={freelancer.logoUrl}
              alt={`${freelancer.businessName} logo`}
              className="h-10 max-w-30 object-contain object-left"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded text-xs font-bold text-white"
              style={{ backgroundColor: accent }}
            >
              {senderInitials(freelancer.businessName)}
            </span>
          )}
          <div>
            <h1 className="font-bold text-sm text-slate-900 leading-tight">
              {freelancer.businessName || "Business Services"}
            </h1>
            <p className="text-[11px] text-slate-500">{freelancer.email || freelancer.senderName}</p>
          </div>
        </div>

        <div className="text-right">
          <p className="font-mono text-sm font-bold text-slate-900">
            INV #{invoice.number}
          </p>
          <div className="flex items-center justify-end gap-1.5 text-[10px] text-slate-500">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full"
              style={{ backgroundColor: STATUS_DOT_COLOR[status] }}
            />
            <span>{status}</span>
          </div>
        </div>
      </header>

      {/* Compact Meta Row */}
      <section className="pdf-avoid-break grid grid-cols-3 gap-3 border-b border-slate-200 py-3 text-[11px]">
        <div>
          <span className="font-bold text-slate-400 uppercase text-[9px] block">From</span>
          <span className="font-semibold text-slate-800">{freelancer.senderName || freelancer.businessName}</span>
          {freelancer.address ? <p className="text-slate-500 truncate">{freelancer.address}</p> : null}
          {freelancer.taxId ? <p className="text-slate-400">Tax: {freelancer.taxId}</p> : null}
        </div>

        <div>
          <span className="font-bold text-slate-400 uppercase text-[9px] block">Bill To</span>
          <span className="font-semibold text-slate-800">{client.name || "Client"}</span>
          {client.email ? <p className="text-slate-500 truncate">{client.email}</p> : null}
          {client.taxId ? <p className="text-slate-400">Tax: {client.taxId}</p> : null}
        </div>

        <div className="text-right space-y-0.5">
          <p><span className="text-slate-400">Issued:</span> <strong className="text-slate-700">{formatDate(invoice.issueDate)}</strong></p>
          <p><span className="text-slate-400">Due:</span> <strong className="font-semibold" style={{ color: accent }}>{formatDate(invoice.dueDate)}</strong></p>
        </div>
      </section>

      {/* Dense Table */}
      <table className="mt-3 w-full border-collapse text-[11px]">
        <thead>
          <tr className="border-b border-slate-400 bg-slate-100/80 text-left font-bold text-slate-700 uppercase text-[10px]">
            <th className="py-1.5 px-2">Description</th>
            <th className="py-1.5 px-2 text-right">Qty</th>
            <th className="py-1.5 px-2 text-right">Unit Price</th>
            <th className="py-1.5 px-2 text-right">Tax</th>
            <th className="py-1.5 px-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {invoice.items.map((item, index) => {
            const itemCalc = calculations.get(item.id);
            const lineTotal = itemCalc?.lineTotal ?? item.quantity * item.unitPrice;
            const lineTax = itemCalc?.taxAmount ?? 0;
            const lineDisc = itemCalc?.discountAmount ?? 0;

            return (
              <tr key={item.id} className="break-inside-avoid">
                <td className="py-1.5 px-2 align-top font-medium text-slate-900">
                  <span>{item.description || `Item ${index + 1}`}</span>
                  {lineDisc > 0 ? (
                    <span className="ml-1.5 rounded bg-emerald-50 px-1 py-0.2 text-[9px] font-semibold text-emerald-700">
                      -{formatMoney(lineDisc, invoice.currency)}
                    </span>
                  ) : null}
                </td>
                <td className="py-1.5 px-2 text-right align-top text-slate-600 tabular-nums">
                  {item.quantity}
                </td>
                <td className="py-1.5 px-2 text-right align-top text-slate-600 tabular-nums">
                  {formatMoney(item.unitPrice, invoice.currency)}
                </td>
                <td className="py-1.5 px-2 text-right align-top text-[10px] text-slate-500 tabular-nums">
                  {item.taxRate > 0
                    ? `${formatPercent(item.taxRate)} (${formatMoney(lineTax, invoice.currency)})`
                    : "-"}
                </td>
                <td className="py-1.5 px-2 text-right align-top font-semibold text-slate-900 tabular-nums">
                  {formatMoney(lineTotal, invoice.currency)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Compact Totals & Payment Grid */}
      <div className="pdf-avoid-break mt-4 grid gap-4 border-t border-slate-300 pt-3 sm:grid-cols-2">
        <div className="flex flex-col justify-between">
          <div>
            <p className="text-[9px] font-bold text-slate-400 uppercase">Payment Details</p>
            <div className="mt-1 flex items-start gap-3">
              <p className="text-[10px] text-slate-600 leading-tight whitespace-pre-line flex-1">
                {invoice.paymentInstructions || "Please remit payment promptly."}
              </p>
              <PaymentQr url={qrData.url} image={qrData.image} size={78} />
            </div>
          </div>
          {invoice.notes.trim() !== "" ? (
            <p className="mt-2 text-[10px] text-slate-500 leading-tight whitespace-pre-line">
              Note: {invoice.notes}
            </p>
          ) : null}

          {invoice.signatureUrl || invoice.signatoryName ? (
            <SignatureWell
              signatureUrl={invoice.signatureUrl}
              signatoryName={invoice.signatoryName}
              className="mt-3"
            />
          ) : null}

          {invoice.isPaid ? (
            <div className="mt-3">
              <PaidStamp />
            </div>
          ) : null}
        </div>

        <div className="space-y-1 text-[11px] sm:justify-self-end w-full max-w-60">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {formatMoney(totals.subtotal, invoice.currency)}
            </span>
          </div>

          {totals.totalDiscount > 0 ? (
            <div className="flex justify-between text-emerald-700">
              <span>Total Discount</span>
              <span className="font-semibold tabular-nums">
                -{formatMoney(totals.totalDiscount, invoice.currency)}
              </span>
            </div>
          ) : null}

          {totals.tax1Amount > 0 ? (
            <div className="flex justify-between text-slate-600">
              <span>{totals.tax1Label}</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                +{formatMoney(totals.tax1Amount, invoice.currency)}
              </span>
            </div>
          ) : null}

          {totals.tax2Amount > 0 ? (
            <div className="flex justify-between text-slate-600">
              <span>{totals.tax2Label}</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                +{formatMoney(totals.tax2Amount, invoice.currency)}
              </span>
            </div>
          ) : null}

          <div className="flex justify-between border-t border-slate-300 pt-1.5 text-xs font-bold text-slate-900">
            <span>Total:</span>
            <span className="font-mono">
              {formatMoney(totals.total, invoice.currency)}
            </span>
          </div>

          {totals.deposit > 0 ? (
            <>
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Less Deposit:</span>
                <span className="tabular-nums">
                  -{formatMoney(totals.deposit, invoice.currency)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-300 pt-1 text-xs font-black text-slate-900">
                <span>Balance Due:</span>
                <span className="font-mono" style={{ color: accent }}>
                  {formatMoney(totals.balanceDue, invoice.currency)}
                </span>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
