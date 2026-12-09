// Five-assemblies tabs: on small screens the panel sits below the list,
// so after a tap, bring the chosen panel into view (only if it is off-screen).
import { scrollToTarget } from "./scroll.js";

export function initTiers() {
  const root = document.querySelector(".t-tiers");
  if (!root) return;
  const stacked = window.matchMedia("(max-width: 991.98px)");
  let viaPointer = false; // keyboard users keep focus on the tab list, so no scrolling for them
  root.addEventListener("pointerdown", () => { viaPointer = true; });
  root.addEventListener("keydown", () => { viaPointer = false; });
  root.addEventListener("shown.bs.tab", (e) => {
    if (!stacked.matches || !viaPointer) return;
    viaPointer = false;
    const panel = document.querySelector(e.target.getAttribute("data-bs-target"));
    if (!panel) return;
    const r = panel.getBoundingClientRect();
    if (r.top < 90 || r.top > window.innerHeight * 0.6) scrollToTarget(panel, { duration: 0.9 });
  });
}
