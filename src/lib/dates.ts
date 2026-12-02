import { getTimezone } from "./preferences";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function todayISO(timeZone = getTimezone()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value ?? "1970";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  const day = parts.find((part) => part.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function todayWithReset(reset = "00:00", timeZone = getTimezone()): string {
  const today = todayISO(timeZone);
  const [hour, minute] = reset.split(":").map(Number);
  if (!hour && !minute) return today;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const nowHour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const nowMinute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
  if (nowHour * 60 + nowMinute < hour * 60 + (minute || 0)) return addDays(today, -1);
  return today;
}

export function addDays(iso: string, amount: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function diffDays(from: string, to: string): number {
  const [fromYear, fromMonth, fromDay] = from.split("-").map(Number);
  const [toYear, toMonth, toDay] = to.split("-").map(Number);
  return Math.round((Date.UTC(toYear, toMonth - 1, toDay) - Date.UTC(fromYear, fromMonth - 1, fromDay)) / 86400000);
}

export function formatDisplayDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return `${WEEKDAYS[date.getUTCDay()]}, ${day} ${MONTHS[month - 1]}`;
}

export function formatShortDate(iso: string): string {
  const [, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

export function weekdayIndex(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function monthGrid(anchorISO: string, weekStart: 0 | 1): { iso: string; inMonth: boolean }[] {
  const [year, month] = anchorISO.split("-").map(Number);
  const first = `${year}-${String(month).padStart(2, "0")}-01`;
  const firstWeekday = weekdayIndex(first);
  const leading = (firstWeekday - weekStart + 7) % 7;
  const start = addDays(first, -leading);
  const days = 42;
  return Array.from({ length: days }, (_, index) => {
    const iso = addDays(start, index);
    return { iso, inMonth: Number(iso.slice(5, 7)) === month };
  });
}
