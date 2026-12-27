<script setup lang="ts">
import type { NuxtError } from '#app'
import source from '~/error.vue?raw'

const props = defineProps<{ error: NuxtError }>()
const content = useSiteContent()
const ui = computed(() => content.value.ui.error)
onMounted(initLocale)
useHead({ title: () => `${props.error.statusCode} — Daniel Pereira` })
</script>

<template>
  <main class="block error">
    <p class="cmd"><b>$ cd {{ error.statusCode }}</b></p>
    <GlyphText tag="h1" :text="String(error.statusCode)" on="coral" :source="source" :max="50" />
    <p class="huge">{{ ui.title }}</p>
    <p class="prose">{{ ui.text }}</p>
    <button type="button" class="btn" @click="clearError({ redirect: '/' })">← {{ ui.home }}</button>
  </main>
</template>

<style scoped>
.error { --page: var(--coral); min-height: 100svh; padding: 28px var(--x) 48px; display: flex; flex-direction: column; align-items: flex-start; gap: 20px; }
.error .glyph { width: 100%; }
.error .huge { font-size: clamp(36px, 7vw, 110px); }
</style>
