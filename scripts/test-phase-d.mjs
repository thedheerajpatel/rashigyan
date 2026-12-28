// Phase D verification suite: Premium UX, shorter rashifal cards, loading/error states,
// keyboard focus A11y, mobile asset weight & SW dag-v15.
// NOTE: Real mobile Lighthouse 90+ requires Chrome/Chromium + lighthouse CLI (not installed locally).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');

// 1. Shorter rashifal cards across all 4 homepages (max ~115 chars)
for (const p of ['index.html', 'hinglish/index.html', 'hi/index.html', 'or/index.html']) {
  const html = fs.readFileSync(path.join(DIST, p), 'utf8');
  const lines = [...html.matchAll(/class="rashi-card__line">([\s\S]*?)<\/span>/g)].map(m => m[1].trim());
  assert.equal(lines.length, 12, `${p} expected 12 rashi card lines`);
  for (const l of lines) {
    assert.ok(l.length <= 115, `${p} rashi card line too long (${l.length} chars): ${l}`);
  }
  assert.ok(html.includes('id="v6-yn-out" role="status" aria-live="polite"'), `${p} missing aria-live on yn output`);
  assert.ok(html.includes('id="v6-mob-out" role="status" aria-live="polite"'), `${p} missing aria-live on mob output`);
  const bytes = Buffer.byteLength(html, 'utf8');
  assert.ok(bytes < 65000, `${p} HTML budget exceeded: ${bytes} bytes`);
}
console.log('✓ 4 homepages: 12 short rashifal cards (≤115 chars), aria-live quick outputs & <65 KB HTML budget');

// 2. CSS: 2-line clamp, :focus-visible keyboard ring, inline loading/error styles
const v6Css = fs.readFileSync(path.join(ROOT, 'assets/css/v6-theme.css'), 'utf8');
assert.ok(v6Css.includes('-webkit-line-clamp: 2'), 'v6-theme.css must clamp rashi-card__line to 2 lines');
assert.ok(v6Css.includes(':focus-visible'), 'v6-theme.css must define :focus-visible rings');
assert.ok(v6Css.includes('.dag-inline-status.is-loading') && v6Css.includes('.dag-inline-status.is-error'), 'v6-theme.css must style inline loading & error states');
const v6Bytes = Buffer.byteLength(fs.readFileSync(path.join(DIST, 'assets/css/v6-theme.css'), 'utf8'), 'utf8');
assert.ok(v6Bytes < 35000, `v6-theme.css exceeded budget: ${v6Bytes} bytes`);
console.log(`✓ CSS A11y & rhythm verified (:focus-visible, line-clamp:2, inline status; v6-theme.css=${v6Bytes} B)`);

// 3. Client loading/error states
const tcJs = fs.readFileSync(path.join(ROOT, 'assets/js/tools-common.js'), 'utf8');
assert.ok(tcJs.includes('showStatus') && tcJs.includes('setBusy') && tcJs.includes('Checking city & timezone'), 'tools-common.js must provide inline loading/error status helpers');
const kJs = fs.readFileSync(path.join(ROOT, 'assets/js/kundli.js'), 'utf8');
assert.ok(kJs.includes("aria-busy', 'true'"), 'kundli.js must set aria-busy during place resolution');
console.log('✓ Inline loading/error & aria-busy states verified in tools-common.js & kundli.js');

// 4. Visual Dasha timeline, branded PDF report & SW dag-v15
const kpJs = fs.readFileSync(path.join(ROOT, 'assets/js/kp.js'), 'utf8');
assert.ok(kpJs.includes('dtl-wrap') && kpJs.includes('dtl-bar'), 'kp.js must keep visual Vimshottari timeline');
const repJs = fs.readFileSync(path.join(ROOT, 'assets/js/kp-report.js'), 'utf8');
assert.ok(repJs.includes('report-emblem'), 'kp-report.js must keep branded emblem');
const sw = fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8');
assert.match(sw, /const CACHE = 'dag-v(?:1[5-9]|[2-9]\d+)';/, 'dist/sw.js must be dag-v15+');
console.log('✓ Visual dasha timeline, branded PDF report & SW dag-v15+ verified');

// 5. Static payload summary (honest Lighthouse note)
const homeBytes = Buffer.byteLength(fs.readFileSync(path.join(DIST, 'index.html'), 'utf8'), 'utf8');
const bundleBytes = Buffer.byteLength(fs.readFileSync(path.join(DIST, 'assets/css/bundle.css'), 'utf8'), 'utf8');
const siteJsBytes = Buffer.byteLength(fs.readFileSync(path.join(DIST, 'assets/js/site.js'), 'utf8'), 'utf8');
console.log(`✓ Mobile payload check: index.html=${homeBytes} B, bundle.css=${bundleBytes} B, v6-theme.css=${v6Bytes} B, site.js=${siteJsBytes} B`);
console.log('NOTE: Lighthouse CLI & Chromium are NOT installed locally; mobile Lighthouse 90+ score remains unverified until run externally (PageSpeed Insights / Chrome DevTools).');
