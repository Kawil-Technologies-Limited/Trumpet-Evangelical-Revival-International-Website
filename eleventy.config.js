// TERIn website — Eleventy configuration
// Eleventy builds every page as static HTML; Vite then bundles the SCSS/JS
// and fingerprints assets. Output goes to /dist, ready for any static host.

import contentConfig from "./src/_config/content.js";
import { googleCalendarHref } from "./src/_config/ics.js";
import path from "node:path";
import { readFileSync } from "node:fs";
import EleventyVitePlugin from "@11ty/eleventy-plugin-vite";
import Image from "@11ty/eleventy-img";
import purgecss from "@fullhuman/postcss-purgecss";
import { schemaGraph } from "./src/_config/schema.js";
import { uploadHtml, uploadUrl } from "./src/_config/uploads.js";
import { dateKey, hideScheduled } from "./src/_config/dates.js";
import { readdirSync } from "node:fs";

const isServe = process.argv.includes("--serve");

// Production CSS: drop Bootstrap rules no page uses. Classes added at runtime are safelisted.
const purgeAll = purgecss({
  content: [
    ".11ty-vite/**/*.html",
    "src/assets/js/**/*.js",
    "node_modules/bootstrap/js/src/**/*.js",
    "node_modules/lenis/dist/lenis.mjs",
  ],
  safelist: {
    standard: ["js", "no-js", "motion-ok", "motion-fallback", "save-data", "was-validated", /^is-/, /^has-/, /^t-split/],
    deep: [/^modal/, /^offcanvas/, /^toast/],
  },
  defaultExtractor: (content) => content.match(/[A-Za-z0-9_\-:\/%.]+/g) || [],
});
// Vendor CSS that builds class names at runtime (GLightbox adds "g" + animation name, e.g. gfadeOut)
// is left whole; purging it breaks the close animation, which waits for animationend.
const PURGE_SKIP = [/[\\/]node_modules[\\/](glightbox|leaflet)[\\/]/];
const purge = {
  postcssPlugin: "terin-purge",
  OnceExit(root, helpers) {
    const file = root.source?.input?.file || "";
    if (PURGE_SKIP.some((re) => re.test(file))) return;
    return purgeAll.OnceExit(root, helpers);
  },
};

const ICON_DIR = path.resolve("node_modules/bootstrap-icons/icons");
const iconCache = new Map();

export default function (eleventyConfig) {
  /* ---------- Static files ---------- */
  // Source assets are copied so Vite can process them from the output folder.
  eleventyConfig.addPassthroughCopy("src/assets");
  // Files in /public are served as-is at the site root (favicons, fonts, .htaccess).
  eleventyConfig.addPassthroughCopy("src/public");
  // Originals of photos uploaded through /admin/ (the site itself shows the resized copies in /img/)
  eleventyConfig.addPassthroughCopy({ "src/uploads": "public/uploads" });
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2":
      "public/fonts/fraunces-latin-opsz-normal.woff2",
    "node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-italic.woff2":
      "public/fonts/fraunces-latin-wght-italic.woff2",
    "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2":
      "public/fonts/manrope-latin-wght-normal.woff2",
    // Ŋ and ŋ for Acholi and Luganda live in src/public/fonts (*-eng-*.woff2, made with pyftsubset; see design/fonts.md)
  });

  /* ---------- Vite ---------- */
  eleventyConfig.addPlugin(EleventyVitePlugin, {
    viteOptions: {
      publicDir: "public",
      css: {
        postcss: { plugins: isServe ? [] : [purge] },
        preprocessorOptions: {
          scss: {
            quietDeps: true,
            // Bootstrap 5.3 still uses @import and global functions.
            silenceDeprecations: ["import", "global-builtin", "color-functions", "if-function"],
          },
        },
      },
      build: {
        assetsDir: "assets",
        cssCodeSplit: true,
        sourcemap: false,
      },
    },
  });

  /* ---------- Shortcodes ---------- */

  // Inline Bootstrap Icon: {% icon "whatsapp", "t-icon" %}  (+ TERIn custom icons below)
  const CUSTOM_ICONS = {
    cross: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi" viewBox="0 0 16 16"><path d="M7 .5h2v4h4v2H9v9H7v-9H3v-2h4z"/></svg>',
  };
  eleventyConfig.addShortcode("icon", (name, cls = "", label = "") => {
    if (!iconCache.has(name) && CUSTOM_ICONS[name]) iconCache.set(name, CUSTOM_ICONS[name]);
    if (!iconCache.has(name)) {
      const svg = readFileSync(path.join(ICON_DIR, `${name}.svg`), "utf8");
      iconCache.set(name, svg);
    }
    const a11y = label ? `role="img" aria-label="${label}"` : `aria-hidden="true" focusable="false"`;
    return iconCache
      .get(name)
      .replace(/class="[^"]*"/, `class="t-icon bi-${name}${cls ? " " + cls : ""}" ${a11y}`)
      .replace(/ width="16" height="16"/, ' width="1em" height="1em"');
  });

  // Responsive image: {% image "src/assets/img/x.jpg", "Alt text", "(min-width: 992px) 50vw, 100vw", "lazy", "class" %}
  eleventyConfig.addAsyncShortcode(
    "image",
    async (src, alt, sizes = "100vw", loading = "lazy", cls = "", widths = [400, 800, 1200, 1600]) => {
      if (alt === undefined) throw new Error(`Missing alt text for image: ${src}`);
      const metadata = await Image(src, {
        widths,
        formats: ["avif", "webp", src.endsWith(".png") ? "png" : "jpeg"],
        outputDir: "./dist/public/img/",
        urlPath: "/img/",
        sharpOptions: { animated: false },
      });
      return Image.generateHTML(metadata, {
        alt,
        sizes,
        loading,
        decoding: "async",
        class: cls || undefined,
        fetchpriority: loading === "eager" ? "high" : undefined,
      });
    },
  );

  /* ---------- Stand-in images (replace with TERIn's own photos before launch) ---------- */
  // IMAGE_MODE=local swaps remote stand-ins for local SVGs (offline testing only).
  const localImages = process.env.IMAGE_MODE === "local";
  const PH_TONES = {
    navy: ["0B1F3A", "F0C058"],
    royal: ["1D4E8C", "FFFFFF"],
    ocean: ["2A6A88", "FFFFFF"],
    gold: ["F0C058", "0B1F3A"],
    parchment: ["F3E7CC", "7A5A1E"],
  };
  const localSvg = (w, h, label, bg, fg) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#${bg}"/><text x="50%" y="50%" fill="#${fg}" font-family="Georgia,serif" font-size="${Math.round(Math.min(w, h) / 12)}" text-anchor="middle" dominant-baseline="middle">${label.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };

  // placehold.co placeholder: {% ph "1200x800", "Youth fellowship", "navy", "class", "lazy" %}
  eleventyConfig.addShortcode("ph", (size = "800x600", label = "", tone = "navy", cls = "", loading = "lazy") => {
    const [w, h] = size.split("x").map(Number);
    const [bg, fg] = PH_TONES[tone] || PH_TONES.navy;
    const text = encodeURIComponent(`Photo needed\n${label}`).replace(/%0A/g, "%5Cn").replace(/%20/g, "+");
    const src = localImages ? localSvg(w, h, label, bg, fg) : `https://placehold.co/${w}x${h}/${bg}/${fg}/webp?text=${text}&font=playfair-display`;
    return `<img class="t-ph-img${cls ? " " + cls : ""}" src="${src}" width="${w}" height="${h}" alt="Placeholder: ${label}" loading="${loading}" decoding="async" data-placeholder>`;
  });

  // Unsplash stand-in photo by key from _data/photos.js: {% photo photos.worship, "(min-width: 992px) 50vw, 100vw", "class", "lazy", 1.5 %}
  // {% photo photos.key, sizes, class, loading, ratio, alt %}  (pass alt "" for a decorative background)
  eleventyConfig.addShortcode("photo", (p, sizes = "100vw", cls = "", loading = "lazy", ratio = 1.5, altText) => {
    if (!p) throw new Error("photo shortcode: unknown photo");
    p = { ...p, alt: altText ?? p.alt };
    const widths = [480, 800, 1200, 1600];
    const url = (w) => `https://images.unsplash.com/${p.id}?auto=format&fit=crop&w=${w}&h=${Math.round(w / ratio)}&q=70`;
    if (localImages) {
      return `<img class="t-photo${cls ? " " + cls : ""}" src="${localSvg(1200, Math.round(1200 / ratio), "Stand-in photo", "2A6A88", "FFFFFF")}" width="1200" height="${Math.round(1200 / ratio)}" alt="${p.alt}" loading="${loading}" decoding="async" data-standin>`;
    }
    return `<img class="t-photo${cls ? " " + cls : ""}" src="${url(1200)}" srcset="${widths.map((w) => `${url(w)} ${w}w`).join(", ")}" sizes="${sizes}" width="1200" height="${Math.round(1200 / ratio)}" alt="${p.alt}" loading="${loading}" decoding="async"${loading === "eager" ? ' fetchpriority="high"' : ""} data-standin>`;
  });

  // One image for any content item: a stand-in photo key (item.photo) or a placeholder label (item.ph).
  // {% media item, photos, "sizes", 1.6, "lazy" %}
  const phUrl = (w, h, label, tone = "navy") => {
    const [bg, fg] = PH_TONES[tone] || PH_TONES.navy;
    const text = encodeURIComponent(`Photo needed\n${label}`).replace(/%0A/g, "%5Cn").replace(/%20/g, "+");
    return localImages ? localSvg(w, h, label, bg, fg) : `https://placehold.co/${w}x${h}/${bg}/${fg}/webp?text=${text}&font=playfair-display`;
  };
  eleventyConfig.addShortcode("media", (item = {}, photos = {}, sizes = "100vw", ratio = 1.5, loading = "lazy", tone = "navy") => {
    // 1. A photo uploaded through the admin
    if (item.image) {
      const html = uploadHtml(item.image, { alt: item.alt || item.caption || "", sizes, loading });
      if (html) return html;
    }
    const p = item.photo && photos[item.photo];
    if (p) {
      const widths = [480, 800, 1200, 1600];
      const url = (w) => `https://images.unsplash.com/${p.id}?auto=format&fit=crop&w=${w}&h=${Math.round(w / ratio)}&q=70`;
      const alt = item.alt || p.alt;
      if (localImages) return `<img class="t-photo" src="${localSvg(1200, Math.round(1200 / ratio), "Stand-in photo", "2A6A88", "FFFFFF")}" width="1200" height="${Math.round(1200 / ratio)}" alt="${alt}" loading="${loading}" decoding="async" data-standin>`;
      return `<img class="t-photo" src="${url(1200)}" srcset="${widths.map((w) => `${url(w)} ${w}w`).join(", ")}" sizes="${sizes}" width="1200" height="${Math.round(1200 / ratio)}" alt="${alt}" loading="${loading}" decoding="async"${loading === "eager" ? ' fetchpriority="high"' : ""} data-standin>`;
    }
    const label = item.ph || item.title || "Photo";
    const w = 1200;
    const h = Math.round(w / ratio);
    return `<img class="t-ph-img" src="${phUrl(w, h, label, item.tone || tone)}" width="${w}" height="${h}" alt="Placeholder: ${label}" loading="${loading}" decoding="async" data-placeholder>`;
  });
  // Full-size link for the lightbox
  eleventyConfig.addShortcode("mediaHref", (item = {}, photos = {}) => {
    const up = item.image && uploadUrl(item.image, 1600);
    if (up) return up.url;
    const p = item.photo && photos[item.photo];
    if (p) return localImages ? localSvg(1600, 1067, "Stand-in photo", "2A6A88", "FFFFFF") : `https://images.unsplash.com/${p.id}?auto=format&fit=max&w=1600&q=75`;
    return phUrl(1600, 1200, item.ph || item.title || "Photo", item.tone || "navy");
  });

  // Uploaded photo by its path: {% upload "/uploads/x.jpg", "Alt text", "sizes", "lazy", "class" %}
  eleventyConfig.addShortcode("upload", (src, alt = "", sizes = "100vw", loading = "lazy", cls = "t-photo") =>
    uploadHtml(src, { alt, sizes, loading, cls }),
  );
  // { url, width, height } of an uploaded photo's JPEG near a width (share images, feeds)
  eleventyConfig.addFilter("uploadUrl", (src, width = 1200) => uploadUrl(src, width));

  contentConfig(eleventyConfig);

  // Single-size image URL (for OG images, JSON-LD logos, CSS backgrounds)
  eleventyConfig.addAsyncShortcode("imageUrl", async (src, width = 512, format = "png") => {
    const metadata = await Image(src, {
      widths: [width],
      formats: [format],
      outputDir: "./dist/public/img/",
      urlPath: "/img/",
    });
    return metadata[format][0].url;
  });

  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  // Words that light up one by one as you scroll (mission scene)
  eleventyConfig.addFilter("scrubWords", (text = "") =>
    String(text)
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => `<span class="t-sw">${w.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>`)
      .join(" "),
  );

  // Safety net: a production build warns about any placeholder (.t-tbc) still on a page.
  eleventyConfig.addTransform("tbc-warning", function (content) {
    if (process.env.SITE_ENV === "production" && this.page.outputPath?.endsWith(".html")) {
      const tbc = (content.match(/class="[^"]*\bt-tbc\b/g) || []).length;
      const ph = (content.match(/data-placeholder/g) || []).length;
      const stand = (content.match(/data-standin/g) || []).length;
      const sample = (content.match(/data-sample/g) || []).length;
      if (tbc || ph || stand || sample) console.warn(`[TERIn] ${this.page.url}: ${tbc} text placeholder(s), ${ph} image placeholder(s), ${stand} stand-in photo(s), ${sample} sample item(s)`);
    }
    return content;
  });

  // Hero headings animate word by word with CSS only (no JavaScript, so no delay to first paint).
  eleventyConfig.addFilter("splitWords", (text = "") =>
    String(text)
      .split(/\s+/)
      .filter(Boolean)
      .map((w, i) => {
        const safe = w.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        return `<span class="t-w"><span style="--i:${i}">${safe}</span></span>`;
      })
      .join(" "),
  );

  /* ---------- Filters ---------- */
  eleventyConfig.addFilter("absoluteUrl", (url, base) => new URL(url, base).href);
  eleventyConfig.addFilter("json", (value) => JSON.stringify(value));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString());
  eleventyConfig.addFilter("readableDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
  );
  eleventyConfig.addFilter("telHref", (n = "") => "tel:" + n.replace(/[^\d+]/g, ""));
  eleventyConfig.addFilter("waHref", (n = "", text = "") =>
    "https://wa.me/" + n.replace(/\D/g, "") + (text ? "?text=" + encodeURIComponent(text) : ""),
  );
  // Google Calendar "add event" link for a repeating prayer time (see _data/prayer.js)
  eleventyConfig.addFilter("gcalHref", (t, siteUrl = "") =>
    googleCalendarHref({ title: `${t.title} · TERIn`, start: t.start, minutes: t.minutes, rrule: t.rrule, location: t.where, description: `${t.text}\n\nSend a prayer request: ${siteUrl}/prayer/` }),
  );
  // Google Maps directions to a point
  eleventyConfig.addFilter("directionsHref", (lat, lng) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`);
  // First item whose key equals value: {% set p = outreach.projects | findBy("title", c.project) %}
  eleventyConfig.addFilter("findBy", (arr = [], key, value) =>
    value === undefined || value === null || value === "" ? undefined : arr.find((x) => key.split(".").reduce((o, k) => o?.[k], x) === value),
  );
  // "UGX 50,000"
  eleventyConfig.addFilter("ugx", (n) => `UGX ${Number(n).toLocaleString("en-US")}`);
  eleventyConfig.addFilter("startsWith", (str = "", prefix = "") => String(str || "").startsWith(prefix));
  eleventyConfig.addFilter("schemaGraph", schemaGraph);
  // Is this nav item (or one of its mega links) the current section?
  eleventyConfig.addFilter("isActive", (item, url = "") => {
    url = String(url || "");
    const match = (u) => u && (u === "/" ? url === "/" : url.startsWith(u));
    return match(item.url) || (item.mega?.links || []).some((l) => match(l.url));
  });
  eleventyConfig.ignores.add("src/_config/**");
  eleventyConfig.ignores.add("src/_settings/**");
  // Live site: devotionals dated after today (Kampala) are left out of the build entirely until their Monday.
  // Previews build them, with a "scheduled" notice, so leaders can check them first.
  if (hideScheduled()) {
    const today = dateKey(Date.now());
    for (const f of readdirSync("src/devotionals").filter((n) => n.endsWith(".md"))) {
      const m = readFileSync(`src/devotionals/${f}`, "utf8").match(/^date:\s*["']?(\d{4}-\d{2}-\d{2})/m);
      if (m && m[1] > today) eleventyConfig.ignores.add(`src/devotionals/${f}`);
    }
  }
  // Files in /public are copied as they are, never built as pages (e.g. the content admin at /admin/)
  eleventyConfig.ignores.add("src/public/**/*.html");
  eleventyConfig.addWatchTarget("src/_settings/");
  eleventyConfig.addWatchTarget("src/uploads/");

  /* ---------- Collections ---------- */
  eleventyConfig.addCollection("sitemap", (api) =>
    api
      .getAll()
      .filter((p) => p.url && !p.data.noindex && p.data.sitemap !== false && p.outputPath?.endsWith(".html"))
      .sort((a, b) => a.url.localeCompare(b.url)),
  );

  eleventyConfig.setServerOptions({ port: 8080 });

  return {
    dir: { input: "src", output: "dist", includes: "_includes", data: "_data" },
    templateFormats: ["njk", "md", "html", "11ty.js"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
