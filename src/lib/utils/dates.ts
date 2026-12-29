import { SITE_TIMEZONE } from "@/config/site";

export function formatEventDate(
  isoString: string,
  options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }
): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: SITE_TIMEZONE,
      ...options,
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function formatEventDateTime(isoString: string): string {
  try {
    return `${new Intl.DateTimeFormat("en-IN", {
      timeZone: SITE_TIMEZONE,
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(isoString))} IST`;
  } catch {
    return isoString;
  }
}

export function formatDateRange(startIso: string, endIso: string | null): string {
  const start = new Date(startIso);
  if (!endIso) {
    return formatEventDate(startIso);
  }
  const end = new Date(endIso);
  const startDay = new Intl.DateTimeFormat("en-IN", {
    timeZone: SITE_TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(start);
  const endDay = new Intl.DateTimeFormat("en-IN", {
    timeZone: SITE_TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(end);

  if (startDay === endDay) return startDay;

  const sameMonthYear =
    new Intl.DateTimeFormat("en-IN", { timeZone: SITE_TIMEZONE, month: "short", year: "numeric" }).format(start) ===
    new Intl.DateTimeFormat("en-IN", { timeZone: SITE_TIMEZONE, month: "short", year: "numeric" }).format(end);

  if (sameMonthYear) {
    const s = new Intl.DateTimeFormat("en-IN", { timeZone: SITE_TIMEZONE, day: "2-digit" }).format(start);
    return `${s}–${endDay}`;
  }

  return `${startDay} – ${endDay}`;
}

export function toIstDatetimeLocal(isoString: string | null): string {
  if (!isoString) return "";
  try {
    const date = new Date(isoString);
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: SITE_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
    const hr = get("hour") === "24" ? "00" : get("hour");
    return `${get("year")}-${get("month")}-${get("day")}T${hr}:${get("minute")}`;
  } catch {
    return "";
  }
}

export function fromIstDatetimeLocalToUtc(localStr: string): string {
  if (!localStr) return new Date().toISOString();
  // Interpret YYYY-MM-DDTHH:mm as Asia/Kolkata (+05:30)
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(localStr)) {
    return new Date(`${localStr}:00+05:30`).toISOString();
  }
  return new Date(localStr).toISOString();
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

export function getCountdownParts(targetIso: string, nowMs: number = Date.now()): CountdownParts {
  const targetMs = new Date(targetIso).getTime();
  const diff = targetMs - nowMs;
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isPast: false };
}
