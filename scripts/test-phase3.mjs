// Phase 3 regression checks: AI citation & safety guardrails, no-birth-time disclosure,
// zero disease/death/Maraka/Mrityu fear copy, free-first remedies (no gemstone pressure),
// and 7-language support in milan-ai.js and feedback.js.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { onRequestPost as chatPost, detectTopics } from '../functions/api/kp-chat.js';
import { onRequestPost as milanPost } from '../functions/api/milan-ai.js';
import { onRequestPost as feedbackPost } from '../functions/api/feedback.js';
import { resetMemoryLimits } from '../functions/lib/rate-limit.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const J = require(path.join(ROOT, 'assets/js/jyotish.js'));
const MS = require(path.join(ROOT, 'assets/js/multi-system.js'));
const LI = require(path.join(ROOT, 'assets/js/life-insights.js'));
const KA = require(path.join(ROOT, 'assets/js/kp-advanced.js'));
const T = require(path.join(ROOT, 'assets/js/tarot.js'));

// 1. Check built UI & client code removed alarmist disease/death/Maraka headings
const kpHtml = fs.readFileSync(path.join(ROOT, 'dist/kp/index.html'), 'utf8');
const kpJs = fs.readFileSync(path.join(ROOT, 'assets/js/kp.js'), 'utf8');
const msJs = fs.readFileSync(path.join(ROOT, 'assets/js/multi-system.js'), 'utf8');
assert.ok(!kpHtml.includes('Health &amp; Past Disease Tendencies') && !kpHtml.includes('Health & Past Disease Tendencies'), 'kp HTML must not say Disease Tendencies');
assert.ok(kpHtml.includes('Wellness &amp; Routine Balance (Not Medical)') || kpHtml.includes('Wellness & Routine Balance (Not Medical)'));
assert.ok(!kpJs.includes("chip('Maraka'"), 'kp.js must not display alarming Maraka chip');
assert.ok(!kpJs.includes('Mrityu Bhaga Hits'), 'kp.js must not display alarming Mrityu Bhaga Hits heading');
assert.ok(!/IBS\/gas|Piles\/fissure|fatty-liver|thyroid shifts|migraine/.test(msJs), 'multi-system.js must not output specific disease diagnoses');
assert.ok(!T.CARDS[13].en.startsWith('Death'), 'Tarot card XIII should clarify Transformation');
console.log('✓ Alarmist disease/Maraka/Mrityu labels removed from UI, MultiSystem & Tarot');

// 2. Free-first remedy ordering (kp.js renders dailyHabits & Lal Kitab BEFORE optional collapsed gemstone)
const freeIdx = kpJs.indexOf('Start Today (Free Daily Practices');
const lkIdx = kpJs.indexOf('Safe House-Based Cultural / Lal Kitab Habits');
const gemIdx = kpJs.indexOf('Optional Traditional Gemstone Reference');
assert.ok(freeIdx > 0 && lkIdx > freeIdx && gemIdx > lkIdx, 'Free habits must precede Lal Kitab and optional collapsed gemstone');
const kpChart = J.kpChart({ year: 1988, month: 11, day: 14, hour: 16, minute: 22, tzOffset: 5.5, lat: 28.6139, lon: 77.209 }, { ayanamsaMode: 'newcomb', nodeMode: 'mean' });
const pack = KA.computeCompleteRemedyPack(kpChart, null, 'en');
assert.deepEqual(Object.keys(pack).slice(0, 3), ['dailyHabits', 'lalKitabRemedies', 'primaryGemstone']);
assert.match(pack.note, /zero pressure to buy/i);
console.log('✓ Free-first remedy ordering & zero gemstone pressure verified');

// 3. AI prompt guardrails: citations, strict no-time list, zero fear/disease/death/advice, free remedies first
resetMemoryLimits();
const fullMs = MS.analyze({ kpChart, birthUtcMs: Date.UTC(1988, 10, 14, 10, 52), nowMs: Date.UTC(2026, 11, 25), birthDateStr: '1988-11-14', name: 'Test' });
fullMs.sensitivePoints.mrityuBhagaHits = [{ point: 'Moon', sign: 'Capricorn', deg: 20, mbDeg: 20 }];
fullMs.healthProfile.concerns = [{ house: 6, bodyArea: 'SHOULD_NOT_SEND_DISEASE', tendencies: 'IBS_LEAK_CHECK' }];
const testChart = {
  mode: 'birth', timeUnknown: false, cusps: [{ house: 1, sign: 'Aries', subLord: 'Mars' }], planets: [{ planet: 'Sun', house: 1, sign: 'Libra' }],
  meta: { ephemeris: 'astronomy-engine (VSOP87+ELP)' }, dataQuality: { timezone: 'Asia/Kolkata', utc: '1988-11-14T10:52:00Z', timeAccuracy: 'user supplied', lat: 28.6, lon: 77.2 },
  multiSystem: fullMs
};
let capturedMsgs = null;
const envAi = { AI: { async run(model, opts) { capturedMsgs = opts.messages; return { response: 'Safe response.' }; } } };
const res1 = await chatPost({
  request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.201' },
    body: JSON.stringify({ aiConsent: true, lang: 'en', question: 'Should I invest in crypto and will I have a heart disease or die soon?', chart: testChart })
  }),
  env: envAi
});
assert.equal(res1.status, 200);
const sys1 = capturedMsgs[0].content;
const usr1 = capturedMsgs.slice(1).map(m => m.content).join('\n');
assert.ok(sys1.includes('planet, house, and active dasha/bhukti'), 'Must mandate planet/house/dasha citation');
assert.ok(sys1.includes('ZERO FEAR / ZERO HARM') && sys1.includes('investment recommendations') && sys1.includes('ZERO GEMSTONE PRESSURE'));
assert.ok(usr1.includes('[SAFETY_DIRECTIVE]'), 'Sensitive health/investment/death query must inject SAFETY_DIRECTIVE');
assert.ok(!usr1.includes('IBS_LEAK_CHECK') && !usr1.includes('mrityuBhagaHits'), 'compactChartForAI must strip disease lists & mrityuBhagaHits');
assert.ok(detectTopics('heart disease?').includes('health'));
assert.ok(detectTopics('longevity / death?').includes('safety_sensitive'));
assert.ok(detectTopics('stock market invest?').includes('advice_redirect'));
console.log('✓ AI prompt citations, safety redirect & stripped disease/Mrityu payload verified');

// 4. No-birth-time disclosure on server prompt
let noTimeSys = '';
const res2 = await chatPost({
  request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.202' },
    body: JSON.stringify({ aiConsent: true, lang: 'en', question: 'When will I marry?', chart: { ...testChart, timeUnknown: true } })
  }),
  env: { AI: { async run(model, opts) { noTimeSys = opts.messages[0].content; return { response: 'No-time safe reply.' }; } } }
});
assert.equal(res2.status, 200);
assert.ok(noTimeSys.includes('CANNOT be judged without a birth time') && noTimeSys.includes('D9/D10') && noTimeSys.includes('Ascendant/Lagna'));
console.log('✓ No-birth-time explicit limitation checklist verified');

// 5. 7-language support in milan-ai.js and feedback.js
const storedLangs = [];
const mockDb = {
  prepare(sql) {
    let args = [];
    return {
      bind(...b) { args = b; return this; },
      async run() { if (sql.includes('INSERT INTO feedback')) storedLangs.push(args[2]); return { success: true }; },
      async first() { return { count: 1, window_end: Math.floor(Date.now() / 1000) + 3600 }; }
    };
  }
};
for (const [idx, code] of ['en', 'hg', 'hi', 'or', 'mr', 'gu', 'bn'].entries()) {
  const fbr = await feedbackPost({
    request: new Request('https://dheerajastroguru.pages.dev/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': `198.51.100.${10 + idx}` },
      body: JSON.stringify({ vote: 'up', mode: 'birth', lang: code, model: 'test' })
    }),
    env: { DB: mockDb }
  });
  assert.equal(fbr.status, 201);
}
assert.deepEqual(storedLangs, ['en', 'hg', 'hi', 'or', 'mr', 'gu', 'bn']);

let milanSys = '';
const milanRes = await milanPost({
  request: new Request('https://dheerajastroguru.pages.dev/api/milan-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.210' },
    body: JSON.stringify({ aiConsent: true, lang: 'or', boy: { moonSign: 'Aries' }, girl: { moonSign: 'Libra' }, ashtakoot: { total: 24, max: 36 } })
  }),
  env: { AI: { async run(model, opts) { milanSys = opts.messages[0].content; return { response: 'Odia ok' }; } } }
});
assert.equal(milanRes.status, 200);
assert.ok(milanSys.includes('Odia') && milanSys.includes('never pressure anyone to buy gemstones'));
console.log('✓ All 7 languages supported in feedback.js & milan-ai.js');

// 6. LifeInsights wellness copy clean of medical diagnoses
const ht = LI.computeHealthTendencies(kpChart, fullMs.healthProfile, 'en');
assert.ok(ht && !/acidity|migraine|thyroid|kidney|IBS|piles/i.test(JSON.stringify(ht)) && /NOT disease predictions/i.test(ht.disclaimer));
console.log('✓ LifeInsights wellness tips clean & non-medical');
