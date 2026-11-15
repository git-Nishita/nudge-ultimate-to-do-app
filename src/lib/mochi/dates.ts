import { addDays, format, parseISO } from "date-fns";

export const toISODate = (d: Date) => format(d, "yyyy-MM-dd");
export const todayISO = (now: Date = new Date()) => toISODate(now);
export const plusDaysISO = (n: number, now: Date = new Date()) => toISODate(addDays(now, n));

export function friendlyDue(iso: string, now: Date = new Date()): string {
  const today = todayISO(now);
  if (iso === today) return "Today";
  if (iso === plusDaysISO(1, now)) return "Tomorrow";
  if (iso === plusDaysISO(-1, now)) return "Yesterday";
  return format(parseISO(iso), "MMM d");
}

export const isOverdue = (iso: string | null, now: Date = new Date()) =>
  !!iso && iso < todayISO(now);
