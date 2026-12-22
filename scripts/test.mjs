// बेसिक सैनिटी टेस्ट: गणना और बिल्ड आउटपुट जाँचें
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const A = require('../assets/js/astro.js');
const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
// canonical/sitemap/hreflang का ओरिजिन – बिल्ड के SITE_URL env से मेल खाना चाहिए
const ORIGIN = (process.env.SITE_URL || 'https://dheerajastroguru.pages.dev').replace(/\/+$/, '');

let failed = 0;
function check(name, cond, extra = '') {
  if (cond) console.log('  ✓ ' + name);
  else { console.log('  ✗ ' + name + ' ' + extra); failed++; }
}

console.log('ज्योतिष गणना:');
// मकर संक्रांति 2024: 14 जन. दोपहर सूर्य धनु, 15 जन. सूर्य मकर
const s14 = A.compute({ year: 2024, month: 1, day: 14, hour: 12, minute: 0, tzOffset: 5.5, lat: 28.61, lon: 77.21 });
const s15 = A.compute({ year: 2024, month: 1, day: 15, hour: 12, minute: 0, tzOffset: 5.5, lat: 28.61, lon: 77.21 });
check('14 जन 2024 सूर्य धनु (उत्तराषाढ़ा)', A.RASHIS[s14.sunRashi] === 'धनु', A.RASHIS[s14.sunRashi]);
check('15 जन 2024 सूर्य मकर', A.RASHIS[s15.sunRashi] === 'मकर', A.RASHIS[s15.sunRashi]);
// पूर्णिमा 25 जन 2024 23:24 IST – चन्द्र-सूर्य अंतर ~180°
const fm = A.compute({ year: 2024, month: 1, day: 25, hour: 23, minute: 24, tzOffset: 5.5, lat: 28.61, lon: 77.21 });
const elong = A.norm360(fm.moon - fm.sun);
check('पूर्णिमा पर चन्द्र-सूर्य अंतर ~180°', Math.abs(elong - 180) < 2, elong.toFixed(1));
// अमावस्या 8 अप्रैल 2024 23:51 IST (सूर्यग्रहण)
const nm = A.compute({ year: 2024, month: 4, day: 8, hour: 23, minute: 51, tzOffset: 5.5, lat: 28.61, lon: 77.21 });
const el2 = A.norm360(nm.moon - nm.sun);
check('अमावस्या/सूर्यग्रहण पर अंतर ~0°', el2 < 2 || el2 > 358, el2.toFixed(1));
// सूर्योदय पर लग्न लगभग सूर्य की राशि के साथ
const sr = A.compute({ year: 2024, month: 6, day: 21, hour: 5, minute: 24, tzOffset: 5.5, lat: 28.61, lon: 77.21 });
check('सूर्योदय पर लग्न ≈ सूर्य राशि', Math.abs(sr.asc - sr.sun) < 2, `${sr.asc.toFixed(1)} vs ${sr.sun.toFixed(1)}`);
// ग्रह गणना: 2000-01-01 → शनि मेष, गुरु मेष
const all = A.computeAll({ year: 2000, month: 1, day: 1, hour: 12, minute: 0, tzOffset: 0, lat: 28.61, lon: 77.21 });
const byName = Object.fromEntries(all.planets.map(p => [p.name, p]));
check('2000-01-01 गुरु मेष राशि', A.RASHIS[byName['गुरु'].rashi] === 'मेष', A.RASHIS[byName['गुरु'].rashi]);
check('2000-01-01 शनि मेष राशि', A.RASHIS[byName['शनि'].rashi] === 'मेष', A.RASHIS[byName['शनि'].rashi]);
check('राहु-केतु 180° विपरीत', Math.abs(A.norm360(byName['राहु'].lon - byName['केतु'].lon) - 180) < 0.01);
check('9 ग्रह उपस्थित', all.planets.length === 9);
check('महादशा सक्रिय है', !!all.currentDasha && all.currentDasha.active);
// चन्द्र नक्षत्र सीमा: विंशोत्तरी प्रारंभ सही
const jan1 = A.compute({ year: 2000, month: 1, day: 1, hour: 12, minute: 0, tzOffset: 0, lat: 28.61, lon: 77.21 });
check('2000-01-01 चन्द्र स्वाती नक्षत्र', A.NAKSHATRAS[jan1.moonNakshatra] === 'स्वाती', A.NAKSHATRAS[jan1.moonNakshatra]);

console.log('बिल्ड आउटपुट:');
const htmlFiles = [];
(function walk(dir) { for (const f of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith('.html')) htmlFiles.push(p); } })(DIST);
check('90+ HTML पेज बने (3 भाषाएँ)', htmlFiles.length >= 90, String(htmlFiles.length));
for (const needed of ['index.html', 'rashifal/index.html', 'rashifal/mesh/index.html', 'rashifal/meen/index.html', 'kundli/index.html', 'panchang/index.html', 'milan/index.html', 'sadesati/index.html', 'numerology/index.html', 'kp/index.html', 'kp-chat/index.html', 'nakshatra/index.html', 'ratna/index.html', 'rudraksha/index.html', 'puja/index.html', 'privacy-policy/index.html', 'about/index.html', 'terms/index.html', 'disclaimer/index.html', '404.html', 'sitemap.xml', 'robots.txt',
  'en/index.html', 'en/rashifal/mesh/index.html', 'en/kundli/index.html', 'en/panchang/index.html', 'en/milan/index.html', 'en/sadesati/index.html', 'en/numerology/index.html', 'en/kp/index.html', 'en/kp-chat/index.html', 'en/about/index.html',
  'hinglish/index.html', 'hinglish/rashifal/meen/index.html', 'hinglish/kundli/index.html', 'hinglish/panchang/index.html', 'hinglish/milan/index.html', 'hinglish/sadesati/index.html', 'hinglish/numerology/index.html', 'hinglish/kp/index.html', 'hinglish/kp-chat/index.html', 'hinglish/disclaimer/index.html']) {
  check('फ़ाइल मौजूद: ' + needed, fs.existsSync(path.join(DIST, needed)));
}
const rawHome = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const bm = rawHome.match(/(?:href|src)="(\/[^"]*?)\/assets\//);
const BASE = bm ? bm[1] : '';
const norm = s => BASE ? s.split(BASE + '/').join('/') : s;
const readHTML = rel => norm(fs.readFileSync(path.join(DIST, rel), 'utf8'));
const home = norm(rawHome);
check('होम पर title व description', home.includes('<title>') && home.includes('name="description"'));
check('होम पर JSON-LD', home.includes('application/ld+json'));
check('होम पर canonical', home.includes('rel="canonical"'));
const rash = fs.readFileSync(path.join(DIST, 'rashifal', 'mesh', 'index.html'), 'utf8');
check('मेष राशिफल में __RASHIFAL__ डेटा', rash.includes('window.__RASHIFAL__'));
check('मेष राशिफल में आज की तिथि', /\d{4}-\d{2}-\d{2}/.test(rash));
const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
check('sitemap में 36+ राशिफल URL (3 भाषाएँ)', (sitemap.match(/\/rashifal\/[a-z]+\//g) || []).length >= 36, String((sitemap.match(/\/rashifal\/[a-z]+\//g) || []).length));
// कोई टूटा इंटरनल लिंक न हो
const missing = new Set();
for (const f of htmlFiles) {
  const html = norm(fs.readFileSync(f, 'utf8')).replace(/<div class="lang-switch"[\s\S]*?<\/div>/, '');
  const refs = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map(m => m[1]);
  for (const r of refs) {
    const clean = r.split('#')[0].split('?')[0];
    if (!clean || clean === '/' || clean.startsWith('/rashigyan')) continue;
    let rel = clean.replace(/^\//, '');
    const candidates = [path.join(DIST, rel), path.join(DIST, rel, 'index.html'), path.join(DIST, rel + '.html')];
    if (!candidates.some(c => fs.existsSync(c))) missing.add(clean);
  }
}
check('कोई टूटा इंटरनल लिंक नहीं', missing.size === 0, [...missing].slice(0, 8).join(', '));

// बहुभाषी जाँच
const enHome = readHTML('en/index.html');
const hgHome = readHTML('hinglish/index.html');
check('en होम lang="en"', enHome.includes('<html lang="en">'));
check('hinglish होम lang="hi-Latn"', hgHome.includes('<html lang="hi-Latn">'));
check('en होम पर अंग्रेज़ी हेडिंग', enHome.includes('Know your rashi'));
check('hinglish होम पर Hinglish हेडिंग', hgHome.includes('Apni rashi jaano'));
check('भाषा स्विचर लिंक होम पर', home.includes('href="/en/" data-lang-switch="en"') && home.includes('href="/hinglish/" data-lang-switch="hg"'));
check('en होम पर हिन्दी भाषा स्विचर', enHome.includes('href="/" data-lang-switch="hi"'));
check('en canonical /en/', enHome.includes(`rel="canonical" href="${ORIGIN}/en/"`), ORIGIN);
check('hreflang alternates तीनों भाषाएँ (hi-Latn)', enHome.includes(`hreflang="hi-Latn" href="${ORIGIN}/hinglish/"`) && enHome.includes(`hreflang="x-default" href="${ORIGIN}/"`), ORIGIN);
const enRash = readHTML('en/rashifal/mesh/index.html');
check('en मेष राशिफल हेडिंग', enRash.includes('Aries Rashifal'));
check('en राशिफल में __RASHIFAL__ + English pool', enRash.includes('window.__RASHIFAL__') && enRash.includes('new beginnings'));
check('en राशिफल में pooled English overall', enRash.includes('"overall":["Today is favourable for new beginnings'));
const hgRash = readHTML('hinglish/rashifal/kark/index.html');
check('hinglish कर्क पेज', hgRash.includes('Kark Rashifal') && hgRash.includes('Kark rashi walon'));
check('hinglish राशिफल पूल', hgRash.includes('Aaj ka din nayi shuruaat'));
const enKundli = readHTML('en/kundli/index.html');
check('en कुंडली पेज्स स्क्रिप्ट्स', enKundli.includes('astro.js') && enKundli.includes('kundli-i18n.js') && enKundli.includes('places.js') && enKundli.includes('kundli.js'));
check('en कुंडली फ़ॉर्म अंग्रेज़ी में', enKundli.includes('Birth day') && enKundli.includes('Calculate kundli'));
check('en पूजा पेज', readHTML('en/puja/index.html').includes('Navagraha Shanti Puja'));
check('hinglish रत्न पेज', readHTML('hinglish/ratna/index.html').includes('Manikya'));

// नए टूल पेज: पंचांग / मिलान / साढ़े साती / अंक ज्योतिष
const hiPanchang = readHTML('panchang/index.html');
const enPanchang = readHTML('en/panchang/index.html');
const hgPanchang = readHTML('hinglish/panchang/index.html');
const hiMilan = readHTML('milan/index.html');
const enMilan = readHTML('en/milan/index.html');
const hgMilan = readHTML('hinglish/milan/index.html');
const hiSS = readHTML('sadesati/index.html');
const enSS = readHTML('en/sadesati/index.html');
const hgSS = readHTML('hinglish/sadesati/index.html');
const hiNum = readHTML('numerology/index.html');
const enNum = readHTML('en/numerology/index.html');
const hgNum = readHTML('hinglish/numerology/index.html');
const hiKp = readHTML('kp/index.html');
const enKp = readHTML('en/kp/index.html');
const hgKp = readHTML('hinglish/kp/index.html');
const hiKpChat = readHTML('kp-chat/index.html');
const enKpChat = readHTML('en/kp-chat/index.html');
const hgKpChat = readHTML('hinglish/kp-chat/index.html');
const toolScripts = [['astro.js', 'jyotish.js', 'kundli-i18n.js', 'tools-i18n.js', 'tools-common.js', 'places.js', 'kp-extra.js']];
for (const [name, html, own] of [['hi panchang', hiPanchang, 'panchang.js'], ['en panchang', enPanchang, 'panchang.js'], ['hg panchang', hgPanchang, 'panchang.js'], ['hi milan', hiMilan, 'milan.js'], ['en milan', enMilan, 'milan.js'], ['hg milan', hgMilan, 'milan.js'], ['hi sadesati', hiSS, 'sadesati.js'], ['en sadesati', enSS, 'sadesati.js'], ['hg sadesati', hgSS, 'sadesati.js'], ['hi numerology', hiNum, 'numerology.js'], ['en numerology', enNum, 'numerology.js'], ['hg numerology', hgNum, 'numerology.js'], ['hi kp', hiKp, 'kp.js'], ['en kp', enKp, 'kp.js'], ['hg kp', hgKp, 'kp.js'], ['hi kp-chat', hiKpChat, 'kp-chat.js'], ['en kp-chat', enKpChat, 'kp-chat.js'], ['hg kp-chat', hgKpChat, 'kp-chat.js']]) {
  const all = [...toolScripts[0], own];
  const missingJs = all.filter(s => !html.includes(`<script src="/assets/js/${s}" defer></script>`));
  check(`${name}: ज़रूरी स्क्रिप्ट्स`, missingJs.length === 0, missingJs.join(','));
  check(`${name}: site.js सबसे आख़िर में`, html.indexOf('<script src="/assets/js/site.js" defer></script>') > html.indexOf(`<script src="/assets/js/${own}" defer></script>`) && html.includes('application/ld+json') && html.includes('rel="canonical"'));
}
check('पंचांग फ़ॉर्म व स्टैटिक आज का पंचांग (hi)', hiPanchang.includes('id="panchang-form"') && hiPanchang.includes('id="pc-date"') && hiPanchang.includes('id="pc-city"') && hiPanchang.includes('आज का पंचांग –') && hiPanchang.includes('सूर्योदय') && hiPanchang.includes('राहु काल') && hiPanchang.includes('चौघड़िया') && !/\d\.\d{6}/.test(hiPanchang));
check('स्टैटिक पंचांग पट्टी में आज का राहु काल HH:MM में', /<strong>राहु काल:<\/strong> \d{2}:\d{2} – \d{2}:\d{2}/.test(hiPanchang));
check('en पंचांग कॉपी', enPanchang.includes("Today's Panchang – Tithi, Nakshatra, Rahu Kaal") && enPanchang.includes('id="panchang-form"') && enPanchang.includes('View Panchang'));
check('hg पंचांग कॉपी', hgPanchang.includes('Aaj ka Panchang – Tithi, Nakshatra, Rahu Kaal aur Choghadiya') && hgPanchang.includes('Panchang dekhein'));
check('मिलान फ़ॉर्म (hi) — वर/वधू फ़ील्ड्स व 36 गुण', hiMilan.includes('id="milan-form"') && hiMilan.includes('id="ml-b-date"') && hiMilan.includes('id="ml-g-time"') && hiMilan.includes('वर (Boy) का विवरण') && hiMilan.includes('36 गुण'));
check('en मिलान कॉपी', enMilan.includes('Kundli Milan – 36 Guna Ashtakoot Match for Marriage') && enMilan.includes("Bride's (Girl's) details") && enMilan.includes('Check Guna Milan'));
check('hinglish मिलान कॉपी', hgMilan.includes('Kundli Milan – 36 Guna Ashtakoot se Shaadi Match') && hgMilan.includes('Guna Milan karein'));
check('साढ़े साती फ़ॉर्म (hi) — 12 राशि विकल्प + प्लेसहोल्डर', hiSS.includes('id="ss-form"') && hiSS.includes('id="ss-rashi"') && (hiSS.match(/<option value="(mesh|vrishabh|mithun|kark|singh|kanya|tula|vrishchik|dhanu|makar|kumbh|meen)"/g) || []).length === 12 && hiSS.includes('साढ़े साती और ढैया कैलकुलेटर'));
check('en साढ़े साती कॉपी', enSS.includes('Sade Sati and Dhaiya Calculator – When It Starts, When It Ends') && (enSS.match(/<option value="/g) || []).length === 13 && enSS.includes('Select your Moon sign'));
check('hg साढ़े साती कॉपी', hgSS.includes('Sade Sati aur Dhaiya Calculator – Kab Shuru, Kab Khatam') && hgSS.includes('Status dekhein'));
check('अंक ज्योतिष फ़ॉर्म (hi)', hiNum.includes('id="num-form"') && hiNum.includes('id="nm-date"') && hiNum.includes('id="nm-name"') && hiNum.includes('अंक ज्योतिष कैलकुलेटर – मूलांक, भाग्यांक और नामांक') && hiNum.includes('मूलांक (Psychic Number)'));
check('en अंक ज्योतिष कॉपी', enNum.includes('Numerology Calculator – Mulank, Bhagyank and Namank') && enNum.includes('Read my numbers'));
check('hg अंक ज्योतिष कॉपी', hgNum.includes('Numerology Calculator – Mulank, Bhagyank aur Namank') && hgNum.includes('Numerology dekhein'));
check('KP फ़ॉर्म (hi) — कुंडली + होररी 249', hiKp.includes('id="kp-form"') && hiKp.includes('id="kp-date"') && hiKp.includes('id="kp-time"') && hiKp.includes('id="kp-city"') && hiKp.includes('id="kph-form"') && hiKp.includes('id="kph-num"') && hiKp.includes('KP ज्योतिष कैलकुलेटर – कृष्णमूर्ति पद्धति से कुंडली') && hiKp.includes('KP होररी 249') && hiKp.includes('प्लैसिडस'));
check('en KP कॉपी', enKp.includes('KP Astrology Calculator – Krishnamurti Paddhati Birth Chart') && enKp.includes('Create KP chart') && enKp.includes('KP Horary 249') && enKp.includes('Placidus'));
check('hg KP कॉपी', hgKp.includes('KP Jyotish Calculator – Krishnamurti Paddhati se Kundli') && hgKp.includes('KP kundli banayein') && hgKp.includes('KP Horary 249'));
check('KP AI Chat फ़ॉर्म व कॉपी (hi/en/hg)', hiKpChat.includes('id="kpc-birth-form"') && hiKpChat.includes('id="kpc-horary-form"') && hiKpChat.includes('id="kpc-chat-form"') && hiKpChat.includes('data-api="/api/kp-chat"') && hiKpChat.includes('kp-chat-i18n.js') && enKpChat.includes('Ask KP AI') && hgKpChat.includes('Aaj aap kya jaanna chahte hain?') && hiKp.includes('href="/kp-chat/"') && enKp.includes('href="/en/kp-chat/"') && hgKp.includes('href="/hinglish/kp-chat/"'));
check('नए टूल पेज FAQPage + WebApplication JSON-LD', hiPanchang.includes('"FAQPage"') && hiPanchang.includes('"WebApplication"') && hiMilan.includes('"FAQPage"') && hiSS.includes('"FAQPage"') && hiNum.includes('"FAQPage"') && hiKp.includes('"FAQPage"') && hiKp.includes('"WebApplication"') && enKp.includes('"FAQPage"'));
check('नए टूल पेज hreflang (en पंचांग व KP)', enPanchang.includes(`hreflang="hi-Latn" href="${ORIGIN}/hinglish/panchang/"`) && enPanchang.includes(`rel="canonical" href="${ORIGIN}/en/panchang/"`) && enPanchang.includes(`hreflang="x-default" href="${ORIGIN}/panchang/"`) && enKp.includes(`hreflang="hi-Latn" href="${ORIGIN}/hinglish/kp/"`) && enKp.includes(`rel="canonical" href="${ORIGIN}/en/kp/"`) && enKp.includes(`hreflang="x-default" href="${ORIGIN}/kp/"`), ORIGIN);
check('होम नेव में नए टूल लिंक (hi)', ['/milan/', '/panchang/', '/sadesati/', '/numerology/', '/kp/'].every(p => home.includes(`href="${p}"`)));
check('होम पर लाइव KP आकाश कार्ड + KP AI बटन + KP चार्ट/दशा/गोचर', home.includes('id="live-kp-sky"') && home.includes('href="/kp-chat/"') && home.includes('kp-extra.js') && hiKp.includes('id="kp-chart-svg"') && hiKp.includes('id="kp-dasha"') && hiKp.includes('id="kp-transit"'));
check('en होम नेव/फुटर में /en/ लिंक', ['/en/milan/', '/en/panchang/', '/en/sadesati/', '/en/numerology/', '/en/kp/'].every(p => enHome.includes(`href="${p}"`)));
check('hinglish होम में /hinglish/ लिंक', ['/hinglish/milan/', '/hinglish/panchang/', '/hinglish/sadesati/', '/hinglish/numerology/', '/hinglish/kp/'].every(p => hgHome.includes(`href="${p}"`)));
check('होम टूल्स ग्रिड में पंचांग/मिलान/साढ़े साती/अंक ज्योतिष/KP कार्ड', ['आज का पंचांग', 'कुंडली मिलान', 'साढ़े साती कैलकुलेटर', 'अंक ज्योतिष', 'KP ज्योतिष'].every(t => home.includes(t)));
// होम अपग्रेड: इंटरैक्टिव राशि-चक्र, आज का पंचांग कार्ड, स्कोर/सार वाले राशि कार्ड, 6 टूल + 4 गाइड, मोबाइल डॉक, शेयर, OG इमेज
check('होम राशि-चक्र: 12 राशि लिंक (aria-label सहित)', (home.match(/class="wheel__cell wheel__cell--link"/g) || []).length === 12 && home.includes('<nav class="wheel" aria-label="अपनी राशि चुनें">') && home.includes('href="/rashifal/mesh/" aria-label="मेष राशिफल"') && home.includes('href="/rashifal/meen/" aria-label="मीन राशिफल"'));
check('en/hg राशि-चक्र लिंक प्रीफ़िक्स + स्थानीय नाम', enHome.includes('href="/en/rashifal/mesh/" aria-label="Aries Rashifal"') && enHome.includes('href="/en/rashifal/meen/" aria-label="Pisces Rashifal"') && hgHome.includes('href="/hinglish/rashifal/mesh/" aria-label="Mesh Rashifal"') && hgHome.includes('href="/hinglish/rashifal/meen/" aria-label="Meen Rashifal"'));
check('होम पंचांग कार्ड: तिथि/नक्षत्र/चन्द्र राशि/सूर्योदय/सूर्यास्त/राहु काल', home.includes('today-card__grid') && ['तिथि', 'नक्षत्र', 'चन्द्र राशि', 'सूर्योदय', 'सूर्यास्त', 'राहु काल'].every(x => home.includes(`<span>${x}</span>`)) && /<span>सूर्योदय<\/span><strong>\d\d:\d\d<\/strong>/.test(home) && /<span>राहु काल<\/span><strong>\d\d:\d\d – \d\d:\d\d<\/strong>/.test(home) && home.includes('href="/panchang/">पूरा पंचांग →</a>') && home.includes('today-card__note') && home.includes('समय दिल्ली के अनुसार'));
check('en/hg पंचांग कार्ड कॉपी', enHome.includes('<span>Sunrise</span>') && enHome.includes('<span>Rahu Kaal</span>') && enHome.includes('href="/en/panchang/">Full panchang →</a>') && hgHome.includes('<span>Rahu Kaal</span>') && hgHome.includes('href="/hinglish/panchang/">Poora Panchang →</a>'));
check('होम राशि कार्ड: 12 स्कोर बैज + आज का सार', (home.match(/class="badge rashi-card__score"/g) || []).length === 12 && (home.match(/class="rashi-card__line"/g) || []).length === 12 && /class="badge rashi-card__score">\d+%/.test(home));
check('en होम राशि कार्ड में Aries (Mesh (Aries) नहीं) + Hinglish नाम', enHome.includes('class="rashi-card__name">Aries<') && !enHome.includes('class="rashi-card__name">Mesh (Aries)<') && hgHome.includes('class="rashi-card__name">Mesh<'));
const toolCardCount = (home.match(/class="card card-link tool-card"/g) || []).length;
check('होम पर 6 टूल + 4 गाइड अलग-अलग सेक्शन में', toolCardCount === 10 && home.includes('grid--guides') && home.includes('समझने के लिए छोटी गाइड') && ['/kundli/', '/panchang/', '/milan/', '/sadesati/', '/numerology/', '/kp/', '/nakshatra/', '/ratna/', '/rudraksha/', '/puja/'].every(p => home.includes(`class="card card-link tool-card" href="${p}"`)));
const dockOf = s => (s.match(/<nav class="dock"[\s\S]*?<\/nav>/) || [''])[0];
const dockHome = dockOf(home), dockEn = dockOf(enHome), dockHg = dockOf(hgHome);
check('मोबाइल डॉक (hi): राशिफल / कुंडली (प्राइमरी) / पंचांग', (dockHome.match(/class="dock__item/g) || []).length === 3 && dockHome.includes('href="/rashifal/"') && dockHome.includes('href="/kundli/"') && dockHome.includes('href="/panchang/"') && dockHome.includes('dock__item--primary'));
check('मोबाइल डॉक en/hg प्रीफ़िक्स + सक्रिय आइटम aria-current', dockEn.includes('href="/en/rashifal/"') && dockEn.includes('href="/en/kundli/"') && dockEn.includes('href="/en/panchang/"') && dockHg.includes('href="/hinglish/rashifal/"') && dockHg.includes('href="/hinglish/panchang/"') && dockOf(readHTML('en/rashifal/mesh/index.html')).includes('aria-current="page"'));
const rashiHi = readHTML('rashifal/mesh/index.html');
check('राशिफल पेज पर WhatsApp शेयर + कॉपी लिंक', rashiHi.includes('https://wa.me/?text=') && rashiHi.includes(`data-copy-link="${ORIGIN}/rashifal/mesh/"`) && rashiHi.includes('data-copy-status') && rashiHi.includes('लिंक कॉपी करें'));
check('en/hg शेयर लिंक प्रीफ़िक्स सहित + हब शेयर बार', readHTML('en/rashifal/mesh/index.html').includes(`data-copy-link="${ORIGIN}/en/rashifal/mesh/"`) && readHTML('hinglish/rashifal/mesh/index.html').includes(`data-copy-link="${ORIGIN}/hinglish/rashifal/mesh/"`) && readHTML('rashifal/index.html').includes(`data-copy-link="${ORIGIN}/rashifal/"`));
const ogOk = rel => {
  const p = path.join(DIST, 'assets', rel);
  if (!fs.existsSync(p)) return false;
  const b = fs.readFileSync(p);
  return b.slice(1, 4).toString() === 'PNG' && b.readUInt32BE(16) === 1200 && b.readUInt32BE(20) === 630 && b.length > 50000;
};
check('OG/Twitter इमेज PNG 1200×630 (तीनों भाषाएँ) + मेटा टैग', ogOk('og-image.png') && ogOk('og-image-en.png') && ogOk('og-image-hinglish.png') && home.includes(`property="og:image" content="${ORIGIN}/assets/og-image.png"`) && home.includes('property="og:image:width" content="1200"') && home.includes('property="og:image:height" content="630"') && home.includes('property="og:image:alt"') && enHome.includes(`property="og:image" content="${ORIGIN}/assets/og-image-en.png"`) && enHome.includes(`name="twitter:image" content="${ORIGIN}/assets/og-image-en.png"`) && hgHome.includes(`property="og:image" content="${ORIGIN}/assets/og-image-hinglish.png"`) && readHTML('en/rashifal/mesh/index.html').includes(`property="og:image" content="${ORIGIN}/assets/og-image-en.png"`));
check('नेव टॉगल का स्थानीयकृत aria-label', home.includes('aria-label="मेन्यू खोलें या बंद करें"') && enHome.includes('aria-label="Open or close menu"') && hgHome.includes('aria-label="Menu kholein ya band karein"'));
check('sitemap में नए टूल URL (तीनों भाषाएँ)', ['/panchang/', '/en/panchang/', '/hinglish/panchang/', '/milan/', '/en/milan/', '/hinglish/milan/', '/sadesati/', '/en/sadesati/', '/hinglish/sadesati/', '/numerology/', '/en/numerology/', '/hinglish/numerology/', '/kp/', '/en/kp/', '/hinglish/kp/', '/kp-chat/', '/en/kp-chat/', '/hinglish/kp-chat/'].every(p => sitemap.includes(`${ORIGIN}${p}<`)), ORIGIN);
check('sitemap में 87+ URL (404 को छोड़कर 29×3)', (sitemap.match(/<loc>/g) || []).length >= 87, String((sitemap.match(/<loc>/g) || []).length));
const hdrFile = fs.readFileSync(path.join(DIST, '_headers'), 'utf8');
check('_headers: security हेडर + unversioned assets revalidate (immutable नहीं)', hdrFile.includes('X-Content-Type-Options: nosniff') && hdrFile.includes('Permissions-Policy') && hdrFile.includes('/assets/*') && hdrFile.includes('max-age=0, must-revalidate') && !hdrFile.includes('immutable'), hdrFile);
const robotsFile = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
check('robots.txt: assets खुले, Sitemap सही ओरिजिन', robotsFile.includes('Allow: /') && !robotsFile.includes('Disallow:') && robotsFile.includes(`Sitemap: ${ORIGIN}/sitemap.xml`), robotsFile);
// en पेजों के इंटरनल लिंक /en/ प्रीफ़िक्स सहित हों
const enBad = [];
for (const f of htmlFiles.filter(x => x.includes('/dist/en/') || x.includes('/dist/hinglish/'))) {
  const html = norm(fs.readFileSync(f, 'utf8')).replace(/<div class="lang-switch"[\s\S]*?<\/div>/, '');
  const refs = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map(m => m[1]);
  for (const r of refs) {
    if (r.startsWith('/en/') || r.startsWith('/hinglish/')) continue;
    if (r === '/en' || r === '/hinglish') continue;
    if (/\.(?:js|css|svg|json|woff2)$/.test(r) || r.startsWith('/assets/') || r === '/favicon.svg' || r === '/manifest.json') continue;
    enBad.push(path.relative(DIST, f) + ' → ' + r);
  }
}
check('en/hinglish पेजों में लिंक प्रीफ़िक्स सही', enBad.length === 0, enBad.slice(0, 6).join(' | '));


if (failed) { console.log(`\n✗ ${failed} टेस्ट विफल`); process.exit(1); }
console.log('\n✓ सभी टेस्ट पास');
