// Step 4 verification suite (23rd suite): Public /accuracy/ proof page,
// zero fake ratings/reviews/user counts across all 644 pages, and 23-suite deploy gate.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { computeAccuracyData } from './lib/accuracy-page.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const A = require(path.join(ROOT, 'assets/js/astro.js'));

const live = computeAccuracyData(A, ROOT);
assert.equal(live.sampleCount, 70, 'Expected 70 NASA/JPL Horizons DE441 samples');
assert.equal(live.jplRows.length, 7, 'Expected 7 planetary bodies');

// 1. /accuracy/ built in all 4 languages with live computed expected-vs-actual tables & honest JHora/SE disclosure
const PAGES = [
  ['en', 'accuracy/index.html', '/accuracy/', 'Not yet tested'],
  ['hg', 'hinglish/accuracy/index.html', '/hinglish/accuracy/', 'Not yet tested'],
  ['hi', 'hi/accuracy/index.html', '/hi/accuracy/', 'अभी जाँच नहीं हुई'],
  ['or', 'or/accuracy/index.html', '/or/accuracy/', 'ଏପର୍ଯ୍ୟନ୍ତ ଯାଞ୍ଚ ହୋଇନାହିଁ']
];
for (const [code, rel, href, honestTxt] of PAGES) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
  assert.ok(html.includes(live.ayanRows[0].actual), `${code} /accuracy/ missing live 1956 Lahiri value`);
  assert.ok(html.includes(live.ayanRows[1].actual), `${code} /accuracy/ missing live J2000 Lahiri value`);
  for (const row of live.jplRows) {
    assert.ok(html.includes(row.expected.toFixed(5)), `${code} /accuracy/ missing JPL expected ${row.body}`);
    assert.ok(html.includes(row.actual.toFixed(5)), `${code} /accuracy/ missing JPL actual ${row.body}`);
  }
  assert.ok(html.includes(honestTxt), `${code} /accuracy/ missing honest SE/JHora status "${honestTxt}"`);
  assert.ok(html.includes('href="' + href + '"'), `${code} /accuracy/ missing footer link ${href}`);
  // Verify homepage footer links to /accuracy/ too
  const homeRel = code === 'en' ? 'index.html' : `${href.split('/')[1]}/index.html`;
  assert.ok(fs.readFileSync(path.join(DIST, homeRel), 'utf8').includes(`href="${href}"`), `${code} homepage footer missing /accuracy/ link`);
}
console.log(`✓ /accuracy/ built in 4 langs with live ICRC 1956 Lahiri + ${live.sampleCount} JPL DE441 rows & honest SE/JHora notice`);

// 2. Site-wide anti-fake-proof audit across all 644 HTML pages
const htmlFiles = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.html')) htmlFiles.push(p);
  }
})(DIST);
assert.equal(htmlFiles.length, 644, `Expected 644 HTML pages, got ${htmlFiles.length}`);

const fakePatterns = [
  ['fake star rating x/5', /\b[45]\.\d\s*\/\s*5\s*(?:stars?|rating|on\s+\w+)/i],
  ['Trustpilot claim', /trustpilot/i],
  ['fake user count', /\b(?:\d{1,3}[,kKmM+]*\s*\+?\s*(?:registered users|happy clients|happy users|satisfied users|orders delivered|reviews))\b/i],
  ['99% / 100% accuracy claim', /\b(?:9[5-9]|100)(?:\.\d+)?%\s*(?:accura|satik|सटीक|ସଠିକ)/i],
  ['verified reviews badge', /verified reviews|rated #1|world'?s?\s*#?1\s*astrolog/i]
];
const hits = [];
for (const f of htmlFiles) {
  const html = fs.readFileSync(f, 'utf8');
  for (const [label, re] of fakePatterns) {
    const m = html.match(re);
    if (m) hits.push(`${path.relative(DIST, f)}: ${label} ("${m[0]}")`);
  }
}
assert.equal(hits.length, 0, `Fake ratings/counts/claims found:\n${hits.slice(0, 10).join('\n')}`);
console.log(`✓ Zero fake ratings, reviews, user counts, or 99%/100% accuracy claims across all ${htmlFiles.length} HTML pages`);

// 3. Deploy gate & CI run all 23 suites + SW dag-v21+
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
assert.ok(pkg.scripts.predeploy.includes('pnpm test') && pkg.scripts.test.includes('test-step4.mjs'), 'package.json deploy gate must run test-step4.mjs');
const wf = fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8');
assert.ok(wf.includes('test-step4.mjs') && /(?:2[3-9]|[3-9]\d+) suites/.test(wf), 'pages.yml must run all 23+ suites');
const sw = fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8');
assert.match(sw, /const CACHE = 'dag-v(?:2[1-9]|[3-9]\d+)';/, 'dist/sw.js must be dag-v21+');
console.log('✓ predeploy gate, CI 23-suite workflow & SW dag-v21+ verified');
console.log('\n✓ Step 4 verification passed');
