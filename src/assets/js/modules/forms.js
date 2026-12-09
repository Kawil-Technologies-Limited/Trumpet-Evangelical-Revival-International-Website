// Accessible form validation and submission.
// <form data-validate data-endpoint="https://api.web3forms.com/submit"> … <div data-success hidden> … </div>
// Without data-endpoint the form only validates and shows its success state (demo / style guide).
// Messages can be translated per form: data-msg-invalid, data-msg-sending, data-msg-error.

export function initForms() {
  document.querySelectorAll("form[data-validate]").forEach((form) => {
    form.setAttribute("novalidate", "");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      // Required choice groups (chips): at least one checked
      let groupsOk = true;
      form.querySelectorAll("[data-required-group]").forEach((group) => {
        const ok = !!group.querySelector("input:checked");
        group.classList.toggle("is-invalid", !ok);
        const msg = group.querySelector(".invalid-feedback");
        if (msg) msg.style.display = ok ? "" : "block";
        if (!ok) groupsOk = false;
      });

      form.classList.add("was-validated");
      if (!form.checkValidity() || !groupsOk) {
        const firstBad = form.querySelector(":invalid, [data-required-group].is-invalid input");
        firstBad?.focus();
        announce(form, form.dataset.msgInvalid || "Please correct the highlighted fields.");
        return;
      }

      // Honeypot: bots fill it, people never see it
      const hp = form.querySelector(".t-hp input");
      if (hp && hp.value) return;

      const btn = form.querySelector('[type="submit"]');
      const label = btn?.innerHTML;
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> ${form.dataset.msgSending || "Sending…"}`;
      }

      try {
        const endpoint = form.dataset.endpoint;
        const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.protocol === "file:";
        if (form.hasAttribute("data-netlify") && !local) {
          // Netlify Forms: urlencoded POST to the page; submissions appear in Netlify and can be emailed.
          const res = await fetch(form.getAttribute("action") || "/", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams(new FormData(form)).toString(),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
        } else if (endpoint && !local) {
          const res = await fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
        } else {
          // Local preview: simulate a successful send
          await new Promise((r) => setTimeout(r, 600));
        }
        showSuccess(form);
      } catch (err) {
        announce(form, form.dataset.msgError || "Sorry, your message could not be sent. Please try again or contact us on WhatsApp.");
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = label;
        }
      }
    });
  });
}

function showSuccess(form) {
  form.dispatchEvent(new CustomEvent("terin:sent", { bubbles: true }));
  const success = form.parentElement.querySelector("[data-success]");
  if (success) {
    form.hidden = true;
    success.hidden = false;
    success.setAttribute("tabindex", "-1");
    success.focus();
  } else if (form.dataset.redirect) {
    window.location.href = form.dataset.redirect;
  }
}

function announce(form, text) {
  let live = form.querySelector("[data-form-status]");
  if (!live) {
    live = document.createElement("p");
    live.className = "visually-hidden";
    live.setAttribute("role", "status");
    live.setAttribute("data-form-status", "");
    form.prepend(live);
  }
  live.textContent = text;
}
