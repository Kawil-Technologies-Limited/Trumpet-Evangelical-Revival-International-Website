// Header: scrolled/hidden states and accessible mega menus (disclosure pattern).
import { finePointer, isDesktop } from "./env.js";

export function initHeader() {
  const header = document.querySelector("[data-header]");
  if (!header) return;

  /* ---------- Scroll states ---------- */
  let lastY = window.scrollY;
  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 80);
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (goingDown && y > 420) header.classList.add("is-hidden");
    else if (goingUp || y < 420) header.classList.remove("is-hidden");
    // Lets sticky in-page bars (.t-subnav) slide up when the header hides
    document.documentElement.classList.toggle("header-hidden", header.classList.contains("is-hidden"));
    lastY = y;
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true },
  );
  update();

  // Keyboard users tabbing into a hidden header should see it.
  header.addEventListener("focusin", () => header.classList.remove("is-hidden"));

  /* ---------- Mega menus ---------- */
  const triggers = [...header.querySelectorAll("[data-mega-trigger]")];
  let openTrigger = null;
  let hoverTimer = null;

  const panelOf = (t) => document.getElementById(t.getAttribute("aria-controls"));

  const close = (t, { returnFocus = false } = {}) => {
    if (!t) return;
    t.setAttribute("aria-expanded", "false");
    panelOf(t)?.classList.remove("is-open");
    if (openTrigger === t) openTrigger = null;
    header.classList.toggle("has-open-mega", !!openTrigger);
    if (returnFocus) t.focus();
  };
  const open = (t) => {
    if (openTrigger && openTrigger !== t) close(openTrigger);
    t.setAttribute("aria-expanded", "true");
    panelOf(t)?.classList.add("is-open");
    openTrigger = t;
    header.classList.add("has-open-mega");
  };

  triggers.forEach((t) => {
    const item = t.closest(".t-menu__item");
    t.addEventListener("click", () => (t.getAttribute("aria-expanded") === "true" ? close(t) : open(t)));

    // Hover intent on desktop mice only
    item.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse" || !finePointer()) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => open(t), 90);
    });
    item.addEventListener("pointerleave", (e) => {
      if (e.pointerType !== "mouse" || !finePointer()) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => close(t), 220);
    });

    // Close when focus leaves the item (trigger + panel)
    item.addEventListener("focusout", (e) => {
      if (!item.contains(e.relatedTarget)) close(t);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && openTrigger) close(openTrigger, { returnFocus: true });
  });
  document.addEventListener("click", (e) => {
    if (openTrigger && !e.target.closest(".t-menu__item")) close(openTrigger);
  });
  window.addEventListener("resize", () => {
    if (!isDesktop() && openTrigger) close(openTrigger);
  });
}
