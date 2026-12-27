import en from '~/content/site.en.json'
import pt from '~/content/site.pt.json'
import type { Locale } from './useLocale'

export interface SiteContent {
  site: Record<string, any>
  navigation: Array<{ key: string; num: string; label: string; path: string }>
  languages: Array<{ code: string; active: boolean }>
  hero: Record<string, any>
  nowCard: Record<string, any>
  terminalCard: Record<string, any>
  stats: Array<{ k: string; v: string }>
  projects: Array<any>
  skills: { legend: string; groups: Array<{ group: string; items: Array<any> }> }
  about: Record<string, any>
  contact: Record<string, any>
  music: Record<string, any>
  footer: Record<string, any>
  ui: Record<string, any>
}

// Bundled with the app, so the generated HTML carries the real text.
const SOURCES: Record<Locale, unknown> = { en, pt }

/** Fills {year} and {age}, the only values that change with the calendar. */
const resolve = (locale: Locale, today: string): SiteContent => {
  const source = SOURCES[locale] as SiteContent
  const year = today.slice(0, 4)
  const born: string = source.about.bio.born
  const age = Number(year) - Number(born.slice(0, 4)) - (today.slice(5) < born.slice(5) ? 1 : 0)
  return JSON.parse(
    JSON.stringify(source).replaceAll('{year}', year).replaceAll('{age}', String(age)),
  )
}

export const useSiteContent = () => {
  const locale = useLocale()
  const today = useToday()
  return computed(() => resolve(locale.value, today.value))
}
