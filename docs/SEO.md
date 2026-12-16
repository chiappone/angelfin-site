# AngelFin Marketing Website — SEO Implementation Notes

Scope: `chiappone/angelfin-site` (static site on GitHub Pages, custom domain `angelfin.app`).
All changes below were made locally and **not pushed or deployed**, pending review.

## 1. Baseline (before changes)

The repository at commit `ad0c887` was a single static `index.html` (57.6 KB, with inlined CSS and JS) plus `CNAME`, `.nojekyll` and `favicon.svg`.

| Area | Baseline state |
| --- | --- |
| Indexable pages | 1 (`/`) |
| Title | `AngelFin — Your movies. Your rules.` |
| Meta description | Present (brand-led, not search-led) |
| Canonical URL | Missing |
| Open Graph / X cards | Missing |
| Structured data | None |
| `robots.txt` | Missing |
| `sitemap.xml` | Missing |
| Favicon / touch icon | `favicon.svg` only; no `.ico`, no Apple touch icon |
| Fonts | Render-blocking Google Fonts stylesheet (`fonts.googleapis.com`, `fonts.gstatic.com`) |
| Internal navigation | One-page anchors only; no landing pages or footer resource links |
| Crawlable copy | Hero + sections, but no dedicated explanation of how filtering works or how to install |

Lighthouse (mobile, local HTTP server, Lighthouse 12.8.2, headless Chromium):

| Category | Score |
| --- | --- |
| Performance | 91 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |
| LCP | 2,764 ms |
| CLS | 0.0007 |
| TBT | 0 ms |
| Render-blocking resources | Estimated 1,840 ms savings (Google Fonts) |

Note: Lighthouse's SEO category is a narrow technical checklist. The baseline "100" did not reflect the missing canonical, social metadata, structured data, sitemap, robots.txt or additional indexable content.

## 2. Changes implemented

### 2.1 Shared architecture

- Extracted styles and behaviour into `assets/site.css`, `assets/site.js` (mobile nav, footer year) and `assets/home.js` (homepage demo only). The homepage stays semantic HTML: all copy, headings and links are crawlable without JavaScript; JS only drives the two illustrative demos.
- Self-hosted Inter variable font (`assets/fonts/*.woff2`, SIL OFL 1.1 licence included) with `font-display: swap` and a `<link rel="preload">` for the Latin subset. Removed all Google Fonts requests.
- Added `assets/logo-512.png` (512×512), `apple-touch-icon.png` (180×180) and a multi-size `favicon.ico` alongside the existing `favicon.svg`.
- All pages share one header (Features / How it works / Installation / FAQ / Community), one footer (Features, Resources, Project columns), breadcrumb navigation, focus-visible outlines, skip link and `prefers-reduced-motion` rules.

### 2.2 Technical SEO (per page)

- `<html lang="en">`, responsive viewport meta, charset, theme colour.
- Unique `<title>` and meta description on every page.
- Absolute canonical URL with trailing slash, matching the directory-style URLs GitHub Pages serves.
- `<meta name="robots" content="index, follow, max-image-preview:large">`.
- Favicon (ICO + SVG) and Apple touch icon.
- `robots.txt` at the root allowing all crawlers and pointing to `https://angelfin.app/sitemap.xml`.
- `sitemap.xml` listing the 7 canonical indexable pages on `https://angelfin.app/` with `lastmod` set to the modification date.
- `CNAME` (`angelfin.app`) and `.nojekyll` preserved untouched.

### 2.3 Structured data (JSON-LD, server-rendered in `<head>`)

Homepage `@graph`:
- `Organization` — name, URL, logo, `sameAs` (GitHub repo, Community).
- `WebSite` — name, URL, description, language, publisher.
- `SoftwareApplication` — name, alternate name, description, `applicationCategory` (`MultimediaApplication`), `applicationSubCategory`, operating system (Linux/Windows/macOS/Docker on Jellyfin 12.4), URL, image, `installUrl`, `downloadUrl`, `codeRepository`, `license` (MIT), `softwareRequirements`, `isAccessibleForFree: true`, `featureList`, and an `Offer` at `price: 0` USD. The offer description states that paid assisted generation is a future possibility, not available today.

Secondary pages: `WebPage` + `BreadcrumbList` mirroring the visible breadcrumb; `/faq/` additionally carries `FAQPage` whose 16 Question/Answer pairs match the visible FAQ text word for word (verified programmatically, 0 mismatches).

No ratings, reviews, download counts, founding dates or other invented properties were added.

### 2.4 Social sharing

- Open Graph: `og:title`, `og:description`, `og:type`, `og:url`, `og:site_name`, `og:locale`, `og:image`, `og:image:type`, `og:image:width` (1200), `og:image:height` (630), `og:image:alt`.
- X/Twitter: `twitter:card` (`summary_large_image`), `twitter:title`, `twitter:description`, `twitter:image`, `twitter:image:alt`.
- Branded preview image `assets/og-image.png` (1200×630 PNG) built from the existing logo, colours and typography: wordmark, "Your movies. Your rules.", "Mute profanity. Skip scenes. Keep your library.", `angelfin.app`, and an illustrated playback mock. All social URLs are absolute production URLs under `/assets/`.

### 2.5 Homepage

- Preserved hero H1 "Your movies. Your rules.", layout, timeline, brand assets and animations.
- Hero paragraph now names the product and platform directly: "AngelFin is a content filtering plugin for Jellyfin that mutes profanity, skips unwanted scenes and uses community-made filters — without editing your files."
- Heading hierarchy: one H1, H2 per section, H3 for subsections. Section copy explains what AngelFin is, how profanity muting works, how scene skipping works, how community filters work, why self-hosting matters, how it differs from edited-copy services, and how to install via links to `/installation/`.
- Added crawlable text around the interactive demos: "Playback, made transparent", "Reading the playback timeline", coverage chips and a caption stating the demo is illustrative. The interactive timeline and activity explorer remain progressive enhancements.
- Added navigation links to the new pages and a structured footer.

### 2.6 Landing pages

| URL | Angle |
| --- | --- |
| `/jellyfin-content-filter/` | Full content-filtering solution: categories, edition matching, actions, what AngelFin is not |
| `/jellyfin-profanity-filter/` | Mute-not-skip, how a language mute works during playback, subtitle-based drafts with review, smooth playback |
| `/vidangel-alternative/` | Self-hosted alternative; fair comparison table (media source, self-hosting, ownership, filters, customization, pricing model, platform compatibility) with no unverified competitor claims |
| `/parental-controls/` | Family viewing; explicitly separates Jellyfin account/library permissions from in-movie content filtering |
| `/installation/` | Step-by-step guide derived from the plugin README: repository URL, catalog install, manual zip, Community token, report-only first run, source build, troubleshooting |
| `/faq/` | 16 questions covering all 12 requested topics plus coverage guarantees, client support, AI/GPU requirements and current availability |

Each page has unique title/description/canonical, breadcrumbs, substantive original copy, an "at a glance" aside, related-page links, a call to action and the shared header/footer.

### 2.7 Internal and external linking

- Header and footer navigation added on every page using descriptive anchor text.
- Footer links to the feature pages, installation guide, FAQ, timeline preview, plugin repository, releases, Community, plugin README, architecture doc, issues and website source.
- Landing pages cross-link to each other, the installation guide and the FAQ; the FAQ links to the relevant landing page inside its answers.
- External links use `rel="noopener"` with `target="_blank"` where they open a new tab.
- Every navigation element is a real `<a href>`; verified all internal targets resolve to files and anchors that exist.

### 2.8 Performance and accessibility

- Self-hosted font + preload + `font-display: swap` removed the third-party render-blocking chain.
- External shared stylesheet (34 KB) instead of a 57 KB HTML file; homepage-only JS loads only on the homepage; all scripts use `defer`.
- No raster imagery is loaded by pages; the logo, icons and demo artwork are inline SVG with accessible names, so no lazy-loading/CLS penalty was introduced. The social image is not fetched by page loads.
- No page loads raster images (the logo, icons and demo art are inline SVG with accessible names), so images cause no layout shift; the 512px logo and 1200×630 social image carry explicit dimensions in structured data and meta tags. `prefers-reduced-motion` disables animations and smooth scrolling; focus-visible outlines; skip link; decorative SVGs marked `aria-hidden`; interactive controls have labels, `aria-pressed` / `aria-valuetext` and keyboard support.
- Fixed HTML validity issues found in the first pass (ARIA labels on plain `div`s, `section` nesting on landing pages); all 7 pages now validate with 0 errors or warnings.

## 3. Files created or modified

Modified:
- `index.html` — metadata, JSON-LD, social tags, self-hosted font, shared assets, nav/footer, expanded crawlable copy, ARIA fixes.

Created:
- `assets/site.css`, `assets/site.js`, `assets/home.js`
- `assets/fonts/inter-latin-wght-normal.woff2`, `assets/fonts/inter-latin-ext-wght-normal.woff2`, `assets/fonts/Inter-OFL.txt`
- `assets/og-image.png`, `assets/logo-512.png`, `apple-touch-icon.png`, `favicon.ico`
- `robots.txt`, `sitemap.xml`
- `jellyfin-content-filter/index.html`, `jellyfin-profanity-filter/index.html`, `vidangel-alternative/index.html`, `parental-controls/index.html`, `installation/index.html`, `faq/index.html`
- `docs/SEO.md` (this file), `docs/COMMUNITY-SEO-STRATEGY.md`

Unchanged: `CNAME`, `.nojekyll`, `favicon.svg`. No changes were made to `angelfin-plugin` or `angelfin-community`.

## 4. Validation results

### 4.1 Lighthouse (mobile, local server, Lighthouse 12.8.2)

Baseline = commit `ad0c887`; After = working tree.

| Page | Perf (before → after) | A11y | Best Practices | SEO | LCP after | CLS after | TBT after |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Homepage | 91 → **100** | 100 → 100 | 100 → 100 | 100 → 100 | 1,652 ms | 0.0000 | 0 ms |
| `/faq/` | — → **100** | 100 | 100 | 100 | 1,652 ms | 0.0000 | 0 ms |
| `/installation/` | — → **100** | 100 | 100 | 100 | 1,653 ms | 0.0000 | 0 ms |
| `/jellyfin-content-filter/` | — → **100** | 100 | 100 | 100 | 1,651 ms | 0.0000 | 0 ms |
| `/jellyfin-profanity-filter/` | — → **100** | 100 | 100 | 100 | 1,651 ms | 0.0000 | 0 ms |
| `/parental-controls/` | — → **100** | 100 | 100 | 100 | 1,652 ms | 0.0000 | 0–41 ms |
| `/vidangel-alternative/` | — → **100** | 100 | 100 | 100 | 1,652 ms | 0.0000 | 0 ms |

Homepage metric deltas:

| Metric | Before | After |
| --- | --- | --- |
| First Contentful Paint | 2,764 ms | 1,052 ms |
| Largest Contentful Paint | 2,764 ms | 1,652 ms |
| Speed Index | 2,764 ms | 1,052 ms |
| Total Blocking Time | 0 ms | 0 ms |
| Cumulative Layout Shift | 0.0007 | 0.0000 |
| Render-blocking savings estimated | 1,840 ms | 140 ms (single local stylesheet) |
| Page transfer | 106 KiB | 125 KiB |

The transfer increase is the shared stylesheet and self-hosted font files now fetched for the landing pages; the page still scores 100 for performance because the render path is fast and the font is preloaded with swap.

### 4.2 Other checks

| Check | Result |
| --- | --- |
| W3C Nu HTML validator (7 pages) | 0 errors, 0 warnings |
| JSON-LD parse (7 pages) | Valid JSON; homepage `Organization`/`WebSite`/`SoftwareApplication`; 6 pages `WebPage` + `BreadcrumbList`; `/faq/` `FAQPage` + `BreadcrumbList` |
| FAQ structured data vs visible FAQ | 16/16 questions and answers match exactly |
| Internal links and fragments | All resolve; no `.html` links; trailing-slash URLs consistent |
| Sitemap | Well-formed XML, 7 unique URLs, production domain, no duplicates |
| robots.txt | Allows `/`, references sitemap |
| Canonical tags | 7/7 pages, absolute, self-referencing |
| Duplicate titles/descriptions | None |
| OG/Twitter tags | Complete on all 7 pages; `og:image` 1200×630 PNG |
| Headings | Exactly one H1 per page; H2/H3 hierarchy |
| Images | Logo 512×512; touch icon 180×180; favicon.ico 3 sizes; all inline SVG labelled |
| Plugin claims | Cross-checked against `angelfin-plugin/README.md` (Jellyfin 12.4, ABI 12.4.0.0, .NET 10, Moonfin initial target, no Plex, metadata-only Community, MIT licence, paid assisted generation explicitly "future possibility") |

## 5. Search engine registration

No DNS records or verification tokens were created. Complete these after the changes are merged and GitHub Pages has published the new build.

### 5.1 Google Search Console

1. Go to Search Console → **Add property** → choose **Domain** and enter `angelfin.app`.
2. Copy the TXT record Google provides (`google-site-verification=...`). In the DNS provider for `angelfin.app`, add a TXT record on the apex (`@`) with that value. Do not change the existing `CNAME`/A records used by GitHub Pages.
3. Return to Search Console and click **Verify**. DNS changes can take minutes to hours.
4. Open **Sitemaps**, submit `sitemap.xml` (full URL `https://angelfin.app/sitemap.xml`). Confirm status is "Success".
5. Open **URL Inspection**, paste `https://angelfin.app/` and click **Request indexing**. Repeat for the six landing pages (or let the sitemap discover them).
6. Check **Pages** (Indexing) over the following days for "Discovered – currently not indexed" or "Crawled – currently not indexed" on new pages.
7. Use **Performance → Search results** to review queries, impressions, average position and CTR. Start with the URL filter `https://angelfin.app/` to compare landing pages.
8. Core Web Vitals: open **Experience → Core Web Vitals** after 28 days of real-user data; Lighthouse lab results are already captured above. Until field data exists the report will show "no data".

### 5.2 Bing Webmaster Tools

1. Sign in at `bing.com/webmasters` and add `https://angelfin.app/`.
2. Verify by DNS TXT (or import from Google Search Console if that account is connected). If using a Bing `msvalidate.01` TXT record, add it beside the Google TXT record.
3. Submit `https://angelfin.app/sitemap.xml` under **Sitemaps**. Bing also reads `robots.txt`.
4. Use **URL Inspection** to request indexing for the homepage.
5. Check **Site Explorer** and **Search Performance** for queries and indexed pages; optionally enable IndexNow later for faster updates.

### 5.3 After deployment

- Confirm `https://angelfin.app/robots.txt`, `/sitemap.xml`, `/assets/og-image.png` and a landing page such as `/faq/` all return 200 over HTTPS.
- Validate the live URLs with the W3C validator and a social debugger (Facebook Sharing Debugger, X Card Validator, LinkedIn Post Inspector) — the `og:image` is a production absolute URL and requires the site to be live first.
- Remember GitHub Pages caches aggressively; allow a few minutes after merge.

## 6. Remaining manual actions

- Review and merge the local changes; push only after approval. Nothing has been committed, pushed or deployed.
- Add the DNS verification records and submit sitemaps in Google Search Console and Bing Webmaster Tools (Section 5).
- Optionally create a `Sitemap:` line in Bing Webmaster Tools and re-submit after future content additions.
- Check social previews with a debugger after deployment; some platforms cache old images for days.

## 7. Known limitations

- Search Console, sitemaps and social debuggers cannot be tested against production until the site is pushed; all validation here used a local HTTP server and absolute production URLs in metadata.
- The interactive timeline/activity demos are simulated and labelled as illustrations; they do not represent real filter data.
- Client support claims are limited to what the plugin README documents (Moonfin as initial validation target); no broader compatibility is claimed.
- No TV-show/episode workflow is advertised because the plugin is movie-focused today.
- The site remains static HTML with no CMS; adding new pages means editing HTML and the sitemap by hand.
- `docs/` is served by GitHub Pages like any other directory (no secrets are stored there); if undesired, exclude it from deployment or keep documentation in the repo root.
- There is no image pipeline for future content photos; the current design uses inline SVG, so modern image formats/lazy loading are not yet exercised.

## 8. Recommended next steps

1. Push the branch and verify all URLs on the live domain (status codes, sitemap fetch, social preview).
2. Register both search engines and request indexing; track indexing over 2–4 weeks.
3. Add a `privacy` note or lightweight page only if analytics/consent requirements demand it; the site currently sets no cookies and runs no analytics.
4. After the plugin's next release, update `/installation/`, `/faq/` and the JSON-LD `softwareRequirements` if version, ABI or distribution changes.
5. Consider adding `og:image:alt` variants or per-page social images if the landing pages are promoted individually.
6. Track which landing pages earn impressions; expand only pages with demonstrated demand (see `docs/COMMUNITY-SEO-STRATEGY.md` for the larger opportunity).
7. In the plugin README, consider adding a "Website" link near the top (it already exists) and a short FAQ section linking to the site pages — do not change the plugin repository as part of this task.
