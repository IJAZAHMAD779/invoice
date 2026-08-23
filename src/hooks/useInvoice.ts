import { useContext } from "react";
import { InvoiceContext } from "../context/invoice-context";
import type { InvoiceContextValue } from "../context/invoice-context";

export function useInvoice(): InvoiceContextValue {
  const context = useContext(InvoiceContext);
  if (!context) {
    throw new Error("useInvoice must be used within an InvoiceProvider");
  }
  return context;
}
