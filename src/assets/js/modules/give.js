// Giving builder: choose a cause and an amount, then continue to KawilPay's secure page.
// <div data-give data-link="https://kawilpay.com/payment-link/…" data-prefill='{"amount":"amount","note":"description"}'>
// The plain link works without JavaScript; this adds the summary, reference and (when KawilPay
// supports it) a pre-filled amount.
import { track } from "./analytics.js";

const fmt = (n) => `UGX ${new Intl.NumberFormat("en-US").format(n)}`;

export function initGive() {
  document.querySelectorAll("[data-give]").forEach((box) => {
    const link = box.dataset.link;
    let prefill = null;
    try {
      prefill = box.dataset.prefill ? JSON.parse(box.dataset.prefill) : null;
    } catch {
      prefill = null;
    }
    const go = box.querySelector("[data-give-go]");
    const other = box.querySelector("[data-give-other]");
    const otherWrap = box.querySelector("[data-give-other-wrap]");
    const outAmount = box.querySelectorAll("[data-give-amount]");
    const outCause = box.querySelectorAll("[data-give-cause]");
    const ref = box.querySelector("[data-give-ref]");
    const copyRef = box.querySelector("[data-give-ref-copy]");
    const hint = box.querySelector("[data-give-hint]");

    const state = () => {
      const cause = box.querySelector('input[name="give-cause"]:checked');
      const amt = box.querySelector('input[name="give-amount"]:checked');
      let amount = amt && amt.value !== "other" ? Number(amt.value) : Number(other?.value || 0);
      if (!Number.isFinite(amount)) amount = 0;
      return { causeId: cause?.value, causeName: cause?.dataset.label || "Tithes & offerings", amount, isOther: amt?.value === "other" };
    };

    const update = () => {
      const s = state();
      if (otherWrap) otherWrap.hidden = !s.isOther;
      const valid = s.amount >= 1000;
      outAmount.forEach((o) => (o.textContent = valid ? fmt(s.amount) : "an amount you choose"));
      outCause.forEach((o) => (o.textContent = s.causeName));
      const reference = `TERIn · ${s.causeName}`;
      if (ref) ref.textContent = reference;
      if (copyRef) copyRef.dataset.copy = reference;
      let href = link;
      if (prefill && valid) {
        const u = new URL(link);
        if (prefill.amount) u.searchParams.set(prefill.amount, String(s.amount));
        if (prefill.note) u.searchParams.set(prefill.note, reference);
        href = u.href;
      }
      go.href = href;
      go.dataset.cause = s.causeId || "general";
      go.dataset.amount = valid ? String(s.amount) : "";
      go.querySelector("[data-give-go-label]").textContent = valid ? `Give ${fmt(s.amount)} with KawilPay` : "Continue to KawilPay";
      if (hint) hint.hidden = !!prefill;
      if (other) other.classList.toggle("is-invalid", s.isOther && other.value !== "" && !valid);
    };

    box.addEventListener("change", update);
    // "Give to this cause" links elsewhere on the page preselect the cause
    document.querySelectorAll("[data-give-pick]").forEach((a) =>
      a.addEventListener("click", () => {
        const r = box.querySelector(`input[name="give-cause"][value="${a.dataset.givePick}"]`);
        if (!r) return;
        r.checked = true;
        update();
        setTimeout(() => r.focus({ preventScroll: true }), 700);
      }),
    );
    other?.addEventListener("input", update);
    go.addEventListener("click", () => {
      track("give_click", { cause: go.dataset.cause, value: Number(go.dataset.amount) || undefined, currency: "UGX" });
    });
    update();
  });
}
