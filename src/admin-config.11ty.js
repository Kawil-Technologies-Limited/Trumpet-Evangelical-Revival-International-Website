// Content admin (Decap CMS) settings → /admin/config.yml
// Built from the site's own lists (event types, sermon series, news categories, ministries, stand-in photos),
// so the admin's dropdowns always match the website. The output is JSON, which is valid YAML.
// Decap documentation: https://decapcms.org/docs/configuration-options/
//
// Deliberately NOT editable in the admin: giving, Mobile Money and bank details (src/_data/giving.js) and the
// email address that receives forms. They change only through the developer, so a misused editor account
// cannot redirect gifts or messages.

export const data = {
  permalink: "/public/admin/config.yml",
  eleventyExcludeFromCollections: true,
};

const opt = (obj, label = (v) => v.label) => Object.entries(obj || {}).map(([value, v]) => ({ label: label(v), value }));
const pattern = (re, msg) => [re, msg];
const TITLE = { pattern: pattern("^.{3,52}$", "Use 3 to 52 characters so the title fits in Google results.") };
const SUMMARY = { pattern: pattern("^[\\s\\S]{70,160}$", "Use 70 to 160 characters.") };
const t = (s) => `{{${s}}}`; // Decap template placeholder, e.g. t("slug") → {{slug}}

const DATE = { widget: "datetime", format: "YYYY-MM-DD", date_format: "D MMM YYYY", time_format: false, picker_utc: false };
const DATETIME = { widget: "datetime", format: "YYYY-MM-DDTHH:mm", date_format: "D MMM YYYY", time_format: "h:mm A", picker_utc: false };
const PHOTO = [
  { label: "Photo", name: "image", widget: "image", required: false, choose_url: false, hint: "A landscape photo. Phone photos are fine: the website makes smaller copies automatically." },
  { label: "Photo description", name: "alt", widget: "string", required: false, hint: "What the photo shows, for people who cannot see it" },
];
const SAMPLE = { label: "Sample (not real yet)", name: "sample", widget: "boolean", default: false, required: false, hint: "Leave off for real content. Samples carry a 'sample' label and are hidden from Google's rich results." };
const rel = (label, name, collection, extra = {}) => ({
  label,
  name,
  widget: "relation",
  collection,
  search_fields: ["title"],
  display_fields: ["title"],
  value_field: t("slug"),
  required: false,
  ...extra,
});
const album = (label = "Photo album") => ({
  label,
  name: "album",
  widget: "relation",
  collection: "gallery",
  file: "gallery",
  search_fields: ["albums.*.title"],
  display_fields: ["albums.*.title"],
  value_field: "albums.*.id",
  required: false,
});

export function render({ site, catalog, ministries, photos, congregations }) {
  const regionOptions = (congregations?.regions || []).map((r) => ({ label: r.name, value: r.id }));
  const eventTypes = opt(catalog.eventTypes);
  const series = opt(catalog.sermonSeries, (v) => v.title);
  const newsCats = opt(catalog.newsCategories).filter((o) => o.value !== "devotional");
  const galleryTypes = opt(catalog.galleryTypes, (v) => v);
  const departments = (ministries.pages || []).map((m) => ({ label: m.name, value: m.slug }));
  const standIns = Object.keys(photos || {});

  const config = {
    backend: {
      name: "git-gateway",
      branch: "main",
      squash_merges: true,
      commit_messages: {
        create: `Add ${t("collection")}: ${t("slug")}`,
        update: `Update ${t("collection")}: ${t("slug")}`,
        delete: `Delete ${t("collection")}: ${t("slug")}`,
        uploadMedia: `Upload photo: ${t("path")}`,
        deleteMedia: `Delete photo: ${t("path")}`,
      },
    },
    // Drafts → In review → Ready. Nothing reaches the live site until someone presses Publish.
    publish_mode: "editorial_workflow",
    // On a developer's computer: `npm run cms` beside `npm run dev`, then http://localhost:8080/admin/
    local_backend: true,
    site_url: site.url,
    display_url: site.url,
    logo_url: "/icons/icon-192.png",
    locale: "en",
    media_folder: "src/uploads",
    public_folder: "/uploads",
    slug: { encoding: "ascii", clean_accents: true, sanitize_replacement: "-" },
    collections: [
      {
        name: "events",
        label: "Events",
        label_singular: "Event",
        description: "Crusades, conventions, fellowships and mission days. Upcoming and past lists, countdowns and calendar files are made automatically.",
        folder: "src/events",
        create: true,
        slug: t("slug"),
        identifier_field: "title",
        summary: `${t("title")} · ${t("start | date('D MMM YYYY')")}`,
        sortable_fields: ["start", "title"],
        view_filters: eventTypes.map((o) => ({ label: o.label, field: "category", pattern: o.value })),
        preview_path: `events/${t("slug")}`,
        fields: [
          { label: "Title", name: "title", widget: "string", hint: "Name the place, e.g. Lango Regional Assembly. Up to 52 characters.", ...TITLE },
          { label: "Summary", name: "summary", widget: "text", hint: "One or two sentences (70 to 160 characters). Shown in lists, Google results and WhatsApp previews.", ...SUMMARY },
          { label: "Type", name: "category", widget: "select", options: eventTypes },
          { label: "Starts", name: "start", ...DATETIME, hint: "Kampala time. If only the month is known, choose the 1st of that month" },
          { label: "Ends", name: "end", ...DATETIME, required: false, hint: "Leave empty for a single session. If the times or the day are not known yet, choose 11:59 PM on the last day" },
          {
            label: "Still to be announced",
            name: "tbc",
            widget: "select",
            required: false,
            options: [
              { label: "The times (the day is fixed)", value: "time" },
              { label: "The day (only the month is known)", value: "date" },
            ],
            hint: "Leave empty when the date and times are confirmed. Shows 'to be announced' instead of a countdown.",
          },
          { label: "Feature on the Events page", name: "featured", widget: "boolean", default: false, required: false },
          { label: "Department", name: "department", widget: "select", required: false, options: departments, hint: "The event also appears on that ministry's page" },
          ...PHOTO,
          {
            label: "Venue",
            name: "venue",
            widget: "object",
            collapsed: false,
            fields: [
              { label: "Place", name: "name", widget: "string" },
              { label: "Address", name: "address", widget: "string", required: false },
              { label: "Country code", name: "country", widget: "string", required: false, hint: "Only outside Uganda: CD for the DR Congo, SS for South Sudan" },
              { label: "Latitude", name: "lat", widget: "number", value_type: "float", required: false, hint: "In Google Maps, press and hold the place, then copy the first number" },
              { label: "Longitude", name: "lng", widget: "number", value_type: "float", required: false, hint: "The second number" },
              { label: "Getting there", name: "travel", widget: "text", required: false },
              { label: "Online or in every congregation", name: "everywhere", widget: "boolean", default: false, required: false },
            ],
          },
          {
            label: "Speakers",
            name: "speakers",
            widget: "list",
            required: false,
            summary: t("fields.name"),
            fields: [
              { label: "Name", name: "name", widget: "string", hint: "Name only, no clerical titles (Constitution, Article 9)" },
              { label: "Role", name: "role", widget: "string", required: false },
            ],
          },
          {
            label: "Programme",
            name: "programme",
            widget: "list",
            required: false,
            summary: t("fields.day"),
            fields: [
              { label: "Day", name: "day", widget: "string", hint: "e.g. Friday 13 November" },
              {
                label: "Sessions",
                name: "items",
                widget: "list",
                summary: `${t("fields.time")} ${t("fields.title")}`,
                fields: [
                  { label: "Time", name: "time", widget: "string", hint: "e.g. 3:00 PM" },
                  { label: "Session", name: "title", widget: "string" },
                  { label: "Led by", name: "who", widget: "string", required: false },
                ],
              },
            ],
          },
          { label: "Show the registration form", name: "register", widget: "boolean", default: true, required: false },
          { label: "Note above the form", name: "registerNote", widget: "string", required: false },
          album("Photo album (after the event)"),
          rel("Report (after the event)", "report", "news"),
          SAMPLE,
          { label: "About the event", name: "body", widget: "markdown", hint: "Two or three short paragraphs: who it is for, what will happen, what to bring." },
        ],
      },
      {
        name: "sermons",
        label: "Sermons",
        label_singular: "Sermon",
        description: "Each sermon gets its own page with video, audio, notes and questions. Sermons with audio also go to the podcast.",
        folder: "src/sermons",
        create: true,
        slug: t("slug"),
        summary: `${t("title")} · ${t("speaker")} · ${t("date | date('D MMM YYYY')")}`,
        sortable_fields: ["date", "title", "speaker"],
        view_filters: series.map((o) => ({ label: o.label, field: "series", pattern: o.value })),
        preview_path: `sermons/${t("slug")}`,
        fields: [
          { label: "Title", name: "title", widget: "string", ...TITLE },
          { label: "Date preached", name: "date", ...DATE },
          { label: "Speaker", name: "speaker", widget: "string", hint: "Name only, no clerical titles" },
          { label: "Speaker's role", name: "speakerRole", widget: "string", required: false },
          { label: "Series", name: "series", widget: "select", required: false, options: series },
          { label: "Part", name: "part", widget: "number", value_type: "int", required: false, hint: "Message number within the series" },
          { label: "Summary", name: "summary", widget: "text", hint: "One or two sentences (70 to 160 characters)", ...SUMMARY },
          { label: "Scripture passages", name: "scripture", widget: "list", required: false, hint: "One per line, e.g. Acts 3:19–21" },
          { label: "Book of the Bible", name: "book", widget: "string", required: false, hint: "Used by the book filter, e.g. Acts" },
          { label: "Topics", name: "topics", widget: "list", required: false },
          { label: "Length", name: "duration", widget: "string", required: false, pattern: pattern("^(\\d{1,2}:)?\\d{1,2}:\\d{2}$", "Write it like 41:05 or 1:02:05") },
          { label: "YouTube link", name: "youtube", widget: "string", required: false, hint: "Paste the link from YouTube's Share button" },
          { label: "Audio (MP3 link)", name: "audio", widget: "string", required: false, hint: "The MP3's address on TERIn's media storage, e.g. https://media.terin.org.ug/sermons/2026-10-11-times-of-refreshing.mp3 (letters, numbers and dashes only)." },
          { label: "Audio file size in bytes", name: "audioBytes", widget: "number", value_type: "int", required: false, hint: "Only needed if the build log asks for it" },
          {
            label: "Key verses",
            name: "keyVerses",
            widget: "list",
            required: false,
            summary: t("fields.ref"),
            fields: [
              { label: "Verse text (KJV)", name: "text", widget: "text" },
              { label: "Reference", name: "ref", widget: "string" },
            ],
          },
          { label: "Discussion questions", name: "questions", widget: "list", required: false },
          SAMPLE,
          { label: "Sermon notes", name: "body", widget: "markdown", hint: "300 words or more, with ## headings. Google reads these notes." },
        ],
      },
      {
        name: "news",
        label: "News",
        label_singular: "News story",
        description: "Revival news, testimonies (only with the member's written permission) and announcements.",
        folder: "src/news",
        create: true,
        slug: t("slug"),
        summary: `${t("title")} · ${t("date | date('D MMM YYYY')")}`,
        sortable_fields: ["date", "title"],
        view_filters: newsCats.map((o) => ({ label: o.label, field: "category", pattern: o.value })),
        preview_path: `news/${t("slug")}`,
        fields: [
          { label: "Title", name: "title", widget: "string", ...TITLE },
          { label: "Date", name: "date", ...DATE },
          { label: "Category", name: "category", widget: "select", options: newsCats },
          { label: "Author", name: "author", widget: "string", default: "TERIn Media Team" },
          { label: "Summary", name: "summary", widget: "text", ...SUMMARY },
          ...PHOTO,
          { label: "Feature at the top of News", name: "featured", widget: "boolean", default: false, required: false },
          rel("Related event", "event", "events"),
          album(),
          SAMPLE,
          { label: "Story", name: "body", widget: "markdown", hint: "Short paragraphs with ## headings. Use the Scripture and Pull quote buttons for verses and quotes." },
        ],
      },
      {
        name: "devotionals",
        label: "Weekly devotionals",
        label_singular: "Devotional",
        description: "One devotional each week. Date it for the Monday it should appear: it goes live at that Monday's weekly update.",
        folder: "src/devotionals",
        create: true,
        slug: t("slug"),
        summary: `${t("date | date('D MMM YYYY')")} · ${t("title")}`,
        sortable_fields: ["date", "title"],
        preview_path: `devotionals/${t("slug")}`,
        fields: [
          { label: "Title", name: "title", widget: "string", ...TITLE },
          { label: "Goes live on (a Monday)", name: "date", ...DATE, hint: "Choose a future Monday to schedule it" },
          { label: "Summary", name: "summary", widget: "text", ...SUMMARY },
          {
            label: "Verse of the week",
            name: "verse",
            widget: "object",
            collapsed: false,
            fields: [
              { label: "Verse text (KJV)", name: "text", widget: "text", hint: "Copy it exactly from the King James Version" },
              { label: "Reference", name: "ref", widget: "string", hint: "e.g. 1 John 4:19" },
            ],
          },
          { label: "Passage to read", name: "reading", widget: "string", hint: "e.g. 1 John 4:7–21" },
          { label: "Prayer", name: "pray", widget: "text", hint: "A short prayer, ending with Amen" },
          { label: "Live it this week", name: "apply", widget: "list", min: 1, max: 4, hint: "Two or three simple things to do" },
          { label: "Author", name: "author", widget: "string", required: false, default: "TERIn Devotional Team", hint: "Leave empty for TERIn Devotional Team" },
          ...PHOTO,
          { label: "Audio (MP3 link)", name: "audio", widget: "string", required: false },
          SAMPLE,
          { label: "Reflection", name: "body", widget: "markdown", hint: "Three or four short sections with ## headings" },
        ],
      },
      {
        name: "gallery",
        label: "Gallery",
        description: "Photo albums and videos. Get written consent before showing children's faces.",
        files: [
          {
            name: "gallery",
            label: "Albums and videos",
            file: "src/_data/gallery.json",
            fields: [
              {
                label: "Albums",
                name: "albums",
                widget: "list",
                summary: `${t("fields.date")} · ${t("fields.title")}`,
                fields: [
                  { label: "Album ID", name: "id", widget: "string", hint: "Short and unique, used in the web address, e.g. kitgum-crusade-2026", pattern: pattern("^[a-z0-9-]+$", "Use lowercase letters, numbers and dashes") },
                  { label: "Title", name: "title", widget: "string" },
                  { label: "Date", name: "date", ...DATE },
                  { label: "Type", name: "type", widget: "select", options: galleryTypes },
                  { label: "Place", name: "place", widget: "string", required: false },
                  rel("Event", "event", "events"),
                  rel("Report", "report", "news"),
                  {
                    label: "Photos",
                    name: "photos",
                    widget: "list",
                    summary: t("fields.caption"),
                    fields: [
                      { label: "Photo", name: "image", widget: "image", required: false, choose_url: false },
                      { label: "Caption", name: "caption", widget: "string", hint: "Also read aloud to people who cannot see the photo" },
                      { label: "Temporary stand-in photo", name: "photo", widget: "select", required: false, options: standIns, hint: "Only until a real photo is uploaded" },
                      { label: "Placeholder label", name: "ph", widget: "string", required: false, hint: "Only until a real photo is uploaded" },
                    ],
                  },
                ],
              },
              {
                label: "Videos",
                name: "videos",
                widget: "list",
                summary: t("fields.title"),
                fields: [
                  { label: "Title", name: "title", widget: "string" },
                  { label: "YouTube link", name: "youtube", widget: "string" },
                  { label: "Date", name: "date", ...DATE },
                  { label: "Length", name: "duration", widget: "string", required: false },
                ],
              },
            ],
          },
        ],
      },
      {
        name: "settings",
        label: "Settings",
        files: [
          {
            name: "leaders",
            label: "Leaders and photos",
            file: "src/_settings/leaders.json",
            description: "Names and photos on the Leadership page. Names only: no titles such as Reverend or Pastor (Constitution, Article 9). Leave a name empty to show the office as vacant.",
            fields: [
              {
                label: "Executive Committee",
                name: "executive",
                widget: "list",
                summary: `${t("fields.role")}: ${t("fields.name")}`,
                fields: [
                  { label: "Office", name: "role", widget: "select", options: ["Chairperson", "Vice Chairperson", "General Secretary", "Vice Secretary", "Treasurer", "Advisor"] },
                  { label: "Extra responsibility", name: "office", widget: "string", required: false, hint: "e.g. Chaplain General" },
                  { label: "Name", name: "name", widget: "string", required: false },
                  { label: "Photo", name: "photo", widget: "image", required: false, choose_url: false, hint: "A clear head-and-shoulders photo; it is cropped to a square" },
                ],
              },
              {
                label: "Central Planning Committee",
                name: "cpc",
                widget: "list",
                summary: `${t("fields.role")}: ${t("fields.name")}`,
                fields: [
                  { label: "Office", name: "role", widget: "string" },
                  { label: "Name", name: "name", widget: "string", required: false },
                  { label: "Photo", name: "photo", widget: "image", required: false, choose_url: false },
                ],
              },
              {
                label: "Regional Assembly chairpersons",
                name: "regional",
                widget: "list",
                summary: `${t("fields.region")}: ${t("fields.name")}`,
                fields: [
                  { label: "Region", name: "region", widget: "select", options: regionOptions },
                  { label: "Name", name: "name", widget: "string", required: false },
                  { label: "Phone or WhatsApp", name: "phone", widget: "string", required: false, hint: "Optional. Without it, visitors are sent to the head office" },
                  { label: "Photo", name: "photo", widget: "image", required: false, choose_url: false },
                ],
              },
            ],
          },
          {
            name: "site",
            label: "Contact, meeting times and links",
            file: "src/_settings/site.json",
            fields: [
              {
                label: "Contact",
                name: "contact",
                widget: "object",
                collapsed: false,
                fields: [
                  { label: "Main phone", name: "phone", widget: "string", hint: "e.g. +256 777 483579. Shown in the header, footer and Contact page" },
                  { label: "Whose number is it?", name: "phoneLabel", widget: "string", required: false, hint: "e.g. General Secretary" },
                  { label: "WhatsApp (main)", name: "whatsapp", widget: "string", hint: "The number behind every WhatsApp button" },
                  { label: "Second phone", name: "phone2", widget: "string", required: false, hint: "Also shown for calls and WhatsApp" },
                  { label: "Whose is the second number?", name: "phone2Label", widget: "string", required: false },
                  { label: "Office hours", name: "officeHours", widget: "string", required: false, hint: "e.g. Mon–Fri, 9:00 AM – 5:00 PM. Leave empty to hide" },
                  { label: "These details are confirmed", name: "confirmed", widget: "boolean", default: false, hint: "Turn on once the numbers are real, so Google receives them" },
                ],
              },
              {
                label: "Meeting times",
                name: "meetings",
                widget: "list",
                summary: `${t("fields.label")}: ${t("fields.time")}`,
                fields: [
                  { label: "Meeting", name: "label", widget: "string" },
                  { label: "Time", name: "time", widget: "string", hint: "e.g. Wednesday, 5:00 PM" },
                ],
              },
              {
                label: "Channels and links",
                name: "social",
                widget: "object",
                fields: [
                  { label: "YouTube channel", name: "youtube", widget: "string", required: false },
                  { label: "Facebook page", name: "facebook", widget: "string", required: false },
                  { label: "WhatsApp Channel", name: "whatsappChannel", widget: "string", required: false },
                  { label: "X (Twitter)", name: "x", widget: "string", required: false },
                  { label: "Instagram", name: "instagram", widget: "string", required: false },
                  { label: "Apple Podcasts page", name: "applePodcasts", widget: "string", required: false, hint: "After the podcast is approved" },
                  { label: "Spotify show page", name: "spotify", widget: "string", required: false },
                ],
              },
            ],
          },
        ],
      },
    ],
  };

  return `# TERIn content admin (Decap CMS). Generated from src/admin-config.11ty.js: edit that file, not this one.\n${JSON.stringify(config, null, 2)}\n`;
}
