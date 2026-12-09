// Scroll reveals, split headlines, counters, timeline progress, line drawings.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { motionOK } from "./env.js";

gsap.registerPlugin(ScrollTrigger, SplitText);

const fmt = new Intl.NumberFormat("en-GB");

// Only content still below the screen waits for its reveal. Anything already on screen when the page
// loads is shown at once (it was never hidden), so the first paint, and Google's LCP, never wait for scripts.
const belowFold = (el) => el.getBoundingClientRect().top >= window.innerHeight;

export function initReveal() {
  const ok = motionOK();

  /* ---------- [data-animate] reveals ---------- */
  const all = gsap.utils.toArray("[data-animate]");
  const items = ok ? all.filter(belowFold) : [];
  all.forEach((el) => (items.includes(el) ? el.classList.add("is-pending") : el.classList.add("is-in")));
  if (ok && items.length) {
    const from = {
      rise: { y: 24 },
      scale: { scale: 0.96 },
      left: { x: -32 },
      right: { x: 32 },
    };
    ScrollTrigger.batch(items, {
      start: "top 88%",
      once: true,
      onEnter: (batch) => {
        gsap.fromTo(
          batch,
          {
            opacity: 0,
            x: (i, el) => from[el.dataset.animate]?.x || 0,
            y: (i, el) => from[el.dataset.animate]?.y || 0,
            scale: (i, el) => from[el.dataset.animate]?.scale || 1,
          },
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.08,
            overwrite: true,
            clearProps: "transform,opacity,willChange",
          },
        );
        // Inline tween styles now control the element; mark it so the CSS hidden state no longer applies.
        batch.forEach((el) => {
          el.classList.add("is-in");
          el.classList.remove("is-pending");
        });
      },
    });
  }

  /* ---------- [data-split] headlines rise word by word ---------- */
  // Split only when the heading approaches the screen (word masks need no line measuring).
  document.querySelectorAll("[data-split]").forEach((el) => {
    if (!ok || !belowFold(el)) return;
    el.classList.add("is-pending");
    ScrollTrigger.create({
      trigger: el,
      start: "top 92%",
      once: true,
      onEnter: () => {
        const split = SplitText.create(el, { type: "words", mask: "words", wordsClass: "t-split-word" });
        el.classList.add("is-split");
        el.classList.remove("is-pending");
        gsap.from(split.words, {
          yPercent: 110,
          duration: 0.9,
          ease: "power4.out",
          stagger: 0.04,
          delay: Number(el.dataset.delay || 0),
        });
      },
    });
  });

  /* ---------- [data-counter] numbers count up once ---------- */
  document.querySelectorAll("[data-counter]").forEach((el) => {
    const target = Number(el.dataset.counter);
    const suffix = el.dataset.suffix || "";
    const finalText = fmt.format(target) + suffix;
    el.setAttribute("aria-label", finalText);
    if (!ok || Number.isNaN(target)) {
      el.textContent = finalText;
      return;
    }
    const state = { v: 0 };
    el.textContent = "0" + suffix;
    ScrollTrigger.create({
      trigger: el,
      start: "top 90%",
      once: true,
      onEnter: () =>
        gsap.to(state, {
          v: target,
          duration: 2,
          ease: "power2.out",
          onUpdate: () => (el.textContent = fmt.format(Math.round(state.v)) + suffix),
        }),
    });
  });

  /* ---------- [data-timeline] line fills as you scroll ---------- */
  document.querySelectorAll("[data-timeline]").forEach((list) => {
    const bar = list.querySelector(".t-timeline__progress");
    if (!bar) return;
    if (!ok) return bar.style.setProperty("--progress", 1);
    bar.style.setProperty("--progress", 0);
    ScrollTrigger.create({
      trigger: list,
      start: "top 70%",
      end: "bottom 60%",
      scrub: true,
      onUpdate: (self) => bar.style.setProperty("--progress", self.progress.toFixed(3)),
    });
  });

  /* ---------- [data-draw] SVG strokes draw themselves ---------- */
  document.querySelectorAll("[data-draw]").forEach((svg) => {
    const paths = svg.querySelectorAll("path, line, polyline, circle");
    if (!ok) return;
    paths.forEach((p) => {
      const len = p.getTotalLength ? p.getTotalLength() : 300;
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });
    gsap.to(paths, {
      strokeDashoffset: 0,
      duration: 2.2,
      ease: "power2.inOut",
      stagger: 0.15,
      scrollTrigger: { trigger: svg, start: "top 85%", once: true },
    });
  });

  /* ---------- [data-parallax] gentle depth ---------- */
  document.querySelectorAll("[data-parallax]").forEach((el) => {
    if (!ok) return;
    const amount = Number(el.dataset.parallax || 0.15);
    gsap.to(el, {
      yPercent: amount * 100,
      ease: "none",
      scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
    });
  });
}
