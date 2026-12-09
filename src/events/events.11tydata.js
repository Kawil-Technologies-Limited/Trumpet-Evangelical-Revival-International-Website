// Every file in src/events/ is one event → /events/<file-name>/
// Front matter: title, summary, category (catalog.eventTypes), start/end ("2026-11-13T15:00", Kampala time),
// venue { name, address, lat, lng, travel, everywhere }, photo (photos.js key) or ph (placeholder label),
// department (ministry slug), speakers [{ name, role }], programme [{ day, items: [{ time, title, who }] }],
// album (gallery id), report (news URL), featured, register (false hides the form), registerNote,
// sample (true until the details are real: hides it from Google's structured data),
// tbc: "time" (day fixed, times not yet: start "2026-12-16", end "2026-12-16T23:59") or
//      "date" (month only: start on the 1st, end on the last day at 23:59; no countdown, calendar file or rich result).
import { isPast, iso } from "../_config/dates.js";
import { uploadUrl } from "../_config/uploads.js";

export default {
  layout: "layouts/event.njk",
  tags: ["event"],
  permalink: (data) => `/events/${data.page.fileSlug}/`,
  hideFooterCta: true,
  register: true,
  eleventyComputed: {
    isPast: (data) => (data.start ? isPast(data.start, data.end) : false),
    description: (data) => data.description || data.summary,
    breadcrumb: (data) => [{ label: "Events", url: "/events/" }, { label: data.title }],
    hero: (data) => ({
      eyebrow: data.catalog?.eventTypes?.[data.category]?.label || "Event",
      title: data.title,
      photo: data.photo,
      image: data.image,
      lead: data.summary,
    }),
    schema: (data) => {
      if (data.sample !== false || !data.start || !data.site || data.tbc === "date") return [];
      const v = data.venue || {};
      const day = (d) => String(d).slice(0, 10); // a date without a time, while the times are not yet known
      return [
        {
          "@type": "Event",
          name: data.title,
          description: data.summary,
          startDate: data.tbc === "time" ? day(data.start) : iso(data.start),
          endDate: data.tbc === "time" ? day(data.end || data.start) : iso(data.end || data.start),
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          location: {
            "@type": "Place",
            name: v.name,
            address: { "@type": "PostalAddress", streetAddress: v.address, addressCountry: v.country || "UG" },
            ...(v.lat ? { geo: { "@type": "GeoCoordinates", latitude: v.lat, longitude: v.lng } } : {}),
          },
          // An uploaded photo of the event, else TERIn's share image (stand-in photos are never used here)
          image: [new URL((data.image && uploadUrl(data.image, 1200)?.url) || "/og/terin-default.jpg", data.site.url + "/").href],
          organizer: { "@id": `${data.site.url}/#organization` },
          isAccessibleForFree: true,
          offers: {
            "@type": "Offer",
            price: 0,
            priceCurrency: "UGX",
            availability: "https://schema.org/InStock",
            url: `${data.site.url}${data.page.url}`,
          },
        },
      ];
    },
  },
};
