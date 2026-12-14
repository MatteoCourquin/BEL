# 4. Build the site as static HTML with Astro

Date: 2026-12-14

## Status

Proposed

## Context

The site is a brochure for a civil engineering office: around 46 pages whose content comes from Contentful (projects, press articles) and Yony (blog posts, see [ADR 0003](0003-receive-yony-articles-in-contentful-through-a-webhook.md)). Content changes only when someone publishes; nothing is personalised per visitor.

It runs on Nuxt 3.8 with every page prerendered at build. Only `POST /api/yony-webhook` runs as a function. Even so, each page ships a full Vue application that re-renders the prerendered HTML in the browser. Measured on the `feat/seo-content` build on 2026-12-14:

- 65 kB to 91 kB of JavaScript per page (Brotli), 61 kB of it being the Vue, router and Nuxt entry chunk.
- The same 37.6 kB `__NUXT_DATA__` payload in every page: the full text of every project, article and blog post, because `app.vue` loads all three collections for every route.
- 257 open Dependabot alerts on `main` (8 critical, 114 high), almost all from transitive dependencies pinned by the Nuxt 3.8 toolchain. Several `nuxt` alerts have no fix in Nuxt 3.

The browser-side behaviour is small: scroll reveal, a mobile menu, page transitions, a figures counter, a projects filter, a photo lightbox, a press carousel and a contact form.

The detailed plan, budgets and phases are in [docs/static-migration-plan.md](../static-migration-plan.md).

## Decision

We will rebuild the site with Astro in static output mode. Pages render to HTML at build time and ship no framework runtime; each interactive behaviour becomes a small vanilla `<script>` loaded only by the pages that use it. The Yony webhook stays the single serverless function, through the `@astrojs/vercel` adapter, and triggers a Vercel deploy hook so a new article is built into static HTML.

Styles move to Tailwind 4 with its CSS-first configuration (`@theme` in CSS, `@tailwindcss/vite`), and the SCSS files become plain CSS, since Tailwind 4 does not support Sass.

URLs, redirects, metadata, JSON-LD, the sitemap and the Contentful content model stay the same. Framework-free modules (`utils/seo.js`, `utils/content.js`, `utils/image.js`, `utils/legacyProjectSlugs.js`, `server/utils/*`) and their node:test suites are kept as they are.

## Options considered

### Option A — Astro, static output (chosen)
- Pros: zero JavaScript by default, per-page scripts bundled and deduplicated; component templates close to the current Vue templates, so the port is mostly mechanical; built-in support for Tailwind, Sass, redirects, `getStaticPaths` and a single on-demand endpoint on Vercel; a much smaller dependency tree than Nuxt.
- Cons: a full port of about 4,000 lines; a build-time framework still needs upgrades, though nothing of it runs in the visitor's browser.

### Option B — Hand-written Node build script, no framework
- Pros: no framework dependency at all; full control over every byte.
- Cons: we would rewrite what a static site generator already provides: templating with escaping, per-page asset bundling and hashing, a dev server with reload, redirects, the webhook function packaging. More code to own for the same HTML output, and harder for another developer to pick up.

### Option C — Eleventy
- Pros: mature, minimal static site generator with no client runtime.
- Cons: templates in Nunjucks or Liquid, further from the current Vue templates; no component-scoped script bundling, so asset handling must be wired by hand; the webhook function needs a separate Vercel setup.

### Option D — Stay on Nuxt and upgrade to the latest 3.x
- Pros: smallest change; keeps the current code and team knowledge.
- Cons: the visitor still downloads and runs the Vue application on every page; some security alerts are fixed only in Nuxt 4, so a second migration follows; the duplicated payload needs a separate fix.

## Consequences

### Positive
- JavaScript per page drops from 65–91 kB to a budget of 15 kB at most (20 kB on `/contact`), enforced by a build check.
- The 37.6 kB duplicated data payload disappears: each page holds only the content it shows.
- The production dependency tree loses Vue, Nuxt, Nitro, Swiper and their transitive packages, which removes most of the open Dependabot alerts.
- Building the site makes 3 Contentful requests in total, instead of 3 per page.
- Sass, PostCSS and Autoprefixer leave the toolchain: Tailwind 4 handles imports, prefixes and nesting.

### Negative
- A new Yony article appears after a build, about 1–2 minutes after publishing, instead of on the first request.
- Page transitions rely on cross-document View Transitions; browsers without them change pages without animation.
- The press carousel loses Swiper and must be rebuilt in vanilla JavaScript.
- Until the cutover, two stacks coexist: fixes made on `main` must also be ported to the migration branch.
- Tailwind 4 sets the browser floor at Safari 16.4, Chrome 111 and Firefox 128; older browsers get degraded styles.
- Tailwind 4 renames some utilities (important modifier as a suffix, shadow, radius and outline scales): every ported page is compared with production.

### Neutral
- Hosting stays on Vercel, with the framework preset switched from Nuxt to Astro.
- The decision in ADR 0003 (articles stored in Contentful) is unchanged; only the route that receives the webhook moves.

## References
- [docs/static-migration-plan.md](../static-migration-plan.md)
- [ADR 0003 — Receive Yony articles in Contentful through a webhook](0003-receive-yony-articles-in-contentful-through-a-webhook.md)
- https://docs.astro.build/en/guides/on-demand-rendering/
- https://developer.chrome.com/docs/web-platform/view-transitions/cross-document
- https://tailwindcss.com/docs/upgrade-guide
