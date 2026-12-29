'use strict';
// Belagge Tiffin Room: the rules of the coupon tray.
// Pure functions: no page, no clock of their own, no network. Checked with 62 worked examples.
// Every time is Indian time, written as minutes after midnight (8:20 am = 500). A day is 'YYYY-MM-DD'.

const SHOP = {
  closedWeekday: 1,            // Monday (Sunday is 0)
  extraClosed: [],             // festival days, e.g. ['2027-04-07']
  sessions: [
    { id: 'am', open: 390, close: 690 },   // 6:30 to 11:30
    { id: 'pm', open: 960, close: 1230 },  // 4:00 to 8:30 pm
  ],
  step: 10,                    // a collecting time every ten minutes
  edge: 10,                    // first one 10 min after opening, last one 10 min before closing
  read: 5,                     // minutes until the counter has read a message
  readRush: 10, rushFrom: 480, rushTo: 540,   // sent between 8:00 and 8:59: ten minutes
  tawa: 6,                     // benne dosas on the tawa at once
  maxHand: 20,                 // coupons in one hand
  packing: 5,                  // rupees for each packed plate or cup, not for the packet
};

// am / pm: last collecting time in that session, null = not there. warn: from this minute on "last plates".
const DISHES = [
  { id: 'idli',   paper: 'pink',   price: 35, min: 8, am: 680, pm: 1220, en: 'Tatte idli',     hi: 'थट्टे इडली',    kn: 'ತಟ್ಟೆ ಇಡ್ಲಿ' },
  { id: 'vada',   paper: 'pink',   price: 25, min: 5, am: 680, pm: 1220, en: 'Uddina vada',    hi: 'उड़द वड़ा',      kn: 'ಉದ್ದಿನ ವಡೆ' },
  { id: 'khara',  paper: 'yellow', price: 35, min: 3, am: 600, pm: null, warn: 570, en: 'Khara bath',     hi: 'खारा बाथ',     kn: 'ಖಾರಾ ಬಾತ್' },
  { id: 'kesari', paper: 'yellow', price: 35, min: 3, am: 600, pm: null, warn: 570, en: 'Kesari bath',    hi: 'केसरी बाथ',    kn: 'ಕೇಸರಿ ಬಾತ್' },
  { id: 'chow',   paper: 'yellow', price: 60, min: 3, am: 600, pm: null, warn: 570, en: 'Chow chow bath', hi: 'चाउ चाउ बाथ',   kn: 'ಚೌ ಚೌ ಬಾತ್' },
  { id: 'dosa',   paper: 'mint',   price: 75, min: 8, am: null, pm: 1220, en: 'Benne dosa',     hi: 'बेन्ने डोसा',    kn: 'ಬೆಣ್ಣೆ ದೋಸೆ' },
  { id: 'coffee', paper: 'blue',   price: 20, min: 3, am: 680, pm: 1220, en: 'Filter coffee',  hi: 'फ़िल्टर कॉफ़ी',   kn: 'ಫಿಲ್ಟರ್ ಕಾಫಿ' },
  { id: 'pudi',   paper: 'blue',   price: 50, min: 0, am: 680, pm: 1220, packet: true, en: 'Chutney powder, 100 g', hi: 'चटनी पाउडर, 100 ग्राम', kn: 'ಚಟ್ನಿ ಪುಡಿ' },
];

// ---- days -------------------------------------------------------------------------------------------
function ist(date) {                       // a JS Date -> Indian day and minute, whatever the phone says
  const t = new Date(date.getTime() + 330 * 60000);
  return { day: t.toISOString().slice(0, 10), min: t.getUTCHours() * 60 + t.getUTCMinutes() };
}
// For looking at the page at another hour: ...index.html#at=2026-12-30T08:02 (Indian time), also '#hi&at=...'
function nowFrom(hash) {
  const m = /(?:^|[#&])at=(\d{4}-\d\d-\d\d)T(\d\d):(\d\d)/.exec(hash || '');
  return m ? { day: m[1], min: m[2] * 60 + +m[3] } : ist(new Date());
}
const weekday = day => new Date(day + 'T00:00:00Z').getUTCDay();
const plus = (day, n) => new Date(Date.parse(day + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
const openDay = day => weekday(day) !== SHOP.closedWeekday && !SHOP.extraClosed.includes(day);
function nextOpenDay(day) { let d = plus(day, 1); while (!openDay(d)) d = plus(d, 1); return d; }

// ---- the door: open or closed, and until when ---------------------------------------------------------
function door(now) {
  if (openDay(now.day)) {
    for (const s of SHOP.sessions) {
      if (now.min >= s.open && now.min < s.close) return { open: true, until: s.close };
      if (now.min < s.open) return { open: false, day: now.day, at: s.open };
    }
  }
  return { open: false, day: nextOpenDay(now.day), at: SHOP.sessions[0].open };
}

// ---- the tray: what is there at this minute -------------------------------------------------------------
// state: 'there' | 'last' (last plates) | 'gone' (finished today) | 'later'. next = when it is there again.
// pad = how thick the coupon pad lies in its compartment, 0 to 1. Only the three baths get thinner.
// After closing time the tray is laid out for the next morning: every pad full again.
function tray(now) {
  const d = door(now);
  return DISHES.map(x => {
    const next = nextTime(now, x);
    if (d.open) {
      const s = SHOP.sessions.find(q => now.min >= q.open && now.min < q.close);
      const limit = x[s.id];
      if (limit !== null && (!x.warn || now.min < limit)) {
        const pad = x.warn ? (limit - now.min) / (limit - s.open) : 1;
        return { id: x.id, state: x.warn && now.min >= x.warn ? 'last' : 'there', pad };
      }
    }
    const gone = !!x.warn && openDay(now.day) && now.min >= x.am && now.min < SHOP.sessions[1].close;
    return { id: x.id, state: gone ? 'gone' : 'later', pad: gone ? 0 : 1, next };
  });
}
function nextTime(now, x) {                       // the next opening at which the dish is there
  for (let day = now.day, i = 0; i < 40; day = plus(day, 1), i++) {
    if (!openDay(day)) continue;
    for (const s of SHOP.sessions) {
      if (x[s.id] === null) continue;
      if (day > now.day || now.min < s.open) return { day, min: s.open };
    }
  }
  return null;
}

// ---- the hand -----------------------------------------------------------------------------------------
// hand = { idli: 2, coffee: 1 }
const count = hand => Object.values(hand).reduce((a, b) => a + b, 0);
const inHand = hand => DISHES.filter(d => hand[d.id] > 0);

const rupees = n => '₹' + n.toLocaleString('en-IN');
function total(hand, parcel) {
  return inHand(hand).reduce((sum, d) => sum + hand[d.id] * (d.price + (parcel && !d.packet ? SHOP.packing : 0)), 0);
}
// The slowest coupon decides. Dosas go in rounds of six.
function cook(hand) {
  return inHand(hand).reduce((m, d) => Math.max(m, d.id === 'dosa' ? d.min * Math.ceil(hand.dosa / SHOP.tawa) : d.min), 0);
}
const slowest = hand => inHand(hand).reduce((a, d) => (cook({ [d.id]: hand[d.id] }) > (a ? cook({ [a]: hand[a] }) : -1) ? d.id : a), null);

// When has the counter read a message sent at this minute (shop open)?
function readBy(min) {
  if (min >= SHOP.rushFrom && min < SHOP.rushTo) return Math.min(min + SHOP.readRush, SHOP.rushTo + SHOP.read);
  return min + SHOP.read;
}
// Morning baths and evening dosa never meet.
const neverMeet = hand => !!hand.dosa && ['khara', 'kesari', 'chow'].some(k => hand[k] > 0);
function onlyPart(hand, part) {            // part 'am' or 'pm': the coupons that stay
  return Object.fromEntries(inHand(hand).filter(d => d[part] !== null).map(d => [d.id, hand[d.id]]));
}

// All collecting times of one session on one day for this hand.
function marks(now, hand, day, sid) {
  const s = SHOP.sessions.find(q => q.id === sid), ds = inHand(hand);
  if (!ds.length || !openDay(day) || day < now.day || ds.some(d => d[sid] === null)) return [];
  let from = s.open + cook(hand);                                    // messages sent before opening are already read
  if (day === now.day && now.min >= s.open) from = readBy(now.min) + cook(hand);
  from = Math.max(from, s.open + SHOP.edge);
  const last = Math.min(s.close - SHOP.edge, ...ds.map(d => d[sid]));
  const out = [];
  for (let m = Math.ceil(from / SHOP.step) * SHOP.step; m <= last; m += SHOP.step) out.push(m);
  return out;
}
// What the customer may choose from: the rest of today and the next open day.
function choices(now, hand) {
  const days = [...(openDay(now.day) ? [now.day] : []), nextOpenDay(now.day)], out = [];
  for (const day of days) for (const s of SHOP.sessions) {
    const m = marks(now, hand, day, s.id);
    if (m.length) out.push({ day, sid: s.id, marks: m });
  }
  return out;
}
function earliest(now, hand) {             // null = empty hand, or the coupons never meet
  const c = choices(now, hand)[0];
  return c ? { day: c.day, sid: c.sid, min: c.marks[0] } : null;
}
// Keep the chosen time as long as it is possible, otherwise the earliest one.
function keep(now, hand, chosen) {
  const ok = chosen && choices(now, hand).some(c => c.day === chosen.day && c.marks.includes(chosen.min));
  return ok ? chosen : earliest(now, hand);
}
// Turning the bands of the stamp. band 'min': ten minutes on or back. band 'hour': an hour on or back, the minutes
// stay as close as they can. At the ends the band does not turn further. marks = the list of one session.
function turn(marks, cur, band, dir) {
  if (band === 'min') return marks[Math.min(marks.length - 1, Math.max(0, marks.indexOf(cur) + dir))];
  const same = marks.filter(m => Math.floor(m / 60) === Math.floor(cur / 60) + dir);
  return same.length ? same.reduce((a, m) => Math.abs(m % 60 - cur % 60) < Math.abs(a % 60 - cur % 60) ? m : a) : cur;
}
// 'walkin': everything in the hand is on the counter now, but it is too late to order ahead for this session.
// 'last':   a bath in the hand is down to its last plates and it is to be collected today.
// 'rush':   collected between 8:00 and 9:00 am, when the queue stands on the street.
function note(now, hand, slot) {
  if (!slot) return null;
  const d = door(now), t = Object.fromEntries(tray(now).map(x => [x.id, x.state]));
  const here = inHand(hand).every(x => t[x.id] === 'there' || t[x.id] === 'last');
  const e = earliest(now, hand);
  if (d.open && here && (e.day !== now.day || e.min > d.until)) return 'walkin';
  if (slot.day === now.day && inHand(hand).some(x => t[x.id] === 'last')) return 'last';
  if (slot.min >= 480 && slot.min <= 540) return 'rush';
  return null;
}
// What lies in the hand when the page opens: the last one sent from this phone, if it fits the next session,
// otherwise the house's own: tatte idli and coffee in the morning, benne dosa and coffee in the evening.
function startHand(now, usual) {
  const am = { idli: 1, coffee: 1 }, e = earliest(now, am), kept = {};
  for (const d of DISHES) { const n = usual && usual[d.id]; if (Number.isInteger(n) && n > 0) kept[d.id] = n; }
  if (count(kept) && count(kept) <= SHOP.maxHand && !neverMeet(kept)) {
    const u = earliest(now, kept);
    if (u && u.day === e.day && u.sid === e.sid) return kept;
  }
  return e.sid === 'am' ? am : { dosa: 1, coffee: 1 };
}

// ---- words ----------------------------------------------------------------------------------------------
const WD = { en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'] };
const MO = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'] };
const digits = min => { const h = Math.floor(min / 60) % 12 || 12, m = min % 60; return m ? h + ':' + String(m).padStart(2, '0') : String(h); };
function clock(min, lang) {
  if (lang === 'hi') {
    const part = min < 720 ? 'सुबह' : min < 960 ? 'दोपहर' : min < 1200 ? 'शाम' : 'रात';
    return part + ' ' + digits(min) + ' बजे';
  }
  return digits(min) + (min < 720 ? ' am' : ' pm');
}
function dayWord(day, now, lang) {
  if (day === now.day) return lang === 'hi' ? 'आज' : 'today';
  if (day === plus(now.day, 1)) return lang === 'hi' ? 'कल' : 'tomorrow';
  return WD[lang][weekday(day)];
}
const dateWord = (day, lang) => lang === 'hi'
  ? WD.hi[weekday(day)] + ', ' + Number(day.slice(8)) + ' ' + MO.hi[Number(day.slice(5, 7)) - 1]
  : WD.en[weekday(day)].slice(0, 3) + ' ' + Number(day.slice(8)) + ' ' + MO.en[Number(day.slice(5, 7)) - 1];

function doorText(now, lang) {
  const d = door(now);
  if (lang === 'hi') {
    if (d.open) return 'अभी खुला है, ' + clock(d.until, 'hi') + ' तक';
    return (openDay(now.day) ? 'अभी बंद है' : 'आज बंद है') + ', ' + (d.day === now.day ? '' : dayWord(d.day, now, 'hi') + ' ') + clock(d.at, 'hi') + ' खुलेगा';
  }
  if (d.open) return 'Open now, until ' + clock(d.until, 'en');
  return (openDay(now.day) ? 'Closed now' : 'Closed today') + ', opens ' + (d.day === now.day ? '' : dayWord(d.day, now, 'en') + ' ') + 'at ' + clock(d.at, 'en');
}
function stateText(x, now, lang) {         // x = one entry of tray(now)
  const hi = lang === 'hi';
  if (x.state === 'there') return hi ? 'अभी है' : 'There now';
  if (x.state === 'last') return hi ? 'आख़िरी प्लेटें' : 'Last plates';
  const same = x.next.day === now.day, w = dayWord(x.next.day, now, lang), t = clock(x.next.min, lang);
  if (x.state === 'gone') return hi ? 'आज ख़त्म। ' + w + ' ' + t + ' से फिर' : 'Finished today. Again ' + (/day$/.test(w) ? 'on ' : '') + w + ' from ' + t;
  if (same) return hi ? t + ' से' : 'From ' + t;
  return hi ? w + ' ' + t + ' से' : w[0].toUpperCase() + w.slice(1) + ' from ' + t;
}
// The one line at the top that answers the phone: khara bath until 11:30, benne dosa from then until closing.
function sign(now, lang) {
  const hi = lang === 'hi', noon = SHOP.sessions[0].close, end = SHOP.sessions[1].close;
  const id = openDay(now.day) && now.min >= noon && now.min < end ? 'dosa' : 'khara';
  const x = tray(now).find(q => q.id === id), name = DISHES.find(d => d.id === id)[lang] + '? ';
  if (x.state === 'there' && id === 'khara') return name + (hi ? 'अभी है। अक्सर 10 बजे तक ख़त्म हो जाता है।' : 'Still there. Mostly gone by 10.');
  if (x.state === 'there') return name + (hi ? 'अभी है, ' + clock(end, 'hi') + ' तक।' : 'There now, until ' + clock(end, 'en') + '.');
  return name + stateText(x, now, lang) + (hi ? '।' : '.');
}
// 'this morning', 'tomorrow evening', 'Tuesday morning': the buttons above the stamp.
function sessionWord(c, now, lang) {
  const w = dayWord(c.day, now, lang), am = c.sid === 'am';
  if (lang === 'hi') return w + ' ' + (am ? 'सुबह' : 'शाम');
  return (w === 'today' ? 'this' : w) + (am ? ' morning' : ' evening');
}
// The purple stamp. The third line is needed: 8:20 comes twice a day.
const stamp = (slot, lang) => lang === 'hi'
  ? { word: 'तैयार', time: digits(slot.min), line: WD.hi[weekday(slot.day)] + ' ' + (slot.sid === 'am' ? 'सुबह' : 'शाम') }
  : { word: 'READY', time: digits(slot.min), line: WD.en[weekday(slot.day)].slice(0, 3).toUpperCase() + (slot.sid === 'am' ? ' MORNING' : ' EVENING') };
// The finished WhatsApp message. order = { hand, slot, parcel, name }
function message(now, { hand, slot, parcel, name }, lang) {
  const lines = inHand(hand).map(d => hand[d.id] + ' × ' + d[lang]), sum = rupees(total(hand, parcel));
  const packets = inHand(hand).every(d => d.packet);           // only chutney powder: no plate, no packing
  const who = (name || '').replace(/\s+/g, ' ').trim().slice(0, 30);
  if (lang === 'hi') {
    const near = dayWord(slot.day, now, 'hi'), date = dateWord(slot.day, 'hi');
    const day = date.startsWith(near) ? date + ' को' : near + ' (' + date + ')';
    return ['नमस्ते बेलग्गे, ' + day + ' ' + clock(slot.min, 'hi') + ' के लिए:', ...lines,
      (packets ? 'कुल ' : parcel ? 'पार्सल चाहिए। पैकिंग के साथ ' : 'वहीं खाना है। कुल ') + sum + ', काउंटर पर देंगे।',
      ...(who ? ['नाम: ' + who] : []), 'कृपया OK लिख दीजिए।'].join('\n');
  }
  const near = dayWord(slot.day, now, 'en'), date = dateWord(slot.day, 'en');
  const day = near === 'today' || near === 'tomorrow' ? near + ', ' + date : 'on ' + date;
  return ['Hello Belagge, for ' + clock(slot.min, 'en') + ' ' + day + ':', ...lines,
    (packets ? sum : parcel ? 'Parcel please. ' + sum + ' with packing' : 'Will eat there. ' + sum) + ', will pay at the counter.',
    ...(who ? ['Name: ' + who] : []), 'Please reply OK.'].join('\n');
}

// ==== the page itself ======================================================================================
(() => {
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const dish = id => DISHES.find(d => d.id === id);
  const shortName = (d, l) => d[l].split(',')[0];
  const bySheet = ['idli', 'vada', 'dosa', 'coffee', 'khara', 'kesari', 'chow', 'pudi'];   // how the pads lie in the tray

  // ---- words of the tray ----
  const W = {
    en: { startAm: 'For a start: a tatte idli and a coffee.', startPm: 'For a start: a benne dosa and a coffee.', again: 'The same again?', back: 'Tap a coupon to put it back.',
      none: 'Tap a pad, it tears off a coupon.', full: 'Twenty coupons is a hand full. For more, write to us the evening before.',
      last: 'Last plates', finished: 'Finished',
      meet: b => b + ' is gone by 10, benne dosa comes at 4. The two never meet. Which coupons do you keep?', meetAm: 'The morning ones', meetPm: 'The evening ones',
      walkin: (t, bath) => bath ? 'Too late to order ahead, the last plates go by 10. Just walk in.' : 'Too late to order ahead for now. Just walk in, we are open until ' + t + '.',
      lastNote: 'Last plates. Wait for our OK before you set out.', rush: 'Between 8 and 9 the queue stands on the street. You walk past it.',
      inHand: (n, d, p) => n + ' × ' + d + ', ' + p + ' each. Tap to put one back.', take: 'Take one', coupons: n => n === 1 ? '1 coupon' : n + ' coupons', look: 'to the counter',
      hourUp: 'An hour later', hourDown: 'An hour earlier', minUp: 'Ten minutes later', minDown: 'Ten minutes earlier',
      wait: 'Now wait for our OK.', would: 'This would open WhatsApp with your message.', copy: 'Copy the message', copied: 'Copied', hold: 'Hold the text to copy it', fresh: 'Take new coupons',
      strong: 'Coffee strong, less sugar? Add it in WhatsApp.', call: 'This would call 98xxx xxx10.', map: 'This would open the map.', sketch: 'See the sketch', close: 'Close',
      ask: 'Hello Belagge, what is there now?', many: 'Hello Belagge, we are more than twenty.\nDay and time: …\nWe would like: …\nCan you do it, and what does it cost?',
      order: 'Order', today: 'today', days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], other: 'हिन्दी', ready: 'READY' },
    hi: { startAm: 'शुरुआत के लिए: एक थट्टे इडली, एक कॉफ़ी।', startPm: 'शुरुआत के लिए: एक बेन्ने डोसा, एक कॉफ़ी।', again: 'वही फिर से?', back: 'कूपन पर टैप कीजिए, वापस रख देंगे।',
      none: 'गड्डी पर टैप कीजिए, एक कूपन निकलकर हाथ में आ जाएगा।', full: 'बीस कूपन हो गए। इससे ज़्यादा के लिए एक शाम पहले लिखिए।',
      last: 'आख़िरी प्लेटें', finished: 'आज ख़त्म',
      meet: b => b + ' 10 बजे तक ख़त्म, बेन्ने डोसा 4 बजे से। दोनों साथ कभी नहीं मिलते। कौन से कूपन रखने हैं?', meetAm: 'सुबह वाले', meetPm: 'शाम वाले',
      walkin: (t, bath) => bath ? 'पहले से ऑर्डर का समय नहीं बचा, आख़िरी प्लेटें 10 बजे तक हैं। सीधे आ जाइए।' : 'अभी के लिए पहले से ऑर्डर का समय नहीं बचा। सीधे आ जाइए, ' + t + ' तक खुले हैं।',
      lastNote: 'आख़िरी प्लेटें हैं। निकलने से पहले हमारे OK का इंतज़ार कीजिए।', rush: '8 से 9 के बीच लाइन सड़क तक होती है। आप सीधे अंदर आइए।',
      inHand: (n, d, p) => n + ' × ' + d + ', एक का ' + p + '। एक वापस रखने के लिए टैप कीजिए।', take: 'एक लीजिए', coupons: n => n + ' कूपन', look: 'काउंटर पर',
      hourUp: 'एक घंटा बाद', hourDown: 'एक घंटा पहले', minUp: 'दस मिनट बाद', minDown: 'दस मिनट पहले',
      wait: 'अब हमारे OK का इंतज़ार कीजिए।', would: 'असली साइट पर यहाँ आपके मैसेज के साथ WhatsApp खुलता है।', copy: 'मैसेज कॉपी कीजिए', copied: 'कॉपी हो गया', hold: 'कॉपी के लिए मैसेज को दबाकर रखिए', fresh: 'नए कूपन लीजिए',
      strong: 'कॉफ़ी कड़क, चीनी कम? WhatsApp में लिख दीजिए।', call: 'असली साइट पर यहाँ से 98xxx xxx10 पर फ़ोन लगता है।', map: 'असली साइट पर यहाँ नक्शा खुलता है।', sketch: 'रास्ता देखिए', close: 'बंद कीजिए',
      ask: 'नमस्ते बेलग्गे, अभी क्या-क्या मिलेगा?', many: 'नमस्ते बेलग्गे, हम बीस से ज़्यादा लोग हैं।\nदिन और समय: …\nचाहिए: …\nहो जाएगा? कितना लगेगा?',
      order: 'ऑर्डर', today: 'आज', days: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'], other: 'English', ready: 'तैयार' },
  };

  // ---- what the page remembers ----
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem('belagge-' + k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem('belagge-' + k, JSON.stringify(v)); } catch { /* private window: then not */ } },
  };
  const loaded = Date.now(), asked = nowFrom(location.hash), pinned = /[#&]at=\d/.test(location.hash) && !isNaN(Date.parse(asked.day)) && asked.min < 1440, first = pinned ? asked : nowFrom('');
  const clockNow = () => {
    if (!pinned) return nowFrom('');
    const m = first.min + Math.floor((Date.now() - loaded) / 60000);
    return { day: plus(first.day, Math.floor(m / 1440)), min: m % 1440 };
  };
  let now = clockNow(), lang = /[#&]hi\b/.test(location.hash) ? 'hi' : 'en';
  let usual = store.get('hand'); if (!usual || typeof usual !== 'object' || Array.isArray(usual)) usual = null;
  let hand = startHand(now, usual), order = Object.keys(hand);          // order = how the coupons came into the hand
  let lead = usual && JSON.stringify(hand) === JSON.stringify(Object.fromEntries(DISHES.filter(d => usual[d.id] > 0).map(d => [d.id, usual[d.id]]))) ? 'again' : hand.dosa ? 'startPm' : 'startAm';
  let chosen = null, parcel = false, sent = null, turning = false, stampKey = '', trayKey = '', fanKey = '';
  const say = () => W[lang];

  // ---- torn paper: a soft, irregular edge, never a zigzag ----
  function torn(seed, depth, n) {
    let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, p = []; let y = depth * .5;
    for (let i = 0; i <= n; i++) { y += (r() - .5) * depth * .75; y = Math.max(0, Math.min(depth, y)); p.push((i / n * 100).toFixed(1) + '% ' + y.toFixed(1) + 'px'); }
    return p;
  }
  const root = document.documentElement.style;
  root.setProperty('--torn', 'polygon(' + torn(71, 7, 26).join(',') + ',100% 100%,0 100%)');
  root.setProperty('--torn2', 'polygon(' + torn(913, 6, 30).join(',') + ',100% 100%,0 100%)');
  root.setProperty('--stub', 'polygon(0 0,100% 0,' + torn(37, 4, 22).map(q => q.replace(/ (.*)px/, ' calc(100% - $1px)')).reverse().join(',') + ')');

  const art = id => '<svg class="dr" viewBox="0 0 120 90" aria-hidden="true"><use href="#a-' + id + '"/></svg>';
  const coupon = d => '<span class="cp ' + d.paper + (shortName(d, lang).length > 13 ? ' long' : '') + '"><span class="pp"></span>' + art(d.id) + '<span class="nm">' + shortName(d, lang) + '</span><span class="pr">' + rupees(d.price) + '</span></span>';
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---- the tray ----
  function shortState(x) {
    if (x.state === 'last') return say().last;
    const far = x.next.day > plus(now.day, 1), hi = lang === 'hi', am = x.next.min < 720, t = digits(x.next.min);
    if (far) { const w = say().days[weekday(x.next.day)]; return hi ? w + ' ' + t + ' से' : w + ' ' + t + (am ? ' am' : ' pm'); }
    return hi ? (am ? 'सुबह ' : 'शाम ') + t + ' से' : 'From ' + t + (am ? ' am' : ' pm');
  }
  function drawTray() {
    const t = tray(now), key = lang + JSON.stringify(t.map(x => [x.state, Math.round(x.pad * 12), x.next]));
    if (key === trayKey) return; trayKey = key;
    const had = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.pad : null;
    $('pads').innerHTML = bySheet.map(id => {
      const d = dish(id), x = t.find(q => q.id === id), n = shortName(d, lang);
      const label = d[lang] + ', ' + rupees(d.price) + '. ' + stateText(x, now, lang);
      if (x.state === 'gone') return '<li class="slot bare"><button type="button" class="pad" data-pad="' + id + '" aria-label="' + label + '"><span class="kn" lang="kn">ಖಾಲಿ</span><span class="fin">' + say().finished + '</span><span class="nm">' + n + '</span></button></li>';
      return '<li class="slot ' + d.paper + '" style="--n:' + x.pad.toFixed(2) + '"><button type="button" class="pad" data-pad="' + id + '" aria-label="' + label + '"><i class="edge"></i><span class="sheet">' + art(id) +
        '<span class="pr">' + rupees(d.price) + '</span><span class="nm">' + n + '</span></span><span class="stub"></span>' + (x.state === 'there' ? '' : '<span class="tag">' + shortState(x) + '</span>') + '</button></li>';
    }).join('');
    fitNames();
    if (had) { const b = $('pads').querySelector('[data-pad="' + had + '"]'); if (b) b.focus({ preventScroll: true }); }
  }
  // a name on two lines gets a smaller drawing, so that they never touch
  function fitNames() { document.querySelectorAll('#pads .pad').forEach(p => p.classList.toggle('two', p.querySelector('.nm').offsetHeight > 27)); }

  // ---- the hand ----
  // the thumb comes in from the edge of the screen
  const THUMB = '<svg class="thumb" viewBox="0 0 84 58" aria-hidden="true"><path d="M-4 17C16 14 36 5 55 7C71 9 81 18 80 28C79 38 68 43 54 44C36 46 16 53 -4 57Z" fill="#a5663f" stroke="currentColor" stroke-width="2.6"/><path d="M-4 48C16 45 36 38 54 37C64 36 72 33 77 27C78 37 68 42 54 43C36 45 16 52 -4 56Z" fill="#86492c"/><path d="M57 12C68 12 76 18 76 25C75 31 67 34 58 34C53 28 52 18 57 12Z" fill="#efc3a4" stroke="currentColor" stroke-width="1.8"/><path d="M61 16C67 16 71 19 72 22" fill="none" stroke="#fffdf4" stroke-width="2.2" stroke-linecap="round"/><path d="M27 17C25 22 25 28 28 33M33 16C31 20 31 25 33 29" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  function drawFan() {
    const kinds = order.filter(id => hand[id] > 0), wide = innerWidth >= 900, cw = wide ? 148 : 98, left = wide ? 8 : 24;
    $('palm').querySelector('.look').classList.toggle('many', kinds.length > (wide ? 4 : 3));
    const room = $('fan').clientWidth, k = kinds.length, step = k > 1 ? Math.min(cw * .74, (room - cw - left - 2) / (k - 1)) : 0;
    const key = lang + room + kinds.map(id => id + hand[id]).join();
    if (key === fanKey) return; fanKey = key;
    const had = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.back : null;
    const at0 = left;
    $('fan').innerHTML = kinds.map((id, i) => {
      const d = dish(id), n = hand[id], c = i - (k - 1) / 2, layers = Math.min(n, 5);
      let s = '';
      for (let j = layers - 1; j >= 0; j--) s += '<span style="position:absolute;inset:0;transform:translate(' + (j * 2.6) + 'px,' + (-j * 3) + 'px) rotate(' + (j ? (j % 2 ? 1.7 : -1.3) * j * .6 : 0) + 'deg)">' + coupon(d) + '</span>';
      return '<button type="button" class="stack" data-back="' + id + '" aria-label="' + say().inHand(n, d[lang], rupees(d.price)) + '" style="left:' + (at0 + step * i).toFixed(1) + 'px;transform:rotate(' + (k > 1 ? c * Math.min(7, 22 / k) : -3).toFixed(1) + 'deg) translateY(' + (Math.abs(c) * 2).toFixed(1) + 'px)">' + s + (n > 1 ? '<span class="n">' + n + '×</span>' : '') + '</button>';
    }).join('') + (k ? THUMB : '');
    if (had) { const b = $('fan').querySelector('[data-back="' + had + '"]') || $('fan').querySelector('[data-back]') || $('pads').querySelector('button'); if (b) b.focus({ preventScroll: true }); }
  }

  // ---- the stamp ----
  const full = t => /^\d+$/.test(t) ? t + ':00' : t;          // on a stamp ten o'clock is 10:00
  function drawStamp(slot) {
    const key = slot ? lang + slot.day + slot.min : lang + '-';
    if (key === stampKey) return;
    const fresh = stampKey !== ''; stampKey = key;
    const el = $('stamp'); el.classList.toggle('blank', !slot);
    const s = slot ? stamp(slot, lang) : { word: say().ready, time: '– –', line: ' ' };
    el.innerHTML = '<b class="w">' + s.word + '</b> <b class="t' + (full(s.time).length > 4 ? ' long' : '') + '">' + full(s.time) + '</b> <b class="d">' + s.line + '</b>';
    if (fresh && slot && !calm.matches) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
  }
  function drawDater(slot) {
    const box = $('dater'); $('other').setAttribute('aria-expanded', String(turning && !!slot));
    if (!turning || !slot) { box.hidden = true; return; }
    const cs = choices(now, hand), cur = cs.find(c => c.day === slot.day && c.sid === slot.sid), m = cur.marks, i = m.indexOf(slot.min);
    const hour = dir => { const x = turn(m, slot.min, 'hour', dir); return x === slot.min ? null : x; };
    const h = x => x === null ? '' : Math.floor(x / 60) % 12 || 12, mm = x => x === undefined ? '' : String(x % 60).padStart(2, '0');
    const up = '<svg width="26" height="16" viewBox="0 0 26 16" aria-hidden="true"><path d="M3 14L13 3L23 14Z" fill="currentColor"/></svg>', down = up.replace('M3 14L13 3L23 14Z', 'M3 2L13 13L23 2Z');
    const wheel = (kind, a, b, c, upL, downL) => '<div class="wheel"><button type="button" data-turn="' + kind + ',1" aria-label="' + upL + '"' + (c === '' ? ' disabled' : '') + '>' + up + '</button><div aria-hidden="true"><s>' + c + '</s><u>' + b + '</u><s>' + a + '</s></div><button type="button" data-turn="' + kind + ',-1" aria-label="' + downL + '"' + (a === '' ? ' disabled' : '') + '>' + down + '</button></div>';
    const had = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.turn || document.activeElement.dataset.ses : null;
    box.innerHTML = '<div class="when2">' + cs.map(c => '<button type="button" data-ses="' + c.day + c.sid + '" aria-pressed="' + (c === cur) + '">' + cap(sessionWord(c, now, lang)) + '</button>').join('') + '</div><div class="wheels">' +
      wheel('hour', h(hour(-1)), h(slot.min), h(hour(1)), say().hourUp, say().hourDown) + '<em aria-hidden="true">:</em>' + wheel('min', mm(m[i - 1]), mm(slot.min), mm(m[i + 1]), say().minUp, say().minDown) + '</div>';
    box.hidden = false;
    if (had) { const b = [...box.querySelectorAll('button')].find(q => (q.dataset.turn || q.dataset.ses) === had && !q.disabled); if (b) b.focus({ preventScroll: true }); }
  }
  const cap = s => s[0].toUpperCase() + s.slice(1);

  function drawHand() {
    const n = count(hand), clash = neverMeet(hand), slot = n && !clash ? keep(now, hand, chosen) : null, w = say();
    if (!slot || (chosen && slot !== chosen)) chosen = null;
    $('lead').textContent = !n ? w.none : lead === 'full' ? w.full : lead ? w[lead] : w.coupons(n) + ', ' + rupees(total(hand, parcel));
    $('back').textContent = n ? w.back : '';
    drawFan(); drawStamp(slot);
    const k = note(now, hand, slot), d = door(now), bath = ['khara', 'kesari', 'chow'].some(q => hand[q] > 0);
    $('note').textContent = k === 'walkin' ? w.walkin(clock(d.until, lang), bath) : k === 'last' ? w.lastNote : k === 'rush' ? w.rush : '';
    $('note').hidden = !k; $('palm').querySelector('.look').classList.toggle('clash', clash);
    $('ask').hidden = !clash; $('order').hidden = !n || clash;
    if (clash) $('ask').innerHTML = '<p>' + w.meet(shortName(dish(['khara', 'kesari', 'chow'].find(q => hand[q] > 0)), lang)) + '</p><div><button type="button" data-part="am">' + w.meetAm + '</button><button type="button" data-part="pm">' + w.meetPm + '</button></div>';
    $('eat').setAttribute('aria-pressed', String(!parcel)); $('parcel').setAttribute('aria-pressed', String(parcel));
    $('packing').hidden = !parcel; $('sum').textContent = rupees(total(hand, parcel));
    drawDater(slot);
    return slot;
  }

  // ---- sent: the stamped coupons go on the iron spike ----
  function drawSent() {
    const on = !!sent; $('sent').hidden = !on;
    $('palm').querySelector('.look').hidden = on;
    if (!on) return;
    $('order').hidden = true; $('ask').hidden = true; $('note').hidden = true; $('lead').textContent = $('back').textContent = '';
    const w = say(), s = stamp(sent.slot, lang), text = message(sent.now, sent, lang), sheets = [];
    for (const d of DISHES) for (let i = 0; i < (sent.hand[d.id] || 0); i++) sheets.push(d.paper);
    const show = sheets.slice(0, 9), col = { pink: '#ffafc3', yellow: '#ffdf70', mint: '#a5e6c3', blue: '#a5d4f4' };
    let g = '<svg class="spike" viewBox="0 0 120 196" aria-hidden="true"><path d="M60 8L63.500 178H56.500Z" fill="#565c69"/><ellipse cx="60" cy="178" rx="44" ry="13" fill="#7a4a22" stroke="currentColor" stroke-width="2.6"/><ellipse cx="60" cy="172" rx="44" ry="13" fill="#b9793f" stroke="currentColor" stroke-width="2.6"/><path d="M57 60L56.500 174H63.500L62 60Z" fill="#565c69"/>';
    show.forEach((p, i) => { const y = 160 - i * 11, a = [-7, 5, -2, 9, -10, 3, 7, -5, 1][i]; g += '<g class="sht" style="animation-delay:' + (i * .09).toFixed(2) + 's"><path transform="translate(60 ' + y + ') rotate(' + a + ')" d="M-50 5L-12 -13C-4 -16 8 -14 14 -12L50 -3L14 15C6 18 -4 17 -12 15Z" fill="' + col[p] + '" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></g>'; });
    const top = 160 - (show.length - 1) * 11; g += '<path d="M60 8L62.500 ' + (top + 1) + 'H57.500Z" fill="#565c69"/></svg>';
    $('sent').innerHTML = '<div>' + g + '</div><div><div class="stamp"><b class="w">' + s.word + '</b> <b class="t' + (full(s.time).length > 4 ? ' long' : '') + '">' + full(s.time) + '</b> <b class="d">' + s.line + '</b></div></div>' +
      '<div class="rest"><h2 tabindex="-1">' + w.wait + '</h2><p class="small">' + w.would + '</p><p class="msg" id="msg">' + esc(text) + '</p><div class="acts"><button type="button" class="plain" data-copy="msg">' + w.copy + '</button><button type="button" class="plain" data-fresh>' + w.fresh + '</button></div>' +
      (sent.hand.coffee ? '<p class="small">' + w.strong + '</p>' : '') + '</div>';
  }

  // ---- texts that stand still ----
  const still = [...document.querySelectorAll('[data-hi]')].map(e => [e, e.innerHTML, e.dataset.hi]);
  const labels = [...document.querySelectorAll('[data-hi-label]')].map(e => [e, e.getAttribute('aria-label'), e.dataset.hiLabel]);
  const alts = [...document.querySelectorAll('[data-hi-alt]')].map(e => [e, e.alt, e.dataset.hiAlt]);
  function drawStill() {
    document.documentElement.lang = lang;
    document.title = lang === 'hi' ? 'बेलग्गे टिफ़िन रूम' : 'Belagge Tiffin Room';
    still.forEach(([e, en, hi]) => { e.innerHTML = lang === 'hi' ? hi : en; });
    labels.forEach(([e, en, hi]) => e.setAttribute('aria-label', lang === 'hi' ? hi : en));
    alts.forEach(([e, en, hi]) => { e.alt = lang === 'hi' ? hi : en; });
    $('lang').textContent = say().other; $('lang').lang = lang === 'hi' ? 'en' : 'hi';
    document.querySelectorAll('.dish').forEach(e => {
      const d = dish(e.dataset.dish); e.querySelectorAll('h4,.kn,.take').forEach(x => x.remove());
      e.insertAdjacentHTML('afterbegin', '<h4>' + d[lang] + '</h4><div class="kn" lang="kn">' + d.kn + '</div>');
      e.insertAdjacentHTML('beforeend', '<button type="button" class="take" data-take="' + d.id + '" aria-label="' + d[lang] + ', ' + rupees(d.price) + '. ' + say().take + '"><i></i><b>' + rupees(d.price) + '</b><span>' + say().take + '</span></button>');
    });
  }
  let weekKey = '';
  const UP = '<svg viewBox="0 0 48 84" aria-hidden="true"><rect width="48" height="84" fill="#fff6d2"/><rect width="48" height="13" fill="#c5ccd2"/><path d="M0 4.500h48M0 9h48M0 13h48" stroke="currentColor" stroke-width="1.6"/><path d="M8 13v9M24 13v5M40 13v9" stroke="currentColor" stroke-width="1"/><path d="M7 38L9 50H16L18 38ZM21 38L23 50H30L32 38Z" fill="#fff" stroke="currentColor" stroke-width="2"/><rect y="50" width="48" height="34" fill="#b9793f"/><path d="M0 50h48" stroke="currentColor" stroke-width="3"/><g stroke="currentColor" stroke-width="1.4"><rect x="6" y="58" width="8" height="12" fill="#ffafc3"/><rect x="15.500" y="58" width="8" height="12" fill="#ffdf70"/><rect x="25" y="58" width="8" height="12" fill="#a5e6c3"/><rect x="34.500" y="58" width="8" height="12" fill="#a5d4f4"/></g><rect x="1.500" y="1.500" width="45" height="81" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
  const DOWN = '<svg viewBox="0 0 48 84" aria-hidden="true"><rect width="48" height="84" fill="#c5ccd2"/><path d="' + Array.from({ length: 13 }, (_, i) => 'M0 ' + (7 + i * 6) + 'h48').join('') + '" stroke="currentColor" stroke-width="1.4" opacity=".6"/><path d="M19 76h10" stroke="currentColor" stroke-width="4"/><rect x="1.500" y="1.500" width="45" height="81" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
  function drawClock() {
    $('door').textContent = doorText(now, lang) + (lang === 'hi' ? '।' : '.');
    $('sign').textContent = sign(now, lang);
    const e = earliest(now, { idli: 1 }); root.setProperty('--day', e && e.sid === 'pm' ? 'var(--mint)' : 'var(--yellow)');
    const key = lang + now.day; if (key === weekKey) return; weekKey = key;
    $('week').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => '<li class="' + (d === SHOP.closedWeekday ? 'shut' : '') + (d === weekday(now.day) ? ' today' : '') + '"><span>' + say().days[d] + '</span>' + (d === SHOP.closedWeekday ? DOWN : UP) + (d === weekday(now.day) ? '<em class="now" style="font-style:normal">' + say().today + '</em>' : '') + '</li>').join('');
  }
  function draw() { drawClock(); drawTray(); if (sent) drawSent(); else { drawSent(); drawHand(); } drawPill(); }

  // ---- tapping ----
  function add(id, from) {
    if (sent) { sent = null; hand = {}; order = []; chosen = null; parcel = false; fanKey = ''; drawSent(); }
    if (count(hand) >= SHOP.maxHand) { lead = 'full'; drawHand(); return; }
    hand[id] = (hand[id] || 0) + 1; lead = '';
    if (!order.includes(id)) order.push(id);
    drawHand(); drawPill(); if (from) fly(id, from);
  }
  function fly(id, from) {
    if (calm.matches || !from.animate) return;
    const goal = $('fan').querySelector('[data-back="' + id + '"]'); if (!goal) return;
    const a = from.getBoundingClientRect(), b = goal.getBoundingClientRect(), c = document.createElement('div');
    c.innerHTML = coupon(dish(id)); c.style.cssText = 'position:fixed;z-index:60;pointer-events:none;left:0;top:0;transform-origin:0 0'; document.body.append(c);
    const s = a.width / (goal.offsetWidth || 98);
    goal.animate([{ opacity: hand[id] > 1 ? 1 : 0 }, { opacity: hand[id] > 1 ? 1 : 0, offset: .92 }, { opacity: 1 }], 380);
    c.animate([
      { transform: 'translate(' + a.left + 'px,' + a.top + 'px) scale(' + s + ')' },
      { transform: 'translate(' + (a.left - 8) + 'px,' + (a.top + 10) + 'px) rotate(-9deg) scale(' + s * 1.06 + ')', offset: .28, easing: 'cubic-bezier(.4,0,.4,1)' },
      { transform: 'translate(' + b.left + 'px,' + b.top + 'px) rotate(2deg) scale(1)' }], { duration: 380, easing: 'ease-out' }).onfinish = () => c.remove();
  }
  function putBack(id) {
    hand[id]--; if (hand[id] <= 0) { delete hand[id]; order = order.filter(q => q !== id); }
    lead = ''; drawHand(); drawPill();
  }
  function start() { sent = null; hand = {}; order = []; chosen = null; lead = ''; parcel = false; turning = false; fanKey = ''; draw(); }

  // ---- the little pill for those who take a coupon further down ----
  let seen = true, taken = false;
  let sendSeen = false, bagKey = '';
  function drawPill() {
    drawBag(); const n = count(hand); $('pill').hidden = seen || !taken || !n || !!sent; $('pill').textContent = say().coupons(n) + ', ' + rupees(total(hand, parcel)) + ' · ' + say().look;
  }
  // phones: the order with its sum stays in the bar until the real button is on the screen
  function drawBag() {
    const n = count(hand), sum = rupees(total(hand, parcel)), b = $('bag');
    b.hidden = !n || !!sent || sendSeen || (seen && neverMeet(hand));
    if (bagKey !== lang + sum) { b.innerHTML = '<span>' + say().order + '</span> <b>' + sum + '</b>'; if (bagKey && !calm.matches) { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); } bagKey = lang + sum; }
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { sendSeen = es[0].intersectionRatio > .8; drawBag(); }, { rootMargin: '0px 0px -52px 0px', threshold: [0, .8, .9, 1] }).observe($('send'));
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; drawPill(); }).observe($('palm'));

  async function copy(id, btn) {
    const el = $(id); let ok = false;
    try { await navigator.clipboard.writeText(el.textContent); ok = true; } catch {
      const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try { ok = document.execCommand('copy'); } catch { ok = false; }
    }
    btn.textContent = ok ? say().copied : say().hold; setTimeout(() => { if (btn.isConnected) btn.textContent = say().copy; }, 2500);
  }

  // ---- what would happen: nothing here dials or sends ----
  let slipKind = null;
  function slip(kind) {
    slipKind = kind; const w = say(), msg = t => '<p class="msg" id="msg2">' + esc(t) + '</p><div class="acts"><button type="button" class="plain" data-copy="msg2">' + w.copy + '</button>';
    const shut = '<button type="button" class="plain" data-shut>' + w.close + '</button></div>', h = t => '<h2 id="slipT">' + t + '</h2>';
    const slot = !sent && count(hand) && !neverMeet(hand) ? keep(now, hand, chosen) : null;
    const wayText = document.querySelector('#way .txt p:nth-of-type(2)').innerHTML;
    $('slipIn').innerHTML = kind === 'call' ? h(w.call) + '<p class="t">' + esc(sign(now, lang)) + '</p><div class="acts">' + shut
      : kind === 'way' ? h(w.map) + '<p class="t">' + wayText + '</p><div class="acts"><button type="button" class="plain" data-go="way">' + w.sketch + '</button>' + shut
      : h(w.would) + msg(kind === 'many' ? w.many : sent ? message(sent.now, sent, lang) : slot ? message(now, { hand, slot, parcel, name: $('name').value }, lang) : w.ask) + shut;
    const d = $('slip'); if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  }
  const shutSlip = () => { const d = $('slip'); if (d.close) d.close(); else d.removeAttribute('open'); };
  const showTray = () => { if ($('pads').getBoundingClientRect().top < 0) $('pads').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' }); };
  const go = id => { const e = $(id); e.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); };

  document.addEventListener('click', ev => {
    const b = ev.target.closest('button, a'); if (ev.target === $('slip')) return shutSlip(); if (!b) return;
    const q = b.dataset; now = clockNow();
    if (q.pad) add(q.pad, b);
    else if (q.take) { taken = true; add(q.take); }
    else if (q.back) putBack(q.back);
    else if (q.part) { hand = onlyPart(hand, q.part); order = order.filter(id => hand[id]); lead = ''; chosen = null; drawHand(); drawPill(); $('send').focus({ preventScroll: true }); }
    else if (q.ses) { const c = choices(now, hand).find(x => x.day + x.sid === q.ses); if (c) { chosen = { day: c.day, sid: c.sid, min: c.marks[0] }; } drawHand(); }
    else if (q.turn) {
      const slot = keep(now, hand, chosen), c = slot && choices(now, hand).find(x => x.day === slot.day && x.sid === slot.sid), [band, dir] = q.turn.split(',');
      if (c) chosen = { day: c.day, sid: c.sid, min: turn(c.marks, slot.min, band, +dir) }; drawHand();
    }
    else if (q.would) slip(q.would);
    else if (q.copy) copy(q.copy, b);
    else if ('shut' in q) shutSlip();
    else if (q.go) { shutSlip(); go(q.go); }
    else if ('fresh' in q) { start(); showTray(); $('pads').querySelector('button').focus({ preventScroll: true }); }
    else if (b.id === 'eat' || b.id === 'parcel') { parcel = b.id === 'parcel'; drawHand(); drawPill(); }
    else if (b.id === 'other') { turning = !turning; drawHand(); }
    else if (b.id === 'empty') { start(); showTray(); }
    else if (b.id === 'many') slip('many');
    else if (b.id === 'pill' || b.id === 'bag') go('palm');
    else if (b.id === 'send') {
      const slot = drawHand(); if (!slot) return;
      sent = { now, hand: { ...hand }, slot, parcel, name: $('name').value };
      store.set('hand', sent.hand); store.set('name', sent.name.trim().slice(0, 30));
      draw(); $('palm').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); $('sent').querySelector('h2').focus({ preventScroll: true });
    }
    else if (b.id === 'lang') {
      lang = lang === 'hi' ? 'en' : 'hi'; const at = /at=[^&]*/.exec(location.hash);
      const h = [lang === 'hi' ? 'hi' : '', at ? at[0] : ''].filter(Boolean).join('&');
      try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch { /* inside a closed frame */ }
      drawStill(); draw();
    }
    else if (b.tagName === 'A' && b.hash) { ev.preventDefault(); go(b.hash.slice(1)); }
  });
  $('name').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  addEventListener('hashchange', () => { const l = /[#&]hi\b/.test(location.hash) ? 'hi' : 'en'; if (l !== lang) { lang = l; drawStill(); draw(); } });
  let tw; addEventListener('resize', () => { clearTimeout(tw); tw = setTimeout(() => { fitNames(); if (!sent) drawFan(); }, 120); });
  const tick = () => { now = clockNow(); drawClock(); drawTray(); if (!sent) drawHand(); };
  setInterval(tick, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

  const nm = store.get('name'); if (typeof nm === 'string') $('name').value = nm.slice(0, 30);
  drawStill(); draw();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNames);
})();
