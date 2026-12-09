// Builds an iCalendar (.ics) file (RFC 5545): CRLF line endings, folded lines, Kampala time zone.
// Times are wall-clock strings "2026-11-13T15:00" (Kampala has no daylight saving).

const pad = (n) => String(n).padStart(2, "0");
const wall = (s) => new Date(`${s}:00Z`); // treat as wall-clock time
const local = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00`;
const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
const fold = (line) => {
  const out = [];
  let rest = line;
  while (Buffer.byteLength(rest) > 75) {
    let cut = 75;
    while (Buffer.byteLength(rest.slice(0, cut)) > 75) cut--;
    out.push(rest.slice(0, cut));
    rest = " " + rest.slice(cut);
  }
  out.push(rest);
  return out.join("\r\n");
};

export const icsStamp = (d) => local(wall(d));

// "Venue, address" without saying the place twice when the address already starts with it
export const venueText = (v = {}) => {
  const { name = "", address = "" } = v || {};
  if (name && address && address.toLowerCase().startsWith(name.toLowerCase())) return address;
  return [name, address].filter(Boolean).join(", ");
};

const ymd = (s) => String(s).slice(0, 10).replace(/-/g, "");
const nextDay = (s) => {
  const d = new Date(`${String(s).slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10).replace(/-/g, "");
};

/**
 * @param {{ uid: string, calName: string, title: string, start: string, end?: string, minutes?: number,
 *           rrule?: string, location?: string, description?: string, url?: string, alarmMinutes?: number,
 *           allDay?: boolean }} e  (allDay: a whole-day entry, for events whose times are not yet known)
 */
export function buildIcs(e) {
  const start = wall(String(e.start).length === 10 ? `${e.start}T00:00` : e.start);
  const end = e.end ? wall(String(e.end).length === 10 ? `${e.end}T00:00` : e.end) : new Date(start.getTime() + (e.minutes || 60) * 60000);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TERIn//Website//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(e.calName || e.title)}`,
    "X-WR-TIMEZONE:Africa/Kampala",
    "BEGIN:VTIMEZONE",
    "TZID:Africa/Kampala",
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:+0300",
    "TZOFFSETTO:+0300",
    "TZNAME:EAT",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:${e.uid}`,
    `DTSTAMP:${stamp}`,
    ...(e.allDay
      ? [`DTSTART;VALUE=DATE:${ymd(e.start)}`, `DTEND;VALUE=DATE:${nextDay(e.end || e.start)}`]
      : [`DTSTART;TZID=Africa/Kampala:${local(start)}`, `DTEND;TZID=Africa/Kampala:${local(end)}`]),
    ...(e.rrule ? [`RRULE:${e.rrule}`] : []),
    `SUMMARY:${esc(e.title)}`,
    ...(e.location ? [`LOCATION:${esc(e.location)}`] : []),
    ...(e.description ? [`DESCRIPTION:${esc(e.description)}`] : []),
    ...(e.url ? [`URL:${e.url}`] : []),
    "BEGIN:VALARM",
    e.allDay ? "TRIGGER:-PT15H" : `TRIGGER:-PT${e.alarmMinutes || 30}M`, // whole-day entries: 9 AM the day before
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(e.title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

// Google Calendar "add event" link
export function googleCalendarHref(e) {
  const start = wall(String(e.start).length === 10 ? `${e.start}T00:00` : e.start);
  const end = e.end ? wall(String(e.end).length === 10 ? `${e.end}T00:00` : e.end) : new Date(start.getTime() + (e.minutes || 60) * 60000);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: e.allDay ? `${ymd(e.start)}/${nextDay(e.end || e.start)}` : `${local(start)}/${local(end)}`,
    ctz: "Africa/Kampala",
    ...(e.rrule ? { recur: `RRULE:${e.rrule}` } : {}),
    ...(e.location ? { location: e.location } : {}),
    ...(e.description ? { details: e.description } : {}),
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}
