// One calendar file per event (src/events/*.md) → /calendar/events/<slug>.ics
import { buildIcs, venueText } from "./_config/ics.js";

export const data = {
  // Month-only events (tbc: date) get no calendar file until the day is fixed
  pagination: { data: "collections.event", size: 1, alias: "ev", before: (list) => list.filter((e) => e.data.tbc !== "date") },
  permalink: (d) => `/public/calendar/events/${d.ev.page.fileSlug}.ics`,
  eleventyExcludeFromCollections: true,
};

export function render({ ev, site }) {
  const e = ev.data;
  const host = new URL(site.url).hostname.replace(/^www\./, "");
  return buildIcs({
    uid: `event-${ev.page.fileSlug}@${host}`,
    title: `${e.title} · TERIn`,
    start: e.start,
    end: e.end,
    allDay: e.tbc === "time",
    location: venueText(e.venue),
    description: `${e.summary || ""}\n\nDetails: ${site.url}${ev.url}`,
    url: `${site.url}${ev.url}`,
    alarmMinutes: 120,
  });
}
