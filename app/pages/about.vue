<script setup lang="ts">
const content = useSiteContent()
const about = computed(() => content.value.about)
const bio = computed(() => about.value.bio)

useSeoMeta({
  title: () => `${content.value.ui.titles.about} — Daniel Pereira`,
  description: () => about.value.paragraph.replace(/<[^>]+>/g, ''),
  ogTitle: () => `${content.value.ui.titles.about} — Daniel Pereira`,
  ogDescription: () => about.value.paragraph.replace(/<[^>]+>/g, ''),
})
</script>

<template>
  <main class="page">
    <header class="head block">
      <p class="cmd"><b>$ cat bio.json</b> # {{ content.ui.labels.aboutJourney }}</p>
      <GlyphText tag="h1" :text="[...about.intro.split(' '), about.introAccent].join('\n')" on="mint" :max="17" />
    </header>

    <section class="bio wrap">
      <p class="prose" v-html="about.paragraph" />
      <pre class="code no-scramble" tabindex="0"><span class="code-plain">{</span>
  <span class="code-fn">"name"</span>: <span class="code-str">"{{ bio.name }}"</span>,
  <span class="code-fn">"born"</span>: <span class="code-str">"{{ bio.born }}"</span>,
  <span class="code-fn">"based"</span>: <span class="code-str">"{{ bio.based }}"</span>,
  <span class="code-fn">"role"</span>: <span class="code-str">"{{ bio.role }}"</span>,
  <span class="code-fn">"langs"</span>: [<template v-for="(l, i) in bio.langs" :key="l"><template v-if="i">, </template><span class="code-str">"{{ l }}"</span></template>]
<span class="code-plain">}</span></pre>
    </section>

    <section class="log wrap" :aria-label="content.ui.labels.chronos">
      <p class="huge title" aria-hidden="true">git log <span>--graph</span></p>
      <GitGraph :commits="about.timeline" />
    </section>
  </main>
</template>

<style scoped>
.bio { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px 64px; align-items: center; padding-block: clamp(48px, 9vh, 96px); }
.bio .prose { font-size: clamp(18px, 1.6vw, 24px); }
.bio .prose :deep(em) { color: var(--mint); }
.title { font-size: clamp(44px, 9vw, 150px); padding-bottom: clamp(48px, 9vh, 96px); }
.title span { color: var(--mint); white-space: nowrap; }
@media (max-width: 860px) { .bio { grid-template-columns: minmax(0, 1fr); } }
</style>
