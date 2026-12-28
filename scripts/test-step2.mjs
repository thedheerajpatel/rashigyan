// Step 2 verification suite (21st suite): Hindi & Odia journey redesign
// 1. Pure natural Odia Rashifal (proper ordinals 4ର୍ଥ/12ଶ, zero glued English sentences, no duplicate share label)
// 2. 1-Action Homepage + #dag-personal-dashboard + collapsible More Tools drawer (all 4 langs)
// 3. Zero "640 Free Guides" inflated count & zero Hindi/Odia homepage English leaks
// 4. Kundli D1 + D9 side-by-side + simple explanation FIRST + technical tables behind <details> + native pickers
// 5. No duplicated brand suffix in /kp-chat/ <title> (en/hg/hi/or)
// 6. Odia /or/milan/ labels & no-birth-time helper guidance across all 4 languages
// 7. shared-birth.js Family bar deduplication (collapses duplicate "KP Chart" entries)
// 8. Service worker cache bumped to dag-v19
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const RT = require(path.join(ROOT, 'assets/js/rashifal-transit.js'));

// 1. Pure natural Odia Rashifal across all 12 signs
for (let i = 0; i < 12; i++) {
  const rd = RT.dailyForTransit(i, '2026-12-27', 'or');
  const blob = [rd.overall, rd.love, rd.career, rd.money, rd.health, rd.remedy].join(' ');
  assert.ok(!/\b(?:2|3|4|6|11|12)ମ/.test(blob), `Wrong Odia ordinal in sign ${i}: ${blob.match(/\b(?:2|3|4|6|11|12)ମ/g)}`);
  assert.ok(!/\b[A-Za-z]{4,}\s+[a-z]{3,}\s+[a-z]{3,}\b/.test(blob), `Glued English phrase leaked in Odia sign ${i}: ${blob}`);
}
const orMesh = fs.readFileSync(path.join(DIST, 'or/rashifal/mesh/index.html'), 'utf8');
assert.ok(orMesh.includes('ଏହି ପୃଷ୍ଠା ସେୟାର କରନ୍ତୁ') && orMesh.includes('ଲିଙ୍କ୍ କପି କରନ୍ତୁ'), 'Odia share row labels must be distinct');
assert.ok(!/(ଚାର୍ଟ ଲିଙ୍କ୍ କପି କରନ୍ତୁ[\s\S]{0,600}ଚାର୍ଟ ଲିଙ୍କ୍ କପି କରନ୍ତୁ)/.test(orMesh), 'Odia share label must not duplicate');
console.log('✓ Pure natural Odia Rashifal (12 signs: proper ordinals, 0 glued English, distinct share labels)');

// 2. 1-Action Homepage + #dag-personal-dashboard + More Tools drawer + zero "640 Free Guides" & leaks
for (const [code, rel] of [['en', 'index.html'], ['hg', 'hinglish/index.html'], ['hi', 'hi/index.html'], ['or', 'or/index.html']]) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
  assert.ok(html.includes('id="hq-birth-form"') && !html.includes('id="hq-horary-form"'), `${code} hero must have 1 form only`);
  assert.ok(html.includes('id="dag-personal-dashboard"') && html.includes('id="dash-today"') && html.includes('id="dash-dasha"') && html.includes('id="dash-dates"') && html.includes('id="dash-ask-form"'), `${code} missing personal dashboard slots`);
  assert.ok(html.includes('class="v6-more-tools"'), `${code} missing collapsible More Tools drawer`);
  assert.ok(!html.includes('640</strong>') && !/640 Free Guides/i.test(html), `${code} must not display inflated 640 Free Guides count`);
  if (code === 'hi') {
    for (const leak of ['Built on Real Astronomical Math', 'Matches Rashifal', 'Select Language', 'View Real-Time Live KP Sky']) {
      assert.ok(!html.includes(leak), `/hi/ leaked English string: "${leak}"`);
    }
  }
  if (code === 'or') {
    for (const leak of ['Built on Real Astronomical Math', 'Matches Rashifal', 'Select Language', 'View Real-Time Live KP Sky', 'Active Profile:']) {
      assert.ok(!html.includes(leak), `/or/ leaked English string: "${leak}"`);
    }
  }
}
console.log('✓ 4 homepages: 1-action hero, personal dashboard, More Tools drawer, 0 "640 Free Guides", 0 HI/OR leaks');

// 3. Kundli D1 + D9 + simple-first + <details> + native pickers
for (const [code, rel] of [['en', 'kundli/index.html'], ['hg', 'hinglish/kundli/index.html'], ['hi', 'hi/kundli/index.html'], ['or', 'or/kundli/index.html']]) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
  assert.ok(html.includes('id="k-date-native"') && html.includes('id="k-time-native"'), `${code} kundli missing native pickers`);
  assert.ok(html.includes('id="k-simple"') && html.includes('id="k-chart"') && html.includes('id="k-chart-d9"'), `${code} kundli missing simple-first or D1/D9`);
  assert.ok(html.indexOf('id="k-simple"') < html.indexOf('id="k-chart"'), `${code} kundli must show simple explanation before charts`);
  assert.ok(html.includes('class="k-details-toggle"'), `${code} kundli technical tables must be inside <details>`);
  assert.ok(html.indexOf('class="k-details-toggle"') < html.indexOf('id="k-planets"'), `${code} #k-planets must sit inside <details>`);
}
const orKundli = fs.readFileSync(path.join(DIST, 'or/kundli/index.html'), 'utf8');
for (const lbl of ['କୁଣ୍ଡଳୀ ସାରାଂଶ', 'ଗ୍ରହ ଅବସ୍ଥାନ', 'ବିଂଶୋତ୍ତରୀ ମହାଦଶା', 'ମଙ୍ଗଳ ଦୋଷ ଓ ରତ୍ନ']) {
  assert.ok(orKundli.includes(lbl), `/or/kundli/ missing Odia heading "${lbl}"`);
}
console.log('✓ Kundli (4 langs): native pickers, simple-first, D1 + D9 side-by-side & technical tables behind <details>');

// 4. Duplicate brand fix in /kp-chat/ <title>
for (const [rel, brand] of [['kp-chat/index.html', 'Dheeraj Astro Guru'], ['hinglish/kp-chat/index.html', 'Dheeraj Astro Guru'], ['hi/kp-chat/index.html', 'धीरज एस्ट्रो गुरु'], ['or/kp-chat/index.html', 'ଧୀରଜ ଆଷ୍ଟ୍ରୋ ଗୁରୁ']]) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
  const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1] || '';
  const hits = title.split(brand).length - 1;
  assert.equal(hits, 1, `${rel} <title> repeated brand ${hits}x: ${title}`);
}
console.log('✓ Zero duplicate brand names in /kp-chat/ <title> (all 4 languages)');

// 5. Odia Milan labels & no-birth-time helper across all 4 languages
const orMilan = fs.readFileSync(path.join(DIST, 'or/milan/index.html'), 'utf8');
assert.ok(orMilan.includes('ବରଙ୍କ ତଥ୍ୟ') && orMilan.includes('କନ୍ୟାଙ୍କ ତଥ୍ୟ'), '/or/milan/ missing Odia boy/girl headings');
assert.ok(orMilan.includes('ଜନ୍ମ ସମୟ ଜଣା ନାହିଁ?'), '/or/milan/ missing no-birth-time guidance');
for (const rel of ['milan/index.html', 'hinglish/milan/index.html', 'hi/milan/index.html']) {
  assert.ok(fs.readFileSync(path.join(DIST, rel), 'utf8').includes('12:00'), `${rel} missing no-birth-time midpoint guidance`);
}
console.log('✓ Odia Milan headings & no-birth-time guidance verified (all 4 langs)');

// 6. Family bar deduplication test
const sharedSrc = fs.readFileSync(path.join(ROOT, 'assets/js/shared-birth.js'), 'utf8');
const dupVault = [1, 2, 3, 4, 5].map(i => ({ id: 'd' + i, name: 'KP Chart', dob: '1988-11-14', bt: '16:22', city: 'Delhi' }));
function mkEl(tag) {
  const n = { tagName: tag, children: [], attrs: {}, textContent: '', className: '', id: '' };
  n.appendChild = c => { n.children.push(c); return c; };
  n.insertBefore = c => { n.children.unshift(c); return c; };
  n.remove = () => {};
  n.setAttribute = (k, v) => { n.attrs[k] = String(v); };
  n.addEventListener = () => {};
  return n;
}
const parent = mkEl('div'), kf = mkEl('form'); kf.parentNode = parent;
const sbCtx = {
  localStorage: { getItem: k => k === 'dag_saved_charts_v1' ? JSON.stringify(dupVault) : null, setItem() {}, removeItem() {} },
  location: { search: '', pathname: '/or/kundli/' }, URLSearchParams,
  document: { readyState: 'loading', body: { getAttribute: () => 'or' }, createElement: mkEl, getElementById: id => id === 'kundli-form' ? kf : null, addEventListener() {} }
};
sbCtx.window = sbCtx;
vm.createContext(sbCtx);
vm.runInContext(sharedSrc, sbCtx);
sbCtx.window.SharedBirth.renderFamilyBar(sbCtx.document);
const chips = parent.children[0].children.filter(c => c.className === 'dag-fam-chip');
assert.equal(chips.length, 1, `Expected 5 duplicate KP Chart entries to deduplicate to 1, got ${chips.length}`);
console.log('✓ Family bar deduplicates identical saved charts (5 → 1 chip)');

// 7. SW cache dag-v19
const sw = fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8');
assert.match(sw, /const CACHE = 'dag-v(?:19|[2-9]\d+)';/, 'dist/sw.js must be dag-v19+');
console.log('✓ Service worker cache bumped to dag-v19');
console.log('\n✓ Step 2 verification passed');
