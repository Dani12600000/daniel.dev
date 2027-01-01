<script setup lang="ts">
const route = useRoute()
const content = useSiteContent()
const ui = computed(() => content.value.ui.work)
const slug = String(route.params.slug)

const found = computed(() => content.value.projects.find(p => p.id === slug))
if (!found.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}
const project = computed(() => found.value!)
const sections = computed<any[]>(() => project.value.caseStudy.sections)

useSeoMeta({
  title: () => `${project.value.title} — Daniel Pereira`,
  description: () => project.value.desc,
  ogTitle: () => `${project.value.title} — Daniel Pereira`,
  ogDescription: () => project.value.tagline,
})

const active = ref(0)
let observer: IntersectionObserver | undefined
onMounted(() => {
  observer = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) active.value = Number((e.target as HTMLElement).dataset.i)
  }, { rootMargin: '-25% 0px -65% 0px' })
  document.querySelectorAll('.article section').forEach(el => observer!.observe(el))
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <main class="page">
    <header class="head block">
      <p class="cmd"><NuxtLink to="/work" class="back">← work/</NuxtLink><b>{{ project.id }}.md</b></p>
      <GlyphText tag="h1" :text="project.title.split(' ').join('\n')" on="yellow" :max="24" />
      <div class="head-text"><p class="tagline">{{ project.tagline }}</p></div>
    </header>

    <dl class="meta">
      <div><dt>{{ ui.role }}</dt><dd>{{ project.role }}</dd></div>
      <div><dt>{{ ui.timeline }}</dt><dd>{{ project.timeline }}</dd></div>
      <div><dt>{{ project.tag }}</dt><dd>{{ project.year }}</dd></div>
      <div><dt>{{ ui.stack }}</dt><dd>{{ project.stack.join(' · ') }}</dd></div>
      <div v-if="project.links.github || project.links.live || project.links.download">
        <dt>{{ ui.link }}</dt>
        <dd>
          <a v-if="project.links.github" :href="`https://${project.links.github}`" target="_blank" rel="noopener">github ↗</a>
          <a v-if="project.links.live" :href="project.links.live" target="_blank" rel="noopener">{{ ui.liveLink }} ↗</a>
          <a v-if="project.links.download" :href="project.links.download" target="_blank" rel="noopener">{{ ui.downloadLink }} ↓</a>
        </dd>
      </div>
    </dl>

    <div class="body wrap" :class="{ 'no-visual': !project.img && !project.video }">
      <aside>
        <ReelPlayer v-if="project.video" :video="project.video" :poster="project.poster" />
        <img v-else-if="project.img" :src="$url(project.img)" :alt="ui.imageAlt.replace('{name}', project.title)" width="420" height="420">
        <nav :aria-label="ui.contents">
          <a v-for="(s, i) in sections" :key="i" :href="`#section-${i}`" :class="{ active: active === i }">{{ s.num }} {{ s.title }}</a>
        </nav>
      </aside>

      <article class="article">
        <section v-for="(s, i) in sections" :id="`section-${i}`" :key="i" :data-i="i">
          <h2 class="huge wipe">{{ s.title }}</h2>
          <p v-if="s.body" class="prose">{{ s.body }}</p>
          <figure v-if="s.code" class="no-scramble">
            <figcaption>{{ s.code.filename }}</figcaption>
            <pre class="code" tabindex="0"><code><span v-for="(tok, ti) in s.code.tokens" :key="ti" :class="`code-${tok.c}`">{{ tok.t }}</span></code></pre>
          </figure>
          <ul v-if="s.bullets" class="prose">
            <li v-for="(b, bi) in s.bullets" :key="bi">{{ b }}</li>
          </ul>
        </section>
      </article>
    </div>
  </main>
</template>

<style scoped>
.back { font-weight: 800; }
.back:hover { background: var(--ink); color: var(--yellow); }
.tagline { font-weight: 800; font-size: clamp(18px, 2vw, 28px); line-height: 1.3; max-width: 40ch; }
.meta { display: flex; flex-wrap: wrap; gap: 20px 56px; padding: 28px var(--x); background: var(--paper); color: var(--ink); }
.meta dt { font-size: 14px; }
.meta dd { font-weight: 800; }
.meta a { display: inline-block; margin-right: 20px; text-decoration: underline 3px; text-underline-offset: 4px; }
.meta a:hover { background: var(--ink); color: var(--paper); }
.meta :focus-visible { outline-color: var(--ink); }

.body { display: grid; grid-template-columns: minmax(0, min(400px, 32vw)) minmax(0, 1fr); gap: 56px clamp(40px, 7vw, 120px); padding-block: clamp(48px, 9vh, 96px); align-items: start; }
aside > img { width: 100%; height: auto; }
aside nav { display: grid; margin-top: 24px; }
aside nav a { padding: 8px 12px; color: var(--grey); }
aside nav a:hover { color: var(--paper); }
aside nav a.active { background: var(--yellow); color: var(--ink); font-weight: 800; }
aside nav a.active:focus-visible { outline-color: var(--paper); }

.article { display: grid; grid-template-columns: minmax(0, 1fr); gap: clamp(56px, 9vh, 96px); }
h2 { font-size: clamp(32px, 4.6vw, 72px); margin-bottom: 24px; width: fit-content; max-width: 100%; }
.wipe { --wipe: var(--yellow); }
figure { margin-top: 28px; }
figcaption { display: inline-block; padding: 8px 24px; background: var(--ink-2); color: var(--grey); font-size: 14px; }
.code { margin-top: 2px; }
.code code { font: inherit; }
ul { display: grid; gap: 12px; }
li { position: relative; padding-left: 32px; }
li::before { content: "+"; position: absolute; left: 0; font: 800 1em/inherit var(--mono); color: var(--mint); }

@media (max-width: 860px) {
  .body { grid-template-columns: minmax(0, 1fr); }
  aside > img { width: 180px; }
  .code { padding: 18px; font-size: 13px; }
}
</style>
