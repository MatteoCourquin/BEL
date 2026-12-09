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
  runtimeConfig: {
    public: {
      contentfulSpaceId: process.env.VITE_CONTENTFUL_SPACE_ID || '',
      contentfulAccessToken: process.env.VITE_CONTENTFUL_ACCESS_TOKEN || '',
    },
  },
  css: ['@/css/main.css'],
  vite: {
    resolve: {
      alias: {
        '~': '/public',
        '@': '/assets',
      },
    },
  },
  modules: ['nuxt-swiper'],
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
});
