<script setup lang="ts">
const content = useSiteContent()
const nav = computed(() => content.value.ui.nav)
const cv = computed(() => content.value.site.cv)
const route = useRoute()
const locale = useLocale()
const terminal = useTerminal()

const isActive = (path: string) => (path === '/' ? route.path === '/' : route.path.startsWith(path))
const place = computed(() => route.path.replace(/\/$/, ''))

const drawer = ref<HTMLDialogElement | null>(null)
const closeDrawer = () => drawer.value?.close()
watch(() => route.fullPath, closeDrawer)
const onResize = () => { if (window.innerWidth > 960) closeDrawer() }

const shortcut = ref('Ctrl K')
onMounted(() => {
  if (/mac|iphone|ipad/i.test(navigator.platform)) shortcut.value = '⌘K'
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => window.removeEventListener('resize', onResize))

const openTerminal = () => {
  closeDrawer()
  terminal.value = true
}
</script>

<template>
  <header class="bar">
    <NuxtLink to="/" class="brand" :style="{ '--logo': place ? pageColor(route.path) : undefined }"><SiteLogo />daniel.dev<span class="place">{{ place }}</span><span class="cur" /></NuxtLink>

    <nav class="links" :aria-label="nav.main">
      <NuxtLink
        v-for="l in content.navigation"
        :key="l.key"
        :to="l.path"
        :class="{ active: isActive(l.path) }"
        :aria-current="isActive(l.path) ? 'page' : undefined"
        :style="{ '--c': pageColor(l.path) }"
      >{{ l.label }}</NuxtLink>
    </nav>

    <div class="tools">
      <div class="langs" role="group" :aria-label="nav.language">
        <button v-for="l in SUPPORTED_LOCALES" :key="l" type="button" :aria-pressed="locale === l" @click="setLocale(l)">{{ l.toUpperCase() }}</button>
      </div>
      <a :href="$url(cv.href)" :download="cv.filename" class="tool">{{ cv.label }} ↓</a>
      <button type="button" class="tool term" :aria-label="`${nav.openTerminal} (${shortcut})`" @click="openTerminal">&gt;_ {{ shortcut }}</button>
    </div>

    <button type="button" class="menu" aria-haspopup="dialog" @click="drawer?.showModal()">{{ nav.menu }}</button>

    <dialog ref="drawer" class="drawer" :aria-label="nav.main">
      <div class="drawer-top">
        <span class="brand"><SiteLogo />daniel.dev</span>
        <button type="button" class="menu" @click="closeDrawer">{{ nav.close }}</button>
      </div>
      <nav :aria-label="nav.main">
        <NuxtLink
          v-for="l in content.navigation"
          :key="l.key"
          :to="l.path"
          :class="{ active: isActive(l.path) }"
          :aria-current="isActive(l.path) ? 'page' : undefined"
          :style="{ '--c': pageColor(l.path) }"
          @click="closeDrawer"
        >{{ l.label }}</NuxtLink>
      </nav>
      <div class="drawer-foot">
        <button type="button" class="btn primary" @click="openTerminal">&gt;_ {{ nav.terminal }}</button>
        <a :href="$url(cv.href)" :download="cv.filename" class="btn">{{ cv.label }} ↓</a>
        <div class="langs" role="group" :aria-label="nav.language">
          <button v-for="l in SUPPORTED_LOCALES" :key="l" type="button" :aria-pressed="locale === l" @click="setLocale(l)">{{ l.toUpperCase() }}</button>
        </div>
      </div>
    </dialog>
  </header>
</template>

<style scoped>
.bar {
  position: sticky; top: 0; z-index: 100; height: var(--bar);
  display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: stretch; gap: 24px;
  padding-left: var(--x); background: var(--ink); font-size: 14px;
}
.brand { display: flex; align-items: center; font-weight: 800; font-size: 16px; white-space: nowrap; min-width: 0; }
.place { color: var(--page); overflow: hidden; text-overflow: ellipsis; }
.tools { justify-content: flex-end; }
.brand .cur { flex: none; margin-left: 4px; color: var(--page); height: 1.15em; }
.links, .tools, .langs { display: flex; align-items: stretch; }
.links a, .tool, .langs button {
  display: flex; align-items: center; padding-inline: 16px; min-width: 44px; justify-content: center;
  background: linear-gradient(var(--c, var(--paper)), var(--c, var(--paper))) 0 0 / 0 100% no-repeat;
  transition: background-size .18s steps(7), color 0s .06s;
}
.links a:hover, .links a.active, .tool:hover, .langs button:hover, .langs button[aria-pressed="true"] { background-size: 100% 100%; color: var(--ink); }
.links a.active, .langs button[aria-pressed="true"] { font-weight: 800; }
.langs button { --c: var(--mint); }
.tool { --c: var(--yellow); white-space: nowrap; }
.bar :focus-visible { outline-offset: -4px; }
.menu { display: none; padding-inline: 20px; min-height: 44px; font-weight: 800; background: var(--yellow); color: var(--ink); }
.menu:focus-visible, .active:focus-visible, [aria-pressed="true"]:focus-visible { outline-color: var(--ink); }

@media (max-width: 1100px) { .tool:not(.term) { display: none; } }
@media (max-width: 960px) {
  .links, .tools { display: none; }
  .menu { display: block; }
  .bar { grid-template-columns: minmax(0, 1fr) auto; }
}

.drawer {
  width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0;
  background: var(--ink); color: var(--paper); overflow-y: auto;
}
.drawer[open] { display: flex; flex-direction: column; }
.drawer::backdrop { background: var(--ink); }
.drawer-top { display: flex; justify-content: space-between; align-items: center; padding-left: var(--x); height: var(--bar); font-weight: 800; font-size: 16px; flex: none; }
.drawer-top .menu { display: block; height: 100%; }
.drawer nav { flex: 1; display: flex; flex-direction: column; }
.drawer nav a {
  flex: 1; display: flex; align-items: center; padding: 8px var(--x);
  font-weight: 800; font-size: clamp(34px, 11vw, 64px); letter-spacing: -.03em; color: var(--c);
}
.drawer nav a.active { background: var(--c); color: var(--ink); }
.drawer-foot { display: flex; flex-wrap: wrap; gap: 12px; padding: 20px var(--x); }
.drawer-foot .langs button { min-height: 48px; }
</style>
