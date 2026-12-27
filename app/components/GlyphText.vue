<script setup lang="ts">
/**
 * Letters made of code. The real text stays in the page (and is what you see
 * without JavaScript); a canvas covers it with characters of this site's own source.
 * Mask, tokens and glyph drawing adapted from the "Feliz 2027" reel.
 */
import homeSource from '~/pages/index.vue?raw'
import { SYNTAX, sourceTokens, type Token } from '~/composables/useSourceTokens'

const props = withDefaults(defineProps<{
  /** Use \n to break lines. */
  text: string
  tag?: string
  source?: string
  /** Colour under the letters. When set, letters are solid ink with code cut out of them. */
  on?: 'yellow' | 'blue' | 'mint' | 'coral'
  /** Largest font size, in svh. */
  max?: number
  /** `burst`: a lone cursor explodes into the letters. `write`: a cursor writes them. */
  enter?: 'burst' | 'write' | 'none'
}>(), { tag: 'span', source: homeSource, max: 30, enter: 'write' })

const emit = defineEmits<{ entered: [] }>()

const lines = computed(() => props.text.split('\n'))
const cols = computed(() => Math.max(...lines.value.map(l => [...l].length)))

const root = ref<HTMLElement | null>(null)
const textEl = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const painted = ref(false)

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
const rnd = (n: number) => {
  let x = Math.imul(n ^ 0x9E3779B9, 0x85EBCA6B)
  x ^= x >>> 13
  x = Math.imul(x, 0xC2B2AE35)
  x ^= x >>> 16
  return (x >>> 0) / 4294967296
}

const BURST = 1.5
const WRITE = 0.7
const FLOW_MS = 170
const FONT = '"JetBrains Mono", "JetBrains Mono Symbols", monospace'

let tokens: Token[] = []
let sprite: HTMLCanvasElement | null = null
let spriteIndex: number[] = []
let cells: { x: number; y: number; r: number; c: number }[] = []
let off = new Float32Array(0) // dx, dy, vx, vy per cell
let em = 0
let cw = 0
let ch = 0
let dpr = 1
let box = { w: 0, h: 0 }
let pad = { l: 0, t: 0, r: 0, b: 0 }
let center = { x: 0, y: 0 }

let raf = 0
let phase: 'wait' | 'enter' | 'idle' = 'wait'
let enterAt = 0
let step = 0
let lastStep = 0
let visible = false
let moving = false
let reduced = false
let alive = true
const pointer = { x: -1e4, y: -1e4, on: false }

const buildSprite = () => {
  const keys = new Map<string, number>()
  spriteIndex = tokens.map(([char, color]) => {
    const key = char + color
    if (!keys.has(key)) keys.set(key, keys.size)
    return keys.get(key)!
  })
  const sw = Math.round(cw * dpr)
  const sh = Math.round(ch * dpr)
  sprite = document.createElement('canvas')
  sprite.width = sw * keys.size
  sprite.height = sh
  const g = sprite.getContext('2d')!
  g.font = `800 ${ch * dpr * 1.04}px ${FONT}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const [key, i] of keys) {
    const char = String.fromCodePoint(key.codePointAt(0)!)
    const color = key.slice(char.length)
    g.save()
    g.beginPath()
    g.rect(i * sw, 0, sw, sh)
    g.clip()
    g.fillStyle = props.on ? SYNTAX.ink : color
    g.globalAlpha = props.on ? 1 : 0.24
    g.fillRect(i * sw, 0, sw, sh)
    g.globalAlpha = props.on ? 0.85 : 1
    g.fillStyle = props.on ? SYNTAX[props.on] : color
    g.fillText(char, i * sw + sw / 2, sh * 0.54)
    g.restore()
  }
}

const buildCells = () => {
  const el = textEl.value!
  const style = getComputedStyle(el)
  em = Number.parseFloat(style.fontSize)
  const lh = Number.parseFloat(style.lineHeight)
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  // About 22 characters across each letter; about 12 on phones, which also means fewer glyphs to draw.
  const size = clamp(em / 27, window.innerWidth < 700 ? 4 : 7, 15)
  cw = Math.max(1, Math.round(size * 0.72 * dpr)) / dpr
  ch = Math.max(1, Math.round(size * dpr)) / dpr

  const rect = el.getBoundingClientRect()
  box = { w: rect.width, h: rect.height }
  const m = em * 0.25
  const w = Math.ceil(box.w + m)
  const h = Math.ceil(box.h + 2 * m)
  const o = document.createElement('canvas')
  o.width = w
  o.height = h
  const g = o.getContext('2d', { willReadFrequently: true })!
  g.font = `800 ${em}px ${FONT}`
  const fm = g.measureText('M')
  const baseline = (lh - fm.fontBoundingBoxAscent - fm.fontBoundingBoxDescent) / 2 + fm.fontBoundingBoxAscent
  lines.value.forEach((line, i) => {
    let x = 0
    for (const char of line) {
      g.fillText(char, x, m + baseline + i * lh)
      x += em * 0.6
    }
  })
  const data = g.getImageData(0, 0, w, h).data
  cells = []
  const sx = Math.max(1, Math.floor(cw / 4))
  const sy = Math.max(1, Math.floor(ch / 4))
  for (let r = 0; r * ch < h; r++) {
    for (let c = 0; c * cw < w; c++) {
      let hit = 0
      let n = 0
      for (let y = sy / 2; y < ch; y += sy) {
        for (let x = sx / 2; x < cw; x += sx) {
          const px = Math.floor(c * cw + x)
          const py = Math.floor(r * ch + y)
          n++
          if (px < w && py < h && data[(py * w + px) * 4 + 3]! > 127) hit++
        }
      }
      if (hit / n > 0.42) cells.push({ x: c * cw, y: r * ch - m, r, c })
    }
  }
  off = new Float32Array(cells.length * 4)
}

/** Room around the text for glyphs to move in; the whole screen during the burst. */
const place = (full: boolean) => {
  const rect = root.value!.getBoundingClientRect()
  const vw = document.documentElement.clientWidth
  if (full) {
    pad = { l: rect.left, t: rect.top, r: vw - rect.right, b: window.innerHeight - rect.bottom }
    center = { x: vw / 2 - rect.left, y: window.innerHeight / 2 - rect.top }
  } else {
    const p = Math.max(24, em * 0.3)
    pad = { l: Math.min(p, rect.left), t: p, r: Math.min(p, Math.max(0, vw - rect.right)), b: p }
  }
  const el = canvas.value!
  const w = rect.width + pad.l + pad.r
  const h = rect.height + pad.t + pad.b
  el.width = Math.round(w * dpr)
  el.height = Math.round(h * dpr)
  Object.assign(el.style, { left: `${-pad.l}px`, top: `${-pad.t}px`, width: `${w}px`, height: `${h}px` })
}

const physics = () => {
  const R = Math.max(56, em * 0.42)
  let energy = 0
  for (let i = 0; i < cells.length; i++) {
    const k = i * 4
    let dx = off[k]!, dy = off[k + 1]!, vx = off[k + 2]!, vy = off[k + 3]!
    if (pointer.on) {
      const ax = cells[i]!.x + dx - pointer.x
      const ay = cells[i]!.y + dy - pointer.y
      const d = Math.hypot(ax, ay) || 1
      if (d < R) {
        const f = (1 - d / R) * 5.5
        vx += (ax / d) * f
        vy += (ay / d) * f
      }
    }
    vx = (vx - dx * 0.09) * 0.8
    vy = (vy - dy * 0.09) * 0.8
    dx += vx
    dy += vy
    off[k] = dx
    off[k + 1] = dy
    off[k + 2] = vx
    off[k + 3] = vy
    energy = Math.max(energy, Math.abs(dx) + Math.abs(dy) + Math.abs(vx) + Math.abs(vy))
  }
  moving = energy > 0.15
  if (!moving) off.fill(0)
}

const draw = (t: number) => {
  const g = canvas.value?.getContext('2d')
  if (!g || !sprite) return
  const sw = Math.round(cw * dpr)
  const sh = sprite.height
  const L = tokens.length
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.clearRect(0, 0, g.canvas.width, g.canvas.height)
  // Whole device pixels, so solid letters have no seams.
  const ox = Math.round(pad.l * dpr)
  const oy = Math.round(pad.t * dpr)

  const burst = phase === 'enter' && props.enter === 'burst'
  const fly = t - 0.22
  if (burst && fly < 0) {
    const size = em * 0.34
    g.fillStyle = SYNTAX.paper
    g.fillRect(ox + (center.x - size * 0.27) * dpr, oy + (center.y - size / 2) * dpr, size * 0.54 * dpr, size * dpr)
    return
  }
  const edge = phase === 'enter' && props.enter === 'write' ? (t / WRITE) * (box.w + cw) : Number.POSITIVE_INFINITY

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i]!
    if (cell.x > edge) continue
    let x = cell.x + off[i * 4]!
    let y = cell.y + off[i * 4 + 1]!
    if (burst) {
      const R = rnd(cell.r * 131 + cell.c)
      const R2 = rnd(cell.r * 17 + cell.c * 3)
      const a = R * 6.283
      const d = (0.25 + R2 * 0.75) * Math.max(g.canvas.width, g.canvas.height) / dpr * 0.6 * (1 - Math.exp(-fly * 4.5))
      const p = io(seg(fly, 0.14 + R * 0.2, 0.8 + R * 0.45))
      x = (center.x + Math.cos(a) * d) * (1 - p) + x * p
      y = (center.y + Math.sin(a) * d) * (1 - p) + y * p
    }
    const k = cell.r * 61 + cell.c + (cell.r % 2 ? step : -step)
    const s = spriteIndex[((k % L) + L) % L]!
    g.drawImage(sprite, s * sw, 0, sw, sh, ox + Math.round(x * dpr), oy + Math.round(y * dpr), sw, sh)
  }
  if (edge < Number.POSITIVE_INFINITY) {
    g.fillStyle = props.on ? SYNTAX.ink : SYNTAX.paper
    const w = em * 0.28
    g.fillRect(ox + Math.min(edge, box.w - w) * dpr, oy, w * dpr, box.h * dpr)
  }
  if (burst && fly < 0.18) {
    g.globalAlpha = (1 - fly / 0.18) ** 2 * 0.5
    g.fillStyle = SYNTAX.paper
    g.fillRect(0, 0, g.canvas.width, g.canvas.height)
    g.globalAlpha = 1
  }
}

const finishEnter = () => {
  if (phase !== 'enter') return
  phase = 'idle'
  removeSkip()
  place(false)
  draw(0)
  emit('entered')
}

const tick = (now: number) => {
  raf = 0
  if (!alive || !visible || document.hidden) return
  let dirty = false
  if (phase === 'enter') {
    const t = (now - enterAt) / 1000
    if (t >= (props.enter === 'burst' ? BURST : WRITE)) finishEnter()
    else dirty = true
  }
  if (now - lastStep > FLOW_MS) {
    lastStep = now
    step++
    dirty = true
  }
  if (phase === 'idle' && (pointer.on || moving)) {
    physics()
    dirty = true
  }
  if (dirty) draw((now - enterAt) / 1000)
  raf = requestAnimationFrame(tick)
}
const wake = () => {
  if (!raf && !reduced && alive && visible && phase !== 'wait') raf = requestAnimationFrame(tick)
}

const SKIP = ['pointerdown', 'wheel', 'touchmove', 'keydown', 'scroll'] as const
const removeSkip = () => SKIP.forEach(e => window.removeEventListener(e, finishEnter))

const start = () => {
  if (phase !== 'wait') return
  if (reduced || props.enter === 'none') {
    phase = 'idle'
    draw(0)
    emit('entered')
  } else {
    phase = 'enter'
    enterAt = performance.now()
    if (props.enter === 'burst') {
      place(true)
      SKIP.forEach(e => window.addEventListener(e, finishEnter, { passive: true }))
    }
    draw(0)
  }
  painted.value = true
  wake()
}

const rebuild = () => {
  if (!alive || !textEl.value || !canvas.value) return
  // The script half of a component has every syntax colour; templates are mostly strings.
  tokens = sourceTokens(props.source.split('<\/script>')[0]!)
  buildCells()
  buildSprite()
  if (phase === 'enter') finishEnter()
  place(false)
  if (phase === 'idle') draw(0)
}

const onPointer = (e: PointerEvent) => {
  if (reduced || !visible || !root.value || e.pointerType === 'touch') return
  const rect = root.value.getBoundingClientRect()
  pointer.x = e.clientX - rect.left
  pointer.y = e.clientY - rect.top
  const m = em * 0.5
  pointer.on = pointer.x > -m && pointer.y > -m && pointer.x < rect.width + m && pointer.y < rect.height + m
  if (pointer.on) wake()
}

let io1: IntersectionObserver | undefined
let ro: ResizeObserver | undefined
let resizeTimer: number | undefined

onMounted(async () => {
  reduced = prefersReducedMotion()
  await Promise.all([document.fonts.load(`800 40px "JetBrains Mono"`, 'aã'), document.fonts.load(`800 40px "JetBrains Mono Symbols"`, '→')])
    .catch(() => {})
  if (!alive || !root.value) return
  rebuild()

  io1 = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    if (visible && phase === 'wait') start()
    else if (visible) wake()
  }, { rootMargin: '0px 0px -5% 0px' })
  io1.observe(root.value)

  let width = root.value.clientWidth
  let height = root.value.clientHeight
  ro = new ResizeObserver(() => {
    const el = root.value
    if (!el || (el.clientWidth === width && el.clientHeight === height)) return
    width = el.clientWidth
    height = el.clientHeight
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(rebuild, 60)
  })
  ro.observe(root.value)
  window.addEventListener('pointermove', onPointer, { passive: true })
  document.addEventListener('visibilitychange', wake)
})

watch(() => [props.text, props.on, props.source], () => rebuild(), { flush: 'post' })

onBeforeUnmount(() => {
  alive = false
  cancelAnimationFrame(raf)
  window.clearTimeout(resizeTimer)
  removeSkip()
  io1?.disconnect()
  ro?.disconnect()
  window.removeEventListener('pointermove', onPointer)
  document.removeEventListener('visibilitychange', wake)
})
</script>

<template>
  <component
    :is="tag"
    ref="root"
    class="glyph no-scramble"
    :class="{ painted, solid: on }"
    :style="{ '--cols': cols, '--rows': lines.length, '--max': `${max}svh` }"
  >
    <span ref="textEl" class="glyph-text"><template v-for="(line, i) in lines" :key="i"><br v-if="i">{{ line }}</template></span>
    <canvas ref="canvas" aria-hidden="true" />
  </component>
</template>

<style scoped>
.glyph { display: block; position: relative; container-type: inline-size; margin: 0; font-weight: 800; }
.glyph-text {
  display: block;
  font: 800 min(calc(100cqw / (var(--cols) * .6)), var(--max)) / .88 var(--mono);
  font-variant-ligatures: none;
  letter-spacing: 0;
  white-space: nowrap;
  padding-bottom: .06em;
}
/* Headings with descenders need air between lines. */
.solid .glyph-text { line-height: 1; }
.glyph canvas { position: absolute; z-index: 2; pointer-events: none; max-width: none; }
.painted .glyph-text { color: transparent; }
.painted .glyph-text::selection { background: var(--yellow); color: var(--ink); }
</style>
