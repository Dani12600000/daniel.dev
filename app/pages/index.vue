<script setup lang="ts">
const content = useSiteContent()
const hero = computed(() => content.value.hero)
const now = computed(() => content.value.nowCard)
const term = computed(() => content.value.terminalCard)
const ui = computed(() => content.value.ui)
const reel = computed(() => content.value.projects.find(p => p.video))
const selected = computed(() => content.value.projects.filter(p => !p.video).slice(0, 3))
const BLOCKS = ['var(--coral)', 'var(--yellow)', 'var(--blue)']

const today = useToday()
const year = computed(() => Number(today.value.slice(0, 4)))
const { $openCal } = useNuxtApp()

useSeoMeta({
  title: () => content.value.site.title,
  description: () => content.value.site.description,
  ogTitle: () => content.value.site.title,
  ogDescription: () => content.value.site.description,
})

// First visit of the session: the name assembles itself from a lone cursor.
const enter = ref<'burst' | 'write'>('write')
onBeforeMount(() => {
  if (document.documentElement.classList.contains('intro')) enter.value = 'burst'
})
const entered = () => {
  document.documentElement.classList.remove('intro')
  try { sessionStorage.setItem('dd.intro', '1') } catch { /* private mode */ }
}

// The prompt types the line once, and again when the language changes it.
const typed = ref(hero.value.typedLine as string)
let typing: number | undefined
const type = () => {
  window.clearInterval(typing)
  const full: string = hero.value.typedLine
  if (prefersReducedMotion()) { typed.value = full; return }
  let i = 0
  typed.value = ''
  typing = window.setInterval(() => {
    typed.value = full.slice(0, ++i)
    if (i >= full.length) window.clearInterval(typing)
  }, 35)
}
onMounted(type)
watch(() => hero.value.typedLine, type)
onBeforeUnmount(() => window.clearInterval(typing))

const { data: repo } = await useFetch<{ pushed_at?: string }>('https://api.github.com/repos/Dani12600000/daniel.dev', { server: false, lazy: true })
const lastPush = computed(() => {
  if (!repo.value?.pushed_at) return ''
  const mins = Math.floor((Date.now() - new Date(repo.value.pushed_at).getTime()) / 60000)
  const t = mins >= 1440 ? `${Math.floor(mins / 1440)}d` : mins >= 60 ? `${Math.floor(mins / 60)}h` : mins > 0 ? `${mins}m` : ''
  return `${ui.value.hero.lastPush} · ${t ? ui.value.hero.ago.replace('{t}', t) : ui.value.hero.now}`
})

// `whoami` and friends, as command/answer pairs.
const answers = computed(() => {
  const lines = term.value.lines as { prompt: boolean; text: string }[]
  return lines.flatMap((l, i) => (l.prompt ? [{ cmd: l.text, out: lines[i + 1]?.text ?? '' }] : []))
})
</script>

<template>
  <main class="page">
    <section class="hero wrap">
      <p class="cmd eyebrow"># {{ hero.eyebrow }}</p>
      <GlyphText tag="h1" :text="`${hero.firstName}\n${hero.lastName}`" :max="31" :enter="enter" @entered="entered" />
      <div class="under">
        <p class="line"><span class="ps">daniel@{{ year }}:~$</span> <span class="typed no-scramble"><span class="sr-only">{{ hero.typedLine }}</span><span aria-hidden="true">{{ typed }}</span></span><span class="cur" aria-hidden="true" /></p>
        <p class="role huge">{{ hero.titleLine1 }} {{ hero.titleLine2 }}</p>
        <div class="intro-text">
          <p class="prose" v-html="hero.paragraph" />
          <div class="cta">
            <NuxtLink :to="hero.primaryCta.href" class="btn primary">{{ hero.primaryCta.label }} →</NuxtLink>
            <button type="button" class="btn" @click="$openCal()">{{ hero.secondaryCta.label }}</button>
          </div>
        </div>
      </div>
    </section>

    <section class="strip">
      <div class="now">
        <h2>{{ now.label }}</h2>
        <p class="big">{{ now.title }}</p>
        <p v-if="lastPush">{{ lastPush }}</p>
      </div>
      <dl>
        <div v-for="row in now.system" :key="row.k"><dt>{{ row.k }}</dt><dd>{{ row.v }}</dd></div>
      </dl>
      <dl>
        <div v-for="a in answers" :key="a.cmd"><dt>$ {{ a.cmd }}</dt><dd>{{ a.out }}</dd></div>
      </dl>
    </section>

    <section aria-labelledby="selected">
      <h2 id="selected" class="cmd wrap label"><b>$ ls work/ | head -3</b> # {{ ui.labels.selectedWork }}</h2>
      <NuxtLink
        v-for="(p, i) in selected"
        :key="p.id"
        :to="`/work/${p.id}`"
        class="block work wipe"
        :style="{ '--c': BLOCKS[i] }"
      >
        <span class="n" aria-hidden="true">{{ i + 1 }}</span>
        <div class="info">
          <h3 class="huge">{{ p.title }}</h3>
          <p>{{ p.subtitle }}</p>
          <p class="facts">{{ p.year }} · {{ p.stack.join(' · ') }}</p>
        </div>
        <img v-if="p.img" :src="$url(p.img)" :alt="ui.work.imageAlt.replace('{name}', p.title)" width="360" height="360" loading="lazy" decoding="async">
      </NuxtLink>
    </section>

    <section v-if="reel" class="reel wrap" aria-labelledby="reel">
      <div class="reel-text">
        <p class="cmd"><b>$ play reel</b></p>
        <h2 id="reel" class="huge wipe"><span class="from">{{ year - 1 }}</span> <span class="to">→&nbsp;{{ year }}</span></h2>
        <p class="line1">{{ ui.reel.line1 }}</p>
        <p class="line1">{{ ui.reel.line2 }}</p>
        <NuxtLink :to="`/work/${reel.id}`" class="btn primary">{{ ui.reel.cta }} →</NuxtLink>
        <p class="cmd">{{ reel.role }}</p>
      </div>
      <ReelPlayer class="player" :video="reel.video" :poster="reel.poster" />
    </section>
  </main>
</template>

<style scoped>
.hero { min-height: calc(100svh - var(--bar)); display: flex; flex-direction: column; justify-content: space-between; gap: 24px; padding-block: 24px clamp(20px, 4vh, 48px); }
.under { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 28px 64px; align-items: end; }
.line { grid-column: 1 / -1; font-size: clamp(14px, 1.25vw, 18px); overflow-wrap: anywhere; }
.ps { color: var(--mint); }
.role { font-size: clamp(34px, 4.6vw, 76px); }
.cta { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }

.strip { background: var(--paper); color: var(--ink); display: grid; grid-template-columns: 1.2fr 1fr 1.2fr; gap: 32px 64px; padding: 36px var(--x); }
.strip h2, .strip dt { font-size: 14px; font-weight: 400; }
.strip .big { font-weight: 800; font-size: clamp(20px, 1.9vw, 30px); line-height: 1.2; margin: 6px 0 10px; text-wrap: balance; }
.strip dl { display: grid; gap: 10px; align-content: start; }
.strip dl div { display: flex; justify-content: space-between; gap: 20px; }
.strip dd { font-weight: 800; text-align: right; }

.label { padding-block: 56px 20px; font-weight: 400; }
.work {
  display: grid; grid-template-columns: clamp(48px, 9vw, 150px) minmax(0, 1fr) clamp(140px, 24vw, 360px); align-items: center; gap: 0 32px;
  min-height: clamp(300px, 52vh, 520px); padding: 32px var(--x);
  background: linear-gradient(var(--paper), var(--paper)) 0 0 / 0 100% no-repeat var(--c); transition: background-size .32s steps(12);
}
.work:hover, .work:focus-visible { background-size: 100% 100%; }
.work .n { font-weight: 800; font-size: clamp(40px, 7vw, 120px); line-height: 1; }
.work h3 { font-size: clamp(44px, 9vw, 150px); }
.work p { font-size: clamp(16px, 1.5vw, 22px); line-height: 1.35; margin-top: 18px; max-width: 46ch; }
.work .facts { font-size: 14px; margin-top: 10px; max-width: none; }
.work img { width: 100%; height: auto; }

.reel { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, min(420px, 44svh)); gap: 40px 80px; align-items: center; padding-block: clamp(56px, 12vh, 140px); }
.reel h2 { font-size: clamp(64px, 11.5vw, 190px); line-height: .9; margin: 20px 0 32px; width: fit-content; }
.from { display: block; color: var(--coral); }
.to { display: block; color: var(--mint); }
.line1 { font-size: clamp(17px, 1.6vw, 24px); line-height: 1.4; max-width: 40ch; }
.reel .btn { margin: 28px 0 20px; }

@media (max-width: 900px) {
  .under, .strip, .reel { grid-template-columns: minmax(0, 1fr); }
  .hero { min-height: 0; justify-content: flex-start; gap: 28px; padding-bottom: 56px; }
  .cta .btn { flex: 1; }
  .work { grid-template-columns: minmax(0, 1fr) 96px; gap: 20px; min-height: 0; padding-block: 36px; align-items: start; }
  .work .n { display: none; }
  .work .info { display: contents; }
  .work h3 { grid-column: 1 / -1; font-size: clamp(38px, 14vw, 110px); }
  .work p { margin: 0; }
  .work .facts { grid-column: 1; margin: 0; }
  .work img { grid-column: 2; grid-row: 2 / span 2; }
  .reel { padding-inline: 0; padding-bottom: 0; }
  .reel-text { padding-inline: var(--x); }
}
</style>

<style>
/* While the name is about to assemble itself, the page waits with it (1.5 s at most). */
.intro .hero .glyph-text { color: transparent; }
.intro .hero :is(.under, .eyebrow) { opacity: 0; }
.hero :is(.under, .eyebrow) { transition: opacity .2s; }
</style>
