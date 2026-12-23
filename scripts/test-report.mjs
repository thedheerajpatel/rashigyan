import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Jyotish = require('../assets/js/jyotish.js');
const Report = require('../assets/js/kp-report.js');
const reportSource = fs.readFileSync(new URL('../assets/js/kp-report.js', import.meta.url), 'utf8');
const extraSource = fs.readFileSync(new URL('../assets/js/kp-extra.js', import.meta.url), 'utf8');
const extraContext = { window: {} };
vm.runInNewContext(extraSource, extraContext);
const extra = extraContext.window.KpExtra;
const input = { year: 1995, month: 4, day: 15, hour: 10, minute: 20, second: 31, lat: 28.6, lon: 77.2, tzOffset: 5.5 };
const birthMs = Date.UTC(1995, 3, 15, 10, 20, 31) - 19800000;
const referenceUtcMs = Date.UTC(2026, 11, 23, 12);
const cap = value => value.charAt(0).toUpperCase() + value.slice(1);

function source(options = {}) {
  const result = Jyotish.kpChart({ ...input, ...options.input }, options.settings);
  const dasha = Jyotish.kpDasha(result.planets.find(planet => planet.key === 'moon').lon, birthMs, referenceUtcMs);
  const ruling = Jyotish.kpRuling(input, options.settings);
  const positions = result.planets.map(planet => ({ planet: cap(planet.key), sign: extra.rashiLabel(planet.rashi, 'en'), deg: extra.dmsShort(planet.lon), longitudeDegrees: planet.lon, signLord: cap(planet.signLord), starLord: cap(planet.starLord), subLord: cap(planet.subLord), subSubLord: cap(planet.subSubLord), house: planet.house, retrograde: planet.retro }));
  const cusps = result.cusps.map(cusp => ({ house: cusp.house, sign: extra.rashiLabel(cusp.rashi, 'en'), deg: extra.dmsShort(cusp.lon), longitudeDegrees: cusp.lon, signLord: cap(cusp.signLord), starLord: cap(cusp.starLord), subLord: cap(cusp.subLord), subSubLord: cap(cusp.subSubLord) }));
  const chart = {
    mode: options.mode || 'birth', settings: Jyotish.kpSettings(result),
    timeUnknown: !!options.timeUnknown,
    meta: { name: options.name || 'Synthetic Example', date: '1995-04-15', time: '10:20:31', city: 'Synthetic location', julianDay: result.jd, ayanamsaDegrees: result.ayanamsa, ephemeris: 'astronomy-engine (VSOP87+ELP)', houseSystem: result.fallback ? 'Equal (polar fallback)' : 'Placidus' },
    dataQuality: { utc: new Date(birthMs).toISOString(), lat: 28.6, lon: 77.2, timezone: 'Asia/Kolkata', tzOffset: 5.5, timeAccuracy: 'synthetic test', houseFallback: result.fallback },
    planets: positions, cusps,
    rulingPlanets: { roles: Object.fromEntries(ruling.items.map(item => [item.role, cap(item.lord)])) },
    significators: result.sig.map(item => ({ house: item.house, houseLord: cap(item.lord), levelA_starLordsOfOccupants: item.a.map(cap), levelB_occupants: item.b.map(cap), levelC_starLordOfHouseLord: item.c.map(cap), levelD_houseLord: item.d.map(cap) }))
  };
  return { chart, result, dasha, referenceUtcMs };
}

const original = source({ settings: { ayanamsaMode: 'old', nodeMode: 'true' } });
const unchanged = JSON.stringify(original);
const model = Report.buildModel(original, Jyotish);
assert.equal(JSON.stringify(original), unchanged);
assert.equal(model.periods.length, 9);
assert.equal(model.chart.settings.ayanamsaMode, 'old');
assert.equal(model.chart.settings.nodeMode, 'true');
for (const group of model.periods) {
  assert.ok(group.bhuktis.length > 0 && group.bhuktis.length <= 9);
  assert.ok(Math.abs(group.bhuktis[0].startMs - group.maha.startMs) < 1);
  assert.ok(Math.abs(group.bhuktis.at(-1).endMs - group.maha.endMs) < 1);
  for (const [index, period] of group.bhuktis.entries()) {
    assert.ok(period.endMs > period.startMs);
    if (index) assert.ok(Math.abs(period.startMs - group.bhuktis[index - 1].endMs) < 1);
  }
}
for (const [list, parent] of [['antaras', 'currentBhukti'], ['sookshmas', 'currentAntara'], ['pranas', 'currentSookshma']]) {
  assert.ok(model.dasha[list].length > 0);
  assert.ok(Math.abs(model.dasha[list][0].startMs - model.dasha[parent].startMs) < 1);
  assert.ok(Math.abs(model.dasha[list].at(-1).endMs - model.dasha[parent].endMs) < 1);
}
const html = Report.render(model, extra);
assert.equal((html.match(/<svg /g) || []).length, 3);
assert.ok(html.includes('reportBg-kp') && html.includes('reportBg-lagna') && html.includes('reportBg-chandra'));
assert.ok(!html.includes('undefined') && !html.includes('NaN'));
for (const section of ['Bhava cusps', 'Planetary positions', 'Ruling Planets', 'D9 &amp; D10', 'Active five-level', 'Mahadasha &amp; Bhukti', 'Detailed periods']) assert.ok(html.includes(section), section);
assert.ok(html.includes('365.2425') && html.includes('365.25'));
assert.ok(html.includes('10:20:31'));
assert.ok(html.includes(new Date(birthMs).toISOString()));
assert.ok(html.includes(model.referenceUtc));
for (const planet of model.chart.planets) assert.ok(html.includes(planet.longitudeDegrees.toFixed(8)));
for (const cusp of model.chart.cusps) assert.ok(html.includes(cusp.longitudeDegrees.toFixed(8)));
original.chart.meta.name = 'Changed after preview';
assert.equal(Report.render(model, extra), html);
console.log('✓ Report: immutable synthetic snapshot, three vector charts, 9 planets, 12 cusps, D9/D10 and full MD/Bhukti boundaries');

const malicious = source({ name: '<img src=x onerror="alert(1)"> हिंदी বাংলা ગુજરાતી ଓଡ଼ିଆ मराठी' });
malicious.chart.conversation = 'PRIVATE_CHAT_SENTINEL';
malicious.chart.apiKey = 'PRIVATE_KEY_SENTINEL';
const standalone = Report.documentHtml(Report.buildModel(malicious, Jyotish), extra);
assert.ok(standalone.includes('&lt;img src=x'));
assert.ok(standalone.includes('हिंदी বাংলা ગુજરાતી ଓଡ଼ିଆ मराठी'));
assert.ok(!/<script|<iframe|<img |<link /i.test(standalone));
assert.ok(!standalone.includes('PRIVATE_CHAT_SENTINEL') && !standalone.includes('PRIVATE_KEY_SENTINEL'));
assert.ok(standalone.includes('charset="utf-8"') && standalone.includes('@page{size:A4'));
assert.ok(Report.styles.includes('body.kp-report-print> :not(#kp-report-dialog)'));
assert.ok(Report.styles.includes('thead{display:table-header-group}'));
assert.ok(Report.styles.includes('break-inside:avoid'));
assert.throws(() => Report.buildModel(null, Jyotish));
assert.throws(() => Report.buildModel({ ...source(), referenceUtcMs: NaN }, Jyotish));
assert.throws(() => Report.buildModel({ ...source(), referenceUtcMs: null }, Jyotish));
console.log('✓ Report: escaped names, Unicode preserved, no chat/keys/external scripts; A4 repeated headings and safe page breaks');

const unknownModel = Report.buildModel(source({ timeUnknown: true }), Jyotish);
const unknown = Report.render(unknownModel, extra);
assert.equal(unknownModel.periods.length, 0);
assert.ok(unknown.includes('BIRTH TIME UNKNOWN'));
assert.ok(!unknown.includes('<svg ') && !unknown.includes('4. Bhava cusps') && !unknown.includes('7. Active five-level') && !unknown.includes('6. D9'));
assert.ok(unknown.includes('Uncertain'));
const polar = Report.render(Report.buildModel(source({ input: { lat: 75 } }), Jyotish), extra);
assert.ok(polar.includes('POLAR FALLBACK') && polar.includes('Equal (polar fallback)'));
const horary = Report.render(Report.buildModel(source({ mode: 'horary' }), Jyotish), extra);
assert.ok(horary.includes('HORARY CHART') && horary.includes('not a natal birth chart'));
console.log('✓ Report: unknown-time sections withheld; polar and horary limitations remain visible');

function ui(native = true) {
  const classes = new Set();
  const children = [];
  const downloads = [];
  const timers = [];
  const revoked = [];
  let blob, printed = 0, restored = 0;
  const context = { Jyotish, KpExtra: extra, Blob, console,
    URL: { createObjectURL(value) { blob = value; return 'blob:report'; }, revokeObjectURL(value) { revoked.push(value); } },
    setTimeout(callback) { timers.push(callback); },
    print() { printed++; },
    fetch() { throw new Error('Report must not make a network request'); }
  };
  function element(tag) {
    const controls = new Map();
    const node = { tag, handlers: {}, attributes: {}, hidden: false, classes: new Set(),
      classList: { add(value) { node.classes.add(value); }, remove(value) { node.classes.delete(value); } },
      setAttribute(key, value) { node.attributes[key] = value; },
      addEventListener(type, callback) { node.handlers[type] = callback; },
      querySelector(selector) { if (!controls.has(selector)) controls.set(selector, element('button')); return controls.get(selector); },
      focus() { context.document.activeElement = node; },
      click() { downloads.push(node); },
      remove() { const index = children.indexOf(node); if (index >= 0) children.splice(index, 1); },
      close() { node.open = false; if (node.handlers.close) node.handlers.close(); }
    };
    if (native) node.showModal = () => { node.open = true; };
    return node;
  }
  context.document = { activeElement: { focus() { restored++; } },
    body: { classList: { add(value) { classes.add(value); }, remove(value) { classes.delete(value); } }, appendChild(node) { children.push(node); } },
    createElement: element
  };
  context.window = context;
  vm.runInNewContext(reportSource, context);
  const handle = context.KpReport.open(source(), 'en');
  const dialog = children[0];
  return { context, children, downloads, timers, revoked, classes, dialog, handle,
    get blob() { return blob; }, get printed() { return printed; }, get restored() { return restored; } };
}

const browser = ui();
assert.ok(browser.classes.has('kp-report-print'));
assert.equal(browser.dialog.open, true);
browser.dialog.querySelector('[data-report-print]').handlers.click();
assert.equal(browser.printed, 1);
browser.dialog.querySelector('[data-report-download]').handlers.click();
assert.equal(browser.downloads[0].download, 'dheeraj-kp-verification-report.html');
assert.ok((await browser.blob.text()).includes('KP Kundli'));
for (const timer of browser.timers) timer();
assert.deepEqual(browser.revoked, ['blob:report']);
assert.equal(browser.children.length, 1);
browser.context.print = undefined;
browser.dialog.querySelector('[data-report-print]').handlers.click();
assert.equal(browser.dialog.querySelector('[data-report-status]').hidden, false);
browser.handle.close();
browser.handle.close();
assert.equal(browser.children.length, 0);
assert.equal(browser.classes.size, 0);
assert.equal(browser.restored, 1);
const fallback = ui(false);
assert.ok(fallback.dialog.classes.has('report-fallback'));
fallback.dialog.handlers.keydown({ key: 'Escape', preventDefault() {} });
assert.equal(fallback.children.length, 0);
assert.equal(fallback.classes.size, 0);
for (const code of ['hi', 'en', 'hg', 'or', 'mr', 'gu', 'bn']) assert.ok(Report.copy[code].button && Report.copy[code].note && Report.copy[code].unavailable);
console.log('✓ Report: local print/download, unsupported-print guidance, object URL cleanup, modal/fallback Escape and focus restoration');
