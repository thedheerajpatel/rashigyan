// बेसिक सैनिटी टेस्ट: गणना और बिल्ड आउटपुट जाँचें
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const A = require('../assets/js/astro.js');
const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');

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
check('75+ HTML पेज बने (3 भाषाएँ)', htmlFiles.length >= 75, String(htmlFiles.length));
for (const needed of ['index.html', 'rashifal/index.html', 'rashifal/mesh/index.html', 'rashifal/meen/index.html', 'kundli/index.html', 'nakshatra/index.html', 'ratna/index.html', 'rudraksha/index.html', 'puja/index.html', 'privacy-policy/index.html', 'about/index.html', 'terms/index.html', 'disclaimer/index.html', '404.html', 'sitemap.xml', 'robots.txt',
  'en/index.html', 'en/rashifal/mesh/index.html', 'en/kundli/index.html', 'en/about/index.html',
  'hinglish/index.html', 'hinglish/rashifal/meen/index.html', 'hinglish/kundli/index.html', 'hinglish/disclaimer/index.html']) {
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
check('en canonical /en/', enHome.includes('rel="canonical" href="https://rashigyan.in/en/"'));
check('hreflang alternates तीनों भाषाएँ (hi-Latn)', enHome.includes('hreflang="hi-Latn" href="https://rashigyan.in/hinglish/"') && enHome.includes('hreflang="x-default" href="https://rashigyan.in/"'));
const enRash = readHTML('en/rashifal/mesh/index.html');
check('en मेष राशिफल हेडिंग', enRash.includes('Aries Rashifal'));
check('en राशिफल में __RASHIFAL__ + English pool', enRash.includes('window.__RASHIFAL__') && enRash.includes('new beginnings'));
check('en राशिफल में pooled English overall', enRash.includes('"overall":["Today is favourable for new beginnings'));
const hgRash = readHTML('hinglish/rashifal/kark/index.html');
check('hinglish कर्क पेज', hgRash.includes('Kark Rashifal') && hgRash.includes('Kark rashi walon'));
check('hinglish राशिफल पूल', hgRash.includes('Aaj ka din nayi shuruaat'));
const enKundli = readHTML('en/kundli/index.html');
check('en कुंडली पेज्स स्क्रिप्ट्स', enKundli.includes('astro.js') && enKundli.includes('kundli-i18n.js') && enKundli.includes('kundli.js'));
check('en कुंडली फ़ॉर्म अंग्रेज़ी में', enKundli.includes('Birth day') && enKundli.includes('Calculate kundli'));
check('en पूजा पेज', readHTML('en/puja/index.html').includes('Navagraha Shanti Puja'));
check('hinglish रत्न पेज', readHTML('hinglish/ratna/index.html').includes('Manikya'));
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
