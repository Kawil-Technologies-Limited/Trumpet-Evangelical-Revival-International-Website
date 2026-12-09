# TERIn Website — Build Notes

Running record of decisions and build status, so each page-by-page session starts from the same facts.
Master plan: `claude/TERIn-Website-Master-Plan.md` (live doc: https://claude.ai/code/artifact/71bf39f2-516d-4ee1-b90b-1d4c5cf9047b)

## How to resume a session

Code lives on GitHub (private): **Kawil-Technologies-Limited/Trumpet-Evangelical-Revival-International-Website**,
branch `main` (first pushed 9 Dec 2026 as v1.2.0). Netlify builds `main` for www.terin.org.ug; the content admin
also commits to `main`, so always `git pull` before starting. Then: `npm install` → `npm run dev` (http://localhost:8080) →
`npm run build` (staging, noindex) or `npm run build:prod` (production; lists every sample text, placeholder image and stand-in photo left, page by page).
For offline testing (no internet for placehold.co / Unsplash): `IMAGE_MODE=local npm run build`. Never deploy that build.

## Status

| Phase | Pages | Status |
| --- | --- | --- |
| 0 · Foundation | Build setup, tokens, header, mega menu, mobile menu, footer, all components, style guide | Approved 21 Oct 2026 |
| 1 · Core story | Home, About, What We Believe, Know Jesus | Delivered 21 Oct 2026; awaiting review |
| 2 · Structure & service | Leadership & Structure, Ministries hub, 5 ministry pages (worship, youth, women, welfare, farming), Outreach & Impact | Delivered 21 Oct 2026 |
| 3 · Connect & give | Congregations, Get Involved, Prayer Request, Give (KawilPay), Contact + site-wide comfort features | Delivered 21 Oct 2026 |
| 4 · Media | Events + event pages, Sermons (6) + sermon pages, News + article pages, Gallery (9 albums, 4 videos) | Delivered 21 Oct 2026; awaiting review |
| 5 · Launch | Utility pages (404, Thank you, Privacy, Offline), offline reading (service worker), analytics with consent, feed, security.txt, redirects, full SEO/accessibility/speed audit, launch runbook | Delivered 21 Oct 2026 as v1.0. Go-live waits on the "must be real" content list in LAUNCH.md and on Netlify/Cloudflare access |
| 6 · After launch | Content admin (Decap CMS), uploaded photos, weekly devotionals (scheduling, verse of the week, verse pictures, RSS), sermon podcast, Acholi / Luganda / Swahili drafts (welcome, Know Jesus, Prayer), language menu, hreflang | Delivered 21 Oct 2026 as v1.1. Languages wait for native-speaker review |
| v1.2 · Real content, mobile, security | TERIn's comments document (9 Dec 2026) + Vision 2050 strategic plan: the trumpet in the Home hero; head office in Lira; real phones; 7,000+ members; 7 regions / 23 districts / 53 divisions; real Executive, CPC and Regional chairpersons (photos to follow); 5 real events; Revival Camps naming and meeting times; About history; phone tab bar; 44 px touch targets; CSP + SRI | Delivered 9 Dec 2026 as v1.2 |

## Confirmed decisions

- **Domain and hosting:** https://www.terin.org.ug is canonical (Netlify recommends www as primary with external DNS); terin.org.ug redirects to it. Netlify hosting; Cloudflare DNS with records set to **DNS only**.
- **Head office (Dec 2026):** Abori ‘A’ Cell, Adekokwok, Lira, Uganda (Lango Region). Map pin and globe marker at 2.2396, 32.9559 = centre of Adekokwok sub-county until TERIn sends the exact spot. (Was Yot Kom, Pandwong Division, Kitgum.)
- **Phones (Dec 2026):** +256 777 483579 (General Secretary; the main number everywhere, also WhatsApp) and +256 782 844233 (second line, also WhatsApp). Office hours not given: hidden while empty. `contact.confirmed: true`, so both go into the Organization structured data.
- **Meetings (Dec 2026):** every Revival Camp: Sunday service 9:00 AM – 1:00 PM; Friday fellowship 2:00 PM – 5:00 PM.
- **Naming:** TERIn's places of worship are **Revival Camps**, never "Revival Church". Nav and page stay "Congregations"; each place is "<Name> Revival Camp".
- **Structure (Vision 2050 strategic plan 2026–2050):** Central Assembly → Region (follows the government's sub-regions) → District (national district) → Division (sub-county; Revival Camps are in every division) → Branch (zone at parish/village level). Uganda 5 regions / 21 districts / 48 divisions; DR Congo 1 / 1 / 4; South Sudan 1 / 1 / 1; total 7 / 23 / 53. Branch count not stated in the plan. Members: 7,000+ (from the comments document).
- **Regions and chairpersons (not executives):** Acholi – Cengenge Charles; Lango – Atoo Vincent; Bunyoro – Tinka Patrick; West Nile – Benard Openjuru; Madi – Terezina Ojaa; Democratic Republic of Congo – Urochi Jangali; South Sudan – vacant.
- **Executive Committee:** Chairperson Issingoma Stephen; Vice Chairperson Okema David Thecoster; General Secretary Okello Joseph; Vice Secretary vacant; Treasurer Ngabiroc Janaro; Advisors Otema James (Chaplain General), John Christopher Ekwaro, Janan Ejem. **CPC:** Chair Okello George; Vice Chair Omara Peter; Secretary Ongeimungu William; Vice Secretary vacant. Names only, no titles (the plan's "Baba" is not used: Article 9). Photos: the user has them and will upload; placeholders until then.
- **History (strategic plan):** grew from the Chosen Evangelical Revival (C.E.R) within the Anglican Church of Uganda; Lazarus Owino chair of East and Central Africa 1990–2008; Levi Okello 2008–2020; registered as TERIn in 2020 (non-governmental, non-political, non-tribal), Stephen Issingoma chairperson of the Central Assembly 2020–present; spread to DR Congo and South Sudan; Vision 2050 strategic plan (nine strategic objectives) by the Central Assembly and the CPC; Peter Omara designed the document.
- **Events (real, Dec 2026):** Lango Regional Assembly 27 Nov 2026, Okwongodul, Dokolo (past); Acholi Revival Youth Conference 16 Dec 2026, Okungedi, Amuru; Central Assembly Mission Day 22 Jan 2027, Nebbi District, West Nile; East and Central Africa Revival Convention Feb 2027, Maagi, DR Congo (exact date TBC; "Maagi" kept as written, may be Mahagi); Lango Regional Women's Meeting Apr 2027, Okwongodul (date TBC). Times not yet given. All 13 sample events were removed (and two sample news announcements of them); sample reports and albums no longer link to events.
- **Forms:** Netlify Forms (no third-party keys). Form names (each must stay unique): `know-jesus`, `prayer-quick` (Home), `prayer-request` (Prayer page), `praise-report`, `devotional-signup`, `join-ministry` (hidden `ministry` field), `partner-enquiry`, `start-fellowship`, `get-involved`, `pledge`, `contact`, `event-registration` (hidden `event` field), `host-crusade`. Notifications to info@terin.org.ug (Netlify → Forms → notifications; form detection on).
- **Giving:** KawilPay hosted payment link. Sample link from the user: https://kawilpay.com/payment-link/ehuajdgupl5cdwqdvyih14el (set in `src/_data/giving.js` → `kawilpay.link`). No URL parameters assumed; `kawilpay.prefill` can pass amount and note once KawilPay confirms the parameter names. Mobile Money codes and bank details are placeholders (`confirmed: false`).
- **Content model:** one Markdown file per event (`src/events/`), sermon (`src/sermons/`) and article (`src/news/`); gallery in `src/_data/gallery.json`; labels in `src/_data/catalog.js`. Sample items are flagged `sample: true`.
- **Testimonies:** never invented. The News "Testimonies" category shows a placeholder card linking to the praise-report form.
- **YouTube:** `https://youtu.be/XXXXXXXXXXX` means "not added yet". Videos load only on tap (youtube-nocookie).
- **Sample audio:** `/media/sample-sermon.mp3` is a generated 30-second tone used only to demonstrate the audio player.
- **Event dates:** Kampala wall-clock time ("2026-11-13T15:00"). `tbc: time` (day known) or `tbc: date` (month known, start on the 1st, end on the last day 23:59). Upcoming/past fixed at build time; weekly rebuild (Mondays 00:30 Kampala) keeps lists exact. Not daily: Netlify Free plan credits.
- **Maps:** Leaflet 1.9.4 + CARTO Voyager tiles. Venues without coordinates get a Google Maps search link and "Ask the way" on WhatsApp.
- **Analytics:** Cloudflare Web Analytics (cookie-free, env `CF_ANALYTICS_TOKEN`) recommended; GA4 optional (env `GA4_ID`) only after consent.
- **Security (v1.2):** Content Security Policy as a meta tag on every public page (`src/_config/csp.js`; inline scripts allowed by build-time SHA-256 hashes; `'wasm-unsafe-eval'` for Pagefind). Netlify headers: HSTS (no includeSubDomains yet), nosniff, Referrer-Policy, X-Frame-Options SAMEORIGIN, Permissions-Policy (now also `browsing-topics=()`), COOP. Decap CMS script pinned with SRI (sha384 from the npm tarball). robots.txt disallows `/admin/`.
- **Privacy notice:** `/privacy/` is a draft based on Uganda's DPPA 2019; needs leadership approval, the PDPO registration number and confirmed retention periods.
- **Languages:** English at launch; DRAFT Acholi, Luganda and Swahili pages (`reviewed: false`, previews only). Head office and meeting labels updated in the drafts in v1.2.
- **Content admin:** Decap CMS 3.16.3 at `/admin/`, Netlify Identity (invite only) + Git Gateway, editorial workflow. v1.2 adds Settings → **Leaders and photos** (`src/_settings/leaders.json`), the second phone and its label, and the event field *Still to be announced* (`tbc`). Not editable by design: giving/bank details, forms email.
- **Mobile first (v1.2):** phone/tablet tab bar (Home, Camps, Events, Pray, Give; hidden ≥ 992 px and while a text field has focus); 44 px tap targets on touch screens and below 992 px; content on screen at load is never hidden for an animation (reveals only for content below the screen), protecting LCP.
- **Scripture:** KJV. **No clerical titles** anywhere (Article 9). **Code delivery:** commits to the GitHub repository (zips per phase until v1.2).

## Still to come from TERIn

Leaders' photos (the user will upload: placeholders in place), exact head-office map pin, office hours, regional chairpersons' phone numbers, the real Revival Camp list (name, division, district, map location, leader and number) and the number of branches, event times and the exact dates of the convention (Feb 2027) and the women's meeting (Apr 2027), confirmation of "Maagi" spelling, baptism and outreach figures, KawilPay live link, MTN MoMo and Airtel Money merchant codes, bank details, sermons, devotionals for each Monday from 14 Dec 2026, testimonies (with permission), social media links, real photos for events, ministries and gallery, privacy approval and PDPO number.

## Placeholders in use (all flagged by `npm run build:prod`)

- `<span class="t-tbc">…</span>`: visible pill beside sample names, figures and times.
- `{% ph "WxH", "Label", "tone" %}`: placehold.co image with `data-placeholder` (leader portraits until uploaded, ministry gallery tiles).
- `{% photo … %}` / `photo:` keys: Unsplash stand-ins from `src/_data/photos.js` with `data-standin`. Never used in structured data.

## Stack (installed versions)

Eleventy 3.1.7 · Vite 8.3.4 (@11ty/eleventy-plugin-vite 8.0.0) · Bootstrap 5.3.8 (Sass, selective) · Sass 1.105 · GSAP 3.15 (ScrollTrigger, SplitText) · Lenis 1.3.27 · cobe 2.0.1 (hero globe, desktop only) · GLightbox 3.3.1 · Swiper 14.3 (installed, not used) · Bootstrap Icons 1.13.2 (+ custom `cross` icon) · Eleventy Image 7 · Leaflet 1.9.4 · Pagefind 1.5.2 · PurgeCSS 8 · Decap CMS 3.16.3 (unpkg, SRI) · Fonts: Fraunces (opsz) + Manrope, self-hosted.

## Project structure (main files; v1.2 additions marked ★)

```
src/_data/site.js        name, URL, contact (built from _settings/site.json + fixed email and head office), phones[], meetings, socials
src/_data/terin.js       constitution content; hq (Lira); ★ reach { members, countries, districts, divisions, branches }
src/_data/leadership.js  assemblies, duties; executive / cpc.members / ★ regional built from ★ src/_settings/leaders.json
src/_data/congregations.js  regions (from ★ src/_config/regions.js + chairpersons), head office + sample Revival Camps, campName, ★ structure (by country)
★ src/_config/regions.js    region ids → names; campName(). Shared by data files (data files must have ONLY a default export)
★ src/_config/csp.js        Content Security Policy builder (+ `csp` filter in content.js)
src/_config/dates.js     Kampala date helpers; ★ dateRange/timeRange accept tbc; ★ badge(); monthOnly()
src/_config/ics.js       buildIcs() + googleCalendarHref() (★ allDay), ★ venueText()
src/_config/content.js   collections + filters (★ evBadge, numberFormat, venueRest, mapsSearchHref, csp)
src/_config/schema.js    JSON-LD (★ Organization address, foundingDate, areaServed, two ContactPoints)
src/events/*.md          5 real events (+ events.11tydata.js: ★ tbc handling, Event image + free offer, venue.country)
src/_includes/partials/  ★ person-card.njk (photo/placeholder/vacant), ★ tabbar.njk; header (★ .t-utility__meet), footer (both phones)
src/assets/img/brand/trumpet.png  ★ cut-out trumpet (TERIn's symbol), used in the Home hero (.t-horn)
src/pages/               index (★ trumpet, reach), about (★ real history), leadership (★ CPC cards, regional chairs), congregations (★ Revival Camps, units table), contact (★ two phones, regional chairs), events (★ tbc)
src/admin-config.11ty.js ★ Leaders and photos; ★ second phone; ★ event "Still to be announced"; venue country
src/public/admin/index.html ★ Decap script with integrity + crossorigin
netlify.toml / src/robots.txt.njk  ★ browsing-topics=(); ★ Disallow: /admin/
```

(Everything else as in v1.1: devotionals, podcast, languages, uploads, service worker, feeds, redirects, weekly rebuild workflow.)

## Conventions

- Front matter: `title`, `description`, `hero: { eyebrow, title, lead, photo, verse: { text, ref } }`, `breadcrumb`, `faq`, `hideFooterCta`, `ogImage`, `schema`, `noindex`, `pageStyles`. Quote any YAML value containing `: `.
- Components use the `t-` prefix; colours only from tokens. `.t-dark`, `.t-parchment`, `.t-section--dawn` switch section context.
- Motion hooks: `data-animate`, `data-split`, `data-counter`, `data-timeline`, `data-draw`, `data-parallax`, `data-mission-scene`, `data-hscroll`, `data-scenes`, `data-scrollspy`. ★ The reveal script adds `.is-pending` only to elements below the screen at load; only those start hidden. Hero titles animate with CSS only.
- **Data files (`src/_data/*.js`) must export only `default`**: a named export makes Eleventy 3 use the whole module object, so the data silently disappears (found in v1.2). Shared helpers go in `src/_config/`.
- **Shortcode arguments:** no inline `a if b else c` inside `{% icon … %}`; set a variable first.
- **CSP:** adding a new outside service (video, fonts, analytics, map tiles) means adding its host to `src/_config/csp.js`. Never add inline `<script>` or `on…=` attributes; put code in `src/assets/js/`.
- Forms: include `partials/netlify-form-attrs.njk` with `formName`, a hidden `form-name` input, honeypot `.t-hp` named `website`, and a sibling `[data-success]` block.
- Front-matter keys must not reuse a global data file name (catalog, congregations, gallery, giving, i18n, involve, languages, leadership, ministries, nav, outreach, photos, prayer, site, terin, uploads).
- Admin relation fields store slugs; templates accept slug or path via `toUrl`.
- Nunjucks has no `namespace()` and no comma expressions; use filters or data.
- Leaders: one card partial for all three groups; set `pTone`, and `pCompact = true` for the round regional portraits.

## Quality bar (checked every page)

Mobile Lighthouse: Performance 95+, Accessibility / Best Practices / SEO 100 · axe: 0 violations · no horizontal overflow at 320–1920 px · clean console.

**v1.2 audit (9 Dec 2026)**

- Production build: 48 pages, 44 indexable, 44 in the sitemap; SEO audit clean. Every page's inline scripts match its CSP hashes.
- axe (WCAG 2.2 AA + best practice) on all 57 staging pages at 7 widths (320–1920): 0 violations; 0 console errors (CSP active); only the intentional rails scroll sideways.
- CSP exercised: search (Pagefind/WebAssembly), Leaflet maps, gallery lightbox, reveals while scrolling: no violations.
- Touch targets at 390 px: buttons, summaries and arrow links 44 px; footer links 44 px tall.
- Lighthouse mobile (offline image build): Home 100/100/100/100 (LCP 1.1 s), Leadership 100, Congregations 100, Contact 100, Event page 100, About 98, Events 96 (the featured image now loads eagerly).

(Earlier phase audits: see v1.1 notes in the source zip's README; all pages met the bar.)
