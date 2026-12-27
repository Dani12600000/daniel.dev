/** Whether the full-screen terminal is open. */
export const useTerminal = () => useState('terminal', () => false)
/** Set by `play reel`: the next reel player on screen starts with sound. */
export const useReelRequest = () => useState('reel-request', () => false)
