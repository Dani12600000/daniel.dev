<script setup lang="ts">
/** The journey as `git log --graph`: school is the trunk, work is a branch that merges back. */
interface Commit { year: string; title: string; desc: string; loc: string; tag: string; img: string | null; type: string; branch?: boolean }
const props = defineProps<{ commits: Commit[] }>()

const COLORS: Record<string, string> = {
  origin: 'var(--yellow)', school: 'var(--blue)', secondary: 'var(--blue)', higher: 'var(--mint)', work: 'var(--coral)',
}

const list = ref<HTMLElement | null>(null)
const size = ref({ w: 0, h: 0 })
const trunk = ref('')
const branches = ref<string[]>([])
const nodes = ref<number[]>([])
const reach = ref(0)
const ready = ref(false)

const measure = () => {
  const el = list.value
  if (!el) return
  const items = [...el.querySelectorAll<HTMLElement>('.commit')]
  const top = el.getBoundingClientRect().top
  const ys = items.map((it) => {
    const r = it.querySelector('.node')!.getBoundingClientRect()
    return r.top + r.height / 2 - top
  })
  const style = getComputedStyle(el)
  const lane = Number.parseFloat(style.getPropertyValue('--lane'))
  const x0 = Number.parseFloat(style.getPropertyValue('--x0'))
  const x1 = x0 + lane
  size.value = { w: x1 + 20, h: el.offsetHeight }
  nodes.value = ys
  trunk.value = `M${x0} ${ys[0]}V${el.offsetHeight}`
  branches.value = props.commits.flatMap((c, i) => {
    if (!c.branch) return []
    const a = ys[i - 1]!
    const b = ys[i]!
    const m = ys[i + 1] ?? el.offsetHeight
    const k = Math.min(120, (b - a) / 2, (m - b) / 2)
    return [`M${x0} ${a}C${x0} ${a + k} ${x1} ${a + k * 0.5} ${x1} ${a + k * 1.6}V${m - k * 1.6}C${x1} ${m - k * 0.5} ${x0} ${m - k} ${x0} ${m}`]
  })
  scroll()
}
const scroll = () => {
  if (!list.value) return
  const y = window.innerHeight * 0.72 - list.value.getBoundingClientRect().top
  // Drawn once, it stays drawn.
  reach.value = prefersReducedMotion() ? size.value.h : Math.min(size.value.h, Math.max(reach.value, y))
}

let ro: ResizeObserver | undefined
onMounted(() => {
  measure()
  ready.value = true
  ro = new ResizeObserver(measure)
  ro.observe(list.value!)
  window.addEventListener('scroll', scroll, { passive: true })
})
onBeforeUnmount(() => {
  ro?.disconnect()
  window.removeEventListener('scroll', scroll)
})
</script>

<template>
  <ol ref="list" class="graph" :class="{ ready }">
    <svg class="lines" :width="size.w" :height="size.h" aria-hidden="true">
      <clipPath id="git-reach"><rect width="100%" :height="reach" /></clipPath>
      <g clip-path="url(#git-reach)" fill="none" stroke-width="6">
        <path v-for="(d, i) in branches" :key="i" :d="d" stroke="var(--coral)" />
        <path :d="trunk" stroke="var(--paper)" />
      </g>
    </svg>
    <li
      v-for="(c, i) in commits"
      :key="i"
      class="commit"
      :class="{ branch: c.branch, on: reach >= (nodes[i] ?? Infinity) }"
      :style="{ '--c': COLORS[c.type] }"
    >
      <span class="node" aria-hidden="true" />
      <div class="text">
        <p class="meta"><b>{{ c.tag }}:</b> <span>{{ c.year }}</span> <span>{{ c.loc }}</span></p>
        <h2 class="huge wipe">{{ c.title }}</h2>
        <p class="prose">{{ c.desc }}</p>
      </div>
      <img v-if="c.img" :src="$url(c.img)" alt="" loading="lazy" decoding="async">
    </li>
  </ol>
</template>

<style scoped>
.graph { --x0: 28px; --lane: 60px; --gutter: 150px; position: relative; padding-bottom: 80px; }
.lines { position: absolute; top: 0; left: 0; overflow: visible; }
.commit {
  position: relative; display: grid; grid-template-columns: minmax(0, 1fr) clamp(200px, 24vw, 380px); gap: 24px 48px; align-items: start;
  padding: 0 0 clamp(72px, 14vh, 140px) var(--gutter);
}
.node {
  position: absolute; left: calc(var(--x0) - 20px); top: -4px; width: 40px; height: 40px; z-index: 1;
  background: var(--c); outline: 8px solid var(--ink);
}
.branch .node { left: calc(var(--x0) + var(--lane) - 20px); }
.ready .node { scale: 0; }
.ready .on .node { scale: 1; transition: scale .3s cubic-bezier(.3, 1.9, .5, 1); }
.meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 18px; color: var(--grey); font-size: 15px; }
.meta b { font-weight: 800; font-size: clamp(20px, 2vw, 28px); line-height: 32px; color: var(--c); }
h2 { font-size: clamp(32px, 5.4vw, 84px); margin: 14px 0 20px; width: fit-content; max-width: 100%; }
.branch h2 { font-size: clamp(26px, 3.8vw, 58px); }
.wipe { --wipe: var(--c); }
.prose { color: var(--paper); }
img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
@media (max-width: 860px) {
  .graph { --x0: 11px; --lane: 24px; --gutter: 58px; }
  .lines g { stroke-width: 4; }
  .commit { grid-template-columns: minmax(0, 1fr); padding-bottom: 72px; }
  .node { left: calc(var(--x0) - 11px); top: 5px; width: 22px; height: 22px; outline-width: 5px; }
  .branch .node { left: calc(var(--x0) + var(--lane) - 11px); }
}
</style>
