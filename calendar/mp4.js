/* mp4.js: makes a film out of canvas pictures on the visitor's own phone. Nothing is downloaded, nothing is sent anywhere.

   Film.can(width, height, fps) -> Promise<boolean>: can this browser write H.264 at that size
   Film.make({ width, height, fps, frames, draw, progress, signal, bitrate }) -> Promise<Blob>
     draw(i)              paints picture i = 0, 1, 2 ... and returns a canvas of that size, or a promise of one.
                          If an encoder breaks down the film begins again, so draw(0) can be asked for a second time.
     progress(done, all)  is called after every picture; done goes back to 0 if the film begins again
     signal               an AbortSignal; when it fires, the promise fails with an AbortError
     bitrate              bits a second, 5 million if left out
   The blob is "video/mp4": H.264 pictures and a silent sound track. A browser without an H.264 encoder records the film in
   real time instead: then the blob can also be "video/webm", has no sound track, stands still for one more second at the end,
   and a slow phone leaves pictures out.
   If nothing works, the promise fails with the error "no-film". */
(function () {
'use strict'
const CODECS = ['avc1.42001f', 'avc1.42e01f', 'avc1.4d401f', 'avc1.4d0028', 'avc1.640028'] // the first three reach 720 x 1280, the last two 1080 x 1920
const RECORDINGS = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm'] // plain video/mp4 can mean VP9 inside, so H.264 is asked for first
const HD = { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false } // the colours of an ordinary HD film
const NEXT = new Error('this encoder broke down') // stays inside this file: try the next way
const QUEUE = 4 // so many pictures may wait inside the encoder; more would fill the memory of a small phone

/* ---------- waiting ---------- */

// One turn of the browser's own work, so that taps and the progress bar are served. Unlike setTimeout it is not slowed down in a hidden tab.
const breathe = () => new Promise(done => {
  const { port1, port2 } = new MessageChannel()
  port1.onmessage = () => { port1.close(); done() }
  port2.postMessage(0)
})

// Lets every wait be broken off, by the visitor's stop button or by an encoder that fails.
function breaker (signal) {
  let now
  const broken = new Promise((ok, fail) => { now = fail })
  const stopped = () => now(new DOMException('The film was stopped', 'AbortError'))
  broken.catch(() => {}) // whoever waits gets the error, the console does not need it as well
  if (signal && signal.aborted) stopped()
  else if (signal) signal.addEventListener('abort', stopped)
  return { now, or: wait => Promise.race([broken, wait]), off: () => signal && signal.removeEventListener('abort', stopped) }
}

/* ---------- pictures ---------- */

// A canvas of our own, so that it does not matter which canvas draw() gives back.
function sheet (o, reading) {
  const cv = document.createElement('canvas')
  cv.width = o.width
  cv.height = o.height
  return { cv, pen: cv.getContext('2d', { alpha: false, willReadFrequently: reading }) }
}

// Canvas colours to film colours: brightness for every pixel, then two colour values for every 2 x 2 pixels (I420, BT.709, limited range).
// The browser could do this too, but Chrome 159 then writes full range, and a player that expects an ordinary film shows wrong colours.
function filmColours (rgba, width, height, yuv) {
  const px = new Int32Array(rgba.buffer), size = width * height
  const light = p => (11966 * (p & 255) + 40254 * (p >> 8 & 255) + 4064 * (p >> 16 & 255) + 1081344) >> 16
  let u = size, v = size + size / 4
  for (let y = 0; y < height; y += 2) {
    for (let a = y * width, end = a + width; a < end; a += 2) {
      const p = px[a], q = px[a + 1], s = px[a + width], t = px[a + width + 1]
      yuv[a] = light(p)
      yuv[a + 1] = light(q)
      yuv[a + width] = light(s)
      yuv[a + width + 1] = light(t)
      const both = (p & 0xff00ff) + (q & 0xff00ff) + (s & 0xff00ff) + (t & 0xff00ff), r = both & 0xffff, b = both >>> 16 // red and blue added up in one go
      const g = (p >> 8 & 255) + (q >> 8 & 255) + (s >> 8 & 255) + (t >> 8 & 255)
      yuv[u++] = (28785 * b - 6596 * r - 22189 * g + 33685504) >> 18
      yuv[v++] = (28784 * r - 26145 * g - 2639 * b + 33685504) >> 18
    }
  }
}

/* ---------- the normal way: VideoEncoder ---------- */

// The first encoder setting from number n on that this browser accepts, or null.
async function pick ({ width, height, fps, bitrate }, n) {
  for (; window.VideoEncoder && window.VideoFrame && n < CODECS.length * 2; n++) {
    const config = { codec: CODECS[n >> 1], hardwareAcceleration: n % 2 ? 'prefer-software' : 'no-preference', width, height, framerate: fps, bitrate, latencyMode: 'quality', avc: { format: 'avc' } }
    try { if ((await VideoEncoder.isConfigSupported(config)).supported) return { config, next: n + 1 } } catch (e) { /* not known here, go on */ }
  }
  return null
}

async function encode (o, config) {
  const stop = breaker(o.signal), { pen } = sheet(o, true), yuv = new Uint8Array(o.width * o.height * 3 / 2), shots = []
  let about = null, naps = 0, done = false
  const coder = new VideoEncoder({
    error: () => stop.now(NEXT),
    output (chunk, extra) {
      const data = new Uint8Array(chunk.byteLength)
      chunk.copyTo(data)
      shots.push({ data, key: chunk.type === 'key', time: chunk.timestamp })
      if (!about && extra && extra.decoderConfig) about = extra.decoderConfig
      naps = 0
    }
  })
  const nap = () => { // until the encoder moves on; one that gives nothing for about 12 seconds counts as broken
    if (++naps > 400) stop.now(NEXT)
    return stop.or(new Promise(wake => { coder.ondequeue = wake; setTimeout(wake, 30) }))
  }
  try {
    try { coder.configure(config) } catch (e) { throw NEXT }
    for (let i = 0; i < o.frames; i++) {
      await stop.or(breathe())
      while (coder.encodeQueueSize >= QUEUE) await nap()
      pen.drawImage(await stop.or(o.draw(i)), 0, 0, o.width, o.height)
      filmColours(pen.getImageData(0, 0, o.width, o.height).data, o.width, o.height, yuv)
      let shot = null
      try {
        shot = new VideoFrame(yuv, { format: 'I420', codedWidth: o.width, codedHeight: o.height, colorSpace: HD, timestamp: Math.round(i * 1e6 / o.fps), duration: Math.round(1e6 / o.fps) })
        coder.encode(shot, { keyFrame: i % Math.round(o.fps) === 0 })
      } catch (e) { throw NEXT } finally { if (shot) shot.close() }
      o.progress(shots.length, o.frames)
    }
    coder.flush().then(() => { done = true }, () => stop.now(NEXT))
    while (!done && shots.length < o.frames) { await nap(); o.progress(shots.length, o.frames) } // some phones never answer flush(), so counting is safer
  } finally {
    stop.off()
    if (coder.state !== 'closed') coder.close()
  }
  if (!shots.length || !about || !about.description) throw NEXT
  return write(o, shots, about)
}

/* ---------- the way around: MediaRecorder, in real time ---------- */

async function record (o, type) {
  const stop = breaker(o.signal), { cv, pen } = sheet(o, false), parts = [], step = 1000 / o.fps, last = o.frames - 1
  const until = time => stop.or(new Promise(done => setTimeout(done, Math.max(0, time - performance.now()))))
  const paint = async i => { pen.drawImage(await stop.or(o.draw(i)), 0, 0, o.width, o.height); o.progress(i + 1, o.frames) }
  let recorder = null
  try {
    await paint(0) // so that the film does not begin black
    try {
      recorder = new MediaRecorder(cv.captureStream(), { mimeType: type, videoBitsPerSecond: o.bitrate })
      recorder.ondataavailable = e => { if (e.data.size) parts.push(e.data) }
      recorder.onerror = () => stop.now(NEXT)
      recorder.start()
    } catch (e) { throw NEXT }
    const start = performance.now()
    for (let i = 0; i <= last; i = Math.max(i + 1, Math.min(last, Math.floor((performance.now() - start) / step)))) { // the next picture, or the one that is due by now
      await until(start + i * step)
      await paint(i)
    }
    // A busy recorder leaves out pictures, and stop() throws away what is not written yet. So the last picture stands one second longer.
    for (let more = 0; more <= 1000; more += 200) { await until(start + o.frames * step + more); await paint(last) }
    await stop.or(new Promise(done => { recorder.onstop = done; recorder.stop() }))
  } finally {
    stop.off()
    if (recorder && recorder.state !== 'inactive') recorder.stop()
    if (recorder) recorder.stream.getTracks().forEach(t => t.stop())
  }
  if (!parts.length) throw NEXT
  return new Blob(parts, { type: (recorder.mimeType || type).split(';')[0] })
}

/* ---------- the file ---------- */

// An mp4 is made of boxes in boxes: four bytes for the length, four letters for the name, then the content.
const u16 = n => [n >> 8 & 255, n & 255]
const u32 = n => [n >> 24 & 255, n >> 16 & 255, n >> 8 & 255, n & 255]
const text = s => Array.from(s, c => c.charCodeAt(0))
const zero = n => new Array(n).fill(0)
const flat = (x, out = []) => { if (Array.isArray(x)) x.forEach(y => flat(y, out)); else out.push(x); return out }
const box = (name, ...body) => { const b = flat(body); return flat([u32(b.length + 8), text(name), b]) }
const full = (name, version, flags, ...body) => box(name, version, 0, 0, flags, body) // a box that begins with a version and flags
const rows = list => [u32(list.length), list] // a table: how many rows, then the rows
const runs = list => { // the same table shorter: 5, 5, 5, 7 becomes "three times 5, once 7"
  const out = []
  for (const v of list) { const l = out[out.length - 1]; if (l && l[1] === v) l[0]++; else out.push([1, v]) }
  return rows(out.map(r => [u32(r[0]), u32(r[1])]))
}
const AS_IT_IS = [u32(65536), zero(12), u32(65536), zero(12), u32(1073741824)] // the picture is neither turned nor stretched
const SILENCE = new Uint8Array([0x21, 0x00, 0x49, 0x90, 0x02, 0x19, 0x00, 0x23, 0x80]), RATE = 44100, BLOCK = 1024 // one AAC frame: 1024 silent stereo samples
const PRIMARIES = { bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9, smpte432: 12 }
const TRANSFER = { bt709: 1, smpte170m: 6, linear: 8, 'iec61966-2-1': 13, pq: 16, hlg: 18 }
const MATRIX = { bt709: 1, bt470bg: 5, smpte170m: 6, 'bt2020-ncl': 9 }

function write (o, shots, about) {
  const now = Math.floor(Date.now() / 1000) + 2082844800 // mp4 counts the seconds from 1904
  const scale = Math.round(o.fps * 1000), total = o.frames * 1000 // the clock of the film: one picture lasts 1000 ticks
  // Some encoders send pictures in another order than they are shown (B frames). They stay in the order they came: `at` is when a picture
  // is decoded, `wait` how much later it is shown. `late` keeps any wait from falling below zero, and the edit list (elst) takes it off again at the start.
  const shown = shots.map(s => Math.round(s.time * scale / 1e6)), order = shown.slice().sort((a, b) => a - b)
  const late = Math.max(...shown.map((t, n) => order[n] - t))
  const d = about.description, avcc = Array.from(ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength) : new Uint8Array(d))
  const c = about.colorSpace || HD, length = Math.round(o.frames / o.fps * RATE)
  const tracks = [{
    kind: 'vide', name: 'Pictures', scale, length: total, late, places: [], width: o.width, height: o.height, volume: 0,
    samples: shots.map((s, n) => ({ data: s.data, key: s.key, at: order[n] - order[0], wait: shown[n] + late - order[n] })),
    head: full('vmhd', 0, 1, zero(8)),
    format: box('avc1', zero(6), u16(1), zero(16), u16(o.width), u16(o.height), u32(0x480000), u32(0x480000), zero(4), u16(1), zero(32), u16(24), u16(65535),
      box('avcC', avcc),
      box('colr', text('nclx'), u16(PRIMARIES[c.primaries] || 1), u16(TRANSFER[c.transfer] || 1), u16(MATRIX[c.matrix] || 1), c.fullRange ? 128 : 0))
  }, {
    kind: 'soun', name: 'Silence', scale: RATE, length, late: 0, places: [], width: 0, height: 0, volume: 256,
    samples: Array.from({ length: Math.ceil(length / BLOCK) }, (x, n) => ({ data: SILENCE, key: true, at: n * BLOCK, wait: 0 })),
    head: full('smhd', 0, 0, zero(4)),
    format: box('mp4a', zero(6), u16(1), zero(8), u16(2), u16(16), zero(4), u16(RATE), zero(2),
      full('esds', 0, 0, 3, 25, 0, 0, 0, 4, 17, 0x40, 0x15, 0, 0, 0, u32(3101), u32(3101), 5, 2, 0x12, 0x10, 6, 1, 2)) // AAC-LC, 44100 Hz, stereo
  }]

  // The data: one second of pictures, one second of sound, and so on, as a phone camera writes it.
  const data = []
  let size = 0
  for (let second = 0; second < o.frames / o.fps; second++) {
    for (const t of tracks) {
      const part = t.samples.filter(s => Math.floor(s.at / t.scale) === second)
      if (part.length) t.places.push({ from: size, count: part.length })
      for (const s of part) { data.push(s.data); size += s.data.length }
    }
  }

  const trak = (t, id, start) => box('trak',
    full('tkhd', 0, 3, u32(now), u32(now), u32(id), zero(4), u32(total), zero(12), u16(t.volume), zero(2), AS_IT_IS, u32(t.width * 65536), u32(t.height * 65536)),
    t.late ? box('edts', full('elst', 0, 0, rows([[u32(total), u32(t.late), u16(1), u16(0)]]))) : [],
    box('mdia',
      full('mdhd', 0, 0, u32(now), u32(now), u32(t.scale), u32(t.length), u16(0x55c4), zero(2)),
      full('hdlr', 0, 0, zero(4), text(t.kind), zero(12), text(t.name), 0),
      box('minf', t.head, box('dinf', full('dref', 0, 0, rows([full('url ', 0, 1)]))),
        box('stbl',
          full('stsd', 0, 0, rows([t.format])),
          full('stts', 0, 0, runs(t.samples.map((s, n) => (n + 1 < t.samples.length ? t.samples[n + 1].at : t.length) - s.at))), // how long each one lasts
          t.late ? full('ctts', 1, 0, runs(t.samples.map(s => s.wait))) : [],
          t.samples.every(s => s.key) ? [] : full('stss', 0, 0, rows(t.samples.map((s, n) => s.key && u32(n + 1)).filter(Boolean))), // where a player can jump to
          full('stsc', 0, 0, rows(t.places.map((p, n) => [u32(n + 1), u32(p.count), u32(1)]))),
          full('stsz', 0, 0, zero(4), rows(t.samples.map(s => u32(s.data.length)))),
          full('stco', 0, 0, rows(t.places.map(p => u32(start + p.from))))))))
  const moov = start => box('moov',
    full('mvhd', 0, 0, u32(now), u32(now), u32(scale), u32(total), u32(65536), u16(256), zero(10), AS_IT_IS, zero(24), u32(tracks.length + 1)),
    tracks.map((t, n) => trak(t, n + 1, start)))

  // The table of contents (moov) stands before the data (mdat), so a player can start at once. Its length does not depend on the places in it.
  const ftyp = box('ftyp', text('isom'), u32(512), text('isomiso2avc1mp41')), start = ftyp.length + moov(0).length + 8
  return new Blob([new Uint8Array(flat([ftyp, moov(start), u32(size + 8), text('mdat')])), ...data], { type: 'video/mp4' })
}

/* ---------- what the page calls ---------- */

// Null when this way of making the film broke down. A stop by the visitor or a mistake in draw() goes on to the page.
const attempt = (way, o, setting) => way(o, setting).catch(e => { if (e !== NEXT) throw e; return null })

async function make ({ width, height, fps, frames, draw, progress = () => {}, signal, bitrate = 5000000 }) {
  const o = { width, height, fps, frames, draw, progress, signal, bitrate }
  let film = null, way = await pick(o, 0)
  for (let tries = 0; !film && way && tries < 2; tries++) {
    film = await attempt(encode, o, way.config)
    if (!film) way = await pick(o, way.next)
  }
  for (const type of RECORDINGS) if (!film && window.MediaRecorder && MediaRecorder.isTypeSupported(type)) film = await attempt(record, o, type)
  if (!film) throw new Error('no-film')
  progress(frames, frames)
  return film
}

window.Film = { can: async (width, height, fps) => !!await pick({ width, height, fps, bitrate: 5000000 }, 0), make }
})()
