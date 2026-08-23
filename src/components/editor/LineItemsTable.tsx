import { useEffect, useRef, type KeyboardEvent } from "react";
import {
  ChevronDown,
  ChevronUp,
  CopyPlus,
  ListOrdered,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useInvoice } from "../../hooks/useInvoice";
import { SectionCard } from "./SectionCard";
import { Button } from "../ui/Button";
import { currencySymbol } from "../../types/invoice";
import { formatMoney } from "../../utils/format";
import { roundMoney } from "../../utils/calculations";
import { cn } from "../../utils/cn";

const COLUMNS = ["description", "quantity", "unitPrice", "taxRate"] as const;
type ColumnKey = (typeof COLUMNS)[number];

const cellInputClassName =
  "w-full rounded-md bg-transparent px-2 py-1.5 text-sm text-ink outline-none " +
  "placeholder:text-ink-tertiary transition-colors duration-75 " +
  "hover:bg-surface-2/60 focus:bg-surface-2 " +
  "focus:outline-2 focus:-outline-offset-2 focus:outline-primary-focus/50 " +
  "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

interface LineItemsTableProps {
  itemsError?: string;
}

export function LineItemsTable({ itemsError }: LineItemsTableProps) {
  const {
    invoice,
    itemCalculations,
    addItem,
    updateItem,
    removeItem,
    duplicateItem,
    reorderItems,
  } = useInvoice();

  const cellRefs = useRef(new Map<string, HTMLInputElement>());
  const pendingFocusRef = useRef<{ row: number; col: ColumnKey } | null>(null);

  const rowCount = invoice.items.length;

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    const target = cellRefs.current.get(`${pending.row}:${pending.col}`);
    if (target) {
      pendingFocusRef.current = null;
      requestAnimationFrame(() => target.focus());
    }
  }, [rowCount]);

  const focusCell = (row: number, col: ColumnKey) => {
    cellRefs.current.get(`${row}:${col}`)?.focus();
  };

  const handleNavigation = (
    event: KeyboardEvent<HTMLInputElement>,
    rowIndex: number,
    column: ColumnKey,
  ) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (rowIndex > 0) focusCell(rowIndex - 1, column);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "Enter") {
      event.preventDefault();
      if (rowIndex < rowCount - 1) {
        focusCell(rowIndex + 1, column);
      } else {
        pendingFocusRef.current = { row: rowIndex + 1, col: column };
        addItem();
      }
    }
  };

  const registerCell = (rowIndex: number, column: ColumnKey) => {
    return (element: HTMLInputElement | null) => {
      const key = `${rowIndex}:${column}`;
      if (element) cellRefs.current.set(key, element);
      else cellRefs.current.delete(key);
    };
  };

  const handleNumberChange = (
    raw: string,
    apply: (value: number) => void,
    clamp?: (value: number) => number,
  ) => {
    const parsed = raw === "" ? Number.NaN : Number(raw);
    if (!Number.isFinite(parsed)) {
      apply(0);
      return;
    }
    apply(clamp ? clamp(parsed) : parsed);
  };

  const addStarterItem = (desc: string, qty: number, price: number, tax = 0) => {
    // If the first row is empty, fill it instead of adding
    if (rowCount === 1 && !invoice.items[0].description && invoice.items[0].unitPrice === 0) {
      updateItem(invoice.items[0].id, {
        description: desc,
        quantity: qty,
        unitPrice: price,
        taxRate: tax,
      });
      return;
    }
    addItem();
    setTimeout(() => {
      const lastIndex = invoice.items.length - 1;
      const lastItem = invoice.items[lastIndex];
      if (lastItem) {
        updateItem(lastItem.id, {
          description: desc,
          quantity: qty,
          unitPrice: price,
          taxRate: tax,
        });
      }
    }, 50);
  };

  const currency = invoice.currency;
  const currSym = currencySymbol(currency);
  const subtotal = roundMoney(
    itemCalculations.reduce((sum, calc) => sum + calc.grossAmount, 0),
  );

  return (
    <SectionCard
      title="Line Items"
      icon={ListOrdered}
      meta={`${rowCount} ${rowCount === 1 ? "item" : "items"} · ${formatMoney(subtotal, currency)}`}
      error={itemsError}
    >
      <div className="-mx-1 overflow-x-auto pb-1">
        <table className="w-full min-w-[620px] border-collapse text-sm">
          <caption className="sr-only">Invoice line items</caption>
          <thead>
            <tr className="border-b border-hairline text-left">
              <th scope="col" className="px-2 pt-1 pb-2 text-[11px] font-medium tracking-[0.4px] text-ink-subtle uppercase">
                Description
              </th>
              <th scope="col" className="w-14 px-1.5 pt-1 pb-2 text-right text-[11px] font-medium tracking-[0.4px] text-ink-subtle uppercase">
                Qty
              </th>
              <th scope="col" className="w-24 px-1.5 pt-1 pb-2 text-right text-[11px] font-medium tracking-[0.4px] text-ink-subtle uppercase">
                Rate ({currSym})
              </th>
              <th scope="col" className="w-20 px-1.5 pt-1 pb-2 text-right text-[11px] font-medium tracking-[0.4px] text-ink-subtle uppercase">
                Disc
              </th>
              <th scope="col" className="w-16 px-1.5 pt-1 pb-2 text-right text-[11px] font-medium tracking-[0.4px] text-ink-subtle uppercase">
                Tax %
              </th>
              <th scope="col" className="w-24 px-2 pt-1 pb-2 text-right text-[11px] font-medium tracking-[0.4px] text-ink-subtle uppercase">
                Total
              </th>
              <th scope="col" className="w-24 px-1 pt-1 pb-2 text-right">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, rowIndex) => {
              const calculation = itemCalculations.find((entry) => entry.itemId === item.id);
              const grossAmount = calculation?.grossAmount ?? 0;
              const discountAmount = calculation?.discountAmount ?? 0;
              const taxAmount = calculation?.taxAmount ?? 0;
              const lineTotal = calculation?.lineTotal ?? grossAmount + taxAmount;
              const itemDiscType = item.discount?.type ?? "percentage";

              return (
                <tr key={item.id} className="group border-b border-hairline last:border-b-0">
                  <td className="py-1 pl-1">
                    <input
                      ref={registerCell(rowIndex, "description")}
                      aria-label={`Item ${rowIndex + 1} description`}
                      placeholder="What did you deliver?"
                      value={item.description}
                      spellCheck={false}
                      onChange={(event) => updateItem(item.id, { description: event.target.value })}
                      onKeyDown={(event) => handleNavigation(event, rowIndex, "description")}
                      className={cn(cellInputClassName, "font-normal")}
                    />
                  </td>
                  <td className="py-1">
                    <input
                      ref={registerCell(rowIndex, "quantity")}
                      aria-label={`Item ${rowIndex + 1} quantity`}
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="any"
                      placeholder="0"
                      value={item.quantity === 0 ? "" : String(item.quantity)}
                      onChange={(event) =>
                        handleNumberChange(event.target.value, (value) =>
                          updateItem(item.id, { quantity: Math.max(value, 0) }),
                        )
                      }
                      onKeyDown={(event) => handleNavigation(event, rowIndex, "quantity")}
                      className={cn(cellInputClassName, "text-right tabular-nums")}
                    />
                  </td>
                  <td className="py-1">
                    <div className="relative">
                      <input
                        ref={registerCell(rowIndex, "unitPrice")}
                        aria-label={`Item ${rowIndex + 1} rate in ${currency}`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.01"
                        placeholder="0.00"
                        value={item.unitPrice === 0 ? "" : String(item.unitPrice)}
                        onChange={(event) =>
                          handleNumberChange(event.target.value, (value) =>
                            updateItem(item.id, { unitPrice: Math.max(value, 0) }),
                          )
                        }
                        onKeyDown={(event) => handleNavigation(event, rowIndex, "unitPrice")}
                        className={cn(cellInputClassName, "text-right tabular-nums pl-6")}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-xs font-medium text-ink-tertiary"
                      >
                        {currSym}
                      </span>
                    </div>
                  </td>
                  <td className="py-1">
                    <div className="relative flex items-center">
                      <input
                        aria-label={`Item ${rowIndex + 1} discount`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        placeholder="0"
                        value={item.discount?.value ? String(item.discount.value) : ""}
                        onChange={(event) => {
                          const val = event.target.value === "" ? 0 : Number(event.target.value);
                          updateItem(item.id, {
                            discount: val > 0 ? { type: itemDiscType, value: val } : null,
                          });
                        }}
                        className={cn(cellInputClassName, "pr-7 text-right tabular-nums text-xs")}
                      />
                      <button
                        type="button"
                        title="Toggle % or fixed amount"
                        onClick={() => {
                          const nextType = itemDiscType === "percentage" ? "fixed" : "percentage";
                          updateItem(item.id, {
                            discount: item.discount ? { ...item.discount, type: nextType } : { type: nextType, value: 0 },
                          });
                        }}
                        className="absolute right-1 top-1/2 -translate-y-1/2 rounded bg-surface-2 px-1 text-[10px] font-bold text-ink-muted hover:bg-surface-3"
                      >
                        {itemDiscType === "percentage" ? "%" : currSym}
                      </button>
                    </div>
                  </td>
                  <td className="py-1">
                    <div className="relative">
                      <input
                        ref={registerCell(rowIndex, "taxRate")}
                        aria-label={`Item ${rowIndex + 1} tax percentage`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        max={100}
                        step="0.1"
                        placeholder="0"
                        value={item.taxRate === 0 ? "" : String(item.taxRate)}
                        onChange={(event) =>
                          handleNumberChange(
                            event.target.value,
                            (value) => updateItem(item.id, { taxRate: value }),
                            (value) => Math.min(100, Math.max(0, value)),
                          )
                        }
                        onKeyDown={(event) => handleNavigation(event, rowIndex, "taxRate")}
                        className={cn(cellInputClassName, "pr-5 text-right tabular-nums")}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs text-ink-tertiary"
                      >
                        %
                      </span>
                    </div>
                  </td>
                  <td className="px-2 py-1 text-right">
                    <span
                      title={discountAmount > 0 ? `Gross: ${formatMoney(grossAmount, currency)}, Disc: -${formatMoney(discountAmount, currency)}, Tax: ${formatMoney(taxAmount, currency)}` : `Incl. tax ${formatMoney(taxAmount, currency)}`}
                      className="inline-block max-w-full truncate py-1.5 font-mono text-[13px] text-ink-muted tabular-nums"
                    >
                      {formatMoney(lineTotal, currency)}
                    </span>
                  </td>
                  <td className="py-1 pr-1 text-right">
                    <div className="flex items-center justify-end gap-0.5">
                      {/* Reorder Buttons */}
                      <button
                        type="button"
                        aria-label="Move item up"
                        title="Move up"
                        disabled={rowIndex === 0}
                        onClick={() => reorderItems(rowIndex, rowIndex - 1)}
                        className="flex size-7 items-center justify-center rounded text-ink-tertiary transition-colors hover:bg-surface-2 hover:text-ink disabled:opacity-20"
                      >
                        <ChevronUp size={13} strokeWidth={2} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move item down"
                        title="Move down"
                        disabled={rowIndex === rowCount - 1}
                        onClick={() => reorderItems(rowIndex, rowIndex + 1)}
                        className="flex size-7 items-center justify-center rounded text-ink-tertiary transition-colors hover:bg-surface-2 hover:text-ink disabled:opacity-20"
                      >
                        <ChevronDown size={13} strokeWidth={2} aria-hidden="true" />
                      </button>

                      {/* Duplicate Button */}
                      <button
                        type="button"
                        aria-label={`Duplicate item ${rowIndex + 1}`}
                        title="Duplicate item"
                        onClick={() => duplicateItem(item.id)}
                        className="flex size-7 items-center justify-center rounded text-ink-tertiary transition-colors hover:bg-surface-2 hover:text-ink"
                      >
                        <CopyPlus size={13} strokeWidth={2} aria-hidden="true" />
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        aria-label={`Delete item ${rowIndex + 1}`}
                        title="Delete item"
                        onClick={() => removeItem(item.id)}
                        disabled={rowCount === 1}
                        className="flex size-7 items-center justify-center rounded text-ink-tertiary transition-colors hover:bg-surface-2 hover:text-[#eb5757] disabled:opacity-20"
                      >
                        <Trash2 size={13} strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {rowCount === 0 ? (
              <tr>
                <td colSpan={6} className="px-2 py-6 text-center text-sm text-ink-subtle">
                  No line items yet - add your first one below.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => addItem()}>
            <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
            Add item
          </Button>

          {/* Quick Starter Templates */}
          <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-hairline" role="group" aria-label="Preset starter items">
            <span className="text-[10px] font-bold text-ink-tertiary uppercase flex items-center gap-1">
              <Sparkles size={10} aria-hidden="true" /> Quick:
            </span>
            <button
              type="button"
              onClick={() => addStarterItem("Hourly Consulting / Engineering", 20, 95)}
              className="rounded bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-ink-subtle transition-colors hover:bg-surface-3 hover:text-ink"
            >
              + Hourly (20h @ $95)
            </button>
            <button
              type="button"
              onClick={() => addStarterItem("Product Design & UI Milestone", 1, 2400)}
              className="rounded bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-ink-subtle transition-colors hover:bg-surface-3 hover:text-ink"
            >
              + Fixed Milestone ($2,400)
            </button>
            <button
              type="button"
              onClick={() => addStarterItem("Monthly Retainer & Support", 1, 1500)}
              className="rounded bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-ink-subtle transition-colors hover:bg-surface-3 hover:text-ink"
            >
              + Monthly Retainer ($1,500)
            </button>
          </div>
        </div>

        <p className="text-xs text-ink-tertiary">
          Tip: press{" "}
          <kbd className="rounded border border-hairline bg-canvas px-1 font-mono text-[11px] text-ink-muted">
            Enter
          </kbd>{" "}
          on the last row to append another item.
        </p>
      </div>
    </SectionCard>
  );
}
