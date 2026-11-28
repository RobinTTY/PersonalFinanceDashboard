/**
 * Formats a day like the server's `Date` scalar, e.g. "2026-11-13", in the local time zone.
 */
export function toDateScalar(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
