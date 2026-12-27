<script setup lang="ts">
const content = useSiteContent()
const projects = computed(() => content.value.projects)
const ui = computed(() => content.value.ui.work)

useSeoMeta({
  title: () => `${content.value.ui.titles.work} — Daniel Pereira`,
  description: () => ui.value.paragraph,
  ogTitle: () => `${content.value.ui.titles.work} — Daniel Pereira`,
  ogDescription: () => ui.value.paragraph,
})

// Touch screens have no hover: the row in the middle of the screen gets the colour.
const list = ref<HTMLElement | null>(null)
const centred = ref(-1)
let observer: IntersectionObserver | undefined
onMounted(() => {
  if (window.matchMedia('(hover: hover)').matches) return
  observer = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const i = Number((e.target as HTMLElement).dataset.i)
      if (e.isIntersecting) centred.value = i
      else if (centred.value === i) centred.value = -1
    }
  }, { rootMargin: '-46% 0px -46% 0px' })
  list.value?.querySelectorAll('.row').forEach(el => observer!.observe(el))
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <main class="page">
    <header class="head block">
      <p class="cmd"><b>$ git diff --stat work/</b> # {{ ui.projectsCount.replace('{n}', String(projects.length)) }}</p>
      <GlyphText tag="h1" :text="`${ui.heading1}\n${ui.heading2}.`" on="yellow" :max="25" />
      <div class="head-text"><p class="prose">{{ ui.paragraph }}</p></div>
    </header>

    <ul ref="list" class="diff">
      <li v-for="(p, i) in projects" :key="p.id">
        <NuxtLink :to="`/work/${p.id}`" class="row" :class="{ on: centred === i }" :data-i="i">
          <span class="plus" aria-hidden="true">+</span>
          <span class="title huge">{{ p.title }}</span>
          <span class="sub">{{ p.subtitle }}</span>
          <span class="stack">{{ p.stack.join(' · ') }}</span>
          <span class="year">{{ p.year }}</span>
          <img v-if="p.img || p.poster" :src="$url(p.img || p.poster)" alt="" loading="lazy" decoding="async">
        </NuxtLink>
      </li>
    </ul>
  </main>
</template>

<style scoped>
.diff { padding-block: 0 40px; }
.row {
  position: relative; display: grid; grid-template-columns: clamp(40px, 6vw, 96px) minmax(0, 1fr) clamp(180px, 20vw, 300px) 6ch;
  gap: 6px 24px; align-items: baseline; padding: clamp(24px, 4vh, 40px) var(--x);
  --sweep: 0; isolation: isolate;
}
.row::before {
  content: ""; position: absolute; inset: 0; z-index: -1; background: var(--yellow);
  clip-path: inset(0 100% 0 0); transition: clip-path .3s steps(14);
}
/* The cursor that does the sweeping */
.row::after {
  content: ""; position: absolute; inset-block: 0; left: 0; width: 44px; z-index: -1; background: var(--paper);
  translate: -44px 0; transition: translate .3s steps(14);
}
.plus { font-weight: 800; font-size: clamp(32px, 5.6vw, 92px); line-height: .96; color: var(--mint); }
.title { font-size: clamp(32px, 5.6vw, 92px); }
.sub { grid-column: 2; font-size: clamp(15px, 1.3vw, 19px); line-height: 1.4; }
.stack { grid-column: 3; grid-row: 1; font-size: 14px; color: var(--grey); }
.year { grid-column: 4; grid-row: 1; color: var(--mint); text-align: right; }
.row > span { transition: color 0s .1s; }
.row:hover::before, .row:focus-visible::before, .row.on::before { clip-path: inset(0); }
.row:hover::after, .row:focus-visible::after, .row.on::after { translate: 100vw 0; }
.row:hover > span, .row:focus-visible > span, .row.on > span { color: var(--ink); }
.row:focus-visible { outline-color: var(--ink); outline-offset: -8px; }
li { overflow: clip; }
img {
  position: absolute; right: calc(var(--x) + 6ch + 24px); top: 50%; width: clamp(180px, 20vw, 300px); height: calc(100% - 24px); translate: 0 -50%;
  object-fit: contain; object-position: right; visibility: hidden;
}
.row:hover img, .row:focus-visible img { visibility: visible; transition: visibility 0s .2s; }
.row:hover .stack:has(~ img), .row:focus-visible .stack:has(~ img) { visibility: hidden; transition: visibility 0s .2s; }

@media (max-width: 860px) {
  .row { grid-template-columns: 32px minmax(0, 1fr) auto; }
  .plus, .title { font-size: clamp(28px, 8vw, 56px); }
  .stack { grid-column: 2; grid-row: auto; }
  .year { grid-column: 3; font-size: 14px; }
  img { display: none; }
  .row:hover .stack:has(~ img), .row:focus-visible .stack:has(~ img) { visibility: visible; }
}
</style>
