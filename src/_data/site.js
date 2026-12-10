// Global site data. Values marked TBC are placeholders until TERIn confirms them.
// Build modes:
//   npm run build        -> staging / Netlify deploy previews (noindex everywhere, robots disallow)
//   npm run build:prod   -> production at https://www.terin.org.ug (indexable)
// Hosting: Netlify. DNS: Cloudflare (records set to "DNS only", not proxied).

import { readFileSync } from "node:fs";

const env = process.env.SITE_ENV || "staging";
// Phone, WhatsApp, office hours, meeting times and social links are edited in the content admin
// (Settings → Contact and meetings), which saves src/_settings/site.json.
const editable = JSON.parse(readFileSync(new URL("../_settings/site.json", import.meta.url), "utf8"));

// Confirmed (Dec 2026): email, head office, the General Secretary's phone/WhatsApp and a second line.
// Phone numbers and office hours are edited in the admin; office hours stay hidden until they are filled in.
const contact = {
  confirmed: false,
  phone: "", // main number: the General Secretary (phone and WhatsApp)
  phoneLabel: "",
  whatsapp: "",
  phone2: "", // second number (phone and WhatsApp)
  phone2Label: "",
  officeHours: "",
  ...editable.contact,
  // Fixed here, not in the admin: every form notification goes to this address
  email: "info@terin.org.ug",
  address: "Abori ‘A’ Cell, Adekokwok, Lira, Uganda",
  street: "Abori ‘A’ Cell, Adekokwok",
  locality: "Lira",
  region: "Lango",
  country: "UG",
};

export default {
  env,
  isProduction: env === "production",

  // Canonical address. www is primary (Netlify's advice for external DNS); terin.org.ug redirects here.
  url: process.env.SITE_URL || "https://www.terin.org.ug",

  name: "Trumpet Evangelical Revival International",
  shortName: "TERIn",
  legalName: "Trumpet Evangelical Revival International Ltd",
  tagline: "God Is Love",
  description:
    "A Christ-centred revival fellowship trumpeting true and sincere Godliness and pointing all people to Jesus Christ as Saviour.",
  mission:
    "To trumpet a message of true and sincere revival of Godliness, pointing all humanity to Jesus Christ as the Saviour and what He commands His followers to do.",
  vision:
    "To be a congregation that teaches and prepares believers who genuinely obey the gospel of our Lord Jesus, fully qualified and equipped to do every kind of good deed.",
  locale: "en_GB",
  language: "en",
  themeColor: "#0B1F3A",

  contact,
  // Both numbers (phone and WhatsApp), main first: [{ number, label }]
  phones: [
    { number: contact.phone, label: contact.phoneLabel },
    { number: contact.phone2, label: contact.phone2Label },
  ].filter((n) => n.number),
  // Giving (Phase 3) goes through KawilPay. Languages: English at launch; Acholi, Luganda, Swahili later.
  meetings: editable.meetings || [], // TBC: confirm meeting times
  social: { youtube: "", facebook: "", whatsappChannel: "", x: "", instagram: "", applePodcasts: "", spotify: "", ...editable.social },

  // ---------- Launch settings (all optional; empty = off) ----------
  // Search engine verification. Prefer verifying the whole domain in Google Search Console with a DNS TXT record
  // in Cloudflare; these meta tags are only needed for the "URL prefix" method.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || "", // content of <meta name="google-site-verification">
    bing: process.env.BING_SITE_VERIFICATION || "", // content of <meta name="msvalidate.01">
  },
  // Visitor statistics (production only).
  //  - cloudflare: Cloudflare Web Analytics token. Cookie-free, so no consent banner is needed. Recommended.
  //  - ga4: Google Analytics 4 ID (G-XXXXXXX). Loads only after the visitor accepts, via a small consent banner.
  // Both can also be set as Netlify environment variables (CF_ANALYTICS_TOKEN, GA4_ID) without editing code.
  analytics: {
    cloudflare: process.env.CF_ANALYTICS_TOKEN || "",
    ga4: process.env.GA4_ID || "",
  },

  developer: { name: "Kawil Technologies Limited", url: "https://kawil.co.ug" },
};
