# BEL – Bureau d'Études Legavre

Website of BEL, a civil engineering office in Theix-Noyalo (Morbihan).

> **Migration in progress on this branch.** The site is moving from Nuxt 3 to a static Astro build ([ADR 0004](docs/adr/0004-build-the-site-as-static-html-with-astro.md), [plan](docs/static-migration-plan.md)). The Nuxt sources stay in `legacy/nuxt/` as the porting reference and are removed page by page; they are not built. Production still runs the Nuxt version from `main`.

## Stack

- [Astro](https://docs.astro.build) in static output: every page is HTML built at deploy time, with no framework runtime in the browser.
- [Tailwind CSS 4](https://tailwindcss.com/docs) through `@tailwindcss/vite`, configured in CSS: design tokens in `src/styles/theme.css` (`@theme`), element defaults in `@layer base`, class helpers as `@utility`. No Sass.
- Visual rules in [ADR 0006](docs/adr/0006-use-one-type-scale-and-gold-as-an-accent.md): one type scale and the shared `button`, `field` and `icon-frame` classes in `src/styles/utilities.css`. `tests/contrast.test.js` checks the colour tokens against WCAG AA.
- Content from Contentful at build time; framework-free helpers in `src/lib/`.
- Hosting on Vercel (`@astrojs/vercel`), Yarn 4.

## Development

The build reads Contentful with two secrets, from `.env` locally and from the Vercel project settings in deployment:

```bash
CONTENTFUL_SPACE_ID=...
CONTENTFUL_ACCESS_TOKEN=...   # Content Delivery API token
```

The contact form posts to EmailJS with three public keys, inlined into `/contact` at build time: `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` and `VITE_EMAILJS_PUBLIC_KEY`. Without them the form shows its error alert.

Pages read content through `src/lib/siteContent.js` (`getProjects`, `getArticles`, `getBlogPosts`): each collection is fetched once per build, and a failed request stops the build.

```bash
yarn install
yarn dev        # http://localhost:3000
yarn build      # static output in .vercel/output/static
yarn preview    # serve the build locally
```

## Contentful quota

Photos and videos are served by Contentful, whose free plan stops at 50 GB of downloads a month. Usage grows with the size of the stored photo, even though pages request small renditions: in December 2026 the 30 heaviest files were all 6-13 MB photos, 94 GB out of 125. Shrink new photos with `scripts/optimize-contentful-assets.mjs`. Videos play from their Contentful original.

## Tests

Unit tests use the Node.js built-in test runner (see [ADR 0002](docs/adr/0002-use-node-test-runner-for-unit-tests.md)):

```bash
yarn test
```

Three checks guard the [static migration](docs/static-migration-plan.md):

```bash
# Brotli weight of every built page against the budgets; exits 1 when one is over
yarn budget .vercel/output/static
# Same status, redirects, head tags, h1, JSON-LD and links on two deployments
yarn parity https://reference.example https://candidate.example
# Lighthouse 100 in all four categories, mobile and desktop, median of 3 runs per page; exits 1 below 100.
# Lighthouse is not a dependency: point LIGHTHOUSE_BIN at an installed CLI (and CHROME_PATH at Chrome).
LIGHTHOUSE_BIN=$(which lighthouse) yarn lighthouse http://localhost:4321
```

Reference numbers are in [docs/perf-baseline.md](docs/perf-baseline.md).

## SEO

What follows describes the Nuxt version in production; files under `legacy/nuxt/` move to Astro in phases 3–6 of the migration plan.

- Per-page `<title>`, description, canonical and Open Graph tags are set with `usePageSeo()` (`legacy/nuxt/composables/seo.js`).
- JSON-LD structured data is built by pure functions in `src/lib/seo.js` and injected with `useJsonLd()`: organization on every page, breadcrumb and project data on `/realisations` and `/realisation/[slug]`.
- Project URLs come from `formatSlug` (`src/lib/slug.js`): accents folded, one hyphen between words. URLs indexed before that change redirect permanently (301) through `src/lib/legacyProjectSlugs.js`, loaded into `routeRules`; old `/realisations?tab=` values are mapped there too (`LEGACY_TAB_SLUGS`). Renaming a project in Contentful changes its URL, so add its old slug there.
- Trade pages live at `/expertises/[slug]` (urban development, road programmes, housing estates, public facilities). Their copy is in `EXPERTISES` (`src/lib/content.js`); each lists the Contentful projects whose category matches its `tag`. Edit the copy there, not in the page.
- `/sitemap.xml` is built from Contentful projects (`legacy/nuxt/server/routes/sitemap.xml.ts`). It is listed in `nitro.prerender.routes` so the build writes it as a static file; rebuild the site after publishing projects. It also lists the blog articles. `public/robots.txt` points to it and explicitly allows AI search crawlers.
- `public/llms.txt` summarizes the company and its key pages for AI answer engines.
- After a production deploy, run `yarn indexnow` to submit every sitemap URL to IndexNow (Bing, Yandex…). The key file is `public/dc80a09df0f831bf821e57795aea7cb3.txt`.

## Blog published from Yony

Articles written in Yony go straight into Contentful through Yony's Contentful connection, then a build puts them online at `/blog/[slug]`. See [ADR 0005](docs/adr/0005-publish-blog-articles-to-contentful-from-yony-natively.md). The site has no server function.

- Yony writes a `blogPost` entry: `title`, `slug`, `metaTitle`, `metaDescription`, `publishedAt`, `cover` (an asset it uploads), `body` (Markdown) and `jsonLd` (one `@graph` object). Unpublishing or deleting in Yony does the same to the entry.
- The build renders the Markdown with `marked` (no client code) and reads the author and update date from the JSON-LD's `BlogPosting` node (`src/lib/blogPost.js`). The cover is served as a 16:9 AVIF/WebP rendition and preloaded; its 1200 × 630 JPEG rendition is the `og:image`. The page is `og:type` article with `article:*` times, and the JSON-LD publisher points at the site's Organization node.
- `/blog` lists each article with its cover (when it has one) and the first paragraph of its body, cut to two lines. Articles far from the screen are not rendered (`content-visibility`), so a long list scrolls like a short one. `publishedAt` is only displayed: an article with a future date is online as soon as it is built.
- While no article exists, `/blog` is `noindex, follow` and left out of the sitemap.
- A Contentful webhook calls the Vercel deploy hook on every publish, unpublish and delete, so any change (articles, projects, press) is online after one build (about 1 to 2 minutes).
- The Vercel project still uses the Nuxt names `VITE_CONTENTFUL_SPACE_ID` and `VITE_CONTENTFUL_ACCESS_TOKEN`; `src/lib/legacyEnv.js` maps them to the current names when those are unset. Delete it once the project owner renames them.

Setup, once:

1. Create a Contentful management token (Settings → CMA tokens), then create the content type:
   ```bash
   CONTENTFUL_SPACE_ID=… CONTENTFUL_MANAGEMENT_TOKEN=… node scripts/create-blog-content-type.mjs
   ```
2. In Vercel, create a deploy hook on the production branch (Settings → Git → Deploy Hooks).
3. In Contentful, Settings → Webhooks → Add webhook: method `POST`, URL the deploy hook, triggers **Entry** and **Asset** on Publish, Unpublish and Delete. No payload is needed.
4. In Yony, create the site with the address `https://www.be-legavre.com` (without it Yony leaves out the JSON-LD publisher and breadcrumb), choose **Contentful** on the CMS page, pick the `blogPost` content type and check that every field is mapped, with the article path `/blog/{slug}`. Leave « Lien de mise en ligne » empty: the Contentful webhook already builds. Give each article a cover image.

# bel
