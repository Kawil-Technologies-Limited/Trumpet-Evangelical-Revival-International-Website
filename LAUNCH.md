# TERIn website: launch runbook (v1.2)

How to take the site from this folder to **https://www.terin.org.ug**, and what to check afterwards.
Work through the steps in order. Each step says who usually does it: **Kawil** (developer) or **TERIn** (content owner).

---

## 0. Before you start

You need:

- A **GitHub** account (Kawil) with a private repository for this folder. Done: the source is in
  **Kawil-Technologies-Limited/Trumpet-Evangelical-Revival-International-Website** (branch `main`).
- A **Netlify** account (Kawil or TERIn). The Free plan is enough to start; see section 9.
- Access to **Cloudflare** for terin.org.ug (DNS is managed there).
- A **Google** account for Search Console and Business Profile, ideally one owned by TERIn (e.g. info@terin.org.ug).
- Node.js 22 on the computer that builds the site.

---

## 1. Content that must be real before the public launch (TERIn + Kawil)

The production build (`npm run build:prod`) prints, page by page, every sample text, placeholder image and
stand-in photo still on the site. Run it and work down the list. These items must be real (or removed)
**before** the address is announced, because visitors act on them:

| # | What | Where | Why it blocks launch |
| --- | --- | --- | --- |
| 1 | ~~Phone, WhatsApp, meeting times~~ **Done (Dec 2026).** Office hours still to add (hidden until filled in); exact head-office map pin | Content admin → **Settings**; pin in `src/_data/terin.js` (`hq`) | Visitors will call, message and travel |
| 2 | KawilPay link, Mobile Money codes, bank details | `src/_data/giving.js` → then `confirmed: true` | People could send money to a sample number |
| 3 | ~~Leaders' names and roles~~ **Done (Dec 2026).** Photos still to upload | Content admin → **Settings → Leaders and photos** | Placeholders show until each photo is uploaded |
| 4 | Revival Camps, map pins, regional chairpersons' phones (regions are done) | `src/_data/congregations.js` → then `confirmed: true`; chairpersons' phones in **Leaders and photos** | Visitors will travel to these places |
| 5 | ~~Events~~ **Done (Dec 2026):** TERIn's five real events. Add times and exact dates as they are fixed (clear *Still to be announced*) | Content admin → **Events** | Travellers plan around these dates |
| 6 | News reports and devotionals | `src/news/*.md` | Sample reports describe events that did not happen. Replace or delete; set `sample: false` |
| 7 | Sermons | `src/sermons/*.md` | Replace with real messages (YouTube link, audio) or delete; set `sample: false` |
| 8 | Privacy notice | `src/pages/privacy.njk` | Leadership approval, PDPO registration number and retention periods (see note below) |
| 9 | Stand-in photos | `src/_data/photos.js`, Gallery in the admin | Unsplash stand-ins show other people and places; use TERIn's own photos |

Can follow after launch: gallery albums and videos, ministry testimonies (only with the member's written
permission), more sermons and devotionals, the Acholi, Luganda and Swahili versions.

**Privacy notice:** the page is a careful draft based on Uganda's Data Protection and Privacy Act, 2019. Have
it reviewed by TERIn's leadership (and a lawyer if possible), and register TERIn with the Personal Data
Protection Office (PDPO) at NITA-U if it has not already done so. Then fill in the registration number and
remove the "to be approved" pills.

**How to swap a photo:** put the file in `src/assets/img/…` and use `{% image "src/assets/img/…jpg", "Alt text", "sizes" %}`
instead of the `{% photo … %}` or `{% ph … %}` shortcode. The build makes AVIF/WebP versions in several sizes.

When the production build reports no placeholders on a page, that page is ready.

---

## 2. Review on a free preview first (Kawil + TERIn)

1. Push this folder to GitHub (branch `main`). Done on 9 Dec 2026.
2. Create a branch called `staging` and push it (GitHub → the repository → branch menu → type `staging` → Create branch).
3. In Netlify, enable **Branch deploys** for `staging` (Site configuration → Build & deploy → Branches).
   Each push to `staging` builds at `https://staging--<site-name>.netlify.app`.
4. Share that address with TERIn's leadership for review.

Branch deploys and Deploy Previews run the **staging** build: every page is `noindex` and robots.txt blocks
crawlers, so nothing appears on Google by accident. They use **no** Netlify credits.

---

## 3. Create the Netlify site (Kawil)

1. Netlify → **Add new project → Import an existing project → GitHub** → choose the repository.
2. Netlify reads `netlify.toml`, so leave the build settings as they are:
   - Production branch: `main`
   - Build command: `npm run build:prod`
   - Publish directory: `dist`
   - Node 22 and `SITE_URL=https://www.terin.org.ug` are already set in `netlify.toml`.
3. Deploy. The site opens at `https://<site-name>.netlify.app`.

Tip: rename the site to something like `terin` (Site configuration → Change site name) so the address is easy to read.

---

## 4. Connect the domain (Kawil, with Cloudflare access)

1. Netlify → **Domain management → Add a domain** → `www.terin.org.ug`.
   Netlify adds `terin.org.ug` too. Make **www.terin.org.ug the primary domain**: Netlify recommends a subdomain
   as primary when DNS is hosted elsewhere. `netlify.toml` already redirects terin.org.ug to www with a 301.
2. In **Cloudflare → DNS → Records**, add the two records below and set **Proxy status: DNS only (grey cloud)**:

   | Type | Name | Target | Proxy |
   | --- | --- | --- | --- |
   | CNAME | `www` | `<site-name>.netlify.app` | DNS only |
   | CNAME | `@` (terin.org.ug) | `apex-loadbalancer.netlify.com` | DNS only |

   Cloudflare flattens the `@` CNAME automatically. Delete any old A, AAAA or CNAME records for `@` and `www`
   that point elsewhere. **Do not touch MX, SPF, DKIM or DMARC records**: they carry info@terin.org.ug's email.
3. Back in Netlify, click **Verify DNS configuration**. When the records are found, Netlify issues a free
   Let's Encrypt HTTPS certificate (Domain management → HTTPS). It can take from a few minutes to a day.
4. Turn on **Force HTTPS** if Netlify shows the option.

Why "DNS only": Netlify runs its own global CDN and certificates. Proxying through Cloudflare (orange cloud)
puts a second CDN in front, which can break certificate renewal and caching.

---

## 5. Turn on form emails (Kawil or TERIn)

The site has **13 forms**. All post to Netlify Forms with a hidden spam trap; the visitor sees a thank-you
message, or the `/thank-you/` page if JavaScript is off.

1. Netlify → **Forms** → **Enable form detection**, then redeploy once so Netlify finds the forms.
2. Check that all 13 appear:
   `know-jesus`, `prayer-quick`, `prayer-request`, `praise-report`, `devotional-signup`, `join-ministry`,
   `partner-enquiry`, `start-fellowship`, `get-involved`, `pledge`, `contact`, `event-registration`, `host-crusade`.
3. **Forms → Form notifications → Add notification → Email notification** → `info@terin.org.ug`.
   Add one for "Any form", or one per form if different people should receive them (e.g. prayer requests to the
   Revival Team Intercessors).
4. Send one test through each form and confirm the email arrives (check the spam folder the first time and mark
   it "Not spam").

Who reads which form, and how long submissions are kept, is set out on the Privacy page. Delete old submissions
in Netlify → Forms on that schedule.

---

## 6. Visitor statistics and search verification (Kawil)

All optional. Add them in Netlify → **Site configuration → Environment variables**, then redeploy
(Deploys → Trigger deploy). Nothing loads when a variable is empty.

| Variable | What it does | Where to get it |
| --- | --- | --- |
| `CF_ANALYTICS_TOKEN` | **Recommended.** Cloudflare Web Analytics: free, cookie-free, no consent banner needed | Cloudflare → Analytics & Logs → Web Analytics → Add a site → `www.terin.org.ug` → copy the `token` value from the JS snippet. (Automatic setup does not work for "DNS only" records; the site adds the snippet itself.) |
| `GA4_ID` | Google Analytics 4 (`G-XXXXXXX`). Loads **only after** the visitor accepts the banner. Tracks key actions: Know Jesus responses, prayer requests, giving clicks, directions, WhatsApp, calls, sermon plays, calendar adds | analytics.google.com → Admin → Data streams |
| `GOOGLE_SITE_VERIFICATION` | Adds Google's verification meta tag. Not needed if you verify by DNS (section 7) | Search Console → URL-prefix property → HTML tag |
| `BING_SITE_VERIFICATION` | Adds Bing's verification meta tag. Not needed if you import from Search Console | Bing Webmaster Tools → HTML Meta Tag |

---

## 7. Search engines and Google Maps (Kawil + TERIn)

**Google Search Console**

1. search.google.com/search-console → **Add property → Domain** → `terin.org.ug`.
2. Google shows a TXT record. If Google offers Cloudflare as the provider, let it add the record automatically;
   otherwise add it yourself in Cloudflare DNS (Type TXT, Name `@`, Content `google-site-verification=…`). Then click **Verify**.
3. **Sitemaps** → submit `https://www.terin.org.ug/sitemap.xml`.
4. **URL inspection** → inspect the home page, Know Jesus, Events, Congregations and Give → **Request indexing**.

**Bing Webmaster Tools** (also feeds DuckDuckGo and Yahoo): bing.com/webmasters → **Import from Google Search
Console**. The sitemap comes across automatically.

**Google Business Profile** (shows TERIn on Google Maps and local search):
business.google.com → add "Trumpet Evangelical Revival International (TERIn)", category *Evangelical church*,
the head-office address (Abori ‘A’ Cell, Adekokwok, Lira), phone +256 777 483579, website `https://www.terin.org.ug`,
service times and photos. Google then asks TERIn to verify ownership (often with a short video). Use exactly the same name, address and phone
as the website footer. Congregations with their own building can be added later as separate profiles.

---

## 8. Weekly rebuild (Kawil)

The site is static: "upcoming" and "past" events are worked out when it is built. Visitors' browsers already hide
events that have ended, and a weekly rebuild moves them to the past list and refreshes countdowns and calendar files.

1. Netlify → Site configuration → Build & deploy → **Build hooks → Add build hook** ("Weekly rebuild", branch `main`).
2. GitHub → repository → Settings → Secrets and variables → Actions → **New repository secret**
   `NETLIFY_BUILD_HOOK` = the hook URL.
3. `.github/workflows/weekly-rebuild.yml` then calls it every Monday at 00:30 Kampala time. You can also run it by
   hand from the Actions tab.

GitHub pauses scheduled workflows after 60 days with no commits on public repositories. If that happens, re-enable
it in the Actions tab, or use cron-job.org to POST to the hook instead.

---

## 9. Keeping within the Netlify Free plan

Netlify's Free plan gives **300 credits a month**. If they run out, Netlify **pauses every site on the account**
("Site not available") until the next month or an upgrade. Form submissions are free.

| Activity | Credits |
| --- | --- |
| Each production deploy (push to `main`, **Publish** in the content admin, build hook, env var change + redeploy) | 15 |
| Deploy Previews and branch deploys (`staging`), including content-admin drafts | 0 |
| Bandwidth | 20 per GB |
| Web requests | 2 per 10,000 |

Rough budget for a young site: the weekly rebuild uses about 75 credits, which leaves room for about 10
content updates a month plus normal traffic. To stay safe:

- Batch content changes on `staging` (free) and merge to `main` once or twice a week. In the content admin, keep
  items as drafts or "Ready" and publish them together, ideally just before the Monday rebuild.
- Never rebuild daily on the Free plan (about 450 credits a month).
- Check Netlify → **Usage & billing** every week or two, and before big crusades (they drive traffic).
  If usage gets close to 300, move to a paid plan before credits run out.

---

## 10. Post-launch checks (Kawil, same day)

| Check | How | Expected |
| --- | --- | --- |
| HTTPS and canonical address | Open `http://terin.org.ug/give` | Ends on `https://www.terin.org.ug/give/` |
| Short addresses | `/donate`, `/pray`, `/visit`, `/watch`, `/join`, `/rss` | Each lands on the right page |
| robots.txt | `https://www.terin.org.ug/robots.txt` | `Allow: /`, `Disallow: /admin/` and the sitemap line (staging shows `Disallow: /`) |
| Sitemap | `https://www.terin.org.ug/sitemap.xml` | Every public page (44 at v1.2), all `https://www.terin.org.ug/…` |
| Not-found page | `https://www.terin.org.ug/does-not-exist` | "You are not forgotten" page with search |
| Forms | One test per form (section 5) | Email arrives at info@terin.org.ug |
| Giving | Give page → each cause → KawilPay | Opens TERIn's real KawilPay page |
| Search | Header search → "crusade" | Results appear |
| Offline | Visit a few pages on a phone, switch on airplane mode, reopen | Visited pages open; others show the Offline page |
| Speed and quality | pagespeed.web.dev on Home, Know Jesus, Events | Mobile: Performance 90+ on a real network; Accessibility, Best Practices, SEO 100 |
| Structured data | validator.schema.org and search.google.com/test/rich-results on Home, an event, an article | No errors. Organization, WebSite, WebPage and Breadcrumbs on every page; Event and Article appear once `sample: false` |
| Security headers | securityheaders.com → www.terin.org.ug | Grade A for the Netlify headers. The Content-Security-Policy is a meta tag (section 17), which this scanner does not read; check it with csp-evaluator.withgoogle.com |
| Share previews | Paste a page link into WhatsApp and Facebook | Title, description and image show |
| Feed | `https://www.terin.org.ug/feed.xml` | Latest news and devotionals |
| Devotional feed | `https://www.terin.org.ug/devotionals/feed.xml` | This week's devotional with its full text |
| Podcast feed | `https://www.terin.org.ug/podcast.xml` in a podcast feed validator (e.g. castfeedvalidator.com) | No errors once at least one real sermon with audio is published |
| Content admin | `https://www.terin.org.ug/admin/` | Editors can sign in, save a draft and see its preview link |

Then, over the following weeks: watch Search Console → **Pages** (indexing) and **Core Web Vitals**, and fix
anything listed under "Why pages aren't indexed" that is not intentional. The utility pages (404, Thank you,
Offline, Styleguide) are `noindex` on purpose.

---

## 11. Day-to-day updates after launch

- **TERIn's media team** adds and edits events, sermons, news, weekly devotionals, gallery albums, contact details,
  meeting times and leaders' names and photos in the content admin at `/admin/` (section 12). They need no code and
  no GitHub account.
- **Kawil** changes anything else in code: giving and bank details (`src/_data/giving.js`), the Revival Camps list,
  ministries, the pages themselves and the languages. Push to `staging`, check the preview, then merge to `main`.
- **Before each merge to `main`:** run `npm run build:prod` locally and read the placeholder report.

---

## 12. Content admin for the media team (Kawil, once)

The admin is Decap CMS at `https://www.terin.org.ug/admin/`. It saves each change into the GitHub repository, and
Netlify rebuilds the site. Editors sign in with an email address and password through Netlify Identity.

1. Netlify → **Project configuration → Identity → Enable Identity**.
2. Identity → **Registration preferences → Invite only** (nobody can sign themselves up).
3. Identity → **Services → Git Gateway → Enable Git Gateway** (connects the admin to the GitHub repository).
4. Identity → **Invite users**: add each editor's email address. They receive an email, follow the link (the site
   forwards it to `/admin/`) and choose a password. Remove people here when they leave the media team.
5. Give the editors the **Editor's guide** (`EDITORS.md`) and walk through one devotional together.

How publishing works: **Save** keeps a draft. Drafts move through *Drafts → In review → Ready* on the Workflow
screen, and each draft gets a free preview link. Nothing reaches the live site until someone presses **Publish**.
Each Publish is one production deploy (15 credits, section 9), so publish several items at once.

What the admin deliberately cannot change: giving, Mobile Money and bank details, and the email address that receives
forms. A misused editor account can therefore never redirect gifts or messages.

Good to know:
- Photos uploaded in the admin are saved in `src/uploads/`. The site makes smaller WebP copies for pages and JPEG
  copies for share previews, so phone photos are fine. Ask editors to keep them under about 5 MB.
- Netlify confirmed in 2026 that Identity stays available on all plans. Git Gateway still works, but Netlify's
  community forum says it now gets security fixes only and is not recommended for new set-ups. It is used here
  because it is the only way, with Netlify alone, for editors to sign in by email without GitHub accounts. If it is
  ever withdrawn, Decap can connect straight to GitHub instead (each editor would then need a GitHub account with
  access to the repository). The setting is `backend` in `src/admin-config.11ty.js`.
- Developers can try the admin locally: `npm run dev` in one terminal, `npm run cms` in another, then open
  `http://localhost:8080/admin/`. Locally it saves straight to the files (no draft workflow).

---

## 13. Sermon audio and the podcast (Kawil + media team)

**Where the MP3 files live.** Sermon audio is too heavy for Netlify (each download uses bandwidth credits). Use
Cloudflare R2, which TERIn's Cloudflare account already includes: 10 GB of storage a month free and no charge for
downloads.

1. Cloudflare → **R2 → Create bucket** (e.g. `terin-media`).
2. Bucket → **Settings → Custom Domains → Connect domain** → `media.terin.org.ug`. Cloudflare creates this record
   itself; the website's own records stay "DNS only".
3. Upload each MP3 into a `sermons/` folder with a plain name, e.g. `2026-10-11-times-of-refreshing.mp3`
   (letters, numbers and dashes only: Apple rejects other characters). Spoken word sounds clear at 64 kbps mono,
   about 30 MB an hour.
4. In the admin, paste `https://media.terin.org.ug/sermons/2026-10-11-times-of-refreshing.mp3` into the sermon's
   **Audio (MP3 link)** field. The build reads the file size itself.

**Submitting the podcast (once).** It needs at least one real sermon with audio published (the live feed leaves out
samples). The feed is `https://www.terin.org.ug/podcast.xml`; the cover art is `/podcast/cover.jpg` (3000 × 3000).

1. Apple: podcastsconnect.apple.com → add a show → paste the feed address → submit for review.
2. Spotify: creators.spotify.com → add an existing podcast by its feed address. Spotify may send a code to the
   address in the feed (info@terin.org.ug) to confirm ownership.
3. When each is approved, paste the show links into the admin → **Settings → Channels and links** (Apple Podcasts
   page, Spotify show page). The Sermons page buttons then go live.

After that, every new sermon with audio appears in the apps by itself. The feed is marked `podcast:locked` so other
services cannot import it; if TERIn ever moves to a podcast host that imports feeds, change it to `no` in
`src/podcast.11ty.js` for the move.

---

## 14. The weekly devotional by email and WhatsApp (media team)

- **Write ahead.** In the admin, date each devotional for the Monday it should appear. The weekly rebuild (section 8)
  publishes it at 00:30 that Monday. Previews show scheduled devotionals early, with a notice.
- **Email.** The feed `https://www.terin.org.ug/devotionals/feed.xml` carries each devotional's full text. Newsletter
  tools such as Mailchimp, MailerLite or Buttondown can send an email automatically whenever this feed updates
  (often called "RSS to email" or an "RSS campaign"); check which plan includes it. Import the sign-ups from
  Netlify → **Forms → devotional-signup → Download as CSV**, and add the tool to "Outside services" on the Privacy page.
- **WhatsApp Channel.** Create a TERIn channel in WhatsApp and paste its link into the admin → **Settings →
  WhatsApp Channel**. Each Monday, open the devotional, tap **Share the verse as a picture** and post the picture
  with the link.

---

## 15. Approving a language (TERIn + one native speaker per language)

The Acholi, Luganda and Swahili pages (`/ach/`, `/lg/`, `/sw/`: welcome, Know Jesus and Prayer) are **drafts**.
They appear only on previews (e.g. `https://staging--<site-name>.netlify.app/sw/`), never on the live site.

1. A native speaker reads every line of the preview pages. Corrections go into `src/_data/i18n/<code>.js`.
2. Every Scripture quotation is checked word for word against the Bible TERIn uses in that language (named at the
   top of each file). The Acholi text is a rough draft and needs a full rewrite.
3. Someone at TERIn must be able to read and answer form messages in that language (each message says its language).
4. Kawil sets `reviewed: true` for that language in `src/_data/languages.js` and publishes. The pages go live, join the
   language menu and the sitemap, and get `hreflang` links to the English pages (Swahili and Luganda; Acholi has no
   two-letter language code, so search engines read its `lang` attribute instead).
5. In Search Console, request indexing for the new pages.

---

## 16. Phase 6 summary

| Feature | Where | Notes |
| --- | --- | --- |
| Content admin | `/admin/` | Decap CMS 3.16.3, Netlify Identity + Git Gateway, draft → review → publish |
| Uploaded photos | `src/uploads/` | WebP for pages, JPEG for share previews and feeds |
| Weekly devotionals | `/devotionals/` | Scheduling, verse of the week on Home and News, verse pictures, RSS for email |
| Sermon podcast | `/podcast.xml` | Apple and Podcasting 2.0 tags, 3000 px cover, sizes read at build |
| Languages | `/ach/`, `/lg/`, `/sw/` | Drafts on previews only until reviewed |

---

## 17. Security headers and the Content Security Policy (v1.2)

Every public page carries a Content Security Policy (a `<meta http-equiv>` tag built by `src/_config/csp.js`). It
allows only TERIn's own files plus the services the site uses: Unsplash and placehold.co images (until TERIn's
photos replace them), CARTO map tiles, YouTube, audio on `media.terin.org.ug`, and Cloudflare Web Analytics or
Google Analytics when switched on. Netlify adds the other headers from `netlify.toml` (HSTS, nosniff,
Referrer-Policy, X-Frame-Options, Permissions-Policy).

- **If something stops loading** after you add a new outside service (a video host, a font, a widget), the browser
  console shows "Refused to load … Content Security Policy". Add that address to the right list in
  `src/_config/csp.js` and rebuild.
- **Deploy previews:** Netlify's preview toolbar is an outside script, so it may not appear on previews. That is
  expected and does not affect the live site.
- **The content admin** has its own page and is not under this policy. Its Decap CMS script is pinned to version
  3.16.3 with an `integrity` hash: when upgrading Decap, update the version and the hash together (or remove the
  `integrity` attribute), otherwise the admin shows a blank page.

