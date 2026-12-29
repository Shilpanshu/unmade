'use strict'
/* Jugnu Silai Ghar, an example by UNMADE.
   Prices and sewing days are in G, the wedding season in BUSY, measuring times in SLOTS, opening hours in OPEN, CLOSE and SHUT.
   Hindi words are in HI, words that the page puts together itself in SAY.
   All days and times are Indian time, whatever the phone says. To see the page at another moment add ?now=2027-01-06T12:00 to the address. */

const G = { // price in rupees; days = shop days from measuring to ready in a quiet month
  lining:  { price: 550,  from: false, days: 5,  trial: false, urgent: true },
  blouse:  { price: 350,  from: true,  days: 5,  trial: false, urgent: true },
  padded:  { price: 800,  from: false, days: 5,  trial: true,  urgent: true },
  suit:    { price: 600,  from: true,  days: 6,  trial: false, urgent: true },
  lehenga: { price: 1500, from: true,  days: 10, trial: true,  urgent: false },
  shirt:   { price: 400,  from: false, days: 5,  trial: false, urgent: true },
  pant:    { price: 500,  from: false, days: 5,  trial: false, urgent: true },
  kurta:   { price: 750,  from: false, days: 6,  trial: false, urgent: true }
}
const RAIL = ['lining', 'kurta', 'lehenga', 'blouse', 'padded', 'suit', 'shirt', 'pant'] // order on the table: something for her, for him and for the wedding is in sight at once
const BUSY = [['01-01', '03-14'], ['04-04', '07-12'], ['10-27', '12-14']] // wedding season: from two weeks before the first wedding date to the last one; look at it every year
const SLOTS = [690, 720, 750, 780, 810, 960, 990, 1020, 1050, 1080, 1110, 1140] // minutes since midnight: 11:30 to 1:30 pm and 4 to 7 pm
const OPEN = 660, CLOSE = 1230, SHUT = 2 // 11 am, 8:30 pm, Tuesday
const INCHES = 60, BACK = 30 // the tape shows 60 days ahead, the slip tape also 30 days back

/* ---- rules: a day is 'YYYY-MM-DD', min = minutes since midnight ---- */
const D = s => new Date(s + 'T00:00:00Z'), S = d => d.toISOString().slice(0, 10)
const plus = (s, n) => { const d = D(s); d.setUTCDate(d.getUTCDate() + n); return S(d) }
const wd = s => D(s).getUTCDay(), shopDay = s => wd(s) !== SHUT
const between = (a, b) => Math.round((D(b) - D(a)) / 864e5)
function shift (s, n) { const step = n < 0 ? -1 : 1; for (let left = Math.abs(n); left;) { s = plus(s, step); if (shopDay(s)) left-- } return s }
const busy = s => BUSY.some(([a, b]) => s.slice(5) >= a && s.slice(5) <= b)
const list = items => Object.keys(G).filter(k => items[k] > 0)
const count = items => list(items).reduce((n, k) => n + items[k], 0)
const sewDays = items => Math.max(...list(items).map(k => G[k].days)) + Math.floor((count(items) - 1) / 3) // the longest piece, plus one day for every three more pieces
function readyDay (day, days) { let left = days * 2, s = day; while (left > 0) { s = plus(s, 1); if (shopDay(s)) left -= busy(s) ? 1 : 2 } return s } // in the season a day counts half
const lastReady = wear => { const s = plus(wear, -2); return shopDay(s) ? s : plus(s, -1) } // finished two days before it is worn
function firstDay (today, min, measured) { return shopDay(today) && (measured ? SLOTS.some(t => t >= min + 60) : min < CLOSE - 30) ? today : shift(today, 1) }
const slotsOn = (day, today, min) => SLOTS.filter(t => day > today || t >= min + 60)
function plan ({ today, min, wear, items, day, measured = true }) {
  const keys = list(items), n = sewDays(items), first = firstDay(today, min, measured)
  const out = { sum: keys.reduce((a, k) => a + items[k] * G[k].price, 0), from: keys.some(k => G[k].from), first }, trial = keys.some(k => G[k].trial)
  const done = d => { const ready = readyDay(d, n); return { day: d, ready, trial: trial ? shift(ready, -3) : null } }
  if (!wear) return { ...out, way: 'no date', ...done(day && day >= first && shopDay(day) ? day : first) }
  const end = lastReady(wear)
  if (readyDay(first, n) <= end) {
    let last = first; while (readyDay(shift(last, 1), n) <= end) last = shift(last, 1)
    return { ...out, way: 'fine', comeBy: last, ...done(day && day >= first && day <= last && shopDay(day) ? day : first) }
  }
  if (keys.every(k => G[k].urgent) && count(items) <= 3 && shift(first, 2) < wear) {
    let last = first; while (shift(last, 3) < wear) last = shift(last, 1)
    const d = day && day >= first && day <= last && shopDay(day) ? day : first
    return { ...out, way: 'urgent', comeBy: last, day: d, ready: shift(d, 2), trial: null, sum: out.sum * 1.5 }
  }
  return { ...out, way: 'too soon' }
}
function zones ({ today, min, items, measured = true }) { // where the tape changes its colour
  const first = firstDay(today, min, measured), ready = readyDay(first, sewDays(items)), keys = list(items)
  let fineFrom = plus(ready, 2); while (lastReady(fineFrom) < ready) fineFrom = plus(fineFrom, 1)
  const urgentFrom = keys.every(k => G[k].urgent) && count(items) <= 3 ? plus(shift(first, 2), 1) : null
  return { urgentFrom: urgentFrom && urgentFrom < fineFrom ? urgentFrom : null, fineFrom }
}

/* ---- words ---- */
const HI = {
  brand: 'जुगनू सिलाई घर', trade: 'लेडीज़ और जेंट्स टेलर, लखनऊ', nav: 'पेज के हिस्से', nReady: 'तैयार है क्या?', nPrices: 'दाम', nCloth: 'कपड़ा', nAsk: 'सवाल', nFind: 'पता',
  lRail: 'जो सिलवाना है, उस पर टैप कीजिए', h1: 'कब पहनना है?', lTape: 'पहनने का दिन', lTape2: 'पर्ची पर लिखा दिन',
  lName: 'आपका नाम', hMsg: 'आपका मैसेज', send: 'WhatsApp पर भेजें', copy: 'कॉपी करें',
  hReady: 'तैयार है क्या?', pReady: 'तारीख आपकी पर्ची पर लिखी है। ऊपर का फ़ीता उसी दिन तक खिसकाइए, फ़ोन करने की ज़रूरत नहीं पड़ेगी।',
  hParchi: 'पर्ची किस काम की है', p1: 'नंबर: इसी से आपके कपड़े तुरंत मिल जाते हैं।', p2: 'क्या सिलना है और कितने का।', p3: 'तारीख। पर्ची पर लिख दी, तो पक्की।', p4: 'आपके कपड़े का एक छोटा टुकड़ा, स्टेपल किया हुआ, ताकि दो लाल कपड़े आपस में न बदलें।', p5: 'लेने आएँ तो पर्ची साथ लाइए। सिले हुए कपड़े यहाँ तीन महीने तक रखे रहते हैं।',
  hPrices: 'सिलाई के दाम', pPrices: 'कैंची चलाने से पहले दाम बता देते हैं। जो सिलवाना हो उस पर टैप कीजिए, ऑर्डर में जुड़ जाएगा।',
  hSmall: 'छोटे काम', pSmall: 'इनके लिए समय लेने की ज़रूरत नहीं, बस आ जाइए।', j1: 'अस्तर वाला सलवार सूट', j2: 'साड़ी में फॉल-पीको', j3: 'पैंट छोटी करना', j4: 'ब्लाउज़ या सूट टाइट या ढीला करना',
  hIn: 'दाम में शामिल', pIn: 'सिलाई, धागा, हुक, बटन और चेन। अस्तर वाले और पैडेड कपड़ों में अस्तर और पैड भी। आप बस कपड़ा लाइए।', pFrom: 'जहाँ दाम के साथ ‘से’ लिखा है, वहाँ गले के ख़ास डिज़ाइन, पाइपिंग, लटकन, मखमल या भारी ज़री पर दाम बढ़ता है।',
  hUrgent: 'अर्जेंट', pUrgent: 'दुकान के दो दिन में तैयार, डेढ़ गुना दाम में: ₹350 का ब्लाउज़ ₹525 में। तीन कपड़ों तक, लहंगा नहीं, और WhatsApp पर हमारी हाँ के बाद ही।', hPay: 'पैसे', pPay: 'आधे कपड़ा देते समय, आधे लेते समय। कैश या UPI।',
  hCloth: 'कितना कपड़ा लाएँ', pCloth: 'पट्टियाँ सही अनुपात में बनी हैं। कद लंबा या बदन भारी हो, तो ख़रीदने से पहले पूछ लीजिए।', hTips: 'लाने से पहले', t1: 'सूती कपड़ा एक बार धोकर छाँव में सुखा लीजिए, क्योंकि वह सिकुड़ता है।', t2: 'सिल्क, जॉर्जेट और ज़री को मत धोइए।', t3: 'लहंगे के लिए वही सैंडल लाइए जो पहनने हैं। लंबाई उन्हीं के साथ नापते हैं।', t4: 'डिज़ाइन की फ़ोटो हो तो साथ लाइए।',
  hSince: 'पहले यह काम पापा करते थे, 1998 से मैं कर रहा हूँ।', pSince: 'माँ का ब्लाउज़, पापा का कुर्ता और भाई की शर्ट: यहाँ सब एक ही बार में, एक ही पर्ची पर।',
  altHands: 'काली सिलाई मशीन की सुई के नीचे छपे हुए कपड़े की पट्टी चलाते दो हाथ', altThread: 'लकड़ी की बहुत सी रीलें, लाल, पीले, नीले, हरे और सफ़ेद धागे के साथ', altFolded: 'चेक और सादे कपड़ों की तह लगी कतारें', altHouse: 'मकान का चित्र: नीचे मिठाई की दुकान, काउंटर के बगल से 16 सीढ़ियाँ पहली मंज़िल तक, वहाँ टेलर का कमरा',
  hAsk: 'लोग पूछते हैं', q1: 'तय दिन पर मिल जाएगा?', a1: 'तारीख आपकी पर्ची पर लिखी रहती है, और हम उतना ही काम लेते हैं जितना हो सके। कुछ गड़बड़ हुई तो उस दिन से पहले आपको मैसेज कर देंगे।',
  q2: 'फ़िटिंग ठीक न हो तो?', a2: 'पहले यहीं पहनकर देख लीजिए। घर जाकर कहीं से टाइट लगे, तो 15 दिन के अंदर ले आइए, मुफ़्त में ठीक कर देंगे।', q3: 'लेडीज़ का नाप कौन लेता है?', a3: 'नाप महिला लेती हैं, परदे के पीछे। या फिर सही फ़िटिंग का एक ब्लाउज़ ले आइए।',
  q4: 'कपड़ा आपके यहाँ मिलता है?', a4: 'नहीं, कपड़ा आप लाइए। अस्तर, पैड, हुक, बटन, चेन और धागा हमारे पास है और दाम में शामिल है।', q5: 'फ़ोटो देखकर सिल देंगे?', a5: 'हाँ, आते समय दिखा दीजिए। आपके कपड़े से वैसा बन पाएगा या नहीं, साफ़ बता देंगे। कोट, शेरवानी और कढ़ाई का काम हम नहीं करते।',
  hFind: 'मिठाई की दुकान के ऊपर', addr: 'गली नं. 3, पुरानी बगिया, लखनऊ, पहली मंज़िल', w1: 'गाड़ी मेन रोड पर, पुराने आम के पेड़ के पास लगाइए।', w2: 'गली नं. 3 में आइए। क़रीब पचास क़दम पर बाईं ओर मिठाई की दुकान है। स्कूटर उसके सामने खड़ी हो सकती है।', w3: 'उसके काउंटर के बगल में सीढ़ी है। 16 सीढ़ियाँ चढ़िए, पहला दरवाज़ा।', w4: 'सीढ़ी चढ़ने में दिक़्क़त हो तो नीचे से फ़ोन कीजिए। फ़ीता लेकर हम नीचे आ जाएँगे।', dir: 'रास्ता देखें',
  mSweet: 'मिठाई', mLane: 'गली नं. 3', mUs: 'जुगनू सिलाई घर, पहला दरवाज़ा',
  hHours: 'बत्ती जली है, तो दुकान खुली है', pHours: 'नाप सुबह 11:30 से दोपहर 2 बजे तक और शाम 4 से 7:30 बजे तक। बीच में मशीनें चलती हैं।',
  made: 'UNMADE का बनाया नमूना। दुकान, दाम और लोग काल्पनिक हैं।', photos: 'फ़ोटो: Nappy और WordPress Photo Directory, CC0। चित्र: UNMADE।', lDock: 'संपर्क', call: 'फ़ोन', way: 'रास्ता'
}
const rs = n => '₹' + n.toLocaleString('en-IN')
const SAY = {
  en: {
    other: 'हिन्दी', wds: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], wdl: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    mon: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    g: { blouse: 'Blouse, simple', lining: 'Blouse with lining', padded: 'Blouse, padded', suit: 'Salwar suit', lehenga: 'Lehenga', shirt: 'Shirt', pant: 'Pant', kurta: 'Kurta pajama' },
    time: t => `${(t / 60 | 0) % 12 || 12}:${String(t % 60).padStart(2, '0')} ${t < 720 ? 'am' : 'pm'}`, from: s => 'from ' + s,
    openTill: 'Open now, until 8:30 pm', opens: w => `Closed now, opens ${w} 11 am`, tueShut: 'Closed on Tuesday, opens tomorrow at 11 am', at: 'at', tomorrow: 'tomorrow at', onDay: d => d + ' at',
    less: n => 'One less: ' + n, more: n => 'One more: ' + n, tip: 'today', z: ['too soon', 'urgent', 'in time'], prev: 'One day earlier', next: 'One day later',
    inDays: n => n === 1 ? 'tomorrow' : `in ${n} days`, noDate: 'No fixed day', noDateSub: 'whenever it is ready',
    come: 'Come for measuring by', hand: 'Hand in the cloth by', today: 'today', trial: 'Trial', ready: (how, d) => how === 'slot' ? `Ready, if you come ${d}` : `Ready, if we get the cloth ${d}`, on: d => 'on ' + d, from5: 'from 5 pm', price: 'Stitching', half: 'with half extra',
    soonH: 'Too soon for us', soonP: (d, u) => u ? `Urgent is possible from ${d}.` : `The first day we can promise is ${d}.`, soonAsk: 'Ask anyway. We tell you honestly.',
    emptyH: 'Nothing chosen yet', emptyP: 'Tap a piece above, then you see the days and the price.', bigH: 'That is a lot of cloth', bigP: 'For so many pieces please ask us first.',
    urgentP: 'Counts only after we have said yes on WhatsApp.',
    go: { slot: 'Choose a time for measuring', other: 'Choose the day for the cloth', urgent: 'Ask for urgent', soon: 'Ask us anyway', empty: 'Tap a piece first' }, fixed: 'I have a fixed day', nofix: 'No fixed day',
    season: 'It is wedding season: everything takes twice as long. Come early.', quiet: 'Counted in shop days. Tuesday is closed.',
    mT: { slot: 'When do we measure you?', other: 'When do you bring the cloth?', soon: 'Ask us, it costs nothing', empty: 'First tap what you want sewn' },
    how: { slot: 'Measure me in the shop', book: 'You have my measure in your book', piece: 'I bring a piece that fits me' }, howL: { slot: 'One time is enough for up to three people. Ladies are measured by a woman, behind a curtain.', book: 'Then you need no time. Hand in the cloth between 11 am and 8 pm.', piece: 'Then you need no time. Hand in the cloth between 11 am and 8 pm.' },
    day: 'Day', am: 'Before lunch', pm: 'Evening', slotNote: 'Who has a time goes first. We confirm it on WhatsApp.', sent: 'This is an example, nothing was sent. On the real page WhatsApp would open now with this message.', copied: 'Copied.', notCopied: 'Please select the text and copy it by hand.',
    hello: 'Hello Jugnu Silai Ghar,', want: 'I would like to have this sewn:', wear: d => `I will wear it on ${d}.`, noWear: 'There is no fixed day.',
    mSlot: (d, t) => `For measuring, does ${d} at ${t} suit you?`, mDay: d => `For measuring I would like to come on ${d}. What time suits you?`, mBook: 'You have my measure in your book.', mPiece: 'I will bring a piece that fits.', mHand: d => `I will hand in the cloth on ${d}.`,
    mSays: (t, r, p) => `Your website says: ${t ? 'trial on ' + t + ', ' : ''}ready on ${r} from 5 pm, stitching ${p}.`, mUrgent: (r, p) => `Urgent: ready on ${r} from 5 pm, ${p} with half extra. Is that possible?`, mSoon: 'Your website says it is too soon. Is there still a way?', mBig: 'Your website says to ask first for so many pieces. By when is it possible?', mName: n => 'Name: ' + n,
    mSlip: (n, d, w) => `Hello Jugnu Silai Ghar, ${n ? `slip no. ${n}. The day on it is` : 'the day on my slip is'} ${d}. Is it ready? I would collect it ${w}.`,
    no: 'Slip no.', like: 'like 214', notYet: n => n === 1 ? 'Not yet. One more day.' : `Not yet. ${n} days to go.`, notYetP: d => `No need to call. Come on ${d} from 5 pm and bring the slip.`, tod: 'Today, from 5 pm.', todP: 'Bring the slip. We are here until 8:30 pm.', past: 'It should be ready.', pastP: 'Send us this message. You get one word back as soon as the scissors are down.', tue: 'We are closed on Tuesday.', tueP: 'Please look at the day on your slip once more.', dayWas: 'The day on your slip', ago: n => n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`,
    ladies: 'Ladies', gents: 'Gents', add: 'Add', on1: n => `${n} on your order`, note: { lehenga: 'the blouse is extra' }, m: 'm', bl: 'Blouse', wide: { 44: '44 inches wide', 58: '58 inches wide' }, parts: { suit: ['kameez 2.5', 'salwar 2.5'], lehenga: ['skirt 4.5', 'blouse 1'] },
    closed: 'Closed', hrs: '11 am to 8:30 pm', close: 'Close', callH: 'This would call 98xxx xxx10', callP: 'In the example nobody is called. The shop is open from 11 am to 8:30 pm, not on Tuesday.', callQ: 'Is it about clothes we are sewing for you? The day on your slip tells you at once.', waH: 'This would open WhatsApp', waP: 'With this message:', mapH: 'This would open the map', mapP: 'Gali No. 3, Purani Bagiya, Lucknow, first floor, above the sweet shop. In the example the place is invented.', ask: 'Hello Jugnu Silai Ghar, I have a question: '
  },
  hi: {
    other: 'English', wds: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'], wdl: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
    mon: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्तूबर', 'नवंबर', 'दिसंबर'],
    g: { blouse: 'सादा ब्लाउज़', lining: 'अस्तर वाला ब्लाउज़', padded: 'पैडेड ब्लाउज़', suit: 'सलवार सूट', lehenga: 'लहंगा', shirt: 'शर्ट', pant: 'पैंट', kurta: 'कुर्ता पाजामा' },
    time: t => `${t < 720 ? 'सुबह' : t < 960 ? 'दोपहर' : 'शाम'} ${(t / 60 | 0) % 12 || 12}:${String(t % 60).padStart(2, '0')} बजे`, from: s => s + ' से',
    openTill: 'दुकान खुली है, रात 8:30 बजे तक', opens: w => `दुकान बंद है, ${w} 11 बजे खुलेगी`, tueShut: 'मंगलवार को बंद, कल सुबह 11 बजे खुलेगी', at: 'सुबह', tomorrow: 'कल सुबह', onDay: d => d + ' सुबह',
    less: n => 'एक कम: ' + n, more: n => 'एक और: ' + n, tip: 'आज', z: ['समय कम है', 'अर्जेंट', 'आराम से'], prev: 'एक दिन पहले', next: 'एक दिन बाद',
    inDays: n => n === 1 ? 'कल' : `${n} दिन बाद`, noDate: 'तारीख तय नहीं', noDateSub: 'जब तैयार हो जाए',
    come: 'नाप देने का आख़िरी दिन', hand: 'कपड़ा देने का आख़िरी दिन', today: 'आज', trial: 'ट्रायल', ready: (how, d) => how === 'slot' ? `तैयार, अगर ${d} नाप दें` : `तैयार, अगर ${d} कपड़ा दें`, on: d => d + ' को', from5: 'शाम 5 बजे से', price: 'सिलाई', half: 'डेढ़ गुना दाम',
    soonH: 'समय बहुत कम है', soonP: (d, u) => u ? `${d} या उसके बाद पहनना हो, तो अर्जेंट में हो सकता है।` : `${d} या उसके बाद पहनना हो, तो पक्का हो जाएगा।`, soonAsk: 'फिर भी पूछ लीजिए, साफ़ बता देंगे।',
    emptyH: 'अभी कुछ चुना नहीं', emptyP: 'ऊपर किसी कपड़े पर टैप कीजिए, दिन और दाम दिख जाएँगे।', bigH: 'कपड़े बहुत सारे हैं', bigP: 'इतने कपड़ों के लिए पहले हमसे पूछ लीजिए।',
    urgentP: 'WhatsApp पर हमारी हाँ के बाद ही पक्का।',
    go: { slot: 'नाप का समय चुनिए', other: 'कपड़ा देने का दिन चुनिए', urgent: 'अर्जेंट के लिए पूछिए', soon: 'फिर भी पूछिए', empty: 'पहले कपड़ा चुनिए' }, fixed: 'तारीख तय है', nofix: 'तारीख तय नहीं',
    season: 'शादी का सीज़न है, हर काम में दुगना समय लगता है। जल्दी आइए।', quiet: 'गिनती दुकान के दिनों की है। मंगलवार को दुकान बंद रहती है।',
    mT: { slot: 'नाप कब देंगे?', other: 'कपड़ा कब देंगे?', soon: 'फिर भी पूछ लीजिए', empty: 'पहले बताइए क्या सिलवाना है' },
    how: { slot: 'नाप दुकान पर देना है', book: 'मेरा नाप आपकी कॉपी में है', piece: 'सही फ़िटिंग का कपड़ा साथ रहेगा' }, howL: { slot: 'एक समय में तीन लोगों तक का नाप हो जाता है। लेडीज़ का नाप महिला लेती हैं, परदे के पीछे।', book: 'तब समय लेने की ज़रूरत नहीं। सुबह 11 से रात 8 बजे के बीच कपड़ा दे जाइए।', piece: 'तब समय लेने की ज़रूरत नहीं। सुबह 11 से रात 8 बजे के बीच कपड़ा दे जाइए।' },
    day: 'दिन', am: 'दोपहर तक', pm: 'शाम', slotNote: 'जिनका समय तय है, उनका नाप पहले। WhatsApp पर हम पक्का कर देंगे।', sent: 'यह एक नमूना है, कुछ भेजा नहीं गया। असली वेबसाइट पर अब WhatsApp खुलता और यह मैसेज लिखा हुआ मिलता।', copied: 'कॉपी हो गया।', notCopied: 'मैसेज को चुनकर ख़ुद कॉपी कर लीजिए।',
    hello: 'नमस्ते जुगनू सिलाई घर,', want: 'यह सिलवाना है:', wear: d => `${d} को पहनना है।`, noWear: 'कोई तारीख तय नहीं है।',
    mSlot: (d, t) => `नाप के लिए ${d}, ${t} का समय ठीक रहेगा?`, mDay: d => `नाप के लिए ${d} को आना है। कौन सा समय ठीक रहेगा?`, mBook: 'मेरा नाप आपकी कॉपी में है।', mPiece: 'नाप के लिए सही फ़िटिंग का एक कपड़ा साथ रहेगा।', mHand: d => `कपड़ा ${d} को देना है।`,
    mSays: (t, r, p) => `वेबसाइट के हिसाब से: ${t ? `ट्रायल ${t}। ` : ''}कपड़े ${r} को शाम 5 बजे से तैयार। सिलाई ${p}।`, mUrgent: (r, p) => `अर्जेंट है, ${r} को शाम 5 बजे तक चाहिए। डेढ़ गुना दाम, ${p}। हो जाएगा?`, mSoon: 'वेबसाइट कहती है कि समय कम है। फिर भी कुछ हो सकता है क्या?', mBig: 'वेबसाइट कहती है कि इतने कपड़ों के लिए पहले पूछ लें। कब तक हो जाएगा?', mName: n => 'नाम: ' + n,
    mSlip: (n, d, w) => `नमस्ते जुगनू सिलाई घर, ${n ? `पर्ची नंबर ${n}। ` : ''}पर्ची पर ${d} लिखा है। कपड़े तैयार हैं क्या? ${w} लेने आना है।`,
    no: 'पर्ची नंबर', like: 'जैसे 214', notYet: n => n === 1 ? 'अभी नहीं, बस एक दिन और।' : `अभी नहीं, ${n} दिन बाकी हैं।`, notYetP: d => `फ़ोन करने की ज़रूरत नहीं। ${d} को शाम 5 बजे के बाद पर्ची लेकर आइए।`, tod: 'आज, शाम 5 बजे से।', todP: 'पर्ची साथ लाइए। दुकान रात 8:30 बजे तक खुली है।', past: 'तैयार होना चाहिए।', pastP: 'यह मैसेज भेज दीजिए। कैंची रखते ही एक शब्द में जवाब मिल जाएगा।', tue: 'मंगलवार को दुकान बंद रहती है।', tueP: 'पर्ची पर तारीख एक बार फिर देख लीजिए।', dayWas: 'पर्ची पर लिखा दिन', ago: n => n === 0 ? 'आज' : n === 1 ? 'कल था' : `${n} दिन पहले`,
    ladies: 'लेडीज़', gents: 'जेंट्स', add: 'जोड़ें', on1: n => `ऑर्डर में ${n}`, note: { lehenga: 'ब्लाउज़ का दाम अलग' }, m: 'मीटर', bl: 'ब्लाउज़', wide: { 44: 'चौड़ाई 44 इंच', 58: 'चौड़ाई 58 इंच' }, parts: { suit: ['कमीज़ 2.5', 'सलवार 2.5'], lehenga: ['लहंगा 4.5', 'ब्लाउज़ 1'] },
    closed: 'बंद', hrs: 'सुबह 11 से रात 8:30', close: 'बंद करें', callH: 'अब 98xxx xxx10 पर फ़ोन लगता', callP: 'यह नमूना है, फ़ोन किसी को नहीं जाता। दुकान सुबह 11 से रात 8:30 बजे तक खुली रहती है, मंगलवार को बंद।', callQ: 'सिलने दिए कपड़ों के बारे में पूछना है? पर्ची पर लिखे दिन से यहीं पता चल जाएगा।', waH: 'अब WhatsApp खुलता', waP: 'इस मैसेज के साथ:', mapH: 'अब नक्शा खुलता', mapP: 'गली नं. 3, पुरानी बगिया, लखनऊ, मिठाई की दुकान के ऊपर, पहली मंज़िल। यह नमूना है, जगह काल्पनिक है।', ask: 'नमस्ते जुगनू सिलाई घर, एक सवाल है: '
  }
}

/* ---- state ---- */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const EN = {}; $$('[data-t]').forEach(e => { EN[e.dataset.t] = e.textContent }); $$('[data-t-alt]').forEach(e => { EN[e.dataset.tAlt] = e.alt }); $$('[data-t-label]').forEach(e => { EN[e.dataset.tLabel] = e.getAttribute('aria-label') })
const fake = new URLSearchParams(location.search).get('now')
function clock () {
  if (fake && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(fake)) return { today: fake.slice(0, 10), min: +fake.slice(11, 13) * 60 + +fake.slice(14, 16) }
  const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(x => { p[x.type] = x.value })
  return { today: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute }
}
let { today, min } = clock(), lang = 'en', W = SAY.en
try { if (localStorage.getItem('jugnu-lang') === 'hi') lang = 'hi' } catch {}
if (/^#hi\b/.test(location.hash)) lang = 'hi'
const st = { items: { lining: 1 }, wear: 30, fixed: true, how: 'slot', day: null, slot: null, name: '', due: 3, no: '', own: false } // own: the visitor has chosen something himself
while (wd(plus(today, st.wear)) !== 6) st.wear++ // a Saturday, about a month ahead
while (!shopDay(plus(today, st.due))) st.due++

const long = d => `${W.wdl[wd(d)]}, ${+d.slice(8)} ${W.mon[+d.slice(5, 7) - 1]}`
const short = d => `${W.wds[wd(d)]}, ${+d.slice(8)} ${lang === 'hi' ? W.mon[+d.slice(5, 7) - 1] : W.mon[+d.slice(5, 7) - 1].slice(0, 3)}`
const money = p => p.from ? W.from(rs(p.sum)) : rs(p.sum)
const still = matchMedia('(prefers-reduced-motion: reduce)')

/* ---- the tape: slides sideways, one inch is one day ---- */
function Tape (el, from, to, get, set) {
  let w = 0, mute = false, drag = null
  const go = (i, smooth) => { w = el.querySelector('.d').offsetWidth; el.scrollTo({ left: (i - from) * w, behavior: smooth && !still.matches ? 'smooth' : 'instant' }) }
  const t = {
    draw () {
      let h = `<div class="in"><span class="tip"><b>${from === 1 ? W.tip : ''}</b></span>`
      for (let i = from; i <= to; i++) { const d = plus(today, i); h += `<span class="d${i === 0 ? ' now' : ''}${wd(d) === SHUT ? ' tue' : ''}" data-i="${i}">${d.slice(8) === '01' || i === from ? `<em>${W.mon[+d.slice(5, 7) - 1]}</em>` : ''}<b>${i === 0 ? W.today : W.wds[wd(d)]}</b><i>${+d.slice(8)}</i></span>` }
      el.innerHTML = h + '<span class="lab"></span></div>'; w = el.querySelector('.d').offsetWidth
      mute = true; go(get()); requestAnimationFrame(() => { mute = false })
    },
    go, say (text) { const o = el.querySelector('.sel'), c = el.querySelector(`[data-i="${get()}"]`); if (o !== c) { if (o) o.classList.remove('sel'); c.classList.add('sel') } el.setAttribute('aria-valuemin', from); el.setAttribute('aria-valuemax', to); el.setAttribute('aria-valuenow', get()); el.setAttribute('aria-valuetext', text) },
    colour (z) { // z(i) gives 0 too soon, 1 urgent, 2 in time
      const run = []; el.querySelectorAll('.d').forEach(c => { const k = z(+c.dataset.i); c.classList.remove('z0', 'z1', 'z2'); c.classList.add('z' + k); const l = run[run.length - 1]; if (l && l[0] === k) l[1]++; else run.push([k, 1]) })
      el.querySelector('.lab').innerHTML = run.map(([k, n], j) => `<span class="l${k}${!j && n > 3 ? ' far' : ''}" style="--n:${n}"><b>${W.z[k]}</b></span>`).join('')
    }
  }
  const pick = i => { i = Math.max(from, Math.min(to, i)); if (i !== get()) set(i) }
  el.addEventListener('scroll', () => { if (!mute && w) pick(from + Math.round(el.scrollLeft / w)) }, { passive: true })
  el.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 }[e.key]; const i = e.key === 'Home' ? from : e.key === 'End' ? to : s ? get() + s : null; if (i === null) return; e.preventDefault(); const j = Math.max(from, Math.min(to, i)); pick(j); go(j) })
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { drag = { x: e.clientX, l: el.scrollLeft, far: 0 } } })
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; drag.far = Math.max(drag.far, Math.abs(dx)); if (drag.far > 5) { el.classList.add('held'); el.scrollLeft = drag.l - dx } })
  addEventListener('pointerup', () => { if (!drag) return; const f = drag.far; drag = null; if (f > 5) { go(get(), true); setTimeout(() => el.classList.remove('held'), 350); el.dataset.skip = '1'; setTimeout(() => { delete el.dataset.skip }, 0) } })
  el.addEventListener('click', e => { const c = e.target.closest('.d'); if (c && !el.dataset.skip) go(+c.dataset.i, true) })
  addEventListener('resize', () => { mute = true; go(get()); requestAnimationFrame(() => { mute = false }) })
  return t
}
const tape = Tape($('#tape'), 1, INCHES, () => st.wear, i => { st.wear = i; st.fixed = st.own = true; order() })
const tape2 = Tape($('#tape2'), -BACK, INCHES, () => st.due, i => { st.due = i; collect() })

/* ---- the garments ---- */
const SIZE = { suit: [480, 616], lehenga: [480, 492], shirt: [480, 492], pant: [480, 492], kurta: [480, 624] }, high = k => (SIZE[k] || [480, 412])[1], size = k => `width="480" height="${high(k)}"`, nth = k => Object.keys(G).indexOf(k) // img/chalk.webp and img/cloth.webp hold all eight in the order of G
const chalk = k => `<svg class="ch" viewBox="0 0 480 ${high(k)}" aria-hidden="true"><svg width="480" height="${high(k)}" viewBox="${nth(k) * 480} 0 480 ${high(k)}"><image href="img/chalk.webp" width="3840" height="624"/></svg></svg>`
function rail () {
  $('#rail').innerHTML = RAIL.map(k => `<div class="it" data-k="${k}"><button class="pic" type="button"><span class="art">${chalk(k)}<img class="cl" src="img/${k}.webp" alt="" ${size(k)}></span><span class="nm">${W.g[k]}</span></button><span class="pr">${G[k].from ? W.from(rs(G[k].price)) : rs(G[k].price)}</span><span class="cnt"><button type="button" data-d="-1" aria-label="${W.less(W.g[k])}">−</button><output></output><button type="button" data-d="1" aria-label="${W.more(W.g[k])}">+</button></span></div>`).join('')
}
function add (k, d) { st.own = true; st.items[k] = Math.max(0, Math.min(9, (st.items[k] || 0) + d)); order() }
$('#rail').addEventListener('click', e => { const b = e.target.closest('button'), it = e.target.closest('.it'); if (!b) return; add(it.dataset.k, b.dataset.d ? +b.dataset.d : 1); if (!st.items[it.dataset.k] && b.dataset.d) it.querySelector('.pic').focus() })

/* ---- the answer on the slip ---- */
let P = null, kind = ''
const measured = () => st.how === 'slot'
const row = (a, b, c = '') => `<div class="r ${c}"><dt>${a}</dt><dd>${b}</dd></div>`
function order () {
  const n = count(st.items), wear = st.fixed ? plus(today, st.wear) : null
  $$('#rail .it').forEach(e => { const c = st.items[e.dataset.k] || 0; e.classList.toggle('on', c > 0); e.querySelector('.pic').setAttribute('aria-pressed', c > 0); e.querySelector('output').textContent = c })
  P = null; kind = 'empty'; let far = false
  if (n) {
    const z = zones({ today, min, items: st.items, measured: measured() }); far = z.fineFrom > plus(today, INCHES)
    tape.colour(i => { const d = plus(today, i); return d >= z.fineFrom ? 2 : z.urgentFrom && d >= z.urgentFrom ? 1 : 0 })
    P = plan({ today, min, wear, items: st.items, day: st.day, measured: measured() }); P.z = z; st.day = P.day || null
    kind = P.way === 'too soon' ? (far ? 'big' : 'soon') : P.way
  } else tape.colour(() => 2)
  if (st.slot && !(P && P.day && slotsOn(P.day, today, min).includes(st.slot))) st.slot = null
  slipHead(wear); slipBody(); step2(); onOrder()
  tape.say(wear ? long(wear) + (P ? ', ' + W.z[kind === 'fine' ? 2 : kind === 'urgent' ? 1 : 0] : '') : W.noDate)
}
$('#slip').innerHTML = '<div class="sh"><button type="button" class="pv" data-s="-1">‹</button><p><b class="dt"></b><span class="dn"></span></p><button type="button" class="nx" data-s="1">›</button></div><div class="sb"></div>'
$('#slip').addEventListener('click', e => { const s = e.target.closest('[data-s]'); if (!s) return; const i = Math.max(1, Math.min(INCHES, st.wear + +s.dataset.s)); st.wear = i; st.fixed = st.own = true; order(); tape.go(i) })
function slipHead (wear) {
  $('#slip .dt').textContent = wear ? long(wear) : W.noDate; $('#slip .dn').textContent = wear ? W.inDays(st.wear) : W.noDateSub
  $('#slip .pv').setAttribute('aria-label', W.prev); $('#slip .nx').setAttribute('aria-label', W.next); $('#slip').classList.toggle('open', !wear); $('.tapebox').classList.toggle('off', !wear)
}
function slipBody () {
  let h = ''
  if (kind === 'empty') h = `<h2>${W.emptyH}</h2><p>${W.emptyP}</p>`
  else if (kind === 'big') h = `<h2>${W.bigH}</h2><p>${W.bigP}</p>`
  else if (kind === 'soon') h = `<h2>${W.soonH}</h2><p>${W.soonP(long(P.z.urgentFrom || P.z.fineFrom), !!P.z.urgentFrom)}</p><p>${W.soonAsk}</p>`
  else {
    const d = P.day === today ? W.today : W.on(short(P.day))
    h = '<dl>' + (P.comeBy ? row(measured() ? W.come : W.hand, short(P.comeBy), 'main') : '') + (P.trial ? row(W.trial, short(P.trial)) : '') + row(W.ready(st.how, d), `${short(P.ready)}<small>${W.from5}</small>`) + row(W.price, `${money(P)}${kind === 'urgent' ? `<small>${W.half}</small>` : ''}`) + '</dl>' + (kind === 'urgent' ? `<p class="yes">${W.urgentP}</p>` : '')
  }
  $('#slip .sb').innerHTML = h
  const go = $('#go'); go.textContent = W.go[kind === 'fine' || kind === 'no date' ? (measured() ? 'slot' : 'other') : kind === 'big' ? 'soon' : kind]; go.disabled = kind === 'empty'
  $('#nodate').textContent = st.fixed ? W.nofix : W.fixed; $('#hint').textContent = busy(plus(today, 7)) ? W.season : W.quiet
}
$('#nodate').addEventListener('click', () => { st.fixed = !st.fixed; st.own = true; order() })
$('#go').addEventListener('click', () => { $('#measure').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' }) })

/* ---- measuring time and message ---- */
let msgOrder = ''
const fill = (e, h) => { if (e.was !== h) { e.was = h; e.innerHTML = h } } // unchanged parts stay, so that nobody loses his place when the minute changes
function step2 () {
  const ask = kind === 'soon' || kind === 'big', none = kind === 'empty'
  $('#mTitle').textContent = none ? W.mT.empty : ask ? W.mT.soon : measured() ? W.mT.slot : W.mT.other
  $('#measure').classList.toggle('none', none); $('.mleft').hidden = none || ask; $('.mright').hidden = none
  if (!none && !ask) {
    fill($('#how'), Object.keys(W.how).map(k => `<button type="button" role="radio" aria-checked="${st.how === k}" tabindex="${st.how === k ? 0 : -1}" data-how="${k}"><i></i>${W.how[k]}</button>`).join(''))
    const days = []; for (let d = P.first; days.length < 12 && (!P.comeBy || d <= P.comeBy); d = shift(d, 1)) days.push(d)
    let h = `<p class="note">${W.howL[st.how]}</p><div class="days" role="group" aria-label="${W.day}">` + days.map(d => `<button type="button" data-day="${d}" aria-pressed="${d === P.day}"><span>${d === today ? W.today : W.wds[wd(d)]}</span><b>${+d.slice(8)}</b><span>${W.mon[+d.slice(5, 7) - 1].slice(0, lang === 'hi' ? 9 : 3)}</span></button>`).join('') + '</div>'
    if (measured()) {
      const s = slotsOn(P.day, today, min), g = (t, a) => a.length ? `<h3>${t}</h3><div class="slots">${a.map(x => `<button type="button" data-slot="${x}" aria-pressed="${x === st.slot}">${lang === 'hi' ? W.time(x).split(' ')[1] : W.time(x)}</button>`).join('')}</div>` : ''
      h += g(W.am, s.filter(x => x < 840)) + g(W.pm, s.filter(x => x > 840)) + `<p class="note">${W.slotNote}</p>`
    }
    const keep = $('#when .days'), x = keep ? keep.scrollLeft : 0; fill($('#when'), h); $('#when .days').scrollLeft = x
  }
  message()
}
function message () {
  if (!P) { msgOrder = ''; $('#msg').textContent = ''; return }
  const L = [W.hello, W.want, ...list(st.items).map(k => `${W.g[k]} × ${st.items[k]}`), '', st.fixed ? W.wear(long(plus(today, st.wear))) : W.noWear]
  if (kind === 'soon') L.push(W.mSoon)
  else if (kind === 'big') L.push(W.mBig)
  else {
    if (measured()) L.push(st.slot ? W.mSlot(long(P.day), W.time(st.slot)) : W.mDay(long(P.day)))
    else L.push(st.how === 'book' ? W.mBook : W.mPiece, W.mHand(long(P.day)))
    L.push(kind === 'urgent' ? W.mUrgent(long(P.ready), money(P)) : W.mSays(P.trial && long(P.trial), long(P.ready), money(P)))
  }
  const name = st.name.replace(/\s+/g, ' ').trim(); if (name) L.push('', W.mName(name))
  const text = L.join('\n'); if (text !== msgOrder) { msgOrder = text; $('#msg').textContent = text; $('#doneOrder').textContent = '' }
}
$('#measure').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return
  st.own = true
  if (b.dataset.how) { st.how = b.dataset.how; order(); $(`[data-how=${st.how}]`).focus() } else if (b.dataset.day) { st.day = b.dataset.day; order(); $(`[data-day="${st.day}"]`).focus() } else if (b.dataset.slot) { st.slot = +b.dataset.slot === st.slot ? null : +b.dataset.slot; const s = b.dataset.slot; order(); $(`[data-slot="${s}"]`).focus() }
})
$('#how').addEventListener('keydown', e => { const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); const k = Object.keys(W.how); st.how = k[(k.indexOf(st.how) + s + 3) % 3]; order(); $(`[data-how=${st.how}]`).focus() })
$('#name').addEventListener('input', e => { st.name = e.target.value; st.own = true; message() })
addEventListener('pageshow', () => { const v = $('#name').value; if (v !== st.name) { st.name = v; message() } }) // the browser may bring back a typed name after a reload

/* ---- is it ready? ---- */
let msgSlip = ''
$('#slip2').innerHTML = '<label class="no"><span></span><input id="no" type="text" inputmode="numeric" maxlength="6" autocomplete="off"></label><div class="due"></div><div class="ans" aria-live="polite"></div><div class="say"><p class="msg"></p><div class="acts"><button class="wa" type="button" data-send="slip"></button><button class="cp" type="button" data-copy="slip"></button></div><p class="done" id="doneSlip" role="status"></p></div><i class="snip" style="--k:3"></i>'
function collect () {
  const due = plus(today, st.due), q = $('#slip2'), n = -st.due
  let h, p, ask = false
  if (!shopDay(due)) { h = W.tue; p = W.tueP } else if (due > today) { h = W.notYet(st.due); p = W.notYetP(long(due)) } else if (due === today && min < 1020) { h = W.tod; p = W.todP } else { h = W.past; p = W.pastP; ask = true }
  q.querySelector('.no span').textContent = W.no; $('#no').placeholder = W.like; q.querySelector('.due').innerHTML = `<span>${W.dayWas}</span><b>${long(due)}</b><small>${n >= 0 ? W.ago(n) : W.inDays(-n)}</small>`
  const a = `<h3>${h.replace(/\d+/, '<b>$&</b>')}</h3><p>${p}</p>`; if (q.dataset.a !== a) { q.dataset.a = a; q.querySelector('.ans').innerHTML = a }
  q.querySelector('.say').hidden = !ask; q.querySelector('.wa').textContent = lang === 'hi' ? HI.send : EN.send; q.querySelector('.cp').textContent = lang === 'hi' ? HI.copy : EN.copy
  const nowOk = shopDay(today) && min < CLOSE - 30, next = nowOk ? today : shift(today, 1)
  const text = W.mSlip(st.no, long(due), nowOk ? (lang === 'hi' ? 'आज ही' : 'today') : W.on(long(next))); if (text !== msgSlip) { msgSlip = text; q.querySelector('.msg').textContent = text; $('#doneSlip').textContent = '' }
  tape2.say(long(due) + ', ' + h)
}
$('#no').addEventListener('input', e => { e.target.value = st.no = e.target.value.replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966).replace(/\D/g, ''); collect() })

/* ---- prices on hangers, cloth strips, hours ---- */
function hangers () {
  $('#hangers').innerHTML = [['ladies', ['blouse', 'lining', 'padded', 'suit', 'lehenga']], ['gents', ['shirt', 'pant', 'kurta']]].map(([g, ks]) => `<div class="group ${g}"><h3>${W[g]}</h3><div class="hung">${ks.map(k => `<button type="button" class="h" data-add="${k}"><i class="hook"></i><img src="img/${k}.webp" alt="" ${size(k)} loading="lazy"><span class="nm">${W.g[k]}</span><b>${G[k].from ? W.from(rs(G[k].price)) : rs(G[k].price)}</b>${W.note[k] ? `<small>${W.note[k]}</small>` : ''}<span class="ad"></span></button>`).join('')}</div></div>`).join('')
}
function onOrder () { $$('#hangers [data-add]').forEach(b => { const n = st.items[b.dataset.add], a = b.querySelector('.ad'); a.classList.toggle('has', n > 0); a.textContent = n ? W.on1(n) : '+ ' + W.add }) }
$('#hangers').addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (!b) return; const k = b.dataset.add; add(k, 1); $(`[data-add=${k}]`).focus({ preventScroll: true }) })
const STRIPS = [[44, [['blouse', [1]]]], [44, [['suit', [2.5, 2.5]]]], [44, [['kurta', [5]]]], [44, [['lehenga', [4.5, 1]]]], [58, [['shirt', [1.6]], ['pant', [1.3]]]]]
const pinked = (n => { let p = []; for (let i = 0; i <= n * 2; i++) p.push(`${i % 2 ? 'var(--z)' : '0px'} ${(i / n * 50).toFixed(2)}%`); for (let i = n * 2; i >= 0; i--) p.push(`${i % 2 ? 'calc(100% - var(--z))' : '100%'} ${(i / n * 50).toFixed(2)}%`); return `polygon(${p.join(',')})` })(9)
function strips () {
  let last = 0
  $('#strips').innerHTML = STRIPS.map(([w, a]) => { const head = w !== last ? `<h3>${W.wide[w]}</h3>` : ''; last = w; return head + `<div class="lay" style="--w:${w}">` + a.map(([k, ms]) => `<div class="piece"><p><b>${k === 'blouse' ? W.bl : W.g[k]}</b> ${ms.length > 1 && k === 'lehenga' ? '4.5 + 1' : ms.reduce((x, y) => x + y)} ${W.m}</p><div class="cut">${ms.map((m, i) => `<i style="--m:${m};--k:${nth(k === 'lehenga' && i ? 'blouse' : k)};clip-path:${pinked}">${W.parts[k] ? `<span>${W.parts[k][i]}</span>` : ''}</i>`).join('')}</div></div>`).join('') + '</div>' }).join('')
}
function hours () { $('#hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<tr class="${d === wd(today) ? 'today' : ''}${d === SHUT ? ' shut' : ''}"${d === wd(today) ? ' aria-current="date"' : ''}><th scope="row">${W.wdl[d]}${d === wd(today) ? ` <span>${W.today}</span>` : ''}</th><td>${d === SHUT ? W.closed : W.hrs}</td></tr>`).join('') }

/* ---- open now ---- */
function state () {
  const open = shopDay(today) && min >= OPEN && min < CLOSE, next = shift(today, 1)
  $('#state').innerHTML = `<i class="lamp"></i><span>${open ? W.openTill : !shopDay(today) ? W.tueShut : W.opens(min < OPEN ? W.at : next === plus(today, 1) ? W.tomorrow : W.onDay(W.wdl[wd(next)]))}</span>`
  document.body.classList.toggle('lit', open)
}

/* ---- send, copy, dock ---- */
const sheet = $('#sheet')
function show (h, p, msg, ask) { $('#sheetIn').innerHTML = `<h2 id="sheetTitle">${h}</h2><p>${p}</p>${msg ? `<p class="msg">${esc(msg)}</p>` : ''}${ask ? `<p>${ask}</p><button type="button" class="big" id="toReady">${lang === 'hi' ? HI.nReady : EN.nReady}</button>` : ''}<button type="button" class="line" id="shut">${W.close}</button>`; if (!sheet.open) sheet.showModal(); $('#shut').addEventListener('click', () => sheet.close()); if (ask) $('#toReady').addEventListener('click', () => { sheet.close(); $('#ready').scrollIntoView(); $('#tape2').focus({ preventScroll: true }) }) }
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close() })
async function copy (text, out) {
  let ok = false
  try { await navigator.clipboard.writeText(text); ok = true } catch { const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy') } catch {} a.remove() }
  out.textContent = ok ? W.copied : W.notCopied
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return
  if (b.dataset.send) $(b.dataset.send === 'order' ? '#doneOrder' : '#doneSlip').textContent = W.sent
  else if (b.dataset.copy) copy(b.dataset.copy === 'order' ? msgOrder : msgSlip, $(b.dataset.copy === 'order' ? '#doneOrder' : '#doneSlip'))
  else if (b.dataset.act === 'call') show(W.callH, W.callP, '', W.callQ)
  else if (b.dataset.act === 'map') show(W.mapH, W.mapP)
  else if (b.dataset.act === 'wa') show(W.waH, W.waP, (st.own && msgOrder) || W.ask)
})

/* ---- a finger that pulls past the end of a sideways strip must not become the browser's "back" ---- */
let touch = null
document.addEventListener('touchstart', e => { const s = e.target.closest('.tape, .rail, .days'); touch = s && e.touches.length === 1 ? { s, x: e.touches[0].clientX, y: e.touches[0].clientY } : null }, { passive: true })
$$('.tape, .rail, #measure').forEach(el => el.addEventListener('touchmove', e => {
  if (!touch || !e.cancelable) return
  const dx = e.touches[0].clientX - touch.x, dy = e.touches[0].clientY - touch.y, s = touch.s
  if (Math.abs(dx) > Math.abs(dy) && ((dx > 0 && s.scrollLeft <= 1) || (dx < 0 && s.scrollLeft >= s.scrollWidth - s.clientWidth - 1))) e.preventDefault()
}, { passive: false }))

/* ---- language and start ---- */
function speak () {
  W = SAY[lang]; const T = lang === 'hi' ? HI : EN; document.documentElement.lang = lang
  $$('[data-t]').forEach(e => { e.textContent = T[e.dataset.t] }); $$('[data-t-alt]').forEach(e => { e.alt = T[e.dataset.tAlt] }); $$('[data-t-label]').forEach(e => e.setAttribute('aria-label', T[e.dataset.tLabel]))
  $$('[data-from]').forEach(e => { e.textContent = W.from(rs(+e.dataset.from)) })
  $('#lang').textContent = W.other; $('#lang').lang = lang === 'hi' ? 'en' : 'hi'
  rail(); hangers(); tape.draw(); tape2.draw(); order(); collect(); strips(); hours(); state()
}
$('#lang').addEventListener('click', () => { lang = lang === 'hi' ? 'en' : 'hi'; try { localStorage.setItem('jugnu-lang', lang) } catch {} speak() })
speak()
if (document.fonts) document.fonts.ready.then(() => { tape.go(st.wear); tape2.go(st.due) })
setInterval(() => { const n = clock(); if (n.today !== today) { const k = between(today, n.today); st.wear = Math.max(1, st.wear - k); st.due = Math.max(-BACK, st.due - k); today = n.today; // the chosen days stay the same days
    min = n.min; speak() } else if (n.min !== min) { min = n.min; state(); order(); collect() } }, 20000)
