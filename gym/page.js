'use strict'
/* Bhaarshala, an example by UNMADE.
   To change the timetable edit PLAN, to change the hours edit HOURS, Hindi words are in HI, words that the page makes itself in SAY.
   All times are Indian time, whatever the phone says. To see the page at another hour add ?now=2026-12-30T07:20 to the address. */

// day 0 is Sunday. kind: S strength, W women's hours, M mobility, B beginners. Then what is trained, start, minutes.
const PLAN = [
  [0, 'M', 'hips', '07:30', 45], [0, 'S', 'whole', '08:30', 60], [0, 'W', 'bars', '10:00', 45],
  [1, 'S', 'squat', '06:00', 60], [1, 'B', 'steps', '07:15', 45], [1, 'W', 'bars', '10:00', 60], [1, 'B', 'steps', '17:00', 45], [1, 'S', 'squat', '18:00', 60], [1, 'S', 'squat', '19:15', 60], [1, 'M', 'hips', '20:30', 45],
  [2, 'M', 'back', '06:00', 45], [2, 'S', 'press', '07:00', 60], [2, 'W', 'bars', '10:00', 60], [2, 'W', 'bars', '16:30', 60], [2, 'B', 'steps', '18:00', 45], [2, 'S', 'press', '19:00', 60], [2, 'M', 'back', '20:15', 45],
  [3, 'S', 'pull', '06:00', 60], [3, 'B', 'steps', '07:15', 45], [3, 'W', 'bars', '10:00', 60], [3, 'B', 'steps', '17:00', 45], [3, 'S', 'pull', '18:00', 60], [3, 'S', 'pull', '19:15', 60], [3, 'M', 'hips', '20:30', 45],
  [4, 'M', 'back', '06:00', 45], [4, 'S', 'squat', '07:00', 60], [4, 'W', 'bars', '10:00', 60], [4, 'W', 'bars', '16:30', 60], [4, 'B', 'steps', '18:00', 45], [4, 'S', 'squat', '19:00', 60], [4, 'M', 'back', '20:15', 45],
  [5, 'S', 'press', '06:00', 60], [5, 'B', 'steps', '07:15', 45], [5, 'W', 'bars', '10:00', 60], [5, 'B', 'steps', '17:00', 45], [5, 'S', 'press', '18:00', 60], [5, 'S', 'press', '19:15', 60], [5, 'M', 'hips', '20:30', 45],
  [6, 'S', 'whole', '06:30', 75], [6, 'M', 'back', '08:15', 45], [6, 'B', 'steps', '09:15', 45], [6, 'W', 'bars', '16:30', 60], [6, 'S', 'whole', '18:00', 75]
]
const WEEKDAY = [['05:45', '11:15'], ['16:15', '21:30']]
const HOURS = { 0: [['07:15', '11:00']], 1: WEEKDAY, 2: WEEKDAY, 3: WEEKDAY, 4: WEEKDAY, 5: WEEKDAY, 6: [['06:15', '11:15'], ['16:15', '20:00']] }
const KG = { S: 25, W: 20, M: 15, B: 10 }

const HI = {
  brand: 'भारशाला', nav: 'पेज के हिस्से', nWeek: 'टाइम-टेबल', nPrices: 'फ़ीस', nFirst: 'पहला दिन', nRules: 'नियम', nFind: 'पता',
  where: 'वेट ट्रेनिंग जिम, ढलाई गली, इंदौर', h1a: 'वज़न', h1b: 'उठाना सीखिए', lead: 'एक क्लास में सिर्फ़ आठ लोग और साथ में एक कोच। पहली क्लास मुफ़्त है।', cta: 'मुफ़्त ट्रायल क्लास बुक करें',
  altStack: 'दीवार से टिकी चार वेट प्लेटें: हरी 10 किलो, पीली 15 किलो, नीली 20 किलो और सबसे आगे लाल 25 किलो, जिस पर भारशाला लिखा है',
  hWeek: 'हफ़्ते की क्लासें', pWeek: 'हर रंग एक तरह की क्लास है। जो आज़मानी हो, उस पर टैप कीजिए। पहली बार मुफ़्त है।',
  lTime: 'दिन का समय', lKind: 'क्लास की क़िस्म', lDay: 'दिन', allday: 'पूरा दिन', am: 'सुबह', pm: 'शाम', kS: 'ताक़त', kW: 'सिर्फ़ महिलाएँ', kM: 'लचीलापन', kB: 'नए लोग',
  hFloor: 'कोच की नज़र आप पर रहती है, फ़ोन पर नहीं', pFloor1: 'यहाँ मशीनों की कतारें नहीं हैं। यहाँ बार, प्लेट, केटलबेल, बेंच और खुली जगह है। हर क्लास में कोच सबके पास बारी-बारी से जाता है और बताता है कि कैसे खड़े हों, कैसे पकड़ें और साँस कब लें।',
  pFloor2: 'वज़न तभी बढ़ता है जब पिछला वज़न सही ढंग से उठा हो। इसमें थोड़ा समय लगता है, और लगना भी चाहिए।', altCoach: 'कोच एक बुज़ुर्ग का हाथ सीधा करा रहा है, जो कंधे के पास केटलबेल पकड़े हुए हैं',
  hFirst: 'आपका पहला दिन', pFirst: 'उनके लिए, जिन्होंने कभी वज़न नहीं उठाया। उस दिन आपके हाथ में बस इतना होगा।', kg: 'किलो',
  s1h: 'आप दस मिनट पहले आते हैं', s1p: 'कोई भी स्पोर्ट्स शूज़, ढीले कपड़े, तौलिया और पानी की बोतल। कोच आपकी कमर, घुटनों और ब्लड प्रेशर के बारे में पूछता है और हॉल दिखाता है।',
  s2h: 'लकड़ी का डंडा', s2p: 'इससे आप पीठ सीधी रखकर झुकना और बैठना सीखते हैं। शुरुआत सब डंडे से करते हैं, ताक़तवर लोग भी।',
  s3h: 'केटलबेल', s3p: 'कसरत वही, बस अब हाथ में थोड़ा वज़न है। ठीक न लगे तो फिर से डंडा उठाइए।',
  s4h: 'हल्का बार, बिना प्लेट के', s4p: 'पाँच-पाँच बार, तीन दौर, बीच में आराम। कोच पूरे समय आपके पास खड़ा रहता है।',
  s5h: '45 मिनट में छुट्टी', s5p: 'आज कितना उठाया, यह कॉपी में लिखिए और घर जाइए। उस दिन कोई आपसे पैसे की बात नहीं करेगा।',
  altKettle: 'सफ़ेद दाढ़ी वाले एक मुस्कुराते आदमी के हाथों में केटलबेल है', altHang: 'खुले मैदान में पीले पाइपों पर लटककर कसरत करती एक महिला', ctaB: 'नए लोगों की क्लास मुफ़्त आज़माएँ',
  hPrices: 'फ़ीस', pPrices: 'बार पर एक प्लेट यानी एक महीना।', m1: '1 महीना', m3: '3 महीने', m12: '1 साल', m1n: 'यह देखने के लिए कि आपको जमता है या नहीं।', m3n: 'यानी ₹1,600 महीना। 10 दिन की छुट्टी ले सकते हैं।', m12n: 'यानी ₹1,300 महीना। 45 दिन की छुट्टी ले सकते हैं।',
  hIncl: 'हर फ़ीस में शामिल', i1: 'हफ़्ते की सारी क्लासें, जितनी बार चाहें', i2: 'हर क्लास में कोच', i3: 'अपना वज़न लिखने के लिए एक कॉपी', i4: 'क्लास के समय लॉकर, पीने का पानी, साफ़ चेंजिंग रूम',
  iNo: 'कोई जॉइनिंग फ़ीस नहीं। कुछ भी अपने-आप रिन्यू नहीं होता। कैश, UPI या कार्ड। पहले सात दिन में छोड़ दें तो पूरे पैसे वापस।',
  hRules: 'दीवार पर लिखे नियम', r1: 'प्लेट जहाँ से उठाई, वहीं वापस रखिए।', r2: 'बेंच पोंछ दीजिए। अगला आपका पड़ोसी ही है।', r3: 'हल्के वज़न पर यहाँ कोई नहीं हँसता।', r4: 'वीडियो बनाने से पहले पूछिए। पीछे और लोग भी हैं।', r5: 'फ़ोन पर बात बाहर, गली में।', r6: 'दर्द हो तो रुकिए और कोच को बताइए।',
  hAsk: 'लोग हमसे क्या पूछते हैं', q1: 'मेरी उम्र 52 है और मैंने कभी जिम में क़दम नहीं रखा। क्या यह मेरे लिए है?', a1: 'जी हाँ। हरी वाली क्लास में आइए, शुरुआत लकड़ी के डंडे से होगी। दिल की बीमारी या हाई ब्लड प्रेशर हो, या ऑपरेशन हुआ हो, तो पहले अपने डॉक्टर से पूछिए और फिर हमें बताइए।',
  q2: 'क्या यहाँ मेरा वज़न कम होगा?', a2: 'इसका वादा हम नहीं कर सकते। हम वज़न सही ढंग से उठाना सिखाते हैं। खाना और नींद भी कम से कम उतने ही ज़रूरी हैं।',
  q3: 'महिलाओं का समय कैसे चलता है?', a3: 'उस समय हॉल में सिर्फ़ महिलाएँ होती हैं और कोच भी महिला होती है। कोई पुरुष अंदर नहीं आता, हमारा स्टाफ़ भी नहीं।',
  q4: 'क्या प्रोटीन पाउडर लेना पड़ेगा?', a4: 'हमसे तो नहीं। हम बेचते ही नहीं, और यहाँ कोई आपको मनाएगा भी नहीं।', q5: 'अगर मेरी क्लास छूट जाए?', a5: 'उसी हफ़्ते किसी और क्लास में आ जाइए। बस एक मैसेज कर दीजिए, क्योंकि हर क्लास में आठ ही जगहें हैं।',
  hFind: 'यहाँ आइए', addr: 'शेड 3, ढलाई गली, इंदौर', wayp: 'पुराने ढलाई कारख़ाने के गेट के पीछे, बाएँ हाथ का तीसरा शेड। दरवाज़े पर लाल प्लेट लगी है। स्कूटर और साइकिल अहाते में खड़ी कर सकते हैं; कार के लिए गली सँकरी है।',
  lMap: 'रास्ते का नक़्शा: मुख्य सड़क से चाय की दुकान के बगल से ढलाई गली, कारख़ाने का गेट और फिर शेड 3', mRoad: 'मुख्य सड़क', mTea: 'चाय की दुकान', mLane: 'ढलाई गली', mGate: 'कारख़ाने का गेट', mShed: 'शेड 3', dir: 'रास्ता खोलें',
  hHours: 'शटर कब खुला रहता है', altBaat: 'धूप में पत्थर पर रखे लोहे के तीन पुराने बाट', hName: 'भार यानी वज़न। शाला यानी सीखने की जगह।', pName: 'जैसे पाठशाला। यहाँ आप सीखने आते हैं, और जितना समय चाहिए उतना लीजिए।',
  title: 'भारशाला वेट ट्रेनिंग जिम', made: 'यह UNMADE का बनाया नमूना है। जगह, दाम और लोग काल्पनिक हैं।', photos: 'तस्वीरें: StockSnap, Nappy और WordPress Photo Directory, CC0', lDock: 'संपर्क', call: 'फ़ोन', way: 'रास्ता'
}

const SAY = {
  en: {
    dayS: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], day: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    mon: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], today: 'Today', tomorrow: 'Tomorrow',
    S: 'Strength', W: 'Women’s hours', M: 'Mobility', B: 'Beginners', cls: { S: 'Strength class', W: 'Women’s hours', M: 'Mobility class', B: 'Beginners’ class' }, squat: 'Squat day', press: 'Press day', pull: 'Deadlift day', whole: 'Whole body', hips: 'Hips and legs', back: 'Back and shoulders', bars: 'Bars and kettlebells', steps: 'First steps',
    open: t => `<b class="yes">Open now,</b> closes at ${t}`, shut: w => `<b class="no">Closed now,</b> opens ${w}`, atToday: t => `at ${t}`, atTomorrow: t => `tomorrow at ${t}`, atDay: (d, t) => `${d} at ${t}`,
    nowIs: (n, t) => `On now: ${n}, until ${t}`, nextIs: (n, w) => `Next: ${n}, ${w}`,
    on: 'On now', next: 'Next', over: 'Over', mine: 'Your trial', am: 'Morning', pm: 'Evening', closedPm: 'Closed on Sunday evening', min1: 'min',
    count: (d, n) => `${d}: ${n === 1 ? '1 class' : n + ' classes'}`, countAll: n => `${n === 1 ? '1 class' : n + ' classes'} in seven days`, none: d => `${d}: nothing of this kind.`, go: d => `Go to ${d.replace(/^To/, 'to')}`, clear: 'Show all classes',
    trial: 'Your free trial class', whenQ: 'When?', nextWeek: 'It is too late for today’s class, so this is the one next week.', gone: 'That class has just started. Please choose another time.', other: 'Another kind of class? See the timetable', women: 'Only women are in the hall, and the coach is a woman.',
    name: 'Your name', nameNone: 'Please write your name so that we know who is coming.', nameBad: 'Please write your name in letters, without numbers or signs.', been: 'Have you lifted weights before?', beenA: ['Never', 'A little', 'Regularly'],
    care: 'Anything we should know? Back, knees, blood pressure', careOpt: 'You can leave this empty.', make: 'Make my message', ready: 'Your message is ready', copy: 'Copy the message', copied: 'Copied', marked: 'The text is marked. Hold it and choose copy.', change: 'Change something',
    wouldWa: 'This would open WhatsApp with your message. This is an example, so nothing is sent.', close: 'Close',
    callT: 'This would call the gym', callP: '98xxx xxx10. This is an example, so no phone rings.', mapT: 'This would open the way in Google Maps', mapP: 'Shed 3, Dhalai Gali, Indore. The place is invented, so there is no pin on a map.', waT: 'This would open WhatsApp', closed: 'closed',
    hello: 'Hello Bhaarshala, I would like to come to a free trial class.', mClass: 'Class', mDay: 'Day', mName: 'Name', mBeen: 'Lifted before', mCare: 'Please note', ask: 'Hello Bhaarshala, I have a question about your classes.',
    time: m => `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'am' : 'pm'}`
  },
  hi: {
    dayS: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'], day: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
    mon: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'], today: 'आज', tomorrow: 'कल',
    S: 'ताक़त', W: 'सिर्फ़ महिलाएँ', M: 'लचीलापन', B: 'नए लोग', cls: { S: 'ताक़त की क्लास', W: 'महिलाओं की क्लास', M: 'लचीलेपन की क्लास', B: 'नए लोगों की क्लास' }, squat: 'स्क्वॉट', press: 'प्रेस', pull: 'डेडलिफ़्ट', whole: 'पूरा शरीर', hips: 'कूल्हे और पैर', back: 'पीठ और कंधे', bars: 'बार और केटलबेल', steps: 'पहला क़दम',
    open: t => `<b class="yes">अभी खुला है,</b> ${t} बजे तक`, shut: w => `<b class="no">अभी बंद है,</b> ${w} बजे खुलेगा`, atToday: t => `${t}`, atTomorrow: t => `कल ${t}`, atDay: (d, t) => `${d} ${t}`,
    nowIs: (n, t) => `अभी: ${n}, ${t} बजे तक`, nextIs: (n, w) => `अगली: ${n}, ${w} बजे`,
    on: 'चल रही है', next: 'अगली', over: 'हो गई', mine: 'आपकी ट्रायल', am: 'सुबह', pm: 'शाम', closedPm: 'रविवार की शाम को बंद', min1: 'मिनट',
    count: (d, n) => `${d}: ${n} ${n === 1 ? 'क्लास' : 'क्लासें'}`, countAll: n => `सात दिन में ${n} ${n === 1 ? 'क्लास' : 'क्लासें'}`, none: d => `${d}: ऐसी कोई क्लास नहीं है।`, go: d => `${d} देखें`, clear: 'सारी क्लासें दिखाएँ',
    trial: 'आपकी मुफ़्त ट्रायल क्लास', whenQ: 'कब आएँगे?', nextWeek: 'आज वाली क्लास के लिए देर हो चुकी है, इसलिए यह अगले हफ़्ते की है।', gone: 'वह क्लास अभी-अभी शुरू हो गई। कोई और समय चुनिए।', other: 'कोई और क्लास चाहिए? टाइम-टेबल देखें', women: 'हॉल में सिर्फ़ महिलाएँ होंगी और कोच भी महिला होगी।',
    name: 'आपका नाम', nameNone: 'अपना नाम लिखिए, ताकि हमें पता रहे कि कौन आ रहा है।', nameBad: 'नाम अक्षरों में लिखिए, बिना नंबर या निशान के।', been: 'क्या पहले कभी वज़न उठाया है?', beenA: ['कभी नहीं', 'थोड़ा-बहुत', 'हाँ, बराबर'],
    care: 'कोई तकलीफ़ जो हमें पता हो? कमर, घुटने, ब्लड प्रेशर', careOpt: 'चाहें तो ख़ाली छोड़ दें।', make: 'मैसेज तैयार करें', ready: 'आपका मैसेज तैयार है', copy: 'मैसेज कॉपी करें', copied: 'कॉपी हो गया', marked: 'पूरा मैसेज चुन लिया गया है। उसे दबाकर रखिए और कॉपी चुनिए।', change: 'कुछ बदलना है',
    wouldWa: 'यहाँ से आपका मैसेज WhatsApp में खुलता। यह सिर्फ़ नमूना है, इसलिए कुछ भेजा नहीं जाएगा।', close: 'बंद करें',
    callT: 'यहाँ से जिम को फ़ोन लगता', callP: '98xxx xxx10. यह सिर्फ़ नमूना है, इसलिए कहीं घंटी नहीं बजेगी।', mapT: 'यहाँ से Google Maps में रास्ता खुलता', mapP: 'शेड 3, ढलाई गली, इंदौर। जगह काल्पनिक है, इसलिए नक़्शे पर नहीं मिलेगी।', waT: 'यहाँ से WhatsApp खुलता', closed: 'बंद',
    hello: 'नमस्ते भारशाला, मुझे एक मुफ़्त ट्रायल क्लास में आना है।', mClass: 'क्लास', mDay: 'दिन', mName: 'नाम', mBeen: 'पहले वज़न उठाया है', mCare: 'तकलीफ़', ask: 'नमस्ते भारशाला, मुझे आपकी क्लासों के बारे में कुछ पूछना है।',
    time: m => `${m < 720 ? 'सुबह' : m < 960 ? 'दोपहर' : m < 1170 ? 'शाम' : 'रात'} ${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')}`
  }
}

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const mins = t => +t.slice(0, 2) * 60 + +t.slice(3)
const EN = {}, TITLE = document.title
$$('[data-t]').forEach(e => { EN[e.dataset.t] = e.textContent })
$$('[data-t-label]').forEach(e => { EN[e.dataset.tLabel] = e.getAttribute('aria-label') })
$$('[data-t-alt]').forEach(e => { EN[e.dataset.tAlt] = e.alt })

let lang = 'en', part = 'all', kind = '', shown = 0, booked = null, message = '', form = null, opener = null, stateText = ''
try { if (localStorage.getItem('bhaarshala-lang') === 'hi') lang = 'hi' } catch (e) {}
const say = () => SAY[lang]

/* Indian time: a date object whose UTC fields hold the Indian clock */
const DAY = 864e5
const asked = new URLSearchParams(location.search).get('now')
const shift = asked && !isNaN(Date.parse(asked + ':00Z')) ? Date.parse(asked + ':00Z') - Date.now() : 330 * 6e4
function india() { const d = new Date(Date.now() + shift); return { d: d.getUTCDay(), m: d.getUTCHours() * 60 + d.getUTCMinutes(), t: d.getTime(), midnight: Math.floor(d.getTime() / DAY) * DAY } }

const slots = PLAN.map(([d, k, what, start, len], id) => ({ id, d, k, what, from: mins(start), to: mins(start) + len, len }))
const fits = s => (!kind || s.k === kind) && (part === 'all' || (part === 'am') === (s.from < 780))
const title = s => `${say().cls[s.k]} (${say()[s.what]})`
/* two times without saying morning or pm twice */
const range = (a, b) => { const w = say(), x = w.time(mins(a)), y = w.time(mins(b)), [p, q] = x.split(' '), [r, t] = y.split(' '); return lang === 'hi' ? (p === r ? `${x} – ${t}` : `${x} – ${y}`) : (q === t ? `${p} – ${y}` : `${x} – ${y}`) }
const dateOf = t => new Date(t)
const dateText = t => { const d = dateOf(t); return `${say().day[d.getUTCDay()]}, ${d.getUTCDate()} ${say().mon[d.getUTCMonth()]}` }
/* the coming times of a class: [{slot, midnight}] in order; for a booking (lead 10) not those that start within ten minutes */
function coming(test, n, lead = 10) {
  const now = india(), out = []
  for (let a = 0; a < 15 && out.length < n; a++) for (const s of slots.filter(s => s.d === (now.d + a) % 7).sort((x, y) => x.from - y.from)) if ((a > 0 || s.from > now.m + lead) && test(s) && out.length < n) out.push({ s, day: now.midnight + a * DAY, away: a })
  return out
}
function whenText(c) { const w = say(), t = w.time(c.s.from); return c.away === 0 ? t : c.away === 1 ? w.atTomorrow(t) : w.atDay(w.day[c.s.d], t) }

function drawState() {
  const w = say(), now = india(), here = HOURS[now.d].find(([a, b]) => now.m >= mins(a) && now.m < mins(b))
  let line
  if (here) line = w.open(w.time(mins(here[1])))
  else for (let a = 0; a < 8; a++) {
    const d = (now.d + a) % 7, h = HOURS[d].find(([x]) => a > 0 || mins(x) > now.m)
    if (h) { const t = w.time(mins(h[0])); line = w.shut(a === 0 ? w.atToday(t) : a === 1 ? w.atTomorrow(t) : w.atDay(w.day[d], t)); break }
  }
  const on = slots.find(s => s.d === now.d && now.m >= s.from && now.m < s.to), nx = coming(() => true, 1, 0)[0]
  const text = `<span>${line}</span><span>${on ? w.nowIs(w.cls[on.k], w.time(on.to)) : w.nextIs(w.cls[nx.s.k], whenText(nx))}</span>`
  if (text !== stateText) $('#state').innerHTML = stateText = text
  $('#hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<tr${d === now.d ? ' class="now"' : ''}><th scope="row">${w.day[d]}${d === now.d ? ` <em>${w.today}</em>` : ''}</th><td>${HOURS[d].map(h => `<span>${range(...h)}</span>`).join('')}</td></tr>`).join('')
}

function drawWeek() {
  const w = say(), now = india(), days = [...Array(7)].map((_, a) => ({ a, d: (now.d + a) % 7, date: new Date(now.midnight + a * DAY).getUTCDate() }))
  const nx = coming(() => true, 1, 0)[0]
  const of = x => slots.filter(s => s.d === x.d && fits(s)).sort((p, q) => p.from - q.from)
  $('#days').innerHTML = days.map(x => `<button type="button" data-day="${x.a}" aria-pressed="${x.a === shown}" aria-label="${x.a === 0 ? w.today + ', ' : ''}${w.day[x.d]} ${x.date}"><b>${x.a === 0 ? w.today : w.dayS[x.d]}</b><i>${x.date}</i><span>${of(x).map(s => `<u class="k${s.k}"></u>`).join('')}</span></button>`).join('')
  const nameOf = x => x.a === 0 ? w.today : x.a === 1 ? w.tomorrow : w.day[x.d]
  const mine = of(days[shown]), all = days.reduce((n, x) => n + of(x).length, 0)
  let text = `<span class="one">${w.count(nameOf(days[shown]), mine.length)}</span><span class="many">${w.countAll(all)}</span>`
  if (!mine.length) { const o = days.slice(shown + 1).concat(days.slice(0, shown)).find(x => of(x).length); text = `<span class="one">${days[shown].d === 0 && part === 'pm' ? w.closedPm + '.' : w.none(nameOf(days[shown]))} ${o ? `<button type="button" class="jump" data-day="${o.a}">${w.go(nameOf(o))}</button>` : ''}</span><span class="many">${w.countAll(all)}</span>` }
  if (kind || part !== 'all') text += ` <button type="button" class="jump" data-clear>${w.clear}</button>`
  $('#count').innerHTML = text
  const block = (s, x) => {
    const today = x.a === 0, over = today && now.m >= s.to, on = today && now.m >= s.from && !over, first = nx && nx.s === s && nx.away === x.a
    const his = booked && booked.id === s.id && booked.day === now.midnight + x.a * DAY
    const tag = his ? w.mine : on ? w.on : first ? w.next : ''
    return `<button type="button" class="plate k${s.k}${over ? ' over' : ''}${on ? ' on' : ''}${his ? ' his' : ''}" data-slot="${s.id}" data-away="${x.a}"><span class="t">${w.time(s.from)}</span><span class="n"><b>${w[s.k]}</b><i>${over ? w.over : w[s.what]}</i></span><span class="g">${s.len}<small>${w.min1}</small></span>${tag ? `<em>${tag}</em>` : ''}</button>`
  }
  $('#bars').innerHTML = days.map(x => {
    const l = of(x), am = l.filter(s => s.from < 780), pm = l.filter(s => s.from >= 780)
    return `<div class="bar${x.a === shown ? ' show' : ''}"><h3>${x.a === 0 ? w.today : w.day[x.d]}<i>${x.date}</i></h3><div class="rod">${am.length ? `<div class="am"><p>${w.am}</p>${am.map(s => block(s, x)).join('')}</div>` : ''}${pm.length ? `<div class="pm"><p>${w.pm}</p>${pm.map(s => block(s, x)).join('')}</div>` : ''}${x.d === 0 && part !== 'am' ? `<div class="pm"><p>${w.closedPm}</p></div>` : ''}</div></div>`
  }).join('')
  $('#bars').classList.toggle('no-am', part === 'pm')
  $$('[data-part]').forEach(b => b.setAttribute('aria-pressed', b.dataset.part === part))
  $$('[data-kind]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.kind === kind); b.classList.toggle('dim', !!kind && b.dataset.kind !== kind) })
}

function setLang(l) {
  lang = l; try { localStorage.setItem('bhaarshala-lang', l) } catch (e) {}
  const T = l === 'hi' ? HI : EN
  document.documentElement.lang = l; document.title = l === 'hi' ? HI.title : TITLE
  $$('[data-t]').forEach(e => { e.textContent = T[e.dataset.t] ?? EN[e.dataset.t] })
  $$('[data-t-label]').forEach(e => e.setAttribute('aria-label', T[e.dataset.tLabel]))
  $$('[data-t-alt]').forEach(e => { e.alt = T[e.dataset.tAlt] })
  const b = $('#lang'); b.textContent = l === 'hi' ? 'English' : 'हिन्दी'; b.lang = l === 'hi' ? 'en' : 'hi'
  if (booked) message = compose()
  drawState(); drawWeek()
}

/* the sheet */
const sheet = $('#sheet'), inside = $('#sheetIn')
function openSheet(html) {
  inside.innerHTML = `<button type="button" class="shut" data-close aria-label="${say().close}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>${html}`
  const first = !sheet.open, h = $('#sheetTitle'); h.tabIndex = -1
  if (first) { opener = document.activeElement; sheet.showModal ? sheet.showModal() : sheet.setAttribute('open', '') }
  h.focus({ preventScroll: true }); sheet.scrollTop = 0
}
function closeSheet() { sheet.close ? sheet.close() : sheet.removeAttribute('open') }
sheet.addEventListener('close', () => { /* a class button may have been drawn again meanwhile */ const o = opener && (opener.isConnected ? opener : opener.dataset.slot && $(`[data-slot="${opener.dataset.slot}"]`)); if (o) o.focus({ preventScroll: true }) })

function askTrial(pick, open) {
  const more = coming(s => s.k === pick.s.k && !(s === pick.s), 12).filter(c => c.day !== pick.day || c.s !== pick.s).slice(0, 3)
  const list = [pick, ...more].sort((a, b) => a.day + a.s.from * 6e4 - b.day - b.s.from * 6e4)
  form = { ...(form || { name: '', been: 0, care: '' }), list, at: list.indexOf(pick), late: pick.late, open, gone: false }
  drawForm()
}
function drawForm(wrong) {
  const w = say(), k = form.list[0].s.k, d = c => { const t = new Date(c.day); return `${c.away === 0 ? w.today : c.away === 1 ? w.tomorrow : w.dayS[t.getUTCDay()]} ${t.getUTCDate()} ${w.mon[t.getUTCMonth()]}` }
  openSheet(`<div class="tag k${k}"><img src="img/plate-${KG[k]}-s.webp" alt="" width="168" height="162"><div><p>${w.cls[k]}</p><h2 id="sheetTitle">${w.trial}</h2></div></div>
  <form id="trial" novalidate>
    ${form.gone ? `<p class="err" role="alert">${w.gone}</p>` : ''}${form.late ? `<p class="hint">${w.nextWeek}</p>` : ''}${k === 'W' ? `<p class="hint">${w.women}</p>` : ''}
    <fieldset class="times"><legend>${w.whenQ}</legend>${form.list.map((c, i) => `<label><input type="radio" name="at" value="${i}"${i === form.at ? ' checked' : ''}><span><b>${d(c)}</b><i>${w.time(c.s.from)}</i></span></label>`).join('')}</fieldset>${form.open ? `<button type="button" class="jump" data-week>${w.other}</button>` : ''}
    <label class="f" for="fName">${w.name}</label><input id="fName" name="name" type="text" autocomplete="name" maxlength="40" value="${esc(form.name)}"${wrong ? ' aria-invalid="true" aria-describedby="fErr"' : ''}>${wrong ? `<p class="err" id="fErr">${wrong}</p>` : ''}
    <fieldset class="been"><legend>${w.been}</legend>${w.beenA.map((t, i) => `<label><input type="radio" name="been" value="${i}"${i === form.been ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
    <label class="f" for="fCare">${w.care}</label><input id="fCare" name="care" type="text" maxlength="120" value="${esc(form.care)}" aria-describedby="fOpt"><p class="opt" id="fOpt">${w.careOpt}</p>
    <button class="big" type="submit">${w.make}</button>
  </form>`)
  if (wrong) $('#fName').focus()
}
const clean = s => String(s).normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, ' ').replace(/\s+/g, ' ').trim()
const goodName = s => (s.match(/[\p{L}\p{M}]/gu) || []).length >= 2 && /\p{L}/u.test(s) && /^[\p{L}\p{M}\u200c\u200d .,'’()&-]+$/u.test(s)
const cut = (s, n) => [...s].slice(0, n).join('').trim()
function compose() {
  const w = say(), b = booked, s = slots[b.id]
  return [w.hello, '', `${w.mClass}: ${title(s)}`, `${w.mDay}: ${dateText(b.day)}, ${w.time(s.from)}`, `${w.mName}: ${b.name}`, `${w.mBeen}: ${w.beenA[b.been]}`, ...(b.care ? [`${w.mCare}: ${b.care}`] : [])].join('\n')
}
function bubble(text) { return `<pre class="chat" id="chat" tabindex="0">${esc(text)}</pre><button class="big" type="button" data-copy>${say().copy}</button><p class="did" id="did" role="status"></p>` }
function drawReady() {
  const w = say()
  openSheet(`<h2 id="sheetTitle" class="lone">${w.ready}</h2>${bubble(message)}<p class="hint">${w.wouldWa}</p><button class="line" type="button" data-change>${w.change}</button>`)
}
async function copyText() {
  const w = say(), text = $('#chat').textContent; let ok = false
  try { await navigator.clipboard.writeText(text); ok = true } catch (e) {}
  if (!ok) {
    const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;opacity:0'
    sheet.append(t); t.select(); t.setSelectionRange(0, text.length); try { ok = document.execCommand('copy') } catch (e) {} t.remove(); $('[data-copy]').focus({ preventScroll: true })
  }
  if (!ok) { const r = document.createRange(); r.selectNodeContents($('#chat')); const g = getSelection(); g.removeAllRanges(); g.addRange(r) }
  $('#did').textContent = ok ? w.copied : w.marked
}

document.addEventListener('submit', e => {
  if (e.target.id !== 'trial') return
  e.preventDefault()
  const v = new FormData(e.target), w = say()
  form.at = +v.get('at'); form.been = +v.get('been'); form.name = cut(clean(v.get('name')), 40); form.care = cut(clean(v.get('care')), 120)
  if (!form.name) return drawForm(w.nameNone)
  if (!goodName(form.name)) return drawForm(w.nameBad)
  const c = form.list[form.at]
  if (c.day + c.s.from * 6e4 <= india().t) { askTrial(coming(s => s.k === c.s.k, 1)[0], form.open); form.gone = true; return drawForm() }
  booked = { id: c.s.id, day: c.day, name: form.name, been: form.been, care: form.care }
  message = compose(); drawWeek(); drawReady()
})
document.addEventListener('click', e => {
  if (e.target === sheet) return closeSheet()
  const a = e.target.closest('a[href^="#"]')
  if (a) { e.preventDefault(); const to = $(a.getAttribute('href')); to.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); to.tabIndex = -1; to.focus({ preventScroll: true }); return }
  const b = e.target.closest('button'); if (!b) return
  const x = b.dataset, w = say()
  if (b.id === 'lang') setLang(lang === 'hi' ? 'en' : 'hi')
  else if (b.id === 'bookNext' || b.id === 'bookBeginner') askTrial(coming(s => s.k === 'B', 1)[0], b.id === 'bookNext')
  else if (x.slot) {
    const s = slots[+x.slot], now = india(), ahead = (s.d - now.d + 7) % 7, late = ahead === 0 && s.from <= now.m + 10, away = late ? 7 : ahead
    askTrial({ s, day: now.midnight + away * DAY, away, late })
  } else if (x.day) { shown = +x.day; drawWeek(); const t = $(`#days [data-day="${shown}"]`); if (t && t.offsetParent) t.focus({ preventScroll: true }) }
  else if (x.part) { part = x.part; drawWeek() }
  else if (x.kind) { kind = kind === x.kind ? '' : x.kind; drawWeek() }
  else if ('clear' in x) { kind = ''; part = 'all'; drawWeek(); $('[data-part="all"]').focus({ preventScroll: true }) }
  else if ('close' in x) closeSheet()
  else if ('week' in x) { closeSheet(); $('#week').scrollIntoView() }
  else if ('copy' in x) copyText()
  else if ('change' in x) drawForm()
  else if (x.act === 'wa') openSheet(`<h2 id="sheetTitle" class="lone">${booked ? w.ready : w.waT}</h2>${bubble(booked ? message : w.ask)}<p class="hint">${w.wouldWa}</p>`)
  else if (x.act === 'call') openSheet(`<h2 id="sheetTitle" class="lone">${w.callT}</h2><p class="plain">${w.callP}</p>`)
  else if (x.act === 'map') openSheet(`<h2 id="sheetTitle" class="lone">${w.mapT}</h2><p class="plain">${w.mapP}</p>`)
})

$$('.load').forEach(l => { l.innerHTML = '<u></u>'.repeat(+l.dataset.n) })
setLang(lang)
/* when today's last class is over the page opens with tomorrow */
if (!slots.some(s => s.d === india().d && s.to > india().m)) { shown = 1; drawWeek() }
let tick = india().m, date = india().midnight
setInterval(() => {
  const { m, midnight } = india(); if (m === tick) return
  tick = m; drawState()
  if (midnight !== date) { date = midnight; shown = Math.max(0, shown - 1); drawWeek() } else if (!$('.week').contains(document.activeElement)) drawWeek()
}, 5000)
