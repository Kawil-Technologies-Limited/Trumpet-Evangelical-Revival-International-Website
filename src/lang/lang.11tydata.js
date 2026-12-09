// Pages in other languages: one template per page type (welcome, know-jesus, prayer), built once for each
// language in languages.built. Text comes from src/_data/i18n/<code>.js. See src/_data/languages.js.
const tr = (data) => data.i18n?.[data.lang?.code];

export default {
  layout: "layouts/lang.njk",
  hideFooterCta: true,
  eleventyComputed: {
    htmlLang: (data) => data.lang?.htmlLang,
    translationKey: (data) => data.pageKey,
    title: (data) => tr(data)?.[data.pageKey]?.title,
    description: (data) => tr(data)?.[data.pageKey]?.description,
    hero: (data) => tr(data)?.[data.pageKey]?.hero,
    // Drafts are never indexed (and are not built at all on the live site; see languages.js)
    noindex: (data) => !data.lang?.reviewed,
    sitemap: (data) => !!data.lang?.reviewed,
    ogLocale: (data) => ({ sw: "sw_KE" })[data.lang?.code] || "",
    breadcrumbHome: (data) => tr(data)?.ui?.nav?.home,
    breadcrumbHomeUrl: (data) => `/${data.lang?.code}/`,
    breadcrumb: (data) => (data.pageKey === "home" ? null : [{ label: tr(data)?.ui?.nav?.[data.pageKey] }]),
  },
};
