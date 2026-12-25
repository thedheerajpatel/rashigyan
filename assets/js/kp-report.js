(function (root, factory) {
  var report = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = report;
  if (root && root.document) root.KpReport = report;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';

  var COPY = {
    hi: { button: 'कुंडली रिपोर्ट / PDF', print: 'प्रिंट / PDF सेव करें', download: 'ऑफ़लाइन रिपोर्ट डाउनलोड', close: 'वापस जाएँ', note: 'रिपोर्ट अंग्रेज़ी में है ताकि दूसरी कुंडली से तुलना आसान हो। प्रिंट में “Save as PDF” चुनें। प्रिंट न चले तो ऑफ़लाइन रिपोर्ट ब्राउज़र में खोलें और Print करें। जन्म विवरण निजी रखें।', error: 'रिपोर्ट नहीं खुली। पहले कुंडली दोबारा बनाएँ।', unavailable: 'प्रिंट उपलब्ध नहीं है। ऑफ़लाइन रिपोर्ट डाउनलोड करके सामान्य ब्राउज़र में खोलें और Print / Save as PDF चुनें।' },
    en: { button: 'Kundli report / PDF', print: 'Print / Save as PDF', download: 'Download offline report', close: 'Back to chart', note: 'The report uses English labels for cross-provider comparison. Choose “Save as PDF” in Print. If printing is unavailable, open the offline report in a browser and print it. Keep birth details private.', error: 'Could not open the report. Rebuild the chart first.', unavailable: 'Printing is unavailable. Download the offline report, open it in a regular browser and choose Print / Save as PDF.' },
    hg: { button: 'Kundli report / PDF', print: 'Print / PDF save karo', download: 'Offline report download', close: 'Chart par wapas', note: 'Comparison ke liye report English mein hai. Print mein “Save as PDF” chunein. Print na chale toh offline report browser mein kholkar print karein. Birth details private rakhein.', error: 'Report nahi khuli. Pehle chart dobara banayein.', unavailable: 'Print available nahi. Offline report download karke regular browser mein kholein aur Print / Save as PDF chunein.' },
    or: { button: 'କୁଣ୍ଡଳୀ ରିପୋର୍ଟ / PDF', print: 'ପ୍ରିଣ୍ଟ / PDF ସେଭ୍', download: 'ଅଫଲାଇନ୍ ରିପୋର୍ଟ ଡାଉନଲୋଡ୍', close: 'କୁଣ୍ଡଳୀକୁ ଫେରନ୍ତୁ', note: 'ତୁଳନା ପାଇଁ ରିପୋର୍ଟ ଇଂରାଜୀରେ ଅଛି। Print ରେ “Save as PDF” ବାଛନ୍ତୁ। ପ୍ରିଣ୍ଟ ନହେଲେ ଅଫଲାଇନ୍ ରିପୋର୍ଟ ବ୍ରାଉଜରରେ ଖୋଲନ୍ତୁ। ଜନ୍ମତଥ୍ୟ ବ୍ୟକ୍ତିଗତ ରଖନ୍ତୁ।', error: 'ରିପୋର୍ଟ ଖୋଲିଲା ନାହିଁ। କୁଣ୍ଡଳୀ ପୁଣି ତିଆରି କରନ୍ତୁ।', unavailable: 'ପ୍ରିଣ୍ଟ ଉପଲବ୍ଧ ନାହିଁ। ଅଫଲାଇନ୍ ରିପୋର୍ଟ ଡାଉନଲୋଡ୍ କରି ବ୍ରାଉଜରରେ Print / Save as PDF ବାଛନ୍ତୁ।' },
    mr: { button: 'कुंडली अहवाल / PDF', print: 'प्रिंट / PDF जतन करा', download: 'ऑफलाइन अहवाल डाउनलोड', close: 'कुंडलीकडे परत', note: 'तुलनेसाठी अहवाल इंग्रजीत आहे. Print मध्ये “Save as PDF” निवडा. प्रिंट न झाल्यास ऑफलाइन अहवाल ब्राउझरमध्ये उघडा. जन्ममाहिती खाजगी ठेवा.', error: 'अहवाल उघडला नाही. कुंडली पुन्हा तयार करा.', unavailable: 'प्रिंट उपलब्ध नाही. ऑफलाइन अहवाल डाउनलोड करून ब्राउझरमध्ये Print / Save as PDF निवडा.' },
    gu: { button: 'કુંડળી રિપોર્ટ / PDF', print: 'પ્રિન્ટ / PDF સાચવો', download: 'ઓફલાઇન રિપોર્ટ ડાઉનલોડ', close: 'કુંડળી પર પાછા', note: 'સરખામણી માટે રિપોર્ટ અંગ્રેજીમાં છે. Print માં “Save as PDF” પસંદ કરો. પ્રિન્ટ ન થાય તો ઓફલાઇન રિપોર્ટ બ્રાઉઝરમાં ખોલો. જન્મ વિગતો ખાનગી રાખો.', error: 'રિપોર્ટ ખૂલ્યો નથી. કુંડળી ફરી બનાવો.', unavailable: 'પ્રિન્ટ ઉપલબ્ધ નથી. ઓફલાઇન રિપોર્ટ ડાઉનલોડ કરીને બ્રાઉઝરમાં Print / Save as PDF પસંદ કરો.' },
    bn: { button: 'কুণ্ডলী রিপোর্ট / PDF', print: 'প্রিন্ট / PDF সংরক্ষণ', download: 'অফলাইন রিপোর্ট ডাউনলোড', close: 'কুণ্ডলীতে ফিরুন', note: 'তুলনার জন্য রিপোর্ট ইংরেজিতে। Print-এ “Save as PDF” বেছে নিন। প্রিন্ট না হলে অফলাইন রিপোর্ট ব্রাউজারে খুলুন। জন্মতথ্য ব্যক্তিগত রাখুন।', error: 'রিপোর্ট খোলেনি। কুণ্ডলী আবার তৈরি করুন।', unavailable: 'প্রিন্ট উপলব্ধ নয়। অফলাইন রিপোর্ট ডাউনলোড করে ব্রাউজারে Print / Save as PDF বেছে নিন।' }
  };
  var SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  var STYLE = '.kp-report{font:14px/1.55 system-ui,sans-serif;color:#182138;background:#fff;max-width:1000px;margin:auto;padding:28px;overflow-wrap:anywhere}.kp-report *{box-sizing:border-box}.kp-report .report-masthead{display:flex;align-items:center;gap:14px;background:linear-gradient(135deg,#12203a,#2d1463);color:#fff;padding:18px 22px;border-radius:10px;margin-bottom:18px;border-bottom:4px solid #d4a13e}.kp-report .report-emblem{width:46px;height:46px;flex:0 0 auto;border-radius:12px;background:#0b0d2a;border:2px solid #eab64a;color:#eab64a;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700}.kp-report .report-masthead h1{font-size:24px;line-height:1.18;margin:2px 0;color:#fff}.kp-report .report-masthead p{margin:0;color:#f5e6c8}.kp-report .report-masthead .report-brand{color:#fcd34d;font-weight:700;letter-spacing:.1em;font-size:11px;margin:0}.kp-report .report-footer{margin-top:26px;padding-top:12px;border-top:2px solid #d4a13e;font-size:11.5px;color:#43516a;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px}.kp-report h1{font-size:28px;line-height:1.2}.kp-report h2{font-size:20px;margin:24px 0 10px}.kp-report h3{font-size:16px}.kp-report p{margin:8px 0}.kp-report .report-brand{color:#704418;font-weight:700;letter-spacing:.06em}.kp-report .report-notice{border-left:4px solid #a56828;background:#fff8e9;padding:10px 14px}.kp-report .report-scroll{overflow-x:auto}.kp-report table{width:100%;border-collapse:collapse;margin:10px 0 18px;font-size:12px}.kp-report th,.kp-report td{border:1px solid #cbd1db;padding:7px;text-align:left;vertical-align:top;white-space:normal}.kp-report th{background:#f1f3f8;color:#182138}.kp-report .report-charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}.kp-report svg{width:100%;height:auto;max-height:350px}.kp-report .report-caption{font-size:12px;color:#43516a}.kp-report .report-section{margin:24px 0}.kp-report .report-time{font-variant-numeric:tabular-nums}.kp-report-dialog{width:100vw;max-width:1100px;height:94dvh;max-height:96vh;border:1px solid #b4bdca;padding:0;background:white;color:#182138;overflow:auto}.kp-report-dialog::backdrop{background:#10182dbb}.kp-report-dialog:not([open]){display:none}.kp-report-dialog.report-fallback{display:block;position:fixed;inset:2vh 0;margin:auto;z-index:2147483646}.report-controls{position:sticky;top:0;z-index:1;background:#fff8e9;border-bottom:1px solid #cbd1db;padding:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}.report-controls button{font:600 14px system-ui;cursor:pointer;border:1px solid #6c7290;border-radius:6px;padding:10px 14px;background:white;color:#182138;min-height:44px}.report-controls p{flex-basis:100%;margin:0;font:13px/1.5 system-ui}.report-controls [role=status]{color:#9c2532}@media(max-width:600px){.kp-report{padding:14px}.kp-report .report-charts{grid-template-columns:1fr}.kp-report table{min-width:640px}}@media print{@page{size:A4;margin:14mm 10mm}body.kp-report-print{margin:0!important;padding:0!important;background:white!important}body.kp-report-print> :not(#kp-report-dialog){display:none!important}body.kp-report-print #kp-report-dialog{display:block!important;position:static!important;inset:auto!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;overflow:visible!important;border:0!important;margin:0!important;padding:0!important}.report-controls{display:none!important}.kp-report{max-width:none;padding:0;font-size:10pt;overflow:visible}.kp-report h1{font-size:21pt}.kp-report h2{font-size:15pt;break-after:avoid}.kp-report h3{break-after:avoid}.kp-report .report-section{break-before:page;margin-top:0}.kp-report .report-section:first-of-type{break-before:auto}.kp-report .report-scroll{overflow:visible}.kp-report table{min-width:0;width:100%;font-size:7.5pt;table-layout:fixed}.kp-report th,.kp-report td{padding:4px;overflow-wrap:anywhere}.kp-report thead{display:table-header-group}.kp-report tr{break-inside:avoid}.kp-report .report-charts{grid-template-columns:repeat(2,minmax(0,1fr))}.kp-report figure{break-inside:avoid;margin:8px}.kp-report-dialog::backdrop{display:none}}';

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }
  function cap(value) { return value ? value.charAt(0).toUpperCase() + value.slice(1) : '—'; }
  function fixed(value) { return typeof value === 'number' && isFinite(value) ? value.toFixed(8) : '—'; }
  function ist(milliseconds) { return new Date(milliseconds + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST'; }
  function table(headings, rows) {
    return '<div class="report-scroll"><table><thead><tr>' + headings.map(function (heading) { return '<th scope="col">' + esc(heading) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (row) {
      return '<tr>' + row.map(function (cell) { return '<td>' + esc(Array.isArray(cell) ? cell.join(', ') : cell) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody></table></div>';
  }
  function section(title, content) { return '<section class="report-section"><h2>' + esc(title) + '</h2>' + content + '</section>'; }
  function periodRow(period, parent) {
    return [parent ? cap(parent) + ' / ' + cap(period.lord) : cap(period.lord), ist(period.startMs), ist(period.endMs)];
  }

  function buildModel(source, engine) {
    if (!source || !source.chart || !source.result || !source.dasha || !engine) throw new Error('Load a chart first');
    var snapshot = JSON.parse(JSON.stringify(source));
    var chart = snapshot.chart;
    var birthMs = Date.parse(chart.dataQuality.utc);
    var referenceMs = snapshot.referenceUtcMs;
    var moon = snapshot.result.planets.filter(function (planet) { return planet.key === 'moon'; })[0];
    if (!isFinite(birthMs) || typeof referenceMs !== 'number' || !isFinite(referenceMs) || !moon || typeof moon.lon !== 'number' || !isFinite(moon.lon)) throw new Error('Invalid chart provenance');
    var fullPeriods = [];
    if (!chart.timeUnknown) {
      snapshot.dasha.mahas.forEach(function (maha) {
        var midpoint = maha.startMs + (maha.endMs - maha.startMs) / 2;
        var periods = engine.kpDasha(moon.lon, birthMs, midpoint);
        if (periods.currentMaha.lord !== maha.lord || Math.abs(periods.currentMaha.endMs - maha.endMs) > 1) throw new Error('Inconsistent dasha periods');
        fullPeriods.push({ maha: maha, bhuktis: periods.bhuktis });
      });
    }
    return { schema: 'dheeraj-kp-report-v1', generatedUtc: new Date().toISOString(), chart: chart, result: snapshot.result, dasha: snapshot.dasha, referenceUtc: new Date(referenceMs).toISOString(), periods: fullPeriods };
  }

  function render(model, extra) {
    var chart = model.chart, result = model.result, dasha = model.dasha;
    var quality = chart.dataQuality, settings = chart.settings;
    var unknown = !!chart.timeUnknown;
    var warnings = ['Private birth details: store and share only with consent. This report is generated locally; no AI chat, API key or conversation is included.',
      'Client-computed calculation report, not independent verification or proof of predictive accuracy. This is not a full clone of another provider\'s report.'];
    if (unknown) warnings.push('BIRTH TIME UNKNOWN: noon reference only. Do not verify exact cusps, houses, ruling planets, divisional ascendants or dasha dates from this report; these sections are withheld. Even Moon/sign positions may change during the day.');
    if (quality.houseFallback) warnings.push('POLAR FALLBACK: equal houses were used instead of Placidus. Compare the actual house method, not just the label KP.');
    if (chart.mode === 'horary') warnings.push('HORARY CHART: these are cast-time planets and numbered horary cusps, not a natal birth chart. Ruling Planets use the supplied cast time/location, not the numbered ascendant.');
    var brandMark = '<span class="report-emblem" aria-hidden="true">☉</span>';
    var header = '<header class="report-masthead">' + brandMark + '<div><p class="report-brand">DHEERAJ ASTRO GURU · dheerajastroguru.pages.dev</p><h1>KP Kundli — Verification Report</h1><p><strong>' + esc(chart.meta.name || (chart.mode === 'horary' ? 'Horary chart' : 'Birth chart')) + '</strong> · Schema ' + esc(model.schema) + ' · Generated UTC: ' + esc(model.generatedUtc) + '</p></div></header>';
    var body = '<div class="report-notice">' + warnings.map(function (warning) { return '<p>' + esc(warning) + '</p>'; }).join('') + '</div>';
    body += section('1. Birth / cast details & calculation settings', table(['Field', 'Recorded value'], [
      ['Chart mode', chart.mode], ['Horary number', chart.horary ? chart.horary.number : 'Not applicable'], ['Name', chart.meta.name || 'Not supplied'], ['Local date / time', chart.meta.date + ' ' + chart.meta.time],
      ['Place', chart.meta.city], ['Timezone / offset hours', quality.timezone + ' / ' + quality.tzOffset], ['Latitude / longitude', quality.lat + ' / ' + quality.lon],
      [unknown ? 'Noon reference UTC' : 'Birth / cast UTC', quality.utc], ['Time quality', quality.timeAccuracy],
      ['Julian day', fixed(chart.meta.julianDay)], ['Ephemeris', chart.meta.ephemeris], ['Ayanamsa mode', settings.ayanamsaMode],
      ['Ayanamsa degrees', fixed(chart.meta.ayanamsaDegrees)], ['Rahu / Ketu mode', settings.nodeMode], ['House system actually used', chart.meta.houseSystem],
      ['Dasha year days / display timezone', dasha.yearLengthDays + ' / ' + dasha.displayTimezone], ['Dasha reference UTC', model.referenceUtc], ['Calculation revision', settings.calculationRevision]
    ]));
    if (!unknown && extra && extra.northChartSvg) {
      var charts = [['kp', 'KP bhava chart'], ['lagna', 'D1 — Rashi / Lagna'], ['chandra', 'Chandra chart']].map(function (entry) {
        var svg = extra.northChartSvg(result, 'en', entry[0]).replace(/kpBg/g, 'reportBg-' + entry[0]);
        return '<figure><figcaption>' + esc(entry[1]) + '</figcaption>' + svg + '</figure>';
      }).join('');
      body += section('2. Kundli charts', '<p>House numbers and sign numbers are different. Compare KP bhava placements against KP bhava, and whole-sign D1 against D1.</p><div class="report-charts">' + charts + '</div>');
    }
    body += section('3. Planetary positions — sign, star, sub & sub-sub', '<p class="report-caption">Absolute sidereal longitude: degrees from 0° Aries, shown to 8 decimals for reproducibility, not a claim of that physical precision. Displayed DMS truncates seconds. R = retrograde.</p>' + table(['Planet', 'Sign', 'DMS in sign', 'Longitude °', 'Sign lord', 'Star lord', 'Sub lord', 'Sub-sub lord', 'KP house / R'], chart.planets.map(function (planet) {
      return [planet.planet, planet.sign, planet.deg, fixed(planet.longitudeDegrees), planet.signLord, planet.starLord, planet.subLord, planet.subSubLord, (unknown ? 'Uncertain' : planet.house) + (planet.retrograde ? ' / R' : '')];
    })));
    if (!unknown) {
      body += section('4. Bhava cusps — 12-house comparison', table(['Cusp', 'Sign', 'DMS in sign', 'Longitude °', 'Sign lord', 'Star lord', 'Sub lord', 'Sub-sub lord'], chart.cusps.map(function (cusp) {
        return [cusp.house, cusp.sign, cusp.deg, fixed(cusp.longitudeDegrees), cusp.signLord, cusp.starLord, cusp.subLord, cusp.subSubLord];
      })));
      body += section('5. Ruling Planets & house significators', '<h3>Ruling Planets at the supplied birth / cast time</h3>' + table(['Role', 'Planet'], Object.keys(chart.rulingPlanets.roles).map(function (role) { return [role, chart.rulingPlanets.roles[role]]; })) + '<h3>House significators (A–D)</h3>' + table(['House', 'House lord', 'A: stars of occupants', 'B: occupants', 'C: star of lord', 'D: house lord'], chart.significators.map(function (item) {
        return [item.house, item.houseLord, item.levelA_starLordsOfOccupants, item.levelB_occupants, item.levelC_starLordOfHouseLord, item.levelD_houseLord];
      })));
      body += section('6. D9 & D10 positions', '<p>Primary divisional charts D9 (Navamsa — relationships/dharma) and D10 (Dashamsa — career/status) appear below; additional Shodashvarga divisions (D2–D60) appear in Section 11 when ProEngine is loaded.</p>' + ['d9', 'd10'].map(function (key) {
        var division = result[key];
        return division ? '<h3>' + key.toUpperCase() + ' — ascendant: ' + esc(SIGNS[division.ascSign]) + '</h3>' + table(['Planet', 'Sign', 'Sign lord', 'House'], division.planets.map(function (planet) { return [cap(planet.key), SIGNS[planet.sign], cap(planet.signLord), planet.house]; })) : '';
      }).join(''));
      body += section('7. Active five-level Vimshottari dasha', '<p>Reference: ' + esc(model.referenceUtc) + '. Year = ' + esc(dasha.yearLengthDays) + ' days. Start inclusive; end exclusive. First periods may be clipped at birth. Dates below include seconds; the UTC columns remove timezone ambiguity.</p><p>Birth star lord: ' + esc(cap(dasha.birthStarLord)) + '; remaining balance: ' + esc(dasha.balanceYears.toFixed(8)) + ' years.</p>' + table(['Level', 'Lord', 'Start IST', 'End IST', 'Start UTC', 'End UTC'], ['currentMaha', 'currentBhukti', 'currentAntara', 'currentSookshma', 'currentPrana'].map(function (key) {
        var period = dasha[key];
        return period ? [key.replace('current', ''), cap(period.lord), ist(period.startMs), ist(period.endMs), new Date(period.startMs).toISOString(), new Date(period.endMs).toISOString()] : [key, 'Unavailable', '', '', '', ''];
      })));
      body += section('8. Mahadasha & Bhukti timeline', '<p>First nine Mahadashas from birth, with every retained Bhukti. These fixed periods can be compared even when reports were generated on different dates. All dates in these tables are IST; the first period starts at birth.</p>' + model.periods.map(function (group) {
        return '<h3>' + esc(cap(group.maha.lord)) + ': ' + esc(ist(group.maha.startMs)) + ' → ' + esc(ist(group.maha.endMs)) + '</h3>' + table(['Mahadasha / Bhukti', 'Start IST (inclusive)', 'End IST (exclusive)'], group.bhuktis.map(function (period) { return periodRow(period, group.maha.lord); }));
      }).join(''));
      body += section('9. Detailed periods under active parents', '<p>Antara rows belong to the active Bhukti; Sookshma rows to the active Antara; Prana rows to the active Sookshma. Reference UTC: ' + esc(model.referenceUtc) + '.</p>' + [['Antara', 'antaras'], ['Sookshma', 'sookshmas'], ['Prana', 'pranas']].map(function (entry) {
        return '<h3>' + entry[0] + '</h3>' + table(['Lord', 'Start IST (inclusive)', 'End IST (exclusive)'], (dasha[entry[1]] || []).map(function (period) { return periodRow(period); }));
      }).join(''));
    }
    if (!unknown && root.ProEngine) {
      var PE = root.ProEngine;
      var vargas = PE.computeVargas ? PE.computeVargas(result) : null;
      if (vargas && vargas.charts) {
        var vRows = ['D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D24', 'D30', 'D60'].map(function (id) {
          var vc = vargas.charts[id];
          if (!vc) return null;
          return [id + ' (' + vc.title.replace(/^D\d+\s+/, '') + ')', vc.ascSignName, vc.planets.map(function (p) { return cap(p.key).slice(0, 2) + ':' + p.signName.slice(0, 2); }).join(' ')];
        }).filter(Boolean);
        var vimRows = Object.keys(vargas.vimshopaka || {}).map(function (k) { return [cap(k), String(vargas.vimshopaka[k]) + ' / 20']; });
        body += section('11. Shodashvarga (D2–D60) & Shadvarga Vimshopaka', '<p>Vargottama (same sign in D1 & D9): <strong>' + esc((vargas.vargottama || []).join(', ') || 'None') + '</strong>.</p>' + table(['Varga', 'Asc', 'Planet signs'], vRows) + table(['Planet', 'Shadvarga Vimshopaka'], vimRows));
      }
      var sbInput = { year: Number((chart.meta.date || '2000-01-01').slice(0, 4)), month: Number((chart.meta.date || '2000-01-01').slice(5, 7)), day: Number((chart.meta.date || '2000-01-01').slice(8, 10)), hour: Number((chart.meta.time || '12:00').slice(0, 2)), minute: Number((chart.meta.time || '12:00').slice(3, 5)), second: Number((chart.meta.time || '00:00:00').slice(6, 8)) || 0, lat: quality.lat, lon: quality.lon, tzOffset: quality.tzOffset };
      var sb = PE.computeShadbala ? PE.computeShadbala(result, sbInput, root.Jyotish) : null;
      if (sb && sb.rows) {
        body += section('12. Classical Shadbala (BPHS approximation)', '<p>Strongest: <strong>' + esc(cap(sb.strongest)) + '</strong> · Weakest: <strong>' + esc(cap(sb.weakest)) + '</strong>. ' + esc(sb.note) + '</p>' + table(['Planet', 'Sthana', 'Dig', 'Kala', 'Chesta', 'Naisargika', 'Drik', 'Rupas / Req', '% (Rank)'], sb.rows.map(function (r) {
          return [cap(r.planet), r.sthana, r.dig, r.kala, r.chesta, r.naisargika, r.drik, r.rupas + ' / ' + r.requiredRupas, r.pctOfRequired + '% (#' + r.rank + ')'];
        })));
      }
      var am = PE.computeAspectMatrix ? PE.computeAspectMatrix(result) : null;
      if (am && am.tightHits && am.tightHits.length) {
        body += section('13. KP major aspects (tight hits)', table(['Point A', 'Point B', 'Aspect', 'Angle', 'Orb °'], am.tightHits.map(function (h) {
          return [h.a, h.b, h.name, h.angle + '°', h.orb];
        })));
      }
      if (chart.mode === 'birth' && root.Jyotish && PE.computeTajikaVarshaphal) {
        var vInput = { year: sbInput.year, month: sbInput.month, day: sbInput.day, hour: sbInput.hour, minute: sbInput.minute, second: Number((chart.meta.time || '00:00:00').slice(6, 8)) || 0, tzOffset: quality.tzOffset, lat: quality.lat, lon: quality.lon };
        var rBirthMs = Date.parse(quality.utc);
        var rRefMs = Date.parse(model.referenceUtc);
        var vr = (isFinite(rBirthMs) && isFinite(rRefMs)) ? PE.computeTajikaVarshaphal(result, rBirthMs, rRefMs, vInput, settings, root.Jyotish) : null;
        if (vr) {
          body += section('14. Tajika Varshaphal (Exact Solar Return)', table(['Metric', 'Value'], [
            ['Running Year / Age', 'Year ' + vr.runningYear + ' (Age ' + vr.age + ')'],
            ['Solar Return Local', vr.solarReturnLocal + ' (UTC ' + vr.solarReturnUtc + ')'],
            ['Varsha Ascendant', vr.varshaAsc],
            ['Muntha', vr.munthaSign + ' (H' + vr.munthaHouse + ')'],
            ['Varshesha (Year Lord)', cap(vr.varshesha)],
            ['Panchadhikari', 'Muntha ' + cap(vr.panchadhikari.munthaLord) + ', Varsha ' + cap(vr.panchadhikari.varshaLord) + ', Janma ' + cap(vr.panchadhikari.janmaLord) + ', Tri-Rashi ' + cap(vr.panchadhikari.triRashiPati) + ', Dina/Ratri ' + cap(vr.panchadhikari.dinaRatriPati)]
          ]) + '<h3>Key Tajika Sahams</h3>' + table(['Saham', 'Sign', 'DMS', 'Varsha House'], vr.sahams.map(function (s) {
            return [s.name, s.sign, s.dms, 'H' + s.house];
          })) + '<h3>Mudda Dasha</h3>' + table(['Lord', 'Days', 'Start', 'End'], vr.muddaDasha.map(function (m) {
            return [cap(m.lord) + (m.active ? ' (Active)' : ''), m.days, m.start, m.end];
          })));
        }
      }
    }
    body += section('10. How to compare with another PDF', '<ol><li>Match birth date, time including seconds, latitude/longitude and UTC first. A city name alone is not sufficient.</li><li>Match ephemeris/frame, ayanamsa, mean/true nodes and actual house system. Compare matching chart types.</li><li>Compare each planet and all 12 cusps: sign, DMS, star lord, sub lord and sub-sub lord. Near boundaries, compare the raw longitude and birth-time sensitivity, not just a rounded label.</li><li>Match dasha-year convention and display timezone. This site uses 365.2425-day years. The previously inspected Vaani public UI stated 365.25 days; verify the convention used in your actual report. A date difference is not automatically a calculation bug.</li><li>Compare fixed timeline boundaries before comparing the currently active dasha; active periods depend on the report reference date.</li><li>Matching calculations does not validate future predictions. Unknown birth time and fallback warnings must remain attached to any comparison.</li></ol><p class="report-caption">Text and vector charts are generated from this chart snapshot. No uploaded reference PDF or third-party report template is embedded. No automated match percentage is claimed.</p>');
    body += section('15. Guidance boundaries & free-first habits', '<ul><li><strong>No guaranteed outcomes &amp; zero fear:</strong> Astrology offers reflective perspectives, never absolute guarantees. This report intentionally avoids fear-based labels, lifespan predictions, or disease claims.</li><li><strong>Professional boundaries:</strong> Nothing here is medical, legal, financial, or investment advice. Consult licensed professionals for health, legal, or money decisions.</li><li><strong>Free-first remedies:</strong> Prioritise zero-cost daily habits (consistent sleep, morning sunlight, hydration, gratitude, calm breathwork, and kindness/service). Any traditional mantra, charity, or gemstone mention is strictly optional — there is zero pressure to buy anything.</li></ul>');
    var footer = '<footer class="report-footer"><span><strong>Dheeraj Astro Guru</strong> · dheerajastroguru.pages.dev</span><span>Generated locally in browser · Guidance only · Not medical, legal or investment advice</span></footer>';
    return '<article class="kp-report" lang="en">' + header + body + footer + '</article>';
  }

  function documentHtml(model, extra) {
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>Dheeraj Astro Guru - KP verification report</title><style>' + STYLE + '</style></head><body><p class="report-controls">Private offline report. In your browser choose Print → Save as PDF. Use A4 paper; disable browser headers/footers if desired.</p>' + render(model, extra) + '</body></html>';
  }

  function open(source, language) {
    var copy = COPY[language] || COPY.en;
    var model = buildModel(source, root.Jyotish);
    var extra = root.KpExtra;
    var doc = root.document;
    var previousFocus = doc.activeElement;
    var dialog = doc.createElement('dialog');
    dialog.id = 'kp-report-dialog';
    dialog.className = 'kp-report-dialog';
    dialog.setAttribute('aria-label', copy.button);
    dialog.setAttribute('lang', language === 'hg' ? 'hi-Latn' : language);
    dialog.innerHTML = '<style>' + STYLE + '</style><div class="report-controls"><button type="button" data-report-print>' + esc(copy.print) + '</button><button type="button" data-report-download>' + esc(copy.download) + '</button><button type="button" data-report-close>' + esc(copy.close) + '</button><p>' + esc(copy.note) + '</p><p role="status" data-report-status hidden></p></div>' + render(model, extra);
    var status = dialog.querySelector('[data-report-status]');
    var closed = false;
    function close() {
      if (closed) return;
      closed = true;
      doc.body.classList.remove('kp-report-print');
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
      dialog.remove();
      if (previousFocus && previousFocus.focus) previousFocus.focus();
    }
    dialog.querySelector('[data-report-close]').addEventListener('click', close);
    dialog.addEventListener('cancel', function (event) { event.preventDefault(); close(); });
    dialog.addEventListener('close', close);
    dialog.addEventListener('keydown', function (event) {
      if (typeof dialog.showModal === 'function') return;
      if (event.key === 'Escape') { event.preventDefault(); close(); }
      if (event.key === 'Tab') {
        var first = dialog.querySelector('[data-report-print]');
        var last = dialog.querySelector('[data-report-close]');
        if (event.shiftKey && doc.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
    dialog.querySelector('[data-report-print]').addEventListener('click', function () {
      try {
        if (typeof root.print !== 'function') throw new Error('Print unavailable');
        root.print();
      } catch (error) { status.textContent = copy.unavailable; status.hidden = false; }
    });
    dialog.querySelector('[data-report-download]').addEventListener('click', function () {
      var objectUrl = null, anchor = null;
      try {
        objectUrl = root.URL.createObjectURL(new root.Blob([documentHtml(model, extra)], { type: 'text/html;charset=utf-8' }));
        anchor = doc.createElement('a');
        anchor.download = 'dheeraj-kp-verification-report.html';
        anchor.href = objectUrl;
        anchor.hidden = true;
        doc.body.appendChild(anchor);
        anchor.click();
      } catch (error) { status.textContent = copy.unavailable; status.hidden = false; }
      finally {
        if (anchor) anchor.remove();
        if (objectUrl) root.setTimeout(function () { root.URL.revokeObjectURL(objectUrl); }, 1000);
      }
    });
    try {
      doc.body.appendChild(dialog);
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else { dialog.setAttribute('open', ''); dialog.classList.add('report-fallback'); }
      doc.body.classList.add('kp-report-print');
      dialog.querySelector('[data-report-print]').focus();
    } catch (error) { close(); throw error; }
    return { close: close };
  }

  return { copy: COPY, buildModel: buildModel, render: render, documentHtml: documentHtml, styles: STYLE, open: open };
});
