<script setup lang="ts">
interface Line { text: string; kind?: 'cmd' | 'error' | 'item'; key?: string }

const content = useSiteContent()
const t = computed(() => content.value.ui.terminal)
const today = useToday()
const open = useTerminal()
const reelRequest = useReelRequest()

const dialog = ref<HTMLDialogElement | null>(null)
const input = ref<HTMLInputElement | null>(null)
const screen = ref<HTMLElement | null>(null)
const value = ref('')
const log = ref<Line[]>([])
const history: string[] = []
let cursor = 0

const prompt = computed(() => `daniel@${today.value.slice(0, 4)}:~$`)
const projects = computed(() => content.value.projects)

const print = (...lines: Line[]) => log.value.push(...lines)
const fill = (text: string, vars: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '')
const close = () => dialog.value?.close()
const go = async (path: string) => {
  close()
  await navigateTo(path)
}

const run = async (raw: string) => {
  const command = raw.trim().replace(/\s+/g, ' ')
  print({ text: command, kind: 'cmd' })
  if (!command) return
  history.push(command)
  cursor = history.length
  const [name = '', ...rest] = command.toLowerCase().split(' ')
  const arg = rest.join(' ')

  if (name === 'help') {
    for (const [k, v] of Object.entries<string>(t.value.help)) print({ key: k, text: v, kind: 'item' })
  } else if (name === 'ls' && (!arg || arg === 'work' || arg === 'work/')) {
    for (const p of projects.value) print({ key: p.id, text: `${p.title} · ${p.year}`, kind: 'item' })
  } else if (name === 'open') {
    if (!arg) return print({ text: t.value.usageOpen, kind: 'error' })
    const p = projects.value.find(p => p.id === arg || p.title.toLowerCase() === arg)
    if (!p) return print({ text: fill(t.value.noProject, { name: arg }), kind: 'error' })
    print({ text: fill(t.value.opening, { name: p.title }) })
    await go(`/work/${p.id}`)
  } else if (command.toLowerCase() === 'git log') {
    for (const e of [...content.value.about.timeline].reverse()) print({ key: `${e.tag}:`, text: `${e.title} (${e.year})`, kind: 'item' })
  } else if (command.toLowerCase() === 'play reel') {
    print({ text: t.value.playing })
    reelRequest.value = true
    await go('/work/reel-2027')
  } else if (name === 'contact') {
    await go('/contact')
  } else if (name === 'lang') {
    if (arg !== 'pt' && arg !== 'en') return print({ text: t.value.usageLang, kind: 'error' })
    setLocale(arg)
    print({ text: t.value.langSet })
  } else if (name === 'clear') {
    log.value = []
  } else if (name === 'exit') {
    close()
  } else {
    print({ text: fill(t.value.unknown, { cmd: command }), kind: 'error' })
  }
}

const submit = async () => {
  const raw = value.value
  value.value = ''
  await run(raw)
  await nextTick()
  screen.value?.scrollTo({ top: screen.value.scrollHeight })
}

const options = computed(() => [
  'help', 'ls work', ...projects.value.map(p => `open ${p.id}`),
  'git log', 'play reel', 'contact', 'lang pt', 'lang en', 'clear', 'exit',
])
const complete = () => {
  const typed = value.value.toLowerCase().trimStart()
  const found = options.value.filter(o => o.startsWith(typed))
  if (!typed || !found.length) return
  // Longest shared beginning, like a shell; list the options when it adds nothing.
  let shared = found[0]!
  for (const o of found) while (!o.startsWith(shared)) shared = shared.slice(0, -1)
  if (shared.length > typed.length) value.value = shared
  else if (found.length > 1) {
    print({ text: value.value, kind: 'cmd' }, { text: found.join('   ') })
    nextTick(() => screen.value?.scrollTo({ top: screen.value.scrollHeight }))
  }
}

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Tab' && !e.shiftKey) {
    // Tab completes; Shift+Tab still reaches the close button.
    e.preventDefault()
    complete()
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault()
    cursor = Math.min(history.length, Math.max(0, cursor + (e.key === 'ArrowUp' ? -1 : 1)))
    value.value = history[cursor] ?? ''
  }
}
/** Keeps focus inside: the close button only leads back to the input. */
const onCloseKey = (e: KeyboardEvent) => {
  if (e.key !== 'Tab') return
  e.preventDefault()
  input.value?.focus()
}
const onInputShiftTab = (e: KeyboardEvent) => {
  if (e.key === 'Tab' && e.shiftKey) {
    e.preventDefault()
    dialog.value?.querySelector<HTMLElement>('.close')?.focus()
  }
}

const onGlobalKey = (e: KeyboardEvent) => {
  if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    open.value = !open.value
  }
}

watch(open, async (isOpen) => {
  if (!isOpen) return close()
  if (!log.value.length) print({ text: 'welcome' })
  dialog.value?.showModal()
  await nextTick()
  input.value?.focus()
})

onMounted(() => window.addEventListener('keydown', onGlobalKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onGlobalKey))
</script>

<template>
  <dialog ref="dialog" class="terminal no-scramble" :aria-label="t.title" @close="open = false">
    <div class="top">
      <span class="hint">{{ t.hint }}</span>
      <button type="button" class="close" @keydown="onCloseKey" @click="close">{{ content.ui.nav.close }}</button>
    </div>
    <div ref="screen" class="screen" @click="input?.focus()">
      <div role="log" aria-live="polite">
        <p v-for="(l, i) in log" :key="i" :class="l.kind">
          <span v-if="l.kind === 'cmd'" class="ps">{{ prompt }} </span>
          <span v-if="l.key" class="key">{{ l.key }}</span>{{ l.text === 'welcome' ? t.welcome : l.text }}
        </p>
      </div>
      <form @submit.prevent="submit">
        <label for="terminal-input" class="ps">{{ prompt }}<span class="sr-only"> {{ t.input }}</span></label>
        <input
          id="terminal-input" ref="input" v-model="value" type="text" enterkeyhint="go"
          autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
          @keydown="onKey" @keydown.capture="onInputShiftTab"
        >
      </form>
    </div>
  </dialog>
</template>

<style scoped>
.terminal {
  width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0;
  background: var(--ink); color: var(--paper); font-size: clamp(15px, 1.5vw, 20px); line-height: 1.6;
}
.terminal[open] { display: flex; flex-direction: column; }
.top { display: flex; justify-content: space-between; align-items: stretch; background: var(--yellow); color: var(--ink); min-height: 52px; flex: none; }
.hint { padding: 0 var(--x); align-self: center; font-size: 14px; }
.close { padding-inline: 24px; background: var(--ink); color: var(--yellow); font-weight: 800; }
.close:focus-visible { outline-color: var(--paper); outline-offset: -6px; }
.screen { flex: 1; overflow-y: auto; padding: clamp(20px, 4vh, 48px) var(--x); }
.screen p { white-space: pre-wrap; overflow-wrap: anywhere; }
.ps { color: var(--mint); white-space: nowrap; }
.cmd { color: var(--paper); font-weight: 800; font-size: inherit; }
.cmd .ps { font-weight: 400; margin-right: 1ch; }
.error { color: var(--coral); }
.item { display: grid; grid-template-columns: minmax(11ch, 20ch) 1fr; gap: 0 2ch; }
.key { color: var(--yellow); }
form { display: flex; gap: 1ch; margin-top: 4px; }
input {
  flex: 1; min-width: 0; font: 800 1em/1.6 var(--mono); color: var(--paper); background: none; border: 0; padding: 0;
  outline: none; caret-color: var(--paper); caret-shape: block;
}
@media (max-width: 600px) { .item { grid-template-columns: 1fr; margin-bottom: 8px; } input { font-size: 16px; } }
</style>
