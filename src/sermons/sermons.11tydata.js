// Every file in src/sermons/ is one sermon → /sermons/<file-name>/
// Front matter: title, date, speaker, speakerRole, series (catalog.sermonSeries), part, scripture [refs], book,
// topics [], duration ("42:10"), youtube (any YouTube link; https://youtu.be/XXXXXXXXXXX = not added yet),
// audio (MP3 link), summary, keyVerses [{ text, ref }], questions [], sample.
// The body holds the sermon notes (300+ words, ## headings). Notes are what Google reads.
const ytId = (url = "") => {
  const m = String(url).match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/) || String(url).match(/^([\w-]{11})$/);
  return m && !/^X+$/i.test(m[1]) ? m[1] : "";
};
// "42:10" or "1:02:05" → ISO 8601 duration "PT42M10S"
const isoDuration = (d = "") => {
  const p = String(d).split(":").map(Number);
  if (!p.length || p.some(Number.isNaN)) return undefined;
  const [h, m, s] = p.length === 3 ? p : [0, ...p];
  return `PT${h ? h + "H" : ""}${m}M${s}S`;
};

export default {
  layout: "layouts/sermon.njk",
  tags: ["sermon"],
  permalink: (data) => `/sermons/${data.page.fileSlug}/`,
  hideFooterCta: true,
  eleventyComputed: {
    description: (data) => data.description || data.summary,
    breadcrumb: (data) => [{ label: "Sermons", url: "/sermons/" }, { label: data.title }],
    ogType: () => "article",
    schema: (data) => {
      const id = ytId(data.youtube);
      if (data.sample !== false || !id || !data.site) return [];
      return [
        {
          "@type": "VideoObject",
          name: data.title,
          description: data.summary,
          thumbnailUrl: [`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`, `https://i.ytimg.com/vi/${id}/hqdefault.jpg`],
          uploadDate: new Date(data.page.date).toISOString(),
          embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
          contentUrl: `https://www.youtube.com/watch?v=${id}`,
          ...(isoDuration(data.duration) ? { duration: isoDuration(data.duration) } : {}),
          publisher: { "@id": `${data.site.url}/#organization` },
        },
      ];
    },
    hero: (data) => {
      const s = data.catalog?.sermonSeries?.[data.series];
      return { eyebrow: s ? `${s.title}${data.part ? ` · Part ${data.part}` : ""}` : "Sermon", title: data.title, lead: data.summary };
    },
  },
};
