// Sermon podcast → /podcast.xml (RSS 2.0 with Apple Podcasts and Podcasting 2.0 tags).
// Every sermon with an `audio` link becomes an episode. On the live site, sample sermons are left out.
// Submit https://www.terin.org.ug/podcast.xml once to Apple Podcasts Connect and Spotify for Creators;
// new sermons then appear in the apps by themselves.
//
// Audio files: keep MP3s off Netlify (each download uses bandwidth credits). Host them on Cloudflare R2
// (e.g. https://media.terin.org.ug/sermons/2026-10-11-times-of-refreshing.mp3) and paste that link into `audio`.
// File sizes are read at build time: from disk for /media/… files, otherwise with a quick HEAD request.
// If a host does not report the size, set `audioBytes` on the sermon.
import { createHash } from "node:crypto";
import { existsSync, statSync } from "node:fs";
import path from "node:path";

export const data = {
  permalink: "/public/podcast.xml",
  eleventyExcludeFromCollections: true,
};

const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const cdata = (s = "") => `<![CDATA[${String(s).replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
const rfc822 = (d) => new Date(d).toUTCString().replace("GMT", "+0000");
const abs = (url, base) => new URL(url, base).href;

// "41:05" or "1:02:05" → seconds
const seconds = (d = "") => {
  const p = String(d).split(":").map(Number);
  if (!p.length || p.some(Number.isNaN)) return 0;
  return p.reduce((total, n) => total * 60 + n, 0);
};

// Podcasting 2.0 GUID: UUID v5 of the feed address without the protocol
function podcastGuid(feedUrl) {
  const ns = Buffer.from("ead4c236bf5858c6a2c6a6b28d128cb6", "hex");
  const hash = createHash("sha1").update(Buffer.concat([ns, Buffer.from(feedUrl.replace(/^https?:\/\//, "").replace(/\/$/, ""))])).digest();
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const h = hash.subarray(0, 16).toString("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

const sizeCache = new Map();
async function audioBytes(src, fallback) {
  if (fallback) return Number(fallback);
  if (sizeCache.has(src)) return sizeCache.get(src);
  let size = 0;
  if (src.startsWith("/")) {
    const file = path.join("src/public", src);
    if (existsSync(file)) size = statSync(file).size;
  } else {
    try {
      const res = await fetch(src, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(8000) });
      size = Number(res.headers.get("content-length")) || 0;
    } catch {
      /* offline build or host unreachable */
    }
  }
  if (!size) console.warn(`[TERIn] podcast: could not read the size of ${src}; set audioBytes on the sermon`);
  sizeCache.set(src, size);
  return size;
}

export async function render({ collections, site, catalog }) {
  const feedUrl = `${site.url}/podcast.xml`;
  const cover = `${site.url}/podcast/cover.jpg`;
  const sermons = (collections.sermonList || []).filter((s) => s.data.audio && !(site.isProduction && s.data.sample !== false));
  const year = new Date().getFullYear();

  const items = [];
  for (const s of sermons) {
    const d = s.data;
    const link = abs(s.url, site.url);
    const audio = abs(d.audio, site.url);
    const bytes = await audioBytes(d.audio, d.audioBytes);
    const series = catalog?.sermonSeries?.[d.series]?.title;
    const scripture = [].concat(d.scripture || []).join("; ");
    const notes = [
      `<p>${esc(d.summary)}</p>`,
      scripture ? `<p><strong>Scripture:</strong> ${esc(scripture)}</p>` : "",
      `<p><strong>Speaker:</strong> ${esc(d.speaker)}${d.speakerRole ? ", " + esc(d.speakerRole) : ""}${series ? ` · <strong>Series:</strong> ${esc(series)}` : ""}</p>`,
      (d.keyVerses || []).length ? `<p><strong>Key verses (KJV)</strong></p>${d.keyVerses.map((v) => `<blockquote>${esc(v.text)} (${esc(v.ref)})</blockquote>`).join("")}` : "",
      (d.questions || []).length ? `<p><strong>For discussion</strong></p><ol>${d.questions.map((q) => `<li>${esc(q)}</li>`).join("")}</ol>` : "",
      `<p>Sermon notes and video: <a href="${link}">${link}</a></p>`,
    ].join("");
    items.push(`    <item>
      <title>${esc(d.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="false">${esc(d.guid || `terin-sermon-${s.page.fileSlug}`)}</guid>
      <pubDate>${rfc822(s.date)}</pubDate>
      <description>${cdata(notes)}</description>
      <content:encoded>${cdata(notes)}</content:encoded>
      <enclosure url="${esc(audio)}" length="${bytes}" type="audio/mpeg"/>
      <itunes:duration>${seconds(d.duration)}</itunes:duration>
      <itunes:author>${esc(d.speaker || site.name)}</itunes:author>
      <itunes:episodeType>full</itunes:episodeType>
      <itunes:explicit>false</itunes:explicit>
    </item>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:podcast="https://podcastindex.org/namespace/1.0">
  <channel>
    <title>TERIn Sermons and Teachings</title>
    <link>${site.url}/sermons/</link>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>
    <description>${esc(`Bible preaching and teaching from ${site.name}, a Christ-centred revival fellowship in Uganda. "So then faith cometh by hearing, and hearing by the word of God" (Romans 10:17).`)}</description>
    <language>en</language>
    <copyright>${esc(`© ${year} ${site.legalName}`)}</copyright>
    <itunes:author>${esc(site.name)}</itunes:author>
    <itunes:owner>
      <itunes:name>${esc(site.name)}</itunes:name>
      <itunes:email>${esc(site.contact.email)}</itunes:email>
    </itunes:owner>
    <itunes:image href="${cover}"/>
    <image>
      <url>${cover}</url>
      <title>TERIn Sermons and Teachings</title>
      <link>${site.url}/sermons/</link>
    </image>
    <itunes:category text="Religion &amp; Spirituality">
      <itunes:category text="Christianity"/>
    </itunes:category>
    <itunes:explicit>false</itunes:explicit>
    <itunes:type>episodic</itunes:type>
    <podcast:guid>${podcastGuid(feedUrl)}</podcast:guid>
    <podcast:locked owner="${esc(site.contact.email)}">yes</podcast:locked>
    <podcast:location geo="geo:2.2396,32.9559">Lira, Uganda</podcast:location>
    ${sermons.length ? `<lastBuildDate>${rfc822(sermons[0].date)}</lastBuildDate>` : ""}
${items.join("\n")}
  </channel>
</rss>
`;
}
