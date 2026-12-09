// Site search with Pagefind. The index is built after `npm run build`,
// so the UI loads only when the search dialog is first opened.

import Modal from "bootstrap/js/src/modal.js";

let loaded = false;
let ui = null;
let pending = "";

export function initSearch() {
  const modal = document.getElementById("searchModal");
  if (!modal) return;

  // Search boxes on a page (e.g. the 404 page) open the site search with their words: <form data-search-form>
  document.querySelectorAll("form[data-search-form]").forEach((form) =>
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      pending = form.querySelector("input")?.value.trim() || "";
      Modal.getOrCreateInstance(modal).show();
      if (ui && pending) {
        ui.triggerSearch(pending);
        pending = "";
      }
    }),
  );

  modal.addEventListener("shown.bs.modal", async () => {
    const mount = modal.querySelector("#t-search-ui");
    if (loaded) {
      mount.querySelector("input")?.focus();
      return;
    }
    loaded = true;
    try {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "/pagefind/pagefind-ui.css";
      document.head.append(css);
      await loadScript("/pagefind/pagefind-ui.js");
      // eslint-disable-next-line no-undef
      ui = new PagefindUI({ element: "#t-search-ui", showSubResults: true, showImages: false, autofocus: true, resetStyles: false });
      if (pending) {
        ui.triggerSearch(pending);
        pending = "";
      }
    } catch {
      mount.innerHTML =
        '<p class="t-search__empty">Search becomes available on the published site. Meanwhile, use the menu or <a href="/contact/">contact us</a>.</p>';
    }
  });
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.append(s);
  });
}
