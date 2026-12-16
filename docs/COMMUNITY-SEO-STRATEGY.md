# AngelFin Community — Future Organic Search Strategy

Status: **planning document only**. No changes were made to `angelfin-community` as part of the marketing-site SEO task. This describes how the Community platform (`https://community.angelfin.app`) could later become an organic acquisition channel through public, indexable movie and television filter pages.

## 1. Why the Community is the real long-tail opportunity

The marketing site can rank for category searches ("Jellyfin profanity filter", "self-hosted VidAngel alternative"). Per-title demand is far larger and far more specific: people search for a particular film plus a filter ("*The Sound of Music* profanity filter", "family-friendly filter for *Society of the Snow*", "does *Deadpool* have a Jellyfin content filter"). Those searchers arrive with high intent — they already own the movie or have a Jellyfin library and want to know whether a filter exists.

The Community already has the raw data model for this:

- `Work` — one row per movie (`tmdbId` unique, `imdbId`, `title`, `year`, `mediaType`)
- `Edition` — runtime, frame rate, audio language (`@@unique([workId, name])`)
- `Filter` — belongs to a Work and an Edition, with revisions
- `Revision` — full filter document JSON, `status` (`DRAFT`, `PENDING_REVIEW`, `APPROVED`, `REJECTED`, `REVOKED`), `etag`, `createdAt`
- `Report` / `ReviewEvent` — review and moderation history
- Routes already exist at `/movies/[tmdbId]` and `/filters/[filterId]`

What is missing is the public, crawlable surface: server-rendered metadata, canonical URLs, an indexing policy, and a dynamic sitemap.

## 2. Target search patterns

High-intent, per-title:

- `<movie> profanity filter`
- `<movie> content filter`
- `<movie> family-friendly filter` / `<movie> clean version`
- `<movie> Jellyfin filter` / `<movie> Jellyfin content filter`
- `<movie> scene skipping filter`
- `<movie> filter for Jellyfin` (brand + platform)
- `<movie> mute profanity` / `<movie> parental guide`

Category and browse demand (only once there is depth):

- `Jellyfin movie filters list`
- `community movie filters`
- `Jellyfin content filter database`
- `movies with profanity filters`
- `family-friendly movies for Jellyfin`

Television equivalents (`<show> season 1 profanity filter`) should wait until episode-level matching and generation exist in the plugin.

## 3. URL architecture

Recommended future canonical structure:

```
https://community.angelfin.app/movies/{movie-slug}
https://community.angelfin.app/movies/{movie-slug}/filters        (optional, filter list)
https://community.angelfin.app/filters/{filterId}                 (canonical → movie page or self)
https://community.angelfin.app/categories/{category}              (only when enough indexed movies)
https://community.angelfin.app/browse/{letter-or-year}            (only if needed for crawl paths)
```

Guidelines:

- **Slug format:** `{title-slug}-{year}` (e.g. `/movies/the-sound-of-music-1965`). Include the year to disambiguate remakes.
- **Stable canonical identity:** keep `tmdbId` internally; store the slug and emit a 301 from any legacy `/movies/{tmdbId}` URL to the slug URL (or keep `tmdbId` as the canonical path if slug migration proves risky — the important rule is **one canonical URL per movie**).
- **Editions collapse into the movie page.** Do not create a separate page per edition; list editions and their filter coverage inside the movie page. Edition-specific URLs would create near-duplicate pages.
- **Filters are children of movies.** A single filter revision page without reviews is thin; canonicalize `/filters/{filterId}` to the movie page unless the filter page has substantial unique content (long review history, change log, author notes). Multiple filters for one movie must not compete: the movie page is the canonical landing page, with each filter linked and labelled.
- **No query-parameter pages in the index.** Sorting/filtering via `?category=`, `?sort=`, `?page=` should carry `noindex,follow` and canonical to the clean URL. Paginated paths (`/page/2`) get self-canonical + `rel=next/prev`-style linking and are excluded from the sitemap if duplicate listings.
- **Trailing-slash convention** must match the Community app's actual routing; pick one and use it in canonical, sitemap and internal links.
- **Do not cross-canonicalize** to `angelfin.app`. The marketing site targets concepts; the Community targets specific titles. They should reference each other with normal links instead (movie pages linking to `/installation/` and the marketing FAQ; the marketing site linking to Community as it does now).

## 4. Movie page template (content requirements)

Each movie page must earn its index eligibility with genuinely unique content:

1. **Title:** `<Movie> (<Year>) Jellyfin Filter – Profanity & Scene Skipping | AngelFin Community` (keep under ~60 characters where possible; put the movie name first).
2. **Meta description:** unique, mentions whether an approved filter exists and for which categories, plus runtime/edition if relevant. Avoid templated boilerplate that is identical across thousands of pages.
3. **H1:** `<Movie> (<Year>)` — not the site name.
4. **Unique metadata block:** year, runtime, director/genre from a licensed source (see §8), with attribution.
5. **Filter availability summary:** which categories exist (language, sex/nudity, violence, etc.), which are complete vs partial vs not analyzed, how many approved revisions and editions are covered, and the last-updated date. This is the unique, useful data that a searcher cannot get elsewhere.
6. **Filter preview/timeline** (public, approved revisions only) — server-rendered fallback text listing category and count; the interactive timeline is progressive enhancement.
7. **How to use this filter:** short steps linking to the marketing `/installation/` page and the plugin repository.
8. **Provenance:** author display name (only if the author opted into public attribution), revision number, review status, and how corrections/reports work.
9. **Related links:** other movies that share the same filter categories, the same decade? Only if real data exists; otherwise link to the browse hub and the category hubs.
10. **Structured data:** `Movie` (name, year, sameAs to TMDB/IMDb, image from licensed source), `BreadcrumbList`, and `WebPage` with `dateModified`. Add `FAQPage` only if unique, visible FAQs exist on that page — do not generate synthetic FAQ blocks per movie. Avoid `AggregateRating` unless a real, first-party rating system exists.

## 5. Indexing thresholds (avoid thin and doorway pages)

The biggest risk is auto-generating thousands of near-empty pages and training Google to ignore the whole directory. Treat index eligibility as a data-driven gate:

| Condition | Index treatment |
| --- | --- |
| Zero approved (public) filter revisions | `noindex,follow`; excluded from sitemap; show as "no filter yet" only if the page has real content, otherwise 404/redirect |
| Approved revision exists but only 1–2 entries or no coverage metadata | `noindex,follow` until the filter is reviewed or coverage reaches a threshold |
| Approved revision, at least one complete category, real edition coverage, and a few descriptive fields | Eligible — include in sitemap |
| Movie is a stub with no metadata or an unreviewed TMDB import | `noindex` or do not have a page |
| TV episode pages | Do not create until episode workflows exist in the plugin |

Additional rules:

- Apply the same gate to **category hubs**: only build `/categories/{category}` once a meaningful number of indexed movie pages exist for it (e.g. ≥ 20–25), otherwise keep it out of the sitemap and noindex it.
- Re-evaluate eligibility automatically when revisions are approved, revoked or corrected. A page can move from `noindex` to `index` and vice versa.
- Never index pages that are mostly boilerplate: if two movies have identical descriptive text and only the title differs, keep them out of the index until real metadata is present.
- Use `robots` meta per page (`index,follow` only when the gate passes), plus an explicit `X-Robots-Tag` header in middleware if needed.

## 6. Rendering and performance

Current code:

- `/movies/[tmdbId]/page.tsx` is a `"use client"` component that reads data from `/api/registry/v1` after hydration.
- `/filters/[filterId]` is also client-side.
- Layout metadata is static (`AngelFin Community` + generic description).

Required changes later (all server-side, no paid infrastructure beyond the existing Neon Postgres + Next.js host):

1. Convert the movie route to a **server component** (`export default async function Page({ params })`) that fetches the Work/Edition/approved Revision data directly (Prisma or internal server fetch), and keep small interactive islands (`FilterViewer`, Save buttons, review controls) as client components.
2. Export `generateMetadata` for title, description, canonical, Open Graph/Twitter tags and `robots` (per the index gate).
3. Use Incremental Static Regeneration (ISR) or `revalidateTag`/`revalidatePath` triggered on revision approval, correction, revocation and metadata updates. At minimum, cache the page for a few minutes/hours; movie pages change slowly except when new filters land.
4. Keep the page fast: server-rendered content should not wait on client API calls; avoid shipping the full filter JSON to the client when only summary counts are needed for the SSR shell.
5. Images: if TMDB posters are shown, request appropriately sized variants, set explicit width/height, lazy-load below-the-fold images, and keep a text fallback. Only inline SVG icons where possible.
6. Provide non-JS fallbacks for key content: category counts, coverage summary, filter list, installation link and a "Sign in to save" note should be readable without JavaScript.
7. Measure with Lighthouse on the Community origin once implemented; target ≥ 90 performance on mobile with server rendering and ISR.

## 7. Dynamic XML sitemap

- Add `src/app/sitemap.xml/route.ts` or Next's `sitemap.ts` (generated on the server) that queries only **currently indexable** movie pages, category hubs, static pages and filters with substantial unique content.
- For large catalogs, split into a **sitemap index** (`/sitemap.xml`) with child sitemaps (`/sitemaps/movies-1.xml`, etc.), each ≤ 50k URLs and ≤ 50 MB uncompressed.
- Each `<url>` includes `<loc>` (canonical, absolute `https://community.angelfin.app/...`) and `<lastmod>` taken from the latest approved revision's `createdAt`/updated timestamp (date only, W3C format). Do not set `lastmod` to build time.
- Reference the sitemap from `https://community.angelfin.app/robots.txt` (`Sitemap:` line and `User-agent: *` rules). Because the Community app currently has no `robots.txt` route, add one as a Next.js route (`/robots.txt`) returning text/plain.
- Revalidate the sitemap whenever an approval/revocation changes the indexable set (tag-based revalidation or short TTL cache).
- Do not include `/drafts`, `/review`, `/account`, `/edit`, `/api` or filter pages that are canonicalized away.

## 8. Metadata licensing and copyright

- **TMDB:** the Community already uses TMDB identifiers. TMDB's API terms require attribution (typically: "This product uses the TMDB API but is not endorsed or certified by TMDB") and restrict how branding and images may be used. Serve poster/backdrop URLs per TMDB's terms (with attribution on the page/footer), do not store image binaries indefinitely outside the allowed terms, and do not imply TMDB endorsement. Consider using `sameAs` to TMDB/IMDb rather than copying long descriptions.
- **IMDb / other sources:** do not scrape or republish IMDb ratings, plot summaries or images without a licence. If IMDb IDs are used, treat them as identifiers only.
- **Synopses and reviews:** write short original descriptions, or use only licensed content with attribution. Do not copy Rotten Tomatoes/Wikipedia text. User-contributed reviews must be original and moderated; include a contributor licence/provenance note (filter metadata may carry its own licence, as the plugin README states).
- **TMDB metadata caching:** keep metadata fresh enough to satisfy TMDB's terms and to avoid stale page content.
- **Trademarks:** movie titles and studio names may be used nominatively (e.g., "*The Matrix* filter"), but avoid implying affiliation or using studio logos. Keep the existing "not affiliated" disclaimer pattern.
- **Filter document licence:** show the filter's licence/provenance if the schema carries one; for user-generated content, state the terms under which it is published.

## 9. Privacy, visibility and moderation

- Only `APPROVED` revisions with `revokedAt` null are public/indexable. `DRAFT`, `PENDING_REVIEW`, `REJECTED`, `REVOKED` and reported revisions must never be visible to crawlers or anonymous users.
- Add an explicit **public visibility setting** for filter authors and accounts: default to showing counts only; show author display names/attribution only after opt-in. Never expose emails, account IDs, device tokens (stored hashed) or private saved-filter lists.
- `Report` records and moderation notes are private; do not render them on public pages.
- Account pages, saved filters, review queues and edit screens get `noindex, nofollow` (or auth gate) and are excluded from sitemaps.
- Handle removal requests: a filter author should be able to unpublish (revoke) their revision and have the page's index status update on revalidation. Provide a contact path in the footer and a privacy note.
- Respect contributor wishes: if someone opts out of having their work surfaced on indexable pages, the page can remain for logged-in users with `noindex` or be removed.
- Prevent crawl traps: don't let faceted filter combinations create infinite crawlable URLs; keep interactive filters client-side with noindexed query strings.

## 10. Phased roadmap

**Phase 0 — Foundations (prerequisites, no SEO gain yet)**
- Server-render `/movies/[tmdbId]` shell + `generateMetadata`.
- Add `robots.txt` route and `sitemap.xml` route.
- Add canonical URLs and consistent trailing-slash handling.

**Phase 1 — Thresholded movie pages**
- Implement the index gate (§5) in a single server-side function.
- Emit `Movie`/`BreadcrumbList` JSON-LD and per-page OG data.
- Generate sitemap from indexable movies only; wire revalidation on approval.
- Verify with Search Console URL Inspection and a small sample.

**Phase 2 — Category and browse hubs**
- Only after enough indexed movie pages exist; hubs need unique intro copy, counts and real internal links.
- Internal linking module: "more movies with a language filter", "more movies from 1999".

**Phase 3 — Optional expansion**
- TV show/episode pages once plugin support exists.
- Saved/public collections only if user-curated and substantive.
- IndexNow/ping for faster updates if useful.

**Guardrails throughout:** never mass-publish empty pages, never auto-generate review/FAQ copy, keep page quality above the index threshold, monitor Search Console "Crawled – currently not indexed" and "Thin content" signals, and be ready to roll back index eligibility to a tighter gate if quality signals are poor.

## 11. Measurement

- Google Search Console and Bing Webmaster Tools for the `community.angelfin.app` property: submitted vs indexed counts, impressions/CTR by page and query, Core Web Vitals.
- Track server-side: number of index-eligible pages, approval-to-index latency, and orphan pages (no internal links).
- A/B the index threshold upward if indexed pages show low impressions/clicks over 4–8 weeks.

## 12. Out of scope for the marketing-site task

- No changes to `angelfin-community` were made. Implementation requires a separate change set and review in that repository.
- No TMDB/IMDb metadata is currently rendered on the marketing site, so no attribution obligations were added there.
- The marketing site already links to `https://community.angelfin.app/` from the header, hero product card, pricing/community sections and footer.
