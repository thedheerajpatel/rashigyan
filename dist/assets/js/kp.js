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
  var hForm = document.getElementById('kph-form');
  var hNumEl = document.getElementById('kph-num');
  var hResult = document.getElementById('kph-result');
  var chart = null;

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
        renderPlanets(res);
        renderCusps(res);
        renderRuling(rp);
        renderSig(houseSel ? (+houseSel.value || 1) : 1);
        if (result) result.hidden = false;
        U.setUrl('/kp/', params());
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
      '</div></div>';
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
