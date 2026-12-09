// Back-to-top button with a scroll-progress ring.
import { scrollToTarget } from "./scroll.js";

// While a text field has focus (the phone keyboard is open), the tab bar steps aside.
function trackTyping() {
  const isField = (el) => el?.matches?.("input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]), textarea, select, [contenteditable]");
  document.addEventListener("focusin", (e) => { if (isField(e.target)) document.documentElement.classList.add("is-typing"); });
  document.addEventListener("focusout", () => {
    setTimeout(() => { if (!isField(document.activeElement)) document.documentElement.classList.remove("is-typing"); }, 60);
  });
}

export function initFloating() {
  if (document.querySelector("[data-tabbar]")) trackTyping();
  const btn = document.querySelector("[data-totop]");
  if (!btn) return;

  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    btn.style.setProperty("--p", p.toFixed(3));
    btn.classList.toggle("is-visible", window.scrollY > 600);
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

  btn.addEventListener("click", () => {
    scrollToTarget(0, { offset: 0 });
    document.querySelector(".t-brand")?.focus({ preventScroll: true });
  });
}
