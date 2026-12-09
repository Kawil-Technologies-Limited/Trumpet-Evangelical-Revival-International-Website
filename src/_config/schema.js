// Builds the JSON-LD @graph for every page from the page's front matter.
// Organization + WebSite + WebPage (+ BreadcrumbList, + any page-specific items).

export function schemaGraph(p, site) {
  const base = site.url.replace(/\/$/, "");
  const abs = (u) => new URL(u || "/", base + "/").href;
  const pageUrl = abs(p.url);

  const org = {
    "@type": "Organization",
    "@id": `${base}/#organization`,
    name: site.name,
    alternateName: site.shortName,
    legalName: site.legalName,
    url: `${base}/`,
    logo: { "@type": "ImageObject", url: abs("/icons/icon-512.png"), width: 512, height: 512 },
    slogan: site.tagline,
    description: site.description,
    foundingDate: "2020", // registered in 2020 (Vision 2050 strategic plan)
    areaServed: [
      { "@type": "Country", name: "Uganda" },
      { "@type": "Country", name: "Democratic Republic of the Congo" },
      { "@type": "Country", name: "South Sudan" },
    ],
  };
  const sameAs = Object.values(site.social || {}).filter(Boolean);
  if (sameAs.length) org.sameAs = sameAs;
  const c = site.contact || {};
  org.address = {
    "@type": "PostalAddress",
    streetAddress: c.street,
    addressLocality: c.locality,
    addressRegion: c.region,
    addressCountry: c.country,
  };
  if (c.confirmed) {
    org.email = c.email;
    org.telephone = c.phone.replace(/\s+/g, "");
    org.contactPoint = (site.phones || [{ number: c.phone }]).map((n, i) => ({
      "@type": "ContactPoint",
      contactType: "general enquiries",
      telephone: n.number.replace(/\s+/g, ""),
      ...(i === 0 ? { email: c.email } : {}),
      availableLanguage: ["English"],
    }));
  }

  const graph = [
    org,
    {
      "@type": "WebSite",
      "@id": `${base}/#website`,
      url: `${base}/`,
      name: site.name,
      alternateName: site.shortName,
      inLanguage: "en",
      publisher: { "@id": `${base}/#organization` },
    },
    {
      "@type": p.pageType || "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: p.title,
      description: p.description,
      inLanguage: "en",
      isPartOf: { "@id": `${base}/#website` },
      about: { "@id": `${base}/#organization` },
      ...(p.breadcrumb?.length ? { breadcrumb: { "@id": `${pageUrl}#breadcrumb` } } : {}),
    },
  ];

  if (p.breadcrumb?.length) {
    const trail = [{ label: "Home", url: "/" }, ...p.breadcrumb];
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: trail.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: abs(c.url || p.url) })),
    });
  }

  if (Array.isArray(p.faq) && p.faq.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      mainEntity: p.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }

  if (Array.isArray(p.schema)) graph.push(...p.schema);

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
