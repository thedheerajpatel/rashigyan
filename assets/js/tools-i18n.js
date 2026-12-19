// नए टूल्स (पंचांग, मिलान, साढ़े साती, अंक ज्योतिष) के ब्राउज़र-स्ट्रिंग्स – hi / en / hg
window.TOOLS_I18N = {
  hi: {
    weekdays: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
    tithis: ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा'],
    paksha: ['शुक्ल पक्ष', 'कृष्ण पक्ष'], amavasya: 'अमावस्या', purnima: 'पूर्णिमा',
    yogas: ['विष्कुम्भ', 'प्रीति', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति', 'शूल', 'गण्ड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान', 'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'इन्द्र', 'वैधृति'],
    karanas: ['किंस्तुघ्न', 'बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि', 'शकुनि', 'चतुष्पाद', 'नाग'],
    chog: { Udveg: 'उद्वेग', Chal: 'चल', Labh: 'लाभ', Amrit: 'अमृत', Kaal: 'काल', Shubh: 'शुभ', Rog: 'रोग' },
    good: 'शुभ', bad: 'अशुभ', plusNextDay: 'अगले दिन', endsAt: 'समाप्ति',
    panchang: {
      sunrise: 'सूर्योदय', sunset: 'सूर्यास्त', weekday: 'वार', moonRashi: 'चन्द्र राशि', sunRashi: 'सूर्य राशि',
      tithi: 'तिथि', nakshatra: 'नक्षत्र', yoga: 'योग', karana: 'करण', pada: 'चरण',
      rahu: 'राहु काल', yama: 'यमगण्ड', gulik: 'गुलिक काल', abhijit: 'अभिजित मुहूर्त', choghadiya: 'दिन का चौघड़िया',
      rahuHint: 'नई शुरुआत, यात्रा या शुभ कार्य इस अवधि में टालें।',
      abhijitHint: 'दिन का शुभ मुहूर्त – सामान्य मांगलिक कार्यों हेतु।',
      chogHint: 'हरा = शुभ, लाल = अशुभ। सूर्योदय से सूर्यास्त तक 8 बराबर भाग।',
      atSunrise: 'सूर्योदय के समय'
    },
    kootaNames: { varna: 'वर्ण', vashya: 'वश्य', tara: 'तारा', yoni: 'योनि', maitri: 'ग्रह मैत्री', gana: 'गण', bhakoot: 'भकूट', nadi: 'नाड़ी' },
    kootaMeaning: {
      varna: 'स्वभाव व मूल्यों की समानता', vashya: 'आपसी प्रभाव व सामंजस्य', tara: 'नक्षत्र आधारित स्वास्थ्य व अनुकूलता',
      yoni: 'स्वभाव व निकटता', maitri: 'मानसिक व बौद्धिक तालमेल', gana: 'स्वभाव – देव/मानुष्य/राक्षस',
      bhakoot: 'राशि दूरी व भावनात्मक तालमेल', nadi: 'आनुवंशिक व स्वास्थ्य अनुकूलता'
    },
    vals: {
      varna: { Shudra: 'शूद्र', Vaishya: 'वैश्य', Kshatriya: 'क्षत्रिय', Brahmin: 'ब्राह्मण' },
      vashya: { Chatushpada: 'चतुष्पद', Manava: 'मानव', Jalachara: 'जलचर', Vanachara: 'वनचर', Keeta: 'कीट' },
      yoni: { Ashwa: 'अश्व', Gaja: 'गज', Mesha: 'मेष', Sarpa: 'सर्प', Shwan: 'श्वान', Marjara: 'मार्जार', Mushak: 'मूषक', Gau: 'गौ', Mahisha: 'महिष', Vyaghra: 'व्याघ्र', Mriga: 'मृग', Vanara: 'वानर', Nakula: 'नकुल', Simha: 'सिंह' },
      gana: { Deva: 'देव', Manushya: 'मानुष्य', Rakshasa: 'राक्षस' },
      nadi: { Adi: 'आदि', Madhya: 'मध्य', Antya: 'अन्त्य' },
      lord: { Sun: 'सूर्य', Moon: 'चन्द्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु' }
    },
    taraNames: ['जन्म', 'सम्पत्', 'विपत्', 'क्षेम', 'प्रत्यरि', 'साधक', 'वध', 'मित्र', 'अतिमित्र'],
    taraGood: 'शुभ', taraBad: 'अशुभ',
    milan: {
      boy: 'वर (Boy)', girl: 'वधू (Girl)', name: 'नाम (वैकल्पिक)', date: 'जन्म तिथि', time: 'जन्म समय', city: 'जन्म स्थान (शहर)',
      submit: 'गुण मिलान करें', alertDate: 'दोनों की जन्म तिथि और समय भरें।',
      score: 'कुल गुण', outOf: '/ 36', verdicts: { excellent: 'उत्तम मेल', good: 'अच्छा मेल', average: 'सामान्य मेल – दोष जाँचें', poor: 'कम मेल – विशेषज्ञ से परामर्श लें' },
      koota: 'कूट', points: 'अंक', boyLabel: 'वर', girlLabel: 'वधू', moonSign: 'चन्द्र राशि', birthNak: 'जन्म नक्षत्र', pada: 'चरण', moonLord: 'राशि स्वामी', mangal: 'मंगल दोष',
      mangalYes: 'संकेत मिलता है', mangalNo: 'नहीं दिखता', fromLagna: 'लग्न से', fromMoon: 'चन्द्र से', house: 'भाव',
      share: 'लिंक कॉपी करें', copied: 'लिंक कॉपी हो गया', reset: 'नई गणना',
      doshaTitle: 'ध्यान देने योग्य बातें और सरल उपाय',
      noDosha: 'नाड़ी, भकूट, गण और योनि की दृष्टि से यह मेल साफ़ दिखता है। मंगल दोष की स्थिति ऊपर देखें और अंतिम निर्णय से पहले पूरी कुंडली जँचवाएँ।',
      notes: {
        nadi: 'नाड़ी दोष (0/8): परंपरा में इसे महत्वपूर्ण माना जाता है। समान नक्षत्र/भिन्न राशि जैसी स्थितियों में परिहार देखे जाते हैं – योग्य ज्योतिषी से नाड़ी दोष परिहार व शांति पूजा की सलाह लें।',
        bhakoot: 'भकूट दोष (0/7): राशि दूरी 2/12, 5/9 या 6/8 की है। महामृत्युंजय जाप व शांति पूजा का परंपरागत उल्लेख है; पूरी कुंडली से परिहार जँचवाएँ।',
        gana: 'गण मेल कम है: स्वभाव में अंतर दिख सकता है। आपसी संवाद और धैर्य रखें; परंपरागत गण दोष शांति का उल्लेख है।',
        yoni: 'योनि मेल कम है: स्वभाव और निकटता में तालमेल पर ध्यान दें; आपसी समझ व परामर्श सहायक रहता है।',
        mangal: 'मंगल दोष: किसी एक या दोनों कुंडली में संकेत है। हनुमान पूजा व मंगल शांति पारंपरिक उपाय हैं; परिहार की स्थितियाँ (मंगल अपनी/उच्च राशि में आदि) ज्योतिषी से जँचवाएँ।'
      },
      pujaLink: 'मंगल शांति एवं पूजा विकल्प देखें →',
      scoreNote: '18–24 अंक सामान्य, 25–31 अच्छा और 32–36 उत्तम माने जाते हैं। 18 से कम अंक पर विवाह से पहले विस्तृत परामर्श लें।'
    },
    sadesati: {
      selectLabel: 'अपनी चन्द्र राशि चुनें', placeholder: '— चन्द्र राशि चुनें —',
      statusTitle: 'वर्तमान स्थिति', saturnNow: 'अभी शनि', inSign: 'राशि में', phaseNow: 'आपके लिए स्थिति',
      phases: { rising: 'साढ़े साती – प्रथम (उदय) चरण', peak: 'साढ़े साती – मध्य (शिखर) चरण', setting: 'साढ़े साती – अंतिम (अस्त) चरण', dhaiya1: 'ढैया – प्रथम (चतुर्थ भाव)', dhaiya2: 'ढैया – द्वितीय (अष्टम भाव)', none: 'साढ़े साती या ढैया नहीं' },
      phaseShort: { rising: 'उदय', peak: 'शिखर', setting: 'अस्त', dhaiya1: 'ढैया-1', dhaiya2: 'ढैया-2' },
      ssTitle: 'साढ़े साती की अवधियाँ', dhaiyaTitle: 'ढैया की अवधियाँ', current: 'अभी चल रही', upcoming: 'आगामी', past: 'बीत चुकी',
      peakFrom: 'शिखर से', settingFrom: 'अस्त से', noSS: 'इस राशि के लिए इस अवधि में साढ़े साती नहीं मिली।',
      share: 'लिंक कॉपी करें', copied: 'लिंक कॉपी हो गया', yrs: 'साल', nextUp: 'अगली साढ़े साती', startLabel: 'प्रारंभ',
      alertSelect: 'कृपया अपनी चन्द्र राशि चुनें।'
    },
    numerology: {
      nameLabel: 'नाम (अंग्रेज़ी वर्तनी – नामांक हेतु, वैकल्पिक)', namePh: 'जैसे: DHEERAJ', dobLabel: 'जन्म तिथि', submit: 'अंक ज्योतिष देखें', alertDate: 'कृपया जन्म तिथि चुनें।',
      mulank: 'मूलांक', bhagyank: 'भाग्यांक', namank: 'नामांक', noLatin: 'नामांक हेतु नाम अंग्रेज़ी अक्षरों में लिखें',
      ruler: 'स्वामी ग्रह', luckyNum: 'शुभ अंक', luckyColor: 'शुभ रंग', luckyDay: 'शुभ दिन',
      gridTitle: 'जन्म तिथि के अंकों का ग्रिड', gridNote: 'आपकी जन्म तिथि में आए अंक (1–9) और उनकी संख्या।',
      mulankHint: 'जन्म के दिन से – स्वाभाविक स्वभाव और दृष्टिकोण', bhagyankHint: 'पूरी जन्म तिथि से – भाग्य, कर्म और जीवन-पथ', namankHint: 'नाम के अक्षरों से – बाहरी पहचान और अभिव्यक्ति',
      traits: 'स्वभाव', remedy: 'उपाय', compat: 'मूलांक और भाग्यांक में तालमेल',
      sameNum: 'दोनों अंक समान हैं – स्वभाव और जीवन-पथ एक ही दिशा में हैं, इसलिए अपने गुणों पर संयम रखना अधिक ज़रूरी है।',
      diffNum: 'मूलांक {a} और भाग्यांक {b} मिलकर स्वभाव व कर्म को दो रंग देते हैं – दोनों के सकारात्मक गुणों को साधें।'
    },
    kp: {
      dateLabel: 'जन्म तिथि', timeLabel: 'जन्म समय', cityLabel: 'जन्म स्थान', nameLabel: 'नाम (वैकल्पिक)',
      alertDateTime: 'कृपया जन्म तिथि और समय भरें।', errCalc: 'गणना में कुछ गड़बड़ हुई – विवरण जाँचें।',
      ayanamsa: 'KP अयनांश', lagna: 'लग्न', moonSign: 'चन्द्र राशि', birthStar: 'जन्म नक्षत्र', pada: 'पद',
      houseSystem: 'भाव पद्धति', placidus: 'प्लैसिडस',
      thPlanets: ['ग्रह', 'अंश', 'राशि', 'नक्षत्र', 'नक्षत्र स्वामी', 'उप स्वामी', 'उप-उप स्वामी', 'भाव', 'गति'],
      thCusps: ['भाव', 'कस्प अंश', 'राशि', 'राशि स्वामी', 'नक्षत्र', 'नक्षत्र स्वामी', 'उप स्वामी', 'उप-उप स्वामी'],
      retro: 'वक्री', direct: 'मार्गी',
      roles: { ascSign: 'लग्न राशि स्वामी', ascStar: 'लग्न नक्षत्र स्वामी', ascSub: 'लग्न उप स्वामी', moonSign: 'चन्द्र राशि स्वामी', moonStar: 'चन्द्र नक्षत्र स्वामी', moonSub: 'चन्द्र उप स्वामी', day: 'दिन स्वामी' },
      times: 'बार',
      sig: { a: 'A · निवासियों के नक्षत्र स्वामी', b: 'B · भाव में स्थित ग्रह', c: 'C · भावेश के नक्षत्र स्वामी', d: 'D · भावेश' },
      fallback: 'ऊँचे अक्षांश पर प्लैसिडस भाव नहीं बन सके, इसलिए 30° के समान भाव कस्प दिखाए गए हैं – भाव-स्थिति और भाव-सूचक इस स्थिति में सन्निकट हैं।',
      cuspNote: 'प्लैसिडस कस्प · KP अयनांश · राहु-केतु माध्य नोड',
      horary: { title: 'होररी खंड', sign: 'राशि', signLord: 'राशि स्वामी', star: 'नक्षत्र', starLord: 'नक्षत्र स्वामी', sub: 'उप स्वामी', subSub: 'उप-उप स्वामी', range: 'अंश सीमा', alert: '1 से 249 के बीच अंक भरें।' },
      share: 'लिंक कॉपी करें', copied: 'लिंक कॉपी हो गया'
    },
    alertDate: 'कृपया तिथि भरें।', copied: 'कॉपी हो गया'
  },
  en: {
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    tithis: ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima'],
    paksha: ['Shukla Paksha', 'Krishna Paksha'], amavasya: 'Amavasya', purnima: 'Purnima',
    yogas: ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'],
    karanas: ['Kimstughna', 'Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti', 'Shakuni', 'Chatushpada', 'Naga'],
    chog: { Udveg: 'Udveg', Chal: 'Chal', Labh: 'Labh', Amrit: 'Amrit', Kaal: 'Kaal', Shubh: 'Shubh', Rog: 'Rog' },
    good: 'Auspicious', bad: 'Inauspicious', plusNextDay: 'next day', endsAt: 'Ends',
    panchang: {
      sunrise: 'Sunrise', sunset: 'Sunset', weekday: 'Weekday', moonRashi: 'Moon sign', sunRashi: 'Sun sign',
      tithi: 'Tithi', nakshatra: 'Nakshatra', yoga: 'Yoga', karana: 'Karana', pada: 'Pada',
      rahu: 'Rahu Kaal', yama: 'Yamaganda', gulik: 'Gulika Kaal', abhijit: 'Abhijit Muhurat', choghadiya: 'Day Choghadiya',
      rahuHint: 'Avoid new beginnings, travel or auspicious work during this period.',
      abhijitHint: 'Auspicious daytime muhurat for general good work.',
      chogHint: 'Green = auspicious, red = inauspicious. Eight equal parts from sunrise to sunset.',
      atSunrise: 'at sunrise'
    },
    kootaNames: { varna: 'Varna', vashya: 'Vashya', tara: 'Tara', yoni: 'Yoni', maitri: 'Graha Maitri', gana: 'Gana', bhakoot: 'Bhakoot', nadi: 'Nadi' },
    kootaMeaning: {
      varna: 'Temperament and values', vashya: 'Mutual influence and harmony', tara: 'Nakshatra-based health and luck',
      yoni: 'Instincts and intimacy', maitri: 'Mental and intellectual rapport', gana: 'Nature – Deva / Manushya / Rakshasa',
      bhakoot: 'Sign distance and emotional bond', nadi: 'Genetic and health compatibility'
    },
    vals: {
      varna: { Shudra: 'Shudra', Vaishya: 'Vaishya', Kshatriya: 'Kshatriya', Brahmin: 'Brahmin' },
      vashya: { Chatushpada: 'Chatushpada', Manava: 'Manava', Jalachara: 'Jalachara', Vanachara: 'Vanachara', Keeta: 'Keeta' },
      yoni: { Ashwa: 'Ashwa (Horse)', Gaja: 'Gaja (Elephant)', Mesha: 'Mesha (Sheep)', Sarpa: 'Sarpa (Serpent)', Shwan: 'Shwan (Dog)', Marjara: 'Marjara (Cat)', Mushak: 'Mushak (Rat)', Gau: 'Gau (Cow)', Mahisha: 'Mahisha (Buffalo)', Vyaghra: 'Vyaghra (Tiger)', Mriga: 'Mriga (Deer)', Vanara: 'Vanara (Monkey)', Nakula: 'Nakula (Mongoose)', Simha: 'Simha (Lion)' },
      gana: { Deva: 'Deva', Manushya: 'Manushya', Rakshasa: 'Rakshasa' },
      nadi: { Adi: 'Adi', Madhya: 'Madhya', Antya: 'Antya' },
      lord: { Sun: 'Sun', Moon: 'Moon', Mars: 'Mars', Mercury: 'Mercury', Jupiter: 'Jupiter', Venus: 'Venus', Saturn: 'Saturn', Rahu: 'Rahu', Ketu: 'Ketu' }
    },
    taraNames: ['Janma', 'Sampat', 'Vipat', 'Kshema', 'Pratyari', 'Sadhaka', 'Vadha', 'Mitra', 'Ati-Mitra'],
    taraGood: 'favourable', taraBad: 'unfavourable',
    milan: {
      boy: 'Groom (Boy)', girl: 'Bride (Girl)', name: 'Name (optional)', date: 'Date of birth', time: 'Time of birth', city: 'Birth place (city)',
      submit: 'Check Guna Milan', alertDate: 'Please enter birth date and time for both.',
      score: 'Total guna', outOf: '/ 36', verdicts: { excellent: 'Excellent match', good: 'Good match', average: 'Average – check doshas', poor: 'Low – consult an astrologer' },
      koota: 'Koota', points: 'Points', boyLabel: 'Groom', girlLabel: 'Bride', moonSign: 'Moon sign', birthNak: 'Birth nakshatra', pada: 'Pada', moonLord: 'Sign lord', mangal: 'Mangal Dosha',
      mangalYes: 'Indication present', mangalNo: 'Not indicated', fromLagna: 'from Lagna', fromMoon: 'from Moon', house: 'house',
      share: 'Copy link', copied: 'Link copied', reset: 'New calculation',
      doshaTitle: 'Points to note and simple remedies',
      noDosha: 'No major dosha (Nadi, Bhakoot, Gana, Yoni) is indicated. See the Mangal Dosha status above and have the full charts reviewed before deciding.',
      notes: {
        nadi: 'Nadi dosha (0/8): considered significant in tradition. Exceptions exist (e.g. same nakshatra with different signs); consult a qualified astrologer about parihara and shanti puja.',
        bhakoot: 'Bhakoot dosha (0/7): Moon signs are 2/12, 5/9 or 6/8 apart. Mahamrityunjaya japa and shanti puja are traditional remedies; check the full chart for exceptions.',
        gana: 'Low gana score: temperaments may differ. Communication and patience help; traditional Gana dosha shanti is mentioned in the texts.',
        yoni: 'Low yoni score: pay attention to mutual comfort and instincts; understanding and counselling help.',
        mangal: 'Mangal dosha: indicated in one or both charts. Hanuman puja and Mangal shanti are traditional remedies; exceptions (Mars in own/exalted sign etc.) need an astrologer\'s review.'
      },
      pujaLink: 'See Mangal Shanti and puja options →',
      scoreNote: '18–24 is average, 25–31 good and 32–36 excellent. Below 18, seek detailed advice before marriage.'
    },
    sadesati: {
      selectLabel: 'Select your Moon sign', placeholder: '— Select Moon sign —',
      statusTitle: 'Current status', saturnNow: 'Saturn is now in', inSign: 'sign', phaseNow: 'Status for you',
      phases: { rising: 'Sade Sati – first (rising) phase', peak: 'Sade Sati – middle (peak) phase', setting: 'Sade Sati – last (setting) phase', dhaiya1: 'Dhaiya – first (4th house)', dhaiya2: 'Dhaiya – second (8th house)', none: 'No Sade Sati or Dhaiya' },
      phaseShort: { rising: 'Rising', peak: 'Peak', setting: 'Setting', dhaiya1: 'Dhaiya 1', dhaiya2: 'Dhaiya 2' },
      ssTitle: 'Sade Sati periods', dhaiyaTitle: 'Dhaiya periods', current: 'Running now', upcoming: 'Upcoming', past: 'Completed',
      peakFrom: 'Peak from', settingFrom: 'Setting from', noSS: 'No Sade Sati found for this sign in this range.',
      share: 'Copy link', copied: 'Link copied', yrs: 'yrs', nextUp: 'Next Sade Sati', startLabel: 'Starts',
      alertSelect: 'Please select your Moon sign.'
    },
    numerology: {
      nameLabel: 'Name (in English letters – for Namank, optional)', namePh: 'e.g. DHEERAJ', dobLabel: 'Date of birth', submit: 'Read my numbers', alertDate: 'Please choose your date of birth.',
      mulank: 'Mulank (Psychic)', bhagyank: 'Bhagyank (Destiny)', namank: 'Namank (Name)', noLatin: 'Enter your name in English letters for Namank',
      ruler: 'Ruling planet', luckyNum: 'Lucky numbers', luckyColor: 'Lucky colour', luckyDay: 'Lucky day',
      gridTitle: 'Digits in your birth date', gridNote: 'Digits (1–9) present in your birth date and their count.',
      mulankHint: 'From birth day – natural temperament and approach', bhagyankHint: 'From full birth date – destiny, karma and life path', namankHint: 'From name letters – outer identity and expression',
      traits: 'Nature', remedy: 'Remedy', compat: 'Mulank and Bhagyank together',
      sameNum: 'Both numbers are the same – temperament and life path point in one direction, so discipline matters more.',
      diffNum: 'Mulank {a} and Bhagyank {b} combine two colours of temperament and karma – nurture the positive traits of both.'
    },
    kp: {
      dateLabel: 'Date of birth', timeLabel: 'Time of birth', cityLabel: 'Place of birth', nameLabel: 'Name (optional)',
      alertDateTime: 'Please fill in the date and time of birth.', errCalc: 'Something went wrong in the calculation – please check the details.',
      ayanamsa: 'KP ayanamsa', lagna: 'Lagna', moonSign: 'Moon sign', birthStar: 'Birth nakshatra', pada: 'pada',
      houseSystem: 'House system', placidus: 'Placidus',
      thPlanets: ['Planet', 'Degree', 'Sign', 'Nakshatra', 'Star lord', 'Sub lord', 'Sub-sub lord', 'House', 'Motion'],
      thCusps: ['House', 'Cusp degree', 'Sign', 'Sign lord', 'Nakshatra', 'Star lord', 'Sub lord', 'Sub-sub lord'],
      retro: 'Retro', direct: 'Direct',
      roles: { ascSign: 'Lagna sign lord', ascStar: 'Lagna star lord', ascSub: 'Lagna sub lord', moonSign: 'Moon sign lord', moonStar: 'Moon star lord', moonSub: 'Moon sub lord', day: 'Day lord' },
      times: '×',
      sig: { a: 'A · Star lords of occupants', b: 'B · Occupants', c: 'C · Star lord of house lord', d: 'D · House lord' },
      fallback: 'Placidus houses could not be cast at this high latitude, so equal 30° cusps are shown – house positions and significators are approximate in this case.',
      cuspNote: 'Placidus cusps · KP ayanamsa · mean Rahu-Ketu',
      horary: { title: 'Horary segment', sign: 'Sign', signLord: 'Sign lord', star: 'Nakshatra', starLord: 'Star lord', sub: 'Sub lord', subSub: 'Sub-sub lord', range: 'Degree range', alert: 'Enter a number between 1 and 249.' },
      share: 'Copy link', copied: 'Link copied'
    },
    alertDate: 'Please fill in the date.', copied: 'Copied'
  },
  hg: {
    weekdays: ['Ravivar', 'Somvar', 'Mangalvar', 'Budhvar', 'Guruvar', 'Shukravar', 'Shanivar'],
    tithis: ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima'],
    paksha: ['Shukla Paksha', 'Krishna Paksha'], amavasya: 'Amavasya', purnima: 'Purnima',
    yogas: ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'],
    karanas: ['Kimstughna', 'Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti', 'Shakuni', 'Chatushpada', 'Naga'],
    chog: { Udveg: 'Udveg', Chal: 'Chal', Labh: 'Labh', Amrit: 'Amrit', Kaal: 'Kaal', Shubh: 'Shubh', Rog: 'Rog' },
    good: 'Shubh', bad: 'Ashubh', plusNextDay: 'agle din', endsAt: 'Khatam',
    panchang: {
      sunrise: 'Sunrise', sunset: 'Sunset', weekday: 'Vaar', moonRashi: 'Chandra rashi', sunRashi: 'Surya rashi',
      tithi: 'Tithi', nakshatra: 'Nakshatra', yoga: 'Yoga', karana: 'Karana', pada: 'Charan',
      rahu: 'Rahu Kaal', yama: 'Yamaganda', gulik: 'Gulik Kaal', abhijit: 'Abhijit Muhurat', choghadiya: 'Din ka Choghadiya',
      rahuHint: 'Is time me nayi shuruaat, travel ya shubh kaam tal dein.',
      abhijitHint: 'Din ka shubh muhurat – aam mangalik kaamon ke liye.',
      chogHint: 'Hara = shubh, laal = ashubh. Sunrise se sunset tak 8 barabar hisse.',
      atSunrise: 'sunrise ke time'
    },
    kootaNames: { varna: 'Varna', vashya: 'Vashya', tara: 'Tara', yoni: 'Yoni', maitri: 'Graha Maitri', gana: 'Gana', bhakoot: 'Bhakoot', nadi: 'Nadi' },
    kootaMeaning: {
      varna: 'Swabhav aur values ki samanta', vashya: 'Aapas ka prabhav aur harmony', tara: 'Nakshatra base par health aur luck',
      yoni: 'Swabhav aur closeness', maitri: 'Mental aur intellectual tuning', gana: 'Swabhav – Deva / Manushya / Rakshasa',
      bhakoot: 'Rashi doori aur emotional bond', nadi: 'Genetic aur health compatibility'
    },
    vals: {
      varna: { Shudra: 'Shudra', Vaishya: 'Vaishya', Kshatriya: 'Kshatriya', Brahmin: 'Brahmin' },
      vashya: { Chatushpada: 'Chatushpada', Manava: 'Manava', Jalachara: 'Jalachara', Vanachara: 'Vanachara', Keeta: 'Keeta' },
      yoni: { Ashwa: 'Ashwa (Horse)', Gaja: 'Gaja (Elephant)', Mesha: 'Mesha (Sheep)', Sarpa: 'Sarpa (Serpent)', Shwan: 'Shwan (Dog)', Marjara: 'Marjara (Cat)', Mushak: 'Mushak (Rat)', Gau: 'Gau (Cow)', Mahisha: 'Mahisha (Buffalo)', Vyaghra: 'Vyaghra (Tiger)', Mriga: 'Mriga (Deer)', Vanara: 'Vanara (Monkey)', Nakula: 'Nakula (Mongoose)', Simha: 'Simha (Lion)' },
      gana: { Deva: 'Deva', Manushya: 'Manushya', Rakshasa: 'Rakshasa' },
      nadi: { Adi: 'Adi', Madhya: 'Madhya', Antya: 'Antya' },
      lord: { Sun: 'Surya', Moon: 'Chandra', Mars: 'Mangal', Mercury: 'Budh', Jupiter: 'Guru', Venus: 'Shukra', Saturn: 'Shani', Rahu: 'Rahu', Ketu: 'Ketu' }
    },
    taraNames: ['Janma', 'Sampat', 'Vipat', 'Kshema', 'Pratyari', 'Sadhaka', 'Vadha', 'Mitra', 'Ati-Mitra'],
    taraGood: 'shubh', taraBad: 'ashubh',
    milan: {
      boy: 'Var (Boy)', girl: 'Vadhu (Girl)', name: 'Naam (optional)', date: 'Janm tithi', time: 'Janm samay', city: 'Janm sthan (city)',
      submit: 'Guna Milan karein', alertDate: 'Dono ki janm tithi aur time bharein.',
      score: 'Kul guna', outOf: '/ 36', verdicts: { excellent: 'Uttam mel', good: 'Achha mel', average: 'Normal mel – dosh check karein', poor: 'Kam mel – expert se salah lein' },
      koota: 'Koota', points: 'Points', boyLabel: 'Var', girlLabel: 'Vadhu', moonSign: 'Chandra rashi', birthNak: 'Janm nakshatra', pada: 'Charan', moonLord: 'Rashi swami', mangal: 'Mangal Dosh',
      mangalYes: 'Indication hai', mangalNo: 'Nahi dikh raha', fromLagna: 'Lagna se', fromMoon: 'Chandra se', house: 'bhav',
      share: 'Link copy karein', copied: 'Link copy ho gaya', reset: 'Nayi ganana',
      doshaTitle: 'Dhyan dene wali baatein aur simple upay',
      noDosha: 'Nadi, Bhakoot, Gana aur Yoni ke hisaab se ye mel saaf dikh raha hai. Mangal Dosh ka status upar dekhein aur final decision se pehle poori kundli check karayein.',
      notes: {
        nadi: 'Nadi dosh (0/8): parampara me ise important maana jata hai. Same nakshatra/different rashi jaise cases me parihar dekhe jate hain – qualified astrologer se Nadi dosh parihar aur shanti puja ki salah lein.',
        bhakoot: 'Bhakoot dosh (0/7): rashi doori 2/12, 5/9 ya 6/8 ki hai. Mahamrityunjaya jaap aur shanti puja ka traditional upay bataya jata hai; poori kundli se parihar check karayein.',
        gana: 'Gana score kam hai: swabhav me difference dikh sakta hai. Communication aur patience rakhein; traditional Gana dosh shanti ka ullekh hai.',
        yoni: 'Yoni score kam hai: swabhav aur closeness me tuning par dhyan dein; aapsi samajh aur counselling madad karti hai.',
        mangal: 'Mangal Dosh: kisi ek ya dono kundli me indication hai. Hanuman puja aur Mangal shanti traditional upay hain; parihar ki conditions (Mangal apni/uchcha rashi me etc.) astrologer se check karayein.'
      },
      pujaLink: 'Mangal Shanti aur puja options dekhein →',
      scoreNote: '18–24 normal, 25–31 achha aur 32–36 uttam maana jata hai. 18 se kam par shaadi se pehle detailed salah lein.'
    },
    sadesati: {
      selectLabel: 'Apni Chandra rashi chunein', placeholder: '— Chandra rashi chunein —',
      statusTitle: 'Current status', saturnNow: 'Abhi Shani', inSign: 'rashi me', phaseNow: 'Aapke liye status',
      phases: { rising: 'Sade Sati – pehla (rising) phase', peak: 'Sade Sati – middle (peak) phase', setting: 'Sade Sati – last (setting) phase', dhaiya1: 'Dhaiya – pehla (4th bhav)', dhaiya2: 'Dhaiya – dusra (8th bhav)', none: 'Sade Sati ya Dhaiya nahi' },
      phaseShort: { rising: 'Rising', peak: 'Peak', setting: 'Setting', dhaiya1: 'Dhaiya 1', dhaiya2: 'Dhaiya 2' },
      ssTitle: 'Sade Sati periods', dhaiyaTitle: 'Dhaiya periods', current: 'Abhi chal rahi', upcoming: 'Aage', past: 'Beet chuki',
      peakFrom: 'Peak se', settingFrom: 'Setting se', noSS: 'Is rashi ke liye is range me Sade Sati nahi mili.',
      share: 'Link copy karein', copied: 'Link copy ho gaya', yrs: 'saal', nextUp: 'Agli Sade Sati', startLabel: 'Shuru',
      alertSelect: 'Please apni Chandra rashi select karein.'
    },
    numerology: {
      nameLabel: 'Naam (English spelling – Namank ke liye, optional)', namePh: 'jaise: DHEERAJ', dobLabel: 'Janm tithi', submit: 'Numerology dekhein', alertDate: 'Please janm tithi chunein.',
      mulank: 'Mulank', bhagyank: 'Bhagyank', namank: 'Namank', noLatin: 'Namank ke liye naam English letters me likhein',
      ruler: 'Swami grah', luckyNum: 'Lucky numbers', luckyColor: 'Lucky colour', luckyDay: 'Lucky day',
      gridTitle: 'Janm tithi ke digits', gridNote: 'Aapki janm tithi ke digits (1–9) aur unki count.',
      mulankHint: 'Janm din se – natural swabhav aur approach', bhagyankHint: 'Poori janm tithi se – bhagya, karma aur life path', namankHint: 'Naam ke letters se – outer identity aur expression',
      traits: 'Swabhav', remedy: 'Upay', compat: 'Mulank aur Bhagyank ka mel',
      sameNum: 'Dono numbers same hain – swabhav aur life path ek hi direction me hain, isliye discipline zyada zaroori hai.',
      diffNum: 'Mulank {a} aur Bhagyank {b} milkar do colours dete hain – dono ke positive traits ko sadhein.'
    },
    kp: {
      dateLabel: 'Janm tithi', timeLabel: 'Janm samay', cityLabel: 'Janm sthan', nameLabel: 'Naam (optional)',
      alertDateTime: 'Please janm tithi aur samay bharein.', errCalc: 'Calculation me kuch gadbad hui – details check karein.',
      ayanamsa: 'KP ayanamsa', lagna: 'Lagna', moonSign: 'Chandra rashi', birthStar: 'Janm nakshatra', pada: 'pada',
      houseSystem: 'House system', placidus: 'Placidus',
      thPlanets: ['Grah', 'Degree', 'Rashi', 'Nakshatra', 'Star lord', 'Sub lord', 'Sub-sub lord', 'House', 'Motion'],
      thCusps: ['House', 'Cusp degree', 'Rashi', 'Rashi lord', 'Nakshatra', 'Star lord', 'Sub lord', 'Sub-sub lord'],
      retro: 'Retro', direct: 'Direct',
      roles: { ascSign: 'Lagna sign lord', ascStar: 'Lagna star lord', ascSub: 'Lagna sub lord', moonSign: 'Moon sign lord', moonStar: 'Moon star lord', moonSub: 'Moon sub lord', day: 'Day lord' },
      times: '×',
      sig: { a: 'A · Occupants ke star lords', b: 'B · Occupants', c: 'C · House lord ke star lord', d: 'D · House lord' },
      fallback: 'High latitude par Placidus houses nahi ban sake, isliye 30° ke equal cusps dikhaye gaye hain – house positions aur significators is case me approximate hain.',
      cuspNote: 'Placidus cusps · KP ayanamsa · mean Rahu-Ketu',
      horary: { title: 'Horary segment', sign: 'Rashi', signLord: 'Rashi lord', star: 'Nakshatra', starLord: 'Nakshatra lord', sub: 'Sub lord', subSub: 'Sub-sub lord', range: 'Degree range', alert: '1 se 249 ke beech number bharein.' },
      share: 'Link copy karein', copied: 'Link copy ho gaya'
    },
    alertDate: 'Please date bharein.', copied: 'Copy ho gaya'
  }
};

// अंक 1–9 का अर्थ (सभी भाषाओं में)
window.NUM_DATA = {
  hi: {
    1: { planet: 'Sun', trait: 'नेतृत्व, आत्मविश्वास और स्वतंत्र सोच। कभी-कभी अहं या जल्दबाज़ी पर संयम रखें।', color: 'लाल / नारंगी', day: 'रविवार', remedy: 'सूर्य को जल अर्पित करें, सुबह सूर्य नमस्कार; आत्मविश्वास बढ़ाने वाले कार्य करें।' },
    2: { planet: 'Moon', trait: 'संवेदनशील, कल्पनाशील और मिलनसार। मन के उतार-चढ़ाव और नींद पर ध्यान दें।', color: 'सफ़ेद / चाँदी', day: 'सोमवार', remedy: 'सोमवार शिव अभिषेक या जल अर्पण; माता-पिता और वृद्धों का सम्मान करें।' },
    3: { planet: 'Jupiter', trait: 'ज्ञान, उत्साह और शिक्षण की क्षमता। योजना और अनुशासन से सफलता मिलती है।', color: 'पीला / केसरिया', day: 'गुरुवार', remedy: 'गुरुवार को केले/चने की दान; विद्यार्थियों या शिक्षकों की सहायता करें।' },
    4: { planet: 'Rahu', trait: 'अलग सोच, तकनीक और खोज की प्रवृत्ति। भ्रम व जल्दबाज़ी से बचें, नियमित दिनचर्या रखें।', color: 'ग्रे / नीला', day: 'शनिवार', remedy: 'गणेश जी की पूजा और गणेश मंत्र; दिशा-भ्रम से बचने हेतु ध्यान व नियमितता।' },
    5: { planet: 'Mercury', trait: 'तेज़ बुद्धि, अच्छी वाणी और व्यापारिक समझ। एकाग्रता बनाए रखना सीखें।', color: 'हरा', day: 'बुधवार', remedy: 'बुधवार को हरे मूँग/हरी सब्ज़ी दान; विष्णु सहस्रनाम या बुध मंत्र का पाठ।' },
    6: { planet: 'Venus', trait: 'प्रेम, कला, आकर्षण और सुख-सुविधा की चाह। ज़रूरत से ज़्यादा भोग से संयम रखें।', color: 'सफ़ेद / गुलाबी', day: 'शुक्रवार', remedy: 'शुक्रवार लक्ष्मी पूजा; सफ़ेद वस्तु (चावल/दूध/शक्कर) का दान; कला के क्षेत्र में रचनात्मकता।' },
    7: { planet: 'Ketu', trait: 'आध्यात्मिकता, गहराई और शोध की प्रवृत्ति। अकेलेपन या उलझन से सजग रहें।', color: 'बैंगनी / धूसर', day: 'मंगलवार', remedy: 'गणेश जी की उपासना; ध्यान व आध्यात्मिक पाठ; कुत्तों को रोटी देना पारंपरिक उपाय है।' },
    8: { planet: 'Saturn', trait: 'अनुशासन, धैर्य और कर्मठता। देरी से निराश न हों – नियमितता ही शक्ति है।', color: 'नीला / काला', day: 'शनिवार', remedy: 'शनिवार को काले तिल/तेल का दान; हनुमान चालीसा; ज़रूरतमंदों की सेवा।' },
    9: { planet: 'Mars', trait: 'साहस, ऊर्जा और नेतृत्व। क्रोध व जल्दबाज़ी पर संयम रखें, ऊर्जा को रचनात्मक कार्यों में लगाएँ।', color: 'लाल / मैरून', day: 'मंगलवार', remedy: 'हनुमान जी की पूजा; मंगलवार को गुड़/मसूर दान; शारीरिक व्यायाम व अनुशासन।' }
  },
  en: {
    1: { planet: 'Sun', trait: 'Leadership, confidence and independent thinking. Watch out for ego or haste.', color: 'Red / Orange', day: 'Sunday', remedy: 'Offer water to the Sun, practise Surya Namaskar; take up confidence-building work.' },
    2: { planet: 'Moon', trait: 'Sensitive, imaginative and sociable. Take care of mood swings and sleep.', color: 'White / Silver', day: 'Monday', remedy: 'Offer water or do Shiv abhishek on Monday; respect parents and elders.' },
    3: { planet: 'Jupiter', trait: 'Knowledge, enthusiasm and ability to teach. Planning and discipline bring success.', color: 'Yellow / Saffron', day: 'Thursday', remedy: 'Donate bananas or chana on Thursday; help students or teachers.' },
    4: { planet: 'Rahu', trait: 'Unconventional thinking, technology and research. Avoid confusion and haste; keep a routine.', color: 'Grey / Blue', day: 'Saturday', remedy: 'Worship Ganesha and recite Ganesh mantra; meditation and regularity keep focus.' },
    5: { planet: 'Mercury', trait: 'Sharp intellect, good speech and business sense. Learn to stay focused.', color: 'Green', day: 'Wednesday', remedy: 'Donate green moong or vegetables on Wednesday; recite Budh mantra or Vishnu Sahasranama.' },
    6: { planet: 'Venus', trait: 'Love, art, charm and love of comfort. Avoid excess indulgence.', color: 'White / Pink', day: 'Friday', remedy: 'Lakshmi puja on Friday; donate white items (rice, milk, sugar); nurture creativity.' },
    7: { planet: 'Ketu', trait: 'Spirituality, depth and research. Stay aware of isolation or confusion.', color: 'Purple / Grey', day: 'Tuesday', remedy: 'Worship Ganesha; meditation and spiritual reading; feeding dogs is a traditional remedy.' },
    8: { planet: 'Saturn', trait: 'Discipline, patience and hard work. Do not lose heart over delays – regularity is your strength.', color: 'Blue / Black', day: 'Saturday', remedy: 'Donate black sesame or oil on Saturday; recite Hanuman Chalisa; serve the needy.' },
    9: { planet: 'Mars', trait: 'Courage, energy and leadership. Control anger and haste; channel energy into creative work.', color: 'Red / Maroon', day: 'Tuesday', remedy: 'Worship Hanuman; donate jaggery or masoor dal on Tuesday; exercise and discipline.' }
  }
};
window.NUM_DATA.hg = window.NUM_DATA.en;
