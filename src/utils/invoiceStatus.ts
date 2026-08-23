export type InvoiceStatus = "Draft" | "Issued" | "Overdue";

/** Snapshot taken once at module load; refreshed on page reload. */
export const TODAY_ISO = new Date().toISOString().slice(0, 10);

/** Status is derived (not persisted): undated drafts, overdue due-dates, else issued. */
export function deriveStatus(issueDate: string, dueDate: string): InvoiceStatus {
  if (issueDate === "") return "Draft";
  if (dueDate !== "" && dueDate < TODAY_ISO) return "Overdue";
  return "Issued";
}
