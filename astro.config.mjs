import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { SITE_URL } from './src/lib/seo.js';
import { LEGACY_PROJECT_SLUGS, legacyProjectRedirects } from './src/lib/legacyProjectSlugs.js';
import { applyLegacyEnvNames } from './src/lib/legacyEnv.js';

applyLegacyEnvNames(process.env);

// Every page is prerendered (`output: 'static'`); the Vercel adapter only packages the routes that opt out
// with `export const prerender = false` (the Yony webhook, phase 6 of docs/static-migration-plan.md).
export default defineConfig({
  site: SITE_URL,
  output: 'static',
  adapter: vercel(),
  // Current URLs have no trailing slash: keep them identical for search engines.
  trailingSlash: 'never',
  // The whole stylesheet is ~9 kB (≈2.5 kB Brotli): inlined, it no longer blocks the first paint behind a request.
  build: { inlineStylesheets: 'always' },
  // Old project URLs (before readable slugs) keep their search ranking; the adapter emits them as Vercel redirects.
  redirects: legacyProjectRedirects(LEGACY_PROJECT_SLUGS),
  // Secrets are read from the environment when used, never inlined into generated code.
  env: {
    schema: {
      CONTENTFUL_SPACE_ID: envField.string({ context: 'server', access: 'secret' }),
      CONTENTFUL_ACCESS_TOKEN: envField.string({ context: 'server', access: 'secret' }),
      // Public EmailJS ids, inlined in the /contact script. Astro hides unprefixed variables from client code,
      // so they must be declared here; the Nuxt names are kept so the Vercel project needs no change.
      VITE_EMAILJS_SERVICE_ID: envField.string({ context: 'client', access: 'public', optional: true }),
      VITE_EMAILJS_TEMPLATE_ID: envField.string({ context: 'client', access: 'public', optional: true }),
      VITE_EMAILJS_PUBLIC_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
