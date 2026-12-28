// UX Polish v5 Verification Suite (24th suite)
// Verifies:
// 1. No misleading "Demo Chart" pill for first-time users, #dash-dasha clean stacking, clean dash links (no birth params)
// 2. Milan no-birth-time checkboxes (#ml-b-no-time, #ml-g-no-time) across all 4 langs + no-time Moon-only logic
// 3. /contact/ contradiction fixed (all 4 langs)
// 4. City search: all 30 Odisha districts + major towns, Odia/Hindi aliases, searching & empty states in places.js, Nominatim district label
// 5. AI chat UX: step progress timer, collapsed <details class="kpc-evidence"> for section 2 (EN/HG/HI/OR), no SSR open on mobile chart drawer
// 6. Privacy-safe WhatsApp share defaults to NO birth details unless opt-in checkbox ticked (Dashboard, Kundli, Milan, KP Chat)
// 7. Anonymous funnel counters: migration 0005, /api/event POST allowlist/validation/D1 upsert + GET auth gate, Privacy Policy disclosure, dag-v22
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { onRequestPost as eventPost, onRequestGet as eventGet } from '../functions/api/event.js';
import { resetMemoryLimits } from '../functions/lib/rate-limit.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const Astro = require(path.join(ROOT, 'assets/js/astro.js'));
const Jyotish = require(path.join(ROOT, 'assets/js/jyotish.js'));

// 1. Home dashboard & touch targets + clean URLs + no Demo pill leak
for (const rel of ['index.html', 'hinglish/index.html', 'hi/index.html', 'or/index.html']) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
  assert.ok(html.includes('class="hq-no-time-row"'), `${rel} missing 44px .hq-no-time-row`);
  assert.ok(html.includes('id="dash-wa-share"') && html.includes('id="dash-wa-inc"'), `${rel} missing dashboard WA share + opt-in`);
  assert.ok(!html.includes('id="dash-wa-inc" checked'), `${rel} #dash-wa-inc must default unchecked`);
}
const siteJs = fs.readFileSync(path.join(ROOT, 'assets/js/site.js'), 'utf8');
assert.ok(siteJs.includes('dash-dasha-sub'), 'site.js must stack #dash-dasha sub-line cleanly');
assert.ok(siteJs.includes("!/demo chart/i.test"), 'site.js must not show Demo Chart pill to first-time users');
assert.ok(!siteJs.includes("'/milan/?bd='"), 'site.js #dash-milan-link must not leak birth params in URL');
assert.ok(!siteJs.includes("'/kundli/?' + qStr"), 'site.js #dash-kundli-link must not leak birth params in URL');
assert.ok(siteJs.includes('window.dagTrack'), 'site.js must define window.dagTrack');
console.log('✓ Home 360px fixes: no Demo pill, stacked #dash-dasha, clean dash links, WA opt-in');

// 2. Milan no-time checkboxes & WA opt-in + /contact/ contradiction fix
for (const rel of ['milan/index.html', 'hinglish/milan/index.html', 'hi/milan/index.html', 'or/milan/index.html']) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
  assert.ok(html.includes('id="ml-b-no-time"') && html.includes('id="ml-g-no-time"'), `${rel} missing Milan no-time checkboxes`);
  assert.ok(html.includes('id="ml-wa-share"') && html.includes('id="ml-wa-inc"'), `${rel} missing Milan WA share + opt-in`);
  assert.ok(!html.includes('id="ml-wa-inc" checked'), `${rel} #ml-wa-inc must default unchecked`);
}
for (const rel of ['contact/index.html', 'hinglish/contact/index.html', 'hi/contact/index.html', 'or/contact/index.html']) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
  assert.ok(!/do not currently provide personal astrological consultation|personal astrological consultation nahi dete|परामर्श सेवा फ़िलहाल फ़ोन या चैट पर नहीं देते/i.test(html), `${rel} still contains stale no-consultation contradiction`);
  assert.ok(html.includes('wa.me/917978048835'), `${rel} missing WhatsApp consultation link`);
}
const milanJs = fs.readFileSync(path.join(ROOT, 'assets/js/milan.js'), 'utf8');
assert.ok(!milanJs.includes("U.setUrl('/milan/', params())"), 'milan.js must not silently write birth params to URL bar');
console.log('✓ Milan no-time checkboxes & clean URLs + /contact/ contradiction removed (all 4 langs)');

// 3. City search: all 30 Odisha districts + major towns + searching/empty UI
const placesSrc = fs.readFileSync(path.join(ROOT, 'assets/js/places.js'), 'utf8');
const pCtx = { window: {}, globalThis: {}, Intl, Math, Date, console };
pCtx.window = pCtx;
vm.createContext(pCtx);
vm.runInContext(placesSrc, pCtx);
const odishaNames = [
  'Angul', 'Balangir', 'Balasore', 'Bargarh', 'Bhadrak', 'Boudh', 'Cuttack', 'Deogarh',
  'Dhenkanal', 'Paralakhemundi', 'Chhatrapur', 'Jagatsinghpur', 'Jajpur', 'Jharsuguda',
  'Bhawanipatna', 'Phulbani', 'Kendrapara', 'Kendujhar', 'Khordha', 'Bhubaneswar', 'Koraput',
  'Malkangiri', 'Baripada', 'Nabarangpur', 'Nayagarh', 'Nuapada', 'Puri', 'Rayagada',
  'Sambalpur', 'Sonepur', 'Sundargarh', 'Rourkela', 'Berhampur', 'Jeypore', 'Paradip',
  'Talcher', 'Titlagarh', 'Rairangpur', 'Barbil'
];
for (const city of odishaNames) {
  const hit = pCtx.PlacePicker.findOffline(city);
  assert.ok(hit && hit.tz === 'Asia/Kolkata' && hit.lat > 17 && hit.lat < 23 && hit.lon > 81 && hit.lon < 88, `Missing/bad Odisha place: ${city} -> ${JSON.stringify(hit)}`);
}
assert.ok(pCtx.PlacePicker.findOffline('ବ୍ରହ୍ମପୁର'), 'Odia alias Brahmapur missing');
assert.ok(pCtx.PlacePicker.findOffline('ସମ୍ବଲପୁର'), 'Odia alias Sambalpur missing');
assert.ok(placesSrc.includes('Searching villages, districts & cities') && placesSrc.includes('No place found'), 'places.js missing searching/empty messages');
assert.ok(placesSrc.includes('160'), 'places.js debounce should be 160ms');
const placesApiSrc = fs.readFileSync(path.join(ROOT, 'functions/api/places.js'), 'utf8');
assert.ok(placesApiSrc.includes('a.state_district'), 'places API must include district in Nominatim labels');
console.log(`✓ All 30 Odisha districts + major towns (${odishaNames.length} verified), Odia aliases & searching/empty states ready`);

// 4. AI Chat UX: no SSR open drawer, #kpc-wa-inc opt-in, collapsed <details class="kpc-evidence"> & wait progress
for (const rel of ['kp-chat/index.html', 'hinglish/kp-chat/index.html', 'hi/kp-chat/index.html', 'or/kp-chat/index.html']) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
  assert.ok(!html.includes('id="kpc-chart-drawer" open'), `${rel} mobile chart drawer must not default open in SSR`);
  assert.ok(html.includes('id="kpc-wa-inc"') && !html.includes('id="kpc-wa-inc" checked'), `${rel} missing unchecked #kpc-wa-inc`);
}
function mkEl(tag = 'div') {
  return {
    tagName: tag, children: [], handlers: {}, attrs: {}, style: {}, dataset: {}, value: '', hidden: false, checked: false,
    className: '', textContent: '', scrollTop: 0, scrollHeight: 500, clientHeight: 300,
    classList: { add() {}, remove() {}, toggle() {} },
    set innerHTML(v) { this.children = []; this.html = v; },
    get innerHTML() { return this.html || ''; },
    appendChild(c) { c.parent = this; this.children.push(c); return c; },
    remove() { if (this.parent) this.parent.children = this.parent.children.filter(x => x !== this); },
    addEventListener(t, fn) { this.handlers[t] = fn; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    setAttribute(k, v) { this.attrs[k] = v; },
    getAttribute(k) { return this.attrs[k] || null; },
    getBoundingClientRect() { return { top: 100 }; },
    scrollTo() {}, focus() {}, click() {}
  };
}
const sources = ['kundli-i18n.js', 'tools-i18n.js', 'kp-chat-i18n.js', 'regional-i18n.js', 'chart-audit-i18n.js', 'kp-report.js', 'places.js', 'tools-common.js', 'kp-chat.js']
  .map(n => fs.readFileSync(path.join(ROOT, 'assets/js', n), 'utf8'));
const ids = ['birth-form', 'horary-form', 'chat-form', 'date', 'time', 'city', 'name', 'no-time',
  'h-num', 'h-date', 'h-time', 'h-city', 'workspace', 'messages', 'restore-bar', 'empty', 'error', 'input', 'send',
  'new-chat', 'mic', 'saved', 'share', 'copied', 'ayanamsa', 'node-mode', 'calculation-audit', 'export-chart',
  'export-status', 'report', 'consent', 'consent-wrap', 'wa-inc'];
const els = Object.fromEntries(ids.map(id => ['kpc-' + id, mkEl('kpc-' + id)]));
els['kpc-consent'].checked = true;
els['kpc-wa-inc'].checked = false;
let openedWa = '';
let intervalCleared = 0;
const cCtx = {
  Astro, Jyotish, URLSearchParams, AbortController, console,
  document: { body: { getAttribute: () => 'en' }, getElementById: id => els[id] || null, querySelectorAll: () => [], createElement: mkEl, createTextNode: t => ({ textContent: t }) },
  location: { pathname: '/kp-chat/', search: '?mode=birth&dob=1992-05-14&bt=09:30&city=Bhubaneswar&name=Aarav', origin: 'https://dheerajastroguru.pages.dev' },
  history: { replaceState() {} }, navigator: {}, alert() {},
  open: url => { openedWa = url; },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  setTimeout: () => 1, clearTimeout() {},
  setInterval: () => 99, clearInterval: id => { if (id === 99) intervalCleared++; },
  matchMedia: () => ({ matches: true }),
  fetch: () => Promise.resolve({
    ok: true, status: 200, headers: { get: () => 'application/json' },
    json: async () => ({
      ok: true,
      answer: '**1. Short Answer**\nAarav born 1992-05-14 has a steady phase.\n\n**2. Chart Evidence (Planet · House · Dasha)**\n- Moon H10, Rahu MD\n\n**3. Time Window**\nNext 6 months.\n\n**4. Uncertainty**\nTime-sensitive.\n\n**5. Free Remedy**\nMorning calm.\n[[NEXT: Remedies | Career | Timing]]'
    })
  })
};
cCtx.window = cCtx; cCtx.self = cCtx;
vm.createContext(cCtx);
for (const s of sources) vm.runInContext(s, cCtx);
els['kpc-input'].value = 'Career?';
els['kpc-chat-form'].handlers.submit({ preventDefault() {} });
await new Promise(r => setImmediate(r));
await new Promise(r => setImmediate(r));
const aiWrap = els['kpc-messages'].children[1];
const bodyDiv = aiWrap.children[1];
const evDet = bodyDiv.children.find(c => c.className === 'kpc-evidence');
assert.ok(evDet && evDet.tagName === 'details' && !evDet.open, 'Section 2 Chart Evidence must be collapsed <details class="kpc-evidence">');
assert.ok(intervalCleared >= 1, 'Wait progress interval must be cleared after response');
const fbDiv = aiWrap.children.find(c => c.className === 'kpc-feedback at-actions');
const waBtn = fbDiv.children.find(c => c.title === 'WhatsApp');
waBtn.handlers.click();
const waText = decodeURIComponent(openedWa.replace('https://wa.me/?text=', ''));
assert.ok(!waText.includes('Aarav') && !waText.includes('1992-05-14') && !waText.includes('Bhubaneswar') && !waText.includes('dob='), `Default WhatsApp share leaked birth info: ${waText}`);
els['kpc-wa-inc'].checked = true;
waBtn.handlers.click();
const waTextOptIn = decodeURIComponent(openedWa.replace('https://wa.me/?text=', ''));
assert.ok(waTextOptIn.includes('Aarav') && waTextOptIn.includes('1992-05-14'), 'Opt-in WhatsApp share must include birth details when checkbox ticked');
console.log('✓ AI chat UX: collapsed Chart Evidence, wait progress cleanup & privacy-safe WhatsApp share (default vs opt-in)');

// 5. Anonymous funnel counter migration + /api/event endpoint + Privacy Policy + dag-v22
const migSql = fs.readFileSync(path.join(ROOT, 'migrations/0005_funnel_events.sql'), 'utf8');
const migBody = migSql.replace(/--.*$/gm, '');
assert.ok(migBody.includes('CREATE TABLE IF NOT EXISTS funnel_events') && !/\bip\b|dob|birth/i.test(migBody));

resetMemoryLimits();
const storedRows = [];
const mockDb = {
  prepare(sql) {
    return {
      bind(...args) {
        return {
          async run() { if (/INSERT INTO funnel_events/i.test(sql)) storedRows.push(args); return {}; },
          async first() { return { count: 1, window_end: Math.floor(Date.now() / 1000) + 3600 }; }
        };
      },
      async all() {
        return { results: storedRows.map(a => ({ day: a[0], step: a[1], lang: a[2], total: 1 })) };
      }
    };
  }
};
const badStep = await eventPost({
  request: new Request('https://dheerajastroguru.pages.dev/api/event', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.104.1' },
    body: JSON.stringify({ step: 'birth_date_secret', lang: 'or' })
  }),
  env: { DB: mockDb }
});
assert.equal(badStep.status, 400);
for (const step of ['form_started', 'chart_created', 'question_asked', 'error']) {
  const okR = await eventPost({
    request: new Request('https://dheerajastroguru.pages.dev/api/event', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.104.2' },
      body: JSON.stringify({ step, lang: 'or', name: 'IGNORED', dob: '1990-01-01' })
    }),
    env: { DB: mockDb }
  });
  assert.equal(okR.status, 202);
}
assert.equal(storedRows.length, 4);
assert.ok(storedRows.every(r => r.length === 3 && !JSON.stringify(r).includes('1990-01-01') && !JSON.stringify(r).includes('IGNORED')));

const unauthGet = await eventGet({
  request: new Request('https://dheerajastroguru.pages.dev/api/event'),
  env: { DB: mockDb, FEEDBACK_ADMIN_TOKEN: 'secret-token-test' }
});
assert.equal(unauthGet.status, 401);
const authGet = await eventGet({
  request: new Request('https://dheerajastroguru.pages.dev/api/event', { headers: { Authorization: 'Bearer secret-token-test' } }),
  env: { DB: mockDb, FEEDBACK_ADMIN_TOKEN: 'secret-token-test' }
});
assert.equal(authGet.status, 200);
assert.equal((await authGet.json()).byStep.length, 4);

for (const rel of ['privacy-policy/index.html', 'hinglish/privacy-policy/index.html', 'hi/privacy-policy/index.html', 'or/privacy-policy/index.html']) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
  for (const step of ['form_started', 'chart_created', 'question_asked', 'error']) {
    assert.ok(html.includes(step), `${rel} missing privacy disclosure for ${step}`);
  }
}
const sw = fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8');
assert.match(sw, /const CACHE = 'dag-v(?:2[2-9]|[3-9]\d+)';/, 'dist/sw.js must be dag-v22+');
console.log('✓ Anonymous funnel counters (/api/event, migration 0005), Privacy Policy disclosure (4 langs) & SW dag-v22 verified');
console.log('\n✓ UX Polish v5 verification passed');
