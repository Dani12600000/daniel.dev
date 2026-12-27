<script setup lang="ts">
/** Vertical reel. Downloads nothing until it is on screen, and only the active language. */
const props = defineProps<{ video: string; poster: string }>()

const content = useSiteContent()
const ui = computed(() => content.value.ui.reel)
const owner = useAudioOwner()
const request = useReelRequest()

const el = ref<HTMLVideoElement | null>(null)
const playing = ref(false)
const sound = ref(false)
let onScreen = false
let userPaused = false
let observer: IntersectionObserver | undefined

const play = async () => {
  if (!el.value) return
  el.value.muted = !sound.value
  try {
    await el.value.play()
  } catch {
    // Browsers may refuse sound without a click: fall back to a silent start.
    if (!sound.value || !el.value) return
    setSound(false)
    el.value.play().catch(() => {})
  }
}
const setSound = (on: boolean) => {
  sound.value = on
  if (el.value) el.value.muted = !on
  if (on) owner.value = 'reel'
  else if (owner.value === 'reel') owner.value = null
}

const toggle = () => {
  if (playing.value) {
    userPaused = true
    el.value?.pause()
  } else {
    userPaused = false
    play()
  }
}
const toggleSound = () => {
  setSound(!sound.value)
  if (sound.value && !playing.value) {
    userPaused = false
    play()
  }
}

watch(owner, (who) => { if (who !== 'reel' && sound.value) setSound(false) })

// The other language is another file: swap it and carry on from the same second.
watch(() => props.video, async () => {
  const at = el.value?.currentTime ?? 0
  const wasPlaying = playing.value
  await nextTick()
  if (!el.value || (!at && !wasPlaying)) return
  el.value.addEventListener('loadedmetadata', () => { if (el.value) el.value.currentTime = at }, { once: true })
  el.value.load()
  if (wasPlaying) play()
})

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    onScreen = !!entry?.isIntersecting
    if (!onScreen) return el.value?.pause()
    if (request.value) {
      request.value = false
      userPaused = false
      setSound(true)
      play()
    } else if (!userPaused && !prefersReducedMotion()) play()
  }, { threshold: 0.35 })
  if (!el.value) return
  observer.observe(el.value)
  // Asked for from the terminal: bring it on screen, once the page has settled at the top.
  if (request.value) window.setTimeout(() => el.value?.scrollIntoView({ block: 'center' }), 350)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  if (owner.value === 'reel') owner.value = null
})
</script>

<template>
  <div class="reel">
    <video
      ref="el"
      :src="$url(video)"
      :poster="$url(poster)"
      :aria-label="ui.video"
      width="720" height="1280"
      preload="none" playsinline muted loop
      @play="playing = true"
      @pause="playing = false"
      @click="toggle"
    />
    <div class="controls">
      <button type="button" class="btn" @click="toggle">{{ playing ? ui.pause : ui.play }}</button>
      <button type="button" class="btn primary" :aria-pressed="sound" @click="toggleSound">{{ sound ? ui.soundOff : ui.soundOn }}</button>
    </div>
  </div>
</template>

<style scoped>
.reel { width: 100%; }
video { width: 100%; height: auto; aspect-ratio: 9 / 16; background: var(--ink); object-fit: cover; }
.controls { display: grid; grid-template-columns: 1fr 1fr; }
.controls .btn { min-height: 56px; }
.controls .btn:focus-visible { outline-color: var(--ink); outline-offset: -6px; }
</style>
