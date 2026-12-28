// Phase 5 verification suite:
// 1. Visual Vimshottari Dasha timeline bar + D9/D10 Quick Focus strip in kp.js
// 2. Branded PDF report masthead, honest Section 6 note, Section 15 free-first/no-fear guidance & footer
// 3. Unified Saved Family Profiles bar in shared-birth.js + site.js modal sync
// 4. Thumbs-down quick reason tags (7 languages) + /api/feedback D1 reason column & pre-migration fallback
// 5. Service worker cache bumped to dag-v12 in built dist/sw.js
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { onRequestPost as feedbackPost, onRequestGet as feedbackGet } from '../functions/api/feedback.js';
import { resetMemoryLimits } from '../functions/lib/rate-limit.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const Jyotish = require(path.join(ROOT, 'assets/js/jyotish.js'));
const Report = require(path.join(ROOT, 'assets/js/kp-report.js'));

// 1. kp.js includes interactive visual Dasha timeline & D9/D10 quick focus strip
const kpSrc = fs.readFileSync(path.join(ROOT, 'assets/js/kp.js'), 'utf8');
assert.ok(kpSrc.includes('kp-dasha-timeline') && kpSrc.includes('dtl-seg') && kpSrc.includes('data-tl-maha'), 'kp.js missing visual Dasha timeline bar');
assert.ok(kpSrc.includes('varga-focus-bar') && kpSrc.includes('D9 Navamsa (Marriage)') && kpSrc.includes('D10 Dashamsa (Career)'), 'kp.js missing D9/D10 quick focus strip');
console.log('✓ Visual Vimshottari Dasha timeline bar & D9/D10 quick focus strip present in kp.js');

// 2. Branded PDF report masthead, honest Section 6, Section 15 free-first/no-fear & footer
const extraCtx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/js/kp-extra.js'), 'utf8'), extraCtx);
const extra = extraCtx.window.KpExtra;
const input = { year: 1995, month: 4, day: 15, hour: 10, minute: 20, second: 31, lat: 28.6, lon: 77.2, tzOffset: 5.5 };
const birthMs = Date.UTC(1995, 3, 15, 10, 20, 31) - 19800000;
const result = Jyotish.kpChart(input);
const dasha = Jyotish.kpDasha(result.planets.find(p => p.key === 'moon').lon, birthMs, Date.UTC(2026, 11, 25, 12));
const cap = v => v.charAt(0).toUpperCase() + v.slice(1);
const model = Report.buildModel({
  referenceUtcMs: Date.UTC(2026, 11, 25, 12),
  result,
  dasha,
  chart: {
    mode: 'birth',
    settings: Jyotish.kpSettings(result),
    timeUnknown: false,
    meta: { name: 'Phase5 Sample', date: '1995-04-15', time: '10:20:31', city: 'New Delhi', julianDay: result.jd, ayanamsaDegrees: result.ayanamsa, ephemeris: 'astronomy-engine (VSOP87+ELP)', houseSystem: 'Placidus' },
    dataQuality: { utc: new Date(birthMs).toISOString(), lat: 28.6, lon: 77.2, timezone: 'Asia/Kolkata', tzOffset: 5.5, timeAccuracy: 'test', houseFallback: false },
    planets: result.planets.map(p => ({ planet: cap(p.key), sign: extra.rashiLabel(p.rashi, 'en'), deg: extra.dmsShort(p.lon), longitudeDegrees: p.lon, signLord: cap(p.signLord), starLord: cap(p.starLord), subLord: cap(p.subLord), subSubLord: cap(p.subSubLord), house: p.house, retrograde: p.retro })),
    cusps: result.cusps.map(c => ({ house: c.house, sign: extra.rashiLabel(c.rashi, 'en'), deg: extra.dmsShort(c.lon), longitudeDegrees: c.lon, signLord: cap(c.signLord), starLord: cap(c.starLord), subLord: cap(c.subLord), subSubLord: cap(c.subSubLord) })),
    rulingPlanets: { roles: { lagnaLord: 'Mercury' } },
    significators: result.sig.map(s => ({ house: s.house, houseLord: cap(s.lord), levelA_starLordsOfOccupants: s.a.map(cap), levelB_occupants: s.b.map(cap), levelC_starLordOfHouseLord: s.c.map(cap), levelD_houseLord: s.d.map(cap) }))
  }
}, Jyotish);
const reportHtml = Report.render(model, extra);
assert.ok(reportHtml.includes('class="report-masthead"'), 'Report missing branded masthead');
assert.ok(reportHtml.includes('dheerajastroguru.pages.dev'), 'Report missing brand domain');
assert.ok(reportHtml.includes('15. Guidance boundaries &amp; free-first habits'), 'Report missing Section 15 guidance/remedies');
assert.ok(reportHtml.includes('zero pressure to buy'), 'Report missing zero-pressure gemstone policy');
assert.ok(reportHtml.includes('class="report-footer"'), 'Report missing printable footer');
assert.ok(!/Mrityu Bhaga|Maraka death|disease prediction/i.test(reportHtml), 'Report must not include fear/disease wording');
console.log('✓ Branded PDF report masthead, Section 15 free-first/no-fear & footer verified');

// 3. Unified Saved Family Profiles bar in shared-birth.js
const sharedSrc = fs.readFileSync(path.join(ROOT, 'assets/js/shared-birth.js'), 'utf8');
const store = new Map();
store.set('dag_saved_charts_v1', JSON.stringify([
  { id: 'c1', name: 'Riya', dob: '1996-03-10', bt: '07:15', city: 'Jaipur', lat: 26.9124, lon: 75.7873, tz: 'Asia/Kolkata', pinned: true },
  { id: 'c2', name: 'Arjun', dob: '1992-11-22', bt: '18:30', city: 'Mumbai', lat: 19.076, lon: 72.8777, tz: 'Asia/Kolkata' }
]));
function mkNode(tag = 'div') {
  const node = { tagName: tag, children: [], attrs: {}, dataset: {}, handlers: {}, value: '', checked: false, disabled: false, textContent: '', className: '', id: '' };
  node.appendChild = c => { node.children.push(c); return c; };
  node.insertBefore = (c) => { node.children.unshift(c); return c; };
  node.remove = () => {};
  node.setAttribute = (k, v) => { node.attrs[k] = String(v); };
  node.addEventListener = (t, fn) => { node.handlers[t] = fn; };
  return node;
}
const parent = mkNode('div');
const kpForm = mkNode('form');
kpForm.parentNode = parent;
const els = {
  'kp-form': kpForm, 'kp-name': mkNode('input'), 'kp-date': mkNode('input'), 'kp-time': mkNode('input'), 'kp-no-time': mkNode('input'), 'kp-city': mkNode('input')
};
const sbCtx = {
  localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
  location: { search: '', pathname: '/kp/' },
  URLSearchParams,
  document: {
    readyState: 'loading',
    body: { getAttribute: () => 'en' },
    createElement: mkNode,
    getElementById: id => els[id] || null,
    addEventListener() {}
  }
};
sbCtx.window = sbCtx;
vm.createContext(sbCtx);
vm.runInContext(sharedSrc, sbCtx);
sbCtx.window.SharedBirth.bindFormSync(sbCtx.document);
assert.equal(parent.children.length, 1, 'Expected family profile bar inserted above #kp-form');
const bar = parent.children[0];
assert.equal(bar.id, 'dag-shared-fam-bar');
const riyaBtn = bar.children.find(c => c.attrs && c.attrs['data-fam-apply'] === 'c1');
assert.ok(riyaBtn && riyaBtn.textContent.includes('Riya'), 'Expected pinned Riya family chip');
riyaBtn.handlers.click();
assert.equal(els['kp-name'].value, 'Riya');
assert.equal(els['kp-date'].value, '1996-03-10');
assert.equal(els['kp-city'].dataset.lat, '26.9124');
assert.equal(sbCtx.window.SharedBirth.load().name, 'Riya');
console.log('✓ Unified Saved Family Profiles bar injects, switches & syncs dag_active_birth_v1');

// 4. Feedback reason tags (all 7 langs in kp-chat.js) + /api/feedback D1 reason & pre-0004 fallback
const kpChatSrc = fs.readFileSync(path.join(ROOT, 'assets/js/kp-chat.js'), 'utf8');
for (const code of ['en', 'hg', 'hi', 'or', 'mr', 'gu', 'bn']) {
  assert.ok(kpChatSrc.includes(`${code}: [['inaccurate_timing'`), `kp-chat.js missing reason options for ${code}`);
}
assert.ok(fs.existsSync(path.join(ROOT, 'migrations/0004_feedback_reason.sql')), 'Missing migrations/0004_feedback_reason.sql');

resetMemoryLimits();
const fbRows = [];
const mockDb = {
  prepare(sql) {
    return {
      bind(...args) {
        return {
          async run() {
            if (sql.includes('INSERT INTO feedback')) fbRows.push({ sql, args });
            return { success: true };
          }
        };
      },
      async first() { return { total: fbRows.length, up: 0, down: fbRows.length }; },
      async all() {
        if (sql.includes('GROUP BY reason')) return { results: [{ reason: 'inaccurate_timing', total: 1 }] };
        return { results: [] };
      }
    };
  }
};
const rDown = await feedbackPost({
  request: new Request('https://dheerajastroguru.pages.dev/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.88' },
    body: JSON.stringify({ vote: 'down', lang: 'or', reason: 'inaccurate_timing', topic: 'marriage' })
  }),
  env: { DB: mockDb }
});
assert.equal(rDown.status, 201);
assert.equal(fbRows[0].args[5], 'inaccurate_timing');

// Verify pre-0004 fallback works when `reason` column does not exist yet
const legacyRows = [];
const legacyDb = {
  prepare(sql) {
    return {
      bind(...args) {
        return {
          async run() {
            if (sql.includes('reason)')) throw new Error('no such column: reason');
            legacyRows.push(args);
            return { success: true };
          }
        };
      }
    };
  }
};
const rLegacy = await feedbackPost({
  request: new Request('https://dheerajastroguru.pages.dev/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.89' },
    body: JSON.stringify({ vote: 'down', lang: 'hi', reason: 'too_technical' })
  }),
  env: { DB: legacyDb }
});
assert.equal(rLegacy.status, 201);
assert.equal(legacyRows.length, 1);

const rGet = await feedbackGet({
  request: new Request('https://dheerajastroguru.pages.dev/api/feedback', { headers: { Authorization: 'Bearer tok-p5' } }),
  env: { DB: mockDb, FEEDBACK_ADMIN_TOKEN: 'tok-p5' }
});
assert.equal(rGet.status, 200);
const getJson = await rGet.json();
assert.deepEqual(getJson.byReason, [{ reason: 'inaccurate_timing', total: 1 }]);
console.log('✓ 7-language 👎 reason tags, D1 reason column, pre-0004 fallback & byReason analytics verified');

// 5. Service Worker bumped to dag-v12 or newer
assert.match(fs.readFileSync(path.join(ROOT, 'dist/sw.js'), 'utf8'), /const CACHE = 'dag-v(?:1[2-9]|[2-9]\d+)';/, 'dist/sw.js must be dag-v12+');
console.log('✓ Service worker cache >= dag-v12');
console.log('\n✓ Phase 5 verification passed');
