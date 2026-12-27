<script setup lang="ts">
/** The reel's block cursor, following the mouse. Hidden until the mouse moves. */
const el = ref<HTMLElement | null>(null)
const enabled = ref(false)
const shown = ref(false)
const over = ref(false)

const move = (e: MouseEvent) => {
  shown.value = true
  if (el.value) el.value.style.translate = `${e.clientX}px ${e.clientY}px`
  over.value = !!(e.target as HTMLElement | null)?.closest?.('a, button, input, textarea, select')
}
const leave = () => { shown.value = false }

onMounted(() => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
  enabled.value = true
  document.body.classList.add('has-custom-cursor')
  window.addEventListener('mousemove', move, { passive: true })
  document.documentElement.addEventListener('mouseleave', leave)
})
onBeforeUnmount(() => {
  window.removeEventListener('mousemove', move)
  document.documentElement.removeEventListener('mouseleave', leave)
  document.body.classList.remove('has-custom-cursor')
})
</script>

<template>
  <div v-if="enabled" ref="el" class="cursor" :class="{ shown, over }" aria-hidden="true" />
</template>

<style scoped>
.cursor {
  position: fixed; top: 0; left: 0; z-index: 9999; pointer-events: none; opacity: 0;
  width: 11px; height: 21px; background: var(--paper); outline: 2px solid var(--ink);
  transition: width .12s steps(3), height .12s steps(3);
}
.shown { opacity: 1; }
.over { width: 15px; height: 28px; }
</style>
