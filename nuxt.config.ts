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
        { rel: "preconnect", href: "https://images.ctfassets.net", crossorigin: "" },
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
  // The site is deployed with `nuxt generate`: no page links to the sitemap, so the crawler would skip it.
  nitro: {
    prerender: {
      routes: ['/sitemap.xml'],
    },
  },
  // Server-only: content is fetched at render/generate time, so the token never reaches the browser.
  runtimeConfig: {
    contentfulSpaceId: process.env.VITE_CONTENTFUL_SPACE_ID || '',
    contentfulAccessToken: process.env.VITE_CONTENTFUL_ACCESS_TOKEN || '',
  },
  // Global styles load once here; component styles import only '@/scss/tokens'.
  css: ['@/css/main.css', '@/scss/main.scss'],
  vite: {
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
