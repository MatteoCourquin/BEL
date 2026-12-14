import { LEGACY_PROJECT_SLUGS, legacyProjectRedirects } from './utils/legacyProjectSlugs.js';

export default defineNuxtConfig({
  app: {
    head: {
      title: "BEL Bureau d'Études Legavre",
      htmlAttrs: {
        lang: "fr",
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: "msapplication-TileColor", content: "#a7904a"},
        { name: "theme-color", content: "#ffffff"},
      ],
      link: [
        // Fonts are discovered late (inside CSS) and both render above the fold: preload them.
        // No `crossorigin`: <img> requests are no-cors and would not reuse a CORS connection.
        { rel: "preconnect", href: "https://images.ctfassets.net" },
        { rel: "preload", href: "/fonts/inter-latin.woff2", as: "font", type: "font/woff2", crossorigin: "" },
        { rel: "preload", href: "/fonts/michroma-latin.woff2", as: "font", type: "font/woff2", crossorigin: "" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/favicon/apple-touch-icon.png"},
        { rel: "icon", type: "image/png", sizes: "32x32", href:"/favicon/favicon-32x32.png"},
        { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon/favicon-16x16.png"},
        { rel: "manifest", href: "/favicon/site.webmanifest"},
        { rel: "mask-icon", href: "/favicon/safari-pinned-tab.svg", color: "#a7904a"},
      ],
    },
  },
  // PROD
  ssr: true,
  // DEV
  // // ssr: false,
  devtools: { enabled: false },
  // Every page is prerendered at build; only /api/yony-webhook runs as a function, and so does a blog
  // article published after the last build, until the next build prerenders it.
  // No page links to the sitemap, so the crawler would skip it.
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/', '/sitemap.xml'],
    },
  },
  // Public files are not fingerprinted, so Vercel serves them with max-age=0 and every visit revalidates them.
  // Fonts never change in place (a new font gets a new name); the other files may, so they revalidate weekly.
  routeRules: {
    // Old project URLs (before readable slugs) keep their search ranking through permanent redirects.
    ...legacyProjectRedirects(LEGACY_PROJECT_SLUGS),
    '/fonts/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/images/**': { headers: { 'cache-control': 'public, max-age=604800, stale-while-revalidate=86400' } },
    '/icons/**': { headers: { 'cache-control': 'public, max-age=604800, stale-while-revalidate=86400' } },
    '/circles/**': { headers: { 'cache-control': 'public, max-age=604800, stale-while-revalidate=86400' } },
    '/favicon/**': { headers: { 'cache-control': 'public, max-age=604800, stale-while-revalidate=86400' } },
  },
  // Server-only: content is fetched at render/generate time, so the token never reaches the browser.
  runtimeConfig: {
    contentfulSpaceId: process.env.VITE_CONTENTFUL_SPACE_ID || '',
    contentfulAccessToken: process.env.VITE_CONTENTFUL_ACCESS_TOKEN || '',
    // Read at runtime by /api/yony-webhook (NUXT_YONY_WEBHOOK_SECRET, NUXT_CONTENTFUL_MANAGEMENT_TOKEN on Vercel).
    yonyWebhookSecret: '',
    contentfulManagementToken: '',
  },
  // Global styles load once here; component styles import only '@/scss/tokens'.
  css: ['@/css/main.css', '@/scss/main.scss'],
  vite: {
    // Vue 3.5 expects this flag and Nuxt 3.8 predates it: keep mismatch details out of the production bundle.
    define: {
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
    },
    resolve: {
      alias: {
        '~': '/public',
        '@': '/assets',
      },
    },
  },
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
});
