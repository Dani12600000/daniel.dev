/** Adds `is-visible` once an element enters the screen. Called once, in the layout. */
export const useReveal = (selector = '.wipe, .fill') => {
  let observer: IntersectionObserver | undefined
  let mutations: MutationObserver | undefined

  onMounted(() => {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-visible')
        observer?.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -8% 0px' })

    const observeNew = () => {
      document.querySelectorAll(selector).forEach((el) => {
        if (!el.classList.contains('is-visible')) observer?.observe(el)
      })
    }
    observeNew()
    mutations = new MutationObserver(observeNew)
    mutations.observe(document.body, { childList: true, subtree: true })
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    mutations?.disconnect()
  })
}
