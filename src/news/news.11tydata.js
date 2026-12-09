// Every file in src/news/ is one article → /news/<file-name>/
// Front matter: title, date, category (catalog.newsCategories), author, summary, photo or ph, featured,
// event (event URL), album (gallery id), sample. Inside the body use
// {% scripture "Ref" %}…{% endscripture %} and {% pullquote %}…{% endpullquote %}.
export default {
  layout: "layouts/article.njk",
  tags: ["article"],
  permalink: (data) => `/news/${data.page.fileSlug}/`,
  hideFooterCta: true,
  pageType: "WebPage",
  ogType: "article",
  eleventyComputed: {
    description: (data) => data.description || data.summary,
    breadcrumb: (data) => [{ label: "News", url: "/news/" }, { label: data.title }],
    hero: (data) => ({ eyebrow: data.catalog?.newsCategories?.[data.category]?.label || "News", title: data.title, lead: data.summary }),
    schema: (data) => {
      if (data.sample !== false || !data.site) return [];
      return [
        {
          "@type": data.category === "devotional" ? "BlogPosting" : "NewsArticle",
          headline: data.title,
          description: data.summary,
          datePublished: new Date(data.page.date).toISOString(),
          author: { "@type": "Organization", name: data.author || data.site.name },
          publisher: { "@id": `${data.site.url}/#organization` },
          mainEntityOfPage: `${data.site.url}${data.page.url}`,
        },
      ];
    },
  },
};
