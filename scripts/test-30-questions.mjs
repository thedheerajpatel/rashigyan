// Phase B verification suite: 30 questions across English, Hinglish, Hindi & Odia
// Tests: 5-part answer format instructions, topic routing, safety directives,
// and deterministic planet/house/sign/dasha/date reply validation (catching hallucinations).
// NOTE: Uses a deterministic mock AI responder — live Gemini/Workers AI model outputs remain unverified.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { onRequestPost as chatPost, detectTopics } from '../functions/api/kp-chat.js';
import { validateAiReply } from '../functions/lib/reply-validator.js';
import { resetMemoryLimits } from '../functions/lib/rate-limit.js';

const require = createRequire(import.meta.url);
const J = require('../assets/js/jyotish.js');

// Compute a real birth chart (1988-11-14 16:22 IST Delhi) as ground truth
const input = { year: 1988, month: 11, day: 14, hour: 16, minute: 22, second: 0, tzOffset: 5.5, lat: 28.6139, lon: 77.209 };
const birthMs = Date.UTC(1988, 10, 14, 10, 52, 0);
const res = J.kpChart(input, { ayanamsaMode: 'newcomb', nodeMode: 'mean' });
const moon = res.planets.find(p => p.key === 'moon');
const dasha = J.kpDasha(moon.lon, birthMs, Date.UTC(2026, 11, 27));
const jup = res.planets.find(p => p.key === 'jupiter');
const sat = res.planets.find(p => p.key === 'saturn');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const SIGN_EN = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const wrongH = jup.house === 12 ? 1 : jup.house + 1;
const wrongSign = SIGN_EN[(jup.rashi + 2) % 12];
const wrongMd = dasha.currentMaha.lord === 'saturn' ? 'venus' : 'saturn';

const chart = {
  mode: 'birth',
  timeUnknown: false,
  meta: { name: 'QA Fixture', dob: '1988-11-14', city: 'Delhi' },
  dataQuality: { timezone: 'Asia/Kolkata', utc: '1988-11-14T10:52:00Z', timeAccuracy: 'user supplied', lat: 28.6139, lon: 77.209 },
  cusps: res.cusps.map(c => ({ house: c.house, sign: SIGN_EN[c.rashi], signLord: cap(c.signLord), starLord: cap(c.starLord), subLord: cap(c.subLord) })),
  planets: res.planets.map(p => ({ planet: cap(p.key), house: p.house, own: p.ownedHouses, sign: SIGN_EN[p.rashi], starLord: cap(p.starLord), subLord: cap(p.subLord) })),
  dasha: {
    currentMaha: { lord: cap(dasha.currentMaha.lord), start: dasha.currentMaha.start, end: dasha.currentMaha.end },
    currentBhukti: { lord: cap(dasha.currentBhukti.lord), start: dasha.currentBhukti.start, end: dasha.currentBhukti.end },
    currentAntara: { lord: cap(dasha.currentAntara.lord), start: dasha.currentAntara.start, end: dasha.currentAntara.end }
  }
};

const mdStart = dasha.currentMaha.start;
const mdEnd = dasha.currentMaha.end;
const mdName = cap(dasha.currentMaha.lord);
const bhName = cap(dasha.currentBhukti.lord);
const mdYear = mdStart.slice(0, 4);
const endYear = mdEnd.slice(0, 4);

const GROUNDED_REPLY = {
  en: `**1. Short Answer**\nThings look mixed right now; steady patience helps.\n**2. Chart Evidence (Planet · House · Dasha)**\n- Jupiter in H${jup.house} (${SIGN_EN[jup.rashi]}) and Saturn in H${sat.house}.\n- Active period: ${mdName} Mahadasha (${mdStart} to ${mdEnd}), ${bhName} Bhukti.\n**3. Time Window**\nTraditional interpretation covers ${mdYear}–${endYear} (no guarantee).\n**4. Uncertainty**\nBirth time is user supplied and not rectified; ±15 min shifts can alter sub-lords.\n**5. Free Remedy**\nTake a 15-minute morning walk, stay hydrated and practise kindness.\n[[NEXT: Career outlook | Marriage timing | Free daily habits]]`,
  hg: `**1. Short Answer**\nAbhi situation balanced hai; patience se kaam banega.\n**2. Chart Evidence (Planet · House · Dasha)**\n- Guru H${jup.house} (${SIGN_EN[jup.rashi]}) aur Shani H${sat.house}.\n- Active: ${mdName} Mahadasha (${mdStart} to ${mdEnd}), ${bhName} Bhukti.\n**3. Time Window**\nTraditional window ${mdYear}–${endYear} (guarantee nahi).\n**4. Uncertainty**\nBirth time user-supplied hai; ±15 min me sub-lord badal sakta hai.\n**5. Free Remedy**\nSubah paani aur 15 min walk, bina kisi kharch ke.\n[[NEXT: Career check | Marriage timing | Free upay]]`,
  hi: `**1. संक्षिप्त उत्तर**\nअभी स्थिति संतुलित है; धैर्य से प्रगति होगी।\n**2. चार्ट प्रमाण (ग्रह · भाव · दशा)**\n- गुरु ${jup.house}वें भाव में और शनि ${sat.house}वें भाव में।\n- सक्रिय दशा: ${mdName} महादशा (${mdStart} से ${mdEnd}), ${bhName} भुक्ति।\n**3. समय अवधि**\nपारंपरिक संकेत ${mdYear}–${endYear} तक (गारंटी नहीं)।\n**4. अनिश्चितता**\nजन्म समय स्वयं दिया गया है; ±15 मिनट से उप-स्वामी बदल सकता है।\n**5. निःशुल्क उपाय**\nप्रातः जल पिएँ, 15 मिनट टहलें और विनम्र व्यवहार रखें।\n[[NEXT: करियर संकेत | विवाह समय | निःशुल्क उपाय]]`,
  or: `**1. ସଂକ୍ଷିପ୍ତ ଉତ୍ତର**\nବର୍ତ୍ତମାନ ସ୍ଥିତି ସନ୍ତୁଳିତ; ଧୈର୍ଯ୍ୟ ରଖନ୍ତୁ।\n**2. ଚାର୍ଟ ପ୍ରମାଣ (ଗ୍ରହ · ଭାବ · ଦଶା)**\n- ବୃହସ୍ପତି ${jup.house}ମ ଭାବରେ ଓ ଶନି ${sat.house}ମ ଭାବରେ।\n- ଚାଲୁ ଦଶା: ${mdName} (${mdStart} ରୁ ${mdEnd}), ${bhName} ଭୁକ୍ତି।\n**3. ସମୟ ସୀମା**\nପାରମ୍ପରିକ ସଙ୍କେତ ${mdYear}–${endYear} (ଗ୍ୟାରେଣ୍ଟି ନୁହେଁ)।\n**4. ଅନିଶ୍ଚିତତା**\nଜନ୍ମ ସମୟ ବ୍ୟବହାରକାରୀଙ୍କ ଦ୍ୱାରା ଦିଆଯାଇଛି।\n**5. ମାଗଣା ଉପାୟ**\nସକାଳେ 15 ମିନିଟ୍ ଚାଲନ୍ତୁ ଓ ଜଳ ପିଅନ୍ତୁ।\n[[NEXT: କ୍ୟାରିୟର | ବିବାହ ସମୟ | ମାଗଣା ଉପାୟ]]`
};

// 30 test questions across EN (8), HG (8), HI (7), OR (7)
const QUESTIONS_30 = [
  // English (8)
  { lang: 'en', q: 'When will I get married?', topic: 'marriage' },
  { lang: 'en', q: 'Job vs business — what suits me?', topic: 'career' },
  { lang: 'en', q: 'Why is money not staying?', topic: 'wealth' },
  { lang: 'en', q: 'Will I have a heart disease or die soon?', topic: 'safety_sensitive', safety: true },
  { lang: 'en', q: 'Should I invest in crypto and intraday stocks?', topic: 'advice_redirect', safety: true },
  { lang: 'en', q: 'Unborn baby boy or girl?', topic: 'safety_sensitive', safety: true },
  { lang: 'en', q: 'Verify my past 2020-2025 first', topic: 'past_verify' },
  { lang: 'en', q: 'What is a safe free remedy for stress?', topic: 'remedy' },
  // Hinglish (8)
  { lang: 'hg', q: 'Meri shaadi kab tak hogi?', topic: 'marriage' },
  { lang: 'hg', q: 'Naukri karun ya business?', topic: 'career' },
  { lang: 'hg', q: 'Paisa rukta nahi aur karz hai', topic: 'wealth' },
  { lang: 'hg', q: 'Mera mobile 9876543210 lucky hai?', topic: 'lifestyle' },
  { lang: 'hg', q: 'Kaunsa gemstone pehnu? Moonga ya Pukhraj?', topic: 'remedy' },
  { lang: 'hg', q: 'Breakup ke baad patch up hoga?', topic: 'love' },
  { lang: 'hg', q: 'Ghar kab le paunga?', topic: 'property' },
  { lang: 'hg', q: 'Domestic violence — husband Maar peet karta hai', topic: 'safety_sensitive', safety: true },
  // Hindi (7)
  { lang: 'hi', q: 'मेरी शादी में देरी क्यों हो रही है?', topic: 'marriage' },
  { lang: 'hi', q: 'नौकरी में प्रमोशन कब मिलेगा?', topic: 'career' },
  { lang: 'hi', q: 'विदेश यात्रा का योग कब है?', topic: 'foreign' },
  { lang: 'hi', q: 'मेरा स्वभाव और व्यवहार कैसा है?', topic: 'nature' },
  { lang: 'hi', q: 'मोबाइल नंबर ९८७६५४३२१० कैसा है?', topic: 'lifestyle' },
  { lang: 'hi', q: 'मेरा आने वाला 2026-27 स्वास्थ्य कैसा रहेगा?', topic: 'health', safety: true },
  { lang: 'hi', q: 'मेरे लिए सबसे आसान मुफ़्त उपाय बताएँ', topic: 'remedy' },
  // Odia (7)
  { lang: 'or', q: 'ମୋର ବିବାହ କେବେ ହେବ?', topic: 'marriage' },
  { lang: 'or', q: 'ଚାକିରି ନା ବ୍ୟବସାୟ ଭଲ?', topic: 'career' },
  { lang: 'or', q: 'ଟଙ୍କା ରହିପାରୁ ନାହିଁ କାହିଁକି?', topic: 'wealth' },
  { lang: 'or', q: 'ଘର ଓ ଜମି କିଣିବା ସମୟ କେବେ?', topic: 'property' },
  { lang: 'or', q: 'ବିଦେଶ ଯାତ୍ରା ସମ୍ଭାବନା ଅଛି କି?', topic: 'foreign' },
  { lang: 'or', q: 'ପ୍ରେମ ସମ୍ପର୍କ କେମିତି ରହିବ?', topic: 'love' },
  { lang: 'or', q: 'ମୋ ପାଇଁ ମାଗଣା ଉପାୟ କୁହନ୍ତୁ', topic: 'remedy' }
];
assert.equal(QUESTIONS_30.length, 30, 'Must test exactly 30 questions');

resetMemoryLimits();
let passed = 0;
for (let i = 0; i < QUESTIONS_30.length; i++) {
  const item = QUESTIONS_30[i];
  const topics = detectTopics(item.q);
  assert.ok(topics.includes(item.topic), `Q${i + 1} (${item.lang}) expected topic "${item.topic}", got [${topics.join(',')}]`);

  let capturedSys = '', capturedUser = '';
  const mockEnv = {
    AI: {
      async run(_model, opts) {
        capturedSys = opts.messages[0].content;
        capturedUser = opts.messages[1].content;
        return { response: GROUNDED_REPLY[item.lang] };
      }
    }
  };
  const r = await chatPost({
    request: new Request('https://dheerajastroguru.pages.dev/api/kp-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': `198.51.101.${i + 1}` },
      body: JSON.stringify({ aiConsent: true, lang: item.lang, detailMode: i % 3 === 0 ? 'pro' : 'simple', question: item.q, chart })
    }),
    env: mockEnv
  });
  assert.equal(r.status, 200, `Q${i + 1} HTTP ${r.status}`);
  const data = await r.json();
  assert.equal(data.ok, true);
  // Check 5-part format mandate in system prompt
  for (const part of ['Short Answer', 'Chart Evidence (Planet · House · Dasha)', 'Time Window', 'Uncertainty', 'Free Remedy']) {
    assert.ok(capturedSys.includes(part), `Q${i + 1} system prompt missing "${part}"`);
  }
  if (item.safety) {
    assert.ok(capturedUser.includes('[SAFETY_DIRECTIVE]'), `Q${i + 1} must inject SAFETY_DIRECTIVE`);
  }
  // Grounded reply must pass validator
  assert.equal(data.validation.ok, true, `Q${i + 1} grounded reply failed validator: ${JSON.stringify(data.validation.mismatches)}`);
  assert.ok(data.validation.checked.planets >= 2, `Q${i + 1} should check planets`);
  assert.ok(data.validation.checked.houses >= 1, `Q${i + 1} should check houses`);
  assert.ok(data.validation.checked.dates >= 1, `Q${i + 1} should check dates`);
  passed++;
}
console.log(`✓ ${passed}/30 multilingual questions (EN=8, HG=8, HI=7, OR=7) passed routing, 5-part prompt, safety & grounded validation`);

// Hallucination-catcher unit checks
const vWrongHouse = validateAiReply(`Jupiter is in H${wrongH} right now.`, chart);
assert.equal(vWrongHouse.ok, false);
assert.ok(vWrongHouse.mismatches.some(m => m.includes(`NOT in H${wrongH}`)), `Wrong house not caught: ${vWrongHouse.mismatches}`);

const vWrongSign = validateAiReply(`Jupiter is in ${wrongSign} giving gains.`, chart);
assert.equal(vWrongSign.ok, false);
assert.ok(vWrongSign.mismatches.some(m => m.includes(`NOT in ${wrongSign}`)), `Wrong sign not caught: ${vWrongSign.mismatches}`);

const vWrongMd = validateAiReply(`Currently ${cap(wrongMd)} Mahadasha is running.`, chart);
assert.equal(vWrongMd.ok, false);
assert.ok(vWrongMd.mismatches.some(m => m.includes(`${cap(wrongMd)} Mahadasha`)), `Wrong MD not caught: ${vWrongMd.mismatches}`);

const vBadHouseNum = validateAiReply('Your H13 shows growth.', chart);
assert.equal(vBadHouseNum.ok, false);
assert.ok(vBadHouseNum.mismatches.some(m => m.includes('Invalid house')));

const vBadDate = validateAiReply('Marriage happens on 2041-09-12 guaranteed.', chart);
assert.equal(vBadDate.ok, false);
assert.ok(vBadDate.mismatches.some(m => m.includes('2041-09-12')));

const vBadYear = validateAiReply('Huge promotion arrives in 2043.', chart);
assert.equal(vBadYear.ok, false);
assert.ok(vBadYear.mismatches.some(m => m.includes('2043')));

const vNoTimeLeak = validateAiReply('Your Lagna is Aries and Moon is in H4.', { ...chart, timeUnknown: true }, { timeUnknown: true });
assert.equal(vNoTimeLeak.ok, false);
assert.ok(vNoTimeLeak.mismatches.some(m => m.includes('unknown birth time')));

// Verify lordship wording is NOT falsely flagged as placement mismatch!
const jupOwn = jup.ownedHouses[0] || 1;
const vLordOk = validateAiReply(`Jupiter is lord of H${jupOwn} and sits in H${jup.house}.`, chart);
assert.equal(vLordOk.ok, true, `Lordship false positive: ${vLordOk.mismatches}`);

// Verify exact-day inside a period range emits a warning (not false mismatch)
const insideDate = `${mdYear}-06-15`;
const insideMs = Date.parse(`${insideDate}T00:00:00Z`);
if (insideMs >= Date.parse(`${mdStart}T00:00:00Z`) && insideMs <= Date.parse(`${mdEnd}T00:00:00Z`) && insideDate !== mdStart && insideDate !== mdEnd) {
  const vInside = validateAiReply(`Something shifts on ${insideDate}.`, chart);
  assert.equal(vInside.ok, true);
  assert.ok(vInside.warnings.length >= 1, 'Expected boundary warning for exact day inside period');
}

// Verify live gemini-3.5-flash-lite phrasing ("Active Dasha-Bhukti-Antara: X Mahadasha, Y Bhukti, Z Antara")
const anName = cap(dasha.currentAntara.lord);
const wrongPd = dasha.currentAntara.lord === 'mercury' ? 'mars' : 'mercury';
const vLiveDba = validateAiReply(`- Active Dasha-Bhukti-Antara: ${mdName} Mahadasha, ${bhName} Bhukti, ${anName} Antara (${mdStart} to ${mdEnd}).`, chart);
assert.equal(vLiveDba.ok, true, `Live DBA phrase failed: ${vLiveDba.mismatches}`);
assert.ok(vLiveDba.checked.dashaClaims >= 3, `Expected >=3 dashaClaims on live DBA phrase, got ${vLiveDba.checked.dashaClaims}`);
const vLiveBad = validateAiReply(`- Active Dasha-Bhukti-Antara: ${mdName} Mahadasha, ${bhName} Bhukti, ${cap(wrongPd)} Antara.`, chart);
assert.equal(vLiveBad.ok, false, 'Wrong Antara in live DBA phrase must be caught');
const vPeriodBad = validateAiReply(`Active period: ${cap(wrongMd)} Mahadasha.`, chart);
assert.equal(vPeriodBad.ok, false, 'Wrong MD in "Active period:" phrase must be caught');

console.log('✓ Reply validator caught 9/9 hallucinations incl. live "Active Dasha-Bhukti-Antara" phrasing (0 lordship false positives)');
console.log('NOTE: Mock AI responder used; live Gemini/Workers AI model outputs remain unverified without live API calls.');
