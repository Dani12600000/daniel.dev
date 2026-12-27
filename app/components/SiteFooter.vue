<script setup lang="ts">
const content = useSiteContent()
const site = computed(() => content.value?.site ?? {})
const stats = computed(() => content.value?.site?.stats ?? {})
const footer = computed(() => content.value?.footer ?? {})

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
const statusLabels = computed(() => content.value?.ui?.statusLabels ?? ({} as any))
</script>

<template>
  <footer class="footer">
    <div class="status-strip">
      <span class="status-item">
        <span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--neon);margin-right:6px;box-shadow:0 0 6px var(--neon)" />
        <b>{{ site.availability }}</b>
      </span>
      <span class="status-item">{{ statusLabels.projects }} <b>{{ totalRepos }}</b></span>
      <span class="status-item">{{ statusLabels.commits }} <b>{{ totalCommits }}</b></span>
    </div>
    <div class="footer-right">
      <div class="email">{{ footer.email }}</div>
      <div>{{ footer.colophon }}</div>
    </div>
  </footer>
</template>
