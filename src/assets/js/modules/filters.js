// Filter pills: <div data-filter> <button data-filter-btn="all|cat" aria-pressed> … [data-filter-item data-cat="a b"] </div>
// Without JavaScript every item stays visible.
import { gsap } from "gsap";
import { motionOK } from "./env.js";

export function initFilters() {
  document.querySelectorAll("[data-filter]").forEach((root) => {
    const buttons = [...root.querySelectorAll("[data-filter-btn]")];
    const items = [...root.querySelectorAll("[data-filter-item]")];
    const status = root.querySelector("[data-filter-status]");
    if (!buttons.length) return;
    root.querySelector("[data-filter-bar]")?.removeAttribute("hidden");

    const apply = (value) => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filterBtn === value)));
      let shown = 0;
      const visible = [];
      items.forEach((el) => {
        const match = value === "all" || (el.dataset.cat || "").split(" ").includes(value);
        el.hidden = !match;
        if (match) {
          shown++;
          visible.push(el);
        }
      });
      if (motionOK() && visible.length) gsap.fromTo(visible, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.04, ease: "power2.out", clearProps: "all" });
      if (status) status.textContent = `${shown} shown`;
    };

    buttons.forEach((b) => b.addEventListener("click", () => apply(b.dataset.filterBtn)));
  });
}
