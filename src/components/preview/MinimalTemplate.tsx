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
import { MicroLabel } from "./MicroLabel";
import { PaymentQr } from "./PaymentQr";

export function MinimalTemplate({ invoice, totals, itemCalculations }: PreviewTemplateProps) {
  const { freelancer, client } = invoice;
  const accent = invoice.template.accentColor;
  const status = statusOf(invoice);
  const qrData = resolvePaymentQrData(invoice, totals);
  const calculations = itemCalcMap(itemCalculations);

  return (
    <div className="py-2">
      <header className="pdf-avoid-break flex flex-wrap items-center justify-between gap-x-8 gap-y-6 pb-8 border-b border-slate-200">
        <div className="flex items-center gap-4">
          {freelancer.logoUrl ? (
            <img
              src={freelancer.logoUrl}
              alt={`${freelancer.businessName} logo`}
              className="h-14 max-w-45 object-contain object-left"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-slate-300 text-sm font-semibold tracking-wider text-slate-700 uppercase shadow-xs"
            >
              {senderInitials(freelancer.businessName)}
            </span>
          )}
          <div className="min-w-0">
            <p className="text-lg font-semibold tracking-tight text-slate-900">
              {freelancer.businessName || "Your Business"}
            </p>
            <p className="text-xs text-slate-500">
              {freelancer.senderName || "Sender name"}
              {freelancer.email ? ` · ${freelancer.email}` : ""}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p
            className="text-[11px] font-semibold tracking-[3px] uppercase"
            style={{ color: accent }}
          >
            Invoice
          </p>
          <p className="font-mono text-2xl font-light tracking-tight text-slate-900">{invoice.number}</p>
          <div className="mt-1 flex items-center justify-end gap-1.5 text-xs text-slate-400">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full"
              style={{ backgroundColor: STATUS_DOT_COLOR[status] }}
            />
            {status}
            <span aria-hidden="true">·</span>
            {invoice.currency}
            <span aria-hidden="true">·</span>
            Issued {formatDate(invoice.issueDate)}
            {invoice.dueDate ? (
              <>
                <span aria-hidden="true">·</span>
                Due {formatDate(invoice.dueDate)}
              </>
            ) : null}
          </div>
        </div>
      </header>

      <div className="h-px bg-slate-200" />

      <section className="flex flex-wrap justify-between gap-x-12 gap-y-8 py-8">
        <div className="min-w-0 max-w-sm">
          <MicroLabel>Bill to</MicroLabel>
          <p className="mt-2 text-base font-medium tracking-tight">
            {client.name || "Client name"}
          </p>
          {client.email ? (
            <p className="mt-0.5 text-sm text-slate-500">{client.email}</p>
          ) : null}
          {client.address ? (
            <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-slate-500">
              {client.address}
            </p>
          ) : null}
          {client.taxId ? (
            <p className="mt-1 text-xs text-slate-400">Tax ID {client.taxId}</p>
          ) : null}
        </div>

        <dl className="space-y-3 text-sm">
          {freelancer.taxId ? (
            <div className="flex justify-between gap-10">
              <dt className="text-xs tracking-wide text-slate-400 uppercase">Sender tax ID</dt>
              <dd className="text-right font-medium tabular-nums">{freelancer.taxId}</dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-10">
            <dt className="text-xs tracking-wide text-slate-400 uppercase">Currency</dt>
            <dd className="text-right font-medium tabular-nums">{invoice.currency}</dd>
          </div>
        </dl>
      </section>

      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">Invoice line items</caption>
        <thead>
          <tr>
            <th scope="col" className="border-b border-slate-200 pt-1 pb-2.5 pr-4 text-left text-[10px] font-medium tracking-[2px] text-slate-400 uppercase">
              Description
            </th>
            <th scope="col" className="w-14 border-b border-slate-200 pt-1 pb-2.5 px-2 text-right text-[10px] font-medium tracking-[2px] text-slate-400 uppercase">
              Qty
            </th>
            <th scope="col" className="w-24 border-b border-slate-200 pt-1 pb-2.5 px-2 text-right text-[10px] font-medium tracking-[2px] text-slate-400 uppercase">
              Rate
            </th>
            <th scope="col" className="w-14 border-b border-slate-200 pt-1 pb-2.5 px-2 text-right text-[10px] font-medium tracking-[2px] text-slate-400 uppercase">
              Tax
            </th>
            <th scope="col" className="w-28 border-b border-slate-200 pt-1 pb-2.5 pl-2 text-right text-[10px] font-medium tracking-[2px] text-slate-400 uppercase">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => {
            const calculation = calculations.get(item.id);
            const lastRow = index === invoice.items.length - 1;
            const rowCell = `py-3.5 align-top ${lastRow ? "" : "border-b border-slate-100"}`;
            return (
              <tr key={item.id}>
                <td className={`${rowCell} pr-4 wrap-break-word`}>
                  {item.description || (
                    <span className="text-slate-300 italic">Untitled item</span>
                  )}
                </td>
                <td className={`${rowCell} px-2 text-right tabular-nums text-slate-500`}>
                  {String(item.quantity)}
                </td>
                <td className={`${rowCell} px-2 text-right tabular-nums text-slate-500`}>
                  {formatMoney(item.unitPrice, invoice.currency)}
                </td>
                <td className={`${rowCell} px-2 text-right tabular-nums text-slate-400`}>
                  {formatPercent(item.taxRate)}
                </td>
                <td className={`${rowCell} pl-2 text-right font-medium tabular-nums`}>
                  {formatMoney(calculation?.lineTotal ?? 0, invoice.currency)}
                </td>
              </tr>
            );
          })}
          {invoice.items.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-8 text-center text-sm text-slate-300 italic">
                No line items yet
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>

      <div className="pdf-avoid-break mt-10 flex items-end justify-between gap-4">
        {invoice.isPaid ? (
          <div className="pb-1 pl-2">
            <PaidStamp />
          </div>
        ) : <div />}

        <dl className="w-full max-w-75 space-y-2.5 text-sm">
          <SummaryLine label="Subtotal" value={formatMoney(totals.subtotal, invoice.currency)} />
          {invoice.discount ? (
            <SummaryLine
              label="Discount"
              value={`\u2212 ${formatMoney(totals.discountAmount, invoice.currency)}${
                invoice.discount.type === "percentage" && invoice.discount.value > 0
                  ? ` (${formatPercent(invoice.discount.value)})`
                  : ""
              }`}
            />
          ) : null}
          <SummaryLine label="Tax" value={formatMoney(totals.taxAmount, invoice.currency)} />
          <div className="my-4 h-px bg-slate-200" />
          <div className="flex items-baseline justify-between gap-6">
            <dt className="text-sm font-semibold">Total due</dt>
            <dd
              className="font-mono text-2xl font-semibold tracking-tight tabular-nums"
              style={{ color: accent }}
            >
              {formatMoney(totals.total, invoice.currency)}
            </dd>
          </div>
        </dl>
      </div>

      {hasFooter(invoice) ? (
        <footer className="pdf-avoid-break mt-14 space-y-7">
          {hasPaymentDetails(invoice) ? (
            <section>
              <MicroLabel>Payment instructions</MicroLabel>
              <div className="mt-2 flex items-start justify-between gap-6">
                <p className="max-w-lg flex-1 text-sm leading-relaxed whitespace-pre-line text-slate-500">
                  {invoice.paymentInstructions || "Use the QR code to pay this invoice."}
                </p>
                <PaymentQr url={qrData.url} image={qrData.image} size={100} />
              </div>
            </section>
          ) : null}
          {invoice.notes.trim() !== "" ? (
            <section>
              <MicroLabel>Notes</MicroLabel>
              <p className="mt-2 max-w-lg text-sm leading-relaxed whitespace-pre-line text-slate-500">
                {invoice.notes}
              </p>
            </section>
          ) : null}
        </footer>
      ) : null}
    </div>
  );
}

function hasPaymentDetails(invoice: PreviewTemplateProps["invoice"]): boolean {
  return (
    invoice.paymentInstructions.trim() !== "" ||
    (invoice.paymentQrUrl?.trim().length ?? 0) > 0 ||
    (invoice.paymentQrImage?.trim().length ?? 0) > 0
  );
}

function hasFooter(invoice: PreviewTemplateProps["invoice"]): boolean {
  return (
    hasPaymentDetails(invoice) || invoice.notes.trim() !== ""
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6">
      <dt className="text-slate-500">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
