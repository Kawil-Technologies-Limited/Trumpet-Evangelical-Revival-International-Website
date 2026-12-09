// One shared toast for short confirmations ("Copied", "Draft cleared").
// Markup lives in partials/toast.njk, included once in the base layout.
import Toast from "bootstrap/js/src/toast.js";

export function toast(message, { icon = "check" } = {}) {
  const el = document.getElementById("siteToast");
  if (!el) return;
  el.querySelector("[data-toast-text]").textContent = message;
  el.dataset.icon = icon;
  Toast.getOrCreateInstance(el, { delay: 2800 }).show();
}
