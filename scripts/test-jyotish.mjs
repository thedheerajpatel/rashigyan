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
  check('2026-12-18 दिल्ली सूर्योदय 07:08', p.sunrise === '07:08', p.sunrise);
  check('2026-12-18 दिल्ली सूर्यास्त 17:28', p.sunset === '17:28', p.sunset);
  check('शुक्रवार (weekday 5)', p.weekday === 5, String(p.weekday));
  check('शुक्ल नवमी तिथि', p.tithi.index === 8 && p.tithi.paksha === 0 && p.tithi.nameIdx === 8 && p.tithi.number === 9, JSON.stringify(p.tithi));
  check('नवमी समाप्ति 23:15 (VSOP87+ELP)', p.tithi.endLabel === '23:15' && p.tithi.endNext === false, JSON.stringify(p.tithi));
  check('उत्तरा भाद्रपद नक्षत्र चरण 3 (सूची 25)', p.nakshatra.index === 25 && p.nakshatra.pada === 3, JSON.stringify(p.nakshatra));
  check('नक्षत्र समाप्ति 16:10 (VSOP87+ELP)', p.nakshatra.endLabel === '16:10', p.nakshatra.endLabel);
  check('व्यतीपात योग (16)', p.yoga.index === 16 && p.yoga.key === 'Vyatipata', JSON.stringify(p.yoga));
  check('बालव करण', p.karana.nameIdx === 2 && p.karana.key === 'Balava', JSON.stringify(p.karana));
  check('चन्द्र राशि मीन (11), सूर्य राशि धनु (8)', p.moonRashi === 11 && p.sunRashi === 8, `${p.moonRashi}/${p.sunRashi}`);
  check('राहु काल 4थे भाग में (शुक्रवार ~11:00–12:18)', /^1[01]:\d\d$/.test(p.rahu.startLabel) && /^12:\d\d$/.test(p.rahu.endLabel), `${p.rahu.startLabel}–${p.rahu.endLabel}`);
  check('अभिजित मुहूर्त लेबल', /^\d\d:\d\d$/.test(p.abhijit.startLabel) && /^\d\d:\d\d$/.test(p.abhijit.endLabel), JSON.stringify(p.abhijit));
  check('चौघड़िया 8 खंड, पहला 07:08 से, आख़िरी 17:28 तक', p.choghadiya.length === 8 && p.choghadiya[0].start === '07:08' && p.choghadiya[7].end === '17:28', `${p.choghadiya[0].start}–${p.choghadiya[7].end}`);
  const goodKeys = new Set(['Labh', 'Amrit', 'Shubh']);
  check('चौघड़िया good फ़्लैग सही', p.choghadiya.every(c => c.good === goodKeys.has(c.key)), p.choghadiya.map(c => c.key + ':' + c.good).join(','));
  check('चौघड़िया क्रम शुक्रवार: चल से शुरू', p.choghadiya[0].key === 'Chal' && p.choghadiya[1].key === 'Labh', p.choghadiya.map(c => c.key).join(' '));
}
{
  const p = J.panchang({ year: 2024, month: 1, day: 25, tzOffset: 5.5, ...DELHI });
  check('2024-01-25 पूर्णिमा (nameIdx 14) समाप्ति 23:24 (VSOP87+ELP)', p.tithi.index === 14 && p.tithi.nameIdx === 14 && p.tithi.endLabel === '23:24', JSON.stringify(p.tithi));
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
  check('शनि मेष प्रवेश 2027-06-03 UTC (VSOP87, ICRC 1956 Lahiri)', !!e2 && e2.rashi === 0, e2 ? e2.rashi : '—');
  check('गोचर सूची समय-क्रम में व राशि बदलती है', tl2.length >= 6 && tl2.every((e, i) => i === 0 || e.jd > tl2[i - 1].jd) && tl2.every((e, i) => i === 0 || e.rashi !== tl2[i - 1].rashi));

  const tl = J.saturnIngresses(1985, 2070);
  const plan = J.sadeSatiPlan(0, tl);
  const ss = plan.sadeSati.find(p => p.start.getUTCFullYear() === 2025);
  check('मेष साढ़े साती 2025-03-29 → 2032-05-30', !!ss && ymd(ss.start) === '2025-03-29' && ymd(ss.end) === '2032-05-30', ss ? `${ymd(ss.start)}→${ymd(ss.end)}` : '—');
  check('शिखर 2027-06-03 UTC, अस्त 2029-08-08', !!ss && ymd(ss.peakStart) === '2027-06-03' && !!ss.settingStart && ymd(ss.settingStart) === '2029-08-08', ss ? `${ss.peakStart && ymd(ss.peakStart)} / ${ss.settingStart && ymd(ss.settingStart)}` : '—');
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

console.log('\nKP ज्योतिष इंजन:');
{
  const jd0 = A.toJulian(new Date(Date.UTC(2000, 0, 1, 0, 0, 0)));
  const kp0 = J.kpAyanamsa(jd0), lah0 = A.ayanamsa(jd0);
  check('KP-Newcomb public convention (J2000 epoch and annual precession)', Math.abs(kp0 - (23.760544965978113 - 0.5 / 365.25 * 50.29474398021602 / 3600)) < 1e-12, kp0.toFixed(9));
  check('KP अयनांश Swiss Ephemeris KP से 0.005° के भीतर (J2000)', Math.abs(kp0 - 23.760221) < 0.005, (kp0 - 23.760221).toFixed(5));

  const L0 = J.kpLords(0), Lb = J.kpLords(13.333333), L5 = J.kpLords(40);
  check('0° अश्विनी: केतु–केतु–केतु', L0.rashi === 0 && L0.nakshatra === 0 && L0.starLord === 'ketu' && L0.subLord === 'ketu' && L0.subSubLord === 'ketu', JSON.stringify(L0));
  check('13°20′ सीमा पर अगला उप स्वामी (बुध)', Lb.nakshatra === 0 && Lb.starLord === 'ketu' && Lb.subLord === 'mercury', `${Lb.starLord}/${Lb.subLord}`);
  check('40° रोहिणी: चन्द्र–चन्द्र–चन्द्र, राशि वृषभ', L5.rashi === 1 && L5.nakshatra === 3 && L5.starLord === 'moon' && L5.subLord === 'moon' && L5.subSubLord === 'moon', JSON.stringify(L5));

  const tbl = J.kpHoraryTable();
  const sumW = tbl.reduce((s, x) => s + (x.end - x.start), 0);
  check('होररी तालिका 249 खंड, कुल 360°', tbl.length === 249 && Math.abs(sumW - 360) < 1e-9, `${tbl.length}/${sumW}`);
  check('खंड 1–249 क्रमागत व अटूट', tbl.every((x, i) => x.n === i + 1 && (i === 0 ? x.start === 0 : Math.abs(x.start - tbl[i - 1].end) < 1e-9)) && Math.abs(tbl[248].end - 360) < 1e-9);
  check('खंड 1: मेष/अश्विनी/केतु; खंड 249: मीन/रेवती/शनि', tbl[0].sign === 0 && tbl[0].star === 0 && tbl[0].subLord === 'ketu' && tbl[248].sign === 11 && tbl[248].star === 26 && tbl[248].subLord === 'saturn' && tbl[248].subSubLord === 'venus', JSON.stringify([tbl[0].subLord, tbl[248].starLord, tbl[248].subLord]));
  check('kpHorary(1)/(249) व सीमा बाहर null', J.kpHorary(1).n === 1 && J.kpHorary(249).n === 249 && J.kpHorary(0) === null && J.kpHorary(250) === null);

  const input = { year: 1994, month: 6, day: 12, hour: 6, minute: 30, lat: 28.6139, lon: 77.209 };
  const c = J.kpChart(input);
  check('नमूना कुंडली: 9 ग्रह, 12 कस्प, fallback नहीं', c.planets.length === 9 && c.cusps.length === 12 && c.fallback === false);
  check('प्लैसिडस कस्प 1 ≈ 71.78°, 10 ≈ 327.98° (SE से 0.02° के भीतर)', Math.abs(c.cusps[0].lon - 71.774) < 0.02 && Math.abs(c.cusps[9].lon - 327.977) < 0.02, `${c.cusps[0].lon.toFixed(3)}/${c.cusps[9].lon.toFixed(3)}`);
  check('कस्प 1 = लग्न (ascendantTropical − KP अयनांश)', Math.abs(c.cusps[0].lon - A.norm360(A.ascendantTropical(c.jd, input.lat, input.lon) - c.ayanamsa)) < 1e-6);
  const byKey = Object.fromEntries(c.planets.map(p => [p.key, p]));
  check('चन्द्र 88.06° मिथुन, पुनर्वसु, भाव 1 (प्लैसिडस)', byKey.moon.rashi === 2 && byKey.moon.nakshatra === 6 && byKey.moon.house === 1, `${byKey.moon.rashi}/${byKey.moon.house}`);
  check('सूर्य भाव 12, शनि भाव 9, गुरु व राहु वक्री', byKey.sun.house === 12 && byKey.saturn.house === 9 && byKey.jupiter.retro && byKey.rahu.retro && !byKey.sun.retro);
  check('सभी ग्रह भाव 1–12 में, राशि/नक्षत्र मान्य', c.planets.every(p => p.house >= 1 && p.house <= 12 && p.rashi >= 0 && p.rashi < 12 && p.nakshatra >= 0 && p.nakshatra < 27 && p.lon >= 0 && p.lon < 360));
  check('राहु-केतु 180° दूर व दोनों वक्री', Math.abs(A.norm360(byKey.rahu.lon - byKey.ketu.lon) - 180) < 1e-9 && byKey.rahu.retro && byKey.ketu.retro);

  check('12 भाव-सूचक, भावेश = कस्प राशि स्वामी', c.sig.length === 12 && c.sig.every((s, h) => s.house === h + 1 && s.lord === J.KP_RASHI_LORD[c.cusps[h].rashi]));
  check('भाव 1 में B = चन्द्र, बुध, शुक्र; D = बुध', c.sig[0].b.join(',') === 'moon,mercury,venus' && c.sig[0].d.join(',') === 'mercury', JSON.stringify(c.sig[0]));
  check('भाव-सूचक A = निवासियों के नक्षत्र स्वामी', c.sig.every(s => s.a.every(l => c.planets.some(p => s.b.includes(p.key) && p.starLord === l))));

  const rp = J.kpRuling(input);
  check('RP 7 कारक, बुध 2 बार शीर्ष पर, दिन स्वामी सूर्य (रविवार)', rp.items.length === 7 && rp.list[0].lord === 'mercury' && rp.list[0].count === 2 && rp.items.find(i => i.role === 'day').lord === 'sun', JSON.stringify(rp.list));
  check('RP कुल गिनती 7, सभी ग्रह मान्य', rp.list.reduce((s, x) => s + x.count, 0) === 7 && rp.list.every(x => J.KP_PLANETS.includes(x.lord)));

  const hi = J.kpChart({ ...input, lat: 70, lon: 20 });
  check('ऊँचा अक्षांश (>62°): fallback चेतावनी व समान भाव', hi.fallback === true && hi.cusps.every((cp, i) => Math.abs(A.norm360(cp.lon - hi.cusps[0].lon) - i * 30) < 1e-6));
  const syd = J.kpChart({ ...input, lat: -33.8688, lon: 151.2093 });
  check('दक्षिणी गोलार्ध: प्लैसिडस कस्प मान्य, fallback नहीं', syd.fallback === false && syd.cusps.every(cp => isFinite(cp.lon)) && syd.planets.every(p => p.house >= 1 && p.house <= 12));

  const birthMs = Date.UTC(1994, 5, 12, 6, 30) - 5.5 * 3600000;
  const targetMs = Date.UTC(2026, 11, 22, 12, 0);
  const dba = J.kpDasha(byKey.moon.lon, birthMs, targetMs);
  check('kpDasha: 9 महादशा व सक्रिय DBA वैध', dba.mahas.length === 9 && dba.bhuktis.length === 9 && !!dba.currentMaha.lord && !!dba.currentBhukti.lord && !!dba.currentAntara.lord && /^\d{4}-\d{2}-\d{2}$/.test(dba.currentAntara.start), JSON.stringify(dba.currentAntara));

  const hc = J.kpHoraryChart(108, { year: 2026, month: 12, day: 22, hour: 19, minute: 30, ...DELHI });
  const seg108 = J.kpHorary(108);
  check('kpHoraryChart #108: कस्प 1 = होररी खंड आरंभ, 12 प्लैसिडस भाव, RP व DBA', !!hc && hc.fallback === false && Math.abs(A.norm360(hc.cusps[0].lon - seg108.start)) < 1e-4 && hc.planets.every(p => p.house >= 1 && p.house <= 12) && hc.ruling.items.length === 7 && !!hc.dasha.currentMaha.lord, hc ? `${hc.cusps[0].lon.toFixed(4)} vs ${seg108.start.toFixed(4)}` : 'null');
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
  numerology: src('numerology.js'),
  kp: src('kp.js'),
  kpChatI18n: src('kp-chat-i18n.js'),
  kpChat: src('kp-chat.js'),
  places: src('places.js'),
  kpExtra: src('kp-extra.js')
};
// tools-i18n.js को एक बार चलाकर अपेक्षित संदेश निकालें
const i18nBox = { window: {} };
new Function('window', SRC.toolsI18n + '\n' + SRC.kundliI18n)(i18nBox.window);
const TI = i18nBox.window.TOOLS_I18N, KI = i18nBox.window.KUNDLI_I18N, ND = i18nBox.window.NUM_DATA;

const LANGS = [
  { lang: 'en', prefix: '' },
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
  const copied = [];
  const win = { Astro: A };
  const doc = {
    body: { getAttribute: k => (k === 'data-lang' ? lang : null) },
    getElementById: id => els[id] || null,
    createElement: () => ({ style: {}, setAttribute() {}, select() {} }),
    execCommand: () => false
  };
  const loc = { pathname, search, origin: 'https://dheerajastroguru.pages.dev' };
  const hist = { replaceState: (s, t, u) => historyUrls.push(u) };
  const nav = { clipboard: { writeText: t => { copied.push(String(t)); return Promise.resolve(); } } };
  const code = [SRC.kundliI18n, SRC.toolsI18n, SRC.jyotish, SRC.places, SRC.common, pageScript].join('\n;\n');
  new Function('window', 'self', 'document', 'location', 'alert', 'history', 'navigator', 'setTimeout', 'module', 'exports', code)(
    win, win, doc, loc, m => alerts.push(String(m)), hist, nav, setTimeout, undefined, undefined
  );
  return { win, els, historyUrls, alerts, copied };
}
const noUndef = s => !/undefined|NaN|\{[a-zA-Z]+\}/.test(s);
const isHidden = r => r.hidden === false;

for (const { lang, prefix } of LANGS) {
  for (const base of BASES) {
    const urlBase = `https://dheerajastroguru.pages.dev${base}${prefix}`;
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
      check('सार में 5 stat, 07:08 व 17:28', (stats.match(/class="stat"/g) || []).length === 5 && stats.includes('07:08') && stats.includes('17:28'));
      check('सार में चुनी भाषा के लेबल', stats.includes(P.sunrise) && stats.includes(P.sunRashi) && stats.includes(K.rashis[11]) && stats.includes(K.rashis[8]), stats.slice(0, 120));
      check('मुख्य तालिका 4 पंक्तियाँ (तिथि/नक्षत्र/योग/करण)', (core.match(/<tr>/g) || []).length === 4, String((core.match(/<tr>/g) || []).length));
      check('तिथि नवमी व नक्षत्र उत्तरा भाद्रपद स्थानीय नाम में', core.includes(K.nakshatras[25]) && core.includes('23:15') && core.includes('16:10'), core.slice(0, 160));
      check('राहु/यम/गुलिक/अभिजित 4 पंक्तियाँ, अभिजित gold', (kaal.match(/class="time-row[ "]/g) || []).length === 4 && (kaal.match(/time-row--gold/g) || []).length === 1, String((kaal.match(/class="time-row[ "]/g) || []).length));
      check('काल खंड HH:MM में (दशमलव घंटे नहीं), राहु 11:00–12:18', (kaal.match(/\d{2}:\d{2} – \d{2}:\d{2}/g) || []).length === 4 && kaal.includes('11:00 – 12:18') && !/\d\.\d{6}/.test(kaal));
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
      check('URL में बिना सहमति जन्म विवरण नहीं (Privacy-safe)', historyUrls.length === 0 || historyUrls[0] === `${urlBase}/milan/`, String(historyUrls[0] || 'clean'));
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

    /* ---- KP ज्योतिष ---- */
    console.log(`\nKP ज्योतिष पेज ${tag}`);
    {
      const els = {
        'kp-form': mkEl('kp-form'),
        'kp-name': mkEl('kp-name', { value: '' }), 'kp-date': mkEl('kp-date', { value: '' }),
        'kp-time': mkEl('kp-time', { value: '10:00' }), 'kp-city': mkEl('kp-city', { value: 'Delhi' }),
        'kp-result': mkEl('kp-result', { hidden: true }),
        'kp-summary': mkEl('kp-summary'), 'kp-planets': mkEl('kp-planets'),
        'kp-cusps': mkEl('kp-cusps'), 'kp-cusp-note': mkEl('kp-cusp-note'),
        'kp-rp-chips': mkEl('kp-rp-chips'), 'kp-rp-roles': mkEl('kp-rp-roles'),
        'kp-house': mkEl('kp-house', { value: '1' }), 'kp-sig': mkEl('kp-sig'),
        'kp-share': mkEl('kp-share'), 'kp-copied': mkEl('kp-copied'),
        'kph-form': mkEl('kph-form'), 'kph-num': mkEl('kph-num', { value: '' }),
        'kph-result': mkEl('kph-result', { hidden: true })
      };
      const { historyUrls, alerts } = runClient({ lang, pathname: `${base}${prefix}/kp/`, pageScript: SRC.kp, els });
      const P = TI[lang].kp, K = KI[lang], L = TI[lang].vals.lord;
      check('शुरू में परिणाम व होररी छिपे', els['kp-result'].hidden === true && els['kph-result'].hidden === true);
      els['kp-form']._handlers.submit({ preventDefault() {} });
      check('बिना तिथि → localized alert', alerts.length === 1 && alerts[0] === P.alertDateTime && els['kp-result'].hidden === true, alerts[0]);
      alerts.length = 0;
      els['kp-date'].value = '1994-06-12'; els['kp-time'].value = '06:30'; els['kp-name'].value = 'Rahul';
      els['kp-form']._handlers.submit({ preventDefault() {} });
      const sum = els['kp-summary'].innerHTML, pl = els['kp-planets'].innerHTML, cu = els['kp-cusps'].innerHTML;
      check('परिणाम दिखा, कोई alert नहीं', alerts.length === 0 && isHidden(els['kp-result']), alerts.join(' | '));
      check('URL: name, dob, bt, city', historyUrls[historyUrls.length - 1] === `${urlBase}/kp/?name=Rahul&dob=1994-06-12&bt=06%3A30&city=Delhi`, historyUrls[historyUrls.length - 1]);
      check('सार: अयनांश, मिथुन लग्न, पुनर्वसु पद 3, नाम', sum.includes(P.ayanamsa) && sum.includes(K.rashis[2]) && sum.includes(K.nakshatras[6]) && sum.includes(P.pada + ' 3') && sum.includes('Rahul') && sum.includes(P.placidus), sum.slice(0, 200));
      check('ग्रह तालिका: 9 पंक्तियाँ, 9 शीर्षक', (pl.match(/<tr>/g) || []).length === 10 && (pl.match(/<th>/g) || []).length === 9, String((pl.match(/<tr>/g) || []).length));
      check('ग्रह तालिका में स्थानीय ग्रह-स्वामी नाम', pl.includes(L.Mercury) && pl.includes(L.Saturn) && pl.includes(L.Rahu));
      check('गति बैज: 3 वक्री, 6 मार्गी', (pl.match(new RegExp('badge--red">' + P.retro, 'g')) || []).length === 3 && (pl.match(new RegExp('badge--green">' + P.direct, 'g')) || []).length === 6);
      check('कस्प तालिका: 12 पंक्तियाँ, 8 शीर्षक, पहला 11° 46′', (cu.match(/<tr>/g) || []).length === 13 && (cu.match(/<th>/g) || []).length === 8 && cu.includes('11° 46′') && cu.includes(P.thCusps[0]), cu.slice(0, 160));
      check('कस्प नोट प्लैसिडस (fallback नहीं)', els['kp-cusp-note'].textContent === P.cuspNote && P.cuspNote.includes(P.placidus), els['kp-cusp-note'].textContent);
      check('RP: 6 चिप, बुध ×2, 7 भूमिका पंक्तियाँ', (els['kp-rp-chips'].innerHTML.match(/class="chip /g) || []).length === 6 && els['kp-rp-chips'].innerHTML.includes(L.Mercury) && els['kp-rp-chips'].innerHTML.includes('2') && (els['kp-rp-roles'].innerHTML.match(/class="kp-role"/g) || []).length === 7 && els['kp-rp-roles'].innerHTML.includes(P.roles.day) && els['kp-rp-roles'].innerHTML.includes(L.Sun), els['kp-rp-chips'].innerHTML.slice(0, 140));
      const sig1 = els['kp-sig'].innerHTML;
      check('भाव-सूचक 4 स्तर (A–D), भाव 1: चन्द्र/बुध/शुक्र', (sig1.match(/class="kp-sig-row"/g) || []).length === 4 && sig1.includes(P.sig.a) && sig1.includes(P.sig.d) && sig1.includes(L.Moon) && sig1.includes(L.Mercury) && sig1.includes(L.Venus), sig1.slice(0, 180));
      els['kp-house'].value = '5';
      els['kp-house']._handlers.change();
      const sig5 = els['kp-sig'].innerHTML;
      check('भाव बदलने पर सूचक बदलते हैं (भाव 5: गुरु/राहु)', sig5 !== sig1 && sig5.includes(L.Jupiter) && sig5.includes(L.Rahu) && (sig5.match(/class="kp-sig-row"/g) || []).length === 4, sig5.slice(0, 160));
      // होररी
      els['kph-form']._handlers.submit({ preventDefault() {} });
      check('खाली होररी → localized alert', alerts.length === 1 && alerts[0] === P.horary.alert && els['kph-result'].hidden === true, alerts[0]);
      alerts.length = 0;
      els['kph-num'].value = '1';
      els['kph-form']._handlers.submit({ preventDefault() {} });
      const h1 = els['kph-result'].innerHTML;
      check('होररी 1: मेष, अश्विनी, केतु, सीमा 0°–0°46′40″ व URL h=1', isHidden(els['kph-result']) && h1.includes('#1') && h1.includes(K.rashis[0]) && h1.includes(K.nakshatras[0]) && h1.includes(L.Ketu) && h1.includes('0° 46′ 40″') && h1.includes(P.horary.range) && historyUrls[historyUrls.length - 1].endsWith('&h=1'), historyUrls[historyUrls.length - 1]);
      els['kph-num'].value = '250';
      els['kph-form']._handlers.submit({ preventDefault() {} });
      check('होररी 250 → alert', alerts.length === 1 && alerts[0] === P.horary.alert, alerts[0]);
      alerts.length = 0;
      els['kph-num'].value = '249';
      els['kph-form']._handlers.submit({ preventDefault() {} });
      const h249 = els['kph-result'].innerHTML;
      check('होररी 249: मीन, रेवती, उप शनि, सीमा 30°00′ तक', h249.includes('#249') && h249.includes(K.rashis[11]) && h249.includes(K.nakshatras[26]) && h249.includes(L.Saturn) && h249.includes('30° 00′ 00″'), h249.slice(0, 220));
      check('कोई undefined/NaN नहीं', noUndef(sum + pl + cu + els['kp-rp-chips'].innerHTML + els['kp-rp-roles'].innerHTML + sig1 + sig5 + h1 + h249), ((sum + pl + cu + h249).match(/undefined|NaN|\{[a-zA-Z]+\}/g) || []).slice(0, 5).join(','));
      check('साझा बटन हैंडलर मौजूद', typeof els['kp-share']._handlers.click === 'function');
    }
  }
}

{
  const els = Object.fromEntries(['kp-form', 'kp-name', 'kp-date', 'kp-time', 'kp-city', 'kp-result', 'kp-summary',
    'kp-planets', 'kp-cusps', 'kp-cusp-note', 'kp-rp-chips', 'kp-rp-roles', 'kp-house', 'kp-sig', 'kp-dasha', 'kp-report', 'kp-ask-ai', 'kp-ayanamsa', 'kp-node-mode']
    .map(id => [id, mkEl(id)]));
  const { win, historyUrls, alerts } = runClient({ lang: 'en', pathname: '/en/kp/', pageScript: SRC.kp, els });
  els['kp-date'].value = '2000-02-03';
  els['kp-time'].value = '09:12:47';
  els['kp-city'].value = 'Delhi';
  let chartInput, dashaEpoch;
  const kpChart = win.Jyotish.kpChart, kpDasha = win.Jyotish.kpDasha;
  win.Jyotish.kpChart = (input, opts) => { chartInput = input; return kpChart(input, opts); };
  win.Jyotish.kpDasha = (moon, epoch, now) => { dashaEpoch = epoch; return kpDasha(moon, epoch, now); };
  els['kp-form']._handlers.submit({ preventDefault() {} });
  check('KP seconds reach chart, dasha epoch and URL', alerts.length === 0 && chartInput.second === 47 &&
    dashaEpoch === Date.parse('2000-02-03T03:42:47.000Z') && new URL(historyUrls.at(-1)).searchParams.get('bt') === '09:12:47');
  els['kp-ayanamsa'].value = 'old';
  els['kp-node-mode'].value = 'true';
  win.ToolsUI.resolvePlace = (element, date, time, callback) => callback({ lat: 0, lon: 0, tz: 'UTC', tzOffset: 0 });
  els['kp-form']._handlers.submit({ preventDefault() {} });
  const reportUrl = new URL(els['kp-report'].href, 'https://dheerajastroguru.pages.dev');
  const aiUrl = new URL(els['kp-ask-ai'].href, 'https://dheerajastroguru.pages.dev');
  check('KP report handoff preserves seconds, settings and zero coordinates', reportUrl.pathname === '/kp-chat/' && reportUrl.searchParams.get('report') === '1' && reportUrl.searchParams.get('bt') === '09:12:47' && reportUrl.searchParams.get('ayanamsa') === 'old' && reportUrl.searchParams.get('nodeMode') === 'true' && reportUrl.searchParams.get('lat') === '0' && reportUrl.searchParams.get('lon') === '0' && reportUrl.searchParams.get('tz') === 'UTC' && !aiUrl.searchParams.has('report'));
}
{
  const ids = ['milan-form', 'milan-result', 'ml-score', 'ml-kootas', 'ml-mangal', 'ml-notes', 'ml-share', 'ml-copied', 'ml-wa-inc'];
  for (const prefix of ['b', 'g']) for (const field of ['date', 'time', 'city', 'name']) ids.push('ml-' + prefix + '-' + field);
  const els = Object.fromEntries(ids.map(id => [id, mkEl(id)]));
  els['ml-wa-inc'].checked = false;
  for (const prefix of ['b', 'g']) {
    els['ml-' + prefix + '-date'].value = '2000-02-03';
    els['ml-' + prefix + '-time'].value = prefix === 'b' ? '09:12:47' : '09:12:13';
    els['ml-' + prefix + '-city'].value = 'Delhi';
  }
  const { historyUrls, alerts, copied } = runClient({ lang: 'en', pathname: '/en/milan/', pageScript: SRC.milan, els });
  const compute = A.compute, computeAll = A.computeAll, seconds = [];
  try {
    A.compute = input => { seconds.push(input.second); return compute(input); };
    A.computeAll = input => { seconds.push(input.second); return computeAll(input); };
    els['milan-form']._handlers.submit({ preventDefault() {} });
  } finally { A.compute = compute; A.computeAll = computeAll; }
  els['ml-share']._handlers.click();
  const cleanShare = copied.at(-1) || '';
  els['ml-wa-inc'].checked = true;
  els['ml-share']._handlers.click();
  const optInShare = copied.at(-1) || '';
  const params = new URL(optInShare).searchParams;
  check('Matching seconds reach both calculation APIs; share URL strips birth details by default and keeps seconds when opted in', alerts.length === 0 &&
    historyUrls.length === 0 && !cleanShare.includes('2000-02-03') &&
    JSON.stringify(seconds) === '[47,47,13,13]' && params.get('bt') === '09:12:47' && params.get('gt') === '09:12:13', cleanShare + ' | ' + optInShare);
}

/* ---- क्वेरी-आधारित ऑटो-रन व डिफ़ॉल्ट (आज) ---- */
console.log('\nडिफ़ॉल्ट / क्वेरी ऑटो-रन:');
{
  // पंचांग: बिना query → आज की तारीख़ से अपने-आप गणना
  const els = { 'panchang-form': mkEl('panchang-form'), 'pc-date': mkEl('pc-date'), 'pc-city': mkEl('pc-city', { value: 'Delhi' }), 'panchang-result': mkEl('panchang-result', { hidden: true }), 'pc-stats': mkEl('pc-stats'), 'pc-core': mkEl('pc-core'), 'pc-kaal': mkEl('pc-kaal'), 'pc-choghadiya': mkEl('pc-choghadiya'), 'pc-share': mkEl('pc-share'), 'pc-copied': mkEl('pc-copied') };
  const r = runClient({ lang: 'en', pathname: '/panchang/', pageScript: SRC.panchang, els });
  check('बिना query आज की तिथि से auto-run', r.alerts.length === 0 && els['panchang-result'].hidden === false && /^\d{4}-\d{2}-\d{2}$/.test(els['pc-date'].value) && r.historyUrls[0].startsWith('https://dheerajastroguru.pages.dev/panchang/?date='), r.historyUrls[0]);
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
  const r = runClient({ lang: 'en', pathname: '/rashigyan/sadesati/', search: '?rashi=meen', pageScript: SRC.sadesati, els });
  check('?rashi=meen → auto-run, मीन लेबल, URL प्रीफ़िक्स', r.alerts.length === 0 && els['ss-result'].hidden === false && els['ss-rashi'].value === 'meen' && els['ss-status'].innerHTML.includes('Pisces') && r.historyUrls[0] === 'https://dheerajastroguru.pages.dev/rashigyan/sadesati/?rashi=meen', r.historyUrls[0]);
}
{
  // अंक ज्योतिष: ?dob=&name= → auto-run
  const els = { 'num-form': mkEl('num-form'), 'nm-date': mkEl('nm-date', { value: '' }), 'nm-name': mkEl('nm-name', { value: '' }), 'num-result': mkEl('num-result', { hidden: true }), 'nm-main': mkEl('nm-main'), 'nm-lucky': mkEl('nm-lucky'), 'nm-grid': mkEl('nm-grid'), 'nm-detail': mkEl('nm-detail'), 'nm-share': mkEl('nm-share'), 'nm-copied': mkEl('nm-copied') };
  const r = runClient({ lang: 'en', pathname: '/numerology/', search: '?dob=1994-06-12&name=DHEERAJ', pageScript: SRC.numerology, els });
  check('?dob&name → auto-run (3 num-card)', r.alerts.length === 0 && els['num-result'].hidden === false && (els['nm-main'].innerHTML.match(/class="num-card"/g) || []).length === 3);
}
{
  // KP: ?dob&bt&city&h → auto-run KP + होररी, /rashigyan प्रीफ़िक्स
  const els = { 'kp-form': mkEl('kp-form'), 'kp-name': mkEl('kp-name', { value: '' }), 'kp-date': mkEl('kp-date', { value: '' }), 'kp-time': mkEl('kp-time', { value: '10:00' }), 'kp-city': mkEl('kp-city', { value: 'दिल्ली' }), 'kp-result': mkEl('kp-result', { hidden: true }), 'kp-summary': mkEl('kp-summary'), 'kp-planets': mkEl('kp-planets'), 'kp-cusps': mkEl('kp-cusps'), 'kp-cusp-note': mkEl('kp-cusp-note'), 'kp-rp-chips': mkEl('kp-rp-chips'), 'kp-rp-roles': mkEl('kp-rp-roles'), 'kp-house': mkEl('kp-house', { value: '1' }), 'kp-sig': mkEl('kp-sig'), 'kp-share': mkEl('kp-share'), 'kp-copied': mkEl('kp-copied'), 'kph-form': mkEl('kph-form'), 'kph-num': mkEl('kph-num', { value: '' }), 'kph-result': mkEl('kph-result', { hidden: true }) };
  const r = runClient({ lang: 'en', pathname: '/rashigyan/kp/', search: '?dob=1994-06-12&bt=06:30&city=Delhi&h=100', pageScript: SRC.kp, els });
  check('?dob&bt&city&h → auto-run KP + होररी, प्रीफ़िक्स', r.alerts.length === 0 && els['kp-result'].hidden === false && els['kph-result'].hidden === false && els['kp-city'].value === 'Delhi' && els['kph-result'].innerHTML.includes('#100') && r.historyUrls[0] === 'https://dheerajastroguru.pages.dev/rashigyan/kp/?dob=1994-06-12&bt=06%3A30&city=Delhi&h=100', r.historyUrls[0]);
}

/* ================= 3. KP AI Chat API फ़ंक्शन जाँच ================= */
console.log('\nKP AI Chat API (functions/api/kp-chat.js):');
{
  const fn = await import(path.join(ROOT, 'functions/api/kp-chat.js'));
  const optRes = await fn.onRequestOptions({ request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', { method: 'OPTIONS', headers: { Origin: 'https://dheerajastroguru.pages.dev' } }) });
  check('OPTIONS 204 + CORS हेडर', optRes.status === 204 && optRes.headers.get('Access-Control-Allow-Origin') === 'https://dheerajastroguru.pages.dev');

  const badReq = new Request('https://dheerajastroguru.pages.dev/api/kp-chat', { method: 'POST', body: JSON.stringify({ question: '' }) });
  const badRes = await fn.onRequestPost({ request: badReq, env: {} });
  check('खाली प्रश्न → 400 त्रुटि', badRes.status === 400);

  const sampleChart = { cusps: [{ house: 1 }], planets: [{ planet: 'Sun', house: 1 }] };
  const noKeyReq = new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
    method: 'POST',
    body: JSON.stringify({ aiConsent: true, question: 'Job kab milegi?', lang: 'hg', mode: 'birth', chart: sampleChart })
  });
  const noKeyRes = await fn.onRequestPost({ request: noKeyReq, env: {} });
  const noKeyJson = await noKeyRes.json();
  check('बिना GEMINI_API_KEY → 503 MISSING_API_KEY', noKeyRes.status === 503 && noKeyJson.code === 'MISSING_API_KEY');

  const origFetch = globalThis.fetch;
  let capturedBody = null;
  globalThis.fetch = async (url, init) => {
    capturedBody = JSON.parse(init.body);
    return new Response(JSON.stringify({
      id: 'int_test_1',
      steps: [{ type: 'model_output', content: [{ type: 'text', text: '**Direct Verdict:** Job yog strong hai.' }] }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const okReq = new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
      method: 'POST',
      body: JSON.stringify({ aiConsent: true, question: 'Job kab milegi?', lang: 'hg', mode: 'birth', chart: sampleChart })
    });
    const okRes = await fn.onRequestPost({ request: okReq, env: { GEMINI_API_KEY: 'test-key' } });
    const okJson = await okRes.json();
    check('मॉक Gemini Interactions API → 200 + ग्राउंडेड प्रॉम्प्ट + interactionId', okRes.status === 200 && okJson.ok === true && okJson.interactionId === 'int_test_1' && okJson.answer.includes('Direct Verdict') && capturedBody.input.includes('[KP_CHART_DATA]') && capturedBody.system_instruction.includes('ZERO HALLUCINATION'));

    // Gemini 429 होने पर Cloudflare Workers AI फ्री फॉलबैक जाँचें
    globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: 'Quota exceeded' } }), { status: 429, headers: { 'Content-Type': 'application/json' } });
    const fbReq = new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
      method: 'POST',
      body: JSON.stringify({ aiConsent: true, question: 'Shaadi yog?', lang: 'hg', mode: 'birth', chart: sampleChart })
    });
    const fbRes = await fn.onRequestPost({
      request: fbReq,
      env: {
        GEMINI_API_KEY: 'test-key',
        AI: {
          run: async () => ({ response: '**Direct Verdict:** Haan, 7th cusp strong hai.' })
        }
      }
    });
    const fbJson = await fbRes.json();
    check('Gemini 429 → Cloudflare Workers AI फ्री फॉलबैक → 200', fbRes.status === 200 && fbJson.ok === true && fbJson.model === 'workers-ai' && fbJson.fallback === true && fbJson.answer.includes('Direct Verdict'));
  } finally {
    globalThis.fetch = origFetch;
  }

  // क्लाइंट kp-chat.js का DOM-शिम टेस्ट (Birth + Horary + Chat submit)
  const mkNode = (tag) => {
    const node = {
      tagName: tag, className: '', textContent: '', innerHTML: '', hidden: false, children: [],
      setAttribute() {},
      appendChild(c) { this.children.push(c); return c; },
      remove() { node._removed = true; }
    };
    return node;
  };
  const chatEls = {
    'kpc-tab-birth': mkEl('kpc-tab-birth', { classList: { toggle() {} }, setAttribute() {} }),
    'kpc-tab-horary': mkEl('kpc-tab-horary', { classList: { toggle() {} }, setAttribute() {} }),
    'kpc-panel-birth': mkEl('kpc-panel-birth'),
    'kpc-panel-horary': mkEl('kpc-panel-horary', { hidden: true }),
    'kpc-birth-form': mkEl('kpc-birth-form'),
    'kpc-horary-form': mkEl('kpc-horary-form'),
    'kpc-chat-form': mkEl('kpc-chat-form', { getAttribute: () => '/api/kp-chat' }),
    'kpc-name': mkEl('kpc-name', { value: 'Rahul' }),
    'kpc-date': mkEl('kpc-date', { value: '1994-06-12' }),
    'kpc-time': mkEl('kpc-time', { value: '06:30' }),
    'kpc-city': mkEl('kpc-city', { value: 'Delhi' }),
    'kpc-h-num': mkEl('kpc-h-num', { value: '' }),
    'kpc-h-date': mkEl('kpc-h-date', { value: '' }),
    'kpc-h-time': mkEl('kpc-h-time', { value: '' }),
    'kpc-h-city': mkEl('kpc-h-city', { value: 'Delhi' }),
    'kpc-workspace': mkEl('kpc-workspace', { hidden: true }),
    'kpc-chart-status': mkEl('kpc-chart-status'),
    'kpc-summary-chips': mkEl('kpc-summary-chips'),
    'kpc-cusps-table': mkEl('kpc-cusps-table'),
    'kpc-planets-table': mkEl('kpc-planets-table'),
    'kpc-messages': Object.assign(mkEl('kpc-messages'), { children: [], appendChild(c) { this.children.push(c); return c; } }),
    'kpc-empty': mkEl('kpc-empty'),
    'kpc-input': mkEl('kpc-input', { value: '', focus() {} }),
    'kpc-consent': mkEl('kpc-consent', { checked: true, focus() {} }),
    'kpc-consent-wrap': mkEl('kpc-consent-wrap', { classList: { add() {}, remove() {} } }),
    'kpc-send': mkEl('kpc-send', { disabled: false }),
    'kpc-error': mkEl('kpc-error', { hidden: true })
  };
  const chatAlerts = [];
  const chatHist = [];
  let sentPayload = null;
  const origFetch2 = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    sentPayload = JSON.parse(init.body);
    return new Response(JSON.stringify({ ok: true, answer: '**Direct Verdict:** Strong career.', interactionId: 'int_ui_1' }), {
      status: 200, headers: { 'Content-Type': 'application/json' }
    });
  };
  try {
    const win = { Astro: A };
    const doc = {
      body: { getAttribute: k => (k === 'data-lang' ? 'hg' : null) },
      getElementById: id => chatEls[id] || null,
      querySelectorAll: () => [],
      createElement: mkNode,
      createTextNode: t => ({ textContent: String(t) }),
      execCommand: () => false
    };
    const code = [SRC.kundliI18n, SRC.toolsI18n, SRC.jyotish, SRC.places, SRC.common, SRC.kpChatI18n, SRC.kpChat].join('\n;\n');
    new Function('window', 'self', 'document', 'location', 'alert', 'history', 'navigator', 'setTimeout', 'module', 'exports', code)(
      win, win, doc, { pathname: '/hinglish/kp-chat/', search: '?mode=horary&h=108&city=Delhi', origin: 'https://dheerajastroguru.pages.dev' },
      m => chatAlerts.push(String(m)), { replaceState: (s, t, u) => chatHist.push(u) }, { clipboard: { writeText: () => Promise.resolve() } }, setTimeout, undefined, undefined
    );
    check('kp-chat.js ?mode=horary&h=108 ऑटो-लोड', chatAlerts.length === 0 && chatEls['kpc-workspace'].hidden === false && chatEls['kpc-chart-status'].textContent.includes('#108') && chatEls['kpc-cusps-table'].innerHTML.includes('<tr>'), chatEls['kpc-chart-status'].textContent);
    chatEls['kpc-input'].value = 'Job kab milegi?';
    await chatEls['kpc-chat-form']._handlers.submit({ preventDefault() {} });
    check('kp-chat.js चैट सबमिट → ग्राउंडेड Horary JSON + AI उत्तर रेंडर', !!sentPayload && sentPayload.mode === 'horary' && sentPayload.chart.horary.number === 108 && sentPayload.chart.cusps.length === 12 && !!sentPayload.chart.fortuna && !!sentPayload.chart.d9Navamsa.house7Lord && !!sentPayload.chart.d10Dasamsa.house10Lord && !!sentPayload.chart.dasha.active.sookshma && !!sentPayload.chart.dasha.active.prana && !!sentPayload.chart.gemstoneAudit.byGoal && chatEls['kpc-messages'].children.some(m => !m._removed && m.className.includes('kpc-msg--ai')) && chatEls['kpc-error'].hidden === true);
    check('kp-chat.js प्रो चिप्स (Fortuna + Sookshma) रेंडर', chatEls['kpc-summary-chips'].innerHTML.includes('Fortuna') && chatEls['kpc-summary-chips'].innerHTML.includes('Sookshma'));
  } finally {
    globalThis.fetch = origFetch2;
  }
}

/* ================= 3b. Pro KP Accuracy Engine (6 Upgrades) ================= */
console.log('\nPro KP Accuracy Engine (6 अपग्रेड्स):');
{
  const jd0 = A.toJulian(new Date(Date.UTC(2000, 0, 1, 0, 0, 0)));
  const aNew = J.kpAyanamsa(jd0, 'newcomb');
  const aOld = J.kpAyanamsa(jd0, 'old');
  const aStr = J.kpAyanamsa(jd0, 'straight');
  check('KP Ayanamsa modes: Newcomb independent; old/straight preserved', Math.abs(aOld - (A.ayanamsa(jd0) - 5.8111 / 60 - 0.0155)) < 1e-12 && aNew !== aOld && aStr > 23 && aStr < 24.5 && aStr !== aNew, `${aNew.toFixed(4)}/${aOld.toFixed(4)}/${aStr.toFixed(4)}`);

  const pIn = { year: 1988, month: 11, day: 14, hour: 16, minute: 22, tzOffset: 5.5, lat: 21.74, lon: 84.08 };
  const cMean = J.kpChart(pIn, { ayanamsaMode: 'newcomb', nodeMode: 'mean' });
  const cTrue = J.kpChart(pIn, { ayanamsaMode: 'old', nodeMode: 'true' });
  const rMean = cMean.planets.find(p => p.key === 'rahu').lon;
  const rTrue = cTrue.planets.find(p => p.key === 'rahu').lon;
  check('True Node vs Mean Node अंतर (0.01°–2.0°) + nodeMode फ्लैग', cMean.nodeMode === 'mean' && cTrue.nodeMode === 'true' && cTrue.ayanamsaMode === 'old' && Math.abs(rMean - rTrue) > 0.01 && Math.abs(rMean - rTrue) < 2.0, `${(rMean - rTrue).toFixed(4)}`);

  check('Pars Fortuna (Fo) वैध भाव 1–12 व राशि/नक्षत्र/उप स्वामी', cMean.fortuna && cMean.fortuna.house >= 1 && cMean.fortuna.house <= 12 && !!cMean.fortuna.starLord && !!cMean.fortuna.subLord && typeof cMean.fortuna.isDayChart === 'boolean');
  check('KP Aspects (0/60/90/120/180° orb सहित) व full Node Agents', Array.isArray(cMean.aspects) && cMean.aspects.length > 0 && cMean.aspects.every(a => [0, 60, 90, 120, 180].includes(a.angle) && a.orb >= 0 && a.orb <= 6) && !!cMean.nodeAgents.rahu.signLord && Array.isArray(cMean.nodeAgents.rahu.aspectedBy) && !!cMean.nodeAgents.ketu.starLord);
  check('D9 Navamsa व D10 Dasamsa 9 ग्रह व लग्न राशि वैध', cMean.d9 && cMean.d9.planets.length === 9 && cMean.d9.ascSign >= 0 && cMean.d9.ascSign < 12 && cMean.d10 && cMean.d10.planets.length === 9 && cMean.d10.planets.every(p => p.house >= 1 && p.house <= 12));

  const bg = cMean.gemstoneAudit.byGoal;
  check('gemstoneAudit.byGoal (career/marriage/wealth/health)', bg && ['career', 'marriage', 'wealth', 'health'].every(k => bg[k] && bg[k].topPick && bg[k].topPick.stone.length > 0 && Array.isArray(bg[k].avoid)));

  const moon = cMean.planets.find(p => p.key === 'moon');
  const bMs = Date.UTC(1988, 10, 14, 16, 22) - 5.5 * 3600000;
  const d5 = J.kpDasha(moon.lon, bMs, Date.UTC(2026, 11, 22, 12, 0));
  check('5-Level Dasha: Sookshma व Prana (YYYY-MM-DD HH:MM IST)', !!d5.currentSookshma && !!d5.currentPrana && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(d5.currentSookshma.start) && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(d5.currentPrana.end), `${d5.currentSookshma && d5.currentSookshma.start} / ${d5.currentPrana && d5.currentPrana.end}`);

  const rp = J.kpRuling(pIn);
  const btr = J.kpBtrCheck(pIn, 10, rp.list.map(x => x.lord), { ayanamsaMode: 'newcomb' });
  check('kpBtrCheck ±10 min: वैध विंडो व signLord/starLord/subLord/rpMatches', Array.isArray(btr) && btr.length >= 1 && btr.every(w => !!w.signLord && !!w.starLord && !!w.subLord && w.rpMatches >= 0 && w.rpMatches <= 3 && /^\d{2}:\d{2}$/.test(w.fromTime)), JSON.stringify(btr[0]));

  // All 5 Next-Level Accuracy Upgrades (Ephemeris, Promise Matrix, Live Transit, Event BTR, Topic Rulebook)
  const nut = A.nutation(jd0);
  const epsT = A.obliquityTrue(jd0);
  const dt2026 = A.deltaT(2026);
  check('Ephemeris upgrade: nutation, obliquityTrue (~23.44°), deltaT (~69–75s)', isFinite(nut.dPsi) && isFinite(nut.dEps) && epsT > 23.4 && epsT < 23.5 && dt2026 > 68 && dt2026 < 80, `${epsT.toFixed(5)} / ${dt2026.toFixed(1)}`);

  const pm = cMean.promiseMatrix;
  check('Promise Matrix: 9 life areas + verdict/cusp/subLord/score', pm && ['marriage', 'job', 'business', 'wealth', 'property', 'foreign', 'children', 'health', 'litigation'].every(k => pm[k] && pm[k].cusp >= 1 && pm[k].cusp <= 12 && !!pm[k].subLord && typeof pm[k].score === 'number' && !!pm[k].verdict), JSON.stringify(pm && pm.marriage));

  const lt = J.kpLiveTransit(cMean, Date.UTC(2026, 11, 22, 12, 0), d5, { ayanamsaMode: 'newcomb', nodeMode: 'mean' });
  check('Live Transit (Gochar): 9 ग्रह वैध natalHouse + tripleLocks array', lt && lt.planets.length === 9 && lt.planets.every(p => p.natalHouse >= 1 && p.natalHouse <= 12 && !!p.starLord && !!p.subLord) && Array.isArray(lt.tripleLocks) && lt.asOf.includes('IST'), lt && lt.asOf);

  const evBtr = J.kpEventBtr(pIn, '2016-05-20', 'job', 10, rp.list.map(x => x.lord), { ayanamsaMode: 'newcomb' });
  check('Event-Based BTR (kpEventBtr): ranked windows + eventDba + score', Array.isArray(evBtr) && evBtr.length >= 1 && evBtr.every(w => !!w.eventDba && !!w.cuspSubLord && typeof w.score === 'number') && (evBtr.length < 2 || evBtr[0].score >= evBtr[1].score), JSON.stringify(evBtr[0]));

  const kpFn = await import(path.join(ROOT, 'functions/api/kp-chat.js'));
  const det = kpFn.detectTopics('Meri shaadi kab hogi aur career ke liye best gemstone kaunsa hai?');
  check('Topic-Aware KP Rulebook: detectTopics marriage+career+remedy', det.includes('marriage') && det.includes('career') && det.includes('remedy'), JSON.stringify(det));

  // Cloudflare D1 Feedback Analytics API test
  const fbFn = await import(path.join(ROOT, 'functions/api/feedback.js'));
  const badFb = await fbFn.onRequestPost({ request: new Request('https://dheerajastroguru.pages.dev/api/feedback', { method: 'POST', body: JSON.stringify({ vote: 'maybe' }) }), env: {} });
  check('/api/feedback गलत vote → 400', badFb.status === 400);
  const rows = [];
  const mockDb = {
    prepare(sql) {
      let bound = [];
      return {
        bind(...args) { bound = args; return this; },
        async run() { if (/INSERT INTO feedback/i.test(sql)) rows.push(bound); return { success: true }; },
        async first() { return { total: rows.length, up: rows.filter(r => r[0] === 'up').length, down: rows.filter(r => r[0] === 'down').length }; },
        async all() { return { results: [] }; }
      };
    }
  };
  const okFb = await fbFn.onRequestPost({ request: new Request('https://dheerajastroguru.pages.dev/api/feedback', { method: 'POST', body: JSON.stringify({ vote: 'up', mode: 'birth', lang: 'hg', model: 'gemini-3.5-flash-lite' }) }), env: { DB: mockDb } });
  const statUnauth = await fbFn.onRequestGet({ request: new Request('https://dheerajastroguru.pages.dev/api/feedback'), env: { DB: mockDb, FEEDBACK_ADMIN_TOKEN: 'secret-test-token' } });
  const statFb = await fbFn.onRequestGet({ request: new Request('https://dheerajastroguru.pages.dev/api/feedback', { headers: { Authorization: 'Bearer secret-test-token' } }), env: { DB: mockDb, FEEDBACK_ADMIN_TOKEN: 'secret-test-token' } });
  const statJson = await statFb.json();
  check('/api/feedback D1 POST + auth-gated GET aggregates सही', okFb.status === 201 && statUnauth.status === 401 && statFb.status === 200 && statJson.total === 1 && statJson.up === 1 && statJson.accuracyPct === 100, JSON.stringify(statJson));

  // Multi-System Consensus Engine (Phase 1 + 2: Vedic SAV/Dignity/Doshas, Jaimini, BNN, Lal Kitab, Numerology, Consensus, Remedy Tree)
  const MS = require(path.join(ROOT, 'assets/js/multi-system.js'));
  const msRes = MS.analyze({ kpChart: cMean, birthUtcMs: bMs, nowMs: Date.UTC(2026, 11, 22, 12, 0), liveTransit: lt, dasha: d5, birthDateStr: '1988-11-14', name: 'Dheeraj' });
  check('Ashtakavarga SAV कुल ठीक 337 bindus व 12 भाव', msRes.vedic.sav.total === 337 && msRes.vedic.sav.byHouse.length === 12 && msRes.vedic.sav.byHouse.reduce((s, x) => s + x, 0) === 337, String(msRes.vedic.sav.total));
  check('Vedic Dignity + Yogas/Doshas + Sade Sati लाइव', !!msRes.vedic.dignity.planets.sun.status && Array.isArray(msRes.vedic.yogas) && Array.isArray(msRes.vedic.doshas) && !!msRes.vedic.sadeSati && !!msRes.vedic.sadeSati.phase);
  check('Jaimini 7 Karakas (AK/AmK/DK) + Chara Dasha सक्रिय', !!msRes.jaimini.karakas.AK && !!msRes.jaimini.karakas.AmK && !!msRes.jaimini.karakas.DK && !!msRes.jaimini.charaDasha.mahadasha && !!msRes.jaimini.charaDasha.antardasha);
  check('BNN Elemental Trines + Lal Kitab Rin/Sleeping + Numerology', Array.isArray(msRes.bnn.careerChain_Saturn) && Array.isArray(msRes.lalKitab.karmicDebts) && msRes.numerology.personalYear >= 1 && msRes.numerology.personalYear <= 9);
  check('Multi-System Consensus (4/4 votes) व Safe Remedy Decision Tree', msRes.consensus.marriage && /\/4$/.test(msRes.consensus.marriage.votes) && msRes.remedyTree.topAction.length > 0 && msRes.remedyTree.lowCostFocus.length > 0 && !!msRes.remedyTree.byPlanet.Saturn);
  check('Nadi Coordination (PL/NL/SL + 15 events incl. 1st/2nd Marriage & Child + Cancellations)', msRes.nadi && msRes.nadi.housePower.length === 12 && msRes.nadi.events.marriage_1st && msRes.nadi.events.marriage_2nd && msRes.nadi.events.child_1st && msRes.nadi.events.child_2nd && typeof msRes.nadi.events.marriage_1st.posPct === 'number' && Array.isArray(msRes.nadi.cancellations));
  check('Nadi Degree Hit Theory (0/30/45/60/90/120/135/150/180° + remedies)', msRes.hitTheory && Array.isArray(msRes.hitTheory.planetHits) && Array.isArray(msRes.hitTheory.cuspHits) && Array.isArray(msRes.hitTheory.targetedNadiRemedies));
  check('Complete 12-House Overview (H1..H12) + LagnaProfile (Badhaka/Maraka/Yogakaraka) + Avastha/Gandanta/DoubleTransit',
    Array.isArray(msRes.bhavaOverview) && msRes.bhavaOverview.length === 12 &&
    msRes.vedic.lagnaProfile.badhakaHouse === 11 && // Aries (movable) => 11th house Badhaka!
    Array.isArray(msRes.vedic.lagnaProfile.marakaLords) && msRes.vedic.lagnaProfile.marakaLords.length >= 1 &&
    msRes.vedic.lagnaProfile.marakaLords.includes('Venus') &&
    !!msRes.vedic.strengthExtras.avastha.Sun && Array.isArray(msRes.vedic.doubleTransitHouses));
  check('Badhaka/Yogakaraka textbook check (Taurus=Sat YK/H9, Gemini=H7) + Lagna lord never malefic',
    MS.computeLagnaProfile(1).yogakaraka.includes('Saturn') && MS.computeLagnaProfile(1).badhakaHouse === 9 && MS.computeLagnaProfile(2).badhakaHouse === 7 &&
    !MS.computeLagnaProfile(0).functionalMalefics.includes('Mars') && !MS.computeLagnaProfile(6).functionalMalefics.includes('Venus'));
  check('A+B Fixes: BhavaShift, BoundaryAlerts, DashaSandhi, Varshphal, Nadi conditional 2nd marriage, Health no dup H1',
    Array.isArray(msRes.bhavaShift) && msRes.bhavaShift.length >= 1 &&
    Array.isArray(msRes.boundaryAlerts) &&
    typeof msRes.dashaSandhi.active === 'boolean' &&
    msRes.varshphal && msRes.varshphal.munthaHouse >= 1 && msRes.varshphal.munthaHouse <= 12 &&
    msRes.nadi.events.marriage_2nd.conditional === true &&
    typeof msRes.nadi.events.marriage_1st.promisePct === 'number' &&
    typeof msRes.nadi.events.health_risk.posPct === 'number');
  check('Next 24-Month Golden-Window Scanner (marriage/job/business/wealth/property/foreign)',
    msRes.next24m && ['marriage', 'job', 'business', 'wealth', 'property', 'foreign'].every(k => Array.isArray(msRes.next24m[k]) && msRes.next24m[k].length >= 1 && /\d{4}-\d{2}/.test(msRes.next24m[k][0])),
    JSON.stringify(msRes.next24m && msRes.next24m.business));

  // Birth Chart + MultiSystem DOM-shim regression guard (prevents ReferenceError in serializeChart)
  const bAlerts = [];
  const bEls = {
    'kpc-birth-form': mkEl('kpc-birth-form'),
    'kpc-chat-form': mkEl('kpc-chat-form', { getAttribute: () => '/api/kp-chat' }),
    'kpc-date': mkEl('kpc-date'), 'kpc-time': mkEl('kpc-time'), 'kpc-city': mkEl('kpc-city'), 'kpc-name': mkEl('kpc-name'),
    'kpc-workspace': mkEl('kpc-workspace', { hidden: true }),
    'kpc-chart-status': mkEl('kpc-chart-status'), 'kpc-summary-chips': mkEl('kpc-summary-chips'),
    'kpc-cusps-table': mkEl('kpc-cusps-table'), 'kpc-planets-table': mkEl('kpc-planets-table'),
    'kpc-messages': Object.assign(mkEl('kpc-messages'), { children: [], appendChild(c) { this.children.push(c); } }),
    'kpc-empty': mkEl('kpc-empty'), 'kpc-error': mkEl('kpc-error', { hidden: true })
  };
  const bWin = { Astro: A, Jyotish: J, MultiSystem: MS, localStorage: { getItem: () => null, setItem() {} } };
  const bDoc = { body: { getAttribute: k => (k === 'data-lang' ? 'hg' : null) }, getElementById: id => bEls[id] || null, querySelectorAll: () => [], createElement: t => ({ tagName: t, children: [], appendChild(c) { this.children.push(c); } }), createTextNode: t => ({ textContent: String(t) }) };
  const bCode = [SRC.kundliI18n, SRC.toolsI18n, SRC.places, SRC.common, SRC.kpChatI18n, SRC.kpChat].join('\n;\n');
  new Function('window', 'self', 'document', 'location', 'alert', 'history', 'navigator', 'setTimeout', bCode)(
    bWin, bWin, bDoc, { pathname: '/hinglish/kp-chat/', search: '?mode=birth&dob=1988-11-14&bt=16:22&city=Delhi', origin: 'https://dheerajastroguru.pages.dev' },
    m => bAlerts.push(String(m)), { replaceState() {} }, { clipboard: { writeText: async () => {} } }, setTimeout
  );
  check('kp-chat.js Birth + MultiSystem ऑटो-लोड (zero alert + Jaimini chip)', bAlerts.length === 0 && bEls['kpc-workspace'].hidden === false && bEls['kpc-summary-chips'].innerHTML.includes('Jaimini AK / DK'), bAlerts.join(' | '));
}

/* ================= 4. PlacePicker व /api/places जाँच ================= */
console.log('\nPlacePicker व /api/places जियोकोडिंग:');
{
  const ppBox = { window: {} };
  new Function('window', SRC.places)(ppBox.window);
  const PP = ppBox.window.PlacePicker;
  const gkp = PP.findOffline('Gorakhpur');
  const london = PP.findOffline('London');
  check('ऑफ़लाइन सूची में Gorakhpur व London मौजूद', !!gkp && gkp.tz === 'Asia/Kolkata' && !!london && london.tz === 'Europe/London');
  const nySummer = PP.tzOffsetFor('America/New_York', '2026-07-01', '12:00');
  const nyWinter = PP.tzOffsetFor('America/New_York', '2026-01-15', '12:00');
  const np = PP.tzOffsetFor('Asia/Kathmandu', '2026-12-22', '12:00');
  check('ऐतिहासिक DST टाइमज़ोन गणना (NY -4/-5, Nepal +5.75)', nySummer === -4 && nyWinter === -5 && np === 5.75, `${nySummer}/${nyWinter}/${np}`);

  const placesFn = await import(path.join(ROOT, 'functions/api/places.js'));
  const badP = await placesFn.onRequestGet({ request: new Request('https://dheerajastroguru.pages.dev/api/places?q=a') });
  check('/api/places छोटी क्वेरी → 400', badP.status === 400);

  const origFetch3 = globalThis.fetch;
  globalThis.fetch = async (u) => {
    if (String(u).includes('photon.komoot.io')) {
      return new Response(JSON.stringify({
        features: [{
          geometry: { coordinates: [83.5882, 26.6494] },
          properties: { name: 'Chauri Chaura', district: 'Gorakhpur', state: 'Uttar Pradesh', country: 'India', countrycode: 'IN' }
        }]
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    throw new Error('Unexpected fetch ' + u);
  };
  try {
    const okP = await placesFn.onRequestGet({ request: new Request('https://dheerajastroguru.pages.dev/api/places?q=Chauri%20Chaura') });
    const okJ = await okP.json();
    check('/api/places लाइव Photon → Chauri Chaura + Asia/Kolkata', okP.status === 200 && okJ.ok === true && okJ.places.length === 1 && okJ.places[0].tz === 'Asia/Kolkata' && okJ.places[0].label.includes('Chauri Chaura'), JSON.stringify(okJ));
  } finally {
    globalThis.fetch = origFetch3;
  }

  // KpExtra: उत्तर भारतीय KP SVG, Transit, Live Sky और SavedCharts
  const memStore = {};
  const keWin = {
    Astro: A,
    Jyotish: J,
    localStorage: {
      getItem: k => memStore[k] || null,
      setItem: (k, v) => { memStore[k] = String(v); }
    }
  };
  new Function('window', SRC.kpExtra)(keWin);
  const KE = keWin.KpExtra;
  const sampleRes = J.kpChart({ year: 1994, month: 6, day: 12, hour: 6, minute: 30, ...DELHI });
  const svg = KE.northChartSvg(sampleRes, 'hi');
  const svgLagna = KE.northChartSvg(sampleRes, 'en', 'lagna');
  const svgChandra = KE.northChartSvg(sampleRes, 'hg', 'chandra');
  check('KpExtra northChartSvg: KP / Lagna D1 / Chandra तीनों चार्ट',
    svg.includes('<svg') && svg.includes('kp-svg') && svg.includes('चं') &&
    svgLagna.includes('Vedic Lagna Chart (D1)') && svgChandra.includes('Chandra Kundli'));
  check('KP 3-Level Script + Tenanted/Untenanted: 9 ग्रह व वैध भाव 1–12',
    Array.isArray(sampleRes.scripts) && sampleRes.scripts.length === 9 &&
    sampleRes.scripts.every(s => s.untenanted === (s.tenantedBy.length === 0) && s.tenanted === !s.untenanted &&
      s.planetHouses.length >= 1 && s.planetHouses.every(h => h >= 1 && h <= 12) &&
      s.starLordHouses.length >= 1 && s.subLordHouses.length >= 1));
  const ga = sampleRes.gemstoneAudit;
  check('KP + Lagna-Lord Hybrid Gemstone Audit deterministic + topPick/avoid',
    ga && ga.pillars && ga.topPick && ga.lagnaStone && Array.isArray(ga.rankings) && ga.rankings.length === 9 &&
    ga.rankings[0].score >= ga.rankings[8].score &&
    ga.topPick.stone.length > 0 && ga.topPick.finger.length > 0);
  const tr = KE.computeTransit(sampleRes, DELHI.lat, DELHI.lon, 5.5);
  check('KpExtra computeTransit: 9 गोचर ग्रह वैध जन्म भाव 1–12 में', tr.length === 9 && tr.every(p => p.natalHouse >= 1 && p.natalHouse <= 12));
  const liveBox = { innerHTML: '', dataset: {} };
  KE.startLiveSky(liveBox, 'hg');
  check('KpExtra startLiveSky: लाइव घड़ी, लग्न व RP रेंडर', liveBox.innerHTML.includes('LIVE SKY') && liveBox.innerHTML.includes('/kp-chat/') && liveBox.innerHTML.includes('<table'));
  KE.SavedCharts.save({ name: 'Dheeraj Patel', dob: '1988-11-14', bt: '16:22', city: 'Laida' });
  check('KpExtra SavedCharts localStorage सेव/लिस्ट', KE.SavedCharts.list().length === 1 && KE.SavedCharts.list()[0].name === 'Dheeraj Patel');

  // Numerology Pro Hub (Mobile, Wrist Watch, Vehicle/Name, Love Match, Personal Year)
  const npSrc = fs.readFileSync(path.join(ROOT, 'assets/js/numerology-pro.js'), 'utf8');
  const npMod = { exports: {} };
  new Function('module', 'exports', npSrc)(npMod, npMod.exports);
  const NP = npMod.exports;
  const mob = NP.analyzeMobile('9876543210', 5, 6, { 1: 2, 5: 1, 9: 1 });
  check('NumerologyPro analyzeMobile: 10-digit total=45, root=9, valid score',
    mob && mob.compound === 45 && mob.root === 9 && mob.score >= 10 && mob.score <= 99 && Array.isArray(mob.pairHits));
  const wa = NP.watchAdvice(5, 6, { 1: 1, 5: 0 }, 'hg');
  check('NumerologyPro watchAdvice: dial/shape/strap/hand/avoid present',
    wa && wa.dial && wa.shape && wa.strap && wa.hand && wa.avoid);
  const veh = NP.analyzeEntity('DL 01 AB 5678', 5, 6);
  check('NumerologyPro analyzeEntity: Chaldean vehicle/business calculation',
    veh && veh.compound > 0 && veh.root >= 1 && veh.root <= 9);
  const lm = NP.loveMatch(5, 6, 1, 5);
  check('NumerologyPro loveMatch: valid harmony score & tier',
    lm && lm.score >= 20 && lm.score <= 98 && ['best', 'good', 'mixed', 'avoid'].includes(lm.tier));
  const py = NP.personalYear(14, 11, 2026);
  check('NumerologyPro personalYear: 14+11+2026 => 5+2+1 = 8',
    py && py.number === 8 && py.planet === 'Saturn');

  // detectTopics love + lifestyle + past_verify + exact mobile math injection
  const kpApiMod = await import('../functions/api/kp-chat.js');
  const lt = kpApiMod.detectTopics('Mera breakup hua hai aur kaunsa mobile number aur wrist watch lucky rahega? Pehle 2022 past verify karo.');
  check('detectTopics: love + lifestyle + past_verify detect', lt.includes('love') && lt.includes('lifestyle') && lt.includes('past_verify'), lt.join(','));
  const mm = kpApiMod.computeMobileMathFromText('Mera number 9876543210 lucky hai kya?', { multiSystem: { numerology: { mulank: 5, bhagyank: 6 } } });
  check('computeMobileMathFromText: exact 9876543210 => 45/9 Mars vs Mulank 5',
    mm && mm.digits === '9876543210' && mm.compound === 45 && mm.root === 9 && mm.planet === 'Mars' && mm.vsMulank === '5->neutral');

  // astronomy-engine (VSOP87 + ELP/MPP02) integration check
  const AE = require('astronomy-engine');
  const chkDate = new Date('2026-12-22T21:30:00Z');
  const chkJd = A.toJulian(chkDate);
  check('astronomy-engine active in astro.js (VSOP87+ELP)', A.ephemerisEngine() === 'astronomy-engine (VSOP87+ELP)');
  check('astronomy-engine Sun & Moon exact match (< 0.0005°)',
    Math.abs(A.sunTropical(chkJd) - AE.SunPosition(chkDate).elon) < 0.0005 &&
    Math.abs(A.moonTropical(chkJd) - AE.EclipticGeoMoon(chkDate).lon) < 0.0005);

  // Tarot & Vastu lightweight zero-dependency engines
  const tarotMod = { exports: {} };
  new Function('module', 'exports', fs.readFileSync(path.join(ROOT, 'assets/js/tarot.js'), 'utf8'))(tarotMod, tarotMod.exports);
  const draw = tarotMod.exports.drawThree();
  check('TarotEngine drawThree: 3 unique cards w/ reversed flag', draw.length === 3 && new Set(draw.map(x => x.card.n)).size === 3);

  const vastuMod = { exports: {} };
  new Function('module', 'exports', fs.readFileSync(path.join(ROOT, 'assets/js/vastu.js'), 'utf8'))(vastuMod, vastuMod.exports);
  const vRes = vastuMod.exports.evaluate({ entrance: 'E', kitchen: 'SE', bedroom: 'SW', pooja: 'NE', locker: 'N', desk: 'E', toilet: 'NW' });
  check('VastuEngine evaluate: ideal layout => 100/100', vRes && vRes.score === 100 && vRes.tier === 'best');
}

{
  const settings = J.kpSettings({ ayanamsaMode: 'invalid', nodeMode: 'invalid' });
  check('KP settings allowlist defaults', settings.ayanamsaMode === 'newcomb' && settings.nodeMode === 'mean' && !!settings.calculationRevision);
  const input = { year: 2000, month: 1, day: 1, hour: 12, minute: 0, second: 31, tzOffset: 0, lat: 20, lon: 10 };
  const jd = A.toJulian(new Date(Date.UTC(2000, 0, 1, 12, 0, 31)));
  for (const ayanamsaMode of ['newcomb', 'old', 'straight']) {
    const options = { ayanamsaMode, nodeMode: 'true' };
    const ruling = J.kpRuling(input, options);
    const ayanamsa = J.kpAyanamsa(jd, ayanamsaMode);
    const norm = angle => (angle % 360 + 360) % 360;
    const moon = J.kpLords(norm(A.moonTropical(jd) - ayanamsa));
    const asc = J.kpLords(norm(A.ascendantTropical(jd, input.lat, input.lon) - ayanamsa));
    const sameLords = (actual, expected) => ['rashi', 'nakshatra', 'pada', 'starLord', 'subLord', 'subSubLord'].every(key => actual[key] === expected[key]) && Math.abs(actual.degInSign - expected.degInSign) < 1e-10;
    check('Ruling Planets use selected ayanamsa: ' + ayanamsaMode, sameLords(ruling.moon, moon) && sameLords(ruling.asc, asc));
    const horary = J.kpHoraryChart(108, input, options);
    const natal = J.kpChart(input, options);
    check('Horary preserves ayanamsa/node and ruling: ' + ayanamsaMode, horary.ayanamsaMode === ayanamsaMode && horary.nodeMode === 'true' && Math.abs(horary.ayanamsa - ayanamsa) < 1e-10 && JSON.stringify(horary.ruling) === JSON.stringify(ruling) && horary.planets.every(planet => Math.abs(planet.lon - natal.planets.find(other => other.key === planet.key).lon) < 1e-10));
  }
  // Pro KP upgrades: sunTimes year-doy accuracy, dasha 365.25/elapsedPct/subPeriods, basicData, kpPureScore, personality, healthProfile, Rotate SVG, nature topic
  {
    const jun = J.sunTimes(2026, 6, 21, 28.6139, 77.209, 5.5);
    const dec = J.sunTimes(2026, 12, 21, 28.6139, 77.209, 5.5);
    check('sunTimes uses full-year DOY (summer sunrise earlier than winter by >1.5h)', (dec.sunrise - jun.sunrise) > 1.5, `${J.fmtHM(jun.sunrise)} vs ${J.fmtHM(dec.sunrise)}`);
    const sampleInp = { year: 1995, month: 5, day: 15, hour: 10, minute: 30, second: 15, tzOffset: 5.5, lat: 28.6139, lon: 77.209 };
    const sampleChart = J.kpChart(sampleInp, { ayanamsaMode: 'newcomb', nodeMode: 'mean' });
    const moon = sampleChart.planets.find(p => p.key === 'moon');
    const bMs = Date.UTC(1995, 4, 15, 10, 30, 15) - 5.5 * 3600000;
    const nowMs = Date.UTC(2026, 11, 23, 12, 0, 0);
    const d36524 = J.kpDasha(moon.lon, bMs, nowMs);
    const d36525 = J.kpDasha(moon.lon, bMs, nowMs, 365.25);
    check('kpDasha supports 365.2425 default & 365.25 toggle with elapsedPct', d36524.yearLengthDays === 365.2425 && d36525.yearLengthDays === 365.25 && d36525.currentMaha.endMs > d36524.currentMaha.endMs && d36525.elapsedPct.maha >= 0 && d36525.elapsedPct.maha <= 100);
    const subKids = J.kpSubPeriods(d36525.currentMaha.lord, d36525.currentMaha.fullStartMs, d36525.currentMaha.endMs, bMs, nowMs);
    check('kpSubPeriods returns up to 9 sub-periods', subKids.length >= 1 && subKids.length <= 9);
    const bd = J.kpBasicData(sampleChart, sampleInp);
    check('kpBasicData returns siderealTime, paaya, janmaSymbol & atiMitra', /^\d\d:\d\d:\d\d$/.test(bd.siderealTime) && Boolean(bd.paaya) && Boolean(bd.janmaSymbol) && Boolean(bd.atiMitra));
    check('kpGemstoneAudit exposes dual kpPureScore & diffReason', sampleChart.gemstoneAudit.rankings.every(r => typeof r.kpPureScore === 'number' && typeof r.kpPureAdvice === 'string'));
    const MS = require('../assets/js/multi-system.js');
    const msRes = MS.analyze({ kpChart: sampleChart, birthUtcMs: bMs, nowMs, dasha: d36524, birthDateStr: '1995-05-15', name: 'Test User' });
    check('MultiSystem personality & healthProfile populated with disclaimer', Boolean(msRes.personality && msRes.personality.summary && msRes.personality.strengths.length) && Boolean(msRes.healthProfile && msRes.healthProfile.primaryDosha && msRes.healthProfile.concerns.length && /doctor/i.test(msRes.healthProfile.disclaimer)));
    require('../assets/js/kp-extra.js');
    const E = globalThis.KpExtra;
    const svgRot1 = E.northChartSvg(sampleChart, 'en', 'kp', 1);
    const svgRot7 = E.northChartSvg(sampleChart, 'en', 'kp', 7);
    check('KpExtra northChartSvg supports Rotate Chart (H1 != H7)', svgRot1 !== svgRot7 && svgRot7.includes('<svg'));
    const apiMod = await import('../functions/api/kp-chat.js');
    check('detectTopics recognizes nature/personality queries', apiMod.detectTopics('mera nature aur behaviour kaisa hai').includes('nature'));
    check('KP 4-Step Theory attaches step4Lord, step4 & Rahu/Ketu tight-orb agency', sampleChart.scripts.every(s => s.fourStep && s.fourStep.step4Lord && Array.isArray(s.fourStep.step4)) && Boolean(sampleChart.scripts.find(s => s.key === 'rahu').fourStep.nodeAgency));
    check('Classical sensitivePoints computes 22nd Drekkana, 64th Navamsa & MB/PB arrays', Boolean(msRes.sensitivePoints && msRes.sensitivePoints.drekkana22_lagna.lord && msRes.sensitivePoints.navamsa64_lagna.lord && Array.isArray(msRes.sensitivePoints.mrityuBhagaHits) && Array.isArray(msRes.sensitivePoints.pushkaraBhagaHits)));
    const ltSample = J.kpLiveTransit(sampleChart, nowMs, d36524);
    const ktSample = MS.computeKakshaTransit(sampleChart, ltSample);
    check('Prastarashtakavarga Kaksha (3°45′) returns 7 planets w/ 0/1 bindu & /8 signBindus', ktSample.length === 7 && ktSample.every(k => k.kakshaNum >= 1 && k.kakshaNum <= 8 && (k.bindu === 0 || k.bindu === 1) && k.signBindus >= 0 && k.signBindus <= 8));
  }
}

if (failed) { console.log(`\n✗ ${failed} ज्योतिष-टूल जाँच विफल`); process.exit(1); }
console.log('\n✓ ज्योतिष इंजन व पाँचों टूल पेज (en/hg) सही');
