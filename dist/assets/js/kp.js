// KP ज्योतिष: जन्म विवरण → KP अयनांश, ग्रह-नक्षत्र-उप स्वामी, प्लैसिडस भाव, RP, भाव-सूचक और होररी 249
(function () {
  'use strict';
  var J = window.Jyotish, U = window.ToolsUI;
  var form = document.getElementById('kp-form');
  if (!J || !U || !form) return;
  var I = U.I, K = U.K, S = I.kp || {};
  var nameEl = document.getElementById('kp-name');
  var dateEl = document.getElementById('kp-date');
  var timeEl = document.getElementById('kp-time');
  var cityEl = document.getElementById('kp-city');
  var result = document.getElementById('kp-result');
  var summaryEl = document.getElementById('kp-summary');
  var planetsEl = document.getElementById('kp-planets');
  var cuspsEl = document.getElementById('kp-cusps');
  var cuspNoteEl = document.getElementById('kp-cusp-note');
  var rpChipsEl = document.getElementById('kp-rp-chips');
  var rpRolesEl = document.getElementById('kp-rp-roles');
  var houseSel = document.getElementById('kp-house');
  var sigEl = document.getElementById('kp-sig');
  var shareBtn = document.getElementById('kp-share');
  var copiedEl = document.getElementById('kp-copied');
  var askAiEl = document.getElementById('kp-ask-ai');
  var chartSvgEl = document.getElementById('kp-chart-svg');
  var dashaEl = document.getElementById('kp-dasha');
  var transitEl = document.getElementById('kp-transit');
  var msEl = document.getElementById('kp-multi-system');
  var savedEl = document.getElementById('kp-saved');
  var liveSkyEl = document.getElementById('kp-live-sky');
  var hForm = document.getElementById('kph-form');
  var hNumEl = document.getElementById('kph-num');
  var hResult = document.getElementById('kph-result');
  var chart = null;
  var E = window.KpExtra;

  function lordName(key) {
    if (!key) return '—';
    var cap = key.charAt(0).toUpperCase() + key.slice(1);
    return (I.vals && I.vals.lord && I.vals.lord[cap]) || cap;
  }
  function rashiName(idx) { return (K.rashis && K.rashis[idx]) || String(idx + 1); }
  function nakName(idx) { return (K.nakshatras && K.nakshatras[idx]) || String(idx + 1); }

  function dms(lon, inSign, endBoundary) {
    var d = ((lon % 360) + 360) % 360;
    if (inSign) {
      d = d % 30;
      if (endBoundary && lon > 0 && d < 1e-9) d = 30;
    }
    var total = Math.floor(d * 3600 + 1e-7);
    var deg = Math.floor(total / 3600);
    var min = Math.floor((total - deg * 3600) / 60);
    var sec = total - deg * 3600 - min * 60;
    return deg + '° ' + U.pad(min) + '′ ' + U.pad(sec) + '″';
  }

  function chip(label, value, gold) {
    return '<span class="chip' + (gold ? ' chip--gold' : '') + '"><strong>' + label + ':</strong> ' + value + '</span>';
  }

  function params() {
    var p = {};
    if (nameEl && nameEl.value.trim()) p.name = nameEl.value.trim();
    if (dateEl && dateEl.value) p.dob = dateEl.value;
    if (timeEl && timeEl.value) p.bt = timeEl.value;
    if (cityEl && cityEl.value.trim()) p.city = cityEl.value.trim();
    var h = hNumEl ? Math.floor(Number(hNumEl.value)) : 0;
    if (h >= 1 && h <= 249) p.h = h;
    return p;
  }

  function renderSummary(res) {
    var asc = res.cusps[0];
    var moon = null;
    res.planets.forEach(function (p) { if (p.key === 'moon') moon = p; });
    var who = (nameEl && nameEl.value.trim())
      ? '<p class="muted kp-who">' + U.esc(nameEl.value.trim()) + '</p>' : '';
    var chips = [
      chip(S.ayanamsa, dms(res.ayanamsa)),
      chip(S.lagna, rashiName(asc.rashi) + ' · ' + dms(asc.lon, true)),
      chip(S.moonSign, rashiName(moon.rashi)),
      chip(S.birthStar, nakName(moon.nakshatra) + ' · ' + S.pada + ' ' + moon.pada),
      chip(S.houseSystem, S.placidus)
    ].join('');
    summaryEl.innerHTML = who + '<div class="chip-row">' + chips + '</div>';
  }

  function renderPlanets(res) {
    var head = S.thPlanets.map(function (h) { return '<th>' + h + '</th>'; }).join('');
    var rows = res.planets.map(function (p) {
      var motion = p.retro
        ? '<span class="badge badge--red">' + S.retro + '</span>'
        : '<span class="badge badge--green">' + S.direct + '</span>';
      return '<tr><td><strong>' + lordName(p.key) + '</strong></td>' +
        '<td>' + dms(p.lon, true) + '</td>' +
        '<td>' + rashiName(p.rashi) + '</td>' +
        '<td>' + nakName(p.nakshatra) + '</td>' +
        '<td>' + lordName(p.starLord) + '</td>' +
        '<td>' + lordName(p.subLord) + '</td>' +
        '<td>' + lordName(p.subSubLord) + '</td>' +
        '<td>' + p.house + '</td>' +
        '<td>' + motion + '</td></tr>';
    }).join('');
    planetsEl.innerHTML = '<thead><tr>' + head + '</tr></thead><tbody>' + rows + '</tbody>';
  }

  function renderCusps(res) {
    var head = S.thCusps.map(function (h) { return '<th>' + h + '</th>'; }).join('');
    var rows = res.cusps.map(function (c) {
      return '<tr><td><strong>' + c.house + '</strong></td>' +
        '<td>' + dms(c.lon, true) + '</td>' +
        '<td>' + rashiName(c.rashi) + '</td>' +
        '<td>' + lordName(c.signLord) + '</td>' +
        '<td>' + nakName(c.nakshatra) + '</td>' +
        '<td>' + lordName(c.starLord) + '</td>' +
        '<td>' + lordName(c.subLord) + '</td>' +
        '<td>' + lordName(c.subSubLord) + '</td></tr>';
    }).join('');
    cuspsEl.innerHTML = '<thead><tr>' + head + '</tr></thead><tbody>' + rows + '</tbody>';
    if (cuspNoteEl) cuspNoteEl.textContent = res.fallback ? S.fallback : S.cuspNote;
  }

  function renderRuling(rp) {
    rpChipsEl.innerHTML = rp.list.map(function (x) {
      return '<span class="chip chip--gold"><strong>' + lordName(x.lord) + '</strong>' +
        (x.count > 1 ? ' · ' + x.count + ' ' + S.times : '') + '</span>';
    }).join('');
    rpRolesEl.innerHTML = rp.items.map(function (it) {
      return '<div class="kp-role"><span>' + S.roles[it.role] + '</span><strong>' + lordName(it.lord) + '</strong></div>';
    }).join('');
  }

  function sigRow(key, list) {
    var chips = list && list.length
      ? list.map(function (k) { return '<span class="chip">' + lordName(k) + '</span>'; }).join('')
      : '<span class="muted">—</span>';
    return '<div class="kp-sig-row"><span class="kp-sig-key">' + S.sig[key] + '</span>' +
      '<div class="chip-row">' + chips + '</div></div>';
  }

  function renderSig(house) {
    if (!chart) return;
    var s = chart.sig[house - 1] || chart.sig[0];
    sigEl.innerHTML = sigRow('a', s.a) + sigRow('b', s.b) + sigRow('c', s.c) + sigRow('d', s.d);
  }

  function renderDasha(res, input) {
    if (!dashaEl || !J.kpDasha) return;
    var moon = res.planets.filter(function (p) { return p.key === 'moon'; })[0];
    var tz = input.tzOffset == null ? 5.5 : input.tzOffset;
    var birthMs = Date.UTC(input.year, input.month - 1, input.day, input.hour, input.minute) - tz * 3600000;
    var dba = J.kpDasha(moon.lon, birthMs, Date.now());
    var lblM = U.lang === 'hi' ? 'महादशा' : 'Mahadasha';
    var lblB = U.lang === 'hi' ? 'भुक्ति (अंतर्दशा)' : 'Bhukti';
    var lblA = U.lang === 'hi' ? 'अंतरा (प्रत्यंतर)' : 'Antara';
    var thM = U.lang === 'hi' ? ['महादशा स्वामी', 'प्रारंभ', 'समाप्ति', 'स्थिति'] : (U.lang === 'hg' ? ['Mahadasha', 'Start', 'End', 'Status'] : ['Mahadasha', 'Start', 'End', 'Status']);
    var activeTxt = U.lang === 'hi' ? 'सक्रिय' : 'Active';
    var html = '<div class="dba-cards">' +
      '<div class="dba-card"><span>' + lblM + '</span><strong>' + lordName(dba.currentMaha.lord) + '</strong><small class="t-num">' + dba.currentMaha.start + ' – ' + dba.currentMaha.end + '</small></div>' +
      '<div class="dba-card"><span>' + lblB + '</span><strong>' + lordName(dba.currentBhukti.lord) + '</strong><small class="t-num">' + dba.currentBhukti.start + ' – ' + dba.currentBhukti.end + '</small></div>' +
      '<div class="dba-card"><span>' + lblA + '</span><strong>' + lordName(dba.currentAntara.lord) + '</strong><small class="t-num">' + dba.currentAntara.start + ' – ' + dba.currentAntara.end + '</small></div>' +
      '</div>';
    html += '<div class="table-scroll" style="margin-top:14px"><table class="planet-table"><thead><tr>' +
      thM.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      dba.mahas.map(function (m) {
        return '<tr' + (m.active ? ' class="is-active-row"' : '') + '><td><strong>' + lordName(m.lord) + '</strong></td>' +
          '<td class="t-num">' + m.start + '</td><td class="t-num">' + m.end + '</td>' +
          '<td>' + (m.active ? '<span class="badge badge--green">' + activeTxt + '</span>' : '—') + '</td></tr>';
      }).join('') +
      '</tbody></table></div>';
    var bTitle = U.lang === 'hi' ? 'सक्रिय महादशा की 9 भुक्तियाँ (' + lordName(dba.currentMaha.lord) + ')' :
      (U.lang === 'hg' ? 'Active Mahadasha ki 9 Bhukti (' + lordName(dba.currentMaha.lord) + ')' : '9 Bhuktis in Current Mahadasha (' + lordName(dba.currentMaha.lord) + ')');
    html += '<h3 style="margin:18px 0 8px;font-size:1.05rem">' + bTitle + '</h3><div class="dba-bhuktis">' +
      dba.bhuktis.map(function (b) {
        return '<div class="dba-bhukti' + (b.active ? ' is-active' : '') + '"><strong>' + lordName(b.lord) + '</strong><span class="t-num">' + b.start + ' → ' + b.end + '</span></div>';
      }).join('') + '</div>';
    dashaEl.innerHTML = html;
  }

  function renderTransit(res, input) {
    if (!transitEl || !E || !E.computeTransit) return;
    var list = E.computeTransit(res, input.lat, input.lon, input.tzOffset);
    var head = U.lang === 'hi' ? ['गोचर ग्रह', 'अंश', 'राशि', 'नक्षत्र स्वामी', 'उप स्वामी', 'जन्म भाव'] :
      (U.lang === 'hg' ? ['Transit Planet', 'Deg', 'Rashi', 'Star Lord', 'Sub Lord', 'Natal House'] : ['Transit Planet', 'Deg', 'Sign', 'Star Lord', 'Sub Lord', 'Natal House']);
    var rows = list.map(function (p) {
      return '<tr><td><strong>' + lordName(p.key) + (p.retro ? ' <span class="badge badge--red">R</span>' : '') + '</strong></td>' +
        '<td class="t-num">' + dms(p.lon, true) + '</td>' +
        '<td>' + rashiName(p.rashi) + '</td>' +
        '<td>' + lordName(p.starLord) + '</td>' +
        '<td><strong>' + lordName(p.subLord) + '</strong></td>' +
        '<td><span class="badge badge--green">#' + p.natalHouse + '</span></td></tr>';
    }).join('');
    transitEl.innerHTML = '<div class="table-scroll"><table class="planet-table"><thead><tr>' +
      head.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function renderMultiSystem(res, input) {
    if (!msEl || !window.MultiSystem || !window.MultiSystem.analyze) return;
    var moon = res.planets.filter(function (p) { return p.key === 'moon'; })[0];
    var tz = input.tzOffset == null ? 5.5 : input.tzOffset;
    var birthMs = Date.UTC(input.year, input.month - 1, input.day, input.hour, input.minute) - tz * 3600000;
    var dba = J.kpDasha ? J.kpDasha(moon.lon, birthMs, Date.now()) : null;
    var lt = J.kpLiveTransit ? J.kpLiveTransit(res, Date.now(), dba) : null;
    var ms = window.MultiSystem.analyze({
      kpChart: res, birthUtcMs: birthMs, nowMs: Date.now(), liveTransit: lt,
      dasha: dba, birthDateStr: dateEl ? dateEl.value : '', name: nameEl ? nameEl.value.trim() : ''
    });
    var esc = U.esc;
    var cap = function (s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : '—'; };

    // 1) Consensus Bars
    var cKeys = [['business', 'Business'], ['job', 'Job'], ['marriage', 'Marriage'], ['wealth', 'Wealth'], ['health', 'Health']];
    var barsHtml = '<div class="kpc-dash__grid">' + cKeys.map(function (pair) {
      var c = ms.consensus[pair[0]];
      if (!c) return '';
      var n = parseInt(c.votes, 10) || 0;
      var cls = n >= 4 ? 'is-hi' : (n === 3 ? 'is-good' : (n === 2 ? 'is-mid' : 'is-lo'));
      return '<div class="kpc-bar"><div class="kpc-bar__top"><span>' + pair[1] + '</span><strong>' + esc(c.votes) + '</strong></div><div class="kpc-bar__track"><i class="' + cls + '" style="width:' + Math.max(12, n * 25) + '%"></i></div></div>';
    }).join('') + '</div>';

    // 2) LagnaProfile + Alerts + Varshphal + Double Transit + BhavaShift
    var lp = ms.vedic.lagnaProfile;
    var chips = [
      chip('Lagna', lp.lagnaSign + ' (' + lp.lagnaLord + ')', true),
      chip('Yogakaraka', lp.yogakaraka.join(', ')),
      chip('Maraka', lp.marakaLords.join(', ')),
      chip('Badhaka', 'H' + lp.badhakaHouse + ' (' + lp.badhakaLord + ')'),
      chip('Sade Sati', ms.vedic.sadeSati ? cap(ms.vedic.sadeSati.phase) : 'None')
    ];
    if (ms.varshphal) chips.push(chip('Varshphal Age ' + ms.varshphal.ageYear, 'Muntha H' + ms.varshphal.munthaHouse + ' ' + ms.varshphal.munthaSign + ' · ' + ms.varshphal.yearLord, true));
    if (ms.vedic.doubleTransitHouses.length) chips.push(chip('Double Transit', ms.vedic.doubleTransitHouses.join(', ')));
    var alertHtml = '';
    if (ms.boundaryAlerts && ms.boundaryAlerts.length) {
      alertHtml += '<div class="note-box" style="margin-top:10px;border-left-color:var(--gold)"><strong>⚠ BTR Sub-Lord Border Alerts:</strong><ul style="margin:6px 0 0;padding-left:1.2em">' +
        ms.boundaryAlerts.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></div>';
    }
    if (ms.dashaSandhi && ms.dashaSandhi.active) {
      alertHtml += '<div class="note-box" style="margin-top:10px"><strong>⏳ Dasha Sandhi:</strong> ' + esc(ms.dashaSandhi.note) + '</div>';
    }
    if (ms.bhavaShift && ms.bhavaShift.length) {
      alertHtml += '<p class="muted" style="margin-top:10px;font-size:.86rem"><strong>Bhava Chalit Shifts:</strong> ' + esc(ms.bhavaShift.join(' · ')) + '</p>';
    }

    // 3) Ashtakavarga SAV (337 Bindus)
    var sav = ms.vedic.sav;
    var savGrid = '<div class="ms-sav-grid">' + sav.byHouse.map(function (b, idx) {
      var cls = b >= 30 ? ' is-strong' : (b <= 24 ? ' is-weak' : '');
      return '<div class="ms-sav-cell' + cls + '"><span>H' + (idx + 1) + '</span><strong>' + b + '</strong></div>';
    }).join('') + '</div>';

    // 4) Nadi 15-Event Table
    var nadiLabels = {
      marriage_1st: '1st Marriage', marriage_2nd: '2nd Marriage (Cond.)', separation: 'Separation Risk',
      child_1st: '1st Child', child_2nd: '2nd Child (Cond.)', job: 'Job', business: 'Business',
      promotion: 'Promotion', transfer: 'Transfer / Change', wealth: 'Wealth / Gains',
      property: 'Property / Vehicle', foreign: 'Foreign / PR', education: 'Education',
      health_risk: 'Health Caution', litigation: 'Litigation'
    };
    var nadiRows = Object.keys(nadiLabels).map(function (k) {
      var e = ms.nadi.events[k];
      if (!e) return '';
      var bCls = e.posPct >= 65 ? 'badge--green' : (e.posPct < 45 ? 'badge--red' : '');
      return '<tr><td><strong>' + nadiLabels[k] + '</strong>' + (e.note ? '<br><small class="muted">' + esc(e.note) + '</small>' : '') + '</td>' +
        '<td class="t-num"><strong>' + e.posPct + '%</strong></td>' +
        '<td class="t-num">' + e.promisePct + '% / ' + e.dashaPct + '%</td>' +
        '<td><span class="badge ' + bCls + '">' + esc(e.verdict) + '</span></td></tr>';
    }).join('');

    // 5) Next 24-Month Golden Windows
    var n24Rows = Object.keys(ms.next24m || {}).map(function (k) {
      return '<tr><td><strong>' + cap(k) + '</strong></td><td>' + ms.next24m[k].map(esc).join('<br>') + '</td></tr>';
    }).join('');

    // 6) Yogas, Doshas, Jaimini, BNN, Lal Kitab, Hit Theory, Gemstone Audit
    var yogaHtml = ms.vedic.yogas.length ? ms.vedic.yogas.map(function (y) { return '<span class="chip chip--gold">' + esc(y) + '</span>'; }).join('') : '<span class="muted">—</span>';
    var doshaHtml = ms.vedic.doshas.length
      ? '<ul style="margin:6px 0 0;padding-left:1.2em">' + ms.vedic.doshas.map(function (d) { return '<li><strong>' + esc(d.name) + '</strong>' + (d.cancelled ? ' <span class="badge badge--green">Cancelled</span>' : ' <span class="badge badge--red">Active</span>') + ' — ' + esc(d.note) + '</li>'; }).join('') + '</ul>'
      : '<p class="muted" style="margin:0">No major classical dosha detected.</p>';
    var hitRem = (ms.hitTheory && ms.hitTheory.targetedNadiRemedies && ms.hitTheory.targetedNadiRemedies.length)
      ? '<ul style="margin:6px 0 0;padding-left:1.2em">' + ms.hitTheory.targetedNadiRemedies.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>'
      : '<p class="muted" style="margin:0">No tight-orb friction hits on key cusps.</p>';
    var ga = res.gemstoneAudit;
    var gemHtml = ga ? (
      '<p style="margin:0 0 8px"><strong>#1 Safe Hybrid Pick:</strong> ' + esc(ga.topPick.stone) + ' (' + cap(ga.topPick.planet) + ', Score ' + ga.topPick.score + ') · ' + esc(ga.topPick.metal) + ' · ' + esc(ga.topPick.finger) + ' · ' + esc(ga.topPick.day) + '</p>' +
      '<p style="margin:0 0 8px"><strong>Lagna Lord Stone:</strong> ' + esc(ga.lagnaStone.stone) + ' (' + esc(ga.lagnaStone.verdict) + ')</p>' +
      '<p style="margin:0"><strong>Avoid (Pacify Only):</strong> ' + (ga.avoid.length ? ga.avoid.map(function (a) { return esc(a.stone) + ' (' + cap(a.planet) + ')'; }).join(', ') : 'None') + '</p>'
    ) : '';
    var jaim = ms.jaimini;
    var num = ms.numerology;

    msEl.innerHTML =
      '<div class="card ms-sec"><h2>Multi-System Consensus (4/4 Agreement)</h2>' + barsHtml +
      '<div class="chip-row" style="margin-top:12px">' + chips.join('') + '</div>' + alertHtml + '</div>' +
      '<div class="card ms-sec"><h2>Ashtakavarga SAV (' + sav.total + ' Bindus)</h2>' + savGrid +
      '<p class="form-note">Strong (≥30): ' + (sav.strongHouses.map(function (h) { return 'H' + h; }).join(', ') || '—') + ' · Weak (≤24): ' + (sav.weakHouses.map(function (h) { return 'H' + h; }).join(', ') || '—') + '</p></div>' +
      '<div class="card ms-sec"><h2>Nakshatra Nadi Coordination (50% Promise + 50% Dasha)</h2>' +
      '<div class="table-scroll"><table class="planet-table"><thead><tr><th>Life Event</th><th>Support</th><th>Promise / Dasha</th><th>Verdict</th></tr></thead><tbody>' + nadiRows + '</tbody></table></div>' +
      (ms.nadi.cancellations.length ? '<p class="form-note"><strong>Cancellations:</strong> ' + esc(ms.nadi.cancellations.join(' · ')) + '</p>' : '') + '</div>' +
      '<div class="card ms-sec"><h2>Next 24-Month Golden Windows</h2>' +
      '<div class="table-scroll"><table class="planet-table"><thead><tr><th>Area</th><th>Top Windows (Score, MD/AD/PD)</th></tr></thead><tbody>' + n24Rows + '</tbody></table></div></div>' +
      '<div class="grid grid--2" style="margin-top:14px">' +
      '<div class="card"><h3>Yogas & Doshas</h3><div class="chip-row" style="margin-bottom:8px">' + yogaHtml + '</div>' + doshaHtml + '</div>' +
      '<div class="card"><h3>Jaimini, BNN, Lal Kitab & Numerology</h3>' +
      '<p style="margin:0 0 6px"><strong>Jaimini:</strong> AK ' + esc(jaim.karakas.AK) + ' · AmK ' + esc(jaim.karakas.AmK) + ' · DK ' + esc(jaim.karakas.DK) + (jaim.charaDasha.mahadasha ? ' · Chara ' + esc(jaim.charaDasha.mahadasha.sign) + ' (' + esc(jaim.charaDasha.mahadasha.start) + '–' + esc(jaim.charaDasha.mahadasha.end) + ')' : '') + '</p>' +
      '<p style="margin:0 0 6px"><strong>BNN Chains:</strong> Sat [' + esc(ms.bnn.careerChain_Saturn.join(', ') || '—') + '] · Jup [' + esc(ms.bnn.luckChain_Jupiter.join(', ') || '—') + '] · Ven [' + esc(ms.bnn.marriageChain_Venus.join(', ') || '—') + ']</p>' +
      '<p style="margin:0 0 6px"><strong>Lal Kitab Rin:</strong> ' + esc(ms.lalKitab.karmicDebts.join(' | ') || 'None') + '</p>' +
      (num ? '<p style="margin:0"><strong>Numerology:</strong> Mulank ' + num.mulank + ' · Bhagyank ' + num.bhagyank + ' · Personal Year ' + num.personalYear + ' · Missing [' + num.missingLoShu.join(',') + ']</p>' : '') +
      '</div></div>' +
      '<div class="grid grid--2" style="margin-top:14px">' +
      '<div class="card"><h3>Nadi Hit Theory Remedies</h3>' + hitRem + '</div>' +
      '<div class="card"><h3>Hybrid Gemstone Safety Audit</h3>' + gemHtml + '</div></div>';
  }

  function run(scroll) {
    var dt = U.parseIso(dateEl && dateEl.value);
    var tm = U.parseTime(timeEl && timeEl.value);
    if (!dt || !tm) { alert(S.alertDateTime); return; }
    U.resolvePlace(cityEl, dateEl.value, timeEl.value, function (place) {
      try {
        var input = {
          year: dt.y, month: dt.m, day: dt.d, hour: tm[0], minute: tm[1],
          tzOffset: place.tzOffset, lat: place.lat, lon: place.lon
        };
        var res = J.kpChart(input);
        var rp = J.kpRuling(input);
        chart = res;
        renderSummary(res);
        if (chartSvgEl && E && E.renderChartSwitcher) E.renderChartSwitcher(chartSvgEl, res, U.lang);
        else if (chartSvgEl && E && E.northChartSvg) chartSvgEl.innerHTML = E.northChartSvg(res, U.lang);
        renderPlanets(res);
        renderCusps(res);
        renderRuling(rp);
        renderSig(houseSel ? (+houseSel.value || 1) : 1);
        renderDasha(res, input);
        renderTransit(res, input);
        renderMultiSystem(res, input);
        if (result) result.hidden = false;
        U.setUrl('/kp/', params());
        if (E && E.SavedCharts) {
          E.SavedCharts.save({
            name: nameEl ? nameEl.value.trim() : '',
            dob: dateEl.value, bt: timeEl.value,
            city: cityEl ? cityEl.value.trim() : 'Delhi',
            lat: place.lat, lon: place.lon, tz: place.tz
          });
          E.SavedCharts.render(savedEl, loadSaved, U.lang);
        }
        if (askAiEl) {
          var bp = params();
          bp.mode = 'birth';
          if (place.lat && place.lon) { bp.lat = place.lat; bp.lon = place.lon; if (place.tz) bp.tz = place.tz; }
          askAiEl.href = U.url('/kp-chat/', bp);
        }
        if (scroll && result && result.scrollIntoView) result.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (err) {
        alert(S.errCalc);
      }
    });
  }

  function showHorary(num, scroll) {
    var seg = J.kpHorary(num);
    if (!seg) { alert(S.horary.alert); return; }
    var def = function (k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; };
    var aiLabel = U.lang === 'hi' ? 'इस प्रश्न पर गुरु जी से पूछें →' : (U.lang === 'hg' ? 'Is sawal par Guru Ji se Puchein →' : 'Ask Guru Ji With This Question →');
    var aiHref = U.url('/kp-chat/', { mode: 'horary', h: seg.n, city: (cityEl && cityEl.value.trim()) || 'Delhi' });
    hResult.innerHTML = '<div class="kp-horary">' +
      '<div class="kp-horary__num">#' + seg.n + '</div>' +
      '<div class="def-list">' +
      def(S.horary.sign, rashiName(seg.sign)) +
      def(S.horary.signLord, lordName(seg.signLord)) +
      def(S.horary.star, nakName(seg.star)) +
      def(S.horary.starLord, lordName(seg.starLord)) +
      def(S.horary.sub, lordName(seg.subLord)) +
      def(S.horary.subSub, lordName(seg.subSubLord)) +
      def(S.horary.range, dms(seg.start, true) + ' – ' + dms(seg.end, true, true)) +
      '</div></div>' +
      '<div style="margin-top:14px"><a class="btn btn--gold btn--sm" href="' + aiHref + '">' + aiLabel + '</a></div>';
    hResult.hidden = false;
    if (scroll && hResult.scrollIntoView) hResult.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    run(true);
  });

  if (houseSel) {
    houseSel.addEventListener('change', function () {
      renderSig(+houseSel.value || 1);
    });
  }

  if (hForm) {
    hForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = Math.floor(Number(hNumEl && hNumEl.value));
      if (!(n >= 1 && n <= 249)) { alert(S.horary.alert); return; }
      showHorary(n, true);
      U.setUrl('/kp/', params());
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      U.share(shareBtn, copiedEl, '/kp/', params());
    });
  }

  function loadSaved(item) {
    if (!item) return;
    if (nameEl) nameEl.value = item.name || '';
    if (dateEl) dateEl.value = item.dob || '';
    if (timeEl) timeEl.value = item.bt || '10:00';
    if (cityEl) {
      cityEl.value = item.city || 'Delhi';
      if (item.lat && item.lon && cityEl.dataset) {
        cityEl.dataset.placeLabel = item.city;
        cityEl.dataset.lat = String(item.lat);
        cityEl.dataset.lon = String(item.lon);
        if (item.tz) cityEl.dataset.tz = item.tz;
      }
    }
    run(true);
  }

  if (typeof document.querySelectorAll === 'function') {
    var kpTabs = document.querySelectorAll('[data-kp-tab]');
    var kpPanels = document.querySelectorAll('[data-kp-panel]');
    for (var ti = 0; ti < kpTabs.length; ti++) {
      (function (tab) {
        tab.addEventListener('click', function () {
          var target = tab.getAttribute('data-kp-tab');
          for (var a = 0; a < kpTabs.length; a++) {
            var isSel = kpTabs[a] === tab;
            kpTabs[a].setAttribute('aria-selected', isSel ? 'true' : 'false');
          }
          for (var b = 0; b < kpPanels.length; b++) {
            kpPanels[b].hidden = kpPanels[b].getAttribute('data-kp-panel') !== target;
          }
        });
      })(kpTabs[ti]);
    }
  }

  if (E && E.SavedCharts && savedEl) E.SavedCharts.render(savedEl, loadSaved, U.lang);
  if (E && E.startLiveSky && liveSkyEl) E.startLiveSky(liveSkyEl, U.lang);

  if (window.PlacePicker && cityEl) window.PlacePicker.attach(cityEl);

  // URL से पूर्व-भरण: कुंडली (dob, bt, city, name) और होररी (h)
  var qDob = U.param('dob'), qBt = U.param('bt'), qCity = U.param('city'), qName = U.param('name'), qH = U.param('h');
  if (qDob && dateEl) dateEl.value = qDob;
  if (qBt && timeEl) timeEl.value = qBt;
  if (qCity && cityEl) cityEl.value = qCity;
  if (qName && nameEl) nameEl.value = qName;
  if (qH && hNumEl) hNumEl.value = qH;
  if (qDob && U.parseIso(qDob) && qBt && U.parseTime(qBt)) run(false);
  if (qH) {
    var hn = Math.floor(Number(qH));
    if (hn >= 1 && hn <= 249) showHorary(hn, false);
  }
})();
