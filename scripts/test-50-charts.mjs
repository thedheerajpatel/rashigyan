// Phase A: 50-Chart Accuracy & Boundary Verification Suite
// NOTE (Honesty / Licensing): Swiss Ephemeris (`swetest`/`pyswisseph`, AGPL v3 / commercial) is NOT installed
// locally and NOT bundled. Longitude parity is verified against 56 real NASA/JPL Horizons DE441 samples (1900–2035),
// ICRC 1956 Lahiri epoch (1956-03-21 0h UT = 23°15'00.658" true), and strict astronomical/BPHS/KP invariants across 50 charts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const A = require(path.join(ROOT, 'assets/js/astro.js'));
const J = require(path.join(ROOT, 'assets/js/jyotish.js'));
const PE = require(path.join(ROOT, 'assets/js/pro-engine.js'));

const norm = x => ((x % 360) + 360) % 360;
const angErr = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

// 1. Verify Lahiri (Chitrapaksha) Ayanamsa vs ICRC 1956-03-21 0h UT official epoch (23°15'00.658" true)
const jd1956 = A.toJulian(new Date('1956-03-21T00:00:00Z'));
const expected1956True = 23 + 15 / 60 + 0.658 / 3600;
const actual1956True = A.ayanamsa(jd1956);
const diff1956Arcsec = (actual1956True - expected1956True) * 3600;
const jd2000 = 2451545.0;
const expected2000Mean = 23 + 51 / 60 + 25.5325 / 3600; // published SE_SIDM_LAHIRI J2000 mean
const actual2000Mean = A.ayanamsa(jd2000) - A.nutation(jd2000).dPsi;
const diff2000Arcsec = (actual2000Mean - expected2000Mean) * 3600;

assert.ok(Math.abs(diff1956Arcsec) < 1.0, `1956-03-21 Lahiri diff too large: ${diff1956Arcsec.toFixed(2)}"`);
assert.ok(Math.abs(diff2000Arcsec) < 0.2, `J2000 mean Lahiri diff too large: ${diff2000Arcsec.toFixed(2)}"`);

console.log('### Ayanamsa Reference Table (IAU 1976 Lieske + dPsi)');
console.log('| Epoch | Expected | Actual | Diff |');
console.log('|---|---:|---:|---:|');
console.log(`| 1956-03-21 00:00 UT (ICRC true) | ${expected1956True.toFixed(6)}° | ${actual1956True.toFixed(6)}° | ${diff1956Arcsec.toFixed(2)}" |`);
console.log(`| 2000-01-01 12:00 TT (J2000 mean) | ${expected2000Mean.toFixed(6)}° | ${actual2000Mean.toFixed(6)}° | ${diff2000Arcsec.toFixed(2)}" |`);

// 2. Verify all 70 real NASA/JPL Horizons DE441 samples (1900–2035, incl. 1943 wartime IST & 1947 Independence) and print worst-per-body table
const jpl = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/fixtures/jpl-longitudes.json'), 'utf8'));
assert.equal(jpl.samples.length, 70);
const worstByBody = {};
for (const s of jpl.samples) {
  const actual = s.body === 'sun' ? A.sunTropical(s.jd) : (s.body === 'moon' ? A.moonTropical(s.jd) : A.planetTropical(s.body, s.jd));
  const diffDeg = angErr(actual, s.longitude);
  const diffArcsec = diffDeg * 3600;
  assert.ok(diffDeg < 0.01, `${s.body} JD ${s.jd}: diff ${diffArcsec.toFixed(2)}" exceeds 36"`);
  if (!worstByBody[s.body] || diffArcsec > worstByBody[s.body].diffArcsec) {
    worstByBody[s.body] = { jd: s.jd, expected: s.longitude, actual, diffArcsec };
  }
}
console.log('\n### Worst-Case NASA/JPL Horizons DE441 Parity (70 samples, 1900–2035)');
console.log('| Body | JD | Expected (deg) | Actual (deg) | Diff (arcsec) |');
console.log('|---|---:|---:|---:|---:|');
for (const [body, w] of Object.entries(worstByBody)) {
  console.log(`| ${body} | ${w.jd.toFixed(1)} | ${w.expected.toFixed(5)}° | ${w.actual.toFixed(5)}° | ${w.diffArcsec.toFixed(2)}" |`);
}

// 3. 50 diverse charts: pre-1947, DST, southern hemisphere, midnight, sign/nakshatra boundaries, global/polar
const CHARTS_50 = [
  // Pre-1947 births (incl. LMT +5:21:10 & wartime IST +6:30 & Independence midnight)
  { id: 'pre1900-cal', y: 1900, m: 1, d: 1, h: 0, mi: 0, s: 37, tz: 5 + 21/60 + 10/3600, lat: 22.5726, lon: 88.3639, tag: 'pre-1947' },
  { id: 'pre1912-del', y: 1912, m: 6, d: 15, h: 6, mi: 30, s: 0, tz: 5.5, lat: 28.6139, lon: 77.2090, tag: 'pre-1947' },
  { id: 'pre1923-mum', y: 1923, m: 11, d: 2, h: 14, mi: 15, s: 0, tz: 5.5, lat: 19.0760, lon: 72.8777, tag: 'pre-1947' },
  { id: 'pre1935-chn', y: 1935, m: 3, d: 21, h: 8, mi: 45, s: 0, tz: 5.5, lat: 13.0827, lon: 80.2707, tag: 'pre-1947' },
  { id: 'pre1943-war', y: 1943, m: 6, d: 1, h: 12, mi: 0, s: 0, tz: 6.5, lat: 22.5726, lon: 88.3639, tag: 'pre-1947' },
  { id: 'pre1947-ind', y: 1947, m: 8, d: 15, h: 0, mi: 0, s: 0, tz: 5.5, lat: 28.6139, lon: 77.2090, tag: 'pre-1947/midnight' },
  // DST places (summer & winter offsets)
  { id: 'dst-nyc-sum', y: 1990, m: 7, d: 4, h: 14, mi: 30, s: 0, tz: -4, lat: 40.7128, lon: -74.0060, tag: 'dst' },
  { id: 'dst-nyc-win', y: 1990, m: 1, d: 15, h: 9, mi: 10, s: 0, tz: -5, lat: 40.7128, lon: -74.0060, tag: 'dst' },
  { id: 'dst-lon-bst', y: 1985, m: 8, d: 10, h: 16, mi: 20, s: 0, tz: 1, lat: 51.5074, lon: -0.1278, tag: 'dst' },
  { id: 'dst-lon-gmt', y: 1985, m: 12, d: 20, h: 22, mi: 5, s: 0, tz: 0, lat: 51.5074, lon: -0.1278, tag: 'dst' },
  { id: 'dst-par-sum', y: 1998, m: 7, d: 12, h: 21, mi: 0, s: 0, tz: 2, lat: 48.8566, lon: 2.3522, tag: 'dst' },
  { id: 'dst-ber-sum', y: 2001, m: 5, d: 25, h: 11, mi: 11, s: 11, tz: 2, lat: 52.5200, lon: 13.4050, tag: 'dst' },
  { id: 'dst-tor-edt', y: 1994, m: 9, d: 3, h: 7, mi: 42, s: 0, tz: -4, lat: 43.6532, lon: -79.3832, tag: 'dst' },
  { id: 'dst-lax-pdt', y: 2005, m: 4, d: 18, h: 19, mi: 5, s: 30, tz: -7, lat: 34.0522, lon: -118.2437, tag: 'dst' },
  { id: 'dst-chi-cst', y: 2010, m: 2, d: 14, h: 23, mi: 30, s: 0, tz: -6, lat: 41.8781, lon: -87.6298, tag: 'dst' },
  { id: 'dst-cai-sum', y: 2024, m: 7, d: 1, h: 13, mi: 0, s: 0, tz: 3, lat: 30.0444, lon: 31.2357, tag: 'dst' },
  { id: 'dst-lhi-sum', y: 2024, m: 1, d: 10, h: 12, mi: 0, s: 0, tz: 11, lat: -31.5553, lon: 159.0821, tag: 'dst/south' },
  { id: 'dst-lhi-win', y: 2024, m: 7, d: 10, h: 12, mi: 0, s: 0, tz: 10.5, lat: -31.5553, lon: 159.0821, tag: 'dst/south' },
  // Southern hemisphere
  { id: 'sth-syd-sum', y: 1992, m: 1, d: 26, h: 10, mi: 15, s: 0, tz: 11, lat: -33.8688, lon: 151.2093, tag: 'south' },
  { id: 'sth-mel-win', y: 1996, m: 7, d: 8, h: 18, mi: 40, s: 0, tz: 10, lat: -37.8136, lon: 144.9631, tag: 'south' },
  { id: 'sth-cpt',     y: 1988, m: 3, d: 14, h: 6, mi: 55, s: 0, tz: 2, lat: -33.9249, lon: 18.4241, tag: 'south' },
  { id: 'sth-bue',     y: 1999, m: 10, d: 22, h: 15, mi: 10, s: 0, tz: -3, lat: -34.6037, lon: -58.3816, tag: 'south' },
  { id: 'sth-akl',     y: 2015, m: 12, d: 31, h: 23, mi: 50, s: 0, tz: 13, lat: -36.8485, lon: 174.7633, tag: 'south/midnight' },
  { id: 'sth-scl',     y: 2002, m: 6, d: 5, h: 12, mi: 25, s: 0, tz: -4, lat: -33.4489, lon: -70.6693, tag: 'south' },
  { id: 'sth-jnb',     y: 2008, m: 4, d: 27, h: 9, mi: 30, s: 0, tz: 2, lat: -26.2041, lon: 28.0473, tag: 'south' },
  { id: 'sth-per',     y: 2012, m: 8, d: 19, h: 4, mi: 20, s: 0, tz: 8, lat: -31.9505, lon: 115.8605, tag: 'south' },
  { id: 'sth-rio',     y: 2018, m: 2, d: 10, h: 17, mi: 45, s: 0, tz: -2, lat: -22.9068, lon: -43.1729, tag: 'south/dst' },
  { id: 'sth-lim',     y: 2020, m: 5, d: 1, h: 11, mi: 0, s: 0, tz: -5, lat: -12.0464, lon: -77.0428, tag: 'south' },
  // Midnight births
  { id: 'mid-del-00',  y: 2024, m: 1, d: 1, h: 0, mi: 0, s: 0, tz: 5.5, lat: 28.6139, lon: 77.2090, tag: 'midnight' },
  { id: 'mid-mum-23',  y: 2024, m: 12, d: 31, h: 23, mi: 59, s: 59, tz: 5.5, lat: 19.0760, lon: 72.8777, tag: 'midnight' },
  { id: 'mid-ktm-47',  y: 2001, m: 2, d: 3, h: 0, mi: 0, s: 47, tz: 5.75, lat: 27.7172, lon: 85.3240, tag: 'midnight' },
  { id: 'mid-tok-15',  y: 1995, m: 11, d: 14, h: 0, mi: 15, s: 0, tz: 9, lat: 35.6762, lon: 139.6503, tag: 'midnight' },
  { id: 'mid-dxb-55',  y: 2019, m: 7, d: 20, h: 23, mi: 55, s: 0, tz: 4, lat: 25.2048, lon: 55.2708, tag: 'midnight' },
  // Sign / Nakshatra / Solstice / Equinox / Eclipse boundaries
  { id: 'bnd-makar24', y: 2024, m: 1, d: 15, h: 2, mi: 44, s: 0, tz: 5.5, lat: 28.6139, lon: 77.2090, tag: 'boundary' },
  { id: 'bnd-makar25', y: 2025, m: 1, d: 14, h: 9, mi: 3, s: 0, tz: 5.5, lat: 28.6139, lon: 77.2090, tag: 'boundary' },
  { id: 'bnd-veq24',   y: 2024, m: 3, d: 20, h: 8, mi: 36, s: 0, tz: 5.5, lat: 28.6139, lon: 77.2090, tag: 'boundary' },
  { id: 'bnd-sol24',   y: 2024, m: 6, d: 21, h: 1, mi: 51, s: 0, tz: 5.5, lat: 28.6139, lon: 77.2090, tag: 'boundary' },
  { id: 'bnd-ecl24',   y: 2024, m: 4, d: 8, h: 23, mi: 51, s: 0, tz: 5.5, lat: 28.6139, lon: 77.2090, tag: 'boundary' },
  { id: 'bnd-fm24',    y: 2024, m: 1, d: 25, h: 23, mi: 24, s: 0, tz: 5.5, lat: 28.6139, lon: 77.2090, tag: 'boundary' },
  { id: 'bnd-leap00',  y: 2000, m: 2, d: 29, h: 12, mi: 0, s: 0, tz: 0, lat: 0.0, lon: 0.0, tag: 'boundary/eq' },
  { id: 'bnd-leap24',  y: 2024, m: 2, d: 29, h: 18, mi: 30, s: 0, tz: 5.5, lat: 20.2961, lon: 85.8245, tag: 'boundary' },
  // Diverse Indian & global + polar fallbacks
  { id: 'ind-bbs',     y: 1988, m: 11, d: 14, h: 16, mi: 22, s: 0, tz: 5.5, lat: 20.2961, lon: 85.8245, tag: 'india' },
  { id: 'ind-var',     y: 1979, m: 5, d: 10, h: 5, mi: 12, s: 0, tz: 5.5, lat: 25.3176, lon: 82.9739, tag: 'india' },
  { id: 'ind-jai',     y: 1995, m: 8, d: 15, h: 10, mi: 30, s: 0, tz: 5.5, lat: 26.9124, lon: 75.7873, tag: 'india' },
  { id: 'ind-blr',     y: 2003, m: 10, d: 2, h: 7, mi: 0, s: 0, tz: 5.5, lat: 12.9716, lon: 77.5946, tag: 'india' },
  { id: 'ind-koc',     y: 1991, m: 4, d: 14, h: 13, mi: 20, s: 0, tz: 5.5, lat: 9.9312, lon: 76.2673, tag: 'india' },
  { id: 'ind-sgr',     y: 1984, m: 1, d: 22, h: 16, mi: 40, s: 0, tz: 5.5, lat: 34.0837, lon: 74.7973, tag: 'india' },
  { id: 'glb-sgp',     y: 2016, m: 3, d: 9, h: 8, mi: 15, s: 0, tz: 8, lat: 1.3521, lon: 103.8198, tag: 'global' },
  { id: 'glb-thr',     y: 2011, m: 6, d: 1, h: 15, mi: 30, s: 0, tz: 4.5, lat: 35.6892, lon: 51.3890, tag: 'global' },
  { id: 'pol-trm',     y: 2022, m: 6, d: 21, h: 12, mi: 0, s: 0, tz: 2, lat: 69.6492, lon: 18.9553, tag: 'polar' }
];
assert.equal(CHARTS_50.length, 50, 'Must contain exactly 50 charts');

function bphsD9Sign(lon) {
  const s = Math.floor(norm(lon) / 30);
  const part = Math.floor((norm(lon) % 30) / (30 / 9));
  const start = [0, 9, 6, 3][s % 4];
  return (start + part) % 12;
}
function bphsD10Sign(lon) {
  const s = Math.floor(norm(lon) / 30);
  const part = Math.floor((norm(lon) % 30) / 3);
  return ((s % 2 === 0 ? s : (s + 8) % 12) + part) % 12;
}

let boundaryFlaggedCharts = 0;
let totalBoundaryFlags = 0;
let polarFallbacks = 0;
for (const c of CHARTS_50) {
  const input = { year: c.y, month: c.m, day: c.d, hour: c.h, minute: c.mi, second: c.s, tzOffset: c.tz, lat: c.lat, lon: c.lon };
  const kc = J.kpChart(input);
  assert.equal(kc.planets.length, 9, `${c.id}: 9 planets`);
  assert.equal(kc.cusps.length, 12, `${c.id}: 12 cusps`);

  // Lagna = cusp 1; cusp 7 = cusp 1 + 180°
  assert.ok(angErr(kc.cusps[0].lon, kc.cusps[6].lon - 180) < 0.01, `${c.id}: Cusp 7 opposition`);
  if (Math.abs(c.lat) > 62) { assert.equal(kc.fallback, true, `${c.id}: polar Equal fallback`); polarFallbacks++; }

  // Monotonic cusp progression mod 360
  let totalSpan = 0;
  for (let i = 0; i < 12; i++) {
    const span = norm(kc.cusps[(i + 1) % 12].lon - kc.cusps[i].lon);
    assert.ok(span > 5 && span < 90, `${c.id}: cusp ${i + 1} span ${span}`);
    totalSpan += span;
  }
  assert.ok(Math.abs(totalSpan - 360) < 1e-4, `${c.id}: cusp sum ${totalSpan}`);

  // Rahu/Ketu exact opposition + valid nakshatra/pada/sub/sub-sub
  const rahu = kc.planets.find(p => p.key === 'rahu');
  const ketu = kc.planets.find(p => p.key === 'ketu');
  assert.ok(angErr(rahu.lon, ketu.lon + 180) < 0.01, `${c.id}: Rahu/Ketu 180°`);
  for (const p of kc.planets) {
    assert.ok(p.lon >= 0 && p.lon < 360);
    assert.equal(p.nakshatra, Math.floor(p.lon / (360 / 27)), `${c.id}: ${p.key} nakshatra`);
    assert.equal(p.pada, Math.floor((p.lon % (360 / 27)) / (360 / 108)) + 1, `${c.id}: ${p.key} pada`);
    assert.ok(p.subLord && p.subSubLord, `${c.id}: ${p.key} sub/sub-sub`);
  }

  // D9 / D10 check against independent BPHS rules
  const vargas = PE.computeVargas(kc);
  const sun = kc.planets.find(p => p.key === 'sun');
  const moon = kc.planets.find(p => p.key === 'moon');
  assert.equal(vargas.charts.D9.planets.find(p => p.key === 'moon').sign, bphsD9Sign(moon.lon), `${c.id}: D9 Moon`);
  assert.equal(vargas.charts.D10.planets.find(p => p.key === 'sun').sign, bphsD10Sign(sun.lon), `${c.id}: D10 Sun`);

  // Dasha dates & 120-year sum
  const birthMs = Date.UTC(c.y, c.m - 1, c.d, c.h, c.mi, c.s) - c.tz * 3600000;
  const dasha = J.kpDasha(moon.lon, birthMs, birthMs + 86400000 * 365 * 20);
  assert.equal(dasha.mahas.length, 9);
  const sumYears = dasha.mahas.reduce((acc, m) => acc + (m.endMs - m.fullStartMs) / (365.2425 * 86400000), 0);
  assert.ok(Math.abs(sumYears - 120) < 1e-6, `${c.id}: dasha sum ${sumYears}`);

  // Sunrise & Tithi
  if (Math.abs(c.lat) < 66) {
    const st = J.sunTimes(c.y, c.m, c.d, c.lat, c.lon, c.tz);
    assert.ok(isFinite(st.sunrise) && isFinite(st.sunset), `${c.id}: sunrise/sunset`);
  }
  const tithi = A.tithiInfo(norm(sun.lon + kc.ayanamsa), norm(moon.lon + kc.ayanamsa));
  const expTithi = Math.floor(norm(moon.lon - sun.lon) / 12);
  assert.equal(tithi.index, expTithi, `${c.id}: tithi`);

  // Boundary warnings check
  const bw = J.kpBoundaryWarnings(kc);
  if (bw.length) { boundaryFlaggedCharts++; totalBoundaryFlags += bw.length; }
}

console.log(`\n✓ 50/50 charts passed planets, lagna, Placidus cusps, nakshatra/pada, sub/sub-sub lords, D9, D10, dasha, sunrise & tithi`);
console.log(`✓ Polar Equal-house fallbacks: ${polarFallbacks} | Charts with near-boundary warnings: ${boundaryFlaggedCharts}/50 (${totalBoundaryFlags} flags)`);
console.log('NOTE: Swiss Ephemeris binary (swetest/pyswisseph) is NOT installed locally; external Swiss Ephemeris / JHora parity remains unverified.');
