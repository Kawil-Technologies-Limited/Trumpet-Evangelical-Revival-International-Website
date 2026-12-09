// Form drafts kept on this device until the form is sent, so a dropped connection or a closed
// tab never loses a long prayer request or message.
// <form data-draft="prayer"> … <p class="t-draft" data-draft-note hidden>…<button data-draft-clear>…</button></p>
// Storage may be unavailable (private mode, blocked site data); everything still works without it.
import { toast } from "./toast.js";

const PREFIX = "terin:draft:";
const SKIP = new Set(["hidden", "password", "file", "submit", "button"]);

const store = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem(PREFIX + k) || "null");
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(PREFIX + k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  },
  del(k) {
    try {
      localStorage.removeItem(PREFIX + k);
    } catch {
      /* ignore */
    }
  },
};

const fields = (form) =>
  [...form.elements].filter((el) => el.name && !SKIP.has(el.type) && !el.closest(".t-hp") && el.name !== "consent");

function snapshot(form) {
  const data = {};
  let any = false;
  for (const el of fields(form)) {
    if (el.type === "checkbox" || el.type === "radio") {
      if (el.checked) {
        (data[el.name] ||= []).push(el.value);
        any = true;
      }
    } else if (el.value.trim()) {
      data[el.name] = el.value;
      any = true;
    }
  }
  return any ? data : null;
}

function restore(form, data) {
  for (const el of fields(form)) {
    const v = data[el.name];
    if (v === undefined) continue;
    if (el.type === "checkbox" || el.type === "radio") el.checked = Array.isArray(v) && v.includes(el.value);
    else el.value = v;
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

export function initDrafts() {
  document.querySelectorAll("form[data-draft]").forEach((form) => {
    const key = form.dataset.draft;
    const note = form.querySelector("[data-draft-note]");
    const saved = store.get(key);
    if (saved) {
      restore(form, saved);
      if (note) {
        note.hidden = false;
        note.querySelector("[data-draft-text]").textContent = "We restored the draft you started on this device.";
      }
    }

    let timer;
    form.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const snap = snapshot(form);
        if (snap && store.set(key, snap) && note) {
          note.hidden = false;
          note.querySelector("[data-draft-text]").textContent = "Draft saved on this device.";
        } else if (!snap) {
          store.del(key);
          if (note) note.hidden = true;
        }
      }, 600);
    });

    note?.querySelector("[data-draft-clear]")?.addEventListener("click", () => {
      store.del(key);
      form.reset();
      form.classList.remove("was-validated");
      form.querySelectorAll(".was-validated").forEach((s) => s.classList.remove("was-validated"));
      form.dispatchEvent(new Event("terin:reset"));
      fields(form).forEach((el) => el.dispatchEvent(new Event("change", { bubbles: true })));
      note.hidden = true;
      toast("Draft cleared");
    });

    // forms.js fires this once a submission succeeds
    form.addEventListener("terin:sent", () => store.del(key));
  });
}
