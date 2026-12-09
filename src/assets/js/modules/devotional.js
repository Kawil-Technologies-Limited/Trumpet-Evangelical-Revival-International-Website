// Weekly devotionals:
//  - [data-verse-card] buttons make a picture of the verse (1080 × 1350, good for WhatsApp Status) and open the
//    phone's share sheet, or download it where sharing files is not supported. The drawing code loads on first tap.
//  - [data-apply] checklists remember ticks on this device (per devotional).
import { toast } from "./toast.js";
import { track } from "./analytics.js";

const store = {
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      return [];
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage blocked: ticks last for this visit only */
    }
  },
};

function initChecklists() {
  document.querySelectorAll("[data-apply]").forEach((list) => {
    const key = `terin:apply:${list.dataset.apply}`;
    const boxes = [...list.querySelectorAll('input[type="checkbox"]')];
    const status = list.parentElement.querySelector("[data-apply-status]");
    const saved = store.get(key);
    boxes.forEach((b) => (b.checked = saved.includes(b.value)));
    const update = (announce) => {
      const done = boxes.filter((b) => b.checked).length;
      if (status) {
        status.hidden = done === 0;
        status.textContent = done === boxes.length ? "All done this week. Well done, and keep going!" : `${done} of ${boxes.length} done. Your ticks are kept on this device.`;
      }
      if (announce) store.set(key, boxes.filter((b) => b.checked).map((b) => b.value));
    };
    list.addEventListener("change", () => update(true));
    update(false);
  });
}

function initVerseCards() {
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest?.("[data-verse-card]");
    if (!btn || btn.getAttribute("aria-busy") === "true") return;
    btn.setAttribute("aria-busy", "true");
    btn.disabled = true;
    const { text, ref, title, url } = {
      text: btn.dataset.verseText,
      ref: btn.dataset.verseRef,
      title: btn.dataset.verseTitle,
      url: btn.dataset.verseUrl,
    };
    try {
      const { drawVerseCard } = await import("./versecard.js");
      const blob = await drawVerseCard({ text, ref });
      const name = `terin-${(ref || "verse").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.png`;
      const file = new File([blob], name, { type: "image/png" });
      const shareText = `“${text}” ${ref} (KJV)\n${title ? title + ": " : ""}${url}`;
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: shareText });
          track("verse_share", { method: "share_sheet", ref });
        } catch (err) {
          if (err?.name !== "AbortError") throw err;
        }
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = name;
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast("Picture saved. Share it on WhatsApp or anywhere you like.");
        track("verse_share", { method: "download", ref });
      }
    } catch {
      toast("Sorry, the picture could not be made on this device. You can copy the verse instead.");
    } finally {
      btn.removeAttribute("aria-busy");
      btn.disabled = false;
    }
  });
}

export function initDevotional() {
  initChecklists();
  if (document.querySelector("[data-verse-card]")) initVerseCards();
}
