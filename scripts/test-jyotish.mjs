// ज्योतिष इंजन (पंचांग, अष्टकूट मिलान, साढ़े साती, अंक ज्योतिष) + चारों क्लाइंट पेजों की जाँच
// कोई ब्राउज़र/डिपेंडेंसी नहीं – सिर्फ़ Node।
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const A = require(path.join(ROOT, 'assets/js/astro.js'));
const J = require(path.join(ROOT, 'assets/js/jyotish.js'));

let failed = 0;
function check(name, ok, extra = '') {
  console.log(`  ${ok ? '✓' : '✗'} ${name}${extra && !ok ? ' – ' + extra : ''}`);
  if (!ok) failed++;
}
const ymd = d => d.toISOString().slice(0, 10);
const DELHI = { lat: 28.6139, lon: 77.209 };

/* ================= 1. इंजन ================= */
console.log('पंचांग इंजन:');
{
  const p = J.panchang({ year: 2026, month: 12, day: 18, tzOffset: 5.5, ...DELHI });
  check('2026-12-18 दिल्ली सूर्योदय 07:14', p.sunrise === '07:14', p.sunrise);
  check('2026-12-18 दिल्ली सूर्यास्त 17:48', p.sunset === '17:48', p.sunset);
  check('शुक्रवार (weekday 5)', p.weekday === 5, String(p.weekday));
  check('शुक्ल नवमी तिथि', p.tithi.index === 8 && p.tithi.paksha === 0 && p.tithi.nameIdx === 8 && p.tithi.number === 9, JSON.stringify(p.tithi));
  check('नवमी समाप्ति 23:16', p.tithi.endLabel === '23:16' && p.tithi.endNext === false, JSON.stringify(p.tithi));
  check('उत्तरा भाद्रपद नक्षत्र चरण 3 (सूची 25)', p.nakshatra.index === 25 && p.nakshatra.pada === 3, JSON.stringify(p.nakshatra));
  check('नक्षत्र समाप्ति 16:11', p.nakshatra.endLabel === '16:11', p.nakshatra.endLabel);
  check('व्यतीपात योग (16)', p.yoga.index === 16 && p.yoga.key === 'Vyatipata', JSON.stringify(p.yoga));
  check('बालव करण', p.karana.nameIdx === 2 && p.karana.key === 'Balava', JSON.stringify(p.karana));
  check('चन्द्र राशि मीन (11), सूर्य राशि धनु (8)', p.moonRashi === 11 && p.sunRashi === 8, `${p.moonRashi}/${p.sunRashi}`);
  check('राहु काल 4थे भाग में (शुक्रवार ~11:12–12:31)', /^1[01]:\d\d$/.test(p.rahu.startLabel) && /^12:\d\d$/.test(p.rahu.endLabel), `${p.rahu.startLabel}–${p.rahu.endLabel}`);
  check('अभिजित मुहूर्त लेबल', /^\d\d:\d\d$/.test(p.abhijit.startLabel) && /^\d\d:\d\d$/.test(p.abhijit.endLabel), JSON.stringify(p.abhijit));
  check('चौघड़िया 8 खंड, पहला 07:14 से, आख़िरी 17:48 तक', p.choghadiya.length === 8 && p.choghadiya[0].start === '07:14' && p.choghadiya[7].end === '17:48', `${p.choghadiya[0].start}–${p.choghadiya[7].end}`);
  const goodKeys = new Set(['Labh', 'Amrit', 'Shubh']);
  check('चौघड़िया good फ़्लैग सही', p.choghadiya.every(c => c.good === goodKeys.has(c.key)), p.choghadiya.map(c => c.key + ':' + c.good).join(','));
  check('चौघड़िया क्रम शुक्रवार: चल से शुरू', p.choghadiya[0].key === 'Chal' && p.choghadiya[1].key === 'Labh', p.choghadiya.map(c => c.key).join(' '));
}
{
  const p = J.panchang({ year: 2024, month: 1, day: 25, tzOffset: 5.5, ...DELHI });
  check('2024-01-25 पूर्णिमा (nameIdx 14) समाप्ति 23:26', p.tithi.index === 14 && p.tithi.nameIdx === 14 && p.tithi.endLabel === '23:26', JSON.stringify(p.tithi));
  check('2024-01-25 पुष्य (6) चरण 4', p.nakshatra.index === 6 && p.nakshatra.pada === 4, JSON.stringify(p.nakshatra));
  check('2024-01-25 विष्कुम्भ योग, विष्टि करण', p.yoga.index === 0 && p.yoga.key === 'Vishkambha' && p.karana.nameIdx === 7 && p.karana.key === 'Vishti', JSON.stringify([p.yoga, p.karana]));
}

console.log('\nअष्टकूट मिलान इंजन:');
{
  const boy = A.compute({ year: 1994, month: 6, day: 12, hour: 6, minute: 30, tzOffset: 5.5, ...DELHI });
  const girl = A.compute({ year: 1996, month: 8, day: 25, hour: 11, minute: 15, tzOffset: 5.5, lat: 19.076, lon: 72.8777 });
  const r = J.ashtakoot(boy, girl);
  check('नमूना जोड़ी कुल 26 गुण, verdict good', r.total === 26 && r.verdict === 'good', `${r.total} ${r.verdict}`);
  check('प्रतिशत 72, max 36', r.percent === 72 && r.max === 36, `${r.percent}`);
  check('8 कूट सही क्रम में', r.kootas.map(k => k.key).join(',') === 'varna,vashya,tara,yoni,maitri,gana,bhakoot,nadi', r.kootas.map(k => k.key).join(','));
  check('कूट अधिकतम का जोड़ 36', r.kootas.reduce((s, k) => s + k.max, 0) === 36);
  check('हर कूट 0 ≤ अंक ≤ अधिकतम व आधे-अंक मान्य', r.kootas.every(k => k.points >= 0 && k.points <= k.max && Number.isInteger(k.points * 2)), r.kootas.map(k => k.points + '/' + k.max).join(' '));
  check('कूट अंकों का जोड़ = कुल', r.kootas.reduce((s, k) => s + k.points, 0) === r.total);
  const k = Object.fromEntries(r.kootas.map(x => [x.key, x]));
  check('गण 6, भकूट 7, नाड़ी 8 (नमूने में)', k.gana.points === 6 && k.bhakoot.points === 7 && k.nadi.points === 8, `${k.gana.points}/${k.bhakoot.points}/${k.nadi.points}`);
  check('तारा दोनों दिशाओं की गिनती 1–9', [k.tara.boy, k.tara.girl].every(v => Number.isInteger(v) && v >= 1 && v <= 9), JSON.stringify(k.tara));
  check('वर्ण/वश्य/गण/नाड़ी पक्ष मान्य', k.varna.boy && k.varna.girl && k.vashya.boy && k.vashya.girl && k.gana.boy && k.nadi.girl, '');
  // समान चन्द्र राशि → नाड़ी दोष की संभावना; अलग-अलग कृत्रिम चन्द्र से श्रेणी सीमाएँ
  const mk = (nak, rashi) => ({ moonLon: rashi * 30 + (nak * (360 / 27) - rashi * 30 + 360) % 30, moonRashi: rashi, moonNakshatra: nak });
  const same = J.ashtakoot(mk(0, 0), mk(0, 0));
  check('समान नक्षत्र/राशि → नाड़ी 0 व भकूट 7 (कोई भकूट दोष नहीं)', same.kootas.find(x => x.key === 'nadi').points === 0 && same.kootas.find(x => x.key === 'bhakoot').points === 7, `${same.total}`);
  const dust = J.ashtakoot(mk(0, 0), mk(10, 11)); // 12वीं राशि → 2-12 भकूट दोष
  const dk = dust.kootas.find(x => x.key === 'bhakoot');
  check('2/12 स्थिति → भकूट दोष व 0 अंक', dk.points === 0 && dk.dosha === '2-12', JSON.stringify(dk));
}

console.log('\nसाढ़े साती व शनि गोचर इंजन:');
{
  const nowJd = A.toJulian(new Date(2026, 11, 18, 12, 0));
  const s = J.sadeSati(0, nowJd);
  const sat = A.planetSidereal('saturn', nowJd);
  check('मेष चन्द्र राशि, 2026-12-18: शनि मीन (11), उदय चरण', s.saturnRashi === 11 && s.phase === 'rising' && s.rel === 12, JSON.stringify(s));
  check('saturnLon = planetSidereal("saturn")', Math.abs(s.saturnLon - sat) < 1e-9);
  const tl2 = J.saturnIngresses(2025, 2033);
  const e1 = tl2.find(e => ymd(e.date) === '2025-03-29');
  const e2 = tl2.find(e => ymd(e.date) === '2027-06-03');
  check('शनि मीन प्रवेश 2025-03-29', !!e1 && e1.rashi === 11, e1 ? e1.rashi : '—');
  check('शनि मेष प्रवेश 2027-06-03', !!e2 && e2.rashi === 0, e2 ? e2.rashi : '—');
  check('गोचर सूची समय-क्रम में व राशि बदलती है', tl2.length >= 6 && tl2.every((e, i) => i === 0 || e.jd > tl2[i - 1].jd) && tl2.every((e, i) => i === 0 || e.rashi !== tl2[i - 1].rashi));

  const tl = J.saturnIngresses(1985, 2070);
  const plan = J.sadeSatiPlan(0, tl);
  const ss = plan.sadeSati.find(p => p.start.getUTCFullYear() === 2025);
  check('मेष साढ़े साती 2025-03-29 → 2032-05-30', !!ss && ymd(ss.start) === '2025-03-29' && ymd(ss.end) === '2032-05-30', ss ? `${ymd(ss.start)}→${ymd(ss.end)}` : '—');
  check('शिखर 2027-06-03, अस्त 2029-08-08', !!ss && ymd(ss.peakStart) === '2027-06-03' && !!ss.settingStart && ymd(ss.settingStart) === '2029-08-08', ss ? `${ss.peakStart && ymd(ss.peakStart)} / ${ss.settingStart && ymd(ss.settingStart)}` : '—');
  check('साढ़े साती अवधि ~7.2–8 वर्ष', plan.sadeSati.every(p => { const y = (p.endJd - p.startJd) / 365.2425; return y > 7 && y < 8.2; }), plan.sadeSati.map(p => ((p.endJd - p.startJd) / 365.2425).toFixed(2)).join(','));
  check('ढैया अवधियाँ मौजूद, चरण dhaiya1/dhaiya2', plan.dhaiyas.length >= 3 && plan.dhaiyas.every(p => p.phase === 'dhaiya1' || p.phase === 'dhaiya2'));
  check('ढैया अवधि ~2–3.5 वर्ष', plan.dhaiyas.every(p => { const y = (p.endJd - p.startJd) / 365.2425; return y > 2 && y < 3.5; }), plan.dhaiyas.map(p => ((p.endJd - p.startJd) / 365.2425).toFixed(2)).join(','));
  // मौजूदा समय (2026-12) में मेष के लिए सक्रिय साढ़े साती उदय चरण
  const cur = J.sadeSati(0, nowJd);
  check('वर्तमान स्थिति rising', cur.phase === 'rising');
}

console.log('\nअंक ज्योतिष इंजन:');
{
  check('digitalRoot: 0→0, 9→9, 18→9, 27→9, 10→1, 2012→5', J.digitalRoot(0) === 0 && J.digitalRoot(9) === 9 && J.digitalRoot(18) === 9 && J.digitalRoot(27) === 9 && J.digitalRoot(10) === 1 && J.digitalRoot(2012) === 5);
  const n = J.numerology({ name: 'DHEERAJ', year: 1994, month: 6, day: 12 });
  check('DHEERAJ 1994-06-12: मूलांक 3, भाग्यांक 5', n.mulank === 3 && n.bhagyank === 5, `${n.mulank}/${n.bhagyank}`);
  check('नामांक 6 (nameSum 33)', n.namank === 6 && n.nameSum === 33, `${n.namank}/${n.nameSum}`);
  check('अंक गिनती: 1×2, 2×1, 6×1, 9×2, 4×1', JSON.stringify(n.counts) === '[0,2,1,0,1,0,1,0,0,2]', JSON.stringify(n.counts));
  const n2 = J.numerology({ name: ' राहुल 123 ', year: 2000, month: 1, day: 1 });
  check('बिना लैटिन अक्षर → नामांक null, nameSum 0', n2.namank === null && n2.nameSum === 0, `${n2.namank}/${n2.nameSum}`);
  check('2000-01-01: मूलांक 1, भाग्यांक 4', n2.mulank === 1 && n2.bhagyank === 4, `${n2.mulank}/${n2.bhagyank}`);
}

/* ================= 2. क्लाइंट पेज DOM-शिम ================= */
const jsDir = path.join(ROOT, 'assets/js');
const src = f => fs.readFileSync(path.join(jsDir, f), 'utf8');
const SRC = {
  kundliI18n: src('kundli-i18n.js'),
  toolsI18n: src('tools-i18n.js'),
  jyotish: src('jyotish.js'),
  common: src('tools-common.js'),
  panchang: src('panchang.js'),
  milan: src('milan.js'),
  sadesati: src('sadesati.js'),
  numerology: src('numerology.js')
};
// tools-i18n.js को एक बार चलाकर अपेक्षित संदेश निकालें
const i18nBox = { window: {} };
new Function('window', SRC.toolsI18n + '\n' + SRC.kundliI18n)(i18nBox.window);
const TI = i18nBox.window.TOOLS_I18N, KI = i18nBox.window.KUNDLI_I18N, ND = i18nBox.window.NUM_DATA;

const LANGS = [
  { lang: 'hi', prefix: '' },
  { lang: 'en', prefix: '/en' },
  { lang: 'hg', prefix: '/hinglish' }
];
const BASES = ['', '/rashigyan'];

function mkEl(id, extra) {
  return Object.assign({
    id, innerHTML: '', textContent: '', hidden: false, value: '',
    _handlers: {}, _scrolled: 0,
    addEventListener(type, fn) { this._handlers[type] = fn; },
    scrollIntoView() { this._scrolled++; }
  }, extra || {});
}

function runClient({ lang, pathname, search = '', pageScript, els, redirect = '' }) {
  const historyUrls = [];
  const alerts = [];
  const win = { Astro: A };
  const doc = {
    body: { getAttribute: k => (k === 'data-lang' ? lang : null) },
    getElementById: id => els[id] || null,
    createElement: () => ({ style: {}, setAttribute() {}, select() {} }),
    execCommand: () => false
  };
  const loc = { pathname, search, origin: 'https://rashigyan.in' };
  const hist = { replaceState: (s, t, u) => historyUrls.push(u) };
  const nav = { clipboard: { writeText: () => Promise.resolve() } };
  const code = [SRC.kundliI18n, SRC.toolsI18n, SRC.jyotish, SRC.common, pageScript].join('\n;\n');
  new Function('window', 'self', 'document', 'location', 'alert', 'history', 'navigator', 'setTimeout', 'module', 'exports', code)(
    win, win, doc, loc, m => alerts.push(String(m)), hist, nav, setTimeout, undefined, undefined
  );
  return { win, els, historyUrls, alerts };
}
const noUndef = s => !/undefined|NaN|\{[a-zA-Z]+\}/.test(s);
const isHidden = r => r.hidden === false;

for (const { lang, prefix } of LANGS) {
  for (const base of BASES) {
    const urlBase = `https://rashigyan.in${base}${prefix}`;
    const tag = `[${lang}${base ? ' · /rashigyan' : ''}]`;

    /* ---- पंचांग ---- */
    console.log(`\nपंचांग पेज ${tag}`);
    {
      const els = {
        'panchang-form': mkEl('panchang-form'),
        'pc-date': mkEl('pc-date'), 'pc-city': mkEl('pc-city'),
        'panchang-result': mkEl('panchang-result', { hidden: true }),
        'pc-stats': mkEl('pc-stats'), 'pc-core': mkEl('pc-core'),
        'pc-kaal': mkEl('pc-kaal'), 'pc-choghadiya': mkEl('pc-choghadiya'),
        'pc-share': mkEl('pc-share'), 'pc-copied': mkEl('pc-copied')
      };
      const { historyUrls, alerts, win } = runClient({ lang, pathname: `${base}${prefix}/panchang/`, search: '?date=2026-12-18&city=Delhi', pageScript: SRC.panchang, els });
      const P = TI[lang].panchang, K = KI[lang];
      check('कोई alert नहीं', alerts.length === 0, alerts.join(' | '));
      check('परिणाम दिखा व तारीख़ URL से', isHidden(els['panchang-result']) && els['pc-date'].value === '2026-12-18', els['pc-date'].value);
      const stats = els['pc-stats'].innerHTML, core = els['pc-core'].innerHTML, kaal = els['pc-kaal'].innerHTML, chog = els['pc-choghadiya'].innerHTML;
      check('सार में 5 stat, 07:14 व 17:48', (stats.match(/class="stat"/g) || []).length === 5 && stats.includes('07:14') && stats.includes('17:48'));
      check('सार में चुनी भाषा के लेबल', stats.includes(P.sunrise) && stats.includes(P.sunRashi) && stats.includes(K.rashis[11]) && stats.includes(K.rashis[8]), stats.slice(0, 120));
      check('मुख्य तालिका 4 पंक्तियाँ (तिथि/नक्षत्र/योग/करण)', (core.match(/<tr>/g) || []).length === 4, String((core.match(/<tr>/g) || []).length));
      check('तिथि नवमी व नक्षत्र उत्तरा भाद्रपद स्थानीय नाम में', core.includes(K.nakshatras[25]) && core.includes('23:16') && core.includes('16:11'), core.slice(0, 160));
      check('राहु/यम/गुलिक/अभिजित 4 पंक्तियाँ, अभिजित gold', (kaal.match(/class="time-row[ "]/g) || []).length === 4 && (kaal.match(/time-row--gold/g) || []).length === 1, String((kaal.match(/class="time-row[ "]/g) || []).length));
      check('काल खंड HH:MM में (दशमलव घंटे नहीं), राहु 11:12–12:31', (kaal.match(/\d{2}:\d{2} – \d{2}:\d{2}/g) || []).length === 4 && kaal.includes('11:12 – 12:31') && !/\d\.\d{6}/.test(kaal));
      check('चौघड़िया 8 कार्ड, 3 शुभ 5 अशुभ', (chog.match(/class="chog /g) || []).length === 8 && (chog.match(/chog--good/g) || []).length === 3 && (chog.match(/chog--bad/g) || []).length === 5, `${(chog.match(/chog--good/g) || []).length}/${(chog.match(/chog--bad/g) || []).length}`);
      check('चौघड़िया नाम स्थानीय भाषा में', chog.includes(TI[lang].chog.Amrit) && chog.includes(TI[lang].chog.Kaal));
      check('कोई undefined/NaN नहीं', noUndef(stats + core + kaal + chog));
      check('URL अपडेट (date+city, प्रीफ़िक्स सही)', historyUrls[0] === `${urlBase}/panchang/?date=2026-12-18&city=Delhi`, historyUrls[0]);
      // सबमिट → दोबारा गणना
      els['pc-city'].value = 'Mumbai';
      els['panchang-form']._handlers.submit({ preventDefault() {} });
      check('सबमिट पर नई गणना (मुंबई) व scroll', historyUrls[historyUrls.length - 1] === `${urlBase}/panchang/?date=2026-12-18&city=Mumbai` && els['panchang-result']._scrolled >= 1, historyUrls[historyUrls.length - 1]);
    }

    /* ---- कुंडली मिलान ---- */
    console.log(`\nमिलान पेज ${tag}`);
    {
      const els = {
        'milan-form': mkEl('milan-form'),
        'milan-result': mkEl('milan-result', { hidden: true }),
        'ml-score': mkEl('ml-score'), 'ml-kootas': mkEl('ml-kootas'), 'ml-mangal': mkEl('ml-mangal'), 'ml-notes': mkEl('ml-notes'),
        'ml-share': mkEl('ml-share'), 'ml-reset': mkEl('ml-reset'), 'ml-copied': mkEl('ml-copied')
      };
      const cityB = lang === 'hi' ? 'दिल्ली' : 'Delhi', cityG = lang === 'hi' ? 'मुंबई' : 'Mumbai';
      Object.assign(els, {
        'ml-b-date': mkEl('ml-b-date', { value: '1994-06-12' }), 'ml-b-time': mkEl('ml-b-time', { value: '06:30' }),
        'ml-b-city': mkEl('ml-b-city', { value: cityB }), 'ml-b-name': mkEl('ml-b-name', { value: 'Rahul' }),
        'ml-g-date': mkEl('ml-g-date', { value: '1996-08-25' }), 'ml-g-time': mkEl('ml-g-time', { value: '11:15' }),
        'ml-g-city': mkEl('ml-g-city', { value: cityG }), 'ml-g-name': mkEl('ml-g-name', { value: 'Priya' })
      });
      const { historyUrls, alerts } = runClient({ lang, pathname: `${base}${prefix}/milan/`, pageScript: SRC.milan, els });
      const M = TI[lang].milan;
      check('शुरू में परिणाम छिपा व कोई auto-run नहीं', els['milan-result'].hidden === true && historyUrls.length === 0);
      els['milan-form']._handlers.submit({ preventDefault() {} });
      const score = els['ml-score'].innerHTML, kootas = els['ml-kootas'].innerHTML, mangal = els['ml-mangal'].innerHTML, notes = els['ml-notes'].innerHTML;
      check('कोई alert नहीं, परिणाम दिखा', alerts.length === 0 && isHidden(els['milan-result']), alerts.join(' | '));
      check('स्कोर 26 / 36, ring--good', score.includes('<strong>26</strong>') && score.includes('ring--good') && score.includes(M.outOf), score.slice(0, 160));
      check('स्कोर हीरो में verdict व दोनों नाम', score.includes(M.verdicts.good) && score.includes('Rahul') && score.includes('Priya'));
      check('8 कूट कार्ड, नाम व अंक', (kootas.match(/class="koota"/g) || []).length === 8 && kootas.includes(TI[lang].kootaNames.nadi) && kootas.includes('8 / 8') && kootas.includes('0.5 / 5') && kootas.includes('6 / 6'), String((kootas.match(/class="koota"/g) || []).length));
      check('कूट अर्थ स्थानीय भाषा में', kootas.includes(TI[lang].kootaMeaning.nadi.slice(0, 12)));
      check('मंगल दोष 2 कार्ड (हाँ/नहीं)', (mangal.match(/mangal-card /g) || []).length === 2 && (mangal.match(/is-yes|is-no/g) || []).length === 2);
      check('नोट्स सूची या "कोई दोष नहीं"', notes.includes('notes-list') || notes.includes(M.noDosha), notes.slice(0, 100));
      check('कोई undefined/NaN नहीं', noUndef(score + kootas + mangal + notes), ((score + kootas + mangal + notes).match(/undefined|NaN|\{[a-zA-Z]+\}/g) || []).slice(0, 6).join(','));
      check('URL में दोनों विवरण, प्रीफ़िक्स सही', historyUrls[0].startsWith(`${urlBase}/milan/?bd=1994-06-12&bt=06%3A30&bc=`) && historyUrls[0].includes('&gd=1996-08-25&gt=11%3A15&gc=') && historyUrls[0].includes('&bn=Rahul') && historyUrls[0].includes('&gn=Priya'), historyUrls[0]);
      // रीसेट
      els['ml-reset']._handlers.click();
      check('रीसेट → परिणाम छिपा, URL साफ़', els['milan-result'].hidden === true && historyUrls[historyUrls.length - 1] === `${urlBase}/milan/`, historyUrls[historyUrls.length - 1]);
      // खाली सबमिट → localized alert
      els['ml-b-date'].value = '';
      els['milan-form']._handlers.submit({ preventDefault() {} });
      check('अधूरी तिथि → localized alert, परिणाम नहीं', alerts.length === 1 && alerts[0] === M.alertDate && els['milan-result'].hidden === true, alerts[0]);
    }

    /* ---- साढ़े साती ---- */
    console.log(`\nसाढ़े साती पेज ${tag}`);
    {
      const els = {
        'ss-form': mkEl('ss-form'), 'ss-rashi': mkEl('ss-rashi', { value: '' }),
        'ss-result': mkEl('ss-result', { hidden: true }), 'ss-status': mkEl('ss-status'),
        'ss-ss-list': mkEl('ss-ss-list'), 'ss-dhaiya-list': mkEl('ss-dhaiya-list'),
        'ss-share': mkEl('ss-share'), 'ss-copied': mkEl('ss-copied')
      };
      const { historyUrls, alerts } = runClient({ lang, pathname: `${base}${prefix}/sadesati/`, pageScript: SRC.sadesati, els });
      const S = TI[lang].sadesati, K = KI[lang];
      check('शुरू में परिणाम छिपा', els['ss-result'].hidden === true);
      els['ss-form']._handlers.submit({ preventDefault() {} });
      check('बिना राशि सबमिट → localized alert', alerts.length === 1 && alerts[0] === S.alertSelect && els['ss-result'].hidden === true, alerts[0]);
      els['ss-rashi'].value = 'mesh';
      els['ss-form']._handlers.submit({ preventDefault() {} });
      const status = els['ss-status'].innerHTML, ssList = els['ss-ss-list'].innerHTML, dhList = els['ss-dhaiya-list'].innerHTML;
      check('परिणाम दिखा, URL ?rashi=mesh', isHidden(els['ss-result']) && historyUrls[historyUrls.length - 1] === `${urlBase}/sadesati/?rashi=mesh`, historyUrls[historyUrls.length - 1]);
      check('स्थिति में मेष, शनि वर्तमान राशि व चरण', status.includes(K.rashis[0]) && status.includes(S.saturnNow) && Object.values(S.phases).some(p => status.includes(p)), status.slice(0, 140));
      check('साढ़े साती सूची में .ss-item व 2025/2032 वर्ष', (ssList.match(/class="ss-item /g) || []).length >= 1 && ssList.includes('2025') && ssList.includes('2032'), ssList.slice(0, 120));
      check('ढैया सूची में .ss-item व अवधि लेबल', (dhList.match(/class="ss-item /g) || []).length >= 1 && dhList.includes(S.yrs), dhList.slice(0, 100));
      check('कोई undefined/NaN नहीं', noUndef(status + ssList + dhList), ((status + ssList + dhList).match(/undefined|NaN|\{[a-zA-Z]+\}/g) || []).slice(0, 6).join(','));
      // select बदलने पर auto-run (मीन)
      els['ss-rashi'].value = 'meen';
      els['ss-rashi']._handlers.change();
      check('select change → मीन गणना व URL', els['ss-status'].innerHTML.includes(K.rashis[11]) && historyUrls[historyUrls.length - 1] === `${urlBase}/sadesati/?rashi=meen`, historyUrls[historyUrls.length - 1]);
    }

    /* ---- अंक ज्योतिष ---- */
    console.log(`\nअंक ज्योतिष पेज ${tag}`);
    {
      const els = {
        'num-form': mkEl('num-form'), 'nm-date': mkEl('nm-date', { value: '' }), 'nm-name': mkEl('nm-name', { value: '' }),
        'num-result': mkEl('num-result', { hidden: true }), 'nm-main': mkEl('nm-main'), 'nm-lucky': mkEl('nm-lucky'),
        'nm-grid': mkEl('nm-grid'), 'nm-detail': mkEl('nm-detail'), 'nm-share': mkEl('nm-share'), 'nm-copied': mkEl('nm-copied')
      };
      const { historyUrls, alerts } = runClient({ lang, pathname: `${base}${prefix}/numerology/`, pageScript: SRC.numerology, els });
      const N = TI[lang].numerology, I = TI[lang];
      check('शुरू में परिणाम छिपा', els['num-result'].hidden === true);
      els['num-form']._handlers.submit({ preventDefault() {} });
      check('बिना तिथि सबमिट → localized alert', alerts.length === 1 && alerts[0] === N.alertDate && els['num-result'].hidden === true, alerts[0]);
      els['nm-date'].value = '1994-06-12';
      els['nm-name'].value = 'DHEERAJ';
      els['num-form']._handlers.submit({ preventDefault() {} });
      const main = els['nm-main'].innerHTML, lucky = els['nm-lucky'].innerHTML, grid = els['nm-grid'].innerHTML, detail = els['nm-detail'].innerHTML;
      check('परिणाम दिखा, URL ?dob&name', isHidden(els['num-result']) && historyUrls[historyUrls.length - 1] === `${urlBase}/numerology/?dob=1994-06-12&name=DHEERAJ`, historyUrls[historyUrls.length - 1]);
      check('3 num-card: मूलांक 3, भाग्यांक 5, नामांक 6', (main.match(/class="num-card"/g) || []).length === 3 && main.includes('>3</span>') && main.includes('>5</span>') && main.includes('>6</span>'));
      const nd = (ND[lang] || ND.en);
      check('कार्ड में स्वामी ग्रह व स्वभाव (स्थानीय)', main.includes(N.ruler) && main.includes(I.vals.lord.Jupiter) && main.includes(nd[3].trait), main.slice(0, 120));
      check('lucky 3 पंक्तियाँ, अंक 3 · 5 · 6 व रंग/दिन', (lucky.match(/class="lucky-row"/g) || []).length === 3 && lucky.includes('3 · 5 · 6') && lucky.includes(I.vals.lord ? '' : '') && (lucky.includes(nd[3].color) || nd === ND.en) && lucky.includes(nd[3].day));
      check('ग्रिड 9 सेल, 5 is-on (1,2,4,6,9) व 4 is-empty', (grid.match(/class="num-cell /g) || []).length === 9 && (grid.match(/is-on/g) || []).length === 5 && (grid.match(/is-empty/g) || []).length === 4, `${(grid.match(/is-on/g) || []).length}/${(grid.match(/is-empty/g) || []).length}`);
      check('विवरण 3 remedy-item + note-box', (detail.match(/remedy-item/g) || []).length === 3 && detail.includes('note-box') && detail.includes(N.compat), detail.slice(0, 100));
      check('कोई undefined/NaN नहीं', noUndef(main + lucky + grid + detail));
      check('साझा बटन हैंडलर मौजूद', typeof els['nm-share']._handlers.click === 'function');
      // नाम बिना → namank खाली कार्ड
      els['nm-name'].value = '';
      els['num-form']._handlers.submit({ preventDefault() {} });
      check('बिना नाम → num-card--empty व 2 num-card', (els['nm-main'].innerHTML.match(/num-card--empty/g) || []).length === 1 && (els['nm-main'].innerHTML.match(/class="num-card"/g) || []).length === 2 && els['nm-main'].innerHTML.includes(N.noLatin));
    }
  }
}

/* ---- क्वेरी-आधारित ऑटो-रन व डिफ़ॉल्ट (आज) ---- */
console.log('\nडिफ़ॉल्ट / क्वेरी ऑटो-रन:');
{
  // पंचांग: बिना query → आज की तारीख़ से अपने-आप गणना
  const els = { 'panchang-form': mkEl('panchang-form'), 'pc-date': mkEl('pc-date'), 'pc-city': mkEl('pc-city', { value: 'Delhi' }), 'panchang-result': mkEl('panchang-result', { hidden: true }), 'pc-stats': mkEl('pc-stats'), 'pc-core': mkEl('pc-core'), 'pc-kaal': mkEl('pc-kaal'), 'pc-choghadiya': mkEl('pc-choghadiya'), 'pc-share': mkEl('pc-share'), 'pc-copied': mkEl('pc-copied') };
  const r = runClient({ lang: 'en', pathname: '/en/panchang/', pageScript: SRC.panchang, els });
  check('बिना query आज की तिथि से auto-run', r.alerts.length === 0 && els['panchang-result'].hidden === false && /^\d{4}-\d{2}-\d{2}$/.test(els['pc-date'].value) && r.historyUrls[0].startsWith('https://rashigyan.in/en/panchang/?date='), r.historyUrls[0]);
}
{
  // मिलान: URL params से पूर्व-भरण + auto-run
  const els = { 'milan-form': mkEl('milan-form'), 'milan-result': mkEl('milan-result', { hidden: true }), 'ml-score': mkEl('ml-score'), 'ml-kootas': mkEl('ml-kootas'), 'ml-mangal': mkEl('ml-mangal'), 'ml-notes': mkEl('ml-notes'), 'ml-share': mkEl('ml-share'), 'ml-reset': mkEl('ml-reset'), 'ml-copied': mkEl('ml-copied') };
  for (const id of ['ml-b-date', 'ml-b-time', 'ml-b-city', 'ml-b-name', 'ml-g-date', 'ml-g-time', 'ml-g-city', 'ml-g-name']) els[id] = mkEl(id);
  const r = runClient({ lang: 'en', pathname: '/en/milan/', search: '?bd=1994-06-12&bt=06:30&bc=Delhi&bn=Rahul&gd=1996-08-25&gt=11:15&gc=Mumbai&gn=Priya', pageScript: SRC.milan, els });
  check('query params → auto-run 26 गुण', r.alerts.length === 0 && els['milan-result'].hidden === false && els['ml-score'].innerHTML.includes('<strong>26</strong>') && els['ml-b-city'].value === 'Delhi' && els['ml-g-name'].value === 'Priya', els['ml-score'].innerHTML.slice(0, 80));
}
{
  // साढ़े साती: ?rashi=meen → auto-run
  const els = { 'ss-form': mkEl('ss-form'), 'ss-rashi': mkEl('ss-rashi', { value: '' }), 'ss-result': mkEl('ss-result', { hidden: true }), 'ss-status': mkEl('ss-status'), 'ss-ss-list': mkEl('ss-ss-list'), 'ss-dhaiya-list': mkEl('ss-dhaiya-list'), 'ss-share': mkEl('ss-share'), 'ss-copied': mkEl('ss-copied') };
  const r = runClient({ lang: 'en', pathname: '/rashigyan/en/sadesati/', search: '?rashi=meen', pageScript: SRC.sadesati, els });
  check('?rashi=meen → auto-run, मीन लेबल, URL प्रीफ़िक्स', r.alerts.length === 0 && els['ss-result'].hidden === false && els['ss-rashi'].value === 'meen' && els['ss-status'].innerHTML.includes('Pisces') && r.historyUrls[0] === 'https://rashigyan.in/rashigyan/en/sadesati/?rashi=meen', r.historyUrls[0]);
}
{
  // अंक ज्योतिष: ?dob=&name= → auto-run
  const els = { 'num-form': mkEl('num-form'), 'nm-date': mkEl('nm-date', { value: '' }), 'nm-name': mkEl('nm-name', { value: '' }), 'num-result': mkEl('num-result', { hidden: true }), 'nm-main': mkEl('nm-main'), 'nm-lucky': mkEl('nm-lucky'), 'nm-grid': mkEl('nm-grid'), 'nm-detail': mkEl('nm-detail'), 'nm-share': mkEl('nm-share'), 'nm-copied': mkEl('nm-copied') };
  const r = runClient({ lang: 'en', pathname: '/numerology/', search: '?dob=1994-06-12&name=DHEERAJ', pageScript: SRC.numerology, els });
  check('?dob&name → auto-run (3 num-card)', r.alerts.length === 0 && els['num-result'].hidden === false && (els['nm-main'].innerHTML.match(/class="num-card"/g) || []).length === 3);
}

if (failed) { console.log(`\n✗ ${failed} ज्योतिष-टूल जाँच विफल`); process.exit(1); }
console.log('\n✓ ज्योतिष इंजन व चारों टूल पेज (hi/en/hg) सही');
