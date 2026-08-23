/**
 * Utility functions for invoice due date presets (Net 7, Net 14, Net 30, etc.)
 */

export function parseIsoDate(iso: string): Date {
  if (!iso) return new Date();
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return new Date();
  return new Date(year, month - 1, day);
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function computeNetDate(issueDateIso: string, days: number): string {
  const base = parseIsoDate(issueDateIso || formatIsoDate(new Date()));
  base.setDate(base.getDate() + days);
  return formatIsoDate(base);
}

export function computeEndOfMonth(issueDateIso: string): string {
  const base = parseIsoDate(issueDateIso || formatIsoDate(new Date()));
  // Day 0 of next month is the last day of the current month
  const end = new Date(base.getFullYear(), base.getMonth() + 1, 0);
  return formatIsoDate(end);
}

export const DATE_PRESETS = [
  { label: "Receipt", days: 0, title: "Due on receipt" },
  { label: "+7d", days: 7, title: "Net 7 days" },
  { label: "+14d", days: 14, title: "Net 14 days" },
  { label: "+30d", days: 30, title: "Net 30 days" },
  { label: "End of Mo", isEndOfMonth: true, title: "End of current month" },
] as const;
