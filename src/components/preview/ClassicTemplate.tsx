import type { ReactNode } from "react";
import { formatMoney, formatPercent } from "../../utils/format";
import { isLightHex, withAlpha } from "../../utils/color";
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

export function ClassicTemplate({ invoice, totals, itemCalculations }: PreviewTemplateProps) {
  const { freelancer, client } = invoice;
  const accent = invoice.template.accentColor;
  const status = statusOf(invoice);
  const onAccent = isLightHex(accent) ? "#0f172a" : "#ffffff";
  const qrData = resolvePaymentQrData(invoice, totals);
  const calculations = itemCalcMap(itemCalculations);

  return (
    <div>
      <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-6 pb-5">
        <div className="flex min-w-0 items-start gap-4">
          {freelancer.logoUrl ? (
            <img
              src={freelancer.logoUrl}
              alt={`${freelancer.businessName} logo`}
              className="h-16 max-w-42.5 object-contain object-left"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center text-lg font-bold text-white"
              style={{ backgroundColor: accent }}
            >
              {senderInitials(freelancer.businessName)}
            </span>
          )}
          <div className="min-w-0">
            <p className="text-xl font-bold tracking-tight">
              {freelancer.businessName || "Your Business"}
            </p>
            {freelancer.address ? (
              <p className="mt-1 max-w-65 text-sm leading-snug whitespace-pre-line text-slate-600">
                {freelancer.address}
              </p>
            ) : null}
            <p className="mt-1 text-xs text-slate-500">
              {[freelancer.email, freelancer.taxId ? `Tax ID ${freelancer.taxId}` : ""]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>

        <div className="w-full min-w-62.5 max-w-70 border border-slate-300 sm:ml-auto">
          <p
            className="border-b border-slate-300 bg-slate-100 px-4 py-2 text-center text-sm font-bold tracking-[3px] uppercase"
            style={{ color: accent }}
          >
            Invoice
          </p>
          <dl className="divide-y divide-slate-200 text-sm">
            <MetaRow term="Invoice #">{invoice.number}</MetaRow>
            <MetaRow term="Date">{formatDate(invoice.issueDate)}</MetaRow>
            <MetaRow term="Due date">{formatDate(invoice.dueDate)}</MetaRow>
            <MetaRow term="Status">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: STATUS_DOT_COLOR[status] }}
                />
                {status}
              </span>
            </MetaRow>
          </dl>
        </div>
      </header>

      <section className="mt-2 border border-slate-300 bg-slate-50/50 p-4">
        <p className="text-[11px] font-bold tracking-[2px] text-slate-500 uppercase">Bill to</p>
        <p className="mt-1 font-bold text-slate-900">{client.name || "Client name"}</p>
        {client.email ? <p className="text-sm text-slate-600">{client.email}</p> : null}
        {client.address ? (
          <p className="mt-1 text-sm whitespace-pre-line text-slate-600">{client.address}</p>
        ) : null}
        {client.taxId ? (
          <p className="mt-1 text-xs text-slate-500">Tax ID: {client.taxId}</p>
        ) : null}
      </section>

      <table className="mt-5 w-full border-collapse border border-slate-300 text-left text-sm">
        <caption className="sr-only">Line items</caption>
        <thead>
          <tr className="border-b border-slate-300 bg-slate-100 text-slate-700">
            <th scope="col" className="border-r border-slate-300 px-3 py-2.5 text-xs font-bold tracking-wide uppercase">
              Item description
            </th>
            <th scope="col" className="w-16 border-r border-slate-300 px-3 py-2.5 text-right text-xs font-bold tracking-wide uppercase">
              Qty
            </th>
            <th scope="col" className="w-24 border-r border-slate-300 px-3 py-2.5 text-right text-xs font-bold tracking-wide uppercase">
              Price
            </th>
            <th scope="col" className="w-16 border-r border-slate-300 px-3 py-2.5 text-right text-xs font-bold tracking-wide uppercase">
              Tax
            </th>
            <th scope="col" className="w-28 px-3 py-2.5 text-right text-xs font-bold tracking-wide uppercase">
              Total
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {invoice.items.map((item) => {
            const calculation = calculations.get(item.id);
            const lineDisc = calculation?.discountAmount ?? 0;

            return (
              <tr key={item.id}>
                <td className="border-r border-slate-300 px-3 py-2.5 align-top font-medium wrap-break-word">
                  <span>{item.description || <span className="text-slate-400 italic">Untitled item</span>}</span>
                  {lineDisc > 0 ? (
                    <span className="ml-2 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      -{formatMoney(lineDisc, invoice.currency)}
                    </span>
                  ) : null}
                </td>
                <td className="border-r border-slate-300 px-3 py-2.5 text-right align-top tabular-nums text-slate-700">
                  {String(item.quantity)}
                </td>
                <td className="border-r border-slate-300 px-3 py-2.5 text-right align-top tabular-nums text-slate-700">
                  {formatMoney(item.unitPrice, invoice.currency)}
                </td>
                <td className="border-r border-slate-300 px-3 py-2.5 text-right align-top tabular-nums text-slate-500">
                  {formatPercent(item.taxRate)}
                </td>
                <td className="px-3 py-2.5 text-right align-top font-medium tabular-nums text-slate-900">
                  {formatMoney(calculation?.lineTotal ?? 0, invoice.currency)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="pdf-avoid-break mt-5 flex items-end justify-between gap-4">
        {invoice.isPaid ? (
          <div className="pb-1 pl-2">
            <PaidStamp />
          </div>
        ) : <div />}

        <div className="w-full max-w-sm border border-slate-300">
        <dl className="divide-y divide-slate-200 text-sm">
          <TotalRow label="Gross Subtotal" value={formatMoney(totals.subtotal, invoice.currency)} />
          {totals.totalDiscount > 0 ? (
            <TotalRow
              label="Total Discount"
              value={`\u2212 ${formatMoney(totals.totalDiscount, invoice.currency)}`}
            />
          ) : null}
          {totals.tax1Amount > 0 ? (
            <TotalRow label={totals.tax1Label} value={formatMoney(totals.tax1Amount, invoice.currency)} />
          ) : null}
          {totals.tax2Amount > 0 ? (
            <TotalRow label={totals.tax2Label} value={formatMoney(totals.tax2Amount, invoice.currency)} />
          ) : null}
        </dl>
        <div
          className="flex items-center justify-between gap-4 border-t border-slate-300 px-4 py-3"
          style={{ backgroundColor: withAlpha(accent, "26") }}
        >
          <dt className="text-sm font-bold uppercase" style={{ color: onAccent }}>
            Total
          </dt>
          <dd className="font-mono text-xl font-bold tabular-nums" style={{ color: onAccent }}>
            {formatMoney(totals.total, invoice.currency)}
          </dd>
        </div>

        {totals.deposit > 0 ? (
          <div className="bg-slate-50 border-t border-slate-300 px-4 py-2 space-y-1">
            <div className="flex justify-between text-xs text-emerald-700 font-semibold">
              <span>Less Deposit Paid:</span>
              <span className="tabular-nums">-{formatMoney(totals.deposit, invoice.currency)}</span>
            </div>
            <div className="flex justify-between text-base font-black text-slate-900 border-t border-slate-300 pt-1">
              <span>Balance Due:</span>
              <span className="font-mono">{formatMoney(totals.balanceDue, invoice.currency)}</span>
            </div>
          </div>
        ) : null}
        </div>
      </div>

      <footer className="pdf-avoid-break mt-8 grid gap-6 border-t border-slate-300 pt-5 sm:grid-cols-2">
        <section className="flex flex-col justify-between">
          <div>
            <p className="text-[11px] font-bold tracking-[2px] text-slate-500 uppercase">
              Payment instructions
            </p>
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
            <p className="text-[11px] font-bold tracking-[2px] text-slate-500 uppercase">
              Terms &amp; notes
            </p>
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
  children: ReactNode;
}

function MetaRow({ term, children }: MetaRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2">
      <dt className="text-[11px] font-medium tracking-wide text-slate-500 uppercase">{term}</dt>
      <dd className="text-right text-sm font-medium tabular-nums">{children}</dd>
    </div>
  );
}

function TotalRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 px-4 py-2">
      <dt className="text-slate-600">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  );
}
