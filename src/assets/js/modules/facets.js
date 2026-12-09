// Filter, search and "show more" for content lists (events, sermons, news, gallery).
// <section data-facets data-page-size="9" data-noun="sermon|sermons" data-facets-url>
//   <input type="search" data-facet="q">                     ← text search (matches data-f-q)
//   <select data-facet="series">…</select>                  ← one value
//   <div data-facet-group="format"><button data-value="" aria-pressed="true">All</button>…</div>
//   <p data-facets-status role="status"></p>
//   <article data-item data-f-q="title speaker…" data-f-series="revival" data-f-format="video audio notes">
//   [data-facets-section] wrappers (e.g. month groups) hide when empty
//   <p data-facets-empty hidden>  <button data-facets-more hidden>Show more</button>
// Without JavaScript everything is listed; the controls stay hidden ([data-facets-tools] hidden).

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function initFacets() {
  document.querySelectorAll("[data-facets]").forEach((root) => {
    const items = [...root.querySelectorAll("[data-item]")];
    if (!items.length) return;
    const size = Number(root.dataset.pageSize || 0);
    const [one, many] = (root.dataset.noun || "item|items").split("|");
    const status = root.querySelector("[data-facets-status]");
    const empty = root.querySelector("[data-facets-empty]");
    const more = root.querySelector("[data-facets-more]");
    const sections = [...root.querySelectorAll("[data-facets-section]")];
    const inputs = [...root.querySelectorAll("[data-facet]")];
    const groups = [...root.querySelectorAll("[data-facet-group]")];
    const syncUrl = root.hasAttribute("data-facets-url");
    root.querySelectorAll("[data-facets-tools]").forEach((t) => t.removeAttribute("hidden"));

    const state = {};
    let limit = size;

    // Start from ?series=revival&q=… so filtered views can be shared
    const params = new URLSearchParams(location.search);
    inputs.forEach((el) => {
      const v = params.get(el.dataset.facet);
      if (v !== null && syncUrl) el.value = v;
      state[el.dataset.facet] = el.value.trim();
    });
    groups.forEach((g) => {
      const key = g.dataset.facetGroup;
      const v = syncUrl ? params.get(key) : null;
      const btns = [...g.querySelectorAll("[data-value]")];
      const pick = btns.find((b) => b.dataset.value === v) || btns.find((b) => b.getAttribute("aria-pressed") === "true") || btns[0];
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b === pick)));
      state[key] = pick?.dataset.value || "";
    });

    const matches = (item) =>
      Object.entries(state).every(([k, v]) => {
        if (!v) return true;
        const val = (item.dataset[`f${cap(k)}`] || "").toLowerCase();
        return k === "q" ? val.includes(v.toLowerCase()) : val.split(/\s+/).includes(v.toLowerCase());
      });

    const apply = ({ focusFrom = -1 } = {}) => {
      const matched = items.filter(matches);
      const shown = size ? matched.slice(0, limit) : matched;
      items.forEach((it) => {
        const on = shown.includes(it);
        if (on && it.hidden) it.classList.add("is-entering");
        it.hidden = !on;
      });
      requestAnimationFrame(() => items.forEach((it) => it.classList.remove("is-entering")));
      sections.forEach((s) => (s.hidden = !s.querySelector("[data-item]:not([hidden])")));
      if (empty) empty.hidden = matched.length > 0;
      if (more) {
        more.hidden = shown.length >= matched.length;
        const left = matched.length - shown.length;
        more.querySelector("[data-more-count]") && (more.querySelector("[data-more-count]").textContent = String(Math.min(left, size)));
      }
      if (status) {
        const noun = matched.length === 1 ? one : many;
        status.textContent = shown.length < matched.length ? `Showing ${shown.length} of ${matched.length} ${noun}` : `${matched.length} ${noun}`;
      }
      if (focusFrom >= 0) shown[focusFrom]?.querySelector("a, button")?.focus({ preventScroll: false });
      if (syncUrl) {
        const p = new URLSearchParams(location.search);
        Object.entries(state).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
        const qs = p.toString();
        history.replaceState(null, "", qs ? `?${qs}${location.hash}` : location.pathname + location.hash);
      }
    };

    let t;
    inputs.forEach((el) => {
      const ev = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(ev, () => {
        clearTimeout(t);
        t = setTimeout(
          () => {
            state[el.dataset.facet] = el.value.trim();
            limit = size;
            apply();
          },
          ev === "input" ? 220 : 0,
        );
      });
    });
    groups.forEach((g) =>
      g.addEventListener("click", (e) => {
        const b = e.target.closest("[data-value]");
        if (!b) return;
        g.querySelectorAll("[data-value]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        state[g.dataset.facetGroup] = b.dataset.value;
        limit = size;
        apply();
      }),
    );
    more?.addEventListener("click", () => {
      const from = limit;
      limit += size;
      apply({ focusFrom: from });
    });
    root.querySelector("[data-facets-reset]")?.addEventListener("click", () => {
      inputs.forEach((el) => (el.value = ""));
      groups.forEach((g) => g.querySelectorAll("[data-value]").forEach((b, i) => b.setAttribute("aria-pressed", String(i === 0))));
      Object.keys(state).forEach((k) => (state[k] = ""));
      limit = size;
      apply();
    });

    apply();
  });
}
