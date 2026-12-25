# Migration plan: Nuxt 3 to a static Astro build

Status: proposed; trade-offs agreed on 2026-12-14 (see "Decisions taken"), implementation not started. Decision record: [ADR 0004](adr/0004-build-the-site-as-static-html-with-astro.md).

## Why

Every page of the site is already prerendered HTML, yet each one ships a full Vue application to re-run in the browser. Measured on the `feat/seo-content` build (2026-12-14, Brotli sizes):

| Page | HTML | JavaScript | Files |
|---|---|---|---|
| `/` | 30.2 kB | 81.6 kB | 10 |
| `/realisations` | 25.8 kB | 66.8 kB | 4 |
| `/presse` | 26.7 kB | 91.3 kB | 6 |
| `/contact` | 23.7 kB | 70.1 kB | 5 |
| `/realisation/<slug>` | 24.4 kB | 72.4 kB | 8 |

- 61 kB of every page's JavaScript is the Vue + router + Nuxt entry chunk.
- Every page embeds the same 37.6 kB (raw) `__NUXT_DATA__` payload: the full text of every project, article and blog post, because `app.vue` loads all three Contentful collections for every route.
- The 2023 Nuxt 3.8 toolchain pins most of the 257 open Dependabot alerts on `main`.

The content changes only when someone publishes in Contentful or Yony. Nothing on a page needs a client-side framework: the interactive parts are eight small behaviours (listed in phase 5).

## Target

- **Astro, static output.** Pages render to HTML at build time and ship no JavaScript unless a page has a `<script>`. Astro is a build tool here, not a runtime: the visitor receives HTML, CSS and a few kilobytes of vanilla JS.
- **No serverless function** (since ADR 0005): Yony publishes into Contentful and a Contentful webhook calls the Vercel deploy hook. The first version kept one function, `POST /api/yony-webhook` (ADR 0003); the `@astrojs/vercel` adapter stays for the 301 redirects.
- **Rebuild on publish**: the webhook calls a Vercel deploy hook after writing to Contentful; a Contentful webhook calls the same hook for edits made in Contentful.
- **Tailwind 4, plain CSS**: Tailwind moves from 3 to 4 with its CSS-first setup; the SCSS files become plain CSS (see phase 1).
- **Unchanged**: URLs, legacy redirects, titles, meta, canonical, JSON-LD, sitemap, `robots.txt`, `llms.txt`, IndexNow, design tokens (colours, spacing, radii, fonts), Contentful content model, Vercel hosting.

### Decisions taken (2026-12-14)

1. Browsers without cross-document View Transitions change pages without animation: accepted.
2. A new Yony article may take 1–2 minutes to appear, the time of a build: accepted.
3. Tailwind is upgraded to version 4 during the migration, following its current conventions.
4. The separate Nuxt upgrade task is dropped: this migration replaces it.

### Budgets (checked in CI)

| Metric | Budget |
|---|---|
| JavaScript per page (Brotli) | ≤ 15 kB; `/contact` ≤ 20 kB |
| HTML per page (Brotli) | ≤ 25 kB |
| LCP, WebPageTest mid-range Android on 4G | ≤ 2.0 s |
| CLS | ≤ 0.05 |
| Total Blocking Time | ≤ 50 ms |

## What is reused as is

These modules have no framework import and move to `src/lib/` unchanged, with their tests:

- `utils/seo.js` (slugs, paths, JSON-LD graphs, sitemap XML, IndexNow payload)
- `utils/content.js` (FAQ, expertises copy), `utils/image.js` (Contentful image URLs, srcset, ratios, average colour, video URL)
- `utils/legacyProjectSlugs.js`, `utils/pageTransition.js`, `composables/slug.js`, `composables/formatDate.js`
- `server/utils/yonyWebhook.js`, `server/utils/contentfulManagement.js`
- `tests/*.test.js` (node:test, ADR 0002)

## Phases

Each phase ends with a commit on `feat/static-migration` and a Vercel preview. Production stays on Nuxt until phase 8.

### Phase 0: baseline and guardrails (before any port)

1. Record the baseline: WebPageTest runs (3 runs, mid-range Android, 4G) on `/`, `/realisations`, one project page and `/contact` of production; CrUX field data for `www.be-legavre.com` if available; Search Console export of pages with impressions (last 3 months).
2. Write `scripts/parity.mjs`: for every URL in a sitemap, fetch it from two base URLs and compare status code, redirects, `<title>`, meta description, canonical, `og:*`, `<h1>`, JSON-LD (parsed, key by key), and internal links. Run it on production against itself to prove it is green.
3. Write `scripts/budget.mjs`: read the build output and fail when a page exceeds the budgets above.

Done when: baseline numbers are saved in `docs/perf-baseline.md` and both scripts run.

Progress (2026-12-14): both scripts written and tested (`yarn parity`, `yarn budget`). The parity reference is the `feat/seo-content` preview, not production, which still serves `main`. Build weights and partial lab timings are recorded; WebPageTest, CrUX, Search Console and visitor-browser figures are still to collect (see the baseline document).

### Phase 1: scaffold

1. Add Astro and `@astrojs/vercel`; keep Yarn 4.
2. Move reusable modules (list above) to `src/lib/`, update imports, keep tests green.
3. Remove Nuxt, Vue, `@nuxt/devtools`, `vue-router`, Swiper, `@number-flow/vue`, Sass, `sass-loader`, PostCSS and Autoprefixer once nothing imports them.

Styles, Tailwind 3 to 4:

1. Install `tailwindcss` 4 with `@tailwindcss/vite` (the Vite plugin, not PostCSS). Tailwind 4 handles imports, vendor prefixes and nesting itself, so PostCSS and Autoprefixer go.
2. Replace `tailwind.config.js` with a CSS-first setup in `src/styles/global.css`: `@import "tailwindcss";` then `@theme` for the tokens (`--color-gold`, `--color-gold-dark`, `--color-black`, `--color-gray`, `--radius-small`, `--radius-medium`, `--spacing-x-default`, `--spacing-y-default`, `--max-width-default` and the `screen-header` sizes). Content detection is automatic: no `content` list.
3. Tailwind 4 does not support Sass. Convert the 483 lines of SCSS to plain CSS: `$variables` to the `@theme` custom properties, the one mixin to a custom utility (`@utility`), `@import` to CSS `@import`, nesting kept as native CSS nesting. Component styles that need theme values use `@reference "../styles/global.css";`.
4. Apply the v4 renames on the ported templates: important modifier as a suffix (`text-sm!`, 60 occurrences of the `!text-sm` prefix form), `shadow-sm` → `shadow-xs`, `rounded-sm` → `rounded-xs`, `outline-none` → `outline-hidden`, explicit border and ring colours (v4 defaults to `currentColor` and a 1 px ring). Run the official `@tailwindcss/upgrade` tool on a copy first, then review its diff by hand.
5. Tailwind 4 applies `hover:` only on devices that can hover: check that no touch interaction relied on a tap-triggered hover.
6. Browser floor becomes Safari 16.4, Chrome 111 and Firefox 128 (Tailwind 4 requirement), which also covers the `1lh` unit already used.

Done when: `yarn build` produces an empty static site with the global stylesheet, `yarn test` passes, and a token page renders every colour, spacing and radius identical to production.

Progress (2026-12-15): done with Astro 7.5, `@astrojs/vercel` 12 and Tailwind 4.3.

- The Nuxt sources moved to `legacy/nuxt/` as the porting reference; they are not built and leave page by page in phase 4.
- The build writes to `.vercel/output/static`: run `yarn budget .vercel/output/static`. The placeholder page ships 0 kB of JavaScript and one 7.4 kB (Brotli) stylesheet.
- The placeholder `/` (noindex) renders the tokens. Computed styles compared with the reference preview at 1024 px: headings, fonts, weights, colours, radii, spacing, max width and screen height are identical. One gap was found and fixed: Tailwind 4 has a different default `font-sans` stack, so the Tailwind 3 stack is set in `@theme`.
- Styles keep Tailwind 3's priority order under Tailwind 4's cascade layers: element defaults in `@layer base`, shared motion in `@layer components`, class helpers as `@utility`.
- The Vue page-transition classes were not carried over; phase 5 replaces them with View Transitions.
- Utilities to rename while porting templates: `rounded` → `rounded-sm` (36), `shadow` → `shadow-sm` (7), `blur` → `blur-sm` (2), `flex-grow` → `grow` (1), and the 60 `!` prefixes to suffixes.
- `vercel.json` sets the Astro framework preset. Redirects and cache headers are not active on this branch until phase 6.

### Phase 2: data layer

1. `src/lib/contentful.js`: `getProjects()`, `getArticles()`, `getBlogPosts()`, ported from `app.vue` (rich text to HTML, slugs, photo ratios, average colour). Cached per build, so 46 pages trigger 3 Contentful requests, not 138.
2. Each page imports only the data it renders: no shared payload.

Done when: unit tests cover the rich-text formatting and run without network.

Progress (2026-12-15): done.

- `src/lib/contentful.js` holds the pure mappers and `createContentStore()`, which runs each query once per build. `src/lib/siteContent.js` is the build's instance.
- Checked against the data the reference preview serialises in its pages: 35 projects in the same order with the same slugs, plus their titles, descriptions, short descriptions, 104 photos, colours and videos; 16 press articles. All identical, except 2 rich-text blocks whose `&` or `<` are now HTML-escaped (same rendering, and Contentful text can no longer inject markup).
- Unlike the Nuxt app, a failed query stops the build instead of deploying pages without content. Exception: an unknown `blogPost` content type returns no posts, because that type is not created in Contentful yet (ADR 0003, `scripts/create-blog-content-type.mjs`).
- Credentials are `astro:env` secrets named `CONTENTFUL_SPACE_ID` and `CONTENTFUL_ACCESS_TOKEN`. With `import.meta.env.VITE_*`, Vite wrote the token into a generated server chunk; now it appears in no build output. The local `.env` keys were renamed. **Vercel needs the same two variables before this branch can build there** (phase 6).

### Phase 3: layout and SEO

1. `BaseLayout.astro`: `<head>` (title, meta, canonical, `og:*`, JSON-LD props), font preloads, Contentful preconnect, favicon set, Header, Footer.
2. Header renders the active link and its dot server-side, from the current path.
3. `404.astro` from `error.vue`.

Done when: `/mentions-legales` passes the parity script against production.

Progress (2026-12-15): done.

- `src/layouts/BaseLayout.astro` holds the `<head>`, the organisation JSON-LD and the site chrome. Pages pass `title`, `description`, `path` and extra `jsonLd` graphs. Components: `Header`, `Footer`, `Logo`.
- The active dot is a child of the active link, placed at build time by `activeDotPath()` in `src/lib/navigation.js`: no measuring, no layout shift, no JavaScript.
- Until phase 5 the mobile menu panel stays closed and `inert`, so its hidden links are out of the tab order.
- `404.astro` keeps the 10-second redirect home, with a small inline script, and is `noindex`.
- Production does not have `/mentions-legales` yet (404), so it was checked against the `feat/seo-content` reference preview instead. All 12 compared fields match: title, description, robots, canonical, `og:*`, h1, JSON-LD and internal links. Both pages ship 0 kB of JavaScript.

### Phase 4: pages

Port in this order, each checked with the parity script:

1. `/mentions-legales`, `/equipe`, `/contact` (markup only)
2. `/` (sections, FAQ JSON-LD, figures)
3. `/realisations` (every project in the HTML, filter in phase 5)
4. `/realisation/[projet]` (`getStaticPaths`, video poster preload, related projects)
5. `/expertises/[metier]`, `/presse`, `/blog`, `/blog/[slug]`
6. `/sitemap.xml` as a prerendered endpoint using `sitemapXml()`

Done when: parity is green on every sitemap URL and on every legacy redirect.

Progress (2026-12-15): done, except the 30 legacy redirects, which belong to phase 6.

- **Parity:** all 46 sitemap URLs match the reference preview (`scripts/parity.mjs`, run against the build served with clean URLs), JSON-LD included. `/sitemap.xml` is byte-identical. The only failures are the 30 legacy `/realisation/*` 301s, which phase 6 adds to `vercel.json`.
- **Budget:** 46/46 pages within budget. No page loads an external script, and the largest HTML is the home page at 12.9 kB Brotli.
- **Layout:** compared by measuring headings, images and page height at 1024 px and 375 px against the reference. The pages match within 2 px, except:
  - the home figures row, 24 px shorter: the vertical padding of the reference's NumberFlow counter;
  - `/presse`, whose stacked cards come in phase 5;
  - `/mentions-legales`, 8 px taller (phase 3).
- **Built without JavaScript** instead of waiting for phase 5:
  - the home FAQ is native `<details>`, which animates where `::details-content` is supported;
  - the "scroll" badges are in-page anchors (`scroll-margin-top` keeps targets clear of the header);
  - the team bios toggle with a 6-line script;
  - the home project slider arrows use a 10-line script.
- **Still for phase 5:** the projects filter (tabs are `aria-pressed` buttons, rows carry `data-tag`), the press carousel and article switch (every article is in the HTML, the first one shows), the project video autoplay and its poster fallback, the gallery lightbox (`data-gallery-index`), the figures counter (`data-figure`), the contact form (the hidden error and thank-you states are in the markup), and the mobile menu. The Nuxt project page held its gallery images until the `load` event so the video poster won the bandwidth; the static page relies on `loading="lazy"` and `fetchpriority="low"` instead. Check the video pages' LCP in phase 7.
- **Data:** projects now carry `updatedAt` for the sitemap's `lastmod`. `sitemapEntries()` in `src/lib/seo.js` lists the pages. In Tailwind 4, utilities beat the `h1`–`h4` helpers, so the `text-3xl` that Tailwind 3 ignored on the year headings was removed.

### Phase 5: interactions in vanilla JavaScript

Each behaviour is a `<script>` in the component that needs it; Astro bundles and deduplicates them, and a page without the component loads nothing.

| Behaviour | Today | Replacement |
|---|---|---|
| Scroll reveal | `plugins/reveal.client.js` | Same IntersectionObserver code, as is |
| Mobile menu | `Header.vue` | `<button aria-expanded>` + a class toggle |
| Page transitions | Vue `<Transition>` + middleware | Cross-document View Transitions (`@view-transition { navigation: auto }`); `pagereveal` picks the direction with `pageTransitionName()`; reduced motion keeps the fade |
| Figures counter | `@number-flow/vue` | `requestAnimationFrame` count-up with `Intl.NumberFormat`, tabular numbers |
| Projects filter | `Tabs.vue` + `?tab=` | Script reads `?tab=`, hides cards by `data-tag`, updates the URL with `history.replaceState` |
| Lightbox | `ProjectLightbox.vue` (387 lines) | Native `<dialog>`: Escape and focus return for free, arrow keys and swipe added |
| Press carousel | Swiper `EffectCards` | Stacked cards with CSS transforms and the existing prev/next controls; drag-to-swipe with Pointer Events |
| Contact form | `@emailjs/browser` | `fetch` to the EmailJS REST endpoint, loaded on `/contact` only |

Done when: each behaviour works with keyboard and touch, respects `prefers-reduced-motion`, and the budget script passes.

Progress (2026-12-15): done.

- **Tests:** 78/78, with new pure helpers for the count-up (`src/lib/countUp.js`), the projects filter (`src/lib/projectFilter.js`), the lightbox and press carousel paging (`src/lib/lightbox.js`) and the contact form (`src/lib/contactForm.js`).
- **Budget:** 46/46 pages within budget. The largest external script is on `/presse` (1.4 kB Brotli, carousel plus lightbox); `/contact` loads 0.7 kB. Smaller scripts are inlined.
- **Checked in the browser:** menu open, Escape and focus return at 375 px; `?tab=` filter, tab clicks and URL update; lightbox opening, arrow keys and swipe; press arrows, drag, Enter on the front card and "Tous les articles"; contact errors, focus on the first invalid field and the thank-you state (with `fetch` stubbed, nothing sent); a `page-forward` View Transition from `/` to `/equipe`.
- **Reduced motion:** read from the code, not emulated: reveal, count-up and video autoplay are skipped, page transitions, the lightbox and the press cards fall back to a fade.
- **EmailJS:** the page keeps the Nuxt build variables `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` and `VITE_EMAILJS_PUBLIC_KEY`, so the Vercel project needs no new values. They are public keys inlined at build time. A real send is still to test on the preview (phase 6).
- **Shared:** the 404 page and the contact thank-you state use one home countdown (`src/scripts/homeCountdown.js`).

### Phase 6: server, redirects, caching

1. `src/pages/api/yony-webhook.ts` from the Nitro route, same contract and tests; after a successful write it calls the deploy hook (`VERCEL_DEPLOY_HOOK_URL`).
2. Legacy project redirects as permanent redirects from `legacyProjectRedirects()` (Astro `redirects`, emitted as Vercel redirects).
3. Cache headers from `routeRules` moved to `vercel.json` `headers`.
4. Vercel project: framework preset Astro; env vars `CONTENTFUL_*`, `YONY_WEBHOOK_SECRET`, `CONTENTFUL_MANAGEMENT_TOKEN`, `VERCEL_DEPLOY_HOOK_URL`, `VITE_EMAILJS_*` (already set for Nuxt).

Done when: a signed test webhook on the preview creates the entry and triggers a build; an unsigned one gets `401`.

Progress (2026-12-15): code done; the preview test waits for the Vercel settings.

- **Webhook:** `src/pages/api/yony-webhook.js` is the only route with `prerender = false`. The event handling moved to `applyYonyPublication()` in `src/lib/yonyWebhook.js`, tested with a fake Contentful client, and each change ends with `triggerDeployHook()`. An unsigned call to the dev server answers `401`.
- **Secrets:** the webhook reads `YONY_WEBHOOK_SECRET`, `CONTENTFUL_MANAGEMENT_TOKEN` and `VERCEL_DEPLOY_HOOK_URL` from the function environment at request time; with no secret every call is refused. The Nuxt names (`NUXT_YONY_WEBHOOK_SECRET`, `NUXT_CONTENTFUL_MANAGEMENT_TOKEN`, `VITE_CONTENTFUL_*`) must be copied to the new names in Vercel. `scripts/create-blog-content-type.mjs` now reads `CONTENTFUL_SPACE_ID`.
- **Redirects:** `legacyProjectRedirects()` now returns Astro's `{ status, destination }` and feeds `redirects` in `astro.config.mjs`. The adapter writes the 30 permanent redirects into `.vercel/output/config.json`. Parity against the reference preview: 76/76 paths, redirects included (the scratch server applies the build's redirect routes).
- **Cache:** `vercel.json` sets the same `Cache-Control` as the Nuxt `routeRules` for `/fonts`, `/images`, `/icons`, `/circles` and `/favicon`. The adapter already marks `/_astro/*` immutable.
- **Yony:** « Lien de mise en ligne » should stay empty, or each publish builds twice.
- **To do on the preview:** set the Vercel variables and the deploy hook, then send a signed test webhook and an unsigned one. Also test a real EmailJS send (phase 5).
- **First preview failed:** nobody on this side can open the Vercel project, which still holds the Nuxt variable names, so the build stopped on the missing `CONTENTFUL_SPACE_ID` (reproduced locally: `EnvInvalidVariables`). `src/lib/legacyEnv.js` now maps the Nuxt names to the current ones, at build time in `astro.config.mjs` and at request time in the webhook. A build with only the Nuxt names passes.

### Phase 7: verification

1. `yarn test`, parity script (every URL and redirect), budget script: all green.
2. Browser pass on Chrome, Safari (macOS and iOS) and Firefox: every page, every interaction, keyboard only, reduced motion.
3. WebPageTest on the preview with the phase 0 settings; results added to `docs/perf-baseline.md`.
4. Rich Results Test on `/`, one project page, one expertise page.
5. Dependabot count on the branch with the same check as phase 0.

Progress (2026-12-15): local checks done; the WebPageTest runs and the Rich Results Test wait for a working Vercel preview.

- **Scripts:** `yarn test` 85/85, parity 76/76 paths (redirects included) against the reference preview, budget 46/46 pages.
- **Chromium, keyboard only:** all 46 pages load (the Lighthouse best-practices audit, at 100 on every page, also reports no console error). Mobile menu (Enter, Tab into the links, Escape returns focus), projects filter (Enter and Space, `?tab=` kept in sync), project lightbox (arrows wrap, focus stays in the dialog, Escape returns focus to the photo) and contact form (errors shown, focus on the first invalid field) work.
- **Bug found and fixed on `/presse`:** after an arrow key, focus stayed on the previous card, now `inert`, so Enter opened the wrong article and closing the lightbox could not return focus. `show()` now moves focus to the new front card when a card had it. Touch and the arrow buttons were not affected.
- **Improved on `/contact`:** each field with an error now points to its shown message with `aria-describedby`, which the Nuxt form did not do. A hidden message is never referenced, since screen readers would still read it.
- **iOS Safari (simulator, iOS 27.2):** navigation, menu, filter, lightbox tap and swipe, press swipe and tap, contact fields (no zoom on focus) work. Seen but already in Nuxt: the menu panel is `h-screen`, so the home "scroll" button shows below it behind the Safari toolbar. Safari also draws the focus ring on the lightbox close button when it opens on a tap. The simulator reaches the build on `127.0.0.1`, not on `localhost`.
- **Not covered:** Safari on macOS and Firefox (not drivable here), reduced motion (no emulation available; the code paths were read in phase 5).
- **Dependabot:** 74 of the 257 open alerts still apply to the branch lockfile (2 critical), down from 251; details in `docs/perf-baseline.md`.
- **Preview fixed (build log shared by Matteo):** Vercel did not install the locked `contentful@10.6.10` (CommonJS) but a later 10.x, which is ESM with no default export, so `import contentful from 'contentful'` failed while prerendering. The lockfile now holds `contentful@10.15.2` and `src/lib/siteContent.js` imports `createClient` by name. The build output is byte-identical to the previous one on every page.
- **Preview checks (`bel-muvs0b0vy`, commit `9acdab0`):** every page answers 200, `/page-inexistante` answers 404, a legacy project URL answers 301 to its new slug; HTML is served Brotli-compressed, `/fonts` with the one-year immutable cache and `/images` with the 7-day one. Parity against the reference preview: 76/76. The Yony webhook answers 401 to an unsigned call and to a wrong signature, so the function runs on Vercel. Project videos play once the page has loaded.
- **Rich Results Test:** valid `ProfessionalService`/`Organization` on `/` and valid breadcrumbs, business and organization on `/realisation/vannes-diro`; only the optional `priceRange` is missing, as on Nuxt. Google reports the crawl as failed because Vercel sends `x-robots-tag: noindex` on previews; production does not. The expertise page was not run (the tool asked to sign in after two tests); its JSON-LD matches the reference in the parity script.
- **Lighthouse on the preview** (median of 3, real Vercel CDN, recorded in `docs/perf-baseline.md`): performance 100 on 10 of 14 page and form-factor pairs, 99 on `/presse` mobile and the two video project pages mobile and on `vannes-diro` desktop (LCP about 2.0 s against about 1.9 s locally). SEO reads 69 only because of the preview's `noindex` header.
- **EmailJS ids missing in the bundle (found by a manual send on the preview):** Astro only exposes `PUBLIC_` variables to client code, so `import.meta.env.VITE_EMAILJS_*` was `undefined` and EmailJS answered "The Public Key is required". The three ids are now declared as public client fields in the `astro:env` schema and imported from `astro:env/client`; a build with dummy values inlines them in the `/contact` script only.
- **Blog switched to Yony's Contentful connection (ADR 0005):** the webhook route and its secrets are gone and the build is fully static. `blogPost` now has a `cover` Media field and a Markdown `body`, rendered with `marked` at build time; the cover is served as AVIF/WebP and preloaded. The content type still has to be created in Contentful, the Contentful webhook added and the BEL site created in Yony (README).
- **Still to do on the preview:** a signed Yony publication (needs the Yony account) and a real EmailJS send (sends a real email to BEL). PageSpeed Insights hit the shared daily quota of its keyless API; run it from the web page once production is live.

### Phase 8: cutover and follow-up

1. Merge into `main`; Vercel deploys. Rollback: Vercel instant rollback to the last Nuxt deployment, then revert the merge.
2. Submit the sitemap in Search Console; run `yarn indexnow`.
3. Watch for 28 days: Search Console coverage and clicks, CrUX p75 LCP / INP / CLS.

## Risks

| Risk | Mitigation |
|---|---|
| SEO loss from a changed URL, title or JSON-LD | Parity script on every URL before merge; same sitemap |
| A new blog article waits for a build (about 1–2 min) instead of rendering on first request | Deploy hook on publish; Yony already waits only for the webhook's `2xx` |
| Cross-document View Transitions missing in some browsers | Navigation still works, without the animation |
| Press carousel looks different without Swiper | Rebuild the stacked-card look first, compare side by side |
| Porting 4 000 lines introduces regressions | One page per commit, parity and browser checks per phase |
| Tailwind 4 renames change the look of a utility silently | Token page and side-by-side screenshots against production for every ported page |
| Visitors on browsers older than Safari 16.4, Chrome 111 or Firefox 128 get degraded styles | Accepted with the Tailwind 4 decision; check the share of such visitors in analytics before cutover |
