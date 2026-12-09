// One calendar file per prayer time (src/_data/prayer.js) → /calendar/<id>.ics
// Written to /public/… so the Vite step copies it to the site root.
import { buildIcs } from "./_config/ics.js";

export const data = {
  pagination: { data: "prayer.times", size: 1, alias: "t" },
  permalink: (d) => `/public/calendar/${d.t.id}.ics`,
  eleventyExcludeFromCollections: true,
};

export function render({ t, site }) {
  const host = new URL(site.url).hostname.replace(/^www\./, "");
  return buildIcs({
    uid: `${t.id}@${host}`,
    calName: `${t.title} · TERIn`,
    title: `${t.title} · TERIn`,
    start: t.start,
    minutes: t.minutes,
    rrule: t.rrule,
    location: t.where,
    description: `${t.text}\n\nSend a prayer request: ${site.url}/prayer/`,
    url: `${site.url}/prayer/`,
  });
}
