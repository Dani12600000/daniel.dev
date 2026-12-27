/** Each section owns one syntax colour: navigation, page head and transition all use it. */
export const pageColor = (path: string) => {
  if (path.startsWith('/work')) return 'var(--yellow)'
  if (path.startsWith('/skills')) return 'var(--blue)'
  if (path.startsWith('/about')) return 'var(--mint)'
  if (path.startsWith('/contact')) return 'var(--coral)'
  return 'var(--paper)'
}
