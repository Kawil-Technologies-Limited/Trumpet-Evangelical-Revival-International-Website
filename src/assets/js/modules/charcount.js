// Character counter for textareas: <textarea maxlength="1200" data-charcount>
// The count sits in the field's description, so screen readers hear it on focus without chatter.

export function initCharCount() {
  document.querySelectorAll("textarea[data-charcount][maxlength]").forEach((ta, i) => {
    const max = Number(ta.getAttribute("maxlength"));
    const out = document.createElement("span");
    out.className = "t-charcount";
    out.id = ta.id ? `${ta.id}-count` : `charcount-${i}`;
    const holder = ta.closest(".form-floating") || ta.parentElement;
    holder.insertAdjacentElement("afterend", out);
    ta.setAttribute("aria-describedby", [ta.getAttribute("aria-describedby"), out.id].filter(Boolean).join(" "));
    const update = () => {
      const left = max - ta.value.length;
      out.textContent = `${ta.value.length} / ${max} characters`;
      out.classList.toggle("is-near", left <= Math.max(40, max * 0.1));
    };
    ta.addEventListener("input", update);
    ta.closest("form")?.addEventListener("terin:reset", () => setTimeout(update));
    update();
  });
}
