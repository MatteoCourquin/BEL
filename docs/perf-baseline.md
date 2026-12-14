# Performance and SEO baseline before the static migration

Phase 0 of [docs/static-migration-plan.md](static-migration-plan.md). Every number below is the reference the Astro build is compared against.

## Reference deployment

- Branch `feat/seo-content` at `f9e5838` (Nuxt 3.8.1, Vue 3.5.47), Vercel preview `https://bel-803u0yepj-matteocourquins-projects.vercel.app`.
- Production (`https://www.be-legavre.com`) still serves `main`, which predates the SEO work (other titles, old project slugs). It is **not** the parity reference: the migration must reproduce the branch, not `main`.

## SEO parity

`yarn parity <reference> <candidate>` fetches every path of the reference sitemap plus every legacy project slug from both deployments, and compares status, redirect target, title, description, robots, canonical, `og:*`, h1, JSON-LD and internal links.

| Run | Result |
|---|---|
| Branch preview against itself | 76/76 paths match (46 sitemap URLs, 30 legacy redirects) |
| Production against itself | 70/70 paths match (40 sitemap URLs, 30 legacy redirects) |
| Production against the branch preview | 0/70 match, as expected: the branch changed titles, descriptions, JSON-LD and moved projects to readable slugs (old ones answer 301) |

The migration is done when the Astro preview matches the reference preview on all 76 paths.

## Page weight (Brotli, `yarn budget .output/public`, 2026-12-14)

| Page | Pages | HTML kB | JS kB | Scripts |
|---|---|---|---|---|
| `/presse` | 1 | 26.7 | 91.3 | 6 |
| `/` | 1 | 30.2 | 81.6 | 10 |
| `/realisation/*` | 35 | 24.3–24.4 | 72.4 | 8 |
| `/contact` | 1 | 23.7 | 70.1 | 5 |
| `/expertises/*` | 4 | 24.3–24.8 | 69.2 | 6 |
| `/equipe` | 1 | 24.5 | 67.2 | 4 |
| `/realisations` | 1 | 25.8 | 66.8 | 4 |
| `/mentions-legales` | 1 | 23.3 | 65.2 | 3 |
| `/blog` | 1 | 22.8 | 65.1 | 5 |

0/46 pages meet the target budgets (HTML ≤ 25 kB, JS ≤ 15 kB, `/contact` JS ≤ 20 kB). The 61 kB entry chunk (Vue, router, Nuxt) is in every page, and so is the same 37.6 kB raw `__NUXT_DATA__` payload holding every project, article and blog post.

## Lab timings (partial)

Home page of the branch preview, desktop, no throttling, browser pane hidden (so paint metrics were not reported): TTFB 51 ms, DOM interactive 945 ms, load 1,424 ms, 11 JavaScript files (~107 kB transferred), fonts 57 kB, images 36 kB, no long task.

These are not comparable field or mobile numbers. PageSpeed Insights could not be used: the shared keyless quota was exhausted.

## Still to record (needs your accounts)

1. **WebPageTest**: 3 runs each of `/`, `/realisations`, one `/realisation/*` and `/contact` on the reference preview, profile "Moto G Power, 4G", first view. Record LCP, CLS, TBT, Speed Index and the filmstrip link.
2. **CrUX**: p75 LCP, INP and CLS for `www.be-legavre.com` from PageSpeed Insights or the CrUX API (may report no data for a low-traffic site; then use Vercel Speed Insights).
3. **Search Console**: export of pages with impressions over the last 3 months, to confirm each one is in the 76 parity paths.
4. **Visitor browsers**: share of visits below Safari 16.4, Chrome 111 or Firefox 128 (Tailwind 4 floor), from Vercel Analytics or any analytics in place.

## Dependencies

257 open Dependabot alerts on `main` (8 critical, 114 high, 105 medium, 30 low); 251 still apply to the branch lockfile.
