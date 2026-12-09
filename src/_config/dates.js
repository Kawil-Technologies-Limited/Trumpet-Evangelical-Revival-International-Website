// Dates for events and media, always shown in Kampala time (EAT, UTC+3, no daylight saving).
// Event times in front matter are written as local wall-clock time: "2026-11-13T15:00".

const OFFSET = "+03:00";
const TZ = "Africa/Kampala";

export function toDate(v) {
  if (v instanceof Date) return v;
  if (typeof v !== "string") return new Date(v);
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return new Date(`${v}:00${OFFSET}`);
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return new Date(`${v}T00:00:00${OFFSET}`);
  return new Date(v);
}

const fmt = (v, opts, locale = "en-GB") => toDate(v).toLocaleString(locale, { timeZone: TZ, ...opts });
const parts = (v) => {
  const p = {};
  for (const { type, value } of new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(toDate(v))) p[type] = value;
  return p;
};
const sameDay = (a, b) => fmt(a, { dateStyle: "short" }) === fmt(b, { dateStyle: "short" });

export const day = (v) => fmt(v, { day: "numeric" });
export const mon = (v) => fmt(v, { month: "short" });
export const weekday = (v) => fmt(v, { weekday: "long" });
export const longDate = (v) => fmt(v, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", "");
export const shortDate = (v) => fmt(v, { day: "numeric", month: "short", year: "numeric" });
export const time = (v) => fmt(v, { hour: "numeric", minute: "2-digit", hour12: true }, "en-US");
export const monthKey = (v) => {
  const p = parts(v);
  return `${p.year}-${p.month}`;
};
export const monthLabel = (key) => new Date(`${key}-15T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
export const year = (v) => parts(v).year;
export const iso = (v) => {
  const p = parts(v);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00${OFFSET}`;
};

// An event whose details are still being arranged sets `tbc` in its front matter:
//   tbc: time → the day is fixed, the times are not ("Wednesday 16 December 2026", "Times to be announced")
//   tbc: date → only the month is known ("February 2027", "Date to be announced"); start on the 1st, end on the last day
export const monthOnly = (start, end) => {
  const a = monthLabel(monthKey(start));
  const b = end ? monthLabel(monthKey(end)) : a;
  return a === b ? a : `${a.replace(/ \d{4}$/, "")} – ${b}`;
};

// "Friday 13 November 2026" · "13–15 November 2026" · "30 November – 2 December 2026"
export function dateRange(start, end, tbc) {
  if (tbc === "date") return monthOnly(start, end);
  if (!end || sameDay(start, end)) return longDate(start);
  const s = parts(start);
  const e = parts(end);
  if (s.year === e.year && s.month === e.month) return `${day(start)}–${day(end)} ${fmt(end, { month: "long", year: "numeric" })}`;
  if (s.year === e.year) return `${fmt(start, { day: "numeric", month: "long" })} – ${fmt(end, { day: "numeric", month: "long", year: "numeric" })}`;
  return `${fmt(start, { day: "numeric", month: "long", year: "numeric" })} – ${fmt(end, { day: "numeric", month: "long", year: "numeric" })}`;
}

// "3:00 PM – 6:00 PM" (same day) or "Starts 3:00 PM" (several days)
export function timeRange(start, end, tbc) {
  if (tbc === "date") return "Date to be announced";
  if (tbc === "time") return "Times to be announced";
  if (!end) return time(start);
  if (sameDay(start, end) || toDate(end) - toDate(start) < 86400000) return `${time(start)} – ${time(end)}`;
  return `Starts ${time(start)} each day`;
}

export const isPast = (start, end, now = Date.now()) => toDate(end || start).getTime() < now;

// Date badge on cards: { d: "16", m: "Dec" }, or { d: "Feb", m: "2027" } when only the month is known
export const badge = (start, tbc) => (tbc === "date" ? { d: mon(start), m: year(start) } : { d: day(start), m: mon(start) });

// "2026-10-26" in Kampala, for comparing calendar days
export const dateKey = (v) => {
  const p = parts(v);
  return `${p.year}-${p.month}-${p.day}`;
};
// Scheduled = dated after today in Kampala (weekly devotionals go live on their Monday)
export const isScheduled = (v, now = Date.now()) => dateKey(v) > dateKey(now);
// The live site hides scheduled items; previews show them so leaders can check them first.
// SHOW_SCHEDULED=1 also shows them in a production build (for testing only).
export const hideScheduled = () => process.env.SITE_ENV === "production" && !process.env.SHOW_SCHEDULED;
