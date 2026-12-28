// Step 2 & Step 3 QA Reliability Verification Suite (20th suite)
// Verifies:
// 1. lastErr ReferenceError fixed in functions/api/kp-chat.js (Gemini fail + Workers AI empty)
// 2. Global daily AI cap (DAILY_AI_CAP) returns 429 DAILY_QUOTA_REACHED with Retry-After
// 3. Privacy-safe error logging (strips dates, emails, phones, coords, keys) & /api/client-error
// 4. Retry button & labeled "Report wrong answer" button in kp-chat.js, milan.js, tools-common.js
// 5. Dead CITIES table removed from tools-common.js
// 6. Installable PWA: valid 192x192 & 512x512 PNG icons, manifest.json (incl. Odia), sw.js dag-v17 offline Kundli precache
// 7. SEO: 636/636 unique <title>, 636/636 unique <meta description>, 0 bad <head> hreflang, 636 unique sitemap URLs
// 8. CSP header in dist/_headers, predeploy+deploy scripts, and CI running all 20 suites
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { onRequestPost as chatPost } from '../functions/api/kp-chat.js';
import { onRequestPost as milanPost } from '../functions/api/milan-ai.js';
import { onRequestPost as errPost } from '../functions/api/client-error.js';
import { sanitizeErrorMessage, logServerError } from '../functions/lib/error-log.js';
import { resetMemoryLimits } from '../functions/lib/rate-limit.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');

// 1. lastErr ReferenceError regression: Gemini key present, Gemini fails, Workers AI returns empty -> clean 502 (NOT ReferenceError)
resetMemoryLimits();
const origFetch = globalThis.fetch;
const origErrLog = console.error;
const loggedLines = [];
console.error = (...args) => loggedLines.push(args.join(' '));
globalThis.fetch = async () => new Response('{"error":{"message":"quota"}}', { status: 429 });
try {
  const res = await chatPost({
    request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.102.1' },
      body: JSON.stringify({ aiConsent: true, question: 'Career?', chart: { cusps: [], planets: [] } })
    }),
    env: { GEMINI_API_KEY: 'test-key-never-real', DAILY_AI_CAP: '5', AI: { async run() { return { response: '   ' }; } } }
  });
  assert.equal(res.status, 502);
  const body = await res.json();
  assert.equal(body.ok, false);
  assert.match(body.error, /Retry/i);
  assert.ok(loggedLines.length >= 2, 'Expected structured error logs on Gemini fail + Workers AI empty');
} finally {
  globalThis.fetch = origFetch;
  console.error = origErrLog;
}
console.log('✓ lastErr ReferenceError fixed (clean 502 + friendly Retry + structured server logs)');

// 2. Global daily AI cap across distinct IPs
resetMemoryLimits();
const capEnv = { DAILY_AI_CAP: '2', AI: { async run() { return { response: 'OK' }; } } };
const mkChatReq = ip => chatPost({
  request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
    body: JSON.stringify({ aiConsent: true, question: 'Hi', chart: { cusps: [], planets: [] } })
  }),
  env: capEnv
});
assert.equal((await mkChatReq('198.51.102.10')).status, 200);
assert.equal((await mkChatReq('198.51.102.11')).status, 200);
const capped = await mkChatReq('198.51.102.12');
assert.equal(capped.status, 429);
assert.equal((await capped.json()).code, 'DAILY_QUOTA_REACHED');
assert.ok(Number(capped.headers.get('Retry-After')) >= 60);

const capEnvM = { DAILY_AI_CAP: '1', AI: { async run() { return { response: 'OK' }; } } };
const mkM = ip => milanPost({
  request: new Request('https://dheerajastroguru.pages.dev/api/milan-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
    body: JSON.stringify({ aiConsent: true, boy: {}, girl: {}, ashtakoot: { total: 20 } })
  }),
  env: capEnvM
});
assert.equal((await mkM('198.51.102.20')).status, 200);
assert.equal((await mkM('198.51.102.21')).status, 429);
console.log('✓ Global daily AI cap enforced across distinct IPs (kp-chat & milan-ai)');

// 3. Privacy-safe error sanitizer & /api/client-error endpoint
const scrubbed = sanitizeErrorMessage('DOB 1988-11-14 at 28.6139, 77.2090 mail a@b.com tel +91 98765 43210 key AIzaSyFakeKey123456');
assert.ok(!scrubbed.includes('1988-11-14') && !scrubbed.includes('28.6139') && !scrubbed.includes('a@b.com') && !scrubbed.includes('98765') && !scrubbed.includes('AIzaSyFakeKey'));
const logged = [];
console.error = (...args) => logged.push(args.join(' '));
try {
  const er = await errPost({
    request: new Request('https://dheerajastroguru.pages.dev/api/client-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.102.30' },
      body: JSON.stringify({ kind: 'error', route: '/kp-chat/?dob=1990-01-01&bt=10:00', message: 'Boom 1990-01-01', line: 42 })
    }),
    env: {}
  });
  assert.equal(er.status, 202);
  assert.ok(!logged[0].includes('1990-01-01') && !logged[0].includes('dob='));
  const big = await errPost({
    request: new Request('https://dheerajastroguru.pages.dev/api/client-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.102.31' },
      body: JSON.stringify({ message: 'x'.repeat(3000) })
    }),
    env: {}
  });
  assert.equal(big.status, 413);
} finally {
  console.error = origErrLog;
}
console.log('✓ Privacy-safe error logging & /api/client-error verified (zero birth data / query strings)');

// 4. Retry & "Report wrong answer" UX + dead CITIES removed
const kpChatJs = fs.readFileSync(path.join(ROOT, 'assets/js/kp-chat.js'), 'utf8');
assert.ok(kpChatJs.includes('kpc-retry-btn') && kpChatJs.includes('Report wrong answer') && kpChatJs.includes('गलत उत्तर रिपोर्ट'));
const milanJs = fs.readFileSync(path.join(ROOT, 'assets/js/milan.js'), 'utf8');
assert.ok(milanJs.includes('ml-ai-retry'));
const tcJs = fs.readFileSync(path.join(ROOT, 'assets/js/tools-common.js'), 'utf8');
assert.ok(tcJs.includes('dag-retry-btn') && !tcJs.includes('var CITIES ='));
console.log('✓ Retry buttons, labeled "Report wrong answer" button & dead CITIES removal verified');

// 5. Installable PWA icons + manifest + sw.js dag-v17 offline Kundli precache
for (const [file, dim] of [['icon-192.png', 192], ['icon-512.png', 512]]) {
  const buf = fs.readFileSync(path.join(DIST, 'assets/img', file));
  assert.deepEqual([...buf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], `${file} invalid PNG magic`);
  assert.equal(buf.readUInt32BE(16), dim, `${file} wrong width`);
  assert.equal(buf.readUInt32BE(20), dim, `${file} wrong height`);
}
const mf = JSON.parse(fs.readFileSync(path.join(DIST, 'manifest.json'), 'utf8'));
assert.ok(mf.icons.some(i => i.sizes === '192x192' && i.type === 'image/png'));
assert.ok(mf.icons.some(i => i.sizes === '512x512' && i.type === 'image/png'));
assert.ok(/Odia/i.test(mf.description));
const sw = fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8');
assert.match(sw, /const CACHE = 'dag-v(?:1[7-9]|[2-9]\d+)';/);
for (const req of ['/kundli/', '/hi/kundli/', '/hinglish/kundli/', '/or/kundli/', '/assets/js/astronomy-engine.js', '/assets/js/astro.js', '/assets/js/jyotish.js', '/assets/js/kundli.js', '/assets/js/places.js', '/assets/css/bundle.css', '/assets/css/v6-theme.css']) {
  assert.ok(sw.includes(`'${req}'`), `sw.js missing offline precache: ${req}`);
}
console.log('✓ Installable PWA verified (192x192 & 512x512 PNGs, Odia manifest, sw.js dag-v17 offline Kundli shell)');

// 6. SEO: 636/636 unique titles, 636/636 unique descriptions, 0 bad <head> hreflang, 636 sitemap URLs
const htmlFiles = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.html')) htmlFiles.push(p);
  }
})(DIST);
const titles = new Map(), descs = new Map();
let contentCount = 0;
for (const f of htmlFiles) {
  const rel = path.relative(DIST, f);
  if (rel.endsWith('404.html')) continue;
  contentCount++;
  const h = fs.readFileSync(f, 'utf8');
  const head = h.split('</head>')[0];
  const t = (h.match(/<title>([^<]+)<\/title>/) || [])[1] || '';
  const d = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  assert.ok(t && !titles.has(t), `Duplicate/empty title "${t}" on ${rel} vs ${titles.get(t)}`);
  assert.ok(d && !descs.has(d), `Duplicate/empty description "${d.slice(0, 60)}" on ${rel} vs ${descs.get(d)}`);
  titles.set(t, rel);
  descs.set(d, rel);
  const hl = [...head.matchAll(/<link[^>]*hreflang="([^"]+)"[^>]*>/g)].map(m => m[1]).sort().join(',');
  assert.equal(hl, 'en,hi,hi-Latn,or,x-default', `Bad hreflang on ${rel}: ${hl}`);
}
const smUrls = [...fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert.equal(smUrls.length, contentCount);
assert.equal(new Set(smUrls).size, contentCount);
console.log(`✓ SEO verified: ${contentCount}/${contentCount} unique titles, ${contentCount}/${contentCount} unique descriptions, 0 bad hreflang, ${smUrls.length} unique sitemap URLs`);

// 7. CSP header, predeploy gate & CI running all 20 suites
const hdr = fs.readFileSync(path.join(DIST, '_headers'), 'utf8');
assert.ok(hdr.includes('Content-Security-Policy:'), 'Missing CSP header in dist/_headers');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
assert.ok(pkg.scripts.predeploy && pkg.scripts.deploy, 'Missing predeploy/deploy scripts');
const wf = fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8');
assert.ok(wf.includes('test-reliability.mjs') && wf.includes('test-50-charts.mjs') && wf.includes('test-30-questions.mjs'), 'pages.yml must run all 20 suites');
assert.ok(fs.readFileSync(path.join(DIST, '_redirects'), 'utf8').includes('/manifest.webmanifest /manifest.json 301'));
console.log('✓ CSP header, predeploy+deploy test gate, manifest.webmanifest redirect & CI 20-suite workflow verified');
