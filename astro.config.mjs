import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { SITE_URL } from './src/lib/seo.js';

// Every page is prerendered (`output: 'static'`); the Vercel adapter only packages the routes that opt out
// with `export const prerender = false` (the Yony webhook, phase 6 of docs/static-migration-plan.md).
export default defineConfig({
  site: SITE_URL,
  output: 'static',
  adapter: vercel(),
  // Current URLs have no trailing slash: keep them identical for search engines.
  trailingSlash: 'never',
  vite: {
    plugins: [tailwindcss()],
  },
});
