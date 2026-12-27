// This design goes live when the year turns, so it never shows an earlier date.
const LAUNCH = '2027-01-01'

const isoDate = (d: Date) => {
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  return iso > LAUNCH ? iso : LAUNCH
}

/** Build date in the generated HTML; the visitor's own date once the app is running. */
export const useToday = () => useState<string>('today', () => isoDate(new Date()))

export const syncToday = () => {
  useToday().value = isoDate(new Date())
}
