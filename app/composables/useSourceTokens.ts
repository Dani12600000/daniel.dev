export type Token = [char: string, color: string]

const INK = '#0B0D12'
export const SYNTAX = {
  ink: INK,
  paper: '#F4F1E8',
  coral: '#FF5A3C',
  yellow: '#FFC629',
  blue: '#5B8CFF',
  mint: '#2FE0A0',
  grey: '#7C8394',
  punctuation: '#B9BDC9',
} as const

const RE = /(\/\/[^\n]*|<!--[\s\S]*?-->)|("[^"\n]*"|'[^'\n]*'|`[^`\n]*`)|\b(const|let|while|for|if|else|return|await|async|import|from|new|of|true|false|null|export|default)\b|(\d+)|([\wà-ú]+)(?=\()|([\wà-ú]+)|(\S)/g

/** Real source code as coloured characters, the way an editor would paint it. Adapted from the reel. */
export const sourceTokens = (source: string): Token[] => {
  const out: Token[] = []
  for (const m of source.matchAll(RE)) {
    const color = m[1] ? SYNTAX.grey : m[2] ? SYNTAX.yellow : m[3] ? SYNTAX.coral : m[4] ? SYNTAX.mint
      : m[5] ? SYNTAX.blue : m[6] ? SYNTAX.paper : SYNTAX.punctuation
    for (const ch of m[0]) if (ch.trim()) out.push([ch, color])
  }
  return out
}
