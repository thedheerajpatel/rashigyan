// Phase 1 regression checks: KP ayanamsa text & math, no silent Varanasi fallback,
// accurate privacy copy, no public API key input/header, consent gate, CORS allowlist,
// rate limiting (D1 + memory) and auth-gated GET /api/feedback.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { onRequestPost as chatPost, onRequestOptions as chatOptions } from '../functions/api/kp-chat.js';
import { onRequestPost as milanPost } from '../functions/api/milan-ai.js';
import { onRequestGet as placesGet } from '../functions/api/places.js';
import { onRequestGet as feedbackGet, onRequestPost as feedbackPost } from '../functions/api/feedback.js';
import { resetMemoryLimits } from '../functions/lib/rate-limit.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const Astro = require(path.join(ROOT, 'assets/js/astro.js'));
const Jyotish = require(path.join(ROOT, 'assets/js/jyotish.js'));

// 1. KP Ayanamsa: verify math difference is ~5-7 arcminutes, NEVER ~5°48'
const jd2000 = Astro.toJulian(new Date('2000-01-01T12:00:00Z'));
const lah = Astro.ayanamsa(jd2000);
const diffNew = (lah - Jyotish.kpAyanamsa(jd2000, 'newcomb')) * 60; // arcminutes
const diffOld = (lah - Jyotish.kpAyanamsa(jd2000, 'old')) * 60;
const diffStr = (lah - Jyotish.kpAyanamsa(jd2000, 'straight')) * 60;
assert.ok(diffNew > 5 && diffNew < 6.5, `Expected ~5.5′ Newcomb diff, got ${diffNew.toFixed(2)}′`);
assert.ok(diffOld > 6 && diffOld < 7.5, `Expected ~6.7′ Old diff, got ${diffOld.toFixed(2)}′`);
assert.ok(diffStr > 4.5 && diffStr < 5.5, `Expected ~5.0′ Straight diff, got ${diffStr.toFixed(2)}′`);
console.log(`✓ KP ayanamsa diffs at J2000: Newcomb=${diffNew.toFixed(2)}′, Old=${diffOld.toFixed(2)}′, Straight=${diffStr.toFixed(2)}′`);

// 2. Ensure stale 5°48′40″ claims (except explicit negations like "NOT 5°48′40″") are gone from built pages
const kpHtml = fs.readFileSync(path.join(ROOT, 'dist/kp/index.html'), 'utf8');
const kpHgHtml = fs.readFileSync(path.join(ROOT, 'dist/hinglish/kp/index.html'), 'utf8');
const chatHtml = fs.readFileSync(path.join(ROOT, 'dist/kp-chat/index.html'), 'utf8');
const milanHtml = fs.readFileSync(path.join(ROOT, 'dist/milan/index.html'), 'utf8');
const privacyHtml = fs.readFileSync(path.join(ROOT, 'dist/privacy-policy/index.html'), 'utf8');
assert.ok(!/Lahiri\s*[−-]\s*5°48/i.test(kpHtml), 'dist/kp/index.html still says Lahiri - 5°48');
assert.ok(!/Lahiri\s*[−-]\s*5°48/i.test(kpHgHtml), 'dist/hinglish/kp/index.html still says Lahiri - 5°48');
assert.ok(!kpHtml.includes('uses Varanasi longitude'), 'dist/kp/index.html still claims Varanasi fallback');
assert.ok(!kpHgHtml.includes('Varanasi longitude'), 'dist/hinglish/kp/index.html still claims Varanasi fallback');
console.log('✓ Ayanamsa & Varanasi-fallback text fixed in built EN & Hinglish pages');

// 3. Public API key input & X-User-Gemini-Key header fully removed
assert.ok(!chatHtml.includes('kpc-api-key'), 'Public API key input must not exist in /kp-chat/');
assert.ok(!chatHtml.includes('kpc-key-details'), 'Public API key details box must not exist in /kp-chat/');
assert.ok(chatHtml.includes('id="kpc-consent"'), '/kp-chat/ must render AI consent checkbox');
assert.ok(milanHtml.includes('id="ml-ai-consent"'), '/milan/ must render AI consent checkbox');
assert.ok(privacyHtml.includes('Google Gemini'), 'Privacy policy must disclose Google Gemini AI data flow');
assert.ok(privacyHtml.includes('Photon'), 'Privacy policy must disclose geocoding data flow');
const kpChatJs = fs.readFileSync(path.join(ROOT, 'assets/js/kp-chat.js'), 'utf8');
const kpChatFn = fs.readFileSync(path.join(ROOT, 'functions/api/kp-chat.js'), 'utf8');
const milanFn = fs.readFileSync(path.join(ROOT, 'functions/api/milan-ai.js'), 'utf8');
assert.ok(!kpChatJs.includes('X-User-Gemini-Key'), 'kp-chat.js must not send X-User-Gemini-Key');
assert.ok(!kpChatFn.includes('X-User-Gemini-Key'), 'functions/api/kp-chat.js must not accept X-User-Gemini-Key');
assert.ok(!milanFn.includes('X-User-Gemini-Key'), 'functions/api/milan-ai.js must not accept X-User-Gemini-Key');
console.log('✓ Public API key field/header removed; consent & accurate privacy copy present');

// 4. Dead Varanasi fallback removed from tools-common.js and kundli.js
const toolsSrc = fs.readFileSync(path.join(ROOT, 'assets/js/tools-common.js'), 'utf8');
const kundliSrc = fs.readFileSync(path.join(ROOT, 'assets/js/kundli.js'), 'utf8');
assert.ok(!kundliSrc.includes('25.3176'), 'kundli.js must not hardcode Varanasi fallback coords');
const tcCtx = { window: { TOOLS_I18N: {}, KUNDLI_I18N: {} }, document: { body: { getAttribute: () => 'en' } }, location: { pathname: '/', search: '', origin: 'https://dheerajastroguru.pages.dev' } };
vm.createContext(tcCtx);
vm.runInContext(toolsSrc, tcCtx);
assert.equal(tcCtx.window.ToolsUI.cityCoords('TotallyUnknownVillageXYZ'), null, 'tools-common cityCoords must fail closed with null');
console.log('✓ Dead Varanasi fallbacks removed from kundli.js and tools-common.js');

// 5. Server enforces aiConsent === true and ignores X-User-Gemini-Key
resetMemoryLimits();
const noConsentRes = await chatPost({
  request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.1', 'X-User-Gemini-Key': 'fake-user-key' },
    body: JSON.stringify({ question: 'Hello', chart: { cusps: [], planets: [] } })
  }),
  env: { AI: { async run() { return { response: 'Should not run' }; } } }
});
assert.equal(noConsentRes.status, 400);
assert.equal((await noConsentRes.json()).code, 'CONSENT_REQUIRED');

const noConsentMilan = await milanPost({
  request: new Request('https://dheerajastroguru.pages.dev/api/milan-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.2' },
    body: JSON.stringify({ boy: {}, girl: {}, ashtakoot: {} })
  }),
  env: {}
});
assert.equal(noConsentMilan.status, 400);
assert.equal((await noConsentMilan.json()).code, 'CONSENT_REQUIRED');

const noServerKeyRes = await chatPost({
  request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.3', 'X-User-Gemini-Key': 'attacker-key' },
    body: JSON.stringify({ aiConsent: true, question: 'Hi', chart: { cusps: [], planets: [] } })
  }),
  env: {}
});
assert.equal(noServerKeyRes.status, 503, 'Client-supplied X-User-Gemini-Key must never activate Gemini');
console.log('✓ Server requires aiConsent=true and rejects client-supplied API keys');

// 6. CORS origin allowlist (allows production/preview, omits evil origin)
const goodOpt = await chatOptions({ request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', { method: 'OPTIONS', headers: { Origin: 'https://dheerajastroguru.pages.dev' } }) });
const previewOpt = await chatOptions({ request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', { method: 'OPTIONS', headers: { Origin: 'https://abc123.dheerajastroguru.pages.dev' } }) });
const evilOpt = await chatOptions({ request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', { method: 'OPTIONS', headers: { Origin: 'https://evil.example' } }) });
assert.equal(goodOpt.headers.get('Access-Control-Allow-Origin'), 'https://dheerajastroguru.pages.dev');
assert.equal(previewOpt.headers.get('Access-Control-Allow-Origin'), 'https://abc123.dheerajastroguru.pages.dev');
assert.equal(evilOpt.headers.get('Access-Control-Allow-Origin'), null);
console.log('✓ CORS origin allowlist verified');

// 7. Rate limiter: D1 mock verifies SHA-256 hashed keys (no raw IP) and 429 Retry-After
resetMemoryLimits();
const rlStore = new Map();
const mockDb = {
  prepare(sql) {
    let args = [];
    return {
      bind(...b) { args = b; return this; },
      async run() { return { success: true }; },
      async first() {
        if (!sql.includes('INSERT INTO rate_limits')) return { total: 0, up: 0, down: 0 };
        const [key, nextEnd, nowSec] = args;
        const cur = rlStore.get(key);
        const row = (!cur || cur.window_end <= nowSec)
          ? { count: 1, window_end: nextEnd }
          : { count: cur.count + 1, window_end: cur.window_end };
        rlStore.set(key, row);
        return row;
      }
    };
  }
};
const envRl = { DB: mockDb, AI: { async run() { return { response: 'ok' }; } } };
for (let i = 0; i < 6; i++) {
  const r = await chatPost({
    request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.42' },
      body: JSON.stringify({ aiConsent: true, question: 'Q' + i, chart: { cusps: [], planets: [] } })
    }),
    env: envRl
  });
  assert.equal(r.status, 200, `Request ${i + 1} should succeed`);
}
const limited = await chatPost({
  request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.42' },
    body: JSON.stringify({ aiConsent: true, question: 'Q7', chart: { cusps: [], planets: [] } })
  }),
  env: envRl
});
assert.equal(limited.status, 429);
assert.ok(Number(limited.headers.get('Retry-After')) >= 1);
assert.equal(limited.headers.get('X-RateLimit-Remaining'), '0');
for (const k of rlStore.keys()) assert.ok(!k.includes('203.0.113.42'), 'Raw IP must never be stored in rate_limits');
console.log('✓ D1 rate limiting enforced (429 + Retry-After) with SHA-256 hashed IP keys');

// 8. GET /api/feedback fails closed without FEEDBACK_ADMIN_TOKEN
const fbNoEnv = await feedbackGet({ request: new Request('https://dheerajastroguru.pages.dev/api/feedback'), env: { DB: mockDb } });
const fbWrong = await feedbackGet({ request: new Request('https://dheerajastroguru.pages.dev/api/feedback', { headers: { Authorization: 'Bearer wrong' } }), env: { DB: mockDb, FEEDBACK_ADMIN_TOKEN: 'correct-tok' } });
assert.equal(fbNoEnv.status, 503);
assert.equal(fbWrong.status, 401);
console.log('✓ GET /api/feedback fails closed (503 unconfigured / 401 invalid token)');

// 9. Client unconsented submit blocks fetch completely
const clientStorage = new Map();
const clientChatSrcs = ['kundli-i18n.js', 'tools-i18n.js', 'kp-chat-i18n.js', 'regional-i18n.js', 'chart-audit-i18n.js', 'kp-report.js', 'places.js', 'tools-common.js', 'kp-chat.js']
  .map(n => fs.readFileSync(path.join(ROOT, 'assets/js/' + n), 'utf8'));
function mkEl() {
  return {
    children: [], handlers: {}, attributes: {}, style: {}, dataset: {}, value: '', checked: false, hidden: false,
    classList: { add() {}, remove() {}, toggle() {} },
    set innerHTML(v) { this.html = v; }, get innerHTML() { return this.html || ''; },
    appendChild(c) { this.children.push(c); return c; },
    addEventListener(t, h) { this.handlers[t] = h; },
    querySelectorAll() { return []; },
    setAttribute(k, v) { this.attributes[k] = v; }, getAttribute(k) { return this.attributes[k] || null; },
    focus() {}
  };
}
const els = Object.fromEntries(['birth-form','horary-form','chat-form','date','time','city','name','no-time','h-num','h-date','h-time','h-city','workspace','messages','empty','error','input','send','new-chat','mic','saved','share','copied','ayanamsa','node-mode','calculation-audit','export-chart','export-status','report','consent','consent-wrap'].map(k => ['kpc-' + k, mkEl()]));
let fetchCalls = 0;
const cCtx = {
  Astro, Jyotish, URLSearchParams, AbortController, console,
  document: { body: { getAttribute: () => 'en' }, getElementById: id => els[id] || null, querySelectorAll: () => [], createElement: mkEl, createTextNode: t => ({ textContent: t }) },
  location: { pathname: '/kp-chat/', search: '?mode=birth&dob=1988-11-14&bt=16:22&city=Delhi', origin: 'https://dheerajastroguru.pages.dev' },
  history: { replaceState() {} }, navigator: {}, alert() {},
  localStorage: { getItem: k => clientStorage.get(k), setItem: (k, v) => clientStorage.set(k, v), removeItem: k => clientStorage.delete(k) },
  setTimeout: () => 1, clearTimeout() {}, matchMedia: () => ({ matches: true }),
  fetch: async () => { fetchCalls++; return new Response('{}'); }
};
cCtx.window = cCtx; cCtx.self = cCtx;
vm.createContext(cCtx);
for (const s of clientChatSrcs) vm.runInContext(s, cCtx);
els['kpc-input'].value = 'When will I get a job?';
els['kpc-chat-form'].handlers.submit({ preventDefault() {} });
assert.equal(fetchCalls, 0, 'Unconsented submit must NOT call /api/kp-chat');
assert.match(els['kpc-error'].textContent, /consent/i);
console.log('✓ Client consent gate blocks /api/kp-chat until checked');

// 10. placesGet basic rate limit check (>60/min returns 429)
resetMemoryLimits();
let got429 = false;
for (let i = 0; i < 61; i++) {
  const r = await placesGet({ request: new Request('https://dheerajastroguru.pages.dev/api/places?q=x', { headers: { 'CF-Connecting-IP': '192.0.2.55' } }), env: {} });
  if (r.status === 429) { got429 = true; break; }
}
assert.equal(got429, true, '/api/places must return 429 after 60 requests/min');
// feedbackPost rate limit check (>30/hr returns 429)
let fb429 = false;
for (let i = 0; i < 31; i++) {
  const r = await feedbackPost({ request: new Request('https://dheerajastroguru.pages.dev/api/feedback', { method: 'POST', headers: { 'CF-Connecting-IP': '192.0.2.99' }, body: JSON.stringify({ vote: 'up' }) }), env: {} });
  if (r.status === 429) { fb429 = true; break; }
}
assert.equal(fb429, true, '/api/feedback POST must return 429 after 30 requests/hr');
console.log('✓ /api/places and /api/feedback rate limits return 429');
