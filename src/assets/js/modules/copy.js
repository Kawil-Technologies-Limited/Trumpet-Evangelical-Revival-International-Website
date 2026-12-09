// Copy buttons: <button type="button" data-copy="000000" data-copy-label="MTN MoMo code">…</button>
// Copies the value and confirms with the shared toast. Works on http(s) and in older browsers.
import { toast } from "./toast.js";

async function write(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers and non-secure previews
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

export function initCopy() {
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    const value = btn.dataset.copy || btn.closest("[data-copy-scope]")?.querySelector("[data-copy-value]")?.textContent.trim();
    if (!value) return;
    const ok = await write(value);
    const label = btn.dataset.copyLabel || "Text";
    if (ok) {
      btn.classList.add("is-copied");
      setTimeout(() => btn.classList.remove("is-copied"), 1600);
      toast(`${label} copied: ${value}`);
    } else {
      toast(`Could not copy. Please select and copy ${label.toLowerCase()} manually.`, { icon: "info" });
    }
  });
}
