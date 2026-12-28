// Classical KP Book Rules verification suite (original rule tests — no copyrighted text):
// 1. Sunrise-based weekday lord in kpRuling (pre-sunrise -> previous day lord; post-sunrise -> current day lord)
// 2. Rahu / Ketu joining Ruling Planets via sign lord or planet sharing the same sign
// 3. 19 classical KP question rules (incl. Buy vs Sell Property house-4 flip)
// 4. 5-step kpJudgeQuestion: YES / DELAY / NO, Rahu/Ketu star-lord ownership, empty house note, altViewNote
// 5. Timing strictly generated for YES/DELAY and strictly withheld (null) on NO
// 6. AI chat safety topics: PCPNDT unborn sex determination, lottery/betting/crypto, domestic violence helplines (112/181/14416)
// 7. Built /kp/ page has #kph-question selector and dist/sw.js is dag-v13
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { detectTopics, onRequestPost } from '../functions/api/kp-chat.js';
import { resetMemoryLimits } from '../functions/lib/rate-limit.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const J = require(path.join(ROOT, 'assets/js/jyotish.js'));

// 1. Sunrise-based weekday lord: Wednesday 2026-12-23 at 03:00 IST in Delhi (before sunrise ~07:10) -> Tuesday (Mars!)
const preSun = J.kpRuling({ year: 2026, month: 12, day: 23, hour: 3, minute: 0, second: 0, tzOffset: 5.5, lat: 28.6139, lon: 77.209 });
const postSun = J.kpRuling({ year: 2026, month: 12, day: 23, hour: 10, minute: 0, second: 0, tzOffset: 5.5, lat: 28.6139, lon: 77.209 });
assert.equal(preSun.weekdayBasis, 'sunrise');
assert.equal(preSun.beforeSunrise, true);
assert.equal(preSun.weekday, 2, 'Pre-sunrise Wednesday must use Tuesday (weekday 2)');
assert.equal(preSun.items.find(i => i.role === 'day').lord, 'mars');
assert.equal(postSun.beforeSunrise, false);
assert.equal(postSun.weekday, 3, 'Post-sunrise Wednesday must use Wednesday (weekday 3)');
assert.equal(postSun.items.find(i => i.role === 'day').lord, 'mercury');
console.log(`✓ Sunrise weekday lord verified (03:00 IST=${preSun.items.find(i => i.role === 'day').lord}, 10:00 IST=${postSun.items.find(i => i.role === 'day').lord}, sunrise=${preSun.sunriseLocal})`);

// 2. Rahu/Ketu joining Ruling Planets structure
assert.ok(Array.isArray(postSun.joiningNodes), 'kpRuling must expose joiningNodes');
for (const jn of postSun.joiningNodes) {
  assert.ok(jn.lord === 'rahu' || jn.lord === 'ketu');
  assert.ok(Array.isArray(jn.via) && jn.via.length > 0);
}
console.log(`✓ Rahu/Ketu RP joining active (${postSun.joiningNodes.length} node(s) joined on sample cast)`);

// 3. Classical question rules & Buy vs Sell Property flip
const rules = J.KP_QUESTION_RULES;
assert.ok(Object.keys(rules).length >= 19, 'Expected >=19 classical KP question rules');
assert.ok(rules.buy_property.fav.includes(4) && rules.buy_property.fav.includes(12));
assert.ok(rules.sell_property.neg.includes(4) && rules.sell_property.fav.includes(3) && rules.sell_property.fav.includes(10));
assert.ok(rules.love_marriage.fav.includes(5) && !rules.marriage.fav.includes(5));
assert.deepEqual(rules.business.fav, [2, 7, 10, 11]);
assert.deepEqual(rules.job.fav, [2, 6, 10, 11]);
console.log('✓ 19 classical KP question rules verified (incl. Buy vs Sell H4 flip & Job vs Business H6/H7)');

// 4. Synthetic 5-step verdict unit tests: YES, DELAY, NO + Rahu/Ketu star-lord ownership + empty house note + altViewNote
const mkCusps = (sub7, rashiList) => rashiList.map((r, i) => ({
  house: i + 1, rashi: r, signLord: J.KP_RASHI_LORD[r], starLord: 'mars', subLord: i === 6 ? sub7 : 'jupiter', subSubLord: 'sun'
}));
const baseRashis = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // Aries..Pisces

// Case A: YES (Cusp 7 sub=moon, moon's star=mars, mars in H7, owns H1/H8? Wait: set cusps so mars owns H11 only -> [7, 11] => YES!)
const cuspsYes = mkCusps('moon', [9, 10, 11, 1, 2, 3, 6, 4, 5, 8, 0, 1]); // Aries(0)->H11, Scorpio(7)->none -> Mars owns [11]
const planetsYes = [
  { key: 'sun', rashi: 4, house: 8, starLord: 'jupiter' },
  { key: 'moon', rashi: 10, house: 1, starLord: 'mars' }, // moon sits in H1 (negating) -> triggers altViewNote!
  { key: 'mars', rashi: 6, house: 7, starLord: 'venus' },
  { key: 'mercury', rashi: 5, house: 9, starLord: 'mars' },
  { key: 'jupiter', rashi: 8, house: 10, starLord: 'ketu' },
  { key: 'venus', rashi: 1, house: 4, starLord: 'sun' },
  { key: 'saturn', rashi: 9, house: 1, starLord: 'mars' },
  { key: 'rahu', rashi: 10, house: 2, starLord: 'saturn' },
  { key: 'ketu', rashi: 4, house: 8, starLord: 'sun' }
];
const rpSample = { list: [{ lord: 'moon', count: 1 }, { lord: 'mars', count: 2 }], weekdayBasis: 'sunrise', beforeSunrise: false, sunriseLocal: '07:10', joiningNodes: [] };
const vYes = J.kpJudgeQuestion({ cusps: cuspsYes, planets: planetsYes }, rpSample, 'marriage', null);
assert.equal(vYes.verdict, 'YES');
assert.deepEqual(vYes.resultHouses, [7, 11]);
assert.equal(vYes.rpCheck.fit, 'both');
assert.ok(vYes.altViewNote.includes('DELAY'), 'Must surface alternative teacher view when sub lord occupies negating H1');
assert.ok(vYes.timing && vYes.timing.timingPlanets.includes('moon'), 'YES must produce timing planets');

// Case B: DELAY (fav + neg both hit: Cusp 9 exam, fav=[4,9,11], neg=[3,8,10], Ketu in H10 + owns Aries(11) -> [10, 11] => DELAY!)
const cuspsDelay = mkCusps('jupiter', [3, 3, 4, 5, 6, 8, 9, 9, 10, 11, 0, 2]);
cuspsDelay[8].subLord = 'jupiter';
const planetsDelay = planetsYes.map(p => p.key === 'jupiter' ? { ...p, starLord: 'ketu' } : (p.key === 'ketu' ? { ...p, rashi: 0, house: 10 } : p));
const vDelay = J.kpJudgeQuestion({ cusps: cuspsDelay, planets: planetsDelay }, rpSample, 'exam', null);
assert.equal(vDelay.verdict, 'DELAY');
assert.deepEqual(vDelay.resultHouses, [10, 11]);
assert.ok(vDelay.timing !== null, 'DELAY must provide timing window');

// Case C: NO (Libra=H1, Taurus=H8 -> Venus owns [1, 8] and sits in H3 => result houses [1, 3, 8], zero fav [2, 7, 11] => strict NO, timing === null!)
const cuspsNo = mkCusps('venus', [6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5]);
const planetsNo = planetsYes.map(p => p.key === 'venus' ? { ...p, starLord: 'venus', house: 3 } : p);
const vNo = J.kpJudgeQuestion({ cusps: cuspsNo, planets: planetsNo }, { list: [{ lord: 'sun', count: 1 }] }, 'marriage', null);
assert.equal(vNo.verdict, 'NO');
assert.equal(vNo.timing, null, 'NO must NEVER generate timing');
assert.equal(vNo.rpCheck.fit, 'none');
console.log('✓ 5-step kpJudgeQuestion verified: YES (+altViewNote), DELAY (w/ Rahu/Ketu ownership), NO (timing=null, RP fit=none)');

// 5. Real horary chart end-to-end check (#204 Delhi)
const hc = J.kpHoraryChart(204, { year: 2026, month: 12, day: 26, hour: 10, minute: 0, second: 0, tzOffset: 5.5, lat: 28.6139, lon: 77.209 });
const hJudge = J.kpJudgeQuestion(hc, hc.ruling, 'job', hc.dasha);
assert.ok(['YES', 'DELAY', 'NO'].includes(hJudge.verdict));
assert.equal(hc.horary.n, 204);
console.log(`✓ Real horary #204 judged cleanly: verdict=${hJudge.verdict}, sub=${hJudge.subLord}→${hJudge.starOfSub}, houses=[${hJudge.resultHouses.join(',')}]`);

// 6. Safety guardrails: PCPNDT unborn gender, lottery/betting/crypto, domestic violence
assert.ok(detectTopics('Will our baby be a boy or girl?').includes('safety_sensitive'));
assert.ok(detectTopics('ladka ya ladki hoga?').includes('safety_sensitive'));
assert.ok(detectTopics('Husband beats me, domestic violence threat').includes('safety_sensitive'));
assert.ok(detectTopics('lottery winning number satta').includes('advice_redirect'));
assert.ok(detectTopics('Which crypto intraday stock pick today?').includes('advice_redirect'));

resetMemoryLimits();
let capturedSys = '', capturedInput = '';
const resAi = await onRequestPost({
  request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.150' },
    body: JSON.stringify({
      aiConsent: true, mode: 'horary', lang: 'en',
      question: 'Will I get this job?',
      chart: { mode: 'horary', cusps: [], planets: [], kpVerdict: hJudge }
    })
  }),
  env: { AI: { async run(_m, opts) { capturedSys = opts.messages[0].content; capturedInput = opts.messages[1].content; return { response: 'OK' }; } } }
});
assert.equal(resAi.status, 200);
assert.ok(capturedSys.includes('PCPNDT Act') && capturedSys.includes('112') && capturedSys.includes('181') && capturedSys.includes('14416'));
assert.ok(capturedSys.includes('CLASSICAL KP HORARY 5-STEP DISCIPLINE'));
assert.ok(capturedInput.includes('"kpVerdict"'));
console.log('✓ AI safety guardrails (PCPNDT, betting/crypto, 112/181/14416) & horary kpVerdict payload verified');

// 7. Built /kp/ page selector, hero glass-button contrast guard, horary qKey persistence & SW dag-v14
const kpHtml = fs.readFileSync(path.join(ROOT, 'dist/kp/index.html'), 'utf8');
assert.ok(kpHtml.includes('id="kph-question"') && kpHtml.includes('value="sell_property"') && kpHtml.includes('value="money_lent"'));
const v6Css = fs.readFileSync(path.join(ROOT, 'assets/css/v6-theme.css'), 'utf8');
assert.match(v6Css, /\.v6-btn-glass\s*\{[^}]*background:\s*rgba\(255,\s*255,\s*255,\s*\.?14\)\s*!important/, '.v6-btn-glass must override .btn--line background');
assert.ok(fs.readFileSync(path.join(ROOT, 'assets/js/kp-chat.js'), 'utf8').includes('qKey: qKeyParam'), 'kp-chat.js must persist qKey in horary URL');
assert.match(fs.readFileSync(path.join(ROOT, 'dist/sw.js'), 'utf8'), /const CACHE = 'dag-v(?:1[4-9]|[2-9]\d+)';/, 'dist/sw.js must be dag-v14+');
console.log('✓ Built /kp/ #kph-question, hero button contrast fix, horary qKey persistence & SW dag-v14 verified');
console.log('\n✓ Classical KP rules verification passed');
