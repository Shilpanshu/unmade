/* scene.js: the calendar hanging on its nail, with a page that can be torn off. Used live on the page and, frame by frame, for the film. */
(function () {
'use strict'
const { CARD, PAD } = Art, U = 100, NAIL = { x: CARD.w / 2, y: 50 }
const LAST = new Date(2026, 11, 31), FIRST = new Date(2027, 0, 1)

class Scene {
  constructor (w, h, K, X, Y, garland) { // size in pixels, pixels in one unit of the card, place of its upper left corner
    this.cv = Art.sheet(10, 10); this.c = this.cv.getContext('2d'); this.sheet = new Paper.Sheet(PAD.w / U, PAD.h / U); this.skin = new Paper.Skin(10, 10); this.a = 0; this.va = 0; this.t = 0; this.since = -1; this.gust = 0
    this.size(w, h, K, X, Y, garland)
  }
  size (w, h, K, X, Y, garland) { Object.assign(this, { w, h, K, X, Y }); this.cv.width = w; this.cv.height = h; this.skin.size(w, h); this.garland = garland ? new Art.Garland(w, garland.y, garland.k) : null; this.petals = garland ? Art.petals(garland.petals || 60, w, garland.y + 30 * garland.k, garland.floor || h * 2, garland.k * 1.2) : [] }
  paint (o) { // o: { name, line, colour, foot, wish, note, two, last, first }, last: the day that is torn off, first: the day below it
    const q = Math.min(1.5, Math.max(1, 520 / (PAD.w * this.K))) * this.K // small pages get a finer texture
    this.under = Art.page(q, { date: o.first || FIRST, feast: o.wish, two: o.two }); this.top = Art.page(q, { date: o.last || LAST, note: o.note, two: o.two })
    this.card = Art.card(this.K, o, this.under); this.skin.page(this.top); this.loose = !this.skin.g
  }
  lay () { this.sheet.lay(); this.since = -1; this.a = this.va = 0; this.gust = 0 }
  unit (x, y) { return [(x - this.X) / this.K / U - PAD.x / U, (y - this.Y) / this.K / U - PAD.y / U] } // from pixels to the page's own measure
  get busy () { return !this.sheet.still && !this.sheet.gone || Math.abs(this.a) + Math.abs(this.va) > .0004 || this.since >= 0 && this.t - this.since < 5 }
  step (dt) {
    const s = this.sheet, was = s.free, h = s.hand; this.t += dt
    const n = Math.max(1, Math.round(dt * 120)); for (let i = 0; i < n; i++) s.step(dt / n, (x, y, t) => Math.sin(t * 7 + y * .8) * 1.6)
    const pull = h && !s.free ? Math.max(0, Math.hypot(h.x - s.home[h.k * 2], h.y - s.home[h.k * 2 + 1]) - .4) : 0 // a pull at the page moves the card on its nail
    const want = pull ? Math.max(-.016, Math.min(.016, -(h.x - 3) * .0035 * Math.min(1, pull / 3))) : 0
    this.va += ((want - this.a) * 90 - this.va * 5.5) * dt; this.a += this.va * dt
    if (s.free && !was) { this.since = this.t; this.va += .13 }
    this.gust += ((this.since >= 0 && this.t - this.since < 1.1 ? 1 : 0) - this.gust) * Math.min(1, dt * 3)
  }
  draw (c = this.c, clear = true) {
    const { K, X, Y, sheet: s } = this, nx = X + NAIL.x * K, ny = Y + NAIL.y * K; if (clear) c.clearRect(0, 0, this.w, this.h)
    c.save(); c.translate(nx, ny); c.rotate(this.a); c.translate(-nx, -ny)
    c.drawImage(this.card.cv, X - this.card.m * K, Y - this.card.m * K)
    if (s.torn) { const right = !s.pins[s.pins.length - 1], u = s.torn / s.pins.length; if (this.cut !== s.torn) { this.cut = s.torn; this.rag = Art.stub(K, u, right) } c.drawImage(this.rag, X + PAD.x * K, Y + (PAD.y + 27) * K) }
    if (!s.gone) { if (this.skin.g) { this.skin.draw(s, X + PAD.x * K, Y + PAD.y * K, U * K); c.drawImage(this.skin.cv, 0, 0) } else { const f = s.free ? Math.min(1, (this.t - this.since) * 1.2) : 0; c.save(); c.translate(X + PAD.x * K, Y + PAD.y * K + f * f * this.h); c.rotate(f * .5); c.drawImage(this.top, 0, 0, PAD.w * K, PAD.h * K); c.restore() } }
    c.save(); c.translate(X, Y); c.scale(K, K); Art.tin(c, K); c.restore() // the tin lies over the page
    c.fillStyle = '#5E676D'; c.beginPath(); c.arc(nx, ny - 9 * K, 8 * K, 0, 7); c.fill(); c.fillStyle = '#E6EBEE'; c.beginPath(); c.arc(nx - 2 * K, ny - 11 * K, 3.4 * K, 0, 7); c.fill()
    c.restore()
    if (this.garland) this.garland.draw(c, this.t, this.gust)
    if (this.since >= 0) Art.fall(c, this.petals, this.t - this.since)
  }
}

/* ---------- the film: 8 seconds, 720 x 1280, every frame computed ---------- */
const HAND = [[0, 5.6, 7, 0], [.4, 5.2, 6.1, 1], [.85, 3.3, 4.7, 2.5], [1.25, .9, 5, 2.8], [1.65, -1.2, 8.2, 2.2], [1.95, -2.2, 11.4, 1.6], [2.2, -2.9, 14, 1.2]]
function hand (t) { // a smooth way through the points above
  let i = 0; while (i < HAND.length - 2 && t > HAND[i + 1][0]) i++
  const p = [HAND[Math.max(0, i - 1)], HAND[i], HAND[i + 1], HAND[Math.min(HAND.length - 1, i + 2)]], u = Math.min(1, Math.max(0, (t - p[1][0]) / (p[2][0] - p[1][0])))
  return [1, 2, 3].map(k => .5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * u + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * u * u + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * u * u * u))
}
class Film {
  constructor (o, W = 720, H = 1280) { // o as in Scene.paint
    const z = this.z = 1.08, w = Math.round(W * z), h = Math.round(H * z), K = .7 * W / 720 * z, dado = h * .83; Object.assign(this, { W, H, o })
    this.cv = Art.sheet(W, H); this.c = this.cv.getContext('2d', { alpha: false }); this.wall = Art.wall(w, h, dado)
    if (o.line) { const c = this.wall.getContext('2d'); let s = 46 * z; const f = v => `700 ${v}px "Anek Devanagari", system-ui, sans-serif`; c.font = f(s); const m = c.measureText(o.line).width; if (m > w * .84) { s *= w * .84 / m; c.font = f(s) } c.textAlign = 'center'; c.fillStyle = '#F6F7F1'; c.fillText(o.line, w / 2, dado + 74 * z) }
    this.s = new Scene(w, h, K, (w - CARD.w * K) / 2, 128 * z * W / 720, { y: -4 * z, k: 1.05 * z * W / 720, floor: h * .965, petals: 90 }); this.s.paint({ ...o, line: '' })
    this.fps = 30; this.frames = 240; this.at = -1
  }
  frame (i) { // frames come in order
    const s = this.s; while (this.at < i) {
      this.at++; const t = this.at / this.fps - .6; if (this.at === 0) { s.t = 1; s.lay() } else {
        if (t >= 0 && !s.sheet.hand && !s.sheet.free && t < 2.3) { s.sheet.grab(5.6, 7); this.on = true }
        if (this.on) { if (t < 2.1) s.sheet.move(...hand(t)); else { s.sheet.drop(); this.on = false } }
        s.step(1 / this.fps)
      }
    }
    const c = this.c, u = Math.min(1, i / this.frames), e = u * u * (3 - 2 * u), z = 1 / this.z + (1 - 1 / this.z) * e; c.setTransform(z, 0, 0, z, (this.W - s.w * z) / 2, (this.H - s.h * z) * .42)
    c.drawImage(this.wall, 0, 0); s.draw(c, false); c.setTransform(1, 0, 0, 1, 0, 0); return this.cv
  }
}
window.Calendar = { Scene, Film, LAST, FIRST }
})()
