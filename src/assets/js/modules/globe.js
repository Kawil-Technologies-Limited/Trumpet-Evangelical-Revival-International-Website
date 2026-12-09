// Hero globe (cobe, WebGL). Desktop only, and only when motion is welcome and data isn't scarce.
// The static wireframe SVG stays in place as the fallback.
import { motionOK, saveData } from "./env.js";

export async function initGlobe() {
  const canvas = document.querySelector("[data-globe]");
  if (!canvas || !motionOK() || saveData() || !window.matchMedia("(min-width: 992px)").matches) return;
  if (!("WebGL2RenderingContext" in window || "WebGLRenderingContext" in window)) return;

  let createGlobe;
  try {
    ({ default: createGlobe } = await import("cobe"));
  } catch {
    return; // offline or blocked: keep the static globe
  }

  const lat = Number(canvas.dataset.lat || 3.28);
  const lng = Number(canvas.dataset.lng || 32.89);
  // Angles that face a location towards the viewer
  const basePhi = Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2);
  const baseTheta = 0.22;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let size = canvas.offsetWidth;

  let globe;
  try {
    globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: size * dpr,
      height: size * dpr,
      phi: basePhi,
      theta: baseTheta,
      dark: 1,
      diffuse: 1.4,
      scale: 1,
      mapSamples: 16000,
      mapBrightness: 5.5,
      mapBaseBrightness: 0.04,
      baseColor: [0.16, 0.32, 0.56],
      markerColor: [0.98, 0.76, 0.34],
      glowColor: [0.35, 0.48, 0.72],
      opacity: 0.92,
      markers: [{ location: [lat, lng], size: 0.08 }],
      markerElevation: 0.01,
    });
  } catch {
    return; // keep the SVG fallback
  }

  canvas.closest("[data-globe-wrap]")?.classList.add("has-globe");

  let visible = true;
  let raf = 0;
  let t = 0;
  const loop = () => {
    t += 0.005;
    // Gentle sway that keeps East Africa in view
    globe.update({ phi: basePhi + Math.sin(t) * 0.7, theta: baseTheta + Math.sin(t * 0.6) * 0.05 });
    raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  };
  const start = () => {
    if (!raf) raf = requestAnimationFrame(loop);
  };

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
  }).observe(canvas);
  document.addEventListener("visibilitychange", () => !document.hidden && visible && start());

  window.addEventListener("resize", () => {
    const next = canvas.offsetWidth;
    if (next && next !== size) {
      size = next;
      globe.update({ width: size * dpr, height: size * dpr });
    }
  });

  start();
}
