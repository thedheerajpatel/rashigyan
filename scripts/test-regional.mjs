import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import REGIONAL from '../assets/js/regional-i18n.js';
import AUDIT from '../assets/js/chart-audit-i18n.js';
import REPORT from '../assets/js/kp-report.js';
import { availableLangs, pathFor } from './lib/layout.mjs';
import { detectTopics, computeMobileMathFromText, onRequestPost } from '../functions/api/kp-chat.js';

const dist = new URL('../dist/', import.meta.url);
const read = path => fs.readFileSync(new URL(path, dist), 'utf8');
const origin = (process.env.SITE_URL || 'https://dheerajastroguru.pages.dev').replace(/\/+$/, '');
const sitemap = read('sitemap.xml');
const redirectsTxt = read('_redirects');

// 4 complete site UI languages: English (/), Hinglish (/hinglish/), Hindi (/hi/), Odia (/or/)
for (const [code, prefix] of Object.entries({ en: '', hg: 'hinglish/', hi: 'hi/', or: 'or/' })) {
  const html = read(prefix + 'kp-chat/index.html');
  assert.ok(html.includes(AUDIT[code].title));
  assert.ok(html.includes(AUDIT[code].privacy));
  assert.ok(html.includes('id="kpc-export-chart"'));
  assert.ok(html.indexOf('chart-audit-i18n.js') < html.indexOf('kp-chat.js'));
  assert.equal(AUDIT[code].labels.length, 8);
  assert.ok(html.includes('id="kpc-report"'));
  assert.ok(html.includes(REPORT.copy[code].button));
  assert.ok(html.includes('kp-report.js'));
  assert.ok(html.indexOf('kp-report.js') < html.indexOf('kp-chat.js'));
  assert.ok(html.includes('id="kpc-reply-lang"'));
  for (const rl of ['en', 'hg', 'hi', 'or', 'mr', 'gu', 'bn']) {
    assert.ok(html.includes(`<option value="${rl}"`), `${prefix}kp-chat missing replyLang ${rl}`);
  }
  assert.ok(read(prefix + 'kp/index.html').includes('id="kp-report"'));
  for (const route of ['index.html', 'kp-chat/index.html', 'kp/index.html', 'milan/index.html']) {
    const fields = read(prefix + route).match(/<input\b[^>]*type="time"[^>]*>/g) || [];
    assert.ok(fields.length > 0);
    for (const field of fields) assert.ok(field.includes('step="1"'), prefix + route + ': ' + field);
  }
}

// Legacy /en/* and partial regional trees (mr/gu/bn) removed & 301-redirected; /or is now a full UI language
for (const removed of ['en', 'mr', 'gu', 'bn']) {
  assert.ok(!fs.existsSync(new URL(removed, dist)), `dist/${removed} should not exist`);
  assert.ok(!sitemap.includes(`${origin}/${removed}/`), `sitemap must not list /${removed}/`);
}
for (const rule of ['/en / 301', '/en/* /:splat 301', '/mr /kp-chat/?replyLang=mr 301', '/gu /kp-chat/?replyLang=gu 301', '/bn /kp-chat/?replyLang=bn 301']) {
  assert.ok(redirectsTxt.includes(rule), `_redirects missing: ${rule}`);
}
assert.ok(!redirectsTxt.includes('/or /kp-chat/'), '_redirects must not redirect /or now that it is live');
assert.deepEqual(availableLangs('/'), ['en', 'hg', 'hi', 'or']);
assert.equal(pathFor('en', '/kundli/'), '/kundli/');
assert.equal(pathFor('hg', '/kundli/'), '/hinglish/kundli/');
assert.equal(pathFor('hi', '/kundli/'), '/hi/kundli/');
assert.equal(pathFor('or', '/kundli/'), '/or/kundli/');

// Native city lookup still works for regional script inputs
const picker = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL('../assets/js/places.js', import.meta.url), 'utf8'), picker);
for (const [city, label] of [['ଭୁବନେଶ୍ୱର', 'Bhubaneswar'], ['କଟକ', 'Cuttack'], ['पुणे', 'Pune'], ['नागपूर', 'Nagpur'], ['અમદાવાદ', 'Ahmedabad'], ['સુરત', 'Surat'], ['কলকাতা', 'Kolkata']]) {
  assert.ok(picker.window.PlacePicker.findOffline(city)?.label.startsWith(label), city);
}

// All 4 regional AI reply languages stay 100% live inside /api/kp-chat
const scriptRanges = { or: /[\u0b00-\u0b7f]/, mr: /[\u0900-\u097f]/, gu: /[\u0a80-\u0aff]/, bn: /[\u0980-\u09ff]/ };
const nativeNumbers = ['୯୮୭୬୫୪୩୨୧୦', '९८७६५४३२१०', '૯૮૭૬૫૪૩૨૧૦', '৯৮৭৬৫৪৩২১০'];
const realFetch = globalThis.fetch;
try {
  for (const [index, [code, data]] of Object.entries(REGIONAL).entries()) {
    for (const text of Object.values(data.text)) assert.ok(scriptRanges[code].test(text), `${code}: ${text}`);
    for (const question of data.questions) assert.ok(scriptRanges[code].test(question));
    assert.ok(detectTopics(data.questions[0]).includes('marriage'), code + ' marriage');
    assert.ok(detectTopics(data.questions[1]).includes('career'), code + ' career');
    assert.ok(detectTopics(data.questions[2]).includes('wealth'), code + ' wealth');
    assert.ok(detectTopics(data.questions[3]).includes('past_verify'), code + ' past');
    assert.equal(computeMobileMathFromText(nativeNumbers[index], {}).compound, 45);
    let geminiInstruction = '';
    globalThis.fetch = async (url, options) => {
      geminiInstruction = JSON.parse(options.body).system_instruction;
      return new Response(JSON.stringify({ id: 'regional-test', outputs: [{ type: 'text', text: data.text.greeting }] }), { headers: { 'Content-Type': 'application/json' } });
    };
    let reqSeq = 0;
    for (const timeUnknown of [false, true]) {
      const chart = { cusps: [], planets: [], meta: {}, timeUnknown };
      const request = () => new Request(origin + '/api/kp-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': `198.51.100.${10 + index * 10 + (++reqSeq)}` },
        body: JSON.stringify({ aiConsent: true, lang: code, question: data.questions[0], chart })
      });
      const gemini = await onRequestPost({ request: request(), env: { GEMINI_API_KEY: 'mock-only' } });
      const geminiData = await gemini.json();
      assert.equal(gemini.status, 200);
      assert.equal(geminiData.answer, data.text.greeting);
      assert.ok(geminiInstruction.includes(`natural ${data.english} (${data.name})`));
      assert.ok(geminiInstruction.includes(`using the ${data.script} script`));
      let workerInstruction = '';
      const worker = await onRequestPost({ request: request(), env: { AI: {
        async run(model, options) {
          workerInstruction = options.messages[0].content;
          return { response: data.text.greeting };
        }
      } } });
      assert.equal(worker.status, 200);
      assert.equal(workerInstruction, geminiInstruction);
    }
    console.log(`✓ ${data.english} AI reply language: native script, picker, digits, Gemini/Workers AI (birth & no-time)`);
  }
} finally {
  globalThis.fetch = realFetch;
}
assert.ok(read('_headers').includes('microphone=(self)'));
console.log('✓ 4-language site UI (en/hg/hi/or), _redirects 301 rules & 7-language AI chat dropdown verified');
