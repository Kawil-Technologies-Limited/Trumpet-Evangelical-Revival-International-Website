// Media helpers:
//  - YouTube facade: <button class="t-video__btn" data-video="VIDEO_ID" data-title="…"> loads the player only on tap
//    (saves data; youtube-nocookie). An empty data-video means the link has not been added yet.
//  - Audio player: <div class="t-audio" data-audio> enhances a native <audio> with large, accessible controls,
//    playback speed, skip and lock-screen (Media Session) controls.
//  - Native share: [data-share-native] uses the phone's share sheet when available.
//  - Reading progress: [data-reading-progress] tracks [data-reading-target].
import { toast } from "./toast.js";
import { track } from "./analytics.js";

const fmtTime = (t) => {
  if (!Number.isFinite(t)) return "--:--";
  const s = Math.floor(t % 60);
  const m = Math.floor((t / 60) % 60);
  const h = Math.floor(t / 3600);
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
};

let warmed = false;
const warm = () => {
  if (warmed) return;
  warmed = true;
  ["https://www.youtube-nocookie.com", "https://i.ytimg.com"].forEach((href) => {
    const l = document.createElement("link");
    l.rel = "preconnect";
    l.href = href;
    document.head.appendChild(l);
  });
};

function initVideos() {
  document.addEventListener("pointerover", (e) => e.target.closest?.("[data-video]") && e.target.closest("[data-video]").dataset.video && warm(), { passive: true });
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-video]");
    if (!btn) return;
    const id = btn.dataset.video;
    if (!id) {
      toast("The video for this message will be added soon.", { icon: "info" });
      return;
    }
    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    frame.title = btn.dataset.title || "YouTube video";
    frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.allowFullscreen = true;
    frame.className = "t-video__frame";
    btn.replaceWith(frame);
    frame.focus();
    track("sermon_play", { format: "video", video_id: id, page: location.pathname });
  });
}

function initAudio() {
  document.querySelectorAll("[data-audio]").forEach((box) => {
    const audio = box.querySelector("audio");
    const ui = box.querySelector(".t-audio__ui");
    if (!audio || !ui) return;
    audio.controls = false;
    ui.hidden = false;
    box.classList.add("is-enhanced");
    const play = ui.querySelector("[data-audio-play]");
    const seek = ui.querySelector("[data-audio-seek]");
    const cur = ui.querySelector("[data-audio-cur]");
    const dur = ui.querySelector("[data-audio-dur]");
    const rate = ui.querySelector("[data-audio-rate]");
    const rates = [1, 1.25, 1.5, 2, 0.75];

    const sync = () => {
      const d = audio.duration;
      if (Number.isFinite(d)) {
        dur.textContent = fmtTime(d);
        seek.max = String(d);
      }
      seek.value = String(audio.currentTime);
      cur.textContent = fmtTime(audio.currentTime);
      seek.setAttribute("aria-valuetext", `${fmtTime(audio.currentTime)} of ${dur.textContent}`);
      seek.style.setProperty("--pct", `${Number.isFinite(d) && d ? (audio.currentTime / d) * 100 : 0}%`);
    };
    play.addEventListener("click", () => {
      if (audio.paused) audio.play().catch(() => toast("This recording could not be played.", { icon: "info" }));
      else audio.pause();
    });
    audio.addEventListener("play", () => {
      box.classList.add("is-playing");
      play.setAttribute("aria-label", "Pause");
      document.querySelectorAll("[data-audio] audio").forEach((a) => a !== audio && a.pause());
      if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: box.dataset.title || document.title, artist: box.dataset.artist || "TERIn", album: "TERIn sermons" });
        navigator.mediaSession.setActionHandler("seekbackward", () => (audio.currentTime = Math.max(0, audio.currentTime - 15)));
        navigator.mediaSession.setActionHandler("seekforward", () => (audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 30)));
      }
      track("sermon_play", { format: "audio", page: location.pathname });
    });
    audio.addEventListener("pause", () => {
      box.classList.remove("is-playing");
      play.setAttribute("aria-label", "Play");
    });
    audio.addEventListener("timeupdate", sync);
    audio.addEventListener("loadedmetadata", sync);
    audio.addEventListener("ended", () => (audio.currentTime = 0));
    seek.addEventListener("input", () => {
      audio.currentTime = Number(seek.value);
      sync();
    });
    ui.querySelectorAll("[data-audio-skip]").forEach((b) =>
      b.addEventListener("click", () => {
        audio.currentTime = Math.max(0, Math.min(audio.duration || Infinity, audio.currentTime + Number(b.dataset.audioSkip)));
        sync();
      }),
    );
    rate.addEventListener("click", () => {
      const next = rates[(rates.indexOf(audio.playbackRate) + 1) % rates.length];
      audio.playbackRate = next;
      rate.textContent = `${next}×`;
      rate.setAttribute("aria-label", `Playback speed ${next} times`);
    });
  });
}

function initShare() {
  document.querySelectorAll("[data-share-native]").forEach((btn) => {
    if (!navigator.share) return;
    btn.hidden = false;
    btn.addEventListener("click", () => navigator.share({ title: btn.dataset.title, url: btn.dataset.url }).catch(() => {}));
  });
}

function initReadingProgress() {
  const bar = document.querySelector("[data-reading-progress]");
  const target = document.querySelector("[data-reading-target]");
  if (!bar || !target) return;
  let ticking = false;
  const update = () => {
    const r = target.getBoundingClientRect();
    const total = r.height - window.innerHeight * 0.6;
    const pct = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
    bar.style.setProperty("--read", pct.toFixed(4));
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
}

// "Add to calendar" menus (<details class="t-cal">) close on an outside tap or Escape
function initCalMenus() {
  document.addEventListener("click", (e) => {
    document.querySelectorAll("details.t-cal[open]").forEach((d) => !d.contains(e.target) && d.removeAttribute("open"));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = document.querySelector("details.t-cal[open]");
    if (open) {
      open.removeAttribute("open");
      open.querySelector("summary")?.focus();
    }
  });
}

export function initMedia() {
  initCalMenus();
  initVideos();
  initAudio();
  initShare();
  initReadingProgress();
}
