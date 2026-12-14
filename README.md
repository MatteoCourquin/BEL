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

## SEO

- Per-page `<title>`, description, canonical and Open Graph tags are set with `usePageSeo()` (`composables/seo.js`).
- JSON-LD structured data is built by pure functions in `utils/seo.js` and injected with `useJsonLd()`: organization on every page, breadcrumb and project data on `/realisations` and `/realisation/[slug]`.
- Project URLs come from `formatSlug` (`composables/slug.js`): accents folded, one hyphen between words. URLs indexed before that change redirect permanently (301) through `utils/legacyProjectSlugs.js`, loaded into `routeRules`; renaming a project in Contentful changes its URL, so add its old slug there.
- Trade pages live at `/expertises/[slug]` (urban development, road programmes, housing estates, public facilities). Their copy is in `EXPERTISES` (`utils/content.js`); each lists the Contentful projects whose category matches its `tag`. Edit the copy there, not in the page.
- `/sitemap.xml` is built from Contentful projects (`server/routes/sitemap.xml.ts`). It is listed in `nitro.prerender.routes` so `nuxt generate` writes it as a static file; rebuild the site after publishing projects. `public/robots.txt` points to it and explicitly allows AI search crawlers.
- `public/llms.txt` summarizes the company and its key pages for AI answer engines.
- After a production deploy, run `yarn indexnow` to submit every sitemap URL to IndexNow (Bing, Yandex…). The key file is `public/dc80a09df0f831bf821e57795aea7cb3.txt`.
# bel
