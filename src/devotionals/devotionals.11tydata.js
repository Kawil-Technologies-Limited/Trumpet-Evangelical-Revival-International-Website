// Every file in src/devotionals/ is one weekly devotional → /devotionals/<file-name>/
// Front matter:
//   title, date (the Monday it goes live: "2026-10-26"), summary (one or two sentences),
//   verse { text, ref } (the verse of the week, KJV), reading (passage to read, e.g. "1 John 4:7–21"),
//   pray (a short written prayer; not "prayer", which is the site-wide prayer data), apply [ ... ] (two to four things to do this week),
//   author, image + alt (uploaded photo) or photo (stand-in key) or ph (placeholder label), audio (optional MP3 link),
//   sample (true until the text is approved).
// The body is the reflection (## headings). Devotionals dated after today are "scheduled": the live site
// publishes them at the weekly rebuild on their Monday; previews show them early with a notice.
import { isScheduled } from "../_config/dates.js";

export default {
  layout: "layouts/devotional.njk",
  tags: ["article", "devotional"],
  category: "devotional",
  author: "TERIn Devotional Team",
  hideFooterCta: true,
  pageType: "WebPage",
  ogType: "article",
  // Scheduled devotionals are left out of live builds in eleventy.config.js, so every devotional here gets a page.
  permalink: (data) => `/devotionals/${data.page.fileSlug}/`,
  eleventyComputed: {
    scheduled: (data) => isScheduled(data.page.date),
    description: (data) => data.description || data.summary,
    breadcrumb: (data) => [{ label: "Devotionals", url: "/devotionals/" }, { label: data.title }],
    schema: (data) => {
      if (data.sample !== false || !data.site) return [];
      return [
        {
          "@type": "BlogPosting",
          headline: data.title,
          description: data.summary,
          datePublished: new Date(data.page.date).toISOString(),
          author: { "@type": "Organization", name: data.author || data.site.name },
          publisher: { "@id": `${data.site.url}/#organization` },
          mainEntityOfPage: `${data.site.url}${data.page.url}`,
          ...(data.verse?.ref ? { about: { "@type": "CreativeWork", name: data.verse.ref } } : {}),
        },
      ];
    },
  },
};
