export type Locale = 'en' | 'pt'

export const SUPPORTED_LOCALES: Locale[] = ['en', 'pt']
const STORAGE_KEY = 'daniel.dev.locale'

export const useLocale = () => useState<Locale>('locale', () => 'en')

/** False until the visitor's language is known: only a switch made by them scrambles the text. */
export const useLocaleReady = () => useState('locale-ready', () => false)

/** Runs after hydration: the generated HTML is always in English. */
export const initLocale = () => {
  const locale = useLocale()
  const saved = window.localStorage.getItem(STORAGE_KEY) as Locale | null

  if (saved && SUPPORTED_LOCALES.includes(saved)) {
    locale.value = saved
  } else if ((window.navigator.language || 'en').toLowerCase().startsWith('pt')) {
    locale.value = 'pt'
  }

  document.documentElement.lang = locale.value
  const ready = useLocaleReady()
  nextTick(() => { ready.value = true })
}

export const setLocale = (next: Locale) => {
  const locale = useLocale()
  if (locale.value === next) return
  locale.value = next
  window.localStorage.setItem(STORAGE_KEY, next)
  document.documentElement.lang = next
}
