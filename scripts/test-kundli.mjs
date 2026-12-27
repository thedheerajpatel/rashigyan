// एक छोटा DOM-शिम: kundli.js को तीनों भाषाओं में चलाकर submit → render फ़्लो जाँचता है।
// (कोई ब्राउज़र/डिपेंडेंसी नहीं – सिर्फ़ Node)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const astro = require(path.join(ROOT, 'assets/js/astro.js'));
const i18nSrc = fs.readFileSync(path.join(ROOT, 'assets/js/kundli-i18n.js'), 'utf8');
const kundliSrc = fs.readFileSync(path.join(ROOT, 'assets/js/kundli.js'), 'utf8');
const placesSrc = fs.readFileSync(path.join(ROOT, 'assets/js/places.js'), 'utf8');
const regionalSrc = fs.readFileSync(path.join(ROOT, 'assets/js/regional-i18n.js'), 'utf8');

let failed = 0;
function check(name, ok, extra = '') {
  console.log(`  ${ok ? '✓' : '✗'} ${name}${extra ? ' – ' + extra : ''}`);
  if (!ok) failed++;
}

const cases = [
  { lang: 'en', pathname: '/kundli/', expectLang: 'en', kpChatLink: '/kp-chat/' },
  { lang: 'hg', pathname: '/hinglish/kundli/', expectLang: 'hg', kpChatLink: '/hinglish/kp-chat/' },
  { lang: 'hi', pathname: '/hi/kundli/', expectLang: 'hi', kpChatLink: '/hi/kp-chat/' },
  { lang: 'or', pathname: '/or/kundli/', expectLang: 'or', kpChatLink: '/or/kp-chat/' },
  { lang: 'en', pathname: '/rashigyan/kundli/', expectLang: 'en', kpChatLink: '/rashigyan/kp-chat/' },
  { lang: 'hg', pathname: '/rashigyan/hinglish/kundli/', expectLang: 'hg', kpChatLink: '/rashigyan/hinglish/kp-chat/' }
];

for (const tc of cases) {
  console.log(`\n[${tc.lang}] ${tc.pathname}`);
  const els = {};
  const ids = ['kundli-form', 'k-name', 'k-chart', 'k-basic', 'k-planets', 'k-dasha', 'k-mangal', 'k-gem', 'kundli-result'];
  for (const id of ids) {
    els[id] = { id, innerHTML: '', hidden: id === 'kundli-result', value: id === 'k-name' ? 'Rahul' : '', scrollIntoView() {} };
  }
  let submitHandler = null;
  // असली HTMLFormElement की तरह: form.name एक string है, input नहीं
  const form = {
    name: '',
    day: { value: '15' }, month: { value: '8' }, year: { value: '1990' },
    hour: { value: '10' }, minute: { value: '30' }, city: { value: tc.lang === 'hi' ? 'दिल्ली' : 'Delhi' },
    addEventListener(type, fn) { if (type === 'submit') submitHandler = fn; }
  };
  els['kundli-form'] = form;
  const alerts = [];
  const sandbox = {
    window: { Astro: astro },
    document: {
      body: { getAttribute: k => (k === 'data-lang' ? tc.lang : null) },
      getElementById: id => els[id] || null
    },
    location: { pathname: tc.pathname },
    alert: msg => alerts.push(msg),
    console
  };
  sandbox.window.document = sandbox.document;
  const run = new Function('window', 'document', 'location', 'alert', 'Astro', placesSrc + '\n' + i18nSrc + '\n' + (tc.lang === 'or' ? regionalSrc + '\n' : '') + kundliSrc);
  run(sandbox.window, sandbox.document, sandbox.location, sandbox.alert, astro);

  check('submit हैंडलर मिला', typeof submitHandler === 'function');
  if (typeof submitHandler !== 'function') continue;
  let thrown = null;
  try { submitHandler({ preventDefault() {} }); } catch (e) { thrown = e; }
  check('कोई exception नहीं', !thrown, thrown ? thrown.message : '');
  check('कोई alert नहीं', alerts.length === 0, alerts.join(' | '));
  check('result दिखा', els['kundli-result'].hidden === false);
  const chart = els['k-chart'].innerHTML;
  check('चार्ट SVG बना', chart.startsWith('<svg') && chart.includes('</svg>') && chart.includes('<text'));
  check('नाम दिखा', els['k-basic'].innerHTML.includes('Rahul'));
  check('9 ग्रहों की टेबल', (els['k-planets'].innerHTML.match(/<tr>/g) || []).length === 10, String((els['k-planets'].innerHTML.match(/<tr>/g) || []).length));
  check('महादशा 4 पंक्तियाँ', (els['k-dasha'].innerHTML.match(/<tr>/g) || []).length === 5);
  check('मंगल दोष बॉक्स भरा', els['k-mangal'].innerHTML.length > 20);
  check('KP AI लिंक प्रीफ़िक्स सही', els['k-gem'].innerHTML.includes(`href="${tc.kpChatLink}"`), (els['k-gem'].innerHTML.match(/href="[^"]*"/) || [''])[0]);
  check('कोई {token} नहीं बचा', !/\{[a-zA-Z]+\}/.test(els['k-basic'].innerHTML + els['k-planets'].innerHTML + els['k-dasha'].innerHTML + els['k-mangal'].innerHTML + els['k-gem'].innerHTML));
  const langWords = {
    hi: ['लग्न', 'चन्द्र राशि', 'महादशा', 'गुरु जी'],
    en: ['Lagna', 'Moon sign', 'Mahadasha', 'Ask Guru Ji'],
    hg: ['Lagna', 'Chandra rashi', 'Mahadasha', 'Guru Ji'],
    or: ['ଲଗ୍ନ', 'ଚନ୍ଦ୍ର ରାଶି', 'ମହାଦଶା', 'AI ଗୁରୁଙ୍କୁ']
  }[tc.lang];
  const all = els['k-basic'].innerHTML + els['k-mangal'].innerHTML + els['k-gem'].innerHTML;
  check('भाषा-शब्द सही (' + langWords[0] + ')', langWords.every(w => all.includes(w) || els['k-dasha'].innerHTML.includes(w)), langWords.filter(w => !all.includes(w) && !els['k-dasha'].innerHTML.includes(w)).join(','));
  if (tc.lang === 'or') {
    check('Odia में कोई Hindi Devanagari फ़ॉलबैक नहीं', !/[\u0900-\u0963\u0966-\u097f]/.test(all + els['k-planets'].innerHTML));
  }
}

// खाली तिथि → localized alert, कोई render नहीं
console.log('\n[edge] खाली तिथि');
{
  const els = { 'kundli-form': { name: '', day: { value: '' }, month: { value: '1' }, year: { value: '' }, hour: { value: '10' }, minute: { value: '0' }, city: { value: '' }, addEventListener(t, fn) { if (t === 'submit') this._fn = fn; } }, 'kundli-result': { hidden: true }, 'k-name': { value: '' } };
  const alerts = [];
  const sandbox = { window: { Astro: astro }, document: { body: { getAttribute: () => 'en' }, getElementById: id => els[id] || { innerHTML: '', hidden: true, scrollIntoView() {} } }, location: { pathname: '/kundli/' }, alert: m => alerts.push(m), console };
  new Function('window', 'document', 'location', 'alert', 'Astro', i18nSrc + '\n' + kundliSrc)(sandbox.window, sandbox.document, sandbox.location, sandbox.alert, astro);
  els['kundli-form']._fn({ preventDefault() {} });
  check('localized alert (English)', alerts.length === 1 && /date|birth/i.test(alerts[0]), alerts[0]);
}

if (failed) { console.log(`\n✗ ${failed} कुंडली-फ़्लो जाँच विफल`); process.exit(1); }
console.log('\n✓ कुंडली फ़्लो (en/hg) सही');
