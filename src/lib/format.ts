import { format, differenceInYears, parseISO } from "date-fns";
import { TZDate } from "@date-fns/tz";

export const TIME_ZONE = "Africa/Accra";

function inAccra(value: string | Date): TZDate {
  const d = typeof value === "string" ? parseISO(value) : value;
  return new TZDate(d.getTime(), TIME_ZONE);
}

/** 05 Nov 2026 */
export function formatDate(value: string | Date): string {
  return format(inAccra(value), "dd MMM yyyy");
}

/** Date-only strings (yyyy-MM-dd) are calendar dates, not instants. */
export function formatDateOnly(value: string): string {
  return format(parseISO(value), "dd MMM yyyy");
}

/** 5 November 2026 */
export function formatLongDate(value: string | Date): string {
  return format(inAccra(value), "d MMMM yyyy");
}

/** Thursday, 5 November 2026 */
export function formatWeekdayDate(value: string | Date): string {
  return format(inAccra(value), "EEEE, d MMMM yyyy");
}

/** 09:20 */
export function formatTime(value: string | Date): string {
  return format(inAccra(value), "HH:mm");
}

/** 05 Nov 2026 · 09:20 */
export function formatDateTime(value: string | Date): string {
  return `${formatDate(value)} · ${formatTime(value)}`;
}

/** 05 Nov · 09:20 */
export function formatShortDateTime(value: string | Date): string {
  return format(inAccra(value), "dd MMM · HH:mm");
}

/** yyyy-MM-dd of an instant in Accra. */
export function accraDayKey(value: string | Date): string {
  return format(inAccra(value), "yyyy-MM-dd");
}

export function ageFrom(dateOfBirth: string, now: Date = new Date()): number {
  return differenceInYears(now, parseISO(dateOfBirth));
}

export function initials(name: string): string {
  const parts = name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export function firstName(name: string): string {
  return name.replace(/^Dr\.?\s+/i, "").split(/\s+/)[0] ?? name;
}

/** +233241234567 → +233 24 123 4567 */
export function formatPhone(e164: string): string {
  const m = /^\+233(\d{2})(\d{3})(\d{4})$/.exec(e164);
  return m ? `+233 ${m[1]} ${m[2]} ${m[3]}` : e164;
}

export function greeting(now: Date = new Date()): string {
  const hour = Number(format(inAccra(now), "H"));
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}
