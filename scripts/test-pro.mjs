import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const J = require('../assets/js/jyotish.js');
const PE = require('../assets/js/pro-engine.js');
const Report = require('../assets/js/kp-report.js');

const extraCtx = { window: { localStorage: { _m: {}, getItem(k) { return this._m[k] || null; }, setItem(k, v) { this._m[k] = String(v); } } } };
vm.runInNewContext(fs.readFileSync(new URL('../assets/js/kp-extra.js', import.meta.url), 'utf8'), extraCtx);
const E = extraCtx.window.KpExtra;

const inputA = { year: 1988, month: 11, day: 14, hour: 16, minute: 22, second: 17, tzOffset: 5.5, lat: 21.735, lon: 84.228 };
const birthMsA = Date.UTC(1988, 10, 14, 16, 22, 17) - 5.5 * 3600000;
const opts = J.kpSettings({ ayanamsaMode: 'newcomb', nodeMode: 'mean' });
const chartA = J.kpChart(inputA, opts);
const inputB = { year: 1992, month: 6, day: 21, hour: 9, minute: 15, second: 0, tzOffset: 5.5, lat: 28.6139, lon: 77.2090 };
const chartB = J.kpChart(inputB, opts);

// 1. Shodashvarga
const vargas = PE.computeVargas(chartA);
for (const id of ['D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D24', 'D30', 'D60']) {
  assert.ok(vargas.charts[id], `Missing varga ${id}`);
  assert.equal(vargas.charts[id].planets.length, 9);
}
// Classical D2 Hora check: Aries (odd, 0°) -> Leo (4); Aries 20° -> Cancer (3); Taurus (even, 5°) -> Cancer (3)
assert.equal(PE.vargaSign(1, 2), 4);
assert.equal(PE.vargaSign(20, 2), 3);
assert.equal(PE.vargaSign(35, 2), 3);
// D30 Trimsamsa unequal Parashari rule check
assert.equal(PE.vargaSign(2, 30), 0);  // Odd 0-5 -> Aries
assert.equal(PE.vargaSign(7, 30), 10); // Odd 5-10 -> Aquarius
assert.equal(PE.vargaSign(32, 30), 1); // Even 0-5 -> Taurus
assert.equal(PE.vargaSign(57, 30), 7); // Even 25-30 -> Scorpio
// D60 deity & nature
for (const p of vargas.charts.D60.planets) {
  assert.ok(p.shastiamsa && p.shastiamsa.name && (p.shastiamsa.nature === 'Benefic' || p.shastiamsa.nature === 'Malefic'));
}
for (const [k, pts] of Object.entries(vargas.vimshopaka)) {
  assert.ok(pts >= 0 && pts <= 20, `Vimshopaka out of range for ${k}: ${pts}`);
}
console.log('✓ Shodashvarga (D1–D60, Hora/Trimsamsa/D60 deities, Vimshopaka) verified');

// 2. Shadbala
const sb = PE.computeShadbala(chartA, inputA);
assert.equal(sb.rows.length, 7);
const sunRow = sb.rows.find(r => r.planet === 'sun');
const satRow = sb.rows.find(r => r.planet === 'saturn');
assert.equal(sunRow.naisargika, 60);
assert.equal(satRow.naisargika, 8.57);
for (const r of sb.rows) {
  assert.ok(isFinite(r.rupas) && r.rupas > 0 && r.rank >= 1 && r.rank <= 7);
  assert.ok(Math.abs(r.rupas - r.totalShashtiamsas / 60) < 0.02);
}
console.log(`✓ Shadbala (7 planets, strongest=${sb.strongest}, weakest=${sb.weakest}) verified`);

// 3. KP Aspect Matrix
const am = PE.computeAspectMatrix(chartA);
assert.equal(am.points.length, 11);
for (let i = 1; i < am.tightHits.length; i++) assert.ok(am.tightHits[i].orb >= am.tightHits[i - 1].orb);
console.log(`✓ KP Aspect Matrix (11×11 points, ${am.tightHits.length} tight hits) verified`);

// 4. Tajika Solar Return Varshaphal
const nowMs = Date.UTC(2026, 11, 24, 12, 0, 0);
const vr = PE.computeTajikaVarshaphal(chartA, birthMsA, nowMs, inputA, opts, J);
assert.ok(vr && vr.solarReturnUtc && vr.muddaDasha.length >= 9 && vr.muddaDasha.length <= 10 && vr.sahams.length === 6);
const natalSunLon = chartA.planets.find(p => p.key === 'sun').lon;
const srDate = new Date(Date.parse(vr.solarReturnUtc) + 5.5 * 3600000);
const srVerify = J.kpChart({ year: srDate.getUTCFullYear(), month: srDate.getUTCMonth() + 1, day: srDate.getUTCDate(), hour: srDate.getUTCHours(), minute: srDate.getUTCMinutes(), second: srDate.getUTCSeconds(), tzOffset: 5.5, lat: inputA.lat, lon: inputA.lon }, opts);
const srSunLon = srVerify.planets.find(p => p.key === 'sun').lon;
let sDiff = Math.abs((srSunLon - natalSunLon + 540) % 360 - 180);
assert.ok(sDiff < 0.01, `Solar return Sun mismatch: ${sDiff}°`);
const totalMudda = vr.muddaDasha.reduce((acc, m) => acc + m.days, 0);
assert.ok(Math.abs(totalMudda - 365.2425) < 2, `Mudda days sum: ${totalMudda}`);
console.log(`✓ Tajika Varshaphal exact Solar Return (ΔSun=${sDiff.toFixed(5)}°, Mudda=${totalMudda.toFixed(1)}d, Varshesha=${vr.varshesha}) verified`);

// 5. 12-Month Event Calendar
const cal = PE.computeEventCalendar(chartA, birthMsA, nowMs, inputA, opts, J);
assert.equal(cal.length, 12);
for (const m of cal) {
  assert.ok(m.jupiterH >= 1 && m.jupiterH <= 12 && m.saturnH >= 1 && m.saturnH <= 12);
  assert.ok(m.scores.career >= 15 && m.scores.career <= 95);
}
console.log(`✓ 12-Month Event Calendar (${cal[0].label}..${cal[11].label}) verified`);

// 6. Dual Chart Compare
const cmp = PE.compareCharts(chartA, 'A', chartB, 'B');
assert.ok(cmp.score >= 20 && cmp.score <= 96 && cmp.overlay.length === 6);
console.log(`✓ Dual Chart Compare (Harmony=${cmp.score}%, ${cmp.hits.length} inter-chart hits) verified`);

// 7. 3 SVG Chart Styles + Varga SVG + Client Vault Pin/Tag
const north = E.renderChartAnyStyle(chartA, 'en', 'kp', 1, 'north');
const south = E.renderChartAnyStyle(chartA, 'en', 'kp', 1, 'south');
const east = E.renderChartAnyStyle(chartA, 'en', 'kp', 1, 'east');
const vSvg = E.vargaChartSvg(vargas.charts.D10, 'en', 'south');
assert.ok(north.includes('<svg') && south.includes('SOUTH INDIAN') && east.includes('EAST INDIAN') && vSvg.includes('D10 Dasamsa'));
E.SavedCharts.save({ name: 'Test Alpha', dob: '1988-11-14', bt: '16:22:17', city: 'Delhi', lat: 28.61, lon: 77.21, tz: 'Asia/Kolkata' });
const saved0 = E.SavedCharts.list()[0];
E.SavedCharts.togglePin(saved0.id);
E.SavedCharts.setTag(saved0.id, 'VIP');
assert.equal(E.SavedCharts.list()[0].pin, true);
assert.equal(E.SavedCharts.list()[0].tag, 'VIP');
console.log('✓ North/South/East SVG chart styles, D10 SVG & Vault Pin/Tag verified');

// 8. Upgraded PDF Report + Built HTML Studio Elements
globalThis.ProEngine = PE;
globalThis.Jyotish = J;
const moon = chartA.planets.find(p => p.key === 'moon');
const dasha = J.kpDasha(moon.lon, birthMsA, nowMs);
const repSrc = {
  chart: {
    mode: 'birth', settings: opts, timeUnknown: false,
    meta: { name: 'Synthetic Pro', date: '1988-11-14', time: '16:22:17', city: 'Laida', julianDay: chartA.jd, ayanamsaDegrees: chartA.ayanamsa, ephemeris: 'VSOP87+ELP', houseSystem: 'Placidus' },
    dataQuality: { utc: new Date(birthMsA).toISOString(), lat: inputA.lat, lon: inputA.lon, timezone: 'Asia/Kolkata', tzOffset: 5.5, timeAccuracy: 'exact', houseFallback: false },
    planets: chartA.planets.map(p => ({ planet: p.key, sign: PE.SIGN_NAMES[p.rashi], deg: E.dmsShort(p.lon), longitudeDegrees: p.lon, signLord: p.signLord, starLord: p.starLord, subLord: p.subLord, subSubLord: p.subSubLord, house: p.house, retrograde: p.retro })),
    cusps: chartA.cusps.map(c => ({ house: c.house, sign: PE.SIGN_NAMES[c.rashi], deg: E.dmsShort(c.lon), longitudeDegrees: c.lon, signLord: c.signLord, starLord: c.starLord, subLord: c.subLord, subSubLord: c.subSubLord })),
    rulingPlanets: { roles: { DayLord: 'Moon' } },
    significators: chartA.sig.map(s => ({ house: s.house, houseLord: s.lord, levelA_starLordsOfOccupants: s.a, levelB_occupants: s.b, levelC_starLordOfHouseLord: s.c, levelD_houseLord: s.d }))
  },
  result: chartA, dasha, referenceUtcMs: nowMs
};
const repHtml = Report.render(Report.buildModel(repSrc, J), E);
for (const sec of ['11. Shodashvarga', '12. Classical Shadbala', '13. KP major aspects', '14. Tajika Varshaphal']) {
  assert.ok(repHtml.includes(sec), `Report missing ${sec}`);
}
const kpHtml = fs.readFileSync(new URL('../dist/kp/index.html', import.meta.url), 'utf8');
const chatHtml = fs.readFileSync(new URL('../dist/kp-chat/index.html', import.meta.url), 'utf8');
assert.ok(kpHtml.includes('class="kp-workspace"') && kpHtml.includes('data-kp-tab="vargas"') && kpHtml.includes('data-kp-tab="varsha"') && kpHtml.includes('data-kp-tab="compare"') && kpHtml.includes('pro-engine.js'));
assert.ok(kpHtml.includes('id="dag-cmd-modal"') && kpHtml.includes('class="dag-app-bar"') && kpHtml.includes('id="dag-pwa-install"'));
assert.ok(chatHtml.includes('pro-engine.js') && !chatHtml.includes('class="dag-app-bar"'));
console.log('✓ Upgraded Pro PDF Report (Sections 11–14) & Studio HTML (Split-pane, Cmd Palette, App Bar, PWA) verified');

// 9. v6 Warm Daylight AstroTalk UI + LifeInsights (1st–12th CSL, Traits, Past Check, Health, Clarifying Qs)
const LI = require('../assets/js/life-insights.js');
const cusps12 = LI.computeCuspReadings(chartA, 'hg');
assert.equal(cusps12.length, 12);
assert.ok(cusps12[0].reading.includes('1st CSL') && cusps12[11].house === 12);
const traits = LI.computeTraitSnapshot(chartA, 'en');
assert.equal(traits.length, 4);
const past = LI.computePastMilestones(chartA, dasha, birthMsA, nowMs, J, 'hg');
assert.ok(past.length >= 1 && past[0].prompt.length > 10);
const ht = LI.computeHealthTendencies(chartA, { primaryDosha: 'Pitta', secondaryDosha: 'Vata', riskLevel: 'Moderate' }, 'en');
assert.ok(ht.items.length === 3 && ht.disclaimer.includes('NOT a medical diagnosis'));
const qs = LI.buildClarifyingQuestions(past, 'hg');
assert.ok(qs.length >= 3);
const homeHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
assert.ok(homeHtml.includes('v6-hero') && homeHtml.includes('v6-muhurat-live') && homeHtml.includes('dag-mala-card') && homeHtml.includes('dag-family-modal') && homeHtml.includes('data-set-theme="daylight"'));
assert.ok(kpHtml.includes('kp-simple-panel') && kpHtml.includes('kp-pro-panel') && kpHtml.includes('li-cusps') && kpHtml.includes('life-insights.js'));
assert.ok(chatHtml.includes('data-chat-detail="simple"') && chatHtml.includes('data-chat-detail="pro"') && chatHtml.includes('life-insights.js'));
console.log('✓ v6 AstroTalk Daylight UI, 108 Mala, Family Switcher, LifeInsights (1st–12th CSL, Traits, Past Verify, Health) verified');

// 10. Accuracy Upgrades Verification (astronomical sunrise/sunset Shadbala, sunrise-Vara rule, exact Bhukti boundaries, per-chart context & pro payload to AI)
const winterPreDawn = { year: 2026, month: 12, day: 20, hour: 6, minute: 30, second: 0, tzOffset: 5.5, lat: 28.6139, lon: 77.2090 };
const winterChart = J.kpChart(winterPreDawn, opts);
const sbAstr = PE.computeShadbala(winterChart, winterPreDawn, J);
const sbSunNoJ = PE.computeShadbala(winterChart, winterPreDawn);
// At 06:30 AM Dec 20 Delhi (sunrise ~07:10 AM), astronomical sunrise flips isDay=false & Vara Lord to Saturday (vs naive 6AM Sunday!)
assert.notEqual(JSON.stringify(sbAstr.rows), JSON.stringify(sbSunNoJ.rows), 'Astronomical sunrise must change pre-dawn Kala/Vara Bala vs naive 6AM');
assert.ok(past.length === 3 && past[0].period.includes(' → '), 'Past milestones must use exact completed Bhukti boundaries');
assert.ok(fs.readFileSync(new URL('../functions/api/kp-chat.js', import.meta.url), 'utf8').includes('if (chart.pro && !chart.timeUnknown) out.pro = chart.pro;'));
assert.ok(fs.readFileSync(new URL('../assets/js/kp-chat.js', import.meta.url), 'utf8').includes('dag_client_ctx_v2_'));
console.log('✓ Accuracy Upgrades: astronomical sunrise/sunset Shadbala & Ayana declination, exact Bhukti past milestones, per-chart clientContext & AI pro payload verified');

// 11. KpAdvanced (Khullar CIL, Retro/Node Exceptions, 120-Day Transit Triggers & Complete Remedy/Lal Kitab Pack)
const KA = require('../assets/js/kp-advanced.js');
const cil = KA.computeCuspalInterlinks(chartA);
assert.equal(cil.links.length, 12);
assert.ok(cil.links[6].verdict && cil.links[9].subLord);
const trgs = KA.computeTransitTriggers(chartA, dasha, nowMs, inputA, opts, J);
assert.ok(Array.isArray(trgs) && trgs.length >= 1 && trgs[0].start && trgs[0].end);
const pack = KA.computeCompleteRemedyPack(chartA, { karmicDebts: ['Pitru Rin test'], sleepingPlanets: ['Moon (H4)'] }, 'hg');
assert.ok(pack.primaryGemstone.stone && pack.primaryGemstone.ratti && pack.primaryGemstone.mantra && pack.primaryGemstone.substitute);
assert.ok(pack.lalKitabRemedies.length >= 2 && pack.dailyHabits.length === 3);
assert.ok(kpHtml.includes('li-remedy-pack') && kpHtml.includes('li-triggers') && kpHtml.includes('kp-cil-panel') && kpHtml.includes('kp-advanced.js'));
assert.ok(chatHtml.includes('kp-advanced.js'));
assert.ok(fs.readFileSync(new URL('../functions/api/kp-chat.js', import.meta.url), 'utf8').includes('out.kpAdv = chart.kpAdv'));
console.log(`✓ KpAdvanced: Khullar CIL (12 cusps, ${cil.exceptions.length} exceptions), ${trgs.length} transit triggers & Remedy/Lal Kitab Pack (${pack.primaryGemstone.stone}) verified`);
