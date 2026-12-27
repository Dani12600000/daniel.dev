/*
 * New Year's Eve. Loaded only by the 2026 design (public/2026).
 * Last minute: a prompt with the time left. Last ten seconds: the reel's countdown, full screen.
 * At midnight (visitor's clock) the 2027 site takes over.
 * Preview any time with ?passagem: midnight is then 15 seconds away.
 */
(function () {
  var ROOT = '/daniel.dev/', OLD = ROOT + '2026/'
  var demo = /[?&]passagem\b/.test(location.search)
  var END = demo ? Date.now() + 15000 : +new Date(2027, 0, 1)
  var INK = '#0B0D12', PAPER = '#F4F1E8', COLORS = ['#5B8CFF', '#FFC629', '#FF5A3C', '#2FE0A0'] // 1, 2, 3, 4…
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  var CODE = 'const ano = new Ano(2027); await ano.start(); let sonhos = ["criar", "crescer", "ajudar"]; for (const s of sonhos) { comecar(s); } while (true) { tentar(); melhorar(); celebrar(); } if (medo) { ir(); } amigos.map(p => abracar(p)); return "feliz ano novo";'.replace(/\s/g, '')
  var bar, stage, started = false, gone = false

  function left() { return END - Date.now() }
  function go(path) {
    if (gone) return
    gone = true
    location.replace(path + (demo ? '?2027' : ''))
  }

  function showBar(ms) {
    if (!bar) {
      bar = document.createElement('div')
      bar.setAttribute('role', 'timer')
      bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99998;padding:14px 24px;color:' + INK + ';font:700 16px "JetBrains Mono",monospace;display:flex;justify-content:space-between;gap:16px'
      bar.innerHTML = '<span>$ git push 2027</span><span></span>'
      document.body.appendChild(bar)
    }
    var s = Math.ceil(ms / 1000)
    bar.lastChild.textContent = '00:' + (s < 10 ? '0' : '') + s
    var p = (1 - ms / 60000) * 100
    bar.style.background = 'linear-gradient(90deg,#FFC629 ' + p + '%,' + PAPER + ' ' + p + '%)'
  }

  function start() {
    started = true
    var font = new FontFace('JB', 'url(' + ROOT + 'fonts/jetbrains-mono-latin-800-normal.woff2)', { weight: '800' })
    font.load().then(function (f) { document.fonts.add(f) }).catch(function () {}).then(countdown)
  }

  function countdown() {
    stage = document.createElement('div')
    stage.style.cssText = 'position:fixed;inset:0;z-index:99999;background:' + INK + ';cursor:none'
    var cv = document.createElement('canvas'), live = document.createElement('p')
    cv.style.cssText = 'display:block;width:100%;height:100%'
    cv.setAttribute('aria-hidden', 'true')
    live.setAttribute('aria-live', 'assertive')
    live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0'
    stage.appendChild(cv)
    stage.appendChild(live)
    document.body.appendChild(stage)
    document.documentElement.style.overflow = 'hidden'

    var g = cv.getContext('2d', { alpha: false }), W, H, dpr, cw, ch, masks = {}, said = 0
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2)
      W = innerWidth; H = innerHeight
      cv.width = W * dpr; cv.height = H * dpr
      ch = Math.max(17, Math.min(W, H) / 27); cw = ch * 0.75
      masks = {}
    }
    function mask(label) {
      if (masks[label]) return masks[label]
      var o = document.createElement('canvas'), q = o.getContext('2d', { willReadFrequently: true })
      o.width = W; o.height = H
      var em = Math.min(H * 1.12, (W * 0.94) / (0.6 * label.length))
      q.font = '800 ' + em + 'px JB, monospace'; q.textAlign = 'center'
      q.fillText(label, W / 2, H / 2 + em * 0.365)
      var d = q.getImageData(0, 0, W, H).data, cells = []
      for (var r = 0; r * ch < H; r++) for (var c = 0; c * cw < W; c++) {
        var s = 0, n = 0
        for (var y = 2; y < ch; y += 4) for (var x = 2; x < cw; x += 4) {
          var px = Math.floor(c * cw + x), py = Math.floor(r * ch + y)
          n++
          if (px < W && py < H && d[(py * W + px) * 4 + 3] > 127) s++
        }
        cells.push({ r: r, c: c, x: c * cw + cw / 2, y: r * ch + ch / 2, on: s / n > 0.5 })
      }
      return (masks[label] = cells)
    }
    function digit(ms) {
      var n = Math.ceil(ms / 1000), u = n - ms / 1000, color = COLORS[(n - 1) % 4], cells = mask(String(n))
      if (n !== said) { said = n; live.textContent = n }
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.globalAlpha = 1; g.fillStyle = color; g.fillRect(0, 0, W, H)
      if (!calm) {
        var z = 1 + 0.1 * Math.exp(-u * 9) + u * 0.035
        g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2)
      }
      g.font = '800 ' + ch * 1.02 + 'px JB, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'
      var step = calm ? 0 : Math.floor((10 - ms / 1000) * 15) + 200
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i], k = c.r * 45 + c.c + (c.r % 2 ? step : -step) + CODE.length * 40, t = CODE[k % CODE.length]
        g.fillStyle = INK
        if (c.on) {
          g.globalAlpha = 1; g.fillRect(c.x - cw / 2 - 0.4, c.y - ch / 2 - 0.4, cw + 0.8, ch + 0.8)
          g.globalAlpha = 0.9; g.fillStyle = color; g.fillText(t, c.x, c.y + 1)
        } else {
          var D = Math.hypot(c.x - W / 2, c.y - H / 2)
          g.globalAlpha = 0.17 + (calm ? 0 : 0.7 * Math.exp(-Math.pow((D - u * W * 1.6) / (W * 0.1), 2)))
          g.fillText(t, c.x, c.y + 1)
        }
      }
    }
    // Silence: only the cursor is left, where the new home page picks it up.
    function silence(u) {
      var p = 1 - Math.pow(1 - Math.min(1, u / 0.25), 5), s = Math.min(W, H) * 0.1
      var w = W + (s * 0.54 - W) * p, h = H + (s - H) * p
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.globalAlpha = 1; g.fillStyle = INK; g.fillRect(0, 0, W, H)
      g.fillStyle = PAPER; g.fillRect((W - w) / 2, (H - h) / 2, w, h)
    }
    function frame() {
      var ms = left()
      if (ms > 0) digit(Math.min(ms, 9999.9))
      else if (!calm && ms > -700) silence(-ms / 1000)
      else {
        try { sessionStorage.removeItem('dd.intro') } catch (e) {}
        return go(ROOT)
      }
      requestAnimationFrame(frame)
    }
    size()
    addEventListener('resize', size)
    frame()
  }

  function tick() {
    var ms = left()
    if (started) { if (ms < -3000) go(ROOT); return }
    if (ms <= 0) return go(ROOT + location.pathname.slice(OLD.length))
    if (ms <= 60000) showBar(ms)
    if (ms <= 10000) start()
  }
  tick()
  setInterval(tick, 250)
  document.addEventListener('visibilitychange', tick)
})()
