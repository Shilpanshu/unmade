/* art.js: everything that is drawn. The card of a shop calendar (860 x 1240 units), the pages of its date pad (600 x 730),
   the garland above it, the wall, and the sheet with all twelve months (1080 x 1920). Plain canvas, no pictures. */
(function () {
'use strict'
const CARD = { w: 860, h: 1240, r: 10 }, PAD = { x: 130, y: 408, w: 600, h: 730 }
const INK = '#143A70', RED = '#C4122F', PAPER = '#FBF7EA'
const COLOURS = {
  yellow: { g: '#FFC61A', l: '#C4122F', c: '#FFF6D6', s: '#143A70', f: '#C4122F', u: '#143A70' },
  white: { g: '#F8F6EC', l: '#1746A2', c: '#FFFFFF', s: '#C4122F', f: '#1746A2', u: '#A30D25' },
  red: { g: '#CF2318', l: '#FFF6D6', c: '#CF2318', s: '#55090A', f: '#FFD24A', u: '#FFE48F' },
  blue: { g: '#1746A2', l: '#FFC61A', c: '#1746A2', s: '#07173B', f: '#F6F7F1', u: '#F6F7F1' },
  green: { g: '#0C5A3C', l: '#FFE27A', c: '#0C5A3C', s: '#052619', f: '#FFE27A', u: '#F6F7F1' },
  pink: { g: '#F7A9B8', l: '#6B1E14', c: '#FFF1F0', s: '#C93A5E', f: '#6B1E14', u: '#6B1E14' },
  black: { g: '#17181C', l: '#FFC61A', c: '#17181C', s: '#C4122F', f: '#FFC61A', u: '#F6F7F1' },
}
// the second language of the calendar: its own name, a face that can write it. Months and weekdays from the Unicode language data (CLDR).
const SECOND = {
  hi: ['हिंदी', 'Anek Devanagari'],
  kn: ['ಕನ್ನಡ', 'Anek Kannada'],
  ta: ['தமிழ்', 'Anek Tamil'],
  te: ['తెలుగు', 'Anek Telugu'],
  ml: ['മലയാളം', 'Anek Malayalam'],
  mr: ['मराठी', 'Anek Devanagari'],
  bn: ['বাংলা', 'Anek Bangla'],
  gu: ['ગુજરાતી', 'Anek Gujarati'],
  pa: ['ਪੰਜਾਬੀ', 'Anek Gurmukhi'],
  or: ['ଓଡ଼ିଆ', 'Anek Odia'],
  ur: ['اردو', 'Noto Nastaliq Urdu'],
}
const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
  kn: ['ಜನವರಿ', 'ಫೆಬ್ರವರಿ', 'ಮಾರ್ಚ್', 'ಏಪ್ರಿಲ್', 'ಮೇ', 'ಜೂನ್', 'ಜುಲೈ', 'ಆಗಸ್ಟ್', 'ಸೆಪ್ಟೆಂಬರ್', 'ಅಕ್ಟೋಬರ್', 'ನವೆಂಬರ್', 'ಡಿಸೆಂಬರ್'],
  ta: ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'],
  te: ['జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్', 'జులై', 'ఆగస్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్'],
  ml: ['ജനുവരി', 'ഫെബ്രുവരി', 'മാർച്ച്', 'ഏപ്രിൽ', 'മേയ്', 'ജൂൺ', 'ജൂലൈ', 'ഓഗസ്റ്റ്', 'സെപ്റ്റംബർ', 'ഒക്‌ടോബർ', 'നവംബർ', 'ഡിസംബർ'],
  mr: ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'],
  bn: ['জানুয়ারী', 'ফেব্রুয়ারী', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'],
  gu: ['જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઑગસ્ટ', 'સપ્ટેમ્બર', 'ઑક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'],
  pa: ['ਜਨਵਰੀ', 'ਫ਼ਰਵਰੀ', 'ਮਾਰਚ', 'ਅਪ੍ਰੈਲ', 'ਮਈ', 'ਜੂਨ', 'ਜੁਲਾਈ', 'ਅਗਸਤ', 'ਸਤੰਬਰ', 'ਅਕਤੂਬਰ', 'ਨਵੰਬਰ', 'ਦਸੰਬਰ'],
  or: ['ଜାନୁଆରୀ', 'ଫେବୃଆରୀ', 'ମାର୍ଚ୍ଚ', 'ଅପ୍ରେଲ', 'ମଇ', 'ଜୁନ', 'ଜୁଲାଇ', 'ଅଗଷ୍ଟ', 'ସେପ୍ଟେମ୍ବର', 'ଅକ୍ଟୋବର', 'ନଭେମ୍ବର', 'ଡିସେମ୍ବର'],
  ur: ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'],
}
const DAYS = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  kn: ['ಭಾನುವಾರ', 'ಸೋಮವಾರ', 'ಮಂಗಳವಾರ', 'ಬುಧವಾರ', 'ಗುರುವಾರ', 'ಶುಕ್ರವಾರ', 'ಶನಿವಾರ'],
  ta: ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'],
  te: ['ఆదివారం', 'సోమవారం', 'మంగళవారం', 'బుధవారం', 'గురువారం', 'శుక్రవారం', 'శనివారం'],
  ml: ['ഞായറാഴ്‌ച', 'തിങ്കളാഴ്‌ച', 'ചൊവ്വാഴ്‌ച', 'ബുധനാഴ്‌ച', 'വ്യാഴാഴ്‌ച', 'വെള്ളിയാഴ്‌ച', 'ശനിയാഴ്‌ച'],
  mr: ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  bn: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
  gu: ['રવિવાર', 'સોમવાર', 'મંગળવાર', 'બુધવાર', 'ગુરુવાર', 'શુક્રવાર', 'શનિવાર'],
  pa: ['ਐਤਵਾਰ', 'ਸੋਮਵਾਰ', 'ਮੰਗਲਵਾਰ', 'ਬੁੱਧਵਾਰ', 'ਵੀਰਵਾਰ', 'ਸ਼ੁੱਕਰਵਾਰ', 'ਸ਼ਨਿੱਚਰਵਾਰ'],
  or: ['ରବିବାର', 'ସୋମବାର', 'ମଙ୍ଗଳବାର', 'ବୁଧବାର', 'ଗୁରୁବାର', 'ଶୁକ୍ରବାର', 'ଶନିବାର'],
  ur: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
}

const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }
const seeded = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})` }
const dark = h => { const [r, g, b] = rgb(h); return r * .3 + g * .59 + b * .11 < 120 }
const font = (size, weight = 700, width = '') => `${weight} ${width} ${size}px "Anek Devanagari", system-ui, sans-serif`.replace('  ', ' ')
const box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h) }
const shade = (c, col, blur, x, y) => { c.shadowColor = col; c.shadowBlur = blur; c.shadowOffsetX = x; c.shadowOffsetY = y } // canvas shadows do not grow with the scale: pass device pixels
const none = c => shade(c, 'transparent', 0, 0, 0)

/* ---------- letters of the painted name: every Indian script gets a face that can write it ---------- */
const SCRIPTS = [[/[\u0980-\u09FF]/, 'Anek Bangla'], [/[\u0A00-\u0A7F]/, 'Anek Gurmukhi'], [/[\u0B00-\u0B7F]/, 'Anek Odia'], [/[\u0B80-\u0BFF]/, 'Anek Tamil'], [/[\u0C00-\u0C7F]/, 'Anek Telugu'], [/[\u0C80-\u0CFF]/, 'Anek Kannada'], [/[\u0D00-\u0D7F]/, 'Anek Malayalam'], [/[\u0600-\u06FF]/, 'Noto Nastaliq Urdu']]
const special = s => (SCRIPTS.find(([r]) => r.test(s)) || [])[1]
const face = s => { const f = special(s); return f ? `800 100px "${f}", "Shrikhand", sans-serif` : /[\u0900-\u097F]/.test(s) ? '800 100px "Tillana", "Shrikhand", serif' : '400 100px "Shrikhand", "Tillana", serif' }
const letters = s => window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('hi').segment(s)].map(x => x.segment) : [...s]
function ways (s) { // one, two or three lines, each time as even as the words allow
  const w = s.split(' ').filter(Boolean), out = [[s]], long = r => Math.max(...r.map(t => t.length))
  if (w.length === 1) { const g = letters(s), h = Math.ceil(g.length / 2); if (g.length > 20) out.push([g.slice(0, h).join(''), g.slice(h).join('')]); return out }
  let two = null, three = null
  for (let i = 1; i < w.length; i++) {
    const a = [w.slice(0, i).join(' '), w.slice(i).join(' ')]; if (!two || long(a) < long(two)) two = a
    for (let j = i + 1; j < w.length; j++) { const b = [w.slice(0, i).join(' '), w.slice(i, j).join(' '), w.slice(j).join(' ')]; if (!three || long(b) < long(three)) three = b }
  }
  if (two) out.push(two); if (three) out.push(three); return out
}
function painted (c, text, x, y, w, h, pal, most = 215) { // sign painter's letters, as big as the box allows, centred in it
  const f = face(text); c.save(); c.font = f
  const measure = rows => { const m = rows.map(t => c.measureText(t)), up = m.map(v => v.actualBoundingBoxAscent), dn = m.map(v => v.actualBoundingBoxDescent), at = [0]; for (let i = 1; i < rows.length; i++) at.push(at[i - 1] + Math.max(90, dn[i - 1] + up[i] + 5)); const tall = up[0] + at[rows.length - 1] + dn[rows.length - 1] + 12; return { rows, at, up: up[0], tall, size: Math.min(most, w / (Math.max(...m.map(v => v.width)) + 14) * 100, h / tall * 100) } }
  let m = null; for (const r of ways(text)) { const n = measure(r); if (!m || n.size > m.size * 1.06) m = n }
  const k = m.size / 100, top = y + (h - m.tall * k) / 2 + m.up * k, cx = x + w / 2 - 5 * k; c.font = f.replace('100px', m.size + 'px'); c.textAlign = 'center'; c.textBaseline = 'alphabetic'
  const put = (o, col) => { c.fillStyle = col; m.rows.forEach((t, i) => c.fillText(t, cx + o * m.size, top + m.at[i] * k + o * m.size)) }
  for (let o = .114; o > .04; o -= .008) put(o, pal.s); for (let o = .036; o > .01; o -= .008) put(o, pal.c); put(0, pal.l); c.restore()
}

/* ---------- small things ---------- */
let grainTile
function grain (c, x, y, w, h, a) { // the tooth of cheap printing paper
  if (!grainTile) { grainTile = sheet(160, 160); const g = grainTile.getContext('2d'), d = g.createImageData(160, 160), r = seeded(7); for (let i = 0; i < d.data.length; i += 4) { const v = r(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v < .5 ? 70 : 255; d.data[i + 3] = Math.abs(v - .5) * 60 } g.putImageData(d, 0, 0) }
  c.save(); c.globalAlpha = a; c.fillStyle = c.createPattern(grainTile, 'repeat'); c.fillRect(x, y, w, h); c.restore()
}
function rays (c, cx, cy, r, n, col, turn = 0) { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = turn + i / n * Math.PI * 2, b = a + Math.PI / n; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.lineTo(cx + Math.cos(b) * r, cy + Math.sin(b) * r); c.fill() } }
function frame (c, x, y, w, h, r, col, line) { // a line with bitten corners, as on enamel boards
  c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arc(x + w, y, r, Math.PI, Math.PI / 2, true); c.lineTo(x + w, y + h - r); c.arc(x + w, y + h, r, -Math.PI / 2, Math.PI, true); c.lineTo(x + r, y + h); c.arc(x, y + h, r, 0, -Math.PI / 2, true); c.lineTo(x, y + r); c.arc(x, y, r, Math.PI / 2, 0, true); c.closePath(); c.strokeStyle = col; c.lineWidth = line; c.stroke()
}
function marigold (size, a = '#F7941D', b = '#D9590B', d = '#A93A05') {
  const s = sheet(size, size), c = s.getContext('2d'), m = size / 2, rnd = seeded(Math.round(size) + a.length); c.translate(m, m)
  for (const [ring, count, petal, col] of [[.70, 15, .27, b], [.55, 13, .25, a], [.38, 11, .22, b], [.24, 8, .19, a], [.08, 5, .15, b]]) for (let i = 0; i < count; i++) {
    const t = (i + rnd() * .5) / count * Math.PI * 2, x = Math.cos(t) * ring * m, y = Math.sin(t) * ring * m, r = petal * m
    c.save(); c.translate(x, y); c.rotate(t); const g = c.createRadialGradient(r * .3, 0, r * .1, 0, 0, r * 1.15); g.addColorStop(0, col); g.addColorStop(.75, col); g.addColorStop(1, d); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r * .95, r * 1.1, 0, 0, 7); c.fill(); c.restore()
  }
  return s
}
function leaf (len) { // a mango leaf, hanging from its stem
  const s = sheet(len * .44, len), c = s.getContext('2d'), w = s.width, g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#2F7D3B'); g.addColorStop(.49, '#3E9A48'); g.addColorStop(.51, '#1F6A33'); g.addColorStop(1, '#175428')
  c.fillStyle = g; c.beginPath(); c.moveTo(w / 2, 0); c.bezierCurveTo(w * 1.06, len * .22, w * .98, len * .62, w / 2, len); c.bezierCurveTo(w * .02, len * .62, -w * .06, len * .22, w / 2, 0); c.fill()
  c.strokeStyle = 'rgba(214,235,170,.75)'; c.lineWidth = Math.max(1, len * .014); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, len * .95); c.stroke()
  c.lineWidth = Math.max(.6, len * .007); c.strokeStyle = 'rgba(214,235,170,.35)'; for (let i = 1; i < 7; i++) { const y = len * (.08 + i * .115); c.beginPath(); c.moveTo(w / 2, y); c.lineTo(w * .84, y + len * .06); c.moveTo(w / 2, y); c.lineTo(w * .16, y + len * .06); c.stroke() }
  return s
}

/* ---------- the pages of the pad ---------- */
const other = (two, z, w = 700) => `${w} ${z}px "${SECOND[two][1]}", "Anek Devanagari", system-ui, sans-serif`
function pair (c, a, two, b, x0, x1, y, fa, fb, mid = true) { // the English word on the left, the same word in the second language on the right; alone it stands in the middle
  const room = x1 - x0, gap = fa[0] * .5; c.font = font(...fa); const wa = c.measureText(a).width; if (!b) { c.textAlign = mid ? 'center' : 'left'; c.fillText(a, mid ? (x0 + x1) / 2 : x0, y); return }
  const ur = two === 'ur', f = z => other(two, z, fb[1]); let z = fb[0] * (ur ? .8 : 1); c.font = f(z); const wb = c.measureText(b).width, k = Math.min(1, Math.max(.72, (room - gap - wa) / wb)), all = Math.min(1, room / (wa + wb * k + gap))
  z *= k * all; c.font = font(fa[0] * all, fa[1], fa[2]); c.textAlign = 'left'; c.fillText(a, x0, y); c.font = f(z); c.textAlign = 'right'; c.fillText(b, x1, y - (ur ? z * .16 : 0))
}
const bar = (c, x, y, w, col, line = 3) => { c.fillStyle = col; c.fillRect(x, y, w, line) }
function page (k, d) { // d: { date, feast, note, two }
  const w = PAD.w, h = PAD.h, s = sheet(w * k, h * k), c = s.getContext('2d'); c.scale(k, k)
  c.fillStyle = PAPER; c.fillRect(0, 0, w, h)
  const t = d.date, day = t.getDate(), red = d.feast || t.getDay() === 0, col = red ? RED : INK, mx = w / 2; c.textBaseline = 'alphabetic'
  const two = SECOND[d.two] ? d.two : '', month = MONTHS.en[t.getMonth()].toUpperCase(), mh = two && MONTHS[two][t.getMonth()], wd = DAYS.en[t.getDay()].toUpperCase(), wh = two && DAYS[two][t.getDay()], year = String(t.getFullYear())
  if (d.feast) { c.save(); c.beginPath(); c.rect(0, 124, w, 384); c.clip(); rays(c, mx, 316, 520, 26, '#FFE9A6', .03); c.restore() }
  c.fillStyle = col; pair(c, month, two, mh, 34, w - 34, 96, [46, 800, 'semi-expanded'], [46, 700])
  bar(c, 34, 114, w - 68, col, 5); bar(c, 34, 123, w - 68, col, 2)
  c.textAlign = 'center'; c.font = '400 392px "Alfa Slab One", serif'; let size = 392; const wide = c.measureText(String(day)).width; if (wide > w - 60) size = 392 * (w - 60) / wide
  c.font = `400 ${size}px "Alfa Slab One", serif`; const m = c.measureText(String(day)), base = 318 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
  c.fillStyle = red ? 'rgba(255,190,40,.9)' : 'rgba(196,18,47,.20)'; c.fillText(day, mx + 5, base + 5); c.fillStyle = col; c.fillText(day, mx, base) // the second colour sits a little beside the first, as in cheap print
  if (d.feast) {
    bar(c, 34, 508, w - 68, RED, 2); c.fillStyle = INK; pair(c, wd, two, wh, 34, w - 34, 556, [38, 800, 'semi-expanded'], [38, 700])
    c.fillStyle = RED; c.fillRect(0, 578, w, h - 578); painted(c, d.feast, 24, 584, w - 48, h - 590, { l: '#FFF6D6', c: RED, s: '#6E0717' }, 92)
  } else {
    bar(c, 34, 524, w - 68, INK, 2); c.fillStyle = INK; pair(c, wd, two, wh, 34, w - 34, 590, [58, 800, 'expanded'], [52, 700])
    bar(c, 34, 614, w - 68, INK, 2); c.textAlign = 'left'; c.font = '400 62px "Alfa Slab One", serif'; c.fillStyle = RED; c.fillText(year, 34, 690); if (d.note) { c.textAlign = 'right'; c.fillStyle = INK; c.font = font(34, 600); c.fillText(d.note, w - 34, 684) }
  }
  grain(c, 0, 0, w, h, .5); const g = c.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, 'rgba(60,40,10,.20)'); g.addColorStop(1, 'rgba(60,40,10,0)'); c.fillStyle = g; c.fillRect(0, 0, w, 120)
  return s
}

/* ---------- the card ---------- */
function card (k, o, under) { // o: { name, line, colour, foot }, under: the page that lies below the loose one
  const m = 40, s = sheet((CARD.w + m * 2) * k, (CARD.h + m * 2) * k), c = s.getContext('2d'), p = COLOURS[o.colour] || COLOURS.yellow, P = PAD; c.scale(k, k); c.translate(m, m)
  shade(c, 'rgba(14,34,64,.42)', 34 * k, 10 * k, 22 * k); c.fillStyle = p.g; box(c, 0, 0, CARD.w, CARD.h, CARD.r); c.fill(); none(c)
  c.save(); box(c, 0, 0, CARD.w, CARD.h, CARD.r); c.clip(); rays(c, CARD.w / 2, P.y + 300, 1300, 30, dark(p.g) ? mix(p.g, '#FFFFFF', .075) : mix(p.g, '#FFFFFF', .3), .05)
  const g = c.createLinearGradient(0, 0, 0, CARD.h); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(.3, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.08)'); c.fillStyle = g; c.fillRect(0, 0, CARD.w, CARD.h); grain(c, 0, 0, CARD.w, CARD.h, .22); c.restore()
  frame(c, 24, 24, CARD.w - 48, CARD.h - 48, 46, p.f, 6)
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(CARD.w / 2, 50, 13, 0, 7); c.fill(); c.lineWidth = 7; c.strokeStyle = '#C9D0D4'; c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(CARD.w / 2, 50, 17, 0, 7); c.stroke()
  painted(c, o.name, 66, o.line ? 72 : 78, CARD.w - 132, o.line ? 244 : 288, p)
  if (o.line) { c.fillStyle = p.u; c.textAlign = 'center'; let z = 40; c.font = font(z, 700); const w = c.measureText(o.line).width; if (w > CARD.w - 150) { z = 40 * (CARD.w - 150) / w; c.font = font(z, 700) } c.fillText(o.line, CARD.w / 2, 366) }
  // the block of pages, the page on it, the tin strip
  shade(c, 'rgba(20,12,0,.45)', 20 * k, 6 * k, 14 * k); c.fillStyle = '#D8CDB2'; c.fillRect(P.x, P.y, P.w + 9, P.h + 11); none(c)
  for (let i = 11; i > 0; i--) { c.fillStyle = i % 2 ? '#EFE6D0' : '#CDBFA0'; c.fillRect(P.x + i * .8, P.y + i, P.w, P.h) }
  c.drawImage(under, P.x, P.y, P.w, P.h)
  tin(c, k)
  c.fillStyle = p.u; c.textAlign = 'center'; c.font = font(25, 600); c.fillText(o.foot, CARD.w / 2, CARD.h - 44 - 6)
  return { cv: s, m }
}
function tin (c, k) {
  const P = PAD, x = P.x - 12, y = P.y - 14, w = P.w + 24, h = 42, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#F2F5F6'); g.addColorStop(.28, '#C6CED3'); g.addColorStop(.6, '#98A3AB'); g.addColorStop(1, '#75818A')
  shade(c, 'rgba(20,12,0,.4)', 7 * k, 1 * k, 5 * k); c.fillStyle = g; box(c, x, y, w, h, 4); c.fill(); none(c)
  for (const u of [.2, .8]) { const a = x + w * u; c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(30,40,48,.45)'; c.beginPath(); c.moveTo(a - 24, y + h / 2 + 2); c.lineTo(a + 24, y + h / 2 + 2); c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#EEF2F4'; c.beginPath(); c.moveTo(a - 24, y + h / 2 - 1); c.lineTo(a + 24, y + h / 2 - 1); c.stroke() }
}
function stub (k, share, right) { // what stays under the tin when a page is torn off; share: how much of the edge is torn, from which side
  const s = sheet(PAD.w * k, 16 * k), c = s.getContext('2d'), r = seeded(41); c.scale(k, k); if (!share) return s
  const a = right ? PAD.w * (1 - share) : 0, b = right ? PAD.w : PAD.w * share; c.fillStyle = PAPER; c.beginPath(); c.moveTo(a, 0); for (let x = a; x <= b; x += 6) c.lineTo(x, 4 + r() * 7); c.lineTo(b, 0); c.fill()
  c.strokeStyle = 'rgba(60,40,10,.35)'; c.lineWidth = 1.2; c.stroke(); return s
}

/* ---------- wall and garland ---------- */
function wall (w, h, dado) { // light distemper above, dark oil paint below
  const s = sheet(w, h), c = s.getContext('2d'); c.fillStyle = '#BFDAE4'; c.fillRect(0, 0, w, h)
  const g = c.createRadialGradient(w * .16, h * .1, 0, w * .16, h * .1, w * 1.1); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h)
  const r = seeded(3); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * dado, z = w * (.05 + r() * .2), q = c.createRadialGradient(x, y, 0, x, y, z); q.addColorStop(0, i % 2 ? 'rgba(20,58,112,.035)' : 'rgba(255,255,255,.07)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(x - z, y - z, z * 2, z * 2) }
  const line = (y, t, col, sd) => { const q = seeded(sd); c.fillStyle = col; c.beginPath(); c.moveTo(0, y); const n = 9, a = Array.from({ length: n + 1 }, () => (q() - .5) * t * .5), b = Array.from({ length: n + 1 }, () => (q() - .5) * t * .4); for (let i = 1; i <= n; i++) c.quadraticCurveTo((i - .5) / n * w, y + a[i - 1] * 1.6, i / n * w, y + a[i]); for (let i = n; i >= 0; i--) c.lineTo(i / n * w, y + t + b[i]); c.fill() }
  c.fillStyle = INK; c.fillRect(0, dado + 6, w, h); line(dado, 16, INK, 5); line(dado - w * .026, w * .012, RED, 9)
  const d = c.createLinearGradient(0, dado, 0, h); d.addColorStop(0, 'rgba(255,255,255,.07)'); d.addColorStop(.4, 'rgba(255,255,255,0)'); d.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = d; c.fillRect(0, dado + 6, w, h); grain(c, 0, 0, w, h, .3)
  return s
}
class Garland { // mango leaves and marigolds on a string from edge to edge
  constructor (w, y, k) {
    this.w = w; this.y = y; this.k = k; this.leaf = leaf(92 * k); this.big = marigold(50 * k); this.gold = marigold(50 * k, '#FFC928', '#F0A00C', '#B56A05'); this.set = []
    const n = this.n = Math.max(3, Math.round(w / k / 330)), span = w / n, r = seeded(11); for (let s = 0; s < n; s++) for (let i = 0; i < 6; i++) { const u = (i + .5) / 6; this.set.push({ x: (s + u) * span, d: this.sag(u), kind: 0, z: .86 + r() * .24, ph: r() * 6 }) }
    for (let s = 0; s <= n; s++) for (let i = 0; i < 5; i++) this.set.push({ x: s * span, d: 6 * k + i * 33 * k, kind: i % 2 ? 2 : 1, z: 1 - i * .06, ph: r() * 6, hang: i })
  }
  sag (u) { return Math.sin(u * Math.PI) * 26 * this.k }
  draw (c, t, gust = 0) {
    const k = this.k, y = this.y; c.strokeStyle = '#6B4A1E'; c.lineWidth = 3 * k; c.beginPath(); const e = this.n * 30; for (let i = 0; i <= e; i++) { const u = i / 30, x = i / e * this.w, v = y + this.sag(u % 1); i ? c.lineTo(x, v) : c.moveTo(x, v) } c.stroke()
    const sway = o => (Math.sin(t * 1.5 + o.ph) * .05 + Math.sin(t * 2.3 + o.x * .01) * .03) * (1 + gust * 3) + gust * .1
    for (const o of this.set) if (!o.kind) { const l = this.leaf; c.save(); c.translate(o.x, y + o.d); c.rotate(sway(o)); c.drawImage(l, -l.width * o.z / 2, -3 * k, l.width * o.z, l.height * o.z); c.restore() }
    for (const o of this.set) if (o.kind) { const f = o.kind === 1 ? this.big : this.gold, z = f.width * o.z, a = sway({ ph: 1, x: o.x }) * .8; c.drawImage(f, o.x + Math.sin(a) * o.d - z / 2, y + Math.cos(a) * o.d - z / 2, z, z) }
  }
}
let petalSet
function petalPictures () { // four kinds of marigold petal: a small fan, light at the foot, dark at the frilled edge
  return petalSet ||= [['#FFB52E', '#E9640F', '#9E3303'], ['#FF9A2B', '#D2500A', '#8A2A03'], ['#FFC24A', '#F0800F', '#A84705'], ['#F98A2A', '#C43F0C', '#7E2404']].map(([a, b, d], j) => {
    const s = sheet(64, 64), c = s.getContext('2d'), r = seeded(50 + j), g = c.createLinearGradient(0, 58, 0, 6); g.addColorStop(0, a); g.addColorStop(.62, b); g.addColorStop(1, d)
    c.fillStyle = g; c.beginPath(); c.moveTo(32, 60); c.bezierCurveTo(14, 46, 5, 28, 9, 16); const n = 6; for (let i = 0; i < n; i++) { const x = 9 + (i + 1) / n * 46, y = 15 - Math.sin((i + 1) / n * Math.PI) * 7 + (i === n - 1 ? 1 : 0); c.quadraticCurveTo(9 + (i + .5) / n * 46, y - 8 - r() * 3, x, y) } c.bezierCurveTo(59, 28, 50, 46, 32, 60); c.fill()
    c.strokeStyle = 'rgba(110,30,0,.28)'; c.lineWidth = 1.6; for (const u of [-.55, -.2, .2, .55]) { c.beginPath(); c.moveTo(32, 56); c.quadraticCurveTo(32 + u * 16, 36, 32 + u * 38, 15); c.stroke() } return s
  })
}
function petals (n, w, top, floor, k) { // loose petals, each with its own way down
  const r = seeded(23); return Array.from({ length: n }, (_, i) => ({ x: r() * w, at: Math.pow(r(), 1.5) * 3.2, v: (170 + r() * 150) * k, s: (22 + r() * 14) * k, ph: r() * 6, w: 1.4 + r() * 1.8, a: (14 + r() * 24) * k, i: i % 4, top: top + r() * 60 * k, floor: floor + r() * 46 * k }))
}
function fall (c, list, t) {
  const pic = petalPictures()
  for (const p of list) {
    const u = t - p.at; if (u < 0) continue
    const y = p.top + p.v * u, on = y >= p.floor, v = on ? (p.floor - p.top) / p.v : u, x = p.x + Math.sin(v * p.w + p.ph) * p.a, z = on ? .45 : .3 + .7 * Math.abs(Math.cos(v * 2.6 + p.ph)), yy = Math.min(y, p.floor)
    c.save(); c.globalAlpha = .16; c.fillStyle = '#1a1206'; c.translate(x + p.s * (on ? .05 : .12), yy + p.s * (on ? .08 : .22)); c.rotate(v * p.w + p.ph); c.beginPath(); c.ellipse(0, 0, p.s * .4, p.s * .46 * z, 0, 0, 7); c.fill(); c.restore()
    c.save(); c.translate(x, yy); c.rotate(v * p.w + p.ph); c.scale(1, z); c.drawImage(pic[p.i], -p.s / 2, -p.s / 2, p.s, p.s); c.restore()
  }
}

/* ---------- twelve months on one sheet ---------- */
function year (k, o) { // o: { name, line, colour, foot, year, feasts: [[first 'MM-DD', last, text, red]], wish, moon, two, print }. print: the shape of an A3 sheet instead of a phone
  const W = o.print ? 1320 : 1080, H = o.print ? 1867 : 1920, s = sheet(W * k, H * k), c = s.getContext('2d'), p = COLOURS[o.colour] || COLOURS.yellow; c.scale(k, k)
  c.fillStyle = p.g; c.fillRect(0, 0, W, H); rays(c, W / 2, 330, 2100, 34, dark(p.g) ? mix(p.g, '#FFFFFF', .075) : mix(p.g, '#FFFFFF', .3), .05); grain(c, 0, 0, W, H, .22); frame(c, 26, 26, W - 52, H - 52, 54, p.f, 7)
  painted(c, o.name, 84, 76, W - 168, o.line ? 236 : 286, p, 200)
  if (o.line) { c.fillStyle = p.u; c.textAlign = 'center'; let z = 42; c.font = font(z, 700); const w = c.measureText(o.line).width; if (w > W - 190) { z = 42 * (W - 190) / w; c.font = font(z, 700) } c.fillText(o.line, W / 2, 366) }
  const X = 56, Y = 404, w = W - 112, h = o.print ? 1314 : 1330; shade(c, 'rgba(20,12,0,.42)', 26 * k, 5 * k, 14 * k); c.fillStyle = PAPER; c.fillRect(X, Y, w, h); none(c)
  c.textAlign = 'left'; c.fillStyle = RED; c.font = '400 74px "Alfa Slab One", serif'; const y4 = String(o.year); c.fillText(y4, X + 26, Y + 90); c.textAlign = 'right'; c.font = '400 54px "Shrikhand", "Tillana", serif'; if (/[\u0900-\u097F]/.test(o.wish)) c.font = '800 52px "Tillana", serif'; c.fillStyle = INK; c.fillText(o.wish, X + w - 26, Y + 84); bar(c, X + 26, Y + 108, w - 52, INK, 4)
  const cw = (w - 52 + 26) / 3, ch = (h - 130) / 4, inner = cw - 26, step = inner / 7
  let z2 = 27; if (SECOND[o.two]) MONTHS[o.two].forEach((b, i) => { c.font = font(31, 800, 'semi-expanded'); const a = c.measureText(MONTHS.en[i]).width; c.font = other(o.two, 27); z2 = Math.min(z2, Math.max(21, 27 * (inner - a - 15.5) / c.measureText(b).width)) }) // one size for all twelve
  for (let mo = 0; mo < 12; mo++) {
    const x = X + 26 + mo % 3 * cw, y = Y + 119 + Math.floor(mo / 3) * ch, first = new Date(o.year, mo, 1).getDay(), last = new Date(o.year, mo + 1, 0).getDate(), rows = Math.ceil((first + last) / 7), rh = rows > 5 ? 28.5 : 33
    c.fillStyle = INK; pair(c, MONTHS.en[mo], o.two, SECOND[o.two] && MONTHS[o.two][mo], x, x + inner, y + 34, [31, 800, 'semi-expanded'], [z2, 700], false); bar(c, x, y + 43, inner, INK, 2)
    c.textAlign = 'center'; c.font = font(18, 700); 'SMTWTFS'.split('').forEach((d, i) => { c.fillStyle = i ? 'rgba(20,58,112,.72)' : RED; c.fillText(d, x + step * (i + .5), y + 64) })
    const own = o.feasts.filter(f => +f[0].slice(0, 2) === mo + 1).map(([a, b, t, r]) => [+a.slice(3), +b.slice(3), t, r])
    for (let d = 1; d <= last; d++) { const i = first + d - 1, col = i % 7, f = own.filter(([a, b]) => d >= a && d <= b), red = f.some(x => x[3]), cx = x + step * (col + .5), cy = y + 92 + Math.floor(i / 7) * rh; if (f.length) { c.beginPath(); c.arc(cx, cy - 9.5, 15.5, 0, 7); if (red) { c.fillStyle = 'rgba(255,198,26,.6)'; c.fill() } else { c.lineWidth = 1.6; c.strokeStyle = 'rgba(20,58,112,.5)'; c.stroke() } } c.fillStyle = col === 0 || red ? RED : INK; c.font = font(27, 700, 'semi-condensed'); c.fillText(d, cx, cy) }
    c.textAlign = 'left'; let nx = x, ny = y + 92 + rows * rh - (rows > 5 ? 5 : 3), z = 18.5; c.font = font(z, 600, 'semi-condensed')
    for (const [d, e, t, r] of own) { const a = (e > d ? d + '–' + e : d) + ' ', b = t, wb = c.measureText(b).width; c.font = font(z, 800, 'semi-condensed'); const wa = c.measureText(a).width + 1.5; c.font = font(z, 600, 'semi-condensed'); if (nx > x && nx + wa + wb > x + inner) { nx = x; ny += 20 } c.fillStyle = r ? RED : INK; c.font = font(z, 800, 'semi-condensed'); c.fillText(a, nx, ny); c.font = font(z, 600, 'semi-condensed'); c.fillText(b, nx + wa, ny); nx += wa + wb + 13 }
  }
  grain(c, X, Y, w, h, .4)
  const g = c.createLinearGradient(0, Y - 16, 0, Y + 24); g.addColorStop(0, '#F2F5F6'); g.addColorStop(.28, '#C6CED3'); g.addColorStop(.6, '#98A3AB'); g.addColorStop(1, '#75818A'); shade(c, 'rgba(20,12,0,.4)', 7 * k, 1 * k, 5 * k); c.fillStyle = g; box(c, X - 12, Y - 16, w + 24, 40, 4); c.fill(); none(c)
  c.textAlign = 'center'; c.fillStyle = p.u; c.font = font(27, 600); c.fillText(o.foot, W / 2, H - 116); if (o.moon) { c.font = font(22, 500); c.fillText(o.moon, W / 2, H - 80) }
  return s
}
window.Art = { CARD, PAD, COLOURS, SECOND, MONTHS, DAYS, card, page, stub, tin, wall, Garland, petals, fall, year, special, face, sheet }
})()
