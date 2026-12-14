import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { SITE_URL } from './src/lib/seo.js';
import { LEGACY_PROJECT_SLUGS, legacyProjectRedirects } from './src/lib/legacyProjectSlugs.js';

// Every page is prerendered (`output: 'static'`); the Vercel adapter only packages the routes that opt out
// with `export const prerender = false` (the Yony webhook, phase 6 of docs/static-migration-plan.md).
export default defineConfig({
  site: SITE_URL,
  output: 'static',
  adapter: vercel(),
  // Current URLs have no trailing slash: keep them identical for search engines.
  trailingSlash: 'never',
  // Old project URLs (before readable slugs) keep their search ranking; the adapter emits them as Vercel redirects.
  redirects: legacyProjectRedirects(LEGACY_PROJECT_SLUGS),
  // Secrets are read from the environment when used, never inlined into generated code.
  env: {
    schema: {
      CONTENTFUL_SPACE_ID: envField.string({ context: 'server', access: 'secret' }),
      CONTENTFUL_ACCESS_TOKEN: envField.string({ context: 'server', access: 'secret' }),
      // Used by the Yony webhook only, so local builds run without them; an empty secret rejects every call.
      YONY_WEBHOOK_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTENTFUL_MANAGEMENT_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      VERCEL_DEPLOY_HOOK_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
