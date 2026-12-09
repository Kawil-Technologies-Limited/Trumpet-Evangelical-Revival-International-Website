// Multi-step forms: <form data-validate data-steps>
//   <ol data-steps-progress><li>About you</li>…</ol>
//   <fieldset data-step>…</fieldset> (one per step)
//   <div data-review></div> inside the last step (optional summary)
//   <button data-step-prev hidden> <button data-step-next hidden> <button type="submit">
// Without JavaScript every step shows at once and the form still submits.

const fieldsOf = (step) => [...step.querySelectorAll("input, select, textarea")].filter((el) => !el.closest(".t-hp"));

function stepValid(step) {
  let ok = true;
  step.querySelectorAll("[data-required-group]").forEach((group) => {
    const good = !!group.querySelector("input:checked");
    group.classList.toggle("is-invalid", !good);
    const msg = group.querySelector(".invalid-feedback");
    if (msg) msg.style.display = good ? "" : "block";
    if (!good) ok = false;
  });
  const bad = fieldsOf(step).find((el) => !el.disabled && !el.checkValidity());
  if (bad) ok = false;
  step.classList.add("was-validated");
  if (!ok) (bad || step.querySelector("[data-required-group].is-invalid input"))?.focus();
  return ok;
}

function review(form, box) {
  const rows = [];
  form.querySelectorAll("[data-step]").forEach((step) => {
    if (step.contains(box)) return;
    fieldsOf(step).forEach((el) => {
      if (!el.name || el.type === "hidden" || el.disabled) return;
      if ((el.type === "checkbox" || el.type === "radio") && !el.checked) return;
      if (!el.value.trim()) return;
      const group = el.closest("fieldset[data-review-label]");
      const label = group?.dataset.reviewLabel || form.querySelector(`label[for="${el.id}"]`)?.textContent.replace("*", "").trim() || el.name;
      const value = el.type === "checkbox" || el.type === "radio" ? form.querySelector(`label[for="${el.id}"]`)?.textContent.trim() : el.value;
      const row = rows.find((r) => r.label === label);
      if (row) row.values.push(value);
      else rows.push({ label, values: [value] });
    });
  });
  box.replaceChildren(
    ...rows.map((r) => {
      const div = document.createElement("div");
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = r.label;
      dd.textContent = r.values.join(", ");
      div.append(dt, dd);
      return div;
    }),
  );
}

export function initWizards() {
  document.querySelectorAll("form[data-steps]").forEach((form) => {
    const steps = [...form.querySelectorAll("[data-step]")];
    if (steps.length < 2) return;
    const marks = [...form.querySelectorAll("[data-steps-progress] li")];
    const prev = form.querySelector("[data-step-prev]");
    const next = form.querySelector("[data-step-next]");
    const submit = form.querySelector('[type="submit"]');
    const box = form.querySelector("[data-review]");
    const live = document.createElement("p");
    live.className = "visually-hidden";
    live.setAttribute("role", "status");
    form.prepend(live);
    form.classList.add("is-stepped");
    let current = 0;

    const show = (i, { focus = true } = {}) => {
      current = i;
      steps.forEach((s, n) => (s.hidden = n !== i));
      marks.forEach((m, n) => {
        m.classList.toggle("is-done", n < i);
        m.classList.toggle("is-current", n === i);
        if (n === i) m.setAttribute("aria-current", "step");
        else m.removeAttribute("aria-current");
      });
      form.style.setProperty("--progress-num", String(i / (steps.length - 1)));
      prev.hidden = i === 0;
      next.hidden = i === steps.length - 1;
      submit.hidden = i !== steps.length - 1;
      if (box && i === steps.length - 1) review(form, box);
      const title = steps[i].querySelector("legend, h3")?.textContent.trim() || "";
      live.textContent = `Step ${i + 1} of ${steps.length}: ${title}`;
      if (focus) {
        const target = steps[i].querySelector("legend, h3");
        if (target) {
          target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        }
        const top = form.getBoundingClientRect().top;
        if (top < 80) form.scrollIntoView({ block: "start", behavior: "smooth" });
      }
    };

    next.addEventListener("click", () => {
      if (stepValid(steps[current])) show(current + 1);
    });
    prev.addEventListener("click", () => show(current - 1));
    // Enter in a text field moves to the next step rather than submitting early
    form.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.matches("input:not([type=checkbox]):not([type=radio])") && current < steps.length - 1) {
        e.preventDefault();
        next.click();
      }
    });
    form.addEventListener("terin:reset", () => show(0, { focus: false }));
    show(0, { focus: false });
  });
}
