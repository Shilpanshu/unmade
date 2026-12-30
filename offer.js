// The offer page: paints the visitor's shop name, switches the language, opens the examples, writes the message.
const $ = id => document.getElementById(id)
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches

const TEXT = {
  en: {
    shop: 'Your Shop', field: 'Type the name of your shop', under: 'Type your name, it appears here', painted: 'Painted in one second', group: 'What do you do?',
    h1: 'Your shop has a board.\nNow give it a website.', lead: 'We make your website first. You look at it on your phone. You pay only if you like it.',
    price: '₹12,999 once. The first year is included, after that ₹2,499 a year.', go: 'See finished examples',
    exh: 'Finished examples', exp: 'The places are invented, the websites work. Try to book, to order, to choose a class.',
    c1: 'Dental clinic', c1p: 'Pick the problem, the day and the time.', c2: 'Home bakery', c2p: 'Build a cake and see its price at once.', c3: 'Gym', c3p: 'See the week and book a free trial.', c5: 'Tailor', c5p: 'Choose what you want sewn and when you need it.', c6: 'Tiffin room', c6p: 'Tap your idli and see when it is ready.', c7: 'Ladies’ salon', c7p: 'Pick what you need, see the price and the time.',
    howh: 'How it goes', d1: 'Today', d1p: 'Send your Google or Instagram link to the person who sent you this page.',
    d2: 'Within 3 days', d2p: 'You get a link to your finished website. Show it at home, to your staff, to a customer.',
    d3: 'Then you decide', d3p: 'Take your time. Nobody will call you every day.',
    yes: 'You like it', yesp: 'You pay by UPI. It goes online under your own address, like yourshop.in.', no: 'You do not', nop: 'You pay nothing, and we delete it.',
    rateh: 'Rate list', inc: 'included', r1: 'Website in English and Hindi', r2: 'Bookings or orders to your WhatsApp', r3: 'Your photos, prices and hours',
    r4: 'Your own .in address, first year', r5: 'Keeping it online, first year', r6: 'Small changes, first year', r7: 'Total, once',
    ratep: 'From the second year ₹2,499 a year: address, keeping it online, small changes. No monthly bill.',
    qh: 'What people ask',
    q0: 'Who are you?', a0: 'UNMADE, a small studio from Bengaluru. We are three friends who make websites. One of us wrote to you, or to the friend who sent you this page. Ask us anything.',
    q1: 'I have Instagram. Why a website?', a1: 'Keep Instagram. But somebody who searches wants your hours, your prices and the way to you, now. That is what your website shows first.',
    q2: 'What do you need from me?', a2: 'Only the link. If you like the website, send your price list and the photos you want on it. A photo of the paper list is enough.',
    q3: 'How do I change a price later?', a3: 'Send a WhatsApp message. We change it within two days.',
    q4: 'Who owns it?', a4: 'You do. The address is in your name, and you can have all the files at any time.',
    q5: 'Who sees it before I pay?', a5: 'Only people who have the link. We do not put it on Google before you say yes.',
    q6: 'Do you work with AI?', a6: 'Yes. That is why it takes three days and not three weeks. One of us checks every page before you see it.',
    sendh: 'Send your link', linkl: 'Your Google or Instagram link', copy: 'Copy the message',
    after: 'Then paste it in the chat with the person who sent you this page.',
    know: 'You have no shop, but you know somebody who does? Send them this page.', wed: 'Somebody gets married before April?', wedl: 'Look at this invitation', c4: 'Wedding invitation',
    foot: 'UNMADE is a small studio of three friends from Bengaluru. New Year price until 31 January 2027.',
    back: 'Back', next: 'Next', example: 'Example', yours: '(your link)', draft: 'Your website, first draft', gone: 'This draft is no longer online. Write to the person who sent you the link, and it comes back.',
    empty: 'First put your link in the field above.', done: 'Copied. Now paste it in the chat with the person who sent you this page.', hand: 'Press on the text and hold to copy it.',
    msg: (n, l) => `Hello, this is my place: ${n ? n + ', ' : ''}${l}. Please make my website. I pay only if I like it.`,
  },
  hi: {
    shop: 'आपकी दुकान', field: 'अपनी दुकान का नाम लिखिए', under: 'अपना नाम लिखिए, यहाँ दिखेगा', painted: 'एक सेकंड में तैयार', group: 'आपका काम क्या है?',
    h1: 'आपका बोर्ड तो है।\nअब वेबसाइट भी हो जाए।', lead: 'पहले हम वेबसाइट बनाएँगे। आप उसे अपने फ़ोन पर देखिए। पसंद आए, तभी पैसे दीजिए।',
    price: '₹12,999 एक बार। पहला साल शामिल, उसके बाद ₹2,499 सालाना।', go: 'नमूने देखिए',
    exh: 'तैयार नमूने', exp: 'जगहें काल्पनिक हैं, वेबसाइटें सचमुच चलती हैं। अपॉइंटमेंट लेकर देखिए, केक बनाकर देखिए, क्लास चुनकर देखिए।',
    c1: 'डेंटल क्लिनिक', c1p: 'तकलीफ़, दिन और समय चुनिए।', c2: 'होम बेकरी', c2p: 'केक बनाइए, दाम तुरंत देखिए।', c3: 'जिम', c3p: 'पूरा हफ़्ता देखिए, मुफ़्त ट्रायल लीजिए।', c5: 'टेलर', c5p: 'क्या सिलवाना है और कब चाहिए, चुनिए।', c6: 'टिफ़िन रूम', c6p: 'इडली पर टैप कीजिए, देखिए कब तैयार होगी।', c7: 'लेडीज़ सैलून', c7p: 'क्या करवाना है चुनिए, दाम और समय देखिए।',
    howh: 'कैसे होगा', d1: 'आज', d1p: 'जिसने आपको यह पेज भेजा है, उसी को अपना Google या Instagram लिंक भेज दीजिए।',
    d2: '3 दिन के अंदर', d2p: 'आपकी तैयार वेबसाइट का लिंक आ जाएगा। घर पर, स्टाफ़ को, किसी ग्राहक को दिखाइए।',
    d3: 'फिर फ़ैसला आपका', d3p: 'आराम से सोचिए। कोई रोज़ फ़ोन नहीं करेगा।',
    yes: 'पसंद आई', yesp: 'UPI से पैसे दीजिए। वेबसाइट आपके अपने पते (जैसे yourshop.in) पर चालू हो जाएगी।', no: 'पसंद नहीं आई', nop: 'कुछ नहीं देना है। हम उसे हटा देंगे।',
    rateh: 'रेट लिस्ट', inc: 'शामिल', r1: 'हिंदी और अंग्रेज़ी में वेबसाइट', r2: 'बुकिंग या ऑर्डर सीधे आपके WhatsApp पर', r3: 'आपकी फ़ोटो, दाम और समय',
    r4: 'अपना .in पता, पहले साल', r5: 'वेबसाइट चालू रखना, पहले साल', r6: 'छोटे बदलाव, पहले साल', r7: 'कुल, एक बार',
    ratep: 'दूसरे साल से ₹2,499 सालाना: पता, वेबसाइट चालू रखना और छोटे बदलाव। हर महीने कोई बिल नहीं।',
    qh: 'लोग क्या पूछते हैं',
    q0: 'आप कौन हैं?', a0: 'UNMADE, बेंगलुरु का एक छोटा सा स्टूडियो। हम तीन दोस्त मिलकर वेबसाइट बनाते हैं। आपको या आपके दोस्त को हममें से ही किसी ने लिखा है। जो पूछना हो, पूछिए।',
    q1: 'Instagram तो है। फिर वेबसाइट क्यों?', a1: 'Instagram चलने दीजिए। पर जो ढूँढ रहा है, उसे आपका समय, दाम और रास्ता अभी चाहिए। वेबसाइट यही सबसे पहले दिखाती है।',
    q2: 'मुझे क्या देना होगा?', a2: 'बस लिंक। वेबसाइट पसंद आए, तो रेट लिस्ट और अपनी पसंद की फ़ोटो भेज दीजिए। काग़ज़ वाली लिस्ट की फ़ोटो भी चलेगी।',
    q3: 'बाद में दाम बदलना हो तो?', a3: 'WhatsApp पर मैसेज कर दीजिए। दो दिन के अंदर बदल देंगे।',
    q4: 'वेबसाइट किसकी होगी?', a4: 'आपकी। पता आपके नाम पर होगा, और सारी फ़ाइलें आप कभी भी ले सकते हैं।',
    q5: 'पैसे देने से पहले इसे कौन देख सकता है?', a5: 'सिर्फ़ वही, जिसके पास लिंक है। आपकी हाँ से पहले हम इसे Google पर नहीं डालते।',
    q6: 'क्या आप AI से काम करते हैं?', a6: 'हाँ। इसीलिए तीन हफ़्ते नहीं, तीन दिन लगते हैं। आपको दिखाने से पहले हममें से कोई एक हर पेज जाँचता है।',
    sendh: 'अपना लिंक भेजिए', linkl: 'आपका Google या Instagram लिंक', copy: 'मैसेज कॉपी कीजिए',
    after: 'फिर उसी चैट में पेस्ट कर दीजिए, जहाँ से यह पेज आया है।',
    know: 'आपकी दुकान नहीं है, पर किसी दुकान वाले को जानते हैं? उन्हें यह पेज भेज दीजिए।', wed: 'अप्रैल से पहले किसी की शादी है?', wedl: 'यह न्योता देखिए', c4: 'शादी का न्योता',
    foot: 'UNMADE बेंगलुरु का छोटा सा स्टूडियो है, तीन दोस्तों का। नए साल का यह दाम 31 जनवरी 2027 तक है।',
    back: 'वापस', next: 'अगला', example: 'नमूना', yours: '(आपका लिंक)', draft: 'आपकी वेबसाइट, पहला रूप', gone: 'यह वेबसाइट अब यहाँ नहीं है। जिसने लिंक भेजा था, उसे लिख दीजिए, फिर से लगा देंगे।',
    empty: 'पहले ऊपर अपना लिंक डालिए।', done: 'कॉपी हो गया। अब उसी चैट में पेस्ट कर दीजिए, जहाँ से यह पेज आया है।', hand: 'कॉपी करने के लिए मैसेज को दबाकर रखिए।',
    msg: (n, l) => `नमस्ते, यह मेरा लिंक है: ${n ? n + ', ' : ''}${l}\nमेरी वेबसाइट बना दीजिए। पसंद आए, तभी पैसे।`,
  },
}

// board = second line on the painted board, does = what the website would do for this trade
const TRADES = [
  ['clinic', { en: ['Clinic', 'Morning and evening', 'Patients pick a day and a time. The finished message arrives in your WhatsApp.'], hi: ['क्लिनिक', 'सुबह और शाम', 'मरीज़ दिन और समय चुनते हैं। पूरा मैसेज आपके WhatsApp पर आ जाता है।'] }],
  ['bakery', { en: ['Bakery', 'Fresh, made to order', 'Customers choose, see the price and send you the order.'], hi: ['बेकरी', 'ताज़ा, ऑर्डर पर', 'ग्राहक अपनी पसंद चुनते हैं, दाम देखते हैं और ऑर्डर भेज देते हैं।'] }],
  ['gym', { en: ['Gym', 'Morning and evening', 'The week at one look, and a free trial booked in two taps.'], hi: ['जिम', 'सुबह और शाम', 'पूरे हफ़्ते की क्लासें एक नज़र में, और दो टैप में मुफ़्त ट्रायल।'] }],
  ['salon', { en: ['Salon', 'Hair and beauty', 'Your price list, how long each thing takes, and customers ask for a free hour.'], hi: ['सैलून', 'हेयर और ब्यूटी', 'आपकी रेट लिस्ट, हर काम में कितना समय, और ग्राहक आने का समय माँग लेते हैं।'] }],
  ['coaching', { en: ['Coaching', 'Morning and evening batches', 'Batches, timings and fees at one look. Parents ask for a demo class.'], hi: ['कोचिंग', 'सुबह और शाम के बैच', 'बैच, समय और फ़ीस एक नज़र में। माता-पिता डेमो क्लास माँग लेते हैं।'] }],
  ['food', { en: ['Food', 'Fresh every day', 'Today’s menu on the phone. Orders come straight to your WhatsApp.'], hi: ['खाना', 'रोज़ ताज़ा', 'आज का मेन्यू फ़ोन पर। ऑर्डर सीधे आपके WhatsApp पर।'] }],
  ['boutique', { en: ['Boutique', 'Suits, blouses, alterations', 'Your best work in big photos, and customers ask for a fitting.'], hi: ['बुटीक', 'सूट, ब्लाउज़, फ़िटिंग', 'आपका सबसे अच्छा काम बड़ी फ़ोटो में, और ग्राहक नाप का समय माँग लेते हैं।'] }],
  ['repairs', { en: ['Repairs', 'Repairs and service', 'Customers pick the machine, the problem and the hour. You get it all in one message.'], hi: ['रिपेयर', 'रिपेयर और सर्विस', 'ग्राहक मशीन, ख़राबी और समय चुनते हैं। सब कुछ एक ही मैसेज में मिल जाता है।'] }],
]
const trade = Object.fromEntries(TRADES)

let lang = 'en', chosen = '', last = ''
const board = $('board'), nameEl = $('name'), shop = $('shop')

// two lines when that lets the letters be bigger: split at the space that balances best
function lines(s) {
  const w = s.split(' ').filter(Boolean)
  if (w.length === 1 && s.length > 14) { // one endless word: cut it in the middle, between whole letters
    const g = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('hi').segment(s)].map(x => x.segment) : [...s], h = Math.ceil(g.length / 2)
    return [g.slice(0, h).join(''), g.slice(h).join('')]
  }
  if (w.length < 2 || s.length < 9) return [s]
  let best = [s], len = 1e9
  for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < len) { len = m; best = [a, b] } }
  return best
}
function fit() {
  nameEl.style.setProperty('--fs', '100px')
  const room = board.clientWidth - 64, high = board.clientHeight - 92
  const w = nameEl.scrollWidth, n = nameEl.children.length
  const row = nameEl.lang === 'hi' ? 1.2 : 1.05
  nameEl.style.setProperty('--fs', Math.max(11, Math.min(room / w * 100, high / n / row, 150)).toFixed(1) + 'px')
}
function paint(all) {
  const s = shop.value.trim().replace(/\s+/g, ' ') || TEXT[lang].shop
  nameEl.lang = /[\u0900-\u097F]/.test(s) ? 'hi' : 'en'
  nameEl.replaceChildren(...lines(s).map(t => { const e = document.createElement('span'); e.textContent = t; return e }))
  fit()
  if (calm || !nameEl.animate) { last = s; return }
  const from = all || !s.startsWith(last) ? 100 : Math.min(100, 100 / Math.max(3, Math.max(...lines(s).map(t => t.length))))
  if (s !== last || all) nameEl.animate([{ clipPath: `inset(-20% ${from}% -20% -5%)` }, { clipPath: 'inset(-20% -12% -20% -5%)' }], { duration: all ? 650 : 170, easing: all ? 'cubic-bezier(.35,.1,.3,1)' : 'linear' })
  last = s
}
function second() {
  const t = chosen ? trade[chosen][lang] : ['', shop.value.trim() ? TEXT[lang].painted : TEXT[lang].under, '']
  board.dataset.trade = chosen || 'none'
  $('under').textContent = t[1]; $('does').textContent = t[2]
}
function message() { $('msg').textContent = TEXT[lang].msg(shop.value.trim().replace(/\s+/g, ' '), $('link').value.trim() || TEXT[lang].yours) }

function speak(l) {
  lang = l; document.documentElement.lang = l
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = TEXT[l][e.dataset.t] })
  $('lang').textContent = l === 'en' ? 'हिंदी' : 'English'; $('lang').lang = l === 'en' ? 'hi' : 'en'
  shop.placeholder = TEXT[l].field; shop.setAttribute('aria-label', TEXT[l].field); $('trades').setAttribute('aria-label', TEXT[l].group)
  $('trades').replaceChildren(...TRADES.map(([k, v]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = v[l][0]; b.dataset.k = k; b.setAttribute('aria-pressed', k === chosen); return b }))
  const on = $('trades').querySelector('[aria-pressed=true]'); if (on) $('trades').scrollLeft += on.getBoundingClientRect().left - $('trades').getBoundingClientRect().left - 24 // the chosen trade stands in view
  second(); paint(true); message(); name(); hang()
}

$('lang').onclick = () => { speak(lang === 'en' ? 'hi' : 'en'); try { localStorage.setItem('ny-lang', lang) } catch {} }
$('trades').onclick = e => {
  const b = e.target.closest('button'); if (!b) return
  chosen = b.dataset.k
  $('trades').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b))
  second(); paint(true); hang()
}
shop.oninput = () => { second(); paint(false); message() }
shop.onkeydown = e => { if (e.key === 'Enter') shop.blur() }
$('link').oninput = message
$('copy').onclick = async () => {
  const t = TEXT[lang]
  if (!$('link').value.trim()) { $('after').textContent = t.empty; $('link').focus(); return }
  let ok = false
  try { await navigator.clipboard.writeText($('msg').textContent); ok = true } catch {
    const r = document.createRange(); r.selectNodeContents($('msg')); const s = getSelection(); s.removeAllRanges(); s.addRange(r)
    try { ok = document.execCommand('copy') } catch {}
  }
  $('after').textContent = ok ? t.done : t.hand
}

// the examples open inside the page; the phone's own back button closes them
const SITES = { clinic: 'c1', cakes: 'c2', gym: 'c3', tailor: 'c5', tiffin: 'c6', salon: 'c7', wedding: 'c4' }, FITS = { clinic: 'clinic', bakery: 'cakes', food: 'tiffin', gym: 'gym', boutique: 'tailor', salon: 'salon' }
let order = [...$('row').children].map(a => a.getAttribute('href').slice(1))
function hang() { // the example of the visitor's own trade comes first
  const k = FITS[chosen], row = $('row'), first = k && row.querySelector(`a[href="#${k}"]`); if (!first || row.firstElementChild === first) return
  row.prepend(first); row.scrollLeft = 0; order = [...row.children].map(a => a.getAttribute('href').slice(1))
}
let open = ''
function name() { $('which').textContent = SITES[open] ? `${TEXT[lang].example}: ${TEXT[lang][SITES[open]]}` : '' }
// a link that ends in #see-k7f3q9x2m4p8 shows one owner the finished draft of their own website, alone and full screen
const SEE = /^see-([a-z0-9]{12})$/
function see(id) {
  const box = $('open'), s = document.createElement('script'); s.src = 'c/' + id + '/here.js' // says whether the draft is still online
  box.classList.add('alone'); box.hidden = false; $('page').inert = true; document.body.style.overflow = 'hidden'
  s.onload = () => { const f = $('frame'), n = f.cloneNode(); n.src = 'c/' + id + '/index.html'; n.title = document.title = TEXT[lang].draft; f.replaceWith(n) }
  s.onerror = () => { open = ''; shut(); $('gone').hidden = false; $('gone').textContent = TEXT[lang].gone }
  document.head.append(s)
}
function shut() { $('open').hidden = true; $('open').classList.remove('alone'); document.body.style.overflow = ''; $('page').inert = false }
function route() {
  const h = location.hash.slice(1), one = SEE.exec(h)
  if (one) { if (open !== h) { open = h; see(one[1]) } return }
  if (SITES[h]) {
    if (open !== h) { open = h; const f = $('frame'); const n = f.cloneNode(); n.src = h + '/index.html'; n.title = TEXT[lang][SITES[h]]; f.replaceWith(n) }
    name(); $('open').classList.remove('alone'); $('open').hidden = false; $('next').style.visibility = order.includes(h) ? '' : 'hidden'; document.body.style.overflow = 'hidden'; $('page').inert = true
  } else if (open) {
    const was = open; open = ''; name(); shut()
    const n = $('frame').cloneNode(); n.removeAttribute('src'); $('frame').replaceWith(n)
    document.querySelector(`a[href="#${was}"]`)?.focus({ preventScroll: true })
    if (was === 'wedding') $('send').scrollIntoView({ behavior: 'instant', block: 'end' })
  }
}
// a link that ends in #kapoor-boutique opens with that name on the board and with the trade that the name speaks of
const SAYS = [
  ['clinic', /^(dent(al|ist|istry)?|clinics?|hospital|derma(tology)?|ortho?p(a)?edics?|gastro|ent|doctors?|dr|physio(therapy)?|ortho|skin|eye|health(care)?|smiles?|teeth|homeo(pathy)?|ayurved(a|ic)?|diagnostics?|pathology|labs?|vet|veterinary)$/],
  ['bakery', /^(sweets?|mithai|baker(y|s)?|bakes?|bakehouse|cakes?|confection(ery|ers?)|patisserie|desserts?|cheesecakes?|chocolates?|halwai|mishthan|cookies?)$/],
  ['gym', /^(gym(nasium)?|fitness|fit|yoga|akhada|vyayamshala|crossfit|strength|muscles?|zumba|martial|karate|boxing|pilates)$/],
  ['salon', /^(salon|saloon|beauty|parlou?r|hair|makeup|makeover|spa|barbers?|nails?|cutz|unisex|looks|mehndi)$/],
  ['coaching', /^(class(es)?|academy|coaching|tutorials?|tuitions?|institute|school|education|learning|studies|study|maths?|science|computers?|point)$/],
  ['food', /^(restaurant|cafe|kitchen|dhaba|cater(ers?|ing)|tiffins?|foods?|biryani|pizza|bhojnalaya|canteen|rasoi|chai|coffee|juice|snacks|chaat|momos?|eatery|bistro|thali|grill|hotel)$/],
  ['boutique', /^(boutiques?|tailors?|fashions?|sarees?|saris?|textiles?|garments?|designers?|creations?|cloth(s|ing)?|collections?|dress(es)?|vastra|blouses?|lehengas?|emporium|couture|stitch(ing)?|wear)$/],
  ['repairs', /^(repairs?|repairing|electric(als?|ians?)?|electronics|mobiles?|motors?|garage|auto(mobiles?)?|services?|servicing|ac|refrigeration|cooling|plumb(er|ers|ing)|hardware|appliances?|fridge|cycles?)$/],
]
function link() {
  const h = location.hash.slice(1).toLowerCase().replace(/^hi(--|$)/, '')
  if (!/^(?=.*[a-z].*[a-z])[a-z0-9-]{3,70}$/.test(h) || SITES[h] || SEE.test(h) || $(h)) return false
  const w = h.replace(/([a-z0-9]{2})--s(?=-|$)/g, "$1's").split('-').filter(Boolean) // raj--s is Raj's
  const nice = x => x === 'and' ? '&' : x === 'of' || x === 'by' || x === 'for' ? x : /^[^aeiouy\d]{2,3}$/.test(x) && !/^(dr|mr|st)$/.test(x) || x === 'ac' || x === 'ent' ? x.toUpperCase() : x[0].toUpperCase() + x.slice(1)
  let s = ''; for (const x of w) { const n = (s ? s + ' ' : '') + nice(x); if (n.length > 40) break; s = n }
  s = s.replace(/ (&|of|by|for)$/, ''); if (!s) return false
  shop.value = s; chosen = ''
  const hits = w.map(x => (SAYS.find(([, r]) => r.test(x.replace(/'s$/, ''))) || [])[0]).filter(Boolean), other = hits.filter(k => k !== 'coaching')
  chosen = w.some(x => /^(dr|doctors?|clinics?|hospital)$/.test(x)) ? 'clinic' : other[other.length - 1] || (/\b(dance|music|art|arts|singing|guitar|painting|driving|sports?|cricket|swimming|chess)\b/.test(h) ? '' : hits[0] || '') // "Yoga Classes" is about yoga, and a dance school teaches no maths
  return true
}

$('back').onclick = () => { location.hash = 'examples' }
$('next').onclick = () => { location.replace('#' + order[(order.indexOf(open) + 1) % order.length]) }
addEventListener('hashchange', () => { route(); if (link()) speak(lang) })
addEventListener('resize', fit)
document.fonts?.addEventListener?.('loadingdone', fit)

let first = /^#hi(--|$)/.test(location.hash) ? 'hi' : 'en' // a Hindi message opens the page in Hindi
try { first = localStorage.getItem('ny-lang') || first } catch {}
link()
speak(first === 'hi' ? 'hi' : 'en')
document.fonts?.ready?.then(() => { fit(); route() })
route()
