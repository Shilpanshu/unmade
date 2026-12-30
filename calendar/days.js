/* days.js: which page is torn off. The first line whose time has not passed counts, so the page moves on by itself.
   Sankranti stands on 15 January 2027 (the sun enters Makara on the evening of the 14th); Ugadi on 7 April. Dates as in feasts.js. */
window.DAYS_OFF = [
  { id: 'new-year', until: '2027-01-03T21:00:00+05:30', last: [2026, 11, 31], first: [2027, 0, 1], en: 'Happy New Year', hi: 'नया साल मुबारक', name: ['2027', '2027'] },
  { id: 'sankranti', until: '2027-01-15T21:00:00+05:30', last: [2027, 0, 14], first: [2027, 0, 15], en: 'Happy Sankranti', hi: 'शुभ संक्रांति', name: ['Sankranti', 'संक्रांति'] },
  { id: 'republic-day', until: '2027-01-26T21:00:00+05:30', last: [2027, 0, 25], first: [2027, 0, 26], en: 'Happy Republic Day', hi: 'गणतंत्र दिवस की बधाई', name: ['Republic Day', 'गणतंत्र दिवस'] },
  { id: 'ugadi', until: '2028-01-01T00:00:00+05:30', last: [2027, 3, 6], first: [2027, 3, 7], en: 'Happy Ugadi', hi: 'उगादी की बधाई', name: ['Ugadi', 'उगादी'] },
]
window.dayOff = id => { const d = DAYS_OFF.find(x => id ? x.id === id : Date.now() < Date.parse(x.until)) || DAYS_OFF[DAYS_OFF.length - 1]; return { ...d, last: new Date(...d.last), first: new Date(...d.first), old: d.id === 'new-year' } }
