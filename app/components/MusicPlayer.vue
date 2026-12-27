<script setup lang="ts">
const { $url } = useNuxtApp()
const content = useSiteContent()
const music = computed(() => content.value.music)
const owner = useAudioOwner()

const encodePath = (path: string) => path.split('/').map(encodeURIComponent).join('/')

const audioSrc = computed(() => {
  const url = music.value.url
  if (!url) return ''
  const resolved = ($url as (p: string) => string)(url)
  if (resolved.startsWith('http') || resolved.startsWith('//')) return resolved
  return encodePath(resolved)
})

const coverSrc = computed(() => {
  const c = music.value.cover
  if (!c) return ''
  return ($url as (p: string) => string)(c)
})

const playing = ref(false)
const loading = ref(false)
const audioRef = ref<HTMLAudioElement | null>(null)
const srcLoaded = ref(false)

const ensureSrc = (el: HTMLAudioElement) => {
  if (srcLoaded.value && el.src) return
  if (!audioSrc.value) return
  el.src = audioSrc.value
  el.load()
  srcLoaded.value = true
}

const toggle = async () => {
  const el = audioRef.value
  if (!el || !music.value.url) return

  if (playing.value) {
    el.pause()
    return
  }

  ensureSrc(el)
  loading.value = true
  try {
    owner.value = 'radio'
    await el.play()
    playing.value = true
  } catch (err) {
    console.warn('[lo-fi] playback prevented:', err, 'src:', el.src)
    playing.value = false
  } finally {
    loading.value = false
  }
}

// The reel's sound takes over: the radio goes quiet.
watch(owner, (who) => {
  if (who !== 'radio' && playing.value) audioRef.value?.pause()
})

onMounted(() => {
  const el = audioRef.value
  if (!el) return
  el.volume = 0.3
  el.addEventListener('playing', () => { playing.value = true; loading.value = false })
  el.addEventListener('ended', () => { playing.value = false })
  el.addEventListener('pause', () => {
    playing.value = false
    if (owner.value === 'radio') owner.value = null
  })
  el.addEventListener('error', () => {
    const err = el.error
    console.warn('[lo-fi] audio error code:', err?.code, 'message:', err?.message, 'src:', el.src)
    playing.value = false
    loading.value = false
  })
})
</script>

<template>
  <div class="radio">
    <audio ref="audioRef" loop preload="none" />
    <button
      type="button"
      :class="{ playing, loading }"
      :aria-label="playing ? content.ui.music.pause : content.ui.music.play"
      @click="toggle"
    >
      <span class="cover" :style="{ backgroundImage: `url(${coverSrc})` }" />
      <span class="bars"><span /><span /><span /></span>
      <span class="label">{{ music.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.radio { position: fixed; right: 0; bottom: 0; z-index: 90; }
button { display: flex; align-items: center; gap: 12px; height: 44px; padding-right: 16px; background: var(--ink); color: var(--paper); font-size: 13px; }
button:hover, .playing { background: var(--mint); color: var(--ink); }
button:focus-visible { outline-offset: -4px; }
.playing:focus-visible { outline-color: var(--ink); }
.cover { width: 44px; height: 44px; background-size: cover; background-position: center; }
.bars { display: flex; gap: 3px; align-items: flex-end; height: 16px; }
.bars span { width: 4px; height: 100%; background: currentColor; transform: scaleY(.3); transform-origin: bottom; }
.playing .bars span { animation: eq .5s steps(4) infinite alternate; }
.bars span:nth-child(2) { transform: scaleY(.8); animation-delay: -.2s !important; }
.bars span:nth-child(3) { transform: scaleY(.5); animation-delay: -.35s !important; }
@keyframes eq { from { transform: scaleY(.2); } to { transform: scaleY(1); } }
@media (max-width: 700px) { .label { display: none; } button { padding-right: 12px; } }
@media print { .radio { display: none; } }
</style>
