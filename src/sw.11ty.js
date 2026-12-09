// Service worker → /sw.js. Conservative by design:
//  - Pages: network first (with a time limit on slow connections), then the saved copy, then /offline/.
//  - Fingerprinted assets, fonts, icons and images: from the device cache once fetched.
//  - Never touches form submissions (only GET), other websites, search (/pagefind/) or audio (/media/, range requests).
// A new build gets a new version, and old caches are removed when it activates.

export const data = {
  permalink: "/public/sw.js",
  eleventyExcludeFromCollections: true,
};

export function render() {
  const version = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
  return `/* TERIn service worker · build ${version} */
const VERSION = "${version}";
const STATIC = "terin-static-" + VERSION;
const PAGES = "terin-pages-" + VERSION;
const OFFLINE = "/offline/";
const MAX_PAGES = 40;
const NO_STORE = ["/thank-you/", "/offline/", "/404.html"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC);
      const res = await fetch(OFFLINE, { cache: "reload" });
      await cache.put(OFFLINE, res.clone());
      // Cache the stylesheet, script and fonts the offline page needs
      const html = await res.text();
      const urls = [...html.matchAll(/(?:href|src)="(\\/(?:assets|fonts|icons)\\/[^"]+)"/g)].map((m) => m[1]);
      await Promise.all([...new Set(urls)].map((u) => cache.add(u).catch(() => {})));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [STATIC, PAGES];
      for (const key of await caches.keys()) if (key.startsWith("terin-") && !keep.includes(key)) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

const timeout = (ms) => new Promise((resolve) => setTimeout(() => resolve("timeout"), ms));

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MAX_PAGES; i++) await cache.delete(keys[i]);
}

async function page(request) {
  const cache = await caches.open(PAGES);
  const network = fetch(request).then(async (res) => {
    const url = new URL(request.url);
    if (res.ok && (res.headers.get("content-type") || "").includes("text/html") && !NO_STORE.includes(url.pathname)) {
      await cache.put(url.pathname, res.clone());
      trim(cache);
    }
    return res;
  });
  try {
    const first = await Promise.race([network, timeout(6000)]);
    if (first !== "timeout") return first;
    const saved = await cache.match(new URL(request.url).pathname);
    return saved || (await network);
  } catch {
    const path = new URL(request.url).pathname;
    return (await cache.match(path)) || (await caches.match(OFFLINE)) || Response.error();
  }
}

async function asset(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) (await caches.open(STATIC)).put(request, res.clone());
  return res;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/pagefind/") || url.pathname.startsWith("/media/") || url.pathname === "/sw.js") return;
  if (req.mode === "navigate") return event.respondWith(page(req));
  if (/^\\/(assets|fonts|icons|img|og)\\//.test(url.pathname)) return event.respondWith(asset(req));
});
`;
}
