// Photos uploaded through the content admin (/admin/) are saved in src/uploads/ and referenced as "/uploads/<file>".
// The data file src/_data/uploads.js makes the WebP and JPEG sizes before any page is rendered and keeps
// each photo's metadata in a shared map, so the (synchronous) shortcodes below can write the <img> tag.
import Image from "@11ty/eleventy-img";
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

export const UPLOAD_DIR = "src/uploads";
export const UPLOAD_OPTS = {
  widths: [480, 800, 1200, 1600],
  formats: ["webp", "jpeg"], // AVIF is skipped here to keep Netlify builds quick as the library grows
  outputDir: "./dist/public/img/",
  urlPath: "/img/",
  sharpOptions: { animated: false },
  sharpJpegOptions: { quality: 78, mozjpeg: true },
  sharpWebpOptions: { quality: 76 },
};
const IMG = /\.(jpe?g|png|webp|avif|tiff?)$/i;

// "/uploads/crusade.jpg" → "src/uploads/crusade.jpg" (only inside src/uploads)
export function uploadFile(publicPath = "") {
  const rel = String(publicPath).replace(/^\/?uploads\//, "");
  if (!rel || rel.includes("..")) return "";
  const file = path.join(UPLOAD_DIR, rel);
  return existsSync(file) ? file : "";
}

export function allUploads(dir = UPLOAD_DIR, found = []) {
  if (!existsSync(dir)) return found;
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) allUploads(p, found);
    else if (IMG.test(name)) found.push(p);
  }
  return found;
}

// Shared across module copies (Eleventy may re-import data files while serving)
const META = (globalThis.__terinUploads ??= new Map());

export async function processUploads() {
  const files = allUploads();
  for (const file of files) META.set(path.normalize(file), await Image(file, UPLOAD_OPTS));
  return files.length;
}

export function uploadMeta(publicPath) {
  const file = uploadFile(publicPath);
  if (!file) return null;
  const meta = META.get(path.normalize(file));
  if (!meta) console.warn(`[TERIn] Uploaded photo not prepared yet: ${publicPath}`);
  return meta || null;
}

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// <img> for an uploaded photo, or "" when the file is missing
export function uploadHtml(publicPath, { alt = "", sizes = "100vw", loading = "lazy", cls = "t-photo" } = {}) {
  const meta = uploadMeta(publicPath);
  if (!meta) return "";
  // One format → a plain <img srcset> (card styles target "> img"); WebP works in every current browser.
  const attrs = { alt: alt ?? "", sizes, loading, decoding: "async" };
  if (cls) attrs.class = cls;
  if (loading === "eager") attrs.fetchpriority = "high";
  const html = Image.generateHTML({ webp: meta.webp }, attrs);
  return html.replace(/<img /, "<img data-upload ");
}

// Largest JPEG (or one near a width) for share images, lightbox links and feeds
export function uploadUrl(publicPath, width = 1200) {
  const meta = uploadMeta(publicPath);
  if (!meta) return null;
  const list = meta.jpeg || meta.webp;
  const pick = list.find((x) => x.width >= width) || list[list.length - 1];
  return { url: pick.url, width: pick.width, height: pick.height };
}

export { esc };
