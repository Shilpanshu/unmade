/* page.js: the words in two languages, the days in Indian time, the answer, the offer. The rings live in cloth.js.
   Everything on the page comes from one object D. It is one of three things:
   the example couple (perhaps with the names, the day and the town from the link), or a finished invitation: a sealed file in c/, which only the secret name at the end of the link opens (index.html).
   What a couple has written goes onto the page as text, never as markup. */
(function () {
'use strict'

/* shared {  build/invitation.mjs reads this block too, so nothing in here may touch the page */

/* ---------- days and hours, always Indian time ---------- */
const DAY = 864e5, IST = 198e5
const dayNo = t => Math.floor((t + IST) / DAY) // number of the day in India
const clock = t => { const m = Math.floor((t + IST) / 6e4) % 1440; return [Math.floor(m / 60), String(m % 60).padStart(2, '0')] }
const date = n => { const d = new Date(n * DAY); return [d.getUTCDate(), d.getUTCMonth(), d.getUTCFullYear(), d.getUTCDay()] }
const dayOf = (y, m, d) => { const t = Date.UTC(y, m - 1, d), x = new Date(t); return x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? t / DAY : NaN } // there is no 31 February
const minutes = s => { // "19:00", "7:30 pm", "7 pm"
  const m = /^(\d{1,2})(?:[:.](\d\d))?\s*(?:([ap])\.?m\.?)?$/i.exec(String(s).trim()); if (!m || (!m[2] && !m[3])) return NaN
  let h = +m[1]; const q = +(m[2] || 0); if (m[3]) { if (h < 1 || h > 12) return NaN; h = h % 12 + (/p/i.test(m[3]) ? 12 : 0) }
  return h < 24 && q < 60 ? h * 60 + q : NaN
}
const at = s => { const m = /^(\d{4})-(\d\d?)-(\d\d?)[T ]+(.+)$/.exec(String(s || '').trim()); return m ? dayOf(+m[1], +m[2], +m[3]) * DAY + minutes(m[4]) * 6e4 - IST : NaN } // "2027-02-26 10:00"
const after = (from, s) => { // an hour on the day of `from`; "00:30" after an evening belongs to the next day
  const whole = at(s); if (whole === whole) return whole
  const m = minutes(s), t = dayNo(from) * DAY + m * 6e4 - IST; return t < from && m < 600 ? t + DAY : t
}
const WEEK = { en: 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '), hi: 'रविवार सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार'.split(' ') }
const MONTH = { en: 'January February March April May June July August September October November December'.split(' '), hi: 'जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर'.split(' ') }
const MON = { en: 'Jan Feb March April May June July Aug Sept Oct Nov Dec'.split(' '), hi: 'जन॰ फ़र॰ मार्च अप्रैल मई जून जुलाई अग॰ सितं॰ अक्टू॰ नवं॰ दिसं॰'.split(' ') }
// "26 Feb to 1 March 2027"
const span = (a, b, year, M, to, and) => {
  const [d1, m1, y1] = date(a), [d2, m2, y2] = date(b), y = q => year ? ' ' + q : ''; if (a === b) return `${d1} ${M[m1]}${y(y1)}`
  return `${d1}${m1 === m2 && y1 === y2 ? '' : ' ' + M[m1] + (y1 === y2 ? '' : y(y1))} ${b - a === 1 ? and : to} ${d2} ${M[m2]}${y(y2)}`
}
const SAY = {
  en: {
    title: (a, b) => `${a} and ${b}`, h1: (a, b) => `${a} and ${b} are getting married`, tag1: 'You are invited to a wedding', tag2: 'Pull the thread',
    invite: 'Together with our families we invite you. Come early, eat well, stay till the end.',
    day: n => { const [d, m,, w] = date(n); return `${WEEK.en[w]} ${d} ${MONTH.en[m]}` }, short: n => { const [d, m,, w] = date(n); return `${WEEK.en[w].slice(0, 3)} ${d} ${MON.en[m]}` },
    span: (a, b, year) => a === b && year ? `${SAY.en.day(a)} ${date(a)[2]}` : span(a, b, year, MON.en, 'to', 'and'),
    time: (h, m) => `${h % 12 || 12}:${m}\u00a0${h < 12 ? 'am' : 'pm'}`, step: (h, m) => `${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}`, until: (a, b) => `${a} to ${b}`
  },
  hi: {
    title: (a, b) => `${a} और ${b}`, h1: (a, b) => `${a} और ${b} की शादी है`, tag1: 'आपको शादी का न्योता है', tag2: 'धागा खींचिए',
    invite: 'हमारे परिवारों की ओर से आपको प्यार भरा न्योता। जल्दी आइए, जी भरकर खाइए और आख़िर तक रुकिए।',
    day: n => { const [d, m,, w] = date(n); return `${WEEK.hi[w]}, ${d} ${MONTH.hi[m]}` }, short: n => { const [d, m,, w] = date(n); return `${WEEK.hi[w].slice(0, -3)}, ${d} ${MON.hi[m]}` },
    span: (a, b, year) => a === b && year ? `${SAY.hi.day(a)} ${date(a)[2]}` : span(a, b, year, MONTH.hi, 'से', 'और'),
    part: h => h < 4 ? 'रात' : h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात',
    time: (h, m) => `${SAY.hi.part(h)} ${h % 12 || 12}${m === '00' ? '' : ':' + m}\u00a0बजे`, step: (h, m) => `${SAY.hi.part(h)} ${h % 12 || 12}${m === '00' ? ' बजे' : ':' + m}`, until: (a, b) => `${a} से ${b} तक`
  }
}

/* ---------- what is known: functions, colours, pictures, towns ---------- */
const PICTURES = ['sun', 'hand', 'dhol', 'fire', 'palace', 'rings', 'lanterns', 'garlands', 'feast']
const COLOURS = ['yellow', 'orange', 'red', 'maroon', 'pink', 'purple', 'blue', 'green']
const FOOD = ['vegetarian', 'jain', 'everything']
// key: English, Hindi, picture, colour, other spellings
const KNOWN = {
  haldi: ['Haldi', 'हल्दी', 'sun', 'yellow'], mehndi: ['Mehndi', 'मेहंदी', 'hand', 'green', 'mehendi mehandi mehendhi'], sangeet: ['Sangeet', 'संगीत', 'dhol', 'pink', 'sangeeth sangit'],
  wedding: ['Wedding', 'शादी', 'fire', 'red', 'shaadi shadi'], reception: ['Reception', 'रिसेप्शन', 'palace', 'blue'], baraat: ['Baraat', 'बारात', 'dhol', 'orange', 'barat'],
  pheras: ['Pheras', 'फेरे', 'fire', 'red', 'phere phera'], vivah: ['Vivah', 'विवाह', 'fire', 'red'], muhurtham: ['Muhurtham', 'मुहूर्तम', 'fire', 'red', 'muhurtam'],
  varmala: ['Varmala', 'वरमाला', 'garlands', 'pink'], jaimala: ['Jaimala', 'जयमाला', 'garlands', 'pink', 'jaymala'], vidaai: ['Vidaai', 'विदाई', 'garlands', 'maroon', 'vidai bidaai bidai'],
  engagement: ['Engagement', 'सगाई', 'rings', 'purple'], sagai: ['Sagai', 'सगाई', 'rings', 'purple'], 'ring ceremony': ['Ring ceremony', 'सगाई', 'rings', 'purple'], roka: ['Roka', 'रोका', 'rings', 'orange'],
  tilak: ['Tilak', 'तिलक', 'garlands', 'orange'], puja: ['Puja', 'पूजा', 'garlands', 'orange', 'pooja'], mayra: ['Mayra', 'मायरा', 'garlands', 'pink'], bhaat: ['Bhaat', 'भात', 'garlands', 'pink'], chooda: ['Chooda', 'चूड़ा', 'garlands', 'red', 'chura'],
  maiyan: ['Maiyan', 'माइयाँ', 'sun', 'yellow', 'mayian maiya mayan'], vatna: ['Vatna', 'वटना', 'sun', 'yellow', 'batna'], pithi: ['Pithi', 'पीठी', 'sun', 'yellow', 'peethi'], ubtan: ['Ubtan', 'उबटन', 'sun', 'yellow'], shagun: ['Shagun', 'शगुन', 'garlands', 'orange'],
  milni: ['Milni', 'मिलनी', 'garlands', 'orange'], 'hast melap': ['Hast Melap', 'हस्त मेलाप', 'fire', 'red'], doli: ['Doli', 'डोली', 'garlands', 'maroon'], rukhsati: ['Rukhsati', 'रुख़सती', 'garlands', 'maroon'],
  garba: ['Garba', 'गरबा', 'dhol', 'orange'], dandiya: ['Dandiya', 'डांडिया', 'dhol', 'orange'], jaggo: ['Jaggo', 'जागो', 'lanterns', 'orange', 'jago'],
  cocktail: ['Cocktail evening', 'कॉकटेल की शाम', 'lanterns', 'purple', 'cocktails'], welcome: ['Welcome', 'स्वागत', 'lanterns', 'purple'],
  nikah: ['Nikah', 'निकाह', 'garlands', 'green', 'nikaah nikkah'], walima: ['Walima', 'वलीमा', 'feast', 'blue', 'valima'], 'anand karaj': ['Anand Karaj', 'आनंद कारज', 'garlands', 'orange'], 'church wedding': ['Church wedding', 'चर्च में शादी', 'rings', 'blue'],
  breakfast: ['Breakfast', 'नाश्ता', 'feast', 'yellow'], lunch: ['Lunch', 'दोपहर का खाना', 'feast', 'orange'], dinner: ['Dinner', 'रात का खाना', 'feast', 'maroon'], brunch: ['Brunch', 'ब्रंच', 'feast', 'yellow'], 'griha pravesh': ['Griha Pravesh', 'गृह प्रवेश', 'garlands', 'orange']
}
const TOWNS = Object.fromEntries(`delhi:दिल्ली, new delhi:नई दिल्ली, mumbai:मुंबई, navi mumbai:नवी मुंबई, thane:ठाणे, pune:पुणे, lonavala:लोनावला, alibaug:अलीबाग, nashik:नासिक, nagpur:नागपुर, kolhapur:कोल्हापुर,
bengaluru:बेंगलुरु, bangalore:बेंगलुरु, mysuru:मैसूरु, mysore:मैसूर, mangaluru:मंगलुरु, hyderabad:हैदराबाद, chennai:चेन्नई, mahabalipuram:महाबलीपुरम, coimbatore:कोयंबटूर, madurai:मदुरै, puducherry:पुडुचेरी, pondicherry:पुडुचेरी,
kochi:कोच्चि, cochin:कोच्चि, thiruvananthapuram:तिरुवनंतपुरम, trivandrum:तिरुवनंतपुरम, visakhapatnam:विशाखापत्तनम, vizag:विशाखापत्तनम, vijayawada:विजयवाड़ा, tirupati:तिरुपति, goa:गोवा,
kolkata:कोलकाता, siliguri:सिलीगुड़ी, bhubaneswar:भुवनेश्वर, puri:पुरी, patna:पटना, ranchi:राँची, jamshedpur:जमशेदपुर, guwahati:गुवाहाटी, raipur:रायपुर,
jaipur:जयपुर, udaipur:उदयपुर, jodhpur:जोधपुर, jaisalmer:जैसलमेर, pushkar:पुष्कर, ajmer:अजमेर, kota:कोटा, bikaner:बीकानेर, neemrana:नीमराना, ranthambore:रणथंभौर, mount abu:माउंट आबू,
ahmedabad:अहमदाबाद, surat:सूरत, vadodara:वडोदरा, baroda:वडोदरा, rajkot:राजकोट, indore:इंदौर, bhopal:भोपाल, ujjain:उज्जैन, gwalior:ग्वालियर, jabalpur:जबलपुर,
lucknow:लखनऊ, kanpur:कानपुर, varanasi:वाराणसी, banaras:बनारस, agra:आगरा, mathura:मथुरा, vrindavan:वृंदावन, prayagraj:प्रयागराज, allahabad:इलाहाबाद, meerut:मेरठ, noida:नोएडा, greater noida:ग्रेटर नोएडा, ghaziabad:ग़ाज़ियाबाद,
gurugram:गुरुग्राम, gurgaon:गुड़गाँव, faridabad:फ़रीदाबाद, chandigarh:चंडीगढ़, mohali:मोहाली, ludhiana:लुधियाना, amritsar:अमृतसर, jalandhar:जालंधर, patiala:पटियाला,
dehradun:देहरादून, rishikesh:ऋषिकेश, haridwar:हरिद्वार, mussoorie:मसूरी, nainital:नैनीताल, jim corbett:जिम कॉर्बेट, shimla:शिमला, manali:मनाली, jammu:जम्मू, srinagar:श्रीनगर`.split(/,\s*/).map(x => x.split(':')))

const flat = s => String(s || '').toLowerCase().replace(/[^a-z]+/g, ' ').trim()
function known (name) { // the standard function behind a name: "haldi", "Mehendi", "Sangeet night", "Wedding reception"
  const n = flat(name && typeof name === 'object' ? name.en : name), row = key => ({ key, en: KNOWN[key][0], hi: KNOWN[key][1], picture: KNOWN[key][2], colour: KNOWN[key][3] }); if (!n) return null
  for (const key in KNOWN) { const same = key === n || flat(KNOWN[key][0]) === n; if (same || (KNOWN[key][4] || '').split(' ').includes(n)) return { ...row(key), exact: true, same } }
  let best = '', where = 1e9; for (const key in KNOWN) for (const w of [key].concat((KNOWN[key][4] || '').split(' ').filter(Boolean))) { let i = (' ' + n + ' ').indexOf(' ' + w + ' '); if (i < 0) continue; if (key === 'wedding') i += 1e3; if (key === 'baraat') i += 2e3; if (i < where) { where = i; best = key } }
  return best ? row(best) : null
}
const RITES = ['wedding', 'nikah', 'anand karaj', 'muhurtham', 'pheras', 'vivah', 'hast melap', 'church wedding'] // the hour in which two people become husband and wife
const rite = v => { const n = ` ${flat(v && typeof v === 'object' ? v.en : v)} `, k = known(v); return !!k && k.key !== 'reception' && RITES.some(r => [r].concat((KNOWN[r][4] || '').split(' ').filter(Boolean)).some(w => n.includes(` ${w} `))) }

/* ---------- names on the cloth: at most 16 letters each ---------- */
const letters = s => typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter('hi', { granularity: 'grapheme' }).segment(s)].map(x => x.segment) : [...s]
const clean = s => letters(s.replace(/[\u0000-\u001f\u007f\u2028-\u202e<>]/g, '').replace(/\s+/g, ' ').trim()).slice(0, 16).join('').trim()

const fit = s => { if (letters(s).length < 17) return s; let o = ''; for (const w of s.split(' ')) { if (letters(o + ' ' + w).length > 16) break; o = (o + ' ' + w).trim() } return o || clean(s) } // a name too long for the cloth: its first words

/* ---------- the link: #priya-rahul, #priya-sharma-and-rahul-verma, #priya-rahul-14-feb-2027-new-delhi, #priya-rahul-<secret name> ---------- */
const SECRET = /^(?=(?:[a-z]*\d){2})[a-z0-9]{12}$/
const FILL = /^(in|at|on|of|mein|(sun|mon|tues|wednes|thurs|fri|satur)day)$/i // small words that somebody writes around the day
function readLink (h, now) { // -> { names: [a, b], day, town, id } or null, if the link says nothing
  h = h.replace(/[^\p{L}\p{M}\p{N}]+$/u, ''); if (!h || h.length > 130) return null
  let w = h.split('-'); const out = {}, big = x => x[0].toUpperCase() + (x === x.toUpperCase() ? x.slice(1).toLowerCase() : x.slice(1))
  const num = x => /^\d{1,2}(st|nd|rd|th)?$/i.test(x || '') ? parseInt(x, 10) : NaN, mon = x => /^\d{1,2}$/.test(x || '') ? +x : (x || '').length > 2 ? MONTH.en.findIndex(m => m.toLowerCase().startsWith(x.toLowerCase())) + 1 : 0
  const glued = x => { const p = /^(\d{1,2}(?:st|nd|rd|th)?)([a-z]{3,9})((?:20)?\d\d)?$/i.exec(x), q = /^([a-z]{3,9})(\d{1,2})$/i.exec(x); return p && mon(p[2]) ? p.slice(1).filter(Boolean) : q && mon(q[1]) ? q.slice(1) : [x] } // "14feb", "14feb2027", "feb14"
  const last = w[w.length - 1].toLowerCase(); if (glued(last).length < 2 && (SECRET.test(last) || (w.length > 2 && /^(?=(?:[a-z]*\d){2})(?=\d*[a-z])[a-z0-9]{8,16}$/.test(last)))) { out.id = last; w.pop() } // a secret name; one that has lost or gained a letter is looked for as well, so that the page can say that it was not found
  w = w.slice(0, 2).concat(w.slice(2).flatMap(glued).filter(x => !FILL.test(x)))
  let cut = 0, d, m, y, rest
  for (let i = 2; i < w.length - 1 && !cut; i++) if (/^\d{4}$/.test(w[i]) && num(w[i + 1]) && num(w[i + 2])) { cut = i; y = +w[i]; m = num(w[i + 1]); d = num(w[i + 2]); rest = i + 3 } else if (num(w[i]) && mon(w[i + 1])) { cut = i; d = num(w[i]); m = mon(w[i + 1]); rest = i + 2 }
  for (let i = 2; i < w.length - 1 && !cut; i++) if (!/^\d/.test(w[i]) && mon(w[i]) && num(w[i + 1])) { cut = i; m = mon(w[i]); d = num(w[i + 1]); rest = i + 2 }
  if (cut) {
    if (!y && /^(20)?\d\d$/.test(w[rest] || '')) y = +w[rest++] % 100 + 2000
    const today = dayNo(now); let day = NaN
    if (y) { day = dayOf(y, m, d); if (day + 180 < today) y = 0 } // a day that is long over was a slip of the finger; a wedding of last month is still this wedding
    if (!y) { day = NaN; y = date(today)[2]; for (let i = 0; i < 9 && !(day + 1 >= today); i++) day = dayOf(y + i, m, d); if (!(day + 1 >= today)) day = NaN } // without a year: the next one that comes; the day after the wedding still belongs to it
    const town = w.slice(rest).filter(Boolean).map(big).join(' ')
    if (day === day) { out.day = day; if (town && town.length <= 40 && /^[\p{L}\p{M}\d ]+$/u.test(town)) out.town = town }
    w = w.slice(0, cut)
  }
  const n = w.join('-'); if (n.length <= 60 && /^[\p{L}\p{M}-]+$/u.test(n)) {
    const two = n.split(/-(?:and|aur|weds)-/i).map(x => x.split('-').filter(Boolean)), l = n.split('-').filter(Boolean); if (l.length > 2 && TOWNS[l.slice(2).join(' ').toLowerCase()]) l.length = 2 // a town without a day: the two names count
    const parts = two.length === 2 ? two : l.length === 4 ? [l.slice(0, 2), l.slice(2)] : l.map(x => [x]) // four words are two names with their surnames
    if (parts.length === 2) { const [a, b] = parts.map(x => clean(fit(x.map(big).join(' ')))); if (a && b) out.names = [a, b] }
  }
  return out.id || out.names ? out : null
}

/* ---------- a data sheet, as somebody has written it -> what the page works with; null without two names and one day ---------- */
const https = u => { try { const x = new URL(String(u).trim()); return x.protocol === 'https:' && !x.username ? x.href : '' } catch { return '' } }
const phone = s => /[a-z]/i.test(s = String(s || '')) ? '' : (s = s.replace(/\D/g, '').replace(/^00/, ''), s.length > 10 && s.length < 16 && s[0] !== '0' ? s : '')
const dial = n => /^91\d{10}$/.test(n) ? `+91 ${n.slice(2, 7)} ${n.slice(7)}` : n ? '+' + n : ''
const one = v => v === undefined || v === null || v === false || v === true ? '' : String(v).replace(/[^\S\n]+/g, ' ').trim()
const both = v => { const o = v && typeof v === 'object', en = one(o ? v.en : v), hi = one(o ? v.hi : v); return en || hi ? { en: en || hi, hi: hi || en } : null } // one language stands in for the other
const list = v => Array.isArray(v) ? v : v ? [v] : []
const title = (v, k) => { // the name of a function; a standard name brings its Hindi along
  const n = both(v); if (!n || !k || !k.exact) return n
  if (typeof v === 'string') n.en = k.same ? k.en : n.en[0].toUpperCase() + n.en.slice(1)
  if (!/[\u0900-\u097f]/.test(n.hi)) n.hi = k.hi
  return n
}
function tidy (s) {
  if (!s || typeof s !== 'object' || !s.names) return null
  const a = both(s.names.a), b = both(s.names.b), town = both(s.town), F = []; if (!a || !b) return null
  if (town && town.hi === town.en) town.hi = TOWNS[town.en.toLowerCase()] || town.en
  for (const f of list(s.functions)) {
    const from = at(f && f.from); if (!(from === from) || F.length > 7) continue
    const k = known(f.name), to = f.to ? after(from, f.to) : NaN
    const steps = list(f.steps).map(q => { const t = q ? after(from, q.at) : NaN, k = q && known(q.name), name = q && title(q.name, k), what = q && both(q.what) || name; return t === t && what ? { at: t, what, name, key: k && k.key, tick: q.tick === true ? name || what : both(q.tick) } : null }).filter(Boolean).sort((p, q) => p.at - q.at)
    F.push({ id: k && k.exact ? k.key.replace(' ', '-') : '', name: title(f.name, k) || { en: 'Function', hi: 'रस्म' }, plan: both(f.plan), picture: PICTURES.includes(f.picture) ? f.picture : k ? k.picture : 'garlands', colour: COLOURS.includes(f.colour) ? f.colour : k ? k.colour : '', from, to, open: !(to > from), place: both(f.place), about: both(f.about), map: https(f.map), wear: both(f.wear), steps, main: [f.name].concat(list(f.steps).map(q => q && (q.name || q.what))).some(rite) })
  }
  if (!F.length) return null
  F.sort((p, q) => p.from - q.from)
  F.forEach((f, i) => {
    if (!f.id || F.some((g, j) => j < i && g.id === f.id)) f.id = 'f' + (i + 1)
    if (!f.colour) f.colour = ['orange', 'purple', 'green', 'pink', 'blue', 'red'].find(c => c !== (F[i - 1] || f).colour && c !== (F[i + 1] || f).colour)
    if (f.open) { const last = f.steps.length ? f.steps[f.steps.length - 1].at : f.from, next = F.find(g => g.from > last); f.to = Math.min(last + 4 * 36e5, next ? next.from : Infinity) } // nobody said until when: four hours, or until the next one
  })
  const L = list(s.languages).filter(l => l in SAY)
  return {
    id: one(s.id), state: s.state === 'final' ? 'final' : 'draft', languages: L.length ? [...new Set(L)] : ['en', 'hi'], names: { a, b }, full: { a: both((s.full || '').a), b: both((s.full || '').b) }, hosts: list(s.hosts).map(both).filter(Boolean), opening: both(s.opening), invitation: both(s.invitation), town, whatsapp: phone(s.whatsapp), functions: F,
    questions: list(s.questions).map(q => ({ q: both(q && q.q), a: both(q && q.a) })).filter(q => q.q && q.a).slice(0, 6), contacts: list(s.contacts).map(c => ({ name: both(c && c.name), number: phone(c && c.number) })).filter(c => c.name && c.number), food: s.food === false ? [] : Array.isArray(s.food) ? s.food.filter((f, i, l) => FOOD.includes(f) && l.indexOf(f) === i) : FOOD, answer: s.answer !== false
  }
}
// The days that stand on the tag. A roka weeks before or a second reception weeks after are not "the wedding": where more than seven days lie between two functions
// a new block begins, and the block with the wedding itself counts, without one the longest.
const core = F => { const b = []; F.forEach((f, i) => { if (!i || dayNo(f.from) - dayNo(F[i - 1].from) > 7) b.push([]); b[b.length - 1].push(f) }); return b.find(l => l.some(f => f.main)) || b.sort((p, q) => q.length - p.length)[0] || [] }
/* } shared */

/* ---------- words ---------- */
const HI_NUM = ['', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस']
const T = {
  en: {
    ...SAY.en, other: 'हिंदी में', otherLang: 'hi', and: 'and', wait: 'One moment …',
    h1over: (a, b) => `${a} and ${b} are married`,
    left: n => n === 1 ? 'It begins tomorrow' : `${n} days to go`, onNow: f => `On now: ${f}`, next: (f, d, t) => `Next: ${f}, ${d} at ${t}`, today: 'today', tomorrow: 'tomorrow', over: 'Thank you for coming!',
    unit: 'days to go', unit1: 'day to go', begun: f => `${f} has begun`, soon: (f, d) => `${f}, ${d}`, later: f => `days to ${f}`, now: 'on now',
    noPlace: 'The place follows.', wearH: 'What to wear: ', map: 'How to get there',
    ansH: 'Will you come?', ansWhere: 'Tick where you will be', ansOne: 'Your answer', ansNone: 'We cannot come', ansHow: 'How many of you?', ansFood: 'What do you eat?', ansName: 'Your name',
    food: { vegetarian: 'Vegetarian', jain: 'Jain', everything: 'Everything' }, less: 'One less', more: 'One more',
    msgH: 'Your message to the family', msgWait: 'Tick a function above, and the message writes itself here.',
    hello: (a, b) => `Dear family of ${a} and ${b},`, yes: n => n === 1 ? 'I am coming, and I am looking forward to it!' : 'We are coming, and we are looking forward to it!',
    howMany: n => n === 1 ? 'Just me.' : `We are ${n} people.`, eat: f => `Food: ${f}.`, no: 'Thank you for the invitation. Sadly we cannot come this time. We wish the two of them a beautiful wedding.',
    send: 'Send on WhatsApp', copy: 'Copy the message', copied: 'Copied.', copyFail: 'Please press and hold the message to copy it.', needTick: 'First tick where you will be.', noName: 'Please add your name too, so that the family knows who it is from.',
    sent: n => n ? `WhatsApp opens with your message. Press send there, then the family has it. If nothing opens, copy the message and send it to ${n}.` : 'WhatsApp opens with your message. Choose the person who invited you and press send there. If nothing opens, copy the message.',
    qaH: 'Good to know', callQ: 'Who can we call?', draft: (a, b) => `Draft for ${a} and ${b}. Something to change? Tell the person who sent you this link.`, by: 'Invitation by UNMADE'
  },
  hi: {
    ...SAY.hi, other: 'English', otherLang: 'en', and: 'और', wait: 'एक पल …',
    h1over: (a, b) => `${a} और ${b} की शादी हो गई`,
    left: n => n === 1 ? 'कल से शुरू' : `बस ${n} दिन बाक़ी`, onNow: f => `अभी चल रहा है: ${f}`, next: (f, d, t) => `आगे: ${f}, ${d} ${t}`, today: 'आज', tomorrow: 'कल', over: 'आने के लिए दिल से शुक्रिया!',
    unit: 'दिन बाक़ी', unit1: 'दिन बाक़ी', begun: f => `${f} शुरू`, soon: (f, d) => `${f}, ${d}`, later: f => `दिन बाद: ${f}`, now: 'अभी',
    noPlace: 'जगह जल्दी ही बताएँगे।', wearH: 'क्या पहनें: ', map: 'रास्ता देखिए',
    ansH: 'आप आ रहे हैं न?', ansWhere: 'जहाँ आएँगे, वहाँ निशान लगाइए', ansOne: 'आपका जवाब', ansNone: 'हम नहीं आ पाएँगे', ansHow: 'कितने लोग आएँगे?', ansFood: 'खाने में क्या लेंगे?', ansName: 'आपका नाम',
    food: { vegetarian: 'शाकाहारी', jain: 'जैन', everything: 'सब कुछ' }, less: 'एक कम', more: 'एक और',
    msgH: 'परिवार के लिए आपका संदेश', msgWait: 'ऊपर निशान लगाइए, संदेश यहाँ अपने आप बन जाएगा।',
    hello: (a, b) => `${a} और ${b} के परिवार के नाम,`, yes: n => n === 1 ? 'मेरा आना पक्का है!' : 'हमारा आना पक्का है!',
    howMany: n => n === 1 ? 'सिर्फ़ मैं।' : `हम ${HI_NUM[n] || n} लोग होंगे।`, eat: f => `खाना: ${f}।`, no: 'न्योते के लिए बहुत शुक्रिया। अफ़सोस, इस बार हमारा आना नहीं हो पाएगा। दोनों को हमारी ओर से ढेर सारी शुभकामनाएँ।',
    send: 'WhatsApp पर भेजिए', copy: 'संदेश कॉपी कीजिए', copied: 'कॉपी हो गया।', copyFail: 'कॉपी करने के लिए संदेश को दबाकर रखिए।', needTick: 'पहले बताइए कि आप कहाँ-कहाँ आएँगे।', noName: 'अपना नाम भी लिख दीजिए, ताकि परिवार पहचान सके।',
    sent: n => n ? `आपके संदेश के साथ WhatsApp खुलेगा। वहाँ भेजने वाला बटन दबाइए, तभी जवाब परिवार तक पहुँचेगा। अगर कुछ न खुले, तो संदेश कॉपी करके ${n} पर भेज दीजिए।` : 'आपके संदेश के साथ WhatsApp खुलेगा। जिन्होंने न्योता भेजा है, उन्हें चुनकर भेज दीजिए। अगर कुछ न खुले, तो संदेश कॉपी कर लीजिए।',
    qaH: 'काम की बातें', callQ: 'किसे फ़ोन करें?', draft: (a, b) => `यह ${a} और ${b} के न्योते का ड्राफ़्ट है। कुछ बदलना हो, तो उन्हें बताइए जिन्होंने यह लिंक भेजा है।`, by: 'UNMADE का बनाया न्योता'
  }
}
let EXAMPLE = null, demo = null

/* example {  the invented couple and the offer; build/invitation.mjs leaves this block out of a couple's own site */
EXAMPLE = {
  names: { a: { en: 'Meera', hi: 'मीरा' }, b: { en: 'Arjun', hi: 'अर्जुन' } }, town: { en: 'Udaipur', hi: 'उदयपुर' }, hosts: [{ en: 'Your parents’ names stand here.', hi: 'यहाँ आपके माता-पिता के नाम होंगे।' }],
  // `your` takes the place of the invented places as soon as the link brings its own day
  functions: [
    { name: 'haldi', from: '2027-02-26 10:00', to: '13:00', place: { en: 'Saatneem Haveli', hi: 'सातनीम हवेली' }, about: { en: 'The courtyard with the seven neem trees', hi: 'सात नीम के पेड़ों वाला आँगन' },
      wear: { en: 'something yellow that you do not love too much. It will not stay clean.', hi: 'कुछ पीला, पर अपना सबसे प्यारा कुर्ता नहीं। दाग़ तो लगेगा ही।' },
      your: { place: { en: 'Your haveli', hi: 'आपकी हवेली' }, about: { en: 'In the courtyard, in the morning sun', hi: 'आँगन में, सुबह की धूप में' } } },
    { name: 'mehndi', from: '2027-02-26 16:00', to: '19:30', place: { en: 'Saatneem Haveli', hi: 'सातनीम हवेली' }, about: { en: 'Upstairs, in the shade of the terrace', hi: 'ऊपर, छायादार छत पर' },
      wear: { en: 'green, with sleeves that can be pushed up. For two hours you will not touch your phone.', hi: 'हरा, और ऐसी बाँहें जो ऊपर चढ़ जाएँ। दो घंटे फ़ोन को भूल जाइए।' },
      your: { place: { en: 'Your haveli', hi: 'आपकी हवेली' } } },
    { name: 'sangeet', from: '2027-02-27 19:00', to: '23:30', place: { en: 'Dholak Bagh', hi: 'ढोलक बाग़' }, about: { en: 'The garden behind the old stepwell', hi: 'पुरानी बावड़ी के पीछे वाला बग़ीचा' },
      wear: { en: 'bright colours and shoes for dancing. If you cannot dance, stand in front.', hi: 'चटख रंग और नाचने वाले जूते। नाचना नहीं आता? तो सबसे आगे आइए।' },
      your: { place: { en: 'Your garden', hi: 'आपका बग़ीचा' }, about: { en: 'Outside, with lights in all the trees', hi: 'खुले में, पेड़ों पर रोशनी के बीच' } } },
    { name: 'wedding', plan: { en: 'Baraat and wedding', hi: 'बारात और शादी' }, from: '2027-02-28 17:30', to: '23:30', place: { en: 'Saatneem Haveli', hi: 'सातनीम हवेली' }, about: { en: 'The baraat dances the last 300 metres. You too.', hi: 'आख़िरी 300 मीटर बारात नाचते हुए आएगी, और आप भी।' },
      wear: { en: 'your very best. The bride’s sisters steal shoes, but only the groom’s.', hi: 'जो सबसे अच्छा हो, वही। सालियाँ जूते चुराती हैं, पर सिर्फ़ दूल्हे के।' },
      steps: [{ at: '17:30', name: 'baraat', what: { en: 'Baraat, from the lake gate', hi: 'बारात, झील वाले दरवाज़े से' }, tick: true },
        { at: '18:30', name: 'wedding', what: { en: 'Wedding, in the big courtyard', hi: 'शादी, बड़े आँगन में' }, tick: { en: 'Wedding and dinner', hi: 'शादी और खाना' } },
        { at: '20:00', name: { en: 'Dinner', hi: 'खाना' }, what: { en: 'Dinner, until nobody can eat more', hi: 'खाना, जब तक पेट मना न कर दे' } }],
      your: { place: { en: 'Your haveli', hi: 'आपकी हवेली' } } },
    { name: 'reception', from: '2027-03-01 19:30', to: '23:30', place: { en: 'Chandrajheel Terrace', hi: 'चंद्रझील टैरेस' }, about: { en: 'On the roof, with the lake below', hi: 'छत पर, नीचे झील' },
      wear: { en: 'dark and elegant, or whatever still fits after four days of food.', hi: 'गहरे रंग, या फिर चार दिन की दावत के बाद जो भी फ़िट आ जाए।' },
      your: { place: { en: 'Your terrace', hi: 'आपकी छत' }, about: { en: 'Up on the roof, under the open sky', hi: 'ऊपर, खुले आसमान के नीचे' } } }
  ],
  gate: { en: 'Baraat, from the big gate', hi: 'बारात, बड़े दरवाज़े से' },
  questions: [
    { q: { en: 'Where can we park?', hi: 'गाड़ी कहाँ खड़ी करें?' }, a: { en: 'In the field next to the haveli, there is room for everybody. Give the key to the man with the red turban, he brings the car back too.', hi: 'हवेली के बग़ल वाले मैदान में, वहाँ सबके लिए जगह है। चाबी लाल पगड़ी वाले भैया को दे दीजिए, गाड़ी वापस भी वही ले आएँगे।' } },
    { q: { en: 'Are children welcome?', hi: 'क्या बच्चों को ला सकते हैं?' }, a: { en: 'Yes, all of them. There is a room with mattresses and a grandmother who knows stories.', hi: 'ज़रूर, सबको लाइए। एक कमरे में गद्दे बिछे हैं, और कहानियाँ सुनाने वाली दादी भी हैं।' } },
    { q: { en: 'What about gifts?', hi: 'तोहफ़े में क्या लाएँ?' }, a: { en: 'Your blessing is enough. Please no boxes, we have to carry everything home.', hi: 'आपका आशीर्वाद ही काफ़ी है। डिब्बे मत लाइए, सब कुछ हमें ही उठाकर घर ले जाना है।' } },
    { q: { en: 'How do we get there from the station?', hi: 'स्टेशन से कैसे पहुँचें?' }, a: { en: 'Write the number of your train into your message. A cousin with a yellow umbrella waits at the main exit.', hi: 'अपने संदेश में ट्रेन का नंबर लिख दीजिए। मेन गेट पर पीली छतरी लिए हमारा एक भाई मिलेगा।' } }
  ]
}
Object.assign(T.en, {
  try: 'Try two other names', back: 'Back to Meera and Arjun', n1: 'First name', n2: 'Second name',
  mapNote: 'This would open the map.', sendNote: 'This would open WhatsApp with your message. It is an example, so nothing is sent.',
  ofH: 'Your own invitation', of1: 'Send two names, the days and the places to the person who sent you this page. Within two days you see your finished invitation on your phone.',
  ofYes: 'You like it', ofOnce: 'once', ofNo: 'You do not', ofInc: 'What you get',
  incl: ['English and Hindi', 'The answers of your guests as WhatsApp messages to the family', 'Changes until the wedding day', 'Online until six months after the wedding'],
  ofWish: 'The text, the order of the functions and the signs follow the wishes of your family.',
  askH: 'Start with two names', ask1: 'First name', ask2: 'Second name', ask3: 'First day of the wedding', ofMsg: 'Send this to the person who sent you the page',
  yourA: 'Your', yourB: 'names',
  order: d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
  ask: (a, b, d) => `Hello! I would like to see an invitation like the one of Meera and Arjun.\nNames: ${a || '…'} and ${b || '…'}\nFirst day: ${d || '…'}\nI will send you the functions and the places.`,
  honest: 'Example by UNMADE. The couple, the places and the days are invented.',
  own: (a, b) => ({ back: `Back to ${a} and ${b}`, try: 'Change the names', honest: 'Example by UNMADE with your two names. The places and the days are invented.', ask: (a, b, d) => `Hello! We have seen the invitation with our names and would like to have our own.\nNames: ${a || '…'} and ${b || '…'}\nFirst day: ${d || '…'}\nI will send you the functions and the places.` }),
  days: town => ({ ask3: 'Day of the wedding', honest: `Example by UNMADE with your two names${town ? ', your wedding day and your town' : ' and your wedding day'}. The other days, the times, the places and the answers are still invented.`, ask: (a, b, d) => `Hello! We have seen the invitation with our names and would like to have our own.\nNames: ${a || '…'} and ${b || '…'}\nDay of the wedding: ${d || '…'}\n${town ? `Town: ${town}\n` : ''}I will send you the functions and the places.` }),
  missed: 'Your invitation did not open. Please check your internet and try once more. If it still does not open, ask the person who sent you the link.', again: 'Try again'
})
Object.assign(T.hi, {
  try: 'कोई और दो नाम लिखकर देखिए', back: 'वापस मीरा और अर्जुन पर', n1: 'पहला नाम', n2: 'दूसरा नाम',
  mapNote: 'यहाँ से नक़्शा खुलेगा।', sendNote: 'यहाँ से आपके संदेश के साथ WhatsApp खुलेगा। यह एक नमूना है, इसलिए कुछ भेजा नहीं जाता।',
  ofH: 'आपका अपना न्योता', of1: 'दो नाम, तारीख़ें और जगहें उन्हें भेज दीजिए जिन्होंने आपको यह पेज भेजा है। दो दिन के अंदर आप अपना पूरा न्योता अपने फ़ोन पर देख लेंगे।',
  ofYes: 'पसंद आया', ofOnce: 'सिर्फ़ एक बार', ofNo: 'नहीं आया', ofInc: 'इसमें क्या-क्या है',
  incl: ['हिंदी और अंग्रेज़ी', 'मेहमानों के जवाब WhatsApp पर सीधे परिवार को', 'शादी के दिन तक बदलाव', 'शादी के छह महीने बाद तक ऑनलाइन'],
  ofWish: 'शब्द, रस्मों का क्रम और चिह्न, सब आपके परिवार की इच्छा के अनुसार।',
  askH: 'दो नामों से शुरू कीजिए', ask1: 'पहला नाम', ask2: 'दूसरा नाम', ask3: 'शादी का पहला दिन', ofMsg: 'यह संदेश उन्हें भेजिए जिन्होंने आपको यह पेज भेजा है',
  yourA: 'आपके', yourB: 'नाम',
  order: d => d.toLocaleDateString('hi-IN-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
  ask: (a, b, d) => `नमस्ते! मुझे मीरा और अर्जुन जैसा न्योता देखना है।\nनाम: ${a || '…'} और ${b || '…'}\nपहला दिन: ${d || '…'}\nरस्में और जगहें अगले संदेश में।`,
  honest: 'UNMADE का बनाया नमूना। दूल्हा-दुल्हन, जगहें और तारीख़ें काल्पनिक हैं।',
  own: (a, b) => ({ back: `वापस ${a} और ${b} पर`, try: 'नाम बदलकर देखिए', honest: 'UNMADE का बनाया नमूना, आपके दोनों नामों के साथ। जगहें और तारीख़ें काल्पनिक हैं।', ask: (a, b, d) => `नमस्ते, हमने अपने नामों वाला न्योता देखा। अब हमें अपना पूरा न्योता देखना है।\nनाम: ${a || '…'} और ${b || '…'}\nपहला दिन: ${d || '…'}\nरस्में और जगहें अगले संदेश में।` }),
  days: town => ({ ask3: 'शादी का दिन', honest: `UNMADE का बनाया नमूना, आपके दोनों नामों${town ? ', आपकी शादी के दिन और आपके शहर' : ' और आपकी शादी के दिन'} के साथ। बाक़ी तारीख़ें, समय, जगहें और जवाब अभी काल्पनिक हैं।`, ask: (a, b, d) => `नमस्ते, हमने अपने नामों वाला न्योता देखा। अब हमें अपना पूरा न्योता देखना है।\nनाम: ${a || '…'} और ${b || '…'}\nशादी का दिन: ${d || '…'}\n${town ? `शहर: ${town}\n` : ''}रस्में और जगहें अगले संदेश में।` }),
  missed: 'न्योता खुल नहीं पाया। अपना इंटरनेट देखकर एक बार फिर कोशिश कीजिए। फिर भी न खुले, तो उनसे पूछ लीजिए जिन्होंने लिंक भेजा है।', again: 'फिर से खोलिए'
})
demo = l => { // the example, with the two names, the day and the town that stand in the link
  const own = l.day !== undefined, x = tidy({ ...EXAMPLE, names: l.names ? { a: l.names[0], b: l.names[1] } : EXAMPLE.names, town: own ? l.town : EXAMPLE.town, functions: own ? EXAMPLE.functions.map(f => ({ ...f, ...f.your })) : EXAMPLE.functions })
  if (own) { // the wedding falls on the day from the link, everything else moves along
    const w = x.functions.find(f => f.id === 'wedding'), by = (l.day - dayNo(w.from)) * DAY; w.steps[0].what = EXAMPLE.gate; x.day = l.day
    for (const f of x.functions) { f.from += by; f.to += by; for (const s of f.steps) s.at += by }
  }
  x.sample = true; x.own = !!l.names; return x
}
/* } example */

/* ---------- state ---------- */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement, page = $('#page')
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e }
const INV = window.INVITATION || {}, ALONE = !!INV.alone // a couple's own site brings its data along and does not look at the link
const picture = ALONE && location.hash === '#picture' // only the names on red cloth, for the picture in a chat
const still = picture || matchMedia('(prefers-reduced-motion: reduce)').matches
let lang = 'en', t = T.en, count = 2, food = '', font = 0, rings = false, opened = false, chosen = false
let D = null, F = [], E = [], K = [], asked = '' // the invitation, its functions, what happens when, what a guest can tick, the secret name we wait for
const ticked = new Set(), say = v => v ? v[lang] : '', tm = x => t.time(...clock(x))
const hindi = () => /^#hi(--|$)/i.test(location.hash) // a link that begins with hi-- opens in Hindi
const stored = () => D && D.id ? 'inv-lang-' + D.id : 'inv-lang'
const typed = s => D.sample ? clean($(s).value) : '', nameA = () => typed('#n1') || say(D.names.a), nameB = () => typed('#n2') || say(D.names.b)

const rooms = Array.from({ length: 8 }, () => { const s = make('section', 'fn'); s.hidden = true; s.append(make('div', 'slot'), make('div', 'text')); $('#answer').before(s); return s })

function use (x) { // from now on the page speaks for this couple
  D = x; F = x.functions; ticked.clear(); count = 2; food = ''; page.classList.toggle('real', !x.sample && !x.wait); page.classList.toggle('loading', !!x.wait)
  E = F.flatMap(f => { const s = f.steps; if (!s.some(q => q.name)) return [{ f, name: f.name, from: f.from, to: f.to }]; const l = s.map((q, i) => ({ f, name: q.name || f.name, from: q.at, to: (s[i + 1] || { at: Math.max(f.to, q.at) }).at })); if (s[0].at > f.from) l.unshift({ f, name: f.name, from: f.from, to: s[0].at }); return l })
  K = F.flatMap(f => { const s = f.steps.filter(q => q.tick); return s.length ? s.map((q, i) => ({ f, key: q.key || f.id + '-' + i, name: q.tick, from: q.at })) : [{ f, key: f.id, name: f.name, from: f.from }] })
  if (x.sample) for (const s of ['#n1', '#n2']) $(s).value = ''
  let l = ''; try { l = localStorage.getItem(stored()) || '' } catch {}
  if (!chosen) lang = x.sample || x.wait || x.missed ? ((l || (hindi() ? 'hi' : navigator.language) || '').startsWith('hi') ? 'hi' : 'en') : x.languages.includes(l) ? l : hindi() && x.languages.includes('hi') ? 'hi' : x.languages[0]
  if (!x.languages.includes(lang)) lang = x.languages[0]
  const b = $('#send'), a = make(x.sample || x.wait ? 'button' : 'a', 'go'); a.id = 'send'; a.dataset.t = 'send'; if (a.tagName === 'A') { a.target = '_blank'; a.rel = 'noopener' } else a.type = 'button'; a.onclick = send; a.onkeydown = e => { if (e.key === 'Enter' && a.tagName === 'A' && !a.href) send() }; b.replaceWith(a)
  if (x.day !== undefined) $('#od').value = new Date(x.day * DAY).toISOString().slice(0, 10)
  layout()
}
const past = l => l.length > 0 && Date.now() >= Math.max(...l.map(f => f.to)), over = () => past(F)
const married = () => { const l = core(F).filter(f => f.main); return past(l.length ? l : F) } // as soon as the wedding itself is over, also while the reception is still to come

function layout () { // which parts are there, in which dye, and what runs into what at every seam
  rooms.forEach((s, i) => { const f = F[i]; s.hidden = !f; if (!f) { s.removeAttribute('id'); return } s.id = f.id; s.firstChild.id = 's-' + f.id; s.className = `fn d-${f.colour}` + (i & 1 ? ' flip' : '') })
  $('#plan').hidden = !F.length; $('#answer').hidden = !F.length || !D.answer || (!D.sample && over()); $('#questions').hidden = !D.questions.length && !D.contacts.length
  $('#end').hidden = !!(D.sample || D.wait); if ($('#offer')) $('#offer').hidden = !D.sample; if ($('#try')) $('#try').hidden = !D.sample; if ($('#again')) $('#again').hidden = !D.missed
  $('#questions').classList.toggle('joined', !$('#answer').hidden)
  let last = null, dye = '', twice = false
  for (const s of $$('section, footer')) {
    if (s.hidden) continue
    const c = /\bd-\w+/.exec(s.className)[0], joined = s.classList.contains('joined'); twice = c === dye && (joined ? twice : !twice); s.classList.toggle('twice', twice) // two neighbours in one dye: the second has been dipped twice
    s.style.setProperty('--from', last ? getComputedStyle(last).getPropertyValue('--dye') : 'transparent'); last = s; dye = c
  }
}

let patience = 0
function link () { // what does the end of the link ask for?
  if (ALONE) return false
  let h = location.hash.slice(1).replace(/^hi(--|$)/i, ''); try { h = decodeURIComponent(h) } catch {}
  if (!h || document.getElementById(h) || KNOWN[h.replace(/^s-/, '')]) return false
  const l = readLink(h, Date.now()); if (!l) return false
  asked = l.id || ''; if (!l.id) { use(demo(l)); return true }
  const read = d => { try { return tidy(d) } catch { return null } }, x = INV.id === l.id && INV.data && read(INV.data)
  clearTimeout(patience); if (x) use(x); else { // the tied cloth waits with the two names until the file is there
    const [a, b] = l.names || ['', ''], bare = { id: l.id, names: { a: { en: a, hi: a }, b: { en: b, hi: b } }, full: {}, languages: ['en', 'hi'], functions: [], questions: [], contacts: [], hosts: [], food: [], state: 'final' }
    const show = x => { if (asked !== l.id || !(D.wait || (D.missed && x))) return; use(x || { ...bare, missed: true }); words(); renew() } // no file: the page says so. Nobody may read the invented days of our example under these two names
    use({ ...bare, wait: true }); patience = setTimeout(show, 15000); INV.load(l.id).then(read, () => null).then(show)
  }
  return true
}

/* ---------- filling the page ---------- */
function words () {
  t = { ...T[lang] }; root.lang = lang; root.classList.remove('named')
  const a = say(D.names.a), b = say(D.names.b), town = say(D.town), there = town ? ', ' + town : '', n = core(F).map(f => dayNo(f.from)), p = Math.min(...n), q = Math.max(...n)
  t.when = F.length ? t.span(p, q, true) + there : '\u00a0'; t.tag3 = F.length ? t.span(p, q) + there : '\u00a0'
  if (D.invitation) t.invite = say(D.invitation)
  $('#opening').textContent = say(D.opening); $('#opening').hidden = !D.opening
  if (D.own) Object.assign(t, t.own(a, b)); if (D.day !== undefined) Object.assign(t, t.days(town))
  $$('[data-t]').forEach(e => { const w = t[e.dataset.t]; if (typeof w === 'string') e.textContent = w })
  const l = $('#lang'); l.hidden = D.languages.length < 2; l.textContent = t.other; l.lang = t.otherLang
  $('#less').setAttribute('aria-label', t.less); $('#plus').setAttribute('aria-label', t.more)
  $('#hosts').replaceChildren(...D.hosts.map(h => make('p', D.sample ? 'parents' : 'host', say(h))))
  $('#days').replaceChildren(...F.map(f => { const li = make('li'), a = make('a'); a.href = '#' + f.id; a.append(make('b', '', say(f.plan || f.name)), make('span', '', tm(f.from)), make('span', 'd', t.day(dayNo(f.from))), make('span', letters(say(f.place)).length > 24 ? 'w far' : 'w', say(f.place))); li.append(a); return li }))
  F.forEach((f, i) => rooms[i].lastChild.replaceChildren(...tell(f)))
  const box = (type, name, on, change, cls, title, ...sub) => { const l = make('label', cls), i = make('input'); i.type = type; i.name = name; i.checked = on; i.onchange = () => change(i.checked); l.append(i, sub.length ? make('b', '', title) : make('span', '', title), ...sub.map(x => make('span', '', x))); return l }
  const open = K.filter(k => D.sample || k.f.to > Date.now()) // nobody has to say that he comes to something that is over
  $('#where').textContent = open.length === 1 ? t.ansOne : t.ansWhere
  $('#ticks').replaceChildren(...open.map(k => box('checkbox', k.key, ticked.has(k.key), on => { on ? ticked.add(k.key) : ticked.delete(k.key); if (on) { ticked.delete('none'); $('[name=none]').checked = false } answer() }, 'd-' + k.f.colour, say(k.name), t.short(dayNo(k.from)), tm(k.from))),
    box('checkbox', 'none', ticked.has('none'), on => { ticked.clear(); if (on) ticked.add('none'); $$('#ticks input').forEach(i => { i.checked = on && i.name === 'none' }); answer() }, 'none', t.ansNone))
  $('#food').replaceChildren(...D.food.map(f => box('radio', 'food', f === food, () => { food = f; answer() }, '', t.food[f])))
  const entry = (q, a) => { const d = make('div'); d.append(make('dt', '', q), ...a); return d }
  $('#qa').replaceChildren(...D.questions.map(x => entry(say(x.q), [make('dd', '', say(x.a))])), ...(D.contacts.length ? [entry(t.callQ, D.contacts.map(who))] : []))
  $('#endline').textContent = D.state === 'final' ? t.by : t.draft(a, b)
  if (D.sample) {
    $('#n1').placeholder = a; $('#n2').placeholder = b; $('#n1').setAttribute('aria-label', t.n1); $('#n2').setAttribute('aria-label', t.n2)
    $('#incl').replaceChildren(...t.incl.map(x => make('li', '', x)))
  }
  $$('.said').forEach(e => { e.textContent = '' })
  names(); status(); answer(); ask()
}

function who (c) { // somebody to call. The host of our page lets no tel: link through, there the number opens WhatsApp
  const d = make('dd', '', say(c.name) + ' '), h = ALONE ? 'tel:+' + c.number : /^91[6-9]/.test(c.number) ? 'https://wa.me/' + c.number : '', n = make(h ? 'a' : 'span', 'num', dial(c.number)); if (h) n.href = h; if (h && !ALONE) { n.target = '_blank'; n.rel = 'noopener' }
  d.append(n); return d
}

function tell (f) { // one function in words
  const name = say(f.name), out = [make('h2', !D.sample && name.split(/\s/).some(w => letters(w).length > 11) ? 'long' : '', name)], p = make('p', 'time'), day = t.day(dayNo(f.from)); out.push(p)
  if (f.steps.length && f.steps[0].at <= f.from && (D.sample || f.open)) p.textContent = day; else p.append(day, make('br'), D.sample || f.open ? tm(f.from) : t.until(tm(f.from), tm(f.to))) // the first step says when it begins
  if (f.steps.length) { const ol = make('ol', 'steps'); ol.append(...f.steps.map(s => { const li = make('li'); li.append(make('b', '', t.step(...clock(s.at))), make('span', '', say(s.what))); return li })); out.push(ol) }
  out.push(make('p', 'place', say(f.place) || t.noPlace)); if (f.about) out.push(make('p', 'where', say(f.about)))
  if (f.wear) { const w = make('p', 'wear'); w.append(make('b', '', t.wearH), say(f.wear)); out.push(w) }
  if (D.sample) { const b = make('button', 'way', t.map), s = make('p', 'said'); b.type = 'button'; s.setAttribute('role', 'status'); b.onclick = () => { s.textContent = t.mapNote }; out.push(b, s) } else if (f.map) { const a = make('a', 'way', t.map); a.href = f.map; a.target = '_blank'; a.rel = 'noopener noreferrer'; out.push(a) }
  return out
}

const heading = () => { const a = nameA(), b = nameB(); return a && b ? (married() ? t.h1over : t.h1)(say(D.full.a) || a, say(D.full.b) || b) : t.tag1 }
function names () {
  const a = nameA(), b = nameB(); document.title = a && b ? t.title(a, b) : t.tag1; $('#h1').textContent = heading()
  if (!D.sample) return
  for (const s of ['#n1', '#n2', '#o1', '#o2']) { const n = $(s).value.length; $(s).style.fontSize = n > 11 ? '15px' : n > 8 ? '17px' : '' }
  $('#back').hidden = !typed('#n1') && !typed('#n2')
  $('#o1').placeholder = typed('#n1') || (D.own ? say(D.names.a) : ''); $('#o2').placeholder = typed('#n2') || (D.own ? say(D.names.b) : '')
}

let big = '', gone = false
function status () { // what is on now, what comes next, or how many days are left
  const was = big, h = heading(), say1 = e => say(e.name), hm = e => { const c = clock(e.from); return (c[0] % 12 || 12) + ':' + c[1] }; let s = t.wait, u = '', on = []
  if (F.length) {
    const n = Date.now(), left = dayNo(F[0].from) - dayNo(n), nx = E.filter(e => n < e.from).sort((p, q) => p.from - q.from)[0], d = nx ? dayNo(nx.from) - dayNo(n) : 0, all = nx ? E.filter(e => e.from === nx.from) : [], joined = l => l.map(say1).join(` ${t.and} `)
    on = F.map(f => E.filter(e => e.f === f && n >= e.from && n < e.to).pop()).filter(Boolean); const cur = on[on.length - 1] // two functions can run at the same hour: haldi in both houses
    if (left > 0 && core(F)[0] === F[0]) { s = t.left(left); big = String(left); u = left === 1 ? t.unit1 : t.unit } else if (cur) { s = t.onNow(on.map(e => [say1(e), say(e.f.place)].filter(Boolean).join(', ')).join('; ')); big = hm(cur); u = on.length > 1 ? t.now : t.begun(say1(cur)) } else if (nx) { const w = d > 1 ? t.short(dayNo(nx.from)) : d ? t.tomorrow : t.today; s = t.next(joined(all), w, tm(nx.from)); big = d > 1 ? String(d) : hm(nx); u = d > 1 ? t.later(say1(nx)) : all.length > 1 ? w : t.soon(say1(nx), w) } else { s = t.over; big = '' }
  } else big = ''
  if ($('#h1').textContent !== h) $('#h1').textContent = h
  $('#status').textContent = D.missed ? t.missed : s; $('#status').classList.toggle('small', !!D.missed); $('#unit').textContent = u
  $$('#days li').forEach((li, i) => { const now = on.some(e => e.f === F[i]); li.classList.toggle('on', now); li.querySelector('span').textContent = now ? t.now : tm(F[i].from) })
  if (!D.sample && gone !== (gone = over())) layout()
  if (rings && was !== big) Cloth.renew($('#s-days'))
}

function answer () {
  const none = ticked.has('none'), l = K.filter(k => ticked.has(k.key)), me = $('#me').value.replace(/\s+/g, ' ').trim(), ask = D.food.length > 1; let m = ''
  $('#more').hidden = none; $('#eat').hidden = none || !ask
  if (none) m = [t.hello(nameA(), nameB()), t.no, me].filter(Boolean).join('\n')
  else if (l.length) m = [t.hello(nameA(), nameB()), t.yes(count), ...l.map(k => `• ${say(k.name)}: ${t.short(dayNo(k.from))}, ${tm(k.from)}`), t.howMany(count) + (ask && food ? ' ' + t.eat(t.food[food]) : ''), me].filter(Boolean).join('\n')
  $('#msg').textContent = m || t.msgWait; $('#msg').dataset.ready = m ? '1' : ''
  $$('#ticks label, #food label').forEach(l => l.classList.toggle('on', l.firstChild.checked))
  $('#num').textContent = count; $('#less').disabled = count < 2; $('#plus').disabled = count > 29
  const a = $('#send'); if (a.tagName === 'A') { if (m) a.href = `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(m)}`; else { a.removeAttribute('href'); a.tabIndex = 0; a.setAttribute('role', 'button') } if (m) a.removeAttribute('role') }
}
function send () { $('#said').textContent = !$('#msg').dataset.ready ? t.needTick : D.sample ? t.sendNote : t.sent(dial(D.whatsapp)) + ($('#me').value.trim() ? '' : ' ' + t.noName) }

function ask () { // the offer: the message with which a couple orders
  if (!D.sample) return ['', '']
  const own = D.own ? [say(D.names.a), say(D.names.b)] : ['', ''], a = clean($('#o1').value) || typed('#n1') || own[0], b = clean($('#o2').value) || typed('#n2') || own[1], v = $('#od').value, d = /^\d{4}-\d\d-\d\d$/.test(v) ? t.order(new Date(v + 'T00:00:00Z')) : ''
  $('#omsg').textContent = t.ask(a, b, d); return [a, b]
}

async function copy (el, out) {
  let ok = false; const s = el.textContent
  try { await navigator.clipboard.writeText(s); ok = true } catch {
    const a = make('textarea'); a.value = s; a.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0'; document.body.append(a); const f = document.activeElement; a.select(); try { ok = document.execCommand('copy') } catch {} a.remove(); if (f && f.focus) f.focus({ preventScroll: true })
  }
  if (!ok) { const r = document.createRange(); r.selectNodeContents(el); const q = getSelection(); q.removeAllRanges(); q.addRange(r) }
  out.textContent = ok ? t.copied : t.copyFail
}

/* ---------- hands ---------- */
let wait = 0
const later = (f, ms) => { clearTimeout(wait); wait = setTimeout(f, ms) }
$('#lang').onclick = () => { const l = D.languages; lang = l[(l.indexOf(lang) + 1) % l.length]; chosen = true; try { localStorage.setItem(stored(), lang) } catch {} words(); if (rings) for (const s of ['#s-names', '#s-offer']) if ($(s)) Cloth.renew($(s)) }
$('#me').oninput = answer
const people = d => { const n = Math.max(1, Math.min(30, count + d)); if (n === count) return; count = n; answer(); if (rings) Cloth.renew($('#s-people')) }
$('#less').onclick = () => people(-1); $('#plus').onclick = () => people(1)
$('#copy').onclick = () => { if ($('#msg').dataset.ready) copy($('#msg'), $('#said')); else $('#said').textContent = t.needTick }
if ($('#offer')) {
  for (const s of ['#n1', '#n2']) $(s).oninput = () => { names(); answer(); ask(); if (rings) later(() => { Cloth.renew($('#s-names')) }, 260) }
  // on a phone the keyboard takes half of the screen: while somebody types, only the cloth and the two fields stay
  let quiet = 0
  for (const s of ['#n1', '#n2']) {
    $(s).addEventListener('focus', () => { clearTimeout(quiet); if (!rings || innerWidth > 700 || root.classList.contains('typing')) return; root.classList.add('typing'); setTimeout(() => $('#s-names').scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }), 320) })
    $(s).addEventListener('keydown', e => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); if (s === '#n1') $('#n2').focus(); else $(s).blur() })
    $(s).addEventListener('blur', () => { quiet = setTimeout(() => root.classList.remove('typing'), 260) })
  }
  $('#back').onclick = () => { $('#n1').value = $('#n2').value = ''; names(); answer(); ask(); root.classList.remove('typing'); const h = $('#h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); if (rings) Cloth.renew($('#s-names')) }
  for (const s of ['#o1', '#o2', '#od']) $(s).oninput = () => { names(); ask(); if (rings && s !== '#od') later(() => Cloth.renew($('#s-offer')), 260) }
  $('#od').min = new Date(Date.now() + IST).toISOString().slice(0, 10)
  $('#ocopy').onclick = () => copy($('#omsg'), $('#osaid'))
}
$$('form').forEach(f => { f.onsubmit = e => { e.preventDefault(); if (document.activeElement) document.activeElement.blur() } })

/* ---------- the thread ---------- */
const box = $('#pull'), tag = $('#tag')
function open () {
  if (opened) return; opened = true; root.classList.remove('held', 'wait'); root.classList.add('let'); $('#herotext').inert = false
  Cloth.open(); setTimeout(() => { const f = document.activeElement === tag; root.classList.add('open'); if (f) { const h = $('#h1'); h.tabIndex = -1; h.focus({ preventScroll: true }) } }, 850)
}
function thread () {
  let y0 = 0, x0 = 0, held = false
  const show = (dy, dx) => { box.style.setProperty('--pull', Math.max(0, dy) + 'px'); box.style.setProperty('--turn', Math.max(-16, Math.min(16, -dx * .11)) + 'deg'); Cloth.pull(dy, dx) }
  box.addEventListener('pointerdown', e => { if (opened) return; held = true; y0 = e.clientY; x0 = e.clientX; root.classList.add('held'); try { box.setPointerCapture(e.pointerId) } catch {} })
  box.addEventListener('pointermove', e => { if (!held) return; const dy = e.clientY - y0; show(dy < 60 ? dy : 60 + (dy - 60) * .6, e.clientX - x0); if (dy > 84) { held = false; open() } })
  const up = () => { if (!held) return; held = false; show(26, 0); open() }
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up)
  tag.addEventListener('click', () => { if (!opened) { show(34, 0); root.classList.add('held'); setTimeout(open, 140) } })
  addEventListener('scroll', () => {
    if (opened || scrollY <= 50) return
    if (scrollY < innerHeight * .7) return open()
    opened = true; root.classList.remove('held', 'wait'); root.classList.add('let', 'open'); $('#herotext').inert = false; Cloth.skip() // a reload or a link into the middle: no show, go on reading
  }, { passive: true })
  $('#top').addEventListener('click', () => { if (!opened) { show(34, 0); setTimeout(open, 60) } }) // a tap anywhere on the cloth opens it too
  // nobody pulls: the thread tugs at the cloth twice, then the cloth opens by itself
  let idle = 0; const step = 100, tugs = [2600, 6200], last = 10000
  const clockwork = setInterval(() => {
    if (opened) return clearInterval(clockwork)
    if (document.hidden) return
    if (held) { idle = 0; return }
    idle += step; if (idle >= last) return open()
    if (tugs.includes(idle)) { const t0 = performance.now(), run = () => { if (opened || held) return; const u = Math.min(1, (performance.now() - t0) / 1000); show(46 * Math.pow(Math.sin(u * Math.PI), 2), 0); if (u < 1) requestAnimationFrame(run) }; run() }
  }, step)
}

/* ---------- start ---------- */
if (!link()) use(ALONE ? tidy(INV.data) : demo({}))
words(); setInterval(status, 20000)
addEventListener('hashchange', () => { if (link()) { words(); renew() } })
const again = () => { if (!D.missed) return; INV.id = ''; if (link()) { words(); renew() } } // look for the file once more: by hand, or as soon as the phone is online again
if ($('#again')) $('#again').onclick = again; addEventListener('online', again)
document.addEventListener('click', e => { // with own names in the link: jump without changing the address, so that it can still be passed on
  const a = !(D.sample && !D.own) && e.target.closest('a[href^="#"]'), to = a && document.getElementById(a.getAttribute('href').slice(1)); if (!to) return
  e.preventDefault(); to.scrollIntoView({ block: 'start' }); to.tabIndex = -1; to.focus({ preventScroll: true })
})
let shown = ''
function scenes () {
  const P = Cloth.pictures, n = () => [fit(nameA()), fit(nameB())]
  return [
    { el: $('#s-names'), key: () => shown = n().join('/') + font, make: (w, h) => nameA() ? P.names(w, h, ...n()) : [] },
    { el: $('#s-days'), key: () => big + font, make: (w, h) => big ? P.number(w, h, big) : P.people(w, h, 2) },
    ...rooms.map((s, i) => ({ el: s.firstChild, key: () => F[i] ? F[i].picture : '', make: (w, h) => F[i] ? (P[F[i].picture] || P.sun)(w, h) : [] })),
    { el: $('#s-people'), key: () => count, make: (w, h) => P.people(w, h, count) },
    ...($('#s-offer') ? [{ el: $('#s-offer'), key: () => ask().join('/') + lang + font, make: (w, h) => { const [a, b] = ask(); return a || b ? P.couple(w, h, a || b, a && b ? b : '') : P.couple(w, h, t.yourA, t.yourB) } }] : [])
  ]
}
function renew () { // another couple: every picture that has changed is laid again
  if (!rings) return
  const was = shown; for (const s of $$('.slot')) if (s.id !== 's-names' || was !== fit(nameA()) + '/' + fit(nameB()) + font) Cloth.renew(s)
}
function begin () {
  const put = a => { box.style.left = a.x + 'px'; box.style.top = a.y + 'px' }
  const skip = still || scrollY > 50 // a reload in the middle of the page goes straight on reading
  if (picture) root.classList.add('picture')
  try {
    const a = Cloth.start({ page, canvas: $('#cloth'), scenes: scenes(), tied: !skip, still, onTie: put })
    rings = true
    if (skip) { opened = true; root.classList.add('open') } else { put(a); $('#herotext').inert = true; thread(); requestAnimationFrame(() => root.classList.remove('wait')) }
  } catch (e) { root.className = ''; $('#cloth').remove(); return }
  setTimeout(() => { root.style.setProperty('--crinkle', `url(${Cloth.crinkle(320, innerWidth < 700 ? 1.6 : 1)})`); root.style.setProperty('--bleed', `url(${Cloth.bleed()})`) }, 60)
  if (document.fonts) Promise.all([document.fonts.load('500 40px "Baloo 2"', 'A' + nameA() + nameB()), document.fonts.load('300 40px "Poppins"', 'अ')]).then(() => { font = 1; for (const s of ['#s-names', '#s-days', '#s-offer']) if ($(s)) Cloth.renew($(s)) }).catch(() => {})
}
begin()
})()
