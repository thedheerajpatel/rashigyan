// Page copy for English (en) and Hinglish (hg)

export const PAGES_EN = {
  kundli: {
    crumb: 'Kundli Calculator',
    eyebrow: 'Free tool · Calculated in your browser',
    h1: 'Create a free kundli – Janam Kundli Calculator',
    lead: 'Enter your birth date, time and place to instantly get your lagna, moon sign, birth nakshatra, tithi, navagraha positions, mahadasha and a preliminary Mangal Dosha check. No registration, and your data is never sent anywhere.',
    labels: {
      name: 'Name (optional)', namePh: 'e.g. Rahul Sharma',
      day: 'Birth day', dayPh: 'e.g. 15', month: 'Birth month',
      year: 'Birth year', yearPh: 'e.g. 1990',
      hour: 'Birth hour (0–23)', minute: 'Birth minute (0–59)',
      city: 'Place of birth', cityPh: 'e.g. Delhi, Mumbai, Jaipur…',
      cityFallback: 'If your city is not in the list, the calculation uses Varanasi longitude – lagna may differ by a few minutes.',
      submit: 'Calculate kundli',
      tzNote: 'As per Indian Standard Time (IST) · Lahiri ayanamsa',
      privacy: 'Your details are never sent to a server – the entire calculation runs on your phone or computer.'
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
        ['Nakshatra', 'The 27 lunar mansions reflect your core nature and karmic path. <a href="/nakshatra/">Read about the 27 nakshatras →</a>'],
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

  about: {
    crumb: 'About Us',
    title: 'About Us',
    h1: 'About RashiGyan',
    desc: 'RashiGyan is a modern, plain-language astrology platform – daily rashifal, a free kundli calculator and trustworthy guidance on remedies.',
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
<p class="note-box"><strong>Please note:</strong> We do not currently provide personal astrological consultation by phone or chat. If you wish to speak to an astrologer, approach a reputed service and stay cautious before making any payment.</p>
`
  },

  privacy: {
    crumb: 'Privacy Policy',
    title: 'Privacy Policy',
    h1: 'Privacy Policy',
    desc: 'RashiGyan respects your privacy. Learn what data we collect and how we use it.',
    body: `
<p>This privacy policy explains how {brand} ({url}) handles your information. By using the site you agree to this policy.</p>
<h2>1. Kundli calculator and personal information</h2>
<p>The birth date, time, place and name entered in the kundli calculator <strong>stay in your browser</strong> and are not sent to our servers. We do not store them.</p>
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
    desc: 'Terms for using RashiGyan.',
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
    desc: 'Important clarification about the use of information on RashiGyan.',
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
    lead: 'Birth date, time aur place bharo aur turant pao: lagna, moon sign, janm nakshatra, tithi, navagraha ki position, mahadasha aur Mangal Dosha ki preliminary jaankari. Koi registration nahi, aapka data kahin bheja nahi jaata.',
    labels: {
      name: 'Naam (optional)', namePh: 'Jaise: Rahul Sharma',
      day: 'Birth din', dayPh: 'Jaise 15', month: 'Birth mahina',
      year: 'Birth saal', yearPh: 'Jaise 1990',
      hour: 'Birth ghanta (0–23)', minute: 'Birth minute (0–59)',
      city: 'Birth place', cityPh: 'Jaise: Delhi, Mumbai, Jaipur…',
      cityFallback: 'City list me nahi hai to calculation Varanasi longitude se hoga – lagna me kuch minute ka farak ho sakta hai.',
      submit: 'Kundli calculate karo',
      tzNote: 'Indian Standard Time (IST) ke hisaab se · Lahiri ayanamsa',
      privacy: 'Aapki details kisi server par nahi bheji jaati – poori calculation aapke phone/computer me hoti hai.'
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
        ['Nakshatra', 'Chandrama ki 27 positions se aapka core nature aur karmic path dikhta hai. <a href="/nakshatra/">27 nakshatra padhein →</a>'],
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

  about: {
    crumb: 'Hamare baare me',
    title: 'Hamare baare me',
    h1: 'RashiGyan ke baare me',
    desc: 'RashiGyan ek modern, plain-language astrology platform hai – daily rashifal, free kundli calculator aur upayo par bharose-mand jaankari.',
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
<p class="note-box"><strong>Dhyan dein:</strong> Hum filhal phone ya chat par kisi bhi tarah ki personal astrological consultation nahi dete. Kisi astrologer se baat karne ke liye kisi reputed service se contact karein aur payment se pehle savdhani rakhein.</p>
`
  },

  privacy: {
    crumb: 'Privacy Policy',
    title: 'Privacy Policy',
    h1: 'Privacy Policy',
    desc: 'RashiGyan aapki privacy ki respect karta hai. Jaanein hum kaunsa data lete hain aur kaise use karte hain.',
    body: `
<p>Ye privacy policy batati hai ki {brand} ({url}) aapki information ko kaise handle karta hai. Site use karke aap is policy se agree karte hain.</p>
<h2>1. Kundli calculator aur personal information</h2>
<p>Kundli calculator me bhari gayi birth date, time, place aur naam <strong>aapke browser me hi rehte hain</strong> aur hamare server par nahi bheje jaate. Hum unhe store nahi karte.</p>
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
    desc: 'RashiGyan use karne ki terms.',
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
    desc: 'RashiGyan par di gayi jaankari ke use se juda important clarification.',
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
