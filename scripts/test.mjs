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
check('644 HTML पेज बने (4 भाषाएँ: en + hg + hi + or)', htmlFiles.length === 644, String(htmlFiles.length));
for (const removed of ['en', 'mr', 'gu', 'bn']) {
  check(`हटाया गया फ़ोल्डर मौजूद नहीं: ${removed}/`, !fs.existsSync(path.join(DIST, removed)));
}
for (const needed of ['index.html', 'rashifal/index.html', 'rashifal/mesh/index.html', 'rashifal/meen/index.html', 'kundli/index.html', 'panchang/index.html', 'milan/index.html', 'numerology/index.html', 'sadesati/index.html', 'kp/index.html', 'kp-chat/index.html', 'privacy-policy/index.html', 'about/index.html', 'terms/index.html', 'disclaimer/index.html', '404.html', 'sitemap.xml', 'robots.txt', '_redirects',
  'hinglish/index.html', 'hinglish/rashifal/meen/index.html', 'hinglish/kundli/index.html', 'hinglish/panchang/index.html', 'hinglish/milan/index.html', 'hinglish/kp/index.html', 'hinglish/kp-chat/index.html', 'hinglish/disclaimer/index.html',
  'hi/index.html', 'hi/rashifal/meen/index.html', 'hi/kundli/index.html', 'hi/panchang/index.html', 'hi/milan/index.html', 'hi/kp/index.html', 'hi/kp-chat/index.html',
  'or/index.html', 'or/rashifal/meen/index.html', 'or/kundli/index.html', 'or/panchang/index.html', 'or/milan/index.html', 'or/kp/index.html', 'or/kp-chat/index.html']) {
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
check('sitemap में 48+ राशिफल URL (4 भाषाएँ)', (sitemap.match(/\/rashifal\/[a-z]+\//g) || []).length >= 48, String((sitemap.match(/\/rashifal\/[a-z]+\//g) || []).length));
// कोई टूटा इंटरनल लिंक न हो
const missing = new Set();
for (const f of htmlFiles) {
  const html = norm(fs.readFileSync(f, 'utf8')).replace(/<details class="lang-switch"[\s\S]*?<\/details>/, '').replace(/<dialog class="lang-modal"[\s\S]*?<\/dialog>/, '');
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

// चार भाषाओं की जाँच (English root /, Hinglish /hinglish/, Hindi /hi/, Odia /or/)
const enHome = home;
const hgHome = readHTML('hinglish/index.html');
const hiHome = readHTML('hi/index.html');
const orHome = readHTML('or/index.html');
check('en होम lang="en"', enHome.includes('<html lang="en">'));
check('hinglish होम lang="hi-Latn"', hgHome.includes('<html lang="hi-Latn">'));
check('hi होम lang="hi"', hiHome.includes('<html lang="hi">'));
check('or होम lang="or"', orHome.includes('<html lang="or">'));
check('en होम पर अंग्रेज़ी हेडिंग', enHome.includes('Accurate Astrology'));
check('hinglish होम पर Hinglish हेडिंग', hgHome.includes('Sahi Margdarshan'));
check('भाषा स्विचर लिंक होम पर (en / hg / hi / or)', enHome.includes('href="/" data-lang-switch="en"') && enHome.includes('href="/hinglish/" data-lang-switch="hg"') && enHome.includes('href="/hi/" data-lang-switch="hi"') && enHome.includes('href="/or/" data-lang-switch="or"'));
check('hg होम पर English भाषा स्विचर', hgHome.includes('href="/" data-lang-switch="en"'));
check('en canonical /', enHome.includes(`rel="canonical" href="${ORIGIN}/"`), ORIGIN);
check('hreflang alternates चारों भाषाएँ (en + hi-Latn + hi + or)', enHome.includes(`hreflang="hi-Latn" href="${ORIGIN}/hinglish/"`) && enHome.includes(`hreflang="hi" href="${ORIGIN}/hi/"`) && enHome.includes(`hreflang="or" href="${ORIGIN}/or/"`) && enHome.includes(`hreflang="en" href="${ORIGIN}/"`) && enHome.includes(`hreflang="x-default" href="${ORIGIN}/"`), ORIGIN);
const enRash = readHTML('rashifal/mesh/index.html');
check('en मेष राशिफल हेडिंग', enRash.includes('Aries Rashifal'));
check('en राशिफल में __RASHIFAL__ + real Gochar transits', enRash.includes('window.__RASHIFAL__') && enRash.includes('sidereal-gochar-v1') && enRash.includes('rashifal-transit.js'));
check('en राशिफल में कोई hash pool / pseudo-percentage नहीं', !enRash.includes('"pools":') && !enRash.includes('Today is favourable for new beginnings'));
const hgRash = readHTML('hinglish/rashifal/kark/index.html');
check('hinglish कर्क पेज', hgRash.includes('Kark Rashifal') && hgRash.includes('Kark rashi walon'));
check('hinglish राशिफल real Gochar', hgRash.includes('sidereal-gochar-v1') && hgRash.includes('Gochar me'));
const enKundli = readHTML('kundli/index.html');
check('en कुंडली पेज्स स्क्रिप्ट्स', enKundli.includes('astro.js') && enKundli.includes('kundli-i18n.js') && enKundli.includes('places.js') && enKundli.includes('kundli.js'));
check('en कुंडली फ़ॉर्म अंग्रेज़ी में', enKundli.includes('Birth day') && enKundli.includes('Calculate kundli'));
check('होम पर नकली विज्ञापन व Coming Soon कार्ड नहीं', !home.includes('<div class="ad-slot') && !home.includes('class="product-card--soon') && !readHTML('rashifal/mesh/index.html').includes('class="product-card--soon'));

// मुख्य टूल पेज: पंचांग / मिलान / KP / KP AI Chat
const enPanchang = readHTML('panchang/index.html');
const hgPanchang = readHTML('hinglish/panchang/index.html');
const enMilan = readHTML('milan/index.html');
const hgMilan = readHTML('hinglish/milan/index.html');
const enKp = readHTML('kp/index.html');
const hgKp = readHTML('hinglish/kp/index.html');
const enKpChat = readHTML('kp-chat/index.html');
const hgKpChat = readHTML('hinglish/kp-chat/index.html');
const toolScripts = [['astro.js', 'jyotish.js', 'kundli-i18n.js', 'tools-i18n.js', 'tools-common.js', 'places.js', 'kp-extra.js']];
for (const [name, html, own] of [['en panchang', enPanchang, 'panchang.js'], ['hg panchang', hgPanchang, 'panchang.js'], ['en milan', enMilan, 'milan.js'], ['hg milan', hgMilan, 'milan.js'], ['en kp', enKp, 'kp.js'], ['hg kp', hgKp, 'kp.js'], ['en kp-chat', enKpChat, 'kp-chat.js'], ['hg kp-chat', hgKpChat, 'kp-chat.js']]) {
  const all = [...toolScripts[0], own];
  const hasScript = (h, s) => new RegExp(`<script src="/assets/js/${s.replace('.', '\\.')}(?:\\?v=[a-f0-9]{8})?" defer></script>`).test(h);
  const idxScript = (h, s) => { const m = h.match(new RegExp(`<script src="/assets/js/${s.replace('.', '\\.')}(?:\\?v=[a-f0-9]{8})?" defer></script>`)); return m ? m.index : -1; };
  const missingJs = all.filter(s => !hasScript(html, s));
  check(`${name}: ज़रूरी स्क्रिप्ट्स`, missingJs.length === 0, missingJs.join(','));
  check(`${name}: site.js सबसे आख़िर में`, idxScript(html, 'site.js') > idxScript(html, own) && html.includes('application/ld+json') && html.includes('rel="canonical"'));
}
check('en पंचांग फ़ॉर्म व स्टैटिक आज का पंचांग', enPanchang.includes("Today's Panchang – Tithi, Nakshatra, Rahu Kaal") && enPanchang.includes('id="panchang-form"') && enPanchang.includes('id="pc-date"') && enPanchang.includes('id="pc-city"') && enPanchang.includes('View Panchang') && enPanchang.includes('Rahu Kaal') && !/\d\.\d{6}/.test(enPanchang));
check('स्टैटिक पंचांग पट्टी में आज का राहु काल HH:MM में', /<strong>Rahu Kaal:<\/strong> \d{2}:\d{2} – \d{2}:\d{2}/.test(enPanchang));
check('hg पंचांग कॉपी', hgPanchang.includes('Aaj ka Panchang – Tithi, Nakshatra, Rahu Kaal aur Choghadiya') && hgPanchang.includes('Panchang dekhein'));
check('en मिलान कॉपी', enMilan.includes('id="milan-form"') && enMilan.includes('id="ml-b-date"') && enMilan.includes('id="ml-g-time"') && enMilan.includes('Kundli Milan – 36 Guna Ashtakoot Match for Marriage') && enMilan.includes("Bride's (Girl's) details") && enMilan.includes('Check Guna Milan'));
check('hinglish मिलान कॉपी', hgMilan.includes('Kundli Milan – 36 Guna Ashtakoot se Shaadi Match') && hgMilan.includes('Guna Milan karein'));
check('en KP फ़ॉर्म — कुंडली + होररी 249', enKp.includes('id="kp-form"') && enKp.includes('id="kp-date"') && enKp.includes('id="kp-time"') && enKp.includes('id="kp-city"') && enKp.includes('id="kph-form"') && enKp.includes('id="kph-num"') && enKp.includes('Placidus'));
check('KP AI Chat फ़ॉर्म व 7-भाषा Reply ड्रॉपडाउन (en/hg)', enKpChat.includes('id="kpc-birth-form"') && enKpChat.includes('id="kpc-horary-form"') && enKpChat.includes('id="kpc-chat-form"') && enKpChat.includes('id="kpc-no-time"') && enKpChat.includes('id="kpc-mic"') && enKpChat.includes('id="kpc-reply-lang"') && ['en', 'hg', 'hi', 'or', 'mr', 'gu', 'bn'].every(c => enKpChat.includes(`value="${c}"`)) && enKpChat.includes('data-api="/api/kp-chat"') && enKpChat.includes('kp-chat-i18n.js') && enKpChat.includes('Ask Your Personal Astrologer') && enKpChat.includes('Personal AI Astrologer Chat') && hgKpChat.includes('at-head') && hgKpChat.includes('Online · Vedic · KP · Nadi · BNN') && enKp.includes('href="/kp-chat/"') && hgKp.includes('href="/hinglish/kp-chat/"'));
check('नए टूल पेज FAQPage + WebApplication JSON-LD', enPanchang.includes('"FAQPage"') && enPanchang.includes('"WebApplication"') && enMilan.includes('"FAQPage"') && enKp.includes('"FAQPage"') && enKp.includes('"WebApplication"') && hgKp.includes('"FAQPage"'));
check('नए टूल पेज hreflang (en पंचांग व KP)', enPanchang.includes(`hreflang="hi-Latn" href="${ORIGIN}/hinglish/panchang/"`) && enPanchang.includes(`rel="canonical" href="${ORIGIN}/panchang/"`) && enPanchang.includes(`hreflang="x-default" href="${ORIGIN}/panchang/"`) && enKp.includes(`hreflang="hi-Latn" href="${ORIGIN}/hinglish/kp/"`) && enKp.includes(`rel="canonical" href="${ORIGIN}/kp/"`) && enKp.includes(`hreflang="x-default" href="${ORIGIN}/kp/"`), ORIGIN);
check('होम पर लाइव KP आकाश कार्ड + KP AI बटन + KP चार्ट/दशा/गोचर/मल्टी-सिस्टम', enHome.includes('id="live-kp-sky"') && enHome.includes('href="/kp-chat/"') && enHome.includes('id="hq-no-time"') && enHome.includes('kp-extra.js') && enKp.includes('id="kp-chart-svg"') && enKp.includes('id="kp-dasha"') && enKp.includes('id="kp-transit"') && enKp.includes('id="kp-multi-system"') && enKp.includes('multi-system.js') && fs.existsSync(path.join(DIST, 'sw.js')));
check('en होम नेव/फुटर में रूट लिंक', ['/kp-chat/', '/kp/', '/kundli/', '/milan/', '/panchang/', '/rashifal/'].every(p => enHome.includes(`href="${p}"`)));
check('hinglish होम में /hinglish/ लिंक', ['/hinglish/kp-chat/', '/hinglish/kp/', '/hinglish/kundli/', '/hinglish/milan/', '/hinglish/panchang/', '/hinglish/rashifal/'].every(p => hgHome.includes(`href="${p}"`)));
check('होम टूल्स ग्रिड में मुख्य टूल कार्ड', ['AI Guru Chat', 'Numerology', 'Sade Sati', 'Vedic Kundli', 'Love', 'Panchang', 'Rashifal'].every(t => enHome.includes(t)));
// होम अपग्रेड: इंटरैक्टिव राशि-चक्र, आज का पंचांग कार्ड, स्कोर/सार वाले राशि कार्ड, 9 टूल कार्ड, शेयर, OG इमेज
check('होम राशि-चक्र: 12 राशि लिंक (compact grid)', (enHome.match(/class="card card-link rashi-card rashi-card--compact"/g) || []).length === 12 && enHome.includes('href="/rashifal/mesh/"') && enHome.includes('href="/rashifal/meen/"'));
check('hg राशि-चक्र लिंक प्रीफ़िक्स + स्थानीय नाम', hgHome.includes('href="/hinglish/rashifal/mesh/"') && hgHome.includes('class="rashi-card__name">Mesh<') && hgHome.includes('href="/hinglish/rashifal/meen/"') && hgHome.includes('class="rashi-card__name">Meen<'));
check('en/hg पंचांग कार्ड कॉपी', enHome.includes('today-card__grid') && enHome.includes('<span>Sunrise</span>') && enHome.includes('<span>Rahu Kaal</span>') && /<span>Sunrise<\/span><strong>\d\d:\d\d<\/strong>/.test(enHome) && /<span>Rahu Kaal<\/span><strong>\d\d:\d\d – \d\d:\d\d<\/strong>/.test(enHome) && enHome.includes('href="/panchang/">Full panchang →</a>') && hgHome.includes('<span>Rahu Kaal</span>') && hgHome.includes('href="/hinglish/panchang/">Poora Panchang →</a>'));
check('होम राशि कार्ड: 12 असली Gochar बैज (कोई नकली % नहीं) + आज का सार', (enHome.match(/class="badge rashi-card__score"/g) || []).length === 12 && (enHome.match(/class="rashi-card__line"/g) || []).length === 12 && /class="badge rashi-card__score">\d+\/9 Gochar/.test(enHome) && !/class="badge rashi-card__score">\d+%/.test(enHome));
check('en होम राशि कार्ड में Aries (Mesh (Aries) नहीं) + Hinglish नाम', enHome.includes('class="rashi-card__name">Aries<') && !enHome.includes('class="rashi-card__name">Mesh (Aries)<') && hgHome.includes('class="rashi-card__name">Mesh<'));
const toolCardCount = (enHome.match(/class="card card-link tool-card"/g) || []).length;
check('होम पर 9 सममित टूल कार्ड (कोई फालतू गाइड/शॉप क्लटर नहीं)', toolCardCount === 9 && !enHome.includes('class="grid grid--guides"') && ['/kp-chat/', '/kp/', '/kundli/', '/milan/', '/numerology/', '/sadesati/', '/panchang/', '/rashifal/'].every(p => enHome.includes(`class="card card-link tool-card" href="${p}"`)));
check('मोबाइल डॉक हटाया गया व भाषा चयन मोडल मौजूद (बिना blocking redirect)', !enHome.includes('<nav class="dock"') && enHome.includes('id="dag-lang-modal"') && !enHome.includes('location.replace('));
check('राशिफल पेज पर WhatsApp शेयर + कॉपी लिंक', enRash.includes('https://wa.me/?text=') && enRash.includes(`data-copy-link="${ORIGIN}/rashifal/mesh/"`) && enRash.includes('data-copy-status'));
check('hg शेयर लिंक प्रीफ़िक्स सहित + हब शेयर बार', readHTML('hinglish/rashifal/mesh/index.html').includes(`data-copy-link="${ORIGIN}/hinglish/rashifal/mesh/"`) && readHTML('rashifal/index.html').includes(`data-copy-link="${ORIGIN}/rashifal/"`));
const ogOk = rel => {
  const p = path.join(DIST, 'assets', rel);
  if (!fs.existsSync(p)) return false;
  const b = fs.readFileSync(p);
  return b.slice(1, 4).toString() === 'PNG' && b.readUInt32BE(16) === 1200 && b.readUInt32BE(20) === 630 && b.length > 50000;
};
check('OG/Twitter इमेज PNG 1200×630 (en/hg) + मेटा टैग', ogOk('og-image-en.png') && ogOk('og-image-hinglish.png') && enHome.includes(`property="og:image" content="${ORIGIN}/assets/og-image-en.png"`) && enHome.includes('property="og:image:width" content="1200"') && enHome.includes('property="og:image:height" content="630"') && enHome.includes('property="og:image:alt"') && enHome.includes(`name="twitter:image" content="${ORIGIN}/assets/og-image-en.png"`) && hgHome.includes(`property="og:image" content="${ORIGIN}/assets/og-image-hinglish.png"`));
check('नेव टॉगल का स्थानीयकृत aria-label', enHome.includes('aria-label="Open or close menu"') && hgHome.includes('aria-label="Menu kholein ya band karein"'));
check('sitemap में मुख्य टूल URL (चारों भाषाएँ, कोई /en/ नहीं)', ['/panchang/', '/hinglish/panchang/', '/hi/panchang/', '/or/panchang/', '/milan/', '/hinglish/milan/', '/numerology/', '/hinglish/numerology/', '/sadesati/', '/hinglish/sadesati/', '/kp/', '/hinglish/kp/', '/kp-chat/', '/hinglish/kp-chat/', '/hi/kp-chat/', '/or/kp-chat/'].every(p => sitemap.includes(`${ORIGIN}${p}<`)) && !sitemap.includes(`${ORIGIN}/en/`), ORIGIN);
check('sitemap में 640 URL (404 को छोड़कर 160×4)', (sitemap.match(/<loc>/g) || []).length === 640, String((sitemap.match(/<loc>/g) || []).length));
const redirectsFile = fs.readFileSync(path.join(DIST, '_redirects'), 'utf8');
check('_redirects: legacy /en व mr/gu/bn 301 रीडायरेक्ट नियम (or अब पूर्ण साइट)', ['/en / 301', '/en/* /:splat 301', '/mr /kp-chat/?replyLang=mr 301', '/gu /kp-chat/?replyLang=gu 301', '/bn /kp-chat/?replyLang=bn 301'].every(r => redirectsFile.includes(r)) && !redirectsFile.includes('/or /kp-chat/'), redirectsFile);
const hdrFile = fs.readFileSync(path.join(DIST, '_headers'), 'utf8');
check('_headers: security हेडर + hashed fonts immutable + JS/CSS SWR cache', hdrFile.includes('X-Content-Type-Options: nosniff') && hdrFile.includes('Permissions-Policy') && hdrFile.includes('/assets/fonts/*') && hdrFile.includes('max-age=31536000, immutable') && hdrFile.includes('/assets/js/*') && hdrFile.includes('stale-while-revalidate=86400'), hdrFile);
const robotsFile = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
check('robots.txt: assets खुले, Sitemap सही ओरिजिन', robotsFile.includes('Allow: /') && !robotsFile.includes('Disallow:') && robotsFile.includes(`Sitemap: ${ORIGIN}/sitemap.xml`), robotsFile);
// hinglish / hi / or पेजों के इंटरनल लिंक सही प्रीफ़िक्स सहित हों
for (const pref of ['hinglish', 'hi', 'or']) {
  const prefBad = [];
  for (const f of htmlFiles.filter(x => x.includes(`/dist/${pref}/`))) {
    const html = norm(fs.readFileSync(f, 'utf8')).replace(/<details class="lang-switch"[\s\S]*?<\/details>/, '').replace(/<dialog class="lang-modal"[\s\S]*?<\/dialog>/, '');
    const refs = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map(m => m[1]);
    for (const r of refs) {
      if (r.startsWith(`/${pref}/`) || r === `/${pref}`) continue;
      if (/\.(?:js|css|svg|json|woff2)$/.test(r) || r.startsWith('/assets/') || r === '/favicon.svg' || r === '/manifest.json') continue;
      prefBad.push(path.relative(DIST, f) + ' → ' + r);
    }
  }
  check(`${pref} पेजों में लिंक प्रीफ़िक्स सही`, prefBad.length === 0, prefBad.slice(0, 6).join(' | '));
}


if (failed) { console.log(`\n✗ ${failed} टेस्ट विफल`); process.exit(1); }
console.log('\n✓ सभी टेस्ट पास');
