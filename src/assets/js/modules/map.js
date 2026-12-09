// Congregation finder and maps.
// <section data-finder> holds the list ([data-branch] cards) and filters; it works without the map.
// <div data-map> is the map. Leaflet loads only when the map is about to be seen,
// and on Save-Data / slow connections only after the visitor taps "Show the map".
// Branch data: <script type="application/json" data-map-data>[{ id, name, lat, lng, hq, popup }]</script>

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const saveData = () => document.documentElement.classList.contains("save-data");
const coarse = () => window.matchMedia("(pointer: coarse)").matches;

const TILES = {
  url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
  options: {
    subdomains: "abcd",
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
};

let leafletPromise;
function loadLeaflet() {
  leafletPromise ||= Promise.all([import("leaflet/dist/leaflet-src.esm.js"), import("leaflet/dist/leaflet.css")]).then(([L]) => L);
  return leafletPromise;
}

// Haversine distance in km
function km(a, b) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function createMap(el, L, branches) {
  const map = L.map(el.querySelector("[data-map-canvas]"), {
    scrollWheelZoom: false, // don't hijack page scrolling; enabled once the visitor interacts
    dragging: !coarse(), // on touch screens a tap on the map "activates" it (see below)
    tap: false,
    zoomControl: true,
    attributionControl: true,
  });
  L.tileLayer(TILES.url, TILES.options).addTo(map);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');

  const markers = new Map();
  branches.forEach((b) => {
    const icon = L.divIcon({
      className: `t-pin${b.hq ? " t-pin--hq" : ""}`,
      html: `<span class="t-pin__dot" aria-hidden="true"></span><span class="visually-hidden">${b.name}${b.hq ? " (head office)" : ""}</span>`,
      iconSize: [34, 44],
      iconAnchor: [17, 42],
      popupAnchor: [0, -38],
    });
    const m = L.marker([b.lat, b.lng], { icon, title: b.name, riseOnHover: true, keyboard: true }).bindPopup(b.popup, { minWidth: 220, maxWidth: 280, className: "t-popup" });
    m.on("click", () => el.dispatchEvent(new CustomEvent("map:select", { detail: b.id })));
    m.addTo(map);
    markers.set(b.id, m);
  });

  const fit = (ids, opts = {}) => {
    const pts = ids.map((id) => markers.get(id)?.getLatLng()).filter(Boolean);
    if (opts.extra) pts.push(opts.extra);
    if (!pts.length) return;
    if (pts.length === 1) map.setView(pts[0], 13, { animate: !prefersReducedMotion() });
    else map.fitBounds(L.latLngBounds(pts).pad(0.15), { animate: !prefersReducedMotion(), maxZoom: 12 });
  };
  fit(branches.map((b) => b.id));

  // Activate wheel zoom / touch dragging only after an intentional interaction
  const activate = () => {
    map.scrollWheelZoom.enable();
    map.dragging.enable();
    el.classList.add("is-active");
  };
  map.on("click focus", activate);
  el.querySelector("[data-map-canvas]").addEventListener("focus", activate);
  map.on("mouseout", () => !coarse() && map.scrollWheelZoom.disable());

  let userMarker;
  return {
    map,
    show(ids) {
      markers.forEach((m, id) => (ids.includes(id) ? m.addTo(map) : m.remove()));
      fit(ids, { extra: userMarker?.getLatLng() });
    },
    focus(id) {
      const m = markers.get(id);
      if (!m) return;
      map.flyTo(m.getLatLng(), 14, { animate: !prefersReducedMotion(), duration: 0.9 });
      m.openPopup();
    },
    user(pos, nearest) {
      const ll = L.latLng(pos.lat, pos.lng);
      userMarker?.remove();
      userMarker = L.circleMarker(ll, { radius: 9, color: "#ffffff", weight: 3, fillColor: "#1D4E8C", fillOpacity: 1 }).bindTooltip("You are here").addTo(map);
      fit(nearest, { extra: ll });
    },
  };
}

function setupMap(el) {
  const dataEl = el.querySelector("[data-map-data]");
  if (!dataEl) return null;
  const branches = JSON.parse(dataEl.textContent);
  let api = null;
  const queue = [];
  const ready = (fn) => (api ? fn(api) : queue.push(fn));

  const start = async () => {
    if (api || el.classList.contains("is-loading")) return;
    el.classList.add("is-loading");
    try {
      const L = await loadLeaflet();
      api = createMap(el, L, branches);
      el.classList.remove("is-loading");
      el.classList.add("is-ready");
      queue.splice(0).forEach((fn) => fn(api));
    } catch {
      el.classList.remove("is-loading");
      el.classList.add("is-failed");
    }
  };

  const btn = el.querySelector("[data-map-load]");
  if (saveData()) {
    // Ask first on Save-Data / slow connections
    btn?.removeAttribute("hidden");
    btn?.addEventListener("click", start);
  } else if ("IntersectionObserver" in window) {
    // Wait for the page to finish loading, then load the map once it is actually in view
    const watch = () => {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io.disconnect();
            start();
          }
        },
        { rootMargin: "0px 0px 120px 0px" },
      );
      io.observe(el);
    };
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 300));
    if (document.readyState === "complete") idle(watch, { timeout: 1500 });
    else window.addEventListener("load", () => idle(watch, { timeout: 1500 }), { once: true });
  } else start();

  return { ready, start, el };
}

export function initMaps() {
  // Stand-alone maps (e.g. Contact)
  const maps = new Map();
  document.querySelectorAll("[data-map]").forEach((el) => maps.set(el, setupMap(el)));

  document.querySelectorAll("[data-finder]").forEach((finder) => {
    const mapEl = finder.querySelector("[data-map]");
    const map = mapEl ? maps.get(mapEl) : null;
    const list = finder.querySelector("[data-branch-list]");
    const cards = [...finder.querySelectorAll("[data-branch]")];
    const search = finder.querySelector("[data-finder-search]");
    const region = finder.querySelector("[data-finder-region]");
    const near = finder.querySelector("[data-finder-near]");
    const status = finder.querySelector("[data-finder-status]");
    const empty = finder.querySelector("[data-finder-empty]");
    const toolbar = finder.querySelector("[data-finder-tools]");
    toolbar?.removeAttribute("hidden");

    const apply = ({ refit = true } = {}) => {
      const q = (search?.value || "").trim().toLowerCase();
      const r = region?.value || "";
      const shown = [];
      cards.forEach((c) => {
        const ok = (!q || c.dataset.search.includes(q)) && (!r || c.dataset.region === r);
        c.hidden = !ok;
        if (ok) shown.push(c.dataset.branch);
      });
      if (empty) empty.hidden = shown.length > 0;
      if (status) status.textContent = `${shown.length} ${shown.length === 1 ? "place" : "places"} shown`;
      if (refit) map?.ready((m) => m.show(shown));
      return shown;
    };

    let t;
    search?.addEventListener("input", () => {
      clearTimeout(t);
      t = setTimeout(apply, 200);
    });
    region?.addEventListener("change", apply);

    // The hero search box (and ?q= links) feed the finder
    const heroForm = document.querySelector("[data-finder-hero]");
    heroForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (search) search.value = heroForm.querySelector("input").value;
      apply();
      finder.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    });
    const q0 = new URLSearchParams(location.search).get("q");
    if (q0 && search) {
      search.value = q0;
      const heroInput = heroForm?.querySelector("input");
      if (heroInput) heroInput.value = q0;
    }

    // Card "Show on map" → fly to the pin
    finder.addEventListener("click", (e) => {
      const b = e.target.closest("[data-branch-show]");
      if (!b) return;
      const id = b.closest("[data-branch]").dataset.branch;
      map?.start();
      map?.ready((m) => m.focus(id));
      cards.forEach((c) => c.classList.toggle("is-selected", c.dataset.branch === id));
      if (window.matchMedia("(max-width: 991.98px)").matches) mapEl.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
    });
    // Pin tapped → highlight its card
    mapEl?.addEventListener("map:select", (e) => {
      cards.forEach((c) => c.classList.toggle("is-selected", c.dataset.branch === e.detail));
      const card = cards.find((c) => c.dataset.branch === e.detail);
      if (card && list && list.scrollHeight > list.clientHeight) list.scrollTo({ top: card.offsetTop - list.offsetTop - 8, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    });

    // "Near me": sort by distance from the visitor
    near?.addEventListener("click", () => {
      if (!("geolocation" in navigator)) {
        if (status) status.textContent = "Your browser cannot share your location. Search by town or district instead.";
        return;
      }
      near.disabled = true;
      near.classList.add("is-busy");
      navigator.geolocation.getCurrentPosition(
        (p) => {
          const me = { lat: p.coords.latitude, lng: p.coords.longitude };
          cards.forEach((c) => {
            const d = km(me, { lat: +c.dataset.lat, lng: +c.dataset.lng });
            c.dataset.km = d.toFixed(1);
            const badge = c.querySelector("[data-distance]");
            if (badge) {
              badge.hidden = false;
              badge.textContent = d < 1 ? "Less than 1 km away" : `About ${Math.round(d)} km away`;
            }
          });
          cards.sort((a, b) => a.dataset.km - b.dataset.km).forEach((c) => list.appendChild(c));
          if (search) search.value = "";
          if (region) region.value = "";
          const shown = apply({ refit: false });
          map?.start();
          map?.ready((m) => m.user(me, shown.slice(0, 3)));
          if (status) status.textContent = `Sorted by distance. The nearest is ${cards[0].querySelector("h3").textContent.trim()}, ${cards[0].querySelector("[data-distance]").textContent.toLowerCase()}.`;
          near.disabled = false;
          near.classList.remove("is-busy");
        },
        () => {
          if (status) status.textContent = "We could not get your location. Search by town or district instead.";
          near.disabled = false;
          near.classList.remove("is-busy");
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
      );
    });

    apply({ refit: !!q0 });
  });
}
