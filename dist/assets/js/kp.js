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
        if (chartSvgEl && E && E.northChartSvg) chartSvgEl.innerHTML = E.northChartSvg(res, U.lang);
        renderPlanets(res);
        renderCusps(res);
        renderRuling(rp);
        renderSig(houseSel ? (+houseSel.value || 1) : 1);
        renderDasha(res, input);
        renderTransit(res, input);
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
    var aiLabel = U.lang === 'hi' ? 'इस होररी पर KP AI से पूछें →' : (U.lang === 'hg' ? 'Is Horary par KP AI se Puchein →' : 'Ask KP AI With This Horary →');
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
