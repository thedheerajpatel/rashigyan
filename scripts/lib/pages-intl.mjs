// Page copy for English (en) and Hinglish (hg)

export const PAGES_EN = {
  kundli: {
    crumb: 'Kundli Calculator',
    eyebrow: 'Free tool · Calculated in your browser',
    h1: 'Create a free kundli – Janam Kundli Calculator',
    lead: 'Enter your birth date, time and place to instantly get your lagna, moon sign, birth nakshatra, tithi, navagraha positions, mahadasha and a preliminary Mangal Dosha check. Calculations run in your browser; place searches go to geocoding services.',
    labels: {
      name: 'Name (optional)', namePh: 'e.g. Rahul Sharma',
      day: 'Birth day', dayPh: 'e.g. 15', month: 'Birth month',
      year: 'Birth year', yearPh: 'e.g. 1990',
      hour: 'Birth hour (0–23)', minute: 'Birth minute (0–59)',
      city: 'Place of birth', cityPh: 'e.g. Delhi, Mumbai, Jaipur…',
      cityFallback: 'Please select a city from the suggestions. There is no Varanasi fallback; coordinates and historical timezone/DST are checked for every birthplace.',
      submit: 'Calculate kundli',
      tzNote: 'As per Indian Standard Time (IST) · Lahiri ayanamsa',
      privacy: 'Calculations run in your browser; place searches go to geocoding services. Birth details are sent to our AI server only if you explicitly consent and open AI chat.'
    },
    defaultCity: 'Delhi',
    cities: ['Delhi', 'Mumbai', 'Kolkata', 'Chennai', 'Bengaluru', 'Hyderabad', 'Jaipur', 'Lucknow', 'Patna', 'Ahmedabad', 'Pune', 'Bhopal', 'Varanasi', 'Nagpur', 'Surat', 'Kanpur', 'Jodhpur', 'Chandigarh', 'Guwahati', 'Ranchi', 'Raipur', 'Dehradun', 'Jammu', 'Amritsar', 'Srinagar', 'Kochi'],
    result: {
      summaryTitle: 'Kundli summary',
      planetsTitle: 'Planetary positions',
      planetsNote: 'Positions are computed from standard astronomical formulas up to degree precision. House numbers are counted from the lagna in the North Indian system.',
      dashaTitle: 'Vimshottari Mahadasha',
      mangalTitle: 'Mangal Dosha & gemstone',
      important: '<strong>Important:</strong> This calculation is for learning and general guidance. For major decisions such as marriage, investment or health, consult a qualified astrologer for a detailed reading. Always take expert advice before wearing any gemstone.',
      explainEyebrow: 'Understanding the basics',
      explainH2: 'Key parts of a kundli',
      cards: [
        ['Lagna', 'The sign rising on the eastern horizon at birth. It indicates the body, personality and direction of life.'],
        ['Moon sign & nakshatra', 'Significator of mind and emotions. Your birth nakshatra decides the Vimshottari mahadasha.'],
        ['Mahadasha', 'The time periods of planets that set the tone of different chapters of life.'],
        ['Nakshatra', 'The 27 lunar mansions reflect your core nature, planetary lord and karmic path.'],
        ['Houses (Bhava)', 'The 12 houses represent areas of life – money, family, career, marriage and more.'],
        ['Mangal Dosha', 'Mars in certain houses is considered a sign of delay in marriage – but it is only one factor.']
      ],
      faqs: [
        ['What do I need to create a kundli?', 'Date, time and place of birth. The more accurate the time, the more accurate the lagna and houses will be.'],
        ['What if I do not know my birth time?', 'Even without the lagna, the moon sign and nakshatra are nearly right (the moon can move to the next sign during the day). Check your birth certificate or ask family to find the exact time.'],
        ['Is this a standard Vedic astrology calculation?', 'It derives sidereal positions using the Lahiri ayanamsa and uses standard astronomical formulas for the sun, moon and lagna. Planetary positions are accurate to about 1°.'],
      ]
    },
    appName: 'Kundli Calculator',
    seoTitle: 'Free Kundli Calculator – Create Janam Kundli Online',
    seoDesc: 'Create a free kundli from your birth date, time and place – instant lagna, moon sign, nakshatra, tithi, navagraha, mahadasha and Mangal Dosha information.'
  },

  nakshatra: {
    crumb: '27 Nakshatras',
    eyebrow: 'Jyotish knowledge',
    h1: '27 Nakshatras – names, deities, nature and influence',
    lead: 'The nakshatra the moon occupies at birth is called your birth nakshatra. It shapes your core nature, emotions and the direction of your karma. Use the <a href="/kundli/">kundli calculator</a> to find yours.',
    note: '<strong>What is a nakshatra?</strong> The 360 degrees of the zodiac are divided into 27 equal parts; each part is 13°20′ and is called a nakshatra. Each nakshatra has four padas (quarters) of 3°20′ each.',
    labels: { deity: 'Deity', gana: 'Gana', lord: 'Lord', rashi: 'Sign' },
    seoTitle: '27 Nakshatras – Names, Deities, Nature and Birth Nakshatra Meaning',
    seoDesc: 'List of all 27 nakshatras – from Ashwini to Revati – with deity, gana, ruling planet and nature in simple English. Find your birth nakshatra.'
  },

  ratna: {
    crumb: 'Gemstone Guide',
    eyebrow: 'Remedies · Navaratna',
    h1: 'Gemstone Guide – which stone for which planet',
    lead: 'In Vedic astrology, the navaratna are considered a traditional means to balance planetary energies. Learn which gemstone is linked to which planet and sign, and what to check before wearing one.',
    tableHead: ['Gemstone', 'Planet', 'Sign', 'Metal', 'Main benefit (traditional)'],
    beforeH: 'Before wearing a gemstone',
    beforeItems: [
      '<strong>Check your chart:</strong> the stone should be of a beneficial planet, not an enemy or malefic one.',
      '<strong>Purity:</strong> choose a natural, untreated gemstone.',
      '<strong>Consecration:</strong> wear only after purification with Ganga water, milk and mantra.',
      '<strong>Metal and ring:</strong> get the metal and finger chosen for the planet with an astrologer.',
      '<strong>Blue Sapphire:</strong> never wear it without expert advice.'
    ],
    otherH: 'Gems are not the only remedies',
    otherP: 'Not everyone needs a gemstone. Simple remedies such as charity, mantra japa, fasting, lighting a diya and puja carry equal importance in tradition. If your budget is limited, start with these – see <a href="/puja/">puja and shanti remedies</a> and the <a href="/rudraksha/">rudraksha guide</a>.',
    cardsEyebrow: 'Selected gemstones',
    cardsH: 'See certified gemstones',
    gemCardText: 'Traditional gemstone for the planet {planet}. Certified, natural and untreated options.',
    gemPrice: 'From ₹599',
    note: 'Consult an astrologer before buying a gemstone. Links above may be affiliate links – we may earn a small commission on purchases at no extra cost to you.',
    seoTitle: 'Gemstone Guide – Navaratna, Planets, Signs, Metals and Wearing Rules',
    seoDesc: 'Which gemstone is for which planet and sign – a complete guide to Ruby, Pearl, Red Coral, Emerald, Yellow Sapphire, Diamond, Blue Sapphire, Hessonite and Cat\'s Eye.'
  },

  rudraksha: {
    crumb: 'Rudraksha Guide',
    eyebrow: 'Remedies · Rudraksha',
    h1: 'Rudraksha Guide – which mukhi is for whom',
    lead: 'Rudraksha is considered a blessing of Shiva and a simple means of planetary peace. Its presiding deity and benefit differ according to the number of mukhis (faces). Learn which rudraksha might suit you.',
    tableHead: ['Rudraksha', 'Presiding deity', 'Traditional benefit'],
    rulesH: 'Simple rules for wearing',
    rules: [
      'Wear on a Monday or Shivratri after bathing, chanting "Om Namah Shivaya".',
      'Wear the mala around the neck or on the wrist using a rudraksha thread.',
      'You do not have to remove it while bathing, but avoid soap and oil.',
      'Offer water to the Shivling every Monday and on Shivratri.',
      'Do not wear it during menstruation, or remove it then.'
    ],
    cautionH: 'Is any caution needed?',
    cautionP: '5 Mukhi rudraksha is generally considered safe for everyone. For 1 Mukhi, 7 Mukhi and other special rudrakshas, take expert advice. Avoid fake or treated beads – buy rudraksha only from a producer recognised by the Ministry of Chemicals and Fertilizers, Government of India.',
    cardsEyebrow: 'Selected rudraksha',
    cardsH: 'See pure rudraksha',
    cards: [
      ['5 Mukhi Rudraksha Mala', 'Suitable for everyone, the most popular for general well-being and peace.', 'From ₹299'],
      ['Siddha Rudraksha Mala, 108 beads', 'Pure rudraksha mala for japa and puja.', 'From ₹399'],
      ['1 Mukhi Rudraksha', 'Rare and powerful – for meditation and sadhana.', 'From ₹2,499']
    ],
    note: 'Links above may be affiliate links – we may earn a small commission on purchases at no extra cost to you.',
    seoTitle: 'Rudraksha Guide – Meaning of 1 to 14 Mukhi Rudraksha and Wearing Rules',
    seoDesc: 'From 1 Mukhi to 14 Mukhi rudraksha – deity, benefits and rules for wearing in simple English. Learn which rudraksha might suit you.'
  },

  puja: {
    crumb: 'Puja & Shanti Remedies',
    eyebrow: 'Remedies · Puja',
    h1: 'Puja and planetary shanti remedies – when and why',
    lead: 'Among astrological remedies, puja, charity and mantra japa are considered the safest and simplest means – they do not need expensive gemstones. Learn which puja is traditionally suggested in which situation.',
    whenLabel: 'When:',
    howLabel: 'Method:',
    homeNote: '<strong>Simple home remedies (no cost):</strong> Offer water to the Sun from a copper vessel at sunrise · offer water to the Shivling on Mondays · light a diya before Goddess Lakshmi on Fridays · read Hanuman Chalisa on Tuesdays · donate food to someone in need. Practising these regularly itself brings steadiness to the mind.',
    cardsEyebrow: 'Puja services',
    cardsH: 'Puja by experienced pandits',
    cardsP: 'Have a puja performed with an online sankalp – many options with video/photos and prasad.',
    cards: [
      ['Navagraha Shanti Puja', 'Online/offline puja by experienced pandits, with sankalp and prasad.', 'From ₹999'],
      ['Mangal Dosha Nivaran Puja', 'Special ritual for marriage delays and Manglik dosha.', 'From ₹1,499'],
      ['Shani Shanti Puja', 'Shanti ritual for Shani Sade Sati and Dhaiya.', 'From ₹1,299']
    ],
    note: 'Links above may be affiliate links – we may earn a small commission on bookings at no extra cost to you.',
    seoTitle: 'Puja and Planetary Shanti Remedies – Navagraha, Mangal Dosha, Shani Shanti',
    seoDesc: 'Navagraha Shanti, Mangal Dosha Nivaran, Shani Shanti and Lakshmi puja – which puja to do in which situation, plus simple home remedies.'
  },

  panchang: {
    crumb: "Today's Panchang",
    eyebrow: 'Daily Panchang · By city',
    h1: "Today's Panchang – Tithi, Nakshatra, Rahu Kaal and Choghadiya",
    lead: 'See tithi, nakshatra, yoga, karana, sunrise-sunset, Rahu Kaal, Abhijit Muhurat and the day\'s Choghadiya for any date and city in one place. Calculated in your browser as per Indian Standard Time (IST).',
    labels: {
      date: 'Date', city: 'City', cityPh: 'e.g. Delhi, Mumbai, Jaipur…', submit: 'View Panchang',
      cityFallback: 'Please select a city from the suggestions. There is no Varanasi fallback; latitude, longitude and timezone must verify before calculating.',
      tzNote: 'Sunrise-sunset for your selected city · IST'
    },
    todayTitle: "Today's Panchang", todayNote: 'As at sunrise · Delhi',
    staticLabels: { sunrise: 'Sunrise', sunset: 'Sunset', tithi: 'Tithi', nakshatra: 'Nakshatra', yoga: 'Yoga', karana: 'Karana', rahu: 'Rahu Kaal', moonRashi: 'Moon sign' },
    result: {
      statsTitle: "Day at a glance", coreTitle: 'Tithi, Nakshatra, Yoga and Karana', coreHead: ['Element', 'Name', 'Ends (IST)'],
      kaalTitle: 'Rahu Kaal, Yamaganda, Gulika and Abhijit', chogTitle: "Day's Choghadiya",
      share: 'Copy link',
      resultNote: 'Tithi, nakshatra, yoga and karana at sunrise are taken as the panchang of the day; their end times are computed from that instant. Changing the city may shift times by a few minutes. For major events like marriage or griha pravesh, have the muhurat fixed by a qualified pandit.'
    },
    explainEyebrow: 'Understanding the panchang', explainH2: 'Key elements of the panchang',
    cards: [
      ['Tithi', 'Every 12° increase between the Moon and the Sun forms one tithi – 15 in Shukla Paksha (Pratipada to Purnima) and 15 in Krishna Paksha (Pratipada to Amavasya).'],
      ['Nakshatra', 'The lunar mansion of the day among the 27 nakshatras, its pada and end time – used in muhurats for marriage, naming and travel.'],
      ['Yoga and Karana', 'The 27 yogas and 11 karanas formed by the Sun-Moon positions – the traditional markers of a day\'s auspicious or inauspicious character.'],
      ['Rahu Kaal', 'An inauspicious period obtained by dividing the day into eight equal parts, varying by weekday. Tradition advises avoiding new beginnings and travel in this window.'],
      ['Abhijit Muhurat', 'About 48 minutes around the midpoint between sunrise and sunset – the auspicious midday muhurat considered suitable for general good work.'],
      ['Choghadiya', 'The span from sunrise to sunset divided into eight parts, each named – Amrit, Labh and Shubh are auspicious, while Kaal, Rog, Udveg and Chal are inauspicious.']
    ],
    faqs: [
      ['What is a panchang?', 'A panchang has five elements – vara (weekday), tithi, nakshatra, yoga and karana. Along with sunrise-sunset, Rahu Kaal and Choghadiya, it is used to plan the day\'s activities.'],
      ['What should be avoided during Rahu Kaal?', 'Tradition advises postponing new beginnings, auspicious work, travel and major purchases during Rahu Kaal. It lasts about 90 minutes each day and changes by weekday. It is not treated as a barrier for prayer or work already in progress.'],
      ['How are sunrise and sunset calculated?', 'From astronomical formulas using your selected city\'s latitude and longitude in Indian Standard Time. They are accurate to about 1–2 minutes; local terrain can shift sunrise or sunset by a few minutes.'],
      ['Is the panchang the same for every city?', 'Tithi, nakshatra, yoga and karana change at nearly the same instant across the country, but sunrise-sunset – and therefore Rahu Kaal and Choghadiya timings – differ by a few minutes from city to city.']
    ],
    seoTitle: "Today's Panchang – Tithi, Nakshatra, Rahu Kaal, Abhijit Muhurat and Choghadiya",
    seoDesc: "Today's panchang in plain English – tithi, nakshatra, yoga, karana, sunrise-sunset, Rahu Kaal, Abhijit Muhurat and Choghadiya for your city. Free daily panchang."
  },

  milan: {
    crumb: 'Kundli Milan',
    eyebrow: 'Ashtakoot Guna Milan · 36 Gunas',
    h1: 'Kundli Milan – 36 Guna Ashtakoot Match for Marriage',
    lead: 'Enter the groom\'s and bride\'s birth date, time and place to instantly see the traditional 36-guna Ashtakoot match – Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot and Nadi – along with an initial Mangal Dosha indication.',
    boyTitle: "Groom's (Boy's) details", girlTitle: "Bride's (Girl's) details",
    labels: {
      name: 'Name (optional)', namePh: 'e.g. Rahul', date: 'Date of birth', time: 'Time of birth',
      city: 'Birth place (city)', cityPh: 'e.g. Delhi', submit: 'Check Guna Milan',
      note: 'The more accurate the birth time, the more accurate the moon sign and nakshatra.',
      privacy: 'Matching runs in your browser; city searches use geocoding services. Both charts are sent to our AI server only if you consent and click the AI Couple Report button.'
    },
    result: {
      kootasTitle: 'Ashtakoot breakdown', mangalTitle: 'Mangal Dosha (preliminary check)',
      mangalNote: 'This is only a preliminary indication from Lagna and the Moon. Have the full chart reviewed by an astrologer for Mars\'s sign, aspects and the rules of exception.',
      notesTitle: 'Points to note and simple remedies', share: 'Copy link', reset: 'New calculation', copied: 'Link copied',
      resultNote: 'Ashtakoot matching is traditional guidance, not a final verdict. 18–24 gunas is average, 25–31 good and 32–36 excellent; the full chart, dasha and dosha exceptions are also considered alongside the score.'
    },
    remedyEyebrow: 'Remedies and shanti', remedyH: 'Options for Mangal Dosha and planetary peace',
    remedyP: 'When a dosha shows in the match, tradition first prescribes simple remedies – Hanuman puja, mantra japa and charity – and then a shanti puja. Consult a qualified astrologer before fixing a wedding date.',
    remedyCards: [
      ['puja', 'Mangal Dosha Nivaran Puja', 'Special ritual for marriage delays and Manglik dosha.', 'From ₹1,499'],
      ['puja', 'Navagraha Shanti Puja', 'Navagraha ritual for planetary peace in both charts.', 'From ₹999'],
      ['puja', 'Shani Shanti Puja', 'Shanti ritual for Shani Sade Sati or Dhaiya.', 'From ₹1,299']
    ],
    remedyNote: 'Links above may be affiliate links – we may earn a small commission on bookings at no extra cost to you.',
    remedyMore: 'See all pujas and home remedies →',
    explainEyebrow: 'Understanding Ashtakoot', explainH2: 'The eight kootas of 36 gunas',
    cards: [
      ['Varna (1 guna)', 'Equality of temperament and values based on the moon sign. Tradition considers the groom\'s varna equal to or higher than the bride\'s as favourable.'],
      ['Vashya (2 gunas)', 'Mutual influence and harmony based on the sign. 2 gunas in the same vashya group, 1 or 1.5 in some combinations.'],
      ['Tara (3 gunas)', 'The tara count between the birth nakshatras. Full 3 gunas when both directions fall in favourable taras (Sampat, Kshema, Sadhaka, Mitra, Ati-Mitra).'],
      ['Yoni (4 gunas)', 'The 14 yonis derived from the birth nakshatra and their mutual compatibility – a traditional indicator of physical and emotional intimacy.'],
      ['Graha Maitri (5 gunas)', 'Friendship between the lords of the moon signs. Full 5 gunas for friend or neutral lords, less or zero for enemies.'],
      ['Gana (6 gunas)', 'Deva, Manushya or Rakshasa gana from the birth nakshatra. More gunas for the same or compatible gana; it reveals temperament.'],
      ['Bhakoot (7 gunas)', 'The relative distance between the moon signs. 2/12, 5/9 or 6/8 positions form Bhakoot dosha and score zero.'],
      ['Nadi (8 gunas)', 'Adi (Vata), Madhya (Pitta) and Antya (Kapha) nadi from the birth nakshatra. Full 8 gunas for different nadi; the same nadi is Nadi dosha.']
    ],
    faqs: [
      ['How are the 36 gunas counted in kundli milan?', 'The eight kootas have different maximum marks – Varna 1, Vashya 2, Tara 3, Yoni 4, Graha Maitri 5, Gana 6, Bhakoot 7 and Nadi 8 – adding up to 36. Here the calculation is based on both persons\' moon sign and nakshatra at their birth time.'],
      ['How many gunas are considered good?', 'Tradition rates 18–24 as average, 25–31 as good and 32–36 as excellent. Below 18, a full chart review and dosha parihara check are considered necessary before marriage.'],
      ['Does Nadi or Bhakoot dosha mean marriage is not possible?', 'No. Tradition describes parihara and shanti remedies for them, and many conditions cancel the dosha – for example, the same nakshatra with different signs. Only a qualified astrologer can give a final view after seeing the full charts.'],
      ['What is Mangal Dosha (Manglik)?', 'When Mars is in the 1st, 4th, 7th, 8th or 12th house from Lagna or the Moon, it is called Mangal Dosha. It is only one factor – Mars\'s sign, aspects, strength and the matching of both charts reduce or increase its effect.']
    ],
    seoTitle: 'Kundli Milan – 36 Guna Ashtakoot Guna Milan Calculator',
    seoDesc: 'Free kundli milan from the groom\'s and bride\'s birth date, time and place – Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot and Nadi gunas (36), Nadi/Bhakoot dosha and Mangal Dosha in plain English.'
  },

  sadesati: {
    crumb: 'Sade Sati Calculator',
    eyebrow: 'Shani transit · Sade Sati and Dhaiya',
    h1: 'Sade Sati and Dhaiya Calculator – When It Starts, When It Ends',
    lead: 'Select your moon sign to see when Saturn\'s Sade Sati (rising, peak, setting) and Dhaiya periods begin and end, which phase is running now and what comes next. Based on Saturn\'s actual sidereal transit (Lahiri ayanamsa).',
    labels: {
      selectLabel: 'Select your Moon sign', placeholder: '— Select Moon sign —', submit: 'View status',
      note: 'Not sure of your moon sign? Find the Moon\'s sign at your birth in a minute with the <a href="/kundli/">free kundli calculator</a>.',
      tzNote: 'Saturn\'s sidereal motion, Lahiri · periods from 1985–2070'
    },
    result: {
      ssTitle: 'Sade Sati periods', dhaiyaTitle: 'Dhaiya periods',
      ssNote: 'In each period Saturn transits the 12th, 1st and 2nd house from the moon sign in turn – these are the rising, peak and setting phases.',
      dhaiyaNote: 'In Dhaiya, Saturn stays in the 4th house (first dhaiya) or 8th house (second dhaiya) from the moon sign, for about two and a half years each.',
      share: 'Copy link',
      resultNote: 'The effect of Sade Sati and Dhaiya is not decided by the sign alone – lagna, Saturn\'s position in the chart, dasha and other planetary combinations increase or reduce it. This calendar shows only the timing; Saturn is the planet of discipline, service and patience, so focus on steady effort and simple remedies instead of worry.'
    },
    remedyEyebrow: 'Simple remedies for Shani', remedyH: 'What to do during Sade Sati',
    remedyP: 'Tradition considers a regular routine, service and charity the safest remedies for Saturn – donating black sesame or oil on Saturdays, reciting Hanuman Chalisa, helping those in need and chanting Shani mantras. Consult a qualified astrologer before any puja or gemstone.',
    remedyCards: [
      ['puja', 'Shani Shanti Puja', 'Shani shanti ritual for Sade Sati and Dhaiya.', 'From ₹1,299'],
      ['puja', 'Navagraha Shanti Puja', 'Navagraha shanti ritual for multiple unfavourable planetary influences.', 'From ₹999'],
      ['rudraksha', '5 Mukhi Rudraksha Mala', 'The most popular rudraksha for Shiva\'s grace and mental peace.', 'From ₹299']
    ],
    remedyNote: 'Links above may be affiliate links – we may earn a small commission on purchases or bookings at no extra cost to you.',
    remedyMore: 'See all pujas and home remedies →',
    explainEyebrow: 'Understanding Sade Sati', explainH2: 'Sade Sati, Dhaiya and Saturn\'s transit',
    cards: [
      ['What is Sade Sati?', 'When Saturn transits the 12th, 1st and 2nd houses from your moon sign in succession, it forms a period of about seven and a half years known as Sade Sati.'],
      ['Three phases', 'In the first phase (rising) Saturn is in the 12th from the Moon, in the second (peak) it is on the moon sign, and in the third (setting) it is in the 2nd. The peak phase demands the most attention.'],
      ['What is Dhaiya?', 'Saturn\'s transit in the 4th house from the moon sign is the first Dhaiya and in the 8th house the second Dhaiya – about two and a half years each. It is considered a milder period than Sade Sati.'],
      ['When does Saturn change signs?', 'Saturn stays in a sign for about two and a half years on average, but when retrograde it sometimes returns to the previous sign. That is why a period may look split or longer in the calendar.'],
      ['What precautions help during Sade Sati?', 'Avoid hasty big decisions, take care of health and sleep, keep spending balanced and stay away from disputes. This period tests discipline, effort and patience – the right habits become stronger here.'],
      ['Is Sade Sati always harmful?', 'No. If Saturn is strong or well placed, the same period can bring the reward of hard work, promotion, responsibility and lasting success. Its effect should always be judged from the full chart and dasha.']
    ],
    faqs: [
      ['How many years does Sade Sati last?', 'Usually about seven and a half years (7.5 years) – each phase around two and a half years. Due to Saturn\'s retrograde motion, the period can be a few months longer for some signs; this calculator shows those actual transit dates.'],
      ['Is Sade Sati seen from the moon sign or the sun sign?', 'Tradition reads Sade Sati and Dhaiya from the moon sign, because the Moon governs the mind and emotions. Some also look from the lagna, but the primary calculation is from the moon sign.'],
      ['What is the difference between Dhaiya and Sade Sati?', 'Sade Sati is a ~7.5-year period spread over three houses (12th, 1st and 2nd), while Dhaiya is a ~2.5-year period in a single house (4th or 8th). They occur at different times.'],
      ['Should I wear a gemstone during Sade Sati?', 'Do not wear any gemstone, including Blue Sapphire, without examining the full chart and advice from a qualified astrologer. It is considered better to first prioritise safer remedies such as charity, service, mantra japa and puja.']
    ],
    seoTitle: 'Sade Sati Calculator – Shani Sade Sati and Dhaiya Dates',
    seoDesc: 'Select your moon sign to see when Sade Sati starts and ends, which phase is running now and your Dhaiya periods – with simple remedies for Shani.'
  },

  numerology: {
    crumb: 'Numerology',
    eyebrow: 'Numerology · Mulank, Bhagyank, Namank',
    h1: 'Numerology Calculator – Mulank, Bhagyank and Namank',
    lead: 'Enter your date of birth and (optionally) your name to see your Mulank, Bhagyank, Namank, ruling planet, nature, lucky number-colour-day and simple remedies. Calculated instantly in your browser.',
    labels: {
      nameLabel: 'Name (in English letters – for Namank, optional)', namePh: 'e.g. DHEERAJ', dateLabel: 'Date of birth', submit: 'Read my numbers',
      note: 'For Namank, write the name in English letters (A=1, B=2 … I=9, then the pattern repeats).',
      privacy: 'Your date of birth and name are calculated locally in your browser and are not stored on our servers.'
    },
    result: {
      mainTitle: 'Your core numbers', luckyTitle: 'Lucky indicators', gridTitle: 'Digit grid of your birth date',
      detailTitle: 'Nature and remedies', share: 'Copy link', copied: 'Link copied',
      resultNote: 'Numerology is traditional guidance – a simple way to understand your nature and lucky indicators, not a final verdict on destiny. For major decisions, consult the full kundli and a qualified astrologer.'
    },
    explainEyebrow: 'Understanding numerology', explainH2: 'Difference between Mulank, Bhagyank and Namank',
    cards: [
      ['Mulank (Psychic Number)', 'The birth day reduced to a single digit – e.g. for the 18th, 1+8=9. It describes natural temperament, attitude and everyday thinking.'],
      ['Bhagyank (Destiny Number)', 'The sum of all digits of the full birth date – day, month and year. It indicates the life path, destiny and long-term direction.'],
      ['Namank (Name Number)', 'The number derived from the English letters of your name, with A=1 to I=9. It reflects outer identity, expression and first impressions.'],
      ['Ruling planet and lucky indicators', 'Each number 1–9 has a ruling planet – Sun, Moon, Jupiter, Rahu, Mercury, Venus, Ketu, Saturn and Mars. Lucky colours, days and simple remedies follow from it.'],
      ['Why does the same number keep returning?', 'Digits are reduced to a single number (digital root), so 9, 18 and 27 all give Mulank 9. The count of digits in the birth date also shows which number repeats most in a person\'s life.']
    ],
    faqs: [
      ['What is the difference between Mulank and Bhagyank?', 'Mulank is formed only from the birth day and shows natural temperament; Bhagyank is formed from the full birth date (day+month+year) and indicates life path and destiny. Together they give a fuller picture of personality.'],
      ['How is Namank calculated?', 'The letters of the English name are added in the order A=1, B=2 … I=9, J=1 … R=9, S=1 … Z=8, and the digits are then reduced to one number. Changing the spelling of the name can change the Namank.'],
      ['Do lucky numbers, colours and days really work?', 'These are traditional indicators people use to support confidence and daily routine. Treat them as psychological anchors – do not base any major decision, investment or treatment on numerology alone.'],
      ['Do I need to change my name?', 'No. Numerology often suggests changing the spelling of a name to "fix" the Namank, but it is optional. It is more practical to focus on your positive traits and remedies than on changing your name.']
    ],
    seoTitle: 'Numerology Calculator – Find Mulank, Bhagyank and Namank',
    seoDesc: 'Free numerology from your date of birth and name – Mulank, Bhagyank, Namank, ruling planet, nature, lucky number, colour, day and simple remedies in plain English.'
  },

  kp: {
    crumb: 'KP Astrology',
    eyebrow: 'Krishnamurti Paddhati · Star-sub lords · Placidus houses',
    h1: 'KP Astrology Calculator – Krishnamurti Paddhati Birth Chart',
    lead: 'Enter your birth date, time and place to get your KP ayanamsa, lagna, rashi and nakshatra, star-sub-sub lords of the planets, Placidus cusps, significators, ruling planets and the KP Horary 249 lookup. Everything is calculated in your browser.',
    labels: {
      name: 'Name (optional)', namePh: 'e.g. Rahul Sharma',
      date: 'Date of birth', time: 'Time of birth', city: 'Place of birth', cityPh: 'e.g. Delhi, Mumbai, Jaipur…',
      cityFallback: 'Please select a city from the suggestions. There is no Varanasi fallback; every place uses its verified latitude, longitude and historical timezone/DST.',
      submit: 'Create KP chart',
      tzNote: 'Local historical timezone/DST · KP ayanamsa (~Lahiri − 0°05′33″ Newcomb / − 0°06′44″ Old) · Placidus houses',
      privacy: 'Chart math runs in your browser; city search uses geocoding services. Chart data is sent to our AI server only when you consent and submit an AI chat question.',
      horaryNum: 'Horary number (1–249)', horaryHint: 'Hold your question in mind and pick a number from 1 to 249.',
      horarySubmit: 'Show horary segment', horaryAlert: 'Please enter a number between 1 and 249.'
    },
    defaultCity: 'Delhi',
    result: {
      summaryTitle: 'KP chart summary',
      planetsTitle: 'Planetary positions in KP',
      cuspsTitle: 'House cusps – Placidus',
      rpTitle: 'Ruling planets',
      sigTitle: 'House significators',
      houseLabel: 'Choose house',
      share: 'Copy link', copied: 'Link copied',
      planetsNote: 'Houses are fixed by Placidus cusps, not by signs. Rahu and Ketu are mean nodes; a negative speed is shown as retrograde.',
      sigNote: 'A: star lords of occupants · B: occupants · C: star lord of the house lord · D: house lord. Rahu and Ketu act as agents of their sign, star and sub lords.',
      rpNote: 'Sign, star and sub lords of the lagna and Moon, plus the day lord – a planet that appears more often is considered stronger.',
      resultNote: 'KP ayanamsa here is roughly 0°05′33″ (KP Newcomb default) to 0°06′44″ (KP Old) below our Lahiri value — NOT 5°48′40″. Planets use astronomy-engine (VSOP87+ELP). Have critical charts reviewed by a qualified astrologer; this tool is informational only, not a prediction or guarantee.'
    },
    horary: {
      eyebrow: 'KP Horary',
      h2: 'KP Horary 249 – sign, nakshatra and sub lord from a number',
      p: 'The horary table has 249 segments – star-sub divisions cut at sign boundaries. Hold your question, choose a number and see its sign, sign lord, nakshatra, star lord, sub lord and sub-sub lord.',
      note: 'This is only a lookup of the horary table. A real KP horary reading also weighs the question house, significators, ruling planets and dasha – consult a qualified astrologer.'
    },
    explainEyebrow: 'Understanding KP', explainH2: 'What KP astrology is and how to read it',
    cards: [
      ['KP ayanamsa and Placidus houses', 'KP uses an ayanamsa about 0°05′33″–0°05′49″ (~6 arcminutes, not 5°48′) less than Lahiri, along with Placidus house cusps. House boundaries can therefore fall away from sign boundaries, and a planet may sit in a house outside its own sign.'],
      ['Nakshatra, sub and sub-sub lords', 'Each nakshatra spans 13°20′ and is divided into nine sub parts in Vimshottari proportion. The sub lord shows the direction a matter takes; the sub-sub lord gives a finer clue.'],
      ['Ruling planets (RP)', 'The sign, star and sub lords of the lagna and Moon, together with the day lord, form the ruling planets. A planet that appears more than once is stronger – KP horary uses this to confirm the answer.'],
      ['House significators', 'Which planets carry a house\'s work is read at four levels: star lords of the occupants (A), the occupants themselves (B), the star lord of the house lord (C) and the house lord (D).'],
      ['KP Horary 249', 'The horary table has 249 segments cut at sign boundaries. A number gives its sign, sign lord, nakshatra, star lord, sub lord and sub-sub lord – the starting point of horary analysis.']
    ],
    faqs: [
      ['What is the main difference between KP and traditional Vedic astrology?', 'KP judges through star-sub lords and Placidus houses, while traditional Parashari astrology leans more on sign houses, yogas and dasha. Both are valid within their own tradition; the reading can point in different directions.'],
      ['How accurate is the KP ayanamsa used here?', 'The classic KP difference is about 0°05′49″ (~6 arcminutes). Our default KP-Newcomb mode evaluates to 23°45′37.96″ at J2000.0 (~0°05′33″ below our linear Lahiri approximation), and KP Old is 0°06′44″ below it. We do not claim verified parity with Swiss Ephemeris because Swiss Ephemeris is not run here.'],
      ['Why do the house cusps not match the signs?', 'KP uses Placidus cusps, which do not fall on 30° sign boundaries. House 1 may begin at the end of Gemini instead of Cancer – that is normal in KP, and significators are built from these cusps.'],
      ['Does horary 249 directly give a yes or no?', 'No. The horary number gives the sign, nakshatra and sub lords; the yes/no judgement combines the question house, significators, ruling planets and dasha. This tool only provides the table and basic details.']
    ],
    seoTitle: 'KP Astrology Calculator – Krishnamurti Chart, Sub Lords and Horary 249',
    seoDesc: 'Free KP astrology calculator: KP ayanamsa, Placidus house cusps, star-sub-sub lords of the planets, significators, ruling planets and KP Horary 249 – calculated in your browser.'
  },

  about: {
    crumb: 'About Us',
    title: 'About Us',
    h1: 'About Dheeraj Astro Guru',
    desc: 'Dheeraj Astro Guru is a modern, plain-language astrology platform – daily rashifal, a free kundli calculator and trustworthy guidance on remedies.',
    body: `
<p>Astrology is a centuries-old tradition in India, yet much of what is available online today is either hopelessly confusing or sold through fear. <strong>{brand}</strong> exists to bridge that gap – in plain language, without fear and without false promises.</p>
<h2>What we offer</h2>
<ul>
  <li><strong>Daily rashifal:</strong> love, career, money and health forecasts for all 12 moon signs every day.</li>
  <li><strong>Kundli calculator:</strong> instantly calculate lagna, moon sign, nakshatra, navagraha positions, mahadasha and Mangal Dosha from your birth date, time and place – completely free.</li>
  <li><strong>Knowledge and remedies:</strong> simple guides to the 27 nakshatras, navaratna, rudraksha and puja.</li>
</ul>
<h2>How we calculate</h2>
<p>Kundli calculations use the sidereal system based on the Lahiri ayanamsa, and the positions of the sun, moon and planets are derived from standard astronomical formulas. The entire calculation happens in your browser – your birth details are never stored with us.</p>
<h2>A word of honesty</h2>
<p>Astrology is a traditional discipline and a tool for guidance – it is not scientifically proven prediction. We never use fear to sell anything, nor do we claim to cure any disease with astrology. Our content is for education and cultural interest only.</p>
<p>For suggestions, complaints or collaboration, <a href="/contact/">contact us</a>.</p>
`
  },

  contact: {
    crumb: 'Contact',
    title: 'Contact Us',
    h1: 'Contact Us',
    desc: 'Email us with questions, suggestions or to report an error.',
    body: `
<p>Your questions, suggestions and complaints matter to us. We usually try to reply within 24–48 hours.</p>
<div class="card" style="max-width:480px">
  <h2 style="font-size:1.25rem">Email</h2>
  <p style="font-family:var(--sans);font-size:1.05rem"><a href="mailto:{email}">{email}</a></p>
  <p class="muted" style="font-size:.88rem;margin-bottom:0">Use this address for advertising, partnership or content enquiries too.</p>
</div>
<h2>What to include</h2>
<ul>
  <li>If you spot incorrect information on a page, share the page link and the error.</li>
  <li>For kundli calculation complaints, include your birth date/time/place (optional – think before sharing personal details).</li>
  <li>For advertising or collaboration proposals, write a clear subject line.</li>
</ul>
<p class="note-box"><strong>Please note:</strong> For personal consultation enquiries you may message our official WhatsApp number shown below. Never share passwords, government IDs, or bank details, and verify carefully before making any payment.</p>
`
  },

  privacy: {
    crumb: 'Privacy Policy',
    title: 'Privacy Policy',
    h1: 'Privacy Policy',
    desc: 'Dheeraj Astro Guru respects your privacy. Learn what data we collect and how we use it.',
    body: `
<p>This privacy policy explains how {brand} ({url}) handles your information. By using the site you agree to this policy.</p>
<h2>1. Calculators, Geocoding & AI Chat Data Flow</h2>
<p>Kundli, Panchang, Milan, Sade Sati, Numerology and KP <strong>chart calculations run locally in your browser</strong>. Saved family/client profiles and chat preferences stay in your device's localStorage.</p>
<ul>
  <li><strong>Birthplace search (/api/places):</strong> City queries you type are sent via Cloudflare to Photon (Komoot), Nominatim (OpenStreetMap), and Open-Meteo solely to resolve latitude, longitude and IANA timezone.</li>
  <li><strong>AI Chat & Couple Report (/api/kp-chat, /api/milan-ai):</strong> Only after you tick the consent checkbox and send a message, your computed chart data (birth date, time, coordinates/UTC), question, and optional context are sent via Cloudflare to Google Gemini API (or Cloudflare Workers AI fallback) to generate the reply. Do not enter passwords, government IDs, or sensitive medical/legal records.</li>
  <li><strong>Anonymous feedback, funnel counters & rate limiting:</strong> Optional 👍/👎 votes and daily aggregate step counts only (<code>form_started</code>, <code>chart_created</code>, <code>question_asked</code>, <code>error</code> plus language code) are stored in Cloudflare D1 with no name, birth details, question text, device ID, or IP address so we can spot where users drop off. To prevent abuse, only a SHA-256 hash of the IP address is stored temporarily in rate-limit window counters (raw IP addresses are not stored).</li>
</ul>
<h2>2. Cookies and advertising</h2>
<p>We may use third-party advertising networks (such as Google AdSense) to display ads. Third-party vendors, including Google, may use cookies to show ads based on your interests. You can turn off personalised ads through Google's <a href="https://adssettings.google.com/" rel="nofollow noopener" target="_blank">Ads Settings</a> or opt out at <a href="https://www.aboutads.info/" rel="nofollow noopener" target="_blank">aboutads.info</a>.</p>
<h2>3. Analytics</h2>
<p>To understand site performance we may collect generic, anonymous usage data (such as page views). This data is not linked to any individual's identity.</p>
<h2>4. Affiliate links</h2>
<p>Some product links on the site may be affiliate links. If you buy through such a link, we may earn a commission that helps run the site – at no extra cost to you. Partner sites have their own privacy policies.</p>
<h2>5. Children's privacy</h2>
<p>This site does not knowingly collect any personal information from children under 13 years of age.</p>
<h2>6. Your rights</h2>
<p>You can contact us to ask whether we hold any data about you, or request that it be deleted. Email: <a href="mailto:{email}">{email}</a>.</p>
<h2>7. Changes</h2>
<p>This policy may be updated from time to time. Changes will appear on this page with a "Last updated" date.</p>
`
  },

  terms: {
    crumb: 'Terms & Conditions',
    title: 'Terms & Conditions',
    h1: 'Terms & Conditions',
    desc: 'Terms for using Dheeraj Astro Guru.',
    body: `
<p>Please read these terms carefully before using {brand} ({url}). Continuing to use the site means you agree to these terms.</p>
<h2>1. Nature of the service</h2>
<p>This site provides astrological information, general forecasts and calculation tools. The content is for information and education only.</p>
<h2>2. No guarantee</h2>
<p>Astrological forecasts are not guarantees about the future. We do not guarantee the accuracy of any outcome, benefit or event. Kundli calculations are based on simplified astronomical formulas and may contain errors.</p>
<h2>3. User responsibility</h2>
<p>You are fully responsible for any decision (medical, legal, financial, marital, etc.) taken on the basis of astrological information. We will not be liable for any loss.</p>
<h2>4. Intellectual property</h2>
<p>The site's content, design and code are the property of {brand}. Commercial reproduction without permission is prohibited; personal use and fair quotation (with a source link) are permitted.</p>
<h2>5. Third-party links</h2>
<p>The site may contain links to external websites (partner products, puja services, etc.). We are not responsible for their content, prices or services.</p>
<h2>6. Changes</h2>
<p>We may update these terms at any time. The latest version will remain available on this page.</p>
`
  },

  disclaimer: {
    crumb: 'Disclaimer',
    title: 'Disclaimer',
    h1: 'Disclaimer',
    desc: 'Important clarification about the use of information on Dheeraj Astro Guru.',
    body: `
<p>All content published on {brand} – rashifal, kundli calculations, nakshatra, gemstone, rudraksha and puja information – is <strong>for general information and cultural/religious interest only</strong>.</p>
<h2>What this is not</h2>
<ul>
  <li>This is <strong>not medical advice</strong>. For any illness, pain or health issue, see a qualified doctor. Do not treat astrological remedies as a substitute for medicine or treatment.</li>
  <li>This is <strong>not legal or financial advice</strong>. For investments, taxes or legal matters, consult a registered professional.</li>
  <li>This is <strong>not a guarantee of the future</strong>. Rashifal is based on general tendencies; individual situations differ.</li>
  <li>Kundli calculations are done in your browser from simple astronomical formulas; this is not a replacement for professional ephemeris-based software.</li>
</ul>
<h2>Gemstones, rudraksha and puja</h2>
<p>Consult a qualified astrologer before deciding to wear a gemstone or rudraksha, or to have a puja performed. Terms applicable to purchases through partner links on the site are those of the concerned seller.</p>
<h2>Affiliate disclosure</h2>
<p>Some links on the site may be affiliate links. We may earn a commission on purchases made through them, which helps keep this service free – at no extra cost to you.</p>
<p>For any questions, <a href="/contact/">contact us</a>.</p>
`
  },

  updatedLabel: 'Last updated',
  notFound: {
    eyebrow: '404',
    h1: 'Page not found',
    lead: 'The link may be outdated. You can start again –',
    homeBtn: 'Go to home',
    rashifalBtn: "Today's rashifal",
    seoTitle: '404 – Page not found',
    seoDesc: 'The requested page was not found.'
  }
};

export const PAGES_HG = {
  kundli: {
    crumb: 'Kundli Calculator',
    eyebrow: 'Free tool · Browser me calculation',
    h1: 'Free kundli banayein – Janam Kundli Calculator',
    lead: 'Birth date, time aur place bharo aur turant pao: lagna, moon sign, janm nakshatra, tithi, navagraha ki position, mahadasha aur Mangal Dosha ki preliminary jaankari. Calculation aapke browser me hoti hai; city search geocoding service ko jaati hai.',
    labels: {
      name: 'Naam (optional)', namePh: 'Jaise: Rahul Sharma',
      day: 'Birth din', dayPh: 'Jaise 15', month: 'Birth mahina',
      year: 'Birth saal', yearPh: 'Jaise 1990',
      hour: 'Birth ghanta (0–23)', minute: 'Birth minute (0–59)',
      city: 'Birth place', cityPh: 'Jaise: Delhi, Mumbai, Jaipur…',
      cityFallback: 'Kripya suggestions se sahi city chunein. Koi Varanasi fallback nahi hai; har place ke lat/lon aur historical timezone/DST check hote hain.',
      submit: 'Kundli calculate karo',
      tzNote: 'Indian Standard Time (IST) ke hisaab se · Lahiri ayanamsa',
      privacy: 'Calculation browser me hoti hai; city search geocoding service ko jaati hai. AI chat me consent dene par hi chart data AI server ko bheja jata hai.'
    },
    defaultCity: 'Delhi',
    cities: ['Delhi', 'Mumbai', 'Kolkata', 'Chennai', 'Bengaluru', 'Hyderabad', 'Jaipur', 'Lucknow', 'Patna', 'Ahmedabad', 'Pune', 'Bhopal', 'Varanasi', 'Nagpur', 'Surat', 'Kanpur', 'Jodhpur', 'Chandigarh', 'Guwahati', 'Ranchi', 'Raipur', 'Dehradun', 'Jammu', 'Amritsar', 'Srinagar', 'Kochi'],
    result: {
      summaryTitle: 'Kundli ka saar',
      planetsTitle: 'Graho ki position',
      planetsNote: 'Position degree tak simple astronomical formulas se nikali gayi hai. Bhava number North Indian padhati me lagna se gine gaye hain.',
      dashaTitle: 'Vimshottari Mahadasha',
      mangalTitle: 'Mangal Dosha aur Ratna',
      important: '<strong>Important:</strong> Ye calculation education aur general guidance ke liye hai. Shaadi, investment ya health jaise important decisions ke liye qualified astrologer se detail me consult karein. Ratna pehnne se pehle expert ki salah zaroori maanein.',
      explainEyebrow: 'Samajhne ke liye',
      explainH2: 'Kundli ke main hisse',
      cards: [
        ['Lagna', 'Birth ke time eastern horizon par rising rashi. Ye body, personality aur life ki direction batati hai.'],
        ['Moon sign aur Nakshatra', 'Man aur emotions ka significator. Birth nakshatra se Vimshottari mahadasha tay hoti hai.'],
        ['Mahadasha', 'Graho ki time period, jo life ke alag-alag chapters ka tone set karti hai.'],
        ['Nakshatra', 'Chandrama ki 27 positions se aapka core nature, star lord aur karmic path dikhta hai.'],
        ['Bhava', '12 bhava life ke areas batate hain – paisa, family, career, shaadi aur zyada.'],
        ['Mangal Dosha', 'Kuch bhavo me Mangal hona shaadi me delay ka signal maana jaata hai – par ye sirf ek factor hai.']
      ],
      faqs: [
        ['Kundli banane ke liye kya chahiye?', 'Birth date, time aur place. Time jitna accurate hoga, lagna aur bhava utne hi sahi aayenge.'],
        ['Birth time pata na ho to kya karein?', 'Lagna ke bina bhi moon sign aur nakshatra lagbhag sahi aate hain (din me chandrama ek rashi aage ja sakta hai). Exact time ke liye birth certificate dekhein ya family se poochhein.'],
        ['Kya ye standard Vedic astrology calculation hai?', 'Ye Lahiri ayanamsa se sidereal positions nikalta hai aur Sun, Moon aur Lagna ke liye standard astronomical formulas use karta hai. Planetary positions lagbhag 1° tak accurate hoti hain.']
      ]
    },
    appName: 'Kundli Calculator',
    seoTitle: 'Free Kundli Calculator – Janam Kundli Online Banayein',
    seoDesc: 'Birth date, time aur place se free kundli banayein – lagna, moon sign, nakshatra, tithi, navagraha, mahadasha aur Mangal Dosha ki turant jaankari.'
  },

  nakshatra: {
    crumb: '27 Nakshatra',
    eyebrow: 'Jyotish gyaan',
    h1: '27 Nakshatra – naam, deity, nature aur asar',
    lead: 'Birth ke time chandrama jis nakshatra me hota hai, use janm nakshatra kehte hain. Ye aapka core nature, emotions aur karma ki direction banata hai. Apna nakshatra jaanne ke liye <a href="/kundli/">kundli calculator</a> use karein.',
    note: '<strong>Nakshatra kya hai?</strong> Zodiac ke 360 degrees ko 27 barabar hisso me baanta gaya hai; har hissa 13°20′ ka hota hai aur use nakshatra kehte hain. Har nakshatra ke char pada (quarters) hote hain, jo 3°20′ ke hote hain.',
    labels: { deity: 'Deity', gana: 'Gana', lord: 'Swami', rashi: 'Rashi' },
    seoTitle: '27 Nakshatra – Naam, Deity, Nature aur Birth Nakshatra ka Meaning',
    seoDesc: 'Sabhi 27 nakshatra ki list – Ashwini se Revati tak – deity, gana, ruling planet aur nature ke saath simple Hinglish me. Apna birth nakshatra jaanein.'
  },

  ratna: {
    crumb: 'Ratna Guide',
    eyebrow: 'Upay · Navratna',
    h1: 'Ratna Guide – kaun sa ratna kis grah ke liye',
    lead: 'Vedic astrology me navratna ko planetary energy balance karne ka traditional saadhan maana gaya hai. Yahan jaanein kaun sa ratna kis grah aur rashi se juda hai, aur pehnne se pehle kya dhyan rakhein.',
    tableHead: ['Ratna', 'Grah', 'Rashi', 'Dhatu', 'Main fayda (traditional)'],
    beforeH: 'Ratna pehnne se pehle',
    beforeItems: [
      '<strong>Kundli dekhein:</strong> ratna beneficial grah ka ho, enemy ya malefic grah ka nahi.',
      '<strong>Shudhta:</strong> natural, untreated ratna choose karein.',
      '<strong>Sanskar:</strong> Ganga jal, doodh aur mantra se shudhi karke hi pehnein.',
      '<strong>Dhatu aur ring:</strong> grah ke hisaab se dhatu aur ungli astrologer se choose karayein.',
      '<strong>Neelam:</strong> expert salah ke bina Neelam kabhi na pehnein.'
    ],
    otherH: 'Ratna hi nahi, upay bhi hain',
    otherP: 'Ratna sabke liye zaroori nahi. Daan, mantra jap, vrat, diya aur puja jaise simple upay bhi tradition me barabar importance rakhte hain. Budget limited ho to pehle inhi par dhyan dein – dekhein <a href="/puja/">puja aur shanti upay</a> aur <a href="/rudraksha/">rudraksha guide</a>.',
    cardsEyebrow: 'Chuninda ratna',
    cardsH: 'Certified ratna dekhein',
    gemCardText: '{planet} grah ke liye traditional ratna. Certified, natural aur untreated options.',
    gemPrice: '₹599 se',
    note: 'Ratna kharidne se pehle astrologer se salah lein. Upar ke links affiliate ho sakte hain – purchase par hume chhota commission mil sakta hai, aapko koi extra charge nahi.',
    seoTitle: 'Ratna Guide – Navratna, Grah, Rashi, Dhatu aur Pehnne ke Niyam',
    seoDesc: 'Kaun sa ratna kis grah aur rashi ke liye – Ruby, Pearl, Red Coral, Emerald, Yellow Sapphire, Diamond, Blue Sapphire, Hessonite aur Cat\'s Eye ki poori guide.'
  },

  rudraksha: {
    crumb: 'Rudraksha Guide',
    eyebrow: 'Upay · Rudraksha',
    h1: 'Rudraksha Guide – kaun sa mukhi kiske liye',
    lead: 'Rudraksha ko Shiv ka aashirwad aur graha-shanti ka simple saadhan maana gaya hai. Mukhi ke number ke hisaab se iska deity aur fayda alag hota hai. Jaanein aapke liye kaun sa rudraksha suit kar sakta hai.',
    tableHead: ['Rudraksha', 'Adhishthata Devta', 'Traditional fayda'],
    rulesH: 'Pehnne ke simple niyam',
    rules: [
      'Somwar ya Shivratri ko nahaye ke baad "Om Namah Shivaya" chant karte hue pehnein.',
      'Mala gale me ya wrist par rudraksha dori se pehnein.',
      'Nahate time hatana zaroori nahi, par soap-oil se bachayein.',
      'Har Somwar aur Shivratri par Shivling par jal arpit karein.',
      'Periods me na pehnein ya utaar dein.'
    ],
    cautionH: 'Kya savdhani zaroori hai?',
    cautionP: '5 Mukhi rudraksha normally sabke liye safe maana jaata hai. 1 Mukhi, 7 Mukhi aur special rudraksha ke liye expert ki salah lein. Nakli ya treated rudraksha se bachein – Government of India ke Ministry of Chemicals and Fertilizers se recognised producer ka hi rudraksha lein.',
    cardsEyebrow: 'Chuninda rudraksha',
    cardsH: 'Pure rudraksha dekhein',
    cards: [
      ['5 Mukhi Rudraksha Mala', 'Sabke liye suitable, general well-being aur peace ke liye sabse popular.', '₹299 se'],
      ['Siddha Rudraksha Mala, 108 dane', 'Jap aur puja ke liye pure rudraksha mala.', '₹399 se'],
      ['1 Mukhi Rudraksha', 'Rare aur powerful – dhyan aur sadhana ke liye.', '₹2,499 se']
    ],
    note: 'Upar ke links affiliate ho sakte hain – purchase par hume chhota commission mil sakta hai, aapko koi extra charge nahi.',
    seoTitle: 'Rudraksha Guide – 1 se 14 Mukhi Rudraksha ka Meaning aur Pehnne ke Niyam',
    seoDesc: '1 Mukhi se 14 Mukhi rudraksha tak – deity, fayda aur pehnne ke niyam simple Hinglish me. Jaanein aapke liye kaun sa rudraksha suit kar sakta hai.'
  },

  puja: {
    crumb: 'Puja aur Shanti Upay',
    eyebrow: 'Upay · Puja',
    h1: 'Puja aur Graha Shanti Upay – kab aur kyun',
    lead: 'Astrological upayo me puja, daan aur mantra-jap sabse safe aur simple maane jaate hain – inke liye mehnge ratna ki zaroorat nahi. Yahan jaanein kis situation me kaun si puja traditionally suggest ki jaati hai.',
    whenLabel: 'Kab karein:',
    howLabel: 'Vidhi:',
    homeNote: '<strong>Simple ghar ke upay (bina kharch):</strong> Roz sunrise par copper ke bartan se Surya ko jal arpit karein · Somwar Shivling par jal chadhayein · Shukrawar Lakshmi ji ke saamne diya jalayein · Mangalwar Hanuman Chalisa padhein · zarooratmand ko anna daan karein. Inhe regularly karne se hi man ko stability milti hai.',
    cardsEyebrow: 'Puja service',
    cardsH: 'Experienced pandits dwara puja',
    cardsP: 'Online sankalp ke saath puja karwayein – video/photos aur prasad ke saath kaafi options.',
    cards: [
      ['Navagraha Shanti Puja', 'Experienced pandits dwara online/offline puja, sankalp aur prasad ke saath.', '₹999 se'],
      ['Mangal Dosha Nivaran Puja', 'Shaadi me delay aur Manglik dosha ke liye special anushthan.', '₹1,499 se'],
      ['Shani Shanti Puja', 'Shani Sade Sati aur Dhaiya ke liye shanti anushthan.', '₹1,299 se']
    ],
    note: 'Upar ke links affiliate ho sakte hain – booking par hume chhota commission mil sakta hai, aapko koi extra charge nahi.',
    seoTitle: 'Puja aur Graha Shanti Upay – Navagraha, Mangal Dosha, Shani Shanti',
    seoDesc: 'Navagraha Shanti, Mangal Dosha Nivaran, Shani Shanti aur Lakshmi puja – kis situation me kaun si puja karein aur simple ghar ke upay, Hinglish me.'
  },

  panchang: {
    crumb: 'Aaj ka Panchang',
    eyebrow: 'Daily Panchang · City ke hisaab se',
    h1: 'Aaj ka Panchang – Tithi, Nakshatra, Rahu Kaal aur Choghadiya',
    lead: 'Kisi bhi date aur city ke liye tithi, nakshatra, yoga, karana, sunrise-sunset, Rahu Kaal, Abhijit Muhurat aur din ka Choghadiya ek jagah dekho. Calculation aapke browser me, Indian Standard Time (IST) ke hisaab se hoti hai.',
    labels: {
      date: 'Date', city: 'City', cityPh: 'jaise: Delhi, Mumbai, Jaipur…', submit: 'Panchang dekhein',
      cityFallback: 'Kripya suggestions se sahi city chunein. Koi Varanasi fallback nahi hai; lat/lon aur timezone verify hone par hi calculation hogi.',
      tzNote: 'Sunrise-sunset aapki chuni city ke hisaab se · IST'
    },
    todayTitle: 'Aaj ka Panchang', todayNote: 'Sunrise ke time ke hisaab se · Delhi',
    staticLabels: { sunrise: 'Sunrise', sunset: 'Sunset', tithi: 'Tithi', nakshatra: 'Nakshatra', yoga: 'Yoga', karana: 'Karana', rahu: 'Rahu Kaal', moonRashi: 'Chandra rashi' },
    result: {
      statsTitle: 'Din ka saar', coreTitle: 'Tithi, Nakshatra, Yoga aur Karana', coreHead: ['Ang', 'Naam', 'Khatam (IST)'],
      kaalTitle: 'Rahu Kaal, Yamaganda, Gulik aur Abhijit', chogTitle: 'Din ka Choghadiya',
      share: 'Link copy karein',
      resultNote: 'Tithi, nakshatra, yoga aur karana sunrise ke moment ke hisaab se din ka panchang maane jaate hain; unka end time usi moment se nikala gaya hai. City badalne par kuch minutes ka farak aa sakta hai. Shaadi ya griha pravesh jaise bade kaam ka muhurat qualified pandit se fix karayein.'
    },
    explainEyebrow: 'Panchang ko samjho', explainH2: 'Panchang ke main ang',
    cards: [
      ['Tithi', 'Moon aur Sun ke beech ka antar 12° badhne par ek tithi banti hai – Shukla Paksha me 15 (Pratipada se Purnima) aur Krishna Paksha me 15 (Pratipada se Amavasya).'],
      ['Nakshatra', '27 nakshatro me se din ka nakshatra, uska pada aur khatam hone ka time – shaadi, naamkaran aur travel ke muhurat me dekha jata hai.'],
      ['Yoga aur Karana', 'Sun-Moon ki position se bante 27 yoga aur 11 karana – din ke shubh-ashubh nature ki traditional pehchan.'],
      ['Rahu Kaal', 'Din ko 8 barabar hisso me baant kar nikala gaya ashubh time, jo vaar ke hisaab se badalta hai. Is time me nayi shuruaat aur travel taalne ki parampara hai.'],
      ['Abhijit Muhurat', 'Sunrise aur sunset ke beech ke lagbhag 48 minutes – din ka shubh muhurat, jo general mangalik kaamo ke liye suitable maana gaya hai.'],
      ['Choghadiya', 'Sunrise se sunset tak ke 8 hisso me har hisse ka ek naam – Amrit, Labh aur Shubh shubh hain, jabki Kaal, Rog, Udveg aur Chal ashubh maane jaate hain.']
    ],
    faqs: [
      ['Panchang kya hota hai?', 'Panchang me paanch ang hote hain – vaar, tithi, nakshatra, yoga aur karana. Inke saath sunrise-sunset, Rahu Kaal aur Choghadiya dekh kar din ke kaamo ki planning ki jaati hai.'],
      ['Rahu Kaal me kya shubh kaam nahi karne chahiye?', 'Parampara me Rahu Kaal me nayi shuruaat, shubh kaam, travel aur badi kharidari taalne ki salah hai. Ye har din lagbhag 90 minutes ka hota hai aur vaar ke hisaab se badalta hai. Puja-paath ya pehle se chal rahe kaam ke liye ise rok nahi maana jata.'],
      ['Sunrise aur sunset ki calculation kaise hoti hai?', 'Ye aapki chuni city ke latitude-longitude aur Indian Standard Time par based astronomical calculation hai. Ye lagbhag 1–2 minute tak accurate rehti hai; local terrain se minutes ka farak ho sakta hai.'],
      ['Kya panchang sabhi cities ke liye same hota hai?', 'Tithi, nakshatra, yoga aur karana lagbhag poore desh me ek hi time par badalte hain, par sunrise-sunset aur isliye Rahu Kaal aur Choghadiya ke timings city ke hisaab se kuch minutes badal jaate hain.']
    ],
    seoTitle: 'Aaj ka Panchang – Tithi, Nakshatra, Rahu Kaal, Abhijit Muhurat aur Choghadiya',
    seoDesc: 'Aaj ka panchang simple Hinglish me – tithi, nakshatra, yoga, karana, sunrise-sunset, Rahu Kaal, Abhijit Muhurat aur Choghadiya, aapki city ke hisaab se. Free daily panchang.'
  },

  milan: {
    crumb: 'Kundli Milan',
    eyebrow: 'Ashtakoot Guna Milan · 36 Gunas',
    h1: 'Kundli Milan – 36 Guna Ashtakoot se Shaadi Match',
    lead: 'Var aur vadhu ki birth date, time aur place bharo aur traditional 36 guno ka Ashtakoot match – Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot aur Nadi – saat hi Mangal Dosha ka initial indication turant dekho.',
    boyTitle: 'Var (Boy) ki details', girlTitle: 'Vadhu (Girl) ki details',
    labels: {
      name: 'Naam (optional)', namePh: 'jaise: Rahul', date: 'Janm tithi', time: 'Janm samay',
      city: 'Janm sthan (city)', cityPh: 'jaise: Delhi', submit: 'Guna Milan karein',
      note: 'Birth time jitna accurate hoga, moon sign aur nakshatra utne hi sahi aayenge.',
      privacy: 'Matching browser me hoti hai; city search geocoding service ko jaati hai. Dono charts sirf consent ke baad AI Couple Report dabane par AI server ko jaate hain.'
    },
    result: {
      kootasTitle: 'Ashtakoot breakdown', mangalTitle: 'Mangal Dosha (initial check)',
      mangalNote: 'Ye sirf Lagna aur Moon se initial indication hai. Mars ki rashi, drishti aur parihara ke rules ke liye poori kundli astrologer se check karayein.',
      notesTitle: 'Dhyan dene wali baatein aur simple upay', share: 'Link copy karein', reset: 'Nayi ganana', copied: 'Link copy ho gaya',
      resultNote: 'Ashtakoot matching traditional guidance hai, final decision nahi. 18–24 gunas average, 25–31 achha aur 32–36 uttam maane jaate hain; guno ke saath poori kundli, dasha aur dosha-parihara bhi dekhe jaate hain.'
    },
    remedyEyebrow: 'Upay aur shanti', remedyH: 'Mangal Dosha aur graha shanti ke options',
    remedyP: 'Match me dosha dikhne par parampara me pehle simple upay – Hanuman puja, mantra jaap, daan – aur phir shanti puja batayi jaati hai. Shaadi ki date fix karne se pehle qualified astrologer se salah lein.',
    remedyCards: [
      ['puja', 'Mangal Dosha Nivaran Puja', 'Shaadi me delay ya Manglik dosha ke liye special anushthan.', '₹1,499 se'],
      ['puja', 'Navagraha Shanti Puja', 'Dono kundliyo me graho ki shanti ke liye Navagraha anushthan.', '₹999 se'],
      ['puja', 'Shani Shanti Puja', 'Shani ki Sade Sati ya Dhaiya me shanti ke liye.', '₹1,299 se']
    ],
    remedyNote: 'Upar ke links affiliate ho sakte hain – booking par hume chhota commission mil sakta hai, aapko koi extra charge nahi.',
    remedyMore: 'Sab puja aur ghar ke upay dekhein →',
    explainEyebrow: 'Ashtakoot ko samjho', explainH2: '36 guno ke aath koota',
    cards: [
      ['Varna (1 guna)', 'Moon sign se tay swabhav aur values ki samanta. Parampara me var ka varna vadhu se same ya higher hona favourable maana gaya hai.'],
      ['Vashya (2 gunas)', 'Rashi ke base par ek-dusre par prabhav aur harmony. Same vashya group me 2 gunas, kuch combinations me 1 ya 1.5.'],
      ['Tara (3 gunas)', 'Var aur vadhu ke birth nakshatro ke beech ki tara sankhya. Dono directions se shubh tara (Sampat, Kshema, Sadhaka, Mitra, Ati-Mitra) milne par poore 3 gunas.'],
      ['Yoni (4 gunas)', 'Birth nakshatra se tay 14 yoniyaan aur unki mutual compatibility – physical aur emotional closeness ka traditional sanket.'],
      ['Graha Maitri (5 gunas)', 'Moon sign ke lords ki friendship. Friend ya neutral lords ke liye poore 5 gunas, enemy me kam ya zero.'],
      ['Gana (6 gunas)', 'Birth nakshatra se Deva, Manushya ya Rakshasa gana. Same ya compatible gana me zyada gunas; gana milan swabhav ki samajh deta hai.'],
      ['Bhakoot (7 gunas)', 'Moon signs ke beech ki doori. 2/12, 5/9 ya 6/8 position me Bhakoot dosha maana jata hai aur gunas zero aate hain.'],
      ['Nadi (8 gunas)', 'Birth nakshatra se Adi (Vata), Madhya (Pitta) aur Antya (Kapha) nadi. Alag nadi me poore 8 gunas; same nadi par Nadi dosha hota hai.']
    ],
    faqs: [
      ['Kundli milan me 36 gunas kaise count hote hain?', 'Aath kooto ke alag-alag maximum marks hain – Varna 1, Vashya 2, Tara 3, Yoni 4, Graha Maitri 5, Gana 6, Bhakoot 7 aur Nadi 8 – total 36. Yahan calculation dono ke birth time ke moon sign aur nakshatra par based hai.'],
      ['Kitne gunas achhe maane jaate hain?', 'Parampara me 18–24 average, 25–31 achha aur 32–36 uttam maana jata hai. 18 se kam guno par shaadi se pehle poori kundli aur dosha-parihara ki jaanch zaroori maani jaati hai.'],
      ['Kya Nadi ya Bhakoot dosha se shaadi nahi ho sakti?', 'Aisa nahi. Parampara me inke parihara aur shanti upay bataye gaye hain, aur kai situations me dosha cancel bhi ho jata hai – jaise same nakshatra par alag rashi. Final decision poori kundli dekh kar qualified astrologer hi de sakta hai.'],
      ['Mangal Dosha (Manglik) kya hai?', 'Jab Mars Lagna se ya Moon se 1, 4, 7, 8 ya 12ve bhav me ho to use Mangal Dosha kehte hain. Ye sirf ek factor hai – Mars ki rashi, drishti, strength aur dono kundliyo ke mel se iska asar kam ya zyada hota hai.']
    ],
    seoTitle: 'Kundli Milan – 36 Guna Ashtakoot Guna Milan Calculator',
    seoDesc: 'Var aur vadhu ki birth date, time aur place se free kundli milan – Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot aur Nadi ke 36 gunas, Nadi/Bhakoot dosha aur Mangal Dosha simple Hinglish me.'
  },

  sadesati: {
    crumb: 'Sade Sati Calculator',
    eyebrow: 'Shani transit · Sade Sati aur Dhaiya',
    h1: 'Sade Sati aur Dhaiya Calculator – Kab Shuru, Kab Khatam',
    lead: 'Apni moon sign chuno aur jaano ki Shani ki Sade Sati (rising, peak, setting) aur Dhaiya ki periods kab shuru hui, abhi kaunsa phase chal raha hai aur aage kab hai. Calculation Shani ke actual sidereal transit (Lahiri ayanamsa) par based hai.',
    labels: {
      selectLabel: 'Apni Moon sign chunein', placeholder: '— Moon sign chunein —', submit: 'Status dekhein',
      note: 'Moon sign nahi pata? <a href="/kundli/">Free kundli calculator</a> se janm ke time ki Chandra rashi ek minute me jaanein.',
      tzNote: 'Shani ki sidereal motion, Lahiri · 1985–2070 ki periods'
    },
    result: {
      ssTitle: 'Sade Sati periods', dhaiyaTitle: 'Dhaiya periods',
      ssNote: 'Har period me Shani moon sign se 12ve, pehle aur dusre bhav me turn by turn transit karta hai – yahi rising, peak aur setting phases hain.',
      dhaiyaNote: 'Dhaiya me Shani moon sign se 4th bhav (pehla dhaiya) ya 8th bhav (dusra dhaiya) me rehta hai, har ek lagbhag dhai saal.',
      share: 'Link copy karein',
      resultNote: 'Sade Sati aur Dhaiya ka asar sirf rashi se tay nahi hota – lagna, kundli me Shani ki position, dasha aur dusre graho ke combinations se effect kam ya zyada hota hai. Ye calendar sirf timing batata hai; Shani discipline, seva aur patience ke grah hain, isliye ghabrane ke bajaye regular effort aur simple upayo par dhyan dein.'
    },
    remedyEyebrow: 'Shani ke simple upay', remedyH: 'Sade Sati me kya karein',
    remedyP: 'Parampara me Shani ke liye sabse safe upay regular routine, seva aur daan maane gaye hain – Shanivar ko kaale til ya tel ka daan, Hanuman Chalisa, zarooratmand ki madad aur Shani mantra ka jaap. Kisi bhi puja ya ratna se pehle qualified astrologer se salah lein.',
    remedyCards: [
      ['puja', 'Shani Shanti Puja', 'Sade Sati aur Dhaiya ke liye Shani shanti anushthan.', '₹1,299 se'],
      ['puja', 'Navagraha Shanti Puja', 'Kai graho ke unfavourable effect me Navagraha shanti anushthan.', '₹999 se'],
      ['rudraksha', '5 Mukhi Rudraksha Mala', 'Shiv kripa aur mental peace ke liye sabse popular rudraksha.', '₹299 se']
    ],
    remedyNote: 'Upar ke links affiliate ho sakte hain – kharid ya booking par hume chhota commission mil sakta hai, aapko koi extra charge nahi.',
    remedyMore: 'Sab puja aur ghar ke upay dekhein →',
    explainEyebrow: 'Sade Sati ko samjho', explainH2: 'Sade Sati, Dhaiya aur Shani transit',
    cards: [
      ['Sade Sati kya hai?', 'Jab Shani aapki moon sign se 12ve, pehle aur dusre bhav me lagataar transit karta hai to lagbhag saadhe saat saal ki ye period banti hai. Ise Shani ki Sade Sati kehte hain.'],
      ['Teen phases', 'Pehle phase (rising) me Shani Moon se 12ve bhav me, dusre (peak) me moon sign par aur teesre (setting) me 2nd bhav me rehta hai. Peak phase sabse zyada dhyan maangta hai.'],
      ['Dhaiya kya hai?', 'Shani ka moon sign se 4th bhav me transit pehla Dhaiya aur 8th bhav me dusra Dhaiya kehlata hai – har ek lagbhag dhai saal. Ise Sade Sati se halka period maana jata hai.'],
      ['Shani kab rashi badalta hai?', 'Shani ek rashi me average dhai saal rehta hai, par retrograde hone par kabhi-kabhi pichhli rashi me laut aata hai. Isliye calendar me kabhi period beech me toota hua ya lamba dikhta hai.'],
      ['Sade Sati me kya precautions rakhein?', 'Bade decisions jaldbaazi me na lein, health aur neend ka dhyan rakhein, kharch balanced rakhein aur vivad se bachein. Ye time discipline, mehnat aur patience ko test karta hai – sahi habits yahin se strong hoti hain.'],
      ['Kya Sade Sati hamesha nuksan deti hai?', 'Nahi. Shani strong ya shubh position me ho to yahi period mehnat ka phal, promotion, responsibility aur lasting success bhi deta hai. Effect hamesha poori kundli aur dasha dekh kar hi aanka jana chahiye.']
    ],
    faqs: [
      ['Sade Sati kitne saal ki hoti hai?', 'Aam taur par lagbhag saadhe saat saal (7.5 years) – har phase lagbhag dhai saal ka. Shani ki retrograde motion ke karan kuch rashiyo ke liye period kuch mahine lamba ho sakta hai; ye calculator unhi actual transit dates ko dikhata hai.'],
      ['Sade Sati moon sign se dekhi jaati hai ya sun sign se?', 'Parampara me Sade Sati aur Dhaiya moon sign se dekhi jaati hai, kyunki mann aur emotions ka karak Chandra hai. Kuch log lagna se bhi dekhte hain, par main calculation moon sign se hi hoti hai.'],
      ['Dhaiya aur Sade Sati me kya farak hai?', 'Sade Sati teen bhavo (12th, 1st aur 2nd) me faili ~7.5 saal ki period hai, jabki Dhaiya ek hi bhav (4th ya 8th) me ~2.5 saal ki period hai. Dono alag-alag time par aati hain.'],
      ['Kya Sade Sati ke dauran ratna pehnna chahiye?', 'Neelam sameth koi bhi ratna poori kundli aur qualified astrologer ki salah ke bina na pehnein. Pehle daan, seva, mantra jaap aur puja jaise safe upayo ko priority dena behtar maana jata hai.']
    ],
    seoTitle: 'Sade Sati Calculator – Shani Sade Sati aur Dhaiya ki Dates',
    seoDesc: 'Apni moon sign se jaanein Sade Sati kab shuru aur kab khatam hogi, abhi kaunsa phase chal raha hai aur Dhaiya ki periods – saath me Shani ke simple upay.'
  },

  numerology: {
    crumb: 'Numerology',
    eyebrow: 'Numerology · Mulank, Bhagyank, Namank',
    h1: 'Numerology Calculator – Mulank, Bhagyank aur Namank',
    lead: 'Birth date aur (optionally) naam bharo aur apna Mulank, Bhagyank, Namank, ruling planet, swabhav, lucky number-colour-day aur simple upay jaano. Calculation turant aapke browser me hoti hai.',
    labels: {
      nameLabel: 'Naam (English letters me – Namank ke liye, optional)', namePh: 'jaise: DHEERAJ', dateLabel: 'Janm tithi', submit: 'Numerology dekhein',
      note: 'Namank ke liye naam English letters me likhein (A=1, B=2 … I=9, phir yahi pattern repeat hota hai).',
      privacy: 'Aapki birth date aur naam ki calculation aapke browser me hi hoti hai; hum unhe server par store nahi karte.'
    },
    result: {
      mainTitle: 'Aapke core numbers', luckyTitle: 'Lucky indicators', gridTitle: 'Birth date ke digits ka grid',
      detailTitle: 'Swabhav aur upay', share: 'Link copy karein', copied: 'Link copy ho gaya',
      resultNote: 'Numerology traditional guidance hai – apna swabhav aur lucky indicators samajhne ka simple tareeka, destiny ka final verdict nahi. Bade decisions ke liye poori kundli aur qualified astrologer se salah lein.'
    },
    explainEyebrow: 'Numerology ko samjho', explainH2: 'Mulank, Bhagyank aur Namank me farak',
    cards: [
      ['Mulank (Psychic Number)', 'Birth day ki date ko ek digit tak jod kar – jaise 18 tareekh ko 1+8=9. Ye natural swabhav, attitude aur rozmarra ki soch batata hai.'],
      ['Bhagyank (Destiny Number)', 'Poori birth date ke sabhi digits ka sum – din, mahina aur saal. Ye life path, bhagya aur long-term direction ka sanket deta hai.'],
      ['Namank (Name Number)', 'Naam ke English letters ko A=1 se I=9 tak jod kar nikla number. Ye outer identity, expression aur dusro par pehla impression dikhata hai.'],
      ['Ruling planet aur lucky indicators', 'Har number 1–9 ka ek ruling planet hai – Sun, Moon, Guru, Rahu, Budh, Shukra, Ketu, Shani aur Mangal. Isi se lucky colour, day aur simple upay jude hain.'],
      ['Ek hi number baar-baar kyun laut-ta hai?', 'Digits ko single number tak reduce kiya jata hai (digital root), isliye 9, 18, 27 – sabka Mulank 9 banta hai. Birth date me aaye digits ki count dekh kar ye bhi samjha jata hai ki kaunsa number zyada repeat ho raha hai.']
    ],
    faqs: [
      ['Mulank aur Bhagyank me kya farak hai?', 'Mulank sirf birth day se banta hai aur natural swabhav batata hai; Bhagyank poori birth date (din+mahina+saal) se banta hai aur life path aur bhagya ka sanket deta hai. Dono milkar personality ki poori tasveer banate hain.'],
      ['Namank ki calculation kaise hoti hai?', 'English naam ke letters ko A=1, B=2 … I=9, J=1 … R=9, S=1 … Z=8 ke order me joda jata hai aur phir digits ko ek number tak reduce kiya jata hai. Naam ki spelling badalne par Namank bhi badal sakta hai.'],
      ['Kya lucky number, colour aur day sach me kaam karte hain?', 'Ye traditional indicators hain jinhe log apni confidence aur daily routine support karne ke liye use karte hain. Inhe psychological anchor maanein – kisi bhi bade decision, investment ya treatment ka base sirf numerology na banayein.'],
      ['Kya naam badalna zaroori hai?', 'Nahi. Numerology me naam ki spelling badal kar Namank "theek" karne ki salah di jaati hai, par ye optional hai. Naam badalne se zyada apne positive traits aur upayo par dhyan dena practical hai.']
    ],
    seoTitle: 'Numerology Calculator – Mulank, Bhagyank aur Namank Jaanein',
    seoDesc: 'Birth date aur naam se free numerology – Mulank, Bhagyank, Namank, ruling planet, swabhav, lucky number, colour, day aur simple upay simple Hinglish me.'
  },

  kp: {
    crumb: 'KP Jyotish',
    eyebrow: 'Krishnamurti Paddhati · Star-sub lords · Placidus houses',
    h1: 'KP Jyotish Calculator – Krishnamurti Paddhati se Kundli',
    lead: 'Birth date, time aur place bharo aur pao: KP ayanamsa, lagna, rashi-nakshatra, grahon ke nakshatra-sub-sub lords, Placidus house cusps, significators, ruling planets aur KP Horary 249 lookup. Poori calculation aapke browser me.',
    labels: {
      name: 'Naam (optional)', namePh: 'jaise: Rahul Sharma',
      date: 'Janm tithi', time: 'Janm samay', city: 'Janm sthan', cityPh: 'jaise: Delhi, Mumbai, Jaipur…',
      cityFallback: 'Kripya suggestions se sahi city chunein. Koi Varanasi fallback nahi hai; verified lat/lon aur historical timezone/DST se calculation hoti hai.',
      submit: 'KP kundli banayein',
      tzNote: 'Local historical timezone/DST · KP ayanamsa (~Lahiri − 0°05′33″ Newcomb / − 0°06′44″ Old) · Placidus houses',
      privacy: 'Chart calculation browser me hoti hai; city search geocoding service ko jaati hai. Chart data sirf consent dekar AI sawal bhejne par AI server ko jaata hai.',
      horaryNum: 'Horary number (1–249)', horaryHint: 'Man me sawal rakh kar 1 se 249 ke beech koi number chuno.',
      horarySubmit: 'Horary segment dekhein', horaryAlert: 'Kripya 1 se 249 ke beech number bharein.'
    },
    defaultCity: 'Delhi',
    result: {
      summaryTitle: 'KP kundli ka summary',
      planetsTitle: 'Grahon ki KP position',
      cuspsTitle: 'House cusps – Placidus',
      rpTitle: 'Ruling planets',
      sigTitle: 'House significators',
      houseLabel: 'House chuno',
      share: 'Link copy karein', copied: 'Link copy ho gaya',
      planetsNote: 'Houses Placidus cusps se tay hote hain, rashi se nahi. Rahu-Ketu mean nodes hain; negative speed par retrograde dikhaye jaate hain.',
      sigNote: 'A: occupants ke star lords · B: occupants · C: house lord ke star lord · D: house lord. Rahu-Ketu apne sign, star aur sub lord ke agent ki tarah kaam karte hain.',
      rpNote: 'Lagna aur Moon ke sign-star-sub lords, plus day lord – jo grah jitni baar aaye, wo utna strong maana jata hai.',
      resultNote: 'Yahan KP ayanamsa Lahiri se lagbhag 0°05′33″ (KP Newcomb default) ya 0°06′44″ (KP Old) kam hai — 5°48′40″ nahi. Grah astronomy-engine (VSOP87+ELP) se aate hain; bade decision se pehle qualified astrologer se check karayein. Ye tool sirf jaankari ke liye hai, prediction ya guarantee nahi.'
    },
    horary: {
      eyebrow: 'KP Horary',
      h2: 'KP Horary 249 – number se rashi, nakshatra aur sub lord',
      p: 'Horary table me 249 segments hain – sign boundaries par kate star-sub divisions. Sawal man me rakh kar number chuno aur uska sign, sign lord, nakshatra, star lord, sub lord aur sub-sub lord dekho.',
      note: 'Ye sirf horary table ka lookup hai. Asli KP horary reading me question house, significators, ruling planets aur dasha bhi dekhi jaati hai – qualified astrologer se salah lein.'
    },
    explainEyebrow: 'KP samjho', explainH2: 'KP Jyotish kya hai aur kaise padhein',
    cards: [
      ['KP ayanamsa aur Placidus houses', 'KP me Lahiri se lagbhag 0°05′33″–0°05′49″ (~6 arc-minutes, 5°48′ nahi) kam ayanamsa aur Placidus house cusps use hote hain. Isliye house boundaries sign boundaries se alag ho sakti hain, aur grah apni rashi ke bahar bhi house me baith sakta hai.'],
      ['Nakshatra, sub aur sub-sub lords', 'Har nakshatra 13°20′ ka hota hai aur Vimshottari proportion me nau sub parts me bantta hai. Sub lord batata hai ki matter kis direction me jayega; sub-sub lord usse bhi finer clue deta hai.'],
      ['Ruling planets (RP)', 'Lagna aur Moon ke sign, star aur sub lords, plus day lord milkar ruling planets banate hain. Jo grah ek se zyada baar aaye wo stronger maana jata hai – KP horary me isi se answer confirm kiya jata hai.'],
      ['House significators', 'Kisi house ka kaam kaun se grahon se juda hai, ye chaar levels par dekha jata hai: occupants ke star lords (A), occupants (B), house lord ke star lord (C) aur house lord (D).'],
      ['KP Horary 249', 'Horary table me sign boundaries par kate 249 segments hain. Number se sign, sign lord, nakshatra, star lord, sub lord aur sub-sub lord milte hain – yahi horary analysis ki shuruaat hai.']
    ],
    faqs: [
      ['KP aur traditional Vedic astrology me main farak kya hai?', 'KP star-sub lords aur Placidus houses se judge karta hai, jabki traditional Parashari astrology sign houses, yogas aur dasha par zyada zor deta hai. Dono apni-apni tradition me valid hain; reading ki direction alag ho sakti hai.'],
      ['Yahan ka KP ayanamsa kitna accurate hai?', 'Classic KP difference lagbhag 0°05′49″ (~6 arc-minutes) hai. Default KP-Newcomb J2000.0 par 23°45′37.96″ (linear Lahiri se ~0°05′33″ kam) aur KP Old ~0°06′44″ kam hai. Swiss Ephemeris yahan direct run nahi hota, isliye hum uske exact barabar hone ka claim nahi karte.'],
      ['House cusps rashi se match kyun nahi karte?', 'KP Placidus cusps use karta hai, jo 30° sign boundaries par nahi hote. House 1 Cancer ke bajaye Gemini ke end se shuru ho sakta hai – KP me ye normal hai aur significators inhi cusps se bante hain.'],
      ['Kya horary 249 se seedha haan ya nahi pata chalta hai?', 'Nahi. Horary number se sign, nakshatra aur sub lords milte hain; haan/nahi ka judgement question house, significators, ruling planets aur dasha milkar karta hai. Ye tool sirf table aur basic details deta hai.']
    ],
    seoTitle: 'KP Jyotish Calculator – Krishnamurti Kundli, Sub Lords aur Horary 249',
    seoDesc: 'Free KP astrology calculator: KP ayanamsa, Placidus house cusps, grahon ke star-sub-sub lords, significators, ruling planets aur KP Horary 249 – browser me calculation.'
  },

  about: {
    crumb: 'Hamare baare me',
    title: 'Hamare baare me',
    h1: 'Dheeraj Astro Guru ke baare me',
    desc: 'Dheeraj Astro Guru ek modern, plain-language astrology platform hai – daily rashifal, free kundli calculator aur upayo par bharose-mand jaankari.',
    body: `
<p>Jyotish India ki sadiyon purani tradition hai, par aaj internet par iski jaankari ya to bahut confusing hoti hai ya dar dikha kar bechi jaati hai. <strong>{brand}</strong> isi gap ko bharne ke liye bana hai – saaf bhasha me, bina dar aur bina jhoothi promises ke.</p>
<h2>Hum kya dete hain</h2>
<ul>
  <li><strong>Daily rashifal:</strong> moon sign ke hisaab se har din 12 rashiyon ke liye love, career, paisa aur health ka forecast.</li>
  <li><strong>Kundli calculator:</strong> birth date, time aur place se lagna, moon sign, nakshatra, navagraha positions, mahadasha aur Mangal Dosha ki turant calculation – bilkul free.</li>
  <li><strong>Gyaan aur upay:</strong> 27 nakshatra, navratna, rudraksha aur puja ki simple guides.</li>
</ul>
<h2>Humari calculation kaise hoti hai</h2>
<p>Kundli calculation Lahiri ayanamsa par based sidereal system se hoti hai aur Sun, Moon aur graho ki positions standard astronomical formulas se nikali jaati hain. Poori calculation aapke browser me hoti hai – aapki birth details hamare paas store nahi hoti.</p>
<h2>Imaandari ki baat</h2>
<p>Jyotish ek traditional vidya aur guidance ka tool hai – ye scientifically proven prediction nahi hai. Hum kabhi dar dikha kar kuch nahi bechte, na hi kisi bimari ka ilaaj jyotish se batate hain. Hamara content sirf education aur cultural interest ke liye hai.</p>
<p>Suggestion, complaint ya collaboration ke liye <a href="/contact/">humse contact karein</a>.</p>
`
  },

  contact: {
    crumb: 'Contact karein',
    title: 'Contact karein',
    h1: 'Contact karein',
    desc: 'Sawal, suggestion ya kisi error ki report ke liye hume email karein.',
    body: `
<p>Aapka sawal, suggestion ya complaint hamare liye important hai. Hum normally 24–48 ghanto me reply karne ki koshish karte hain.</p>
<div class="card" style="max-width:480px">
  <h2 style="font-size:1.25rem">Email</h2>
  <p style="font-family:var(--sans);font-size:1.05rem"><a href="mailto:{email}">{email}</a></p>
  <p class="muted" style="font-size:.88rem;margin-bottom:0">Advertising, partnership ya content queries ke liye bhi yahi address use karein.</p>
</div>
<h2>Kya likhein</h2>
<ul>
  <li>Kisi page par galat jaankari dikhe to page ka link aur error batayein.</li>
  <li>Kundli calculation se judi complaint ho to birth date/time/place likhein (optional – personal details share karne se pehle sochein).</li>
  <li>Advertising ya collaboration proposal ke liye clear subject likhein.</li>
</ul>
<p class="note-box"><strong>Dhyan dein:</strong> Personal consultation ke liye aap neeche diye gaye official WhatsApp number par message kar sakte hain. Kabhi bhi password, ID number ya bank details share na karein, aur kisi payment se pehle dhyan se verify karein.</p>
`
  },

  privacy: {
    crumb: 'Privacy Policy',
    title: 'Privacy Policy',
    h1: 'Privacy Policy',
    desc: 'Dheeraj Astro Guru aapki privacy ki respect karta hai. Jaanein hum kaunsa data lete hain aur kaise use karte hain.',
    body: `
<p>Ye privacy policy batati hai ki {brand} ({url}) aapki information ko kaise handle karta hai. Site use karke aap is policy se agree karte hain.</p>
<h2>1. Calculators, Geocoding aur AI Chat Data Flow</h2>
<p>Kundli, Panchang, Milan, Sade Sati, Numerology aur KP <strong>chart calculation aapke browser me</strong> hoti hai. Saved profiles aur preferences aapke device ke localStorage me rehte hain.</p>
<ul>
  <li><strong>Birthplace search (/api/places):</strong> City search queries Cloudflare ke through Photon (Komoot), Nominatim (OpenStreetMap) aur Open-Meteo ko lat/lon aur IANA timezone ke liye jaati hain.</li>
  <li><strong>AI Chat & Couple Report (/api/kp-chat, /api/milan-ai):</strong> Jab aap consent checkbox tick karke sawal bhejte hain, tab aapka calculated chart data (birth date, time, lat/lon/UTC), sawal aur optional context Cloudflare ke through Google Gemini API (ya Workers AI fallback) ko reply banane ke liye bheja jata hai. Passwords, IDs ya sensitive medical/legal records na likhein.</li>
  <li><strong>Anonymous feedback, funnel counters & rate limiting:</strong> Optional 👍/👎 votes aur sirf daily aggregate step counts (<code>form_started</code>, <code>chart_created</code>, <code>question_asked</code>, <code>error</code> aur language code) bina naam, birth details, sawal, device ID ya IP ke Cloudflare D1 me ginte hain taki drop-off samajh sakein. Abuse rokne ke liye sirf IP address ka SHA-256 hash temporary rate-limit counter me rakha jata hai (raw IP save nahi hota).</li>
</ul>
<h2>2. Cookies aur advertising</h2>
<p>Hum ads dikhane ke liye third-party advertising networks (jaise Google AdSense) use kar sakte hain. Google samet third-party vendors aapki interest ke hisaab se ads dikhane ke liye cookies use kar sakte hain. Aap Google ki <a href="https://adssettings.google.com/" rel="nofollow noopener" target="_blank">Ads Settings</a> se personalised ads band kar sakte hain ya <a href="https://www.aboutads.info/" rel="nofollow noopener" target="_blank">aboutads.info</a> par opt-out kar sakte hain.</p>
<h2>3. Analytics</h2>
<p>Site ki performance samajhne ke liye hum generic, anonymous usage data (jaise page views) collect kar sakte hain. Ye data kisi individual ki identity se link nahi hota.</p>
<h2>4. Affiliate links</h2>
<p>Site par kuch product links affiliate ho sakte hain. Aise link se kharidari karne par hume commission mil sakta hai jo site chalane me madad karta hai – aapko koi extra charge nahi lagta. Partner sites ki apni privacy policies hoti hain.</p>
<h2>5. Bachchon ki privacy</h2>
<p>Ye site 13 saal se kam umar ke bachchon se jaan-boojh kar koi personal information collect nahi karti.</p>
<h2>6. Aapke adhikaar</h2>
<p>Aap humse contact karke jaan sakte hain ki aapka koi data hamare paas hai ya nahi, aur use delete karne ka request kar sakte hain. Email: <a href="mailto:{email}">{email}</a>.</p>
<h2>7. Changes</h2>
<p>Is policy ko time-to-time update kiya ja sakta hai. Changes isi page par "Last updated" date ke saath dikhenge.</p>
`
  },

  terms: {
    crumb: 'Terms & Conditions',
    title: 'Terms & Conditions',
    h1: 'Terms & Conditions',
    desc: 'Dheeraj Astro Guru use karne ki terms.',
    body: `
<p>{brand} ({url}) use karne se pehle please ye terms dhyan se padhein. Site use jaari rakhne ka matlab hai ki aap in terms se agree karte hain.</p>
<h2>1. Service ka nature</h2>
<p>Ye site astrological information, general forecasts aur calculation tools provide karti hai. Content sirf information aur education ke liye hai.</p>
<h2>2. Koi guarantee nahi</h2>
<p>Astrological forecasts future ki guarantee nahi hain. Hum kisi outcome, benefit ya event ki accuracy ki guarantee nahi dete. Kundli calculation simple astronomical formulas par based hai aur isme error ki sambhavna rehti hai.</p>
<h2>3. User ki responsibility</h2>
<p>Astrological information ke basis par liye kisi bhi decision (medical, legal, financial, marriage, etc.) ki poori responsibility user ki hai. Hum kisi bhi loss ke liye liable nahi honge.</p>
<h2>4. Intellectual property</h2>
<p>Site ka content, design aur code {brand} ki property hain. Permission ke bina commercial reproduction prohibited hai; personal use aur fair quotation (source link ke saath) allowed hai.</p>
<h2>5. Third-party links</h2>
<p>Site par external websites (partner products, puja services, etc.) ke links ho sakte hain. Unke content, price aur service ke liye hum responsible nahi hain.</p>
<h2>6. Changes</h2>
<p>Hum in terms ko kabhi bhi update kar sakte hain. Latest version isi page par available rahega.</p>
`
  },

  disclaimer: {
    crumb: 'Disclaimer',
    title: 'Disclaimer',
    h1: 'Disclaimer',
    desc: 'Dheeraj Astro Guru par di gayi jaankari ke use se juda important clarification.',
    body: `
<p>{brand} par publish kiya gaya sabhi content – rashifal, kundli calculation, nakshatra, ratna, rudraksha aur puja ki jaankari – <strong>sirf general information aur cultural/religious interest ke liye</strong> hai.</p>
<h2>Ye kya nahi hai</h2>
<ul>
  <li>Ye <strong>medical advice</strong> nahi hai. Kisi bhi bimari, dard ya health problem ke liye qualified doctor se milein. Astrological upay ko dawa ya ilaaj ka alternative na banayein.</li>
  <li>Ye <strong>legal ya financial advice</strong> nahi hai. Investment, tax ya legal matters me registered professional ki salah lein.</li>
  <li>Ye <strong>future ki guarantee</strong> nahi hai. Rashifal general tendencies par based hote hain; individual situations alag hoti hain.</li>
  <li>Kundli calculation simple astronomical formulas se aapke browser me hoti hai; ye professional ephemeris-based software ka replacement nahi hai.</li>
</ul>
<h2>Ratna, rudraksha aur puja</h2>
<p>Ratna pehnne, rudraksha pehnne ya puja karwane ka decision lene se pehle qualified astrologer se consult karein. Site par diye gaye partner links se kharidari par applicable terms concerned seller ki hongi.</p>
<h2>Affiliate disclosure</h2>
<p>Site par kuch links affiliate ho sakte hain. Inse hone wali kharidari par hume commission mil sakta hai, jo is service ko free rakhne me madad karta hai – aapko koi extra charge nahi lagta.</p>
<p>Kisi bhi sawal ke liye <a href="/contact/">contact karein</a>.</p>
`
  },

  updatedLabel: 'Last updated',
  notFound: {
    eyebrow: '404',
    h1: 'Ye page nahi mila',
    lead: 'Shayad link purana ho gaya hai. Aap phir se shuru kar sakte hain –',
    homeBtn: 'Home par jayein',
    rashifalBtn: 'Aaj ka rashifal',
    seoTitle: '404 – Page nahi mila',
    seoDesc: 'Requested page nahi mila.'
  }
};
