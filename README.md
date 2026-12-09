# TERIn Website

Website for **Trumpet Evangelical Revival International (TERIn)** — built by Kawil Technologies Limited.
Live address: **https://www.terin.org.ug** (terin.org.ug redirects to www).

A static, mobile-first site: Eleventy builds every page as plain HTML, Vite bundles the
SCSS/JS, and Netlify hosts it. No database, no server code.

## Requirements

- Node.js 22 (20+ works)
- npm

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies (first time only) |
| `npm run dev` | Local dev server at http://localhost:8080 with live reload |
| `npm run build` | **Staging** build into `dist/` — every page `noindex`, robots.txt blocks crawlers |
| `npm run build:prod` | **Production** build for www.terin.org.ug — indexable, sitemap + search index. Also lists, page by page, every sample text, placeholder image and stand-in photo still to replace |
| `IMAGE_MODE=local npm run build` | Offline test build: remote placeholder images and stand-in photos become local SVGs. Never deploy this |
| `npm run cms` | With `npm run dev` running: the content admin at http://localhost:8080/admin/ saves straight to these files |

Both builds also create the Pagefind search index (`dist/pagefind/`).

## Project structure

```
src/
├─ _data/           site.js (name, contacts, meeting times, socials), nav.json (menus),
│                   terin.js (constitution content), leadership.js, ministries.js, outreach.js,
│                   photos.js (temporary stand-in photos), congregations.js (branches, regions, map pins),
│                   giving.js (KawilPay link, causes, Mobile Money, bank), prayer.js (categories, prayer times),
│                   involve.js (Get Involved pathways, roles, FAQ), catalog.js (event types, news
│                   categories, sermon series, gallery types), gallery.json (albums, videos; edited in the admin)
├─ _includes/
│  ├─ layouts/      base.njk (every page), page.njk (page hero + content)
│  ├─ partials/     seo-head, header, mobile-menu, footer, page-hero, floating, search-modal
│  └─ svg/          globe, waves, dove, trumpet (brand motifs)
├─ _config/         schema.js (JSON-LD structured data)
├─ assets/
│  ├─ scss/         abstracts/_tokens.scss → _bootstrap.scss → base/ → layout/ → components/
│  ├─ js/           main.js + modules/ (scroll, header, reveal, forms, search, floating,
│  │                story, globe, filters, gallery, tiers, map, give, prayer, wizard, drafts,
│  │                copy, toast, charcount, conditional, facets, countdown, media, offline,
│  │                analytics, env)
│  └─ img/brand/    terin-emblem.png (master logo emblem)
├─ public/          copied as-is: favicons, app icons, share image (og/)
├─ pages/           one .njk file per page → /<file-name>/
├─ ministries/      ministry.njk — one template that builds all five /ministries/<slug>/ pages
├─ events/          one .md file per event (+ events.11tydata.js)
├─ sermons/         one .md file per sermon (+ sermons.11tydata.js)
├─ news/            one .md file per article (+ news.11tydata.js)
├─ devotionals/     one .md file per weekly devotional (+ devotionals.11tydata.js: scheduling, schema)
├─ lang/            welcome, know-jesus, prayer: built once per language in _data/languages.js
├─ uploads/         photos uploaded through the content admin (resized at build time)
├─ _settings/       site.json: phone, WhatsApp, office hours, meetings, social links (edited in the admin)
├─ public/admin/    content admin page (Decap CMS), editor buttons and previews (cms.js, preview.css)
├─ admin-config.11ty.js     content-admin settings → /admin/config.yml (built from the site's own lists)
├─ podcast.11ty.js  sermon podcast → /podcast.xml
├─ devotionals-feed.njk     devotional RSS with full text → /devotionals/feed.xml
├─ events-calendar.11ty.js  one .ics per event → /calendar/events/<name>.ics
├─ calendar.11ty.js one .ics calendar file per prayer time → /calendar/<id>.ics
├─ sw.11ty.js       service worker → /sw.js (offline reading)
├─ feed.njk         Atom feed of news and devotionals → /feed.xml
├─ security.txt.njk → /.well-known/security.txt
├─ sitemap.xml.njk, robots.txt.njk, site.webmanifest.njk
eleventy.config.js  build config, shortcodes ({% icon %}, {% image %}), filters
netlify.toml        Netlify build settings, HTTP headers and redirects (www, short addresses)
LAUNCH.md           step-by-step go-live runbook (Phase 6 set-up: sections 12 to 15)
EDITORS.md          editor's guide for TERIn's media team (content admin)
docs/BUILD-NOTES.md developer handoff: confirmed decisions, content still to come, conventions, audit results
design/             podcast cover source (podcast-cover.html), fonts.md (how the Ŋ ŋ font files were made)
.github/workflows/  weekly-rebuild.yml (calls the Netlify build hook every Monday)
```

## Conventions

- **Brand tokens only.** Colours, fonts, spacing come from `abstracts/_tokens.scss` / CSS variables in `base/_root.scss`.
- **Component classes use the `t-` prefix** (`t-card`, `t-card__title`, `t-card--featured`).
- **Behaviour through data attributes:** `data-animate="rise|scale|left|right"`, `data-split`, `data-counter="120"`,
  `data-timeline`, `data-draw`, `data-parallax`, `data-validate` on forms. No inline scripts.
- **Every page's front matter** sets `title`, `description`, optional `hero`, `breadcrumb`, `ogImage`, `schema`.
- **Icons:** `{% icon "whatsapp" %}` inlines a Bootstrap Icon. **Images:** `{% image "src/...jpg", "Alt text", "sizes" %}`
  makes AVIF/WebP in several sizes.
- **Placeholders while TERIn gathers material** (all flagged by the production build):
  - `<span class="t-tbc">sample names</span>`: a visible pill beside sample names, figures and times.
  - `{% ph "800x600", "Youth fellowship", "navy" %}`: a placehold.co image labelled with the photo needed
    (tones: navy, royal, ocean, gold, parchment).
  - `{% photo photos.worship, "sizes", "", "lazy", 1.5 %}`: a temporary Unsplash stand-in from `_data/photos.js`.
    Replace with TERIn's own photos via `{% image %}` before launch.
- **Testimonies are never invented.** Each ministry page shows a "testimony to come" card until a member's
  own words are supplied with their permission.
- **Filters:** `data-filter` wraps `[data-filter-btn]` buttons and `[data-filter-item][data-cat]` items.
  **Galleries:** links with `data-gallery="group"` open in GLightbox (loaded only on pages that have one).
- **Motion** switches off automatically for visitors who prefer reduced motion or are saving data.
- **No clerical titles** anywhere (constitution, Article 9): leaders appear by name and role.

## Phase 3: giving, congregations and forms

- **Online giving (KawilPay):** paste TERIn's real payment link into `kawilpay.link` in `src/_data/giving.js`.
  The Give page builds a summary and a payment note ("TERIn · Christian school") and opens the link in a new tab.
  If KawilPay links accept a pre-filled amount, set `kawilpay.prefill` to the parameter names
  (e.g. `{ amount: "amount", note: "description" }`) and the chosen amount and note are passed along.
  Replace the Mobile Money codes and bank details, then set `confirmed: true`.
- **Congregations:** edit `src/_data/congregations.js` (name, region, district, division, meeting place,
  `lat`/`lng`, meeting times, leader). Set `confirmed: true` once the list is real; each branch is then also
  published as Church structured data. Regional contacts on the Contact page come from the same file.
- **Map:** Leaflet 1.9.4 with CARTO "Voyager" tiles (OpenStreetMap data; attribution shown on the map). The
  map loads only when it scrolls into view, and on Save-Data / slow connections only after a tap.
- **Prayer times:** `src/_data/prayer.js`. Each time gets a downloadable calendar file and a Google Calendar link.
- **Netlify form names:** `know-jesus`, `prayer-quick` (Home), `prayer-request`, `praise-report`,
  `devotional-signup`, `join-ministry`, `partner-enquiry`, `start-fellowship`, `get-involved`, `pledge`, `contact`.
  In Netlify → Forms, turn on form detection and add an email notification to info@terin.org.ug for each.
- **Comfort features (whole site):** smooth page-to-page transitions (View Transitions API), pages fetched
  ahead on hover (Speculation Rules), copy buttons with a confirmation toast, form drafts kept on the visitor's
  device until sent (`data-draft="key"`), character counters (`data-charcount`), multi-step forms (`data-steps`),
  and hints that appear for a chosen option (`data-show-when="subject=Prayer"`). Browsers without support
  simply skip them.

## Phase 4: events, sermons, news and gallery

Each event, sermon and article is one Markdown file. To add one, copy an existing file in the same folder,
rename it (the file name becomes the web address) and edit the details at the top. The settings file in each
folder (`events.11tydata.js`, `sermons.11tydata.js`, `news.11tydata.js`) lists every field.

- **Events** (`src/events/`): `start` and `end` are Kampala time, e.g. `"2026-11-13T15:00"`. Upcoming and past
  lists, countdowns, the calendar file (`/calendar/events/<name>.ics`) and the Google Calendar link are made
  automatically. Link a past event to its `album` (gallery id) and `report` (news address). Set `sample: false`
  once the details are real, so Google receives the Event structured data.
- **Sermons** (`src/sermons/`): paste the YouTube link into `youtube` (any form: youtu.be/…, watch?v=…, live/…).
  Until then `https://youtu.be/XXXXXXXXXXX` shows a designed poster and "Video coming soon". Put MP3 files in
  `src/public/media/` (or link to them elsewhere) and set `audio`. `/media/sample-sermon.mp3` is a 30-second test tone.
- **News** (`src/news/`): `category` is `revival-news`, `devotional`, `testimony` or `announcement`. Inside the
  text use `{% scripture "John 3:16" %}…{% endscripture %}` and `{% pullquote %}…{% endpullquote %}`.
  Testimonies are published only with the member's written permission.
- **Gallery** (`src/_data/gallery.json`, edited in the admin): albums with photos (`photo:` stand-in key or `ph:` placeholder label,
  plus a caption) and videos. Each album opens as a swipeable lightbox; `/gallery/#album-id` links to one.
- **Department events** appear on that ministry's page when the event has `department: youth` (or women, worship,
  welfare, farming). Outreach "Stories from the field" show the latest Revival news.
- **Keep event lists current:** the site is static, so "upcoming" and "past" are worked out when it is built.
  Visitors' browsers already hide events that have ended, and `.github/workflows/weekly-rebuild.yml` rebuilds the
  site every Monday through a Netlify build hook (setup in LAUNCH.md, section 8). Keep it weekly: on Netlify's Free
  plan each production deploy uses 15 of 300 monthly credits.
- **New Netlify forms:** `event-registration` (hidden `event` field) and `host-crusade`.

## Contact details (confirmed December 2026)

Head office: Abori ‘A’ Cell, Adekokwok, Lira (`src/_data/site.js`; map pin in `src/_data/terin.js`, still the centre of
Adekokwok sub-county until the exact spot is supplied). Phones, both also on WhatsApp: +256 777 483579 (General
Secretary, the main number used across the site) and +256 782 844233. Meetings: Sunday service 9:00 AM – 1:00 PM and
Friday fellowship 2:00 PM – 5:00 PM in every Revival Camp. Phones, office hours (hidden while empty), meeting times
and social links are edited in the content admin (Settings), which saves `src/_settings/site.json`.

## Stand-in photo credits (temporary)

The photos in `src/_data/photos.js` come from Unsplash (free to use under the Unsplash licence) and are only
stand-ins until TERIn supplies its own. Each entry records the photographer and the source page. Some may
not reflect TERIn's dress and conduct guidelines, so replace them all before launch.

## Phase 5: launch, SEO and offline

- **Utility pages:** `/404.html` (with search and quick links), `/thank-you/` (fallback after a form when JavaScript
  is off), `/privacy/` (draft notice under Uganda's Data Protection and Privacy Act 2019, for TERIn's approval),
  `/offline/` (lists the pages saved on the device). All four are `noindex` and left out of the sitemap.
- **Offline reading:** `src/sw.11ty.js` builds the service worker. Pages are network-first (6-second limit on slow
  connections), with the saved copy or the Offline page as fallback; fingerprinted assets come from the device cache.
  Forms, search, audio and other websites are never cached. It registers only on the live HTTPS site
  (add `?sw` to a local address to test it).
- **Statistics:** Netlify environment variables `CF_ANALYTICS_TOKEN` (Cloudflare Web Analytics, cookie-free,
  recommended) and `GA4_ID` (Google Analytics 4, loads only after the visitor accepts the banner). With neither set,
  no tracking code is added. Key actions are sent as events: `know_jesus_response`, `prayer_submit`, `give_click`,
  `sermon_play`, `directions_click`, `whatsapp_click`, `call_click`, `add_to_calendar` and the other form events.
- **SEO extras:** share images per page (photo, sermon thumbnail or default), article dates for social cards, the
  Atom feed, optional `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION` meta tags, `security.txt`, and 19
  redirects: terin.org.ug → www, plus short addresses for posters and radio (`/donate`, `/pray`, `/visit`, `/watch`,
  `/listen`, `/join`, `/volunteer`, `/crusades`, `/devotionals`, `/photos`, `/blog`, `/rss` …).
- **Launch:** follow **LAUNCH.md**, which covers the content that must be real first, Netlify, Cloudflare DNS, form
  emails, Search Console, Bing, Google Business Profile, the weekly rebuild, the Free plan credit budget and
  the post-launch checks.

## Phase 6: content admin, devotionals, podcast and languages

- **Content admin** (`/admin/`, Decap CMS 3.16.3): Events, Sermons, News, Weekly devotionals, Gallery (now
  `src/_data/gallery.json`) and Settings (`src/_settings/site.json`). Editors sign in with Netlify Identity
  (invite only) through Git Gateway; changes go *Drafts → In review → Ready → Publish*, and drafts get free preview
  links. Dropdowns (event types, series, categories, ministries, stand-in photos) are generated from the site's data
  in `src/admin-config.11ty.js`. Field rules match the SEO limits (titles 3–52, summaries 70–160 characters).
  Giving details and the forms email are deliberately not editable there. Editor buttons insert
  `{% scripture %}` and `{% pullquote %}`; previews use the site's fonts. Setup: LAUNCH.md section 12.
- **Uploaded photos** (`src/uploads/`, referenced as `/uploads/…` in `image` fields): `src/_data/uploads.js` makes
  WebP sizes (pages) and JPEG sizes (share previews, feeds) before rendering; `{% media %}`, the page hero and the
  share image use them ahead of stand-ins. `{% upload "/uploads/x.jpg", "Alt" %}` places one directly.
- **Weekly devotionals** (`src/devotionals/`, `/devotionals/`): verse of the week, passage, reflection, prayer
  (`pray`; not `prayer`, which is the site-wide prayer data) and "Live it this week" steps (ticks kept on the
  device). Date each for its Monday: the live build leaves out future-dated ones until the Monday rebuild, while
  previews show them with a notice. "Share the verse as a picture" draws a 1080 × 1350 image in the browser and opens
  the share sheet (or downloads it). The verse of the week also shows on Home and News. Full-text RSS for
  RSS-to-email: `/devotionals/feed.xml`.
- **Podcast** (`/podcast.xml`): every sermon with `audio` (live site: non-sample only), with Apple Podcasts and
  Podcasting 2.0 tags, a 3000 × 3000 cover (`/podcast/cover.jpg`, source in `design/`) and file sizes read at build
  time (from disk or with a HEAD request; `audioBytes` overrides). Host MP3s on Cloudflare R2 (LAUNCH.md section 13).
- **Languages** (`/sw/`, `/lg/`, `/ach/`): welcome, Know Jesus and Prayer pages built from `src/_data/i18n/<code>.js`.
  Forms are the same Netlify forms as in English plus a hidden `language` field; option values stay in English.
  Unreviewed languages are built only on previews, marked as drafts and `noindex`. `reviewed: true` in
  `src/_data/languages.js` publishes them with the language menu, sitemap entries and `hreflang`. Pages in other
  languages keep the English menus, marked `lang="en-GB"`. Ŋ and ŋ come from tiny font files (`design/fonts.md`).

## v1.2 (December 2026): real content, the trumpet, mobile and security

- **The trumpet**, TERIn's symbol, sounds over the globe in the Home hero (above the title on phones):
  `src/assets/img/brand/trumpet.png` (cut out from TERIn's photo), styles `.t-horn` in `_home.scss`. It glides in,
  floats gently, sends out sound rings and catches a gold shine; all motion stops with "reduce motion".
- **Leaders** (names confirmed, photos to follow): `src/_settings/leaders.json`, editable in the admin
  (Settings → Leaders and photos). Executive Committee, Central Planning Committee (now the same large photo cards)
  and the new Regional Assembly chairpersons section (not executives). An empty name shows "Vacant". Photos replace
  the placeholders as soon as they are uploaded. Card markup: `partials/person-card.njk`.
- **Regions and structure** (Vision 2050 strategic plan, 2026–2050): 7 regions (Acholi, Lango, Bunyoro, West Nile,
  Madi, DR Congo, South Sudan), 23 districts, 53 divisions; 7,000+ members. Region names: `src/_config/regions.js`;
  figures: `terin.reach` and `congregations.structure`. The About timeline now tells TERIn's real history.
- **Revival Camps**: TERIn's places of worship are "Revival Camps" (never "Revival Church"). The camps listed on
  the Congregations page are still samples (`congregations.confirmed: false`) until the real list is supplied.
- **Events**: the 13 sample events were replaced by TERIn's five real ones. New front-matter field `tbc`:
  `time` (the day is fixed, times to be announced: no countdown, whole-day calendar entry) or `date` (only the month
  is known: no countdown, calendar file or Event rich result). New event type *Conference*. Venues without a map
  pin get "Find it on Google Maps" and "Ask the way". Event structured data now carries an image and a free offer.
- **Phones first**: a tab bar on phones and tablets (Home, Camps, Events, Pray, Give) that steps aside while the
  keyboard is open; 44 px touch targets; content already on screen is never hidden for an animation (only content
  below the screen waits for its reveal), so the first paint and LCP do not wait for scripts.
- **Security**: a strict Content Security Policy on every public page (`src/_config/csp.js`, written as a meta tag
  in `layouts/base.njk`; the two inline scripts are allowed by SHA-256 hashes computed on each build). The admin's
  Decap CMS script is pinned with Subresource Integrity. `robots.txt` keeps crawlers out of `/admin/`.
  **Adding a new outside service** (video host, analytics, map tiles, fonts): add its address to `src/_config/csp.js`.

## Deploying (Netlify + Cloudflare DNS)

The full procedure is in **LAUNCH.md**. In short:


1. Push this folder to a Git repository (GitHub) and create a Netlify site from it.
   Netlify reads `netlify.toml`: production runs `npm run build:prod`; deploy previews run the staging build.
   (For a quick look without Git, drag the `dist/` folder of a staging build onto https://app.netlify.com/drop.)
2. In Netlify → Domain management, add `www.terin.org.ug` as the **primary domain** and `terin.org.ug` as an alias.
3. In Cloudflare DNS, add these records with **Proxy status: DNS only (grey cloud)**:

   | Type | Name | Target |
   | --- | --- | --- |
   | CNAME | `www` | `<your-site-name>.netlify.app` |
   | CNAME (flattened at apex) | `terin.org.ug` / `@` | `apex-loadbalancer.netlify.com` |

4. Back in Netlify, click **Verify DNS** and let it issue the free HTTPS certificate.

Netlify recommends `www` as the primary domain when DNS is hosted outside Netlify, and does not support
being proxied behind Cloudflare's orange cloud.

## Quality checks before each page is approved

- Lighthouse (mobile): Performance 95+, Accessibility / Best Practices / SEO 100
- No sideways scrolling at 360–1920 px; keyboard-only walkthrough; axe: 0 violations
