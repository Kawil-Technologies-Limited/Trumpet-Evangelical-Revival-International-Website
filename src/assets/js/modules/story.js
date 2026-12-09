// Scroll storytelling: word-by-word scenes, horizontal rails, gospel scenes.
// Everything degrades to a normal, fully readable layout without motion.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motionOK } from "./env.js";

gsap.registerPlugin(ScrollTrigger);

export function initStory() {
  const ok = motionOK();
  const mm = gsap.matchMedia();

  /* ---------- [data-mission-scene]: mission lights up word by word, then the vision ---------- */
  document.querySelectorAll("[data-mission-scene]").forEach((scene) => {
    if (!ok) return;
    const words = scene.querySelectorAll(".t-sw");
    const vision = scene.querySelector("[data-scene-vision]");
    mm.add(
      { desktop: "(min-width: 992px)", mobile: "(max-width: 991.98px)" },
      (ctx) => {
        const { desktop } = ctx.conditions;
        gsap.set(words, { opacity: 0.16 });
        if (vision) gsap.set(vision, { opacity: 0, y: 40 });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: scene,
            start: desktop ? "top top" : "top 70%",
            end: desktop ? "+=160%" : "bottom 60%",
            scrub: 0.6,
            pin: desktop,
          },
        });
        tl.to(words, { opacity: 1, stagger: 0.12, ease: "none", duration: 0.4 });
        if (vision) tl.to(vision, { opacity: 1, y: 0, duration: 1.2, ease: "power2.out" }, ">-0.2");
        return () => tl.scrollTrigger?.kill();
      },
    );
  });

  /* ---------- [data-hscroll]: horizontal card rail pinned on desktop ---------- */
  document.querySelectorAll("[data-hscroll]").forEach((section) => {
    const track = section.querySelector("[data-hscroll-track]");
    if (!track || !ok) return;
    mm.add("(min-width: 992px)", () => {
      section.classList.add("is-pinned");
      const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
      const tween = gsap.to(track.firstElementChild, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => "+=" + distance(),
          scrub: 0.6,
          pin: true,
          invalidateOnRefresh: true,
        },
      });
      return () => {
        section.classList.remove("is-pinned");
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track.firstElementChild, { clearProps: "transform" });
      };
    });
  });

  /* ---------- [data-scrollspy]: highlight the in-page link for the section being read ---------- */
  document.querySelectorAll("[data-scrollspy]").forEach((nav) => {
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const list = nav.querySelector("ol, ul");
    links.forEach((link) => {
      const section = document.getElementById(link.getAttribute("href").slice(1));
      if (!section) return;
      ScrollTrigger.create({
        trigger: section,
        start: "top 45%",
        end: "bottom 45%",
        onToggle: (self) => {
          if (!self.isActive) return;
          links.forEach((l) => {
            const on = l === link;
            l.classList.toggle("is-active", on);
            if (on) l.setAttribute("aria-current", "true");
            else l.removeAttribute("aria-current");
          });
          // Keep the active pill visible in the horizontal mobile nav
          if (list && list.scrollWidth > list.clientWidth) list.scrollTo({ left: link.offsetLeft - 16, behavior: "smooth" });
        },
      });
    });
  });

  /* ---------- [data-scenes]: sticky visual changes as each step is read ---------- */
  document.querySelectorAll("[data-scenes]").forEach((wrap) => {
    const steps = wrap.querySelectorAll("[data-scene-step]");
    const visuals = wrap.querySelectorAll("[data-scene-visual]");
    const progress = wrap.querySelector("[data-scene-progress]");
    const setActive = (n) => {
      visuals.forEach((v) => v.classList.toggle("is-active", v.dataset.sceneVisual === n));
      steps.forEach((s) => s.classList.toggle("is-active", s.dataset.sceneStep === n));
      if (progress) progress.textContent = n;
    };
    steps.forEach((step) => {
      ScrollTrigger.create({
        trigger: step,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) => self.isActive && setActive(step.dataset.sceneStep),
      });
    });
  });
}
