// Step 3 verification suite (22nd suite): AI Astrologer upgrades
// 1. Natural idiomatic Odia & Hindi directives (no robotic calques, proper Odia ordinals 4ର୍ଥ/12ଶ)
// 2. Single clarifying question rule + strict 5-part format + no fear/guarantee guardrails
// 3. Fixed bDateEl/bTimeEl/bCityEl clientContext lookup (actually reaches /api/kp-chat)
// 4. Device-remembered chart auto-load via SharedBirth (no URL params needed)
// 5. Fresh chat on open + one-tap #kpc-restore-bar (Continue chat restores history, Start fresh clears)
// 6. SW cache bumped to dag-v20 & #kpc-restore-bar present in all 4 built /kp-chat/ pages
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { onRequestPost as chatPost } from '../functions/api/kp-chat.js';
import { resetMemoryLimits } from '../functions/lib/rate-limit.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const Astro = require(path.join(ROOT, 'assets/js/astro.js'));
const Jyotish = require(path.join(ROOT, 'assets/js/jyotish.js'));

// 1. Natural Odia & Hindi system instructions + single clarifying question rule
const chart = { mode: 'birth', cusps: [], planets: [], timeUnknown: false };
for (const [lang, mustHave] of [
  ['or', ['everyday spoken Odia', '4ର୍ଥ', '12ଶ', 'never write 4ମ or 12ମ', 'at most ONE polite, concise clarifying question']],
  ['hi', ['स्वाभाविक हिन्दी', 'मशीनी अनुवाद', 'at most ONE polite, concise clarifying question']]
]) {
  resetMemoryLimits();
  let sys = '';
  const r = await chatPost({
    request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.103.5' },
      body: JSON.stringify({ aiConsent: true, lang, question: 'Career?', chart })
    }),
    env: { AI: { async run(_m, opts) { sys = opts.messages[0].content; return { response: 'OK' }; } } }
  });
  assert.equal(r.status, 200);
  for (const s of mustHave) assert.ok(sys.includes(s), `${lang} system instruction missing "${s}"`);
  for (const part of ['Short Answer', 'Chart Evidence (Planet · House · Dasha)', 'Time Window', 'Uncertainty', 'Free Remedy']) {
    assert.ok(sys.includes(part), `${lang} missing 5-part heading "${part}"`);
  }
}
console.log('✓ Natural Odia & Hindi prompt directives, ordinals & single clarifying question verified');

// 2. Built /kp-chat/ pages contain #kpc-restore-bar & SW dag-v20
for (const rel of ['kp-chat/index.html', 'hinglish/kp-chat/index.html', 'hi/kp-chat/index.html', 'or/kp-chat/index.html']) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
  assert.ok(html.includes('id="kpc-restore-bar"'), `${rel} missing #kpc-restore-bar`);
}
const sw = fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8');
assert.match(sw, /const CACHE = 'dag-v(?:2[0-9]|[3-9]\d+)';/, 'dist/sw.js must be dag-v20+');
console.log('✓ All 4 /kp-chat/ pages contain #kpc-restore-bar & SW is dag-v20+');

// 3. VM test: SharedBirth auto-load, fixed clientContext lookup, fresh chat + restore banner
const sources = ['kundli-i18n.js', 'tools-i18n.js', 'kp-chat-i18n.js', 'regional-i18n.js', 'chart-audit-i18n.js', 'kp-report.js', 'places.js', 'tools-common.js', 'kp-chat.js']
  .map(n => fs.readFileSync(path.join(ROOT, 'assets/js', n), 'utf8'));

function mkEl(id = '') {
  return {
    id, children: [], handlers: {}, attrs: {}, style: {}, dataset: {}, value: '', hidden: false, checked: false,
    scrollTop: 0, scrollHeight: 500, clientHeight: 300,
    classList: { add() {}, remove() {}, toggle() {} },
    set innerHTML(v) { this.children = []; this.html = v; },
    get innerHTML() { return this.html || ''; },
    appendChild(c) { c.parent = this; this.children.push(c); return c; },
    remove() { if (this.parent) this.parent.children = this.parent.children.filter(x => x !== this); },
    addEventListener(t, fn) { this.handlers[t] = fn; },
    querySelectorAll() { return []; },
    setAttribute(k, v) { this.attrs[k] = v; },
    getAttribute(k) { return this.attrs[k] || null; },
    getBoundingClientRect() { return { top: 100 }; },
    scrollTo() {}, focus() {}, click() {}
  };
}
function runChat(storage, language = 'or') {
  const ids = ['birth-form', 'horary-form', 'chat-form', 'date', 'time', 'city', 'name', 'no-time',
    'h-num', 'h-date', 'h-time', 'h-city', 'workspace', 'messages', 'restore-bar', 'empty', 'error', 'input', 'send',
    'new-chat', 'mic', 'saved', 'share', 'copied', 'ayanamsa', 'node-mode', 'calculation-audit', 'export-chart',
    'export-status', 'report', 'consent', 'consent-wrap'];
  const els = Object.fromEntries(ids.map(id => ['kpc-' + id, mkEl('kpc-' + id)]));
  els['kpc-consent'].checked = true;
  els['kpc-restore-bar'].hidden = true;
  const requests = [];
  const ctx = {
    Astro, Jyotish, URLSearchParams, AbortController, console,
    SharedBirth: { load: () => ({ name: 'Meera', date: '1992-07-04', time: '08:15', city: 'Bhubaneswar', lat: 20.2961, lon: 85.8245, tz: 'Asia/Kolkata' }) },
    document: {
      body: { getAttribute: () => language },
      getElementById: id => els[id] || null,
      querySelectorAll: () => [],
      createElement: mkEl,
      createTextNode: t => ({ textContent: t })
    },
    location: { pathname: `/${language}/kp-chat/`, search: '', origin: 'https://dheerajastroguru.pages.dev' },
    history: { replaceState() {} }, navigator: {}, alert() {},
    localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k) },
    setTimeout: () => 1, clearTimeout() {},
    matchMedia: () => ({ matches: true }),
    fetch: (url, opts) => { requests.push(JSON.parse(opts.body)); return Promise.resolve({ ok: true, status: 200, headers: { get: () => 'application/json' }, json: async () => ({ ok: true, answer: 'Reply text' }) }); }
  };
  ctx.window = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  for (const s of sources) vm.runInContext(s, ctx);
  return { els, requests };
}

const store = new Map();
store.set('dag_client_ctx_v2_1992-07-04|08:15|bhubaneswar', JSON.stringify({ marital: 'single', work: 'salaried' }));

// First visit: SharedBirth auto-loads chart, clientContext reaches API, conversation saves on device
const visit1 = runChat(store, 'or');
assert.equal(visit1.els['kpc-workspace'].hidden, false, 'SharedBirth must auto-load chart with no URL params');
assert.equal(visit1.els['kpc-name'].value, 'Meera');
assert.equal(visit1.els['kpc-restore-bar'].hidden, true, 'No restore bar before any saved chat');
visit1.els['kpc-input'].value = 'ଚାକିରି ଭଲ ନା ବ୍ୟବସାୟ?';
visit1.els['kpc-chat-form'].handlers.submit({ preventDefault() {} });
await new Promise(r => setImmediate(r));
await new Promise(r => setImmediate(r));
assert.deepEqual(visit1.requests[0].clientContext, { marital: 'single', work: 'salaried' }, 'clientContext bug (bDateEl/bTimeEl/bCityEl) must be fixed');

// Second visit: opens FRESH (0 messages) + shows Odia #kpc-restore-bar with 2 saved messages
const visit2 = runChat(store, 'or');
assert.equal(visit2.els['kpc-messages'].children.length, 0, 'Must still open fresh chat by default');
assert.equal(visit2.els['kpc-restore-bar'].hidden, false, 'Must show one-tap restore banner when saved chat exists');
assert.ok(visit2.els['kpc-restore-bar'].children[0].textContent.includes('2'), 'Restore banner must show message count');

// Click Continue chat -> restores both messages & hides banner
const acts = visit2.els['kpc-restore-bar'].children[1];
acts.children[0].handlers.click();
assert.equal(visit2.els['kpc-messages'].children.length, 2, 'Clicking Continue must restore saved conversation');
assert.equal(visit2.els['kpc-restore-bar'].hidden, true, 'Restore banner must hide after restore');

// Third visit: click Start fresh -> clears saved chat for good
const visit3 = runChat(store, 'or');
assert.equal(visit3.els['kpc-restore-bar'].hidden, false);
visit3.els['kpc-restore-bar'].children[1].children[1].handlers.click();
assert.equal(visit3.els['kpc-restore-bar'].hidden, true);
const visit4 = runChat(store, 'or');
assert.equal(visit4.els['kpc-restore-bar'].hidden, true, 'Start fresh must clear saved chat from device');
console.log('✓ SharedBirth auto-load, fixed clientContext, fresh-on-open & one-tap restore/clear verified');
console.log('\n✓ Step 3 verification passed');
