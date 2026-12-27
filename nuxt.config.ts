import site from './app/content/site.en.json'

const root = '/daniel.dev/' // For GitHub Pages (username.github.io/repo-name/)
// NUXT_ARCHIVE=2026 builds the site to live in a subfolder: public/2026 is the 2026 design,
// frozen, shown until the year turns (public/passagem.js runs the countdown).
const archive = process.env.NUXT_ARCHIVE
const baseURL = archive ? `${root}${archive}/` : root
const ogImage = `https://dani12600000.github.io${root}og.png`

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: { assetBase: root },
  },

  app: {
    baseURL,
    buildAssetsDir: 'nuxt', // Prevents GitHub Pages from ignoring the directory (no leading underscore)
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Daniel Pereira — Full-Stack Developer',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Daniel Pereira — Full-Stack Developer. Terminal-inspired portfolio built with Nuxt, Vue and GSAP.' },
        { name: 'theme-color', content: '#08090b' },
        { property: 'og:title', content: 'Daniel Pereira — Full-Stack Developer' },
        { property: 'og:description', content: 'Terminal-inspired portfolio built with Nuxt, Vue and GSAP.' },
        { property: 'og:type', content: 'website' },
        { property: 'og:image', content: ogImage },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Daniel Pereira' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: ogImage },
        ...(archive ? [{ name: 'robots', content: 'noindex' }] : []),
      ],
      script: archive ? [{ src: `${root}passagem.js`, defer: true }] : [],
      link: [
        // Head links are not rewritten by app.baseURL, so the prefix must be explicit
        // or GitHub Pages serves a 404 from username.github.io/favicon.ico.
        { rel: 'icon', type: 'image/svg+xml', href: `${root}favicon.svg` },
        { rel: 'icon', type: 'image/x-icon', href: `${root}favicon.ico` },
        { rel: 'apple-touch-icon', href: `${root}apple-touch-icon.png` },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap',
        },
      ],
    },
  },

  nitro: {
    preset: 'github-pages',
    prerender: {
      routes: [
        '/api/github-stats',
        ...site.projects.map(p => `/work/${p.id}`),
      ],
    }
  },
})

