// Live countdowns and event states.
// <div data-countdown data-start="2026-11-13T15:00:00+03:00" data-end="…">
//   <span data-cd="d">00</span> … <span data-cd="s">00</span>
//   [data-cd-upcoming] [data-cd-live hidden] [data-cd-ended hidden]
// Lists: items with data-ends="ISO" are removed once the event is over (the static list is rebuilt daily),
// and get .is-live while the event is running.

const pad = (n) => String(n).padStart(2, "0");

export function initCountdowns() {
  const now = Date.now();
  document.querySelectorAll("[data-ends]").forEach((el) => {
    const end = Date.parse(el.dataset.ends);
    const start = Date.parse(el.dataset.starts || el.dataset.ends);
    if (end < now) el.remove();
    else if (start <= now) el.classList.add("is-live");
  });

  const boxes = [...document.querySelectorAll("[data-countdown]")];
  if (!boxes.length) return;
  const tick = () => {
    const t = Date.now();
    boxes.forEach((box) => {
      const start = Date.parse(box.dataset.start);
      const end = Date.parse(box.dataset.end || box.dataset.start);
      const state = t < start ? "upcoming" : t <= end ? "live" : "ended";
      if (box.dataset.state !== state) {
        box.dataset.state = state;
        box.querySelectorAll("[data-cd-upcoming]").forEach((e) => (e.hidden = state !== "upcoming"));
        box.querySelectorAll("[data-cd-live]").forEach((e) => (e.hidden = state !== "live"));
        box.querySelectorAll("[data-cd-ended]").forEach((e) => (e.hidden = state !== "ended"));
      }
      if (state !== "upcoming") return;
      let s = Math.max(0, Math.floor((start - t) / 1000));
      const d = Math.floor(s / 86400);
      s -= d * 86400;
      const h = Math.floor(s / 3600);
      s -= h * 3600;
      const m = Math.floor(s / 60);
      s -= m * 60;
      const set = (k, v) => box.querySelectorAll(`[data-cd="${k}"]`).forEach((e) => e.textContent !== v && (e.textContent = v));
      set("d", String(d));
      set("h", pad(h));
      set("m", pad(m));
      set("s", pad(s));
    });
  };
  tick();
  let timer = setInterval(tick, 1000);
  document.addEventListener("visibilitychange", () => {
    clearInterval(timer);
    if (document.visibilityState === "visible") {
      tick();
      timer = setInterval(tick, 1000);
    }
  });
}
