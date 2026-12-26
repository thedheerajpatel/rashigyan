import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { onRequestGet } from '../functions/api/places.js';
import { onRequestPost } from '../functions/api/kp-chat.js';

const require = createRequire(import.meta.url);
const Astro = require('../assets/js/astro.js');
const Jyotish = require('../assets/js/jyotish.js');
for (const [jd, expected] of [
  [2415020, 22.363468744305445],
  [2433282.5, 23.062006855141778],
  [2451545, 23.760544965978113],
  [2469807.5, 24.459083076814448],
  [2488070, 25.15762118765078]
]) {
  assert.ok(Math.abs(Jyotish.kpAyanamsa(jd, 'newcomb') - expected) < 1e-12, 'KP-Newcomb convention at JD ' + jd);
  assert.equal(Jyotish.kpAyanamsa(jd), Jyotish.kpAyanamsa(jd, 'newcomb'));
  assert.equal(Jyotish.kpAyanamsa(jd, 'old'), Astro.ayanamsa(jd) - 5.8111 / 60 - 0.0155);
  assert.equal(Jyotish.kpAyanamsa(jd, 'straight'), 22.3741667 + (jd - 2415020) / 365.2421988 * (50.2388475 / 3600));
}
console.log('✓ KP-Newcomb compatibility convention across 1900–2100; old and straight modes unchanged (not an independent astronomy reference)');
const reference = JSON.parse(fs.readFileSync(new URL('./fixtures/jpl-longitudes.json', import.meta.url), 'utf8'));
assert.match(Astro.ephemerisEngine(), /astronomy-engine/);
assert.equal(reference.samples.length, 70);
let largestError = 0;
for (const sample of reference.samples) {
  const longitude = sample.body === 'sun' ? Astro.sunTropical(sample.jd)
    : sample.body === 'moon' ? Astro.moonTropical(sample.jd) : Astro.planetTropical(sample.body, sample.jd);
  const error = Math.abs((longitude - sample.longitude + 540) % 360 - 180);
  largestError = Math.max(largestError, error);
  assert.ok(error < 0.01, `${sample.body} at JD ${sample.jd}: ${error} degrees`);
}
console.log(`✓ 70 independent JPL longitude fixtures (1900–2035, incl. 1943 & 1947); largest difference ${(largestError * 3600).toFixed(2)} arcseconds (sample-only, not a global accuracy claim)`);

const context = vm.createContext({ Intl, Date, fetch: async () => new Response(JSON.stringify({ ok: true, places: [] })) });
context.window = context;
vm.runInContext(fs.readFileSync(new URL('../assets/js/places.js', import.meta.url), 'utf8'), context);
const picker = context.PlacePicker;
const secondInput = { year: 2001, month: 2, day: 3, hour: 0, minute: 0, second: 47, tzOffset: 5.75, lat: 27.7, lon: 85.3 };
const expectedSecondJd = Astro.toJulian(new Date('2001-02-02T18:15:47.000Z'));
assert.equal(Astro.compute(secondInput).jd, expectedSecondJd);
assert.equal(Astro.computeAll(secondInput).jd, expectedSecondJd);
assert.equal(Astro.compute({ ...secondInput, second: undefined }).jd, Astro.compute({ ...secondInput, second: 0 }).jd);
for (const [zone, date, time, offset, utc] of [
  ['Asia/Kathmandu', '2024-01-01', '00:00:47', 5.75, '2023-12-31T18:15:47.000Z'],
  ['Asia/Kolkata', '1900-01-01', '00:00:37', 5 + 21 / 60 + 10 / 3600, '1899-12-31T18:39:27.000Z'],
  ['America/New_York', '2024-07-01', '12:00', -4, '2024-07-01T16:00:00.000Z'],
  ['America/New_York', '2024-01-01', '00:00', -5, '2024-01-01T05:00:00.000Z'],
  ['America/New_York', '2024-03-10', '03:30', -4, '2024-03-10T07:30:00.000Z'],
  ['America/New_York', '2024-11-03', '02:30', -5, '2024-11-03T07:30:00.000Z'],
  ['Asia/Kathmandu', '2024-01-01', '00:00', 5.75, '2023-12-31T18:15:00.000Z'],
  ['Asia/Kolkata', '1943-06-01', '12:00', 6.5, '1943-06-01T05:30:00.000Z'],
  ['Asia/Kolkata', '1900-01-01', '00:00', 5 + 21 / 60 + 10 / 3600, '1899-12-31T18:38:50.000Z']
]) {
  const result = picker.resolveLocalTime(zone, date, time);
  assert.equal(result.ok, true, `${zone} ${date} ${time}`);
  assert.ok(Math.abs(result.tzOffset - offset) < 1e-10);
  assert.equal(new Date(result.utcMs).toISOString(), utc);
}
for (const [zone, date, time, error] of [
  ['America/New_York', '2024-03-10', '02:30', 'nonexistent'],
  ['America/New_York', '2024-11-03', '01:30', 'ambiguous'],
  ['Australia/Lord_Howe', '2024-04-07', '01:45', 'ambiguous'],
  ['Pacific/Apia', '2011-12-30', '12:00', 'nonexistent'],
  ['Invalid/Zone', '2024-01-01', '12:00', 'timezone'],
  ['', '2024-01-01', '12:00', 'timezone'],
  ['Asia/Kolkata', '2024-02-30', '12:00', 'datetime'],
  ['Asia/Kolkata', '2024-01-01', '24:01', 'datetime']
]) {
  assert.equal(picker.resolveLocalTime(zone, date, time).error, error);
  assert.ok(Number.isNaN(picker.tzOffsetFor(zone, date, time)));
}
const resolve = input => new Promise(done => picker.resolveCb(input, '2024-01-01', '12:00', (place, error) => done({ place, error })));
assert.equal((await resolve({ value: '' })).place, null);
assert.equal((await resolve({ value: 'NotAnActualCity999' })).place, null);
assert.equal(picker.findOffline('notdelhinotacity'), null);
assert.equal((await resolve({ value: 'Delhi' })).place.tzOffset, 5.5);
assert.equal((await resolve({ value: 'Chosen', dataset: { lat: '91', lon: '0', tz: 'UTC', placeLabel: 'Chosen' } })).place, null);
assert.equal((await resolve({ value: 'Chosen', dataset: { lat: '0', lon: '0', tz: 'UTC', placeLabel: 'Chosen' } })).place.utcMs, Date.parse('2024-01-01T12:00Z'));
context.fetch = async () => new Response(JSON.stringify({ ok: true, places: [
  { label: 'First', lat: 1, lon: 2, tz: 'UTC' }, { label: 'Second', lat: 3, lon: 4, tz: 'UTC' }
] }));
assert.equal((await resolve({ value: 'Ambiguous town' })).place, null);
console.log('✓ DST gaps/folds, midnight, half-hour transitions, skipped day, historical India, invalid zones/dates, coordinates and unresolved/ambiguous cities');

for (const query of ['tz=1', 'tz=1&lat=91&lon=0', 'tz=1&lat=0&lon=181', 'tz=1&lat=&lon=0']) {
  const response = await onRequestGet({ request: new Request('https://example.test/api/places?' + query) });
  assert.equal(response.status, 400);
}
const originalFetch = globalThis.fetch;
try {
  globalThis.fetch = async () => { throw new Error('mock offline'); };
  const response = await onRequestGet({ request: new Request('https://example.test/api/places?tz=1&lat=40&lon=-75&cc=US') });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).ok, false);
} finally {
  globalThis.fetch = originalFetch;
}

for (const timeUnknown of [false, true]) {
  let captured;
  const chart = { cusps: [], planets: [], timeUnknown, meta: { ephemeris: Astro.ephemerisEngine() }, dataQuality: { timezone: 'Asia/Kolkata', timeAccuracy: timeUnknown ? 'unknown; noon reference only' : 'user supplied' } };
  const response = await onRequestPost({
    request: new Request('https://example.test/api/kp-chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ aiConsent: true, lang: 'en', question: 'Verify my past and guarantee marriage timing', chart }) }),
    env: { AI: { async run(model, options) { captured = options.messages; return { response: 'Traditional interpretation only.' }; } } }
  });
  assert.equal(response.status, 200);
  const instruction = captured[0].content;
  assert.ok(instruction.includes('not demonstrated treatments'));
  assert.ok(instruction.includes('NOT calibrated probabilities'));
  assert.ok(instruction.includes('ask the user for an actual dated event first'));
  assert.ok(instruction.includes('Never guarantee events'));
  assert.ok(captured.some(message => message.content.includes('"dataQuality"')));
  assert.ok(!instruction.includes('2020–2025'));
  if (timeUnknown) assert.ok(instruction.includes('have NOT been verified stable'));
}
console.log('✓ No invented longitude timezone fallback; AI receives provenance, uncertainty, no guaranteed dates/probabilities/past biography');
