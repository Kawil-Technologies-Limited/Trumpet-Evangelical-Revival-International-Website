// Visitor statistics and key actions.
// - track(name, params) sends an event to Google Analytics 4 only if GA4 is on and the visitor agreed.
//   With no analytics configured it does nothing, so modules can call it freely.
// - GA4 (site.analytics.ga4) loads only after consent from the banner in partials/consent.njk.
// - Cloudflare Web Analytics (site.analytics.cloudflare) is cookie-free and is added in the base layout.

const KEY = "terin:consent";
const FORM_EVENTS = {
  "know-jesus": "know_jesus_response",
  "prayer-request": "prayer_submit",
  "prayer-quick": "prayer_submit",
  "praise-report": "praise_report",
  "event-registration": "event_registration",
  pledge: "pledge_submit",
  contact: "contact_submit",
};

export function track(name, params = {}) {
  if (typeof window.gtag === "function") window.gtag("event", name, params);
}

const readConsent = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const saveConsent = (v) => {
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* storage blocked: ask again next visit */
  }
};

function loadGa(id) {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", id, { anonymize_ip: true });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.append(s);
}

export function initAnalytics() {
  // Key actions
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a) return;
    const href = a.href;
    if (/google\.[a-z.]+\/maps/.test(href)) track("directions_click", { link_url: href });
    else if (/^https:\/\/wa\.me\//.test(href)) track("whatsapp_click", { page: location.pathname });
    else if (href.startsWith("tel:")) track("call_click", { page: location.pathname });
    else if (/\.ics$/.test(a.getAttribute("href") || "") || /calendar\.google\.com/.test(href)) track("add_to_calendar", { link_url: href });
  });
  document.addEventListener("terin:sent", (e) => {
    const name = e.target.getAttribute?.("name") || "form";
    track(FORM_EVENTS[name] || "form_submit", { form_name: name });
  });

  // Google Analytics 4 with consent
  const id = document.querySelector('meta[name="terin-ga4"]')?.content;
  const banner = document.querySelector("[data-consent]");
  if (!id) return;
  const choice = readConsent();
  if (choice === "yes") return loadGa(id);
  if (choice === "no" || !banner) return;
  banner.hidden = false;
  banner.querySelector("[data-consent-yes]")?.addEventListener("click", () => {
    saveConsent("yes");
    banner.hidden = true;
    loadGa(id);
  });
  banner.querySelector("[data-consent-no]")?.addEventListener("click", () => {
    saveConsent("no");
    banner.hidden = true;
  });
}
