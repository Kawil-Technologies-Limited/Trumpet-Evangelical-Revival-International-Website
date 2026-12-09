// Smooth scrolling with Lenis, synced to GSAP ScrollTrigger.
// Off when the visitor prefers reduced motion or is saving data.
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motionOK } from "./env.js";

gsap.registerPlugin(ScrollTrigger);

let lenis = null;
const HEADER_OFFSET = -96;

export function getLenis() {
  return lenis;
}

// Pages with a sticky "on this page" bar need a little more room above the target
const offset = () => HEADER_OFFSET - (document.querySelector(".t-subnav")?.offsetHeight || 0);

export function scrollToTarget(target, opts = {}) {
  if (lenis) {
    lenis.scrollTo(target, { offset: offset(), duration: 1.2, ...opts });
  } else {
    const el = typeof target === "number" ? null : target;
    const top = el ? el.getBoundingClientRect().top + window.scrollY + offset() : target;
    window.scrollTo({ top, behavior: motionOK() ? "smooth" : "auto" });
  }
}

export function initScroll() {
  if (motionOK()) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // In-page anchor links (skip link included) — scroll, then move focus for keyboard users.
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href");
    if (id.length < 2) return;
    const el = document.getElementById(decodeURIComponent(id.slice(1)));
    if (!el) return;
    e.preventDefault();
    scrollToTarget(el, id === "#main" ? { offset: 0, immediate: true } : {});
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    history.replaceState(null, "", id);
  });

  // Pause smooth scroll while a modal or the mobile menu is open.
  ["show.bs.offcanvas", "show.bs.modal"].forEach((ev) => document.addEventListener(ev, () => lenis?.stop()));
  ["hidden.bs.offcanvas", "hidden.bs.modal"].forEach((ev) => document.addEventListener(ev, () => lenis?.start()));

  // Fonts change line heights; recalculate trigger positions once they load.
  if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(() => ScrollTrigger.refresh());
}
