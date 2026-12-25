import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { detectTopics, computeMobileMathFromText } from '../functions/api/kp-chat.js';
import REGIONAL from '../assets/js/regional-i18n.js';

const require = createRequire(import.meta.url);
const Astro = require('../assets/js/astro.js');
const Jyotish = require('../assets/js/jyotish.js');
const sources = ['kundli-i18n.js', 'tools-i18n.js', 'kp-chat-i18n.js', 'regional-i18n.js', 'chart-audit-i18n.js', 'kp-report.js', 'places.js', 'tools-common.js', 'kp-chat.js']
  .map(name => fs.readFileSync(new URL('../assets/js/' + name, import.meta.url), 'utf8'));

function element() {
  return {
    children: [], handlers: {}, attributes: {}, style: {}, dataset: {}, value: '', hidden: false,
    scrollTop: 0, scrollHeight: 500, clientHeight: 300,
    classList: { add() {}, remove() {}, toggle() {} },
    set innerHTML(value) { this.children = []; this.html = value; },
    get innerHTML() { return this.html || ''; },
    appendChild(child) { child.parent = this; this.children.push(child); return child; },
    remove() { if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this); },
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelectorAll() { return []; },
    setAttribute(name, value) { this.attributes[name] = value; },
    getAttribute(name) { return this.attributes[name] || null; },
    getBoundingClientRect() { return { top: this.parent ? 140 : 100 }; },
    scrollTo(options) { this.lastScroll = options; },
    focus() {}, click() { this.clicked = true; }
  };
}

function createChat(search = '?mode=birth&dob=1988-11-14&bt=16:22&city=Delhi', storage = new Map(), language = 'en', withSavedCharts = false, reportOpen = null, consented = true) {
  const ids = ['birth-form', 'horary-form', 'chat-form', 'date', 'time', 'city', 'name', 'no-time',
    'h-num', 'h-date', 'h-time', 'h-city', 'workspace', 'messages', 'empty', 'error', 'input', 'send', 'new-chat', 'mic', 'saved', 'share', 'copied',
    'ayanamsa', 'node-mode', 'calculation-audit', 'export-chart', 'export-status', 'report', 'consent', 'consent-wrap'];
  const elements = Object.fromEntries(ids.map(id => ['kpc-' + id, element()]));
  elements['kpc-consent'].checked = !!consented;
  const requests = [];
  const timers = new Map();
  const alerts = [];
  let timerId = 0;
  const context = {
    Astro, Jyotish, URLSearchParams, AbortController, console,
    document: {
      body: { getAttribute: () => language },
      getElementById: id => elements[id] || null,
      querySelectorAll: () => [],
      createElement: element,
      createTextNode: text => ({ textContent: text })
    },
    location: { pathname: '/' + language + '/kp-chat/', search, origin: 'https://dheerajastroguru.pages.dev' },
    SpeechRecognition: function () {
      context.lastRecognition = this;
      this.start = function () { this.onstart(); };
      this.stop = function () {};
    },
    SpeechSynthesisUtterance: function (text) { this.text = text; },
    speechSynthesis: { cancel() {}, getVoices: () => [], speak(utterance) { context.lastUtterance = utterance; } },
    history: { replaceState(state, title, url) { context.lastUrl = url; } }, navigator: {},
    alert: message => alerts.push(message),
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) },
    setTimeout(callback) { timers.set(++timerId, callback); return timerId; },
    clearTimeout(id) { timers.delete(id); },
    matchMedia: () => ({ matches: true }),
    fetch: (url, options) => new Promise((resolve, reject) => requests.push({ url, options, resolve, reject }))
  };
  context.window = context;
  context.self = context;
  vm.createContext(context);
  if (withSavedCharts) vm.runInContext(fs.readFileSync(new URL('../assets/js/kp-extra.js', import.meta.url), 'utf8'), context);
  for (const source of sources) {
    vm.runInContext(source, context);
    if (reportOpen && context.KpReport) context.KpReport.open = reportOpen;
  }
  assert.deepEqual(alerts, []);
  return {
    context, elements, requests, storage, timers, alerts,
    submit(question) {
      elements['kpc-input'].value = question;
      elements['kpc-chat-form'].handlers.submit({ preventDefault() {} });
    },
    reset() { elements['kpc-new-chat'].handlers.click(); }
  };
}

const flush = () => new Promise(resolve => setImmediate(resolve));
const contentOf = node => node.textContent || (node.children || []).map(contentOf).join('');
const answer = text => ({ ok: true, status: 200, headers: { get: () => 'application/json' }, json: async () => ({ ok: true, answer: text }) });

const topics = detectTopics('मेरी शादी और नौकरी कब होगी? मोबाइल अंक, स्वास्थ्य, विदेश और पिछला अतीत बताएं।');
for (const topic of ['marriage', 'career', 'lifestyle', 'health', 'foreign', 'past_verify']) assert.ok(topics.includes(topic), topic);
assert.ok(detectTopics('2026 past verify').includes('past_verify'));
for (const number of ['9876543210', '+91 98765 43210', '+91-98765-43210', '919876543210', '९८७६५४३२१०']) {
  const result = computeMobileMathFromText('Mobile ' + number + ' lucky?', {});
  assert.equal(result.digits, '9876543210');
  assert.equal(result.compound, 45);
  assert.equal(result.root, 9);
}
assert.equal(computeMobileMathFromText('DOB 1990-08-15', {}), null);
assert.equal(computeMobileMathFromText('12345678901234567890', {}), null);

const chat = createChat();
assert.equal(chat.context.ToolsUI.parseTime('10:30junk'), null);
assert.equal(chat.context.ToolsUI.parseTime('24:00'), null);
assert.equal(chat.context.ToolsUI.parseTime('9:05')[1], 5);
for (const [time, expected] of [['9:05', [9, 5, 0]], ['00:00:00', [0, 0, 0]], ['23:59:59', [23, 59, 59]], ['9:05:07', [9, 5, 7]]]) {
  assert.deepEqual(Array.from(chat.context.ToolsUI.parseTime(time)), expected);
}
for (const time of ['24:00:00', '12:60:00', '12:00:60', '12:00:1', '12:00:01.5', '12:00:01junk', '-1:00:00']) {
  assert.equal(chat.context.ToolsUI.parseTime(time), null, time);
}
{
  const search = '?mode=birth&dob=1995-06-15&bt=09:45:37&city=Delhi';
  const exact = createChat(search, new Map(), 'en', true);
  const birthInput = { year: 1995, month: 6, day: 15, hour: 9, minute: 45, second: 37, tzOffset: 5.5, lat: 28.6139, lon: 77.2090 };
  const expected = Jyotish.kpChart(birthInput, { ayanamsaMode: 'newcomb', nodeMode: 'mean' });
  exact.submit('Explain my career');
  const payload = JSON.parse(exact.requests[0].options.body).chart;
  assert.equal(payload.meta.time, '09:45:37');
  assert.equal(payload.settings.calculationRevision, Jyotish.kpSettings().calculationRevision);
  assert.equal(payload.dataQuality.utc, '1995-06-15T04:15:37.000Z');
  assert.equal(new URL(exact.context.lastUrl, exact.context.location.origin).searchParams.get('bt'), '09:45:37');
  assert.deepEqual(payload.cusps.map(cusp => cusp.subSubLord), expected.cusps.map(cusp => cusp.subSubLord[0].toUpperCase() + cusp.subSubLord.slice(1)));
  assert.deepEqual(payload.timeSensitivity, Jyotish.kpTimeSensitivity(birthInput, { ayanamsaMode: 'newcomb', nodeMode: 'mean' }, Date.parse(payload.timeSensitivity.evaluatedAtUtc)));
  let shared;
  exact.context.ToolsUI.share = (button, copied, route, params) => { shared = params; };
  exact.elements['kpc-share'].handlers.click();
  assert.equal(shared.bt, '09:45:37');
  const savedCharts = exact.context.KpExtra.SavedCharts;
  const entry = savedCharts.list()[0];
  assert.equal(entry.bt, '09:45:37');
  let restore;
  savedCharts.render = (container, onSelect) => { restore = onSelect; };
  exact.elements['kpc-birth-form'].handlers.submit({ preventDefault() {} });
  exact.elements['kpc-time'].value = '00:00';
  restore(entry);
  assert.equal(exact.elements['kpc-time'].value, '09:45:37');
  exact.submit('Explain my career');
  exact.requests.at(-1).resolve(answer('Seconds-aware answer'));
  await flush();
  assert.equal(createChat(search, exact.storage).elements['kpc-messages'].children.length, 0);
  const legacyStorage = new Map(exact.storage);
  for (const [key, value] of exact.storage) {
    if (!key.startsWith('dag_chat_v2_')) continue;
    const legacyParts = JSON.parse(key.slice('dag_chat_v2_'.length));
    delete legacyParts.at(-1).calculationRevision;
    legacyStorage.delete(key);
    legacyStorage.set('dag_chat_v2_' + JSON.stringify(legacyParts), value);
  }
  assert.equal(createChat(search, legacyStorage).elements['kpc-messages'].children.length, 0);
  assert.equal(createChat(search.replace('09:45:37', '09:45:38'), exact.storage).elements['kpc-messages'].children.length, 0);
  savedCharts.save({ ...entry, bt: '09:45:38' });
  assert.equal(savedCharts.list().length, 2);
}
let prevented = false;
chat.elements['kpc-input'].handlers.keydown({ key: 'Enter', isComposing: true, preventDefault() { prevented = true; } });
assert.equal(prevented, false);
chat.submit('When will my career improve?');
assert.equal(chat.elements['kpc-send'].disabled, true);
assert.equal(chat.elements['kpc-messages'].attributes['aria-busy'], 'true');
const oldRequest = chat.requests[0];
chat.reset();
assert.equal(oldRequest.options.signal.aborted, true);
assert.equal(chat.elements['kpc-send'].disabled, false);
chat.submit('What about my business?');
oldRequest.resolve(answer('Stale response'));
await flush();
assert.equal(chat.elements['kpc-messages'].children.length, 2);
assert.equal(chat.elements['kpc-send'].disabled, true);
chat.requests[1].resolve(answer('Current response'));
await flush();
assert.equal(chat.elements['kpc-send'].disabled, false);
assert.equal(chat.elements['kpc-messages'].attributes['aria-busy'], 'false');
assert.equal(chat.elements['kpc-messages'].lastScroll.behavior, 'auto');
assert.equal(chat.elements['kpc-messages'].lastScroll.top, 30);
assert.equal(chat.timers.size, 0);
const saved = JSON.parse([...chat.storage.values()][0]);
assert.equal(saved[0].text, 'What about my business?');
assert.equal(saved[1].text, 'Current response');

chat.submit('Please retry my question');
chat.requests[2].reject(new Error('Offline'));
await flush();
assert.equal(chat.elements['kpc-input'].value, 'Please retry my question');
assert.equal(chat.elements['kpc-send'].disabled, false);
chat.submit('Slow question');
const slowRequest = chat.requests[3];
slowRequest.options.signal.addEventListener('abort', () => slowRequest.reject(new Error('Aborted')));
[...chat.timers.values()][0]();
await flush();
assert.match(chat.elements['kpc-error'].textContent, /taking too long/);
assert.equal(chat.elements['kpc-input'].value, 'Slow question');
assert.equal(chat.elements['kpc-send'].disabled, false);
chat.submit('Empty response question');
chat.requests[4].resolve(answer('   '));
await flush();
assert.match(chat.elements['kpc-error'].textContent, /empty answer/);

const noTime = createChat('?mode=birth&dob=1988-11-14&bt=16:22&city=Delhi&noTime=1', chat.storage);
assert.equal(noTime.elements['kpc-messages'].children.length, 0);
const hindiCity = createChat('?mode=birth&dob=1988-11-14&bt=16:22&city=' + encodeURIComponent('दिल्ली'), chat.storage);
assert.equal(hindiCity.elements['kpc-messages'].children.length, 0);

const horary = createChat('?mode=horary&h=108&city=Delhi&date=2026-12-01&time=09:30');
horary.submit('What happens next?');
const horaryPayload = JSON.parse(horary.requests[0].options.body);
assert.equal(horaryPayload.chart.meta.date, '2026-12-01');
assert.equal(horaryPayload.chart.meta.time, '09:30');
horary.reset();
horary.requests[0].resolve(answer('Ignored'));
await flush();

const exactHorary = createChat('?mode=horary&h=108&city=Delhi&date=2026-12-01&time=09:30:43');
exactHorary.submit('Explain this horary chart');
const exactHoraryPayload = JSON.parse(exactHorary.requests[0].options.body).chart;
assert.equal(exactHoraryPayload.meta.time, '09:30:43');
assert.equal(exactHoraryPayload.dataQuality.utc, '2026-12-01T04:00:43.000Z');
assert.equal(new URL(exactHorary.context.lastUrl, exactHorary.context.location.origin).searchParams.get('time'), '09:30:43');
exactHorary.reset();
exactHorary.requests[0].resolve(answer('Ignored'));
await flush();

const extraContext = { window: { localStorage: chat.context.localStorage } };
vm.runInNewContext(fs.readFileSync(new URL('../assets/js/kp-extra.js', import.meta.url), 'utf8'), extraContext);
const charts = extraContext.window.KpExtra.SavedCharts;
charts.save({ dob: '1988-11-14', bt: '12:00', city: 'Delhi', noTime: true });
charts.save({ dob: '1988-11-14', bt: '12:00', city: 'Delhi', noTime: false });
assert.equal(charts.list().length, 2);
assert.equal(charts.list().filter(chart => chart.noTime).length, 1);

for (const [code, data] of Object.entries(REGIONAL)) {
  const native = createChat(undefined, chat.storage, code);
  assert.equal(native.elements['kpc-messages'].children.length, 0, code + ' must not restore English history');
  assert.equal(native.context.ToolsUI.PREFIX, code === 'or' ? '/or' : '');
  assert.equal(native.context.ToolsUI.K.rashis[0], data.rashis[0]);
  assert.equal(native.context.ToolsUI.I.vals.lord.Sun, data.planets[0]);
  native.submit('hi');
  const greeting = native.elements['kpc-messages'].children[1];
  assert.equal(contentOf(greeting.children[1]), data.text.greeting);
  const feedback = greeting.children.find(child => child.className === 'kpc-feedback at-actions');
  feedback.children.find(child => child.className.includes('kpc-speak-btn')).handlers.click();
  assert.equal(native.context.lastUtterance.lang, data.locale);
  native.elements['kpc-mic'].handlers.click();
  assert.equal(native.context.lastRecognition.lang, data.locale);
  native.submit(data.questions[0]);
  assert.equal(JSON.parse(native.requests[0].options.body).lang, code);
  native.requests[0].resolve(answer(data.text.greeting));
  await flush();
  const sameLanguage = createChat(undefined, native.storage, code);
  assert.equal(sameLanguage.elements['kpc-messages'].children.length, 0, code + ' must always open a fresh empty chat');
}

{
  const chat = createChat();
  const pending = [];
  chat.context.ToolsUI.resolvePlace = (input, date, time, callback) => pending.push(callback);
  const form = chat.elements['kpc-birth-form'];
  const submitForm = () => form.handlers.submit({ preventDefault() {} });
  chat.elements['kpc-name'].value = 'First';
  submitForm();
  chat.elements['kpc-name'].value = 'Second';
  submitForm();
  pending[1]({ lat: 0, lon: 0, tz: 'UTC', tzOffset: 0 });
  chat.elements['kpc-name'].value = 'Unsubmitted edit';
  pending[0]({ lat: 10, lon: 20, tz: 'UTC', tzOffset: 0 });
  chat.submit('Explain my chart');
  const payload = JSON.parse(chat.requests[0].options.body);
  assert.equal(payload.chart.meta.name, 'Second');
  assert.equal(payload.chart.dataQuality.lat, 0);
  assert.equal(payload.chart.meta.ephemeris, Astro.ephemerisEngine());
  assert.equal(payload.chart.timeSensitivity.method, 'sampled-utc-perturbation-v1');
  assert.equal(payload.chart.timeSensitivity.sampleOffsetsMinutes.length, 7);
  chat.elements['kpc-birth-form'].handlers.change();
  assert.equal(chat.elements['kpc-workspace'].hidden, true);
  assert.equal(chat.requests[0].options.signal.aborted, true);
}

console.log('✓ Chart load ordering, input snapshots, zero coordinates, provenance and invalidation on form edits');
{
  const chat = createChat();
  chat.elements['kpc-date'].value = '2099-01-01';
  chat.elements['kpc-birth-form'].handlers.submit({ preventDefault() {} });
  assert.equal(chat.alerts.length, 1);
  assert.equal(chat.elements['kpc-workspace'].hidden, true);
  chat.submit('Read my future birth chart');
  assert.equal(chat.requests.length, 0);
}
console.log('✓ Future birth inputs rejected without retaining the old chart');
{
  const chat = createChat('?mode=birth&dob=1995-04-15&bt=10:20:31&city=Delhi&ayanamsa=old&nodeMode=true', new Map(), 'en', true);
  chat.submit('Explain this synthetic chart');
  const chart = JSON.parse(chat.requests[0].options.body).chart;
  assert.equal(chart.settings.ayanamsaMode, 'old');
  assert.equal(chart.settings.nodeMode, 'true');
  assert.equal(chart.dasha.yearLengthDays, 365.2425);
  assert.equal(chart.dasha.displayTimezone, 'Asia/Kolkata');
  assert.equal(chart.dasha.activePeriods.length, 5);
  for (const period of chart.dasha.activePeriods) {
    assert.ok(Number.isFinite(Date.parse(period.startUtc)));
    assert.ok(Date.parse(period.endUtc) > Date.parse(period.startUtc));
  }
  assert.ok(Number.isFinite(chart.meta.julianDay));
  assert.ok(Number.isFinite(chart.meta.ayanamsaDegrees));
  assert.ok(chart.cusps.every(cusp => Number.isFinite(cusp.longitudeDegrees)));
  assert.ok(chart.planets.every(planet => Number.isFinite(planet.longitudeDegrees)));
  assert.ok(chat.elements['kpc-calculation-audit'].innerHTML.includes('365.2425'));
  const saved = chat.context.KpExtra.SavedCharts.list()[0];
  assert.equal(saved.ayanamsaMode, 'old');
  assert.equal(saved.nodeMode, 'true');
  const shared = new URL(chat.context.lastUrl, chat.context.location.origin);
  assert.equal(shared.searchParams.get('ayanamsa'), 'old');
  assert.equal(shared.searchParams.get('nodeMode'), 'true');
  let downloaded;
  const revoked = [];
  const anchors = [];
  chat.context.Blob = Blob;
  chat.context.URL = { createObjectURL(blob) { downloaded = blob; return 'blob:local-chart'; }, revokeObjectURL(url) { revoked.push(url); } };
  chat.context.document.body.appendChild = anchor => { anchors.push(anchor); return anchor; };
  const countBefore = chat.requests.length;
  chat.elements['kpc-export-chart'].handlers.click();
  const snapshot = JSON.parse(await downloaded.text());
  assert.equal(snapshot.schema, 'dheeraj-chart-audit-v1');
  assert.deepEqual(snapshot.chart, chart);
  assert.ok(!JSON.stringify(snapshot).includes('Explain this synthetic chart'));
  assert.ok(!('messages' in snapshot) && !('apiKey' in snapshot) && !('shareUrl' in snapshot));
  assert.equal(chat.requests.length, countBefore);
  assert.equal(anchors[0].download, 'dheeraj-chart-audit.json');
  assert.equal(anchors[0].clicked, true);
  for (const callback of [...chat.timers.values()]) callback();
  assert.deepEqual(revoked, ['blob:local-chart']);
  downloaded = null;
  chat.elements['kpc-birth-form'].handlers.change();
  chat.elements['kpc-export-chart'].handlers.click();
  assert.equal(downloaded, null);
  const unsupported = createChat('?mode=birth&dob=1995-04-15&bt=10:20&city=Delhi');
  unsupported.elements['kpc-export-chart'].handlers.click();
  assert.equal(unsupported.elements['kpc-export-status'].hidden, false);
}
console.log('✓ Alternate settings persist; numeric audit and private local export expose all five UTC dasha intervals');
{
  const chat = createChat('?mode=horary&h=108&city=Delhi&date=2026-12-01&time=09:30&ayanamsa=straight&nodeMode=true');
  chat.submit('Explain this horary chart');
  const chart = JSON.parse(chat.requests[0].options.body).chart;
  assert.equal(chart.settings.ayanamsaMode, 'straight');
  assert.equal(chart.settings.nodeMode, 'true');
  const pending = [];
  chat.context.ToolsUI.resolvePlace = (input, date, time, callback) => pending.push(callback);
  chat.elements['kpc-horary-form'].handlers.submit({ preventDefault() {} });
  chat.elements['kpc-ayanamsa'].value = 'old';
  chat.elements['kpc-node-mode'].value = 'mean';
  pending[0]({ lat: 0, lon: 0, tz: 'UTC', tzOffset: 0 });
  chat.submit('Explain the updated chart');
  const updated = JSON.parse(chat.requests[1].options.body).chart;
  assert.equal(updated.settings.ayanamsaMode, 'straight');
  assert.equal(updated.settings.nodeMode, 'true');
  assert.equal(updated.dataQuality.lat, 0);
}
console.log('✓ Horary settings survive URL loading and asynchronous place resolution');
{
  const storage = new Map();
  const chat = createChat('?mode=birth&dob=1995-04-15&bt=10:20&city=Delhi', storage, 'en', true);
  const saved = chat.context.KpExtra.SavedCharts;
  const entry = { dob: '2000-01-01', bt: '12:00:01', city: 'Synthetic', lat: 0, lon: 0, tz: 'UTC' };
  saved.save(entry);
  saved.save({ ...entry, ayanamsaMode: 'old', nodeMode: 'true' });
  saved.save({ ...entry, lon: 1 });
  const entries = saved.list().filter(item => item.dob === entry.dob);
  assert.equal(entries.length, 3);
  assert.equal(entries.filter(item => item.lat === 0 && item.lon === 0).length, 2);
  saved.save(entry);
  assert.equal(saved.list().filter(item => item.dob === entry.dob).length, 3);
}
console.log('✓ Saved charts retain zero coordinates and separate coordinates and calculation conventions');
{
  const chat = createChat('?mode=birth&dob=1995-04-15&bt=10:20:31&city=Delhi&ayanamsa=old&nodeMode=true');
  let source, language, closed = 0;
  chat.context.KpReport.open = (snapshot, code) => { source = snapshot; language = code; return { close() { closed++; } }; };
  chat.elements['kpc-report'].handlers.click();
  assert.equal(language, 'en');
  assert.equal(source.chart.meta.time, '10:20:31');
  assert.equal(source.chart.settings.ayanamsaMode, 'old');
  assert.equal(source.chart.settings.nodeMode, 'true');
  assert.equal(source.dasha.antaras.length, 9);
  assert.ok(source.dasha.pranas.length > 0);
  assert.ok(source.dasha.currentMaha.startMs <= source.referenceUtcMs);
  assert.ok(source.dasha.currentMaha.endMs > source.referenceUtcMs);
  assert.equal(chat.requests.length, 0);
  source = null;
  chat.elements['kpc-birth-form'].handlers.change();
  assert.equal(closed, 1);
  chat.elements['kpc-report'].handlers.click();
  assert.equal(source, null);
  const noTime = createChat('?mode=birth&dob=1995-04-15&noTime=1&city=Delhi');
  let captured;
  noTime.context.KpReport.open = snapshot => { captured = snapshot; return { close() {} }; };
  noTime.elements['kpc-report'].handlers.click();
  assert.equal(captured.chart.timeUnknown, true);
  const horary = createChat('?mode=horary&h=108&city=Delhi&date=2026-12-01&time=09:30:43');
  horary.context.KpReport.open = snapshot => { captured = snapshot; return { close() {} }; };
  horary.elements['kpc-report'].handlers.click();
  assert.equal(captured.chart.mode, 'horary');
  assert.equal(new Date(captured.referenceUtcMs).toISOString(), '2026-12-01T04:00:43.000Z');
  let automatic = 0;
  const handoff = createChat('?mode=birth&dob=1995-04-15&bt=10:20:31&city=Synthetic&lat=0&lon=0&tz=UTC&ayanamsa=straight&nodeMode=true&report=1', new Map(), 'en', false, snapshot => {
    automatic++;
    assert.equal(snapshot.chart.dataQuality.lat, 0);
    assert.equal(snapshot.chart.dataQuality.lon, 0);
    assert.equal(snapshot.chart.settings.ayanamsaMode, 'straight');
    return { close() {} };
  });
  assert.equal(automatic, 1);
  assert.equal(handoff.requests.length, 0);
  assert.equal(handoff.elements['kpc-birth-form'].handlers.submit({ preventDefault() {} }), undefined);
  assert.equal(automatic, 1);
}
console.log('✓ PDF report snapshot preserves seconds/settings/reference time, stays local and invalidates with edited birth data');
console.log('✓ Chat regressions: Hindi routing, mobile sums, request isolation, retries, timeout, IME, scroll, history and unknown-time charts');
console.log('✓ Odia, Marathi, Gujarati, Bengali: native UI, greeting, API language, voice locale and isolated history');
