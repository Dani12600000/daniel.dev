import site from './app/content/site.en.json'

const root = '/daniel.dev/' // For GitHub Pages (username.github.io/repo-name/)
const ogImage = `https://dani12600000.github.io${root}og.png`

// Runs before the first paint:
// 1. until the visitor's clock reaches 2027, sends them to the 2026 design (public/2026).
//    `?2027` skips that for the rest of the session, to preview the new site.
// 2. marks the first home visit of the session, so the name can assemble itself.
const bootScript = `(function(d,w){
var r='${root}',p=w.location.pathname,h=d.documentElement,s;
try{s=w.sessionStorage;if(/[?&]2027\\b/.test(w.location.search))s.setItem('dd.2027','1')}catch(e){}
if(w.location.hostname!=='localhost'||/[?&]gate\\b/.test(w.location.search)){
if(!(s&&s.getItem('dd.2027'))&&new Date()<new Date(2027,0,1)&&!/bot|crawl|spider|preview|externalhit/i.test(w.navigator.userAgent)){
var o=r+'2026/';if(p.indexOf(o)===0)p=r;w.location.replace(o+p.slice(r.length)+w.location.search+w.location.hash);return}}
h.classList.add('js');
if(p===r&&s&&!s.getItem('dd.intro')&&!w.matchMedia('(prefers-reduced-motion: reduce)').matches){
h.classList.add('intro');w.setTimeout(function(){h.classList.remove('intro')},4000)}
})(document,window)`

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: { assetBase: root },
  },

  app: {
    baseURL: root,
    buildAssetsDir: 'nuxt', // Prevents GitHub Pages from ignoring the directory (no leading underscore)
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Daniel Pereira — Full-Stack Developer',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Daniel Pereira — Full-Stack Developer. Fast, seamless web experiences with Vue, Nuxt and Node.' },
        { name: 'theme-color', content: '#0B0D12' },
        { property: 'og:title', content: 'Daniel Pereira — Full-Stack Developer' },
        { property: 'og:description', content: 'Fast, seamless web experiences with Vue, Nuxt and Node.' },
        { property: 'og:type', content: 'website' },
        { property: 'og:image', content: ogImage },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Daniel Pereira' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: ogImage },
      ],
      script: [{ innerHTML: bootScript, tagPosition: 'head', tagPriority: 'critical' }],
      link: [
        // Head links are not rewritten by app.baseURL, so the prefix must be explicit
        // or GitHub Pages serves a 404 from username.github.io/favicon.ico.
        // favicon.* and apple-touch-icon.png are the old mark: the frozen 2026 site still uses them.
        { rel: 'icon', type: 'image/svg+xml', href: `${root}icon.svg` },
        { rel: 'icon', type: 'image/x-icon', href: `${root}icon.ico` },
        { rel: 'apple-touch-icon', href: `${root}icon-180.png` },
        ...['400', '800'].map(w => ({
          rel: 'preload', as: 'font' as const, type: 'font/woff2', crossorigin: '' as const,
          href: `${root}fonts/jetbrains-mono-latin-${w}-normal.woff2`,
        })),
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

