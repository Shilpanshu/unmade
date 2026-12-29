// Guava Dental, an example by UNMADE. All opening hours, words and the booking live in this file.
'use strict';

/* ---------- what a clinic changes ---------- */
// minutes after midnight, 0 = Sunday
const HOURS = {
  0: [],
  1: [[600, 840], [1020, 1260]],
  2: [[600, 840], [1020, 1260]],
  3: [[600, 840]],
  4: [[600, 840], [1020, 1260]],
  5: [[600, 840], [1020, 1260]],
  6: [[600, 840], [1020, 1260]]
};
const HOLIDAYS = ['01-01', '01-26', '08-15', '10-02'];   // month-day, every year
const MINUTES = { hurt: 45, cold: 45, broke: 45, gums: 45, clean: 45, child: 30, check: 45, other: 45 };   // a first visit takes 40
const WITH_TOOTH = ['hurt', 'cold', 'broke', 'gums', 'other'];
const STEP = 30, DAYS_AHEAD = 14, NOT_BEFORE = 30;       // a visit can start 30 minutes from now at the earliest
const PHONE = '98xxx xxx10';

/* ---------- words that the script puts together ---------- */
const W = {
  en: {
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    short: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    time: m => { const h = Math.floor(m / 60), x = m % 60; return (h % 12 || 12) + (x ? ':' + String(x).padStart(2, '0') : '') + (h < 12 ? '\u00a0am' : '\u00a0pm'); },
    open: t => `Open now, closes at ${t}`,
    shutToday: t => `Closed now, opens at ${t}`,
    shutTomorrow: t => `Closed now, opens tomorrow at ${t}`,
    shutDay: (d, t) => `Closed now, opens ${d} at ${t}`,
    closed: 'closed', today: 'today',
    pickDay: 'Choose a day first. The times appear here.',
    morning: 'Before lunch', evening: 'Evening',
    dayClosed: 'closed', dayOver: 'no more times today',
    gone: 'This visit needs more time than was left there. Please choose another time.',
    goneLate: 'That time has just passed. Please choose another.',
    teeth: ['Front tooth', 'Second front tooth', 'Corner tooth', 'First small chewing tooth', 'Second small chewing tooth', 'First big chewing tooth', 'Second big chewing tooth', 'Wisdom tooth'],
    jobs: ['Its job: the first bite of a guava.', 'Its job: the first bite of a guava.', 'Its job: tearing naan.', 'Its job: cracking roasted chana.', 'Its job: cracking roasted chana.', 'Its job: grinding, all day long.', 'Its job: grinding, all day long.', 'Comes late. Not everybody has one.'],
    where: { 1: 'upper right', 2: 'upper left', 3: 'lower left', 4: 'lower right' },
    goTooth: 'Book for this tooth',
    tag: (n, name, pos) => `Tooth ${n}: ${name.toLowerCase()}, ${pos}`,
    notes: {
      hurt: 'We look first and tell you the price before we do anything.',
      cold: 'Tell us which side. Until then, drink it on the other one.',
      broke: 'Bring the piece, even a tiny one.',
      gums: 'Keep brushing until you come, but softly.',
      clean: 'Takes 45 minutes. Eat something before you come.',
      child: 'Choose a time when your child is not sleepy. The favourite toy may come too.',
      check: 'Nothing hurts and you still come? We like you already.',
      other: 'Tell us in one line when you send the message.'
    },
    hello: 'Hello Guava Dental, please book a visit for me.',
    general: 'Hello Guava Dental, I have a question.',
    mProblem: 'About', mTooth: 'Tooth', mWhen: 'When', mName: 'Name',
    mNervous: 'I am nervous. Please go slowly.',
    at: (d, t) => `${d}, ${t}`,
    blank: { prob: 'what is it about?', day: 'which day?', time: 'what time?' },
    missing: x => `Still open: ${x.join(' ')}`,
    ready: 'All there. Read it once and send it.',
    sent: 'On the real site, WhatsApp opens now with this message. This is an example, so nothing was sent.',
    copied: 'Copied.', noCopy: 'Copying is blocked here. Hold the text to select it.',
    quiet: 'Quiet. Tap again when you are ready.', buzz: 'bzzzzzz',
    dlg: {
      call: ['Call the clinic', () => `This would ring ${PHONE}. It is an example, so nobody is called.`],
      sos: ['Emergency line', () => `This would ring ${PHONE} at once. It is an example, so nobody is called.`],
      wa: ['WhatsApp', () => 'This would open WhatsApp with your message. It is an example, so nothing is sent.'],
      way: ['Directions', () => 'This would open the map on your phone with the way to Shop 4, Neem Lane, Nayapur. The place is invented, so there is no map to open.']
    }
  },
  hi: {
    days: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
    short: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
    months: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
    time: m => { const h = Math.floor(m / 60), x = m % 60, p = h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात'; return `${p}\u00a0${h % 12 || 12}${x ? ':' + String(x).padStart(2, '0') : ''}\u00a0बजे`; },
    open: t => `अभी खुला है, ${t} बंद होगा`,
    shutToday: t => `अभी बंद है, ${t} खुलेगा`,
    shutTomorrow: t => `अभी बंद है, कल ${t} खुलेगा`,
    shutDay: (d, t) => `अभी बंद है, ${d} को ${t} खुलेगा`,
    closed: 'बंद', today: 'आज',
    pickDay: 'पहले दिन चुनिए। समय यहीं दिखेंगे।',
    morning: 'सुबह और दोपहर', evening: 'शाम',
    dayClosed: 'बंद', dayOver: 'आज का समय निकल गया',
    gone: 'इस काम में ज़्यादा समय लगता है। कोई और समय चुनिए।',
    goneLate: 'वह समय अभी-अभी निकल गया। कोई और समय चुनिए।',
    teeth: ['आगे का दाँत', 'आगे का दूसरा दाँत', 'नुकीला दाँत', 'पहली छोटी दाढ़', 'दूसरी छोटी दाढ़', 'पहली बड़ी दाढ़', 'दूसरी बड़ी दाढ़', 'अक़्ल दाढ़'],
    jobs: ['काम: अमरूद में पहला दाँत गड़ाना।', 'काम: अमरूद में पहला दाँत गड़ाना।', 'काम: नान तोड़ना।', 'काम: भुने चने तोड़ना।', 'काम: भुने चने तोड़ना।', 'काम: दिन भर पीसना।', 'काम: दिन भर पीसना।', 'देर से आती है। सबको नहीं आती।'],
    where: { 1: 'ऊपर, दाईं तरफ़', 2: 'ऊपर, बाईं तरफ़', 3: 'नीचे, बाईं तरफ़', 4: 'नीचे, दाईं तरफ़' },
    goTooth: 'इस दाँत के लिए अपॉइंटमेंट लें',
    tag: (n, name, pos) => `दाँत नंबर ${n}: ${name}, ${pos}`,
    notes: {
      hurt: 'पहले हम देखेंगे। कुछ भी करने से पहले ख़र्च बताएँगे।',
      cold: 'बता दीजिएगा किस तरफ़ लगता है। तब तक दूसरी तरफ़ से पीजिए।',
      broke: 'टूटा हुआ टुकड़ा साथ लाइए, छोटा सा हो तब भी।',
      gums: 'तब तक ब्रश करते रहिए, बस हल्के हाथ से।',
      clean: '45 मिनट लगते हैं। कुछ खाकर आइए।',
      child: 'ऐसा समय चुनिए जब बच्चे को नींद न आ रही हो। पसंद का खिलौना भी ला सकते हैं।',
      check: 'दर्द नहीं है, फिर भी आ रहे हैं? आप हमें अभी से पसंद हैं।',
      other: 'मैसेज भेजते समय एक लाइन में लिख दीजिए।'
    },
    hello: 'नमस्ते ग्वावा डेंटल, मुझे अपॉइंटमेंट चाहिए।',
    general: 'नमस्ते ग्वावा डेंटल, मुझे कुछ पूछना है।',
    mProblem: 'किस लिए', mTooth: 'दाँत', mWhen: 'कब', mName: 'नाम',
    mNervous: 'मुझे डर लगता है। आराम से कीजिएगा।',
    at: (d, t) => `${d}, ${t}`,
    blank: { prob: 'क्या बात है?', day: 'कौन सा दिन?', time: 'कितने बजे?' },
    missing: x => `अभी बाक़ी है: ${x.join(' ')}`,
    ready: 'सब भर गया। एक बार पढ़कर भेज दीजिए।',
    sent: 'असली वेबसाइट पर अब यही मैसेज लेकर WhatsApp खुलेगा। यह नमूना है, इसलिए कुछ भेजा नहीं गया।',
    copied: 'कॉपी हो गया।', noCopy: 'यहाँ कॉपी नहीं हो पा रहा। टेक्स्ट को दबाकर चुन लीजिए।',
    quiet: 'सब शांत। तैयार हों तो हाथ फिर से छुइए।', buzz: 'घर्र घर्र घर्र',
    dlg: {
      call: ['क्लिनिक को फ़ोन', () => `यहाँ से ${PHONE} पर फ़ोन लगेगा। यह नमूना है, इसलिए किसी को फ़ोन नहीं जाता।`],
      sos: ['इमरजेंसी नंबर', () => `यहाँ से तुरंत ${PHONE} पर फ़ोन लगेगा। यह नमूना है, इसलिए किसी को फ़ोन नहीं जाता।`],
      wa: ['WhatsApp', () => 'यहाँ से आपका मैसेज लेकर WhatsApp खुलेगा। यह नमूना है, इसलिए कुछ भेजा नहीं जाता।'],
      way: ['रास्ता', () => 'यहाँ से फ़ोन का मैप खुलेगा और दुकान नं. 4, नीम लेन, नयापुर का रास्ता दिखाएगा। यह जगह काल्पनिक है, इसलिए खोलने को कोई मैप नहीं है।']
    }
  }
};

// Hindi for everything that stands in index.html (data-t text, data-a picture text, data-l labels)
const HI = {
  skip: 'सीधे समय लेने पर जाएँ', brand: 'ग्वावा डेंटल',
  h1: 'उनके लिए, जिन्हें डेंटिस्ट के पास जाना अच्छा नहीं लगता।',
  where: 'दाँतों का क्लिनिक, नीम लेन, नयापुर',
  sideL: 'आपका बायाँ', sideR: 'आपका दायाँ',
  which: 'कौन सा दुख रहा है?', tapit: 'छूकर बताइए।',
  prevT: 'पिछला दाँत', nextT: 'अगला दाँत',
  go: 'अपॉइंटमेंट लें', nothing: 'दर्द नहीं है? आने का सबसे अच्छा दिन यही है।',
  navl: 'इस पेज के हिस्से', n1: 'समय लें', n2: 'पहली बार', n3: 'ख़र्च', n4: 'कमरे', n5: 'रास्ता',
  bookh: 'अपॉइंटमेंट लीजिए', bookt: 'तीन चीज़ें चुनिए, WhatsApp मैसेज तैयार।',
  s1: 'क्या बात है?', s2: 'कौन सा दिन?', s3: 'कितने बजे?', s4: 'आपका नाम', opt: 'चाहें तो',
  p_hurt: 'दाँत में दर्द है', p_cold: 'ठंडा या मीठा लगता है', p_broke: 'कुछ टूट गया या निकल गया', p_gums: 'मसूड़ों से ख़ून आता है',
  p_clean: 'सफ़ाई करानी है', p_child: 'बच्चे को पहली बार दिखाना है', p_check: 'चेकअप कराना है', p_other: 'कुछ और',
  tclear: 'हटा दें', dnote: 'कटी हुई तारीख़: क्लिनिक बंद है या समय निकल चुका है।',
  nerv: 'मुझे डर लगता है। आराम से कीजिएगा।',
  sliph: 'आपका मैसेज', send: 'WhatsApp पर भेजें', copy: 'टेक्स्ट कॉपी करें',
  after: 'हम जवाब में हाँ कहेंगे, या सबसे नज़दीक का ख़ाली समय बताएँगे। अपॉइंटमेंट लेने का कोई पैसा नहीं।',
  sosh: 'चोट से पूरा दाँत निकल गया? दूध।',
  sos1: 'सफ़ेद हिस्से से पकड़कर उठाइए। जड़ को हाथ मत लगाइए।',
  sos2: 'रगड़िए मत। हो सके तो उसकी जगह पर वापस बिठा दीजिए। न हो, तो ठंडे दूध के गिलास में डाल दीजिए।',
  sos3: 'हमें फ़ोन कीजिए और तुरंत आइए। पहला घंटा सबसे ज़रूरी है।',
  soscall: 'इमरजेंसी नंबर पर फ़ोन करें',
  soshours: 'फ़ोन रोज़ सुबह 8 से रात 10 बजे तक उठता है, रविवार को भी।',
  sosmilk: 'यह बड़ों के दाँत के लिए है। बच्चे का दूध का दाँत वापस मत बिठाइए, पर फ़ोन ज़रूर कीजिए। सूजन से साँस लेने या निगलने में दिक़्क़त हो, तो सीधे पास के अस्पताल जाइए।',
  firsth: 'पहली बार में 40 मिनट लगते हैं। ये रहे वो 40 मिनट।',
  a_pink: 'लकड़ी के फ़र्श पर जाँच की गुलाबी कुर्सी, पीछे सफ़ेद अलमारियाँ',
  c_pink: 'गुलाबी कुर्सी, पहली बार आने वालों और जाँच के लिए। इस कमरे में ड्रिल है ही नहीं।',
  r0: 'आप आते हैं', r0t: 'एक फ़ॉर्म: एलर्जी, दवाइयाँ, फ़ोन नंबर।',
  r1: 'बैठकर बात करते हैं', r1t: 'साधारण कुर्सियों पर। अभी मुँह में कुछ नहीं डालेंगे।',
  r2: 'हम देखते हैं', r2t: 'छोटा सा शीशा, एक लैंप, और 32 तक गिनती।',
  r3: 'शायद एक एक्स-रे', r3t: 'तभी, जब ठीक से न दिखे। पहले आपसे पूछेंगे।',
  r4: 'जो हमने देखा, आप भी देखिए', r4t: 'क्या जल्दी कराना है और क्या रुक सकता है।',
  r5: 'ख़र्च, काग़ज़ पर', r5t: 'पर्चा घर ले जाइए। घरवालों से पूछ लीजिए।',
  r6: 'बस, हो गया', r6t: 'आज कोई इलाज नहीं। हाँ, दर्द हो और आप चाहें, तो कर देंगे।',
  handl: 'हाथ उठाइए',
  stoph: 'हाथ उठाइए, हम रुक जाएँगे।', stopt: 'उसी पल, हर बार, बिना कुछ पूछे। आज़माकर देखिए: इस हाथ को छुइए।',
  priceh: 'कितना ख़र्च आता है',
  pricet: 'ये नमूने के दाम हैं। हर दाँत अलग होता है, इसलिए कम से कम और ज़्यादा से ज़्यादा लिखा है। आपका ख़र्च काम शुरू करने से पहले बता दिया जाता है।',
  pr0: 'जाँच और सलाह', pr0t: 'पहली मुलाक़ात, 40 मिनट',
  pr1: 'दाँतों की सफ़ाई', pr1t: 'जमी हुई परत और दाग़ हटाना, 45 मिनट',
  pr2: 'छोटा एक्स-रे', pr2t: 'एक दाँत का, ज़रूरत हो तभी',
  pr3: 'फ़िलिंग', pr3t: 'दाँत के रंग की, एक दाँत का दाम',
  pr4: 'रूट कैनाल, आगे का दाँत', pr4t: 'अक्सर दो बार आना होता है',
  pr5: 'रूट कैनाल, बड़ी दाढ़', pr5t: 'दो या तीन बार आना होता है',
  pr6: 'कैप (क्राउन)', pr6t: 'आप जो मटीरियल चुनें, उसके हिसाब से',
  pr7: 'दाँत निकालना', pr7t: 'हमेशा पहले सुन्न करके',
  pr8: 'अक़्ल दाढ़ निकालना', pr8t: 'दाढ़ कैसी निकली है, उसके हिसाब से',
  pr9: 'बच्चे की पहली मुलाक़ात', pr9t: 'कुर्सी पर बैठना, दाँत गिनना, घर जाना',
  roomh: 'आने से पहले एक नज़र देख लीजिए',
  a_wait: 'रोशन वेटिंग रूम, भूरा सोफ़ा, लैंप और बिल्ली के दो पोस्टर, काँच के पीछे इलाज की कुर्सी',
  c_wait: 'वेटिंग रूम। सामने की दीवार वाली बिल्ली भी थोड़ी घबराई हुई है।',
  a_chair: 'डेंटल कुर्सी, लैंप, औज़ार और कुल्ला करने का छोटा बेसिन',
  l1: 'लैंप', l1t: 'दाँत पर पड़ता है, आँखों में नहीं। चाहें तो काला चश्मा भी है।',
  l2: 'औज़ार', l2t: 'आवाज़ यही करते हैं। हर बार बंद पैकेट से निकलते हैं। कहिए, तो आपके सामने खोलेंगे।',
  l3: 'बेसिन', l3t: 'कुल्ला करने के लिए, और तब के लिए जब बस ज़रा रुकना हो।',
  l4: 'कुर्सी', l4t: 'धीरे-धीरे पीछे जाती है। हिलने से पहले हम बता देते हैं।',
  a_guava: 'पीले कटोरे में मिर्च लगे अमरूद के टुकड़े',
  whyh: 'नाम ग्वावा क्यों?',
  why1: 'ग्वावा यानी अमरूद। लोग अपने दाँत इसी पर आज़माते हैं। हर घर में कोई न कोई कहता है: “हम तो पूरा अमरूद दाँत से काटकर खाते थे।”',
  why2: 'नमक-मिर्च लगाकर खाइए। हम मना नहीं करेंगे। बाद में पानी से कुल्ला कर लीजिए, बस।',
  hoursh: 'क्लिनिक कब खुला है', holi: '1 जनवरी, 26 जनवरी, 15 अगस्त और 2 अक्टूबर को भी बंद।',
  wayh: 'यहाँ कैसे पहुँचें',
  map_title: 'हाथ से बना नक़्शा: टंकी रोड के बस स्टॉप से पानी की टंकी के आगे, दाएँ नीम लेन में',
  map_lane: 'नीम लेन', map_road: 'टंकी रोड', map_tank: 'पानी की टंकी', map_bus: 'बस स्टॉप', map_us: 'ग्वावा डेंटल', map_park: 'पार्क: कार यहाँ लगाएँ',
  wayt: 'दुकान नं. 4, नीम लेन, नयापुर। बस स्टॉप से पैदल तीन मिनट: पानी की टंकी से आगे चलिए, दाएँ नीम लेन में मुड़िए, और दरवाज़े पर गमले देखिए।',
  a_door: 'नीली दीवार और काँच के दरवाज़े के पास लोहे के स्टैंड पर तीन गमले',
  c_door: 'यही वाले गमले। स्कूटर-बाइक दरवाज़े के सामने लगाइए, कार सामने वाले पार्क के पास।', mapb: 'फ़ोन के मैप में रास्ता देखें', fcall: 'फ़ोन करें',
  qh: 'लोग फ़ोन पर क्या पूछते हैं',
  q1: 'दर्द होगा क्या?', a1: 'थोड़ा कुछ महसूस हो सकता है, ज़्यादातर दबाव। जिस काम में दर्द हो सकता है, उससे पहले हम जगह को सुन्न करते हैं और तब तक रुकते हैं जब तक वह सच में सुन्न न हो जाए। फिर भी लगे, तो हाथ उठा दीजिए।',
  q2: 'दस साल से डेंटिस्ट के पास नहीं गए। डाँट पड़ेगी?', a2: 'नहीं। आप आ गए, सबसे मुश्किल काम वही था।',
  q3: 'क्या सब कुछ एक ही बार में कराना होगा?', a3: 'नहीं। हम बताएँगे क्या जल्दी कराना चाहिए और क्या रुक सकता है। फ़ैसला आपका। जिस दिन जितना काम, उस दिन उतने पैसे।',
  q4: 'पैसे कैसे दे सकते हैं?', a4: 'नक़द, UPI या कार्ड, काम के बाद। बिल हर बार मिलता है।',
  q5: 'कोई मेरे साथ बैठ सकता है?', a5: 'हाँ। आपके पास एक कुर्सी साथ वाले के लिए है। हाथ पकड़ने की पूरी इजाज़त है।',
  faddr: 'दुकान नं. 4, नीम लेन, नयापुर',
  made: 'UNMADE का बनाया नमूना। जगह, दाम और लोग काल्पनिक हैं।',
  barl: 'संपर्क', b1: 'फ़ोन', b2: 'WhatsApp', b3: 'रास्ता', close: 'बंद करें'
};

/* ---------- small helpers ---------- */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let lang = 'en', T = W.en;

// Indian time, whatever the phone says: UTC + 5:30, read with the UTC functions
const india = () => new Date(Date.now() + 330 * 60000);
const minuteOf = d => d.getUTCHours() * 60 + d.getUTCMinutes();
const dayPlus = n => { const d = india(); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n)); };
const keyOf = d => d.toISOString().slice(0, 10);
const isHoliday = d => HOLIDAYS.includes(keyOf(d).slice(5));
const sessions = d => isHoliday(d) ? [] : HOURS[d.getUTCDay()];
const longDay = d => `${T.days[d.getUTCDay()]}, ${d.getUTCDate()}\u00a0${T.months[d.getUTCMonth()]}`;

/* ---------- open or closed ---------- */
function status() {
  const m = minuteOf(india()), now = sessions(dayPlus(0)).find(s => m >= s[0] && m < s[1]);
  let text = '';
  if (now) text = T.open(T.time(now[1]));
  else for (let n = 0; n < 15 && !text; n++) {
    const d = dayPlus(n), next = sessions(d).find(s => n || s[0] > m);
    if (next) text = n === 0 ? T.shutToday(T.time(next[0])) : n === 1 ? T.shutTomorrow(T.time(next[0])) : T.shutDay(T.days[d.getUTCDay()], T.time(next[0]));
  }
  for (const id of ['#status', '#status2']) {
    const p = $(id); p.classList.toggle('on', !!now);
    const s = p.querySelector('span'); if (s.textContent !== text) s.textContent = text;
  }
}

function week() {
  const body = $('#hours tbody'); body.textContent = '';
  const today = india().getUTCDay();
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const date = dayPlus((d - today + 7) % 7), off = HOURS[d].length && isHoliday(date);   // this row's next date
    const tr = el('tr', d === today ? 'now' : ''), th = el('th', '', T.days[d]); th.scope = 'row';
    if (d === today) th.append(el('em', '', T.today));
    const td = el('td'), list = sessions(date);
    if (!list.length) td.append(el('span', 'shut', off ? `${T.closed}, ${date.getUTCDate()}\u00a0${T.months[date.getUTCMonth()]}` : T.closed));
    for (const s of list) td.append(el('span', '', `${clock(s[0])} – ${clock(s[1])}`));
    tr.append(th, td); body.append(tr);
  }
}
const clock = m => lang === 'hi' ? T.time(m).replace(/\u00a0बजे$/, '') : T.time(m);

/* ---------- the guava: 32 teeth ---------- */
const teeth = $$('#guava .t');
let tooth = null;
const toothName = n => T.teeth[n % 10 - 1], toothPos = n => T.where[Math.floor(n / 10)];

teeth.forEach((g, i) => {
  g.setAttribute('role', 'radio'); g.setAttribute('aria-checked', 'false'); g.setAttribute('tabindex', i ? '-1' : '0');
});
function pick(n, focus) {
  tooth = n;
  for (const g of teeth) {
    const on = +g.dataset.n === n;
    g.classList.toggle('on', on); g.setAttribute('aria-checked', on);
    if (n) g.setAttribute('tabindex', on ? '0' : '-1');
    if (on && focus) g.focus({ preventScroll: true });
  }
  if (n && !WITH_TOOTH.includes(choice.prob)) { const r = $('#probs input[value=hurt]'); r.checked = true; choice.prob = 'hurt'; }
  guavaText(); booking();
}
function guavaText() {
  teeth.forEach(g => g.setAttribute('aria-label', `${toothName(+g.dataset.n)}, ${toothPos(+g.dataset.n)}`));
  $('#guava').classList.toggle('fresh', !tooth);       // before the first tap one tooth shows what to do
  $('#ask').hidden = !!tooth; $('#told').hidden = !tooth;
  $('#gobook').textContent = tooth ? T.goTooth : lang === 'hi' ? HI.go : EN.go;
  if (!tooth) return;
  $('#tnum').textContent = tooth; $('#tname').textContent = toothName(tooth);
  $('#tpos').textContent = toothPos(tooth); $('#tjob').textContent = T.jobs[tooth % 10 - 1];
}
const turn = by => { const i = teeth.findIndex(g => +g.dataset.n === tooth); return +teeth[(i + by + 32) % 32].dataset.n; };
// a finger is wider than a front tooth, so the nearest tooth answers
$('#guava').addEventListener('click', e => {
  const s = $('#guava'), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse());
  let best = null, dist = 46;
  for (const g of teeth) { const d = Math.hypot(p.x - g.dataset.x, p.y - g.dataset.y); if (d < dist) { dist = d; best = g; } }
  if (best) pick(+best.dataset.n);
});
$('#guava').addEventListener('keydown', e => {
  const g = e.target.closest('.t'); if (!g) return;
  const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (by) { e.preventDefault(); pick(tooth ? turn(by) : +g.dataset.n, true); }
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pick(+g.dataset.n, true); }
});
$('#prev').addEventListener('click', () => pick(turn(-1)));
$('#next').addEventListener('click', () => pick(turn(1)));

/* ---------- booking ---------- */
const choice = { prob: '', day: '', time: null, name: '', nerv: false };
let lost = '';

const length = () => MINUTES[choice.prob] || STEP;
function slots(d) {                                     // every half hour that still fits before closing
  const list = [], first = keyOf(d) === keyOf(dayPlus(0)) ? minuteOf(india()) + NOT_BEFORE : 0;
  for (const [a, b] of sessions(d)) for (let m = a; m + length() <= b; m += STEP) list.push({ m, free: m >= first });
  return list;
}
const dayFrom = key => new Date(key + 'T00:00:00Z');

function days() {
  const box = $('#days'), had = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.day : ''; box.textContent = '';
  for (let n = 0; n < DAYS_AHEAD; n++) {
    const d = dayPlus(n), key = keyOf(d), b = el('button'), list = slots(d), can = list.some(s => s.free);
    b.type = 'button'; b.dataset.day = key; b.disabled = !can;
    b.append(el('small', '', T.short[d.getUTCDay()]), el('b', '', d.getUTCDate()));
    if (n === 0 || d.getUTCDate() === 1) b.append(el('i', '', n === 0 ? T.today : T.months[d.getUTCMonth()].slice(0, lang === 'en' ? 3 : 9)));
    b.setAttribute('aria-pressed', key === choice.day);
    b.setAttribute('aria-label', longDay(d) + (can ? '' : ', ' + (list.length ? T.dayOver : T.dayClosed)));
    if (!can) b.title = list.length ? T.dayOver : T.dayClosed;
    b.addEventListener('click', () => { choice.day = key; lost = ''; if (!slots(d).some(s => s.free && s.m === choice.time)) choice.time = null; booking(); });
    box.append(b); if (had === key && can) b.focus({ preventScroll: true });
  }
}
function times() {
  const box = $('#times'), had = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.m : ''; box.textContent = '';
  if (lost) box.append(el('p', 'lost', lost));
  if (!choice.day) { box.append(el('p', 'hint', T.pickDay)); return; }
  const list = slots(dayFrom(choice.day));
  for (const [title, part] of [[T.morning, list.filter(s => s.m < 960)], [T.evening, list.filter(s => s.m >= 960)]]) {
    if (!part.length) continue;
    const g = el('div'); g.append(el('h3', '', title));
    for (const s of part) {
      const b = el('button', '', `${Math.floor(s.m / 60) % 12 || 12}:${String(s.m % 60).padStart(2, '0')}`);
      b.type = 'button'; b.disabled = !s.free; b.dataset.m = s.m; b.setAttribute('aria-pressed', s.m === choice.time); b.setAttribute('aria-label', T.time(s.m));
      b.addEventListener('click', () => { choice.time = s.m; lost = ''; booking(); });
      g.append(b); if (had === String(s.m) && s.free) queueMicrotask(() => b.focus({ preventScroll: true }));
    }
    box.append(g);
  }
}
const probText = () => { const s = $(`#probs input[value=${choice.prob}]`); return s ? s.parentNode.querySelector('span').textContent : ''; };
const toothCounts = () => tooth && WITH_TOOTH.includes(choice.prob);
const missing = () => [!choice.prob && 'prob', !choice.day && 'day', choice.time === null && 'time'].filter(Boolean);

// the message as lines; a missing part is an object {blank}
function lines() {
  const out = [[T.hello], [`${T.mProblem}: `, choice.prob ? probText() : { blank: T.blank.prob }]];
  if (toothCounts()) out.push([`${T.mTooth}: `, `${lang === 'en' ? toothName(tooth).toLowerCase() : toothName(tooth)}, ${toothPos(tooth)} (${tooth})`]);
  out.push([`${T.mWhen}: `, choice.day ? longDay(dayFrom(choice.day)) : { blank: T.blank.day }, ', ', choice.time !== null ? T.time(choice.time) : { blank: T.blank.time }]);
  if (choice.name) out.push([`${T.mName}: `, choice.name]);
  if (choice.nerv) out.push([T.mNervous]);
  return out;
}
const plain = () => lines().map(l => l.map(x => x.blank || x).join('')).join('\n').replace(/\u00a0/g, ' ');

function booking() {
  // a changed visit length or the clock can take a chosen time away
  if (choice.day && choice.day < keyOf(dayPlus(0))) { choice.day = ''; choice.time = null; }
  if (choice.day && choice.time !== null) {
    const s = slots(dayFrom(choice.day)).find(x => x.m === choice.time);
    if (!s || !s.free) { choice.time = null; lost = s ? T.goneLate : T.gone; }
  }
  if (choice.day && !slots(dayFrom(choice.day)).some(s => s.free)) { choice.day = ''; choice.time = null; }
  days(); times();

  const note = $('#pnote'); note.hidden = !choice.prob; note.textContent = choice.prob ? T.notes[choice.prob] : '';
  const tag = $('#ttag'); tag.hidden = !toothCounts();
  if (tooth) tag.querySelector('span').textContent = T.tag(tooth, toothName(tooth), toothPos(tooth));

  const box = $('#msg'); box.textContent = '';
  for (const l of lines()) { const s = el('span', 'ln'); for (const x of l) s.append(x.blank ? el('mark', '', x.blank) : x); box.append(s); }
  const open = missing();
  $('#slip').classList.toggle('full', !open.length);
  $('#todo').textContent = open.length ? '' : T.ready; $('#todo').classList.remove('warn');
  $('#sent').hidden = true;
}
$('#probs').addEventListener('change', e => { choice.prob = e.target.value; lost = ''; booking(); });
$('#name').addEventListener('input', e => {             // letters of any script, spaces, dot, hyphen, apostrophe
  choice.name = e.target.value.normalize('NFC').replace(/[^\p{L}\p{M}\s.'’\-\u200c\u200d]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!/\p{L}/u.test(choice.name)) choice.name = '';
  booking();
});
$('#nerv').addEventListener('change', e => { choice.nerv = e.target.checked; booking(); });
$('#tclear').addEventListener('click', () => { pick(null); $('#probs input:checked').focus({ preventScroll: true }); });
$('#form').addEventListener('submit', e => e.preventDefault());

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function complete() {
  const s = choice.day && choice.time !== null && slots(dayFrom(choice.day)).find(x => x.m === choice.time);
  if (s === undefined || s && !s.free) booking();         // the time ran out while the page was open
  const open = missing(); if (!open.length) return true;
  const t = $('#todo'); t.textContent = T.missing(open.map(k => T.blank[k])); t.classList.add('warn');
  const at = { prob: '#probs', day: '#days', time: '#times' }[open[0]];
  $(at).closest('fieldset').scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
  $(at).closest('fieldset').classList.remove('look'); void $(at).offsetWidth; $(at).closest('fieldset').classList.add('look');
  return false;
}
async function copyText(text, from) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* a frame may forbid it */ }
  const a = el('textarea'); a.value = text; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  (from.closest('dialog') || document.body).append(a); a.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* stays false */ }
  a.remove(); from.focus({ preventScroll: true }); return ok;
}
const say = text => { const s = $('#sent'); s.hidden = false; s.textContent = text; };
$('#send').addEventListener('click', () => { if (complete()) say(T.sent); });
$('#copy').addEventListener('click', async e => { const b = e.currentTarget; if (complete()) say(await copyText(plain(), b) ? T.copied : T.noCopy); });

/* ---------- the hand that stops the noise ---------- */
const hand = $('#handb');
function buzz() {
  const quiet = hand.getAttribute('aria-pressed') === 'true';
  let d = 'M0 30'; for (let x = 0; x <= 800; x += 5) d += `L${x} ${quiet ? 30 : 30 + (x / 5 % 2 ? 1 : -1) * (13 + 11 * Math.sin(x / 400 * 2 * Math.PI * 3))}`;
  $('#buzz path').setAttribute('d', d); $('#stop').classList.toggle('quiet', quiet);
  $('#bz').textContent = quiet ? T.quiet : T.buzz;
}
hand.addEventListener('click', () => { hand.setAttribute('aria-pressed', hand.getAttribute('aria-pressed') !== 'true'); buzz(); });

/* ---------- call, WhatsApp, directions: only shown, never done ---------- */
const dlg = $('#dlg');
let dlgText = '';
$$('[data-do]').forEach(b => b.addEventListener('click', () => {
  const kind = b.dataset.do, [title, text] = T.dlg[kind], isMsg = kind === 'wa';
  $('#dh').textContent = title; $('#dt').textContent = text();
  dlgText = isMsg ? (missing().length ? T.general : plain()) : '';
  $('#dm').hidden = $('#dcopy').hidden = !isMsg; $('#dm').textContent = dlgText; $('#dcopy').textContent = lang === 'hi' ? HI.copy : EN.copy;
  dlg.showModal();
}));
$('#dcopy').addEventListener('click', async e => { const b = e.currentTarget; b.textContent = await copyText(dlgText, b) ? T.copied : T.noCopy; });
$('#dclose').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

/* ---------- links inside the page (also works inside a frame) ---------- */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const to = document.getElementById(a.getAttribute('href').slice(1)); if (!to) return;
  e.preventDefault(); to.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
  to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true });
}));

/* ---------- languages ---------- */
const EN = {};
$$('[data-t]').forEach(e => { EN[e.dataset.t] = e.textContent; });
$$('[data-a]').forEach(e => { EN[e.dataset.a] = e.alt; });
$$('[data-l]').forEach(e => { EN['l:' + e.dataset.l] = e.getAttribute('aria-label'); });
function speak(to) {
  lang = to; T = W[to]; lost = '';
  document.documentElement.lang = to;
  $$('[data-t]').forEach(e => { e.textContent = to === 'hi' ? HI[e.dataset.t] : EN[e.dataset.t]; });
  $$('[data-a]').forEach(e => { e.alt = to === 'hi' ? HI[e.dataset.a] : EN[e.dataset.a]; });
  $$('[data-l]').forEach(e => e.setAttribute('aria-label', to === 'hi' ? HI[e.dataset.l] : EN['l:' + e.dataset.l]));
  document.title = to === 'hi' ? HI.brand : 'Guava Dental';
  const b = $('#lang'); b.textContent = to === 'hi' ? 'English' : 'हिन्दी'; b.lang = to === 'hi' ? 'en' : 'hi';
  status(); week(); guavaText(); booking(); buzz();
}
$('#lang').addEventListener('click', () => {
  const to = lang === 'hi' ? 'en' : 'hi'; speak(to);
  try { localStorage.setItem('guava-lang', to); } catch { /* private window */ }
});
let first = 'en'; try { first = localStorage.getItem('guava-lang') === 'hi' ? 'hi' : 'en'; } catch { /* private window */ }
speak(first);

/* ---------- the clock goes on ---------- */
const half = m => Math.floor((m - 1) / STEP);            // a time runs out one minute after the half hour
let lastMinute = minuteOf(india());
setInterval(() => { const m = minuteOf(india()); if (m === lastMinute) return; const turned = half(m) !== half(lastMinute); lastMinute = m; status(); if (turned) { week(); booking(); } }, 5000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { status(); week(); booking(); } });
