(() => {
'use strict';
// Do Choti, ladies' salon in Pune: the rules of the two plaits.
// Pure functions: no page, no clock of their own, no network.
// Every time is Indian time, written as minutes after midnight (3:30 pm = 930). A day is 'YYYY-MM-DD'.

const SHOP = {
  open: 630, close: 1170,       // 10:30 am to 7:30 pm
  closedWeekday: 2,             // Tuesday (Sunday is 0)
  extraClosed: [],              // festival days, e.g. ['2027-10-29']
  brideDays: [                  // days that belong to a bride, nobody else can come: [first, last]. The sisters send them.
    ['2027-01-24', '2027-01-25'], ['2027-02-10', '2027-02-12'], ['2027-02-20', '2027-02-22'], ['2027-02-27', '2027-02-28'],
    ['2027-04-22', '2027-04-25'], ['2027-05-07', '2027-05-09'], ['2027-05-13', '2027-05-16'], ['2027-05-21', '2027-05-23'],
    ['2027-06-11', '2027-06-13'], ['2027-06-19', '2027-06-20'], ['2027-11-20', '2027-11-21'], ['2027-11-24', '2027-11-26'],
    ['2027-12-11', '2027-12-13'],
  ],
  phoneFrom: 600,               // the phone is read from 10:00 am, half an hour before the door opens
  lead: 60,                     // a message in the day: the earliest start is one hour later (30 to answer, 30 to come)
  step: 30,                     // a start every half hour
  turn: 10,                     // one turn of the plait is ten minutes
  ahead: 90,                    // days ahead that can be asked for
  // How many of the three chairs are usually free, from this minute on. The sisters told us, it is not a live count.
  usual: {
    plain:   [[630, 2], [990, 1], [1020, 0], [1110, 1]],             // Mon, Wed, Thu: full 5 to 6:30 pm
    friday:  [[630, 2], [900, 1], [990, 0], [1110, 1]],              // Fri: full 4:30 to 6:30 pm
    weekend: [[630, 1], [660, 0], [780, 1], [960, 0], [1140, 1]],    // Sat, Sun: full 11 am to 1 pm and 4 to 7 pm
  },
};

// How long is the hair? Asked only when wash, cut or spa is chosen. Position 0, 1, 2 in min and price below.
const HAIR = [
  { id: 'shoulder', en: 'to the shoulder',           hi: 'कंधे तक' },
  { id: 'back',     en: 'to the middle of the back', hi: 'पीठ तक' },
  { id: 'waist',    en: 'to the waist',              hi: 'कमर तक' },
];

// In the sisters' order on the rack. work = the order in which it is done (1 first). pair = only one of the two at a time.
const RIBBONS = [
  { id: 'brow',   work: 3, pair: 'thread', min: 10, price: 50,   en: 'Eyebrows',              hi: 'आइब्रो' },
  { id: 'face',   work: 3, pair: 'thread', min: 20, price: 150,  en: 'Full face threading',   hi: 'फ़ुल फ़ेस थ्रेडिंग' },
  { id: 'arms',   work: 1, min: 30, price: 350,                  en: 'Full arms wax',         hi: 'फ़ुल आर्म्स वैक्स' },
  { id: 'half',   work: 2, pair: 'legs', min: 20, price: 250,    en: 'Half legs wax',         hi: 'हाफ़ लेग वैक्स' },
  { id: 'full',   work: 2, pair: 'legs', min: 40, price: 400,    en: 'Full legs wax',         hi: 'फ़ुल लेग वैक्स' },
  { id: 'cut',    work: 6, hair: true, min: [30, 30, 40], price: [300, 350, 400],  en: 'Hair cut',  hi: 'हेयर कट' },
  { id: 'wash',   work: 5, hair: true, min: [20, 20, 30], price: [150, 200, 250],  en: 'Hair wash', hi: 'हेयर वॉश' },
  { id: 'spa',    work: 5, hair: true, min: [60, 60, 70], price: [700, 850, 1000], en: 'Hair spa',  hi: 'हेयर स्पा', restAt: 20, rest: 20 },
  { id: 'clean',  work: 4, pair: 'skin', min: 40, price: 400,    en: 'Clean-up',              hi: 'क्लीन-अप' },
  { id: 'facial', work: 4, pair: 'skin', min: 60, price: 800,    en: 'Facial',                hi: 'फ़ेशियल' },
  { id: 'palms',  work: 8, pair: 'mehndi', min: 30, price: 300,  en: 'Mehndi on the palms',   hi: 'हथेलियों पर मेहंदी' },
  { id: 'hands',  work: 8, pair: 'mehndi', min: 60, price: 600,  en: 'Mehndi on both sides',  hi: 'दोनों तरफ़ मेहंदी' },
  { id: 'party',  work: 7, min: 60, price: 2000,                 en: 'Party make-up',         hi: 'पार्टी मेकअप' },
];
const ribbon = id => RIBBONS.find(r => r.id === id);
const of = (v, hair) => Array.isArray(v) ? v[hair] : v;
const minutesOf = (id, hair = 0) => of(ribbon(id).min, hair);
const priceOf = (id, hair = 0) => of(ribbon(id).price, hair);

// A plait: { items: ['brow', 'cut'], hair: 0 }. A visit: one plait, or two when somebody comes along.
const START = { items: ['brow', 'cut'], hair: 0 };        // what hangs there when the page opens: 40 minutes, ₹350

// ---- days -------------------------------------------------------------------------------------------
function ist(date) {                       // a JS Date -> Indian day and minute, whatever the phone says
  const t = new Date(date.getTime() + 330 * 60000);
  return { day: t.toISOString().slice(0, 10), min: t.getUTCHours() * 60 + t.getUTCMinutes() };
}
// For looking at the page at another hour: ...index.html#at=2026-12-30T14:05 (Indian time), also '#hi&at=...'
function nowFrom(hash) {
  const m = /(?:^|[#&])at=(\d{4}-\d\d-\d\d)T(\d\d):(\d\d)/.exec(hash || '');
  return m ? { day: m[1], min: m[2] * 60 + +m[3] } : ist(new Date());
}
const weekday = day => new Date(day + 'T00:00:00Z').getUTCDay();
const plus = (day, n) => new Date(Date.parse(day + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
const isClosed = day => weekday(day) === SHOP.closedWeekday || SHOP.extraClosed.includes(day);
const isBride = day => !isClosed(day) && SHOP.brideDays.some(([a, b]) => day >= a && day <= b);
const isOpen = day => !isClosed(day) && !isBride(day);
function nextOpenDay(day) { let d = plus(day, 1); while (!isOpen(d)) d = plus(d, 1); return d; }

// Chairs that are usually free at this minute of this day: 0, 1 or 2. Outside the hours: 0.
function chairs(day, min) {
  if (!isOpen(day) || min < SHOP.open || min >= SHOP.close) return 0;
  const w = weekday(day), t = w === 0 || w === 6 ? SHOP.usual.weekend : w === 5 ? SHOP.usual.friday : SHOP.usual.plain;
  let n = 0; for (const [from, free] of t) if (min >= from) n = free; return n;
}

// ---- choosing ---------------------------------------------------------------------------------------
// A tap on a ribbon. Returns the new list and, if something was put right, why ('washIn').
function tap(items, id) {
  if (items.includes(id)) return { items: items.filter(x => x !== id), said: null };
  if (id === 'wash' && items.includes('spa')) return { items: items.slice(), said: 'washIn' };  // the wash is part of the spa
  const pair = ribbon(id).pair;
  let next = items.filter(x => !pair || ribbon(x).pair !== pair), said = null;                  // of a pair the last tap counts
  if (id === 'spa' && next.includes('wash')) { next = next.filter(x => x !== 'wash'); said = 'washIn'; }
  return { items: [...next, id], said };
}
const asksHair = items => items.some(id => ribbon(id).hair);

// ---- braiding: the order of the work, the minutes, the price ------------------------------------------
// parts: what is done from which minute of the sitting. Threading slips into the 20 minutes in which the spa cream works,
// unless a clean-up or facial is chosen too: then it has to come before the face treatment.
function braid({ items, hair = 0 }) {
  const list = items.map(ribbon).sort((a, b) => a.work - b.work);
  const thread = list.find(r => r.pair === 'thread'), spa = list.find(r => r.id === 'spa');
  const slips = !!(thread && spa && !list.some(r => r.pair === 'skin'));
  const parts = []; let at = 0, price = 0;
  for (const r of list) {
    const min = minutesOf(r.id, hair); price += priceOf(r.id, hair);
    if (slips && r === thread) continue;
    parts.push({ id: r.id, from: at, min, inside: null });
    if (slips && r === spa) parts.push({ id: thread.id, from: at + spa.restAt, min: minutesOf(thread.id, hair), inside: 'spa' });
    at += min;
  }
  return { parts, min: at, turns: at / SHOP.turn, price, slips };
}
// Turn by turn, for the drawing: which ribbons run through turn 1, 2, 3 ... One ribbon, or two where the threading slips in.
function turns(plait) {
  const b = braid(plait), out = [];
  for (let m = 0; m < b.min; m += SHOP.turn) out.push(b.parts.filter(p => m >= p.from && m < p.from + p.min).map(p => p.id));
  return out;
}

// ---- the visit: one plait or two ----------------------------------------------------------------------
const filled = visit => visit.filter(p => p && p.items.length);
const sitting = visit => Math.max(0, ...filled(visit).map(p => braid(p).min));       // two are done side by side: the longer one counts
const total = visit => filled(visit).reduce((s, p) => s + braid(p).price, 0);
const need = (visit, m) => filled(visit).filter(p => braid(p).min > m).length;              // chairs needed m minutes after the start

// Is a chair (or two) usually free for that long? { free } or { free: false, from: the minute where it is not, chairs }
function seat(day, start, visit) {
  for (let m = 0; m < sitting(visit); m += SHOP.turn) {
    const c = chairs(day, start + m); if (c < need(visit, m)) return { free: false, from: start + m, chairs: c };
  }
  return { free: true };
}

// ---- when ---------------------------------------------------------------------------------------------
// The first start that can be asked for at all, whatever is chosen.
function earliest(now) {
  if (isOpen(now.day) && now.min < SHOP.phoneFrom) return { day: now.day, min: SHOP.open };
  if (isOpen(now.day)) {
    const m = Math.max(SHOP.open, Math.ceil((now.min + SHOP.lead) / SHOP.step) * SHOP.step);
    if (m < SHOP.close) return { day: now.day, min: m };
  }
  return { day: nextOpenDay(now.day), min: SHOP.open };
}
// Every half hour of a day: 'free' (usually a chair for that long), 'busy' (can be asked for, usually full),
// 'late' (would end after 7:30 pm), 'soon' (too soon or over).
function hours(now, day, visit) {
  const e = earliest(now), long = sitting(visit), out = [];
  for (let m = SHOP.open; m < SHOP.close; m += SHOP.step) {
    const soon = !isOpen(day) || day < e.day || (day === e.day && m < e.min), late = m + long > SHOP.close;
    out.push({ min: m, state: soon ? 'soon' : late ? 'late' : seat(day, m, visit).free ? 'free' : 'busy' });
  }
  return out;
}
const can = h => h.state === 'free' || h.state === 'busy';
function dayState(now, day, visit) {      // 'open' | 'closed' (Tuesday) | 'bride' | 'over' (nothing left that day)
  if (day < now.day || day > plus(now.day, SHOP.ahead)) return 'over';
  if (isClosed(day)) return 'closed';
  if (isBride(day)) return 'bride';
  return hours(now, day, visit).some(can) ? 'open' : 'over';
}
// Two weeks from today, two rows of seven. quiet = there is a start with a chair usually free for that long.
const days = (now, visit, n = 14) => Array.from({ length: n }, (_, i) => {
  const day = plus(now.day, i);
  return { day, state: dayState(now, day, visit), quiet: hours(now, day, visit).some(h => h.state === 'free') };
});
// The first start with a chair usually free for that long. If there is none in 90 days: the first start of all.
function suggest(now, visit, fromDay = now.day) {
  for (let i = 0, d = fromDay; i <= SHOP.ahead; i++, d = plus(d, 1)) {
    const h = hours(now, d, visit).find(x => x.state === 'free'); if (h) return { day: d, min: h.min };
  }
  for (let i = 0, d = fromDay; i <= SHOP.ahead; i++, d = plus(d, 1)) {
    const h = hours(now, d, visit).find(can); if (h) return { day: d, min: h.min };
  }
  return null;
}
// The customer has picked a start and changes her ribbons, or the clock moves on. It stays as long as it is possible,
// otherwise it moves to the nearest possible start of the same day, otherwise to suggest(). moved says that it did.
function keep(now, slot, visit) {
  const list = slot ? hours(now, slot.day, visit).filter(can) : [];
  if (list.some(h => h.min === (slot && slot.min))) return { slot, moved: false };
  if (list.length) {
    const near = list.reduce((a, b) => Math.abs(b.min - slot.min) < Math.abs(a.min - slot.min) ? b : a);
    return { slot: { day: slot.day, min: near.min }, moved: true };
  }
  return { slot: suggest(now, visit), moved: !!slot };
}
// She taps another day: the hour she had stays if it is possible there, else the first usually free start, else the first possible one.
function onDay(now, day, visit, min = null) {
  const list = hours(now, day, visit).filter(can), h = list.find(x => x.min === min) || list.find(x => x.state === 'free') || list[0];
  return h ? { day, min: h.min } : null;
}
// For a busy start: the last free start before it and the first free one after it on that day, else the next free one later on.
function around(now, slot, visit) {
  const f = hours(now, slot.day, visit).filter(h => h.state === 'free').map(h => ({ day: slot.day, min: h.min }));
  const two = [f.filter(h => h.min < slot.min).pop(), f.find(h => h.min > slot.min)].filter(Boolean);
  if (two.length) return two;
  const s = suggest(now, visit, plus(slot.day, 1)); return s ? [s] : [];
}

// ---- words ----------------------------------------------------------------------------------------------
const WD = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'] };
const MO = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'] };
const dayText = (day, l = 'en') => `${WD[l][weekday(day)]} ${+day.slice(8)} ${MO[l][+day.slice(5, 7) - 1]}`;
const digits = m => `${(Math.floor(m / 60) + 11) % 12 + 1}` + (m % 60 ? ':' + String(m % 60).padStart(2, '0') : '');
const part = m => m < 720 ? 'सुबह' : m < 960 ? 'दोपहर' : m < 1200 ? 'शाम' : 'रात';
// 930 -> '3:30 pm' / 'दोपहर 3:30 बजे'. short = without the part of the day in Hindi: '3:30 बजे'
const time = (m, l = 'en', short = false) => l === 'hi' ? (short ? '' : part(m) + ' ') + digits(m) + ' बजे'
  : m === 720 ? '12 noon' : digits(m) + (m < 720 ? ' am' : ' pm');
function long(min, l = 'en') {
  const h = Math.floor(min / 60), m = min % 60;
  if (l === 'hi') return [h && `${h} ${h > 1 ? 'घंटे' : 'घंटा'}`, m && `${m} मिनट`].filter(Boolean).join(' ');
  return [h && `${h} hour${h > 1 ? 's' : ''}`, m && `${m} minutes`].filter(Boolean).join(' ');
}
const rupees = n => '₹' + n.toLocaleString('en-IN');
const when = (now, slot, l = 'en') => {     // 'today at 3:30 pm' / 'आज दोपहर 3:30 बजे'
  const d = slot.day === now.day ? ['today', 'आज'] : slot.day === plus(now.day, 1) ? ['tomorrow', 'कल'] : [dayText(slot.day), dayText(slot.day, 'hi') + ' को'];
  return l === 'hi' ? `${d[1]} ${time(slot.min, 'hi')}` : `${d[0]} at ${time(slot.min)}`;
};

// The door: the line under the name.
function doorText(now, l = 'en') {
  const hi = l === 'hi';
  if (isOpen(now.day) && now.min >= SHOP.open && now.min < SHOP.close) return hi ? `अभी खुला है, ${time(SHOP.close, 'hi')} तक` : `Open now, until ${time(SHOP.close)}`;
  const next = isOpen(now.day) && now.min < SHOP.open ? now.day : nextOpenDay(now.day), w = when(now, { day: next, min: SHOP.open }, l);
  if (isBride(now.day) && now.min < SHOP.close) return hi ? `आज हम दुल्हन के साथ हैं, ${w} खुलेगा` : `Today we are with a bride, open again ${w}`;
  if (weekday(now.day) === SHOP.closedWeekday) return hi ? `मंगलवार को बंद, ${w} खुलेगा` : `Closed on Tuesdays, open again ${w}`;
  return hi ? `अभी बंद है, ${w} खुलेगा` : `Closed now, opens ${w}`;
}
// For somebody who stands downstairs right now. Empty while the door is shut and in the last ten minutes.
function nowText(now, l = 'en') {
  if (!isOpen(now.day) || now.min < SHOP.open || now.min > SHOP.close - 20) return '';
  const c = chairs(now.day, now.min);
  return (l === 'hi' ? ['इस समय अक्सर तीनों कुर्सियाँ भरी रहती हैं।', 'इस समय अक्सर एक कुर्सी खाली रहती है।', 'इस समय अक्सर जगह रहती है, सीधे ऊपर आ जाइए।']
    : ['Right now all three chairs are usually taken.', 'Right now one chair is usually free.', 'Right now it is usually quiet, just come up.'])[c];
}
// The answer to "Can I come at five?"
const askText = (slot, visit, l = 'en') => filled(visit).length > 1
  ? (l === 'hi' ? `हम दोनों ${time(slot.min, 'hi', true)} आ सकते हैं?` : `Can we come at ${time(slot.min)}?`)
  : (l === 'hi' ? `${time(slot.min, 'hi', true)} आ सकती हूँ?` : `Can I come at ${time(slot.min)}?`);
function answerText(now, slot, visit, l = 'en') {
  const hi = l === 'hi', s = seat(slot.day, slot.min, visit), two = filled(visit).length > 1;
  if (s.free) return two ? (hi ? 'इस समय अक्सर दो कुर्सियाँ खाली रहती हैं।' : 'Usually two chairs are free then.')
    : (hi ? 'इस समय अक्सर एक कुर्सी खाली रहती है।' : 'Usually a chair is free then.');
  const t = hi ? time(s.from, 'hi', true) : time(s.from);
  const why = s.chairs === 1 ? (hi ? `${t} अक्सर एक ही कुर्सी खाली रहती है।` : `At ${t} usually only one chair is free.`)
    : s.from > slot.min ? (hi ? `${t} से अक्सर तीनों कुर्सियाँ भरी रहती हैं।` : `From ${t} all three chairs are usually taken.`)
    : (hi ? `${t} सब एक साथ आ जाती हैं।` : `At ${t} everybody comes at once.`);
  const list = around(now, slot, visit).map(a => a.day === slot.day ? (hi ? time(a.min, 'hi', true) : time(a.min)) : when(now, a, l));
  return list.length ? why + (hi ? ` अक्सर खाली: ${list.join(' या ')}।` : ` Usually free: ${list.join(' or ')}.`) : why;
}
// At most one line under the plait, the first that is true.
const NOTES = {
  washIn: ['The wash is already part of the hair spa.', 'हेयर स्पा में वॉश शामिल है।'],
  slips: ['We do the threading while the cream works in your hair. It costs no extra minute.', 'बालों में क्रीम लगी रहती है, उतने में थ्रेडिंग हो जाती है। अलग से समय नहीं लगता।'],
  early: ['Mehndi and party on one day? You would go with wet hands. Come for it a day or two before, then it is also darkest.', 'मेहंदी और पार्टी एक ही दिन? हाथ गीले रह जाएँगे। एक-दो दिन पहले लगवा लीजिए, तब तक रंग भी गहरा हो जाएगा।'],
  hands: ['Pay before the mehndi. After it you can neither open your purse nor ride your scooter.', 'पैसे मेहंदी से पहले दे दीजिए। बाद में न पर्स खुलेगा, न स्कूटी चलेगी।'],
  oil: ['Oil in your hair? Then add the wash.', 'बालों में तेल लगा है? तो हेयर वॉश भी जोड़ लीजिए।'],
};
function noteId(visit, said = null) {
  if (said) return said;
  const v = filled(visit), some = f => v.some(p => f(p.items));
  const mehndi = i => i.includes('palms') || i.includes('hands');
  return v.some(p => braid(p).slips) ? 'slips' : some(i => mehndi(i) && i.includes('party')) ? 'early' : some(mehndi) ? 'hands'
    : some(i => i.includes('cut') && !i.includes('wash') && !i.includes('spa')) ? 'oil' : null;
}
const noteText = (id, l = 'en') => id ? NOTES[id][l === 'hi' ? 1 : 0] : '';
// keep() has moved the start. why: 'longer' (she added a ribbon) or 'clock' (the page stayed open and the hour is over).
function movedText(now, slot, visit, why = 'longer', l = 'en') {
  const hi = l === 'hi', to = when(now, slot, l);
  if (why === 'clock') return hi ? `वह समय निकल गया। अब ${to}।` : `That start is over. Now it is ${to}.`;
  return hi ? `अब कुल ${long(sitting(visit), 'hi')} का काम है और ${time(SHOP.close, 'hi', true)} हम बंद करते हैं। इसलिए नया समय: ${to}।`
    : `That is ${long(sitting(visit))} of work now, and we close at ${time(SHOP.close)}. New start: ${to}.`;
}

// ---- the finished WhatsApp message ------------------------------------------------------------------------
const line = (p, l) => braid(p).parts.slice().sort((a, b) => ribbon(a.id).work - ribbon(b.id).work)
  .map((x, i) => i && l === 'en' ? ribbon(x.id).en[0].toLowerCase() + ribbon(x.id).en.slice(1) : ribbon(x.id)[l]).join(', ')
  + (asksHair(p.items) ? (l === 'hi' ? ` (बाल ${HAIR[p.hair || 0].hi})` : ` (hair ${HAIR[p.hair || 0].en})`) : '');
// also = a second start that suits her too, only offered for a busy start: { day, min }
function message(visit, slot, { name = '', also = null } = {}, l = 'en') {
  const v = filled(visit), hi = l === 'hi', out = [], end = slot.min + sitting(v);
  const at = s => hi ? `${dayText(s.day, 'hi')} को ${time(s.min, 'hi')}` : `on ${dayText(s.day)} at ${time(s.min)}`;
  const second = also && (hi ? `यह समय भरा हो, तो ${also.day === slot.day ? time(also.min, 'hi', true) : at(also)} भी ठीक है।`
    : `If that is full, ${also.day === slot.day ? time(also.min) : dayText(also.day) + ', ' + time(also.min)} is fine too.`);
  if (v.length > 1) {
    out.push(hi ? `नमस्ते दो चोटी, क्या हम दो लोग ${at(slot)} आ सकते हैं?` : `Hello Do Choti, can two of us come ${at(slot)}?`);
    if (second) out.push(second);
    v.forEach((p, i) => { const b = braid(p); out.push(`${i + 1}. ${line(p, l)}: ${long(b.min, l)}, ${rupees(b.price)}`); });
    out.push(hi ? `दोनों ${time(end, 'hi', true)} तक, कुल ${rupees(total(v))}` : `Both done by ${time(end)}. Together ${rupees(total(v))}.`);
  } else {
    out.push(hi ? `नमस्ते दो चोटी, क्या मैं ${at(slot)} आ सकती हूँ?` : `Hello Do Choti, can I come ${at(slot)}?`);
    if (second) out.push(second);
    out.push(line(v[0], l));
    out.push(hi ? `${long(sitting(v), 'hi')}, ${time(end, 'hi', true)} तक, ${rupees(total(v))}` : `${long(sitting(v))}, until ${time(end)}. ${rupees(total(v))}.`);
  }
  const n = name.replace(/\s+/g, ' ').trim().slice(0, 40); if (n) out.push((hi ? 'नाम: ' : 'Name: ') + n);
  out.push(hi ? 'कृपया OK लिख दीजिए।' : 'Please reply OK.');
  return out.join('\n');
}
// The bride has her own short way: a date, no hours, no price in the plait. 'taken' = another bride has that day.
const brideState = (now, day) => day <= now.day || day > plus(now.day, 400) ? 'no' : SHOP.brideDays.some(([a, b]) => day >= a && day <= b) ? 'taken' : 'ask';
function brideMessage(day, { name = '' } = {}, l = 'en') {
  const hi = l === 'hi', y = day.slice(0, 4), n = name.replace(/\s+/g, ' ').trim().slice(0, 40);
  return [hi ? `नमस्ते दो चोटी, मेरी शादी ${dayText(day, 'hi')} ${y} को है।` : `Hello Do Choti, my wedding is on ${dayText(day)} ${y}.`,
    hi ? 'क्या वह दिन मेरे लिए खाली है? मेकअप, बाल और साड़ी, और उससे पहले मेहंदी।' : 'Is that day free for me? Make-up, hair and sari, and mehndi before it.',
    n && (hi ? 'नाम: ' : 'Name: ') + n, hi ? 'फ़ोन कीजिए या यहीं लिख दीजिए।' : 'Please call me or write here.'].filter(Boolean).join('\n');
}

// ================================================================================================
// The page. Everything above is the sisters' rules, everything below draws and answers.
// ================================================================================================
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const HASH = location.hash;                       // read once: '#hi' opens Hindi, '#at=2026-12-30T14:05' another hour
const clock = () => nowFrom(HASH);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const store = {
  get() { try { return JSON.parse(localStorage.getItem('dochoti') || 'null'); } catch { return null; } },
  set(v) { try { localStorage.setItem('dochoti', JSON.stringify(v)); } catch { /* private window: fine */ } },
};

let lang = /(^|[#&])hi(&|$)/.test(HASH) ? 'hi' : 'en';
const L = (en, hi) => lang === 'hi' ? hi : en;

// The order on the rack: what is asked for most hangs in front.
const RACK = ['brow', 'face', 'cut', 'wash', 'spa', 'arms', 'half', 'full', 'clean', 'facial', 'palms', 'hands', 'party'];
const DESC = {
  brow: ['Shaped with cotton thread.', 'सूती धागे से शेप।'],
  face: ['Eyebrows, forehead, upper lip, chin and sides.', 'आइब्रो, माथा, अपर लिप, ठोड़ी और साइड।'],
  arms: ['Whole arms, with underarms.', 'पूरे हाथ, अंडरआर्म्स के साथ।'],
  half: ['Up to the knee.', 'घुटने तक।'],
  full: ['The whole leg.', 'पूरे पैर।'],
  cut: ['Straight, U, layers or step: the price goes by length, not by style.', 'सीधा, यू, लेयर या स्टेप: दाम लंबाई से है, स्टाइल से नहीं।'],
  wash: ['Shampoo, conditioner, dried.', 'शैंपू, कंडीशनर, फिर सुखाना।'],
  spa: ['Wash, head massage, twenty minutes of cream under a warm towel, rinse, dry.', 'वॉश, सिर की मालिश, बीस मिनट गरम तौलिए में क्रीम, फिर धोकर सुखाना।'],
  clean: ['Steam, scrub, face pack.', 'भाप, स्क्रब, फ़ेस पैक।'],
  facial: ['The clean-up, then a long massage of face, neck and shoulders, and a fruit pack.', 'क्लीन-अप, फिर चेहरे, गर्दन और कंधों की मालिश और फ़्रूट पैक।'],
  palms: ['Both palms, up to the wrist.', 'दोनों हथेलियाँ, कलाई तक।'],
  hands: ['Both hands, front and back, up to the wrist.', 'दोनों हाथ, आगे-पीछे, कलाई तक।'],
  party: ['Make-up and hair. Bring your earrings.', 'मेकअप और हेयर स्टाइल। झुमके साथ लाइए।'],
};
// Every ribbon has its own colour and its own weave: [middle, light, shade, weave, weave colour]
const SILK = {
  brow:   ['#f6efdf', '#ffffff', '#cbbd9d', 'thread', '#c9b893'],
  face:   ['#f6efdf', '#ffffff', '#cbbd9d', 'edge', '#c4142c'],
  cut:    ['#c4142c', '#ff6a63', '#7d0618', 'plain', ''],
  wash:   ['#86c8ea', '#dcf4ff', '#4a8db3', 'plain', ''],
  spa:    ['#0f6a47', '#4fb98a', '#053f29', 'plain', ''],
  arms:   ['#ffd02f', '#fff4b0', '#cf9500', 'plain', ''],
  half:   ['#ffd02f', '#fff4b0', '#cf9500', 'dots', '#7a2a0c'],
  full:   ['#ffd02f', '#fff4b0', '#cf9500', 'stripes', '#a8480f'],
  clean:  ['#f283ab', '#ffd3e2', '#b8446f', 'plain', ''],
  facial: ['#f283ab', '#ffd3e2', '#b8446f', 'checks', '#fff3f7'],
  palms:  ['#a9b83f', '#e2ea9a', '#6c7a18', 'plain', ''],
  hands:  ['#a9b83f', '#e2ea9a', '#6c7a18', 'vine', '#3c2409'],
  party:  ['#cfd3d8', '#ffffff', '#868d97', 'sequins', '#ffffff'],
};

// ---- what the customer has chosen ----------------------------------------------------------------
const st = { plaits: [{ items: START.items.slice(), hair: 0 }], on: 0, slot: null, picked: false, also: null, said: null, moved: null, last: 'cut', sent: false, open: 'start' };
const kept = store.get();
if (kept && Array.isArray(kept.items)) {
  const items = kept.items.filter(id => ribbon(id)).reduce((l, id) => l.includes(id) ? l : tap(l, id).items, []);
  if (items.length) { st.plaits[0] = { items, hair: [0, 1, 2].includes(kept.hair) ? kept.hair : 0 }; st.open = 'again'; st.last = items[items.length - 1]; }
}
const visit = () => st.plaits;
const has = () => filled(visit()).length > 0;

function settle(why) {                            // after every tap and every 20 seconds
  if (st.sent) return;
  const now = clock();
  if (!has()) { st.also = null; return; }
  if (!st.picked || !st.slot) st.slot = suggest(now, visit());
  else {
    const r = keep(now, st.slot, visit());
    if (r.moved) { st.moved = why; st.also = null; }
    st.slot = r.slot;
  }
  if (st.also && !(st.slot && !seat(st.slot.day, st.slot.min, visit()).free && around(now, st.slot, visit()).some(a => a.day === st.also.day && a.min === st.also.min))) st.also = null;
}

// ---- drawing the plaits ----------------------------------------------------------------------------
// Three strands. At every crossing one of them comes from the left or the right and lies on top. Three crossings are
// one turn, one turn is ten minutes: so in every ten minutes each strand is seen once, and one of the three is the ribbon.
const BASE = { r: 40, p: 18 };                    // half the width of the plait, distance between two crossings
const cv = $('#plait'), cx = cv.getContext('2d');
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
const dbez = (a, b, c, d, t) => { const u = 1 - t; return 3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c); };
const PAD = 60, sprites = new Map();
let dpr = 1;
function strandShape(side) {                      // the visible part of a strand: from behind, round the outside, to the middle
  const { r, p } = BASE, X = [side * r * .66, side * r * 1.10, side * r * .74, -side * r * .60], Y = [-p * 1.45, -p * .55, p * .95, p * 2.35];
  const wide = t => r * (.07 + .34 * Math.sin(Math.PI / 2 * Math.min(1, t * 2.3)) - .05 * Math.max(0, t - .6));
  return (t, k) => {                              // t along the strand, k across it from -1 (above) to 1 (below)
    const x = bez(...X, t), y = bez(...Y, t), dx = dbez(...X, t), dy = dbez(...Y, t), n = Math.hypot(dx, dy) || 1, w = wide(t) * k;
    return [x + dy / n * -w * side, y - dx / n * -w * side];
  };
}
function trace(c, at, k0, k1, from = 0, to = 1) {
  c.beginPath(); for (let i = 0; i <= 26; i++) c.lineTo(...at(from + (to - from) * i / 26, k0));
  for (let i = 26; i >= 0; i--) c.lineTo(...at(from + (to - from) * i / 26, k1)); c.closePath();
}
function sprite(side, kind, v = 0) {              // one crossing, drawn once and used again
  const key = side + kind + v + dpr; if (sprites.has(key)) return sprites.get(key);
  const o = document.createElement('canvas'), S = PAD * 2; o.width = o.height = S * dpr; const c = o.getContext('2d'); c.scale(dpr, dpr); c.translate(PAD, PAD);
  const at = strandShape(side), rnd = dice(91 + v * 37 + (side > 0 ? 11 : 0)), from = at(.02, 0), to = at(.98, 0);
  const along = stops => { const g = c.createLinearGradient(from[0], from[1], to[0], to[1]); stops.forEach(([s, f]) => g.addColorStop(s, f)); return g; };
  // the shadow it throws on the strand below, then the body of hair
  c.save(); c.shadowColor = 'rgba(20,4,0,.75)'; c.shadowBlur = 5 * dpr; c.shadowOffsetY = 2.5 * dpr; trace(c, at, -1, 1); c.fillStyle = '#150d0f'; c.fill(); c.restore();
  c.save(); trace(c, at, -1, 1); c.clip();
  const shades = [['#120a0d', '#2a2027', '#4d4a5c'], ['#0e080a', '#241a20', '#3a3542'], ['#170d0e', '#33262b', '#6d7184'], ['#1a0f0e', '#3a2822', '#59453f'], ['#0c0709', '#1c1418', '#2a2329']]
    .map(([a, m, h]) => along([[0, a], [.24, m], [.42, h], [.52, h], [.72, m], [1, a]]));
  c.fillStyle = shades[1]; c.fillRect(-PAD, -PAD, S, S);
  c.lineCap = 'round';
  for (let i = 0; i < 84; i++) {
    const k = -1.02 + 2.04 * (i + rnd() * .9) / 84, wob = (rnd() - .5) * .10, a = rnd() * .10, b = 1 - rnd() * .10;
    c.strokeStyle = shades[Math.floor(rnd() * 5)]; c.lineWidth = .5 + rnd() * .8; c.globalAlpha = .55 + rnd() * .45;
    c.beginPath(); for (let j = 0; j <= 14; j++) { const t = a + (b - a) * j / 14; c.lineTo(...at(t, k + wob * Math.sin(t * 5 + k * 3))); } c.stroke();
  }
  c.globalAlpha = 1;
  // the oiled shine lies across all hairs, a little blue
  c.lineWidth = .7; for (let i = 0; i < 26; i++) { const k = -.72 + rnd() * 1.1, m = .40 + rnd() * .12, l = .05 + rnd() * .09; c.strokeStyle = `rgba(${170 + rnd() * 50 | 0},${190 + rnd() * 40 | 0},235,${.16 + rnd() * .36})`; c.beginPath(); for (let j = 0; j <= 6; j++) c.lineTo(...at(m - l + 2 * l * j / 6, k)); c.stroke(); }
  // round: darker at both edges
  for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { c.strokeStyle = 'rgba(8,2,3,.16)'; c.lineWidth = 2.4 * (6 - i); c.beginPath(); for (let j = 0; j <= 16; j++) c.lineTo(...at(j / 16, e * 1.04)); c.stroke(); }
  c.restore();
  if (kind !== 'hair') satin(c, at, kind, along, rnd);
  sprites.set(key, o); return o;
}
function satin(c, at, kind, along, rnd) {         // a ribbon lies flat on its strand, hair looks out above and below
  const [mid, hi, lo, weave, ink] = SILK[kind], K = .80;
  c.save(); c.shadowColor = 'rgba(20,4,0,.55)'; c.shadowBlur = 2.5 * dpr; c.shadowOffsetY = 1 * dpr; trace(c, at, -K, K); c.fillStyle = mid; c.fill(); c.restore();
  c.save(); trace(c, at, -K, K); c.clip();
  c.fillStyle = along([[0, lo], [.16, lo], [.34, mid], [.46, hi], [.56, mid], [.80, mid], [1, lo]]); c.fillRect(-PAD, -PAD, PAD * 2, PAD * 2);
  const row = (k, w, col, a = 0, b = 1) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let j = 0; j <= 18; j++) c.lineTo(...at(a + (b - a) * j / 18, k)); c.stroke(); };
  for (let i = 0; i < 9; i++) row(-K + 2 * K * i / 8, .35, i % 2 ? 'rgba(255,255,255,.20)' : 'rgba(60,10,0,.10)');
  if (weave === 'thread') for (let j = 0; j < 15; j++) { const t = j / 14; c.strokeStyle = ink; c.lineWidth = 1; c.beginPath(); c.moveTo(...at(t, -K)); c.lineTo(...at(t + .09, K)); c.stroke(); }
  if (weave === 'edge') for (const k of [-K, K]) row(k, 7, ink);
  if (weave === 'dots') { c.fillStyle = ink; for (let j = 0; j < 9; j++) for (const k of [-.45, .1, .6]) { const q = at(.06 + j * .115 + (k === .1 ? .057 : 0), k); c.beginPath(); c.arc(q[0], q[1], 1.9, 0, 7); c.fill(); } }
  if (weave === 'stripes') for (const k of [-.5, 0, .5]) row(k, 2.6, ink);
  if (weave === 'checks') { for (const k of [-.52, 0, .52]) row(k, 2, ink); for (let j = 0; j < 10; j++) { const t = j / 9.5; c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.moveTo(...at(t, -K)); c.lineTo(...at(t, K)); c.stroke(); } }
  if (weave === 'vine') { c.strokeStyle = ink; c.lineWidth = 1.4; c.beginPath(); for (let j = 0; j <= 40; j++) c.lineTo(...at(j / 40, .3 * Math.sin(j * .85))); c.stroke(); c.fillStyle = ink; for (let j = 1; j < 12; j++) { const q = at(j / 12, j % 2 ? .5 : -.5); c.beginPath(); c.ellipse(q[0], q[1], 2.8, 1.5, j % 2 ? .6 : -.6, 0, 7); c.fill(); } }
  if (weave === 'sequins') for (let j = 0; j < 15; j++) for (let i = 0; i < 6; i++) { const q = at((j + (i % 2) * .5) / 14.5, -.68 + i * .27), g = rnd(); c.fillStyle = g > .62 ? '#ffffff' : g > .3 ? '#b9c0c9' : '#7f8792'; c.beginPath(); c.arc(q[0], q[1], 2.1, 0, 7); c.fill(); }
  c.fillStyle = along([[0, 'rgba(30,0,0,.35)'], [.2, 'rgba(30,0,0,.05)'], [.45, 'rgba(255,255,255,.22)'], [.6, 'rgba(255,255,255,0)'], [1, 'rgba(30,0,0,.40)']]); c.fillRect(-PAD, -PAD, PAD * 2, PAD * 2);
  c.restore();
}
function brush(c, x, y, s, len) {                 // the loose end below the bow
  const rnd = dice(77);
  for (let i = 0; i < 70; i++) {
    const k = rnd() * 2 - 1, end = len * (1 - Math.abs(k) * .35) * (.72 + rnd() * .3);
    c.strokeStyle = ['#150c0f', '#241a20', '#352b34', '#4b4757', '#1b1013'][Math.floor(rnd() * 5)]; c.lineWidth = (.7 + rnd() * .9) * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + k * 9 * s, y); c.bezierCurveTo(x + k * 21 * s, y + end * .35, x + k * 17 * s, y + end * .7, x + k * 5 * s + 3 * s, y + end); c.stroke();
  }
}
function bow(c, x, y, s, kind) {                  // school plaits end in a bow
  const [mid, hi, lo, weave, ink] = SILK[kind]; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  const paint = (path, gx) => {
    c.save(); c.shadowColor = 'rgba(30,5,0,.45)'; c.shadowBlur = 4 * dpr; c.shadowOffsetY = 2 * dpr; c.fillStyle = mid; c.fill(path); c.restore();
    const g = c.createLinearGradient(0, -20, gx, 22); g.addColorStop(0, hi); g.addColorStop(.35, mid); g.addColorStop(.7, mid); g.addColorStop(1, lo); c.fillStyle = g; c.fill(path);
    c.save(); c.clip(path);
    if (weave === 'edge') { c.strokeStyle = ink; c.lineWidth = 6; c.stroke(path); }
    if (weave === 'dots') { c.fillStyle = ink; for (let a = -44; a < 46; a += 9) for (let b = -30; b < 46; b += 9) { c.beginPath(); c.arc(a + (b / 9 % 2) * 4.5, b, 1.7, 0, 7); c.fill(); } }
    if (weave === 'stripes' || weave === 'checks') { c.strokeStyle = ink; c.lineWidth = 2; for (let a = -60; a < 60; a += 8) { c.beginPath(); c.moveTo(a, -40); c.lineTo(a + 14, 50); c.stroke(); if (weave === 'checks') { c.beginPath(); c.moveTo(-60, a); c.lineTo(60, a + 6); c.stroke(); } } }
    if (weave === 'sequins') { const r = dice(5); for (let a = -46; a < 48; a += 5) for (let b = -30; b < 46; b += 5) { c.fillStyle = r() > .6 ? '#fff' : r() > .4 ? '#aeb5bf' : '#808895'; c.beginPath(); c.arc(a, b, 2, 0, 7); c.fill(); } }
    if (weave === 'vine') { c.strokeStyle = ink; c.lineWidth = 1.3; c.beginPath(); for (let a = -46; a < 48; a++) c.lineTo(a, Math.sin(a / 5) * 5 - 2); c.stroke(); }
    c.restore(); c.strokeStyle = lo; c.lineWidth = .7; c.globalAlpha = .7; c.stroke(path); c.globalAlpha = 1;
  };
  for (const d of [-1, 1]) {
    paint(new Path2D(`M${d * 2} 2 C${d * 10} 14 ${d * 17} 24 ${d * 25} 42 L${d * 17} 38 L${d * 12} 46 C${d * 9} 28 ${d * 3} 14 0 4Z`), d * 10);
  }
  for (const d of [-1, 1]) {
    paint(new Path2D(`M0 0 C${d * 8} -20 ${d * 34} -27 ${d * 42} -13 C${d * 47} -2 ${d * 40} 15 ${d * 28} 14 C${d * 14} 13 ${d * 6} 6 0 0Z`), d * 14);
    c.fillStyle = lo; c.globalAlpha = .55; c.fill(new Path2D(`M${d * 5} -1 C${d * 14} -10 ${d * 26} -13 ${d * 33} -8 C${d * 26} -5 ${d * 16} 1 ${d * 5} 1Z`)); c.globalAlpha = 1;
  }
  paint(new Path2D('M-8 -8 C-3 -11 3 -11 8 -8 C10 -3 10 4 8 9 C3 11 -3 11 -8 9 C-10 4 -10 -3 -8 -8Z'), 6);
  c.restore();
}

// geometry of the column on the right, by width
const EDGE = 18;                     // the canvas reaches a little to the left of its column
const G = { w: 154, h: 700, y0: 200, k: 1 };
const view = [0, 1].map(() => ({ x: 0, size: 1, turns: [], shown: 0, turnH: 54, y0: 200, bow: 'cut', goal: null, stub: false }));
function measure() {
  const box = $('#hang').getBoundingClientRect(); G.w = box.width; G.big = innerWidth >= 700;
  G.k = G.big ? 1.3 : innerWidth < 380 ? .93 : 1; G.y0 = innerWidth >= 1100 ? 128 : G.big ? 176 : innerWidth < 380 ? 168 : 186;
  dpr = Math.min(2, Math.max(1.5, devicePixelRatio || 1));   // more is not seen, only slower
}
const turnHeight = n => 54 * G.k * (n <= 10 ? 1 : Math.max(.5, 10 / n));
const plaitEnd = v => v.y0 + v.shown / 3 * v.turnH;
function place() {                                // where the two hang, and how long they are
  const two = st.plaits.length > 1, long = Math.max(1, ...st.plaits.map(p => braid(p).turns));
  view.forEach((v, i) => {
    const p = st.plaits[i]; v.stub = !p; v.turnH = turnHeight(long);
    v.x = two ? G.w * (i ? .76 : .27) : i ? G.w * (G.big ? .86 : .80) : G.w * (G.big ? .40 : .34);
    v.size = two ? G.k * .84 : i ? G.k * .60 : G.k;
    v.y0 = v.stub ? (G.big ? 80 : G.y0 * .36) : G.y0;
    const next = p ? turns(p) : [], list = p ? braid(p).parts.slice().sort((a, b) => ribbon(a.id).work - ribbon(b.id).work) : [];
    v.goal = { turns: next, bow: list.length ? list[list.length - 1].id : i ? 'wash' : 'cut' };
  });
}
function drawPlait(v) {
  const s = v.size, pitch = v.turnH / 3, sy = Math.min(1.12, pitch / (BASE.p * s)) * s, end = plaitEnd(v), n = Math.floor(v.shown), lean = v.shown - n;
  const stamp = (i, y, kind, dx = 0, alpha = 1) => { const side = i & 1 ? 1 : -1, o = sprite(side, kind, ((i % 3) + 3) % 3); cx.globalAlpha = alpha; cx.drawImage(o, v.x - PAD * s + dx * side, y - PAD * sy, PAD * 2 * s, PAD * 2 * sy); cx.globalAlpha = 1; };
  brush(cx, v.x, end + 12 * s, s, (v.stub ? 58 : 66) * s);
  const plain = BASE.p * s;                        // above the first ribbon the hair is braided at its natural pitch
  const up = Math.ceil((v.y0 + 60) / plain);
  for (let i = -up; i < 0; i++) { const y = v.y0 + i * plain, side = i & 1 ? 1 : -1, o = sprite(side, 'hair', ((i % 3) + 3) % 3); cx.drawImage(o, v.x - PAD * s, y - PAD * s, PAD * 2 * s, PAD * 2 * s); }
  for (let i = 0; i < n + (lean > .02 ? 1 : 0); i++) {
    const ids = v.turns[Math.floor(i / 3)] || [], step = i % 3, kind = step === 1 && ids[0] ? ids[0] : step === 2 && ids[1] ? ids[1] : 'hair';
    const part = i === n ? lean : 1; stamp(i, v.y0 + i * pitch, kind, (1 - part) * 34 * s, part);
  }
  bow(cx, v.x, end + 9 * s, s * .92, v.bow);
}
function paint(busy) {
  const h = Math.ceil(G.h); if (cv.width !== Math.round((G.w + EDGE) * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round((G.w + EDGE) * dpr); cv.height = Math.round(h * dpr); cv.style.width = G.w + EDGE + 'px'; cv.style.height = h + 'px'; }
  cx.setTransform(dpr, 0, 0, dpr, EDGE * dpr, 0); cx.clearRect(-EDGE, 0, G.w + EDGE, h);
  [...view].reverse().forEach(drawPlait); tags(busy);
}
// It really braids: the plait opens down to the turn that has changed and is braided again from there.
let run = 0;
const same = (a, b) => a.join() === b.join();
function rebraid(quick) {
  place(); fit(); const id = ++run, col = $('#hang'), goal = Math.max(...view.map((v, i) => st.plaits[i] ? v.y0 + v.goal.turns.length * v.turnH : 0)) + 200 + $('#note').offsetHeight; if (goal > (parseFloat(col.style.minHeight) || 0)) col.style.minHeight = goal + 'px';
  for (const v of view) { let k = 0; while (k < v.turns.length && k < v.goal.turns.length && same(v.turns[k], v.goal.turns[k])) k++; v.back = Math.min(v.shown, k * 3); v.phase = v.turns.length === v.goal.turns.length && k === v.turns.length ? 2 : 0; }
  if (quick || still.matches) { view.forEach(v => { v.turns = v.goal.turns; v.shown = v.turns.length * 3; v.bow = v.goal.bow; }); return paint(); }
  let t0 = performance.now(); const way = Math.max(3, ...view.map(v => v.goal.turns.length * 3 - v.back + (v.shown - v.back) / 2)), speed = Math.max(24, way / 1.15);
  const step = t => {
    if (id !== run) return; const dt = Math.min(.12, (t - t0) / 1000); t0 = t; let busy = false;
    for (const v of view) {
      if (v.phase === 0) { v.shown = Math.max(v.back, v.shown - dt * speed * 2.4); if (v.shown <= v.back) { v.turns = v.goal.turns; v.bow = v.goal.bow; v.phase = 1; } busy = true; }
      else if (v.phase === 1) { v.shown = Math.min(v.goal.turns.length * 3, v.shown + dt * speed); if (v.shown < v.goal.turns.length * 3) busy = true; else v.phase = 2; }
      else { v.shown = v.goal.turns.length * 3; v.bow = v.goal.bow; }
    }
    paint(busy); if (busy) requestAnimationFrame(step); else sway();
  };
  requestAnimationFrame(step);
}
function sway() { if (still.matches) return; const h = $('#hang'); h.classList.remove('sway'); void h.offsetWidth; h.classList.add('sway'); }

// ---- the tags at the end of the plaits --------------------------------------------------------------
function tags(busy) {                             // busy: while it braids only what hangs at the end moves, the rest follows once
  const two = st.plaits.length > 1, col = $('#hang'); let low = 0;
  view.forEach((v, i) => {
    const t = $('#tag' + i), p = st.plaits[i]; t.hidden = !p; if (!p) return;
    const w = t.offsetWidth, y = plaitEnd(v) + 52 * v.size; let x = v.x - w / 2;
    x = Math.max(two ? 0 : -8, Math.min(G.w - w - (G.big ? 0 : 6), x));
    t.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; low = Math.max(low, y + t.offsetHeight);
  });
  const f = $('#friend'); f.hidden = two;
  if (!two) { const v = view[1], w = f.offsetWidth; f.style.transform = `translate(${Math.min(G.w - w - 8, v.x - w / 2).toFixed(1)}px,${(plaitEnd(v) + 50 * v.size).toFixed(1)}px)`; }
  const note = $('#note'); note.style.transform = `translateY(${(low + 18).toFixed(1)}px)`;
  if (busy) { $('#hours').textContent = ''; return; }
  // a chosen ribbon runs into the plait where the plait hangs beside it
  const top = col.getBoundingClientRect().top, foot = Math.max(...view.map((v, i) => st.plaits[i] ? plaitEnd(v) : 0)) - 8;
  $$('#rack .rib').forEach(b => b.classList.toggle('in', b.parentNode.getBoundingClientRect().top - top < foot));
  // the hours beside the plait: where a new ribbon begins, and when she walks out
  const box = $('#hours'); box.textContent = '';
  if (!two && has() && st.slot) {
    const v = view[0], b = braid(st.plaits[0]), marks = b.parts.filter(q => !q.inside).map(q => q.from); marks.push(b.min);
    let before = -99;
    marks.forEach(m => { const y = v.y0 + m / 10 * v.turnH; if (m / 10 * 3 > v.shown + .5 || y - before < 22) return; before = y; const e = document.createElement('span'); e.textContent = clean(st.slot.min + m); e.style.top = (y - 12) + 'px'; e.style.left = (v.x + 45 * v.size + 9) + 'px'; box.append(e); });
  }
  const need = low + 18 + note.offsetHeight + 24; col.style.minHeight = need + 'px';
}
const clean = m => time(m, 'en').replace(/ .*/, '');
function tagText() {
  const now = clock(), two = st.plaits.length > 1;
  st.plaits.forEach((p, i) => {
    const t = $('#tag' + i), b = braid(p), e = (c, x) => { const s = document.createElement('span'); s.className = c; s.textContent = x; return s; }; t.textContent = '';
    t.classList.toggle('small', two); t.classList.toggle('on', two && st.on === i); t.classList.toggle('empty', !p.items.length);
    if (two) t.append(e('who', i ? L('With you', 'साथ वाली') : L('You', 'आप')));
    if (!p.items.length) t.append(e('nil', two ? L('Tap a ribbon', 'रिबन चुनिए') : L('Nothing braided in yet. Tap a ribbon.', 'अभी चोटी में कुछ नहीं है। किसी रिबन पर टैप कीजिए।')));
    else {
      t.append(e('rs', rupees(b.price)), e('mn', two ? `${b.min} ${L('min', 'मिनट')}` : long(b.min, lang)));
      if (!two && st.slot) t.append(e('at', glue(cap(when(now, st.slot, lang))) + ','), e('at out', L(`out by ${time(st.slot.min + b.min)}`, `${time(st.slot.min + b.min, 'hi', true)} तक फ़्री`)));
    }
    t.setAttribute('aria-label', [...t.children].map(x => x.textContent).join(', '));
  });
}
const glue = s => s.replace(/ (बजे|am|pm)/g, '\u00a0$1');
const cap = s => s[0].toUpperCase() + s.slice(1);

// ---- writing the page -------------------------------------------------------------------------------
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function rack() {
  const box = $('#rack'); 
  if (!box.children.length) RACK.forEach(id => {
    const li = el('li'), b = el('button', 'rib ' + SILK[id][3]); b.type = 'button'; b.dataset.id = id; const [m, h, s, , ink] = SILK[id];
    b.style.setProperty('--m', m); b.style.setProperty('--h', h); b.style.setProperty('--s', s); if (ink) b.style.setProperty('--ink', ink); if (id === 'cut' || id === 'spa') b.classList.add('pale');
    b.append(el('i', 'silk'), el('i', 'pin'), el('b'), el('span')); b.addEventListener('click', () => choose(id)); li.append(b); box.append(li);
  });
  const p = st.plaits[st.on];
  $$('#rack .rib').forEach(b => {
    const id = b.dataset.id; b.children[2].textContent = ribbon(id)[lang]; b.children[3].textContent = `${minutesOf(id, p.hair)} ${L('min', 'मिनट')}, ${rupees(priceOf(id, p.hair))}`;
    b.setAttribute('aria-pressed', p.items.includes(id));
  });
}
function hair() {
  const p = st.plaits[st.on], box = $('#hair'); box.hidden = !asksHair(p.items); const list = $('#lengths');
  if (!list.children.length) HAIR.forEach((h, i) => {
    const b = el('button', 'len'), c = el('canvas'); b.type = 'button'; c.width = 60 * dpr; c.height = 118 * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr); g.beginPath(); g.rect(0, 0, 60, 118); g.clip();
    // three plaits as long as the hair
    const n = [3, 6, 9][i], s = .5; brush(g, 30, n * 9 + 6, s, 34 * s); for (let k = -3; k < n; k++) g.drawImage(sprite(k & 1 ? 1 : -1, 'hair', (k + 3) % 3), 30 - PAD * s, k * 9 - PAD * s, PAD * 2 * s, PAD * 2 * s); bow(g, 30, n * 9 + 5, s * .92, 'cut'); b.append(c);
    b.append(el('span')); b.addEventListener('click', () => { st.plaits[st.on].hair = i; st.moved = null; change('longer'); }); list.append(b);
  });
  [...list.children].forEach((b, i) => { b.setAttribute('aria-pressed', p.hair === i); b.lastChild.textContent = HAIR[i][lang]; });
}
function prices() {
  $$('#prices [data-id]').forEach(row => {
    const id = row.dataset.id, r = ribbon(id); row.querySelector('h3').textContent = r[lang]; row.querySelector('p').textContent = DESC[id][lang === 'hi' ? 1 : 0];
    const d = row.querySelector('dl'); d.textContent = '';
    if (r.hair) HAIR.forEach((h, i) => d.append(el('dt', '', h[lang]), el('dd', '', `${r.min[i]} ${L('min', 'मिनट')}`), el('dd', 'p', rupees(r.price[i]))));
    else d.append(el('dd', '', `${r.min} ${L('min', 'मिनट')}`), el('dd', 'p', rupees(r.price)));
  });
}
// the days and hours are written anew after every tap: whoever uses the keyboard keeps her place
function calendar() {
  const a = document.activeElement, box = a && a.closest && a.closest('#days,#clock,#alt'), n = box ? [...box.children].indexOf(a) : -1, key = a && a.dataset ? a.dataset.day ? `[data-day="${a.dataset.day}"]` : a.dataset.min ? `[data-min="${a.dataset.min}"]` : '' : '';
  drawCalendar();
  if (box) { const e = (key && box.querySelector(key)) || box.children[n]; if (e && !e.disabled) e.focus({ preventScroll: true }); }
}
function drawCalendar() {
  const now = clock(), box = $('#days'), on = has() ? st.slot : null, v = has() ? visit() : [START]; box.textContent = ''; let bride = false;
  days(now, v).forEach((d, i) => {
    const b = el('button', 'day ' + (d.state === 'bride' ? 'wed' : d.state) + (d.quiet ? '' : ' packed')); b.type = 'button'; b.dataset.day = d.day; const name = dayText(d.day, lang).split(' ')[0];
    b.append(el('span', '', i ? L(name, ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'][weekday(d.day)]) : L('today', 'आज')), el('b', '', +d.day.slice(8)));
    const word = d.state === 'closed' ? L('closed', 'बंद') : d.state === 'bride' ? L('with a bride', 'दुल्हन') : d.state === 'over' ? L('nothing left', 'समय नहीं बचा') : '';
    b.setAttribute('aria-label', dayText(d.day, lang) + (word ? ', ' + word : '')); b.disabled = d.state !== 'open' || !has(); b.setAttribute('aria-pressed', !!on && on.day === d.day);
    if (d.state === 'bride') bride = true; b.addEventListener('click', () => pick(onDay(clock(), d.day, visit(), st.slot && st.slot.min))); box.append(b);
  });
  $('#brideline').hidden = !bride;
  const f = $('#later'); f.min = plus(now.day, 14); f.max = plus(now.day, SHOP.ahead); 
  const far = on && on.day > plus(now.day, 13); f.classList.toggle('on', !!far); if (far) f.value = on.day; else if (!f.dataset.bad && document.activeElement !== f) f.value = '';
  const row = $('#clock'); row.textContent = '';
  if (on) hours(now, on.day, visit()).filter(h => h.state !== 'soon').forEach(h => {   // what is over today is not shown
    const b = el('button', 'hour ' + h.state, clean(h.min)); b.type = 'button'; b.dataset.min = h.min; b.disabled = h.state === 'soon' || h.state === 'late'; b.setAttribute('aria-pressed', h.min === on.min);
    b.setAttribute('aria-label', time(h.min, lang) + ', ' + { free: L('usually free', 'अक्सर खाली'), busy: L('usually full', 'अक्सर भरा'), late: L('too late for this long', 'इतना समय नहीं बचेगा'), soon: L('over', 'निकल गया') }[h.state]);
    b.addEventListener('click', () => pick({ day: on.day, min: h.min })); row.append(b);
  });
  $('#whichhour').textContent = on ? cap(on.day === now.day ? L('today', 'आज') : on.day === plus(now.day, 1) ? L('tomorrow', 'कल') : dayText(on.day, lang)) + L(', at what time?', ', कितने बजे?') : '';
  $('#clockbox').hidden = !on;
  // the answer to the third question of every day
  $('#ask').textContent = on ? askText(on, visit(), lang) : ''; $('#answer').textContent = on ? answerText(now, on, visit(), lang) : '';
  const alt = $('#alt'); alt.textContent = '';
  if (on && !seat(on.day, on.min, visit()).free) {
    const list = around(now, on, visit()); if (list.length) alt.append(el('p', '', L(`If ${time(on.min)} is full:`, `${time(on.min, 'hi', true)} भरा हो तो:`)));
    list.forEach(a => { const s = a.day === on.day, t = s ? time(a.min, lang, true) : lang === 'hi' ? `${dayText(a.day, 'hi')} ${time(a.min, 'hi', true)}` : `${dayText(a.day)}, ${time(a.min)}`; const b = el('button', 'pill', L(`${t} is fine too`, `${t} भी ठीक है`)); b.type = 'button'; const is = !!st.also && st.also.day === a.day && st.also.min === a.min; b.setAttribute('aria-pressed', is); b.addEventListener('click', () => { st.also = is ? null : a; st.sent = false; write(); }); alt.append(b); });
  }
}
const plainNote = () => { const id = noteId(visit(), st.said); return id ? noteText(id, lang) : ''; };
function write() {
  const now = clock(), ok = has() && !!st.slot, two = st.plaits.length > 1;
  document.documentElement.lang = lang; document.body.classList.toggle('two', two); document.body.classList.toggle('sent', st.sent);
  $('#door').textContent = doorText(now, lang); $('#lamp').classList.toggle('on', isOpen(now.day) && now.min >= SHOP.open && now.min < SHOP.close);
  $$('.nowline').forEach(e => { e.textContent = nowText(now, lang); e.hidden = !e.textContent; });
  rack(); hair(); prices(); calendar(); tagText();
  $('#start').textContent = st.open === 'again' ? L('The same as last time?', 'पिछली बार जैसा ही?') : st.open === 'start' ? L('For a start: eyebrows and a hair cut.', 'शुरुआत के लिए: आइब्रो और हेयर कट।') : L('One turn is ten minutes.', 'एक बल यानी दस मिनट।');
  $('#who').hidden = !two; [$('#me'), $('#her')].forEach((b, i) => b.setAttribute('aria-pressed', st.on === i));
  // under the plait
  const note = $('#note'); note.textContent = ''; const moved = st.moved && ok ? movedText(now, st.slot, visit(), st.moved, lang) : '';
  if (two && filled(visit()).length > 1 && ok) note.append(el('strong', '', L(`Together ${rupees(total(visit()))}, out by ${time(st.slot.min + sitting(visit()))}.`, `कुल ${rupees(total(visit()))}, ${time(st.slot.min + sitting(visit()), 'hi', true)} तक दोनों फ़्री।`)));
  if (moved) note.append(el('span', 'moved', moved)); if (plainNote()) note.append(el('span', '', plainNote()));
  if (st.last && has()) { const d = el('span', 'desc'); d.append(el('b', '', ribbon(st.last)[lang] + ':'), ' ' + DESC[st.last][lang === 'hi' ? 1 : 0]); note.append(d); }
  $('#moved').textContent = moved; $('#moved').hidden = !moved;
  // the message
  const name = $('#name').value; $('#q1').textContent = ok ? rupees(total(visit())) : '…'; $('#q2').textContent = ok ? long(sitting(visit()), lang) : '…';
  $('#q3q').textContent = ok ? askText(st.slot, visit(), lang) : L('Can I come at five?', 'पाँच बजे आ सकती हूँ?');
  $('#q3').textContent = ok ? (seat(st.slot.day, st.slot.min, visit()).free ? answerText(now, st.slot, visit(), lang) : L('Usually full. Ask all the same, or take the hour beside it.', 'अक्सर भरा रहता है। फिर भी पूछ लीजिए, या पास वाला समय लीजिए।')) : L('First tap a ribbon.', 'पहले कोई रिबन चुनिए।');
  $('#bye').textContent = ok ? L(`Out of the door by ${time(st.slot.min + sitting(visit()))}.`, `${time(st.slot.min + sitting(visit()), 'hi', true)} तक आप फ़्री।`) : '';
  $('#text').textContent = ok ? message(visit(), st.slot, { name, also: st.also }, lang) : L('Nothing braided in yet. Tap a ribbon.', 'अभी चोटी में कुछ नहीं है। किसी रिबन पर टैप कीजिए।');
  const go = ok ? L(`Ask for ${time(st.slot.min)}`, `${time(st.slot.min, 'hi', true)} के लिए पूछिए`) : L('Tap a ribbon', 'रिबन चुनिए');
  $('#send').textContent = go; $('#send').disabled = !ok; $('#send').hidden = st.sent; $('#done').hidden = !st.sent; $('#barask b').textContent = ok ? L(go, `${clean(st.slot.min)} के लिए पूछिए`) : go;
  $('#barask span').textContent = ok ? `${rupees(total(visit()))}, ${sitting(visit())} ${L('min', 'मिनट')}` : L('Price and time', 'दाम और समय');
  brideBox(); table();
}
function table() {
  const now = clock(), t = $('#week'); if (t.dataset.k === lang + now.day) return; t.dataset.k = lang + now.day; t.textContent = '';
  [3, 4, 5, 6, 0, 1, 2].forEach(w => { const tr = el('tr', weekday(now.day) === w ? 'today' : ''); tr.append(el('th', '', WD_LONG[lang][w] + (weekday(now.day) === w ? L(', today', ', आज') : '')), el('td', '', w === SHOP.closedWeekday ? L('closed', 'बंद') : L('10:30 am to 7:30 pm', 'सुबह 10:30 से शाम 7:30'))); t.append(tr); });
}
const WD_LONG = { en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'] };
function brideBox() {
  const now = clock(), f = $('#wedding'); f.min = plus(now.day, 1); f.max = plus(now.day, 400); const day = /^\d{4}-\d\d-\d\d$/.test(f.value) ? f.value : '', s = day ? brideState(now, day) : '';
  $('#brideout').hidden = !day; if (!day) return;
  $('#brideday').textContent = s === 'no' ? L('Please choose a day from tomorrow on, at most a year ahead.', 'कल से लेकर एक साल तक की तारीख़ चुनिए।') : s === 'taken' ? L('Another bride has that day. Write to us anyway, perhaps the hours do not clash.', 'उस दिन एक और दुल्हन है। फिर भी लिखिए, शायद समय न टकराए।') : L('No other bride is on our list for that day. It counts when we write OK.', 'उस दिन हमारी लिस्ट में कोई और दुल्हन नहीं है। हमारा OK आते ही पक्का।');
  $('#bridetext').hidden = $('#bridesend').hidden = s === 'no'; $('#bridetext').textContent = s === 'no' ? '' : brideMessage(day, { name: $('#name').value }, lang);
}

// ---- what a tap does --------------------------------------------------------------------------------
function change(why, quick) { settle(why); write(); rebraid(quick); }
function choose(id) {
  if (st.sent) st.sent = false; const p = st.plaits[st.on], r = tap(p.items, id); p.items = r.items; st.said = r.said; st.moved = null; st.open = ''; st.last = id; change('longer');
}
function pick(slot) { if (!slot) return; st.sent = false; st.slot = slot; st.picked = true; st.moved = null; st.also = null; settle('longer'); write(); tags(); }
$('#friend').addEventListener('click', () => { st.sent = false; st.plaits[1] = { items: [], hair: 0 }; st.on = 1; st.open = ''; st.said = null; view[1].turns = []; view[1].shown = 0; change('longer'); $('#her').focus({ preventScroll: true }); });
$('#off').addEventListener('click', () => { st.sent = false; st.plaits.length = 1; st.on = 0; st.said = null; view[1].turns = []; view[1].shown = 0; change('longer'); $('#friend').focus({ preventScroll: true }); });
[$('#me'), $('#her'), $('#tag0'), $('#tag1')].forEach((b, i) => b.addEventListener('click', () => { if (st.plaits.length < 2) { if (i === 2) goTo('#when'); return; } st.on = i % 2; st.said = null; write(); tags(); }));
$('#later').addEventListener('change', e => {
  const f = e.target, d = f.value, bad = $('#laterbad'), now = clock(); if (!d) return; f.dataset.bad = ''; const s = dayState(now, d, has() ? visit() : [START]);
  bad.textContent = s === 'closed' ? L('That is a Tuesday, we are closed.', 'उस दिन मंगलवार है, सैलून बंद रहता है।') : s === 'bride' ? L('That day we are with a bride.', 'उस दिन हम दुल्हन के साथ हैं।') : s === 'over' ? L('Please choose a day within the next 90 days.', 'अगले 90 दिनों में से कोई दिन चुनिए।') : '';
  bad.hidden = !bad.textContent; if (bad.textContent) { f.dataset.bad = '1'; return; } if (has()) pick(onDay(now, d, visit(), st.slot && st.slot.min));
});
$('#name').addEventListener('input', () => { if (!st.sent) write(); });
for (const e of ['change', 'input']) $('#wedding').addEventListener(e, () => { $('#bridedone').hidden = true; brideBox(); });
function goTo(sel) { const e = $(sel); if (e) e.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' }); }
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goTo(a.getAttribute('href')); }));
function send() {
  if (!has() || !st.slot) return goTo('#top'); st.sent = true; store.set({ items: st.plaits[0].items, hair: st.plaits[0].hair, name: $('#name').value.slice(0, 40) }); write(); $('#done').focus({ preventScroll: true });
}
$('#send').addEventListener('click', send);
$('#again').addEventListener('click', () => { Object.assign(st, { plaits: [{ items: [], hair: st.plaits[0].hair }], on: 0, slot: null, picked: false, also: null, said: null, moved: null, sent: false, open: '' }); view[1].turns = []; view[1].shown = 0; change('longer', true); $('#rack button').focus({ preventScroll: true }); goTo('#top'); });
$('#barask').addEventListener('click', () => { if (!has()) return goTo('#top'); const r = $('#text').getBoundingClientRect(); if (r.top > 0 && r.bottom < innerHeight && !st.sent) send(); else goTo('#message'); });
async function copy(text, btn) {
  let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch { const a = el('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch { /* old phone */ } a.remove(); }
  btn.textContent = ok ? L('Copied', 'कॉपी हो गया') : L('Please mark the text and copy it', 'टेक्स्ट चुनकर कॉपी कीजिए'); clearTimeout(btn.t); btn.t = setTimeout(() => { btn.textContent = L('Copy the message', 'मैसेज कॉपी कीजिए'); }, 2200);
}
$('#copy').addEventListener('click', e => copy($('#text').textContent, e.currentTarget));
$('#bridecopy').addEventListener('click', e => copy($('#bridetext').textContent, e.currentTarget));
$('#bridesend').addEventListener('click', () => { $('#bridedone').hidden = false; });
let hush; function tell(t) { const s = $('#says'); s.textContent = t; s.hidden = false; clearTimeout(hush); hush = setTimeout(() => { s.hidden = true; }, 5200); }
$$('[data-do]').forEach(b => b.addEventListener('click', () => tell(b.dataset.do === 'call' ? L('This would call 98xxx xxx10. Writing is quicker, there is a thread between our teeth.', 'यहाँ से 98xxx xxx10 पर फ़ोन लगता। लिखेंगी तो जवाब जल्दी मिलेगा, दाँतों में धागा है।')
  : b.dataset.do === 'map' ? L('This would open the map.', 'यहाँ नक्शा खुलता।') : has() ? L('Here WhatsApp would open with your message.', 'यहाँ आपके मैसेज के साथ WhatsApp खुलता।') : L('Here WhatsApp would open: Hello Do Choti, I have a question:', 'यहाँ WhatsApp खुलता: नमस्ते दो चोटी, एक बात पूछनी है:'))));
$('#says').addEventListener('click', () => { $('#says').hidden = true; });
// the bell at the curtain: once is enough
let rings = 0, quiet; $('#bell').addEventListener('click', () => {
  rings++; const b = $('#bell'), o = $('#rung'); b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); clearTimeout(quiet); quiet = setTimeout(() => { rings = 0; }, 9000);
  $('#curtain').classList.toggle('open', rings === 1 || $('#curtain').classList.contains('open'));
  if (rings === 1) $('#curtain').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'nearest' });
  o.textContent = rings === 1 ? L('We heard you. Come in, sit down.', 'सुन लिया। आइए, बैठिए।') : rings === 2 ? L('Once, it says on the board.', 'बोर्ड पर लिखा है: एक ही बार।') : L('We hear you. The whole lane hears you.', 'सुनाई दे रहा है। पूरी गली को सुनाई दे रहा है।');
});

// ---- language, clock, size ---------------------------------------------------------------------------
$$('[data-hi]').forEach(e => { e.dataset.en = e.textContent.replace(/[ \n\t]+/g, ' ').trim(); });
$$('[data-hi-alt]').forEach(e => { e.dataset.enAlt = e.alt; });
function speak() { $$('[data-hi]').forEach(e => { e.textContent = e.dataset[lang]; }); $$('[data-hi-alt]').forEach(e => { e.alt = lang === 'hi' ? e.dataset.hiAlt : e.dataset.enAlt; }); $('#lang').textContent = lang === 'hi' ? 'English' : 'हिन्दी'; $('#lang').lang = lang === 'hi' ? 'en' : 'hi'; document.title = L('Do Choti, Pune', 'दो चोटी, पुणे'); }
$('#lang').addEventListener('click', () => { lang = lang === 'hi' ? 'en' : 'hi'; try { history.replaceState(null, '', lang === 'hi' ? '#hi' : location.pathname + location.search); } catch { /* inside a frame */ } speak(); write(); paint(); });
if (kept && typeof kept.name === 'string') $('#name').value = kept.name.slice(0, 40);
const fit = () => { G.h = Math.max(700, ...view.map(v => v.y0 + v.goal.turns.length * v.turnH + 160), ...view.map(v => plaitEnd(v) + 160)); };
speak(); measure(); settle('clock'); write(); rebraid(still.matches);
let wide = innerWidth; addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; sprites.clear(); measure(); rebraid(true); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => tags());
// count again every 20 seconds, but write only when something has really changed
const sign = () => { const now = clock(), v = has() ? visit() : [START]; return JSON.stringify([now.day, doorText(now), nowText(now), st.slot, st.slot && hours(now, st.slot.day, v), days(now, v)]); };
let last = sign(); setInterval(() => { if (st.sent) return; settle('clock'); const s = sign(); if (s === last) return; last = s; write(); rebraid(true); }, 20000);
addEventListener('hashchange', () => { const l = /(^|[#&])hi(&|$)/.test(location.hash) ? 'hi' : 'en'; if (l !== lang) { lang = l; speak(); write(); paint(); } });
})();
