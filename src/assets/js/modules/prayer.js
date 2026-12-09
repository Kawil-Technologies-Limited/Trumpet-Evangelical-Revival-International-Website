// Prayer form helpers.
// - A KJV promise that matches the chosen category: [data-promise] with [data-promise-text] / [data-promise-ref];
//   each category radio carries data-verse and data-ref.
// - "Pray for me anonymously": [data-anon] checkbox hides and disables [data-anon-hide] fields.
const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function initPrayer() {
  document.querySelectorAll("form[data-prayer]").forEach((form) => {
    const card = form.closest("[data-prayer-wrap]")?.querySelector("[data-promise]") || document.querySelector("[data-promise]");
    const text = card?.querySelector("[data-promise-text]");
    const refEl = card?.querySelector("[data-promise-ref]");
    const label = card?.querySelector("[data-promise-label]");
    const initial = card ? { verse: text.textContent, ref: refEl.textContent, label: label?.textContent } : null;

    const setPromise = (verse, ref, cat) => {
      if (!card || text.textContent === verse) return;
      const swap = () => {
        text.textContent = verse;
        refEl.textContent = ref;
        if (label) label.textContent = cat;
        card.classList.remove("is-changing");
      };
      if (reduce()) swap();
      else {
        card.classList.add("is-changing");
        setTimeout(swap, 220);
      }
    };

    form.addEventListener("change", (e) => {
      if (e.target.name === "category") {
        const r = form.querySelector('input[name="category"]:checked');
        if (r) setPromise(r.dataset.verse, r.dataset.ref, `A promise for ${r.dataset.label.toLowerCase()}`);
      }
    });
    form.addEventListener("terin:reset", () => initial && setPromise(initial.verse, initial.ref, initial.label));

    const anon = form.querySelector("[data-anon]");
    const hideBox = form.querySelector("[data-anon-hide]");
    const syncAnon = () => {
      if (!anon || !hideBox) return;
      hideBox.hidden = anon.checked;
      hideBox.querySelectorAll("input, select, textarea").forEach((el) => (el.disabled = anon.checked));
    };
    anon?.addEventListener("change", syncAnon);
    syncAnon();
  });
}
