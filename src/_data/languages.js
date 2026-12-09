// Languages besides English. The text for each lives in src/_data/i18n/<code>.js.
//
// reviewed: false → a DRAFT translation. Drafts are built only on previews (npm run build, Netlify deploy previews
//   and branch deploys) so native speakers can check them. They are never published on the live site and never
//   listed in the language menu there. When a native speaker has checked every line, including each Scripture
//   quotation against TERIn's chosen Bible, set reviewed: true. The pages then go live, join the sitemap and get
//   hreflang links to their English versions.
// SHOW_DRAFT_LANGUAGES=1 also builds drafts in a production build (for testing only).
//
// hreflang: Google accepts two-letter ISO 639-1 codes. Acholi has none (ISO 639-3 "ach"), so it gets no hreflang
//   link; the page still declares lang="ach" for browsers and screen readers.
const production = process.env.SITE_ENV === "production" && !process.env.SHOW_DRAFT_LANGUAGES;

const all = [
  { code: "ach", english: "Acholi", native: "Leb Acoli", htmlLang: "ach", hreflang: null, reviewed: false },
  { code: "lg", english: "Luganda", native: "Oluganda", htmlLang: "lg", hreflang: "lg", reviewed: false },
  { code: "sw", english: "Swahili", native: "Kiswahili", htmlLang: "sw", hreflang: "sw", reviewed: false },
];

// Pages that exist in every language, with the English address of each
const pages = {
  home: "/",
  knowJesus: "/know-jesus/",
  prayer: "/prayer/",
};

export default {
  all,
  built: all.filter((l) => l.reviewed || !production),
  pages,
  english: { code: "en", english: "English", native: "English", htmlLang: "en-GB", hreflang: "en" },
};
