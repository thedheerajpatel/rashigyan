// Phase 2 Accuracy Matrix: 36 diverse synthetic charts (Indian, non-Indian, Southern Hemisphere,
// polar >66° Equal-house fallback, equator 0/0, Date Line, Leap Day, historical DST, pre-1945 India,
// seconds precision, ayanamsa/node modes) + real-transit Rashifal uniqueness checks.
//
// PROVENANCE NOTICE (HONEST):
// Checks internal astronomical/KP invariants, UTC equivalence, Vimshottari proportion tables,
// and real NASA/JPL Horizons longitudes (tested separately in test-accuracy.mjs, 56 samples).
// NOT a live comparison against Jagannatha Hora or Swiss Ephemeris binaries (not installed locally).
import assert from 'node:assert/strict';
import path from 'node:path';
import vm from 'node:vm';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const A = require(path.join(ROOT, 'assets/js/astro.js'));
const J = require(path.join(ROOT, 'assets/js/jyotish.js'));
const RT = require(path.join(ROOT, 'assets/js/rashifal-transit.js'));

const pCtx = vm.createContext({ Intl, Date, fetch: async () => new Response('{"ok":true,"places":[]}') });
pCtx.window = pCtx;
vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js/places.js'), 'utf8'), pCtx);
const PlacePicker = pCtx.PlacePicker;

const VIM_SEQ = ['ketu', 'venus', 'sun', 'moon', 'mars', 'rahu', 'jupiter', 'saturn', 'mercury'];
const VIM_YRS = { ketu: 7, venus: 20, sun: 6, moon: 10, mars: 7, rahu: 18, jupiter: 16, saturn: 19, mercury: 17 };
const SIGN_LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
const NAK_LEN = 360 / 27;

// Independent Vimshottari Sign/Star/Sub lord recomputation (cross-check against J.kpLords)
function independentLords(rawLon) {
  const lon = ((rawLon % 360) + 360) % 360;
  const rashi = Math.floor(lon / 30);
  const nak = Math.floor(lon / NAK_LEN);
  const starIdx = nak % 9;
  const starLord = VIM_SEQ[starIdx];
  const inNak = lon - nak * NAK_LEN;
  let acc = 0;
  let subLord = starLord;
  let subSpan = 0;
  let inSub = 0;
  for (let i = 0; i < 9; i++) {
    const k = VIM_SEQ[(starIdx + i) % 9];
    const span = NAK_LEN * (VIM_YRS[k] / 120);
    if (inNak < acc + span + 1e-12 || i === 8) {
      subLord = k;
      subSpan = span;
      inSub = Math.max(0, inNak - acc);
      break;
    }
    acc += span;
  }
  const subIdx = VIM_SEQ.indexOf(subLord);
  let acc2 = 0;
  let subSubLord = subLord;
  for (let i = 0; i < 9; i++) {
    const k = VIM_SEQ[(subIdx + i) % 9];
    const span = subSpan * (VIM_YRS[k] / 120);
    if (inSub < acc2 + span + 1e-12 || i === 8) {
      subSubLord = k;
      break;
    }
    acc2 += span;
  }
  return { rashi, signLord: SIGN_LORD[rashi], nak, pada: Math.min(4, Math.floor(inNak / (NAK_LEN / 4)) + 1), starLord, subLord, subSubLord };
}

function inArc(lon, start, end) {
  const d = ((lon - start) % 360 + 360) % 360;
  const span = ((end - start) % 360 + 360) % 360;
  return d < span + 1e-7;
}

// 36 diverse charts: Indian metros, small towns, Americas, Europe, Africa, Asia-Pacific,
// Southern Hemisphere, Polar >66°, Equator 0/0, Date Line, Leap Day, historical DST, pre-1945 India, seconds
const CHARTS = [
  { id: 'IN-Delhi-1988', date: '1988-11-14', time: '16:22:15', tz: 'Asia/Kolkata', lat: 28.6139, lon: 77.2090 },
  { id: 'IN-Mumbai-1995', date: '1995-05-15', time: '10:30:00', tz: 'Asia/Kolkata', lat: 19.0760, lon: 72.8777 },
  { id: 'IN-Kolkata-1943-IST+630', date: '1943-06-01', time: '12:00:00', tz: 'Asia/Kolkata', lat: 22.5726, lon: 88.3639 },
  { id: 'IN-Chennai-1900-LMT', date: '1900-01-01', time: '00:00:37', tz: 'Asia/Kolkata', lat: 13.0827, lon: 80.2707 },
  { id: 'IN-Bhubaneswar-2001', date: '2001-09-21', time: '04:15:42', tz: 'Asia/Kolkata', lat: 20.2961, lon: 85.8245 },
  { id: 'IN-Guwahati-1979', date: '1979-03-08', time: '23:59:59', tz: 'Asia/Kolkata', lat: 26.1445, lon: 91.7362 },
  { id: 'IN-Kochi-2024-Leap', date: '2024-02-29', time: '00:00:01', tz: 'Asia/Kolkata', lat: 9.9312, lon: 76.2673 },
  { id: 'IN-Srinagar-1990', date: '1990-12-21', time: '07:10:00', tz: 'Asia/Kolkata', lat: 34.0837, lon: 74.7973 },
  { id: 'IN-Jaipur-1968', date: '1968-07-04', time: '19:45:30', tz: 'Asia/Kolkata', lat: 26.9124, lon: 75.7873 },
  { id: 'IN-Ahmedabad-2012', date: '2012-10-18', time: '14:05:11', tz: 'Asia/Kolkata', lat: 23.0225, lon: 72.5714 },
  { id: 'NP-Kathmandu-1999', date: '1999-12-31', time: '23:45:00', tz: 'Asia/Kathmandu', lat: 27.7172, lon: 85.3240 },
  { id: 'LK-Colombo-1985', date: '1985-08-19', time: '06:00:00', tz: 'Asia/Colombo', lat: 6.9271, lon: 79.8612 },
  { id: 'BD-Dhaka-2005', date: '2005-04-14', time: '08:30:00', tz: 'Asia/Dhaka', lat: 23.8103, lon: 90.4125 },
  { id: 'AE-Dubai-2018', date: '2018-01-26', time: '15:20:00', tz: 'Asia/Dubai', lat: 25.2048, lon: 55.2708 },
  { id: 'SG-Singapore-2020', date: '2020-06-21', time: '11:55:00', tz: 'Asia/Singapore', lat: 1.3521, lon: 103.8198 },
  { id: 'JP-Tokyo-1992', date: '1992-04-02', time: '05:12:00', tz: 'Asia/Tokyo', lat: 35.6762, lon: 139.6503 },
  { id: 'US-NYC-DST-Summer', date: '1997-07-15', time: '14:30:00', tz: 'America/New_York', lat: 40.7128, lon: -74.0060 },
  { id: 'US-NYC-STD-Winter', date: '1997-01-15', time: '14:30:00', tz: 'America/New_York', lat: 40.7128, lon: -74.0060 },
  { id: 'US-NYC-PostSpringDST', date: '2024-03-10', time: '03:30:00', tz: 'America/New_York', lat: 40.7128, lon: -74.0060 },
  { id: 'US-NYC-PostFallDST', date: '2024-11-03', time: '02:30:00', tz: 'America/New_York', lat: 40.7128, lon: -74.0060 },
  { id: 'US-SF-1982', date: '1982-09-09', time: '21:15:45', tz: 'America/Los_Angeles', lat: 37.7749, lon: -122.4194 },
  { id: 'US-Chicago-2008', date: '2008-11-04', time: '18:00:00', tz: 'America/Chicago', lat: 41.8781, lon: -87.6298 },
  { id: 'CA-Toronto-1975', date: '1975-06-10', time: '09:05:00', tz: 'America/Toronto', lat: 43.6532, lon: -79.3832 },
  { id: 'UK-London-BST-1991', date: '1991-07-20', time: '13:40:00', tz: 'Europe/London', lat: 51.5072, lon: -0.1276 },
  { id: 'UK-London-GMT-1991', date: '1991-12-20', time: '13:40:00', tz: 'Europe/London', lat: 51.5072, lon: -0.1276 },
  { id: 'FR-Paris-1989', date: '1989-05-05', time: '03:20:00', tz: 'Europe/Paris', lat: 48.8566, lon: 2.3522 },
  { id: 'DE-Berlin-2000-Y2K', date: '2000-01-01', time: '12:00:00', tz: 'Europe/Berlin', lat: 52.5200, lon: 13.4050 },
  { id: 'AU-Sydney-SouthHem', date: '1996-11-22', time: '08:15:00', tz: 'Australia/Sydney', lat: -33.8688, lon: 151.2093 },
  { id: 'NZ-Auckland-DateLine', date: '2016-01-01', time: '00:15:00', tz: 'Pacific/Auckland', lat: -36.8485, lon: 174.7633 },
  { id: 'BR-SaoPaulo-SouthHem', date: '1993-02-14', time: '22:10:00', tz: 'America/Sao_Paulo', lat: -23.5505, lon: -46.6333 },
  { id: 'ZA-Johannesburg-SH', date: '2003-07-18', time: '10:00:00', tz: 'Africa/Johannesburg', lat: -26.2041, lon: 28.0473 },
  { id: 'EQ-NullIsland-0-0', date: '2020-03-20', time: '12:00:00', tz: 'UTC', lat: 0, lon: 0 },
  { id: 'POLAR-Tromso-69N', date: '1998-06-21', time: '12:00:00', tz: 'Europe/Oslo', lat: 69.6492, lon: 18.9553, expectFallback: true },
  { id: 'POLAR-McMurdo-77S', date: '2004-12-21', time: '12:00:00', tz: 'Pacific/Auckland', lat: -77.8463, lon: 166.6682, expectFallback: true },
  { id: 'HIGHLAT-Reykjavik-64N', date: '1994-08-01', time: '16:00:00', tz: 'Atlantic/Reykjavik', lat: 64.1466, lon: -21.9426 },
  { id: 'OLD-MODE-TRUE-NODE', date: '1988-11-14', time: '16:22:15', tz: 'Asia/Kolkata', lat: 28.6139, lon: 77.2090, ayanamsaMode: 'old', nodeMode: 'true' },
  { id: 'STRAIGHT-MODE-2030', date: '2030-05-10', time: '09:00:00', tz: 'UTC', lat: 51.4778, lon: 0, ayanamsaMode: 'straight', nodeMode: 'mean' }
];

assert.ok(CHARTS.length >= 30, 'Matrix must contain 30+ charts');

let polarCount = 0;
let utcEquivChecked = 0;

for (const c of CHARTS) {
  const lt = PlacePicker.resolveLocalTime(c.tz, c.date, c.time);
  assert.equal(lt.ok, true, `${c.id} timezone resolution failed: ${lt.error}`);
  const [y, mo, d] = c.date.split('-').map(Number);
  const [hh, mm, ss] = c.time.split(':').map(Number);
  const input = { year: y, month: mo, day: d, hour: hh, minute: mm, second: ss, tzOffset: lt.tzOffset, lat: c.lat, lon: c.lon };
  const opts = { ayanamsaMode: c.ayanamsaMode || 'newcomb', nodeMode: c.nodeMode || 'mean' };

  const chart = J.kpChart(input, opts);
  const astro = A.computeAll(input);

  // 1. 9 planets & 12 cusps present and finite
  assert.equal(chart.planets.length, 9, `${c.id}: expected 9 planets`);
  assert.equal(chart.cusps.length, 12, `${c.id}: expected 12 cusps`);
  assert.ok(chart.planets.every(p => Number.isFinite(p.lon) && p.lon >= 0 && p.lon < 360), `${c.id}: invalid planet lon`);
  assert.ok(chart.cusps.every(cu => Number.isFinite(cu.lon) && cu.lon >= 0 && cu.lon < 360), `${c.id}: invalid cusp lon`);

  // 2. Polar / high-lat house fallback check
  if (c.expectFallback) {
    assert.equal(!!chart.fallback, true, `${c.id}: expected polar Equal-house fallback`);
    polarCount++;
  }

  // 3. Strictly ascending Placidus/Equal cusps mod 360°
  let totalArc = 0;
  for (let i = 0; i < 12; i++) {
    const a = chart.cusps[i].lon;
    const b = chart.cusps[(i + 1) % 12].lon;
    const span = ((b - a) % 360 + 360) % 360;
    assert.ok(span > 1 && span < 120, `${c.id}: unusual cusp span H${i + 1}=${span.toFixed(2)}°`);
    totalArc += span;
  }
  assert.ok(Math.abs(totalArc - 360) < 1e-6, `${c.id}: cusp spans sum=${totalArc}`);

  // 4. Rahu–Ketu exact 180° opposition
  const rahu = chart.planets.find(p => p.key === 'rahu');
  const ketu = chart.planets.find(p => p.key === 'ketu');
  assert.ok(Math.abs(((ketu.lon - rahu.lon + 360) % 360) - 180) < 1e-6, `${c.id}: Rahu/Ketu not 180°`);

  // 5. Planet speed / retrograde invariants & house enclosure
  for (const p of chart.planets) {
    if (p.key === 'sun' || p.key === 'moon') assert.equal(!!p.retro, false, `${c.id}: ${p.key} cannot be retrograde`);
    if (opts.nodeMode === 'mean' && (p.key === 'rahu' || p.key === 'ketu')) assert.equal(!!p.retro, true, `${c.id}: mean ${p.key} must be retrograde`);
    assert.ok(p.house >= 1 && p.house <= 12, `${c.id}: ${p.key} invalid house ${p.house}`);
    const cStart = chart.cusps[p.house - 1].lon;
    const cEnd = chart.cusps[p.house % 12].lon;
    assert.ok(inArc(p.lon, cStart, cEnd), `${c.id}: ${p.key} (${p.lon.toFixed(2)}°) not inside H${p.house} [${cStart.toFixed(2)}°..${cEnd.toFixed(2)}°]`);

    // Independent Vimshottari lord check
    const ind = independentLords(p.lon);
    assert.equal(p.rashi, ind.rashi, `${c.id} ${p.key} rashi`);
    assert.equal(p.nakshatra, ind.nak, `${c.id} ${p.key} nak`);
    assert.equal(p.starLord, ind.starLord, `${c.id} ${p.key} starLord`);
    assert.equal(p.subLord, ind.subLord, `${c.id} ${p.key} subLord`);
    assert.equal(p.subSubLord, ind.subSubLord, `${c.id} ${p.key} subSubLord`);
  }

  // 6. Cusp independent Vimshottari lord check
  for (const cu of chart.cusps) {
    const ind = independentLords(cu.lon);
    assert.equal(cu.signLord, ind.signLord, `${c.id} C${cu.house} signLord`);
    assert.equal(cu.starLord, ind.starLord, `${c.id} C${cu.house} starLord`);
    assert.equal(cu.subLord, ind.subLord, `${c.id} C${cu.house} subLord`);
    assert.equal(cu.subSubLord, ind.subSubLord, `${c.id} C${cu.house} subSubLord`);
  }

  // 7. Astro.computeAll basic checks (Lagna, Moon Nakshatra/Pada, Mars Dosha boolean)
  const indMoon = independentLords(astro.planets[1].lon);
  assert.equal(astro.moonNakshatra, indMoon.nak, `${c.id} Astro moonNakshatra`);
  assert.equal(astro.moonPada, indMoon.pada, `${c.id} Astro moonPada`);
  assert.equal(typeof astro.marsDosha, 'boolean', `${c.id} marsDosha boolean`);

  // 8. Dasha invariants (sum = 120 years & Bhuktis sum = Mahadasha)
  const moon = chart.planets.find(p => p.key === 'moon');
  const targetMs = lt.utcMs + 10 * 365.2425 * 86400000;
  const dasha = J.kpDasha(moon.lon, lt.utcMs, targetMs, 365.2425);
  assert.equal(dasha.mahas.length, 9, `${c.id} 9 mahadashas`);
  assert.ok(dasha.currentMaha && dasha.currentBhukti && dasha.currentAntara, `${c.id} active DBA`);
  const bhuktiSum = dasha.bhuktis.reduce((s, b) => s + (b.endMs - b.startMs), 0);
  const mdLen = dasha.currentMaha.endMs - dasha.currentMaha.fullStartMs;
  assert.ok(Math.abs(bhuktiSum - mdLen) < 60000 || Math.abs(bhuktiSum - (dasha.currentMaha.endMs - dasha.currentMaha.startMs)) < 60000, `${c.id} bhuktis must sum to mahadasha (${bhuktiSum} vs ${mdLen})`);
  const antaraSum = dasha.antaras.reduce((s, a) => s + (a.endMs - a.startMs), 0);
  const adLen = dasha.currentBhukti.endMs - dasha.currentBhukti.startMs;
  assert.ok(Math.abs(antaraSum - adLen) < 60000, `${c.id} antaras must sum to bhukti (${antaraSum} vs ${adLen})`);

  // 9. Exact UTC equivalence: local DST wall time === UTC equivalent
  const u = new Date(lt.utcMs);
  const utcChart = J.kpChart({
    year: u.getUTCFullYear(), month: u.getUTCMonth() + 1, day: u.getUTCDate(),
    hour: u.getUTCHours(), minute: u.getUTCMinutes(), second: u.getUTCSeconds(),
    tzOffset: 0, lat: c.lat, lon: c.lon
  }, opts);
  assert.ok(Math.abs(utcChart.cusps[0].lon - chart.cusps[0].lon) < 1e-6, `${c.id} UTC equiv Asc mismatch`);
  assert.ok(Math.abs(utcChart.planets[1].lon - chart.planets[1].lon) < 1e-6, `${c.id} UTC equiv Moon mismatch`);
  utcEquivChecked++;
}

console.log(`✓ ${CHARTS.length} diverse charts passed all planet, lagna, cusp, nakshatra, lord, dasha & UTC/DST invariants (${polarCount} polar fallbacks, ${utcEquivChecked} UTC-equiv checks)`);
console.log('  Note: NOT compared against live Jagannatha Hora / Swiss Ephemeris binary (not installed locally).');

// 10. Real-Transit Rashifal checks: zero duplicates across 12 signs, real shifting across dates, zero fake %
for (const lang of ['en', 'hg', 'hi']) {
  const sky1 = RT.computeSky('2026-12-25');
  const sky2 = RT.computeSky('2026-12-28');
  const readings1 = Array.from({ length: 12 }, (_, i) => RT.dailyForTransit(i, '2026-12-25', lang, sky1));
  const readings2 = Array.from({ length: 12 }, (_, i) => RT.dailyForTransit(i, '2026-12-28', lang, sky2));

  const overallSet = new Set(readings1.map(r => r.overall));
  const loveSet = new Set(readings1.map(r => r.love));
  const careerSet = new Set(readings1.map(r => r.career));
  const moonHouseSet = new Set(readings1.map(r => r.houses.moon));
  assert.equal(overallSet.size, 12, `${lang}: all 12 signs must have unique overall text`);
  assert.equal(moonHouseSet.size, 12, `${lang}: all 12 signs must have unique Moon transit house`);
  assert.ok(loveSet.size >= 10, `${lang}: love text should vary across signs (${loveSet.size})`);
  assert.ok(careerSet.size >= 10, `${lang}: career text should vary across signs (${careerSet.size})`);
  assert.ok(readings1.every(r => !/\d+%/.test(r.badgeText) && r.source === 'sidereal-gochar-v1' && r.favCount >= 0 && r.favCount <= 9), `${lang}: no pseudo-% allowed`);
  assert.notEqual(readings1[0].overall, readings2[0].overall, `${lang}: text must shift with real Moon transit date`);
}
console.log('✓ Real-transit Rashifal verified (EN/HG/HI): 12/12 unique texts, unique Moon houses, date shift, zero fake percentages');
