<script setup lang="ts">
const route = useRoute()
const content = useSiteContent()

onMounted(() => {
  syncToday()
  initLocale()
})
useReveal()
</script>

<template>
  <div :style="{ '--page': pageColor(route.path) }">
    <a href="#main" class="skip-link">{{ content.ui.nav.skip }}</a>
    <MainNav />
    <div id="main" tabindex="-1">
      <slot />
    </div>
    <SiteFooter />
    <MusicPlayer />
    <SiteTerminal />
    <PageSweep />
    <CustomCursor />
  </div>
</template>

<style scoped>
#main { outline: none; }
</style>
