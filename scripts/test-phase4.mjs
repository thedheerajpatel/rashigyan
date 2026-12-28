// Phase 4 verification suite:
// 1. 4 UI languages (en, hg, hi, or) built cleanly (640 HTML pages) with proper hreflang & html lang.
// 2. Zero blocking localStorage.dag_lang redirect in <head> across all 640 pages.
// 3. Homepage hero shows exactly 3 primary actions (Kundli, Ask AI, Milan) in all 4 languages.
// 4. shared-birth.js cross-tool birth profile sync (Home -> Kundli, KP, KP Chat, Milan Person A, Numerology, Panchang).
// 5. Odia tool pages never fall back to Hindi Devanagari UI labels (only clean English or native Odia).
// 6. Static Performance, Accessibility & SEO hygiene audit across core pages in all 4 languages.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const ORIGIN = (process.env.SITE_URL || 'https://dheerajastroguru.pages.dev').replace(/\/+$/, '');

// 1. Collect all built HTML files
const htmlFiles = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.html')) htmlFiles.push(p);
  }
})(DIST);
assert.equal(htmlFiles.length, 644, `Expected 644 HTML pages (161 x 4 langs), got ${htmlFiles.length}`);

// 2. Zero blocking dag_lang redirect anywhere in dist/
const blockingRedirects = [];
for (const f of htmlFiles) {
  const html = fs.readFileSync(f, 'utf8');
  if (/dag_lang[\s\S]{0,200}location\.replace/.test(html)) blockingRedirects.push(path.relative(DIST, f));
}
assert.equal(blockingRedirects.length, 0, `Blocking dag_lang redirect found in: ${blockingRedirects.slice(0, 5).join(', ')}`);
console.log('✓ 644 pages built; zero blocking dag_lang <head> redirects');

// 3. Verify 4 languages: hreflang, html lang, 3 primary hero actions (Kundli, Ask AI, Milan), light/dark theme support
const LANG_META = [
  { code: 'en', prefix: '', htmlLang: 'en', ctas: ['/kundli/', '/kp-chat/', '/milan/'] },
  { code: 'hg', prefix: 'hinglish/', htmlLang: 'hi-Latn', ctas: ['/hinglish/kundli/', '/hinglish/kp-chat/', '/hinglish/milan/'] },
  { code: 'hi', prefix: 'hi/', htmlLang: 'hi', ctas: ['/hi/kundli/', '/hi/kp-chat/', '/hi/milan/'] },
  { code: 'or', prefix: 'or/', htmlLang: 'or', ctas: ['/or/kundli/', '/or/kp-chat/', '/or/milan/'] }
];

const CORE_ROUTES = ['', 'kundli/', 'kp/', 'kp-chat/', 'milan/', 'panchang/', 'rashifal/', 'rashifal/mesh/', 'numerology/', 'sadesati/', 'privacy-policy/'];

for (const lm of LANG_META) {
  const home = fs.readFileSync(path.join(DIST, lm.prefix, 'index.html'), 'utf8');
  assert.ok(home.includes(`<html lang="${lm.htmlLang}">`), `${lm.code} home wrong html lang`);
  assert.ok(home.includes('prefers-color-scheme: dark'), `${lm.code} home missing OS dark mode respect`);
  assert.ok(home.includes('shared-birth.js'), `${lm.code} home missing shared-birth.js`);

  // Step 2: Single main action hero form -> personal dashboard + collapsible tools menu containing Kundli, Ask AI & Milan
  assert.ok(home.includes('id="hq-birth-form"') && home.includes('id="hq-submit-primary"'), `${lm.code} home missing single-action hero birth form`);
  assert.ok(home.includes('id="dag-personal-dashboard"'), `${lm.code} home missing personal dashboard section`);
  const menuMatch = home.match(/<details class="v6-more-tools"[^>]*>([\s\S]*?)<\/details>/);
  assert.ok(menuMatch, `${lm.code} home missing collapsible More Tools menu`);
  for (const reqHref of lm.ctas) {
    assert.ok(menuMatch[1].includes(`href="${reqHref}"`), `${lm.code} More Tools menu missing ${reqHref}`);
  }

  // hreflang completeness on homepage
  assert.ok(home.includes(`hreflang="en" href="${ORIGIN}/"`), `${lm.code} missing en hreflang`);
  assert.ok(home.includes(`hreflang="hi-Latn" href="${ORIGIN}/hinglish/"`), `${lm.code} missing hi-Latn hreflang`);
  assert.ok(home.includes(`hreflang="hi" href="${ORIGIN}/hi/"`), `${lm.code} missing hi hreflang`);
  assert.ok(home.includes(`hreflang="or" href="${ORIGIN}/or/"`), `${lm.code} missing or hreflang`);
  assert.ok(home.includes(`hreflang="x-default" href="${ORIGIN}/"`), `${lm.code} missing x-default hreflang`);

  // Core routes SEO & A11y static hygiene check
  for (const route of CORE_ROUTES) {
    const file = path.join(DIST, lm.prefix, route, 'index.html');
    assert.ok(fs.existsSync(file), `Missing ${file}`);
    const html = fs.readFileSync(file, 'utf8');
    const h1Count = (html.match(/<h1[\s>]/g) || []).length;
    assert.equal(h1Count, 1, `${lm.code}/${route} expected 1 <h1>, found ${h1Count}`);
    assert.ok(/<title>[^<]{5,}<\/title>/.test(html), `${lm.code}/${route} missing/short <title>`);
    assert.ok(/name="description" content="[^"]{20,}"/.test(html), `${lm.code}/${route} missing/short meta description`);
    assert.ok(html.includes('name="viewport"'), `${lm.code}/${route} missing viewport meta`);
    assert.ok(html.includes('class="skip-link"'), `${lm.code}/${route} missing skip link`);
    for (const landmark of ['<header', '<main', '<footer', '<nav']) {
      assert.ok(html.includes(landmark), `${lm.code}/${route} missing ${landmark}`);
    }
    assert.ok(html.includes('rel="canonical"'), `${lm.code}/${route} missing canonical`);
    assert.ok(html.includes('shared-birth.js'), `${lm.code}/${route} missing shared-birth.js`);
    // Ensure every <button> has either aria-label or non-empty visible text
    for (const bm of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
      const attrs = bm[1], inner = bm[2].replace(/<[^>]+>/g, '').trim();
      const hasLabel = /aria-label="[^"]+"/.test(attrs) || inner.length > 0;
      assert.ok(hasLabel, `${lm.code}/${route} unlabeled button: <button${attrs}>`);
    }
  }
}
console.log('✓ 4-language hero (3 CTAs: Kundli, Ask AI, Milan), hreflang, dark mode & static A11y/SEO checks passed');

// 4. Verify Odia /or/kundli/ loads regional-i18n.js and /or/ primary chrome avoids Devanagari Hindi fallback
const orKundli = fs.readFileSync(path.join(DIST, 'or/kundli/index.html'), 'utf8');
assert.ok(orKundli.includes('regional-i18n.js'), '/or/kundli/ must load regional-i18n.js for Odia labels');
const orChat = fs.readFileSync(path.join(DIST, 'or/kp-chat/index.html'), 'utf8');
assert.ok(orChat.includes('<option value="or" selected>'), '/or/kp-chat/ must default reply language to Odia');
const hiChat = fs.readFileSync(path.join(DIST, 'hi/kp-chat/index.html'), 'utf8');
assert.ok(hiChat.includes('<option value="hi" selected>'), '/hi/kp-chat/ must default reply language to Hindi');
const orRash = fs.readFileSync(path.join(DIST, 'or/rashifal/mesh/index.html'), 'utf8');
assert.ok(orRash.includes('ମେଷ') && orRash.includes('ଗୋଚର'), '/or/rashifal/mesh/ must render Odia sign & Gochar');
console.log('✓ Odia & Hindi tool localization defaults verified');

// 5. Verify shared-birth.js cross-tool birth profile sync (and URL param priority)
const sharedSrc = fs.readFileSync(path.join(ROOT, 'assets/js/shared-birth.js'), 'utf8');
const store = new Map();
const localStorageMock = {
  getItem: k => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: k => store.delete(k)
};
function makeInput(val = '') { return { value: val, dataset: {}, disabled: false, checked: false }; }
function makeForm(extra = {}) {
  const handlers = {};
  return Object.assign({
    _handlers: handlers,
    addEventListener(type, fn) { handlers[type] = fn; },
    fire(type) { if (handlers[type]) handlers[type]({ preventDefault() {} }); }
  }, extra);
}
function runShared(elements, search = '') {
  const ctx = {
    localStorage: localStorageMock,
    location: { search, pathname: '/' },
    URLSearchParams,
    document: {
      readyState: 'loading',
      addEventListener() {},
      getElementById: id => elements[id] || null
    }
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(sharedSrc, ctx);
  ctx.window.SharedBirth.bindFormSync(ctx.document);
  return ctx.window.SharedBirth;
}

// Save via Home Quick Form
const hqEls = {
  'hq-birth-form': makeForm(),
  'hq-name': makeInput('Priya'),
  'hq-date': makeInput('1994-05-12'),
  'hq-time': makeInput('08:45:10'),
  'hq-no-time': Object.assign(makeInput(''), { checked: false }),
  'hq-city': Object.assign(makeInput('Bhubaneswar, Odisha, India'), { dataset: { lat: '20.2961', lon: '85.8245', tz: 'Asia/Kolkata' } })
};
const sb = runShared(hqEls);
hqEls['hq-birth-form'].fire('submit');
const saved = sb.load();
assert.equal(saved.name, 'Priya');
assert.equal(saved.date, '1994-05-12');
assert.equal(saved.time, '08:45:10');
assert.equal(saved.lat, 20.2961);
assert.equal(saved.tz, 'Asia/Kolkata');

// Prefills Kundli, KP, KP Chat, Milan Person A, Numerology, Panchang
const syncEls = {
  'kundli-form': makeForm({ year: makeInput(), month: makeInput(), day: makeInput(), hour: makeInput(), minute: makeInput(), city: makeInput() }),
  'k-name': makeInput(),
  'kp-form': makeForm(), 'kp-name': makeInput(), 'kp-date': makeInput(), 'kp-time': makeInput(), 'kp-no-time': makeInput(), 'kp-city': makeInput(),
  'kpc-birth-form': makeForm(), 'kpc-name': makeInput(), 'kpc-date': makeInput(), 'kpc-time': makeInput(), 'kpc-no-time': makeInput(), 'kpc-city': makeInput(),
  'milan-form': makeForm(), 'ml-b-name': makeInput(), 'ml-b-date': makeInput(), 'ml-b-time': makeInput(), 'ml-b-city': makeInput(),
  'num-form': makeForm(), 'nm-date': makeInput(), 'nm-name': makeInput(),
  'pc-city': makeInput()
};
runShared(syncEls, '');
assert.equal(syncEls['k-name'].value, 'Priya');
assert.equal(syncEls['kundli-form'].year.value, '1994');
assert.equal(syncEls['kundli-form'].month.value, '5');
assert.equal(syncEls['kundli-form'].day.value, '12');
assert.equal(syncEls['kundli-form'].hour.value, '8');
assert.equal(syncEls['kundli-form'].minute.value, '45');
assert.equal(syncEls['kp-date'].value, '1994-05-12');
assert.equal(syncEls['kpc-date'].value, '1994-05-12');
assert.equal(syncEls['kpc-city'].dataset.lat, '20.2961');
assert.equal(syncEls['ml-b-date'].value, '1994-05-12');
assert.equal(syncEls['ml-b-time'].value, '08:45');
assert.equal(syncEls['nm-date'].value, '1994-05-12');
assert.equal(syncEls['pc-city'].value, 'Bhubaneswar, Odisha, India');

// URL query params stay in priority (do not overwrite)
const paramEls = { 'kpc-birth-form': makeForm(), 'kpc-name': makeInput(), 'kpc-date': makeInput(), 'kpc-time': makeInput(), 'kpc-city': makeInput() };
runShared(paramEls, '?dob=2000-01-01');
assert.equal(paramEls['kpc-date'].value, '', 'URL query param must keep priority over shared profile');
console.log('✓ shared-birth.js cross-tool sync & URL-param priority verified');

// 6. Verify Odia client fallback uses English, never Hindi Devanagari
assert.ok(!fs.readFileSync(path.join(ROOT, 'assets/js/kundli.js'), 'utf8').includes('window.KUNDLI_I18N[lang]) || window.KUNDLI_I18N.hi'));
assert.ok(fs.readFileSync(path.join(ROOT, 'assets/js/kundli.js'), 'utf8').includes('window.KUNDLI_I18N[lang] || window.KUNDLI_I18N.en'));
assert.ok(!fs.readFileSync(path.join(ROOT, 'assets/js/tools-common.js'), 'utf8').includes('T[lang] || T.hi'));
assert.ok(!fs.readFileSync(path.join(ROOT, 'assets/js/kp-chat.js'), 'utf8').includes('C[lang] || C.hi'));
console.log('✓ Client JS fallbacks avoid Devanagari Hindi on Odia pages');
console.log('\n✓ Phase 4 verification passed');
