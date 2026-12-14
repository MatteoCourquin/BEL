# Nuxt 3 Minimal Starter

Look at the [Nuxt 3 documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install the dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm run dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm run build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm run preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

## Tests

Unit tests use the Node.js built-in test runner (see [ADR 0002](docs/adr/0002-use-node-test-runner-for-unit-tests.md)):

```bash
yarn test
```

Two checks guard the [static migration](docs/static-migration-plan.md):

```bash
# Brotli weight of every built page against the budgets; exits 1 when one is over
yarn budget .output/public
# Same status, redirects, head tags, h1, JSON-LD and links on two deployments
yarn parity https://reference.example https://candidate.example
```

Reference numbers are in [docs/perf-baseline.md](docs/perf-baseline.md).

## SEO

- Per-page `<title>`, description, canonical and Open Graph tags are set with `usePageSeo()` (`composables/seo.js`).
- JSON-LD structured data is built by pure functions in `utils/seo.js` and injected with `useJsonLd()`: organization on every page, breadcrumb and project data on `/realisations` and `/realisation/[slug]`.
- Project URLs come from `formatSlug` (`composables/slug.js`): accents folded, one hyphen between words. URLs indexed before that change redirect permanently (301) through `utils/legacyProjectSlugs.js`, loaded into `routeRules`; old `/realisations?tab=` values are mapped there too (`LEGACY_TAB_SLUGS`). Renaming a project in Contentful changes its URL, so add its old slug there.
- Trade pages live at `/expertises/[slug]` (urban development, road programmes, housing estates, public facilities). Their copy is in `EXPERTISES` (`utils/content.js`); each lists the Contentful projects whose category matches its `tag`. Edit the copy there, not in the page.
- `/sitemap.xml` is built from Contentful projects (`server/routes/sitemap.xml.ts`). It is listed in `nitro.prerender.routes` so the build writes it as a static file; rebuild the site after publishing projects. It also lists the blog articles. `public/robots.txt` points to it and explicitly allows AI search crawlers.
- `public/llms.txt` summarizes the company and its key pages for AI answer engines.
- After a production deploy, run `yarn indexnow` to submit every sitemap URL to IndexNow (Bing, Yandex…). The key file is `public/dc80a09df0f831bf821e57795aea7cb3.txt`.

## Blog published from Yony

Articles written in Yony are published to `/blog/[slug]` through Yony's signed publication webhook (contract: `yony.publication` v1). See [ADR 0003](docs/adr/0003-receive-yony-articles-in-contentful-through-a-webhook.md).

- `POST /api/yony-webhook` (`server/api/yony-webhook.post.ts`) checks the Standard Webhooks signature, then creates, updates, unpublishes or deletes a Contentful `blogPost` entry. It answers `401` on a bad signature and `500` when Contentful refuses, so Yony shows the publish as failed.
- Vercel builds with `nuxt build` (`vercel.json`): every page is still prerendered, and only the webhook runs as a function. An article published after the last build is rendered on demand until the next build prerenders it.

Setup, once:

1. Create a Contentful management token (Settings → CMA tokens), then create the content type:
   ```bash
   VITE_CONTENTFUL_SPACE_ID=… CONTENTFUL_MANAGEMENT_TOKEN=… node scripts/create-blog-content-type.mjs
   ```
2. In Vercel, set `NUXT_CONTENTFUL_MANAGEMENT_TOKEN` (the token) and `NUXT_YONY_WEBHOOK_SECRET` (the `whsec_…` secret Yony shows).
3. In Yony, CMS page → destination **Webhook / API**: endpoint `https://www.be-legavre.com/api/yony-webhook`, content type path `/blog/{slug}`. Put a Vercel deploy hook in « Lien de mise en ligne » so each publish also refreshes `/blog` and the sitemap.

# bel
