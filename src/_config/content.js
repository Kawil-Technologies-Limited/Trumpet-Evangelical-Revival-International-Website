// Phase 4 content: events, sermons, news. Collections + filters, registered from eleventy.config.js.
import * as D from "./dates.js";
import { googleCalendarHref, venueText } from "./ics.js";
import { contentSecurityPolicy } from "./csp.js";

const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function contentConfig(eleventyConfig) {
  const now = Date.now();
  const startOf = (p) => D.toDate(p.data.start).getTime();
  const endOf = (p) => D.toDate(p.data.end || p.data.start).getTime();

  /* ---------- Collections ---------- */
  eleventyConfig.addCollection("eventList", (api) => api.getFilteredByTag("event").sort((a, b) => startOf(a) - startOf(b)));
  // Upcoming: still running or in the future (soonest first). Past: newest first.
  // The site is static, so lists are fixed at build time; the browser also hides events that end
  // before the next build (modules/countdown.js). A daily rebuild keeps them exact (see README).
  eleventyConfig.addCollection("upcomingEvents", (api) =>
    api.getFilteredByTag("event").filter((p) => endOf(p) >= now).sort((a, b) => startOf(a) - startOf(b)),
  );
  eleventyConfig.addCollection("pastEvents", (api) =>
    api.getFilteredByTag("event").filter((p) => endOf(p) < now).sort((a, b) => startOf(b) - startOf(a)),
  );
  eleventyConfig.addCollection("sermonList", (api) => api.getFilteredByTag("sermon").sort((a, b) => b.date - a.date));
  // News and devotionals together. Scheduled devotionals (dated after today) never appear in lists or feeds.
  const live = (p) => !p.data.tags?.includes("devotional") || !D.isScheduled(p.date, now);
  eleventyConfig.addCollection("newsList", (api) => api.getFilteredByTag("article").filter(live).sort((a, b) => b.date - a.date));
  // Weekly devotionals: published ones newest first; the first is "this week's".
  eleventyConfig.addCollection("devotionalList", (api) =>
    api.getFilteredByTag("devotional").filter(live).sort((a, b) => b.date - a.date),
  );
  // Coming up (shown on previews only, so leaders can check them before their Monday)
  eleventyConfig.addCollection("scheduledDevotionals", (api) =>
    D.hideScheduled() ? [] : api.getFilteredByTag("devotional").filter((p) => !live(p)).sort((a, b) => a.date - b.date),
  );

  // Security policy for a page: {{ [script1, script2] | csp(site) }}
  eleventyConfig.addFilter("csp", (inlineScripts = [], site = {}) => contentSecurityPolicy(site, inlineScripts));

  /* ---------- Date filters (Kampala time) ---------- */
  eleventyConfig.addFilter("evDay", D.day);
  eleventyConfig.addFilter("evMon", D.mon);
  eleventyConfig.addFilter("evDate", D.longDate);
  eleventyConfig.addFilter("shortDate", D.shortDate);
  eleventyConfig.addFilter("evTime", D.time);
  eleventyConfig.addFilter("evRange", (start, end, tbc) => D.dateRange(start, end, tbc));
  eleventyConfig.addFilter("evTimeRange", (start, end, tbc) => D.timeRange(start, end, tbc));
  eleventyConfig.addFilter("evBadge", (start, tbc) => D.badge(start, tbc));
  eleventyConfig.addFilter("monthKey", D.monthKey);
  eleventyConfig.addFilter("monthLabel", D.monthLabel);
  eleventyConfig.addFilter("yearOf", D.year);
  eleventyConfig.addFilter("isoOffset", D.iso);
  eleventyConfig.addFilter("isPast", (start, end) => D.isPast(start, end, now));
  eleventyConfig.addFilter("isScheduled", (d) => D.isScheduled(d, now));
  // A link chosen in the admin is stored as a slug ("gulu-revival-crusade-2026"); older content holds a path.
  // {{ report | toUrl("news") }} → "/news/<slug>/" either way.
  eleventyConfig.addFilter("toUrl", (value = "", section = "") => {
    const v = String(value || "").trim();
    if (!v || v.startsWith("/") || /^https?:/.test(v)) return v;
    return `/${section}/${v}/`;
  });
  // Address of a page in a language: {{ "sw" | langUrl("knowJesus", i18n) }} → "/sw/mjue-yesu/"
  const EN_PAGES = { home: "/", knowJesus: "/know-jesus/", prayer: "/prayer/" };
  eleventyConfig.addFilter("langUrl", (code = "en", key = "home", i18n = {}) => {
    if (code === "en") return EN_PAGES[key] || "/";
    if (!key || key === "home") return `/${code}/`;
    const slug = i18n?.[code]?.slugs?.[key];
    return slug ? `/${code}/${slug}/` : `/${code}/`;
  });
  // Items either side of a page in a newest-first list: { older, newer }
  eleventyConfig.addFilter("neighbours", (list = [], url = "") => {
    const i = list.findIndex((p) => p.url === url);
    return { older: i >= 0 ? list[i + 1] || null : null, newer: i > 0 ? list[i - 1] : null };
  });
  // RFC 822 date for RSS (devotional feed, podcast)
  eleventyConfig.addFilter("rfc822", (d) => D.toDate(d).toUTCString().replace("GMT", "+0000"));
  // "Week of 19 October 2026"
  eleventyConfig.addFilter("weekOf", (d) => "Week of " + D.toDate(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Kampala" }));
  // KJV passage link for a reference such as "1 John 4:7–21"
  eleventyConfig.addFilter("bibleHref", (ref = "") =>
    "https://www.biblegateway.com/passage/?search=" + encodeURIComponent(String(ref).replace(/[–—]/g, "-")) + "&version=KJV",
  );
  // Unique, ordered list of values: {{ items | uniq }}
  eleventyConfig.addFilter("uniq", (arr = []) => [...new Set(arr.filter((x) => x !== undefined && x !== null && x !== ""))]);
  // Map an array of pages to a data field: {{ collections.sermonList | pluck("data.speaker") }}
  eleventyConfig.addFilter("pluck", (arr = [], path = "") => arr.map((x) => path.split(".").reduce((o, k) => o?.[k], x)));
  eleventyConfig.addFilter("where", (arr = [], path = "", value) =>
    arr.filter((x) => path.split(".").reduce((o, k) => o?.[k], x) === value),
  );
  // [{ key: "2026-11", label: "November 2026", items: [...] }] for an agenda grouped by month
  eleventyConfig.addFilter("byMonth", (arr = []) => {
    const groups = [];
    for (const p of arr) {
      const key = D.monthKey(p.data.start);
      let g = groups.find((x) => x.key === key);
      if (!g) groups.push((g = { key, label: D.monthLabel(key), items: [] }));
      g.items.push(p);
    }
    return groups;
  });
  // Years present in a list of events, newest first
  eleventyConfig.addFilter("eventYears", (arr = []) => [...new Set(arr.map((p) => D.year(p.data.start)))].sort().reverse());
  // Years in a list of objects with a date field, newest first: {{ gallery.albums | yearsOf("date") }}
  eleventyConfig.addFilter("yearsOf", (arr = [], key = "date") => [...new Set(arr.map((x) => D.year(x[key])))].sort().reverse());
  eleventyConfig.addFilter("without", (arr = [], url = "") => arr.filter((x) => x.url !== url));
  eleventyConfig.addFilter("limit", (arr = [], n = 3) => arr.slice(0, n));
  // 7000 → "7,000"
  eleventyConfig.addFilter("numberFormat", (n) => Number(n).toLocaleString("en-US"));

  // Google Calendar link for an event page's data (a whole-day entry when the times are not yet known)
  eleventyConfig.addFilter("gcalEvent", (data) =>
    googleCalendarHref({
      title: `${data.title} · TERIn`,
      start: data.start,
      end: data.end,
      allDay: data.tbc === "time",
      location: venueText(data.venue),
      description: data.summary || "",
    }),
  );

  // The part of a venue's address not already in its name: "Okungedi, Amuru District, Uganda" → "Uganda"
  eleventyConfig.addFilter("venueRest", (v = {}) => {
    const { name = "", address = "" } = v || {};
    return name && address.toLowerCase().startsWith(name.toLowerCase()) ? address.slice(name.length).replace(/^[,\s]+/, "") : address;
  });

  // Google Maps search for a place name, for venues without a map pin yet
  eleventyConfig.addFilter("mapsSearchHref", (q = "") => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`);

  // Map pin JSON for one venue (used by modules/map.js)
  eleventyConfig.addFilter("venuePin", (venue = {}, title = "") =>
    JSON.stringify([
      {
        id: "venue",
        name: venue.name || title,
        lat: venue.lat,
        lng: venue.lng,
        hq: false,
        popup: `<strong>${venue.name || title}</strong><p>${venue.address || ""}</p><a href="https://www.google.com/maps/dir/?api=1&destination=${venue.lat},${venue.lng}" target="_blank" rel="noopener">Get directions</a>`,
      },
    ]).replace(/</g, "\\u003c"),
  );

  /* ---------- Media ---------- */
  // YouTube ID from any YouTube link. Placeholder links (…XXXXXXXXXXX) count as "not added yet".
  eleventyConfig.addFilter("youtubeId", (url = "") => {
    if (!url) return "";
    const m = String(url).match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/) || String(url).match(/^([\w-]{11})$/);
    const id = m ? m[1] : "";
    return /^X+$/i.test(id) ? "" : id;
  });

  /* ---------- Articles ---------- */
  eleventyConfig.addFilter("readingTime", (html = "") => {
    const words = String(html).replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    return `${Math.max(1, Math.round(words / 200))} min read`;
  });
  // Give every <h2> an id so it can be linked from the contents list
  eleventyConfig.addFilter("headingIds", (html = "") =>
    String(html).replace(/<h2>([\s\S]*?)<\/h2>/g, (m, inner) => `<h2 id="${slug(inner)}">${inner}</h2>`),
  );
  eleventyConfig.addFilter("toc", (html = "") =>
    [...String(html).matchAll(/<h2>([\s\S]*?)<\/h2>/g)].map((m) => ({ id: slug(m[1]), text: m[1].replace(/<[^>]+>/g, "") })),
  );
  eleventyConfig.addFilter("excerpt", (html = "", words = 28) => {
    const text = String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().split(" ");
    return text.slice(0, words).join(" ") + (text.length > words ? "…" : "");
  });

  /* ---------- Scripture and pull quotes inside Markdown ---------- */
  // {% scripture "John 3:16" %}For God so loved the world…{% endscripture %}
  eleventyConfig.addPairedShortcode(
    "scripture",
    (content, ref) => `<figure class="t-scripture t-scripture--inline"><blockquote><p class="t-verse">${content.trim()}</p></blockquote><figcaption class="t-ref">${ref}</figcaption></figure>`,
  );
  // {% pullquote %}A sentence worth repeating.{% endpullquote %}
  eleventyConfig.addPairedShortcode("pullquote", (content) => `<p class="t-pullquote">${content.trim()}</p>`);
}
