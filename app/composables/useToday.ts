const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Build date in the generated HTML; the visitor's own date once the app is running. */
export const useToday = () => useState<string>('today', () => isoDate(new Date()))

export const syncToday = () => {
  useToday().value = isoDate(new Date())
}
