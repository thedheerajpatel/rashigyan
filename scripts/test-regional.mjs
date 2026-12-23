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
const base = (process.env.BASE_PATH || '').replace(/\/$/, '');
const sitemap = read('sitemap.xml');
for (const [code, prefix] of Object.entries({ hi: '', en: 'en/', hg: 'hinglish/', or: 'or/', mr: 'mr/', gu: 'gu/', bn: 'bn/' })) {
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
}
for (const prefix of ['', 'en/', 'hinglish/']) assert.ok(read(prefix + 'kp/index.html').includes('id="kp-report"'));
for (const prefix of ['', 'en/', 'hinglish/', 'or/', 'mr/', 'gu/', 'bn/']) {
  for (const route of (['', 'en/', 'hinglish/'].includes(prefix)
    ? ['index.html', 'kp-chat/index.html', 'kp/index.html', 'milan/index.html'] : ['kp-chat/index.html'])) {
    const fields = read(prefix + route).match(/<input\b[^>]*type="time"[^>]*>/g) || [];
    assert.ok(fields.length > 0);
    for (const field of fields) assert.ok(field.includes('step="1"'), prefix + route + ': ' + field);
  }
}
const picker = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL('../assets/js/places.js', import.meta.url), 'utf8'), picker);
for (const [city, label] of [['ଭୁବନେଶ୍ୱର', 'Bhubaneswar'], ['କଟକ', 'Cuttack'], ['पुणे', 'Pune'], ['नागपूर', 'Nagpur'], ['અમદાવાદ', 'Ahmedabad'], ['સુરત', 'Surat'], ['কলকাতা', 'Kolkata']]) {
  assert.ok(picker.window.PlacePicker.findOffline(city)?.label.startsWith(label), city);
}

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
    for (const route of ['/', '/kp-chat/']) {
      const html = read(code + (route === '/' ? '/index.html' : route + 'index.html'));
      assert.ok(html.includes(`<html lang="${code}">`));
      assert.ok(html.includes(`data-lang="${code}"`));
      assert.ok(html.includes(`rel="canonical" href="${origin}${data.prefix}${route}"`));
      assert.ok(html.includes(`property="og:locale" content="${data.locale.replace('-', '_')}"`));
      assert.ok(html.includes(data.text.h1));
      assert.ok(html.includes(data.text.notice));
      assert.ok(html.includes(data.text.disclaimer));
      assert.ok(!html.includes('undefined'));
      assert.ok(sitemap.includes(`<loc>${origin}${data.prefix}${route}</loc>`));
      assert.ok(html.includes(`href="${base}/en/kundli/"`));
      for (const [other, definition] of Object.entries(REGIONAL)) {
        assert.ok(html.includes(`hreflang="${other}" href="${origin}${definition.prefix}${route}"`));
        assert.ok(html.includes(`data-lang-switch="${other}"`));
        assert.ok(html.includes(`data-lang-pick="${other}"`));
      }
      const redirect = html.match(/var _dm=(\{[^;]+\});/);
      assert.equal(JSON.parse(redirect[1])[code], data.prefix + route);
      if (route === '/kp-chat/') {
        const scriptNames = [...html.matchAll(/<script src="[^\"]*\/assets\/js\/([^"?]+)(?:\?[^\"]*)?" defer>/g)].map(match => match[1]);
        assert.equal(scriptNames.filter(name => name === 'kp-chat-i18n.js').length, 1);
        assert.ok(scriptNames.indexOf('kp-chat-i18n.js') < scriptNames.indexOf('regional-i18n.js'));
        assert.ok(scriptNames.indexOf('regional-i18n.js') < scriptNames.indexOf('tools-common.js'));
        assert.ok(scriptNames.indexOf('tools-common.js') < scriptNames.indexOf('kp-chat.js'));
        assert.ok(html.includes(data.text.noTime));
        assert.ok(html.includes(`placeholder="${data.text.input}"`));
      }
    }
    assert.equal(pathFor(code, '/kundli/'), '/en/kundli/');
    assert.ok(!availableLangs('/kundli/').includes(code));
    assert.ok(!sitemap.includes(`${origin}${data.prefix}/kundli/`));
    let geminiInstruction = '';
    globalThis.fetch = async (url, options) => {
      geminiInstruction = JSON.parse(options.body).system_instruction;
      return new Response(JSON.stringify({ id: 'regional-test', outputs: [{ type: 'text', text: data.text.greeting }] }), { headers: { 'Content-Type': 'application/json' } });
    };
    for (const timeUnknown of [false, true]) {
      const chart = { cusps: [], planets: [], meta: {}, timeUnknown };
      const request = () => new Request(origin + '/api/kp-chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang: code, question: data.questions[0], chart })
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
    console.log(`✓ ${data.english}: native text, SEO, routes, picker, digits, Gemini/Workers AI language (birth & no-time)`);
  }
} finally {
  globalThis.fetch = realFetch;
}
const englishTool = read('en/kundli/index.html');
assert.ok(!englishTool.includes(`rel="alternate" hreflang="or"`));
assert.ok(englishTool.includes(`href="${base}/or/" data-lang-switch="or"`));
const redirects = JSON.parse(englishTool.match(/var _dm=(\{[^;]+\});/)[1]);
assert.ok(!redirects.or);
assert.ok(read('_headers').includes('microphone=(self)'));
console.log('✓ Unsupported regional tools explicitly use English; no fake hreflang or preference redirect loop');
