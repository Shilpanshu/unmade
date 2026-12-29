/* page.js: the words in two languages, the days in Indian time, the answer, the offer. The rings live in cloth.js. */
(function () {
'use strict'
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e }

/* ---------- days and times, always Indian time ---------- */
const at = s => Date.parse(s + ':00+05:30')
const FN = [
  { id: 'haldi', dye: 'haldi', from: at('2027-02-26T10:00'), to: at('2027-02-26T13:00') },
  { id: 'mehndi', dye: 'mehndi', from: at('2027-02-26T16:00'), to: at('2027-02-26T19:30') },
  { id: 'sangeet', dye: 'sangeet', from: at('2027-02-27T19:00'), to: at('2027-02-27T23:30') },
  { id: 'baraat', dye: 'vows', sec: 'wedding', from: at('2027-02-28T17:30'), to: at('2027-02-28T18:30') },
  { id: 'wedding', dye: 'vows', from: at('2027-02-28T18:30'), to: at('2027-02-28T20:00') },
  { id: 'dinner', dye: 'vows', sec: 'wedding', from: at('2027-02-28T20:00'), to: at('2027-02-28T23:30'), quiet: true },
  { id: 'reception', dye: 'night', from: at('2027-03-01T19:30'), to: at('2027-03-01T23:30') }
]
const dayNo = t => Math.floor((t + 19800000) / 86400000) // number of the day in India
const clock = t => { const m = Math.floor((t + 19800000) / 60000) % 1440; return [Math.floor(m / 60), String(m % 60).padStart(2, '0')] }

/* ---------- words ---------- */
const HI_NUM = ['', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस']
const T = {
  en: {
    a: 'Meera', b: 'Arjun', other: 'हिंदी में', otherLang: 'hi',
    tag1: 'You are invited to a wedding', tag2: 'Pull the thread', tag3: '26 Feb to 1 March, Udaipur',
    title: (a, b) => `${a} and ${b}`, h1: (a, b) => `${a} and ${b} are getting married`, h1over: (a, b) => `${a} and ${b} are married`,
    when: '26 Feb to 1 March 2027, Udaipur', and: 'and', try: 'Try two other names', back: 'Back to Meera and Arjun', n1: 'First name', n2: 'Second name',
    invite: 'Together with our families we invite you. Come early, eat well, stay till the end.', parents: 'Your parents’ names stand here.',
    left: n => n === 1 ? 'It begins tomorrow' : `${n} days to go`, onNow: f => `On now: ${f}`, next: (f, d, t) => `Next: ${f}, ${d} at ${t}`, today: 'today', tomorrow: 'tomorrow', over: 'Thank you for coming!',
    unit: 'days to go', unit1: 'day to go', begun: f => `${f} has begun`, soon: (f, d) => `${f}, ${d}`, now: 'on now',
    time: (h, m) => `${h % 12 || 12}:${m}\u00a0${h < 12 ? 'am' : 'pm'}`,
    day: ['Friday 26 February', 'Saturday 27 February', 'Sunday 28 February', 'Monday 1 March'], short: ['Fri 26 Feb', 'Sat 27 Feb', 'Sun 28 Feb', 'Mon 1 March'],
    fn: { haldi: 'Haldi', mehndi: 'Mehndi', sangeet: 'Sangeet', baraat: 'Baraat', wedding: 'Wedding', dinner: 'Dinner', reception: 'Reception' },
    tick: { wedding: 'Wedding and dinner' }, planWedding: 'Baraat and wedding',
    steps: [['5:30 pm', 'Baraat, from the lake gate'], ['6:30 pm', 'Wedding, in the big courtyard'], ['8:00 pm', 'Dinner, until nobody can eat more']],
    place: {
      haldi: ['Saatneem Haveli', 'The courtyard with the seven neem trees'],
      mehndi: ['Saatneem Haveli', 'Upstairs, in the shade of the terrace'],
      sangeet: ['Dholak Bagh', 'The garden behind the old stepwell'],
      wedding: ['Saatneem Haveli', 'The baraat dances the last 300 metres. You too.'],
      reception: ['Chandrajheel Terrace', 'On the roof, with the lake below']
    },
    wearH: 'What to wear: ',
    wear: {
      haldi: 'something yellow that you do not love too much. It will not stay clean.',
      mehndi: 'green, with sleeves that can be pushed up. For two hours you will not touch your phone.',
      sangeet: 'bright colours and shoes for dancing. If you cannot dance, stand in front.',
      wedding: 'your very best. The bride’s sisters steal shoes, but only the groom’s.',
      reception: 'dark and elegant, or whatever still fits after four days of food.'
    },
    map: 'How to get there', mapNote: 'This would open the map.',
    ansH: 'Will you come?', ansWhere: 'Tick where you will be', ansNone: 'We cannot come', ansHow: 'How many of you?', ansFood: 'What do you eat?', ansName: 'Your name',
    food: ['Vegetarian', 'Jain', 'Everything'], less: 'One less', more: 'One more',
    msgH: 'Your message to the family', msgWait: 'Tick a function above, and the message writes itself here.',
    hello: (a, b) => `Dear family of ${a} and ${b},`, yes: n => n === 1 ? 'I am coming, and I am looking forward to it!' : 'We are coming, and we are looking forward to it!',
    howMany: n => n === 1 ? 'I come alone.' : `We are ${n} people.`, eat: f => `Food: ${f}.`, no: 'Thank you for the invitation. Sadly we cannot come this time. We wish the two of them a beautiful wedding.',
    send: 'Send on WhatsApp', sendNote: 'This would open WhatsApp with your message. It is an example, so nothing is sent.', copy: 'Copy the message', copied: 'Copied.', copyFail: 'Please press and hold the message to copy it.', needTick: 'First tick where you will be.',
    qaH: 'Good to know',
    qa: [['Where can we park?', 'In the field next to the haveli, there is room for everybody. Give the key to the man with the red turban, he brings the car back too.'],
      ['Are children welcome?', 'Yes, all of them. There is a room with mattresses and a grandmother who knows stories.'],
      ['What about gifts?', 'Your blessing is enough. Please no boxes, we have to carry everything home.'],
      ['How do we get there from the station?', 'Write the number of your train into your message. A cousin with a yellow umbrella waits at the main exit.']],
    ofH: 'Your own invitation', of1: 'Send two names, the days and the places to the person who sent you this page. Within two days you see your finished invitation on your phone.',
    ofYes: 'You like it', ofOnce: 'once', ofNo: 'You do not', ofInc: 'What you get',
    incl: ['English and Hindi, another language if you ask', 'The answers of your guests as WhatsApp messages to the family', 'Changes until the wedding day', 'Online until six months after the wedding'],
    ofWish: 'The text, the order of the functions and the signs follow the wishes of your family.',
    askH: 'Start with two names', ask1: 'First name', ask2: 'Second name', ask3: 'First day of the wedding', ofMsg: 'Send this to the person who sent you the page',
    yourA: 'Your', yourB: 'names',
    ask: (a, b, d) => `Hello! I would like to see an invitation like the one of Meera and Arjun.\nNames: ${a || '…'} and ${b || '…'}\nFirst day: ${d || '…'}\nI will send you the functions and the places.`,
    date: d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    honest: 'Example by UNMADE. The couple, the places and the days are invented.',
    own: (a, b) => ({ a, b, back: `Back to ${a} and ${b}`, try: 'Change the names', honest: 'Example by UNMADE with your two names. The places and the days are invented.', ask: (a, b, d) => `Hello! We have seen the invitation with our names and would like to have our own.\nNames: ${a || '…'} and ${b || '…'}\nFirst day: ${d || '…'}\nI will send you the functions and the places.` })
  },
  hi: {
    a: 'मीरा', b: 'अर्जुन', other: 'English', otherLang: 'en',
    tag1: 'आपको शादी का न्योता है', tag2: 'धागा खींचिए', tag3: '26 फ़रवरी से 1 मार्च, उदयपुर',
    title: (a, b) => `${a} और ${b}`, h1: (a, b) => `${a} और ${b} की शादी है`, h1over: (a, b) => `${a} और ${b} की शादी हो गई`,
    when: '26 फ़रवरी से 1 मार्च 2027, उदयपुर', and: 'और', try: 'कोई और दो नाम लिखकर देखिए', back: 'वापस मीरा और अर्जुन पर', n1: 'पहला नाम', n2: 'दूसरा नाम',
    invite: 'हमारे परिवारों की ओर से आपको प्यार भरा न्योता। जल्दी आइए, जी भरकर खाइए और आख़िर तक रुकिए।', parents: 'यहाँ आपके माता-पिता के नाम होंगे।',
    left: n => n === 1 ? 'कल से शुरू' : `बस ${n} दिन बाक़ी`, onNow: f => `अभी चल रहा है: ${f}`, next: (f, d, t) => `आगे: ${f}, ${d} ${t}`, today: 'आज', tomorrow: 'कल', over: 'आने के लिए दिल से शुक्रिया!',
    unit: 'दिन बाक़ी', unit1: 'दिन बाक़ी', begun: f => `${f} शुरू`, soon: (f, d) => `${f}, ${d}`, now: 'अभी',
    time: (h, m) => `${h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात'} ${h % 12 || 12}${m === '00' ? '' : ':' + m}\u00a0बजे`,
    day: ['शुक्रवार, 26 फ़रवरी', 'शनिवार, 27 फ़रवरी', 'रविवार, 28 फ़रवरी', 'सोमवार, 1 मार्च'], short: ['शुक्र, 26 फ़र॰', 'शनि, 27 फ़र॰', 'रवि, 28 फ़र॰', 'सोम, 1 मार्च'],
    fn: { haldi: 'हल्दी', mehndi: 'मेहंदी', sangeet: 'संगीत', baraat: 'बारात', wedding: 'शादी', dinner: 'खाना', reception: 'रिसेप्शन' },
    tick: { wedding: 'शादी और खाना' }, planWedding: 'बारात और शादी',
    steps: [['शाम 5:30', 'बारात, झील वाले दरवाज़े से'], ['शाम 6:30', 'शादी, बड़े आँगन में'], ['रात 8 बजे', 'खाना, जब तक पेट मना न कर दे']],
    place: {
      haldi: ['सातनीम हवेली', 'सात नीम के पेड़ों वाला आँगन'],
      mehndi: ['सातनीम हवेली', 'ऊपर, छायादार छत पर'],
      sangeet: ['ढोलक बाग़', 'पुरानी बावड़ी के पीछे वाला बग़ीचा'],
      wedding: ['सातनीम हवेली', 'आख़िरी 300 मीटर बारात नाचते हुए आएगी, और आप भी।'],
      reception: ['चंद्रझील टैरेस', 'छत पर, नीचे झील']
    },
    wearH: 'क्या पहनें: ',
    wear: {
      haldi: 'कुछ पीला, पर अपना सबसे प्यारा कुर्ता नहीं। दाग़ तो लगेगा ही।',
      mehndi: 'हरा, और ऐसी बाँहें जो ऊपर चढ़ जाएँ। दो घंटे फ़ोन को भूल जाइए।',
      sangeet: 'चटख रंग और नाचने वाले जूते। नाचना नहीं आता? तो सबसे आगे आइए।',
      wedding: 'जो सबसे अच्छा हो, वही। सालियाँ जूते चुराती हैं, पर सिर्फ़ दूल्हे के।',
      reception: 'गहरे रंग, या फिर चार दिन की दावत के बाद जो भी फ़िट आ जाए।'
    },
    map: 'रास्ता देखिए', mapNote: 'यहाँ से नक़्शा खुलेगा।',
    ansH: 'आप आ रहे हैं न?', ansWhere: 'जहाँ आएँगे, वहाँ निशान लगाइए', ansNone: 'हम नहीं आ पाएँगे', ansHow: 'कितने लोग आएँगे?', ansFood: 'खाने में क्या लेंगे?', ansName: 'आपका नाम',
    food: ['शाकाहारी', 'जैन', 'सब कुछ'], less: 'एक कम', more: 'एक और',
    msgH: 'परिवार के लिए आपका संदेश', msgWait: 'ऊपर निशान लगाइए, संदेश यहाँ अपने आप बन जाएगा।',
    hello: (a, b) => `${a} और ${b} के परिवार को नमस्ते,`, yes: n => n === 1 ? 'मेरा आना पक्का है!' : 'हमारा आना पक्का है!',
    howMany: n => n === 1 ? 'सिर्फ़ मैं।' : `हम ${HI_NUM[n] || n} लोग होंगे।`, eat: f => `खाना: ${f}।`, no: 'न्योते के लिए बहुत शुक्रिया। अफ़सोस, इस बार हमारा आना नहीं हो पाएगा। दोनों को हमारी ओर से ढेर सारी शुभकामनाएँ।',
    send: 'WhatsApp पर भेजिए', sendNote: 'यहाँ से आपके संदेश के साथ WhatsApp खुलेगा। यह एक नमूना है, इसलिए कुछ भेजा नहीं जाता।', copy: 'संदेश कॉपी कीजिए', copied: 'कॉपी हो गया।', copyFail: 'कॉपी करने के लिए संदेश को दबाकर रखिए।', needTick: 'पहले बताइए कि आप कहाँ-कहाँ आएँगे।',
    qaH: 'काम की बातें',
    qa: [['गाड़ी कहाँ खड़ी करें?', 'हवेली के बग़ल वाले मैदान में, वहाँ सबके लिए जगह है। चाबी लाल पगड़ी वाले भैया को दे दीजिए, गाड़ी वापस भी वही ले आएँगे।'],
      ['क्या बच्चों को ला सकते हैं?', 'ज़रूर, सबको लाइए। एक कमरे में गद्दे बिछे हैं, और कहानियाँ सुनाने वाली दादी भी हैं।'],
      ['तोहफ़े में क्या लाएँ?', 'आपका आशीर्वाद ही काफ़ी है। डिब्बे मत लाइए, सब कुछ हमें ही उठाकर घर ले जाना है।'],
      ['स्टेशन से कैसे पहुँचें?', 'अपने संदेश में ट्रेन का नंबर लिख दीजिए। मेन गेट पर पीली छतरी लिए हमारा एक भाई मिलेगा।']],
    ofH: 'आपका अपना न्योता', of1: 'दो नाम, तारीख़ें और जगहें उन्हें भेज दीजिए जिन्होंने आपको यह पेज भेजा है। दो दिन के अंदर आप अपना पूरा न्योता अपने फ़ोन पर देख लेंगे।',
    ofYes: 'पसंद आया', ofOnce: 'सिर्फ़ एक बार', ofNo: 'नहीं आया', ofInc: 'इसमें क्या-क्या है',
    incl: ['हिंदी और अंग्रेज़ी, कहने पर कोई और भाषा भी', 'मेहमानों के जवाब WhatsApp पर सीधे परिवार को', 'शादी के दिन तक बदलाव', 'शादी के छह महीने बाद तक ऑनलाइन'],
    ofWish: 'शब्द, रस्मों का क्रम और चिह्न, सब आपके परिवार की इच्छा के अनुसार।',
    askH: 'दो नामों से शुरू कीजिए', ask1: 'पहला नाम', ask2: 'दूसरा नाम', ask3: 'शादी का पहला दिन', ofMsg: 'यह संदेश उन्हें भेजिए जिन्होंने आपको यह पेज भेजा है',
    yourA: 'आपके', yourB: 'नाम',
    ask: (a, b, d) => `नमस्ते! मुझे मीरा और अर्जुन जैसा न्योता देखना है।\nनाम: ${a || '…'} और ${b || '…'}\nपहला दिन: ${d || '…'}\nरस्में और जगहें अगले संदेश में।`,
    date: d => d.toLocaleDateString('hi-IN-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    honest: 'UNMADE का बनाया नमूना। दूल्हा-दुल्हन, जगहें और तारीख़ें काल्पनिक हैं।',
    own: (a, b) => ({ a, b, back: `वापस ${a} और ${b} पर`, try: 'नाम बदलकर देखिए', honest: 'UNMADE का बनाया नमूना, आपके दोनों नामों के साथ। जगहें और तारीख़ें काल्पनिक हैं।', ask: (a, b, d) => `नमस्ते, हमने अपने नामों वाला न्योता देखा। अब हमें अपना पूरा न्योता देखना है।\nनाम: ${a || '…'} और ${b || '…'}\nपहला दिन: ${d || '…'}\nरस्में और जगहें अगले संदेश में।` })
  }
}

/* ---------- state ---------- */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
let lang = 'en', t = T.en, count = 2, food = 0, font = 0, rings = false, opened = false
const ticked = new Set()
try { const l = localStorage.getItem('inv-lang') || (/^#hi(--|$)/.test(location.hash) ? 'hi' : navigator.language) || ''; if (l.startsWith('hi')) lang = 'hi' } catch {}
const clean = s => { s = s.replace(/[\u0000-\u001f\u007f\u2028-\u202e<>]/g, '').replace(/\s+/g, ' ').trim(); const l = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('hi', { granularity: 'grapheme' }).segment(s)].map(x => x.segment) : [...s]; return l.slice(0, 16).join('').trim() }
const nameA = () => clean($('#n1').value) || t.a, nameB = () => clean($('#n2').value) || t.b

/* ---------- names from the link: …#priya-rahul or …#priya-sharma-and-rahul-verma opens the cloth for these two ---------- */
let own = null
function link () {
  let h = location.hash.slice(1).replace(/^hi(--|$)/, ''); try { h = decodeURIComponent(h) } catch {}
  if (!h || h.length > 60 || document.getElementById(h) || !/^[\p{L}\p{M}-]+$/u.test(h)) return false
  const two = h.split(/-(?:and|aur|weds)-/i), parts = (two.length === 2 ? two : h.split('-')).map(x => x.split('-').filter(Boolean)).filter(x => x.length)
  if (parts.length !== 2) return false
  const word = w => w[0].toUpperCase() + (w === w.toUpperCase() ? w.slice(1).toLowerCase() : w.slice(1))
  const [a, b] = parts.map(x => clean(x.map(word).join(' '))); if (!a || !b) return false
  own = [a, b]; for (const k in T) Object.assign(T[k], T[k].own(a, b)); return true
}
link()

/* ---------- filling the page ---------- */
const planned = () => FN.filter(f => !['baraat', 'dinner'].includes(f.id))
const dayIdx = f => dayNo(f.from) - dayNo(FN[0].from)
const tm = x => t.time(...clock(x))

function words () {
  t = T[lang]; root.lang = lang
  $$('[data-t]').forEach(e => { const w = t[e.dataset.t]; if (typeof w === 'string') e.textContent = w })
  const l = $('#lang'); l.textContent = t.other; l.lang = t.otherLang
  $('#n1').placeholder = t.a; $('#n2').placeholder = t.b; $('#n1').setAttribute('aria-label', t.n1); $('#n2').setAttribute('aria-label', t.n2)
  $('#less').setAttribute('aria-label', t.less); $('#plus').setAttribute('aria-label', t.more)
  $('#days').replaceChildren(...planned().map(f => { const li = make('li'), a = make('a'); a.href = '#' + f.id; a.append(make('b', '', f.id === 'wedding' ? t.planWedding : t.fn[f.id]), make('span', '', tm(f.id === 'wedding' ? FN[3].from : f.from)), make('span', 'd', t.day[dayIdx(f)]), make('span', 'w', t.place[f.id][0])); li.dataset.id = f.id; li.append(a); return li }))
  for (const f of planned()) {
    const box = $(`[data-fn="${f.id}"]`), out = [make('h2', '', t.fn[f.id])]
    if (f.id === 'wedding') { out.push(make('p', 'time', t.day[2])); const ol = make('ol', 'steps'); ol.append(...t.steps.map(s => { const li = make('li'); li.append(make('b', '', s[0]), make('span', '', s[1])); return li })); out.push(ol) } else { const p = make('p', 'time'); p.append(t.day[dayIdx(f)], make('br'), tm(f.from)); out.push(p) }
    out.push(make('p', 'place', t.place[f.id][0]), make('p', 'where', t.place[f.id][1]))
    const w = make('p', 'wear'); w.append(make('b', '', t.wearH), t.wear[f.id]); out.push(w)
    const b = make('button', '', t.map), s = make('p', 'said'); b.type = 'button'; s.setAttribute('role', 'status'); b.onclick = () => { s.textContent = t.mapNote }; out.push(b, s)
    box.replaceChildren(...out)
  }
  const box = (type, name, on, change, cls, title, ...sub) => { const l = make('label', cls), i = make('input'); i.type = type; i.name = name; i.checked = on; i.onchange = () => change(i.checked); l.append(i, sub.length ? make('b', '', title) : make('span', '', title), ...sub.map(x => make('span', '', x))); return l }
  $('#ticks').replaceChildren(...FN.filter(f => !f.quiet).map(f => box('checkbox', f.id, ticked.has(f.id), on => { on ? ticked.add(f.id) : ticked.delete(f.id); if (on) { ticked.delete('none'); const n = $('[name=none]'); n.checked = false } answer() }, f.dye, t.tick[f.id] || t.fn[f.id], t.short[dayIdx(f)], tm(f.from))),
    box('checkbox', 'none', ticked.has('none'), on => { ticked.clear(); if (on) ticked.add('none'); $$('#ticks input').forEach(i => { i.checked = on && i.name === 'none' }); answer() }, 'none', t.ansNone))
  $('#food').replaceChildren(...t.food.map((f, i) => box('radio', 'food', i === food, () => { food = i; answer() }, '', f)))
  $('#qa').replaceChildren(...t.qa.map(([q, a]) => { const d = make('div'); d.append(make('dt', '', q), make('dd', '', a)); return d }))
  $('#incl').replaceChildren(...t.incl.map(x => make('li', '', x)))
  $$('.said').forEach(e => { e.textContent = '' })
  names(); status(); answer(); ask()
}

function names () {
  const a = nameA(), b = nameB(); document.title = t.title(a, b); $('#h1').textContent = (Date.now() < FN[FN.length - 1].to ? t.h1 : t.h1over)(a, b)
  for (const s of ['#n1', '#n2', '#o1', '#o2']) { const n = $(s).value.length; $(s).style.fontSize = n > 11 ? '15px' : n > 8 ? '17px' : '' }
  $('#back').hidden = !clean($('#n1').value) && !clean($('#n2').value)
  $('#o1').placeholder = clean($('#n1').value) || (own ? own[0] : ''); $('#o2').placeholder = clean($('#n2').value) || (own ? own[1] : '')
}

let big = ''
function status () { // what is on now, what comes next, or how many days are left
  const n = Date.now(), left = dayNo(FN[0].from) - dayNo(n), cur = FN.find(f => n >= f.from && n < f.to), nx = FN.find(f => n < f.from); let s, was = big
  if (left > 0) { s = t.left(left); big = String(left) } else if (cur) { s = t.onNow(`${t.fn[cur.id]}, ${t.place[cur.sec || cur.id][0]}`); const c = clock(cur.from); big = (c[0] % 12 || 12) + ':' + c[1] } else if (nx) { const d = dayNo(nx.from) - dayNo(n), c = clock(nx.from); s = t.next(t.fn[nx.id], d ? t.tomorrow : t.today, tm(nx.from)); big = (c[0] % 12 || 12) + ':' + c[1] } else { s = t.over; big = ''; $('#h1').textContent = t.h1over(nameA(), nameB()) }
  $('#status').textContent = s
  $('#unit').textContent = left > 0 ? (left === 1 ? t.unit1 : t.unit) : cur ? t.begun(t.fn[cur.id]) : nx ? t.soon(t.fn[nx.id], dayNo(nx.from) - dayNo(n) ? t.tomorrow : t.today) : ''
  $$('#days li').forEach(li => { const f = FN.find(f => f.id === li.dataset.id), on = !!cur && (cur.sec || cur.id) === f.id; li.classList.toggle('on', on); li.querySelector('span').textContent = on ? t.now : tm(f.id === 'wedding' ? FN[3].from : f.from) })
  if (rings && was !== big) Cloth.renew($('#s-days'))
}

function answer () {
  const none = ticked.has('none'), list = FN.filter(f => ticked.has(f.id)), me = $('#me').value.replace(/\s+/g, ' ').trim(); let m = ''
  $('#more').hidden = $('#eat').hidden = none
  if (none) m = [t.hello(nameA(), nameB()), t.no, me].filter(Boolean).join('\n')
  else if (list.length) m = [t.hello(nameA(), nameB()), t.yes(count), ...list.map(f => `• ${t.tick[f.id] || t.fn[f.id]}: ${t.short[dayIdx(f)]}, ${tm(f.from)}`), t.howMany(count) + ' ' + t.eat(t.food[food]), me].filter(Boolean).join('\n')
  $('#msg').textContent = m || t.msgWait; $('#msg').dataset.ready = m ? '1' : ''
  $('#num').textContent = count; $('#less').disabled = count < 2; $('#plus').disabled = count > 29
}

function ask () {
  const a = clean($('#o1').value) || clean($('#n1').value) || (own ? own[0] : ''), b = clean($('#o2').value) || clean($('#n2').value) || (own ? own[1] : ''), v = $('#od').value, d = /^\d{4}-\d\d-\d\d$/.test(v) ? t.date(new Date(v + 'T00:00:00Z')) : ''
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
$('#lang').onclick = () => { lang = lang === 'en' ? 'hi' : 'en'; try { localStorage.setItem('inv-lang', lang) } catch {} words(); if (rings) for (const s of ['#s-names', '#s-offer']) Cloth.renew($(s)) }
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
$('#od').min = new Date(Date.now() + 19800000).toISOString().slice(0, 10)
$('#me').oninput = answer
const people = d => { const n = Math.max(1, Math.min(30, count + d)); if (n === count) return; count = n; answer(); if (rings) Cloth.renew($('#s-people')) }
$('#less').onclick = () => people(-1); $('#plus').onclick = () => people(1)
$('#send').onclick = () => { $('#said').textContent = $('#msg').dataset.ready ? t.sendNote : t.needTick }
$('#copy').onclick = () => { if ($('#msg').dataset.ready) copy($('#msg'), $('#said')); else $('#said').textContent = t.needTick }
$('#ocopy').onclick = () => copy($('#omsg'), $('#osaid'))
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
words(); setInterval(status, 20000)
addEventListener('hashchange', () => { if (!link()) return; $('#n1').value = $('#n2').value = ''; words(); if (rings) for (const s of ['#s-names', '#s-offer']) Cloth.renew($(s)) })
document.addEventListener('click', e => { // with own names in the link: jump without changing the address, so that it can still be passed on
  const a = own && e.target.closest('a[href^="#"]'), to = a && document.getElementById(a.getAttribute('href').slice(1)); if (!to) return
  e.preventDefault(); to.scrollIntoView({ block: 'start' }); to.tabIndex = -1; to.focus({ preventScroll: true })
})
function scenes () {
  const P = Cloth.pictures, fix = (id, f) => ({ el: $(id), key: () => '', make: f }), n = () => [nameA(), nameB()]
  return [
    { el: $('#s-names'), key: () => n().join('/') + font, make: (w, h) => P.names(w, h, ...n()) },
    { el: $('#s-days'), key: () => big + font, make: (w, h) => big ? P.number(w, h, big) : P.people(w, h, 2) },
    fix('#s-haldi', P.sun), fix('#s-mehndi', P.hand), fix('#s-sangeet', P.dhol), fix('#s-wedding', P.fire), fix('#s-reception', P.palace),
    { el: $('#s-people'), key: () => count, make: (w, h) => P.people(w, h, count) },
    { el: $('#s-offer'), key: () => ask().join('/') + lang + font, make: (w, h) => { const [a, b] = ask(); return a || b ? P.couple(w, h, a || b, a && b ? b : '') : P.couple(w, h, t.yourA, t.yourB) } }
  ]
}
function begin () {
  const put = a => { box.style.left = a.x + 'px'; box.style.top = a.y + 'px' }
  const skip = still || scrollY > 50 // a reload in the middle of the page goes straight on reading
  try {
    const a = Cloth.start({ page: $('#page'), canvas: $('#cloth'), scenes: scenes(), tied: !skip, still, onTie: put })
    rings = true
    if (skip) { opened = true; root.classList.add('open') } else { put(a); $('#herotext').inert = true; thread(); requestAnimationFrame(() => root.classList.remove('wait')) }
  } catch (e) { root.className = ''; $('#cloth').remove(); return }
  setTimeout(() => { root.style.setProperty('--crinkle', `url(${Cloth.crinkle(320, innerWidth < 700 ? 1.6 : 1)})`); root.style.setProperty('--bleed', `url(${Cloth.bleed()})`) }, 60)
  if (document.fonts) Promise.all([document.fonts.load('500 40px "Baloo 2"', 'Meera'), document.fonts.load('300 40px "Poppins"', 'मीरा')]).then(() => { font = 1; for (const s of ['#s-names', '#s-days', '#s-offer']) Cloth.renew($(s)) }).catch(() => {})
}
begin()
})()
