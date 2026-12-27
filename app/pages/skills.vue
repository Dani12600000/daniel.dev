<script setup lang="ts">
const content = useSiteContent()
const skills = computed(() => content.value.skills)
const ui = computed(() => content.value.ui.skills)
const total = computed(() => skills.value.groups.reduce((a, g) => a + g.items.length, 0))
const MAX = 8

const title = computed(() => `${content.value.ui.titles.skills} — Daniel Pereira`)
const summary = computed(() => skills.value.groups.map(g => g.items.filter(i => i.core).map(i => i.n).join(', ')).join(', '))
useSeoMeta({ title, description: summary, ogTitle: title, ogDescription: summary })
</script>

<template>
  <main class="page">
    <header class="head block">
      <p class="cmd"><b>$ ls ~/stack --group --depth=2</b> # {{ total }} {{ ui.toolsTracked }}</p>
      <GlyphText tag="h1" :text="`${ui.heading1}\n${ui.heading2}.`" on="blue" :max="25" />
      <div class="head-text"><p>{{ ui.lastUpdated }} <b>{{ content.site.lastUpdated }}</b></p></div>
    </header>

    <section class="stack wrap">
      <p class="legend"><span><i class="core" />{{ ui.core }}</span><span><i />{{ ui.used }}</span></p>
      <table>
        <thead>
          <tr>
            <th scope="col"><span class="sr-only">{{ ui.items }}</span></th>
            <th scope="col" class="bars">{{ ui.experience }}</th>
            <th scope="col" class="num">{{ ui.years }}</th>
            <th scope="col" class="last">{{ ui.lastUsed }}</th>
          </tr>
        </thead>
        <tbody v-for="g in skills.groups" :key="g.group">
          <tr class="group"><th colspan="4" scope="rowgroup"><span class="huge">{{ g.group }}</span> <small>{{ g.items.length }} {{ ui.items }}</small></th></tr>
          <tr v-for="s in g.items" :key="s.n" class="fill">
            <th scope="row"><i :class="{ core: s.core }" />{{ s.n }}<span v-if="s.core" class="sr-only"> ({{ ui.core }})</span></th>
            <td class="bars" aria-hidden="true"><span v-for="i in MAX" :key="i" :class="{ on: i <= s.yrs }" :style="{ '--i': i }" /></td>
            <td class="num"><b>{{ s.yrs }}</b> {{ s.yrs === 1 ? ui.yr : ui.yrs }}</td>
            <td class="last">{{ s.last }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>

<style scoped>
.head b { font-weight: 800; }
.head .cmd b { font-weight: 400; }
.stack { padding-block: 40px 80px; }
.legend { display: flex; gap: 28px; }
i { display: inline-block; width: .62em; height: 1.1em; margin-right: 14px; vertical-align: -.18em; background: var(--grey); }
i.core { background: var(--yellow); }
table { width: 100%; border-collapse: collapse; font-size: clamp(16px, 1.4vw, 21px); }
th, td { text-align: left; font-weight: 400; padding: 10px 16px 10px 0; }
thead th { color: var(--grey); font-size: 14px; }
.group th { padding: 56px 0 16px; }
.group .huge { font-size: clamp(36px, 6vw, 96px); color: var(--blue); }
.group small { color: var(--grey); font-size: 14px; white-space: nowrap; }
tbody th[scope="row"] { font-weight: 800; padding-left: 12px; width: 32%; }
.num, .last { text-align: right; white-space: nowrap; }
.num b { color: var(--mint); font-weight: 800; }
.last { color: var(--grey); padding-right: 12px; }
td.bars { white-space: nowrap; line-height: 1; }
.bars span { display: inline-block; width: clamp(12px, 1.7vw, 26px); height: 1.35em; margin-right: 4px; background: var(--ink-2); vertical-align: middle; }
.bars .on { background: linear-gradient(var(--mint), var(--mint)) 0 0 / 100% 100% no-repeat var(--ink-2); }
.js .fill .on { background-size: 0 100%; }
.js .fill.is-visible .on { background-size: 100% 100%; transition: background-size 0s calc(var(--i) * 60ms); }
.fill:hover { background: var(--blue); }
.fill:hover :is(th, td, b) { color: var(--ink); }
.fill:hover i:not(.core) { background: var(--ink); }
.fill:hover .bars span { background-color: rgb(11 13 18 / .25); }
.fill:hover .bars .on { background-image: linear-gradient(var(--ink), var(--ink)); }
@media (max-width: 700px) {
  .bars { display: none; }
  tbody th[scope="row"] { width: auto; padding-left: 0; }
  .last { font-size: 14px; padding-right: 0; }
}
</style>
