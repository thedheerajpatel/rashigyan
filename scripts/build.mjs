// राशिज्ञान – स्टैटिक साइट जनरेटर (हिंदी / English / Hinglish)
// चलाएँ: node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import {
  SITE, ROOT, page, pathFor, breadcrumbs, breadcrumbLd, adSlot, affiliateCard, ctaBand, shareRow,
  stars, dateFor, isoDate, LANGS, ALL_LANGS, REGIONAL_PATHS, fmt, OR_MONTHS
} from './lib/layout.mjs';
import { COMMON, REGIONAL } from './lib/i18n.mjs';
import { regionalChatCopy, regionalHomePage } from './lib/regional.mjs';
import { RASHI_INFO, NAKSHATRA_INFO } from './lib/data.mjs';
import { computeSky, dailyFor as dailyForReal } from './lib/daily.mjs';
import { RASHI_EN, RASHI_HG, NAK_EN, NAK_HG } from './lib/data-intl.mjs';
import {
  POOLS_EN, POOLS_HG, COLORS_EN, COLORS_HG, TIMES_EN, TIMES_HG, MONTHS_EN,
  GEMS_EN, GEMS_HG, RUDRAS_EN, RUDRAS_HG, PUJAS_EN, PUJAS_HG
} from './lib/pools-intl.mjs';
import { PAGES_HI } from './lib/pages-hi.mjs';
import { PAGES_EN, PAGES_HG } from './lib/pages-intl.mjs';
import { RASHI_OR, NAK_OR, PAGES_OR } from './lib/odia-copy.mjs';
import { KP_CHAT_COPY } from './lib/kp-chat-copy.mjs';
import CHART_AUDIT_I18N from '../assets/js/chart-audit-i18n.js';
import KP_REPORT from '../assets/js/kp-report.js';
import { NAKSHATRAS, MOBILE_TOTALS } from './lib/seo-batch3.mjs';
import { nakshatraHubPage, nakshatraDetailPage, sadeSatiRashiPage, mobileTotalPage, compatHubPage, compatPairPage, tarotPage, vastuPage } from './lib/seo-pages.mjs';
import { accuracyPage } from './lib/accuracy-page.mjs';

const require = createRequire(import.meta.url);
const A = require('../assets/js/astro.js');
const J = require('../assets/js/jyotish.js');

const DIST = path.join(ROOT, 'dist');
const TODAY = new Date();
const DATE_STR = isoDate(TODAY);
const SLUGS = ['mesh', 'vrishabh', 'mithun', 'kark', 'singh', 'kanya', 'tula', 'vrishchik', 'dhanu', 'makar', 'kumbh', 'meen'];
for (const code of Object.keys(REGIONAL)) KP_CHAT_COPY[code] = regionalChatCopy(code);

/* ---------------- भाषा-डेटा ---------------- */
const GEMS_HI = [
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
const RUDRAS_HI = [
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
const PUJAS_HI = [
  ['नवग्रह शांति पूजा', 'जब कुंडली में कई ग्रह प्रतिकूल हों, शनि-राहु-केतु की महादशा चल रही हो या व्यापार में रुकावट बनी रहे।', 'नवग्रह मंत्र, हवन और दान'],
  ['मंगल दोष निवारण पूजा', 'विवाह में विलंब, मंगल दोष (मांगलिक) या दांपत्य जीवन में तनाव की स्थिति में।', 'हनुमान पूजा, मंगल शांति हवन'],
  ['शनि शांति पूजा', 'शनि की साढ़े साती/ढैया, करियर में देरी या अचानक अड़चनों के समय।', 'शनि मंत्र जप, तिल-तेल दान'],
  ['लक्ष्मी पूजा एवं वास्तु शांति', 'धन-स्थिरता, नए घर/दुकान में प्रवेश और व्यापार की वृद्धि हेतु।', 'श्रीसूक्त पाठ, कलश स्थापना'],
  ['महामृत्युंजय जाप', 'स्वास्थ्य संबंधी चिंता, महामारी से रक्षा या रोगी के स्वास्थ्य-लाभ हेतु।', 'महामृत्युंजय मंत्र जाप'],
  ['गृह प्रवेश पूजा', 'नए घर या फ्लैट में प्रवेश से पहले वास्तु-शुद्धि और सुख-शांति हेतु।', 'गणपति पूजा, वास्तुदोष शांति']
];

const DATA = {
  hi: {
    rashis: RASHI_INFO, naks: NAKSHATRA_INFO,
    months: MONTHS_HI(), gems: GEMS_HI, rudras: RUDRAS_HI, pujas: PUJAS_HI, pages: PAGES_HI,
    rashiWord: 'राशि', heroSuffix: 'राशि', rashifalWord: 'राशिफल', updatedLabel: PAGES_HI.updatedLabel,
    planetNames: ['केतु', 'शुक्र', 'सूर्य', 'चन्द्र', 'मंगल', 'राहु', 'गुरु', 'शनि', 'बुध']
  },
  en: {
    rashis: RASHI_EN, naks: NAK_EN,
    months: MONTHS_EN, gems: GEMS_EN, rudras: RUDRAS_EN, pujas: PUJAS_EN, pages: PAGES_EN,
    rashiWord: 'Rashifal', heroSuffix: 'Rashifal', rashifalWord: 'Rashifal', updatedLabel: PAGES_EN.updatedLabel,
    planetNames: ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury']
  },
  hg: {
    rashis: RASHI_HG, naks: NAK_HG,
    months: MONTHS_EN, gems: GEMS_HG, rudras: RUDRAS_HG, pujas: PUJAS_HG, pages: PAGES_HG,
    rashiWord: 'Rashifal', heroSuffix: 'Rashifal', rashifalWord: 'Rashifal', updatedLabel: PAGES_HG.updatedLabel,
    planetNames: ['Ketu', 'Shukra', 'Surya', 'Chandra', 'Mangal', 'Rahu', 'Guru', 'Shani', 'Budh']
  },
  or: {
    rashis: RASHI_OR, naks: NAK_OR,
    months: OR_MONTHS, gems: GEMS_EN, rudras: RUDRAS_EN, pujas: PUJAS_EN, pages: PAGES_OR,
    rashiWord: 'ରାଶିଫଳ', heroSuffix: 'ରାଶିଫଳ', rashifalWord: 'ରାଶିଫଳ', updatedLabel: PAGES_OR.updatedLabel,
    planetNames: REGIONAL.or.planets
  }
};

function MONTHS_HI() {
  return ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितम्बर', 'अक्टूबर', 'नवम्बर', 'दिसम्बर'];
}

const TITHI_NAMES = ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima"];
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

function makeCtx(lang) {
  const d = DATA[lang];
  return {
    lang, t: COMMON[lang], ...d, copy: d.pages,
    prefix: { en: '', hg: '/hinglish', hi: '/hi', or: '/or' }[lang] || '',
    dateLabel: dateFor(lang, TODAY),
    rashiNames: d.rashis.map(r => lang === 'en' ? r.en : r.name)
  };
}
const CTX = { en: makeCtx('en'), hg: makeCtx('hg'), hi: makeCtx('hi'), or: makeCtx('or') };

function dispName(L, r) {
  return L.lang === 'en' ? r.en : r.name;
}

/* ---------------- आज का पंचांग ---------------- */
// होम के "आज का पंचांग" कार्ड हेतु – पंचांग पेज जैसी ही गणना (सूर्योदय आधारित, दिल्ली)
function todayPanchang(L) {
  const p = J.panchang({ year: TODAY.getFullYear(), month: TODAY.getMonth() + 1, day: TODAY.getDate(), tzOffset: 5.5, lat: 28.6139, lon: 77.2090 });
  const tName = p.tithi.index === 29
    ? (L.lang === 'hi' ? 'अमावस्या' : 'Amavasya')
    : (L.lang === 'hi' ? TITHI_HI[p.tithi.nameIdx] : TITHI_NAMES[p.tithi.nameIdx]);
  const paksha = L.lang === 'hi' ? PAKSHA_HI[p.tithi.paksha] : (p.tithi.paksha === 0 ? 'Shukla Paksha' : 'Krishna Paksha');
  return {
    weekday: L.lang === 'hi' ? WEEKDAYS_HI[p.weekday] : WEEKDAYS_EN[p.weekday],
    tithi: `${paksha} ${tName}`,
    nakshatra: L.naks[p.nakshatra.index][0],
    sunRashi: L.rashiNames[p.sunRashi],
    moonRashi: L.rashiNames[p.moonRashi],
    moonRashiIdx: p.moonRashi,
    sunrise: p.sunrise,
    sunset: p.sunset,
    rahu: `${p.rahu.startLabel} – ${p.rahu.endLabel}`
  };
}

/* ---------------- लिखने के हेल्पर ---------------- */
function write(rel, content) {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

/* ---------------- दैनिक राशिफल (वास्तविक गोचर आधारित — कोई hash/रैंडम अंक नहीं) ---------------- */
const TODAY_SKY = computeSky(DATE_STR);
function dailyFor(L, idx) {
  return dailyForReal(idx, DATE_STR, L.lang, TODAY_SKY);
}

/* ---------------- होम ---------------- */
function homePage(L) {
  const h = L.t.home;
  const pan = todayPanchang(L);
  const homeDaily = dailyFor(L, pan.moonRashiIdx);
  const sl = L.copy.panchang.staticLabels;
  const wheel = (() => {
    const links = L.rashis.map((r, idx) => {
      const name = dispName(L, r);
      const num = String(idx + 1).padStart(2, '0');
      return `<a class="wheel__cell wheel__cell--link" href="/rashifal/${SLUGS[idx]}/" aria-label="${name} ${L.rashifalWord}"><span class="wheel__num" aria-hidden="true">${num}</span><small>${name}</small></a>`;
    }).join('');
    return `<nav class="wheel" aria-label="${h.rashiH2}">${links}</nav>`;
  })();

  const svgIco = p => `<svg class="hq-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICO = {
    ring: svgIco('<circle cx="12" cy="14" r="7"/><path d="M9 7 12 3l3 4"/>'),
    heart: svgIco('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'),
    brief: svgIco('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>'),
    coin: svgIco('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5c0-1.1 1.1-2 2.5-2s2.5.9 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.3 1.1 2 2.5 2 2.5-.9 2.5-2"/>'),
    phone: svgIco('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 18h.01"/>'),
    gem: svgIco('<path d="M6 3h12l4 6-10 12L2 9Z"/><path d="M2 9h20M12 21 8 9l4-6 4 6Z"/>'),
    grid: svgIco('<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>'),
    orb: svgIco('<circle cx="12" cy="10" r="7"/><path d="M7 20h10M9 17l-1 3m7-3 1 3"/>')
  };
  const topicsByLang = {
    hi: [
      [ICO.ring, 'शादी कब होगी?', '/kp-chat/?q=' + encodeURIComponent('मेरी शादी कब तक होगी और जीवनसाथी कैसा होगा?')],
      [ICO.heart, 'लव / ब्रेकअप / Ex', '/kp-chat/?q=' + encodeURIComponent('मेरी लव लाइफ, रिलेशनशिप या पार्टनर के साथ भविष्य कैसा है? असली स्थिति और सही रास्ता बताएँ।')],
      [ICO.brief, 'नौकरी या व्यवसाय?', '/kp-chat/?q=' + encodeURIComponent('मेरे लिए नौकरी बेहतर रहेगी या व्यवसाय?')],
      [ICO.coin, 'पैसा व करियर ग्रोथ', '/kp-chat/?q=' + encodeURIComponent('मेरी आर्थिक स्थिति, आय वृद्धि और करियर ग्रोथ कब बेहतर होगी?')],
      [ICO.phone, 'मोबाइल नंबर व घड़ी', '/numerology/#num-pro-hub'],
      [ICO.gem, 'सरल मुफ़्त उपाय', '/kp-chat/?q=' + encodeURIComponent('मेरी कुंडली में कौन-से आसान, मुफ़्त या कम खर्च वाले उपाय, दैनिक आदतें और लाल किताब सुझाव सहायक हैं? (रत्न केवल वैकल्पिक रूप से बताएँ, कोई दबाव नहीं।)')],
      [ICO.grid, 'अंक ज्योतिष व नाम', '/numerology/'],
      [ICO.orb, 'तुरंत Yes/No (249)', '/kp-chat/?mode=horary']
    ],
    en: [
      [ICO.ring, 'Marriage Timing', '/kp-chat/?q=' + encodeURIComponent('When is marriage promised and what kind of partner is indicated?')],
      [ICO.heart, 'Love / Breakup / Ex', '/kp-chat/?q=' + encodeURIComponent('What is the real truth and future of my love life or current relationship? Give honest guidance and remedies.')],
      [ICO.brief, 'Job vs Business', '/kp-chat/?q=' + encodeURIComponent('Is a salaried job or business better for me?')],
      [ICO.coin, 'Wealth & Growth', '/kp-chat/?q=' + encodeURIComponent('How is my financial growth and when will money flow improve?')],
      [ICO.phone, 'Mobile No & Watch', '/numerology/#num-pro-hub'],
      [ICO.gem, 'Simple Free Upay', '/kp-chat/?q=' + encodeURIComponent('Based on my chart planets, houses and dasha, what simple free or low-cost daily habits and safe Lal Kitab practices fit best? (Mention gemstones only as optional reference.)')],
      [ICO.grid, 'Numerology & Name', '/numerology/'],
      [ICO.orb, 'Instant Yes/No (249)', '/kp-chat/?mode=horary']
    ],
    hg: [
      [ICO.ring, 'Shaadi Kab Hogi?', '/kp-chat/?q=' + encodeURIComponent('Meri shaadi kab tak hogi aur partner kaisa hoga?')],
      [ICO.heart, 'Love / Breakup / Ex', '/kp-chat/?q=' + encodeURIComponent('Meri love life, relationship ya partner ke saath future kaisa hai? Honest baat aur sahi rasta batayein.')],
      [ICO.brief, 'Job ya Business?', '/kp-chat/?q=' + encodeURIComponent('Mere liye job better rahegi ya khud ka business?')],
      [ICO.coin, 'Paisa & Career', '/kp-chat/?q=' + encodeURIComponent('Meri financial growth aur paisa rukne ki problem kab door hogi?')],
      [ICO.phone, 'Mobile No & Watch', '/numerology/#num-pro-hub'],
      [ICO.gem, 'Simple Free Upay', '/kp-chat/?q=' + encodeURIComponent('Mere chart ke planets, houses aur dasha ke hisab se kaunse easy, free ya low-cost daily upay aur safe Lal Kitab practices sabse helpful hain? (Gemstone sirf optional batao, koi pressure nahi.)')],
      [ICO.grid, 'Numerology & Name', '/numerology/'],
      [ICO.orb, 'Quick Yes/No (249)', '/kp-chat/?mode=horary']
    ]
  }[L.lang] || [
      [ICO.ring, 'Marriage Timing', '/kp-chat/?q=' + encodeURIComponent('When is marriage promised and what kind of partner is indicated?')],
      [ICO.heart, 'Love / Relationship', '/kp-chat/?q=' + encodeURIComponent('What is indicated for my relationship? Cite planets, houses and dasha.')],
      [ICO.brief, 'Job vs Business', '/kp-chat/?q=' + encodeURIComponent('Is a salaried job or business better for me?')],
      [ICO.coin, 'Career & Wealth', '/kp-chat/?q=' + encodeURIComponent('How is my financial and career growth?')],
      [ICO.phone, 'Mobile No & Watch', '/numerology/#num-pro-hub'],
      [ICO.gem, 'Simple Free Upay', '/kp-chat/?q=' + encodeURIComponent('Give free or low-cost daily practices first based on my chart.')],
      [ICO.grid, 'Numerology & Name', '/numerology/'],
      [ICO.orb, 'Instant Yes/No (249)', '/kp-chat/?mode=horary']
    ];
  const topicPills = topicsByLang.map(([ico, lbl, href]) =>
    `<a class="hq-topic" href="${href}"><span class="hq-topic__ico" aria-hidden="true">${ico}</span><strong>${lbl}</strong></a>`).join('');

  const qfLabels = {
    hi: {
      title: 'अपनी समस्या का समाधान पाएँ',
      name: 'नाम (वैकल्पिक)', namePh: 'जैसे: राहुल शर्मा',
      date: 'जन्म तिथि', time: 'जन्म समय', noTime: 'जन्म समय नहीं पता? (BNN + चन्द्र कुंडली से देखें)',
      city: 'जन्म स्थान', cityPh: 'शहर खोजें (दिल्ली, मुंबई, न्यूयॉर्क…)',
      submitOne: '✦ मेरी कुंडली और आज का दिन देखें →',
      defaultCity: 'दिल्ली',
      note: 'मुफ़्त · बिना लॉग-इन · गणना ब्राउज़र में',
      formToggle: 'जन्म विवरण बदलें / जोड़ें',
      moreTitle: 'सभी 9 टूल, उपाय, प्रश्न (1–249) व पंचांग खोलें',
      liveSky: 'प्रो ज्योतिषी: लाइव KP आकाश देखें',
      trustHead: 'वास्तविक खगोलीय गणित पर आधारित',
      trustPill: '✦ 9 टूल · 4 भाषाएँ · बिना लॉग-इन',
      stats: [['6+', 'ज्योतिष प्रणालियाँ'], ['9', 'मुख्य टूल'], ['No Login', 'सहमति आधारित AI'], ['4 · 7', '4 UI · 7 AI भाषाएँ']],
      panchangShort: 'आज का पंचांग व राहु काल देखें',
      quickQ: 'आज आपका सवाल', quickPh: 'जैसे: मेरी शादी कब होगी?', quickAsk: 'पूछें →',
      dashToday: 'आज का दिन', dashDasha: 'वर्तमान दशा', dashDates: 'अगली 3 मुख्य तिथियाँ', dashAsk: 'सीधा सवाल पूछें',
      dashEdit: 'विवरण बदलें', dashKundli: 'पूरी कुंडली (D1 + D9)', dashMilan: 'मिलान (36 गुण)',
      dashEyebrow: 'आपका व्यक्तिगत डैशबोर्ड', dashLoading: 'आपकी कुंडली की गणना हो रही है…',
      muhCur: 'वर्तमान मुहूर्त', muhMoon: 'चन्द्र राशि', muhLucky: 'शुभ रंग / अंक', muhRahu: 'राहु काल',
      muhMatch: 'राशिफल अनुसार', muhAvoid: 'नया कार्य टालें',
      ynTitle: 'तुरंत हाँ / ना (1–249)', mobTitle: 'मोबाइल नंबर स्कोर',
      ynBtn: 'देखें', mobBtn: 'स्कोर',
      malaTitle: '108 जाप माला व दैनिक उपाय',
      chk0: 'सुबह जल व सूर्य दर्शन', chk1: 'छोटा दान / आभार', chk2: 'शांत नींद की दिनचर्या',
      openChat: 'चैट खोलें →', topicsTitle: 'त्वरित विषय'
    },
    en: {
      title: 'See Your Personal Astrology Dashboard',
      name: 'Name (optional)', namePh: 'e.g. Rahul Sharma',
      date: 'Date of birth', time: 'Time of birth', noTime: "Don't know birth time? (Use BNN + Moon Sign)",
      city: 'Birth place', cityPh: 'Search any city (Delhi, London, NY…)',
      submitOne: '✦ See My Kundli & Today →',
      defaultCity: 'Delhi',
      note: 'Free · No login · Computed in your browser',
      formToggle: 'Edit / enter birth details',
      moreTitle: 'All 9 Tools, Yes/No (1–249), Remedies & Panchang',
      liveSky: 'Pro Astrologer: View Live KP Sky',
      trustHead: 'Built on Real Astronomical Math',
      trustPill: '✦ 9 Core Tools · 4 Languages · No Login',
      stats: [['6+', 'Classical Systems'], ['9', 'Core Tools'], ['No Login', 'Consent-Based AI'], ['4 · 7', '4 UI · 7 AI Languages']],
      panchangShort: 'Today’s Panchang & Rahu Kaal',
      quickQ: 'Ask a question', quickPh: 'e.g. Job or business next year?', quickAsk: 'Ask →',
      dashToday: 'Today', dashDasha: 'Current Dasha', dashDates: 'Next 3 Important Dates', dashAsk: 'Ask a Question',
      dashEdit: 'Edit Details', dashKundli: 'Full Kundli (D1 + D9)', dashMilan: 'Milan (36)',
      dashEyebrow: 'Your Personal Dashboard', dashLoading: 'Computing your chart locally…',
      muhCur: 'Current Muhurat', muhMoon: 'Moon Sign', muhLucky: 'Lucky Color / No.', muhRahu: 'Rahu Kaal',
      muhMatch: 'Matches Rashifal', muhAvoid: 'Avoid new starts',
      ynTitle: 'Instant Yes / No (1–249)', mobTitle: 'Mobile No. Score',
      ynBtn: 'Reveal', mobBtn: 'Score',
      malaTitle: '108 Jaap Mala & Daily Habit',
      chk0: 'Morning water & sunlight', chk1: 'Small kindness / donation', chk2: 'Calm sleep routine',
      openChat: 'Open Chat →', topicsTitle: 'Quick Topics'
    },
    hg: {
      title: 'Apna Personal Astrology Dashboard Dekhein',
      name: 'Naam (optional)', namePh: 'jaise: Rahul Sharma',
      date: 'Birth Date', time: 'Birth Time', noTime: 'Birth time nahi pata? (BNN + Chandra Kundli)',
      city: 'Birth Place', cityPh: 'Koi bhi city search karein (Delhi, London…)',
      submitOne: '✦ Meri Kundli & Aaj Ka Din Dekhein →',
      defaultCity: 'Delhi',
      note: 'Free · No login · Calculation aapke browser me',
      formToggle: 'Birth details badlein / bharein',
      moreTitle: 'Sabhi 9 Tools, Yes/No (1–249), Upay & Panchang',
      liveSky: 'Pro Astrologer: Abhi ka Live KP Sky Dekhein',
      trustHead: 'Real Astrology Math Par Based',
      trustPill: '✦ 9 Core Tools · 4 Languages · No Login',
      stats: [['6+', 'Systems'], ['9', 'Core Tools'], ['No Login', 'Consent-Based AI'], ['4 · 7', '4 UI · 7 AI Langs']],
      panchangShort: 'Aaj ka Panchang & Rahu Kaal',
      quickQ: 'Apna sawal likhein', quickPh: 'jaise: Meri shaadi kab hogi?', quickAsk: 'Puchein →',
      dashToday: 'Aaj Ka Din', dashDasha: 'Current Dasha', dashDates: 'Next 3 Important Dates', dashAsk: 'Sawal Puchein',
      dashEdit: 'Details Badlein', dashKundli: 'Poori Kundli (D1 + D9)', dashMilan: 'Milan (36)',
      dashEyebrow: 'Aapka Personal Dashboard', dashLoading: 'Chart compute ho raha hai…',
      muhCur: 'Abhi Choghadiya', muhMoon: 'Moon Sign', muhLucky: 'Lucky Color / No.', muhRahu: 'Rahu Kaal',
      muhMatch: 'Rashifal se match', muhAvoid: 'Naya kaam taalein',
      ynTitle: 'Yes / No (1–249)', mobTitle: 'Mobile No. Check',
      ynBtn: 'Check', mobBtn: 'Score',
      malaTitle: '108 Jaap Mala & Daily Upay',
      chk0: 'Subah paani + surya darshan', chk1: 'Chhota daan / gratitude', chk2: 'Raat 10:30 screen-off',
      openChat: 'Chat Karein →', topicsTitle: 'Quick Topics'
    },
    or: {
      title: 'ଆପଣଙ୍କ ବ୍ୟକ୍ତିଗତ ଜ୍ୟୋତିଷ ଡ୍ୟାସବୋର୍ଡ',
      name: 'ନାମ (ଇଚ୍ଛାଧୀନ)', namePh: 'ଉଦା: ରାହୁଲ ଶର୍ମା',
      date: 'ଜନ୍ମ ତାରିଖ', time: 'ଜନ୍ମ ସମୟ', noTime: 'ଜନ୍ମ ସମୟ ଜଣାନାହିଁ? (BNN + ଚନ୍ଦ୍ର ରାଶି)',
      city: 'ଜନ୍ମ ସ୍ଥାନ', cityPh: 'ସହର ଖୋଜନ୍ତୁ (ଭୁବନେଶ୍ୱର, କଟକ, ଦିଲ୍ଲୀ…)',
      submitOne: '✦ ମୋର କୁଣ୍ଡଳୀ ଓ ଆଜିର ଦିନ ଦେଖନ୍ତୁ →',
      defaultCity: 'Bhubaneswar',
      note: 'ମାଗଣା · ନୋ ଲଗ୍‌ଇନ୍ · ବ୍ରାଉଜର ଗଣନା',
      formToggle: 'ଜନ୍ମ ତଥ୍ୟ ବଦଳାନ୍ତୁ / ଦିଅନ୍ତୁ',
      moreTitle: 'ସମସ୍ତ 9 ଟୁଲ୍, Yes/No (1–249), ଉପାୟ ଓ ପଞ୍ଚାଙ୍ଗ',
      liveSky: 'ପ୍ରୋ ଜ୍ୟୋତିଷ: ଲାଇଭ୍ KP ଆକାଶ ଦେଖନ୍ତୁ',
      trustHead: 'ବାସ୍ତବ ଖଗୋଳ ଗଣନା ଉପରେ ଆଧାରିତ',
      trustPill: '✦ 9 ଟୁଲ୍ · 4 ଭାଷା · ନୋ ଲଗ୍‌ଇନ୍',
      stats: [['6+', 'ପ୍ରଣାଳୀ'], ['9', 'ମୁଖ୍ୟ ଟୁଲ୍'], ['No Login', 'ସମ୍ମତି ପରେ AI'], ['4 · 7', '4 UI · 7 AI ଭାଷା']],
      panchangShort: 'ଆଜିର ପଞ୍ଚାଙ୍ଗ ଓ ରାହୁ କାଳ',
      quickQ: 'ଆପଣଙ୍କ ପ୍ରଶ୍ନ', quickPh: 'ଉଦା: ଚାକିରି ଭଲ ନା ବ୍ୟବସାୟ?', quickAsk: 'ପଚାରନ୍ତୁ →',
      dashToday: 'ଆଜିର ଦିନ', dashDasha: 'ବର୍ତ୍ତମାନର ଦଶା', dashDates: 'ଆଗାମୀ 3 ମୁଖ୍ୟ ତାରିଖ', dashAsk: 'ପ୍ରଶ୍ନ ପଚାରନ୍ତୁ',
      dashEdit: 'ତଥ୍ୟ ବଦଳାନ୍ତୁ', dashKundli: 'ପୂର୍ଣ୍ଣ କୁଣ୍ଡଳୀ (D1 + D9)', dashMilan: 'ମିଳନ (36)',
      dashEyebrow: 'ଆପଣଙ୍କ ବ୍ୟକ୍ତିଗତ ଡ୍ୟାସବୋର୍ଡ', dashLoading: 'କୁଣ୍ଡଳୀ ଗଣନା ହେଉଛି…',
      muhCur: 'ବର୍ତ୍ତମାନର ମୁହୂର୍ତ୍ତ', muhMoon: 'ଚନ୍ଦ୍ର ରାଶି', muhLucky: 'ଶୁଭ ରଙ୍ଗ / ଅଙ୍କ', muhRahu: 'ରାହୁ କାଳ',
      muhMatch: 'ରାଶିଫଳ ଅନୁସାରେ', muhAvoid: 'ନୂଆ କାମ ଟାଳନ୍ତୁ',
      ynTitle: 'ତୁରନ୍ତ Yes / No (1–249)', mobTitle: 'ମୋବାଇଲ୍ ନମ୍ବର ସ୍କୋର',
      ynBtn: 'ଯାଞ୍ଚ', mobBtn: 'ସ୍କୋର',
      malaTitle: '108 ଜପ ମାଳା ଓ ଦୈନିକ ଅଭ୍ୟାସ',
      chk0: 'ସକାଳେ ଜଳ ଓ ସୂର୍ଯ୍ୟ ଦର୍ଶନ', chk1: 'ଛୋଟ ଦାନ / କୃତଜ୍ଞତା', chk2: 'ଶାନ୍ତ ନିଦ ଅଭ୍ୟାସ',
      openChat: 'ଚାଟ୍ ଖୋଲନ୍ତୁ →', topicsTitle: 'ତୁରନ୍ତ ବିଷୟ'
    }
  }[L.lang];

  const rashiCards = L.rashis.map((r, i) => {
    const d = dailyFor(L, i), name = dispName(L, r);
    const shortRaw = String(d.overall || '').split(/[.।]/)[0].trim();
    const shortLine = shortRaw.length > 74 ? shortRaw.slice(0, 72).replace(/\s+\S*$/, '') + '…' : shortRaw;
    return `<a class="card card-link rashi-card rashi-card--compact" href="/rashifal/${SLUGS[i]}/">
      <div class="rashi-card__top">
        <span class="rashi-card__icon" aria-hidden="true">${r.symbol}</span>
        <span class="rashi-card__name">${name}</span>
        <span class="badge rashi-card__score">${d.badgeText}</span>
      </div>
      <span class="rashi-card__line">${shortLine}</span>
    </a>`;
  }).join('');

  const toolCard = ([href, title, text, tag]) =>
    `<a class="card card-link tool-card" href="${href}"><span class="eyebrow">${tag}</span><h3>${title}</h3><p class="muted">${text}</p></a>`;
  const tools = h.tools.map(toolCard).join('');

  const faqs = h.faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');

  const v6Tiles = topicsByLang.map(([ico, lbl, href], i) =>
    `<a class="v6-tile" href="${href}"><span class="v6-tile__ico vi-${i % 8}" aria-hidden="true">${ico}</span><span>${lbl}</span></a>`).join('');

  const content = `
<section class="v6-home-top">
  <div class="wrap">
    <div class="v6-profile-pill" id="v6-active-profile">
      <span>${{ en: 'Active: <b>Enter Birth Details</b>', hg: 'Active: <b>Apna Chart Set Karein</b>', hi: 'सक्रिय: <b>जन्म विवरण जोड़ें</b>', or: 'ସକ୍ରିୟ: <b>ଜନ୍ମ ତଥ୍ୟ ଦିଅନ୍ତୁ</b>' }[L.lang] || 'Active: <b>Enter Birth Details</b>'}</span>
      <button type="button" class="v6-profile-btn" data-fam-open>${{ en: 'Switch', hg: 'Switch', hi: 'बदलें', or: 'ବଦଳାନ୍ତୁ' }[L.lang] || 'Switch'}</button>
    </div>
    <div class="v6-hero v6-hero--focused">
      <div class="v6-hero__copy">
        <span class="v6-eyebrow">✦ ${{ en: 'Simple Answers · Real Calculations · Free', hg: 'Simple Jawab · Real Calculations · Free', hi: 'सरल उत्तर · वास्तविक गणना · मुफ़्त', or: 'ସରଳ ଉତ୍ତର · ସଠିକ୍ ଗଣନା · ମାଗଣା' }[L.lang] || 'Simple Answers · Real Calculations · Free'}</span>
        <h1>${h.h1a}<br><em>${h.h1b}</em>${h.h1c}</h1>
        <p class="hero__lead">${h.lead}</p>
        <div class="v6-trust-row">
          ${h.trust.map(x => `<span>✓ ${x}</span>`).join('\n          ')}
        </div>
      </div>

      <details class="hq-card hq-card--single" id="hq-form-wrap" open aria-label="${qfLabels.title}">
        <summary class="hq-card__sum">${qfLabels.formToggle}</summary>
        <form id="hq-birth-form" novalidate>
          <div class="form-grid">
            <div class="field field--full">
              <label for="hq-name">${qfLabels.name}</label>
              <input id="hq-name" type="text" placeholder="${qfLabels.namePh}" autocomplete="name">
            </div>
            <div class="field">
              <label for="hq-date">${qfLabels.date}</label>
              <input id="hq-date" type="date" required value="1995-08-15">
            </div>
            <div class="field">
              <label for="hq-time">${qfLabels.time}</label>
              <input id="hq-time" type="time" step="1" required value="10:30">
            </div>
            <div class="field field--full" style="margin-top:-4px">
              <label class="hq-no-time-row" for="hq-no-time">
                <input id="hq-no-time" type="checkbox">
                <span>${qfLabels.noTime}</span>
              </label>
            </div>
            <div class="field field--full">
              <label for="hq-city">${qfLabels.city}</label>
              <input id="hq-city" type="text" placeholder="${qfLabels.cityPh}" value="${qfLabels.defaultCity}">
            </div>
          </div>
          <div class="hq-actions">
            <button class="btn btn--gold btn--block" type="submit" id="hq-submit-primary">${qfLabels.submitOne}</button>
          </div>
          <p class="dag-inline-status" id="hq-status" role="status" aria-live="polite" hidden></p>
          <p class="hq-note">${qfLabels.note}</p>
        </form>
      </details>
    </div>

    <section class="dag-dash" id="dag-personal-dashboard" hidden aria-live="polite" aria-label="${qfLabels.dashEyebrow}">
      <div class="dag-dash__head">
        <div>
          <span class="eyebrow" style="margin:0">${qfLabels.dashEyebrow}</span>
          <h2 class="dag-dash__name" id="dash-name"></h2>
          <small class="muted" id="dash-meta"></small>
        </div>
        <button type="button" class="btn btn--line btn--sm" id="dash-edit-btn">${qfLabels.dashEdit}</button>
      </div>
      <div class="dag-dash__grid">
        <article class="dag-dash__card">
          <span class="dag-dash__lbl">${qfLabels.dashToday}</span>
          <div id="dash-today">${qfLabels.dashLoading}</div>
        </article>
        <article class="dag-dash__card">
          <span class="dag-dash__lbl">${qfLabels.dashDasha}</span>
          <div id="dash-dasha">—</div>
        </article>
        <article class="dag-dash__card">
          <span class="dag-dash__lbl">${qfLabels.dashDates}</span>
          <ul class="dag-dash__dates" id="dash-dates"></ul>
        </article>
        <article class="dag-dash__card dag-dash__card--ask">
          <span class="dag-dash__lbl">${qfLabels.dashAsk}</span>
          <form id="dash-ask-form" class="v6-inline-row" novalidate>
            <input id="dash-ask-input" type="text" placeholder="${qfLabels.quickPh}" aria-label="${qfLabels.quickQ}">
            <button type="submit" class="btn btn--gold btn--sm">${qfLabels.quickAsk}</button>
          </form>
          <div class="dag-dash__links">
            <a href="/kundli/" id="dash-kundli-link">${qfLabels.dashKundli}</a>
            <a href="/milan/" id="dash-milan-link">${qfLabels.dashMilan}</a>
            <button type="button" class="btn btn--line btn--sm dag-dash__wa" id="dash-wa-share">${{ en: '📲 WhatsApp', hg: '📲 WhatsApp', hi: '📲 WhatsApp', or: '📲 WhatsApp' }[L.lang] || '📲 WhatsApp'}</button>
          </div>
          <label class="dag-wa-opt"><input type="checkbox" id="dash-wa-inc"><span>${{ en: 'Include birth details when sharing', hg: 'Share me birth details include karein', hi: 'शेयर में जन्म विवरण शामिल करें', or: 'ସେୟାରରେ ଜନ୍ମ ତଥ୍ୟ ଯୋଡ଼ନ୍ତୁ' }[L.lang] || 'Include birth details when sharing'}</span></label>
        </article>
      </div>
    </section>

    <div class="v6-muhurat v6-muhurat--compact" id="v6-muhurat-live" aria-live="polite">
      <div class="v6-muh-cell is-good"><span>${qfLabels.muhCur}</span><strong>Loading…</strong><small>IST</small></div>
      <div class="v6-muh-cell"><span>${qfLabels.muhMoon}</span><strong>${pan.moonRashi}</strong><small>${pan.nakshatra}</small></div>
      <div class="v6-muh-cell"><span>${qfLabels.muhLucky}</span><strong>${homeDaily.color} · ${homeDaily.luckyNumber}</strong><small>${qfLabels.muhMatch}</small></div>
      <div class="v6-muh-cell is-warn"><span>${qfLabels.muhRahu}</span><strong>${pan.rahu}</strong><small>${qfLabels.muhAvoid}</small></div>
    </div>
  </div>
</section>

<section class="section section--tight v6-rashi-compact" id="rashifal">
  <div class="wrap">
    <div class="section-head section-head--compact">
      <div>
        <span class="eyebrow">${h.rashiEyebrow}</span>
        <h2>${h.rashiH2}</h2>
      </div>
      <a class="btn btn--line btn--sm" href="/rashifal/">${h.rashiAll}</a>
    </div>
    <div class="v6-rashi-grid">${rashiCards}</div>
  </div>
</section>

<section class="section section--tight">
  <div class="wrap">
    <details class="v6-more-tools" id="v6-more-tools">
      <summary class="v6-more-tools__sum">
        <span>${qfLabels.moreTitle}</span>
        <span class="v6-more-tools__pill">9</span>
      </summary>
      <div class="v6-more-tools__body">
        <div class="v6-sec-title">
          <h3>${qfLabels.topicsTitle}</h3>
          <a href="/kp-chat/">${qfLabels.openChat}</a>
        </div>
        <div class="v6-topic-grid">${v6Tiles}</div>

        <div class="section-head" style="margin-top:18px">
          <div>
            <span class="eyebrow">${h.toolsEyebrow}</span>
            <h2>${h.toolsH2}</h2>
            <p>${h.toolsP}</p>
          </div>
        </div>
        <div class="grid grid--3 tool-matrix">${tools}</div>

        <div class="v6-engage-grid" style="margin-top:18px">
          <div class="card">
            <div class="v6-mini-tabs" role="tablist">
              <button type="button" class="is-on" data-qtab="yn">${qfLabels.ynTitle}</button>
              <button type="button" data-qtab="mob">${qfLabels.mobTitle}</button>
            </div>
            <div data-qpanel="yn">
              <form id="v6-yn-form" class="v6-inline-row" novalidate>
                <input id="v6-yn-num" type="number" min="1" max="249" placeholder="1–249" inputmode="numeric" required>
                <button type="submit" class="btn btn--gold btn--sm">${qfLabels.ynBtn}</button>
              </form>
              <div class="v6-quick-out" id="v6-yn-out" role="status" aria-live="polite" hidden></div>
            </div>
            <div data-qpanel="mob" hidden>
              <form id="v6-mob-form" class="v6-inline-row" novalidate>
                <input id="v6-mob-num" type="tel" maxlength="14" placeholder="10-digit mobile" inputmode="tel" required>
                <button type="submit" class="btn btn--gold btn--sm">${qfLabels.mobBtn}</button>
              </form>
              <div class="v6-quick-out" id="v6-mob-out" role="status" aria-live="polite" hidden></div>
            </div>
          </div>

          <div class="card mala-card" id="dag-mala-card">
            <div class="mala-top">
              <h3 style="margin:0">${qfLabels.malaTitle}</h3>
              <select class="mala-sel" id="mala-mantra" aria-label="Choose mantra">
                <option value="Om Namah Shivaya">Om Namah Shivaya</option>
                <option value="Om Brim Brihaspataye Namah">Guru Mantra</option>
                <option value="Om Sham Shanicharaya Namah">Shani Mantra</option>
                <option value="Om Shukraya Namah">Shukra Mantra</option>
                <option value="Om Gam Ganapataye Namah">Ganesh Mantra</option>
              </select>
            </div>
            <div class="mala-core">
              <button type="button" class="mala-tap" id="mala-tap" aria-label="Tap to count mantra">
                <strong id="mala-count">0</strong>
                <small>/ 108</small>
              </button>
              <div class="mala-checks">
                <label><input type="checkbox" data-remedy-chk="0"><span>${qfLabels.chk0}</span></label>
                <label><input type="checkbox" data-remedy-chk="1"><span>${qfLabels.chk1}</span></label>
                <label><input type="checkbox" data-remedy-chk="2"><span>${qfLabels.chk2}</span></label>
                <div style="display:flex;align-items:center;gap:10px;margin-top:2px">
                  <small class="muted" id="mala-streak">Rounds: 0</small>
                  <button type="button" id="mala-reset" style="border:0;background:none;color:var(--saffron-2);font-size:.72rem;font-weight:700;cursor:pointer;padding:0">Reset</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="today-card" style="margin-top:16px">
          <div class="today-card__head">
            <div>
              <span class="eyebrow">${h.panchang}</span>
              <strong class="today-card__date">${L.dateLabel} · ${pan.weekday}</strong>
            </div>
            <a class="btn btn--line btn--sm" href="/panchang/">${h.panchangLink}</a>
          </div>
          <div class="today-card__grid">
            ${[
              [sl.tithi, pan.tithi],
              [sl.nakshatra, pan.nakshatra],
              [sl.moonRashi, pan.moonRashi],
              [sl.sunrise, pan.sunrise],
              [sl.sunset, pan.sunset],
              [sl.rahu, pan.rahu]
            ].map(([label, val], i) => `<div class="today-stat${i === 5 ? ' today-stat--alert' : ''}"><span>${label}</span><strong>${val}</strong></div>`).join('\n            ')}
          </div>
          <p class="today-card__note">${h.panchangNote}</p>
        </div>

        <details class="card kpc-details" style="margin-top:14px">
          <summary style="cursor:pointer;font-weight:700;color:var(--night)">${qfLabels.liveSky}</summary>
          <div class="live-sky-card" id="live-kp-sky" style="margin-top:14px"></div>
        </details>
      </div>
    </details>

    <div class="mod-trust-card" style="margin-top:16px">
      <div class="mod-trust-head">
        <h2>${qfLabels.trustHead}</h2>
        <span class="mod-trust-pill">${qfLabels.trustPill}</span>
      </div>
      <div class="mod-stats">
        ${qfLabels.stats.map(([big, sm]) => `<div class="mod-stat"><strong>${big}</strong><small>${sm}</small></div>`).join('\n        ')}
      </div>
    </div>
  </div>
</section>

<section class="section section--tight">
  <div class="wrap">
    <div class="section-head section-head--compact"><div><span class="eyebrow">${h.faqEyebrow}</span><h2>${h.faqH2}</h2></div></div>
    <div class="faq">${faqs}</div>
  </div>
</section>
`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: L.t.inLanguage,
      mainEntity: h.faqs.map(([q, a]) => ({
        '@type': 'Question', name: q,
        acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') }
      }))
    }
  ];

  return page({
    title: L.t.brand,
    description: h.seoDesc,
    pathKey: '/',
    content,
    jsonLd,
    lang: L.lang,
    isHome: true
  }).replace('<script src="/assets/js/site.js" defer></script>',
    '<script src="/assets/js/astronomy-engine.js" defer></script>\n<script src="/assets/js/astro.js" defer></script>\n<script src="/assets/js/rashifal-transit.js" defer></script>\n<script src="/assets/js/jyotish.js" defer></script>\n<script src="/assets/js/kp-extra.js" defer></script>\n<script src="/assets/js/places.js" defer></script>\n<script src="/assets/js/site.js" defer></script>');
}

/* ---------------- राशिफल हब ---------------- */
function rashifalHub(L) {
  const t = L.t, hub = t.hub;
  const cards = L.rashis.map((r, i) => {
    const d = dailyFor(L, i);
    return `<a class="card card-link" href="/rashifal/${SLUGS[i]}/">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
        <span style="font-size:1.6rem;color:var(--maroon)" aria-hidden="true">${r.symbol}</span>
        <div><h3 style="margin:0">${dispName(L, r)}</h3><span class="muted" style="font-size:.8rem">${r.lord} · ${r.element}</span></div>
        <span class="badge" style="margin-left:auto">${d.badgeText}</span>
      </div>
      <p class="muted" style="font-size:.92rem">${d.overall.slice(0, 100)}…</p>
      <span class="product-card__cta">${hub.read}</span>
    </a>`;
  }).join('');

  const items = [['/', t.homeLabel], ['/rashifal/', hub.crumb]];
  const hubTitle = fmt(hub.seoTitle, { date: L.dateLabel });
  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <span class="eyebrow" style="margin-top:14px">${hub.eyebrow} · ${L.dateLabel}</span>
    <h1>${hub.h1}</h1>
    <p class="lead">${hub.lead}</p>
  </div>
</section>
<div class="wrap">${shareRow(L.lang, '/rashifal/', hubTitle)}</div>
${adSlot('top', L.lang)}
<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--3">${cards}</div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="note-box">${hub.note}</div>
  </div>
</section>
${ctaBand(L.lang)}
`;

  return page({
    title: hubTitle,
    description: fmt(hub.seoDesc, { date: L.dateLabel }),
    pathKey: '/rashifal/',
    content,
    lang: L.lang,
    jsonLd: [breadcrumbLd(items, L.lang), {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: hub.crumb, inLanguage: t.inLanguage,
      hasPart: L.rashis.map((r, i) => ({
        '@type': 'WebPage', name: `${dispName(L, r)} ${L.rashifalWord}`,
        url: `${SITE.url}${pathFor(L.lang, `/rashifal/${SLUGS[i]}/`)}`
      }))
    }]
  });
}

/* ---------------- व्यक्तिगत राशिफल पेज ---------------- */
function rashiPage(L, idx) {
  const t = L.t, rs = t.rashi;
  const r = L.rashis[idx];
  const disp = dispName(L, r);
  const d = dailyFor(L, idx);
  const slug = SLUGS[idx];
  const url = `/rashifal/${slug}/`;
  const shareTitle = fmt(rs.seoTitle, { name: disp, date: L.dateLabel });

  const starBar = n => `<span class="stars" aria-hidden="true">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span>`;
  const rateRow = (key) => {
    const lv = d.levels[key];
    return `<div class="rating-row"><span class="rating-row__label">${rs.rLabels[key]}</span><span class="rating-row__val">${starBar(lv.stars)}<span class="badge">${lv.label}</span></span></div>`;
  };

  const otherRashis = L.rashis.map((x, i) => i === idx ? '' :
    `<a class="chip" href="/rashifal/${SLUGS[i]}/">${x.symbol} ${dispName(L, x)}</a>`).join('');

  const metaVals = [r.lord, r.element, r.type, r.day];
  const metaHtml = rs.meta.map((lbl, i) => `<span>${lbl}: ${metaVals[i]}</span>`).join('\n        ');

  const sections = [
    ['❤️', rs.sec.love, 'rf-love', d.love],
    ['💼', rs.sec.career, 'rf-career', d.career],
    ['💰', rs.sec.money, 'rf-money', d.money],
    ['🌿', rs.sec.health, 'rf-health', d.health]
  ].map(([ico, title, id, text]) =>
    `<div class="card"><h2 style="font-size:1.25rem">${ico} ${title}</h2><p id="${id}">${text}</p></div>`).join('');

  const items = [['/', t.homeLabel], ['/rashifal/', t.hub.crumb], [url, disp]];
  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
  </div>
</section>
<div class="wrap">
  <div class="rashi-hero">
    <div class="rashi-hero__glyph" aria-hidden="true">${r.symbol}</div>
    <div>
      <span class="eyebrow" style="color:var(--gold-2)">${rs.today} · <span id="rf-date">${L.dateLabel}</span></span>
      <h1>${disp} ${L.heroSuffix}</h1>
      <p>${fmt(rs.lead, { name: disp })}</p>
      <div class="rashi-hero__meta">
        ${metaHtml}
      </div>
    </div>
  </div>
  ${shareRow(L.lang, url, shareTitle)}
</div>
${adSlot('top', L.lang)}

<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--2" style="align-items:start">
      <div class="card">
        <h2 style="font-size:1.4rem">${rs.summary}</h2>
        <p id="rf-overall">${d.overall}</p>
        <p class="muted" id="rf-transit" style="font-size:.82rem;margin:.5rem 0 0"><strong>Gochar (${d.date}, 06:00 IST):</strong> ${d.transitSummary}</p>
        <div class="chip-row" data-rf-chips>
          <span class="chip chip--gold">${rs.chips[0]}: <strong id="rf-color">${d.color}</strong></span>
          <span class="chip chip--gold">${rs.chips[1]}: <strong id="rf-number">${d.luckyNumber}</strong></span>
          <span class="chip chip--gold">${rs.chips[2]}: <strong id="rf-time">${d.luckyTime}</strong></span>
          <span class="chip">${d.saturnTag}</span>
        </div>
      </div>
      <div class="card">
        <h2 style="font-size:1.4rem">${rs.rating}</h2>
        ${['overall', 'love', 'career', 'money', 'health'].map(rateRow).join('\n        ')}
        <p class="muted" style="font-size:.74rem;margin:10px 0 0;line-height:1.45">${d.ratingRule || ''}</p>
      </div>
    </div>
  </div>
</section>

<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--2">
      ${sections}
    </div>
    <div class="note-box" style="margin-top:16px"><strong>${rs.remedy}:</strong> <span id="rf-remedy">${d.remedy}</span></div>
  </div>
</section>

<section class="section--tight">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">${rs.introEyebrow}</span><h2>${fmt(rs.introH, { name: disp })}</h2></div></div>
    <div class="prose">
      <p>${r.personality}</p>
      <p><strong>${rs.introLabels.career}:</strong> ${r.career}</p>
      <p><strong>${rs.introLabels.love}:</strong> ${r.love}</p>
      <p><strong>${rs.introLabels.health}:</strong> ${r.health}</p>
    </div>
  </div>
</section>

${adSlot('mid', L.lang)}

<section class="section--tight">
  <div class="wrap">
    <div class="card" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px">
      <div style="flex:1 1 320px">
        <span class="eyebrow">${KP_CHAT_COPY[L.lang].chat.title}</span>
        <h2 style="margin:0 0 6px;font-size:1.3rem">${disp} ${L.heroSuffix} + KP Chart</h2>
        <p class="muted" style="margin:0">${fmt(rs.remedyP, { name: disp, lord: r.lord, gem: r.gemstone, rudra: r.rudraksha })}</p>
      </div>
      <div class="hero__actions">
        <a class="btn btn--gold" href="/kp-chat/">✦ ${KP_CHAT_COPY[L.lang].chat.title}</a>
        <a class="btn btn--line" href="/kp/">${COMMON[L.lang].nav[1][1]}</a>
      </div>
    </div>
  </div>
</section>

<section class="section--tight">
  <div class="wrap">
    <div class="section-head"><div><h2>${rs.other}</h2></div></div>
    <div class="chip-row">${otherRashis}</div>
  </div>
</section>

<section class="section--tight">
  <div class="wrap">
    <div class="note-box">${rs.disclaimer}</div>
  </div>
</section>
`;

  const rfData = {
    date: DATE_STR,
    rashi: idx,
    lang: L.lang,
    source: d.source,
    engine: d.engine,
    ayanamsaDeg: d.ayanamsaDeg,
    moonNakshatra: d.moonNakshatra,
    saturnPhase: d.saturnPhase,
    favCount: d.favCount,
    transits: d.transits,
    months: L.months
  };

  const seoTitle = shareTitle;
  const seoDesc = fmt(rs.seoDesc, { name: disp, en: r.en, date: L.dateLabel });

  const jsonLd = [
    breadcrumbLd(items, L.lang),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: seoTitle,
      description: seoDesc,
      inLanguage: t.inLanguage,
      datePublished: DATE_STR,
      dateModified: DATE_STR,
      author: { '@type': 'Organization', name: t.brand },
      publisher: { '@type': 'Organization', name: t.brand }
    }
  ];

  return page({
    title: seoTitle,
    description: seoDesc,
    pathKey: url,
    content,
    lang: L.lang,
    jsonLd,
    extraHead: `<script>window.__RASHIFAL__ = ${JSON.stringify(rfData).replace(/</g, '\\u003c')};</script>`
  }).replace('<script src="/assets/js/site.js" defer></script>',
    '<script src="/assets/js/astronomy-engine.js" defer></script>\n<script src="/assets/js/astro.js" defer></script>\n<script src="/assets/js/rashifal-transit.js" defer></script>\n<script src="/assets/js/site.js" defer></script>');
}

/* ---------------- कुंडली पेज ---------------- */
function kundliPage(L) {
  const c = L.copy.kundli;
  const l = c.labels;
  const r = c.result;
  const items = [['/', L.t.homeLabel], ['/kundli/', c.crumb]];

  const explainCards = r.cards.map(([h3, p]) =>
    `<div class="card"><h3>${h3}</h3><p class="muted">${p}</p></div>`).join('');

  const kUi = {
    hi: { date: 'जन्म तिथि', time: 'जन्म समय', manual: 'तारीख/समय अलग से बदलें', demo: 'डेमो कुंडली खोलें', d1: 'D1 लग्न चक्र', d9: 'D9 नवमांश चक्र', tech: 'तकनीकी विवरण — ग्रह तालिका, दशा, मंगल दोष व वैकल्पिक रत्न' },
    hg: { date: 'Birth Date', time: 'Birth Time', manual: 'Date/time alag se edit karein', demo: 'Demo Chart Dekhein', d1: 'D1 Lagna Chart', d9: 'D9 Navamsa Chart', tech: 'Technical Details — Planets, Dasha, Mangal & Gemstone' },
    en: { date: 'Date of birth', time: 'Time of birth', manual: 'Enter day / month / year manually', demo: 'Load Sample Chart', d1: 'D1 Lagna Chart', d9: 'D9 Navamsa Chart', tech: 'Technical Details — Planets, Dasha, Mangal & Optional Gem' },
    or: { date: 'ଜନ୍ମ ତାରିଖ', time: 'ଜନ୍ମ ସମୟ', manual: 'ଦିନ / ମାସ / ବର୍ଷ ଅଲଗା ଭାବରେ ଭରନ୍ତୁ', demo: 'ନମୁନା କୁଣ୍ଡଳୀ ଦେଖନ୍ତୁ', d1: 'D1 ଲଗ୍ନ ଚକ୍ର', d9: 'D9 ନବାଂଶ ଚକ୍ର', tech: 'ବୈଷୟିକ ବିବରଣୀ — ଗ୍ରହ ତାଲିକା, ଦଶା, ମଙ୍ଗଳ ଦୋଷ ଓ ରତ୍ନ' }
  }[L.lang];

  const content = `
<section class="page-head page-head--compact">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <span class="eyebrow" style="margin-top:6px">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
  </div>
</section>
<div class="wrap">
  <div class="card" style="position:relative">
    <form id="kundli-form" novalidate>
      <div class="form-grid form-grid--3">
        <div class="field">
          <label for="k-name">${l.name}</label>
          <input id="k-name" name="name" type="text" placeholder="${l.namePh}" autocomplete="name">
        </div>
        <div class="field">
          <label for="k-date-native">${kUi.date}</label>
          <input id="k-date-native" type="date" value="1995-08-15">
        </div>
        <div class="field">
          <label for="k-time-native">${kUi.time}</label>
          <input id="k-time-native" type="time" value="10:00">
        </div>
        <div class="field field--full">
          <label for="k-city">${l.city}</label>
          <input id="k-city" name="city" type="text" list="cities" placeholder="${l.cityPh}" value="${c.defaultCity}">
          <datalist id="cities">
            ${c.cities.map(x => `<option value="${x}"></option>`).join('')}
          </datalist>
          <small>${l.cityFallback}</small>
        </div>
      </div>
      <details class="k-manual-dt" style="margin-top:10px">
        <summary class="k-manual-dt__sum">${kUi.manual}</summary>
        <div class="form-grid form-grid--3" style="margin-top:10px">
          <div class="field">
            <label for="k-day">${l.day}</label>
            <input id="k-day" name="day" type="number" min="1" max="31" required value="15" placeholder="${l.dayPh}">
          </div>
          <div class="field">
            <label for="k-month">${l.month}</label>
            <select id="k-month" name="month" required>
              ${L.months.map((m, i) => `<option value="${i + 1}"${i === 7 ? ' selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="k-year">${l.year}</label>
            <input id="k-year" name="year" type="number" min="1900" max="2100" required value="1995" placeholder="${l.yearPh}">
          </div>
          <div class="field">
            <label for="k-hour">${l.hour}</label>
            <input id="k-hour" name="hour" type="number" min="0" max="23" required value="10">
          </div>
          <div class="field">
            <label for="k-minute">${l.minute}</label>
            <input id="k-minute" name="minute" type="number" min="0" max="59" required value="0">
          </div>
        </div>
      </details>
      <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center">
        <button class="btn btn--gold" type="submit">${l.submit}</button>
        <button class="btn btn--line btn--sm" type="button" id="kp-demo">${kUi.demo}</button>
        <span class="muted" style="font-size:.82rem">${l.tzNote}</span>
      </div>
    </form>
    <p class="form-note">${l.privacy}</p>
  </div>

  <section class="result-panel" id="kundli-result" hidden aria-live="polite">
    <div class="card k-simple" id="k-simple"></div>

    <div class="kundli-charts-duo" style="margin-top:16px">
      <div class="card k-chart-card">
        <h2 class="k-chart-card__h">${kUi.d1}</h2>
        <div class="chart-frame kundli-chart" id="k-chart"></div>
      </div>
      <div class="card k-chart-card">
        <h2 class="k-chart-card__h">${kUi.d9}</h2>
        <div class="chart-frame kundli-chart" id="k-chart-d9"></div>
      </div>
    </div>

    <div class="card" style="margin-top:16px">
      <h2 style="font-size:1.25rem">${r.summaryTitle}</h2>
      <div id="k-basic"></div>
    </div>

    <details class="k-details-toggle" style="margin-top:16px">
      <summary class="k-details-toggle__sum">${kUi.tech}</summary>
      <div class="card" style="margin-top:12px">
        <h2 style="font-size:1.25rem">${r.planetsTitle}</h2>
        <div class="table-scroll"><table class="planet-table" id="k-planets"></table></div>
        <p class="form-note">${r.planetsNote}</p>
      </div>
      <div class="grid grid--2" style="margin-top:14px">
        <div class="card">
          <h2 style="font-size:1.25rem">${r.dashaTitle}</h2>
          <div class="table-scroll"><table class="planet-table" id="k-dasha"></table></div>
        </div>
        <div class="card">
          <h2 style="font-size:1.25rem">${r.mangalTitle}</h2>
          <div class="note-box" id="k-mangal" style="margin-bottom:12px"></div>
          <p class="muted" id="k-gem" style="font-size:.93rem"></p>
        </div>
      </div>
      <div class="note-box" style="margin-top:14px">${r.important}</div>
    </details>
  </section>
</div>
${adSlot('bottom', L.lang)}
<section class="section">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">${r.explainEyebrow}</span><h2>${r.explainH2}</h2></div></div>
    <div class="grid grid--3">
      ${explainCards}
    </div>
    <div class="faq" style="margin-top:26px">
      ${r.faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n      ')}
    </div>
  </div>
</section>
${ctaBand(L.lang)}
`;

  const jsonLd = [
    breadcrumbLd(items, L.lang),
    {
      '@context': 'https://schema.org', '@type': 'WebApplication', name: c.appName,
      applicationCategory: 'LifestyleApplication', operatingSystem: 'Any', inLanguage: L.t.inLanguage,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      url: `${SITE.url}${pathFor(L.lang, '/kundli/')}`
    }
  ];

  return page({
    title: c.seoTitle,
    description: c.seoDesc,
    pathKey: '/kundli/',
    content,
    lang: L.lang,
    jsonLd
  }).replace('<script src="/assets/js/site.js" defer></script>',
    '<script src="/assets/js/astronomy-engine.js" defer></script>\n<script src="/assets/js/astro.js" defer></script>\n<script src="/assets/js/kundli-i18n.js" defer></script>\n' + (L.lang === 'or' ? '<script src="/assets/js/regional-i18n.js" defer></script>\n' : '') + '<script src="/assets/js/places.js" defer></script>\n<script src="/assets/js/kundli.js" defer></script>\n<script src="/assets/js/site.js" defer></script>');
}

/* ---------------- नक्षत्र पेज ---------------- */
const RASHIS_FOR_NAK_IDX = [
  0, 0, 1, 1, 2, 2, 3, 3, 3,
  4, 4, 4, 5, 5, 6, 6, 7, 7,
  8, 8, 8, 9, 9, 10, 10, 11, 11
];
const NAK_LORD_IDX = [0, 1, 2, 3, 4, 5, 6, 7, 8];

function nakshatraPage(L) {
  const c = L.copy.nakshatra;
  const items = [['/', L.t.homeLabel], ['/nakshatra/', c.crumb]];
  const cards = L.naks.map(([name, deity, gana, desc], i) => {
    const lord = L.planetNames[NAK_LORD_IDX[i % 9]];
    const rashi = L.rashiNames[RASHIS_FOR_NAK_IDX[i]];
    return `<article class="card nak-card" id="nak-${i + 1}">
      <span class="nak-card__num">${i + 1}</span>
      <div>
        <h3>${name}</h3>
        <span class="nak-card__meta">${c.labels.deity}: ${deity} · ${c.labels.gana}: ${gana} · ${c.labels.lord}: ${lord} · ${c.labels.rashi}: ${rashi}</span>
        <p>${desc}</p>
      </div>
    </article>`;
  }).join('');

  const content = `
<section class="page-head page-head--compact">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <span class="eyebrow" style="margin-top:6px">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
  </div>
</section>
${adSlot('top', L.lang)}
<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--2">${cards}</div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="note-box">${c.note}</div>
  </div>
</section>
${ctaBand(L.lang)}
`;

  return page({
    title: c.seoTitle,
    description: c.seoDesc,
    pathKey: '/nakshatra/',
    content,
    lang: L.lang,
    jsonLd: [breadcrumbLd(items, L.lang)]
  });
}

/* ---------------- रत्न पेज ---------------- */
function ratnaPage(L) {
  const c = L.copy.ratna;
  const items = [['/', L.t.homeLabel], ['/ratna/', c.crumb]];
  const rows = L.gems.map(([gem, planet, rashi, metal, use]) =>
    `<tr><td><strong>${gem}</strong></td><td>${planet}</td><td>${rashi}</td><td>${metal}</td><td>${use}</td></tr>`).join('');
  const cards = L.gems.slice(0, 6).map(([gem, planet]) =>
    affiliateCard('gemstones', gem.split(/[ (]/)[0], fmt(c.gemCardText, { planet }), c.gemPrice, L.lang)).join('');

  const content = `
<section class="page-head page-head--compact">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <span class="eyebrow" style="margin-top:6px">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
  </div>
</section>
${adSlot('top', L.lang)}
<section class="section--tight">
  <div class="wrap">
    <div class="table-scroll">
      <table class="data-table">
        <thead><tr>${c.tableHead.map(h => `<th>${h}</th>`).join('')}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--2">
      <div class="card"><h2 style="font-size:1.3rem">${c.beforeH}</h2>
        <ul>${c.beforeItems.map(x => `<li>${x}</li>`).join('')}</ul>
      </div>
      <div class="card"><h2 style="font-size:1.3rem">${c.otherH}</h2>
        <p class="muted">${c.otherP}</p>
      </div>
    </div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">${c.cardsEyebrow}</span><h2>${c.cardsH}</h2></div></div>
    <div class="product-grid">${cards}</div>
    <p class="form-note">${c.note}</p>
  </div>
</section>
${ctaBand(L.lang)}
`;

  return page({
    title: c.seoTitle,
    description: c.seoDesc,
    pathKey: '/ratna/',
    content,
    lang: L.lang,
    jsonLd: [breadcrumbLd(items, L.lang)]
  });
}

/* ---------------- रुद्राक्ष पेज ---------------- */
function rudrakshaPage(L) {
  const c = L.copy.rudraksha;
  const items = [['/', L.t.homeLabel], ['/rudraksha/', c.crumb]];
  const rows = L.rudras.map(([m, deity, use]) =>
    `<tr><td><strong>${m}</strong></td><td>${deity}</td><td>${use}</td></tr>`).join('');
  const cards = c.cards.map(([title, text, price]) => affiliateCard('rudraksha', title, text, price, L.lang)).join('');

  const content = `
<section class="page-head page-head--compact">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <span class="eyebrow" style="margin-top:6px">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
  </div>
</section>
${adSlot('top', L.lang)}
<section class="section--tight">
  <div class="wrap">
    <div class="table-scroll">
      <table class="data-table">
        <thead><tr>${c.tableHead.map(h => `<th>${h}</th>`).join('')}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--2">
      <div class="card"><h2 style="font-size:1.3rem">${c.rulesH}</h2>
        <ul>${c.rules.map(x => `<li>${x}</li>`).join('')}</ul>
      </div>
      <div class="card"><h2 style="font-size:1.3rem">${c.cautionH}</h2>
        <p class="muted">${c.cautionP}</p>
      </div>
    </div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">${c.cardsEyebrow}</span><h2>${c.cardsH}</h2></div></div>
    <div class="product-grid">${cards}</div>
    <p class="form-note">${c.note}</p>
  </div>
</section>
${ctaBand(L.lang)}
`;

  return page({
    title: c.seoTitle,
    description: c.seoDesc,
    pathKey: '/rudraksha/',
    content,
    lang: L.lang,
    jsonLd: [breadcrumbLd(items, L.lang)]
  });
}

/* ---------------- पूजा पेज ---------------- */
function pujaPage(L) {
  const c = L.copy.puja;
  const items = [['/', L.t.homeLabel], ['/puja/', c.crumb]];
  const cards = L.pujas.map(([name, when, how]) =>
    `<div class="card">
      <h3>${name}</h3>
      <p class="muted" style="font-size:.93rem"><strong style="color:var(--ink)">${c.whenLabel}</strong> ${when}</p>
      <p class="muted" style="font-size:.9rem;margin-bottom:0"><strong style="color:var(--ink)">${c.howLabel}</strong> ${how}</p>
    </div>`).join('');
  const products = c.cards.map(([title, text, price]) => affiliateCard('puja', title, text, price, L.lang)).join('');

  const content = `
<section class="page-head page-head--compact">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <span class="eyebrow" style="margin-top:6px">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
  </div>
</section>
${adSlot('top', L.lang)}
<section class="section--tight">
  <div class="wrap">
    <div class="grid grid--3">${cards}</div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="note-box">${c.homeNote}</div>
  </div>
</section>
<section class="section--tight">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">${c.cardsEyebrow}</span><h2>${c.cardsH}</h2><p>${c.cardsP}</p></div></div>
    <div class="product-grid">${products}</div>
    <p class="form-note">${c.note}</p>
  </div>
</section>
${ctaBand(L.lang)}
`;

  return page({
    title: c.seoTitle,
    description: c.seoDesc,
    pathKey: '/puja/',
    content,
    lang: L.lang,
    jsonLd: [breadcrumbLd(items, L.lang)]
  });
}

/* ---------------- नए टूल्स: पंचांग / मिलान / साढ़े साती / अंक ज्योतिष ---------------- */
const TITHI_HI = ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा'];
const PAKSHA_HI = ['शुक्ल पक्ष', 'कृष्ण पक्ष'];

function withToolsScripts(html, pageScript) {
  const regional = Object.keys(REGIONAL).some(code => html.includes(`data-lang="${code}"`));
  return html.replace('<script src="/assets/js/site.js" defer></script>',
    '<script src="/assets/js/astronomy-engine.js" defer></script>\n' +
    '<script src="/assets/js/astro.js" defer></script>\n' +
    '<script src="/assets/js/jyotish.js" defer></script>\n' +
    '<script src="/assets/js/kundli-i18n.js" defer></script>\n' +
    '<script src="/assets/js/tools-i18n.js" defer></script>\n' +
    (regional ? '<script src="/assets/js/kp-chat-i18n.js" defer></script>\n<script src="/assets/js/regional-i18n.js" defer></script>\n' : '') +
    '<script src="/assets/js/tools-common.js" defer></script>\n' +
    '<script src="/assets/js/places.js" defer></script>\n' +
    '<script src="/assets/js/kp-extra.js" defer></script>\n' +
    `<script src="/assets/js/${pageScript}" defer></script>\n` +
    '<script src="/assets/js/site.js" defer></script>');
}

function toolFaqLd(faqs, lang) {
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: COMMON[lang].inLanguage,
    mainEntity: faqs.map(([q, a]) => ({
      '@type': 'Question', name: q,
      acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') }
    }))
  };
}

function toolAppLd(name, pathKey, lang) {
  return {
    '@context': 'https://schema.org', '@type': 'WebApplication', name,
    applicationCategory: 'LifestyleApplication', operatingSystem: 'Any', inLanguage: COMMON[lang].inLanguage,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    url: `${SITE.url}${pathFor(lang, pathKey)}`
  };
}

function faqHtml(faqs) {
  return faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n      ');
}

function explainSection(c, gridCls = 'grid--3') {
  const cards = c.cards.map(([h3, p]) =>
    `<div class="card"><h3>${h3}</h3><p class="muted" style="font-size:.93rem;margin-bottom:0">${p}</p></div>`).join('');
  return `<section class="section">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">${c.explainEyebrow}</span><h2>${c.explainH2}</h2></div></div>
    <div class="grid ${gridCls}">${cards}</div>
    <div class="faq" style="margin-top:26px">
      ${faqHtml(c.faqs)}
    </div>
  </div>
</section>`;
}

function remedySection(L, c) {
  const cards = c.remedyCards.map(([kind, title, text, price]) => affiliateCard(kind, title, text, price, L.lang)).join('');
  return `<section class="section section--tight">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">${c.remedyEyebrow}</span><h2>${c.remedyH}</h2><p>${c.remedyP}</p></div></div>
    <div class="product-grid">${cards}</div>
    <p class="form-note">${c.remedyNote}</p>
  </div>
</section>`;
}

function cityDatalist(L) {
  return `<datalist id="cities">${L.copy.kundli.cities.map(x => `<option value="${x}"></option>`).join('')}</datalist>`;
}

/* ---- पंचांग ---- */
function panchangPage(L) {
  const c = L.copy.panchang, r = c.result, l = c.labels, sl = c.staticLabels;
  const items = [['/', L.t.homeLabel], ['/panchang/', c.crumb]];
  const p = J.panchang({ year: TODAY.getFullYear(), month: TODAY.getMonth() + 1, day: TODAY.getDate(), tzOffset: 5.5, lat: 28.6139, lon: 77.209 });
  const tName = p.tithi.index === 29
    ? (L.lang === 'hi' ? 'अमावस्या' : 'Amavasya')
    : (L.lang === 'hi' ? TITHI_HI[p.tithi.nameIdx] : TITHI_NAMES[p.tithi.nameIdx]);
  const paksha = L.lang === 'hi' ? PAKSHA_HI[p.tithi.paksha] : (p.tithi.paksha === 0 ? 'Shukla Paksha' : 'Krishna Paksha');
  const staticChips = [
    [sl.sunrise, p.sunrise], [sl.sunset, p.sunset], [sl.tithi, paksha + ' ' + tName],
    [sl.nakshatra, L.naks[p.nakshatra.index][0] + ' (' + (L.lang === 'hi' ? 'चरण' : 'pada') + ' ' + p.nakshatra.pada + ')'],
    [sl.rahu, p.rahu.startLabel + ' – ' + p.rahu.endLabel], [sl.moonRashi, L.rashiNames[p.moonRashi]]
  ].map(([k, v]) => `<span class="chip"><strong>${k}:</strong> ${v}</span>`).join('');

  const content = `
<section class="page-head page-head--compact">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <span class="eyebrow" style="margin-top:6px">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
  </div>
</section>
<section class="section--tight" style="padding-top:0">
  <div class="wrap">
    <div class="card card--flat pc-today">
      <div><span class="eyebrow" style="margin:0">${c.todayTitle} · ${L.dateLabel}</span><small class="muted" style="display:block;font-size:.78rem;margin-top:2px">${c.todayNote}</small></div>
      <div class="chip-row">${staticChips}</div>
    </div>
  </div>
</section>
<div class="wrap">
  <div class="card">
    <form id="panchang-form" novalidate>
      <div class="form-grid">
        <div class="field">
          <label for="pc-date">${l.date}</label>
          <input id="pc-date" type="date" required>
        </div>
        <div class="field">
          <label for="pc-city">${l.city}</label>
          <input id="pc-city" type="text" list="cities" placeholder="${l.cityPh}" value="${L.copy.kundli.defaultCity}" autocomplete="off">
          <small>${l.cityFallback}</small>
        </div>
      </div>
      ${cityDatalist(L)}
      <div style="margin-top:18px;display:flex;flex-wrap:wrap;gap:10px;align-items:center">
        <button class="btn btn--gold" type="submit">${l.submit}</button>
        <button class="btn btn--line btn--sm" type="button" id="kp-demo">${L.lang === 'hi' ? 'डेमो कुंडली खोलें' : (L.lang === 'hg' ? 'Demo Chart Dekhein' : 'Load Sample Chart')}</button>
        <span class="muted" style="font-size:.82rem">${l.tzNote}</span>
      </div>
    </form>
  </div>

  <section class="result-panel" id="panchang-result" hidden aria-live="polite">
    <div class="tool-bar">
      <button class="btn btn--line btn--sm" type="button" id="pc-share">${r.share}</button>
      <span class="copy-status" id="pc-copied" role="status"></span>
    </div>
    <div class="card">
      <h2>${r.statsTitle}</h2>
      <div class="pc-stats" id="pc-stats"></div>
    </div>
    <div class="grid grid--2" style="margin-top:18px">
      <div class="card">
        <h2>${r.coreTitle}</h2>
        <div class="table-scroll">
          <table class="planet-table pc-table">
            <thead><tr>${r.coreHead.map(h => `<th>${h}</th>`).join('')}</tr></thead>
            <tbody id="pc-core"></tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <h2>${r.kaalTitle}</h2>
        <div id="pc-kaal"></div>
      </div>
    </div>
    <div class="card" style="margin-top:18px">
      <h2>${r.chogTitle}</h2>
      <div class="chog-grid" id="pc-choghadiya"></div>
    </div>
    <div class="note-box" style="margin-top:18px">${r.resultNote}</div>
  </section>
</div>
${adSlot('bottom', L.lang)}
${explainSection(c, 'grid--3')}
${ctaBand(L.lang)}
`;

  return withToolsScripts(page({
    title: c.seoTitle,
    description: c.seoDesc,
    pathKey: '/panchang/',
    content,
    lang: L.lang,
    jsonLd: [breadcrumbLd(items, L.lang), toolAppLd(c.crumb, '/panchang/', L.lang), toolFaqLd(c.faqs, L.lang)]
  }), 'panchang.js');
}

/* ---- कुंडली मिलान ---- */
function milanPage(L) {
  const c = L.copy.milan, r = c.result, l = c.labels;
  const items = [['/', L.t.homeLabel], ['/milan/', c.crumb]];
  const defCity = L.copy.kundli.defaultCity;

  function personFields(p, title) {
    return `<fieldset class="person-card">
        <legend>${title}</legend>
        <div class="form-grid">
          <div class="field field--full">
            <label for="${p}-name">${l.name}</label>
            <input id="${p}-name" type="text" placeholder="${l.namePh}" autocomplete="off">
          </div>
          <div class="field">
            <label for="${p}-date">${l.date}</label>
            <input id="${p}-date" type="date" required>
          </div>
          <div class="field">
            <label for="${p}-time">${l.time}</label>
            <input id="${p}-time" type="time" step="1" required>
          </div>
          <div class="field field--full" style="margin-top:-4px">
            <label class="hq-no-time-row" for="${p}-no-time">
              <input id="${p}-no-time" type="checkbox">
              <span>${{ en: "Don't know birth time (use 12:00 Moon-only)", hg: 'Birth time nahi pata (12:00 Moon-only)', hi: 'जन्म समय नहीं पता (12:00 केवल चन्द्र)', or: 'ଜନ୍ମ ସମୟ ଜଣା ନାହିଁ (12:00 କେବଳ ଚନ୍ଦ୍ର)' }[L.lang] || "Don't know birth time"}</span>
            </label>
          </div>
          <div class="field field--full">
            <label for="${p}-city">${l.city}</label>
            <input id="${p}-city" type="text" list="cities" placeholder="${l.cityPh}" value="${defCity}" autocomplete="off">
          </div>
        </div>
      </fieldset>`;
  }

  const content = `
<section class="page-head page-head--compact">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <span class="eyebrow" style="margin-top:6px">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
  </div>
</section>
<div class="wrap">
  <div class="card">
    <form id="milan-form" novalidate>
      <div class="grid grid--2 milan-people">
        ${personFields('ml-b', c.boyTitle)}
        ${personFields('ml-g', c.girlTitle)}
      </div>
      ${cityDatalist(L)}
      <div style="margin-top:18px;display:flex;flex-wrap:wrap;gap:12px;align-items:center">
        <button class="btn btn--gold" type="submit">${l.submit}</button>
        <span class="muted" style="font-size:.85rem">${l.note}</span>
      </div>
      <p class="form-note" style="margin-top:10px">${{
        en: 'Birth time unknown? Enter 12:00 as a midpoint — Moon sign Ashtakoot (36 Guna) still gives a broad guide, though Lagna-based Mangal Dosha cannot be confirmed.',
        hg: 'Birth time nahi pata? 12:00 bhar sakte hain — Chandra rashi 36 Guna ek broad guide deta hai, par Lagna-based Mangal Dosha confirm nahi hota.',
        hi: 'जन्म समय नहीं पता? 12:00 भरें — चन्द्र राशि आधारित 36 गुण मिलान मोटे तौर पर देखा जा सकता है, पर लग्न आधारित मंगल दोष पक्का नहीं कहा जा सकता।',
        or: 'ଜନ୍ମ ସମୟ ଜଣା ନାହିଁ? 12:00 ଦିଅନ୍ତୁ — ଚନ୍ଦ୍ର ରାଶି ଆଧାରିତ 36 ଗୁଣ ମିଳନ ମୋଟାମୋଟି ଦେଖାଯାଇପାରିବ, କିନ୍ତୁ ଲଗ୍ନ ଆଧାରିତ ମଙ୍ଗଳ ଦୋଷ ନିଶ୍ଚିତ ନୁହେଁ।'
      }[L.lang] || 'Birth time unknown? Enter 12:00 for a Moon-sign estimate only.'}</p>
    </form>
    <p class="form-note">${l.privacy}</p>
  </div>

  <section class="result-panel" id="milan-result" hidden aria-live="polite">
    <div class="tool-bar" style="align-items:center">
      <label class="kpc-consent-inline" style="display:flex;gap:8px;align-items:flex-start;font-size:.78rem;line-height:1.35;color:var(--ink-2);max-width:440px;cursor:pointer">
        <input type="checkbox" id="ml-ai-consent" style="width:auto;margin-top:2px">
        <span>${{
          hi: 'मैं सहमत हूँ कि मिलान डेटा Cloudflare से Google Gemini / Workers AI को केवल उत्तर के लिए भेजा जाएगा।',
          hg: 'Main agree karta/karti hoon ki AI report ke liye dono charts ka data Cloudflare ke through Google Gemini / Workers AI ko bheja jayega.',
          or: 'ମୁଁ ସମ୍ମତ ଯେ ଏହି ରିପୋର୍ଟ ପାଇଁ ଉଭୟ ଚାର୍ଟ ତଥ୍ୟ Cloudflare ମାଧ୍ୟମରେ Google Gemini / Workers AI କୁ ପଠାଯିବ।',
          en: 'I agree to send both computed charts to Google Gemini / Workers AI via Cloudflare solely to generate this report.'
        }[L.lang] || 'I agree to send both computed charts to Google Gemini / Workers AI via Cloudflare solely to generate this report.'}</span>
      </label>
      <button class="btn btn--gold btn--sm" type="button" id="ml-ai-btn">${L.lang === 'hi' ? '✦ AI कपल व लव रिपोर्ट' : (L.lang === 'hg' ? '✦ AI Couple & Love Report' : '✦ AI Couple & Love Report')}</button>
      <button class="btn btn--line btn--sm" type="button" id="ml-card-btn">${L.lang === 'hi' ? '🖼️ मैच कार्ड (PNG)' : '🖼️ Share Match Card'}</button>
      <button class="btn btn--line btn--sm" type="button" id="ml-wa-share">${{ en: '📲 Share on WhatsApp', hg: '📲 WhatsApp Share', hi: '📲 WhatsApp शेयर', or: '📲 WhatsApp ସେୟାର' }[L.lang] || '📲 Share on WhatsApp'}</button>
      <button class="btn btn--line btn--sm" type="button" id="ml-share">${r.share}</button>
      <button class="btn btn--line btn--sm" type="button" id="ml-reset">${r.reset}</button>
      <label class="dag-wa-opt" style="flex-basis:100%"><input type="checkbox" id="ml-wa-inc"><span>${{ en: 'Include names & birth details when sharing', hg: 'Share me naam aur birth details include karein', hi: 'शेयर में नाम व जन्म विवरण शामिल करें', or: 'ସେୟାରରେ ନାମ ଓ ଜନ୍ମ ତଥ୍ୟ ଯୋଡ଼ନ୍ତୁ' }[L.lang] || 'Include names & birth details when sharing'}</span></label>
      <span class="copy-status" id="ml-copied" role="status"></span>
    </div>
    <div class="card" id="ml-ai-box" hidden style="margin-bottom:18px;border-top:3px solid var(--gold)">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
        <h2 style="margin:0">${L.lang === 'hi' ? 'धीरज एस्ट्रो गुरु — कपल विश्लेषण' : 'Dheeraj Astro Guru — Couple Report'}</h2>
        <button class="btn btn--line btn--sm" type="button" id="ml-ai-wa">📲 WhatsApp</button>
      </div>
      <div id="ml-ai-body" class="kpc-msg__body"></div>
    </div>
    <div class="card score-hero" id="ml-score"></div>
    <div class="card" style="margin-top:18px">
      <h2>${r.kootasTitle}</h2>
      <div class="koota-grid" id="ml-kootas"></div>
    </div>
    <div class="grid grid--2" style="margin-top:18px">
      <div class="card">
        <h2>${r.mangalTitle}</h2>
        <div class="mangal-grid" id="ml-mangal"></div>
        <p class="form-note">${r.mangalNote}</p>
      </div>
      <div class="card">
        <h2>${r.notesTitle}</h2>
        <div id="ml-notes"></div>
        <p style="margin:12px 0 0"><a href="/kp-chat/">✦ ${KP_CHAT_COPY[L.lang].chat.title} →</a></p>
      </div>
    </div>
    <div class="note-box" style="margin-top:18px">${r.resultNote}</div>
  </section>
</div>
${adSlot('bottom', L.lang)}
${explainSection(c, 'grid--4')}
${ctaBand(L.lang)}
`;

  return withToolsScripts(page({
    title: c.seoTitle,
    description: c.seoDesc,
    pathKey: '/milan/',
    content,
    lang: L.lang,
    jsonLd: [breadcrumbLd(items, L.lang), toolAppLd(c.crumb, '/milan/', L.lang), toolFaqLd(c.faqs, L.lang)]
  }), 'milan.js').replace('milan.js" defer></script>', 'share-card.js" defer></script>\n<script src="/assets/js/milan.js" defer></script>');
}

/* ---- साढ़े साती / ढैया ---- */
function sadesatiPage(L) {
  const c = L.copy.sadesati, r = c.result, l = c.labels;
  const items = [['/', L.t.homeLabel], ['/sadesati/', c.crumb]];
  const opts = L.rashiNames.map((name, i) => `<option value="${SLUGS[i]}">${name}</option>`).join('');

  const content = `
<section class="page-head page-head--compact">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <span class="eyebrow" style="margin-top:6px">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
  </div>
</section>
<div class="wrap">
  <div class="card">
    <form id="ss-form" novalidate>
      <div class="form-grid">
        <div class="field">
          <label for="ss-rashi">${l.selectLabel}</label>
          <select id="ss-rashi" required>
            <option value="">${l.placeholder}</option>
            ${opts}
          </select>
          <small>${l.note}</small>
        </div>
      </div>
      <div style="margin-top:18px;display:flex;flex-wrap:wrap;gap:10px;align-items:center">
        <button class="btn btn--gold" type="submit">${l.submit}</button>
        <button class="btn btn--line btn--sm" type="button" id="kp-demo">${L.lang === 'hi' ? 'डेमो कुंडली खोलें' : (L.lang === 'hg' ? 'Demo Chart Dekhein' : 'Load Sample Chart')}</button>
        <span class="muted" style="font-size:.82rem">${l.tzNote}</span>
      </div>
    </form>
  </div>

  <section class="result-panel" id="ss-result" hidden aria-live="polite">
    <div class="tool-bar">
      <button class="btn btn--line btn--sm" type="button" id="ss-share">${r.share}</button>
      <span class="copy-status" id="ss-copied" role="status"></span>
    </div>
    <div class="card" id="ss-status"></div>
    <div class="grid grid--2" style="margin-top:18px">
      <div class="card">
        <h2>${r.ssTitle}</h2>
        <div id="ss-ss-list"></div>
        <p class="form-note">${r.ssNote}</p>
      </div>
      <div class="card">
        <h2>${r.dhaiyaTitle}</h2>
        <div id="ss-dhaiya-list"></div>
        <p class="form-note">${r.dhaiyaNote}</p>
      </div>
    </div>
    <div class="note-box" style="margin-top:18px">${r.resultNote}</div>
  </section>
</div>
${adSlot('bottom', L.lang)}
${explainSection(c, 'grid--3')}
${remedySection(L, c)}
${ctaBand(L.lang)}
`;

  return withToolsScripts(page({
    title: c.seoTitle,
    description: c.seoDesc,
    pathKey: '/sadesati/',
    content,
    lang: L.lang,
    jsonLd: [breadcrumbLd(items, L.lang), toolAppLd(c.crumb, '/sadesati/', L.lang), toolFaqLd(c.faqs, L.lang)]
  }), 'sadesati.js');
}

/* ---- अंक ज्योतिष ---- */
function numerologyPage(L) {
  const c = L.copy.numerology, r = c.result, l = c.labels;
  const items = [['/', L.t.homeLabel], ['/numerology/', c.crumb]];

  const content = `
<section class="page-head page-head--compact">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <span class="eyebrow" style="margin-top:6px">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
  </div>
</section>
<div class="wrap">
  <div class="card">
    <form id="num-form" novalidate>
      <div class="form-grid">
        <div class="field">
          <label for="nm-date">${l.dateLabel}</label>
          <input id="nm-date" type="date" required>
        </div>
        <div class="field">
          <label for="nm-name">${l.nameLabel}</label>
          <input id="nm-name" type="text" placeholder="${l.namePh}" autocomplete="off" spellcheck="false">
          <small>${l.note}</small>
        </div>
      </div>
      <div style="margin-top:18px;display:flex;flex-wrap:wrap;gap:12px;align-items:center">
        <button class="btn btn--gold" type="submit">${l.submit}</button>
      </div>
      <p class="form-note">${l.privacy}</p>
    </form>
  </div>

  <section class="result-panel" id="num-result" hidden aria-live="polite">
    <div class="tool-bar">
      <button class="btn btn--line btn--sm" type="button" id="nm-share">${r.share}</button>
      <span class="copy-status" id="nm-copied" role="status"></span>
    </div>
    <div class="card">
      <h2>${r.mainTitle}</h2>
      <div class="num-grid" id="nm-main"></div>
    </div>
    <div class="grid grid--2" style="margin-top:18px">
      <div class="card">
        <h2>${r.luckyTitle}</h2>
        <div id="nm-lucky"></div>
        <h3 style="margin:20px 0 10px;font-size:1.12rem">${r.gridTitle}</h3>
        <div class="num-digit-grid" id="nm-grid"></div>
      </div>
      <div class="card">
        <h2>${r.detailTitle}</h2>
        <div id="nm-detail"></div>
      </div>
    </div>
    <div class="note-box" style="margin-top:18px">${r.resultNote}</div>
  </section>

  <section class="np-hub" id="num-pro-hub" aria-label="Advanced Numerology Tools">
    <div class="np-hub__head">
      <span class="eyebrow">${L.lang === 'hi' ? 'आधुनिक अंक ज्योतिष लैब' : (L.lang === 'hg' ? 'Modern Numerology Lab' : 'Modern Numerology Lab')}</span>
      <h2>${L.lang === 'hi' ? 'मोबाइल नंबर, कलाई घड़ी, वाहन व लव मैच' : (L.lang === 'hg' ? 'Mobile Number, Wrist Watch, Vehicle & Love Match' : 'Mobile Number, Wrist Watch, Vehicle & Love Match')}</h2>
      <p class="muted">${L.lang === 'hi' ? 'ऊपर जन्म तिथि भरने पर सभी परिणाम आपके मूलांक व भाग्यांक से अपने-आप जुड़ जाते हैं — 100% मुफ़्त और तुरंत।' : (L.lang === 'hg' ? 'Upar DOB bharne par sab tools aapke Mulank/Bhagyank se auto-match ho jate hain — 100% free & instant.' : 'Once you enter your DOB above, every tool automatically matches against your Mulank & Bhagyank — 100% free & instant.')}</p>
    </div>

    <div class="np-hub-grid">
      <div class="card np-tool-card">
        <h3>📱 ${L.lang === 'hi' ? 'मोबाइल नंबर विश्लेषण' : (L.lang === 'hg' ? 'Mobile Number Lucky Check' : 'Mobile Number Analyzer')}</h3>
        <p>${L.lang === 'hi' ? 'कुल योग, अंतिम 4 अंक, शून्य (0), शुभ/अशुभ अंक जोड़ी और लापता Lo Shu अंक तुरंत जाँचें।' : (L.lang === 'hg' ? 'Total, last 4 digits, zeroes, good/bad digit pairs aur missing Lo Shu check karein.' : 'Check compound total, last 4 digits, zero count, active digit pairs & missing Lo Shu fill.')}</p>
        <form id="np-mob-form" class="np-inline-form" novalidate>
          <input id="np-mob-input" type="tel" inputmode="numeric" maxlength="15" placeholder="e.g. 9876543210" aria-label="Mobile number">
          <button class="btn btn--gold" type="submit">${L.lang === 'hi' ? 'जाँचें' : (L.lang === 'hg' ? 'Check Karein' : 'Analyze')}</button>
        </form>
        <div id="np-mob-out"></div>
      </div>

      <div class="card np-tool-card">
        <h3>⌚ ${L.lang === 'hi' ? 'शुभ कलाई घड़ी गाइड' : (L.lang === 'hg' ? 'Lucky Wrist Watch Advisor' : 'Lucky Wrist Watch Advisor')}</h3>
        <p>${L.lang === 'hi' ? 'आपके मूलांक और कमी वाले ग्रह के अनुसार सबसे शुभ डायल रंग, आकार, पट्टा और हाथ।' : (L.lang === 'hg' ? 'Aapke Mulank & missing planet ke hisab se best dial color, shape, strap & wrist.' : 'Recommended dial color, shape, strap material & wrist aligned to your ruling numbers.')}</p>
        <div id="np-watch-out"></div>
      </div>

      <div class="card np-tool-card">
        <h3>🚗 ${L.lang === 'hi' ? 'वाहन, मकान व बिज़नेस नाम जाँच' : (L.lang === 'hg' ? 'Vehicle, House & Business Name' : 'Vehicle, House & Business Name')}</h3>
        <p>${L.lang === 'hi' ? 'गाड़ी नंबर (MH 12 AB 4567), फ़्लैट नंबर (304) या ब्रांड/दुकान नाम का शुभ योग जाँचें।' : (L.lang === 'hg' ? 'Gaadi number, flat number ya business/brand naam ka Chaldean lucky score dekhein.' : 'Check Chaldean compound luck for any car plate, flat/house number or business name.')}</p>
        <form id="np-ent-form" class="np-inline-form" novalidate>
          <input id="np-ent-input" type="text" placeholder="${L.lang === 'hi' ? 'जैसे: DL 01 AB 5678 या नाम' : 'e.g. DL 01 AB 5678 or Brand'}" aria-label="Vehicle, house or business name">
          <button class="btn btn--gold" type="submit">${L.lang === 'hi' ? 'जाँचें' : (L.lang === 'hg' ? 'Check Karein' : 'Check')}</button>
        </form>
        <div id="np-ent-out"></div>
      </div>

      <div class="card np-tool-card">
        <h3>❤️ ${L.lang === 'hi' ? 'लव व पार्टनर नंबर मैच' : (L.lang === 'hg' ? 'Love & Partner Number Match' : 'Love & Partner Number Match')}</h3>
        <p>${L.lang === 'hi' ? 'अपनी और पार्टनर की जन्म तिथि से आपसी आकर्षण, सामंजस्य और सलाह तुरंत जानें।' : (L.lang === 'hg' ? 'Apni aur partner ki DOB se love harmony % aur understanding turant check karein.' : 'Instant Mulank & Bhagyank harmony score for couples, crushes & marriage prospects.')}</p>
        <form id="np-love-form" class="np-inline-form" novalidate>
          <input id="np-love-dob" type="date" aria-label="Partner date of birth">
          <button class="btn btn--gold" type="submit">${L.lang === 'hi' ? 'मिलान देखें' : (L.lang === 'hg' ? 'Match Dekhein' : 'Match')}</button>
        </form>
        <div id="np-love-out"></div>
      </div>
    </div>

    <div class="card np-tool-card" style="border-top-color:var(--night)">
      <h3>✨ ${L.lang === 'hi' ? 'पर्सनल ईयर (2026–2027) भविष्यफल' : (L.lang === 'hg' ? 'Personal Year (2026–2027) Guide' : 'Personal Year (2026–2027) Forecast')}</h3>
      <p>${L.lang === 'hi' ? 'ऊपर जन्म तिथि भरकर देखें कि आने वाला साल करियर, पैसे और रिश्तों में किस दिशा में जा रहा है।' : (L.lang === 'hg' ? 'Upar DOB bharkar dekhein ki is saal aur agle saal ka main theme kya hai.' : 'Enter your DOB above to see your active personal year theme for career, money & love.')}</p>
      <div id="np-py-out"></div>
    </div>
  </section>
</div>
${adSlot('bottom', L.lang)}
${explainSection(c, 'grid--3')}
${ctaBand(L.lang)}
`;

  return withToolsScripts(page({
    title: c.seoTitle,
    description: c.seoDesc,
    pathKey: '/numerology/',
    content,
    lang: L.lang,
    jsonLd: [breadcrumbLd(items, L.lang), toolAppLd(c.crumb, '/numerology/', L.lang), toolFaqLd(c.faqs, L.lang)]
  }), 'numerology.js').replace('numerology.js" defer></script>', 'share-card.js" defer></script>\n<script src="/assets/js/numerology.js" defer></script>\n<script src="/assets/js/numerology-pro.js" defer></script>');
}

/* ---- KP ज्योतिष ---- */
function kpPage(L) {
  const c = L.copy.kp, r = c.result, l = c.labels, h = c.horary;
  const items = [['/', L.t.homeLabel], ['/kp/', c.crumb]];
  const cities = L.copy.kundli.cities;
  const houseOpts = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');

  const content = `
<section class="page-head page-head--compact">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <span class="eyebrow" style="margin-top:6px">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
  </div>
</section>
<div class="wrap">
  <div class="saved-bar" id="kp-saved" hidden></div>
  <div class="card">
    <form id="kp-form" novalidate>
      <div class="form-grid form-grid--3">
        <div class="field">
          <label for="kp-name">${l.name}</label>
          <input id="kp-name" name="name" type="text" placeholder="${l.namePh}" autocomplete="name">
        </div>
        <div class="field">
          <label for="kp-date">${l.date}</label>
          <input id="kp-date" name="date" type="date" required>
        </div>
        <div class="field">
          <label for="kp-time">${l.time}</label>
          <input id="kp-time" name="time" type="time" step="1" required value="10:00">
        </div>
        <div class="field">
          <label for="kp-ayanamsa">${L.lang === 'hi' ? 'KP अयनांश' : 'KP Ayanamsa'}</label>
          <select id="kp-ayanamsa" name="ayanamsa">
            <option value="newcomb">KP Newcomb</option><option value="old">KP Old (legacy)</option><option value="straight">KP Straight Line</option>
          </select>
        </div>
        <div class="field">
          <label for="kp-node-mode">${L.lang === 'hi' ? 'राहु / केतु नोड' : 'Rahu / Ketu Node'}</label>
          <select id="kp-node-mode" name="nodeMode"><option value="mean">Mean Node</option><option value="true">True Node (Osculating)</option></select>
        </div>
        <div class="field field--full">
          <label for="kp-city">${l.city}</label>
          <input id="kp-city" name="city" type="text" list="kp-cities" placeholder="${l.cityPh}" value="${c.defaultCity}">
          <datalist id="kp-cities">${cities.map(x => `<option value="${x}"></option>`).join('')}</datalist>
          <small>${l.cityFallback}</small>
        </div>
      </div>
      <div style="margin-top:18px;display:flex;flex-wrap:wrap;gap:10px;align-items:center">
        <button class="btn btn--gold" type="submit">${l.submit}</button>
        <button class="btn btn--line btn--sm" type="button" id="kp-demo">${L.lang === 'hi' ? 'डेमो कुंडली खोलें' : (L.lang === 'hg' ? 'Demo Chart Dekhein' : 'Load Sample Chart')}</button>
        <span class="muted" style="font-size:.82rem">${l.tzNote}</span>
      </div>
      <p class="form-note">${l.privacy}</p>
    </form>
  </div>

  <section class="result-panel" id="kp-result" hidden aria-live="polite">
    <div class="view-mode-bar">
      <div class="vmb-seg" role="group" aria-label="Reading mode">
        <button type="button" class="is-on" data-kp-view="simple">${L.lang === 'hg' ? 'Simple View (Easy)' : 'Simple View'}</button>
        <button type="button" data-kp-view="pro">${L.lang === 'hg' ? 'Pro KP View' : 'Pro KP View'}</button>
      </div>
      <div class="tool-bar" style="margin:0">
        <button class="btn btn--line btn--sm" type="button" id="kp-share">${r.share}</button>
        <a class="btn btn--gold btn--sm" id="kp-ask-ai" href="/kp-chat/">${KP_CHAT_COPY[L.lang].chat.title} →</a>
        <a class="btn btn--line btn--sm" id="kp-report" href="/kp-chat/">${KP_REPORT.copy[L.lang].button}</a>
        <span class="copy-status" id="kp-copied" role="status"></span>
      </div>
    </div>

    <div id="kp-simple-panel">
      <div class="card" id="li-phase-card" style="margin-bottom:14px"></div>
      <div class="card" style="margin-bottom:14px">
        <h2>${L.lang === 'hg' ? 'Aapka Swabhav, Nature & Behaviour (1st CSL)' : 'Your Characteristics, Nature & Behaviour (1st CSL)'}</h2>
        <div class="li-traits" id="li-traits"></div>
      </div>
      <div class="grid grid--2" style="margin-bottom:14px">
        <div class="card">
          <h2>${L.lang === 'hg' ? 'Past Check — Kya Aisa Hua Tha?' : 'Past Verification Check'}</h2>
          <p class="muted" style="margin:0 0 8px;font-size:.8rem">${L.lang === 'hg' ? 'Apne real past events confirm karein — AI Guru next answer aur sharp dega.' : 'Confirm your past periods so AI Guru tailors guidance more accurately.'}</p>
          <div id="li-verify"></div>
        </div>
        <div class="card">
          <h2>${L.lang === 'hg' ? 'Wellness & Routine Balance (Not Medical)' : 'Wellness & Routine Balance (Not Medical)'}</h2>
          <div id="li-health"></div>
        </div>
      </div>
      <div class="card" style="margin-bottom:14px">
        <h2>${L.lang === 'hg' ? 'Accuracy Tuner (2–3 Quick Sawal)' : 'Quick Accuracy Questions'}</h2>
        <p class="muted" style="margin:0 0 8px;font-size:.8rem">${L.lang === 'hg' ? 'Inke jawab save honge aur AI Chat me auto-use honge:' : 'Your answers save locally and tailor AI Guru Chat readings:'}</p>
        <div id="li-questions"></div>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn btn--gold btn--sm" id="li-ask-guru" href="/kp-chat/">${L.lang === 'hg' ? 'Ask Guru Ji With These Answers →' : 'Ask Guru Ji With These Answers →'}</a>
          <a class="btn btn--line btn--sm" href="/contact/" id="li-consult-cta">${L.lang === 'hg' ? 'Book Personal Call' : 'Book Consultation'}</a>
        </div>
      </div>
      <div class="card" style="margin-bottom:14px">
        <h2>${L.lang === 'hg' ? '1st se 12th Cusp Sub-Lord — Poora Reading' : '1st to 12th Cusp Sub-Lord Life Readings'}</h2>
        <div class="li-cusp-grid" id="li-cusps"></div>
      </div>
      <div class="card" style="margin-bottom:14px" id="li-remedy-pack"></div>
      <div class="card" style="margin-bottom:14px" id="li-triggers"></div>
    </div>

    <div class="kp-workspace" id="kp-pro-panel" hidden>
      <div class="kp-hero-grid">
        <div class="card kp-chart-card">
          <div id="kp-timeslice" class="ts-bar" aria-label="Time slice tool">
            <span class="ts-lbl">⏱ Time Slice:</span>
            <button type="button" class="ts-btn" data-ts="-300">-5m</button>
            <button type="button" class="ts-btn" data-ts="-60">-1m</button>
            <button type="button" class="ts-btn" data-ts="-15">-15s</button>
            <button type="button" class="ts-btn is-reset" data-ts="0">Reset</button>
            <button type="button" class="ts-btn" data-ts="15">+15s</button>
            <button type="button" class="ts-btn" data-ts="60">+1m</button>
            <button type="button" class="ts-btn" data-ts="300">+5m</button>
          </div>
          <div id="kp-chart-svg"></div>
        </div>
        <div class="card kp-summary-card">
          <h2>${r.summaryTitle}</h2>
          <div id="kp-summary"></div>
          <div class="kp-notes-box" id="kp-notes-wrap" style="margin-top:14px">
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
              <label for="kp-notes" style="margin:0">${L.lang === 'hg' ? 'Client Notes (private · local)' : 'Private Client Notes (local)'}</label>
              <input id="kp-client-tag" type="text" maxlength="24" class="kp-tag-input" placeholder="Tag (e.g. Marriage, VIP)">
            </div>
            <textarea id="kp-notes" rows="2" placeholder="Write observations, past events, or remedies given…"></textarea>
            <small id="kp-notes-status" class="muted"></small>
          </div>
        </div>
      </div>

      <div class="kp-right-pane">
        <div class="kp-tabs" role="tablist" aria-label="${c.crumb}">
          <button class="kp-tab" type="button" role="tab" data-kp-tab="chart" aria-selected="true">Planets &amp; Cusps</button>
          <button class="kp-tab" type="button" role="tab" data-kp-tab="sig" aria-selected="false">RP &amp; Significators</button>
          <button class="kp-tab" type="button" role="tab" data-kp-tab="dasha" aria-selected="false">Dasha (DBA)</button>
          <button class="kp-tab" type="button" role="tab" data-kp-tab="vargas" aria-selected="false">Vargas &amp; Shadbala</button>
          <button class="kp-tab" type="button" role="tab" data-kp-tab="transit" aria-selected="false">Transit &amp; Aspects</button>
          <button class="kp-tab" type="button" role="tab" data-kp-tab="varsha" aria-selected="false">Varshaphal &amp; 12M</button>
          <button class="kp-tab" type="button" role="tab" data-kp-tab="ms" aria-selected="false">Multi-System</button>
          <button class="kp-tab" type="button" role="tab" data-kp-tab="compare" aria-selected="false">Compare</button>
        </div>

        <div role="tabpanel" data-kp-panel="chart">
          <div class="card" style="margin-top:14px">
            <h2>${r.planetsTitle}</h2>
            <div class="table-scroll"><table class="planet-table" id="kp-planets"></table></div>
            <p class="form-note">${r.planetsNote}</p>
          </div>
          <div class="card" style="margin-top:18px">
            <h2>${r.cuspsTitle}</h2>
            <div class="table-scroll"><table class="planet-table" id="kp-cusps"></table></div>
            <p class="form-note" id="kp-cusp-note"></p>
          </div>
        </div>

        <div role="tabpanel" data-kp-panel="sig" hidden>
          <div class="grid grid--2" style="margin-top:14px">
            <div class="card">
              <h2>${r.rpTitle}</h2>
              <div class="chip-row" id="kp-rp-chips"></div>
              <div class="kp-roles" id="kp-rp-roles"></div>
              <p class="form-note">${r.rpNote}</p>
            </div>
            <div class="card">
              <h2>${r.sigTitle}</h2>
              <div class="field" style="max-width:180px">
                <label for="kp-house">${r.houseLabel}</label>
                <select id="kp-house">${houseOpts}</select>
              </div>
              <div id="kp-sig" style="margin-top:12px"></div>
              <p class="form-note">${r.sigNote}</p>
            </div>
          </div>
          <div class="card" style="margin-top:14px" id="kp-cil-panel"></div>
        </div>

        <div role="tabpanel" data-kp-panel="dasha" hidden>
          <div class="card" style="margin-top:14px">
            <h2>KP Vimshottari Dasha · Bhukti · Antara · Sookshma · Prana</h2>
            <div id="kp-dasha"></div>
          </div>
        </div>

        <div role="tabpanel" data-kp-panel="vargas" hidden>
          <div id="kp-vargas" style="margin-top:14px"></div>
          <div id="kp-shadbala" style="margin-top:14px"></div>
        </div>

        <div role="tabpanel" data-kp-panel="transit" hidden>
          <div class="card" style="margin-top:14px">
            <h2>Live Transit (Gochar) vs Natal Placidus Houses</h2>
            <div id="kp-transit"></div>
          </div>
          <div class="card" style="margin-top:14px">
            <h2>KP Aspect Matrix (0° / 60° / 90° / 120° / 180°)</h2>
            <div id="kp-aspects"></div>
          </div>
        </div>

        <div role="tabpanel" data-kp-panel="varsha" hidden>
          <div id="kp-varshaphal" style="margin-top:14px"></div>
          <div id="kp-calendar" style="margin-top:14px"></div>
        </div>

        <div role="tabpanel" data-kp-panel="ms" hidden>
          <div id="kp-multi-system" style="margin-top:14px"></div>
        </div>

        <div role="tabpanel" data-kp-panel="compare" hidden>
          <div class="card" style="margin-top:14px">
            <h2>Side-by-Side Dual Chart Compare (Synastry)</h2>
            <div id="kp-compare"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="note-box" style="margin-top:18px">${r.resultNote}</div>
  </section>
  <details class="card kpc-details" style="margin-top:18px">
    <summary style="cursor:pointer;font-weight:600;color:var(--maroon)">${L.lang === 'hi' ? 'इस क्षण का लाइव KP आकाश देखें (Real-Time Sky)' : (L.lang === 'hg' ? 'Abhi ka Live KP Sky Dekhein' : 'View Real-Time Live KP Sky')}</summary>
    <div id="kp-live-sky" style="margin-top:14px"></div>
  </details>
</div>
${adSlot('bottom', L.lang)}

<section class="section section--tight">
  <div class="wrap">
    <div class="card">
      <span class="eyebrow">${h.eyebrow}</span>
      <h2>${h.h2}</h2>
      <p>${h.p}</p>
      <form id="kph-form" novalidate>
        <div class="form-grid form-grid--3">
          <div class="field">
            <label for="kph-question">${{ en: 'Your question (1 matter)', hg: 'Aapka sawal (1 matter)', hi: 'आपका प्रश्न (1 विषय)', or: 'ଆପଣଙ୍କ ପ୍ରଶ୍ନ (1 ବିଷୟ)' }[L.lang] || 'Your question (1 matter)'}</label>
            <select id="kph-question" name="qkey">
              <option value="marriage">Marriage (general / proposal) — Cusp 7</option>
              <option value="love_marriage">Love marriage — Cusp 7</option>
              <option value="reunite">Reconciliation after separation — Cusp 7</option>
              <option value="job" selected>Getting a job — Cusp 10</option>
              <option value="interview">Interview selection — Cusp 10</option>
              <option value="promotion">Promotion / salary rise — Cusp 10</option>
              <option value="business">Own business profit — Cusp 10</option>
              <option value="partnership">Business partnership — Cusp 7</option>
              <option value="loan">Loan approval — Cusp 6</option>
              <option value="money_lent">Recovering money lent — Cusp 11</option>
              <option value="buy_property">Buying a house / plot — Cusp 4</option>
              <option value="sell_property">Selling a property — Cusp 4</option>
              <option value="vehicle">Buying a vehicle — Cusp 4</option>
              <option value="child">Parenthood / child — Cusp 5</option>
              <option value="exam">Higher studies / exam — Cusp 9</option>
              <option value="abroad">Going abroad / travel — Cusp 12</option>
              <option value="court_case">Court / legal dispute — Cusp 6</option>
              <option value="lost_item">Finding a lost item — Cusp 11</option>
              <option value="wellness_recovery">Recovery progress (after doctor visit) — Cusp 6</option>
            </select>
          </div>
          <div class="field">
            <label for="kph-num">${l.horaryNum}</label>
            <input id="kph-num" name="num" type="number" min="1" max="249" inputmode="numeric" required>
            <small>${l.horaryHint}</small>
          </div>
          <div class="field" style="justify-content:flex-end">
            <button class="btn btn--gold" type="submit">${l.horarySubmit}</button>
          </div>
        </div>
      </form>
      <div id="kph-result" hidden aria-live="polite" style="margin-top:18px"></div>
      <p class="form-note">${h.note}</p>
    </div>
  </div>
</section>

${explainSection(c, 'grid--3')}
${ctaBand(L.lang)}
`;

  return withToolsScripts(page({
    title: c.seoTitle,
    description: c.seoDesc,
    pathKey: '/kp/',
    content,
    lang: L.lang,
    jsonLd: [breadcrumbLd(items, L.lang), toolAppLd(c.crumb, '/kp/', L.lang), toolFaqLd(c.faqs, L.lang)]
  }), 'kp.js').replace('<script src="/assets/js/kp.js" defer></script>',
    '<script src="/assets/js/multi-system.js" defer></script>\n<script src="/assets/js/pro-engine.js" defer></script>\n<script src="/assets/js/life-insights.js" defer></script>\n<script src="/assets/js/kp-advanced.js" defer></script>\n<script src="/assets/js/kp.js" defer></script>');
}

/* ---- KP AI चैट ---- */
function kpChatPage(L) {
  const c = KP_CHAT_COPY[L.lang], l = c.labels, ch = c.chat;
  const audit = CHART_AUDIT_I18N[L.lang];
  const report = KP_REPORT.copy[L.lang];
  const regional = REGIONAL[L.lang];
  const items = [['/', L.t.homeLabel], ['/kp-chat/', c.crumb]];
  const cities = L.copy.kundli.cities;
  const suggestionBtns = c.suggestions.map(([label, prompt]) =>
    `<button class="kpc-prompt-btn" type="button" data-kp-prompt="${prompt.replace(/"/g, '&quot;')}">${label}</button>`
  ).join('');

  const content = `
<section class="page-head page-head--compact">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <span class="eyebrow" style="margin-top:6px">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>${regional ? `\n    <p class="form-note regional-note">${regional.text.notice}</p>` : ''}
  </div>
</section>
<div class="wrap">
  <div class="saved-bar" id="kpc-saved" hidden></div>
  <div class="card">
    <div class="kpc-tabs" role="tablist" aria-label="${c.crumb}">
      <button class="kpc-tab is-active" type="button" role="tab" id="kpc-tab-birth" aria-selected="true" aria-controls="kpc-panel-birth">${c.modes.birth}</button>
      <button class="kpc-tab" type="button" role="tab" id="kpc-tab-horary" aria-selected="false" aria-controls="kpc-panel-horary">${c.modes.horary}</button>
    </div>

    <div id="kpc-panel-birth" role="tabpanel" aria-labelledby="kpc-tab-birth">
      <form id="kpc-birth-form" novalidate>
        <div class="form-grid form-grid--3">
          <div class="field">
            <label for="kpc-name">${l.name}</label>
            <input id="kpc-name" name="name" type="text" placeholder="${l.namePh}" autocomplete="name">
          </div>
          <div class="field">
            <label for="kpc-date">${l.date}</label>
            <input id="kpc-date" name="date" type="date" required>
          </div>
          <div class="field">
            <label for="kpc-time">${l.time}</label>
            <input id="kpc-time" name="time" type="time" step="1" required value="10:00">
          </div>
          <div class="field field--full">
            <label for="kpc-city">${l.city}</label>
            <input id="kpc-city" name="city" type="text" list="kpc-cities" placeholder="${l.cityPh}" value="${c.defaultCity}">
            <datalist id="kpc-cities">${cities.map(x => `<option value="${x}"></option>`).join('')}</datalist>
          </div>
          <div class="field field--full" style="margin-top:-4px">
            <label style="display:flex;gap:8px;align-items:center;cursor:pointer;font-size:.86rem;font-weight:600;color:var(--night-2);margin:0">
              <input id="kpc-no-time" type="checkbox" style="width:auto;margin:0">
              <span>${regional ? regional.text.noTime : (L.lang === 'hi' ? 'जन्म समय नहीं पता? (BNN + चन्द्र कुंडली + अंक ज्योतिष से देखें)' : (L.lang === 'hg' ? 'Birth time nahi pata? (BNN + Chandra Kundli + Numerology se dekhenge)' : "Don't know birth time? (Use BNN + Moon Sign + Numerology)"))}</span>
            </label>
          </div>
        </div>
        <details class="kpc-settings-box" style="margin-top:12px">
          <summary>${L.lang === 'hi' ? 'प्रो KP सेटिंग्स (अयनांश, नोड, BTR ±15 मिनट)' : L.lang === 'hg' ? 'Pro KP Settings (Ayanamsa, Node, BTR ±15 min)' : 'Pro KP Settings (Ayanamsa, Node, BTR ±15 min)'}</summary>
          <div class="form-grid form-grid--3" style="margin-top:10px">
            <div class="field">
              <label for="kpc-ayanamsa">${L.lang === 'hi' ? 'KP अयनांश' : 'KP Ayanamsa'}</label>
              <select id="kpc-ayanamsa" name="ayanamsa">
                <option value="newcomb" selected>KP Newcomb (Standard)</option>
                <option value="old">KP Old (legacy)</option>
                <option value="straight">KP Straight Line</option>
              </select>
            </div>
            <div class="field">
              <label for="kpc-node-mode">${L.lang === 'hi' ? 'राहु / केतु नोड' : 'Rahu / Ketu Node'}</label>
              <select id="kpc-node-mode" name="nodeMode">
                <option value="mean" selected>Mean Node (KP Default)</option>
                <option value="true">True Node (Osculating)</option>
              </select>
            </div>
            <div class="field" style="display:flex;align-items:flex-end;padding-bottom:6px">
              <label style="display:flex;gap:8px;align-items:center;cursor:pointer;margin:0;font-weight:600">
                <input id="kpc-btr-toggle" type="checkbox" style="width:auto;margin:0">
                <span>${L.lang === 'hi' ? 'BTR ±15 मि. जाँच' : 'BTR ±15 min check'}</span>
              </label>
            </div>
            <div class="field">
              <label for="kpc-btr-event-type">${L.lang === 'hi' ? 'पिछली घटना (BTR हेतु वैकल्पिक)' : 'Past Event Type (optional BTR)'}</label>
              <select id="kpc-btr-event-type" name="btrEventType">
                <option value="marriage">Marriage / Engagement</option>
                <option value="job">First Job / Promotion</option>
                <option value="business">Business Start</option>
                <option value="wealth">Major Financial Gain</option>
                <option value="property">Home / Vehicle Purchase</option>
                <option value="foreign">Foreign Travel / Relocation</option>
                <option value="children">Childbirth</option>
                <option value="health">Major Health Event</option>
              </select>
            </div>
            <div class="field">
              <label for="kpc-btr-event-date">${L.lang === 'hi' ? 'घटना की तिथि (वैकल्पिक)' : 'Past Event Date (optional)'}</label>
              <input id="kpc-btr-event-date" name="btrEventDate" type="date">
            </div>
          </div>
        </details>
        <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center">
          <button class="btn btn--gold" type="submit">${l.loadBirth}</button>
          <button class="btn btn--line btn--sm" type="button" id="kpc-demo">${L.lang === 'hi' ? 'डेमो चार्ट' : (L.lang === 'hg' ? 'Try Demo Chart' : 'Try Demo Chart')}</button>
          <span class="muted" style="font-size:.82rem">${l.tzNote}</span>
        </div>
      </form>
    </div>

    <div id="kpc-panel-horary" role="tabpanel" aria-labelledby="kpc-tab-horary" hidden>
      <form id="kpc-horary-form" novalidate>
        <div class="form-grid form-grid--3">
          <div class="field">
            <label for="kpc-h-num">${l.hNum}</label>
            <input id="kpc-h-num" name="hnum" type="number" min="1" max="249" inputmode="numeric" required placeholder="1–249">
          </div>
          <div class="field">
            <label for="kpc-h-date">${l.hDate}</label>
            <input id="kpc-h-date" name="hdate" type="date">
          </div>
          <div class="field">
            <label for="kpc-h-time">${l.hTime}</label>
            <input id="kpc-h-time" name="htime" type="time" step="1">
          </div>
          <div class="field field--full">
            <label for="kpc-h-city">${l.hCity}</label>
            <input id="kpc-h-city" name="hcity" type="text" list="kpc-cities" placeholder="${l.cityPh}" value="${c.defaultCity}">
          </div>
        </div>
        <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:12px;align-items:center">
          <button class="btn btn--gold" type="submit">${l.loadHorary}</button>
          <span class="muted" style="font-size:.85rem">${l.tzNote}</span>
        </div>
      </form>
    </div>
  </div>

  <div class="kpc-ws" id="kpc-workspace" hidden>
    <section class="card" aria-live="polite">
      <div class="kpc-summary-head">
        <h2 id="kpc-chart-status"></h2>
        <div class="tool-bar" style="margin:0">
          <button class="btn btn--line btn--sm" type="button" id="kpc-share">${ch.share}</button>
          <button class="btn btn--gold btn--sm" type="button" id="kpc-report">${report.button}</button>
          <span class="copy-status" id="kpc-copied" role="status"></span>
        </div>
      </div>
      <div id="kpc-dashboard" class="kpc-dash" hidden></div>
      <details class="kpc-details kpc-calculation-audit">
        <summary>${audit.title}</summary>
        <p class="form-note">${audit.note}</p>
        <dl class="kpc-audit-grid" id="kpc-calculation-audit"></dl>
        <button class="btn btn--line btn--sm" type="button" id="kpc-export-chart">${audit.export}</button>
        <p class="form-note">${audit.privacy}</p>
        <p id="kpc-export-status" role="status" hidden></p>
      </details>
      <details class="kpc-mobile-chart" id="kpc-chart-drawer">
        <summary>${regional ? regional.text.chartToggle : (L.lang === 'hi' ? 'चार्ट व मुख्य बातें देखें / छिपाएँ' : (L.lang === 'hg' ? 'Chart & Key Details Dekhein / Chhupayein' : 'Show / Hide Chart & Key Details'))}</summary>
        <div class="chip-row" id="kpc-summary-chips"></div>
        <div class="kpc-chart-wrap" id="kpc-chart-svg"></div>
      </details>
      <details class="kpc-details">
        <summary>${ch.summaryToggle}</summary>
        <div class="kpc-tables">
          <div class="table-scroll"><table class="planet-table" id="kpc-cusps-table"></table></div>
          <div class="table-scroll"><table class="planet-table" id="kpc-planets-table"></table></div>
        </div>
      </details>
    </section>

    <section class="card kpc-chat-card at-chat" aria-label="${ch.title}">
      <div class="at-head">
        <div class="at-guru">
          <div class="at-avatar" aria-hidden="true">DG<span class="at-online"></span></div>
          <div>
            <h2>${regional ? regional.text.brand : (L.lang === 'hi' ? 'धीरज एस्ट्रो गुरु' : 'Dheeraj Astro Guru')}</h2>
            <div class="at-status"><span></span>${regional ? regional.text.online : (L.lang === 'hi' ? 'ऑनलाइन · वैदिक · KP · नाड़ी · BNN' : (L.lang === 'hg' ? 'Online · Vedic · KP · Nadi · BNN' : 'Online · Vedic · KP · Nadi · BNN'))}</div>
          </div>
        </div>
        <div class="at-head-actions">
          <div class="vmb-seg" role="group" aria-label="Answer style" style="margin-right:4px">
            <button type="button" class="is-on" data-chat-detail="simple" style="padding:4px 9px;font-size:.68rem">Simple</button>
            <button type="button" data-chat-detail="pro" style="padding:4px 9px;font-size:.68rem">Pro</button>
          </div>
          <a class="at-consult-mini" href="https://wa.me/917978048835?text=Namaste%20Dheeraj%20ji%2C%20mujhe%20personal%20consultation%20chahiye." target="_blank" rel="noopener noreferrer" id="kpc-consult-top">${regional ? regional.text.consult : (L.lang === 'hg' ? 'Call / Book' : 'Consult')}</a>
          <button class="btn btn--line btn--sm" type="button" id="kpc-new-chat">${ch.newChat}</button>
        </div>
      </div>
      <div class="kpc-prompts at-prompts">${suggestionBtns}</div>
      <div class="kpc-restore-bar" id="kpc-restore-bar" hidden role="region" aria-label="Saved conversation"></div>
      <div class="kpc-messages at-messages" id="kpc-messages" aria-live="polite">
        <p class="kpc-empty" id="kpc-empty">${ch.emptyHint}</p>
      </div>
      <div class="kpc-error" id="kpc-error" role="alert" hidden></div>
      <div class="kpc-consent-box" id="kpc-consent-wrap">
        <label class="kpc-consent-label" for="kpc-consent">
          <input type="checkbox" id="kpc-consent">
          <span>${{
            hi: '<strong>AI सहमति:</strong> प्रश्न पूछने पर आपका गणना किया गया चार्ट (जन्म तिथि, समय, निर्देशांक/UTC), प्रश्न और वैकल्पिक संदर्भ Cloudflare से Google Gemini / Workers AI को भेजा जाएगा। पासवर्ड या निजी दस्तावेज़ न लिखें। (<a href="/privacy-policy/">गोपनीयता नीति</a>)',
            hg: '<strong>AI Consent:</strong> Sawal bhejne par aapka calculated chart (birth date, time, lat/lon/UTC), sawal aur optional context Cloudflare ke through Google Gemini / Workers AI ko bheja jayega. Passwords ya sensitive IDs na likhein. (<a href="/privacy-policy/">Privacy Policy</a>)',
            or: '<strong>AI ସମ୍ମତି:</strong> ପ୍ରଶ୍ନ ପଚାରିଲେ ଆପଣଙ୍କ ଗଣନା କରାଯାଇଥିବା ଚାର୍ଟ (ଜନ୍ମ ତାରିଖ, ସମୟ, ଅକ୍ଷାଂଶ/ଦ୍ରାଘିମା/UTC), ପ୍ରଶ୍ନ ଓ ପ୍ରସଙ୍ଗ Cloudflare ମାଧ୍ୟମରେ Google Gemini / Workers AI କୁ ପଠାଯିବ। ପାସୱାର୍ଡ କିମ୍ବା ଗୋପନୀୟ ID ଲେଖନ୍ତୁ ନାହିଁ। (<a href="/privacy-policy/">ଗୋପନୀୟତା ନୀତି</a>)',
            en: '<strong>AI Consent:</strong> When you ask a question, your calculated chart (birth date, time, coordinates/UTC), question, and optional context are sent to Google Gemini / Workers AI via Cloudflare. Do not enter passwords or sensitive IDs. (<a href="/privacy-policy/">Privacy Policy</a>)'
          }[L.lang] || '<strong>AI Consent:</strong> When you ask a question, your calculated chart (birth date, time, coordinates/UTC), question, and optional context are sent to Google Gemini / Workers AI via Cloudflare. Do not enter passwords or sensitive IDs. (<a href="/privacy-policy/">Privacy Policy</a>)'}</span>
        </label>
      </div>
      <form class="kpc-composer at-composer" id="kpc-chat-form" data-api="/api/kp-chat" novalidate>
        <div class="at-bar">
          <label class="sr-only" for="kpc-input">${ch.inputLabel}</label>
          <textarea id="kpc-input" name="question" rows="1" placeholder="${regional ? regional.text.input : (L.lang === 'hi' ? 'अपना सवाल लिखें…' : (L.lang === 'hg' ? 'Apna sawal likhein…' : 'Ask anything…'))}" enterkeyhint="send" required></textarea>
          <button class="at-icon-btn kpc-mic-btn" type="button" id="kpc-mic" aria-label="${ch.micLabel}" aria-pressed="false" title="${ch.micLabel}">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg>
          </button>
          <button class="at-send-btn" type="submit" id="kpc-send" aria-label="${ch.send}" title="${ch.send}">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      </form>
      <div class="at-foot-meta">
        <label class="at-reply-lang" for="kpc-reply-lang">
          <span>${L.lang === 'hg' ? 'AI Reply:' : 'AI Reply:'}</span>
          <select id="kpc-reply-lang" aria-label="AI reply language">
            <option value="en"${L.lang === 'en' ? ' selected' : ''}>English</option>
            <option value="hg"${L.lang === 'hg' ? ' selected' : ''}>Hinglish</option>
            <option value="hi"${L.lang === 'hi' ? ' selected' : ''}>हिंदी (Hindi)</option>
            <option value="or"${L.lang === 'or' ? ' selected' : ''}>ଓଡ଼ିଆ (Odia)</option>
            <option value="mr">मराठी (Marathi)</option>
            <option value="gu">ગુજરાતી (Gujarati)</option>
            <option value="bn">বাংলা (Bengali)</option>
          </select>
        </label>
        <label class="dag-wa-opt" for="kpc-wa-inc" style="margin:0"><input type="checkbox" id="kpc-wa-inc"><span>${{ en: 'Include birth details on WhatsApp', hg: 'WhatsApp me birth details', hi: 'WhatsApp में जन्म विवरण', or: 'WhatsApp ରେ ଜନ୍ମ ତଥ୍ୟ' }[L.lang] || 'Include birth details on WhatsApp'}</span></label>
        <span class="muted">${L.lang === 'hg' ? 'Chart AI server ko sirf chat karne par bheja jata hai · Guidance only' : 'Chart sent to AI server only when chatting · Guidance only'}</span>
      </div>
    </section>
  </div>
</div>
${adSlot('bottom', L.lang)}
${explainSection(c, 'grid--3')}
${ctaBand(L.lang)}
`;

  const html = withToolsScripts(page({
    title: c.seoTitle,
    description: c.seoDesc,
    pathKey: '/kp-chat/',
    content,
    lang: L.lang,
    jsonLd: [breadcrumbLd(items, L.lang), toolAppLd(c.crumb, '/kp-chat/', L.lang), toolFaqLd(c.faqs, L.lang)]
  }), 'kp-chat.js');

  return html.replace('<script src="/assets/js/kp-chat.js" defer></script>',
    '<script src="/assets/js/multi-system.js" defer></script>\n<script src="/assets/js/pro-engine.js" defer></script>\n<script src="/assets/js/life-insights.js" defer></script>\n<script src="/assets/js/kp-advanced.js" defer></script>\n' + (regional ? '' : '<script src="/assets/js/kp-chat-i18n.js" defer></script>\n') + '<script src="/assets/js/chart-audit-i18n.js" defer></script>\n<script src="/assets/js/kp-report.js" defer></script>\n<script src="/assets/js/kp-chat.js" defer></script>');
}

/* ---------------- स्टैटिक पेज ---------------- */
function simplePage(L, copy, pathKey) {
  const items = [['/', L.t.homeLabel], [pathKey, copy.crumb]];
  const body = fmt(copy.body, { brand: L.t.brand, url: SITE.url, email: SITE.email });
  const waBlock = pathKey === '/contact/'
    ? `<div class="note-box" style="margin-top:16px"><strong>${{ en: 'WhatsApp Consultation', hg: 'WhatsApp Consultation', hi: 'WhatsApp परामर्श', or: 'WhatsApp ପରାମର୍ଶ' }[L.lang] || 'WhatsApp Consultation'}:</strong> <a href="https://wa.me/917978048835?text=Namaste%20Dheeraj%20ji%2C%20mujhe%20personal%20consultation%20chahiye." target="_blank" rel="noopener noreferrer"><strong>+91 79780 48835</strong></a></div>`
    : '';
  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <h1>${copy.h1}</h1>
    ${copy.desc ? `<p class="lead">${copy.desc}</p>` : ''}
    <p class="muted" style="font-size:.82rem;margin-top:8px">${L.updatedLabel}: ${L.dateLabel}</p>
  </div>
</section>
<section class="section--tight">
  <div class="wrap prose">${body}${waBlock}</div>
</section>`;
  return page({
    title: copy.title,
    description: copy.desc || copy.h1,
    pathKey,
    content,
    lang: L.lang,
    jsonLd: [breadcrumbLd(items, L.lang)]
  });
}

/* ---------------- 404 ---------------- */
function notFoundPage(L) {
  const c = L.copy.notFound;
  const content = `<section class="section">
  <div class="wrap" style="max-width:640px;text-align:center">
    <span class="eyebrow">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
    <div class="hero__actions" style="justify-content:center;margin-top:20px">
      <a class="btn btn--gold" href="/">${c.homeBtn}</a>
      <a class="btn btn--line" href="/rashifal/">${c.rashifalBtn}</a>
    </div>
  </div>
</section>`;
  return page({
    title: c.seoTitle,
    description: c.seoDesc,
    pathKey: '/404.html',
    content,
    noindex: true,
    lang: L.lang
  });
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
    id: '/',
    name: COMMON.hi.brand + ' – ' + COMMON.hi.tagline,
    short_name: 'Astro Guru',
    description: 'Accurate astrology guidance combining Vedic, KP, Nadi, BNN, Lal Kitab & Numerology in English, Hinglish, Hindi & Odia.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#faf6f0',
    theme_color: '#2d1463',
    lang: 'en',
    categories: ['lifestyle'],
    icons: [
      { src: '/assets/img/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/assets/img/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
    ]
  }, null, 2);
}

function serviceWorker() {
  return `// Dheeraj Astro Guru PWA service worker — offline Kundli & Panchang shell
const CACHE = 'dag-v22';
const SHELL = [
  '/',
  '/kundli/',
  '/hi/kundli/',
  '/hinglish/kundli/',
  '/or/kundli/',
  '/panchang/',
  '/favicon.svg',
  '/manifest.json',
  '/assets/img/icon-192.png',
  '/assets/img/icon-512.png',
  '/assets/css/bundle.css',
  '/assets/css/v6-theme.css',
  '/assets/js/astronomy-engine.js',
  '/assets/js/astro.js',
  '/assets/js/jyotish.js',
  '/assets/js/kundli-i18n.js',
  '/assets/js/regional-i18n.js',
  '/assets/js/kundli.js',
  '/assets/js/places.js',
  '/assets/js/shared-birth.js',
  '/assets/js/site.js'
];
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (url.pathname.startsWith('/assets/fonts/') || url.pathname.startsWith('/assets/img/')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
      return res;
    })));
    return;
  }
  e.respondWith(
    fetch(e.request).then(res => {
      if (res && res.ok && (url.pathname.endsWith('/') || url.pathname.endsWith('.js') || url.pathname.endsWith('.css'))) {
        const cp = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, cp));
      }
      return res;
    }).catch(() =>
      caches.match(e.request, { ignoreSearch: true })
        .then(r => r || (e.request.mode === 'navigate' ? caches.match('/kundli/') || caches.match('/') : undefined))
    )
  );
});
`;
}

function sitemap() {
  const paths = [
    ['/', '1.0', 'daily'],
    ['/rashifal/', '0.95', 'daily'],
    ...SLUGS.map(s => [`/rashifal/${s}/`, '0.85', 'daily']),
    ['/kundli/', '0.9', 'monthly'],
    ['/milan/', '0.85', 'monthly'],
    ['/numerology/', '0.95', 'weekly'],
    ['/tarot/', '0.9', 'weekly'],
    ['/vastu/', '0.9', 'monthly'],
    ['/sadesati/', '0.85', 'monthly'],
    ...SLUGS.map(s => [`/sadesati/${s}/`, '0.8', 'monthly']),
    ['/nakshatra/', '0.85', 'monthly'],
    ...NAKSHATRAS.map(n => [`/nakshatra/${n.slug}/`, '0.78', 'monthly']),
    ...MOBILE_TOTALS.map(m => [`/numerology/mobile-number/${m.n}/`, '0.82', 'monthly']),
    ['/numerology/compatibility/', '0.85', 'monthly'],
    ...Array.from({ length: 81 }, (_, k) => [`/numerology/compatibility/${Math.floor(k / 9) + 1}-and-${(k % 9) + 1}/`, '0.7', 'monthly']),
    ['/panchang/', '0.9', 'daily'],
    ['/kp/', '0.9', 'monthly'],
    ['/kp-chat/', '0.95', 'monthly'],
    ['/accuracy/', '0.75', 'monthly'],
    ['/about/', '0.4', 'monthly'],
    ['/contact/', '0.4', 'monthly'],
    ['/privacy-policy/', '0.3', 'yearly'],
    ['/terms/', '0.3', 'yearly'],
    ['/disclaimer/', '0.3', 'yearly']
  ];
  const urls = [];
  for (const lang of LANGS) {
    for (const [p, pri, freq] of paths) {
      urls.push({ loc: SITE.url + pathFor(lang, p), pri, freq });
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${DATE_STR}</lastmod>
    <changefreq>${u.freq}</changefreq>
    <priority>${u.pri}</priority>
  </url>`).join('\n')}
</urlset>
`;
}

function robotsTxt() {
  // CSS/JS /assets/ को ब्लॉक नहीं करते – Googlebot को रेंडरिंग के लिए ज़रूरी है
  return `User-agent: *
Allow: /
Sitemap: ${SITE.url}/sitemap.xml
`;
}

/* ---------------- बिल्ड ---------------- */
function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  for (const lang of LANGS) {
    const L = CTX[lang];
    const base = L.prefix ? L.prefix.slice(1) + '/' : '';
    write(`${base}index.html`, homePage(L));
    write(`${base}rashifal/index.html`, rashifalHub(L));
    L.rashis.forEach((_, i) => write(`${base}rashifal/${SLUGS[i]}/index.html`, rashiPage(L, i)));
    write(`${base}kundli/index.html`, kundliPage(L));
    write(`${base}milan/index.html`, milanPage(L));
    write(`${base}numerology/index.html`, numerologyPage(L));
    write(`${base}tarot/index.html`, tarotPage(L, { page, breadcrumbs, breadcrumbLd, ctaBand }));
    write(`${base}vastu/index.html`, vastuPage(L, { page, breadcrumbs, breadcrumbLd, ctaBand }));
    write(`${base}numerology/compatibility/index.html`, compatHubPage(L, { page, breadcrumbs, breadcrumbLd, ctaBand }));
    for (let a = 1; a <= 9; a++) {
      for (let b = 1; b <= 9; b++) {
        write(`${base}numerology/compatibility/${a}-and-${b}/index.html`, compatPairPage(L, a, b, { page, breadcrumbs, breadcrumbLd, ctaBand }));
      }
    }
    MOBILE_TOTALS.forEach(item => write(`${base}numerology/mobile-number/${item.n}/index.html`, mobileTotalPage(L, item, { page, breadcrumbs, breadcrumbLd, ctaBand })));
    write(`${base}nakshatra/index.html`, nakshatraHubPage(L, { page, breadcrumbs, breadcrumbLd, ctaBand }));
    NAKSHATRAS.forEach((_, idx) => write(`${base}nakshatra/${NAKSHATRAS[idx].slug}/index.html`, nakshatraDetailPage(L, idx, { page, breadcrumbs, breadcrumbLd, ctaBand })));
    write(`${base}sadesati/index.html`, sadesatiPage(L));
    const satNowJd = A.toJulian(TODAY);
    const satTimeline = J.saturnIngresses(TODAY.getUTCFullYear() - 5, TODAY.getUTCFullYear() + 35);
    SLUGS.forEach((slug, rIdx) => {
      const liveSs = J.sadeSati(rIdx, satNowJd) || {};
      const plan = J.sadeSatiPlan(rIdx, satTimeline) || {};
      write(`${base}sadesati/${slug}/index.html`, sadeSatiRashiPage(L, rIdx, slug, { phase: liveSs.phase, sadeSatis: plan.sadeSati || [] }, { page, breadcrumbs, breadcrumbLd, ctaBand }));
    });
    write(`${base}panchang/index.html`, panchangPage(L));
    write(`${base}kp/index.html`, kpPage(L));
    write(`${base}kp-chat/index.html`, kpChatPage(L));
    write(`${base}accuracy/index.html`, accuracyPage(L, { A, ROOT, page, breadcrumbs, breadcrumbLd, ctaBand }));
    write(`${base}about/index.html`, simplePage(L, L.copy.about, '/about/'));
    write(`${base}contact/index.html`, simplePage(L, L.copy.contact, '/contact/'));
    write(`${base}privacy-policy/index.html`, simplePage(L, L.copy.privacy, '/privacy-policy/'));
    write(`${base}terms/index.html`, simplePage(L, L.copy.terms, '/terms/'));
    write(`${base}disclaimer/index.html`, simplePage(L, L.copy.disclaimer, '/disclaimer/'));
    write(`${base}404.html`, notFoundPage(L));
  }

  // 4 complete UI languages: English (/), Hinglish (/hinglish/), Hindi (/hi/), Odia (/or/)
  // Legacy /en/* and /mr|/gu|/bn/* redirect cleanly via _redirects (chat Reply Language supports all 7!)
  write('_redirects', [
    '/en / 301',
    '/en/* /:splat 301',
    '/mr /kp-chat/?replyLang=mr 301',
    '/mr/* /kp-chat/?replyLang=mr 301',
    '/gu /kp-chat/?replyLang=gu 301',
    '/gu/* /kp-chat/?replyLang=gu 301',
    '/bn /kp-chat/?replyLang=bn 301',
    '/bn/* /kp-chat/?replyLang=bn 301',
    '/manifest.webmanifest /manifest.json 301',
    ''
  ].join('\n'));

  // static assets
  fs.cpSync(path.join(ROOT, 'assets'), path.join(DIST, 'assets'), { recursive: true });
  write('favicon.svg', faviconSvg());
  write('manifest.json', manifest());
  write('sw.js', serviceWorker());
  write('sitemap.xml', sitemap());
  write('robots.txt', robotsTxt());
  // सुरक्षित हेडर + स्मार्ट कैशिंग (फ़ॉन्ट्स 1 साल immutable, इमेज 7 दिन, JS/CSS 1 घंटा + SWR)
  write('_headers', [
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: SAMEORIGIN',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(self), geolocation=()',
    "  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self' https://photon.komoot.io https://nominatim.openstreetmap.org https://geocoding-api.open-meteo.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self'",
    '/assets/fonts/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '/assets/img/*',
    '  Cache-Control: public, max-age=604800, stale-while-revalidate=86400',
    '/assets/og-image*.png',
    '  Cache-Control: public, max-age=604800',
    '/assets/js/*',
    '  Cache-Control: public, max-age=3600, stale-while-revalidate=86400',
    '/assets/css/*',
    '  Cache-Control: public, max-age=3600, stale-while-revalidate=86400',
    ''
  ].join('\n'));

  // ऑटो कैश-बस्टिंग: हर JS फ़ाइल का 8-अक्षरीय SHA-256 हैश ?v=<hash> जोड़ें (ताकि ब्राउज़र हमेशा नई स्क्रिप्ट लोड करे)
  const jsHashes = {};
  const jsDir = path.join(DIST, 'assets/js');
  for (const f of fs.readdirSync(jsDir)) {
    if (f.endsWith('.js')) {
      const buf = fs.readFileSync(path.join(jsDir, f));
      jsHashes[f] = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
    }
  }
  (function versionJs(dir) {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, f.name);
      if (f.isDirectory()) versionJs(p);
      else if (f.name.endsWith('.html')) {
        const src = fs.readFileSync(p, 'utf8');
        const out = src.replace(/src="\/assets\/js\/([a-z0-9_-]+\.js)"/gi, (m, file) =>
          jsHashes[file] ? `src="/assets/js/${file}?v=${jsHashes[file]}"` : m);
        if (out !== src) fs.writeFileSync(p, out);
      }
    }
  })(DIST);

  // प्रीव्यू बिल्ड: BASE_PATH (जैसे /rashigyan) से root-absolute URL रीराइट करें
  const BASE = process.env.BASE_PATH || '';
  if (BASE) {
    const base = BASE.replace(/\/$/, '');
    (function walk(dir) {
      for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, f.name);
        if (f.isDirectory()) walk(p);
        else if (/\.(html|css)$/.test(f.name)) {
          const src = fs.readFileSync(p, 'utf8');
          const out = src
            .replace(/(href|src)="\/(?!\/)/g, `$1="${base}/`)
            .replace(/url\(\/assets\//g, `url(${base}/assets/`);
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
  console.log(`✔ Built ${pages} HTML pages for ${CTX.en.dateLabel} (${LANGS.join('/')} @dheerajastroguru) → dist/`);
}

build();
