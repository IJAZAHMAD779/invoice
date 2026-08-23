import { useState } from "react";
import {
  Archive,
  Download,
  FilePlus,
  FileText,
  LoaderCircle,
  Sparkles,
} from "lucide-react";
import { useInvoice } from "../../hooks/useInvoice";
import {
  CURRENCY_OPTIONS,
  CurrencyCodeSchema,
} from "../../types/invoice";
import { Button } from "../ui/Button";
import { SelectField } from "../ui/fields";
import { Kbd } from "../ui/Kbd";
import { modKeyLabel } from "../../utils/env";
import { ConfirmDialog } from "../modals/ConfirmDialog";
import { TemplatePicker } from "./TemplatePicker";

interface NavbarProps {
  exporting?: boolean;
  onExportPdf?: () => void;
  onToggleHistory?: () => void;
}

export function Navbar({
  exporting = false,
  onExportPdf,
  onToggleHistory,
}: NavbarProps) {
  const { invoice, updateInvoiceField, loadSample, resetBlank } = useInvoice();
  const [confirmAction, setConfirmAction] = useState<"blank" | "sample" | null>(null);

  const handleConfirm = () => {
    if (confirmAction === "blank") resetBlank();
    if (confirmAction === "sample") loadSample();
    setConfirmAction(null);
  };

  const handleCurrencyChange = (value: string) => {
    const parsed = CurrencyCodeSchema.safeParse(value);
    if (parsed.success) updateInvoiceField("currency", parsed.data);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-375 items-center gap-2.5 sm:gap-3 px-4 sm:px-6">
        {/* Brand Logo */}
        <a
          href="/"
          className="flex shrink-0 items-center gap-2 pr-3 border-r border-hairline rounded-md outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60 text-ink"
        >
          <FileText
            size={20}
            strokeWidth={2}
            className="text-ink"
            aria-hidden="true"
          />
          <span className="text-[15px] leading-none font-semibold tracking-tight text-ink">
            InvoiceNow
          </span>
        </a>

        {/* Stretched Controls Row */}
        <div className="flex flex-1 items-center gap-2 sm:gap-2.5">
          <SelectField
            label="Currency"
            labelHidden
            wrapperClassName="flex-1 min-w-[75px]"
            id="navbar-currency"
            value={invoice.currency}
            onChange={(event) => handleCurrencyChange(event.target.value)}
            className="h-9 w-full py-0"
          >
            {CURRENCY_OPTIONS.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.symbol} {currency.code}
              </option>
            ))}
          </SelectField>

          <TemplatePicker className="flex-1 min-w-26.25" />

          <Button
            variant="primary"
            size="md"
            className="flex-1 justify-center"
            onClick={() => setConfirmAction("blank")}
            title="Create a new invoice"
          >
            <FilePlus size={15} strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden sm:inline">New Invoice</span>
          </Button>

          <Button
            variant="secondary"
            size="md"
            className="flex-1 justify-center"
            onClick={onToggleHistory}
            title={`Archived invoices (${modKeyLabel()} + H)`}
          >
            <Archive size={15} strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden md:inline">Invoices</span>
            <span className="hidden lg:inline-flex">
              <Kbd>{modKeyLabel()} + H</Kbd>
            </span>
          </Button>

          <Button
            variant="secondary"
            size="md"
            className="flex-1 justify-center"
            onClick={() => setConfirmAction("sample")}
            title="Load sample invoice data"
          >
            <Sparkles size={15} strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden md:inline">Load Sample</span>
          </Button>

          <Button
            variant="secondary"
            size="md"
            className="flex-1 justify-center"
            onClick={onExportPdf}
            disabled={exporting}
            title={`Save as PDF (${modKeyLabel()} + S or ${modKeyLabel()} + Enter)`}
          >
            {exporting ? (
              <LoaderCircle
                size={15}
                strokeWidth={2}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Download size={15} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{exporting ? "Rendering..." : "Download PDF"}</span>
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmAction === "blank"}
        title="Start a new invoice?"
        description="The current draft will be replaced with a fresh empty invoice."
        confirmLabel="New Invoice"
        icon={FilePlus}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
      <ConfirmDialog
        open={confirmAction === "sample"}
        title="Load sample invoice?"
        description="The current draft will be replaced with the sample invoice data."
        confirmLabel="Load Sample"
        icon={Sparkles}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </header>
  );
}
