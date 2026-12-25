import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { assessPredictionEvidence } from '../functions/lib/prediction-evidence.js';
import { evaluateForecasts } from './lib/evaluate-forecasts.mjs';
import { onRequestPost } from '../functions/api/kp-chat.js';

const require = createRequire(import.meta.url);
const Jyotish = require('../assets/js/jyotish.js');
const Astro = require('../assets/js/astro.js');
const input = { year: 1988, month: 11, day: 14, hour: 16, minute: 22, tzOffset: 5.5, lat: 28.6139, lon: 77.209 };
const options = { ayanamsaMode: 'newcomb', nodeMode: 'mean' };
const targetMs = Date.parse('2026-12-23T00:00Z');
const original = JSON.stringify(input);
const sensitivity = Jyotish.kpTimeSensitivity(input, options, targetMs);
assert.equal(JSON.stringify(input), original);
assert.deepEqual(sensitivity.sampleOffsetsMinutes, [-15, -10, -5, 0, 5, 10, 15]);
assert.ok(sensitivity.cuspChanges.some(change => change.house === 7 && change.changed.includes('subLord')));
assert.ok(sensitivity.dashaLordChanges.includes('currentBhukti'));
assert.equal(sensitivity.periodBoundaryRanges.length, 3);
const birthMs = Date.UTC(1988, 10, 14, 16, 22) - 5.5 * 3600000;
const baseMoon = Jyotish.kpChart(input, options).planets.find(planet => planet.key === 'moon');
const baseDasha = Jyotish.kpDasha(baseMoon.lon, birthMs, targetMs);
for (const range of sensitivity.periodBoundaryRanges) {
  const period = baseDasha[range.level];
  assert.ok(range.lords.includes(period.lord));
  assert.ok(Date.parse(range.earliestStartUtc) <= period.startMs && Date.parse(range.latestStartUtc) >= period.startMs);
  assert.ok(Date.parse(range.earliestEndUtc) <= period.endMs && Date.parse(range.latestEndUtc) >= period.endMs);
}
const utcDate = new Date(birthMs);
const equivalentUtcInput = { ...input, year: utcDate.getUTCFullYear(), month: utcDate.getUTCMonth() + 1,
  day: utcDate.getUTCDate(), hour: utcDate.getUTCHours(), minute: utcDate.getUTCMinutes(), tzOffset: 0 };
assert.deepEqual(Jyotish.kpTimeSensitivity(equivalentUtcInput, options, targetMs), sensitivity);
const midnight = Jyotish.kpTimeSensitivity({ ...input, year: 2000, month: 1, day: 1, hour: 0, minute: 0, tzOffset: 0 }, options, targetMs);
assert.equal(midnight.sampleOffsetsMinutes.length, 7);
const polar = Jyotish.kpTimeSensitivity({ ...input, lat: 80 }, options, targetMs);
assert.equal(polar.houseFallback, true);
assert.throws(() => Jyotish.kpTimeSensitivity({ ...input, lat: 91 }, options, targetMs));
assert.throws(() => Jyotish.kpTimeSensitivity(input, options, birthMs));
assert.notDeepEqual(Jyotish.kpTimeSensitivity(input, { ayanamsaMode: 'old', nodeMode: 'true' }, targetMs), sensitivity);
console.log('✓ Seven UTC perturbations, unchanged inputs, settings, midnight rollover, fallback and sampled period ranges');

const chart = { mode: 'birth', cusps: [], planets: [], timeSensitivity: sensitivity,
  meta: { ephemeris: Astro.ephemerisEngine(), houseSystem: 'Placidus' },
  dataQuality: { timezone: 'Asia/Kolkata', utc: new Date(birthMs).toISOString(), timeAccuracy: 'user supplied', lat: input.lat, lon: input.lon } };
const evidence = assessPredictionEvidence(chart, ['marriage']);
assert.ok(evidence.affectedHouses.includes(7));
assert.equal(evidence.calibratedProbability, null);
assert.equal(evidence.exactEventDatesSupported, false);
assert.equal(evidence.predictiveValidation, 'not-established');
assert.ok(evidence.reasons.includes('topic-cusps-change-with-birth-time'));
assert.equal(assessPredictionEvidence({ ...chart, timeUnknown: true }).sensitivity, null);
assert.equal(assessPredictionEvidence({ ...chart, timeSensitivity: { ...sensitivity, cuspChanges: [null] } }).sensitivity, null);
assert.equal(assessPredictionEvidence({ cusps: [], planets: [], meta: { ephemeris: 7 } }).status, 'limited-input-evidence');
const stable = { ...sensitivity, cuspChanges: [], planetHouseChanges: [], moonChanges: [], dashaLordChanges: [], divisionalChanges: [] };
assert.equal(assessPredictionEvidence({ ...chart, timeSensitivity: stable }).status, 'reference-data-available');
assert.equal(assessPredictionEvidence({ ...chart, timeSensitivity: stable }).predictiveValidation, 'not-established');

let captured;
const response = await onRequestPost({ request: new Request('https://example.test/api/kp-chat', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ aiConsent: true, lang: 'en', question: 'When will I marry?', chart, previousInteractionId: 'synthetic-previous' })
}), env: { AI: { async run(model, request) { captured = request.messages; return { response: 'Traditional interpretation, not a guaranteed event date.' }; } } } });
assert.equal(response.status, 200);
assert.ok(captured.some(message => message.content.includes('[PREDICTION_EVIDENCE_LIMITS]')));
assert.ok(captured.some(message => message.content.includes('topic-cusps-change-with-birth-time')));
assert.ok(captured[0].content.includes('NOT forecast event windows'));
console.log('✓ Deterministic topic evidence limits, malformed/missing evidence, no confidence inflation and AI transport');
const originalFetch = globalThis.fetch;
try {
  let geminiBody;
  globalThis.fetch = async (url, request) => {
    geminiBody = JSON.parse(request.body);
    return new Response(JSON.stringify({ id: 'synthetic-next', outputs: [{ type: 'text', text: 'Timing remains uncertain.' }] }), { headers: { 'Content-Type': 'application/json' } });
  };
  const continuation = await onRequestPost({ request: new Request('https://example.test/api/kp-chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ aiConsent: true, lang: 'en', question: 'And my wedding date?', chart, previousInteractionId: 'synthetic-previous' })
  }), env: { GEMINI_API_KEY: 'mock-only' } });
  assert.equal(continuation.status, 200);
  assert.ok(geminiBody.input.includes('[PREDICTION_EVIDENCE_LIMITS]'));
  assert.ok(geminiBody.input.includes('topic-cusps-change-with-birth-time'));
  assert.ok(!geminiBody.input.includes('[KP_CHART_DATA]'));
} finally { globalThis.fetch = originalFetch; }
console.log('✓ Evidence limits refreshed on Gemini continuation, not just first messages');

const record = { id: 'synthetic-positive', topic: 'first-job-start', issuedOn: '2025-12-31', horizonStart: '2026-01-01',
  horizonEnd: '2026-01-10', observedThrough: '2026-01-10', outcomeDate: '2026-01-04',
  predictedWindows: [{ start: '2026-01-02', end: '2026-01-05' }, { start: '2026-01-04', end: '2026-01-06' }] };
const dataset = { schemaVersion: 1, kind: 'synthetic-fixture', cases: [record,
  { ...record, id: 'synthetic-negative', outcomeDate: null },
  { ...record, id: 'synthetic-abstain', predictedWindows: [] }] };
const result = evaluateForecasts(dataset);
assert.equal(result.hits, 1);
assert.equal(result.abstentions, 1);
assert.equal(result.positiveCaseRecall, 0.5);
assert.equal(result.falseAlarmFractionAmongNegativeCases, 1);
assert.equal(result.rows[0].coveredDays, 5);
assert.equal(result.uniformTimingExpectedHitsOnPositiveCases, 0.5);
assert.ok(result.warning.includes('No real-world prediction accuracy'));
const broad = evaluateForecasts({ ...dataset, cases: [{ ...record, predictedWindows: [{ start: record.horizonStart, end: record.horizonEnd }] }] });
assert.equal(broad.hits, 1);
assert.equal(broad.uniformTimingExpectedHitsOnPositiveCases, 1);
assert.equal(broad.meanHorizonFractionCovered, 1);
assert.equal(evaluateForecasts({ ...dataset, cases: [{ ...record, outcomeDate: null, predictedWindows: [] }] }).positiveCaseRecall, null);
for (const invalid of [
  { ...record, issuedOn: record.horizonStart }, { ...record, observedThrough: '2026-01-09' },
  { ...record, outcomeDate: '2026-02-01' }, { ...record, outcomeDate: '2026-02-30' },
  { ...record, outcomeDate: undefined }, { ...record, predictedWindows: [{ start: '2025-12-01', end: record.horizonEnd }] }
]) assert.throws(() => evaluateForecasts({ ...dataset, cases: [invalid] }));
assert.throws(() => evaluateForecasts({ ...dataset, cases: [record, record] }));
console.log('✓ Synthetic evaluator: positives, negatives, abstention, overlapping/broad windows, illustrative baseline and leakage/date guards');

assert.ok(fs.readFileSync(new URL('../docs/prediction-evaluation.md', import.meta.url), 'utf8').includes('No real-world predictive accuracy improvement'));
