/** Relative-time label for archive badges ("just now", "5 minutes ago", ...). */
export function formatRelativeTime(iso: string): string {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return "";
  const diffSeconds = Math.round((Date.now() - then) / 1000);

  if (diffSeconds < 45) return "just now";
  if (diffSeconds < 90) return "a minute ago";

  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const minutes = Math.round(diffSeconds / 60);
  if (Math.abs(minutes) < 60) return formatter.format(-minutes, "minute");

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(-hours, "hour");

  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return formatter.format(-days, "day");

  const months = Math.round(days / 30);
  if (Math.abs(months) < 12) return formatter.format(-months, "month");

  return formatter.format(-Math.round(months / 12), "year");
}
