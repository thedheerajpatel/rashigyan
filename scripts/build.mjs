// राशिज्ञान – स्टैटिक साइट जनरेटर
// चलाएँ: node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { SITE, ROOT, page, breadcrumbs, breadcrumbLd, adSlot, affiliateCard, ctaBand, stars, hindiDate, isoDate, HINDI_MONTHS, logoMark } from './lib/layout.mjs';
import { RASHI_INFO, NAKSHATRA_INFO } from './lib/data.mjs';
import { dailyFor, POOLS, LUCKY_COLORS, LUCKY_TIMES, rating } from './lib/daily.mjs';
import { writeFileSync as _w } from 'node:fs';

const require = createRequire(import.meta.url);
const A = require('../assets/js/astro.js');

const DIST = path.join(ROOT, 'dist');
const TODAY = new Date();
const DATE_STR = isoDate(TODAY);
const HI_TODAY = hindiDate(TODAY);

const SLUGS = ['mesh', 'vrishabh', 'mithun', 'kark', 'singh', 'kanya', 'tula', 'vrishchik', 'dhanu', 'makar', 'kumbh', 'meen'];

function write(rel, content) {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ---------------- आज का पंचांग ---------------- */
function todayPanchang() {
  const r = A.compute({ year: TODAY.getFullYear(), month: TODAY.getMonth() + 1, day: TODAY.getDate(), hour: 9, minute: 0, tzOffset: 5.5, lat: 28.6139, lon: 77.2090 });
  return {
    tithi: r.tithi.label,
    nakshatra: A.NAKSHATRAS[r.moonNakshatra],
    sunRashi: A.RASHIS[r.sunRashi],
    moonRashi: A.RASHIS[r.moonRashi],
    weekday: r.weekday
  };
}

/* ---------------- होम ---------------- */
function homePage() {
  const pan = todayPanchang();
  const wheel = (() => {
    const map = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 10, 7: 4, 8: 11, 11: 5, 12: 9, 13: 8, 14: 7, 15: 6 };
    let out = '';
    for (let i = 0; i < 16; i++) {
      if (map[i] === undefined) out += '<span class="wheel__cell" aria-hidden="true"></span>';
      else out += `<span class="wheel__cell" title="${RASHI_INFO[map[i]].name}">${RASHI_INFO[map[i]].symbol}</span>`;
    }
    return `<div class="wheel" aria-hidden="true">${out}<div class="wheel__center"><span>राशि<small>चक्र</small></span></div></div>`;
  })();

  const rashiCards = RASHI_INFO.map((r, i) =>
    `<a class="card card-link rashi-card" href="/rashifal/${SLUGS[i]}/">
      <span class="rashi-card__icon" aria-hidden="true">${r.symbol}</span>
      <span class="rashi-card__name">${r.name}</span>
      <span class="rashi-card__meta">स्वामी ${r.lord} · ${r.element}</span>
    </a>`).join('');

  const tools = [
    ['/kundli/', 'कुंडली कैलकुलेटर', 'जन्म तिथि, समय और स्थान से लग्न, चन्द्र राशि, नक्षत्र, दशा और मंगल दोष की तुरंत गणना।', 'मुफ़्त · ऑफ़लाइन गणना'],
    ['/rashifal/', 'आज का राशिफल', 'हर राशि के लिए प्रेम, करियर, धन और स्वास्थ्य का दैनिक फलादेश।', 'प्रतिदिन नया'],
    ['/nakshatra/', '27 नक्षत्र गाइड', 'जन्म नक्षत्र का स्वभाव, देवता और जीवन पर प्रभाव – सरल हिन्दी में।', 'ज्योतिष ज्ञान'],
    ['/ratna/', 'रत्न गाइड', 'नवरत्न, किस ग्रह के लिए कौन-सा रत्न और धारण करने से पहले क्या ध्यान रखें।', 'उपाय'],
    ['/rudraksha/', 'रुद्राक्ष गाइड', '1 से 14 मुखी रुद्राक्ष का महत्व और किसके लिए उपयुक्त है।', 'उपाय'],
    ['/puja/', 'पूजा एवं शांति उपाय', 'ग्रह शांति, दोष निवारण और मंगल कामनाओं की पूजा – कब और क्यों।', 'उपाय']
  ].map(([href, title, text, tag]) =>
    `<a class="card card-link" href="${href}"><span class="eyebrow">${tag}</span><h3>${title}</h3><p class="muted">${text}</p></a>`).join('');

  const faqs = [
    ['क्या राशिज्ञान पर कुंडली बनाना मुफ़्त है?', 'हाँ। कुंडली कैलकुलेटर पूरी तरह मुफ़्त है और आपके ब्राउज़र में ही गणना करता है। जन्म विवरण कहीं भेजा नहीं जाता।'],
    ['राशिफल किस आधार पर बनता है?', 'हम चन्द्र राशि के आधार पर दैनिक फलादेश देते हैं, जो भारतीय ज्योतिष की परंपरा है। साथ ही सूर्य राशि और नक्षत्र की जानकारी कुंडली पेज पर मिलती है।'],
    ['कुंडली की गणना कितनी सटीक है?', 'सूर्य, चन्द्र और लग्न की गणना खगोलीय सूत्रों से होती है। यह सामान्य मार्गदर्शन के लिए पर्याप्त है, लेकिन पेशेवर फलादेश हेतु पूर्ण एफेमेरिस और योग्य ज्योतिषी की आवश्यकता होती है।'],
    ['क्या रत्न हमेशा धारण करने चाहिए?', 'नहीं। रत्न धारण करने से पहले अपनी पूरी कुंडली और ग्रह-स्थिति योग्य ज्योतिषी से जँचवाएँ। गलत रत्न नुकसान भी कर सकता है।']
  ].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');

  const content = `
<section class="hero">
  <div class="wrap hero__inner">
    <div class="hero__copy">
      <span class="hero__eyebrow">ज्योतिष · सरल हिन्दी में</span>
      <h1>अपनी राशि जानें,<br><em>आज के दिन</em> को समझें</h1>
      <p class="hero__lead">दैनिक राशिफल, मुफ़्त कुंडली गणना, 27 नक्षत्र और रत्न-रुद्राक्ष के भरोसेमंद उपाय – सब एक जगह, आसान हिन्दी में।</p>
      <div class="hero__actions">
        <a class="btn btn--gold" href="/rashifal/">आज का राशिफल देखें</a>
        <a class="btn btn--ghost" href="/kundli/">मुफ़्त कुंडली बनाएँ</a>
      </div>
      <div class="hero__trust">
        <span>बिना रजिस्ट्रेशन</span>
        <span>गणना ब्राउज़र में</span>
        <span>शुद्ध हिन्दी</span>
      </div>
    </div>
    <div class="wheel-wrap">${wheel}</div>
  </div>
</section>

<section class="section--tight" aria-label="आज का पंचांग">
  <div class="wrap">
    <div class="card card--flat" style="display:flex;flex-wrap:wrap;gap:10px 28px;align-items:center;justify-content:space-between">
      <div><span class="eyebrow" style="margin:0">आज का पंचांग · ${HI_TODAY}</span></div>
      <div class="chip-row">
        <span class="chip"><strong>वार:</strong> ${pan.weekday}</span>
        <span class="chip"><strong>तिथि:</strong> ${pan.tithi}</span>
        <span class="chip"><strong>नक्षत्र:</strong> ${pan.nakshatra}</span>
        <span class="chip"><strong>सूर्य राशि:</strong> ${pan.sunRashi}</span>
        <span class="chip"><strong>चन्द्र राशि:</strong> ${pan.moonRashi}</span>
      </div>
    </div>
  </div>
</section>

<section class="section" id="rashifal">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="eyebrow">12 राशियाँ</span>
        <h2>अपनी राशि चुनें</h2>
        <p>अपनी चन्द्र राशि चुनकर आज का विस्तृत राशिफल, शुभ रंग, अंक और उपाय देखें।</p>
      </div>
      <a class="btn btn--line btn--sm" href="/rashifal/">सभी राशिफल →</a>
    </div>
    <div class="grid grid--4">${rashiCards}</div>
  </div>
</section>

${adSlot('mid', 'विज्ञापन')}

<section class="section section--tight">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="eyebrow">मुफ़्त टूल और गाइड</span>
        <h2>ज्योतिष, बिना उलझन के</h2>
        <p>जो काम आपके काम आए – सिर्फ़ वही। हर पेज साफ़ हिन्दी में, मोबाइल पर भी आसानी से पढ़ने योग्य।</p>
      </div>
    </div>
    <div class="grid grid--3">${tools}</div>
  </div>
</section>

<section class="section section--tight" aria-label="रत्न और उपाय">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="eyebrow">उपाय · रत्न · रुद्राक्ष</span>
        <h2>ग्रह-शांति के पारंपरिक साधन</h2>
        <p>ज्योतिषीय परंपरा में रत्न, रुद्राक्ष और पूजा को ग्रहों को संतुलित करने का साधन माना गया है। नीचे चुनिंदा विकल्प देखें।</p>
      </div>
    </div>
    <div class="product-grid">
      ${affiliateCard('gemstones', 'जन्म राशि का रत्न', 'मूँगा, पुखराज, नीलम, पन्ना, माणिक्य – प्रमाणित और उपयुक्त रत्न चुनें।', '₹599 से')}
      ${affiliateCard('rudraksha', 'मूल रुद्राक्ष माला', '1 से 14 मुखी रुद्राक्ष, पूजा और धारण हेतु।', '₹299 से')}
      ${affiliateCard('puja', 'ग्रह शांति पूजा', 'नवग्रह शांति, मंगल दोष और शनि शांति के लिए अनुभवी पंडितों द्वारा पूजा।', '₹999 से')}
    </div>
    <p class="form-note">ऊपर के कार्ड साझेदार लिंक (affiliate) हो सकते हैं – खरीद पर हमें छोटा कमीशन मिल सकता है, आपको कोई अतिरिक्त शुल्क नहीं।</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">सवाल-जवाब</span><h2>अक्सर पूछे जाने वाले प्रश्न</h2></div></div>
    <div class="faq">${faqs}</div>
  </div>
</section>

${ctaBand()}
`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: 'क्या राशिज्ञान पर कुंडली बनाना मुफ़्त है?', acceptedAnswer: { '@type': 'Answer', text: 'हाँ, कुंडली कैलकुलेटर मुफ़्त है और गणना आपके ब्राउज़र में होती है।' } },
        { '@type': 'Question', name: 'राशिफल किस आधार पर बनता है?', acceptedAnswer: { '@type': 'Answer', text: 'दैनिक राशिफल चन्द्र राशि के आधार पर दिया जाता है।' } },
        { '@type': 'Question', name: 'कुंडली की गणना कितनी सटीक है?', acceptedAnswer: { '@type': 'Answer', text: 'सूर्य, चन्द्र और लग्न खगोलीय सूत्रों से निकाले जाते हैं; पेशेवर फलादेश हेतु पूर्ण एफेमेरिस आवश्यक है।' } }
      ]
    }
  ];

  return page({
    title: SITE.name,
    description: 'राशिज्ञान – आज का राशिफल हिन्दी में, मुफ़्त कुंडली गणना, 27 नक्षत्र, रत्न, रुद्राक्ष और पूजा की भरोसेमंद जानकारी। अपनी राशि चुनें और आज का फलादेश पढ़ें।',
    pathName: '/',
    content,
    jsonLd
  });
}

/* ---------------- राशिफल हब ---------------- */
function rashifalHub() {
  const cards = RASHI_INFO.map((r, i) => {
    const d = dailyFor(i, DATE_STR);
    return `<a class="card card-link" href="/rashifal/${SLUGS[i]}/">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
        <span style="font-size:1.6rem;color:var(--maroon)" aria-hidden="true">${r.symbol}</span>
        <div><h3 style="margin:0">${r.name}</h3><span class="muted" style="font-size:.8rem">${r.lord} · ${r.element}</span></div>
        <span class="badge" style="margin-left:auto">${d.ratings.overall}%</span>
      </div>
      <p class="muted" style="font-size:.92rem">${d.overall.slice(0, 92)}…</p>
      <span class="product-card__cta">पूरा राशिफल →</span>
    </a>`;
  }).join('');

  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs([['/', 'होम'], ['/rashifal/', 'आज का राशिफल']])}
    <span class="eyebrow" style="margin-top:14px">दैनिक राशिफल · ${HI_TODAY}</span>
    <h1>आज का राशिफल – सभी 12 राशियाँ</h1>
    <p class="lead">चन्द्र राशि के अनुसार आज का फलादेश: स्वभाव, प्रेम, करियर, धन और स्वास्थ्य। अपनी राशि पर टैप करें और पूरा फलादेश पढ़ें।</p>
  </div>
</section>
${adSlot('top', 'विज्ञापन')}
<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--3">${cards}</div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="note-box"><strong>राशिफल कैसे पढ़ें?</strong> अपनी <strong>चन्द्र राशि</strong> (जन्म के समय चन्द्रमा जिस राशि में था) से दैनिक फल पढ़ें। यदि पता न हो, तो <a href="/kundli/">मुफ़्त कुंडली</a> से एक मिनट में जानें। सूर्य राशि से पढ़ना भी लोकप्रिय है, पर परंपरा में दैनिक फल हेतु चन्द्र राशि ही मुख्य है।</div>
  </div>
</section>
${ctaBand()}
`;

  return page({
    title: `आज का राशिफल ${HI_TODAY} – सभी 12 राशियाँ`,
    description: `आज ${HI_TODAY} का राशिफल हिन्दी में – मेष से मीन तक सभी 12 राशियों के लिए प्रेम, करियर, धन और स्वास्थ्य का फलादेश।`,
    pathName: '/rashifal/',
    content,
    jsonLd: [breadcrumbLd([['/', 'होम'], ['/rashifal/', 'आज का राशिफल']]), {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'आज का राशिफल', inLanguage: 'hi-IN',
      hasPart: RASHI_INFO.map((r, i) => ({ '@type': 'WebPage', name: `${r.name} राशिफल`, url: `${SITE.url}/rashifal/${SLUGS[i]}/` }))
    }]
  });
}

/* ---------------- व्यक्तिगत राशिफल पेज ---------------- */
function rashiPage(idx) {
  const r = RASHI_INFO[idx];
  const d = dailyFor(idx, DATE_STR);
  const slug = SLUGS[idx];
  const url = `/rashifal/${slug}/`;

  const rateRow = (label, val) =>
    `<div class="rating-row"><span class="rating-row__label">${label}</span><span class="rating-row__val"><span class="stars" aria-hidden="true">${'★'.repeat(Math.round(val / 20))}<span class="stars__off">${'★'.repeat(5 - Math.round(val / 20))}</span></span><span class="badge">${val}%</span></span></div>`;

  const otherRashis = RASHI_INFO.map((x, i) => i === idx ? '' :
    `<a class="chip" href="/rashifal/${SLUGS[i]}/">${x.symbol} ${x.name}</a>`).join('');

  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs([['/', 'होम'], ['/rashifal/', 'आज का राशिफल'], [url, r.name]])}
  </div>
</section>
<div class="wrap">
  <div class="rashi-hero">
    <div class="rashi-hero__glyph" aria-hidden="true">${r.symbol}</div>
    <div>
      <span class="eyebrow" style="color:var(--gold-2)">आज का राशिफल · <span id="rf-date">${HI_TODAY}</span></span>
      <h1>${r.name} राशि</h1>
      <p>${r.name} राशि के जातकों के लिए आज का दिन कैसा रहेगा – प्रेम, कार्य, धन और स्वास्थ्य पर एक नज़र।</p>
      <div class="rashi-hero__meta">
        <span>स्वामी ग्रह: ${r.lord}</span>
        <span>तत्व: ${r.element}</span>
        <span>स्वभाव: ${r.type}</span>
        <span>शुभ दिन: ${r.day}</span>
      </div>
    </div>
  </div>
</div>
${adSlot('top', 'विज्ञापन')}

<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--2" style="align-items:start">
      <div class="card">
        <h2 style="font-size:1.4rem">आज का सार</h2>
        <p id="rf-overall">${d.overall}</p>
        <div class="chip-row" data-rf-chips>
          <span class="chip chip--gold">शुभ रंग: <strong id="rf-color">${d.color}</strong></span>
          <span class="chip chip--gold">शुभ अंक: <strong id="rf-number">${d.luckyNumber}</strong></span>
          <span class="chip chip--gold">शुभ समय: <strong id="rf-time">${d.luckyTime}</strong></span>
        </div>
      </div>
      <div class="card">
        <h2 style="font-size:1.4rem">आज का रेटिंग</h2>
        ${rateRow('समग्र दिन', d.ratings.overall)}
        ${rateRow('प्रेम-संबंध', d.ratings.love)}
        ${rateRow('करियर-काम', d.ratings.career)}
        ${rateRow('धन-लाभ', d.ratings.money)}
        ${rateRow('स्वास्थ्य', d.ratings.health)}
      </div>
    </div>
  </div>
</section>

<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--2">
      <div class="card"><h2 style="font-size:1.25rem">❤️ प्रेम और संबंध</h2><p id="rf-love">${d.love}</p></div>
      <div class="card"><h2 style="font-size:1.25rem">💼 करियर और कार्यक्षेत्र</h2><p id="rf-career">${d.career}</p></div>
      <div class="card"><h2 style="font-size:1.25rem">💰 धन और आर्थिक स्थिति</h2><p id="rf-money">${d.money}</p></div>
      <div class="card"><h2 style="font-size:1.25rem">🌿 स्वास्थ्य</h2><p id="rf-health">${d.health}</p></div>
    </div>
    <div class="note-box" style="margin-top:16px"><strong>आज का उपाय:</strong> <span id="rf-remedy">${d.remedy}</span></div>
  </div>
</section>

<section class="section--tight">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">राशि परिचय</span><h2>${r.name} राशि का स्वभाव</h2></div></div>
    <div class="prose">
      <p>${r.personality}</p>
      <p><strong>करियर:</strong> ${r.career}</p>
      <p><strong>प्रेम:</strong> ${r.love}</p>
      <p><strong>स्वास्थ्य:</strong> ${r.health}</p>
    </div>
  </div>
</section>

${adSlot('mid', 'विज्ञापन')}

<section class="section--tight">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="eyebrow">${r.name} राशि के उपाय</span>
        <h2>रत्न, रुद्राक्ष और पूजा</h2>
        <p>${r.name} राशि के स्वामी ${r.lord} हैं। परंपरागत रूप से सुझाया गया रत्न <strong>${r.gemstone}</strong> और रुद्राक्ष <strong>${r.rudraksha}</strong> माना जाता है। धारण से पहले योग्य ज्योतिषी से परामर्श अवश्य करें।</p>
      </div>
    </div>
    <div class="product-grid">
      ${affiliateCard('gemstones', r.gemstone + ' (' + r.gemstoneEn + ')', r.name + ' राशि के लिए परंपरागत रूप से सुझाया गया रत्न। प्रमाणित विकल्प देखें।', '₹599 से')}
      ${affiliateCard('rudraksha', r.rudraksha, 'पूजा और धारण हेतु शुद्ध रुद्राक्ष।', '₹299 से')}
      ${affiliateCard('puja', r.puja, r.lord + ' ग्रह की शांति हेतु पारंपरिक पूजा।', '₹999 से')}
    </div>
  </div>
</section>

<section class="section--tight">
  <div class="wrap">
    <div class="section-head"><div><h2>अन्य राशियों का राशिफल</h2></div></div>
    <div class="chip-row">${otherRashis}</div>
  </div>
</section>

<section class="section--tight">
  <div class="wrap">
    <div class="note-box"><strong>ध्यान दें:</strong> यह दैनिक फलादेश चन्द्र राशि पर आधारित एक सामान्य मार्गदर्शन है। व्यक्तिगत निर्णयों के लिए पूर्ण कुंडली का विश्लेषण आवश्यक है। <a href="/kundli/">अपनी मुफ़्त कुंडली बनाएँ →</a></div>
  </div>
</section>
`;

  const rfData = {
    date: DATE_STR,
    rashi: idx,
    months: HINDI_MONTHS,
    colors: LUCKY_COLORS,
    times: LUCKY_TIMES,
    pools: POOLS
  };

  const jsonLd = [
    breadcrumbLd([['/', 'होम'], ['/rashifal/', 'आज का राशिफल'], [url, r.name]]),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: `${r.name} राशि का आज का राशिफल – ${HI_TODAY}`,
      description: `${r.name} राशि के लिए ${HI_TODAY} का फलादेश: प्रेम, करियर, धन, स्वास्थ्य और उपाय।`,
      inLanguage: 'hi-IN',
      datePublished: DATE_STR,
      dateModified: DATE_STR,
      author: { '@type': 'Organization', name: SITE.name },
      publisher: { '@type': 'Organization', name: SITE.name }
    }
  ];

  return page({
    title: `${r.name} राशि का राशिफल ${HI_TODAY} – आज का फलादेश`,
    description: `${r.name} राशि (${r.en}) का आज का राशिफल ${HI_TODAY}: प्रेम, करियर, धन और स्वास्थ्य। जानें आज का शुभ रंग, अंक, समय और उपाय।`,
    pathName: url,
    content,
    jsonLd,
    extraHead: `<script>window.__RASHIFAL__ = ${JSON.stringify(rfData).replace(/</g, '\\u003c')};</script>`
  });
}

/* ---------------- कुंडली पेज ---------------- */
function kundliPage() {
  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs([['/', 'होम'], ['/kundli/', 'कुंडली कैलकुलेटर']])}
    <span class="eyebrow" style="margin-top:14px">मुफ़्त टूल · ब्राउज़र में गणना</span>
    <h1>मुफ़्त कुंडली बनाएँ – जन्म कुंडली कैलकुलेटर</h1>
    <p class="lead">जन्म तिथि, समय और स्थान भरें और तुरंत पाएँ: लग्न, चन्द्र राशि, जन्म नक्षत्र, तिथि, नवग्रह की स्थिति, महादशा और मंगल दोष की प्रारंभिक जानकारी। कोई रजिस्ट्रेशन नहीं, आपका डेटा कहीं नहीं भेजा जाता।</p>
  </div>
</section>
<div class="wrap">
  <div class="card" style="position:relative">
    <form id="kundli-form" novalidate>
      <div class="form-grid form-grid--3">
        <div class="field">
          <label for="k-name">नाम (वैकल्पिक)</label>
          <input id="k-name" name="name" type="text" placeholder="जैसे: राहुल शर्मा" autocomplete="name">
        </div>
        <div class="field">
          <label for="k-day">जन्म दिन</label>
          <input id="k-day" name="day" type="number" min="1" max="31" required placeholder="जैसे 15">
        </div>
        <div class="field">
          <label for="k-month">जन्म माह</label>
          <select id="k-month" name="month" required>
            ${HINDI_MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="k-year">जन्म वर्ष</label>
          <input id="k-year" name="year" type="number" min="1900" max="2100" required placeholder="जैसे 1990">
        </div>
        <div class="field">
          <label for="k-hour">जन्म घंटा (0–23)</label>
          <input id="k-hour" name="hour" type="number" min="0" max="23" required value="10">
        </div>
        <div class="field">
          <label for="k-minute">जन्म मिनट (0–59)</label>
          <input id="k-minute" name="minute" type="number" min="0" max="59" required value="0">
        </div>
        <div class="field field--full">
          <label for="k-city">जन्म स्थान</label>
          <input id="k-city" name="city" type="text" list="cities" placeholder="जैसे: दिल्ली, मुंबई, जयपुर…" value="दिल्ली">
          <datalist id="cities">
            <option value="दिल्ली"></option><option value="मुंबई"></option><option value="कोलकाता"></option>
            <option value="चेन्नई"></option><option value="बेंगलुरु"></option><option value="हैदराबाद"></option>
            <option value="जयपुर"></option><option value="लखनऊ"></option><option value="पटना"></option>
            <option value="अहमदाबाद"></option><option value="पुणे"></option><option value="भोपाल"></option>
            <option value="वाराणसी"></option><option value="नागपुर"></option><option value="सूरत"></option>
            <option value="कानपुर"></option><option value="जोधपुर"></option><option value="चंडीगढ़"></option>
            <option value="गुवाहाटी"></option><option value="रांची"></option><option value="रायपुर"></option>
            <option value="देहरादून"></option><option value="जम्मू"></option><option value="अमृतसर"></option>
            <option value="श्रीनगर"></option><option value="कोच्चि"></option>
          </datalist>
          <small>शहर सूची में न हो तो गणना वाराणसी के देशांतर से होगी – लग्न में कुछ मिनट का अंतर संभव है।</small>
        </div>
      </div>
      <div style="margin-top:18px;display:flex;flex-wrap:wrap;gap:12px;align-items:center">
        <button class="btn btn--gold" type="submit">कुंडली की गणना करें</button>
        <span class="muted" style="font-size:.85rem">भारतीय मानक समय (IST) के अनुसार · लाहिड़ी अयनांश</span>
      </div>
    </form>
    <p class="form-note">आपका विवरण किसी सर्वर पर नहीं भेजा जाता – पूरी गणना आपके फ़ोन/कंप्यूटर में होती है।</p>
  </div>

  <section class="result-panel" id="kundli-result" hidden aria-live="polite">
    <div class="kundli-top">
      <div class="chart-frame kundli-chart" id="k-chart"></div>
      <div class="card">
        <h2 style="font-size:1.35rem">कुंडली का सार</h2>
        <div id="k-basic"></div>
      </div>
    </div>

    <div class="card" style="margin-top:18px">
      <h2 style="font-size:1.35rem">ग्रहों की स्थिति</h2>
      <div class="table-scroll"><table class="planet-table" id="k-planets"></table></div>
      <p class="form-note">स्थिति डिग्री तक सरल खगोलीय सूत्रों से निकाली गई है। भाव संख्या उत्तर भारतीय पद्धति से लग्न से गिनी गई है।</p>
    </div>

    <div class="grid grid--2" style="margin-top:18px">
      <div class="card">
        <h2 style="font-size:1.35rem">विंशोत्तरी महादशा</h2>
        <div class="table-scroll"><table class="planet-table" id="k-dasha"></table></div>
      </div>
      <div class="card">
        <h2 style="font-size:1.35rem">मंगल दोष और रत्न</h2>
        <div class="note-box" id="k-mangal" style="margin-bottom:12px"></div>
        <p class="muted" id="k-gem" style="font-size:.93rem"></p>
      </div>
    </div>
    <div class="note-box" style="margin-top:18px"><strong>महत्वपूर्ण:</strong> यह गणना शिक्षा और सामान्य मार्गदर्शन हेतु है। विवाह, निवेश या स्वास्थ्य जैसे महत्वपूर्ण निर्णयों के लिए योग्य ज्योतिषी से विस्तृत परामर्श लें। रत्न धारण करने से पहले विशेषज्ञ की सलाह अनिवार्य मानें।</div>
  </section>
</div>
${adSlot('bottom', 'विज्ञापन')}
<section class="section">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">समझने के लिए</span><h2>कुंडली के मुख्य अंग</h2></div></div>
    <div class="grid grid--3">
      <div class="card"><h3>लग्न</h3><p class="muted">जन्म के समय पूर्वी क्षितिज पर उदय होती राशि। यह शरीर, व्यक्तित्व और जीवन की दिशा बताता है।</p></div>
      <div class="card"><h3>चन्द्र राशि और नक्षत्र</h3><p class="muted">मन और भावनाओं का कारक। जन्म नक्षत्र से विंशोत्तरी महादशा तय होती है।</p></div>
      <div class="card"><h3>महादशा</h3><p class="muted">ग्रहों की समय-अवधि, जो जीवन के अलग-अलग अध्यायों का स्वर तय करती है।</p></div>
      <div class="card"><h3>नक्षत्र</h3><p class="muted">चन्द्रमा की 27 स्थितियों से व्यक्ति का मूल स्वभाव और कर्म-पथ झलकता है। <a href="/nakshatra/">27 नक्षत्र पढ़ें →</a></p></div>
      <div class="card"><h3>भाव</h3><p class="muted">12 भाव जीवन के क्षेत्र बताते हैं – धन, परिवार, करियर, विवाह आदि।</p></div>
      <div class="card"><h3>मंगल दोष</h3><p class="muted">मंगल का कुछ भावों में होना विवाह में विलंब का संकेत माना जाता है – पर यह केवल एक कारक है।</p></div>
    </div>
    <div class="faq" style="margin-top:26px">
      <details><summary>कुंडली बनाने के लिए क्या-क्या चाहिए?</summary><p>जन्म की तारीख, समय और स्थान। समय जितना सटीक होगा, लग्न और भाव उतने ही सही आएँगे।</p></details>
      <details><summary>जन्म समय न पता हो तो क्या करें?</summary><p>लग्न के बिना भी चन्द्र राशि और नक्षत्र लगभग सही आते हैं (दिन में चन्द्रमा एक राशि से आगे निकल सकता है)। सही समय पता करने के लिए जन्म प्रमाण-पत्र देखें या परिवार से पूछें।</p></details>
      <details><summary>क्या यह वैदिक ज्योतिष की मान्य गणना है?</summary><p>यह लाहिड़ी अयनांश से निरयन स्थिति निकालता है और सूर्य, चन्द्र व लग्न के लिए मानक खगोलीय सूत्रों का उपयोग करता है। ग्रहों की स्थिति लगभग 1° तक सटीक रहती है।</p></details>
    </div>
  </div>
</section>
${ctaBand()}
`;

  return page({
    title: 'मुफ़्त कुंडली कैलकुलेटर – जन्म कुंडली ऑनलाइन बनाएँ',
    description: 'जन्म तिथि, समय और स्थान से मुफ़्त कुंडली बनाएँ – लग्न, चन्द्र राशि, नक्षत्र, तिथि, नवग्रह, महादशा और मंगल दोष की तुरंत जानकारी, हिन्दी में।',
    pathName: '/kundli/',
    content,
    jsonLd: [breadcrumbLd([['/', 'होम'], ['/kundli/', 'कुंडली कैलकुलेटर']]), {
      '@context': 'https://schema.org', '@type': 'WebApplication', name: 'कुंडली कैलकुलेटर',
      applicationCategory: 'LifestyleApplication', operatingSystem: 'Any', inLanguage: 'hi-IN',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, url: `${SITE.url}/kundli/`
    }],
    extraHead: ''
  }).replace('</main>', '</main>').replace('<script src="/assets/js/site.js" defer></script>',
    '<script src="/assets/js/astro.js" defer></script>\n<script src="/assets/js/kundli.js" defer></script>\n<script src="/assets/js/site.js" defer></script>');
}

/* ---------------- नक्षत्र पेज ---------------- */
function nakshatraPage() {
  const cards = NAKSHATRA_INFO.map(([name, deity, gana, desc], i) => {
    const start = (i * (360 / 27));
    const rashiA = RASHIS_FOR_NAK[i];
    return `<article class="card nak-card" id="nak-${i + 1}">
      <span class="nak-card__num">${i + 1}</span>
      <div>
        <h3>${name}</h3>
        <span class="nak-card__meta">देवता: ${deity} · गण: ${gana} · स्वामी: ${NAK_LORD[i]} · राशि: ${rashiA}</span>
        <p>${desc}</p>
      </div>
    </article>`;
  }).join('');

  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs([['/', 'होम'], ['/nakshatra/', '27 नक्षत्र']])}
    <span class="eyebrow" style="margin-top:14px">ज्योतिष ज्ञान</span>
    <h1>27 नक्षत्र – नाम, देवता, स्वभाव और प्रभाव</h1>
    <p class="lead">जन्म के समय चन्द्रमा जिस नक्षत्र में होता है, उसे जन्म नक्षत्र कहते हैं। यह व्यक्ति के मूल स्वभाव, संवेदनाओं और कर्म की दिशा को आकार देता है। अपना नक्षत्र जानने के लिए <a href="/kundli/">कुंडली कैलकुलेटर</a> का उपयोग करें।</p>
  </div>
</section>
${adSlot('top', 'विज्ञापन')}
<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--2">${cards}</div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="note-box"><strong>नक्षत्र क्या है?</strong> राशिचक्र के 360 अंशों को 27 बराबर भागों में बाँटा गया है; प्रत्येक भाग 13°20′ का होता है और एक नक्षत्र कहलाता है। प्रत्येक नक्षत्र के चार पाद (चरण) होते हैं, जो 3°20′ के होते हैं।</div>
  </div>
</section>
${ctaBand()}
`;

  return page({
    title: '27 नक्षत्र – नाम, देवता, स्वभाव और जन्म नक्षत्र का महत्व',
    description: 'सभी 27 नक्षत्रों की सूची – अश्विनी से रेवती तक – देवता, गण, स्वामी ग्रह और स्वभाव सहित सरल हिन्दी में। अपना जन्म नक्षत्र जानें।',
    pathName: '/nakshatra/',
    content,
    jsonLd: [breadcrumbLd([['/', 'होम'], ['/nakshatra/', '27 नक्षत्र']])]
  });
}

const RASHIS_FOR_NAK = [
  'मेष', 'मेष', 'वृषभ', 'वृषभ', 'मिथुन', 'मिथुन', 'कर्क', 'कर्क', 'कर्क',
  'सिंह', 'सिंह', 'सिंह', 'कन्या', 'कन्या', 'तुला', 'तुला', 'वृश्चिक', 'वृश्चिक',
  'धनु', 'धनु', 'धनु', 'मकर', 'मकर', 'कुंभ', 'कुंभ', 'मीन', 'मीन'
];
const NAK_LORD = ['केतु', 'शुक्र', 'सूर्य', 'चन्द्र', 'मंगल', 'राहु', 'गुरु', 'शनि', 'बुध', 'केतु', 'शुक्र', 'सूर्य', 'चन्द्र', 'मंगल', 'राहु', 'गुरु', 'शनि', 'बुध', 'केतु', 'शुक्र', 'सूर्य', 'चन्द्र', 'मंगल', 'राहु', 'गुरु', 'शनि', 'बुध'];

/* ---------------- रत्न पेज ---------------- */
const GEMS = [
  ['माणिक्य (Ruby)', 'सूर्य', 'सिंह, कर्क', 'ताँबा या स्वर्ण', 'आत्मविश्वास, नेतृत्व, पिता से संबंध'],
  ['मोती (Pearl)', 'चन्द्र', 'कर्क', 'चाँदी', 'मानसिक शांति, नींद, भावनात्मक स्थिरता'],
  ['मूँगा (Red Coral)', 'मंगल', 'मेष, वृश्चिक', 'ताँबा या स्वर्ण', 'साहस, ऊर्जा, मंगल दोष में सहायक'],
  ['पन्ना (Emerald)', 'बुध', 'मिथुन, कन्या', 'स्वर्ण या चाँदी', 'बुद्धि, वाणी, व्यापार, एकाग्रता'],
  ['पुखराज (Yellow Sapphire)', 'गुरु', 'धनु, मीन', 'स्वर्ण', 'ज्ञान, भाग्य, संतान और समृद्धि'],
  ['हीरा (Diamond)', 'शुक्र', 'वृषभ, तुला', 'स्वर्ण या चाँदी', 'प्रेम, आकर्षण, कला, सुख-सुविधा'],
  ['नीलम (Blue Sapphire)', 'शनि', 'मकर, कुंभ', 'पंचधातु या चाँदी', 'अनुशासन, कर्म, करियर में स्थिरता'],
  ['गोमेद (Hessonite)', 'राहु', 'कुंभ, वृषभ', 'चाँदी या पंचधातु', 'राहु के प्रभाव में संतुलन (सावधानी से)'],
  ['लहसुनिया (Cat\'s Eye)', 'केतु', 'मीन, मेष', 'चाँदी', 'आध्यात्मिक सुरक्षा, केतु शांति (सावधानी से)']
];

function ratnaPage() {
  const rows = GEMS.map(([gem, planet, rashi, metal, use]) =>
    `<tr><td><strong>${gem}</strong></td><td>${planet}</td><td>${rashi}</td><td>${metal}</td><td>${use}</td></tr>`).join('');

  const cards = GEMS.slice(0, 6).map(([gem, planet]) =>
    affiliateCard('gemstones', gem.split(' (')[0], `${planet} ग्रह के लिए परंपरागत रत्न। प्रमाणित विकल्प, प्राकृतिक और उपचारित।`, '₹599 से')).join('');

  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs([['/', 'होम'], ['/ratna/', 'रत्न गाइड']])}
    <span class="eyebrow" style="margin-top:14px">उपाय · नवरत्न</span>
    <h1>रत्न गाइड – कौन-सा रत्न किस ग्रह के लिए</h1>
    <p class="lead">वैदिक ज्योतिष में नवरत्न को ग्रहों की ऊर्जा को संतुलित करने का पारंपरिक साधन माना गया है। यहाँ जानें कि कौन-सा रत्न किस ग्रह और राशि से जुड़ा है, तथा धारण करने से पहले क्या ध्यान रखें।</p>
  </div>
</section>
${adSlot('top', 'विज्ञापन')}
<section class="section--tight">
  <div class="wrap">
    <div class="table-scroll">
      <table class="data-table">
        <thead><tr><th>रत्न</th><th>ग्रह</th><th>राशि</th><th>धातु</th><th>मुख्य लाभ (परंपरागत)</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--2">
      <div class="card"><h2 style="font-size:1.3rem">रत्न धारण करने से पहले</h2>
        <ul>
          <li><strong>कुंडली देखें:</strong> रत्न लाभकारी ग्रह का हो, शत्रु या मारक ग्रह का नहीं।</li>
          <li><strong>शुद्धता:</strong> प्राकृतिक, अनुपचारित (untreated) रत्न चुनें।</li>
          <li><strong>संस्कार:</strong> गंगाजल, दूध और मंत्र से शुद्धि करके ही धारण करें।</li>
          <li><strong>धातु और अंगूठी:</strong> ग्रह के अनुसार धातु और उँगली का चयन ज्योतिषी से कराएँ।</li>
          <li><strong>नीलम:</strong> नीलम बिना विशेषज्ञ सलाह के कभी न धारण करें।</li>
        </ul>
      </div>
      <div class="card"><h2 style="font-size:1.3rem">रत्न नहीं, उपाय भी हैं</h2>
        <p class="muted">रत्न हर किसी के लिए ज़रूरी नहीं। दान, मंत्र-जाप, व्रत, दीपक और पूजा जैसे सरल उपाय भी परंपरा में समान महत्व रखते हैं। बजट सीमित हो तो पहले इन्हीं पर ध्यान दें – देखें <a href="/puja/">पूजा और शांति उपाय</a> और <a href="/rudraksha/">रुद्राक्ष गाइड</a>।</p>
      </div>
    </div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">चुनिंदा रत्न</span><h2>प्रमाणित रत्न देखें</h2></div></div>
    <div class="product-grid">${cards}</div>
    <p class="form-note">रत्न खरीदने से पहले ज्योतिषी से परामर्श लें। ऊपर के लिंक साझेदार (affiliate) हो सकते हैं – खरीद पर हमें छोटा कमीशन मिल सकता है, आपको कोई अतिरिक्त शुल्क नहीं।</p>
  </div>
</section>
${ctaBand()}
`;
  return page({
    title: 'रत्न गाइड – नवरत्न, ग्रह, राशि, धातु और धारण के नियम',
    description: 'कौन-सा रत्न किस ग्रह व राशि के लिए है – माणिक्य, मोती, मूँगा, पन्ना, पुखराज, हीरा, नीलम, गोमेद और लहसुनिया की पूरी गाइड सरल हिन्दी में।',
    pathName: '/ratna/',
    content,
    jsonLd: [breadcrumbLd([['/', 'होम'], ['/ratna/', 'रत्न गाइड']])]
  });
}

/* ---------------- रुद्राक्ष पेज ---------------- */
const RUDRAS = [
  ['1 मुखी', 'साक्षात शिव का रूप', 'आध्यात्मिक जागरण, ध्यान और मोक्ष की कामना'],
  ['2 मुखी', 'अर्धनारीश्वर', 'दांपत्य जीवन में सामंजस्य, एकता और स्नेह'],
  ['3 मुखी', 'त्रिदेव (ब्रह्मा-विष्णु-महेश)', 'आत्मबल, स्वास्थ्य और मानसिक शांति'],
  ['4 मुखी', 'ब्रह्मा', 'बुद्धि, एकाग्रता, स्मरण शक्ति और अध्ययन'],
  ['5 मुखी', 'कालाग्नि रुद्र', 'सामान्य कल्याण हेतु सबसे अनुकूल – सभी धारण कर सकते हैं'],
  ['6 मुखी', 'कार्तिकेय', 'साहस, संकल्प-शक्ति और प्रतिस्पर्धा में सफलता'],
  ['7 मुखी', 'लक्ष्मी', 'धन, समृद्धि और आर्थिक स्थिरता'],
  ['8 मुखी', 'गणेश', 'बाधा-निवारण, बुद्धि और नई शुरुआत'],
  ['9 मुखी', 'दुर्गा', 'ऊर्जा, सुरक्षा और नकारात्मकता से रक्षा'],
  ['10 मुखी', 'विष्णु', 'शांति, संतुलन और स्थिरता'],
  ['11 मुखी', 'हनुमान', 'पराक्रम, साहस और आत्मविश्वास'],
  ['12 मुखी', 'सूर्य', 'तेज, नेतृत्व और आँखों/शरीर की ऊर्जा'],
  ['14 मुखी', 'शिव-पार्वती (पूर्ण रुद्राक्ष)', 'उच्चतम आध्यात्मिक शक्ति – विशेष साधना हेतु']
];

function rudrakshaPage() {
  const rows = RUDRAS.map(([m, deity, use]) =>
    `<tr><td><strong>${m}</strong></td><td>${deity}</td><td>${use}</td></tr>`).join('');
  const cards = [
    affiliateCard('rudraksha', '5 मुखी रुद्राक्ष माला', 'सबके लिए उपयुक्त, सामान्य कल्याण और शांति हेतु सबसे लोकप्रिय।', '₹299 से'),
    affiliateCard('rudraksha', 'रुद्राक्ष सिद्ध माला 108 दाने', 'जप और पूजा हेतु शुद्ध रुद्राक्ष की माला।', '₹399 से'),
    affiliateCard('rudraksha', '1 मुखी रुद्राक्ष', 'दुर्लभ और शक्तिशाली – ध्यान और साधना हेतु।', '₹2,499 से')
  ].join('');

  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs([['/', 'होम'], ['/rudraksha/', 'रुद्राक्ष गाइड']])}
    <span class="eyebrow" style="margin-top:14px">उपाय · रुद्राक्ष</span>
    <h1>रुद्राक्ष गाइड – कौन-सा मुखी किसके लिए</h1>
    <p class="lead">रुद्राक्ष को शिव का आशीर्वाद और ग्रह-शांति का सरल साधन माना गया है। मुखियों (mukhi) की संख्या के अनुसार उसका अधिष्ठाता देवता और फल अलग होता है। जानें कि आपके लिए कौन-सा रुद्राक्ष उपयुक्त हो सकता है।</p>
  </div>
</section>
${adSlot('top', 'विज्ञापन')}
<section class="section--tight">
  <div class="wrap">
    <div class="table-scroll">
      <table class="data-table">
        <thead><tr><th>रुद्राक्ष</th><th>अधिष्ठाता देवता</th><th>परंपरागत फल</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--2">
      <div class="card"><h2 style="font-size:1.3rem">धारण करने के सरल नियम</h2>
        <ul>
          <li>सोमवार या शिवरात्रि को स्नान के बाद "ॐ नमः शिवाय" का जप करते हुए धारण करें।</li>
          <li>माला गले में या कलाई पर रुद्राक्ष की डोरी से पहनें।</li>
          <li>स्नान करते समय हटाना ज़रूरी नहीं, पर साबुन-तेल से बचाएँ।</li>
          <li>हर सोमवार और शिवरात्रि पर शिवलिंग पर जल अर्पित करें।</li>
          <li>अशुद्ध अवस्था (मासिक धर्म) में धारण न करें या हटा दें।</li>
        </ul>
      </div>
      <div class="card"><h2 style="font-size:1.3rem">क्या सावधानी ज़रूरी है?</h2>
        <p class="muted">5 मुखी रुद्राक्ष सामान्य रूप से सभी के लिए सुरक्षित माना जाता है। 1 मुखी, 7 मुखी और अन्य विशेष रुद्राक्षों के लिए विशेषज्ञ की सलाह लें। नकली या उपचारित रुद्राक्ष से बचें – भारत सरकार के रसायन एवं उर्वरक मंत्रालय से मान्यता प्राप्त उत्पादक का ही रुद्राक्ष लें।</p>
      </div>
    </div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">चुनिंदा रुद्राक्ष</span><h2>शुद्ध रुद्राक्ष देखें</h2></div></div>
    <div class="product-grid">${cards}</div>
    <p class="form-note">ऊपर के लिंक साझेदार (affiliate) हो सकते हैं – खरीद पर हमें छोटा कमीशन मिल सकता है, आपको कोई अतिरिक्त शुल्क नहीं।</p>
  </div>
</section>
${ctaBand()}
`;
  return page({
    title: 'रुद्राक्ष गाइड – 1 से 14 मुखी रुद्राक्ष का महत्व और धारण नियम',
    description: '1 मुखी से 14 मुखी रुद्राक्ष तक – देवता, फल और धारण करने के नियम सरल हिन्दी में। जानें अपने लिए कौन-सा रुद्राक्ष उपयुक्त हो सकता है।',
    pathName: '/rudraksha/',
    content,
    jsonLd: [breadcrumbLd([['/', 'होम'], ['/rudraksha/', 'रुद्राक्ष गाइड']])]
  });
}

/* ---------------- पूजा पेज ---------------- */
const PUJAS = [
  ['नवग्रह शांति पूजा', 'जब कुंडली में कई ग्रह प्रतिकूल हों, शनि-राहु-केतु की महादशा चल रही हो या व्यापार में रुकावट बनी रहे।', 'नवग्रह मंत्र, हवन और दान'],
  ['मंगल दोष निवारण पूजा', 'विवाह में विलंब, मंगल दोष (मांगलिक) या दांपत्य जीवन में तनाव की स्थिति में।', 'हनुमान पूजा, मंगल शांति हवन'],
  ['शनि शांति पूजा', 'शनि की साढ़े साती/ढैया, करियर में देरी या अचानक अड़चनों के समय।', 'शनि मंत्र जप, तिल-तेल दान'],
  ['लक्ष्मी पूजा एवं वास्तु शांति', 'धन-स्थिरता, नए घर/दुकान में प्रवेश और व्यापार की वृद्धि हेतु।', 'श्रीसूक्त पाठ, कलश स्थापना'],
  ['महामृत्युंजय जाप', 'स्वास्थ्य संबंधी चिंता, महामारी से रक्षा या रोगी के स्वास्थ्य-लाभ हेतु।', 'महामृत्युंजय मंत्र जाप'],
  ['गृह प्रवेश पूजा', 'नए घर या फ्लैट में प्रवेश से पहले वास्तु-शुद्धि और सुख-शांति हेतु।', 'गणपति पूजा, वास्तुदोष शांति']
];

function pujaPage() {
  const cards = PUJAS.map(([name, when, how]) =>
    `<div class="card">
      <h3>${name}</h3>
      <p class="muted" style="font-size:.93rem"><strong style="color:var(--ink)">कब करें:</strong> ${when}</p>
      <p class="muted" style="font-size:.9rem;margin-bottom:0"><strong style="color:var(--ink)">विधि:</strong> ${how}</p>
    </div>`).join('');

  const products = [
    affiliateCard('puja', 'नवग्रह शांति पूजा', 'अनुभवी पंडितों द्वारा ऑनलाइन/ऑफ़लाइन पूजा, संकल्प और प्रसाद सहित।', '₹999 से'),
    affiliateCard('puja', 'मंगल दोष निवारण पूजा', 'विवाह-बाधा और मांगलिक दोष हेतु विशेष अनुष्ठान।', '₹1,499 से'),
    affiliateCard('puja', 'शनि शांति पूजा', 'शनि साढ़े साती और ढैया के लिए शांति अनुष्ठान।', '₹1,299 से')
  ].join('');

  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs([['/', 'होम'], ['/puja/', 'पूजा एवं शांति उपाय']])}
    <span class="eyebrow" style="margin-top:14px">उपाय · पूजा</span>
    <h1>पूजा एवं ग्रह शांति उपाय – कब और क्यों</h1>
    <p class="lead">ज्योतिषीय उपायों में पूजा, दान और मंत्र-जप सबसे सुरक्षित और सरल साधन माने जाते हैं – इनके लिए महँगे रत्न की ज़रूरत नहीं। यहाँ जानें कि किस स्थिति में कौन-सी पूजा परंपरागत रूप से सुझाई जाती है।</p>
  </div>
</section>
${adSlot('top', 'विज्ञापन')}
<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--3">${cards}</div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="note-box"><strong>सरल घरेलू उपाय (बिना खर्च):</strong> प्रतिदिन सूर्योदय पर ताँबे के पात्र से जल अर्पित करें · सोमवार शिवलिंग पर जल चढ़ाएँ · शुक्रवार लक्ष्मी जी के सामने दीपक जलाएँ · मंगलवार हनुमान चालीसा पढ़ें · ज़रूरतमंद को अन्न दान करें। इन्हें नियमित करने से ही मन को स्थिरता मिलती है।</div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">पूजा सेवा</span><h2>अनुभवी पंडितों द्वारा पूजा</h2><p>ऑनलाइन संकल्प के साथ पूजा करवाएँ – वीडियो/फोटो और प्रसाद सहित अनेक विकल्प।</p></div></div>
    <div class="product-grid">${products}</div>
    <p class="form-note">ऊपर के लिंक साझेदार (affiliate) हो सकते हैं – बुकिंग पर हमें छोटा कमीशन मिल सकता है, आपको कोई अतिरिक्त शुल्क नहीं।</p>
  </div>
</section>
${ctaBand()}
`;
  return page({
    title: 'पूजा एवं ग्रह शांति उपाय – नवग्रह, मंगल दोष, शनि शांति',
    description: 'नवग्रह शांति, मंगल दोष निवारण, शनि शांति और लक्ष्मी पूजा – किस स्थिति में कौन-सी पूजा करें और सरल घरेलू उपाय, सरल हिन्दी में।',
    pathName: '/puja/',
    content,
    jsonLd: [breadcrumbLd([['/', 'होम'], ['/puja/', 'पूजा एवं शांति उपाय']])]
  });
}

/* ---------------- लीगल / स्टैटिक पेज ---------------- */
function simplePage({ pathName, title, h1, desc, body, updated = true }) {
  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs([['/', 'होम'], [pathName, h1]])}
    <h1>${h1}</h1>
    ${desc ? `<p class="lead">${desc}</p>` : ''}
    ${updated ? `<p class="muted" style="font-size:.82rem;margin-top:8px">अंतिम अद्यतन: ${HI_TODAY}</p>` : ''}
  </div>
</section>
<section class="section--tight">
  <div class="wrap prose">${body}</div>
</section>`;
  return page({ title, description: desc || h1, pathName, content, jsonLd: [breadcrumbLd([['/', 'होम'], [pathName, h1]])] });
}

function aboutPage() {
  return simplePage({
    pathName: '/about/', title: 'हमारे बारे में', h1: 'राशिज्ञान के बारे में',
    desc: 'राशिज्ञान एक आधुनिक, सरल हिन्दी ज्योतिष प्लेटफ़ॉर्म है – दैनिक राशिफल, मुफ़्त कुंडली गणना और उपायों की भरोसेमंद जानकारी।',
    body: `
<p>ज्योतिष भारत की सदियों पुरानी परंपरा है, पर आज इंटरनेट पर इसकी जानकारी या तो बहुत उलझी हुई मिलती है या डर दिखाकर बेची जाती है। <strong>${SITE.name}</strong> इसी खाई को भरने के लिए बना है – साफ़ भाषा में, बिना डर और बिना झूठे वादों के।</p>
<h2>हम क्या देते हैं</h2>
<ul>
  <li><strong>दैनिक राशिफल:</strong> चन्द्र राशि के आधार पर हर दिन 12 राशियों के लिए प्रेम, करियर, धन और स्वास्थ्य का फलादेश।</li>
  <li><strong>कुंडली कैलकुलेटर:</strong> जन्म तिथि, समय और स्थान से लग्न, चन्द्र राशि, नक्षत्र, नवग्रह की स्थिति, महादशा और मंगल दोष की तुरंत गणना – पूरी तरह मुफ़्त।</li>
  <li><strong>ज्ञान और उपाय:</strong> 27 नक्षत्र, नवरत्न, रुद्राक्ष और पूजा की सरल गाइड।</li>
</ul>
<h2>हमारी गणना कैसे होती है</h2>
<p>कुंडली की गणना लाहिड़ी अयनांश पर आधारित निरयन (sidereal) पद्धति से होती है और सूर्य, चन्द्र व ग्रहों की स्थिति मानक खगोलीय सूत्रों से निकाली जाती है। पूरी गणना आपके ब्राउज़र में होती है – आपकी जन्म जानकारी हमारे पास सुरक्षित नहीं होती।</p>
<h2>ईमानदारी की बात</h2>
<p>ज्योतिष एक परंपरागत विद्या और मार्गदर्शन का साधन है – यह विज्ञान द्वारा प्रमाणित भविष्यवाणी नहीं है। हम कभी डराकर बिक्री नहीं करते, न ही किसी रोग या समस्या का इलाज ज्योतिष से बताते हैं। हमारी सामग्री केवल शिक्षा और सांस्कृतिक रुचि के लिए है।</p>
<p>सुझाव, शिकायत या सहयोग के लिए <a href="/contact/">हमसे संपर्क करें</a>।</p>
`});
}

function contactPage() {
  return simplePage({
    pathName: '/contact/', title: 'संपर्क करें', h1: 'संपर्क करें',
    desc: 'प्रश्न, सुझाव या किसी त्रुटि की सूचना के लिए हमें ईमेल करें।',
    body: `
<p>आपका सवाल, सुझाव या शिकायत हमारे लिए महत्वपूर्ण है। हम आमतौर पर 24–48 घंटे में उत्तर देने की कोशिश करते हैं।</p>
<div class="card" style="max-width:480px">
  <h2 style="font-size:1.25rem">ईमेल</h2>
  <p style="font-family:var(--sans);font-size:1.05rem"><a href="mailto:${SITE.email}">${SITE.email}</a></p>
  <p class="muted" style="font-size:.88rem;margin-bottom:0">विज्ञापन, साझेदारी या कंटेंट संबंधी जानकारी के लिए भी इसी पते का उपयोग करें।</p>
</div>
<h2>क्या लिखें</h2>
<ul>
  <li>किसी पेज पर गलत जानकारी दिखे तो पेज का लिंक और त्रुटि बताएँ।</li>
  <li>कुंडली गणना से जुड़ी शिकायत हो तो जन्म तिथि/समय/स्थान लिखें (वैकल्पिक – निजी जानकारी साझा करने से पहले सोचें)।</li>
  <li>विज्ञापन या सहयोग प्रस्ताव के लिए विषय (subject) स्पष्ट लिखें।</li>
</ul>
<p class="note-box"><strong>ध्यान दें:</strong> हम किसी भी प्रकार की व्यक्तिगत ज्योतिषीय परामर्श सेवा फ़िलहाल फ़ोन या चैट पर नहीं देते। किसी ज्योतिषी से बात करने के लिए किसी प्रतिष्ठित सेवा से संपर्क करें और भुगतान से पहले सावधानी रखें।</p>
`});
}

function privacyPage() {
  return simplePage({
    pathName: '/privacy-policy/', title: 'गोपनीयता नीति', h1: 'गोपनीयता नीति',
    desc: 'राशिज्ञान आपकी निजता का सम्मान करता है। जानें हम कौन-सा डेटा लेते हैं और कैसे उपयोग करते हैं।',
    body: `
<p>यह गोपनीयता नीति बताती है कि ${SITE.name} (${SITE.url}) आपकी जानकारी को कैसे संभालता है। साइट का उपयोग करके आप इस नीति से सहमत होते हैं।</p>
<h2>1. कुंडली कैलकुलेटर और व्यक्तिगत जानकारी</h2>
<p>कुंडली कैलकुलेटर में भरी गई जन्म तिथि, समय, स्थान और नाम <strong>आपके ब्राउज़र में ही रहते हैं</strong> और हमारे सर्वर पर नहीं भेजे जाते। हम उन्हें संग्रहीत नहीं करते।</p>
<h2>2. कुकीज़ और विज्ञापन</h2>
<p>हम विज्ञापन दिखाने के लिए थर्ड-पार्टी विज्ञापन नेटवर्क (जैसे Google AdSense) का उपयोग कर सकते हैं। Google सहित थर्ड-पार्टी विक्रेता आपकी रुचि के अनुसार विज्ञापन दिखाने के लिए कुकीज़ का उपयोग कर सकते हैं। आप Google के <a href="https://adssettings.google.com/" rel="nofollow noopener" target="_blank">विज्ञापन सेटिंग्स</a> से व्यक्तिगत विज्ञापन बंद कर सकते हैं या <a href="https://www.aboutads.info/" rel="nofollow noopener" target="_blank">aboutads.info</a> पर opt-out कर सकते हैं।</p>
<h2>3. एनालिटिक्स</h2>
<p>साइट के प्रदर्शन को समझने के लिए हम सामान्य, गुमनाम उपयोग आँकड़े (जैसे पेज व्यू) एकत्र कर सकते हैं। ये आँकड़े किसी व्यक्ति की पहचान से नहीं जोड़े जाते।</p>
<h2>4. साझेदार लिंक (Affiliate)</h2>
<p>साइट पर कुछ उत्पाद लिंक साझेदार (affiliate) हो सकते हैं। ऐसे लिंक पर क्लिक करके खरीदारी करने पर हमें कमीशन मिल सकता है, जिससे साइट चलाने में मदद मिलती है – आपको कोई अतिरिक्त शुल्क नहीं लगता। साझेदार साइटों की अपनी गोपनीयता नीतियाँ होती हैं।</p>
<h2>5. बच्चों की निजता</h2>
<p>यह साइट 13 वर्ष से कम आयु के बच्चों से जानबूझकर कोई व्यक्तिगत जानकारी एकत्र नहीं करती।</p>
<h2>6. आपके अधिकार</h2>
<p>आप हमसे संपर्क करके यह जान सकते हैं कि आपका कोई डेटा हमारे पास है या नहीं, और उसे हटवाने का अनुरोध कर सकते हैं। ईमेल: <a href="mailto:${SITE.email}">${SITE.email}</a>।</p>
<h2>7. परिवर्तन</h2>
<p>इस नीति को समय-समय पर अपडेट किया जा सकता है। बदलाव इसी पेज पर "अंतिम अद्यतन" तिथि के साथ दिखेंगे।</p>
`});
}

function termsPage() {
  return simplePage({
    pathName: '/terms/', title: 'नियम एवं शर्तें', h1: 'नियम एवं शर्तें',
    desc: 'राशिज्ञान का उपयोग करने की शर्तें।',
    body: `
<p>${SITE.name} (${SITE.url}) का उपयोग करने से पहले कृपया ये शर्तें ध्यान से पढ़ें। साइट का उपयोग जारी रखने का अर्थ है कि आप इन शर्तों से सहमत हैं।</p>
<h2>1. सेवा का स्वरूप</h2>
<p>यह साइट ज्योतिषीय जानकारी, सामान्य फलादेश और गणना टूल प्रदान करती है। सामग्री केवल सूचना और शिक्षा के उद्देश्य से है।</p>
<h2>2. कोई गारंटी नहीं</h2>
<p>ज्योतिषीय फलादेश भविष्य की गारंटी नहीं हैं। हम किसी परिणाम, लाभ या घटना की सटीकता की गारंटी नहीं देते। कुंडली गणना सरल खगोलीय सूत्रों पर आधारित है और इसमें त्रुटि की संभावना रहती है।</p>
<h2>3. उपयोगकर्ता की ज़िम्मेदारी</h2>
<p>ज्योतिषीय जानकारी के आधार पर लिए गए किसी भी निर्णय (चिकित्सा, कानूनी, वित्तीय, विवाह आदि) की पूरी ज़िम्मेदारी उपयोगकर्ता की है। हम किसी भी हानि के लिए उत्तरदायी नहीं होंगे।</p>
<h2>4. बौद्धिक संपदा</h2>
<p>साइट की सामग्री, डिज़ाइन और कोड ${SITE.name} की संपत्ति हैं। बिना अनुमति के व्यावसायिक पुनरुत्पादन वर्जित है; व्यक्तिगत उपयोग और उचित उद्धरण (स्रोत लिंक सहित) की अनुमति है।</p>
<h2>5. थर्ड-पार्टी लिंक</h2>
<p>साइट पर बाहरी वेबसाइटों (साझेदार उत्पाद, पूजा सेवा आदि) के लिंक हो सकते हैं। उनकी सामग्री, मूल्य और सेवा के लिए हम ज़िम्मेदार नहीं हैं।</p>
<h2>6. परिवर्तन</h2>
<p>हम इन शर्तों को कभी भी अपडेट कर सकते हैं। नवीनतम संस्करण इसी पेज पर उपलब्ध रहेगा।</p>
`});
}

function disclaimerPage() {
  return simplePage({
    pathName: '/disclaimer/', title: 'अस्वीकरण', h1: 'अस्वीकरण (Disclaimer)',
    desc: 'राशिज्ञान पर दी गई जानकारी के उपयोग से जुड़ा महत्वपूर्ण स्पष्टीकरण।',
    body: `
<p>${SITE.name} पर प्रकाशित सभी सामग्री – राशिफल, कुंडली गणना, नक्षत्र, रत्न, रुद्राक्ष और पूजा संबंधी जानकारी – <strong>केवल सामान्य जानकारी और सांस्कृतिक/धार्मिक रुचि</strong> के लिए है।</p>
<h2>यह क्या नहीं है</h2>
<ul>
  <li>यह <strong>चिकित्सा सलाह</strong> नहीं है। किसी भी रोग, दर्द या स्वास्थ्य समस्या के लिए योग्य चिकित्सक से मिलें। ज्योतिषीय उपाय को दवा या इलाज का विकल्प न बनाएँ।</li>
  <li>यह <strong>कानूनी या वित्तीय सलाह</strong> नहीं है। निवेश, कर या कानूनी मामलों में पंजीकृत विशेषज्ञ की सलाह लें।</li>
  <li>यह <strong>भविष्य की गारंटी</strong> नहीं है। राशिफल सामान्य प्रवृत्तियों पर आधारित होते हैं, व्यक्तिगत परिस्थितियाँ भिन्न होती हैं।</li>
  <li>कुंडली गणना सरल खगोलीय सूत्रों से ब्राउज़र में होती है; यह पेशेवर एफेमेरिस-आधारित सॉफ़्टवेयर का विकल्प नहीं है।</li>
</ul>
<h2>रत्न, रुद्राक्ष और पूजा</h2>
<p>रत्न धारण करने, रुद्राक्ष पहनने या पूजा करवाने का निर्णय लेने से पहले योग्य ज्योतिषी से परामर्श करें। साइट पर दिए गए साझेदार लिंक से खरीदारी पर लागू शर्तें संबंधित विक्रेता की होंगी।</p>
<h2>साझेदारी प्रकटीकरण</h2>
<p>साइट पर कुछ लिंक साझेदार (affiliate) हो सकते हैं। इनसे होने वाली खरीदारी पर हमें कमीशन मिल सकता है, जो इस सेवा को मुफ़्त रखने में सहायक है – आपको कोई अतिरिक्त शुल्क नहीं लगता।</p>
<p>किसी भी प्रश्न के लिए <a href="/contact/">संपर्क करें</a>।</p>
`});
}

/* ---------------- अन्य फ़ाइलें ---------------- */
function faviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="14" fill="#0b0d2a"/>
<circle cx="32" cy="32" r="22" fill="none" stroke="#eab64a" stroke-width="2.2" opacity=".65"/>
<circle cx="32" cy="32" r="4.6" fill="#eab64a"/>
${Array.from({ length: 12 }, (_, i) => {
  const a = (i * 30) * Math.PI / 180;
  const x1 = 32 + Math.cos(a) * 15, y1 = 32 + Math.sin(a) * 15;
  const x2 = 32 + Math.cos(a) * 21, y2 = 32 + Math.sin(a) * 21;
  return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#eab64a" stroke-width="2.2" stroke-linecap="round"/>`;
}).join('\n')}
</svg>`;
}

function manifest() {
  return JSON.stringify({
    name: SITE.name + ' – ' + SITE.tagline,
    short_name: 'राशिज्ञान',
    description: 'दैनिक राशिफल, कुंडली कैलकुलेटर और ज्योतिष गाइड – सरल हिन्दी में।',
    start_url: '/',
    display: 'standalone',
    background_color: '#fbf7ef',
    theme_color: '#0b0d2a',
    lang: 'hi',
    icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }]
  }, null, 2);
}

function sitemap() {
  const urls = [
    { loc: '/', pri: '1.0', freq: 'daily' },
    { loc: '/rashifal/', pri: '0.95', freq: 'daily' },
    ...SLUGS.map(s => ({ loc: `/rashifal/${s}/`, pri: '0.85', freq: 'daily' })),
    { loc: '/kundli/', pri: '0.9', freq: 'monthly' },
    { loc: '/nakshatra/', pri: '0.7', freq: 'monthly' },
    { loc: '/ratna/', pri: '0.7', freq: 'monthly' },
    { loc: '/rudraksha/', pri: '0.7', freq: 'monthly' },
    { loc: '/puja/', pri: '0.65', freq: 'monthly' }
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>
    <loc>${SITE.url}${u.loc}</loc>
    <lastmod>${DATE_STR}</lastmod>
    <changefreq>${u.freq}</changefreq>
    <priority>${u.pri}</priority>
  </url>`).join('\n')}
</urlset>
`;
}

function robotsTxt() {
  return `User-agent: *
Allow: /
Disallow: /assets/
Sitemap: ${SITE.url}/sitemap.xml
`;
}

function notFoundPage() {
  const content = `<section class="section">
  <div class="wrap" style="max-width:640px;text-align:center">
    <span class="eyebrow">404</span>
    <h1>यह पेज नहीं मिला</h1>
    <p class="lead">शायद लिंक पुराना हो गया। आप फिर से शुरू कर सकते हैं –</p>
    <div class="hero__actions" style="justify-content:center;margin-top:20px">
      <a class="btn btn--gold" href="/">होम पर जाएँ</a>
      <a class="btn btn--line" href="/rashifal/">आज का राशिफल</a>
    </div>
  </div>
</section>`;
  return page({ title: '404 – पेज नहीं मिला', description: 'माँगा गया पेज नहीं मिला।', pathName: '/404.html', content, noindex: true });
}

/* ---------------- बिल्ड ---------------- */
function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  write('index.html', homePage());
  write('rashifal/index.html', rashifalHub());
  RASHI_INFO.forEach((_, i) => write(`rashifal/${SLUGS[i]}/index.html`, rashiPage(i)));
  write('kundli/index.html', kundliPage());
  write('nakshatra/index.html', nakshatraPage());
  write('ratna/index.html', ratnaPage());
  write('rudraksha/index.html', rudrakshaPage());
  write('puja/index.html', pujaPage());
  write('about/index.html', aboutPage());
  write('contact/index.html', contactPage());
  write('privacy-policy/index.html', privacyPage());
  write('terms/index.html', termsPage());
  write('disclaimer/index.html', disclaimerPage());
  write('404.html', notFoundPage());

  // static assets
  fs.cpSync(path.join(ROOT, 'assets'), path.join(DIST, 'assets'), { recursive: true });
  write('favicon.svg', faviconSvg());
  write('manifest.json', manifest());
  write('sitemap.xml', sitemap());
  write('robots.txt', robotsTxt());
  write('_headers', `/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: SAMEORIGIN\n  Referrer-Policy: strict-origin-when-cross-origin\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n`);

  // प्रीव्यू बिल्ड: BASE_PATH (जैसे /rashigyan) से root-absolute URL रीराइट करें
  const BASE = process.env.BASE_PATH || '';
  if (BASE) {
    (function walk(dir) {
      for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, f.name);
        if (f.isDirectory()) walk(p);
        else if (/\.(html|css)$/.test(f.name)) {
          const src = fs.readFileSync(p, 'utf8');
          const base = BASE.replace(/\/$/, '');
          const out = src
            .replace(/(href|src)="\/(?!\/)/g, `$1="${base}/`)
            .replace(/(content="https:\/\/rashigyan\.in)/g, '$1')
            .replace(/"\/assets\//g, `"${base}/assets/`);
          if (out !== src) fs.writeFileSync(p, out);
        }
      }
    })(DIST);
  }

  // गिनती
  let pages = 0;
  (function walk(dir) {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      if (f.isDirectory()) walk(path.join(dir, f.name));
      else if (f.name.endsWith('.html')) pages++;
    }
  })(DIST);
  console.log(`✔ Built ${pages} HTML pages for ${HI_TODAY} (@rashigyan) → dist/`);
}

build();
