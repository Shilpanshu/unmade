/* calendar.js: the page around the calendar. Types the name onto the card, lets the visitor tear the page, makes the film and the picture and hands them to WhatsApp.
   Links: calendar/#kapoor-boutique, in Hindi calendar/#hi--kapoor-boutique, an apostrophe is two hyphens; calendar/#name=HCN%20Ortho keeps every letter, calendar/#kn--name=... adds Kannada months and days. A link with name= comes from our own pages: whoever opens it makes the calendar for somebody else, so "Give it to the shop" comes first. */
(function () {
'use strict'
const $ = id => document.getElementById(id), SHORT = 'shilpanshu.github.io/unmade/calendar'
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches
const TEXT = {
  en: {
    title: 'Your shop’s own calendar for 2027', h1: 'Your shop’s own calendar for 2027', field: 'Type the name of your shop', shop: 'Your Shop', linel: 'Phone or address, if you like', lineh: 'Phone number, Main Road', colour: 'Colour of the card', twol: 'Months and days also in', only: 'English only',
    colours: { yellow: 'Yellow', white: 'White', red: 'Red', blue: 'Blue', green: 'Green', pink: 'Pink', black: 'Black' },
    tear: 'Pull off the last page of 2026', again: 'Hang the page back', first: 'First type the name of your shop.',
    freeh: 'Both are free', freep: 'For your own shop, or as a gift for one you like.', fh: 'A video for your status', fp: 'Eight seconds. The last page of 2026 is torn off, and 2027 begins under your name.', fb: 'Make my video', yh: 'A calendar for your customers', yp: 'One picture with all twelve months and the festivals. Send it to everybody who buys from you.', yb: 'Make my calendar',
    busy: n => `Drawing, ${n}%`, send: 'Send it on WhatsApp', give: 'Give it to the shop', save: 'Save it', newer: 'Make it again', filmok: 'Your video is ready. Tap, choose WhatsApp, then “My status”.', yearok: 'Your calendar is ready. Tap, choose WhatsApp, then your customers.', pc: 'Saved. Send it from your phone, or in WhatsApp on this computer.', sent: 'Done. Now somebody will ask you who made it.', ready: 'It is ready. Tap “Give it to the shop”, choose WhatsApp, then the person who sent you the name.', given: 'Done. Check in WhatsApp that it has gone.', old: 'The name has changed since then.',
    sorry: 'This phone cannot make the video. Please try it in Chrome or Safari. The calendar below works here too.', fail: 'That did not work. Please try once more.',
    priv: 'Everything is drawn on your own phone. We do not see what you type.', oh: 'Your shop has a calendar. Now give it a website.', op: 'We make your website first. You look at it on your phone. You pay only if you like it.', ob: 'See how it goes', obn: n => `See ${n} on a shop board`,
    foot: 'UNMADE is a small studio of three friends from Bengaluru.', moon: 'Some festivals may shift by a day, depending on the moon and the state.', wish: 'Happy New Year', note: 'The last page', by: 'Calendar by UNMADE: ' + SHORT,
    say: n => `${DAY.en} from ${n}!`, sayyear: n => `Our calendar for 2027. ${DAY.en} from ${n}!`,
    gift: n => `${DAY.en}! This video is for ${n}. Put it in your status if you like it.`, giftyear: n => `${DAY.en}! Here is the 2027 calendar for ${n}. It can go to all the customers.`, change: 'If you want another colour, your phone number on it, or to have it printed, tell me.', sure: 'Free. No app, no login.', paper: 'File for printing, A3', paperp: 'On paper: this file, ₹499. Any print shop can print from it, one sheet or a hundred.', papersay: n => `Here is the 2027 calendar for ${n} as a file for printing, size A3. Any print shop can print it from this file.`,
  },
  hi: {
    title: 'आपकी दुकान का अपना 2027 कैलेंडर', h1: 'आपकी दुकान का अपना 2027 कैलेंडर', field: 'अपनी दुकान का नाम लिखिए', shop: 'आपकी दुकान', linel: 'फ़ोन या पता, अगर लिखना चाहें', lineh: 'फ़ोन नंबर, मेन रोड', colour: 'कार्ड का रंग', twol: 'महीने और दिन इस भाषा में भी', only: 'सिर्फ़ अंग्रेज़ी',
    colours: { yellow: 'पीला', white: 'सफ़ेद', red: 'लाल', blue: 'नीला', green: 'हरा', pink: 'गुलाबी', black: 'काला' },
    tear: '2026 का आख़िरी पन्ना फाड़िए', again: 'पन्ना फिर से लगाइए', first: 'पहले अपनी दुकान का नाम लिखिए।',
    freeh: 'दोनों मुफ़्त हैं', freep: 'अपनी दुकान के लिए, या किसी पसंदीदा दुकान को तोहफ़े में।', fh: 'आपके स्टेटस के लिए वीडियो', fp: 'आठ सेकंड। 2026 का आख़िरी पन्ना फटता है, और आपके नाम के नीचे 2027 शुरू होता है।', fb: 'मेरा वीडियो बनाइए', yh: 'आपके ग्राहकों के लिए कैलेंडर', yp: 'एक ही तस्वीर में बारह महीने और त्योहार। अपने सभी ग्राहकों को भेजिए।', yb: 'मेरा कैलेंडर बनाइए',
    busy: n => `बन रहा है, ${n}%`, send: 'WhatsApp पर भेजिए', give: 'दुकान वाले को दीजिए', save: 'सेव कीजिए', newer: 'फिर से बनाइए', filmok: 'वीडियो तैयार है। दबाइए, WhatsApp चुनिए, फिर “My status”।', yearok: 'कैलेंडर तैयार है। दबाइए, WhatsApp चुनिए, फिर अपने ग्राहक।', pc: 'सेव हो गया। अब फ़ोन से या इस कंप्यूटर के WhatsApp से भेज दीजिए।', sent: 'हो गया। अब कोई ज़रूर पूछेगा कि किसने बनाया।', ready: 'तैयार है। “दुकान वाले को दीजिए” दबाइए, WhatsApp चुनिए, फिर उन्हें जिन्होंने नाम भेजा था।', given: 'हो गया। WhatsApp में देख लीजिए कि चला गया।', old: 'नाम उसके बाद बदल गया है।',
    sorry: 'इस फ़ोन पर वीडियो नहीं बन पा रहा। Chrome या Safari में खोलकर देखिए। नीचे वाला कैलेंडर यहाँ भी बन जाएगा।', fail: 'नहीं हो पाया। एक बार फिर कोशिश कीजिए।',
    priv: 'सब कुछ आपके अपने फ़ोन पर बनता है। आप जो लिखते हैं, वह हम तक नहीं आता।', oh: 'कैलेंडर तो हो गया। अब वेबसाइट भी हो जाए।', op: 'पहले हम वेबसाइट बनाएँगे। आप उसे अपने फ़ोन पर देखिए। पसंद आए, तभी पैसे दीजिए।', ob: 'देखिए कैसे होगा', obn: n => `बोर्ड पर देखिए: ${n}`,
    foot: 'UNMADE बेंगलुरु का छोटा सा स्टूडियो है, तीन दोस्तों का।', moon: 'चाँद और राज्य के हिसाब से कुछ त्योहार एक दिन आगे-पीछे हो सकते हैं।', wish: 'नया साल मुबारक', note: 'आख़िरी पन्ना', by: 'Calendar by UNMADE: ' + SHORT,
    say: n => `${n} की तरफ़ से ${DAY.hi}!`, sayyear: n => `हमारा 2027 का कैलेंडर। ${n} की तरफ़ से ${DAY.hi}!`,
    gift: n => `${DAY.hi}! यह वीडियो ${n} के लिए है। अच्छा लगे तो अपने स्टेटस पर लगाइए।`, giftyear: n => `${DAY.hi}! यह रहा ${n} का 2027 कैलेंडर। चाहें तो सभी ग्राहकों को भेज दीजिए।`, change: 'दूसरा रंग चाहिए, फ़ोन नंबर जोड़ना हो या छपवाना हो, तो मुझे बता दीजिए।', sure: 'मुफ़्त। न ऐप, न लॉगिन।', paper: 'छपाई के लिए फ़ाइल, A3', paperp: 'काग़ज़ पर: यह फ़ाइल, ₹499। कोई भी प्रिंट वाला इससे छाप देगा, एक हो या सौ।', papersay: n => `यह रहा ${n} का 2027 कैलेंडर, छपाई के लिए A3 फ़ाइल में। कोई भी प्रिंट वाला इससे छाप देगा।`,
  },
}
const DAY = dayOff() // which page is torn off: 31 December, then the day before Sankranti, Republic Day, Ugadi
if (!DAY.old) { // the words of New Year give way to the day that comes next
  const [e, h] = DAY.name
  Object.assign(TEXT.en, { tear: 'Pull off the page', note: '', fp: `Eight seconds. A page is torn off, and ${e} begins under your name.` })
  Object.assign(TEXT.hi, { tear: 'पन्ना फाड़िए', note: '', fp: `आठ सेकंड। एक पन्ना फटता है, और आपके नाम के नीचे ${h} का दिन आता है।` })
}
const fresh = DAY.old || DAY.id === 'sankranti' // so long the year's picture may say Happy New Year
let giver = false, lang = 'en', colour = 'yellow', scene = null, raf = 0, then = 0, made = {}
const T = () => TEXT[lang], clean = s => s.trim().replace(/\s+/g, ' '), name = () => clean($('shop').value), line = () => clean($('line').value)
const options = () => ({ name: name() || T().shop, line: line(), colour, foot: T().by, wish: DAY[lang], note: T().note, two: second(), last: DAY.last, first: DAY.first })
// the second language on the calendar: what the visitor chose, else the letters of the name, else the page's or the phone's own language, else English alone
let picked = null
const phone = (navigator.languages || []).map(l => l.slice(0, 2)).find(l => Art.SECOND[l]) || ''
const written = s => { const f = Art.special(s); return f ? Object.keys(Art.SECOND).find(l => Art.SECOND[l][1] === f) : /[\u0A80-\u0AFF]/.test(s) ? 'gu' : /[\u0900-\u097F]/.test(s) ? phone === 'mr' ? 'mr' : 'hi' : '' }
const second = () => picked !== null ? picked : written(name()) || (lang === 'hi' ? 'hi' : phone)

/* ---------- letters: load what the name needs, then paint ---------- */
const asked = new Map(), soon = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))])
function family (f) { // the letters of another script come only when they are needed
  if (!asked.has(f)) asked.set(f, new Promise(done => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + f.replace(/ /g, '+') + ':wght@' + (/Nastaliq/.test(f) ? '700' : '700;800') + '&display=swap'; l.onload = l.onerror = done; document.head.append(l) }))
  return asked.get(f)
}
function letters (s) { // resolves when everything can be painted, after six seconds in any case
  const two = second(), more = [...new Set([Art.special(s), two && Art.SECOND[two][1]])].filter(f => f && f !== 'Anek Devanagari'), list = [[Art.face(s), s], ['400 60px "Shrikhand"', 'Aa'], ['800 60px "Tillana"', 'नया'], ['400 60px "Alfa Slab One"', '31'], ['700 40px "Anek Devanagari"', 'Aa1जन'], ['800 expanded 40px "Anek Devanagari"', 'Aa']]
  if (two) list.push([`700 40px "${Art.SECOND[two][1]}"`, Art.MONTHS[two].join('') + Art.DAYS[two].join('')])
  return soon(Promise.all(more.map(family)).then(() => Promise.all(list.map(([a, b]) => document.fonts.load(a, b).catch(() => {})))), 6000)
}

/* ---------- the calendar on the wall ---------- */
function place () { // the canvas covers the wall and a piece of the dado, so that the torn page can fall
  const wall = $('wall'), spot = $('place'), W = wall.clientWidth, wide = W >= 760, card = wide ? Math.min(400, spot.clientWidth * .84) : Math.min(W * .74, 330, Math.max(210, (innerHeight - 290) * .7)), K = card / Art.CARD.w
  spot.style.height = Math.round(Art.CARD.h * K + (wide ? 40 : 72)) + 'px'
  const r = spot.getBoundingClientRect(), b = wall.getBoundingClientRect(), x = r.left - b.left + (r.width - card) / 2, y = r.top - b.top + (wide ? 34 : 58), H = Math.round(wall.offsetHeight + 280)
  let d = Math.min(2, devicePixelRatio || 1); if (W * H * d * d > 3.4e6) d = Math.sqrt(3.4e6 / W / H)
  const top = wide ? 0 : r.top - b.top + 14, o = [Math.round(W * d), Math.round(H * d), K * d, x * d, y * d, { y: (wide ? -3 : top) * d, k: (wide ? .8 : .5) * d, floor: (H + 60) * d, petals: wide ? 90 : 60 }]
  if (scene) scene.size(...o); else { scene = new Calendar.Scene(...o); scene.cv.id = 'hang'; scene.cv.setAttribute('aria-hidden', 'true'); $('hang').replaceWith(scene.cv) }
  scene.cv.style.width = W + 'px'; scene.cv.style.height = H + 'px'; scene.d = d
  const P = Art.PAD, pad = $('pad'); Object.assign(pad.style, { left: x - (r.left - b.left) + P.x * K + 'px', top: y - (r.top - b.top) + P.y * K + 'px', width: P.w * K + 'px', height: P.h * K + 'px' })
}
function paint () { if (!scene) return; scene.paint(options()); if (!raf) scene.draw() }
function run () { if (!raf) { then = performance.now(); raf = requestAnimationFrame(tick) } }
function tick (now) {
  raf = 0; const dt = Math.min(.033, Math.max(.004, (now - then) / 1000)); then = now
  if (auto) lead(dt); scene.step(dt); scene.draw(); const s = scene.sheet
  if (s.free && !$('pad').classList.contains('done')) { $('pad').classList.add('done'); $('tear').textContent = T().again }
  if (scene.busy || auto || held) raf = requestAnimationFrame(tick)
}
let held = false, auto = null, from = null
const spot = e => { const b = scene.cv.getBoundingClientRect(); return scene.unit((e.clientX - b.left) * scene.d, (e.clientY - b.top) * scene.d) }
function pull () { // the page tears by itself, from where the hand is
  const s = scene.sheet; if (s.free || s.gone) return; if (auto && auto.small) auto = null
  if (calm) { s.gone = true; s.still = true; s.torn = s.pins.length; s.pins.fill(0); s.free = true; scene.draw(); $('pad').classList.add('done'); $('tear').textContent = T().again; return }
  if (!s.hand) s.grab(s.w - .4, s.h - .3); if (!s.hand) return
  const h = s.hand, left = s.home[h.k * 2] < s.w * .42, m = x => left ? s.w - x : x; auto = { t: 0, way: [[0, h.x, h.y, h.z], [.35, m(3.6), Math.min(h.y, 4.9), 2.3], [.75, m(.8), 5.2, 2.7], [1.15, m(-1.3), 8.4, 2.1], [1.5, m(-2.4), 12, 1.5], [1.8, m(-3.2), 15, 1.2]] }; run()
}
function lead (dt) { const a = auto, w = a.way; a.t += dt; let i = 0; while (i < w.length - 2 && a.t > w[i + 1][0]) i++; const u = Math.min(1, (a.t - w[i][0]) / (w[i + 1][0] - w[i][0])), e = i ? u : u * u * (3 - 2 * u); scene.sheet.move(...[1, 2, 3].map(k => w[i][k] + (w[i + 1][k] - w[i][k]) * e)); if (a.t > (a.small ? .8 : 1.8) || scene.sheet.free && a.t > 1.3) { scene.sheet.drop(); auto = null } }
$('pad').onpointerdown = e => { if (auto && auto.small) { auto = null; scene.sheet.drop() } if (scene.sheet.free || auto || e.button) return; const [x, y] = spot(e); if (!scene.sheet.grab(x, y)) return; held = true; from = [x, y, scene.sheet.hand.x, scene.sheet.hand.y]; $('pad').setPointerCapture(e.pointerId); e.preventDefault(); run() }
$('pad').onpointermove = e => { if (!held) return; const [x, y] = spot(e), dx = x - from[0], dy = y - from[1]; scene.sheet.move(from[2] + dx, from[3] + dy, Math.min(2.6, Math.hypot(dx, dy) * .55)) }
$('pad').onpointerup = $('pad').onpointercancel = () => { if (!held) return; held = false; if (scene.sheet.free) scene.sheet.drop(); else pull() }
function nudge () { // once, soon after the start: the corner lifts by itself, so that everybody sees it is paper
  const s = scene.sheet; if (calm || held || auto || !s.still || s.torn || document.hidden || !s.grab(s.w - .3, s.h - .2)) return
  const h = s.hand; auto = { small: true, t: 0, way: [[0, h.x, h.y, h.z], [.55, h.x - .7, h.y - .95, 1.25], [.8, h.x - .6, h.y - .8, 1.05]] }; run()
}
$('tear').onclick = () => { if (scene.sheet.free) { scene.lay(); $('pad').classList.remove('done'); $('tear').textContent = T().tear; scene.draw() } else pull() }

/* ---------- film and picture ---------- */
const slug = s => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '--').replace(/&/g, 'and').replace(/[^a-z0-9\u0900-\u0dff-]+/g, '-').replace(/^-+|-+$/g, '')
const plain = s => { const t = slug(s); return /^[a-z0-9-]*$/.test(t) ? t : '' } // for links and file names: other scripts would turn into a row of codes
const key = kind => JSON.stringify([kind, options(), lang])
function need () { if (name()) return true; $('tell').textContent = T().first; $('shop').focus(); $('shop').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); return false }
function busy (b, n) { const s = b.querySelector('span'); if (n === null) { b.removeAttribute('aria-busy'); b.style.removeProperty('--p'); s.textContent = T()[s.dataset.t]; return } b.setAttribute('aria-busy', 'true'); b.style.setProperty('--p', n); s.textContent = T().busy(Math.round(n * 100)) }
function show (kind, blob, file) { // the finished piece, and the way into WhatsApp
  const out = $('out-' + kind), url = URL.createObjectURL(blob), f = new File([blob], file, { type: blob.type.split(';')[0] }), t = T(), who = name(), film = kind === 'film'
  const say = film ? t.say(who) : t.sayyear(who), gift = (film ? t.gift(who) : t.giftyear(who)) + ' ' + t.change // never a link in these texts: every New Year the police warn of messages with a link to a greeting card. The address stands on the picture
  if (made[kind]) URL.revokeObjectURL(made[kind].url); made[kind] = { url, key: key(kind) }; out.replaceChildren(); out.hidden = false
  const v = document.createElement(kind === 'film' ? 'video' : 'img'); if (kind === 'film') Object.assign(v, { muted: true, loop: true, autoplay: !calm, controls: true, playsInline: true }); else v.alt = who + ', 2027'; v.src = url; out.append(v)
  const p = document.createElement('p'); p.setAttribute('role', 'status'); const data = text => { const d = { files: [f], text }; return navigator.canShare(d) ? d : { files: [f] } }, can = touch && navigator.canShare && navigator.canShare({ files: [f] })
  const save = document.createElement('a'); save.className = 'go' + (can ? ' thin' : ''); save.href = url; save.download = file; save.textContent = t.save; save.onclick = () => { p.textContent = T().pc }
  if (can) { p.textContent = giver ? t.ready : film ? t.filmok : t.yearok; const go = (label, text, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'go' + cls; b.textContent = label; b.onclick = async () => { try { await navigator.share(data(text)); p.textContent = giver ? T().given : T().sent } catch (e) { if (e.name !== 'AbortError') p.textContent = T().fail } }; return b }; out.append(p, ...(giver ? [go(t.give, gift, ''), go(t.send, say, ' thin')] : [go(t.send, say, ''), go(t.give, gift, ' thin')]), save) } else out.append(save, p)
  if (giver && !film) press(out)
  $(kind).hidden = true; out.querySelector('.go').scrollIntoView({ block: 'end', behavior: calm ? 'auto' : 'smooth' })
}
function pdf (jpg, w, h) { // one picture on one A3 sheet
  const t = s => new TextEncoder().encode(s), parts = [], at = []; let n = 0; const put = b => { parts.push(b); n += b.length }, obj = (i, head, body) => { at[i] = n; put(t(`${i} 0 obj\n${head}\n`)); if (body) { put(t('stream\n')); put(body); put(t('\nendstream\n')) } put(t('endobj\n')) }
  const page = t('q 841.89 0 0 1190.55 0 0 cm /P Do Q'); put(t('%PDF-1.4\n')); put(new Uint8Array([37, 226, 227, 207, 211, 10]))
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>'); obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 1190.55] /Resources << /XObject << /P 5 0 R >> >> /Contents 4 0 R >>'); obj(4, `<< /Length ${page.length} >>`, page)
  obj(5, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>`, jpg)
  const x = n; put(t(`xref\n0 6\n0000000000 65535 f \n${at.slice(1).map(a => String(a).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`)); return new Blob(parts, { type: 'application/pdf' })
}
async function paper () { // the calendar for a print shop: 250 dots an inch, small enough for the memory of a phone
  await letters(options().name); const c = Art.year(2923 / 1320, { ...options(), wish: fresh ? T().wish : '', foot: 'Calendar by UNMADE', year: 2027, feasts: dates(), moon: T().moon, print: true }), b = await new Promise(r => c.toBlob(r, 'image/jpeg', .93)); if (!b) throw new Error('no picture')
  const out = pdf(new Uint8Array(await b.arrayBuffer()), c.width, c.height); c.width = c.height = 1; return out
}
function press (out) { // only for us: whoever came by a link with name= sees it under the finished calendar
  const box = document.createElement('div'), p = document.createElement('p'), b = document.createElement('button'), t = T(), who = name(); box.className = 'paper'; p.textContent = t.paperp; b.type = 'button'; b.className = 'go thin'; b.textContent = t.paper; let file = null
  b.onclick = async () => {
    try {
      if (!file) { b.disabled = true; b.textContent = t.busy(50); await new Promise(r => setTimeout(r, 60)); file = new File([await paper()], 'calendar-2027-a3' + (plain(who) ? '-' + plain(who) : '') + '.pdf', { type: 'application/pdf' }) }
      b.disabled = false; const d = { files: [file], text: t.papersay(who) }
      if (!(touch && navigator.canShare && navigator.canShare({ files: [file] }))) { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); b.textContent = t.paper; p.textContent = t.pc; return }
      if (b.dataset.ready) { await navigator.share(navigator.canShare(d) ? d : { files: [file] }); p.textContent = t.given } else { b.dataset.ready = 1; b.textContent = t.send; b.classList.remove('thin') } // a phone shares only right after a press, so the file comes first
    } catch (e) { b.disabled = false; if (e.name !== 'AbortError') { console.warn(e); p.textContent = t.fail; b.textContent = b.dataset.ready ? t.send : t.paper } }
  }
  box.append(p, b); out.append(box)
}
const dates = () => (window.FEASTS || []).map(([a, b, en, hi, red]) => [a, b, lang === 'hi' ? hi : en, red])
function stale () { for (const k of ['film', 'year']) if (made[k]) { const b = $(k), old = made[k].key !== key(k); b.hidden = !old; b.querySelector('span').textContent = old ? T().newer : T()[b.querySelector('span').dataset.t]; $('out-' + k).hidden = old } }
$('film').onclick = async () => {
  const b = $('film'); if (b.getAttribute('aria-busy') || !need()) return; busy(b, 0)
  try {
    await letters(options().name); const film = new Calendar.Film(options()), at = key('film')
    const blob = await Film.make({ width: 720, height: 1280, fps: film.fps, frames: film.frames, bitrate: 4500000, draw: i => film.frame(i), progress: (a, n) => busy(b, a / n) })
    busy(b, null); show('film', blob, (DAY.old ? 'happy-new-year' : DAY.id) + '-' + (plain(name()) || '2027') + (/webm/.test(blob.type) ? '.webm' : '.mp4')); made.film.key = at; stale()
  } catch (e) { busy(b, null); console.warn(e); $('out-film').hidden = false; $('out-film').replaceChildren(Object.assign(document.createElement('p'), { textContent: e.message === 'no-film' ? T().sorry : T().fail })) }
}
$('year').onclick = async () => {
  const b = $('year'); if (b.getAttribute('aria-busy') || !need()) return; busy(b, .3); await new Promise(r => setTimeout(r, 60))
  try {
    await letters(options().name); const c = Art.year(4 / 3, { ...options(), wish: fresh ? T().wish : '', year: 2027, feasts: dates(), moon: T().moon }), blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92)); if (!blob) throw new Error('no picture')
    busy(b, null); show('year', blob, 'calendar-2027' + (plain(name()) ? '-' + plain(name()) : '') + '.jpg')
  } catch (e) { busy(b, null); console.warn(e); $('out-year').hidden = false; $('out-year').replaceChildren(Object.assign(document.createElement('p'), { textContent: T().fail })) }
}

/* ---------- typing, colours, language, links ---------- */
let later = 0
function typed () { $('tell').textContent = ''; clearTimeout(later); later = setTimeout(async () => { board(); stale(); $('two').value = second(); await letters(name()); paint() }, 40) }
$('shop').oninput = $('line').oninput = typed
for (const i of ['shop', 'line']) $(i).onkeydown = e => { if (e.key === 'Enter') e.target.blur() }
function board () { const n = name(), s = slug(n); $('board').textContent = n ? T().obn(n) : T().ob; $('board').href = '../' + (n && /^[\x20-\x7e’]+$/.test(n) ? '#' + (lang === 'hi' ? 'hi--' : '') + s : lang === 'hi' ? '#hi' : '') }
function tongues () { const s = $('two'), v = second(); s.replaceChildren(new Option(T().only, ''), ...Object.entries(Art.SECOND).map(([k, [n]]) => { const o = new Option(n, k); o.lang = k; return o })); s.value = v }
$('two').onchange = e => { picked = e.target.value; letters(options().name).then(paint); stale() }
function swatches () { $('colours').setAttribute('aria-label', T().colour); $('colours').replaceChildren(...Object.entries(Art.COLOURS).map(([k, p]) => { const b = document.createElement('button'), i = document.createElement('i'); b.type = 'button'; b.setAttribute('aria-label', T().colours[k]); b.setAttribute('aria-pressed', k === colour); i.style.setProperty('--g', p.g); i.style.setProperty('--l', p.l); b.append(i); b.onclick = () => { colour = k; for (const x of $('colours').children) x.setAttribute('aria-pressed', x === b); paint(); stale() }; return b })) }
function speak (l) {
  lang = l; document.documentElement.lang = l; document.title = T().title; for (const e of document.querySelectorAll('[data-t]')) e.textContent = T()[e.dataset.t]
  $('lang').textContent = l === 'en' ? 'हिंदी' : 'English'; $('lang').lang = l === 'en' ? 'hi' : 'en'; $('shop').placeholder = T().field; $('shop').setAttribute('aria-label', T().field); $('line').placeholder = T().lineh
  if (scene && scene.sheet.free) $('tear').textContent = T().again; swatches(); tongues(); board(); stale()
}
$('lang').onclick = () => { speak(lang === 'en' ? 'hi' : 'en'); place(); letters(options().name).then(paint) }
function hash () { // #hi--kapoor-boutique
  let h = location.hash.slice(1); try { h = decodeURIComponent(h) } catch { return } // a link that was cut off: the page opens empty
  const own = /^(?:([a-z]{2})--)?name=(.*)$/i.exec(h); if (own) { giver = true; const l = (own[1] || '').toLowerCase(); if (l === 'hi') lang = 'hi'; else if (Art.SECOND[l]) picked = l; $('shop').value = clean(own[2]).slice(0, 40); return } // from our own pages: the name letter by letter
  h = h.toLowerCase(); if (/^hi(--|$)/.test(h)) { lang = 'hi'; h = h.replace(/^hi(--)?/, '') }
  if (!h) return; const w = h.replace(/([^-]{2})--s(?=-|$)/g, "$1’s").split('-').filter(Boolean); $('shop').value = w.map(x => /^(and|of|the|for)$/.test(x) ? x : x.replace(/^./, c => c.toUpperCase())).join(' ').slice(0, 40)
}
addEventListener('hashchange', () => { hash(); speak(lang); letters(options().name).then(paint) })
let wide = 0; addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; place(); paint() }) // the keyboard of a phone changes only the height
hash(); speak(lang); wide = innerWidth; place()
letters(options().name).then(() => { place(); paint(); document.documentElement.classList.add('ready') })
document.fonts.ready.then(() => { place(); paint(); setTimeout(nudge, 1300) })
window.PAGE = { get scene () { return scene }, pull, options }
})()
