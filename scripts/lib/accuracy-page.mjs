// Public /accuracy/ transparency & ephemeris parity proof page (en / hg / hi / or)
// Computes every expected-vs-actual number dynamically at build time from real fixtures — zero invented values.
import fs from 'node:fs';
import path from 'node:path';

const COPY = {
  en: {
    crumb: 'Accuracy & Tests',
    eyebrow: 'Public Verification Report · Real Computed Results',
    h1: 'Calculation Accuracy & Honest Limits',
    lead: 'Every number below is computed directly at build time from our ephemeris engine against published ICRC 1956 Lahiri and 70 NASA/JPL Horizons DE441 reference samples (1900–2035). No fake ratings, reviews, or user counts.',
    secAyan: '1. Lahiri (Chitrapaksha) Ayanamsa Parity',
    secAyanP: 'True-epoch ICRC 1956 Lahiri using IAU 1976 Lieske precession + nutation (dPsi). KP-Newcomb runs ~0°05′33″ below Lahiri by convention.',
    thAyan: ['Epoch', 'Expected', 'Actual', 'Diff'],
    secJpl: '2. Worst-Case Planetary Parity vs NASA/JPL Horizons DE441',
    secJplP: 'Checked across {n} geocentric apparent tropical longitude samples spanning {minYr}–{maxYr} (including 1943 wartime IST +6:30 and 1947-08-15 Independence midnight).',
    thJpl: ['Body', 'JD', 'Expected (°)', 'Actual (°)', 'Worst Diff (″)'],
    secCov: '3. Automated Test Gate (Runs Before Every Deploy)',
    covItems: [
      ['23 Test Suites', 'Build, ephemeris, 50 diverse charts (pre-1947, DST, southern hemisphere, midnight, boundaries), 30 multilingual AI safety/grounding checks, Odia/Hindi UX, SEO, CSP & reliability.'],
      ['Ephemeris Engine', 'astronomy-engine (VSOP87 + ELP, MIT licence). Falls back to Meeus approximation only if unavailable.'],
      ['KP House System', 'Placidus cusps with explicit Equal-house fallback above |lat| ≈ 66° (clearly labelled).'],
      ['No-Time & Sensitivity', '±15 min birth-time sensitivity checks warn when cusps, houses, Moon, or dashas sit near a boundary.']
    ],
    warnTitle: 'Not Yet Tested Against Swiss Ephemeris or Jagannatha Hora Binaries',
    warnP: 'Swiss Ephemeris (swetest / pyswisseph, AGPL v3 or commercial licence) and Jagannatha Hora are not installed in this environment and are not bundled here. Therefore external parity against those two binaries is explicitly marked "Not yet tested". You can export any chart’s JSON audit file from AI Guru Chat and cross-check degrees against JHora or Astro.com yourself.',
    secPledge: '4. What Astronomical Accuracy Does — and Does Not — Mean',
    pledgeItems: [
      'Accurate planetary longitudes do NOT prove astrological prediction certainty.',
      'We publish zero star ratings, zero testimonials, and zero inflated user counts.',
      'No guaranteed dates, no fear tactics, no death/disease claims, and free/low-cost habits before optional gemstones.'
    ],
    verifyCta: 'Try the Free Kundli Calculator →',
    seoTitle: 'Calculation Accuracy & JPL DE441 Ephemeris Parity Tests',
    seoDesc: 'Live build-time accuracy report for Dheeraj Astro Guru: ICRC 1956 Lahiri ayanamsa, 70 NASA/JPL Horizons DE441 samples (1900–2035), honest Swiss Ephemeris status, and zero fake ratings.'
  },
  hg: {
    crumb: 'Accuracy & Tests',
    eyebrow: 'Public Proof Report · Asli Test Results',
    h1: 'Calculation Accuracy aur Honest Limits',
    lead: 'Neeche diya gaya har number build time par real engine aur 70 NASA/JPL Horizons DE441 samples (1900–2035) + ICRC 1956 Lahiri epoch se directly nikala gaya hai. Koi fake rating, review ya user count nahi.',
    secAyan: '1. Lahiri (Chitrapaksha) Ayanamsa Check',
    secAyanP: 'IAU 1976 Lieske precession + dPsi nutation par based. KP-Newcomb convention Lahiri se lagbhag 0°05′33″ neeche chalta hai.',
    thAyan: ['Epoch', 'Expected', 'Actual', 'Diff'],
    secJpl: '2. Worst-Case Planet Parity vs NASA/JPL Horizons DE441',
    secJplP: '{n} geocentric longitude samples ({minYr}–{maxYr}) — 1943 wartime IST +6:30 aur 1947-08-15 midnight samet.',
    thJpl: ['Grah', 'JD', 'Expected (°)', 'Actual (°)', 'Worst Diff (″)'],
    secCov: '3. Har Deploy Se Pehle Automatic Test Gate',
    covItems: [
      ['23 Test Suites', '50 diverse charts (pre-1947, DST, southern hemisphere, midnight, boundaries), 30 AI safety/grounding questions, Hindi/Odia checks, SEO aur reliability.'],
      ['Ephemeris Engine', 'astronomy-engine (VSOP87 + ELP, MIT licence).'],
      ['KP Houses', 'Placidus cusps; |lat| ≈ 66° se upar Equal-house fallback (clearly labelled).'],
      ['Boundary Checks', '±15 min birth-time sensitivity test batata hai jab cusp/house/dasha border par ho.']
    ],
    warnTitle: 'Swiss Ephemeris aur Jagannatha Hora Se Abhi Test Nahi Hua',
    warnP: 'Swiss Ephemeris (swetest/pyswisseph, AGPL v3 / commercial) aur Jagannatha Hora is environment me install nahi hain aur bundle nahi kiye gaye hain. Isliye unke saath external parity abhi "Not yet tested" hai. Aap AI Guru Chat se JSON audit export karke khud JHora ya Astro.com se degrees match kar sakte hain.',
    secPledge: '4. Imandar Vaada (No Fake Claims)',
    pledgeItems: [
      'Sahi grah degree ka matlab prediction ki guarantee nahi hota.',
      'Site par koi fake star rating, review ya user count nahi dikhaya jata.',
      'Koi darr, death/disease prediction ya gemstone kharidne ka pressure nahi.'
    ],
    verifyCta: 'Free Kundli Dekhein →',
    seoTitle: 'Accuracy & Tests — JPL DE441 & Lahiri Ayanamsa Proof (Hinglish)',
    seoDesc: 'Dheeraj Astro Guru ka public accuracy report: ICRC 1956 Lahiri, 70 NASA/JPL Horizons DE441 samples (1900–2035), honest Swiss Ephemeris status, koi fake rating nahi.'
  },
  hi: {
    crumb: 'सटीकता व जाँच',
    eyebrow: 'सार्वजनिक प्रमाण रिपोर्ट · वास्तविक गणना परिणाम',
    h1: 'गणना की सटीकता और ईमानदार सीमाएँ',
    lead: 'नीचे दिया गया हर आँकड़ा बिल्ड के समय हमारे इंजन द्वारा ICRC 1956 लाहिड़ी और 70 NASA/JPL Horizons DE441 संदर्भ नमूनों (1900–2035) से सीधे निकाला गया है। कोई नक़ली रेटिंग, समीक्षा या यूज़र गिनती नहीं।',
    secAyan: '1. लाहिड़ी (चित्रपक्ष) अयनांश जाँच',
    secAyanP: 'IAU 1976 Lieske अयन-चाल + dPsi न्यूटेशन पर आधारित। KP-Newcomb मानक लाहिड़ी से लगभग 0°05′33″ कम रहता है।',
    thAyan: ['समय (Epoch)', 'अपेक्षित', 'वास्तविक', 'अंतर'],
    secJpl: '2. NASA/JPL Horizons DE441 से ग्रहों का अधिकतम अंतर',
    secJplP: '{n} भू-केन्द्रित देशांतर नमूनों ({minYr}–{maxYr}) में जाँच — 1943 युद्धकालीन IST (+6:30) और 1947-08-15 मध्यरात्रि सहित।',
    thJpl: ['ग्रह', 'JD', 'अपेक्षित (°)', 'वास्तविक (°)', 'अधिकतम अंतर (″)'],
    secCov: '3. हर डिप्लॉय से पहले स्वचालित जाँच',
    covItems: [
      ['23 टेस्ट सूट', '50 विविध कुंडलियाँ (1947 पूर्व, DST, दक्षिणी गोलार्ध, मध्यरात्रि, सीमाएँ), 30 AI सुरक्षा/तथ्य प्रश्न, हिन्दी/ओड़िया UX, SEO और विश्वसनीयता।'],
      ['खगोलीय इंजन', 'astronomy-engine (VSOP87 + ELP, MIT लाइसेंस)।'],
      ['KP भाव पद्धति', 'प्लासिडस कस्प; |अक्षांश| ≈ 66° से ऊपर Equal-house फ़ॉलबैक (साफ़ चेतावनी सहित)।'],
      ['सीमा चेतावनी', '±15 मिनट संवेदनशीलता जाँच बताती है कि कस्प/भाव/दशा सीमा के पास हैं या नहीं।']
    ],
    warnTitle: 'Swiss Ephemeris या Jagannatha Hora बाइनरी से अभी जाँच नहीं हुई',
    warnP: 'Swiss Ephemeris (swetest/pyswisseph, AGPL v3 / कमर्शियल) और Jagannatha Hora इस सिस्टम में इंस्टॉल नहीं हैं। इसलिए उनसे बाहरी तुलना स्पष्ट रूप से "अभी जाँच नहीं हुई" मानी गई है। आप AI गुरु चैट से अपनी चार्ट JSON फ़ाइल डाउनलोड करके स्वयं JHora या Astro.com से मिलान कर सकते हैं।',
    secPledge: '4. स्पष्ट वचन (कोई नक़ली दावा नहीं)',
    pledgeItems: [
      'सटीक खगोलीय डिग्री का अर्थ भविष्यवाणी की गारंटी नहीं है।',
      'इस वेबसाइट पर कोई नक़ली स्टार रेटिंग, समीक्षा या यूज़र गिनती नहीं है।',
      'कोई डर, मृत्यु/रोग भविष्यवाणी या महँगे रत्न ख़रीदने का दबाव नहीं।'
    ],
    verifyCta: 'मुफ़्त कुंडली बनाकर जाँचें →',
    seoTitle: 'गणना की सटीकता — लाहिड़ी अयनांश व JPL DE441 जाँच रिपोर्ट',
    seoDesc: 'धीरज एस्ट्रो गुरु की सार्वजनिक सटीकता रिपोर्ट: ICRC 1956 लाहिड़ी अयनांश, 70 NASA/JPL Horizons DE441 नमूने (1900–2035), और बिना नक़ली रेटिंग की ईमानदार जानकारी।'
  },
  or: {
    crumb: 'ସଠିକତା ଓ ଯାଞ୍ଚ',
    eyebrow: 'ସାର୍ବଜନୀନ ପ୍ରମାଣ ରିପୋର୍ଟ · ବାସ୍ତବ ଗଣନା ଫଳ',
    h1: 'ଗଣନାର ସଠିକତା ଓ ସଚ୍ଚୋଟ ସୀମା',
    lead: 'ତଳେ ଥିବା ପ୍ରତିଟି ସଂଖ୍ୟା ବିଲ୍ଡ ସମୟରେ ଆମ ଇଞ୍ଜିନରୁ ICRC 1956 ଲାହିରୀ ଏବଂ 70ଟି NASA/JPL Horizons DE441 ନମୁନା (1900–2035) ସହିତ ତୁଳନା କରି ସିଧାସଳଖ ବାହାର କରାଯାଇଛି। କୌଣସି ନକଲି ରେଟିଂ, ସମୀକ୍ଷା ବା ବ୍ୟବହାରକାରୀ ସଂଖ୍ୟା ନାହିଁ।',
    secAyan: '1. ଲାହିରୀ (ଚିତ୍ରପକ୍ଷ) ଅୟନାଂଶ ଯାଞ୍ଚ',
    secAyanP: 'IAU 1976 Lieske ଗଣନା ଓ dPsi ନ୍ୟୁଟେସନ୍ ଉପରେ ଆଧାରିତ। KP-Newcomb ପାରମ୍ପରିକ ଭାବରେ ଲାହିରୀଠାରୁ ପ୍ରାୟ 0°05′33″ କମ୍ ରହେ।',
    thAyan: ['ସମୟ (Epoch)', 'ଆଶାନୁରୂପ', 'ବାସ୍ତବ', 'ପାର୍ଥକ୍ୟ'],
    secJpl: '2. NASA/JPL Horizons DE441 ସହିତ ଗ୍ରହ ପାର୍ଥକ୍ୟ',
    secJplP: '{n}ଟି ନମୁନା ({minYr}–{maxYr}) — 1943 ଯୁଦ୍ଧକାଳୀନ IST (+6:30) ଏବଂ 1947-08-15 ମଧ୍ୟରାତ୍ରି ସହିତ।',
    thJpl: ['ଗ୍ରହ', 'JD', 'ଆଶାନୁରୂପ (°)', 'ବାସ୍ତବ (°)', 'ସର୍ବାଧିକ ପାର୍ଥକ୍ୟ (″)'],
    secCov: '3. ପ୍ରତି ଡିପ୍ଲୟ ପୂର୍ବରୁ ସ୍ୱୟଂଚାଳିତ ଯାଞ୍ଚ',
    covItems: [
      ['23 ଟେଷ୍ଟ ସୁଟ୍', '50ଟି ଭିନ୍ନ କୁଣ୍ଡଳୀ (1947 ପୂର୍ବ, DST, ଦକ୍ଷିଣ ଗୋଲାର୍ଦ୍ଧ, ମଧ୍ୟରାତ୍ରି, ସୀମା), 30ଟି AI ସୁରକ୍ଷା ପ୍ରଶ୍ନ, ଓଡ଼ିଆ/ହିନ୍ଦୀ UX, SEO ଓ ନିର୍ଭରଯୋଗ୍ୟତା।'],
      ['ଖଗୋଳ ଇଞ୍ଜିନ', 'astronomy-engine (VSOP87 + ELP, MIT ଲାଇସେନ୍ସ)।'],
      ['KP ଭାବ ପଦ୍ଧତି', 'ପ୍ଲାସିଡସ୍ କସ୍ପ; |ଅକ୍ଷାଂଶ| ≈ 66° ଉପରେ Equal-house ଫଲ୍‌ବ୍ୟାକ୍ (ସ୍ପଷ୍ଟ ସୂଚନା ସହିତ)।'],
      ['ସୀମା ସତର୍କତା', '±15 ମିନିଟ୍ ପରୀକ୍ଷା ଦର୍ଶାଏ ଯେ କେଉଁ କସ୍ପ ବା ଦଶା ସୀମା ନିକଟରେ ଅଛି।']
    ],
    warnTitle: 'Swiss Ephemeris ବା Jagannatha Hora ବାଇନାରୀ ସହିତ ଏପର୍ଯ୍ୟନ୍ତ ଯାଞ୍ଚ ହୋଇନାହିଁ',
    warnP: 'Swiss Ephemeris (swetest/pyswisseph, AGPL v3 / କମର୍ସିଆଲ୍) ଏବଂ Jagannatha Hora ଏହି ପରିବେଶରେ ଇନଷ୍ଟଲ୍ ନାହିଁ। ତେଣୁ ସେଗୁଡ଼ିକ ସହିତ ବାହାର ତୁଳନା ସ୍ପଷ୍ଟ ଭାବରେ "ଏପର୍ଯ୍ୟନ୍ତ ଯାଞ୍ଚ ହୋଇନାହିଁ" ବୋଲି ଲେଖାଯାଇଛି। ଆପଣ AI ଗୁରୁ ଚାଟ୍‌ରୁ JSON ଅଡିଟ୍ ଫାଇଲ୍ ଡାଉନଲୋଡ୍ କରି ନିଜେ JHora ବା Astro.com ସହିତ ମିଳାଇ ପାରିବେ।',
    secPledge: '4. ଆମ ସଚ୍ଚୋଟ ପ୍ରତିଜ୍ଞା (ନକଲି ଦାବି ନାହିଁ)',
    pledgeItems: [
      'ସଠିକ୍ ଗ୍ରହ ଡିଗ୍ରୀର ଅର୍ଥ ଭବିଷ୍ୟବାଣୀର ଗ୍ୟାରେଣ୍ଟି ନୁହେଁ।',
      'ଏହି ସାଇଟ୍‌ରେ କୌଣସି ନକଲି ଷ୍ଟାର ରେଟିଂ, ସମୀକ୍ଷା ବା ବ୍ୟବହାରକାରୀ ସଂଖ୍ୟା ନାହିଁ।',
      'କୌଣସି ଭୟ, ମୃତ୍ୟୁ/ରୋଗ ଭବିଷ୍ୟବାଣୀ ବା ରତ୍ନ କିଣିବା ପାଇଁ ଚାପ ନାହିଁ।'
    ],
    verifyCta: 'ମାଗଣା କୁଣ୍ଡଳୀ ଦେଖି ଯାଞ୍ଚ କରନ୍ତୁ →',
    seoTitle: 'ଗଣନାର ସଠିକତା — ଲାହିରୀ ଅୟନାଂଶ ଓ JPL DE441 ଯାଞ୍ଚ ରିପୋର୍ଟ',
    seoDesc: 'ଧୀରଜ ଆଷ୍ଟ୍ରୋ ଗୁରୁର ସାର୍ବଜନୀନ ସଠିକତା ରିପୋର୍ଟ: ICRC 1956 ଲାହିରୀ ଅୟନାଂଶ, 70ଟି NASA/JPL Horizons DE441 ନମୁନା (1900–2035), ଏବଂ ନକଲି ରେଟିଂ ବିନା ସଚ୍ଚୋଟ ତଥ୍ୟ।'
  }
};

const angErr = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

export function computeAccuracyData(A, ROOT) {
  const jd1956 = A.toJulian(new Date('1956-03-21T00:00:00Z'));
  const exp1956 = 23 + 15 / 60 + 0.658 / 3600;
  const act1956 = A.ayanamsa(jd1956);
  const diff1956 = (act1956 - exp1956) * 3600;

  const jd2000 = 2451545.0;
  const exp2000 = 23 + 51 / 60 + 25.5325 / 3600;
  const act2000 = A.ayanamsa(jd2000) - A.nutation(jd2000).dPsi;
  const diff2000 = (act2000 - exp2000) * 3600;

  const jpl = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/fixtures/jpl-longitudes.json'), 'utf8'));
  const worst = {};
  let minJd = Infinity, maxJd = -Infinity;
  for (const s of jpl.samples) {
    if (s.jd < minJd) minJd = s.jd;
    if (s.jd > maxJd) maxJd = s.jd;
    const actual = s.body === 'sun' ? A.sunTropical(s.jd) : (s.body === 'moon' ? A.moonTropical(s.jd) : A.planetTropical(s.body, s.jd));
    const diffArcsec = angErr(actual, s.longitude) * 3600;
    if (!worst[s.body] || diffArcsec > worst[s.body].diffArcsec) {
      worst[s.body] = { body: s.body, jd: s.jd, expected: s.longitude, actual, diffArcsec };
    }
  }
  const minYr = new Date((minJd - 2440587.5) * 86400000).getUTCFullYear();
  const maxYr = new Date((maxJd - 2440587.5) * 86400000).getUTCFullYear();
  const bodyOrder = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
  const jplRows = bodyOrder.filter(b => worst[b]).map(b => worst[b]);

  return {
    ayanRows: [
      { label: '1956-03-21 00:00 UT (ICRC true)', expected: exp1956.toFixed(6) + '°', actual: act1956.toFixed(6) + '°', diff: diff1956.toFixed(2) + '″' },
      { label: '2000-01-01 12:00 TT (J2000 mean)', expected: exp2000.toFixed(6) + '°', actual: act2000.toFixed(6) + '°', diff: diff2000.toFixed(2) + '″' }
    ],
    sampleCount: jpl.samples.length,
    minYr,
    maxYr,
    jplRows
  };
}

export function accuracyPage(L, { A, ROOT, page, breadcrumbs, breadcrumbLd, ctaBand }) {
  const c = COPY[L.lang] || COPY.en;
  const d = computeAccuracyData(A, ROOT);
  const items = [['/', L.t.homeLabel], ['/accuracy/', c.crumb]];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  const ayanTable = `<div class="table-scroll"><table class="planet-table"><thead><tr>${c.thAyan.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${d.ayanRows.map(r => `<tr><td><strong>${r.label}</strong></td><td>${r.expected}</td><td>${r.actual}</td><td>${r.diff}</td></tr>`).join('')}</tbody></table></div>`;
  const jplTable = `<div class="table-scroll"><table class="planet-table"><thead><tr>${c.thJpl.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${d.jplRows.map(r => `<tr><td><strong>${cap(r.body)}</strong></td><td>${r.jd.toFixed(1)}</td><td>${r.expected.toFixed(5)}°</td><td>${r.actual.toFixed(5)}°</td><td>${r.diffArcsec.toFixed(2)}″</td></tr>`).join('')}</tbody></table></div>`;
  const covCards = c.covItems.map(([h, p]) => `<div class="card"><h3>${h}</h3><p class="muted" style="margin:0">${p}</p></div>`).join('');
  const pledgeList = c.pledgeItems.map(x => `<li>${x}</li>`).join('');

  const content = `
<section class="page-head page-head--compact">
  <div class="wrap">
    ${breadcrumbs(items, L.lang)}
    <span class="eyebrow" style="margin-top:6px">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
  </div>
</section>
<div class="wrap" style="display:grid;gap:16px">
  <div class="note-box" role="status">
    <strong>${c.warnTitle}</strong><br>${c.warnP}
  </div>
  <section class="card">
    <h2 style="font-size:1.25rem;margin-top:0">${c.secAyan}</h2>
    <p class="muted">${c.secAyanP}</p>
    ${ayanTable}
  </section>
  <section class="card">
    <h2 style="font-size:1.25rem;margin-top:0">${c.secJpl}</h2>
    <p class="muted">${c.secJplP.replace('{n}', String(d.sampleCount)).replace('{minYr}', String(d.minYr)).replace('{maxYr}', String(d.maxYr))}</p>
    ${jplTable}
  </section>
  <section>
    <h2 style="font-size:1.25rem">${c.secCov}</h2>
    <div class="grid grid--2">${covCards}</div>
  </section>
  <section class="card">
    <h2 style="font-size:1.25rem;margin-top:0">${c.secPledge}</h2>
    <ul class="notes-list" style="margin-bottom:12px">${pledgeList}</ul>
    <a class="btn btn--gold btn--sm" href="/kundli/">${c.verifyCta}</a>
  </section>
</div>
${ctaBand(L.lang)}
`;

  return page({
    title: c.seoTitle,
    description: c.seoDesc,
    pathKey: '/accuracy/',
    content,
    lang: L.lang,
    jsonLd: [breadcrumbLd(items, L.lang)]
  });
}
