// UI strings + Home / Rashifal / Rashi page copy – hi, en, hg
import REGIONAL from '../../assets/js/regional-i18n.js';

export { REGIONAL };

export const COMMON = {
  hi: {
    brand: 'धीरज एस्ट्रो गुरु', tagline: 'ज्योतिष, सरल भाषा में', htmlLang: 'hi', inLanguage: 'hi-IN',
    skip: 'मुख्य सामग्री पर जाएँ', homeLabel: 'होम', navAria: 'मुख्य मेन्यू', langAria: 'भाषा चुनें', dockAria: 'मुख्य टूल्स', menuLabel: 'मेन्यू खोलें या बंद करें',
    nav: [['/kp-chat/', 'AI गुरु चैट'], ['/kp/', 'कुंडली रिपोर्ट'], ['/numerology/', 'अंक ज्योतिष'], ['/milan/', 'मिलान'], ['/kundli/', 'कुंडली'], ['/panchang/', 'पंचांग']],
    adLabel: 'विज्ञापन', soon: 'जल्द उपलब्ध', see: 'देखें →',
    tags: { gemstones: 'रत्न', rudraksha: 'रुद्राक्ष', puja: 'पूजा' },
    footerAbout: 'धीरज एस्ट्रो गुरु – सटीक KP ज्योतिष (प्लैसिडस कस्प, उप-स्वामी), वैदिक कुंडली, पंचांग और ग्राउंडेड AI मार्गदर्शन, आपकी भाषा में।',
    footerCols: [
      ['मुख्य सेवाएँ', [['/kp-chat/', 'AI गुरु चैट'], ['/kp/', 'कुंडली रिपोर्ट'], ['/numerology/', 'अंक ज्योतिष · मोबाइल · घड़ी'], ['/tarot/', '3-कार्ड टैरो रीडिंग'], ['/vastu/', '8-दिशा वास्तु चेकर'], ['/sadesati/', 'शनि साढ़े साती व ढैया'], ['/kundli/', 'कुंडली कैलकुलेटर'], ['/milan/', 'कुंडली मिलान'], ['/panchang/', 'आज का पंचांग'], ['/rashifal/', 'आज का राशिफल']]],
      ['ब्रांड व नियम', [['/accuracy/', 'सटीकता व जाँच'], ['/nakshatra/', '27 नक्षत्र'], ['/numerology/compatibility/', 'मूलांक लव मैच (1–9)'], ['/numerology/mobile-number/5/', 'मोबाइल नंबर गाइड (1–9)'], ['/about/', 'हमारे बारे में'], ['/contact/', 'संपर्क'], ['/privacy-policy/', 'गोपनीयता नीति'], ['/terms/', 'नियम'], ['/disclaimer/', 'अस्वीकरण']]]
    ],
    copyright: 'सभी अधिकार सुरक्षित',
    footerNote: 'ज्योतिषीय जानकारी मार्गदर्शन के लिए है, चिकित्सा या कानूनी सलाह नहीं।',
    share: { label: 'यह पेज शेयर करें', whatsapp: 'WhatsApp पर भेजें', copy: 'लिंक कॉपी करें', copied: 'लिंक कॉपी हो गया ✓' },
    ctaH2: 'अपनी कुंडली से शुरुआत करें',
    ctaP: 'जन्म तिथि, समय और स्थान भरें – राशि, नक्षत्र, लग्न और तिथि की तुरंत जानकारी पाएँ। पूरी जानकारी आपकी भाषा में।',
    ctaBtn: 'मुफ़्त कुंडली बनाएँ',
    home: {
      eyebrow: 'धीरज एस्ट्रो गुरु · आपका व्यक्तिगत ज्योतिष मार्गदर्शक',
      h1a: 'सटीक ज्योतिष,', h1b: 'सीधा समाधान', h1c: '',
      lead: 'वैदिक, KP, नाड़ी, BNN और लाल किताब — हर प्रणाली का सही इस्तेमाल करके आपकी समस्या, संभावित समय और आसान उपाय बिल्कुल सरल भाषा में।',
      cta1: 'आज का राशिफल देखें', cta2: 'अपनी कुंडली देखें',
      trust: ['वैदिक + KP + नाड़ी + लाल किताब', 'जन्म समय न हो तो BNN से भी', 'सहमति आधारित AI · मुफ़्त'],
      wheel: ['राशि', 'चक्र'],
      panchang: 'आज का पंचांग · नई दिल्ली',
      rashiEyebrow: 'द्वादश राशियाँ', rashiH2: 'आज का राशिफल',
      rashiP: 'चन्द्र राशि के अनुसार दैनिक गोचर फल, शुभ अंक व व्यावहारिक दृष्टिकोण।',
      rashiAll: 'सभी राशिफल →', rashiMeta: 'स्वामी',
      toolsEyebrow: 'मुख्य उपकरण', toolsH2: 'नौ ज्योतिष सेवाएँ व टूल',
      toolsP: 'हर गणना सीधे आपके ब्राउज़र में खगोलीय सूत्रों से होती है।',
      guidesEyebrow: '', guidesH2: '', guidesP: '',
      panchangLink: 'पूरा पंचांग →', panchangNote: 'नई दिल्ली के अनुसार सूर्योदय आधारित मानक समय; अपने नगर हेतु पूरा पंचांग देखें।', scoreLabel: 'रेटिंग',
      tools: [
        ['/kp-chat/', 'AI गुरु चैट (सभी सवाल + उपाय)', 'आपकी समस्या, सही समय और आसान उपाय सरल भाषा में — जन्म समय न हो तो BNN + चन्द्र कुंडली से भी।', '01 · AI गुरु'],
        ['/milan/', 'लव, विवाह व 36 गुण मिलान', 'प्रेम संबंध, विवाह अनुकूलता, नाड़ी-भकूट-गण और मांगलिक दोष का स्पष्ट संतुलन।', '02 · लव व विवाह'],
        ['/numerology/', 'अंक ज्योतिष · मोबाइल · घड़ी', 'मूलांक-भाग्यांक, Lo Shu ग्रिड, मोबाइल नंबर, शुभ कलाई घड़ी, वाहन/मकान नंबर व पर्सनल ईयर।', '03 · अंक ज्योतिष'],
        ['/kp/', 'पूरी कुंडली रिपोर्ट (KP · SAV · नाड़ी)', 'बहु-प्रणाली विश्लेषण: SAV 337, 15-इवेंट नाड़ी, दशा, अगले 24 महीने व रत्न ऑडिट।', '04 · फुल रिपोर्ट'],
        ['/kundli/', 'वैदिक जन्म कुंडली', 'उत्तर भारतीय लग्न चक्र, नवग्रह अंश, नक्षत्र-पद, विंशोत्तरी दशा व मंगल दोष विचार।', '05 · वैदिक'],
        ['/sadesati/', 'शनि साढ़े साती व ढैया', '2025–2032+ तक शनि गोचर, उदय/शिखर/अस्त चरण और सरल सुरक्षात्मक उपाय।', '06 · शनि गोचर'],
        ['/panchang/', 'दैनिक पंचांग व मुहूर्त', 'सूर्योदय-सूर्यास्त, तिथि, नक्षत्र, राहु काल, अभिजित मुहूर्त और दिन-रात चौघड़िया।', '07 · काल गणना'],
        ['/rashifal/', 'द्वादश राशिफल', 'चन्द्र राशि के आधार पर करियर, वित्त, संबंध और स्वास्थ्य का दैनिक आकलन।', '08 · दैनिक'],
        ['/kp-chat/?mode=horary', 'तुरंत Yes/No प्रश्न (1–249)', 'जन्म समय पक्का न हो या किसी जरूरी सवाल का तुरंत हाँ/ना जवाब चाहिए तो 1–249 चुनें।', '09 · तुरंत प्रश्न']
      ],
      prodEyebrow: '', prodH2: '', prodP: '', products: [], affNote: '',
      faqEyebrow: 'पद्धति व विश्वसनीयता', faqH2: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        ['क्या धीरज एस्ट्रो गुरु की सभी सेवाएँ निःशुल्क हैं?', 'हाँ। AI गुरु चैट, पूरी कुंडली रिपोर्ट, अष्टकूट मिलान और दैनिक पंचांग बिना पंजीकरण निःशुल्क उपलब्ध हैं।'],
        ['AI गुरु चैट सामान्य चैट से अलग कैसे है?', 'सामान्य AI ग्रहों की स्थिति का अनुमान लगाते हैं। यहाँ आपका ब्राउज़र पहले वास्तविक वैदिक, KP, नाड़ी और BNN गणना करता है — AI को केवल उसी डेटा पर उत्तर देने की अनुमति है।'],
        ['क्या जन्म विवरण सर्वर पर सहेजा जाता है?', 'नहीं। गणना आपके डिवाइस के ब्राउज़र में होती है और सेव किए गए चार्ट केवल आपके localStorage में रहते हैं।']
      ],
      seoDesc: 'धीरज एस्ट्रो गुरु – सटीक AI गुरु चैट, वैदिक व KP कुंडली रिपोर्ट, 36 गुण मिलान और दैनिक पंचांग।'
    },
    hub: {
      crumb: 'आज का राशिफल', eyebrow: 'दैनिक राशिफल', h1: 'आज का राशिफल – सभी 12 राशियाँ',
      lead: 'चन्द्र राशि के अनुसार आज का फलादेश: स्वभाव, प्रेम, करियर, धन और स्वास्थ्य। अपनी राशि पर टैप करें और पूरा फलादेश पढ़ें।',
      read: 'पूरा राशिफल →',
      note: '<strong>राशिफल कैसे पढ़ें?</strong> अपनी <strong>चन्द्र राशि</strong> (जन्म के समय चन्द्रमा जिस राशि में था) से दैनिक फल पढ़ें। यदि पता न हो, तो <a href="/kundli/">मुफ़्त कुंडली</a> से एक मिनट में जानें। सूर्य राशि से पढ़ना भी लोकप्रिय है, पर परंपरा में दैनिक फल हेतु चन्द्र राशि ही मुख्य है।',
      seoTitle: 'आज का राशिफल {date} – सभी 12 राशियाँ',
      seoDesc: 'आज {date} का राशिफल हिन्दी में – मेष से मीन तक सभी 12 राशियों के लिए प्रेम, करियर, धन और स्वास्थ्य का फलादेश।'
    },
    rashi: {
      today: 'आज का राशिफल', rashi: 'राशि',
      lead: '{name} राशि के जातकों के लिए आज का दिन कैसा रहेगा – प्रेम, कार्य, धन और स्वास्थ्य पर एक नज़र।',
      meta: ['स्वामी ग्रह', 'तत्व', 'स्वभाव', 'शुभ दिन'],
      summary: 'आज का सार', rating: 'आज का रेटिंग',
      rLabels: { overall: 'समग्र दिन', love: 'प्रेम-संबंध', career: 'करियर-काम', money: 'धन-लाभ', health: 'स्वास्थ्य' },
      chips: ['शुभ रंग', 'शुभ अंक', 'शुभ समय'],
      sec: { love: 'प्रेम और संबंध', career: 'करियर और कार्यक्षेत्र', money: 'धन और आर्थिक स्थिति', health: 'स्वास्थ्य' },
      remedy: 'आज का उपाय',
      introEyebrow: 'राशि परिचय', introH: '{name} राशि का स्वभाव',
      introLabels: { career: 'करियर', love: 'प्रेम', health: 'स्वास्थ्य' },
      remedyEyebrow: '{name} राशि के उपाय', remedyH: 'रत्न, रुद्राक्ष और पूजा',
      remedyP: '{name} राशि के स्वामी {lord} हैं। परंपरागत रूप से सुझाया गया रत्न <strong>{gem}</strong> और रुद्राक्ष <strong>{rudra}</strong> माना जाता है। धारण से पहले योग्य ज्योतिषी से परामर्श अवश्य करें।',
      cards: ['{gem} ({gemEn})', '{name} राशि के लिए परंपरागत रूप से सुझाया गया रत्न। प्रमाणित विकल्प देखें।', '{rudra}', 'पूजा और धारण हेतु शुद्ध रुद्राक्ष।', '{puja}', '{lord} ग्रह की शांति हेतु पारंपरिक पूजा।'],
      other: 'अन्य राशियों का राशिफल',
      disclaimer: '<strong>ध्यान दें:</strong> यह दैनिक फलादेश चन्द्र राशि पर आधारित एक सामान्य मार्गदर्शन है। व्यक्तिगत निर्णयों के लिए पूर्ण कुंडली का विश्लेषण आवश्यक है। <a href="/kundli/">अपनी मुफ़्त कुंडली बनाएँ →</a>',
      seoTitle: '{name} राशि का राशिफल {date} – आज का फलादेश',
      seoDesc: '{name} राशि ({en}) का आज का राशिफल {date}: प्रेम, करियर, धन और स्वास्थ्य। जानें आज का शुभ रंग, अंक, समय और उपाय।'
    }
  },

  en: {
    brand: 'Dheeraj Astro Guru', tagline: 'Astrology, in plain language', htmlLang: 'en', inLanguage: 'en-IN',
    skip: 'Skip to main content', homeLabel: 'Home', navAria: 'Main menu', langAria: 'Choose language', dockAria: 'Quick tools', menuLabel: 'Open or close menu',
    nav: [['/kp-chat/', 'AI Guru Chat'], ['/kp/', 'Full Report'], ['/numerology/', 'Numerology'], ['/milan/', 'Milan'], ['/kundli/', 'Kundli'], ['/panchang/', 'Panchang']],
    adLabel: 'Advertisement', soon: 'Coming soon', see: 'View →',
    tags: { gemstones: 'Gemstone', rudraksha: 'Rudraksha', puja: 'Puja' },
    footerAbout: 'Dheeraj Astro Guru – Precision KP Astrology (Placidus cusps, Sub-Lords), Vedic Kundli, Panchang & Grounded AI Q&A in plain language.',
    footerCols: [
      ['Core Tools', [['/kp-chat/', 'AI Guru Chat'], ['/kp/', 'Full Report'], ['/numerology/', 'Numerology · Mobile & Watch'], ['/tarot/', '3-Card Tarot Reading'], ['/vastu/', '8-Direction Vastu Checker'], ['/sadesati/', 'Shani Sade Sati & Dhaiya'], ['/kundli/', 'Kundli Calculator'], ['/milan/', 'Kundli Milan'], ['/panchang/', "Today's Panchang"], ['/rashifal/', "Today's Rashifal"]]],
      ['Brand & Legal', [['/accuracy/', 'Accuracy & Tests'], ['/nakshatra/', '27 Nakshatras'], ['/numerology/compatibility/', 'Mulank Love Match (81)'], ['/numerology/mobile-number/5/', 'Mobile Number Guides (1–9)'], ['/about/', 'About Us'], ['/contact/', 'Contact'], ['/privacy-policy/', 'Privacy Policy'], ['/terms/', 'Terms'], ['/disclaimer/', 'Disclaimer']]]
    ],
    copyright: 'All rights reserved',
    footerNote: 'Astrological information is for guidance only, not medical or legal advice.',
    share: { label: 'Share this page', whatsapp: 'Send on WhatsApp', copy: 'Copy link', copied: 'Link copied ✓' },
    ctaH2: 'Start with your kundli',
    ctaP: 'Enter your birth date, time and place – get your rashi, nakshatra, lagna and tithi instantly. Everything in your language.',
    ctaBtn: 'Create free kundli',
    home: {
      eyebrow: 'Dheeraj Astro Guru · Personal Astrology Guide',
      h1a: 'Accurate Astrology,', h1b: 'Clear Answers', h1c: '',
      lead: 'We combine Vedic, KP, Nadi, BNN & Lal Kitab behind the scenes so you get simple, honest answers, broad timing windows, and practical solutions.',
      cta1: "See today's rashifal", cta2: 'View My Kundli',
      trust: ['Vedic + KP + Nadi + Lal Kitab', 'Works Without Birth Time (BNN)', 'Consent-Based AI · Free'],
      wheel: ['Rashi', 'Chakra'],
      panchang: "Daily Ephemeris · New Delhi",
      rashiEyebrow: 'Twelve Signs', rashiH2: "Today's Rashifal",
      rashiP: 'Moon-sign daily perspective across career, capital, relationships and well-being.',
      rashiAll: 'All twelve signs →', rashiMeta: 'Ruler',
      toolsEyebrow: 'Instruments', toolsH2: 'Nine Tools & Guides',
      toolsP: 'Every chart is derived astronomically inside your browser — direct, verifiable and private.',
      guidesEyebrow: '', guidesH2: '', guidesP: '',
      panchangLink: 'Full panchang →', panchangNote: 'Calculated for New Delhi sunrise. Open the full ephemeris for any city worldwide.', scoreLabel: 'Index',
      tools: [
        ['/kp-chat/', 'AI Guru Chat (Answers + Remedies)', 'Clear answers, timing and simple remedies in plain language — works even without birth time via BNN + Moon Sign.', '01 · AI Guru'],
        ['/milan/', 'Love, Marriage & 36-Guna Milan', 'Compatibility analyzing Nadi, Bhakoot, Gana, Mangal balance & relationship harmony.', '02 · Love & Match'],
        ['/numerology/', 'Numerology · Mobile & Watch', 'Mulank/Bhagyank, Lo Shu Grid, Mobile Number score, Lucky Wrist Watch, Vehicle/House & Personal Year.', '03 · Numerology'],
        ['/kp/', 'Full Report (KP · SAV · Nadi)', 'Multi-system dashboard: SAV 337, 15-event Nadi, next 24m golden windows, Yogas & safe gemstone audit.', '04 · Full Report'],
        ['/kundli/', 'Vedic Birth Chart', 'North Indian Lagna geometry, planetary degrees, nakshatra pada, Vimshottari dasha and Mangal Dosha review.', '05 · Vedic'],
        ['/sadesati/', 'Shani Sade Sati & Dhaiya', 'Live Saturn transit phase, 2025–2032+ timeline & calm practical remedies.', '06 · Saturn Transit'],
        ['/panchang/', 'Daily Panchang & Muhurat', 'Sunrise, sunset, Tithi, Nakshatra, Rahu Kaal, Abhijit Muhurat and Choghadiya for any coordinate.', '07 · Ephemeris'],
        ['/rashifal/', 'Daily Rashifal (12 Signs)', 'Concise moon-sign outlook for work, finances, relationships and focus each day.', '08 · Daily'],
        ['/kp-chat/?mode=horary', 'Instant Yes/No (1–249 Horary)', 'Pick a number 1–249 for an urgent single question — works even without birth time.', '09 · Instant Q&A']
      ],
      prodEyebrow: '', prodH2: '', prodP: '', products: [], affNote: '',
      faqEyebrow: 'Methodology & Trust', faqH2: 'Frequently Asked Questions',
      faqs: [
        ['Is Dheeraj Astro Guru accessible without registration?', 'Yes. AI Guru Chat, the full report workspace, Vedic Kundli, Ashtakoot Milan and daily Panchang are open with zero signup.'],
        ['Why are AI Guru answers reliable here?', 'Conventional AI models invent planetary positions from memory. Our engine computes true Vedic, KP, Nadi, BNN and dasha data first, restricting the AI exclusively to that dataset.'],
        ['How is my birth data handled?', 'Calculations execute inside your browser. Saved charts remain strictly in your device localStorage.']
      ],
      seoDesc: 'Dheeraj Astro Guru – Personal AI Astrologer Chat, Vedic & KP Full Report, 36-Guna Milan and Daily Panchang.'
    },
    hub: {
      crumb: "Today's Rashifal", eyebrow: 'Daily rashifal', h1: "Today's Rashifal – all 12 rashis",
      lead: "Today's reading by moon sign: nature, love, career, money and health. Tap your rashi to read the full forecast.",
      read: 'Full rashifal →',
      note: '<strong>How to read your rashifal?</strong> Read the daily forecast for your <strong>moon sign</strong> (the rashi the moon was in at birth). Not sure? Find it in a minute with the <a href="/kundli/">free kundli calculator</a>. Sun sign readings are popular too, but tradition holds the moon sign as primary for daily forecasts.',
      seoTitle: "Today's Rashifal {date} – all 12 rashis",
      seoDesc: "Today's rashifal for {date} in English – love, career, money and health forecasts for all 12 signs from Aries to Pisces."
    },
    rashi: {
      today: "Today's Rashifal", rashi: 'Rashi',
      lead: 'How the day looks for {name} natives – a quick look at love, work, money and health.',
      meta: ['Lord planet', 'Element', 'Nature', 'Lucky day'],
      summary: "Today's summary", rating: "Today's rating",
      rLabels: { overall: 'Overall day', love: 'Love & relationships', career: 'Career & work', money: 'Money & gains', health: 'Health' },
      chips: ['Lucky colour', 'Lucky number', 'Lucky time'],
      sec: { love: 'Love & Relationships', career: 'Career & Workplace', money: 'Money & Finances', health: 'Health' },
      remedy: "Today's remedy",
      introEyebrow: 'Rashi profile', introH: '{name} nature',
      introLabels: { career: 'Career', love: 'Love', health: 'Health' },
      remedyEyebrow: '{name} remedies', remedyH: 'Gemstone, rudraksha and puja',
      remedyP: '{name} is ruled by {lord}. Traditionally, <strong>{gem}</strong> is suggested as the gemstone and <strong>{rudra}</strong> as the rudraksha. Always consult a qualified astrologer before wearing them.',
      cards: ['{gem}', 'Traditionally suggested gemstone for {name}. See certified options.', '{rudra}', 'Pure rudraksha for puja and wearing.', '{puja}', 'Traditional puja for peace of {lord}.'],
      other: 'Other rashis',
      disclaimer: '<strong>Note:</strong> This daily forecast is general guidance based on the moon sign. Personal decisions need a full chart analysis. <a href="/kundli/">Create your free kundli →</a>',
      seoTitle: '{name} Rashifal {date} – Today\'s Horoscope',
      seoDesc: "Today's rashifal for {name} ({en}) on {date}: love, career, money and health. Know today's lucky colour, number, time and remedy."
    }
  },

  hg: {
    brand: 'Dheeraj Astro Guru', tagline: 'Jyotish, simple bhasha me', htmlLang: 'hi-Latn', inLanguage: 'hi-Latn',
    skip: 'Seedha content par jaayein', homeLabel: 'Home', navAria: 'Main menu', langAria: 'Language choose karein', dockAria: 'Quick tools', menuLabel: 'Menu kholein ya band karein',
    nav: [['/kp-chat/', 'AI Guru Chat'], ['/kp/', 'Full Report'], ['/numerology/', 'Numerology'], ['/milan/', 'Milan'], ['/kundli/', 'Kundli'], ['/panchang/', 'Panchang']],
    adLabel: 'Advertisement', soon: 'Jald uplabdh', see: 'Dekhein →',
    tags: { gemstones: 'Ratna', rudraksha: 'Rudraksha', puja: 'Puja' },
    footerAbout: 'Dheeraj Astro Guru – Sateek KP Jyotish (Placidus cusps, Sub-Lords), Vedic Kundli, Panchang aur Grounded AI guidance, simple Hinglish me.',
    footerCols: [
      ['Core Tools', [['/kp-chat/', 'AI Guru Chat'], ['/kp/', 'Full Report'], ['/numerology/', 'Numerology · Mobile & Watch'], ['/tarot/', '3-Card Tarot Reading'], ['/vastu/', '8-Direction Vastu Checker'], ['/sadesati/', 'Shani Sade Sati & Dhaiya'], ['/kundli/', 'Kundli banayein'], ['/milan/', 'Kundli Milan'], ['/panchang/', 'Aaj ka Panchang'], ['/rashifal/', 'Aaj ka Rashifal']]],
      ['Brand & Info', [['/accuracy/', 'Accuracy & Tests'], ['/nakshatra/', '27 Nakshatras'], ['/numerology/compatibility/', 'Mulank Love Match (81)'], ['/numerology/mobile-number/5/', 'Mobile Number Guides (1–9)'], ['/about/', 'Hamare baare me'], ['/contact/', 'Contact'], ['/privacy-policy/', 'Privacy Policy'], ['/terms/', 'Terms'], ['/disclaimer/', 'Disclaimer']]]
    ],
    copyright: 'All rights reserved',
    footerNote: 'Jyotish jaankari sirf guidance ke liye hai, medical ya legal advice nahi.',
    share: { label: 'Ye page share karein', whatsapp: 'WhatsApp par bhejein', copy: 'Link copy karein', copied: 'Link copy ho gaya ✓' },
    ctaH2: 'Apni kundli se shuru karo',
    ctaP: 'Birth date, time aur place bharo – rashi, nakshatra, lagna aur tithi turant pao. Poori jaankari aapki bhasha me.',
    ctaBtn: 'Free kundli banayein',
    home: {
      eyebrow: 'Dheeraj Astro Guru · Aapka Personal Astrologer',
      h1a: 'Sahi Margdarshan,', h1b: 'Seedha Samadhan', h1c: '',
      lead: 'Vedic, KP, Nadi, BNN aur Lal Kitab — sahi jagah sahi system lagakar aapki problem, timing aur easy upay bilkul human & simple bhasha me.',
      cta1: 'Aaj ka rashifal dekho', cta2: 'Apni Kundli Dekhein',
      trust: ['Vedic + KP + Nadi + Lal Kitab', 'Time Nahi To BNN Se Bhi', 'Consent-Based AI · Free'],
      wheel: ['Rashi', 'Chakra'],
      panchang: 'Dainik Panchang · New Delhi',
      rashiEyebrow: 'Barah Rashiyan', rashiH2: 'Aaj ka Rashifal',
      rashiP: 'Moon sign ke hisaab se career, finance, rishte aur sehat ka spasht daily outlook.',
      rashiAll: 'Sab rashifal →', rashiMeta: 'Swami',
      toolsEyebrow: 'Instruments', toolsH2: 'Nau Tools aur Guides',
      toolsP: 'Har chart aapke browser me astronomical formulas se nikalta hai — direct, verifiable aur private.',
      guidesEyebrow: '', guidesH2: '', guidesP: '',
      panchangLink: 'Poora Panchang →', panchangNote: 'New Delhi sunrise par based samay; kisi bhi city ke liye poora panchang kholein.', scoreLabel: 'Index',
      tools: [
        ['/kp-chat/', 'AI Guru Chat (Seedha Samadhan + Upay)', 'Aapki problem, sahi timing aur easy upay bilkul simple bhasha me — birth time na ho to BNN + Chandra Kundli se bhi.', '01 · AI Guru'],
        ['/milan/', 'Love, Shaadi & 36-Guna Milan', 'Relationship tuning, shaadi compatibility, Nadi-Bhakoot-Gana aur Mangal dosh balance.', '02 · Love & Match'],
        ['/numerology/', 'Numerology · Mobile & Watch', 'Mulank/Bhagyank, Lo Shu Grid, Mobile Number score, Lucky Wrist Watch, Car/House & Personal Year.', '03 · Numerology'],
        ['/kp/', 'Full Report (KP · SAV · Nadi)', 'Complete multi-system report: SAV 337, 15-event Nadi, next 24m golden windows & safe gemstone audit.', '04 · Full Report'],
        ['/kundli/', 'Vedic Janam Kundli', 'North Indian Lagna geometry, planetary degrees, nakshatra pada, Vimshottari dasha aur Mangal vichar.', '05 · Vedic'],
        ['/sadesati/', 'Shani Sade Sati & Dhaiya', 'Live Shani transit phase, 2025–2032+ timeline aur shaant karne wale easy upay.', '06 · Shani Transit'],
        ['/panchang/', 'Dainik Panchang & Muhurat', 'Sunrise, sunset, Tithi, Nakshatra, Rahu Kaal, Abhijit Muhurat aur Choghadiya kisi bhi city ke liye.', '07 · Ephemeris'],
        ['/rashifal/', 'Daily Rashifal (12 Signs)', 'Har roz kaam, paisa, rishte aur focus ke liye concise moon-sign outlook.', '08 · Daily'],
        ['/kp-chat/?mode=horary', 'Instant Yes/No (1–249)', 'Urgent haan/na sawal ya birth time nahi pata to 1–249 number chunein aur turant jawab paayein.', '09 · Instant Q&A']
      ],
      prodEyebrow: '', prodH2: '', prodP: '', products: [], affNote: '',
      faqEyebrow: 'Methodology & Trust', faqH2: 'Aksar Poochhe Jaane Wale Sawal',
      faqs: [
        ['Kya Dheeraj Astro Guru bina login ke uplabdh hai?', 'Haan. AI Guru Chat, Full Report, Kundli, Milan aur Panchang sabhi bina signup direct open hote hain.'],
        ['AI Guru baaki AI chats se alag kyon hai?', 'Aam AI models planets ka andaaza lagate hain. Yahan browser pehle asli Vedic, KP, Nadi, BNN aur dasha nikalta hai — AI sirf usi data par answer deta hai.'],
        ['Kya mera birth data private rehta hai?', 'Haan. Poori calculation browser me hoti hai aur saved charts sirf aapke device ke localStorage me rehte hain.']
      ],
      seoDesc: 'Dheeraj Astro Guru – Personal AI Astrologer Chat, Vedic & KP Full Report, 36-Guna Milan aur Daily Panchang.'
    },
    hub: {
      crumb: 'Aaj ka Rashifal', eyebrow: 'Daily rashifal', h1: 'Aaj ka Rashifal – sabhi 12 rashiyan',
      lead: 'Moon sign ke hisaab se aaj ka forecast: nature, love, career, paisa aur health. Apni rashi par tap karo aur poora rashifal padho.',
      read: 'Poora rashifal →',
      note: '<strong>Rashifal kaise padhein?</strong> Apni <strong>moon rashi</strong> (birth ke time moon jis rashi me tha) se daily forecast padho. Pata nahi? To <a href="/kundli/">free kundli</a> se ek minute me jaano. Sun sign se padhna bhi popular hai, par tradition me daily forecast ke liye moon sign hi main hai.',
      seoTitle: 'Aaj ka Rashifal {date} – sabhi 12 rashiyan',
      seoDesc: 'Aaj {date} ka rashifal Hinglish me – Mesh se Meen tak sabhi 12 rashiyon ke liye love, career, paisa aur health ka forecast.'
    },
    rashi: {
      today: 'Aaj ka Rashifal', rashi: 'Rashi',
      lead: '{name} rashi walon ke liye aaj ka din kaisa rahega – love, kaam, paisa aur health par ek nazar.',
      meta: ['Swami grah', 'Tatva', 'Swabhav', 'Shubh din'],
      summary: 'Aaj ka saar', rating: 'Aaj ki rating',
      rLabels: { overall: 'Overall din', love: 'Love & relationship', career: 'Career & kaam', money: 'Paisa & fayda', health: 'Health' },
      chips: ['Lucky colour', 'Lucky number', 'Lucky time'],
      sec: { love: 'Love aur Relationships', career: 'Career aur Workplace', money: 'Paisa aur Finance', health: 'Health' },
      remedy: 'Aaj ka upay',
      introEyebrow: 'Rashi intro', introH: '{name} rashi ka swabhav',
      introLabels: { career: 'Career', love: 'Love', health: 'Health' },
      remedyEyebrow: '{name} rashi ke upay', remedyH: 'Ratna, rudraksha aur puja',
      remedyP: '{name} rashi ke swami {lord} hain. Traditionally suggested ratna <strong>{gem}</strong> aur rudraksha <strong>{rudra}</strong> maana jaata hai. Pehnne se pehle qualified astrologer se zaroor consult karein.',
      cards: ['{gem} ({gemEn})', '{name} rashi ke liye traditionally suggested ratna. Certified options dekhein.', '{rudra}', 'Puja aur dharan ke liye pure rudraksha.', '{puja}', '{lord} grah ki shanti ke liye traditional puja.'],
      other: 'Doosri rashiyon ka rashifal',
      disclaimer: '<strong>Dhyan dein:</strong> Ye daily forecast moon sign par based ek general guidance hai. Personal decisions ke liye poori kundli ka analysis zaroori hai. <a href="/kundli/">Apni free kundli banayein →</a>',
      seoTitle: '{name} Rashifal {date} – Aaj ka Horoscope',
      seoDesc: '{name} rashi ({en}) ka aaj ka rashifal {date}: love, career, paisa aur health. Jaanein aaj ka lucky colour, number, time aur upay.'
    }
  }
};

for (const [code, data] of Object.entries(REGIONAL)) {
  const text = data.text;
  if (code === 'or') {
    COMMON.or = {
      ...COMMON.en,
      brand: text.brand, tagline: text.tagline, htmlLang: 'or', inLanguage: data.locale,
      skip: text.skip, homeLabel: text.home, navAria: text.menu, langAria: text.choose,
      dockAria: text.menu, menuLabel: text.menu,
      nav: [['/kp-chat/', 'AI ଗୁରୁ ଚାଟ୍'], ['/kp/', 'KP ରିପୋର୍ଟ'], ['/numerology/', 'ଅଙ୍କ ଜ୍ୟୋତିଷ'], ['/milan/', 'ମିଳନ'], ['/kundli/', 'କୁଣ୍ଡଳୀ'], ['/panchang/', 'ପଞ୍ଚାଙ୍ଗ']],
      footerAbout: 'ଧୀରଜ ଆଷ୍ଟ୍ରୋ ଗୁରୁ — ସଠିକ KP ଜ୍ୟୋତିଷ, ବୈଦିକ କୁଣ୍ଡଳୀ, ପଞ୍ଚାଙ୍ଗ ଓ ସହଜ AI ମାର୍ଗଦର୍ଶନ ଓଡ଼ିଆରେ।',
      footerCols: [
        ['ମୁଖ୍ୟ ସେବା', [['/kp-chat/', 'AI ଗୁରୁ ଚାଟ୍'], ['/kp/', 'KP ରିପୋର୍ଟ'], ['/numerology/', 'ଅଙ୍କ ଜ୍ୟୋତିଷ'], ['/tarot/', 'ଟ୍ୟାରୋ'], ['/vastu/', 'ବାସ୍ତୁ'], ['/sadesati/', 'ସାଢ଼େ ସାତୀ'], ['/kundli/', 'ଜନ୍ମ କୁଣ୍ଡଳୀ'], ['/milan/', 'କୁଣ୍ଡଳୀ ମିଳନ'], ['/panchang/', 'ଆଜିର ପଞ୍ଚାଙ୍ଗ'], ['/rashifal/', 'ଆଜିର ରାଶିଫଳ']]],
        ['ସୂଚନା ଓ ନିୟମ', [['/accuracy/', 'ସଠିକତା ଓ ଯାଞ୍ଚ'], ['/nakshatra/', '27 ନକ୍ଷତ୍ର'], ['/about/', 'ଆମ ବିଷୟରେ'], ['/contact/', 'ଯୋଗାଯୋଗ'], ['/privacy-policy/', 'ଗୋପନୀୟତା ନୀତି'], ['/terms/', 'ନିୟମ'], ['/disclaimer/', 'ଅସ୍ୱୀକାର']]]
      ],
      copyright: text.copyright, footerNote: text.disclaimer,
      share: { label: 'ଏହି ପୃଷ୍ଠା ସେୟାର କରନ୍ତୁ', whatsapp: 'WhatsApp', copy: 'ଲିଙ୍କ୍ କପି କରନ୍ତୁ', copied: 'ଲିଙ୍କ୍ କପି ହେଲା ✓' },
      ctaH2: 'ଆପଣଙ୍କ କୁଣ୍ଡଳୀରୁ ଆରମ୍ଭ କରନ୍ତୁ', ctaP: text.disclaimer, ctaBtn: 'ମାଗଣା କୁଣ୍ଡଳୀ ତିଆରି କରନ୍ତୁ',
      home: {
        ...COMMON.en.home,
        eyebrow: text.brand + ' · ' + text.tagline,
        h1a: 'ସଠିକ ଜ୍ୟୋତିଷ,', h1b: 'ସହଜ ସମାଧାନ', h1c: '',
        lead: text.lead,
        trust: ['ବୈଦିକ + KP + ନାଡ଼ୀ + ଲାଲ୍ କିତାବ୍', 'ଜନ୍ମ ସମୟ ନଥିଲେ BNN', 'ମାଗଣା · ସହମତି ପରେ AI'],
        panchang: 'ଆଜିର ପଞ୍ଚାଙ୍ଗ · ନୂଆଦିଲ୍ଲୀ',
        rashiEyebrow: '12 ରାଶି', rashiH2: 'ଆଜିର ଗୋଚର ରାଶିଫଳ',
        rashiP: 'ବାସ୍ତବ ଗ୍ରହ ଗୋଚର ଉପରେ ଆଧାରିତ ଦୈନିକ ରାଶିଫଳ (କୌଣସି ନକଲି ପ୍ରତିଶତ ନାହିଁ)।',
        rashiAll: 'ସମସ୍ତ 12 ରାଶି →', rashiMeta: 'ସ୍ୱାମୀ',
        toolsEyebrow: 'ସମସ୍ତ ସେବା', toolsH2: '9ଟି ମୁଖ୍ୟ ଜ୍ୟୋତିଷ ଟୁଲ୍',
        toolsP: 'ସମସ୍ତ ଗଣନା ଆପଣଙ୍କ ବ୍ରାଉଜରରେ ମାଗଣା ଓ ନୋ-ଲଗ୍‌ଇନ୍ ଭାବରେ ଚାଲେ।',
        panchangLink: 'ପୂର୍ଣ୍ଣ ପଞ୍ଚାଙ୍ଗ →',
        panchangNote: 'ନୂଆଦିଲ୍ଲୀ ସୂର୍ଯ୍ୟୋଦୟ ଅନୁସାରେ ସମୟ; ଯେକୌଣସି ସହର ପାଇଁ ପୂର୍ଣ୍ଣ ପଞ୍ଚାଙ୍ଗ ଦେଖନ୍ତୁ।',
        faqH2: 'ସାଧାରଣ ପ୍ରଶ୍ନ',
        tools: [
          ['/kp-chat/', 'AI ଗୁରୁ ଚାଟ୍', 'ଆପଣଙ୍କ ଚାର୍ଟ ଉପରେ ଆଧାରିତ ସରଳ ଉତ୍ତର, ସମୟ ସୀମା ଓ ମାଗଣା ଉପାୟ।', '01 · AI ଗୁରୁ'],
          ['/kundli/', 'ବୈଦିକ ଜନ୍ମ କୁଣ୍ଡଳୀ (D1 + D9)', 'ଲଗ୍ନ ଓ ନବାଂଶ ଚାର୍ଟ, ସରଳ ବୁଝାମଣା ଓ ବୈଷୟିକ ବିବରଣୀ।', '02 · କୁଣ୍ଡଳୀ'],
          ['/milan/', 'କୁଣ୍ଡଳୀ ମିଳନ (36 ଗୁଣ)', 'ଅଷ୍ଟକୂଟ ମିଳନ, ନାଡ଼ୀ-ଭକୂଟ-ଗଣ ଓ ମଙ୍ଗଳ ଦୋଷ ଯାଞ୍ଚ।', '03 · ବିବାହ'],
          ['/kp/', 'ପୂର୍ଣ୍ଣ KP ରିପୋର୍ଟ', 'KP କସ୍ପ, ସବ୍-ଲର୍ଡ, SAV 337, ନାଡ଼ୀ ଓ ବିଂଶୋତ୍ତରୀ ଦଶା।', '04 · KP'],
          ['/numerology/', 'ଅଙ୍କ ଜ୍ୟୋତିଷ ଓ ମୋବାଇଲ୍ ନମ୍ବର', 'ମୂଳାଙ୍କ, ଭାଗ୍ୟାଙ୍କ, ମୋବାଇଲ୍ ଓ ଘଡ଼ି ବିଶ୍ଳେଷଣ।', '05 · ଅଙ୍କ'],
          ['/sadesati/', 'ଶନି ସାଢ଼େ ସାତୀ ଓ ଢୈୟା', 'ବର୍ତ୍ତମାନର ଶନି ଗୋଚର ସ୍ଥିତି ଓ ସହଜ ଉପାୟ।', '06 · ଶନି'],
          ['/panchang/', 'ଦୈନିକ ପଞ୍ଚାଙ୍ଗ ଓ ମୁହୂର୍ତ୍ତ', 'ତିଥି, ନକ୍ଷତ୍ର, ରାହୁ କାଳ ଓ ଚଉଘଡ଼ିଆ।', '07 · ପଞ୍ଚାଙ୍ଗ'],
          ['/rashifal/', '12 ରାଶିଫଳ', 'ବାସ୍ତବ ଗୋଚର ଆଧାରିତ ଦୈନିକ ରାଶିଫଳ।', '08 · ଦୈନିକ'],
          ['/kp-chat/?mode=horary', 'ତୁରନ୍ତ ହଁ/ନା (1–249)', 'ଜନ୍ମ ସମୟ ନଥିଲେ 1–249 ସଂଖ୍ୟାରୁ ତୁରନ୍ତ ଉତ୍ତର ପାଆନ୍ତୁ।', '09 · ପ୍ରଶ୍ନ']
        ],
        seoDesc: text.brand + ' — AI ଗୁରୁ ଚାଟ୍, କୁଣ୍ଡଳୀ, 36 ଗୁଣ ମିଳନ, ପଞ୍ଚାଙ୍ଗ ଓ ଦୈନିକ ଗୋଚର ରାଶିଫଳ।'
      },
      hub: {
        ...COMMON.en.hub,
        crumb: 'ଆଜିର ରାଶିଫଳ', eyebrow: 'ଦୈନିକ ଗୋଚର', h1: 'ଆଜିର ରାଶିଫଳ — ସମସ୍ତ 12 ରାଶି',
        lead: 'ଚନ୍ଦ୍ର ରାଶି ଅନୁସାରେ ଆଜିର ବାସ୍ତବ ଗୋଚର ଫଳାଫଳ: ପ୍ରେମ, କ୍ୟାରିୟର, ଅର୍ଥ ଓ ସ୍ୱାସ୍ଥ୍ୟ।',
        read: 'ପୂର୍ଣ୍ଣ ରାଶିଫଳ →',
        note: '<strong>କିପରି ପଢ଼ିବେ?</strong> ଆପଣଙ୍କ <strong>ଚନ୍ଦ୍ର ରାଶି</strong> ଅନୁସାରେ ଦୈନିକ ରାଶିଫଳ ପଢ଼ନ୍ତୁ। ଜାଣିନଥିଲେ <a href="/or/kundli/">ମାଗଣା କୁଣ୍ଡଳୀ</a> ତିଆରି କରନ୍ତୁ।',
        seoTitle: 'ଆଜିର ରାଶିଫଳ {date} — ସମସ୍ତ 12 ରାଶି',
        seoDesc: 'ଆଜି {date} ର ଓଡ଼ିଆ ରାଶିଫଳ — ମେଷରୁ ମୀନ ପର୍ଯ୍ୟନ୍ତ ସମସ୍ତ 12 ରାଶି।'
      },
      rashi: {
        ...COMMON.en.rashi,
        today: 'ଆଜିର ରାଶିଫଳ', rashi: 'ରାଶି',
        lead: '{name} ରାଶି ପାଇଁ ଆଜିର ଦିନ କେମିତି ରହିବ — ପ୍ରେମ, କ୍ୟାରିୟର, ଅର୍ଥ ଓ ସ୍ୱାସ୍ଥ୍ୟର ସଂକ୍ଷିପ୍ତ ସୂଚନା।',
        meta: ['ସ୍ୱାମୀ ଗ୍ରହ', 'ତତ୍ତ୍ୱ', 'ସ୍ୱଭାବ', 'ଶୁଭ ଦିନ'],
        summary: 'ଆଜିର ସାର', rating: 'ଗୋଚର ସୂଚକ',
        rLabels: { overall: 'ସମଗ୍ର ଦିନ', love: 'ପ୍ରେମ ଓ ସମ୍ପର୍କ', career: 'କ୍ୟାରିୟର ଓ କାମ', money: 'ଅର୍ଥ ଓ ଲାଭ', health: 'ସ୍ୱାସ୍ଥ୍ୟ' },
        chips: ['ଶୁଭ ରଙ୍ଗ', 'ଶୁଭ ଅଙ୍କ', 'ଶୁଭ ସମୟ'],
        sec: { love: 'ପ୍ରେମ ଓ ସମ୍ପର୍କ', career: 'କ୍ୟାରିୟର ଓ କର୍ମକ୍ଷେତ୍ର', money: 'ଅର୍ଥ ଓ ଆର୍ଥିକ ସ୍ଥିତି', health: 'ସ୍ୱାସ୍ଥ୍ୟ' },
        remedy: 'ଆଜିର ମାଗଣା ଅଭ୍ୟାସ',
        other: 'ଅନ୍ୟ ରାଶିଗୁଡ଼ିକ',
        disclaimer: '<strong>ଧ୍ୟାନ ଦିଅନ୍ତୁ:</strong> ଏହା ଚନ୍ଦ୍ର ରାଶି ଆଧାରିତ ସାଧାରଣ ଗୋଚର ମାର୍ଗଦର୍ଶନ। ବ୍ୟକ୍ତିଗତ ନିଷ୍ପତ୍ତି ପାଇଁ ପୂର୍ଣ୍ଣ କୁଣ୍ଡଳୀ ଦେଖନ୍ତୁ। <a href="/or/kundli/">ମାଗଣା କୁଣ୍ଡଳୀ ତିଆରି କରନ୍ତୁ →</a>',
        seoTitle: '{name} ରାଶିଫଳ {date}',
        seoDesc: '{name} ରାଶିର {date} ପାଇଁ ଓଡ଼ିଆ ଦୈନିକ ଗୋଚର ରାଶିଫଳ।'
      }
    };
    continue;
  }
  COMMON[code] = {
    ...COMMON.en,
    brand: text.brand, tagline: text.tagline, htmlLang: code, inLanguage: data.locale,
    skip: text.skip, homeLabel: text.home, navAria: text.menu, langAria: text.choose,
    dockAria: text.menu, menuLabel: text.menu,
    nav: [['/', text.home], ['/kp-chat/', text.title], ['/kundli/', 'Kundli (English)'], ['/numerology/', 'Numerology (English)']],
    footerAbout: text.notice,
    footerCols: [
      [text.title, [['/', text.home], ['/kp-chat/', text.title]]],
      [text.englishTools, [['/kundli/', 'Kundli (English)'], ['/numerology/', 'Numerology (English)'], ['/privacy-policy/', 'Privacy (English)'], ['/terms/', 'Terms (English)'], ['/contact/', text.consult]]]
    ],
    copyright: text.copyright, footerNote: text.disclaimer,
    share: { label: text.share, whatsapp: 'WhatsApp', copy: text.share, copied: text.copied },
    ctaH2: text.title, ctaP: text.disclaimer, ctaBtn: text.start
  };
}
