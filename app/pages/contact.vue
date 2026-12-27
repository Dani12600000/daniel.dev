<script setup lang="ts">
const content = useSiteContent()
const contact = computed(() => content.value.contact)
const ui = computed(() => content.value.ui.contact)
const cv = computed(() => content.value.site.cv)
const email = computed<string>(() => content.value.footer.email)
const { $openCal } = useNuxtApp()

useSeoMeta({
  title: () => `${content.value.ui.titles.contact} — Daniel Pereira`,
  description: () => contact.value.paragraph,
  ogTitle: () => `${content.value.ui.titles.contact} — Daniel Pereira`,
  ogDescription: () => contact.value.paragraph,
})

const copied = ref<string | null>(null)
const copy = async (text: string, key: string) => {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = key
    setTimeout(() => { if (copied.value === key) copied.value = null }, 1800)
  } catch { /* clipboard blocked: the link next to it still works */ }
}

const form = reactive({ from: '', subject: '', message: '' })
const state = ref<'idle' | 'pushing' | 'opened'>('idle')
const progress = ref(0)
let timer: number | undefined

const openEmail = () => {
  const body = encodeURIComponent(`${form.message}\n\n— ${form.from}`)
  const subject = encodeURIComponent(form.subject || 'hello from daniel.dev')
  window.location.href = `mailto:${email.value}?subject=${subject}&body=${body}`
  state.value = 'opened'
}
// A short `git push`, then the visitor's own email app. Nothing is sent from here.
const send = () => {
  if (state.value === 'pushing') return
  if (prefersReducedMotion()) return openEmail()
  state.value = 'pushing'
  progress.value = 0
  timer = window.setInterval(() => {
    progress.value = Math.min(100, progress.value + 10)
    if (progress.value < 100) return
    window.clearInterval(timer)
    openEmail()
  }, 80)
}
watch(form, () => { if (state.value === 'opened') state.value = 'idle' })
const clear = () => Object.assign(form, { from: '', subject: '', message: '' })
onBeforeUnmount(() => window.clearInterval(timer))
</script>

<template>
  <main class="page">
    <header class="head block">
      <p class="cmd"><b>$ git push</b> # {{ content.ui.labels.contactSayHi }}</p>
      <GlyphText tag="h1" :text="`${contact.heading1}\n${contact.heading2}\n${contact.heading3}`" on="coral" :max="19" />
      <div class="head-text"><p class="prose">{{ contact.paragraph }}</p></div>
      <div class="cta">
        <button type="button" class="btn ink" @click="$openCal()">{{ ui.bookCall }} →</button>
        <a :href="$url(cv.href)" :download="cv.filename" class="btn">{{ cv.label }} ↓</a>
      </div>
    </header>

    <div class="ways wrap">
      <ul class="channels">
        <li v-for="c in contact.channels" :key="c.k">
          <a :href="c.href" :target="c.href.startsWith('http') ? '_blank' : undefined" rel="noopener">
            <span class="k">{{ c.k }}</span><span class="v">{{ c.v }}</span>
          </a>
          <button v-if="c.copyable" type="button" :aria-label="`${ui.copy} ${c.k}`" @click="copy(c.v, c.k)">{{ copied === c.k ? ui.copied : ui.copy }}</button>
        </li>
      </ul>

      <form @submit.prevent="send" @keydown.esc="clear">
        <p class="cmd"><b>{{ contact.terminalTitle }}</b></p>
        <label for="from">{{ ui.from }}</label>
        <input id="from" v-model="form.from" type="email" required autocomplete="email" :placeholder="ui.fromPlaceholder">
        <label for="subject">{{ ui.subject }}</label>
        <input id="subject" v-model="form.subject" type="text" :placeholder="ui.subjectPlaceholder">
        <label for="message">{{ ui.message }}</label>
        <textarea id="message" v-model="form.message" required rows="7" :placeholder="ui.messagePlaceholder" />
        <button type="submit" class="push" :class="state" :style="{ '--p': `${progress}%` }">
          <template v-if="state === 'pushing'">git push… {{ progress }}%</template>
          <template v-else-if="state === 'opened'">{{ ui.sent }}</template>
          <template v-else>{{ ui.send }} ↵</template>
        </button>
        <p class="hint" role="status">{{ state === 'opened' ? ui.sentNote : contact.formHint }}</p>
      </form>
    </div>
  </main>
</template>

<style scoped>
.cta { position: relative; z-index: 3; display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; }
.btn.ink { --b: var(--ink); --h: var(--yellow); color: var(--yellow); }
.btn.ink:hover, .btn.ink:focus-visible { color: var(--ink); }

.ways { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 56px clamp(40px, 6vw, 100px); padding-block: clamp(48px, 9vh, 96px); align-items: start; }
.channels { display: grid; gap: 4px; }
li { display: flex; align-items: stretch; background: var(--ink-2); }
li a { flex: 1; min-width: 0; display: grid; gap: 2px; padding: 18px 20px; background: linear-gradient(var(--coral), var(--coral)) 0 0 / 0 100% no-repeat; transition: background-size .22s steps(10); }
li a:hover, li a:focus-visible { background-size: 100% 100%; color: var(--ink); }
li a:hover .k, li a:focus-visible .k { color: var(--ink); }
.k { color: var(--grey); font-size: 14px; }
.v { font-weight: 800; font-size: clamp(17px, 1.7vw, 25px); overflow-wrap: anywhere; }
li button { flex: none; min-width: 112px; padding-inline: 16px; font-size: 14px; color: var(--yellow); }
li button:hover { background: var(--yellow); color: var(--ink); }

form { display: grid; }
label { margin: 20px 0 6px; font-weight: 800; }
label::before { content: "> "; color: var(--coral); }
input, textarea { width: 100%; padding: 14px 16px; border: 0; border-radius: 0; background: var(--ink-2); color: var(--paper); font: 400 16px/1.5 var(--mono); resize: vertical; }
::placeholder { color: var(--grey); opacity: 1; }
.push {
  margin-top: 24px; min-height: 64px; padding: 12px 20px; color: var(--ink); font-weight: 800; font-size: 18px;
  background: linear-gradient(var(--mint), var(--mint)) 0 0 / 0 100% no-repeat var(--yellow); transition: background-size .22s steps(10);
}
.push:hover, .push.opened { background-size: 100% 100%; }
.push.pushing { background-size: var(--p) 100%; background-color: var(--paper); transition: none; }
.hint { margin-top: 14px; color: var(--grey); font-size: 14px; }
.opened + .hint { color: var(--mint); }
@media (max-width: 900px) { .ways { grid-template-columns: minmax(0, 1fr); } li button { min-width: 96px; } }
</style>
