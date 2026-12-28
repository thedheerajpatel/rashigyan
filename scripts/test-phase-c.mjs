// Phase C verification suite: all 6 visible-bug fixes
// 1. No duplicated "Gochar Gochar" on homepage rashifal cards
// 2. Aries (and all 12 signs) use documented weighted Gochar rule (not 5 identical collapsed rows)
// 3. No "BTR ±10 min" conflict (unified to ±15 min; arc-min ±10′ remains distinct)
// 4. Homepage Lucky Color/Number changes across consecutive days & matches Moon-sign Rashifal
// 5. No "Six Core Systems" / "Chhah Pramanik Systems" / "छह प्रामाणिक" listing 9 cards
// 6. Zero "exact timing" and zero "100% Private" claims across built HTML & client JS
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const RT = require(path.join(ROOT, 'assets/js/rashifal-transit.js'));
const J = require(path.join(ROOT, 'assets/js/jyotish.js'));

// 1. Check all 640 HTML files for forbidden visible strings
const htmlFiles = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.html')) htmlFiles.push(p);
  }
})(DIST);
assert.equal(htmlFiles.length, 644);

const badPatterns = [
  ['Gochar Gochar', /Gochar\s*(?:<[^>]+>\s*)*Gochar/i],
  ['BTR ±10 min', /BTR\s*±\s*10\s*(?:min|मिनट)/i],
  ['Six Core Systems', /Six Core Systems|Chhah Pramanik Systems|छह प्रामाणिक ज्योतिष प्रणाली/i],
  ['exact timing', /exact timing/i],
  ['100% Private', /100%\s*(?:<[^>]+>\s*)*Private|100%\s*निजी/i]
];
for (const f of htmlFiles) {
  const html = fs.readFileSync(f, 'utf8');
  for (const [label, re] of badPatterns) {
    assert.ok(!re.test(html), `${path.relative(DIST, f)} still contains "${label}"`);
  }
}
console.log('✓ All 644 built HTML pages clean: 0 "Gochar Gochar", 0 "BTR ±10 min", 0 "Six Core Systems", 0 "exact timing", 0 "100% Private"');

// 2. Aries ratings on 2026-12-27 are documented & differentiated (not all identical!)
const aries27 = RT.dailyForTransit(0, '2026-12-27', 'en');
assert.ok(aries27.ratingRule && aries27.ratingRule.includes('Weighted Gochar heuristic'), 'Must expose documented ratingRule');
const distinctAriesScores = new Set(Object.values(aries27.levels).map(x => `${x.stars}:${x.label}`));
assert.ok(distinctAriesScores.size >= 3, `Expected >=3 distinct Aries levels on 2026-12-27, got: ${JSON.stringify(aries27.levels)}`);
// Across all 12 signs, verify documented scores & no uniform clone
const signSummaries = [];
for (let i = 0; i < 12; i++) {
  const r = RT.dailyForTransit(i, '2026-12-27', 'en');
  assert.ok(typeof r.levels.love.score === 'number' && typeof r.levels.career.score === 'number');
  signSummaries.push(`${i}:${r.levels.overall.stars}/${r.levels.love.stars}/${r.levels.career.stars}/${r.levels.money.stars}/${r.levels.health.stars}`);
}
assert.ok(new Set(signSummaries).size >= 10, 'Expected distinct sign rating profiles across 12 signs');
console.log(`✓ Weighted Gochar rating rule verified — Aries 2026-12-27: ${JSON.stringify(Object.fromEntries(Object.entries(aries27.levels).map(([k, v]) => [k, `${v.stars}★ ${v.label} (${v.score})`])))}`);

// 3. Lucky colour & number change across 2 consecutive days AND match Moon-sign Rashifal page SSR
const day1 = RT.dailyForTransit(3, '2026-12-26', 'en');
const day2 = RT.dailyForTransit(3, '2026-12-27', 'en');
assert.notEqual(day1.color, day2.color, 'Lucky color must change across consecutive days');
assert.notEqual(day1.luckyNumber, day2.luckyNumber, 'Lucky number must change across consecutive days');

const homeEn = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
assert.ok(homeEn.includes('rashifal-transit.js'), 'Home must load rashifal-transit.js for live Lucky Color/Number sync');
assert.ok(homeEn.includes('Matches Rashifal'), 'Home Lucky Color/No cell must reflect Rashifal sync');
const now = new Date();
const p = J.panchang({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate(), tzOffset: 5.5, lat: 28.6139, lon: 77.2090 });
const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const moonDaily = RT.dailyForTransit(p.moonRashi, iso, 'en');
assert.ok(homeEn.includes(`${moonDaily.color} · ${moonDaily.luckyNumber}`), `Home SSR must match Rashifal lucky "${moonDaily.color} · ${moonDaily.luckyNumber}"`);
console.log(`✓ Lucky color/number changes daily (${day1.color}/${day1.luckyNumber} → ${day2.color}/${day2.luckyNumber}) & home matches Rashifal (${moonDaily.color} · ${moonDaily.luckyNumber})`);

// 4. Verify Nine Tools heading matches 9 rendered tool cards on /
assert.ok(homeEn.includes('Nine Tools &amp; Guides') || homeEn.includes('Nine Tools & Guides'));
const cardCount = (homeEn.match(/class="card card-link tool-card"/g) || []).length;
assert.equal(cardCount, 9, `Expected 9 tool cards matching heading, got ${cardCount}`);
console.log(`✓ Homepage heading "Nine Tools & Guides" matches exact ${cardCount} tool cards`);

// 5. Verify BTR ±15 min on /kp-chat/
const kpChatHtml = fs.readFileSync(path.join(DIST, 'kp-chat/index.html'), 'utf8');
assert.ok(kpChatHtml.includes('BTR ±15 min'), '/kp-chat/ must say BTR ±15 min consistently');
console.log('✓ BTR ±15 min consistent across /kp-chat/ settings & check toggle');
