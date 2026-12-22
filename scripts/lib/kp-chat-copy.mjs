// KP AI Chat पृष्ठ की बहुभाषी कॉपी – hi / en / hg
export const KP_CHAT_COPY = {
  hi: {
    crumb: 'KP AI चैट',
    eyebrow: 'कृष्णमूर्ति पद्धति · कस्पल उप स्वामी · AI विश्लेषण',
    h1: 'KP AI चैट – अपनी कुंडली या होररी 249 से सीधा सवाल पूछें',
    lead: 'अपना जन्म विवरण या KP होररी संख्या (1–249) भरें। सिस्टम पहले आपके ब्राउज़र में सटीक KP अयनांश, प्लैसिडस भाव कस्प, उप स्वामी, भाव-सूचक और दशा-भुक्ति-अंतरा निकालता है — फिर AI केवल उन्हीं असली आँकड़ों और KP नियमों के आधार पर उत्तर देता है।',
    modes: { birth: 'जन्म कुंडली (Birth)', horary: 'KP होररी (1–249)' },
    labels: {
      name: 'नाम (वैकल्पिक)', namePh: 'जैसे: राहुल शर्मा',
      date: 'जन्म तिथि', time: 'जन्म समय', city: 'जन्म स्थान', cityPh: 'जैसे: दिल्ली, मुंबई, जयपुर…',
      hNum: 'होररी संख्या (1–249)', hDate: 'प्रश्न की तिथि', hTime: 'प्रश्न का समय', hCity: 'प्रश्न स्थान',
      loadBirth: 'KP कुंडली लोड करें व चैट शुरू करें',
      loadHorary: 'KP होररी लोड करें व चैट शुरू करें',
      tzNote: 'IST · KP अयनांश · प्लैसिडस कस्प + विंशोत्तरी DBA'
    },
    defaultCity: 'दिल्ली',
    chat: {
      title: 'KP AI चैट',
      newChat: 'नई चैट',
      share: 'चार्ट लिंक कॉपी करें',
      copied: 'लिंक कॉपी हो गया ✓',
      summaryToggle: 'गणना किए गए KP आँकड़े देखें',
      promptH: 'आज आप क्या जानना चाहते हैं?',
      inputLabel: 'अपना KP प्रश्न लिखें',
      inputPh: 'जैसे: मेरी नौकरी कब लगेगी या व्यवसाय बेहतर रहेगा? / शादी कब तक होगी?',
      send: 'पूछें',
      sending: 'विश्लेषण हो रहा है…',
      emptyHint: 'ऊपर जन्म विवरण या होररी अंक भरकर चार्ट लोड करें, फिर कोई भी प्रश्न पूछें।',
      keyToggle: 'वैकल्पिक: अपनी Gemini API Key से चलाएँ (केवल इस ब्राउज़र में)',
      keyLabel: 'Gemini API Key (वैकल्पिक)',
      keyPh: 'AIza...',
      keySave: 'Key सहेजें',
      keyNote: 'यदि सर्वर पर API key सेट नहीं है, तो आप केवल परीक्षण के लिए अपनी key यहाँ डाल सकते हैं।',
      disclaimer: 'AI उत्तर आपके ब्राउज़र में गणना किए गए सटीक KP कस्प, उप स्वामी, भाव-सूचक और दशा-भुक्ति पर आधारित है। यह केवल जानकारी व मार्गदर्शन के लिए है।'
    },
    suggestions: [
      ['विवाह और जीवनसाथी', 'मेरी शादी कब तक होगी और जीवनसाथी कैसा होगा? (7वें भाव के उप स्वामी और 2-7-11 भाव-सूचकों से बताएँ)'],
      ['नौकरी या व्यवसाय?', 'मेरे लिए नौकरी करना बेहतर रहेगा या खुद का व्यवसाय (Business)? (6, 7, 10, 11 भावों से बताएँ)'],
      ['धन और आर्थिक स्थिति', 'मेरी आर्थिक स्थिति, आय वृद्धि और धन लाभ के योग कैसे हैं?'],
      ['घर / प्रॉपर्टी / वाहन', 'क्या मेरा अपना घर या प्रॉपर्टी खरीदने का योग है और कब तक?'],
      ['संतान / शिक्षा', 'मेरी शिक्षा या संतान सुख के बारे में KP कुंडली क्या संकेत देती है?'],
      ['रत्न, मंत्र व लाल किताब उपाय', 'मेरी कुंडली में असली समस्या क्या है? सबसे उपयुक्त रत्न (कितने रत्ती/कैरेट, कौन सी धातु, उंगली व दिन), मंत्र, लाल किताब उपाय, दान और पूजा step-by-step बताएँ।']
    ],
    explainEyebrow: 'क्यों सटीक है?',
    explainH2: 'KP AI चैट बिना मनगढ़ंत उत्तर के कैसे काम करता है',
    cards: [
      ['1. पहले असली KP गणित', 'AI से ग्रहों की स्थिति का अंदाज़ा नहीं लगवाया जाता। पहले आपके ब्राउज़र में KP अयनांश, प्लैसिडस कस्प, नक्षत्र-उप-उप स्वामी, भाव-सूचक (A–D) और दशा-भुक्ति-अंतरा की गणना होती है।'],
      ['2. कस्पल उप स्वामी नियम', 'AI को निर्देश दिया गया है कि हर प्रश्न में पहले संबंधित भाव (जैसे विवाह के लिए 7वाँ, करियर के लिए 10वाँ/6ठा) के कस्पल उप स्वामी और उसके नक्षत्र स्वामी की जाँच करे।'],
      ['3. दशा + रूलिंग प्लैनेट्स', 'किसी घटना का समय बताने के लिए वर्तमान महादशा-भुक्ति-अंतरा (DBA) और होररी में रूलिंग प्लैनेट्स (RP) का मिलान किया जाता है।']
    ],
    faqs: [
      ['क्या यह चैट सामान्य ChatGPT से अलग है?', 'हाँ। सामान्य AI चैट में कुंडली की गणना खुद AI करता है जिससे ग्रह-भाव गलत हो जाते हैं। यहाँ पहले jyotish.js इंजन से असली KP डेटा बनता है और AI केवल उसी डेटा पर KP नियम लागू करता है।'],
      ['जन्म कुंडली और होररी 249 में किसे चुनें?', 'यदि जन्म तिथि, सही समय और स्थान पता है तो जन्म कुंडली चुनें। यदि जन्म समय पक्का नहीं है या कोई तात्कालिक हाँ/नहीं वाला प्रश्न है तो मन में 1–249 के बीच कोई संख्या सोचकर KP होररी चुनें।'],
      ['क्या मेरा जन्म विवरण सुरक्षित रहता है?', 'गणना आपके ब्राउज़र में होती है और केवल सवाल पूछते समय गणना किया गया KP चार्ट JSON विश्लेषण के लिए API को भेजा जाता है।']
    ],
    seoTitle: 'KP AI चैट – कृष्णमूर्ति पद्धति से कुंडली व होररी 249 प्रश्नोत्तर',
    seoDesc: 'मुफ़्त KP AI चैट: जन्म विवरण या होररी 249 से सटीक KP कस्पल उप स्वामी, भाव-सूचक और दशा-भुक्ति के आधार पर विवाह, करियर, धन और जीवन के प्रश्नों के उत्तर पाएँ।'
  },
  en: {
    crumb: 'KP AI Chat',
    eyebrow: 'Krishnamurti Paddhati · Cuspal Sub-Lords · Grounded AI',
    h1: 'KP AI Chat – Ask Questions on Your Birth Chart or Horary 249',
    lead: 'Enter your birth details or pick a KP Horary number (1–249). Your browser first computes the exact KP ayanamsa, Placidus house cusps, star-sub-sub lords, A–D significators and Dasha-Bhukti-Antara — then the AI answers strictly from those calculated KP numbers.',
    modes: { birth: 'Birth Chart', horary: 'KP Horary (1–249)' },
    labels: {
      name: 'Name (optional)', namePh: 'e.g. Rahul Sharma',
      date: 'Date of birth', time: 'Time of birth', city: 'Place of birth', cityPh: 'e.g. Delhi, Mumbai, Jaipur…',
      hNum: 'Horary number (1–249)', hDate: 'Question date', hTime: 'Question time', hCity: 'Place',
      loadBirth: 'Load KP Chart & Start Chat',
      loadHorary: 'Load Horary Chart & Start Chat',
      tzNote: 'IST · KP Ayanamsa · Placidus Cusps + Vimshottari DBA'
    },
    defaultCity: 'Delhi',
    chat: {
      title: 'Ask KP AI',
      newChat: 'New chat',
      share: 'Copy chart link',
      copied: 'Link copied ✓',
      summaryToggle: 'Inspect calculated KP data',
      promptH: 'What would you like to know today?',
      inputLabel: 'Ask your KP astrology question',
      inputPh: 'e.g. When will I get married? / Should I focus on a job or business?',
      send: 'Ask',
      sending: 'Analyzing KP chart…',
      emptyHint: 'Load your Birth Chart or Horary 249 number above, then ask any question below.',
      keyToggle: 'Optional: Use your own Gemini API key (stored only in this browser)',
      keyLabel: 'Gemini API Key (optional)',
      keyPh: 'AIza...',
      keySave: 'Save key',
      keyNote: 'Only needed if the server key is not configured or you are testing on a static mirror.',
      disclaimer: 'Responses are strictly grounded in the KP cusps, sub-lords, significators and dasha calculated in your browser. For guidance and informational use only.'
    },
    suggestions: [
      ['Marriage & Partner', 'When is marriage promised and what kind of partner is indicated? (Check 7th cuspal sub-lord and 2-7-11 significators)'],
      ['Job vs Business?', 'Is a salaried job or my own business better for me? (Analyze 2, 6, 7, 10, 11 cusps and significators)'],
      ['Wealth & Finance', 'What does my chart indicate for income growth, savings and financial stability?'],
      ['Home & Property', 'Does my KP chart promise owning property/vehicle, and during which dasha period?'],
      ['Education & Children', 'What do the 4th, 5th, 9th and 11th houses indicate for education and children?'],
      ['Best Gemstone & Remedies', 'What is the root problem in my chart? Recommend the best gemstone with logic (carat/ratti, metal, finger, day), mantra, Lal Kitab remedies, donation and pooja step-by-step.']
    ],
    explainEyebrow: 'Why It Works',
    explainH2: 'How KP AI Chat Prevents Wrong Predictions',
    cards: [
      ['1. Exact KP Math First', 'The AI never guesses planetary degrees. Our browser engine first computes KP ayanamsa, Placidus cusps, star-sub-sub lords, A–D significators and current Dasha-Bhukti-Antara.'],
      ['2. Cuspal Sub-Lord Rules', 'Every answer follows KP methodology: checking the primary cusp sub-lord for promise, its star lord for house connections, and retrograde/node influences.'],
      ['3. DBA & Ruling Planets', 'Event timing is judged strictly against the active Mahadasha, Bhukti and Antara lords — plus Ruling Planets (RP) in Horary 249 mode.']
    ],
    faqs: [
      ['How is this different from asking ChatGPT directly?', 'Standard LLMs try to guess planetary positions and sub-lords from memory, causing major errors. Here, jyotish.js computes the exact KP chart first and forces the AI to cite only those real values.'],
      ['When should I use Birth Chart vs Horary 249?', 'Use Birth Chart when your birth date, accurate time and place are known. Use Horary 249 when birth time is uncertain or for a specific urgent yes/no question using a number between 1 and 249.'],
      ['Is my birth data stored on a server?', 'Calculations run locally in your browser; only the calculated KP JSON and your question are sent when you submit a chat turn.']
    ],
    seoTitle: 'KP AI Chat – Krishnamurti Paddhati Birth Chart & Horary 249 Q&A',
    seoDesc: 'Free KP Astrology AI Chat: load your Birth Chart or Horary 1–249 number and get grounded KP answers on marriage, career, wealth and dasha timing.'
  },
  hg: {
    crumb: 'KP AI Chat',
    eyebrow: 'Krishnamurti Paddhati · Cuspal Sub-Lord · Grounded AI',
    h1: 'KP AI Chat – Apni Kundli ya Horary 249 se Seedha Sawal Puchein',
    lead: 'Apni birth details ya KP Horary number (1–249) daalein. System pehle aapke browser me exact KP ayanamsa, Placidus house cusps, star-sub-sub lords, A–D significators aur Dasha-Bhukti-Antara nikalta hai — phir AI sirf unhi real numbers aur KP rules se jawaab deta hai.',
    modes: { birth: 'Birth Kundli', horary: 'KP Horary (1–249)' },
    labels: {
      name: 'Naam (optional)', namePh: 'jaise: Rahul Sharma',
      date: 'Birth Date', time: 'Birth Time', city: 'Birth Place', cityPh: 'jaise: Delhi, Mumbai, Jaipur…',
      hNum: 'Horary Number (1–249)', hDate: 'Sawal ki Date', hTime: 'Sawal ka Time', hCity: 'Place',
      loadBirth: 'KP Chart Load Karein & Chat Shuru Karein',
      loadHorary: 'Horary Chart Load Karein & Chat Shuru Karein',
      tzNote: 'IST · KP Ayanamsa · Placidus Cusps + Vimshottari DBA'
    },
    defaultCity: 'Delhi',
    chat: {
      title: 'Ask KP AI',
      newChat: 'New chat',
      share: 'Chart link copy karein',
      copied: 'Link copy ho gaya ✓',
      summaryToggle: 'Calculated KP data dekhein',
      promptH: 'Aaj aap kya jaanna chahte hain?',
      inputLabel: 'Apna KP sawal likhein',
      inputPh: 'jaise: Meri shaadi kab tak hogi? / Job karun ya business?',
      send: 'Puchein',
      sending: 'KP chart check ho raha hai…',
      emptyHint: 'Upar Birth Details ya Horary 249 number bharkar chart load karein, phir neeche sawal puchein.',
      keyToggle: 'Optional: Apni Gemini API key use karein (sirf is browser me)',
      keyLabel: 'Gemini API Key (optional)',
      keyPh: 'AIza...',
      keySave: 'Key save karein',
      keyNote: 'Agar server par API key set nahi hai to test karne ke liye aap apni key daal sakte hain.',
      disclaimer: 'AI ka jawaab aapke browser me calculate kiye gaye real KP cusps, sub-lords, significators aur dasha-bhukti par based hai. Sirf jankari aur guidance ke liye.'
    },
    suggestions: [
      ['Shaadi aur Jeevansathi', 'Meri shaadi kab tak hogi aur partner kaisa hoga? (7th cusp sub-lord aur 2-7-11 significators se batayein)'],
      ['Job karun ya Business?', 'Mere liye job karna better rahega ya khud ka business? (2, 6, 7, 10, 11 houses check karein)'],
      ['Dhan aur Paisa', 'Meri financial growth, savings aur dhan labh ke yog kaise hain?'],
      ['Apna Ghar / Property', 'Kya meri apni property ya ghar banne ka yog hai, aur kis dasha me?'],
      ['Education / Santan', 'Education aur santan sukh ke baare me meri KP kundli kya dikhati hai?'],
      ['Best Gemstone & Upay', 'Meri kundli me asli problem kya hai? Best gemstone (logic, kitna carat/ratti, kaunsi dhatu, ungli, din), mantra, Lal Kitab remedies, daan aur pooja step-by-step batayein.']
    ],
    explainEyebrow: 'Kaise Kaam Karta Hai?',
    explainH2: 'KP AI Chat Sateek Jawaab aur Upay Kaise Deta Hai',
    cards: [
      ['1. Pehle Exact KP Math', 'AI se degrees ya sub-lord ka andaza nahi lagwaya jata. Pehle jyotish.js browser me exact KP ayanamsa, Placidus cusps, star-sub-sub lords, A–D significators aur DBA nikalta hai.'],
      ['2. Strict Cuspal Sub-Lord Rules', 'AI har sawal me pehle relevant cusp ke Sub-Lord aur Star Lord ko check karta hai — taaki promise aur result clear dikhe.'],
      ['3. DBA & Ruling Planets', 'Kab hoga (timing) batane ke liye active Mahadasha-Bhukti-Antara aur Horary me Ruling Planets (RP) ko match kiya jata hai.']
    ],
    faqs: [
      ['Ye normal ChatGPT se alag kaise hai?', 'Normal AI me agar aap DOB doge to wo galat planet/sub-lord calculate karke hallucinate kar deta hai. Yahan pehle code real KP chart nikalta hai aur AI strictly usi JSON par KP rules lagata hai.'],
      ['Birth Kundli aur Horary 249 me se kya chunein?', 'Agar sahi birth date, time aur place pata hai to Birth Kundli chunein. Agar time pakka nahi hai ya koi urgent yes/no sawal hai to mann me 1–249 number sochkar KP Horary chunein.'],
      ['Kya mera data save hota hai?', 'Calculation aapke browser me hoti hai; sirf sawal puchne par calculated KP JSON analysis ke liye bheja jata hai.']
    ],
    seoTitle: 'KP AI Chat – Krishnamurti Paddhati Kundli & Horary 249 Q&A',
    seoDesc: 'Free KP Astrology AI Chat: Birth Chart ya Horary 1–249 se exact KP cuspal sub-lord, significators aur dasha-bhukti ke basis par shaadi, job, business aur paisa ke sawal puchein.'
  }
};
