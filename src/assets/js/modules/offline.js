// Offline support: registers the service worker on the live site (https, not localhost; add ?sw to test locally)
// and lists saved pages on /offline/.

export function initOffline() {
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const force = new URLSearchParams(location.search).has("sw");
  if ("serviceWorker" in navigator && ((location.protocol === "https:" && !local) || force)) {
    window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
  }

  document.querySelector("[data-offline-retry]")?.addEventListener("click", () => location.reload());

  const list = document.querySelector("[data-offline-list]");
  if (!list || !("caches" in window)) return;
  (async () => {
    try {
      const names = (await caches.keys()).filter((k) => k.startsWith("terin-pages-"));
      const items = [];
      for (const name of names) {
        const cache = await caches.open(name);
        for (const req of await cache.keys()) {
          const res = await cache.match(req);
          const html = res ? await res.text() : "";
          const raw = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || new URL(req.url).pathname;
          const decode = document.createElement("textarea");
          decode.innerHTML = raw;
          items.push({ url: new URL(req.url).pathname, title: decode.value.replace(/\s*\|\s*TERIn$/, "") });
        }
      }
      if (!items.length) return;
      list.replaceChildren(
        ...items.map(({ url, title }) => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = url;
          a.textContent = title;
          li.append(a);
          return li;
        }),
      );
    } catch {
      /* caches unavailable: keep the default message */
    }
  })();
}
