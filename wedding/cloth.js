/* cloth.js: the tied cloth and its rings.
   One canvas lies over the page and carries every ring. In the beginning each ring is a tied knot;
   when the thread is pulled a wave runs over the cloth, the knots open and the rings take their places.
   Pictures are lists of points {x, y, s, c, o}: place, size, dye, dye in which it was laid. They are laid in rows along lines, the way the craft does it.
   For a function there are nine: sun, hand, dhol, fire, palace, rings, lanterns, garlands, feast. Each is a function of the width and height of its place. */
(function () {
'use strict'

const TAU = Math.PI * 2
const clamp = (v, a, b) => v < a ? a : v > b ? b : v
const mix = (a, b, t) => a + (b - a) * t
function seeded (n) { return () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
function sheet (w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }

/* ---------- 1. Cloth relief ---------- */

// smooth noise that repeats after `n` cells
function noiseTile (n, rnd) {
  const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = rnd()
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
    const a = ((xi % n) + n) % n, b = ((yi % n) + n) % n, c = (a + 1) % n, d = (b + 1) % n
    return mix(mix(g[b * n + a], g[b * n + c], fx), mix(g[d * n + a], g[d * n + c], fx), fy)
  }
}

// light from the upper left on a height field that repeats at its edges
function light (h, w, ht, k, put) {
  for (let y = 0; y < ht; y++) {
    const up = ((y - 1 + ht) % ht) * w, dn = ((y + 1) % ht) * w, me = y * w
    for (let x = 0; x < w; x++) {
      const gx = h[me + (x + 1) % w] - h[me + (x - 1 + w) % w], gy = h[dn + x] - h[up + x]
      put(me + x, (gx * 0.62 + gy * 0.78) * k)
    }
  }
}

// the crinkle that stays in the cloth after the knots are open: thin silk, many fine folds that run
// down the cloth, a little pucker everywhere, and the weave. Transparent light and shadow, one tile
function crinkle (size, scale, strength) {
  const w = Math.round(size * scale), rnd = seeded(41), h = new Float32Array(w * w), warp = noiseTile(5, rnd)
  const soft = (nx, ny) => { const g = Array.from({ length: nx * ny }, rnd); return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const a = ((xi % nx) + nx) % nx, b = (((yi % ny) + ny) % ny) * nx, c = (a + 1) % nx, d = (((yi + 1) % ny + ny) % ny) * nx; return mix(mix(g[b + a], g[b + c], fx), mix(g[d + a], g[d + c], fx), fy) } }
  // cells across, cells down, how far the folds sway, depth
  const lay = [[6, 2, .05, 2.1], [14, 4, .035, 1.5], [29, 9, .02, .85], [54, 19, .012, .34]].map(l => [soft(l[0], l[1]), ...l]), pucker = soft(27, 27), grain = soft(110, 110)
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const v = y / w, u = x / w + (warp(x / w * 5, v * 5) - .5) * .075; let z = 0
    for (const [n, nx, ny, sway, amp] of lay) { const q = n((u + Math.sin(TAU * (v + nx * .13)) * sway) * nx, v * ny); z += amp * (q * .6 + (1 - Math.abs(2 * q - 1)) * .4) }
    h[y * w + x] = z + pucker(x / w * 27, v * 27) * .6 + grain(x / w * 110, v * 110) * .07
  }
  const c = sheet(w, w), g = c.getContext('2d'), im = g.createImageData(w, w), d = im.data
  light(h, w, w, strength * scale, (i, l) => {
    const p = i * 4, x = i % w, y = i / w | 0, s = -l * .8 + (((x + (y & 1)) & 1) ? .035 : -.035) // the last part is the weave
    if (s > 0) { d[p] = 255; d[p + 1] = 226; d[p + 2] = 206; d[p + 3] = Math.min(34, s * 66) } else { d[p] = 24; d[p + 1] = 0; d[p + 2] = 10; d[p + 3] = Math.min(62, -s * 104) } })
  g.putImageData(im, 0, 0); return c
}

// the lattice in which the cloth is tied: every second row stands in the gap of the one before
function lattice (a) {
  const G = 14, b = a * .88, rnd = seeded(7), kn = []
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) kn.push({ x: (i + (j & 1) * .5) * a + (rnd() - .5) * a * .3, y: (j + .5) * b + (rnd() - .5) * b * .3, k: 5 + Math.floor(rnd() * 4), f: rnd() * TAU, r: rnd() })
  return { G, a, b, w: G * a, h: G * b, kn }
}

// gathered cloth between the knots: small peaks, folds running out from every knot
function tiedTile (L, scale) {
  const w = Math.round(L.w * scale), ht = Math.round(L.h * scale), h = new Float32Array(w * ht), sx = L.w / w, sy = L.h / ht, G = L.G
  const nz = noiseTile(15, seeded(3))
  for (let y = 0; y < ht; y++) {
    const py = y * sy, cj = Math.floor(py / L.b)
    for (let x = 0; x < w; x++) {
      const px = x * sx; let d1 = 1e9, d2 = 1e9, k1 = null, ax = 0, ay = 0, sum = 0
      for (let j = cj - 1; j <= cj + 1; j++) {
        const jj = (j + G) % G, oy = (j - jj) * L.b, ci = Math.floor(px / L.a - (jj & 1) * .5 + .5)
        for (let i = ci - 1; i <= ci + 1; i++) {
          const ii = (i + G) % G, q = L.kn[jj * G + ii], dx = px - q.x - (i - ii) * L.a, dy = py - q.y - oy, dd = Math.sqrt(dx * dx + dy * dy)
          sum += Math.exp(-dd / (L.a * .27)) * (.8 + q.r * .5)
          if (dd < d1) { d2 = d1; d1 = dd; k1 = q; ax = dx; ay = dy } else if (dd < d2) d2 = dd
        }
      }
      const u = d1 / L.a, an = Math.atan2(ay, ax), pleat = 1 - Math.abs(Math.sin(an * k1.k * .5 + k1.f + (nz(px / L.w * 15, py / L.h * 15) - .5) * 1.6))
      const n = nz(px / L.w * 15 + 4, py / L.h * 15 + 4), n2 = 1 - Math.abs(2 * nz(px / L.w * 30 + 7, py / L.h * 30) - 1)
      h[y * w + x] = Math.pow(sum, .8) * 1.0 + pleat * pleat * .62 * Math.min(1, u * 6) * Math.exp(-u * 1.5) * Math.min(1, (d2 - d1) / L.a * 2.2) + n * .3 + n2 * n2 * n2 * n2 * .07 * Math.min(1, u * 2)
    }
  }
  return { h, w, ht }
}

const RAMP = [[0, 30, 0, 9], [.3, 88, 5, 22], [.52, 150, 14, 36], [.72, 190, 26, 48], [.9, 226, 70, 84], [1, 250, 150, 146]]
function ramp (t) { t = clamp(t, 0, 1); let i = 1; while (i < RAMP.length - 1 && t > RAMP[i][0]) i++; const a = RAMP[i - 1], b = RAMP[i], u = (t - a[0]) / (b[0] - a[0]); return [mix(a[1], b[1], u), mix(a[2], b[2], u), mix(a[3], b[3], u)] }

function tiedSheet (L, W, H, dpr) {
  const t = tiedTile(L, dpr), tile = sheet(t.w, t.ht), tg = tile.getContext('2d'), im = tg.createImageData(t.w, t.ht), d = im.data
  const lut = []; for (let i = 0; i < 256; i++) lut.push(ramp(i / 255))
  light(t.h, t.w, t.ht, L.a / 17 * dpr * 1.5, (i, l) => { const v = clamp(.46 - l + (t.h[i] - .7) * .22, 0, 1), q = lut[v * 255 | 0], p = i * 4; d[p] = q[0]; d[p + 1] = q[1]; d[p + 2] = q[2]; d[p + 3] = 255 })
  tg.putImageData(im, 0, 0)
  const out = sheet(W * dpr, H * dpr), g = out.getContext('2d')
  g.save(); g.scale(L.w * dpr / t.w, L.h * dpr / t.ht); g.fillStyle = g.createPattern(tile, 'repeat'); g.fillRect(0, 0, W * dpr + 2, H * dpr + 2); g.restore()
  // the big soft folds of a cloth that lies gathered
  const fw = 90, fh = Math.round(fw * H / W), f = sheet(fw, fh), fg = f.getContext('2d'), fi = fg.createImageData(fw, fh), n = noiseTile(32, seeded(19))
  const hh = (x, y) => { const u = x / fw * 390 / 100 * Math.max(1, W / 600), v = y / fw * 390 / 100 * Math.max(1, W / 600), s = u * 1.25 + v * .55 + n(u * .9, v * .7) * 1.6; return Math.sin(s * 2.1) * .5 + n(u * 2.2 + 9, v * 1.4) * .9 }
  for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { const l = (hh(x + 1, y) - hh(x - 1, y)) * .7 + (hh(x, y + 1) - hh(x, y - 1)) * .9, p = (y * fw + x) * 4; if (l < 0) { fi.data[p] = 255; fi.data[p + 1] = 150; fi.data[p + 2] = 140; fi.data[p + 3] = Math.min(80, -l * 210) } else { fi.data[p] = 26; fi.data[p + 2] = 8; fi.data[p + 3] = Math.min(165, l * 460) } }
  fg.putImageData(fi, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(f, 0, 0, out.width, out.height)
  return out
}

/* ---------- 2. Sprites: ring and knot ---------- */

const DYES = [[255, 246, 226], [255, 201, 60], [168, 16, 38], [255, 146, 44], [255, 168, 190], [120, 176, 255], [255, 252, 243]]
const VAR = 8, CELL = 38 // one sprite cell, ring radius 13 inside it

function ringAtlas () {
  const c = sheet(CELL * VAR, CELL * DYES.length), g = c.getContext('2d'), rnd = seeded(23)
  const shapes = []
  for (let v = 0; v < VAR; v++) {
    const rot = Math.PI / 4 + (rnd() - .5) * .8, pow = 3.4 + rnd() * 1.6, sq = .88 + rnd() * .24, w = []
    for (let i = 0; i < 40; i++) w.push(1 + (rnd() - .5) * .07)
    shapes.push({ rot, pow, sq, w, hx: (rnd() - .5) * 3, hy: (rnd() - .5) * 3, hr: 2.7 + rnd() * 1, cr: Array.from({ length: 7 }, () => [rnd() * TAU, 2.5 + rnd() * 3]) })
  }
  const trace = (s, r) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, ca = Math.cos(a), sa = Math.sin(a), q = r * s.w[i % 40] / Math.pow(Math.pow(Math.abs(ca), s.pow) + Math.pow(Math.abs(sa), s.pow), 1 / s.pow), x = ca * q * s.sq, y = sa * q / s.sq, X = x * Math.cos(s.rot) - y * Math.sin(s.rot), Y = x * Math.sin(s.rot) + y * Math.cos(s.rot); i ? g.lineTo(X, Y) : g.moveTo(X, Y) } g.closePath() }
  DYES.forEach((dye, k) => shapes.forEach((s, v) => {
    g.save(); g.translate((v + .5) * CELL, (k + .5) * CELL)
    // folds that keep pointing at the place where the knot sat
    g.lineCap = 'round'
    for (const [a, l] of s.cr) { g.strokeStyle = 'rgba(20,0,8,.20)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); g.lineTo(Math.cos(a) * (13 + l), Math.sin(a) * (13 + l)); g.stroke() }
    g.fillStyle = 'rgba(20,0,8,.15)'; g.save(); g.translate(.5, .8); trace(s, 14); g.fill(); g.restore()
    g.fillStyle = `rgba(${dye},.5)`; trace(s, 13.8); g.fill()
    g.fillStyle = `rgb(${dye})`; trace(s, 12.4); g.fill()
    // fine pleats inside the ring
    g.save(); trace(s, 12.4); g.clip(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + v; g.strokeStyle = 'rgba(90,20,20,.07)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 15, Math.sin(a) * 15); g.stroke() } g.restore()
    // the middle keeps the dye: a hole, so the cloth itself shows
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(s.hx, s.hy, s.hr + 1.1, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(s.hx, s.hy, s.hr, 0, TAU); g.fill()
    g.restore()
  }))
  return c
}

function knotAtlas () { // a small bud of cloth, bound with cotton
  const S = 72, c = sheet(S * 8, S), g = c.getContext('2d'), rnd = seeded(5)
  for (let v = 0; v < 8; v++) {
    const z = .82 + rnd() * .34
    g.save(); g.translate((v + .5) * S, S * .54); g.rotate((rnd() - .5) * 1.5)
    g.fillStyle = 'rgba(16,0,6,.42)'; g.beginPath(); g.ellipse(5, 8, 15 * z, 12, .5, 0, TAU); g.fill()
    g.scale(z, z)
    const l = 9 + rnd() * 5, r = 9 + rnd() * 5, t = 17 + rnd() * 7
    // the puffed tip: crumpled cloth, matt
    g.beginPath(); g.moveTo(-5, 1); g.bezierCurveTo(-l - 5, -5, -l - 1, -t + 2, -4, -t + 1); g.bezierCurveTo(-2, -t + 3, -1, -t - 3, 2, -t); g.bezierCurveTo(4, -t + 3, r, -t + 1, r + 1, -10); g.bezierCurveTo(r + 2, -5, 7, -2, 5, 1); g.closePath()
    const gr = g.createLinearGradient(-l, -t, r, 2); gr.addColorStop(0, '#d4485a'); gr.addColorStop(.42, '#a51c33'); gr.addColorStop(1, '#4e0414'); g.fillStyle = gr; g.fill()
    g.save(); g.clip(); g.lineCap = 'round'
    for (let i = 0; i < 6; i++) { const q = -1 + i * .4 + (rnd() - .5) * .3, ex = q * (l + 1), ey = -t + Math.abs(q) * 7; g.strokeStyle = i % 2 ? 'rgba(255,170,160,.38)' : 'rgba(44,0,12,.6)'; g.lineWidth = i % 2 ? 1.3 : 2; g.beginPath(); g.moveTo(q * 3, 0); g.quadraticCurveTo(q * 7 + (rnd() - .5) * 5, -t * .5, ex, ey); g.stroke() }
    g.restore()
    // the cotton, wound three times
    g.lineCap = 'round'
    g.strokeStyle = 'rgba(30,0,8,.7)'; g.lineWidth = 8.6; g.beginPath(); g.moveTo(-4.4, 3); g.quadraticCurveTo(0, 5, 4.4, 2.6); g.stroke()
    for (let i = 0; i < 3; i++) { const y = -1.2 + i * 2.5; g.strokeStyle = ['#fff4dd', '#f1dfbd', '#d3b88c'][i]; g.lineWidth = 2.3; g.beginPath(); g.moveTo(-5.4 + i * .4, y); g.quadraticCurveTo(0, y + 2.8, 5.4 - i * .4, y - .5); g.stroke() }
    if (v % 3 === 0) { g.strokeStyle = '#f3e3c4'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(5, 2); g.quadraticCurveTo(11, 3, 12 + rnd() * 5, 9); g.stroke() }
    g.restore()
  }
  return { img: c, S, n: 8 }
}

/* ---------- 3. Laying rings: rows along the outline of a shape, rows along lines, small motifs in the field ---------- */

const DEVA = /[\u0900-\u097f]/, face = (t, s) => `${DEVA.test(t) ? '300' : '500'} ${s}px ${DEVA.test(t) ? '"Poppins"' : '"Baloo 2"'}, sans-serif` // thin Devanagari keeps its small loops open

// distance of every filled pixel to the edge of the shape
function inside (a, w, h) {
  const INF = 1e9, f = new Float32Array(w * h), m = Math.max(w, h), v = new Int32Array(m), z = new Float32Array(m + 1), q = new Float32Array(m)
  for (let i = 0; i < f.length; i++) f[i] = a[i] ? INF : 0
  const pass = (n, get, set) => {
    let k = 0; for (let i = 0; i < n; i++) q[i] = get(i); v[0] = 0; z[0] = -INF; z[1] = INF
    for (let i = 1; i < n; i++) { let s; do { const r = v[k]; s = (q[i] + i * i - q[r] - r * r) / (2 * i - 2 * r) } while (s <= z[k] && --k > -1); k++; v[k] = i; z[k] = s; z[k + 1] = INF }
    k = 0; for (let i = 0; i < n; i++) { while (z[k + 1] < i) k++; const r = v[k]; set(i, (i - r) * (i - r) + q[r]) }
  }
  for (let x = 0; x < w; x++) pass(h, i => f[i * w + x], (i, d) => { f[i * w + x] = d })
  for (let y = 0; y < h; y++) pass(w, i => f[y * w + i], (i, d) => { f[y * w + i] = d })
  for (let i = 0; i < f.length; i++) f[i] = Math.sqrt(Math.min(f[i], 1e6)); return f
}

// lines of equal distance, walked to polylines (marching squares)
function levelLines (f, w, h, L) {
  const near = new Map(), pt = new Map()
  const add = (a, b) => { let l = near.get(a); if (l) l.push(b); else near.set(a, [b]); l = near.get(b); if (l) l.push(a); else near.set(b, [a]) }
  const hor = (x, y) => { const id = (y * w + x) * 2; if (!pt.has(id)) { const a = f[y * w + x], b = f[y * w + x + 1]; pt.set(id, [x + (L - a) / (b - a), y]) } return id }
  const ver = (x, y) => { const id = (y * w + x) * 2 + 1; if (!pt.has(id)) { const a = f[y * w + x], b = f[(y + 1) * w + x]; pt.set(id, [x, y + (L - a) / (b - a)]) } return id }
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const i = y * w + x, a = f[i] >= L, b = f[i + 1] >= L, c = f[i + w + 1] >= L, d = f[i + w] >= L
    if (a === b && b === c && c === d) continue
    const e = []; if (a !== b) e.push(hor(x, y)); if (b !== c) e.push(ver(x + 1, y)); if (c !== d) e.push(hor(x, y + 1)); if (d !== a) e.push(ver(x, y))
    if (e.length === 2) add(e[0], e[1]); else if (a) { add(e[0], e[1]); add(e[2], e[3]) } else { add(e[3], e[0]); add(e[1], e[2]) }
  }
  const out = [], seen = new Set()
  for (const s of near.keys()) { if (seen.has(s)) continue; const l = []; let cur = s; while (cur !== undefined && !seen.has(cur)) { seen.add(cur); l.push(pt.get(cur)); cur = near.get(cur).find(n => !seen.has(n)) } if (l.length > 3) out.push(l) }
  return out.sort((a, b) => b.length - a.length)
}

function along (pts, step, closed) { // points at even distances on a line
  const p = closed ? pts.concat([pts[0]]) : pts; let len = 0; for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])
  if (!(len > .5)) return [[p[0][0], p[0][1]]]
  const n = Math.max(1, Math.round(len / step)), st = len / n, out = [[p[0][0], p[0][1]]]; let need = st
  for (let i = 1; i < p.length; i++) { let x = p[i - 1][0], y = p[i - 1][1]; const dx = p[i][0] - x, dy = p[i][1] - y, l = Math.hypot(dx, dy); let at = 0; while (l - at >= need - 1e-6) { at += need; out.push([x + dx * at / l, y + dy * at / l]); need = st } need -= l - at }
  if (closed && out.length > n) out.length = n
  return out
}

// the middle line of thin strokes: the shape is peeled until one pixel is left (Zhang and Suen, but a point with only two neighbours stays: otherwise a thin slanting stroke, like the arms of a k, is eaten from its end), then walked
function middle (a, w, h, cut) {
  const full = a.slice(), dots = []
  const m = new Uint8Array(w * h); let px = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (a[i]) { m[i] = 1; px.push(i) } }
  const o = [-w, 1 - w, 1, 1 + w, w, w - 1, -1, -w - 1]
  for (let go = true; go;) { go = false; for (let s = 0; s < 2; s++) { const del = []; for (const i of px) { let n = 0, t = 0; for (let k = 0; k < 8; k++) { const v = m[i + o[k]]; n += v; if (!v && m[i + o[(k + 1) & 7]]) t++ } if (n < 3 || n > 6 || t !== 1) continue; const N = m[i - w], E = m[i + 1], S = m[i + w], O = m[i - 1]; if (s ? !(N && E && O) && !(N && S && O) : !(N && E && S) && !(E && S && O)) del.push(i) } if (del.length) { go = true; for (const i of del) m[i] = 0; px = px.filter(i => m[i]) } } }
  // take away every pixel the line does not need: then each one has two neighbours, except at ends and crossings
  for (const i of px) { let n = 0, c = 0; for (let k = 0; k < 8; k++) { n += m[i + o[k]]; if (!(k & 1) && !m[i + o[k]] && (m[i + o[k + 1]] || m[i + o[(k + 2) & 7]])) c++ } if (n > 1 && c === 1) m[i] = 0 }
  px = px.filter(i => m[i])
  { // a dot (on the i, the bindi of Hindi) peels away to nothing: it stays as one point
    const st = []; for (let s = 0; s < full.length; s++) { if (!full[s]) continue; let n = 0, sx = 0, sy = 0, has = 0; st.push(s); full[s] = 0; while (st.length) { const i = st.pop(); n++; sx += i % w; sy += i / w | 0; has += m[i]; for (const q of o) if (full[i + q]) { full[i + q] = 0; st.push(i + q) } } if (has < 4 && n > 4) dots.push([[sx / n, sy / n]]) }
  }
  const nb = i => o.map(q => i + q).filter(j => m[j]), deg = new Map(px.map(i => [i, nb(i).length])), used = new Set(), out = []
  const walk = (i, j) => { const l = [i]; let p = i, c = j; for (;;) { l.push(c); if (deg.get(c) !== 2) break; used.add(c); const n = nb(c).filter(q => q !== p && (!used.has(q) || deg.get(q) !== 2)); if (!n.length) break; p = c; c = n.find(q => q !== i) ?? n[0]; if (c === i) { l.push(c); break } } return l }
  for (const i of px) if (deg.get(i) !== 2) { if (!deg.get(i)) out.push([i]); for (const j of nb(i)) if (deg.get(j) !== 2 ? i < j : !used.has(j)) out.push(walk(i, j)) }
  for (const i of px) if (deg.get(i) === 2 && !used.has(i)) { used.add(i); const l = walk(i, nb(i)[0]); l.loop = true; out.push(l) }
  return strokes(out.filter(l => l.length === 1 || l.loop || l.length > cut || (deg.get(l[0]) > 1 && deg.get(l[l.length - 1]) > 1)), w, cut).map(l => {
    let p = l; for (let k = 0; k < 5; k++) p = p.map((q, i) => i && i < p.length - 1 ? [(p[i - 1][0] + q[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + q[1] * 2 + p[i + 1][1]) / 4] : q); p.ends = l.ends; return p }).sort((p, q) => p.ends - q.ends || q.length - p.length).concat(dots)
}

// The peeled line falls apart where strokes meet. Here two pieces that go straight on through a meeting point become one stroke again, as a hand would draw it.
// ends: how many ends of a stroke lie on another one. Strokes without such ends are laid first, the others then start one ring beside them.
function strokes (list, w, cut) {
  const P = i => [i % w, i / w | 0], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), single = list.filter(l => l.length === 1 || l.loop).map(l => Object.assign(l.map(P), { ends: 0 }))
  let open = list.filter(l => l.length > 1 && !l.loop).map(l => l.map(P))
  const root = [], find = i => root[i] === i ? i : root[i] = find(root[i]), at = [], node = p => { let i = at.findIndex(q => far(p, q) < 1.6); if (i < 0) { i = at.length; at.push(p); root.push(i) } return i }
  for (const l of open) { l.a = node(l[0]); l.b = node(l[l.length - 1]) }
  open = open.filter(l => { if (l.length > cut * 1.25 || l.a === l.b) return true; const n = i => open.filter(m => m !== l && (find(m.a) === find(i) || find(m.b) === find(i))).length; if (!n(l.a) || !n(l.b)) return true; root[find(l.a)] = find(l.b); return false }) // a short bridge between two meeting points: both are one
  // the waist of an 8: two long bows between the same two meeting points and a short bar. The bows alone, each for itself, read best
  const same = (l, m) => l !== m && (find(l.a) === find(m.a) && find(l.b) === find(m.b) || find(l.a) === find(m.b) && find(l.b) === find(m.a))
  for (const l of open.filter(l => l.length < cut * 5 && find(l.a) !== find(l.b))) { const m = open.filter(k => same(l, k)); if (m.length === 2 && m.every(k => k.length > l.length * 3.5) && open.every(k => k === l || m.includes(k) || ![k.a, k.b].some(e => find(e) === find(l.a) || find(e) === find(l.b)))) { for (const k of m) k.whole = true; open = open.filter(k => k !== l) } }
  const tips = new Map(); open.forEach((l, i) => { for (const e of [0, 1]) { const n = find(e ? l.b : l.a), t = tips.get(n); if (t) t.push([i, e]); else tips.set(n, [[i, e]]) } })
  const next = new Map(), key = t => t[0] * 2 + t[1], near = Math.round(cut * 1.3), way = ([i, e]) => { const l = open[i], g = k => l[e ? Math.max(0, l.length - 1 - k) : Math.min(l.length - 1, k)], a = g(Math.min(near, l.length >> 2)), b = g(Math.min(near * 3, l.length - 1)), n = far(a, b) || 1; return [(b[0] - a[0]) / n, (b[1] - a[1]) / n] }
  for (const t of tips.values()) {
    if (t.length < 2) continue
    if (t.length === 4 && t.every(([i]) => open[i].length > near * 4 && find(open[i].a) === find(open[i].b))) { for (const [i, e] of t) next.set(i * 2 + e, [i, 1 - e]); continue }
    const d = t.map(way), pairs = []; for (let i = 0; i < t.length; i++) for (let j = 0; j < i; j++) pairs.push([d[i][0] * d[j][0] + d[i][1] * d[j][1], i, j])
    pairs.sort((a, b) => a[0] - b[0]); const done = new Set()
    for (const [c, i, j] of pairs) if (!done.has(i) && !done.has(j) && (c < -.6 || t.length === 2) && !open[t[i][0]].whole) { done.add(i); done.add(j); next.set(key(t[i]), t[j]); next.set(key(t[j]), t[i]) }
  }
  const used = new Set(), res = [], meets = t => tips.get(find(t[1] ? open[t[0]].b : open[t[0]].a)).length > 1
  const run = (i, e) => { // from the end e of piece i through all pieces that follow
    const l = []; let t = [i, e]; const first = t; for (;;) {
      used.add(t[0]); const piece = open[t[0]]; let q = t[1] ? piece.slice().reverse() : piece.slice(); if (l.length) { const n = Math.min(near, q.length >> 2); q.splice(0, n) }
      const end = [t[0], 1 - t[1]], go = next.get(key(end)); if (go) q.length = Math.max(1, q.length - Math.min(near, q.length >> 2))
      l.push(...q); if (!go) { l.ends = piece.whole ? 0 : meets(first) + meets(end); break }
      if (used.has(go[0])) { l.push(l[0]); l.ends = 0; break } t = go
    } return l }
  open.forEach((l, i) => { for (const e of [0, 1]) if (!used.has(i) && !next.has(i * 2 + e)) res.push(run(i, e)) })
  open.forEach((l, i) => { if (!used.has(i)) res.push(run(i, 0)) })
  return res.concat(single)
}

// paint a shape on a hidden sheet and cut out the part that holds something
function mask (w, h, m, draw) {
  const W = Math.ceil(w * RES), H = Math.ceil(h * RES), s = sheet(W, H), g = s.getContext('2d', { willReadFrequently: true }); g.setTransform(...m); g.fillStyle = g.strokeStyle = '#000'; g.lineCap = g.lineJoin = 'round'; draw(g)
  const d = new Uint32Array(g.getImageData(0, 0, W, H).data.buffer); let x0 = W, y0 = H, x1 = 0, y1 = 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[y * W + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  if (x1 < x0) x0 = y0 = x1 = y1 = 0
  const bw = x1 - x0 + 7, bh = y1 - y0 + 7, a = new Uint8Array(bw * bh); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) a[(y - y0 + 3) * bw + x - x0 + 3] = d[y * W + x] >>> 31
  return { a, w: bw, h: bh, x: x0 - 3, y: y0 - 3 }
}

const RES = 1.6 // pixels of the hidden mask per css pixel
class Loom {
  constructor (w, h, p) { this.w = w; this.h = h; this.p = p; this.list = []; this.grid = new Map(); this.o = [0, 0, 1] }
  origin (x, y, k) { this.o = [x, y, k]; return this }
  free (x, y, d) { const g = 12, r = Math.ceil(d / g), a = Math.floor(x / g), b = Math.floor(y / g); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const l = this.grid.get((b + j) * 4096 + a + i); if (l) for (const q of l) if ((q.x - x) ** 2 + (q.y - y) ** 2 < d * d) return false } return true }
  put (x, y, c = 0, p = this.p, d = p * .84, z = .43) { if (d && !this.free(x, y, d)) return false; const q = { x, y, s: p * z, c, o: c }, k = Math.floor(y / 12) * 4096 + Math.floor(x / 12), l = this.grid.get(k); if (l) l.push(q); else this.grid.set(k, [q]); this.list.push(q); return true }
  dot (x, y, c, p) { const o = this.o; return this.put(o[0] + x * o[2], o[1] + y * o[2], c, p) }
  line (pts, c, p = this.p, closed) { const o = this.o; for (const q of along(pts.map(a => [o[0] + a[0] * o[2], o[1] + a[1] * o[2]]), p, closed)) this.put(q[0], q[1], c, p) }
  ring (x, y, r, c, p) { const l = []; for (let i = 0; i < 60; i++) l.push([x + Math.cos(i / 60 * TAU) * r, y + Math.sin(i / 60 * TAU) * r]); this.line(l, c, p, true) }
  disc (x, y, r, c, p = this.p) { const k = this.o[2]; for (let q = r - p * .5 / k; q > p * .35 / k; q -= p / k) this.ring(x, y, q, typeof c === 'function' ? c(q / r) : c, p); this.dot(x, y, typeof c === 'function' ? c(0) : c, p) }
  // edge by edge, so that every corner gets its ring
  edges (pts, c, closed, p) { for (let i = closed ? 0 : 1; i < pts.length; i++) this.line([pts[(i || pts.length) - 1], pts[i]], c, p) }
  // straight rows one under the other, each with its number of rings, centred on x
  rows (x, y, n, c, d = .92) { n.forEach((m, j) => { for (let i = 0; i < m; i++) this.dot(x + i - (m - 1) / 2, y + j * d, typeof c === 'function' ? c(j, i, m) : c) }) }
  // a round place that the field leaves empty
  hold (x, y, r) { const o = this.o; for (let b = -r; b <= r; b += 2) for (let a = -r; a <= r; a += 2) if (a * a + b * b <= r * r) { const q = { x: o[0] + (x + a) * o[2], y: o[1] + (y + b) * o[2] }, k = Math.floor(q.y / 12) * 4096 + Math.floor(q.x / 12), l = this.grid.get(k); if (l) l.push(q); else this.grid.set(k, [q]) } }
  // rows of rings that follow the outline of whatever `draw` paints, from the edge inwards
  shape (draw, { c = 0, p = this.p, rows = 99, thin = true} = {}) {
    const o = this.o, M = mask(this.w, this.h, [o[2] * RES, 0, 0, o[2] * RES, o[0] * RES, o[1] * RES], draw), { w, h } = M, f = inside(M.a, w, h); let top = 0
    for (let i = 0; i < f.length; i++) if (f[i] > top) top = f[i]
    const lay = (L, d) => { for (const l of levelLines(f, w, h, L * RES)) for (const q of along(l.map(a => [(a[0] + M.x) / RES, (a[1] + M.y) / RES]), p, true)) this.put(q[0], q[1], typeof c === 'function' ? c((q[0] - o[0]) / o[2], (q[1] - o[1]) / o[2]) : c, p, d) }
    for (let k = 0; k < rows && (k + .5) * p * RES < top; k++) lay((k + .5) * p, p * .84)
    if (thin) lay(Math.min(.24 * p, .6), p * .9)
    return p
  }
  // one row of a letter: only where there is room, with even steps from the first free place to the last
  lay (row, c, p, d, z) {
    let run = []; const set = () => { if (run.length) { let n = 0; for (let i = 1; i < run.length; i++) n += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]); let k = Math.max(1, Math.round(n / p)); if (n / k > p * 1.14 && n / (k + 1) > p * (d + .03)) k++; for (const a of n < p * .5 ? [run[run.length >> 1]] : along(run, n / k - 1e-4)) this.put(a[0], a[1], c, p, p * d, z) } run = [] }
    for (const a of along(row, .6)) if (this.free(a[0], a[1], p * .92)) run.push(a); else set()
    set()
  }
  // letters: one row in the middle of every stroke, or two rows side by side
  letters (draw, c, p, rows, stroke) {
    const M = mask(this.w, this.h, [RES, 0, 0, RES, 0, 0], draw)
    for (const l of middle(M.a, M.w, M.h, stroke * .4 * RES)) {
      const q = l.map(a => [(a[0] + M.x) / RES, (a[1] + M.y) / RES]); if (q.length < 2) { const [x, y] = q[0]; if (rows === 1) this.put(x, y, c, p, p * .4, .56); else for (const e of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) this.put(x + e[0] * p, y + e[1] * p, c, p, 0, .46); continue }
      if (rows === 1) { this.lay(q, c, p, .7, .5); continue }
      for (const d of [-.5, .5]) this.lay(q.map((a, i) => { const e = q[Math.max(0, i - 3)], f = q[Math.min(q.length - 1, i + 3)], x = f[0] - e[0], y = f[1] - e[1], n = Math.hypot(x, y) || 1; return [a[0] - y / n * p * d, a[1] + x / n * p * d] }), c, p, .76, .46)
    }
  }
  // one row along the edge, inside it straight staggered rows
  weave (draw, c, c2, p = this.p) {
    const o = this.o, M = mask(this.w, this.h, [o[2] * RES, 0, 0, o[2] * RES, o[0] * RES, o[1] * RES], draw), { w, h } = M, f = inside(M.a, w, h)
    for (const l of levelLines(f, w, h, p * .5 * RES)) for (const q of along(l.map(a => [(a[0] + M.x) / RES, (a[1] + M.y) / RES]), p, true)) this.put(q[0], q[1], c, p)
    for (let j = -60; j < 60; j++) for (let i = -40; i < 40; i++) { const x = o[0] + (i + (j & 1) * .5) * p * 1.5, y = o[1] + j * p * .92, X = Math.round(x * RES) - M.x, Y = Math.round(y * RES) - M.y; if (X > 0 && Y > 0 && X < w && Y < h && f[Y * w + X] > p * (c === c2 ? .9 : 1.35) * RES) this.put(x, y, c2, p) }
  }
  // a border as on a real cloth: a double row, and small tied triangles that stand on it
  border (y, dir, c, c2, p = this.p) {
    const n = Math.round(this.w / p), st = this.w / n; for (let i = 0; i <= n; i++) { this.put(i * st, y, c, p); this.put((i + .5) * st, y + dir * p * .95, c2, p) }
    const t = Math.max(3, Math.round(this.w / (p * 6.2))), tw = this.w / t
    for (let i = 0; i < t; i++) for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - r; k++) this.put((i + .5) * tw + (k - (2 - r) / 2) * p, y + dir * p * (2.35 + r * .9), r === 2 ? c2 : c, p)
  }
  // the field: groups of four, in staggered rows, wherever there is room
  field (gap, c, c2, p = this.p, m = 1.5, y0 = 0, y1 = this.h, not = []) { // not: boxes that stay empty
    const nx = Math.max(2, Math.round(this.w / gap)), gx = this.w / nx, ny = Math.max(1, Math.round((y1 - y0) / (gap * .62))), gy = (y1 - y0) / ny, q = p * .62
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = (i + (j & 1) * .5) * gx, y = y0 + j * gy; if (x < p || x > this.w - p || y < y0 + p || y > y1 - p || not.some(b => x > b[0] && y > b[1] && x < b[2] && y < b[3])) continue; if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(a => this.free(x + a[0] * p, y + a[1] * p, p * m))) { this.put(x - q, y, c, p * .86, 0); this.put(x + q, y, c, p * .86, 0); this.put(x, y - q, c2, p * .86, 0); this.put(x, y + q, c2, p * .86, 0) } }
  }
}

/* ---------- 4. The pictures ---------- */

const CREAM = 0, YELLOW = 1, RED = 2, ORANGE = 3, PINK = 4, BLUE = 5, WHITE = 6
const arc = (x, y, rx, ry, a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * TAU; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry] })
const curve = (a, b, c, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]] })

function word (L, text, x, y, maxW, maxH, c, p, least) { // one word in rings, centred on x, y
  const probe = sheet(4, 4).getContext('2d'); probe.font = face(text, 200)
  const m = probe.measureText(text), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight || 1, up = m.actualBoundingBoxAscent, dn = m.actualBoundingBoxDescent, h = up + dn || 1
  const k = Math.min(maxW / w, maxH / h), size = 200 * k, deva = DEVA.test(text), two = window.TWO === undefined ? !deva && size > p * 11 : window.TWO
  p = two ? clamp(size / 17, least * 1.2, p) : clamp(size / (deva ? 17 : 14.5), least * .9, p * 1.2)
  L.origin(0, 0, 1); L.letters(g => { g.font = face(text, size); g.fillText(text, x - w * k / 2 + m.actualBoundingBoxLeft * k, y + (up - dn) * k / 2) }, c, p, two ? 2 : 1, size * (deva ? .05 : .1))
  const x2 = w * k / 2 + p, y2 = h * k / 2 + p * 1.4; return [x - x2, y - y2, x + x2, y + y2] // where the word stands. No flower may lie in there: above a Hindi letter it would read as a dot of the letter
}

// Every picture must be seen on every cloth, so the rings fit their dyes to the colour of the section they lie on. page.js has nothing to do for it:
// only the dye in which a ring was laid (o) counts, whatever c says. On a light cloth (turmeric) light rings vanish and red ones stand out: there the dyes
// change places, unless the picture is laid in red already. On a dark cloth a ring that comes too close to the colour of the cloth takes a lighter dye.
const LIGHT = [RED, CREAM, RED, RED, CREAM, CREAM, WHITE], glow = c => [.2126, .7152, .0722].reduce((s, k, i) => s + k * Math.pow(c[i] / 255, 2.2), .05)
function dress (list, cloth) {
  if (!cloth) return list
  const g = sheet(1, 1).getContext('2d'); g.fillStyle = cloth; g.fillRect(0, 0, 1, 1); const u = glow(g.getImageData(0, 0, 1, 1).data), laid = q => q.o ?? q.c
  const to = u < .3 ? DYES.map((d, i) => glow(d) / u > 2.6 ? i : i === RED ? YELLOW : CREAM) : list.some(q => laid(q) === RED) ? DYES.map((d, i) => i) : LIGHT
  for (const q of list) q.c = to[laid(q)]
  return list
}
// four of them are drawn in ring widths, 43 across and 41 down: so they look the same in every box
const inRings = draw => (w, h) => {
  const p = Math.min(w / 43, h / 41, 12.6), L = new Loom(w, h, p); L.origin(w / 2, h / 2, p); draw(L, p)
  L.origin(0, 0, 1); L.field(Math.max(p, 8.6) * 6.4, CREAM, YELLOW, p * .88, 2.3); return L.list
}

const PICTURES = {
  names (w, h, a, b) {
    const big = w > 520, p = big ? 11.5 : 8.8, L = new Loom(w, h, p), edge = p * 5.4, room = h - edge * 2 - p * 2, mh = room * .415, mid = h / 2
    L.border(p * .6, 1, CREAM, YELLOW); L.border(h - p * .6, -1, CREAM, YELLOW)
    const y1 = b ? edge + p + mh / 2 : mid, y2 = h - edge - p - mh / 2, least = big ? 5.4 : 4.5
    const not = [word(L, a, w / 2, y1, w * .9, mh, CREAM, p, least)]
    if (b) { // between the names: a flower of seven, and a row to each side
      not.push(word(L, b, w / 2, y2, w * .9, mh, CREAM, p, least)); L.dot(w / 2, mid, CREAM); L.ring(w / 2, mid, p, YELLOW, p, 0)
      for (const s of [-1, 1]) L.line([[w / 2 + s * p * 3, mid], [w / 2 + s * Math.min(w * .3, 190), mid]], YELLOW, p * .84)
    }
    L.field(p * 6.4, YELLOW, CREAM, p * .82, 2.1, edge, h - edge, not)
    return L.list
  },
  number (w, h, text, bare) { // the words under the number are real text, so the rings leave room for them
    const big = w > 520, p = big ? 13 : 9.6, L = new Loom(w, h, p), r = Math.min(w, h) * .47, y = bare ? h / 2 : h / 2 - r * .13
    word(L, text, w / 2, y, Math.min(w * .8, text.length > 3 ? w * .8 : r * 1.36), h * (bare ? .5 : .42), CREAM, p, 6)
    if (!bare) for (let i = -8; i <= 8; i++) for (const j of [0, 1, 2]) { const q = { x: w / 2 + i * r * .075, y: h / 2 + r * (.5 + j * .1) }, k = Math.floor(q.y / 12) * 4096 + Math.floor(q.x / 12); if (L.grid.has(k)) L.grid.get(k).push(q); else L.grid.set(k, [q]) }
    if (text.length < 4) { L.ring(w / 2, h / 2, r, YELLOW); L.ring(w / 2, h / 2, r - p * 1.05, CREAM); const n = Math.round(TAU * r / (p * 4.4)); for (let i = 0; i < n; i++) { const t = i / n * TAU; for (const [d, s] of [[1.2, .8], [1.2, -.8], [2.1, 0]]) { const q = r - p * (1.05 + d), u = t + s * p * .62 / q; L.put(w / 2 + Math.cos(u) * q, h / 2 + Math.sin(u) * q, d > 2 ? YELLOW : CREAM, p * .9) } } }
    L.field(p * 6, YELLOW, CREAM, p * .85, 2)
    return L.list
  },
  sun (w, h) {
    const big = w > 520, p = big ? 12.5 : 9, L = new Loom(w, h, p), k = Math.min(w, h) / 100
    L.origin(w / 2, h / 2, k)
    L.disc(0, 0, 19, q => q > .82 ? CREAM : q > .5 ? RED : q > .3 ? CREAM : RED); L.ring(0, 0, 23.4, RED)
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, long = i % 2 === 0, r = long ? 49 : 40, t = long ? .2 : .13; L.shape(g => { g.beginPath(); g.moveTo(Math.cos(a - t) * 26.5, Math.sin(a - t) * 26.5); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a + t) * 26.5, Math.sin(a + t) * 26.5); g.closePath(); g.fill() }, { c: long ? CREAM : RED }) }
    L.origin(0, 0, 1); L.field(p * 6, RED, CREAM, p * .85, 2.2)
    return L.list
  },
  hand (w, h) {
    const big = w > 520, p = big ? 11 : 7.6, L = new Loom(w, h, p), k = Math.min(w / 92, h / 100)
    L.origin(w / 2 - 3 * k, h / 2, k)
    const F = [[-13, 4, -21.5, -29, 10.6], [-4, 2, -7.5, -42, 11], [5.5, 2, 7.5, -40.5, 11], [14, 5, 21, -29, 9.8]], T = [[15, 24, 30, 12], [30, 12, 37, -5]]
    L.shape(g => {
      for (const f of F) { g.lineWidth = f[4]; g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(f[2], f[3]); g.stroke() }
      g.lineWidth = 11; g.beginPath(); g.moveTo(12, 24); g.quadraticCurveTo(28, 16, 36.5, -4); g.stroke()
      g.beginPath(); g.moveTo(-18.6, 3); g.bezierCurveTo(-20, 20, -14, 30, -12, 38); g.lineTo(-12, 49); g.lineTo(13, 49); g.lineTo(13, 38); g.bezierCurveTo(17, 32, 21, 20, 19, 4); g.closePath(); g.fill()
    }, { c: CREAM, rows: 1, thin: false })
    // the henna: dipped fingertips, a band on every finger, a medallion in the palm, a cuff
    for (const f of F.concat([[23, 19, 36.5, -4, 11]])) {
      const dx = f[2] - f[0], dy = f[3] - f[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, q = p / k
      const at = (d, n) => { for (let i = 0; i < n; i++) { const s = (i - (n - 1) / 2) * q; L.dot(f[2] - ux * d - uy * s, f[3] - uy * d + ux * s, ORANGE) } }
      at(-1.6, 1); at(-1.6 + q * .92, 2); at(-1.6 + q * 1.84, 2); at(-1.6 + q * 2.76, 2); at(-1.6 + q * 4.9, 2); at(-1.6 + q * 5.8, 1)
    }
    L.disc(0, 18, 11.4, q => q > .72 ? ORANGE : q > .4 ? CREAM : ORANGE)
    for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU; L.dot(Math.cos(a) * 14.2, 18 + Math.sin(a) * 14.2, ORANGE) }
    for (const [y, c] of [[38.5, ORANGE], [42, ORANGE], [45.6, ORANGE]]) L.line([[-9, y], [10, y]], c)
    L.origin(0, 0, 1); L.field(p * 8.4, CREAM, ORANGE, p * .95, 2.6)
    return L.list
  },
  dhol (w, h) { // the drum lies on its side, ropes from rim to rim, two sticks over it
    const big = w > 520, p = big ? 11.5 : 8.2, L = new Loom(w, h, p), k = Math.min(w / 108, h / 98), q = p / k
    L.origin(w / 2, h / 2, k)
    const y = 14, R = 23
    // two sticks, crossed over the drum
    const stick = (a, b, c) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * q * .47, y = (b[0] - a[0]) / l * q * .47; for (const s of [-1, 1]) L.line([[a[0] + x * s, a[1] + y * s], [b[0] + x * s, b[1] + y * s]], c) }
    stick([-33, -45], [22, -22], CREAM); stick([33, -45], [3.5, -32.6], YELLOW); stick([-9, -27.4], [-22, -22], YELLOW)
    // the skin and its rim
    L.disc(-32, y, 0, CREAM)
    L.shape(g => { g.beginPath(); g.ellipse(-32, y, 9, R - 4, 0, 0, TAU); g.fill() }, { c: CREAM })
    L.line(arc(-32, y, 9 + q * 1.05, R - 4 + q * 1.05, 0, 1), YELLOW, p, true)
    // the belly of the drum, the far rim
    for (const s of [-1, 1]) L.line(curve([-28, y + s * (R - .5)], [2, y + s * (R + 13)], [34, y + s * (R - 1)]), CREAM)
    L.line(arc(34, y, 9, R - 1, -.25, .25), YELLOW); L.line(arc(34 + q, y, 9, R - 1, -.25, .25), CREAM)
    // the ropes in zigzag, each crossing with its ring
    const n = 5, zz = []; for (let i = 0; i <= n; i++) { const t = -.8 + i * 1.6 / n, a = Math.asin(t); zz.push(i % 2 ? [34 + 9 * Math.cos(a) - q * 1.1, y + (R - 1) * t] : [-32 + (9 + q) * Math.cos(a) + q * 1.1, y + (R - 1) * t]) }
    L.line(zz, YELLOW)
    L.origin(0, 0, 1); L.field(p * 6.4, CREAM, YELLOW, p * .88, 2.3)
    return L.list
  },
  fire (w, h) {
    const big = w > 520, p = big ? 11.5 : 8.6, L = new Loom(w, h, p), k = Math.min(w / 100, h / 98)
    L.origin(w / 2, h / 2, k)
    const flame = (g, s, y) => { g.save(); g.translate(0, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-26, 0, -31, -24, -20, -39); g.bezierCurveTo(-19, -31, -15, -28, -12, -28); g.bezierCurveTo(-16, -46, -4, -54, 3, -68); g.bezierCurveTo(4, -54, 13, -47, 13, -34); g.bezierCurveTo(17, -36, 19, -41, 19, -47); g.bezierCurveTo(31, -28, 27, 0, 0, 0); g.closePath(); g.fill(); g.restore() }
    L.shape(g => flame(g, .42, 20), { c: CREAM })
    L.shape(g => { flame(g, 1.02, 22); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 3; flame(g, .5, 21.4) }, { c: (x, y) => y < -18 + Math.abs(x) * .5 ? ORANGE : YELLOW })
    // the square pit, built in steps
    for (const [y, a, c] of [[27, 27, CREAM], [35, 33, YELLOW], [43, 39, CREAM]]) { L.line([[-a, y - p * .5 / k], [a, y - p * .5 / k]], c); L.line([[-a, y + p * .5 / k], [a, y + p * .5 / k]], c) }
    for (const [x, y] of [[-30, -28], [31, -34], [-24, -44], [22, -48], [35, -12], [-36, -8]]) { L.dot(x, y, YELLOW); L.dot(x + 1, y - 4.5, ORANGE) }
    L.origin(0, 0, 1); L.field(p * 6.4, CREAM, YELLOW, p * .88, 2.3)
    return L.list
  },
  palace (w, h) {
    const big = w > 520, p = big ? 11 : 7.7, L = new Loom(w, h, p), k = Math.min(w / 104, h / 96)
    L.origin(w / 2, h / 2, k)
    L.disc(29, -31, 12.5, CREAM)
    const chhatri = (x, y, r, col, n) => { // a pavilion: dome, deep eaves, pillars
      L.shape(g => { g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r * 1.22, y - r * .82, x - r * .5, y - r * 1.12, x, y - r * 1.42); g.bezierCurveTo(x + r * .5, y - r * 1.12, x + r * 1.22, y - r * .82, x + r, y); g.closePath(); g.fill() }, { c: CREAM })
      L.dot(x, y - r * 1.42 - p / k * .7, YELLOW); L.dot(x, y - r * 1.42 - p / k * 1.7, YELLOW)
      L.line([[x - r * 1.45, y + p / k * .75], [x + r * 1.45, y + p / k * .75]], YELLOW)
      for (let i = 0; i < n; i++) { const q = x - r * .95 + i / (n - 1) * r * 1.9; L.line([[q, y + p / k * 1.75], [q, y + col]], CREAM) }
    }
    chhatri(0, -13, 13.5, 21, 4); chhatri(-34, -1, 7.6, 9.6, 3); chhatri(34, -1, 7.6, 9.6, 3)
    L.line([[-48, 11.6], [48, 11.6]], YELLOW); L.line([[-48, 15.2], [48, 15.2]], CREAM)
    for (let i = 0; i < 5; i++) { const x = -38 + i * 19, r = 6; L.line([[x - r, 35], [x - r, 25]].concat(arc(x, 25, r, 6.5, .5, 1, 20), [[x + r, 25], [x + r, 35]]), i === 2 ? YELLOW : CREAM); if (i < 4) L.line([[x + 9.5, 19], [x + 9.5, 35]], YELLOW) }
    L.line([[-48, 19], [-48, 35]], CREAM); L.line([[48, 19], [48, 35]], CREAM); L.line([[-48, 38.6], [48, 38.6]], YELLOW)
    for (const [y, l] of [[43, [[-44, -30], [-22, -4], [6, 14], [24, 42]]], [46.6, [[-34, -22], [-10, 2], [14, 34]]]]) for (const [a, b] of l) L.line([[a, y], [b, y]], BLUE)
    for (const [x, y] of [[-42, -40], [-26, -30], [-12, -43], [8, -45], [-44, -21], [46, -14], [13, -34]]) L.dot(x, y, YELLOW)
    return L.list
  },
  rings: inRings((L, p) => { // two finger rings that hold each other, one with a stone
    const A = [-6.9, 8.9], B = [6.7, 3.8], R = 9.7, off = (x, y, c) => Math.abs(Math.hypot(x - c[0], y - c[1]) - R)
    // on one side of the line between the two centres this ring lies on top, on the other side the other one
    const side = (x, y) => (B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0]) < 0
    const band = (c, o, up, col) => { for (const r of [R + 1, R, R - 1]) { const n = Math.round(TAU * r); for (let i = 0; i < n; i++) { const a = i / n * TAU, x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r; if (off(x, y, o) > 2.1 || side(x, y) !== up) L.dot(x, y, col) } } }
    band(A, B, false, YELLOW); band(B, A, true, CREAM)
    // the stone in its claws, and its light
    const x = B[0], y = -8.3; L.dot(x, y - 10.4, YELLOW); L.dot(x, y - 11.4, YELLOW)
    for (const s of [-1, 1]) {
      L.edges([[x, y], [x + s * 6, y - 5.8], [x + s * 4, y - 8.3], [x, y - 8.3]], CREAM); L.edges([[x, y - 5.8], [x + s * 6, y - 5.8]], CREAM)
      L.edges([[x + s * 2.6, y - 4.6], [x + s * .6, y - 1.9]], BLUE); L.edges([[x + s * .5, y - 7.1], [x + s * 3.5, y - 7.1]], BLUE)
      L.edges([[x + s * 2, y + .2], [x + s * 4.2, y - 2.3]], YELLOW)
      L.edges([[x + s * 7.8, y - 6.6], [x + s * 8.8, y - 6.8]], YELLOW); L.edges([[x + s * 6.3, y - 9.8], [x + s * 7, y - 10.6]], YELLOW)
    }
  }),
  lanterns: inRings((L, p) => { // an arch, two lanterns, a thin moon
    // the arch: a smooth line outside, small bows inside, two steps below
    const bow = (a, b, z) => curve(a, [(a[0] + b[0]) / 2 + (b[1] - a[1]) * z, (a[1] + b[1]) / 2 - (b[0] - a[0]) * z], b)
    for (const s of [-1, 1]) {
      L.line(curve([0, -19.9], [15.6 * s, -17.4], [19.6 * s, -3]).concat([[19.6 * s, 17.2]]), YELLOW)
      const c = [[0, -17.7], [5.2, -14.4], [11.8, -10.8], [16.4, -4]].map(q => [q[0] * s, q[1]])
      for (let i = 0; i < 3; i++) L.line(bow(c[i], c[i + 1], s * (i ? .44 : .2)), CREAM)
      L.line([c[3], [16.4 * s, 17.2]], CREAM)
    }
    L.line([[-19.8, 18.3], [19.8, 18.3]], CREAM); L.line([[-19.8, 19.3], [19.8, 19.3]], YELLOW)
    const lamp = (x, y, r, top, cap, flame, foot) => { // chain, cap, glass, flame, foot
      const a = y + cap.length * .92 + .08, H = Math.round(r * 1.85), b = a + H
      L.line([[x, top], [x, y - 1]], YELLOW); L.rows(x, y, cap, YELLOW); L.rows(x, b + .95, foot, YELLOW)
      L.edges([[x - r + 1, a], [x + r - 1, a], [x + r, a + H * .42], [x + r * .5, b], [x - r * .5, b], [x - r, a + H * .42]], CREAM, true)
      L.rows(x, a + (H - flame.length * .92 + .92) / 2 + .1, flame, ORANGE)
    }
    lamp(-6.9, -5, 6, -13.6, [1, 3, 5, 7, 9], [1, 1, 2, 3, 4, 5, 4, 3], [5, 3, 1, 1]); lamp(9.8, -.4, 4.5, -12.6, [1, 3, 5, 7], [1, 1, 2, 3, 2], [3, 1, 1])
    L.line(arc(3.7, -7, 4.9, 4.9, .085, .685), WHITE); L.line(arc(3.7, -7, 3.92, 3.92, .235, .535), WHITE)
    L.hold(0, 0, 15) // no small motif in the evening sky, above all none beside the moon
  }),
  garlands: inRings((L, p) => { // two thick garlands, one through the other
    const petals = (x, y, r, n, t, c) => { for (let i = 0; i < n; i++) L.dot(x + Math.cos(t + i / n * TAU) * r, y + Math.sin(t + i / n * TAU) * r, c) }
    // the way of the left one: from its lowest flower to the right, up and round. Where it crosses the middle it meets the other one
    const way = along(Array.from({ length: 181 }, (_, i) => { const a = (.25 - i / 180) * TAU, u = Math.sin(a); return [Math.cos(a) * (10.1 + u * 4.6) - 6.3, u * 14.3 - 3.7] }), .1), end = way.length - 1
    const low = way.findIndex(q => q[0] > 0), high = low + way.slice(low).findIndex(q => q[0] < 0), F = []
    for (const [i, j] of [[0, low], [low, high], [high, end]]) for (let k = 0, n = Math.round((j - i) / 46); k < n; k++) { const m = Math.round(i + (j - i) * k / n), q = way[m], r = way[Math.min(end, m + 5)]; F.push([q[0], q[1], Math.atan2(r[1] - q[1], r[0] - q[0]), !k && i]) }
    for (const [s, c, heart, under] of [[1, YELLOW, ORANGE, low], [-1, CREAM, PINK, high]]) {
      for (const [x, y, t, at] of F) if (at !== under) { const a = s > 0 ? t : Math.PI - t; L.dot(x * s, y, heart); petals(x * s, y, .96, 6, a, heart); petals(x * s, y, 1.95, 10, a, c) }
      L.rows(F[0][0] * s, F[0][1] + 3, [1, 2, 3, 4], heart); L.rows(F[0][0] * s, F[0][1] + 6.7, [4, 4], c, 1)
    }
  }),
  feast: inRings((L, p) => { // the big plate: rice in the middle, bowls around it, steam, a spoon
    const bits = '1,3 3,1 3,8 5,5 6,10 7,2 8,7 9,11 9,4'.split(' ')
    L.rows(0, .4, [4, 7, 9, 10, 11, 12, 12, 13, 13, 13, 11], (j, i) => bits.includes(j + ',' + i) ? ORANGE : WHITE)
    const bowl = (x, y, r, c) => { // rim, what is in it, belly
      L.line(arc(x, y, r, r * .42, 0, 1), CREAM, p, true); L.rows(x, y - .43, [7, 6], c, .86)
      for (const s of [-1, 1]) L.line(curve([x, y + r * .95 + .3], [x + s * r * .8, y + r * .95 + .3], [x + s * (r - .3), y + 1.3]), CREAM)
    }
    bowl(-12.6, 5.6, 4.7, ORANGE); bowl(12.6, 5.6, 4.7, ORANGE); bowl(-6.6, -1.6, 4.4, YELLOW); bowl(6.6, -1.6, 4.4, YELLOW)
    L.line(arc(0, 7.6, 20, 10.2, 0, 1), YELLOW, p, true); L.line(arc(0, 8.6, 20.4, 11, .02, .48), CREAM)
    L.line(arc(-6.6, 13.8, 3.1, 1.6, 0, 1), CREAM, p, true); L.line([[-8.1, 13.8], [-5.1, 13.8]], CREAM); L.line([[-2.5, 13.8], [4.5, 13.8]], CREAM)
    for (const y of [13.35, 14.25]) L.line([[5.4, y], [8.4, y]], CREAM); L.dot(9.2, 13.8, CREAM)
    for (const [x, y, n] of [[-9.4, -5.6, 8.6], [0, -2, 16], [9.4, -5.6, 8.6]]) L.line(Array.from({ length: 30 }, (_, i) => [x + Math.sin(i / 29 * TAU) * 1.6, y - i / 29 * n]), WHITE)
  }),
  people (w, h, n) { // one small figure for every guest, each fourth a child
    if (n > 10) return PICTURES.number(w, h, String(n), true)
    const cols = n < 6 ? Math.max(n, 2) : Math.ceil(n / 2), rowsN = n > 5 ? 2 : 1, big = w > 520, L = new Loom(w, h, big ? 11 : 8), cw = Math.min(w * .96 / cols, h / rowsN * .62), u = Math.min(cw / 40, h / rowsN / 90), p = clamp(u * 3.5, 4.8, big ? 11.5 : 8.6); L.p = p
    for (let i = 0; i < n; i++) {
      const row = rowsN === 2 && i >= cols ? 1 : 0, inRow = row ? n - cols : Math.min(n, cols), x = w / 2 + (i - (row ? cols : 0) - (inRow - 1) / 2) * cw, y = h / 2 + (rowsN === 2 ? (row - .5) * h * .5 : 0), kid = i % 5 === 3, s = u * (kid ? .74 : 1), q = p / s
      const cloth = [YELLOW, PINK, CREAM, YELLOW, BLUE][i % 5], trim = [CREAM, YELLOW, YELLOW, PINK, CREAM][i % 5]
      L.origin(x, y + (kid ? 40 * u * .26 : 0), s)
      if (i % 2) { // a wide skirt, the cloth laid over the head and down over the shoulders
        L.disc(0, -28, 6.6, ORANGE, p)
        for (const [r, c] of [[6.6 + q * .75, trim], [6.6 + q * 1.7, cloth]]) L.line([[-r - 3, -12]].concat(arc(0, -28, r, r, .5, 1, 24), [[r + 3, -12]]), c, p)
        L.shape(g => { g.beginPath(); g.moveTo(-7.5, -13); g.lineTo(7.5, -13); g.lineTo(6.5, -1); g.lineTo(-6.5, -1); g.closePath(); g.fill() }, { c: trim, p })
        L.shape(g => { g.beginPath(); g.moveTo(-6, 2); g.lineTo(6, 2); g.quadraticCurveTo(11, 24, 19, 40); g.lineTo(-19, 40); g.quadraticCurveTo(-11, 24, -6, 2); g.closePath(); g.fill() }, { c: (a, b) => b > 40 - q * 1.1 ? trim : cloth, p })
      } else { // a turban with its loose end, a long shirt
        L.shape(g => { g.beginPath(); g.ellipse(0, -31, 11.5, 11.5, 0, Math.PI, TAU); g.closePath(); g.fill() }, { c: PINK, p }); L.line([[10, -29], [13.5, -21], [12.5, -14]], PINK, p)
        L.shape(g => { g.beginPath(); g.arc(0, -29, 8, 0, Math.PI); g.closePath(); g.fill() }, { c: ORANGE, p })
        L.shape(g => { g.beginPath(); g.moveTo(-9.5, -15); g.lineTo(9.5, -15); g.lineTo(12.5, 22); g.lineTo(-12.5, 22); g.closePath(); g.fill() }, { c: (a, b) => b > 22 - q * 1.1 || Math.abs(a) < q * .55 ? trim : cloth, p })
        for (const s of [-1, 1]) { L.line([[s * 13, -13], [s * 18, 0], [s * 17, 11]], cloth, p); L.line([[s * 5.5, 26], [s * 5.5, 40]], CREAM, p) }
      }
    }
    L.origin(0, 0, 1); if (n < 7) L.field(L.p * 8, YELLOW, CREAM, p * .95, 2.4)
    return L.list
  },
  couple (w, h, a, b) { // the offer: drawn on undyed cotton, one dye only
    const l = PICTURES.names(w, h, a, b); for (const q of l) q.c = q.o = q.c === YELLOW ? ORANGE : RED; return l
  }
}

/* ---------- 5. The cloth at work ---------- */

const Cloth = window.Cloth = {}
let page, cv, g, dpr = 1, W = 0, V = 0, CH = 0, top = 0, N = 0, rings, knots, still = false, scenes = [], now = null
let X, Y, S, C, FX, FY, FS, FC, TX, TY, TS, TC, D // rings: now, from, to, dye, delay, first of its group
let slow = 0, beats = 0, before = 0, lo = 0, hi = 1e9, tcv = null, tg = null, soft = null
let mode = 'rest', t0 = 0, raf = 0, dirty = false, L, tiedImg, knot = [], KI, anchor = { x: 0, y: 0 }, pull = 0, pullX = 0, bits = []
const rnd = seeded(99)

// Both lists are ordered in upright strips, each strip from top to bottom: so neighbours stay neighbours when a picture changes.
function order (l) { const n = l.length, s = Math.max(1, Math.round(Math.sqrt(n / 1.6))), a = l.slice().sort((p, q) => p.x - q.x), o = []; for (let i = 0; i < s; i++) { const part = a.slice(Math.round(i * n / s), Math.round((i + 1) * n / s)).sort((p, q) => p.y - q.y); if (i & 1) part.reverse(); o.push(...part) } return o }

function size () {
  W = page.clientWidth; V = innerHeight; dpr = Math.min(2, window.devicePixelRatio || 1)
  CH = Math.min(Math.round(V * 1.34), Math.max(V, page.scrollHeight)); cv.width = Math.round(W * dpr); cv.height = Math.round(CH * dpr); cv.style.width = W + 'px'; cv.style.height = CH + 'px'; top = -1; lo = 0; hi = CH
  N = W < 700 ? 1150 : 2050
}
function alloc () { X = new Float32Array(N); Y = new Float32Array(N); S = new Float32Array(N); C = new Uint8Array(N); FX = new Float32Array(N); FY = new Float32Array(N); FS = new Float32Array(N); FC = new Uint8Array(N); TX = new Float32Array(N); TY = new Float32Array(N); TS = new Float32Array(N); TC = new Uint8Array(N); D = new Float32Array(N); KI = new Int16Array(N) }

function place (sc) { const r = sc.el.getBoundingClientRect(), b = page.getBoundingClientRect(); sc.x = r.left - b.left; sc.y = r.top - b.top; sc.w = r.width; sc.h = r.height }
function points (sc) {
  const key = mark(sc)
  if (sc.made !== key) { let l = dress(sc.make(sc.w, sc.h), ground(sc.el)); if (l.length > N) l = l.slice(0, N) /* the small flowers around a picture are laid last, they go first */; sc.pts = order(l); sc.made = key }
  return sc.pts
}
function aim (sc) { const l = points(sc), m = l.length; let last = -1; for (let i = 0; i < N; i++) { const j = m ? Math.floor(i * m / N) : 0, q = l[j] || { x: sc.w / 2, y: sc.h / 2, s: 0, c: 0 }; TX[i] = sc.x + q.x; TY[i] = sc.y + q.y; TS[i] = j === last ? 0 : q.s; TC[i] = q.c; last = j } }

function go (sc, quick) {
  if (tcv && mode !== 'tied') { tcv.remove(); tcv = null; tiedImg = null; knot = []; bits = [] } // turned or resized in the middle of the opening
  now = sc; aim(sc)
  if (still || quick) { X.set(TX); Y.set(TY); S.set(TS); C.set(TC); mode = 'rest'; return ask() }
  const y = scrollY - pageTop(), dir = TY[0] > Y[0]
  for (let i = 0; i < N; i++) {
    FX[i] = X[i]; FY[i] = Y[i]; FS[i] = S[i]; FC[i] = C[i]
    if (Math.abs(TY[i] - FY[i]) > V * 1.25) { FY[i] = dir ? y - 60 - rnd() * 80 : y + V + 60 + rnd() * 80; FX[i] = TX[i] + (rnd() - .5) * 80 }
    D[i] = (TX[i] - sc.x) / sc.w * 260 + rnd() * 150
  }
  mode = 'move'; t0 = performance.now(); ask()
}
const pageTop = () => page.getBoundingClientRect().top + scrollY

function view () { // keep the canvas around the part of the page that is on the screen
  const y = scrollY - pageTop(), spare = CH - V, max = Math.max(0, page.scrollHeight - CH), off = y - top
  if (top >= 0 && off > spare * .12 && off < spare * .88) return false
  const n = clamp(Math.round(y - spare / 2), 0, max); if (n === top) return false
  top = n; cv.style.transform = `translate3d(0,${top}px,0)`; return true
}

let weak = false, lame = false, tick = 0
function sharp (d) { dpr = d; cv.width = Math.round(W * d); cv.height = Math.round(CH * d); lo = 0; hi = CH }

function ask () { dirty = true; if (!raf && !document.hidden) raf = requestAnimationFrame(frame) }
function frame (t) {
  raf = 0; dirty = false; const more = paint(t); if (more || dirty) ask()
  if (more && before && t - before < 300) { slow += t - before; beats++ } before = more ? t : 0
  // a weak phone gets a coarser canvas while the rings fly, and the sharp one again when they lie still
  if (beats > 6 && slow / beats > 24 && !lame) { lame = true; if (!weak) { weak = true; sharp(Math.min(dpr, 1.2)) } }
  if (!more && mode === 'rest') { slow = beats = 0; lame = false; if (weak) { weak = false; sharp(Math.min(2, window.devicePixelRatio || 1)); ask() } }
}

function ringAt (i, x, y, s, c) { const e = s * CELL / 12.4; if (s < .4 || y < -e || y > CH + e || x < -e || x > W + e) return; if (y - e < lo) lo = y - e; if (y + e > hi) hi = y + e; g.drawImage(rings, (i * 5 % VAR) * CELL, c * CELL, CELL, CELL, x - e / 2, y - e / 2, e, e) }

function paint (t) {
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, lo - 2, W, hi - lo + 4); lo = 1e9; hi = -1e9
  if (mode === 'tied') { tug(); return false }
  if (mode === 'open') return opening(t)
  if (mode === 'move') {
    const u0 = t - t0; let busy = false
    for (let i = 0; i < N; i++) {
      const u = clamp((u0 - D[i]) / 820, 0, 1); if (u < 1) busy = true
      const e = u < .5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2, a = Math.sin(u * Math.PI)
      X[i] = mix(FX[i], TX[i], e) + a * ((i * 37 % 100) - 50) * .5; Y[i] = mix(FY[i], TY[i], e); S[i] = mix(FS[i], TS[i], e) * (1 - a * .22); C[i] = u > .5 ? TC[i] : FC[i]
      ringAt(i, X[i], Y[i] - top, S[i], C[i])
    }
    if (!busy) mode = 'rest'
    return busy
  }
  for (let i = 0; i < N; i++) ringAt(i, X[i], Y[i] - top, S[i], C[i])
  return false
}

/* tied, pulled, open */
function tie (sc) {
  const a = clamp(Math.sqrt(W * V / (W < 700 ? 700 : 1250) / .88), 17, 34), H = Math.min(V + 60, CH); L = lattice(a); tiedImg = tiedSheet(L, W, H, dpr); knots = knots || knotAtlas()
  const l = []; for (let j = -1; j * L.b < H + a; j++) for (let i = -1; i * a < W + a; i++) { const jj = (j + 14) % 14, ii = (i + 14) % 14, q = L.kn[jj * 14 + ii]; l.push({ x: q.x + (i - ii) * a, y: q.y + (j - jj) * L.b, z: a * 1.62 * (.85 + q.r * .3), v: (ii * 3 + jj * 5) % 8 }) }
  knot = order(l); let last = -1; for (let i = 0; i < N; i++) { const j = Math.floor(i * knot.length / N); KI[i] = j; if (j !== last) knot[j].i = i; last = j }
  let best = 1e9; for (const k of knot) { const d = Math.hypot(k.x - W / 2, (k.y - V * .42) * 1.2); if (d < best) { best = d; anchor = k } }
  for (const k of knot) { k.t = 0; k.d = Math.hypot(k.x - anchor.x, k.y - anchor.y) } loose = START
  if (tcv) tcv.remove() // a second canvas carries the gathered cloth, only until it is open
  tcv = sheet(W * dpr, H * dpr); tcv.setAttribute('aria-hidden', 'true'); tcv.className = 'gathered'; tcv.style.width = W + 'px'; tcv.style.height = H + 'px'; tg = tcv.getContext('2d'); tg.setTransform(dpr, 0, 0, dpr, 0, 0); tg.drawImage(tiedImg, 0, 0, W, H); for (const k of knot) drawKnot(tg, k, k.x, k.y, k.z); page.insertBefore(tcv, cv)
  if (!soft) { soft = sheet(96, 96); const q = soft.getContext('2d'), e = q.createRadialGradient(48, 48, 0, 48, 48, 48); e.addColorStop(0, '#000'); e.addColorStop(.42, 'rgba(0,0,0,.95)'); e.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = e; q.fillRect(0, 0, 96, 96) }
  now = sc; aim(sc); mode = 'tied'; ask()
}
function drawKnot (c, k, x, y, z) { c.drawImage(knots.img, k.v * knots.S, 0, knots.S, knots.S, x - z / 2, y - z * .54, z, z) }
function tug () { // the cloth gives way a little around the thread
  const r = 130, x0 = anchor.x - r, y0 = anchor.y - r; tg.save(); tg.beginPath(); tg.rect(x0, y0, 2 * r, 2 * r); tg.clip(); tg.drawImage(tiedImg, 0, 0, tiedImg.width / dpr, tiedImg.height / dpr)
  for (const k of knot) { const dx = k.x - anchor.x, dy = k.y - anchor.y; if (Math.abs(dx) > r + 30 || Math.abs(dy) > r + 30) continue; const d = Math.hypot(dx, dy), e = Math.exp(-d / 48) * clamp((r - d) / 40, 0, 1); drawKnot(tg, k, k.x + e * pullX * .16, k.y + e * Math.min(pull, 90) * .24, k.z) }
  // knots that the thread has already opened: a hole in the gathered cloth, the ring shows
  loose = Math.max(loose, Math.min(pull, 80) * .95); tg.globalCompositeOperation = 'destination-out'
  for (const k of knot) if (k.d < loose) { const n = Math.min(1, (loose - k.d) / 9), z = k.z * 2.5 * n; tg.drawImage(soft, k.x - z / 2, k.y - z / 2, z, z) }
  tg.restore()
  for (const k of knot) if (k.d < loose) ringAt(k.i, k.x, k.y - top, POP * Math.min(1, (loose - k.d) / 9), CREAM)
}
const POP = 6.75, START = 31
let loose = START
const FAR = 1550, SET = 900 // ms: the wave, and one ring from knot to its place
function opening (t) {
  const u = clamp((t - t0) / FAR, 0, 1), far = Math.hypot(Math.max(anchor.x, W - anchor.x), Math.max(anchor.y, V + 60 - anchor.y)) + 60, R = far * (u * u * .55 + u * .45); let busy = u < 1
  if (tcv && (!lame || u === 1 || ++tick & 1)) {
    tg.globalCompositeOperation = 'destination-out'
    for (const k of knot) if (!k.t && (k.d < R || u === 1)) { // this knot jumps open: its piece of gathered cloth is gone
      k.t = t; const z = k.z * 2.9; tg.drawImage(soft, k.x - z / 2, k.y - z / 2, z, z)
      if (rnd() < .4 && k.y < V + 20) bits.push({ x: k.x, y: k.y, a: (k.x - anchor.x) / (k.d + 1) * 130 + (rnd() - .5) * 120, b: -120 - rnd() * 190, r: rnd() * TAU, w: (rnd() - .5) * 14, t })
    } else if (!k.t && k.d < R + 46) { const n = 1 - (k.d - R) / 46, z = k.z * (1 + n * .34), y = k.y + Math.sin(t * .05 + k.x) * n * 1.8; drawKnot(g, k, k.x, y, z); lo = Math.min(lo, y - z); hi = Math.max(hi, y + z) }
    if (u === 1) { tcv.style.opacity = 0; const c = tcv; tcv = null; tiedImg = null; setTimeout(() => c.remove(), 300) }
  }
  busy = ringsOut(t) || busy
  if (!busy && !bits.length) { mode = 'rest'; knot = []; return false }
  return true
}
function ringsOut (t) {
  let busy = false
  for (let i = 0; i < N; i++) {
    const k = knot[KI[i]]; if (!k.t) { X[i] = k.x; Y[i] = k.y; S[i] = 0; continue }
    const u = clamp((t - k.t - (i % 5) * 26) / SET, 0, 1); if (u < 1) busy = true
    const v = clamp((u - .16) / .84, 0, 1) - 1, e = 1 + 1.9 * v * v * v + .9 * v * v, pop = u < .16 ? u / .16 : 1, first = k.i === i
    X[i] = mix(k.x, TX[i], u < .16 ? 0 : e); Y[i] = mix(k.y, TY[i], u < .16 ? 0 : e)
    if (!first && !TS[i]) { S[i] = 0; continue }
    const from = first ? 5.4 : 3; S[i] = u < .16 ? from * pop * 1.25 : mix(from * 1.25, TS[i], Math.min(1, (u - .16) / .6)); C[i] = u < .35 ? CREAM : TC[i]
    ringAt(i, X[i], Y[i] - top, S[i], C[i])
  }
  if (bits.length) {
    g.lineCap = 'round'; g.lineWidth = 1.5; g.strokeStyle = '#fff1d6'; g.beginPath()
    bits = bits.filter(b => { const q = (t - b.t) / 1000; if (q > 1.1) return false; const x = b.x + b.a * q, y = b.y + b.b * q + 520 * q * q; if (y - 9 < lo) lo = y - 9; if (y + 9 > hi) hi = y + 9; const a = b.r + b.w * q, c = Math.cos(a) * 6, s = Math.sin(a) * 6; g.moveTo(x - c, y - s); g.quadraticCurveTo(x - s * .9, y + c * .9, x + c, y + s); return true })
    g.stroke()
  }
  return busy
}

/* what the page calls */
Cloth.pictures = PICTURES; Cloth.dress = dress
Cloth.crinkle = (size, k) => crinkle(size, k, 1).toDataURL('image/png')
Cloth.bleed = () => { // the soft edge where one dye runs into the next, as a mask that repeats sideways
  const w = 720, h = 150, c = sheet(w, h), q = c.getContext('2d'), im = q.createImageData(w, h), n = noiseTile(24, seeded(61)), n2 = noiseTile(120, seeded(62))
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h + (n(x / w * 24, y / 60) - .5) * .5 + (n2(x / w * 120, y / 26) - .5) * .2, a = clamp((.86 - v) / .52, 0, 1), i = (y * w + x) * 4; im.data[i + 3] = 255 * a * a * (3 - 2 * a) * clamp((h - y) / 26, 0, 1) }
  q.putImageData(im, 0, 0); return c.toDataURL('image/png')
}
Cloth.start = o => {
  page = o.page; cv = o.canvas; still = o.still; g = cv.getContext('2d'); if (!g) throw new Error('no canvas')
  rings = ringAtlas(); size(); alloc()
  scenes = o.scenes.map(s => ({ ...s, made: '' })); scenes.forEach(place)
  if (o.tied && !still) { tie(scenes[0]); view() } else { view(); go(scenes[0], true); watch() }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ask() })
  addEventListener('scroll', watch, { passive: true })
  let rw = innerWidth, rh = innerHeight
  addEventListener('resize', () => { if (innerWidth === rw && Math.abs(innerHeight - rh) < 130) return; rw = innerWidth; rh = innerHeight; size(); const n = X.length; if (N !== n) alloc(); scenes.forEach(place); if (mode === 'tied') { tie(scenes[0]); if (o.onTie) o.onTie(anchor) } else go(now || scenes[0], true); view(); ask() })
  if (window.ResizeObserver) new ResizeObserver(shift).observe(page)
  setTimeout(ahead, 900); ask(); return anchor
}
function ahead () { // lay the coming pictures while nothing moves, one at a time
  if (mode === 'tied' || mode === 'open') return
  if (mode === 'rest' && !raf) { const i = scenes.indexOf(now), s = scenes.slice(i + 1).concat(scenes.slice(0, i)).find(s => s.h > 20 && s.made !== mark(s)); if (!s) return; points(s) }
  setTimeout(ahead, 220)
}
const mark = s => s.key() + '|' + Math.round(s.w) + 'x' + Math.round(s.h) + '|' + ground(s.el)
const ground = e => { for (; e && e.nodeType === 1; e = e.parentNode) { const c = getComputedStyle(e).backgroundColor; if (c && c !== 'transparent' && !/, 0\)$/.test(c)) return c } return '' }
function shift () { // the text above has grown or shrunk: carry the rings along
  if (!now) { scenes.forEach(place); return watch() } const x = now.x, y = now.y, w = now.w, h = now.h; scenes.forEach(place)
  if (now.h < 20) { S.fill(0); TS.fill(0); mode = 'rest'; now = null; ask(); return watch() } // its place is folded away
  if (mode === 'tied') { aim(now); return }
  if (Math.abs(now.w - w) > 1 || Math.abs(now.h - h) > 1) { go(now, mode === 'rest'); return }
  const dx = now.x - x, dy = now.y - y; if (!dx && !dy) return
  for (let i = 0; i < N; i++) { X[i] += dx; Y[i] += dy; FX[i] += dx; FY[i] += dy; TX[i] += dx; TY[i] += dy }
  view(); ask(); watch()
}
function watch () {
  if (mode === 'tied' || mode === 'open') return
  const y = scrollY - pageTop(); let best = null, most = 0
  for (const s of scenes) { const v = Math.min(y + V, s.y + s.h) - Math.max(y, s.y); s.v = v; if (v > most) { most = v; best = s } }
  if (view()) ask()
  if (best && best !== now && best.v > Math.min(best.h, V) * .34) go(best)
}
Cloth.pull = (dy, dx) => { if (mode !== 'tied') return; pull = Math.max(0, dy); pullX = dx || 0; ask() }
Cloth.open = () => { if (mode !== 'tied') return false; mode = 'open'; t0 = performance.now(); bits = []; for (const k of knot) if (k.d < loose - 9) k.t = t0 - SET * .16 - (k.i % 5) * 26; ask(); setTimeout(() => { pull = 0; watch(); ahead() }, FAR + SET + 200); return true }
Cloth.skip = () => { if (mode !== 'tied') return; mode = 'rest'; go(scenes[0], true); watch(); setTimeout(ahead, 300) }
Cloth.renew = el => { const s = scenes.find(s => s.el === el); if (!s) return; place(s); if (mode === 'tied') { if (s === now) aim(s); return } if (s === now) { if (mode === 'open') { aim(s); return } go(s) } }
Cloth.state = () => ({ mode, N, scene: now && scenes.indexOf(now), shown: now && now.pts ? now.pts.length : 0 })
})()
