<!-- The mark: a D made of the site's block cursor and a terminal prompt. Same drawing as public/icon.svg. -->
<template>
  <svg class="logo" viewBox="2 2 12 12" aria-hidden="true">
    <path class="logo-cur" d="M2 2h4v12H2z" />
    <path fill="currentColor" d="M7 2h3l4 4v4l-4 4H7v-3h2l2-2V7L9 5H7z" />
  </svg>
</template>

<style scoped>
.logo { flex: none; width: 22px; height: 22px; margin-right: 11px; }
.logo-cur { fill: var(--logo, var(--yellow)); transition: fill .2s steps(3); }
</style>
