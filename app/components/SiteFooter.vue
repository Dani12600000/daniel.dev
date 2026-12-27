<script setup lang="ts">
const content = useSiteContent()
const site = computed(() => content.value.site)
const stats = computed(() => content.value.site.stats)
const footer = computed(() => content.value.footer)

interface GithubStats {
  totalCommits: number
  totalRepos: number
}

const { data: githubStats } = await useFetch<GithubStats>('/api/github-stats', {
  // The static file has no extension, so hosts do not send it as JSON.
  responseType: 'json',
})
const locale = useLocale()
const totalCommits = computed(() => {
  if (githubStats.value?.totalCommits) {
    return new Intl.NumberFormat(locale.value === 'pt' ? 'pt-PT' : 'en-GB').format(githubStats.value.totalCommits)
  }
  return stats.value.commits
})
const totalRepos = computed(() => githubStats.value?.totalRepos ?? 0)
const statusLabels = computed(() => content.value.ui.statusLabels)
</script>

<template>
  <footer class="footer">
    <p class="open"><span class="sq" aria-hidden="true" />{{ site.availability }}</p>
    <p>{{ statusLabels.projects }} <b>{{ totalRepos }}</b></p>
    <p>{{ statusLabels.commits }} <b>{{ totalCommits }}</b></p>
    <p class="end"><a :href="`mailto:${footer.email}`">{{ footer.email }}</a></p>
    <p>{{ footer.colophon }}</p>
  </footer>
</template>

<style scoped>
.footer { display: flex; flex-wrap: wrap; gap: 12px 40px; padding: 40px var(--x) 72px; font-size: 14px; color: var(--grey); }
.footer b { font-weight: 800; color: var(--mint); }
.open { color: var(--paper); font-weight: 800; }
.sq { display: inline-block; width: .7em; height: .7em; margin-right: 10px; background: var(--mint); }
.end { margin-left: auto; }
.end a { color: var(--blue); }
.end a:hover { background: var(--blue); color: var(--ink); }
@media (max-width: 900px) { .footer { flex-direction: column; } .end { margin-left: 0; } }
</style>
