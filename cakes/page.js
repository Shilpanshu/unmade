(function () {
'use strict';

/* ---------- facts of the shop: change prices, hours and cakes here ---------- */
var SIZES = [0.5, 1, 1.5, 2];
var PEOPLE = { 0.5: [4, 6], 1: [8, 10], 1.5: [12, 15], 2: [18, 22] };
var EGGLESS_PER_HALF = 40;
var DELIVERY = { pick: 0, near: 60, far: 120 };
var LEAD_DAYS = 2;
var MAX_LETTERS = 24;
// Sunday = 0. [opens, closes] in full hours, null = closed
var HOURS = [[10, 17], null, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20]];
var SLOTS = { pick: [[10, 13], [13, 17], [17, 20]], ship: [[11, 14], [16, 19]] };

// price: half, one, one and a half, two kilos. bg/fg: colours of the page while this cake is chosen
var CAKES = [
  { id: 'chocolate', wide: 1, w: 1200, h: 900, price: [550, 1000, 1450, 1900], bg: '#41190f', fg: '#fff3e6', hot: '#ffb98a', soy: 1 },
  { id: 'raspberry', w: 900, h: 900, price: [750, 1400, 2050, 2650], bg: '#b30f45', fg: '#fff', hot: '#ffc9d9' },
  { id: 'redvelvet', w: 900, h: 900, price: [600, 1100, 1600, 2100], bg: '#6f0b1d', fg: '#fff2ea', hot: '#ffb7a8', soy: 1 },
  { id: 'orange', w: 900, h: 900, price: [600, 1100, 1600, 2100], bg: '#ff9d0a', fg: '#3b0f05', hot: '#7d1408' },
  { id: 'blackforest', w: 900, h: 900, price: [500, 900, 1300, 1700], bg: '#2c0a1d', fg: '#ffeef3', hot: '#ff9dbb', soy: 1 },
  { id: 'pistachio', wide: 1, w: 1000, h: 1000, price: [700, 1300, 1900, 2450], bg: '#a3bf3d', fg: '#1f2806', hot: '#7c0f38', nuts: 1 },
  { id: 'lemon', wide: 1, w: 900, h: 900, price: [450, 850, 1250, 1600], bg: '#ffd93b', fg: '#3a2a00', hot: '#7a3800' },
  { id: 'cheesecake', wide: 1, w: 900, h: 900, price: [800, 1500, 2200, 2850], bg: '#5a0d3e', fg: '#fff0f6', hot: '#ffabce', soy: 1 }
];

var EN = {
  c: {
    chocolate: ['Dark chocolate', 'Two layers of cocoa sponge, thick dark chocolate cream, berries when the market has good ones.', 'Dark chocolate cake with raspberries, blackberries and a small white plate with writing'],
    raspberry: ['Raspberry cream', 'Vanilla sponge, fresh cream, raspberries set close together.', 'Raspberries in white cream, seen from close'],
    redvelvet: ['Red velvet', 'Cream cheese on top, red crumbs all around.', 'Round white cake with red crumbs around the side'],
    orange: ['Orange', 'Cold orange cream on a biscuit base, a shiny orange layer on top.', 'Slice of cake with a shiny orange layer on a green plate'],
    blackforest: ['Black forest', 'Cherries, cream and a lot of grated chocolate.', 'Slice of dark sponge with cream layers and grated chocolate'],
    pistachio: ['Pistachio', 'White cream over soft sponge, real pistachios cut by hand. Shown here with writing on it.', 'Square white cake with a border of green pistachios and the words Happy Birthday Amma'],
    lemon: ['Lemon', 'A plain butter cake with a sour lemon glaze. Good with tea.', 'Glazed lemon cake with lemon slices and a green twig'],
    cheesecake: ['Berry cheesecake', 'Baked slowly, with red berries and lines of chocolate.', 'Slice of cheesecake with red berries and lines of chocolate']
  },
  kg: { 0.5: 'Half kilo', 1: '1 kilo', 1.5: '1½ kilos', 2: '2 kilos' },
  kgShort: { 0.5: '½ kg', 1: '1 kg', 1.5: '1½ kg', 2: '2 kg' },
  people: function (a) { return a[0] + ' to ' + a[1] + ' people'; },
  peopleShort: function (a) { return a[0] + ' to ' + a[1]; },
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  dShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  mShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  hour: function (h) { return (h % 12 || 12) + (h < 12 ? ' am' : ' pm'); },
  span: function (a) { return (a[0] % 12 || 12) + ((a[0] < 12) === (a[1] < 12) ? '' : (a[0] < 12 ? ' am' : ' pm')) + ' to ' + EN.hour(a[1]); },
  open: function (h) { return 'Open now, closes at ' + EN.hour(h); },
  shutToday: function (h) { return 'Closed now, opens today at ' + EN.hour(h); },
  shut: function (d, h, tomorrow) { return 'Closed now, opens ' + (tomorrow ? 'tomorrow' : EN.days[d]) + ' at ' + EN.hour(h); },
  date: function (d) { return EN.days[d.w] + ', ' + d.d + ' ' + EN.months[d.m]; },
  closed: 'closed', today: 'today',
  egg: ['Eggless', 'With egg'], eggSub: [function (p) { return '+ ₹' + p; }, function () { return 'no extra'; }],
  how: { pick: ['I pick it up', 'free'], near: ['Bring it, up to 3 km', '₹60'], far: ['Bring it, 3 to 7 km', '₹120'] },
  ghost: 'your words',
  quick: ['Happy Birthday', 'Happy Anniversary', 'जन्मदिन मुबारक', 'No words'],
  left: function (n) { return n ? n + ' of ' + MAX_LETTERS + ' letters used' : 'Up to ' + MAX_LETTERS + ' letters, in English or Hindi'; },
  tooLong: 'That is ' + MAX_LETTERS + ' letters, more does not fit on the cake.',
  noDraw: 'I can pipe letters and numbers, but no signs or small pictures.',
  dayPick: 'Please choose a day.',
  daySaid: function (s) { return 'Ready on ' + s; },
  ready: 'Your message is ready', need: 'Only the day is missing',
  needBtn: 'Choose the day',
  sum: ['Cake', 'Eggless', 'Delivery', 'Total'],
  early: function (d, h) { return 'On ' + EN.days[d] + ' I close at ' + EN.hour(h) + '.'; },
  hero: ['Happy Birthday Asha', 'Sorry, Rohan', 'जन्मदिन मुबारक माँ'],
  contains: [['Wheat', 'in all eight cakes'], ['Milk', 'in all eight cakes'], ['Egg', 'in every cake, unless you choose eggless'], ['Nuts', ''], ['Soy', '']],
  choose: 'Choose', from: 'from ', cake: 'Cake',
  drawn: function (c, k, w) { return 'Drawn ' + c + ' cake, ' + k + (w ? ', with the words ' + w : ', without words'); },
  copied: 'Copied', copyFail: 'The text is selected. Press and hold it to copy.',
  demo: {
    wa: ['This would open WhatsApp', 'On the real website this button opens WhatsApp with your message, ready to send. This is an example, so nothing is sent.'],
    ask: ['This would open WhatsApp', 'On the real website this button opens a chat with the bakery. This is an example, so nothing is sent.'],
    call: ['This would call 98xxx xxx10', 'On the real website this button starts the call. This is an example, so nobody is called.'],
    map: ['This would open the map', 'On the real website this button opens Google Maps and shows the way. This is an example, the street is invented.']
  },
  askMsg: 'Hello Jamun Oven, I have a question about a cake.',
  msg: function (o) {
    return ['Hello Jamun Oven, I would like to order a cake.', '',
      'Cake: ' + o.name + ', ' + o.kg.toLowerCase() + ' (' + o.people + ')', o.egg,
      'Words on the cake: ' + (o.words ? '"' + o.words + '"' : 'none'),
      'Day: ' + (o.day || '(not chosen yet)'),
      'Time: ' + o.slot,
      o.how === 'pick' ? 'I will pick it up' : 'Please deliver, ' + (o.how === 'near' ? 'up to 3 km' : '3 to 7 km'),
      o.how === 'pick' ? '' : 'Address: ' + (o.place || 'I will send it'),
      'Price on the website: ₹' + o.total, '', 'Is this possible?'].filter(function (l, i, a) { return l || i === 1 || i === a.length - 2; }).join('\n');
  }
};

var HI = {
  c: {
    chocolate: ['डार्क चॉकलेट', 'कोको स्पंज की दो परतें और गाढ़ी चॉकलेट क्रीम। बाज़ार में अच्छी बेरी मिले तो वह भी।', 'डार्क चॉकलेट केक, ऊपर रास्पबेरी, ब्लैकबेरी और लिखी हुई छोटी सफ़ेद पट्टी'],
    raspberry: ['रास्पबेरी क्रीम', 'वनीला स्पंज, ताज़ी क्रीम और ऊपर पास-पास सजी रास्पबेरी।', 'सफ़ेद क्रीम पर रास्पबेरी, पास से'],
    redvelvet: ['रेड वेलवेट', 'ऊपर क्रीम चीज़, चारों तरफ़ लाल चूरा।', 'गोल सफ़ेद केक, किनारे पर लाल चूरा'],
    orange: ['संतरा', 'बिस्किट के ऊपर संतरे की ठंडी क्रीम, सबसे ऊपर संतरे की चमकदार परत।', 'हरी प्लेट पर केक का टुकड़ा, ऊपर संतरे की चमकदार परत'],
    blackforest: ['ब्लैक फ़ॉरेस्ट', 'चेरी, क्रीम और ढेर सारी घिसी चॉकलेट।', 'गहरे स्पंज का टुकड़ा, बीच में क्रीम, ऊपर घिसी चॉकलेट'],
    pistachio: ['पिस्ता', 'नरम स्पंज पर सफ़ेद क्रीम और हाथ से कटे असली पिस्ते। फ़ोटो में लिखावट के साथ।', 'चौकोर सफ़ेद केक, किनारे पर हरे पिस्ते, ऊपर हैपी बर्थडे अम्मा लिखा है'],
    lemon: ['नींबू', 'सादा मक्खन वाला केक, ऊपर खट्टी-मीठी नींबू की परत। चाय के साथ बढ़िया।', 'नींबू की चमकदार परत वाला केक, ऊपर नींबू की फाँकें'],
    cheesecake: ['बेरी चीज़केक', 'धीमी आँच पर बेक किया हुआ, ऊपर लाल बेरी और चॉकलेट की धारियाँ।', 'चीज़केक का टुकड़ा, ऊपर लाल बेरी और चॉकलेट की धारियाँ']
  },
  kg: { 0.5: 'आधा किलो', 1: '1 किलो', 1.5: 'डेढ़ किलो', 2: '2 किलो' },
  kgShort: { 0.5: 'आधा', 1: '1 किलो', 1.5: 'डेढ़', 2: '2 किलो' },
  people: function (a) { return a[0] + ' से ' + a[1] + ' लोगों के लिए'; },
  peopleShort: function (a) { return a[0] + '–' + a[1] + ' लोग'; },
  days: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  dShort: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
  months: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
  mShort: ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सितं', 'अक्टू', 'नवं', 'दिसं'],
  part: function (h) { return h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात'; },
  hour: function (h) { return HI.part(h) + ' ' + (h % 12 || 12) + ' बजे'; },
  span: function (a) { var p = HI.part(a[0]), q = HI.part(a[1]); return p + ' ' + (a[0] % 12 || 12) + ' से ' + (p === q ? '' : q + ' ') + (a[1] % 12 || 12) + ' बजे'; },
  open: function (h) { return 'अभी खुला है, ' + HI.hour(h) + ' बंद होगा'; },
  shutToday: function (h) { return 'अभी बंद है, आज ' + HI.hour(h) + ' खुलेगा'; },
  shut: function (d, h, tomorrow) { return 'अभी बंद है, ' + (tomorrow ? 'कल' : HI.days[d] + ' को') + ' ' + HI.hour(h) + ' खुलेगा'; },
  date: function (d) { return HI.days[d.w] + ', ' + d.d + ' ' + HI.months[d.m]; },
  closed: 'बंद', today: 'आज',
  egg: ['बिना अंडे का', 'अंडे वाला'], eggSub: [function (p) { return '+ ₹' + p; }, function () { return 'दाम वही'; }],
  how: { pick: ['हम आकर ले जाएँगे', 'मुफ़्त'], near: ['घर भेज दीजिए, 3 किमी तक', '₹60'], far: ['घर भेज दीजिए, 3 से 7 किमी', '₹120'] },
  ghost: 'आपके शब्द',
  quick: ['जन्मदिन मुबारक', 'शादी की सालगिरह मुबारक', 'Happy Birthday', 'कुछ न लिखें'],
  left: function (n) { return n ? MAX_LETTERS + ' में से ' + n + ' अक्षर हुए' : 'ज़्यादा से ज़्यादा ' + MAX_LETTERS + ' अक्षर, हिन्दी या अंग्रेज़ी में'; },
  tooLong: MAX_LETTERS + ' अक्षर हो गए, केक पर इससे ज़्यादा जगह नहीं है।',
  noDraw: 'क्रीम से अक्षर और अंक लिखे जाते हैं, निशान या इमोजी नहीं।',
  dayPick: 'एक दिन चुन लीजिए।',
  daySaid: function (s) { return s + ' को तैयार मिलेगा'; },
  ready: 'आपका संदेश तैयार है', need: 'बस दिन चुनना बाक़ी है',
  needBtn: 'दिन चुनें',
  sum: ['केक', 'बिना अंडे का', 'डिलीवरी', 'कुल'],
  early: function (d, h) { return HI.days[d] + ' को ' + HI.hour(h) + ' बंद हो जाता है।'; },
  hero: ['जन्मदिन मुबारक आशा', 'सॉरी, रोहन', 'Happy Birthday Amma'],
  contains: [['गेहूँ', 'सभी आठ केक में'], ['दूध', 'सभी आठ केक में'], ['अंडा', 'हर केक में, सिवाय बिना अंडे वाले के'], ['मेवे', ''], ['सोया', '']],
  choose: 'यही चाहिए', from: '', fromAfter: ' से', cake: 'केक',
  drawn: function (c, k, w) { return c + ' केक का चित्र, ' + k + (w ? ', ऊपर लिखा है: ' + w : ', बिना लिखावट'); },
  copied: 'कॉपी हो गया', copyFail: 'संदेश चुन लिया गया है। उसे दबाकर रखें और कॉपी करें।',
  demo: {
    wa: ['यहाँ WhatsApp खुलता', 'असली वेबसाइट पर इस बटन से WhatsApp खुलता है और यह संदेश भेजने के लिए तैयार मिलता है। यह सिर्फ़ नमूना है, कुछ भेजा नहीं जाता।'],
    ask: ['यहाँ WhatsApp खुलता', 'असली वेबसाइट पर इस बटन से बेकरी के साथ चैट खुलती है। यह सिर्फ़ नमूना है, कुछ भेजा नहीं जाता।'],
    call: ['यहाँ 98xxx xxx10 पर कॉल लगती', 'असली वेबसाइट पर इस बटन से सीधे कॉल लगती है। यह सिर्फ़ नमूना है, किसी को कॉल नहीं जाती।'],
    map: ['यहाँ नक्शा खुलता', 'असली वेबसाइट पर इस बटन से Google Maps खुलता है और रास्ता दिखाता है। यह सिर्फ़ नमूना है, यह पता काल्पनिक है।']
  },
  askMsg: 'नमस्ते जामुन ओवन, मुझे केक के बारे में कुछ पूछना है।',
  msg: function (o) {
    return ['नमस्ते जामुन ओवन, मुझे एक केक चाहिए।', '',
      'केक: ' + o.name + ', ' + o.kg + ' (' + o.people + ')', o.egg,
      'केक पर लिखें: ' + (o.words ? '"' + o.words + '"' : 'कुछ नहीं'),
      'दिन: ' + (o.day || '(अभी चुना नहीं)'),
      'समय: ' + o.slot,
      o.how === 'pick' ? 'केक लेने हम आएँगे' : 'घर भेज दीजिए, ' + (o.how === 'near' ? '3 किमी तक' : '3 से 7 किमी'),
      o.how === 'pick' ? '' : 'पता: ' + (o.place || 'अलग से भेजेंगे'),
      'वेबसाइट पर दाम: ₹' + o.total, '', 'क्या यह हो जाएगा?'].filter(function (l, i, a) { return l || i === 1 || i === a.length - 2; }).join('\n');
  }
};

// words that stand in index.html; English is read from the page itself
var HI_PAGE = {
  skip: 'सीधे केक के ऑर्डर पर जाएँ', name: 'जामुन ओवन', navLabel: 'इस पेज के हिस्से',
  navOrder: 'ऑर्डर', navCakes: 'केक', navPrices: 'दाम', navVisit: 'समय', navQuestions: 'सवाल',
  altHero: 'गोल रेड वेलवेट केक, ऊपर चिकनी सफ़ेद क्रीम और चीनी का फूल',
  h1: 'केक पर क्या लिखें?', what: 'इंदौर की घरेलू बेकरी। आधा किलो से केक, अंडे वाला या बिना अंडे का, दो दिन में तैयार।',
  go: 'अपना केक बनाएँ', goFrom: '₹450 से',
  orderH: 'अपना केक बनाएँ', qFlavour: 'कौन सा स्वाद?', qSize: 'कितना बड़ा?', qEgg: 'अंडे वाला या बिना अंडे का?',
  qWords: 'केक पर क्या लिखें?', wordsPh: 'जन्मदिन मुबारक आशा', qDay: 'किस दिन चाहिए?',
  dayNote: 'केक बनाने में दो दिन लगते हैं। सोमवार को रसोई बंद रहती है।', qHow: 'ख़ुद लेंगे या घर भेजें?',
  placeLab: 'इलाक़ा या पास की कोई जगह', placePh: 'पार्क के गेट के पास', slotLab: 'कितने बजे के आसपास?',
  send: 'WhatsApp पर भेजें', copy: 'संदेश कॉपी करें', close: 'बंद करें',
  doneNote: 'जवाब आने पर ऑर्डर पक्का होता है। तब आधे पैसे UPI से, बाक़ी केक मिलने पर।',
  cakesH: 'आठ तरह के केक', pricesH: 'दाम', pricesP: 'ये दाम अंडे वाले केक के हैं। लिखावट, मोमबत्ती और डिब्बा इसी दाम में शामिल हैं।',
  exEgg: 'बिना अंडे का, हर आधे किलो पर', exPick: 'गेट से ख़ुद ले जाएँ', free: 'मुफ़्त', exNear: 'होम डिलीवरी, 3 किमी तक', exFar: 'होम डिलीवरी, 3 से 7 किमी',
  allergyH: 'किसी को एलर्जी है तो यह ज़रूर पढ़ें',
  allergyP: 'रसोई एक है और ओवन भी एक। नीचे लिखी हर चीज़ यहाँ हर हफ़्ते इस्तेमाल होती है, इसलिए <b>किसी भी केक में इनका थोड़ा अंश आ सकता है।</b> गंभीर एलर्जी हो तो कृपया यहाँ से केक न मँगवाएँ।',
  visitH: 'कब और कहाँ', mapLabel: 'मुख्य सड़क से गेट तक का बना हुआ रास्ता', mapRoad: 'मुख्य सड़क', mapTank: 'पानी की टंकी', mapNeem: 'नीम का पेड़', mapHere: 'नंबर 14',
  address: 'जामुन ओवन, 14 नीम टंकी गली, इंदौर',
  wayText: 'मुख्य सड़क से पानी की टंकी पर मुड़ें। नीम के पेड़ के बाद गली दाईं तरफ़ मुड़ती है, आख़िर में लाल गेट है। दोपहिया गेट पर रुक सकता है, कार मुख्य सड़क पर लगाना आसान रहेगा।',
  phoneLab: 'फ़ोन और WhatsApp', call: 'कॉल', wa: 'WhatsApp', map: 'रास्ता', dockLabel: 'संपर्क',
  questionsH: 'ऑर्डर से पहले',
  q1: 'मुझे कल ही केक चाहिए। हो जाएगा?', a1: 'ज़्यादातर नहीं। यहाँ एक ही व्यक्ति केक बनाता है और दिन में थोड़े ही ऑर्डर होते हैं, इसलिए दो दिन चाहिए। फिर भी फ़ोन कर लीजिए: कोई ऑर्डर रद्द हुआ हो तो जगह मिल सकती है।',
  q2: 'फ़ोटो देखकर वैसा ही केक बना देंगे?', a2: 'फ़ोटो WhatsApp पर भेज दीजिए। क्रीम की सादी सजावट, फूल और रंग हो जाते हैं। शक्कर के पुतले और फ़ोटो वाला प्रिंट यहाँ नहीं बनता।',
  q3: 'बिना अंडे वाले में सच में अंडा नहीं होता?', a3: 'नहीं होता। ये केक दही से बनते हैं, बर्तन और टिन अलग हैं, और अंडे वाले केक से पहले ओवन में जाते हैं। पर रसोई और ओवन वही है।',
  q4: 'केक कितने दिन ठीक रहता है?', a4: 'डिब्बे में रखकर फ्रिज में दो दिन। काटने से आधा घंटा पहले बाहर निकाल लें। गाड़ी में गोद में नहीं, नीचे समतल जगह पर रखें।',
  q5: 'ऑर्डर रद्द करना पड़े तो?', a5: 'दो दिन पहले की शाम तक पूरे पैसे वापस। उसके बाद क्रीम और फल आ चुके होते हैं, इसलिए दिया हुआ आधा पैसा वापस नहीं होता।',
  fssai: 'खाद्य पंजीकरण (FSSAI) नंबर: 2xxxxxxxxxxx10',
  honest: 'UNMADE का बनाया नमूना। जगह, दाम और लोग काल्पनिक हैं।'
};

/* ---------- small helpers ---------- */
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var rupees = function (n) { return n.toLocaleString('en-IN'); };
var byId = function (id) { return CAKES.filter(function (c) { return c.id === id; })[0]; };
function letters(s) {
  if (window.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter('hi', { granularity: 'grapheme' }).segment(s), function (x) { return x.segment; });
  return s.match(/[\s\S][\p{M}\u200c\u200d]*/gu) || [];
}
// Indian time, whatever the phone says: UTC + 5:30, read with the getUTC functions
function indianNow() {
  var t = new Date(Date.now() + 330 * 60000);
  return { t: Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()), w: t.getUTCDay(), min: t.getUTCHours() * 60 + t.getUTCMinutes() };
}
function dayOf(ms) { var d = new Date(ms); return { t: ms, d: d.getUTCDate(), m: d.getUTCMonth(), w: d.getUTCDay() }; }
var DAY = 86400000;

/* ---------- state ---------- */
var S = { cake: 'redvelvet', kg: 1, eggless: true, words: '', day: 0, how: 'pick', slot: 0, place: '' };
var lang = 'en', L = EN;
try { if (localStorage.getItem('jamun-lang') === 'hi') lang = 'hi'; } catch (e) {}
// a phone may close this page while WhatsApp is open: the order is still here afterwards (this tab only)
try {
  var kept = JSON.parse(sessionStorage.getItem('jamun-order')) || {};
  if (byId(kept.cake)) S.cake = kept.cake;
  if (SIZES.indexOf(kept.kg) > -1) S.kg = kept.kg;
  if (typeof kept.eggless === 'boolean') S.eggless = kept.eggless;
  if (typeof kept.how === 'string' && DELIVERY.hasOwnProperty(kept.how)) S.how = kept.how;
  if (kept.day > 0 && kept.day % 86400000 === 0) S.day = kept.day;
  if (kept.slot >= 0 && kept.slot < 3) S.slot = kept.slot | 0;
  S.words = String(kept.words || '').slice(0, 120); S.place = String(kept.place || '').slice(0, 60);
} catch (e) {}

function price() {
  var c = byId(S.cake), cake = c.price[SIZES.indexOf(S.kg)], egg = S.eggless ? EGGLESS_PER_HALF * S.kg * 2 : 0, ship = DELIVERY[S.how];
  return { cake: cake, egg: egg, ship: ship, total: cake + egg + ship };
}
function slotsFor() {
  var list = SLOTS[S.how === 'pick' ? 'pick' : 'ship'];
  if (!S.day) return list;
  var h = HOURS[dayOf(S.day).w];
  return list.filter(function (s) { return s[1] <= h[1]; });
}

/* ---------- the drawn cake ---------- */
var LOOK = {
  chocolate:   { top: ['#6b3322', '#4d2115'], side: ['#2f110a', '#6a3121', '#45190f'], ice: '#ffe9d2', iceDark: '#2a0d06', ring: 'swirl', blob: ['#8a4a33', '#4c2013'], bits: 'berries' },
  raspberry:   { top: ['#fffdf9', '#f7e9e2'], side: ['#e7cdc6', '#fffaf6', '#ecd6cf'], ice: '#a80c3d', iceDark: '#6d0526', ring: 'rasp', band: '#e23a68' },
  redvelvet:   { top: ['#fffdf6', '#f5ead9'], side: ['#5c0915', '#b3202f', '#7a0f1d'], ice: '#9b1226', iceDark: '#5f0713', ring: 'dots', blob: ['#fffefa', '#ecdcc8'], crumb: ['#d1394a', '#7a0d1b', '#9f1a2b'] },
  orange:      { top: ['#ffbf3a', '#ff9310'], side: ['#e7b25a', '#fff0c4', '#efc777'], ice: '#5a1a06', iceDark: '#b85b00', ring: 'orange', lid: '#ff9a12', base: '#a8692f', shine: 1 },
  blackforest: { top: ['#fffdfb', '#f1e7e4'], side: ['#1c0906', '#4a2217', '#2a0f09'], ice: '#4a140c', iceDark: '#cbb5ae', ring: 'cherry', blob: ['#fffefc', '#e6d8d4'], crumb: ['#5b2c1f', '#1f0a06', '#7a4535'] },
  pistachio:   { top: ['#fcfdee', '#edf1cf'], side: ['#ccd6a0', '#fbfde9', '#d8e0b0'], ice: '#3c1b10', iceDark: '#c9cfa4', ring: 'pista', foot: 1 },
  lemon:       { top: ['#fffbe0', '#fbe9a0'], side: ['#c9812c', '#eeb45c', '#d08c38'], ice: '#7a4a00', iceDark: '#e6c766', ring: 'lemon', drip: '#fff6cf' },
  cheesecake:  { top: ['#fff6dd', '#f5dfb2'], side: ['#d9b87d', '#fbe9c4', '#e2c48d'], ice: '#4d1710', iceDark: '#dcbf8d', ring: 'currant', base: '#4a2214', drip: '#3f170d' }
};
var kgRadius = { 0.5: 122, 1: 146, 1.5: 162, 2: 175 }, FLAT = 0.76;

// always the same "chance", so a cake looks the same each time it is drawn
function rnd(a) { return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
var f1 = function (n) { return Math.round(n * 10) / 10; };

var measure = document.createElement('canvas').getContext('2d');
var ICE_FONT = '"Kalam", "Mukta", cursive';
function fitWords(text, r, ry, cap) {
  // tries one to four lines and keeps the largest letters that stay inside the ring
  ry = ry || r; cap = cap || Math.min(60, r * 0.5);
  var words = text.split(' ').filter(Boolean), best = { size: 0, lines: [] };
  function tryLines(lines) {
    measure.font = '700 100px ' + ICE_FONT;
    var hindi = /[\u0900-\u097f]/.test(text), lh = hindi ? 1.12 : 0.95, widths = lines.map(function (l) { return measure.measureText(l).width / 100; });
    for (var s = cap; s > 9; s -= 1) {
      var ok = lines.every(function (l, i) {
        var y = Math.abs((i - (lines.length - 1) / 2) * lh * s) + s * 0.36;
        return y < ry && widths[i] * s / 2 <= r * Math.sqrt(1 - y * y / ry / ry);
      });
      if (ok) { if (s > best.size + (lines.length - 1) * 0.4) best = { size: s, lines: lines, lh: lh, widths: widths }; break; }
    }
  }
  function split(rest, n, done) {
    if (n === 1) return tryLines(done.concat([rest.join(' ')]));
    for (var i = 1; i <= rest.length - n + 1; i++) split(rest.slice(i), n - 1, done.concat([rest.slice(0, i).join(' ')]));
  }
  for (var n = 1; n <= Math.min(4, words.length); n++) split(words, n, []);
  // one very long word: break it by letters
  if (best.size < 20 && words.some(function (w) { return letters(w).length > 10; })) {
    var all = letters(text);
    for (var k = 2; k <= 3; k++) { var step = Math.ceil(all.length / k), ls = []; for (var i = 0; i < all.length; i += step) ls.push(all.slice(i, i + step).join('').trim()); tryLines(ls.filter(Boolean)); }
  }
  return best;
}

function drawCake(id, kg, words, ghost) {
  var k = LOOK[id], R = kgRadius[kg], ry = R * FLAT, h = 58 + kg * 7, cx = 200, cy = 158 - (kg - 1) * 2, r = rnd(id.length * 977 + 11), o = '';
  var floor = cy + h, ring = R * 0.865, u = 'g-' + id;
  function on(a, rad) { return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * FLAT]; }
  function side(y0, y1) { return 'M' + (cx - R) + ' ' + y0 + 'V' + y1 + 'A' + R + ' ' + ry + ' 0 0 0 ' + (cx + R) + ' ' + y1 + 'V' + y0 + 'A' + R + ' ' + ry + ' 0 0 1 ' + (cx - R) + ' ' + y0 + 'Z'; }
  function ball(x, y, s, a, b) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(s) + '" fill="' + b + '"/><circle cx="' + f1(x - s * 0.18) + '" cy="' + f1(y - s * 0.22) + '" r="' + f1(s * 0.7) + '" fill="' + a + '"/><circle cx="' + f1(x - s * 0.3) + '" cy="' + f1(y - s * 0.42) + '" r="' + f1(s * 0.2) + '" fill="#fff" opacity=".85"/>'; }
  function shade(x, y, s) { return '<ellipse cx="' + f1(x + 2) + '" cy="' + f1(y + s * 0.72) + '" rx="' + f1(s * 1.1) + '" ry="' + f1(s * 0.5) + '" fill="#3a0c10" opacity=".2"/>'; }
  function rasp(x, y, s) {
    // rows of small beads, each berry turned a little differently
    var t = shade(x, y, s), turn = r() * 6, tall = 1 + r() * 0.14;
    t += '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(s) + '" ry="' + f1(s * tall) + '" fill="#7d0527"/>';
    [[9, 0.74, 0.31, ['#b30d38', '#c4163f']], [6, 0.4, 0.31, ['#d62a4f', '#c91a43']], [1, 0, 0.3, ['#ea4a69']]].forEach(function (row) {
      for (var i = 0; i < row[0]; i++) {
        var a = turn + i / row[0] * 6.2832, bx = x + Math.cos(a) * s * row[1], by = y - s * 0.06 + Math.sin(a) * s * row[1] * tall;
        t += '<circle cx="' + f1(bx) + '" cy="' + f1(by) + '" r="' + f1(s * row[2]) + '" fill="' + row[3][i % row[3].length] + '"/>';
        if (by < y + s * 0.2) t += '<circle cx="' + f1(bx - s * 0.08) + '" cy="' + f1(by - s * 0.11) + '" r="' + f1(s * 0.09) + '" fill="#ffd9e2" opacity=".85"/>';
      }
    });
    return t;
  }
  function swirl(x, y, s, c) {
    var t = shade(x, y, s);
    [[1, 0, c[1]], [0.94, -0.1, c[0]], [0.66, -0.34, c[1]], [0.6, -0.42, c[0]], [0.34, -0.68, c[1]], [0.28, -0.76, c[0]]].forEach(function (v) { t += '<ellipse cx="' + f1(x) + '" cy="' + f1(y + v[1] * s) + '" rx="' + f1(s * v[0]) + '" ry="' + f1(s * v[0] * 0.78) + '" fill="' + v[2] + '"/>'; });
    return t + '<ellipse cx="' + f1(x - s * 0.42) + '" cy="' + f1(y - s * 0.3) + '" rx="' + f1(s * 0.16) + '" ry="' + f1(s * 0.26) + '" fill="#fff" opacity=".45"/>';
  }

  o += '<defs><linearGradient id="' + u + 's"><stop offset="0" stop-color="' + k.side[0] + '"/><stop offset=".34" stop-color="' + k.side[1] + '"/><stop offset="1" stop-color="' + k.side[2] + '"/></linearGradient>' +
    '<radialGradient id="' + u + 't" cx=".4" cy=".34" r=".75"><stop offset="0" stop-color="' + k.top[0] + '"/><stop offset="1" stop-color="' + k.top[1] + '"/></radialGradient>' +
    '<radialGradient id="' + u + 'p" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".86" stop-color="#f3ecef"/><stop offset="1" stop-color="#cdbfc6"/></radialGradient><clipPath id="' + u + 'c"><path d="' + side(cy, floor) + '"/></clipPath></defs>';
  // plate and shadow
  o += '<ellipse cx="200" cy="' + (floor + 13) + '" rx="198" ry="147" fill="#000" opacity=".2"/><ellipse cx="200" cy="' + (floor + 3) + '" rx="197" ry="147" fill="#c9b8c0"/><ellipse cx="200" cy="' + (floor - 3) + '" rx="197" ry="147" fill="url(#' + u + 'p)"/><ellipse cx="200" cy="' + (floor - 1) + '" rx="183" ry="135" fill="none" stroke="#c4154f" stroke-width="2.5" opacity=".55"/>';
  o += '<ellipse cx="' + (cx + 8) + '" cy="' + (floor + 7) + '" rx="' + (R + 5) + '" ry="' + f1(ry + 2) + '" fill="#4a1426" opacity=".28"/>';
  // body
  o += '<path d="' + side(cy, floor) + '" fill="url(#' + u + 's)"/><g clip-path="url(#' + u + 'c)">';
  if (k.base) o += '<path d="' + side(floor - 14, floor) + '" fill="' + k.base + '"/>';
  if (k.lid) o += '<path d="' + side(cy, cy + 17) + '" fill="' + k.lid + '"/><path d="M' + (cx - R) + ' ' + (cy + 17) + 'A' + R + ' ' + ry + ' 0 0 0 ' + (cx + R) + ' ' + (cy + 17) + '" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>';
  if (k.band) o += '<path d="' + side(cy + h * 0.46, cy + h * 0.6) + '" fill="' + k.band + '" opacity=".85"/>';
  var i, a, p, n;
  if (k.crumb) for (i = 0; i < 330; i++) { a = r() * Math.PI; var yy = cy + Math.sin(a) * ry + r() * h; o += '<circle cx="' + f1(cx + Math.cos(a) * R * 0.995) + '" cy="' + f1(yy) + '" r="' + f1(1.6 + r() * 2.4) + '" fill="' + k.crumb[i % 3] + '"/>'; }
  if (k.foot) for (i = 0; i < 90; i++) { a = r() * Math.PI; p = [cx + Math.cos(a) * R * 0.99, floor + Math.sin(a) * ry - r() * r() * 24]; o += '<ellipse cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" rx="5" ry="2.3" transform="rotate(' + Math.round(r() * 180) + ' ' + f1(p[0]) + ' ' + f1(p[1]) + ')" fill="' + ['#7f9f2c', '#a9c14b', '#5e7a1f'][i % 3] + '"/>'; }
  o += '</g>';
  if (id === 'chocolate') o += '<path d="M' + (cx - R * 0.62) + ' ' + f1(cy + ry * 0.79 + 8) + 'v' + (h - 22) + '" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".13"/>';
  // glaze running over the edge
  if (k.drip) {
    var d = '', pts = [], N = 15;
    for (i = 0; i <= N; i++) { a = Math.PI * (i / N); pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * ry, 8 + r() * (h * 0.62)]); }
    d = 'M' + (cx + R) + ' ' + cy;
    for (i = 0; i < N; i++) { var A = pts[i], B = pts[i + 1], len = A[2], x1 = A[0] + (B[0] - A[0]) * 0.18, x2 = A[0] + (B[0] - A[0]) * 0.72, y1 = A[1] + (B[1] - A[1]) * 0.18, y2 = A[1] + (B[1] - A[1]) * 0.72, w = Math.abs(x2 - x1) / 2; d += 'L' + f1(x1) + ' ' + f1(y1 + 3) + 'V' + f1(y1 + len) + 'C' + f1(x1) + ' ' + f1(y1 + len + w * 1.3) + ' ' + f1(x2) + ' ' + f1(y2 + len + w * 1.3) + ' ' + f1(x2) + ' ' + f1(y2 + len) + 'V' + f1(y2 + 3) + 'L' + f1(B[0]) + ' ' + f1(B[1] + 3); }
    o += '<path d="' + d + 'A' + R + ' ' + ry + ' 0 0 1 ' + (cx - R) + ' ' + cy + 'A' + R + ' ' + ry + ' 0 0 1 ' + (cx + R) + ' ' + cy + 'Z" fill="' + k.drip + '"/>';
  }
  // top
  o += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + R + '" ry="' + f1(ry) + '" fill="url(#' + u + 't)"/>';
  if (id === 'cheesecake') o += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + f1(R - 3) + '" ry="' + f1(ry - 2.5) + '" fill="none" stroke="#3f170d" stroke-width="6"/>';
  o += '<path d="M' + f1(cx - R * 0.94) + ' ' + f1(cy - ry * 0.24) + 'A' + f1(R * 0.97) + ' ' + f1(ry * 0.97) + ' 0 0 1 ' + f1(cx - R * 0.1) + ' ' + f1(cy - ry * 0.965) + '" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity="' + (k.shine ? 0.8 : 0.45) + '"/>';
  if (k.shine) o += '<ellipse cx="' + f1(cx - R * 0.3) + '" cy="' + f1(cy - ry * 0.45) + '" rx="' + f1(R * 0.42) + '" ry="' + f1(ry * 0.2) + '" fill="#fff" opacity=".22" transform="rotate(-14 ' + cx + ' ' + cy + ')"/>';

  // words, piped
  var fit = fitWords(words || ghost, R * 0.7), text = '';
  fit.lines.forEach(function (l, i) { text += '<tspan x="0" y="' + f1((i - (fit.lines.length - 1) / 2) * fit.lh * fit.size + fit.size * (/[\u0900-\u097f]/.test(l) ? 0.27 : 0.32)) + '">' + esc(l) + '</tspan>'; });
  var attr = 'font-family=\'' + ICE_FONT.replace(/"/g, '') + '\' font-weight="700" font-size="' + fit.size + '" text-anchor="middle" stroke-linejoin="round" xml:space="preserve"';
  var wordsG = '<g transform="translate(' + cx + ' ' + f1(cy + 2) + ') scale(1 ' + (FLAT + 0.1) + ')"' + (words ? '' : ' opacity=".42"') + '>' +
    '<text ' + attr + ' transform="translate(1.2 3)" fill="' + k.iceDark + '" stroke="' + k.iceDark + '" stroke-width="2.2" opacity=".55">' + text + '</text>' +
    '<text ' + attr + ' fill="' + k.ice + '" stroke="' + k.ice + '" stroke-width="1.6">' + text + '</text></g>';

  // the ring, from the back to the front
  var back = '', front = '', items = [];
  function put(a, s) { var y = Math.sin(a); if (y < 0) back += s; else front += s; }
  function around(n, fn) { var list = []; for (var i = 0; i < n; i++) list.push(i); list.sort(function (p, q) { return Math.sin(p / n * 6.283) - Math.sin(q / n * 6.283); }); list.forEach(function (i) { var a = i / n * 6.2832, q = on(a, ring); put(a, fn(q[0], q[1], i, a)); }); }
  if (k.ring === 'rasp') around(Math.round(ring * 6.2832 / 33), function (x, y) { return rasp(x, y - 4, 14 + r() * 3); });
  if (k.ring === 'swirl') {
    n = Math.round(ring * 6.2832 / 23); around(n, function (x, y, i, a) {
      var hit = (a > 3.2 && a < 4.5) || (a > 0.3 && a < 1.2), t = swirl(x, y, 12.5, k.blob);
      if (hit) t += i % 3 === 0 ? ball(x, y - 9, 8, '#4b5f9b', '#1e2550') : rasp(x, y - 10, 11.5);
      return t;
    });
  }
  if (k.ring === 'cherry') around(Math.round(ring * 6.2832 / 52) * 2, function (x, y, i) {
    return i % 2 ? '<g>' + [0, 1, 2, 3, 4].map(function (j) { var q = x - 9 + j * 4.5, z = y - 4 + (j * 7 % 9); return '<path d="M' + f1(q - 6) + ' ' + f1(z) + 'q6-6 12-1" stroke="' + (j % 2 ? '#2a0f09' : '#5b2c1f') + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>'; }).join('') + '</g>'
      : swirl(x, y, 15, k.blob) + ball(x, y - 15, 9.5, '#d3123c', '#6b0418') + '<path d="M' + f1(x + 1) + ' ' + f1(y - 23) + 'q2-10 10-13" stroke="#5d3a14" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  });
  if (k.ring === 'dots') around(Math.round(ring * 6.2832 / 24), function (x, y, i) { return swirl(x, y, 13, k.blob) + (i % 2 ? '' : '<circle cx="' + f1(x) + '" cy="' + f1(y - 11) + '" r="3.4" fill="#b3202f"/>'); });
  if (k.ring === 'pista') { for (i = 0; i < 230; i++) items.push([(i + r() * 1.6) / 230 * 6.2832, r()]); items.sort(function (p, q) { return Math.sin(p[0]) - Math.sin(q[0]); }); items.forEach(function (v, i) { var q = on(v[0], R * (0.8 + v[1] * 0.17)), g = Math.round(r() * 180); put(v[0], '<g transform="translate(' + f1(q[0]) + ' ' + f1(q[1]) + ') rotate(' + g + ')"><ellipse cy="1.5" rx="7" ry="3.2" fill="#4d1f24" opacity=".28"/><ellipse rx="6.8" ry="3" fill="' + ['#8fae35', '#b4ca58', '#6f8d25', '#a3bd45'][i % 4] + '"/><path d="M-5-1q5-2.5 9 0" stroke="' + (i % 5 ? '#e4eca9' : '#8d3b4d') + '" stroke-width="1.4" fill="none"/></g>'); }); }
  if (k.ring === 'lemon' || k.ring === 'orange') around(Math.round(ring * 6.2832 / 74), function (x, y, i, a) {
    var t = '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(a * 57.3 + 90) + ')"><path d="M-25 7A25 25 0 0 1 25 7Z" fill="#7a4a00" opacity=".22" transform="translate(2 3)"/><path d="M-25 5A25 25 0 0 1 25 5Z" fill="' + (id === 'orange' ? '#ef6c00' : '#f7b500') + '"/><path d="M-21.5 4A21.5 21.5 0 0 1 21.5 4Z" fill="#fffbe6"/>';
    [-1, 0, 1].forEach(function (j) { t += '<path d="M0 2.5L-6-14.5Q0-19 6-14.5Z" fill="' + (id === 'orange' ? '#ff9418' : '#ffdc3d') + '" transform="rotate(' + j * 52 + ' 0 3)"/>'; }); return t + '</g>';
  });
  if (k.ring === 'currant') { n = Math.round(ring * 6.2832 / 12); around(n, function (x, y, i) { var t = ball(x, y - 1, 7.2, '#e01f45', '#7d0724'); if (i % 2) t += ball(x + (cx - x) * 0.04, y + (cy - y) * 0.04 - 9, 7.4, '#c9143a', '#6d051d'); return t; }); }
  o += back + wordsG + front;
  return '<svg viewBox="0 0 400 382" aria-hidden="true">' + o + '</svg>';
}

/* ---------- words on the photographed cake of the first screen ---------- */
var heroTimer = 0;
function pipe(text, count) { // the first letters of the text, always at the place they have in the finished line
  var fit = fitWords(text, 470, 225, 150), left = count === undefined ? 999 : count, t = '';
  fit.lines.forEach(function (l, i) {
    var ls = letters(l), y = (i - (fit.lines.length - 1) / 2) * fit.lh * fit.size + fit.size * (/[\u0900-\u097f]/.test(l) ? 0.27 : 0.32);
    t += '<tspan x="' + f1(-fit.widths[i] * fit.size / 2) + '" y="' + f1(y) + '">' + esc(ls.slice(0, Math.max(0, left)).join('')) + '</tspan>'; left -= ls.length;
  });
  var a = '<text font-family="' + ICE_FONT.replace(/"/g, '') + '" font-weight="700" font-size="' + fit.size + '" stroke-linejoin="round" xml:space="preserve" ', w = fit.size / 100;
  $('#hero-words').innerHTML = '<g transform="translate(618 562) rotate(-2) scale(1 .9)">' +
    a + 'transform="translate(' + f1(3 * w) + ' ' + f1(9 * w) + ')" fill="#8a6a4e" stroke="#8a6a4e" stroke-width="' + f1(7 * w) + '" opacity=".42">' + t + '</text>' +
    a + 'fill="#8d0f2c" stroke="#8d0f2c" stroke-width="' + f1(6 * w) + '">' + t + '</text>' +
    a + 'transform="translate(' + f1(-1.4 * w) + ' ' + f1(-2 * w) + ')" fill="none" stroke="#ff9fb2" stroke-width="' + f1(1.6 * w) + '" opacity=".75">' + t + '</text></g>';
}
function heroWords() { clearTimeout(heroTimer); pipe(S.words || L.hero[0]); }
function playHero() { // shows once that the words can be anything, then rests on the first ones
  clearTimeout(heroTimer);
  if (S.words || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var list = L.hero.concat(L.hero[0]), at = 0, n = letters(list[0]).length, way = -1;
  function step() {
    n += way; pipe(list[at], n);
    if (way < 0 && n <= 0) { at++; n = 0; way = 1; heroTimer = setTimeout(step, 260); }
    else if (way > 0 && n >= letters(list[at]).length) { if (at === list.length - 1) return heroWords(); way = -1; heroTimer = setTimeout(step, 2400); }
    else heroTimer = setTimeout(step, way > 0 ? 95 : 38);
  }
  heroTimer = setTimeout(step, 2600);
}

/* ---------- build the choices ---------- */
function radio(group, value, on, cls, inner) {
  return '<label class="' + cls + '"><input type="radio" name="' + group + '" value="' + value + '"' + (on ? ' checked' : '') + '><span class="face">' + inner + '</span></label>';
}
var mark = function (egg) { return '<svg class="mark" viewBox="0 0 20 20" aria-hidden="true"><rect x="1.5" y="1.5" width="17" height="17" rx="2" fill="#fff" stroke="' + (egg ? '#8a3b12' : '#1c7a2e') + '" stroke-width="2"/>' + (egg ? '<path d="M10 5l5 9H5Z" fill="#8a3b12"/>' : '<circle cx="10" cy="10" r="4.5" fill="#1c7a2e"/>') + '</svg>'; };

// what this cake costs in the chosen size, egg or eggless, so that it is the same number as next to the drawn cake
function tilePrice(c) { return c.price[SIZES.indexOf(S.kg)] + (S.eggless ? EGGLESS_PER_HALF * S.kg * 2 : 0); }
function renderChoices() {
  $('#f-flavour').innerHTML = CAKES.map(function (c) { return radio('cake', c.id, S.cake === c.id, 'fl', '<img src="img/' + c.id + '-s.webp" width="176" height="176" alt=""><span><b>' + L.c[c.id][0] + '</b><i>₹' + rupees(tilePrice(c)) + '</i></span>'); }).join('');
  $('#f-size').innerHTML = SIZES.map(function (s) { var d = { 0.5: 28, 1: 37, 1.5: 45, 2: 52 }[s]; return radio('kg', s, S.kg === s, 'sz', '<span class="tin"><i style="width:' + d + 'px;height:' + d + 'px"></i></span><b>' + L.kgShort[s] + '</b><span class="ppl">' + L.peopleShort(PEOPLE[s]) + (lang === 'en' ? '<br>people' : '') + '</span>'); }).join('');
  $('#f-egg').innerHTML = [1, 0].map(function (e) { return radio('egg', e, S.eggless === !!e, 'eg', mark(!e) + '<span><b>' + L.egg[e ? 0 : 1] + '</b><i>' + L.eggSub[e ? 0 : 1](EGGLESS_PER_HALF * S.kg * 2) + '</i></span>'); }).join('');
  $('#f-how').innerHTML = ['pick', 'near', 'far'].map(function (h) { return radio('how', h, S.how === h, 'hw', '<b>' + L.how[h][0] + '</b><i>' + L.how[h][1] + '</i>'); }).join('');
  $('#quick').innerHTML = L.quick.map(function (q, i) { return '<button type="button" data-q="' + (i === 3 ? '' : q) + '">' + q + '</button>'; }).join('');
  renderCalendar(); renderSlots();
}
function renderSlots() {
  var list = slotsFor(); if (S.slot >= list.length) S.slot = list.length - 1;
  $('#f-slot').innerHTML = list.map(function (s, i) { return radio('slot', i, S.slot === i, 'sl', L.span(s)); }).join('');
  $('#place-box').hidden = S.how === 'pick';
  var w = S.day ? dayOf(S.day).w : -1, short = S.day && list.length < SLOTS[S.how === 'pick' ? 'pick' : 'ship'].length;
  $('#slot-note').hidden = !short; $('#slot-note').textContent = short ? L.early(w, HOURS[w][1]) : '';
}
function renderCalendar() {
  var now = indianNow(), start = now.t - ((now.w + 6) % 7) * DAY, first = now.t + LEAD_DAYS * DAY, html = '', i;
  if (S.day && (S.day < first || S.day >= start + 28 * DAY || !HOURS[dayOf(S.day).w])) S.day = 0;
  for (i = 1; i <= 7; i++) html += '<span class="wd">' + L.dShort[i % 7] + '</span>';
  for (i = 0; i < 28; i++) {
    var d = dayOf(start + i * DAY), shut = !HOURS[d.w], off = shut || d.t < first, label = d.t === now.t ? L.today : (i === 0 || d.d === 1 || (d.t === first)) ? L.mShort[d.m] : shut && d.t > now.t ? L.closed : '';
    html += '<button type="button" data-day="' + d.t + '"' + (off ? ' disabled' : ' aria-pressed="' + (S.day === d.t) + '"') + ' aria-label="' + L.date(d) + (shut ? ', ' + L.closed : '') + '"><b>' + d.d + '</b>' + (label ? '<i>' + label + '</i>' : '') + '</button>';
  }
  $('#cal').innerHTML = html;
  $('#day-said').textContent = S.day ? L.daySaid(L.date(dayOf(S.day))) : L.dayPick;
}

/* ---------- everything that follows from the choices ---------- */
function message() {
  var p = price(), s = slotsFor()[S.slot];
  return L.msg({ name: L.c[S.cake][0], kg: L.kg[S.kg], people: L.people(PEOPLE[S.kg]), egg: L.egg[S.eggless ? 0 : 1], words: S.words, day: S.day ? L.date(dayOf(S.day)) : '', how: S.how, place: S.place, slot: L.span(s), total: rupees(p.total) });
}
var shown = '';
function update() {
  var c = byId(S.cake), p = price(), box = $('#order'), now = S.cake + S.kg;
  $('#cake').classList.toggle('new', now !== shown); shown = now;
  box.style.setProperty('--bg', c.bg); box.style.setProperty('--fg', c.fg); box.style.setProperty('--hot', c.hot);
  $('#cake').innerHTML = drawCake(S.cake, S.kg, S.words, L.ghost);
  $('#cake').setAttribute('aria-label', L.drawn(L.c[S.cake][0], L.kg[S.kg], S.words));
  $('#t-name').textContent = L.c[S.cake][0];
  $('#t-size').textContent = L.kg[S.kg];
  $('#t-price').innerHTML = '<small>₹</small>' + rupees(p.total);
  try { sessionStorage.setItem('jamun-order', JSON.stringify(S)); } catch (e) {}
  $('#t-egg').innerHTML = mark(!S.eggless) + '<span>' + L.egg[S.eggless ? 0 : 1] + '</span>';
  $('#msg').textContent = message();
  $('#done-h').textContent = S.day ? L.ready : L.need;
  $('#send').textContent = S.day ? pageText('send') : L.needBtn;
  var rows = [[L.sum[0], p.cake]]; if (p.egg) rows.push([L.sum[1], p.egg]); if (p.ship) rows.push([L.sum[2], p.ship]); rows.push([L.sum[3], p.total]);
  $('#sum').innerHTML = rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>₹' + rupees(r[1]) + '</dd></div>'; }).join('');
}

/* ---------- words on the cake ---------- */
var input = $('#words');
function readWords(done) {
  var raw = input.value, clean = raw.replace(/[^\p{L}\p{M}\p{N}\u200c\u200d .,!?'’&+\-।]/gu, '').replace(/^[\p{M}\u200c\u200d\s]+/u, ''), note = '', tidy = clean.replace(/\s+/g, ' ').replace(/^ /, '');
  if (clean.trim() !== raw.trim()) note = L.noDraw;
  var ls = letters(tidy);
  if (ls.length > MAX_LETTERS) { tidy = ls.slice(0, MAX_LETTERS).join(''); note = L.tooLong; }
  S.words = tidy.trim(); heroWords();
  // a phone keyboard is still writing the word: change the field only when it has finished
  if (done && raw !== tidy) input.value = tidy;
  var n = letters(S.words).length;
  $('#words-note').textContent = note || L.left(n); $('#words-note').classList.toggle('warn', !!note);
  update();
}
input.addEventListener('input', function (e) { readWords(!e.isComposing); });
input.addEventListener('compositionend', function () { readWords(true); });
input.addEventListener('blur', function () { var w = $('#words-note').classList.contains('warn') && $('#words-note').textContent; readWords(true); if (w) { $('#words-note').textContent = w; $('#words-note').classList.add('warn'); } });
$('#quick').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; input.value = b.dataset.q; readWords(true); });

$('#place').addEventListener('input', function () { S.place = this.value.replace(/\s+/g, ' ').trim(); update(); });
$$('#words, #place').forEach(function (el) {
  el.addEventListener('focus', function () { document.body.classList.add('typing'); });
  el.addEventListener('blur', function () { document.body.classList.remove('typing'); });
});
$('#form').addEventListener('submit', function (e) { e.preventDefault(); document.activeElement.blur(); });
$('#form').addEventListener('change', function (e) {
  var t = e.target; if (t.type !== 'radio') return;
  if (t.name === 'cake') S.cake = t.value;
  if (t.name === 'kg') { S.kg = +t.value; prices(); }
  if (t.name === 'egg') { S.eggless = t.value === '1'; prices(); }
  if (t.name === 'how') { S.how = t.value; S.slot = 0; renderSlots(); }
  if (t.name === 'slot') S.slot = +t.value;
  update();
});
function prices() { // the small prices inside the choices follow the size and the egg
  $$('#f-flavour .fl').forEach(function (l, i) { $('i', l).textContent = '₹' + rupees(tilePrice(CAKES[i])); });
  $('#f-egg .eg i').textContent = L.eggSub[0](EGGLESS_PER_HALF * S.kg * 2);
}
$('#cal').addEventListener('click', function (e) {
  var b = e.target.closest('button[data-day]'); if (!b || b.disabled) return;
  S.day = +b.dataset.day; $$('#cal button[aria-pressed]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
  $('#day-said').textContent = L.daySaid(L.date(dayOf(S.day))); renderSlots(); update();
});

/* ---------- the rest of the page ---------- */
function renderPage() {
  $('#counter').innerHTML = CAKES.map(function (c) {
    var t = L.c[c.id];
    return '<article class="' + (c.wide ? 'wide ' : '') + 'c-' + c.id + '" style="--bg:' + c.bg + ';--fg:' + c.fg + '"><img src="img/' + c.id + '.webp" width="' + c.w + '" height="' + c.h + '" loading="lazy" alt="' + esc(t[2]) + '"><div><h3>' + t[0] + '</h3><p>' + t[1] + '</p><button type="button" data-take="' + c.id + '" aria-label="' + L.choose + ': ' + t[0] + '">' + L.choose + '<b>' + L.from + '₹' + rupees(c.price[0]) + (L.fromAfter || '') + '</b></button></div></article>';
  }).join('');
  $('#table').innerHTML = '<thead><tr><th scope="col">' + L.cake + '</th>' + SIZES.map(function (s) { return '<th scope="col">' + L.kgShort[s] + '</th>'; }).join('') + '</tr></thead><tbody>' +
    CAKES.map(function (c) { return '<tr><th scope="row">' + L.c[c.id][0] + '</th>' + c.price.map(function (p) { return '<td>' + rupees(p) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  $('#contains').innerHTML = L.contains.map(function (k, i) {
    var who = k[1] || CAKES.filter(function (c) { return i === 3 ? c.nuts : c.soy; }).map(function (c) { return L.c[c.id][0]; }).join(', ');
    return '<div><dt>' + k[0] + '</dt><dd>' + who + '</dd></div>';
  }).join('');
  var now = indianNow();
  $('#hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<tr' + (d === now.w ? ' class="now" aria-current="date"' : '') + '><th scope="row">' + L.days[d] + (d === now.w ? ' <em>' + L.today + '</em>' : '') + '</th><td>' + (HOURS[d] ? L.span(HOURS[d]) : L.closed) + '</td></tr>'; }).join('');
}
function status() {
  var n = indianNow(), h = HOURS[n.w], open = h && n.min >= h[0] * 60 && n.min < h[1] * 60, text, i = 1;
  if (open) text = L.open(h[1]);
  else if (h && n.min < h[0] * 60) text = L.shutToday(h[0]);
  else { while (!HOURS[(n.w + i) % 7]) i++; text = L.shut((n.w + i) % 7, HOURS[(n.w + i) % 7][0], i === 1); }
  $$('.js-status').forEach(function (e) { e.textContent = text; });
  document.body.classList.toggle('is-open', !!open);
}
$('#counter').addEventListener('click', function (e) {
  var b = e.target.closest('[data-take]'); if (!b) return;
  S.cake = b.dataset.take; var r = $('#f-flavour input[value="' + S.cake + '"]'); r.checked = true; update();
  $('#order').scrollIntoView(); r.focus({ preventScroll: true });
});

/* ---------- what would happen: nothing is sent, nobody is called ---------- */
var demo = $('#demo');
function show(kind, text) {
  $('#demo-h').textContent = L.demo[kind][0]; $('#demo-p').textContent = L.demo[kind][1];
  $('#demo-msg').hidden = $('#demo-copy').hidden = !text; $('#demo-msg').textContent = text || '';
  $('#demo-copy').textContent = pageText('copy');
  if (demo.showModal) demo.showModal(); else demo.setAttribute('open', '');
}
function hide() { if (demo.close) demo.close(); else demo.removeAttribute('open'); }
$('#demo-close').addEventListener('click', hide);
demo.addEventListener('click', function (e) { if (e.target === demo) hide(); });
$$('[data-demo]').forEach(function (b) { b.addEventListener('click', function () {
  if (b.dataset.demo !== 'wa') return show(b.dataset.demo);
  if (S.day) show('wa', message()); else show('ask', L.askMsg);
}); });
$('#send').addEventListener('click', function () {
  if (S.day) return show('wa', message());
  $('#day-set').scrollIntoView({ block: 'center' }); var b = $('#cal button:not([disabled])'); if (b) b.focus({ preventScroll: true });
});
function copy(btn, pre) {
  function said(ok) { btn.textContent = ok ? L.copied : L.copyFail; clearTimeout(btn._t); btn._t = setTimeout(function () { btn.textContent = pageText('copy'); }, 2600); }
  function old() {
    var r = document.createRange(), s = getSelection(), ok = false; r.selectNodeContents(pre); s.removeAllRanges(); s.addRange(r);
    try { ok = document.execCommand('copy'); } catch (e) {} if (ok) s.removeAllRanges(); said(ok);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pre.textContent).then(function () { said(true); }, old); else old();
}
$('#copy').addEventListener('click', function () { copy(this, $('#msg')); });
$('#demo-copy').addEventListener('click', function () { copy(this, $('#demo-msg')); });

// links to the parts of this page, also when the page is shown inside a frame
$$('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (e) {
  var to = $(a.getAttribute('href')); if (!to) return;
  e.preventDefault(); to.scrollIntoView(); to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true });
}); });

/* ---------- English and Hindi ---------- */
var english = {};
$$('[data-t]').forEach(function (e) { english[e.dataset.t] = e.innerHTML; });
[['tAlt', 'alt'], ['tLabel', 'aria-label'], ['tPh', 'placeholder']].forEach(function (p) { $$('[data-' + p[0].replace('tA', 't-a').replace('tL', 't-l').replace('tP', 't-p') + ']').forEach(function (e) { english[e.dataset[p[0]]] = e.getAttribute(p[1]); }); });
function pageText(k) { return lang === 'hi' && HI_PAGE[k] !== undefined ? HI_PAGE[k] : english[k]; }
function speak() {
  L = lang === 'hi' ? HI : EN; document.documentElement.lang = lang;
  $$('[data-t]').forEach(function (e) { e.innerHTML = pageText(e.dataset.t); });
  $$('[data-t-alt]').forEach(function (e) { e.alt = pageText(e.dataset.tAlt); });
  $$('[data-t-label]').forEach(function (e) { e.setAttribute('aria-label', pageText(e.dataset.tLabel)); });
  $$('[data-t-ph]').forEach(function (e) { e.placeholder = pageText(e.dataset.tPh); });
  var b = $('#lang'); b.textContent = lang === 'hi' ? 'English' : 'हिन्दी'; b.lang = lang === 'hi' ? 'en' : 'hi';
  renderChoices(); renderPage(); status(); readWords(true);
}
$('#lang').addEventListener('click', function () { lang = lang === 'hi' ? 'en' : 'hi'; try { localStorage.setItem('jamun-lang', lang); } catch (e) {} speak(); playHero(); });

input.value = S.words; $('#place').value = S.place;
speak();
// a page left open over midnight gets the new day
var today = indianNow().t;
function tick() { status(); if (indianNow().t !== today) { today = indianNow().t; renderCalendar(); renderSlots(); renderPage(); update(); } }
setInterval(tick, 30000);
document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
// the letters on the cake are measured, so draw again when the icing font has arrived
if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 40px Kalam', 'Happy'), document.fonts.load('700 40px Kalam', 'जन्मदिन')]).then(function () { update(); heroWords(); playHero(); }, function () {});
})();
