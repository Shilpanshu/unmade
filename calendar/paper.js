/* paper.js: one page of a date pad. It can be pulled at any point, tears along its top edge and falls.
   One unit is a hundredth of the card: x to the right, y down, z towards the viewer. The page lies at z = 0.
   Sheet: the movement. Skin: draws the sheet with its shadow into a transparent WebGL canvas. */
(function () {
'use strict'
const NX = 18, NY = 22, PX = NX + 1, N = PX * (NY + 1)

class Sheet {
  constructor (w, h) {
    this.w = w; this.h = h; this.p = new Float32Array(N * 3); this.q = new Float32Array(N * 3); this.n = new Float32Array(N * 3)
    this.hold = new Uint8Array(N); this.pins = new Uint8Array(PX); this.home = new Float32Array(N * 2); this.links = []
    const at = (i, j) => j * PX + i, link = (a, b, k, open) => { const dx = this.home[a * 2] - this.home[b * 2], dy = this.home[a * 2 + 1] - this.home[b * 2 + 1]; this.links.push([a, b, Math.hypot(dx, dy), k, open]) }
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { this.home[at(i, j) * 2] = w * i / NX; this.home[at(i, j) * 2 + 1] = h * j / NY }
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      if (i < NX) link(at(i, j), at(i + 1, j), 1, 0); if (j < NY) link(at(i, j), at(i, j + 1), 1, 0)
      if (i < NX && j < NY) { link(at(i, j), at(i + 1, j + 1), .8, 0); link(at(i + 1, j), at(i, j + 1), .8, 0) }
      for (const s of [2, 5]) { if (i + s <= NX) link(at(i, j), at(i + s, j), s === 2 ? .35 : .12, 1); if (j + s <= NY) link(at(i, j), at(i, j + s), s === 2 ? .35 : .12, 1) } // paper bends, but not sharply
    }
    this.lay()
  }
  lay () { // flat on the pad, all pins in
    for (let k = 0; k < N; k++) { this.p[k * 3] = this.home[k * 2]; this.p[k * 3 + 1] = this.home[k * 2 + 1]; this.p[k * 3 + 2] = 0 }
    this.q.set(this.p); this.pins.fill(1); this.hold.fill(0); this.hand = null; this.free = false; this.gone = false; this.torn = 0; this.still = true; this.t = 0; this.normals()
  }
  grab (x, y) { // the point under the finger and its neighbours
    let best = -1, d = 1e9
    for (let k = PX * 2; k < N; k++) { const e = Math.hypot(this.p[k * 3] - x, this.p[k * 3 + 1] - y); if (e < d) { d = e; best = k } }
    if (d > 1.2) return false
    this.hand = { k: best, near: [], x: this.p[best * 3], y: this.p[best * 3 + 1], z: this.p[best * 3 + 2] }
    for (let k = PX; k < N; k++) { const dx = this.home[k * 2] - this.home[best * 2], dy = this.home[k * 2 + 1] - this.home[best * 2 + 1]; if (Math.hypot(dx, dy) < .5) this.hand.near.push([k, dx, dy]) }
    this.still = false; return true
  }
  move (x, y, z) { const h = this.hand; if (h) { h.x = x; h.y = y; h.z = z } }
  drop () { this.hand = null }
  tear () { // the outermost pin gives way as soon as the paper between it and the hand is taut
    const h = this.hand; if (!h) return
    let a = 0, b = NX; while (a <= NX && !this.pins[a]) a++; while (b >= 0 && !this.pins[b]) b--
    if (a > b) return
    const pull = i => { const k = h.k; return Math.hypot(h.x - this.home[i * 2], h.y, h.z) / Math.hypot(this.home[k * 2] - this.home[i * 2], this.home[k * 2 + 1]) }
    const l = pull(a), r = pull(b), i = l > r ? a : b, v = Math.max(l, r)
    if (v > 1.015 + (this.torn === 0 ? .02 : 0)) { this.pins[i] = 0; this.torn++; if (a === b) this.free = true }
  }
  step (dt, breeze) {
    if (this.still || this.gone) return
    const p = this.p, q = this.q, n = this.n, g = this.free ? 15 : 10, air = this.free ? 5.2 : 2.6, keep = this.free ? .996 : .985
    this.t += dt; this.tear(); this.normals()
    for (let k = 0; k < N; k++) {
      const a = k * 3, vx = (p[a] - q[a]) / dt, vy = (p[a + 1] - q[a + 1]) / dt, vz = (p[a + 2] - q[a + 2]) / dt
      const w = breeze ? breeze(p[a], p[a + 1], this.t) : 0, f = ((vx - w) * n[a] + vy * n[a + 1] + vz * n[a + 2]) * air // air works on the face of the paper, that makes it sail
      const ax = -f * n[a], ay = g - f * n[a + 1], az = -f * n[a + 2] - (this.free ? 0 : 5)
      const x = p[a], y = p[a + 1], z = p[a + 2]
      p[a] += (x - q[a]) * keep + ax * dt * dt; p[a + 1] += (y - q[a + 1]) * keep + ay * dt * dt; p[a + 2] += (z - q[a + 2]) * keep + az * dt * dt
      q[a] = x; q[a + 1] = y; q[a + 2] = z
    }
    const hold = this.hold; hold.fill(0); for (let i = 0; i <= NX; i++) if (this.pins[i]) hold[i] = 1
    if (this.hand) for (const [k] of this.hand.near) hold[k] = 1
    for (let r = 0; r < 14; r++) {
      this.fix()
      for (const [a, b, l, k, open] of this.links) {
        const i = a * 3, j = b * 3, dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6
        if (open && d >= l) continue
        const wa = hold[a] ? 0 : 1, wb = hold[b] ? 0 : 1, s = wa + wb; if (!s) continue
        const e = (d - l) / d * k / s, x = dx * e, y = dy * e, z = dz * e
        if (wa) { p[i] += x; p[i + 1] += y; p[i + 2] += z } if (wb) { p[j] -= x; p[j + 1] -= y; p[j + 2] -= z }
      }
      for (let k = 0; k < N; k++) if (p[k * 3 + 2] < 0) p[k * 3 + 2] = 0
    }
    this.fix()
    if (this.free && !this.hand) { let top = 1e9; for (let k = 0; k < N; k++) top = Math.min(top, p[k * 3 + 1]); if (top > this.h + 14) this.gone = true }
    if (!this.free && !this.hand) { let m = 0; for (let k = 0; k < N * 3; k++) m = Math.max(m, Math.abs(p[k] - q[k])); if (m < dt * .02) { this.still = true; if (!this.torn) this.lay() } }
  }
  fix () { // pins and hand
    const p = this.p; for (let i = 0; i <= NX; i++) if (this.pins[i]) { p[i * 3] = this.home[i * 2]; p[i * 3 + 1] = 0; p[i * 3 + 2] = 0 }
    const h = this.hand; if (h) for (const [k, dx, dy] of h.near) { p[k * 3] = h.x + dx; p[k * 3 + 1] = h.y + dy; p[k * 3 + 2] = Math.max(0, h.z) }
  }
  normals () {
    const p = this.p, n = this.n
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      const l = (j * PX + Math.max(0, i - 1)) * 3, r = (j * PX + Math.min(NX, i + 1)) * 3, u = (Math.max(0, j - 1) * PX + i) * 3, d = (Math.min(NY, j + 1) * PX + i) * 3
      const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[d] - p[u], by = p[d + 1] - p[u + 1], bz = p[d + 2] - p[u + 2]
      const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, m = Math.sqrt(x * x + y * y + z * z) || 1, k = (j * PX + i) * 3
      n[k] = x / m; n[k + 1] = y / m; n[k + 2] = z / m
    }
  }
}

const VERT = `attribute vec3 p; attribute vec3 n; attribute vec2 u; uniform vec4 m; uniform vec2 s; uniform vec3 j; uniform float c; varying vec2 t; varying vec3 f; varying float z;
void main(){ vec3 q=p; float d; if(j.z>0.){ q.xy+=vec2(.16+j.x,.34+j.y)*p.z; q.z=0.; d=.9-j.z*.01; } else { float k=1.+p.z*.05; q.x=c+(p.x-c)*k; d=.6-p.z*.05; }
  t=u; f=n; z=p.z; gl_Position=vec4((q.x*m.z+m.x)/s.x*2.-1.,1.-(q.y*m.w+m.y)/s.y*2.,d,1.); }`
const FRAG = `precision mediump float; varying vec2 t; varying vec3 f; varying float z; uniform sampler2D i; uniform float a; uniform float r;
float h(float x){ return fract(sin(x*91.7)*437.5); }
void main(){ if(r>.5){ float e=t.x*46.; if(t.y<.004+.008*mix(h(floor(e)),h(floor(e)+1.),fract(e))) discard; }
  if(a>0.){ gl_FragColor=vec4(.03*a,.05*a,.13*a,a); return; }
  vec3 n=normalize(f); vec3 l=normalize(vec3(-.42,-.5,.76)); vec3 c;
  if(gl_FrontFacing){ c=texture2D(i,t).rgb*(.80+.27*max(0.,dot(n,l))); }
  else { n=-n; vec3 b=vec3(.95,.925,.86); c=mix(b,texture2D(i,vec2(t.x,t.y)).rgb,.11)*(.70+.34*max(0.,dot(n,l))); }
  gl_FragColor=vec4(c,1.); }`

class Skin {
  constructor (w, h) {
    const cv = this.cv = document.createElement('canvas'); cv.width = w; cv.height = h
    const g = this.g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'low-power' }); if (!g) return
    const sh = (k, s) => { const x = g.createShader(k); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x }
    const pr = this.pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VERT)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(pr); g.useProgram(pr)
    this.at = Object.fromEntries(['p', 'n', 'u'].map(k => [k, g.getAttribLocation(pr, k)])); this.un = Object.fromEntries(['m', 's', 'j', 'c', 'a', 'r'].map(k => [k, g.getUniformLocation(pr, k)]))
    const uv = new Float32Array(N * 2), ix = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const k = j * PX + i; uv[k * 2] = i / NX; uv[k * 2 + 1] = j / NY; if (i < NX && j < NY) { const a = k, b = k + 1, c = k + PX, d = c + 1; (i + j) % 2 ? ix.push(a, c, b, b, c, d) : ix.push(a, c, d, a, d, b) } }
    this.count = ix.length; const buf = (t, d, u) => { const b = g.createBuffer(); g.bindBuffer(t, b); g.bufferData(t, d, u); return b }
    this.bu = buf(g.ARRAY_BUFFER, uv, g.STATIC_DRAW); this.bp = buf(g.ARRAY_BUFFER, new Float32Array(N * 3), g.DYNAMIC_DRAW); this.bn = buf(g.ARRAY_BUFFER, new Float32Array(N * 3), g.DYNAMIC_DRAW); buf(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), g.STATIC_DRAW)
    for (const k of ['p', 'n', 'u']) g.enableVertexAttribArray(this.at[k])
    g.bindBuffer(g.ARRAY_BUFFER, this.bu); g.vertexAttribPointer(this.at.u, 2, g.FLOAT, false, 0, 0)
    this.tex = g.createTexture(); g.enable(g.DEPTH_TEST); g.depthFunc(g.LESS); g.frontFace(g.CCW)
  }
  size (w, h) { if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h } }
  page (img) { const g = this.g; if (!g) return; g.bindTexture(g.TEXTURE_2D, this.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v) }
  draw (sheet, x, y, k) { // x, y: the upper left corner of the page on the canvas, k: pixels in one unit
    const g = this.g, u = this.un; if (!g) return
    g.viewport(0, 0, this.cv.width, this.cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); if (sheet.gone) return
    g.bindBuffer(g.ARRAY_BUFFER, this.bp); g.bufferSubData(g.ARRAY_BUFFER, 0, sheet.p); g.vertexAttribPointer(this.at.p, 3, g.FLOAT, false, 0, 0)
    g.bindBuffer(g.ARRAY_BUFFER, this.bn); g.bufferSubData(g.ARRAY_BUFFER, 0, sheet.n); g.vertexAttribPointer(this.at.n, 3, g.FLOAT, false, 0, 0)
    g.uniform4f(u.m, x, y, k, k); g.uniform2f(u.s, this.cv.width, this.cv.height); g.uniform1f(u.c, sheet.w / 2); g.uniform1f(u.r, sheet.torn ? 1 : 0)
    if (!sheet.still) { // the shadow: soft where the paper is far from the pad, sharp where it touches
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.uniform1f(u.a, .062)
      for (let i = 0; i < 8; i++) { const w = i * 2.4, r = .02 + .016 * i; g.uniform3f(u.j, Math.cos(w) * r, Math.sin(w) * r, i + 1); g.drawElements(g.TRIANGLES, this.count, g.UNSIGNED_SHORT, 0) }
      g.disable(g.BLEND)
    }
    g.uniform1f(u.a, 0); g.uniform3f(u.j, 0, 0, 0); g.drawElements(g.TRIANGLES, this.count, g.UNSIGNED_SHORT, 0)
  }
}
window.Paper = { Sheet, Skin }
})()
