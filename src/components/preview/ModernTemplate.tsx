import { formatMoney, formatPercent } from "../../utils/format";
import { isLightHex } from "../../utils/color";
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
import { MicroLabel } from "./MicroLabel";
import { PaymentQr } from "./PaymentQr";

export function ModernTemplate({ invoice, totals, itemCalculations }: PreviewTemplateProps) {
  const { freelancer, client } = invoice;
  const accent = invoice.template.accentColor;
  const status = statusOf(invoice);
  const onAccent = isLightHex(accent) ? "#0f172a" : "#ffffff";
  const qrData = resolvePaymentQrData(invoice, totals);

  const calculations = itemCalcMap(itemCalculations);

  return (
    <div>
      <div
        aria-hidden="true"
        className="paper-accent-strip -mx-8 -mt-8 mb-8 h-1.5 md:-mx-12 md:-mt-12 md:mb-10"
        style={{ backgroundColor: accent }}
      />

      <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-5 pb-7">
        <div className="flex min-w-0 items-center gap-4">
          {freelancer.logoUrl ? (
            <img
              src={freelancer.logoUrl}
              alt={`${freelancer.businessName} logo`}
              className="h-14 max-w-42.5 object-contain object-left"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-md text-base font-semibold text-white"
              style={{ backgroundColor: accent }}
            >
              {senderInitials(freelancer.businessName)}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-base font-semibold tracking-tight">
              {freelancer.businessName || "Your Business"}
            </p>
            <p className="truncate text-sm text-slate-500">
              {freelancer.senderName || "Sender name"}
            </p>
            {freelancer.email ? (
              <p className="truncate text-sm text-slate-500">{freelancer.email}</p>
            ) : null}
          </div>
        </div>

        <div className="ml-auto shrink-0 text-right">
          <p
            className="text-[11px] font-semibold tracking-[3px] uppercase"
            style={{ color: accent }}
          >
            Invoice
          </p>
          <p className="mt-0.5 font-mono text-lg font-semibold">{invoice.number}</p>
          <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2 py-0.5 text-[11px] text-slate-500">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full"
              style={{ backgroundColor: STATUS_DOT_COLOR[status] }}
            />
            {status}
          </span>
        </div>
      </header>

      <section className="pdf-avoid-break grid gap-6 border-t border-slate-200 py-6 sm:grid-cols-2">
        <div>
          <MicroLabel>Billed to</MicroLabel>
          <p className="mt-1 font-semibold text-slate-900">{client.name || "Client name"}</p>
          {client.email ? <p className="text-sm text-slate-500">{client.email}</p> : null}
          {client.address ? (
            <p className="mt-1 text-sm whitespace-pre-line text-slate-500">{client.address}</p>
          ) : null}
          {client.taxId ? (
            <p className="mt-1 text-xs text-slate-400">Tax ID: {client.taxId}</p>
          ) : null}
        </div>

        <div className="sm:text-right">
          <MicroLabel>Dates</MicroLabel>
          <div className="mt-1 space-y-0.5 text-sm">
            <p>
              <span className="text-slate-400">Issued: </span>
              <span className="font-medium text-slate-700">{formatDate(invoice.issueDate)}</span>
            </p>
            {invoice.dueDate ? (
              <p>
                <span className="text-slate-400">Due: </span>
                <span className="font-semibold text-slate-900">{formatDate(invoice.dueDate)}</span>
              </p>
            ) : null}
          </div>
          {freelancer.taxId ? (
            <p className="mt-2 text-xs text-slate-400">Tax ID: {freelancer.taxId}</p>
          ) : null}
        </div>
      </section>

      <table className="mt-2 w-full border-collapse text-left text-sm">
        <caption className="sr-only">Line items</caption>
        <thead>
          <tr className="border-b border-slate-200 text-slate-400">
            <th scope="col" className="py-2 pr-3 text-xs font-semibold tracking-wide uppercase">
              Description
            </th>
            <th scope="col" className="w-16 px-2 py-2 text-right text-xs font-semibold tracking-wide uppercase">
              Qty
            </th>
            <th scope="col" className="w-24 px-2 py-2 text-right text-xs font-semibold tracking-wide uppercase">
              Rate
            </th>
            <th scope="col" className="w-16 px-2 py-2 text-right text-xs font-semibold tracking-wide uppercase">
              Tax
            </th>
            <th scope="col" className="w-24 py-2 pl-2 text-right text-xs font-semibold tracking-wide uppercase">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item) => {
            const calculation = calculations.get(item.id);
            const lineDisc = calculation?.discountAmount ?? 0;

            return (
              <tr key={item.id} className="border-b border-slate-100">
                <td className="py-2.5 pr-3 align-top font-medium wrap-break-word">
                  <span>{item.description || <span className="text-slate-300 italic">Untitled item</span>}</span>
                  {lineDisc > 0 ? (
                    <span className="ml-2 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      -{formatMoney(lineDisc, invoice.currency)}
                    </span>
                  ) : null}
                </td>
                <td className="px-2 py-2.5 text-right align-top tabular-nums text-slate-600">
                  {String(item.quantity)}
                </td>
                <td className="px-2 py-2.5 text-right align-top tabular-nums text-slate-600">
                  {formatMoney(item.unitPrice, invoice.currency)}
                </td>
                <td className="px-2 py-2.5 text-right align-top tabular-nums text-slate-400">
                  {formatPercent(item.taxRate)}
                </td>
                <td className="py-2.5 pl-2 text-right align-top font-medium tabular-nums">
                  {formatMoney(calculation?.lineTotal ?? 0, invoice.currency)}
                </td>
              </tr>
            );
          })}
          {invoice.items.length === 0 ? (
            <tr className="border-b border-slate-100">
              <td colSpan={5} className="py-6 text-center text-sm text-slate-300 italic">
                No line items yet
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>

      <div className="pdf-avoid-break mt-5 flex items-end justify-between gap-4">
        {invoice.isPaid ? (
          <div className="pb-1 pl-2">
            <PaidStamp />
          </div>
        ) : <div />}

        <dl className="w-full max-w-72.5 space-y-1.5 text-sm">
          <MetaRow term="Gross Subtotal" value={formatMoney(totals.subtotal, invoice.currency)} />
          {totals.totalDiscount > 0 ? (
            <MetaRow
              term="Total Discount"
              value={`\u2212 ${formatMoney(totals.totalDiscount, invoice.currency)}`}
            />
          ) : null}
          {totals.tax1Amount > 0 ? (
            <MetaRow term={totals.tax1Label} value={formatMoney(totals.tax1Amount, invoice.currency)} />
          ) : null}
          {totals.tax2Amount > 0 ? (
            <MetaRow term={totals.tax2Label} value={formatMoney(totals.tax2Amount, invoice.currency)} />
          ) : null}
          
          <div
            className="mt-3 flex items-center justify-between gap-4 rounded-lg px-4 py-2.5"
            style={{ backgroundColor: accent, color: onAccent }}
          >
            <dt className="text-sm font-semibold">Total</dt>
            <dd className="font-mono text-base font-semibold tabular-nums">
              {formatMoney(totals.total, invoice.currency)}
            </dd>
          </div>

          {totals.deposit > 0 ? (
            <>
              <MetaRow term="Less Deposit Paid" value={`\u2212 ${formatMoney(totals.deposit, invoice.currency)}`} />
              <div className="flex items-center justify-between gap-4 rounded-lg border-2 border-slate-900 px-4 py-2 mt-1">
                <dt className="text-sm font-black text-slate-900">Balance Due</dt>
                <dd className="font-mono text-lg font-black text-slate-900 tabular-nums">
                  {formatMoney(totals.balanceDue, invoice.currency)}
                </dd>
              </div>
            </>
          ) : null}
        </dl>
      </div>

      <footer className="pdf-avoid-break mt-10 grid gap-6 border-t border-slate-200 pt-6 sm:grid-cols-2">
        <section className="flex flex-col justify-between">
          <div>
            <MicroLabel>Payment instructions</MicroLabel>
            <div className="mt-1.5 flex items-start gap-4">
              <p className="min-w-0 flex-1 text-sm whitespace-pre-line text-slate-600">
                {invoice.paymentInstructions || "Use the QR code to pay this invoice."}
              </p>
              <PaymentQr url={qrData.url} image={qrData.image} size={100} />
            </div>
          </div>

          {invoice.signatureUrl || invoice.signatoryName ? (
            <SignatureWell
              signatureUrl={invoice.signatureUrl}
              signatoryName={invoice.signatoryName}
              className="mt-4"
            />
          ) : null}
        </section>

        {invoice.notes.trim() !== "" ? (
          <section>
            <MicroLabel>Notes</MicroLabel>
            <p className="mt-1.5 text-sm whitespace-pre-line text-slate-600">
              {invoice.notes}
            </p>
          </section>
        ) : null}
      </footer>
    </div>
  );
}

interface MetaRowProps {
  term: string;
  value: string;
}

function MetaRow({ term, value }: MetaRowProps) {
  return (
    <div className="flex items-baseline justify-between gap-6">
      <dt className="text-xs tracking-wide text-slate-400 uppercase">{term}</dt>
      <dd className="text-sm font-medium tabular-nums">{value}</dd>
    </div>
  );
}
