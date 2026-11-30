// Dates are always rendered in UTC with a fixed locale. The server and the browser can
// have different time zones/locales, and formatting differently on each side would cause
// React hydration mismatches.
const dateTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function formatDateTime(iso: string): string {
  return `${dateTime.format(new Date(iso))} UTC`;
}

export function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}
