<script setup lang="ts">
/** A band in the destination page's colour crosses the screen (about 400 ms in total). */
const el = ref<HTMLElement | null>(null)
const router = useRouter()
const nuxtApp = useNuxtApp()
const HALF = 200
let covering = false

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
// Animations stall in background tabs; navigation must not.
const run = (from: string, to: string, easing: string) => Promise.race([
  el.value!.animate([{ transform: `translateX(${from})` }, { transform: `translateX(${to})` }], { duration: HALF, easing, fill: 'forwards' }).finished,
  wait(HALF + 120),
])

const clean = (path: string) => path.replace(/\/$/, '')

const leave = async () => {
  if (!covering || !el.value) return
  covering = false
  await run('0%', '101%', 'cubic-bezier(.2,.6,.3,1)')
  if (!covering && el.value) el.value.style.visibility = 'hidden'
}

const stopBefore = router.beforeEach(async (to, from) => {
  if (!el.value || !from.matched.length || clean(to.path) === clean(from.path) || prefersReducedMotion()) return
  covering = true
  el.value.style.background = pageColor(to.path)
  el.value.style.visibility = 'visible'
  await run('-101%', '0%', 'cubic-bezier(.6,0,.9,.5)')
})
const stopAfter = router.afterEach((_to, _from, failure) => { if (failure) leave() })
const stopError = router.onError(() => { leave() })
const stopFinish = nuxtApp.hook('page:finish', () => { leave() })
onBeforeUnmount(() => { stopBefore(); stopAfter(); stopError(); stopFinish() })
</script>

<template>
  <div ref="el" class="sweep" aria-hidden="true" />
</template>

<style scoped>
.sweep { position: fixed; inset: 0; z-index: 150; visibility: hidden; pointer-events: none; }
/* The cursor leads, and closes, the band. */
.sweep::before, .sweep::after { content: ""; position: absolute; inset-block: 0; width: clamp(28px, 5vw, 80px); background: var(--ink); }
.sweep::before { left: 0; }
.sweep::after { right: 0; background: var(--paper); }
</style>
