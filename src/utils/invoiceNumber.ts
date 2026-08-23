/** Bump trailing digits (INV-2026-0042 -> INV-2026-0043); fall back to a default. */
export function nextInvoiceNumber(current: string): string {
  const match = current.match(/^(.*?)(\d+)(\D*)$/);
  if (!match) return "INV-0001";
  const [, prefix, digits, suffix] = match;
  const incremented = String(Number(digits) + 1).padStart(digits.length, "0");
  return `${prefix}${incremented}${suffix}`;
}
