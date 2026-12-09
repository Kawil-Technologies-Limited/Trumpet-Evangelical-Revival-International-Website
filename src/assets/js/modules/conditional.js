// Show an element only when a choice is made: <p data-show-when="subject=Prayer" hidden>…</p>
// Works for radios, checkboxes and selects inside the same form.

export function initConditional() {
  document.querySelectorAll("[data-show-when]").forEach((el) => {
    const form = el.closest("form");
    if (!form) return;
    const [name, value] = el.dataset.showWhen.split("=");
    const sync = () => {
      const field = form.elements[name];
      let on = false;
      if (field instanceof RadioNodeList) on = [...field].some((f) => f.checked && f.value === value);
      else if (field) on = field.type === "checkbox" ? field.checked && field.value === value : field.value === value;
      el.hidden = !on;
    };
    form.addEventListener("change", sync);
    form.addEventListener("terin:reset", () => setTimeout(sync));
    sync();
  });
}
