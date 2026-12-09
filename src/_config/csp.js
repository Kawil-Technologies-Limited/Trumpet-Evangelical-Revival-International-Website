// Content Security Policy for the public pages (not /admin/, which loads the content admin from unpkg).
// It is written as a <meta http-equiv> tag in layouts/base.njk, right after <meta charset>, so the two small
// inline scripts can be allowed by their SHA-256 hashes, worked out from the exact text on every build.
// Add a host here before using a new outside service (fonts, video, maps, analytics…), or the browser blocks it.
import { createHash } from "node:crypto";

export const hashOf = (text = "") => `'sha256-${createHash("sha256").update(String(text), "utf8").digest("base64")}'`;

export function contentSecurityPolicy(site = {}, inlineScripts = []) {
  const a = site.analytics || {};
  const cf = site.isProduction && a.cloudflare;
  const ga = site.isProduction && a.ga4;
  const rules = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      ...inlineScripts.map(hashOf),
      "'inline-speculation-rules'",
      "'wasm-unsafe-eval'", // Pagefind (site search) runs as WebAssembly
      cf && "https://static.cloudflareinsights.com",
      ga && "https://www.googletagmanager.com",
    ],
    "style-src": ["'self'", "'unsafe-inline'"], // style="--d:…" attributes drive the animations
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      "https://images.unsplash.com", // stand-in photos (until TERIn's own are uploaded)
      "https://placehold.co", // "photo needed" placeholders
      "https://*.basemaps.cartocdn.com", // map tiles
      "https://i.ytimg.com", // sermon video thumbnails
      ga && "https://*.google-analytics.com",
      ga && "https://www.googletagmanager.com",
    ],
    "font-src": ["'self'", "data:"],
    "connect-src": [
      "'self'",
      cf && "https://cloudflareinsights.com",
      ga && "https://*.google-analytics.com",
      ga && "https://*.analytics.google.com",
      ga && "https://www.googletagmanager.com",
    ],
    "media-src": ["'self'", "blob:", "https://media.terin.org.ug", "https://*.r2.dev"], // sermon and devotional audio
    "frame-src": ["https://www.youtube-nocookie.com", "https://www.youtube.com"],
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
    "form-action": ["'self'"],
    "base-uri": ["'self'"],
    "object-src": ["'none'"],
  };
  return Object.entries(rules)
    .map(([k, v]) => `${k} ${v.filter(Boolean).join(" ")}`)
    .join("; ");
}
