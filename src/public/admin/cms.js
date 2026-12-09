/* TERIn content admin: editor buttons and previews for Decap CMS (loaded after decap-cms.js).
   - "Scripture" and "Pull quote" buttons insert the site's {% scripture %} and {% pullquote %} blocks.
   - Previews show each item roughly as it will look on the website. */
/* global CMS, h, createClass */
(function () {
  if (!window.CMS) return;

  CMS.registerPreviewStyle("/admin/preview.css");

  // ---------- Editor buttons ----------
  CMS.registerEditorComponent({
    id: "scripture",
    label: "Scripture (KJV)",
    fields: [
      { name: "ref", label: "Reference", widget: "string", hint: "e.g. John 3:16" },
      { name: "text", label: "Verse text (KJV)", widget: "text" },
    ],
    pattern: /^\{% scripture "([^"]*)" %\}([\s\S]*?)\{% endscripture %\}$/,
    fromBlock: (m) => ({ ref: m[1], text: (m[2] || "").trim() }),
    toBlock: (d) => `{% scripture "${(d.ref || "").replace(/"/g, "'")}" %}${(d.text || "").trim()}{% endscripture %}`,
    toPreview: (d) => `<figure class="pv-scripture"><blockquote>${d.text || ""}</blockquote><figcaption>${d.ref || ""}</figcaption></figure>`,
  });
  CMS.registerEditorComponent({
    id: "pullquote",
    label: "Pull quote",
    fields: [{ name: "text", label: "Quote", widget: "text" }],
    pattern: /^\{% pullquote %\}([\s\S]*?)\{% endpullquote %\}$/,
    fromBlock: (m) => ({ text: (m[1] || "").trim() }),
    toBlock: (d) => `{% pullquote %}${(d.text || "").trim()}{% endpullquote %}`,
    toPreview: (d) => `<p class="pv-pullquote">${d.text || ""}</p>`,
  });

  // ---------- Previews ----------
  const get = (entry, path) => {
    const v = entry.getIn(["data"].concat(path.split(".")));
    return v && v.toJS ? v.toJS() : v;
  };
  const fmtDate = (v) => {
    if (!v) return "";
    const d = new Date(String(v).length === 10 ? v + "T12:00:00" : v);
    return isNaN(d) ? String(v) : d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  };
  const photo = (props) => {
    const src = get(props.entry, "image");
    if (!src) return null;
    const asset = props.getAsset(src);
    return h("img", { className: "pv-photo", src: asset ? asset.toString() : src, alt: get(props.entry, "alt") || "" });
  };
  const sampleNote = (props) => (get(props.entry, "sample") ? h("p", { className: "pv-sample" }, "Sample: not real yet") : null);

  const Devotional = createClass({
    render() {
      const p = this.props;
      const apply = get(p.entry, "apply") || [];
      return h(
        "article",
        { className: "pv" },
        h("p", { className: "pv-eyebrow" }, "Week of " + fmtDate(get(p.entry, "date"))),
        h("h1", {}, get(p.entry, "title")),
        h("p", { className: "pv-lead" }, get(p.entry, "summary")),
        sampleNote(p),
        h(
          "figure",
          { className: "pv-verse" },
          h("p", { className: "pv-verse__label" }, "Verse of the week"),
          h("blockquote", {}, get(p.entry, "verse.text")),
          h("figcaption", {}, (get(p.entry, "verse.ref") || "") + "  KJV"),
        ),
        h("h2", {}, "Read"),
        h("p", {}, get(p.entry, "reading")),
        h("h2", {}, "Reflect"),
        photo(p),
        h("div", { className: "pv-body" }, p.widgetFor("body")),
        h("h2", {}, "Pray"),
        h("p", { className: "pv-prayer" }, get(p.entry, "pray")),
        apply.length ? h("h2", {}, "Live it this week") : null,
        apply.length ? h("ul", { className: "pv-apply" }, apply.map((a, i) => h("li", { key: i }, a))) : null,
      );
    },
  });

  const Article = createClass({
    render() {
      const p = this.props;
      return h(
        "article",
        { className: "pv" },
        h("p", { className: "pv-eyebrow" }, fmtDate(get(p.entry, "date"))),
        h("h1", {}, get(p.entry, "title")),
        h("p", { className: "pv-lead" }, get(p.entry, "summary")),
        sampleNote(p),
        photo(p),
        h("div", { className: "pv-body" }, p.widgetFor("body")),
      );
    },
  });

  const Sermon = createClass({
    render() {
      const p = this.props;
      const verses = get(p.entry, "keyVerses") || [];
      const qs = get(p.entry, "questions") || [];
      return h(
        "article",
        { className: "pv" },
        h("p", { className: "pv-eyebrow" }, [get(p.entry, "speaker"), fmtDate(get(p.entry, "date")), get(p.entry, "duration")].filter(Boolean).join(" · ")),
        h("h1", {}, get(p.entry, "title")),
        h("p", { className: "pv-lead" }, get(p.entry, "summary")),
        sampleNote(p),
        verses.map((v, i) => h("figure", { className: "pv-scripture", key: i }, h("blockquote", {}, v.text), h("figcaption", {}, v.ref))),
        h("div", { className: "pv-body" }, p.widgetFor("body")),
        qs.length ? h("h2", {}, "For discussion") : null,
        qs.length ? h("ol", {}, qs.map((q, i) => h("li", { key: i }, q))) : null,
      );
    },
  });

  const Event = createClass({
    render() {
      const p = this.props;
      const venue = get(p.entry, "venue") || {};
      const programme = get(p.entry, "programme") || [];
      return h(
        "article",
        { className: "pv" },
        h("p", { className: "pv-eyebrow" }, fmtDate(get(p.entry, "start")) + (venue.name ? " · " + venue.name : "")),
        h("h1", {}, get(p.entry, "title")),
        h("p", { className: "pv-lead" }, get(p.entry, "summary")),
        sampleNote(p),
        photo(p),
        h("div", { className: "pv-body" }, p.widgetFor("body")),
        programme.length ? h("h2", {}, "Programme") : null,
        programme.map((d, i) =>
          h(
            "div",
            { key: i, className: "pv-day" },
            h("h3", {}, d.day),
            h("ul", {}, (d.items || []).map((it, j) => h("li", { key: j }, h("strong", {}, it.time + "  "), it.title, it.who ? " · " + it.who : ""))),
          ),
        ),
      );
    },
  });

  CMS.registerPreviewTemplate("devotionals", Devotional);
  CMS.registerPreviewTemplate("news", Article);
  CMS.registerPreviewTemplate("sermons", Sermon);
  CMS.registerPreviewTemplate("events", Event);
})();
