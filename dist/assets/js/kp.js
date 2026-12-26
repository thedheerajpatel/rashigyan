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
  var ayanEl = document.getElementById('kp-ayanamsa');
  var nodeEl = document.getElementById('kp-node-mode');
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
  var reportEl = document.getElementById('kp-report');
  var chartSvgEl = document.getElementById('kp-chart-svg');
  var dashaEl = document.getElementById('kp-dasha');
  var transitEl = document.getElementById('kp-transit');
  var aspectsEl = document.getElementById('kp-aspects');
  var vargasEl = document.getElementById('kp-vargas');
  var shadbalaEl = document.getElementById('kp-shadbala');
  var varshaEl = document.getElementById('kp-varshaphal');
  var calendarEl = document.getElementById('kp-calendar');
  var compareEl = document.getElementById('kp-compare');
  var tagEl = document.getElementById('kp-client-tag');
  var msEl = document.getElementById('kp-multi-system');
  var activeVargaId = 'D9';
  var savedEl = document.getElementById('kp-saved');
  var liveSkyEl = document.getElementById('kp-live-sky');
  var hForm = document.getElementById('kph-form');
  var hNumEl = document.getElementById('kph-num');
  var hResult = document.getElementById('kph-result');
  var chart = null;
  var lastInput = null;
  var dashaYearDays = 365.2425;
  var sliceOffsetSec = 0;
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
    var settings = J.kpSettings({ ayanamsaMode: ayanEl && ayanEl.value, nodeMode: nodeEl && nodeEl.value });
    if (settings.ayanamsaMode !== 'newcomb') p.ayanamsa = settings.ayanamsaMode;
    if (settings.nodeMode !== 'mean') p.nodeMode = settings.nodeMode;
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
    ];
    var bd = J.kpBasicData && lastInput ? J.kpBasicData(res, lastInput) : null;
    if (bd) {
      chips.push(chip('Paaya', bd.paaya));
      chips.push(chip('Sidereal Time', bd.siderealTime));
      chips.push(chip('Janma Symbol', bd.janmaSymbol));
      chips.push(chip('Ati-Mitra', bd.atiMitra));
      if (bd.sunrise !== '—') chips.push(chip('Sunrise / Sunset', bd.sunrise + ' / ' + bd.sunset));
      chips.push(chip('UTC', bd.utcIso));
    }
    var sliceBadge = sliceOffsetSec !== 0
      ? '<p class="form-note" style="margin:6px 0 0"><strong>⏱ Time Slice Active:</strong> ' + (sliceOffsetSec > 0 ? '+' : '') + sliceOffsetSec + 's → ' + U.pad(lastInput.hour) + ':' + U.pad(lastInput.minute) + ':' + U.pad(lastInput.second || 0) + ' (birth input unchanged until saved)</p>'
      : '';
    var bWarns = J.kpBoundaryWarnings ? J.kpBoundaryWarnings(res) : [];
    var keyWarns = bWarns.filter(function (w) { return ['moon', 'sun', 'cusp1', 'cusp7', 'cusp10'].indexOf(w.point) >= 0; });
    var warnBox = keyWarns.length
      ? '<div class="note-box" id="kp-boundary-warn" style="margin:10px 0 0;font-size:.82rem"><strong>⚠ Key Point Near Boundary (' + keyWarns.length + '):</strong> ' +
        keyWarns.map(function (w) { return U.esc(w.point) + ' (' + U.esc(w.kind) + ' ' + w.distArcmin + '′)'; }).join(' · ') +
        ' — even a small time or ayanamsa difference can flip this lord.</div>'
      : '';
    summaryEl.innerHTML = who + '<div class="chip-row">' + chips.join('') + '</div>' + sliceBadge + warnBox;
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
    var birthMs = Date.UTC(input.year, input.month - 1, input.day, input.hour, input.minute, input.second || 0) - tz * 3600000;
    var nowMs = Date.now();
    var dba = J.kpDasha(moon.lon, birthMs, nowMs, dashaYearDays);
    var lblM = U.lang === 'hi' ? 'महादशा' : 'Mahadasha';
    var lblB = U.lang === 'hi' ? 'भुक्ति (अंतर्दशा)' : 'Bhukti';
    var lblA = U.lang === 'hi' ? 'अंतरा (प्रत्यंतर)' : 'Antara';
    var pctM = (dba.elapsedPct && dba.elapsedPct.maha) || 0;
    var pctB = (dba.elapsedPct && dba.elapsedPct.bhukti) || 0;
    var pctA = (dba.elapsedPct && dba.elapsedPct.antara) || 0;
    var activeTxt = U.lang === 'hi' ? 'सक्रिय' : 'Active';

    var html = '<div class="dasha-yr-bar">' +
      '<span><strong>Year Length:</strong></span>' +
      '<button type="button" class="ts-btn' + (dashaYearDays === 365.2425 ? ' is-active' : '') + '" data-dyr="365.2425">365.2425 d (Standard)</button>' +
      '<button type="button" class="ts-btn' + (dashaYearDays === 365.25 ? ' is-active' : '') + '" data-dyr="365.25">365.25 d (KP Vaani / Julian)</button>' +
      '</div>';

    html += '<div class="dba-cards">' +
      '<div class="dba-card"><span>' + lblM + '</span><strong>' + lordName(dba.currentMaha.lord) + '</strong><small class="t-num">' + dba.currentMaha.start + ' – ' + dba.currentMaha.end + '</small><div class="dasha-prog"><i style="width:' + pctM + '%"></i></div><small class="muted">' + pctM + '% elapsed</small></div>' +
      '<div class="dba-card"><span>' + lblB + '</span><strong>' + lordName(dba.currentBhukti.lord) + '</strong><small class="t-num">' + dba.currentBhukti.start + ' – ' + dba.currentBhukti.end + '</small><div class="dasha-prog"><i style="width:' + pctB + '%"></i></div><small class="muted">' + pctB + '% elapsed</small></div>' +
      '<div class="dba-card"><span>' + lblA + '</span><strong>' + lordName(dba.currentAntara.lord) + '</strong><small class="t-num">' + dba.currentAntara.start + ' – ' + dba.currentAntara.end + '</small><div class="dasha-prog"><i style="width:' + pctA + '%"></i></div><small class="muted">' + pctA + '% elapsed</small></div>' +
      '</div>';
    if (dba.currentSookshma && dba.currentPrana) {
      html += '<p class="form-note" style="margin:10px 0 0"><strong>Active Sookshma / Prana (IST):</strong> ' + lordName(dba.currentSookshma.lord) + ' (' + dba.currentSookshma.start + ' → ' + dba.currentSookshma.end + ') · <strong>Prana:</strong> ' + lordName(dba.currentPrana.lord) + ' (' + dba.currentPrana.start + ' → ' + dba.currentPrana.end + ')</p>';
    }

    // Interactive Visual Vimshottari Timeline Bar (click any Mahadasha to inspect proportional Bhukti bar)
    var LORD_COLORS = {
      sun: '#ea580c', moon: '#0284c7', mars: '#dc2626', mercury: '#16a34a',
      jupiter: '#ca8a04', venus: '#db2777', saturn: '#334155', rahu: '#6366f1', ketu: '#7c3aed'
    };
    var totalSpanMs = Math.max(1, dba.mahas[dba.mahas.length - 1].endMs - dba.mahas[0].startMs);
    var activeMahaIdx = 0;
    dba.mahas.forEach(function (m, i) { if (m.active) activeMahaIdx = i; });
    var nowPct = Math.max(0, Math.min(100, ((nowMs - dba.mahas[0].startMs) / totalSpanMs) * 100));
    var tlTitle = U.lang === 'hi' ? 'विंशोत्तरी दशा टाइमलाइन (क्लिक कर भुक्ति देखें)'
      : (U.lang === 'or' ? 'ବିଂଶୋତ୍ତରୀ ଦଶା ଟାଇମଲାଇନ୍ (କ୍ଲିକ୍ କରି ଭୁକ୍ତି ଦେଖନ୍ତୁ)'
        : (U.lang === 'hg' ? 'Visual Vimshottari Timeline (tap karke Bhukti dekhein)' : 'Visual Vimshottari Dasha Timeline (tap a period for Bhuktis)'));
    html += '<div class="dtl-wrap" id="kp-dasha-timeline">' +
      '<div class="dtl-head"><h3>' + tlTitle + '</h3><small class="t-num">' + dba.mahas[0].start.slice(0, 4) + ' – ' + dba.mahas[dba.mahas.length - 1].end.slice(0, 4) + '</small></div>' +
      '<div class="dtl-bar" role="tablist" aria-label="Mahadasha timeline">' +
      dba.mahas.map(function (m, idx) {
        var span = Math.max(1, m.endMs - m.startMs);
        var wPct = Math.max(4, (span / totalSpanMs) * 100);
        var col = LORD_COLORS[m.lord] || '#64748b';
        var shortYr = m.end.slice(0, 4);
        return '<button type="button" role="tab" aria-selected="' + (idx === activeMahaIdx ? 'true' : 'false') + '" class="dtl-seg' + (idx === activeMahaIdx ? ' is-selected' : '') + (m.active ? ' is-now' : '') + '" data-tl-maha="' + idx + '" style="flex-grow:' + wPct.toFixed(2) + ';--seg-col:' + col + '" title="' + lordName(m.lord) + ': ' + m.start + ' → ' + m.end + '">' +
          '<strong>' + lordName(m.lord).slice(0, 3) + '</strong><small>' + shortYr + '</small></button>';
      }).join('') +
      '<span class="dtl-needle" style="left:' + nowPct.toFixed(2) + '%" aria-hidden="true"></span>' +
      '</div>' +
      '<div class="dtl-sub" id="kp-dasha-tl-sub"></div>' +
      '</div>';

    // Interactive 5-level expandable D-B-A-S-P tree
    var treeHint = U.lang === 'hi'
      ? 'किसी भी दशा पंक्ति पर क्लिक करें → भुक्ति → अंतरा → सूक्ष्म → प्राण खुलेंगे।'
      : (U.lang === 'or' ? 'ଯେକୌଣସି ଦଶା ଉପରେ କ୍ଲିକ୍ କରନ୍ତୁ → ଭୁକ୍ତି → ଅନ୍ତରା → ସୂକ୍ଷ୍ମ → ପ୍ରାଣ।'
        : (U.lang === 'hg' ? 'Kisi bhi row par click karein → Bhukti → Antara → Sookshma → Prana khulenge.' : 'Click any row to expand Bhukti → Antara → Sookshma → Prana (5 levels).'));
    html += '<h3 style="margin:16px 0 6px;font-size:1rem">Interactive 5-Level D-B-A-S-P Tree</h3><p class="form-note" style="margin:0 0 10px">' + treeHint + '</p>';
    html += '<div class="dasha-tree" id="kp-dasha-tree">' +
      dba.mahas.map(function (m, idx) {
        return '<div class="dt-node" data-lvl="1" data-lord="' + m.lord + '" data-fs="' + m.fullStartMs + '" data-fe="' + m.endMs + '">' +
          '<button type="button" class="dt-row' + (m.active ? ' is-active' : '') + '" data-dt-idx="' + idx + '">' +
          '<span class="dt-chev">▸</span><strong>Maha: ' + lordName(m.lord) + '</strong>' +
          '<span class="t-num dt-dates">' + m.start + ' → ' + m.end + '</span>' +
          (m.active ? '<span class="badge badge--green">' + activeTxt + '</span>' : '') +
          '</button><div class="dt-children" hidden></div></div>';
      }).join('') +
      '</div>';

    dashaEl.innerHTML = html;

    var paintTlBhukti = function (mIdx) {
      var subBox = dashaEl.querySelector ? dashaEl.querySelector('#kp-dasha-tl-sub') : null;
      var m = dba.mahas[mIdx];
      if (!subBox || !m || !J.kpSubPeriods) return;
      var bList = J.kpSubPeriods(m.lord, m.fullStartMs, m.endMs, birthMs, nowMs, false) || [];
      var bSpan = Math.max(1, m.endMs - m.startMs);
      subBox.innerHTML = '<div class="dtl-sub-head"><strong>' + lordName(m.lord) + ' ' + lblB + '</strong><small class="t-num">' + m.start + ' → ' + m.end + '</small></div>' +
        '<div class="dtl-bar dtl-bar--sub">' + bList.map(function (b) {
          var w = Math.max(4, (Math.max(1, b.endMs - b.startMs) / bSpan) * 100);
          return '<div class="dtl-seg dtl-seg--sub' + (b.active ? ' is-now' : '') + '" style="flex-grow:' + w.toFixed(2) + ';--seg-col:' + (LORD_COLORS[b.lord] || '#64748b') + '" title="' + lordName(m.lord) + '/' + lordName(b.lord) + ': ' + b.start + ' → ' + b.end + '">' +
            '<strong>' + lordName(b.lord).slice(0, 3) + '</strong><small>' + b.end.slice(0, 4) + '</small></div>';
        }).join('') + '</div>';
    };
    paintTlBhukti(activeMahaIdx);

    if (dashaEl.querySelectorAll) {
      var tlBtns = dashaEl.querySelectorAll('[data-tl-maha]');
      for (var ti = 0; ti < tlBtns.length; ti++) {
        tlBtns[ti].addEventListener('click', function () {
          var idx = parseInt(this.getAttribute('data-tl-maha'), 10) || 0;
          for (var j = 0; j < tlBtns.length; j++) {
            var on = tlBtns[j] === this;
            tlBtns[j].classList.toggle('is-selected', on);
            tlBtns[j].setAttribute('aria-selected', on ? 'true' : 'false');
          }
          paintTlBhukti(idx);
        });
      }
      var yrBtns = dashaEl.querySelectorAll('[data-dyr]');
      for (var yi = 0; yi < yrBtns.length; yi++) {
        yrBtns[yi].addEventListener('click', function () {
          dashaYearDays = parseFloat(this.getAttribute('data-dyr')) || 365.2425;
          renderDasha(res, input);
        });
      }
      var tree = dashaEl.querySelector('#kp-dasha-tree');
      if (tree && J.kpSubPeriods) {
        tree.addEventListener('click', function (ev) {
          var row = ev.target && ev.target.closest ? ev.target.closest('.dt-row') : null;
          if (!row) return;
          var node = row.parentNode;
          var childBox = node && node.querySelector ? node.querySelector('.dt-children') : null;
          var chev = row.querySelector ? row.querySelector('.dt-chev') : null;
          if (!childBox) return;
          var isOpen = !childBox.hidden;
          if (isOpen) {
            childBox.hidden = true;
            if (chev) chev.textContent = '▸';
            return;
          }
          var lvl = parseInt(node.getAttribute('data-lvl'), 10) || 1;
          if (!childBox.innerHTML && lvl < 5) {
            var fs = parseFloat(node.getAttribute('data-fs'));
            var fe = parseFloat(node.getAttribute('data-fe'));
            var parentLord = node.getAttribute('data-lord');
            var withTime = lvl >= 3;
            var kids = J.kpSubPeriods(parentLord, fs, fe, birthMs, nowMs, withTime);
            var lvlLbl = ['', 'Bhukti', 'Antara', 'Sookshma', 'Prana'][lvl] || '';
            childBox.innerHTML = kids.map(function (k) {
              var hasMore = lvl + 1 < 5;
              var cls = 'dt-row dt-row--l' + (lvl + 1) + (k.active ? ' is-active' : '');
              return '<div class="dt-node" data-lvl="' + (lvl + 1) + '" data-lord="' + k.lord + '" data-fs="' + k.fullStartMs + '" data-fe="' + k.endMs + '">' +
                (hasMore
                  ? '<button type="button" class="' + cls + '"><span class="dt-chev">▸</span><strong>' + lvlLbl + ': ' + lordName(k.lord) + '</strong><span class="t-num dt-dates">' + k.start + ' → ' + k.end + '</span>' + (k.active ? '<span class="badge badge--green">' + activeTxt + '</span>' : '') + '</button><div class="dt-children" hidden></div>'
                  : '<div class="' + cls + ' is-leaf"><strong>' + lvlLbl + ': ' + lordName(k.lord) + '</strong><span class="t-num dt-dates">' + k.start + ' → ' + k.end + '</span>' + (k.active ? '<span class="badge badge--green">' + activeTxt + '</span>' : '') + '</div>') +
                '</div>';
            }).join('');
          }
          childBox.hidden = false;
          if (chev) chev.textContent = '▾';
        });
      }
    }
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

  function renderVargasAndShadbala(res, input) {
    var PE = window.ProEngine;
    if (!PE) return;
    var esc = U.esc;
    if (vargasEl && PE.computeVargas) {
      var vData = PE.computeVargas(res);
      var paintVarga = function () {
        var cur = vData.charts[activeVargaId] || vData.charts.D9;
        var pills = vData.meta.map(function (m) {
          return '<button type="button" class="ts-btn' + (m.id === cur.id ? ' is-active' : '') + '" data-varga="' + m.id + '">' + m.id + '</button>';
        }).join('');
        var st = (E && E.getChartStyle) ? E.getChartStyle() : 'north';
        var svg = (E && E.vargaChartSvg) ? E.vargaChartSvg(cur, U.lang, st) : '';
        var pRows = cur.planets.map(function (p) {
          var vim = vData.vimshopaka[p.key];
          var extraCol = cur.div === 60 && p.shastiamsa
            ? '<td>' + esc(p.shastiamsa.name) + ' <span class="badge ' + (p.shastiamsa.nature === 'Benefic' ? 'badge--green' : 'badge--red') + '">' + esc(p.shastiamsa.nature) + '</span></td>'
            : '<td class="t-num">' + (vim != null ? vim + '/20' : '—') + '</td>';
          return '<tr><td><strong>' + lordName(p.key) + (p.retro ? ' <span class="badge badge--red">R</span>' : '') + '</strong></td>' +
            '<td>' + esc(p.signName) + '</td><td>' + lordName(p.signLord) + '</td><td class="t-num">H' + p.house + '</td>' + extraCol + '</tr>';
        }).join('');
        var focusIds = [
          ['D1', U.lang === 'hi' ? 'D1 लग्न' : (U.lang === 'or' ? 'D1 ଲଗ୍ନ' : 'D1 Lagna')],
          ['D9', U.lang === 'hi' ? 'D9 नवांश (विवाह)' : (U.lang === 'or' ? 'D9 ନବାଂଶ (ବିବାହ)' : 'D9 Navamsa (Marriage)')],
          ['D10', U.lang === 'hi' ? 'D10 दशांश (करियर)' : (U.lang === 'or' ? 'D10 ଦଶାଂଶ (କ୍ୟାରିଅର୍)' : 'D10 Dashamsa (Career)')],
          ['D12', U.lang === 'hi' ? 'D12 द्वादशांश' : (U.lang === 'or' ? 'D12 ଦ୍ୱାଦଶାଂଶ' : 'D12 Parents')],
          ['D24', U.lang === 'hi' ? 'D24 शिक्षा' : (U.lang === 'or' ? 'D24 ଶିକ୍ଷା' : 'D24 Study')],
          ['D60', 'D60 Shastiamsa']
        ];
        var focusBar = '<div class="varga-focus-bar" role="group" aria-label="Primary divisional charts">' +
          focusIds.map(function (fp) {
            return '<button type="button" class="varga-focus-btn' + (fp[0] === cur.id ? ' is-active' : '') + '" data-varga="' + fp[0] + '">' + fp[1] + '</button>';
          }).join('') + '</div>';
        var vargaHeading = U.lang === 'hi' ? 'षोडशवर्ग कुंडली (D9 नवांश · D10 दशांश · D1–D60)'
          : (U.lang === 'or' ? 'ଷୋଡ଼ଶବର୍ଗ ଚାର୍ଟ (D9 ନବାଂଶ · D10 ଦଶାଂଶ · D1–D60)'
            : (U.lang === 'hg' ? 'Divisional Charts: D9 Navamsa, D10 Dashamsa & D1–D60' : 'Shodashvarga Divisional Charts (D9 · D10 · D1–D60)'));
        vargasEl.innerHTML = '<div class="card"><h2>' + vargaHeading + '</h2>' +
          focusBar +
          '<div class="ts-bar" style="flex-wrap:wrap;margin-bottom:10px">' + pills + '</div>' +
          '<p class="muted" style="margin:0 0 10px;font-size:.84rem"><strong>' + esc(cur.title) + ':</strong> ' + esc(cur.focus) + ' · Asc <strong>' + esc(cur.ascSignName) + '</strong> · Vargottama (D1=D9): <span class="badge badge--green">' + esc(vData.vargottama.join(', ') || 'None') + '</span></p>' +
          '<div class="varga-split"><div class="varga-svg">' + svg + '</div>' +
          '<div class="table-scroll"><table class="planet-table planet-table--compact"><thead><tr><th>Planet</th><th>Sign</th><th>Lord</th><th>House</th><th>' + (cur.div === 60 ? 'D60 Deity' : 'Vimshopaka') + '</th></tr></thead><tbody>' + pRows + '</tbody></table></div></div></div>';
        if (vargasEl.querySelectorAll) {
          var vBtns = vargasEl.querySelectorAll('[data-varga]');
          for (var i = 0; i < vBtns.length; i++) {
            vBtns[i].addEventListener('click', function () {
              activeVargaId = this.getAttribute('data-varga') || 'D9';
              paintVarga();
            });
          }
        }
      };
      paintVarga();
    }
    if (shadbalaEl && PE.computeShadbala) {
      var sb = PE.computeShadbala(res, input, J);
      var sbRows = sb.rows.map(function (r) {
        var barW = Math.max(8, Math.min(100, Math.round(r.pctOfRequired * 0.72)));
        return '<tr><td><strong>' + lordName(r.planet) + '</strong> <small class="muted">#' + r.rank + '</small></td>' +
          '<td class="t-num">' + r.sthana + '</td><td class="t-num">' + r.dig + '</td><td class="t-num">' + r.kala + '</td>' +
          '<td class="t-num">' + r.chesta + '</td><td class="t-num">' + r.naisargika + '</td><td class="t-num">' + r.drik + '</td>' +
          '<td class="t-num"><strong>' + r.rupas + '</strong> / ' + r.requiredRupas + '</td>' +
          '<td><div class="sb-bar"><i class="' + (r.strong ? 'is-hi' : 'is-lo') + '" style="width:' + barW + '%"></i></div><small class="t-num">' + r.pctOfRequired + '%</small></td></tr>';
      }).join('');
      shadbalaEl.innerHTML = '<div class="card"><h2>Classical Shadbala (6-Fold Strength)</h2>' +
        '<div class="chip-row" style="margin-bottom:10px">' + chip('Strongest', lordName(sb.strongest), true) + chip('Weakest', lordName(sb.weakest)) + '</div>' +
        '<div class="table-scroll"><table class="planet-table planet-table--compact"><thead><tr><th>Planet</th><th>Sthana</th><th>Dig</th><th>Kala</th><th>Chesta</th><th>Nais.</th><th>Drik</th><th>Rupas/Req</th><th>Strength</th></tr></thead><tbody>' + sbRows + '</tbody></table></div>' +
        '<p class="form-note" style="margin:6px 0 0">' + esc(sb.note) + '</p></div>';
    }
  }

  function renderAspects(res) {
    var PE = window.ProEngine;
    if (!aspectsEl || !PE || !PE.computeAspectMatrix) return;
    var am = PE.computeAspectMatrix(res);
    var esc = U.esc;
    var hdr = '<tr><th></th>' + am.points.map(function (p) { return '<th>' + esc(p.label.slice(0, 2)) + '</th>'; }).join('') + '</tr>';
    var rows = am.points.map(function (r) {
      return '<tr><th>' + esc(r.label.slice(0, 2)) + '</th>' + am.points.map(function (c) {
        if (r.key === c.key) return '<td class="asp-self">—</td>';
        var a = am.matrix[r.key][c.key];
        if (!a) return '<td class="asp-none">·</td>';
        return '<td class="asp-' + a.tone + '" title="' + esc(r.label + ' ' + a.name + ' ' + c.label + ' (' + a.orb + '°)') + '">' + a.angle + '°</td>';
      }).join('') + '</tr>';
    }).join('');
    var hitsHtml = am.tightHits.map(function (h) {
      return '<span class="chip' + (h.tone === 'good' ? ' chip--gold' : '') + '">' + esc(h.a + ' ' + h.name + ' ' + h.b) + ' <small>(' + h.orb + '°)</small></span>';
    }).join('');
    aspectsEl.innerHTML = '<div class="chip-row" style="margin-bottom:10px">' + (hitsHtml || '<span class="muted">No tight major aspects</span>') + '</div>' +
      '<div class="table-scroll"><table class="asp-grid"><thead>' + hdr + '</thead><tbody>' + rows + '</tbody></table></div>';
  }

  function renderVarshaphalAndCalendar(res, input, opts) {
    var PE = window.ProEngine;
    if (!PE) return;
    var esc = U.esc;
    var tz = input.tzOffset == null ? 5.5 : input.tzOffset;
    var birthMs = Date.UTC(input.year, input.month - 1, input.day, input.hour, input.minute, input.second || 0) - tz * 3600000;
    if (varshaEl && PE.computeTajikaVarshaphal) {
      var vr = PE.computeTajikaVarshaphal(res, birthMs, Date.now(), input, opts, J);
      if (vr) {
        var st = (E && E.getChartStyle) ? E.getChartStyle() : 'north';
        var svg = (E && E.renderChartAnyStyle) ? E.renderChartAnyStyle(vr.varshaChart, U.lang, 'lagna', 1, st) : '';
        var pRows = Object.keys(vr.panchadhikari).map(function (k) {
          return '<div><dt>' + esc(k.replace(/([A-Z])/g, ' $1')) + '</dt><dd>' + lordName(vr.panchadhikari[k]) + '</dd></div>';
        }).join('');
        var sRows = vr.sahams.map(function (s) {
          return '<tr><td><strong>' + esc(s.name) + '</strong></td><td>' + esc(s.sign) + '</td><td class="t-num">' + esc(s.dms) + '</td><td class="t-num">H' + s.house + '</td></tr>';
        }).join('');
        var mRows = vr.muddaDasha.map(function (m) {
          return '<tr' + (m.active ? ' class="is-active-row"' : '') + '><td><strong>' + lordName(m.lord) + '</strong>' + (m.active ? ' <span class="badge badge--green">Active</span>' : '') + '</td><td class="t-num">' + m.days + 'd</td><td class="t-num">' + m.start + ' → ' + m.end + '</td></tr>';
        }).join('');
        varshaEl.innerHTML = '<div class="card"><h2>Tajika Varshaphal — Year ' + vr.runningYear + ' (Exact Solar Return)</h2>' +
          '<div class="chip-row" style="margin-bottom:10px">' + chip('Solar Return', vr.solarReturnLocal, true) + chip('Varsha Lagna', vr.varshaAsc) + chip('Muntha', vr.munthaSign + ' (H' + vr.munthaHouse + ')') + chip('Varshesha', lordName(vr.varshesha), true) + '</div>' +
          '<div class="varga-split"><div class="varga-svg">' + svg + '</div><div><h3 style="margin-top:0">Panchadhikari (5 Office Bearers)</h3><dl class="def-list">' + pRows + '</dl>' +
          '<h3>6 Key Tajika Sahams</h3><div class="table-scroll"><table class="planet-table planet-table--compact"><thead><tr><th>Saham</th><th>Sign</th><th>DMS</th><th>House</th></tr></thead><tbody>' + sRows + '</tbody></table></div></div></div>' +
          '<h3 style="margin-top:14px">Mudda Dasha (Annual Vimshottari)</h3><div class="table-scroll"><table class="planet-table planet-table--compact"><thead><tr><th>Lord</th><th>Days</th><th>Period</th></tr></thead><tbody>' + mRows + '</tbody></table></div></div>';
      }
    }
    if (calendarEl && PE.computeEventCalendar) {
      var cal = PE.computeEventCalendar(res, birthMs, Date.now(), input, opts, J);
      var cRows = cal.map(function (m) {
        return '<tr><td><strong>' + esc(m.label) + '</strong><br><small class="muted">' + esc(m.md + '/' + m.ad + '/' + m.pd) + '</small></td>' +
          '<td class="t-num">Ju H' + m.jupiterH + ' · Sa H' + m.saturnH + '</td>' +
          '<td class="t-num">' + m.scores.career + '%</td><td class="t-num">' + m.scores.wealth + '%</td><td class="t-num">' + m.scores.marriage + '%</td>' +
          '<td><span class="badge badge--green">' + esc(m.topArea + ' ' + m.topScore + '%') + '</span>' + (m.caution ? ' <span class="badge badge--red">' + esc(m.caution) + '</span>' : '') + '</td></tr>';
      }).join('');
      calendarEl.innerHTML = '<div class="card"><h2>12-Month Transit &amp; Dasha Event Calendar</h2>' +
        '<div class="table-scroll"><table class="planet-table planet-table--compact"><thead><tr><th>Month · DBA</th><th>Slow Transit</th><th>Career</th><th>Wealth</th><th>Marriage</th><th>Top Focus</th></tr></thead><tbody>' + cRows + '</tbody></table></div>' +
        '<p class="form-note" style="margin:6px 0 0">Scans active MD/AD/PD significators + monthly Jupiter/Saturn transits across your natal Placidus houses.</p></div>';
    }
  }

  function renderComparePanel(res, input, opts) {
    var PE = window.ProEngine;
    if (!compareEl || !PE || !PE.compareCharts) return;
    var esc = U.esc;
    var saved = (E && E.SavedCharts) ? E.SavedCharts.list() : [];
    var vaultOpts = saved.map(function (c, i) {
      return '<option value="' + i + '">' + esc(c.name + ' · ' + c.dob + ' ' + c.bt + ' · ' + c.city.split(',')[0]) + '</option>';
    }).join('');
    compareEl.innerHTML =
      '<div class="cmp-controls">' +
        (saved.length ? '<div class="field"><label for="cmp-saved">Pick from Client Vault</label><select id="cmp-saved"><option value="">— Select saved client —</option>' + vaultOpts + '</select></div>' : '') +
        '<div class="form-grid form-grid--3" style="margin-top:8px">' +
          '<div class="field"><label for="cmp-name">Partner / Client B Name</label><input id="cmp-name" type="text" placeholder="e.g. Priya"></div>' +
          '<div class="field"><label for="cmp-dob">DOB</label><input id="cmp-dob" type="date" value="1997-08-21"></div>' +
          '<div class="field"><label for="cmp-time">Time</label><input id="cmp-time" type="time" step="1" value="14:15:00"></div>' +
          '<div class="field"><label for="cmp-city">City</label><input id="cmp-city" type="text" value="Delhi"></div>' +
          '<div class="field" style="justify-content:flex-end"><button type="button" class="btn btn--gold btn--sm" id="cmp-run">Compare Charts</button></div>' +
        '</div>' +
      '</div><div id="cmp-out" style="margin-top:14px"></div>';
    var cmpSaved = compareEl.querySelector('#cmp-saved');
    var cmpName = compareEl.querySelector('#cmp-name');
    var cmpDob = compareEl.querySelector('#cmp-dob');
    var cmpTime = compareEl.querySelector('#cmp-time');
    var cmpCity = compareEl.querySelector('#cmp-city');
    var cmpRun = compareEl.querySelector('#cmp-run');
    var cmpOut = compareEl.querySelector('#cmp-out');
    function runCmp() {
      var dt = U.parseIso(cmpDob && cmpDob.value);
      var tm = U.parseTime(cmpTime && cmpTime.value);
      if (!dt || !tm) return;
      U.resolvePlace(cmpCity, cmpDob.value, cmpTime.value, function (place) {
        var bRes = J.kpChart({ year: dt.y, month: dt.m, day: dt.d, hour: tm[0], minute: tm[1], second: tm[2], tzOffset: place.tzOffset, lat: place.lat, lon: place.lon }, opts);
        var resCmp = PE.compareCharts(res, (nameEl && nameEl.value.trim()) || 'Chart A', bRes, (cmpName && cmpName.value.trim()) || 'Chart B');
        if (!resCmp || !cmpOut) return;
        var hits = resCmp.hits.map(function (h) {
          return '<span class="chip' + (h.tone === 'good' ? ' chip--gold' : '') + '">' + esc(h.a + ' ↔ ' + h.b + ': ' + h.aspect) + '</span>';
        }).join('');
        var ov = resCmp.overlay.map(function (o) {
          return '<tr><td><strong>' + esc(o.planet) + '</strong></td><td class="t-num">H' + o.inA + '</td><td class="t-num">H' + o.inB + '</td></tr>';
        }).join('');
        cmpOut.innerHTML = '<div class="kpc-bar"><div class="kpc-bar__top"><span>Harmony Score (Synastry)</span><strong>' + resCmp.score + '%</strong></div><div class="kpc-bar__track"><i class="' + (resCmp.score >= 70 ? 'is-hi' : (resCmp.score >= 50 ? 'is-good' : 'is-lo')) + '" style="width:' + resCmp.score + '%"></i></div></div>' +
          '<p style="margin:10px 0 6px"><strong>Lagna:</strong> ' + esc(resCmp.nameA + ' ' + resCmp.lagnaA + ' vs ' + resCmp.nameB + ' ' + resCmp.lagnaB) + ' · <strong>Moon:</strong> ' + esc(resCmp.moonA + ' vs ' + resCmp.moonB) + '</p>' +
          '<p style="margin:0 0 10px"><strong>Moon Relation:</strong> ' + esc(resCmp.moonRelation) + '</p>' +
          '<div class="chip-row" style="margin-bottom:10px">' + (hits || '<span class="muted">No tight inter-chart aspects</span>') + '</div>' +
          '<div class="table-scroll"><table class="planet-table planet-table--compact"><thead><tr><th>Planet</th><th>' + esc(resCmp.nameB) + ' in ' + esc(resCmp.nameA) + ' House</th><th>' + esc(resCmp.nameA) + ' in ' + esc(resCmp.nameB) + ' House</th></tr></thead><tbody>' + ov + '</tbody></table></div>';
      });
    }
    if (cmpSaved) {
      cmpSaved.addEventListener('change', function () {
        var idx = parseInt(this.value, 10);
        if (saved[idx]) {
          if (cmpName) cmpName.value = saved[idx].name || '';
          if (cmpDob) cmpDob.value = saved[idx].dob || '';
          if (cmpTime) cmpTime.value = saved[idx].bt || '12:00:00';
          if (cmpCity) cmpCity.value = saved[idx].city || 'Delhi';
          runCmp();
        }
      });
    }
    if (cmpRun) cmpRun.addEventListener('click', runCmp);
    if (window.PlacePicker && cmpCity) window.PlacePicker.attach(cmpCity);
  }

  function renderMultiSystem(res, input) {
    if (!msEl || !window.MultiSystem || !window.MultiSystem.analyze) return;
    var moon = res.planets.filter(function (p) { return p.key === 'moon'; })[0];
    var tz = input.tzOffset == null ? 5.5 : input.tzOffset;
    var birthMs = Date.UTC(input.year, input.month - 1, input.day, input.hour, input.minute, input.second || 0) - tz * 3600000;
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
      chip('2nd/7th Lords', lp.marakaLords.join(', ')),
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
    var gemRows = ga && ga.rankings ? ga.rankings.map(function (r) {
      var kpBadge = (typeof r.kpPureScore === 'number')
        ? ((r.kpPureScore > 0 ? '+' : '') + r.kpPureScore + ' <small class="muted">(' + esc(r.kpPureAdvice || '') + ')</small>')
        : '—';
      var vCls = r.verdict.indexOf('Highly') === 0 ? 'badge--green' : (r.verdict.indexOf('Avoid') === 0 ? 'badge--red' : '');
      return '<tr><td><strong>' + cap(r.planet) + '</strong><br><small class="muted">' + esc(r.stone) + '</small></td>' +
        '<td class="t-num"><strong>' + r.score + '</strong></td>' +
        '<td class="t-num">' + kpBadge + '</td>' +
        '<td><span class="badge ' + vCls + '">' + esc(r.verdict) + '</span>' + (r.kpPureDiffReason ? '<br><small class="muted">' + esc(r.kpPureDiffReason) + '</small>' : '') + '</td></tr>';
    }).join('') : '';
    var gemHtml = ga ? (
      '<p style="margin:0 0 6px"><strong>#1 Safe Hybrid Pick:</strong> ' + esc(ga.topPick.stone) + ' (' + cap(ga.topPick.planet) + ', Score ' + ga.topPick.score + ') · ' + esc(ga.topPick.metal) + ' · ' + esc(ga.topPick.finger) + ' · ' + esc(ga.topPick.day) + '</p>' +
      '<p style="margin:0 0 6px"><strong>Lagna Lord Stone:</strong> ' + esc(ga.lagnaStone.stone) + ' (' + esc(ga.lagnaStone.verdict) + ')</p>' +
      '<p style="margin:0 0 10px"><strong>Avoid (Pacify Only):</strong> ' + (ga.avoid.length ? ga.avoid.map(function (a) { return esc(a.stone) + ' (' + cap(a.planet) + ')'; }).join(', ') : 'None') + '</p>' +
      '<div class="table-scroll"><table class="planet-table planet-table--compact"><thead><tr><th>Planet / Stone</th><th>Safe Hybrid</th><th>KP Star+Sub (KP Vaani)</th><th>Verdict & Why Different</th></tr></thead><tbody>' + gemRows + '</tbody></table></div>'
    ) : '';
    var per = ms.personality;
    var perHtml = per ? (
      '<p style="margin:0 0 8px"><strong>' + esc(per.dominantEnergy) + '</strong> — ' + esc(per.summary) + '</p>' +
      '<p style="margin:0 0 6px"><strong>Strengths:</strong> ' + esc(per.strengths.join(' · ')) + '</p>' +
      '<p style="margin:0 0 6px"><strong>Watch-outs:</strong> ' + esc(per.watchOuts.join(' · ')) + '</p>' +
      '<p style="margin:0 0 4px"><strong>Communication:</strong> ' + esc(per.communication) + '</p>' +
      '<p style="margin:0 0 4px"><strong>Relationships:</strong> ' + esc(per.relationship) + '</p>' +
      '<p style="margin:0"><strong>Work Style:</strong> ' + esc(per.workStyle) + '</p>'
    ) : '<p class="muted">Unavailable</p>';
    var hp = ms.healthProfile;
    var hpHtml = hp ? (
      '<p style="margin:0 0 8px"><span class="badge ' + (hp.riskLevel.indexOf('Caution') === 0 ? 'badge--red' : (hp.riskLevel === 'Moderate' ? '' : 'badge--green')) + '">' + esc(hp.riskLevel) + '</span> · <strong>Dosha:</strong> ' + esc(hp.primaryDosha) + ' ' + hp.doshaPct[hp.primaryDosha] + '% / ' + esc(hp.secondaryDosha) + ' ' + hp.doshaPct[hp.secondaryDosha] + '%</p>' +
      '<p style="margin:0 0 8px">' + esc(hp.vitalityNote) + '</p>' +
      '<div class="table-scroll"><table class="planet-table planet-table--compact"><thead><tr><th>House / Sign</th><th>Body Area</th><th>Traditional Tendencies</th><th>Planets</th></tr></thead><tbody>' +
      hp.concerns.map(function (c) {
        return '<tr><td><strong>' + esc(c.role) + '</strong><br><small>' + esc(c.sign) + ' · Sub ' + esc(c.subLord) + ' · SAV ' + c.sav + '</small></td><td>' + esc(c.bodyArea) + '</td><td>' + esc(c.tendencies) + '</td><td>' + esc(c.planets.join(', ') || '—') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p style="margin:8px 0 4px"><strong>Preventive Routine (' + esc(hp.primaryDosha) + '):</strong> ' + esc(hp.preventiveTip) + '</p>' +
      '<p class="form-note" style="margin:4px 0 0">' + esc(hp.disclaimer) + '</p>'
    ) : '<p class="muted">Unavailable</p>';
    var jaim = ms.jaimini;
    var num = ms.numerology;

    // 7) KP 4-Step Theory (Sunil Gondhalekar)
    var fsRows = (res.scripts || []).map(function (sc) {
      var fs = sc.fourStep;
      if (!fs) return '';
      var ag = fs.nodeAgency ? ('<br><small class="muted">Agency: ' + esc([fs.nodeAgency.conjunct.length ? 'Conj ' + fs.nodeAgency.conjunct.join('/') : '', fs.nodeAgency.aspect.length ? 'Asp ' + fs.nodeAgency.aspect.join('/') : '', 'SL ' + cap(fs.nodeAgency.starLord), 'RL ' + cap(fs.nodeAgency.signLord)].filter(Boolean).join(' > ')) + '</small>') : '';
      return '<tr><td><strong>' + cap(sc.key) + '</strong>' + ag + '</td>' +
        '<td class="t-num">' + esc(fs.step1.join(',')) + '</td>' +
        '<td class="t-num">' + esc(fs.step2.join(',')) + '</td>' +
        '<td class="t-num">' + esc(fs.step3.join(',')) + '</td>' +
        '<td class="t-num"><strong>' + esc(cap(fs.step4Lord || '—')) + ':</strong> ' + esc(fs.step4.join(',')) + '</td></tr>';
    }).join('');

    // 8) Classical Sensitive & Blessed Degrees (BPHS + Jataka Parijata)
    var sp = ms.sensitivePoints;
    var spHtml = sp ? (
      '<div class="chip-row" style="margin-bottom:8px">' +
      chip('22nd Drekkana (Lagna)', sp.drekkana22_lagna.sign + ' (' + sp.drekkana22_lagna.lord + ')') +
      chip('22nd Drekkana (Moon)', sp.drekkana22_moon.sign + ' (' + sp.drekkana22_moon.lord + ')') +
      chip('64th Navamsa (Lagna)', sp.navamsa64_lagna.sign + ' (' + sp.navamsa64_lagna.lord + ')') +
      chip('64th Navamsa (Moon)', sp.navamsa64_moon.sign + ' (' + sp.navamsa64_moon.lord + ')') +
      '</div>' +
      '<p style="margin:0 0 6px"><strong>Traditional Sensitive Degrees (±1°, non-alarmist):</strong> ' + (sp.mrityuBhagaHits.length ? sp.mrityuBhagaHits.map(function (h) { return '<span class="badge">' + esc(h.point + ' ' + h.sign + ' ' + h.deg + '°' + (h.mitigated ? ' · Pushkara' : '')) + '</span>'; }).join(' ') : '<span class="badge badge--green">None active</span>') + '</p>' +
      '<p style="margin:0 0 6px"><strong>Pushkara Bhaga Blessings (±1°):</strong> ' + (sp.pushkaraBhagaHits.length ? sp.pushkaraBhagaHits.map(function (h) { return '<span class="badge badge--gold">' + esc(h.point + ' ' + h.sign + ' ' + h.deg + '° (PB ' + h.pbDeg + '°)') + '</span>'; }).join(' ') : '<span class="muted">None exact</span>') + '</p>' +
      '<p class="form-note" style="margin:4px 0 0">' + esc(sp.source) + ' — ' + esc(sp.note) + '</p>'
    ) : '';

    // 9) Live Prastarashtakavarga Kaksha (3°45' Micro-Timing)
    var ktRows = (ms.kakshaTransit || []).map(function (k) {
      return '<tr><td><strong>' + esc(k.planet) + '</strong></td><td>' + esc(k.sign + ' ' + k.deg + '°') + '</td><td>K' + k.kakshaNum + ' (' + esc(k.span) + ') · <strong>' + esc(k.kakshaLord) + '</strong></td>' +
        '<td><span class="badge ' + (k.bindu ? 'badge--green' : 'badge--red') + '">' + (k.bindu ? '1 Bindu ✓' : '0 Bindu') + '</span></td><td class="t-num">' + k.signBindus + '/8</td></tr>';
    }).join('');
    var ktHtml = ktRows ? (
      '<div class="table-scroll"><table class="planet-table planet-table--compact"><thead><tr><th>Transit</th><th>Deg</th><th>Kaksha (3°45′)</th><th>Bindu</th><th>Sign</th></tr></thead><tbody>' + ktRows + '</tbody></table></div>' +
      '<p class="form-note" style="margin:6px 0 0">Phaladeepika Prastarashtakavarga: 1 Bindu = Kaksha lord supports transit; 0 Bindu = slow/delayed window.</p>'
    ) : '<p class="muted">No live transit data.</p>';

    msEl.innerHTML =
      '<div class="card ms-sec"><h2>Multi-System Consensus (4/4 Agreement)</h2>' + barsHtml +
      '<div class="chip-row" style="margin-top:12px">' + chips.join('') + '</div>' + alertHtml + '</div>' +
      '<div class="grid grid--2" style="margin-top:14px">' +
      '<div class="card"><h2>Nature & Behaviour Profile</h2>' + perHtml + '</div>' +
      '<div class="card"><h2>Wellness & Routine Balance (Not Medical)</h2>' + hpHtml + '</div></div>' +
      '<div class="card ms-sec" style="margin-top:14px"><h2>Classical Sensitive & Blessed Degrees (BPHS · Jataka Parijata)</h2>' + spHtml + '</div>' +
      '<div class="grid grid--2" style="margin-top:14px">' +
      '<div class="card"><h2>KP 4-Step Theory (Final Arbiter)</h2><div class="table-scroll"><table class="planet-table planet-table--compact"><thead><tr><th>Planet</th><th>S1 (Self)</th><th>S2 (Star)</th><th>S3 (Sub)</th><th>S4 (Star of Sub)</th></tr></thead><tbody>' + fsRows + '</tbody></table></div><p class="form-note" style="margin:6px 0 0">Sunil Gondhalekar 4-Step Theory: Step 4 (Star Lord of Sub-Lord) decides final outcome; Rahu/Ketu follow Conj (≤3°20′) &gt; Asp &gt; Star &gt; Sign hierarchy.</p></div>' +
      '<div class="card"><h2>Live Ashtakavarga Kaksha (3°45′)</h2>' + ktHtml + '</div></div>' +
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
      '<div class="card"><h3>Hybrid Gemstone vs KP Vaani Score Audit</h3>' + gemHtml + '</div></div>';
  }

  function applyOffset(input, offsetSec) {
    if (!offsetSec) return input;
    var tz = input.tzOffset == null ? 5.5 : input.tzOffset;
    var utcMs = Date.UTC(input.year, input.month - 1, input.day, input.hour, input.minute, input.second || 0) - tz * 3600000 + offsetSec * 1000;
    var shifted = new Date(utcMs + tz * 3600000);
    return {
      year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate(),
      hour: shifted.getUTCHours(), minute: shifted.getUTCMinutes(), second: shifted.getUTCSeconds(),
      tzOffset: tz, lat: input.lat, lon: input.lon
    };
  }

  function renderSimpleInsights(res, input) {
    var LI = window.LifeInsights;
    if (!LI) return;
    var esc = U.esc;
    var moon = res.planets.filter(function (p) { return p.key === 'moon'; })[0];
    var tz = input.tzOffset == null ? 5.5 : input.tzOffset;
    var birthMs = Date.UTC(input.year, input.month - 1, input.day, input.hour, input.minute, input.second || 0) - tz * 3600000;
    var dba = J.kpDasha ? J.kpDasha(moon.lon, birthMs, Date.now(), dashaYearDays) : null;
    var ms = (window.MultiSystem && window.MultiSystem.analyze) ? window.MultiSystem.analyze({ kpChart: res, birthUtcMs: birthMs, nowMs: Date.now(), dasha: dba, birthDateStr: dateEl ? dateEl.value : '', name: nameEl ? nameEl.value.trim() : '' }) : null;

    var phaseEl = document.getElementById('li-phase-card');
    if (phaseEl && dba && dba.currentMaha) {
      var pct = Math.min(100, Math.max(0, dba.currentMaha.elapsedPct || 0));
      phaseEl.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2 style="margin:0">' +
        lordName(dba.currentMaha.lord) + ' Mahadasha · ' + lordName(dba.currentBhukti.lord) + ' Bhukti</h2><span class="li-tone-mixed">' + pct + '% elapsed</span></div>' +
        '<div class="dasha-prog" style="margin:8px 0 6px"><i style="width:' + pct + '%"></i></div>' +
        '<p class="muted" style="margin:0;font-size:.86rem">Maha: <strong>' + dba.currentMaha.start + ' – ' + dba.currentMaha.end + '</strong> · Bhukti: <strong>' + dba.currentBhukti.start + ' – ' + dba.currentBhukti.end + '</strong></p>';
    }

    var traitsEl = document.getElementById('li-traits');
    if (traitsEl && LI.computeTraitSnapshot) {
      traitsEl.innerHTML = LI.computeTraitSnapshot(res, U.lang).map(function (b) {
        return '<div class="li-trait-box"><strong>' + esc(b.label) + '</strong><span>' + esc(b.text) + '</span></div>';
      }).join('');
    }

    var ctxKey = 'dag_client_ctx_v2_' + [dateEl && dateEl.value || '', timeEl && timeEl.value || '', (cityEl && cityEl.value || '').trim().toLowerCase()].join('|');
    var ctxData = {};
    try { ctxData = JSON.parse(localStorage.getItem(ctxKey) || '{}') || {}; } catch (e) {}
    var saveCtx = function (k, v) { ctxData[k] = v; try { localStorage.setItem(ctxKey, JSON.stringify(ctxData)); } catch (e) {} };

    var msList = LI.computePastMilestones(res, dba, birthMs, Date.now(), J, U.lang);
    var verEl = document.getElementById('li-verify');
    if (verEl) {
      verEl.innerHTML = msList.length ? msList.map(function (m) {
        var opts = U.lang === 'hg' ? ['Haan, exact!', 'Thoda bahut', 'Nahi'] : ['Yes, exact!', 'Partially', 'No'];
        return '<div class="li-verify-item"><strong>' + esc(m.period) + ' · ' + esc(m.dashaLabel) + '</strong><p style="margin:4px 0 0;font-size:.82rem">' + esc(m.prompt) + '</p>' +
          '<div class="li-verify-btns">' + opts.map(function (o) {
            return '<button type="button" class="li-vbtn' + (ctxData['past_' + m.id] === o ? ' is-on' : '') + '" data-vkey="past_' + esc(m.id) + '" data-vval="' + esc(o) + '">' + esc(o) + '</button>';
          }).join('') + '</div></div>';
      }).join('') : '<p class="muted">No completed historical period to check yet.</p>';
      var vBtns = verEl.querySelectorAll ? verEl.querySelectorAll('[data-vkey]') : [];
      for (var vi = 0; vi < vBtns.length; vi++) {
        vBtns[vi].addEventListener('click', function () {
          var k = this.getAttribute('data-vkey'), v = this.getAttribute('data-vval');
          saveCtx(k, v); saveCtx('pastCheck', k.replace('past_', '') + ': ' + v);
          var sibs = this.parentNode.querySelectorAll('[data-vkey]');
          for (var s = 0; s < sibs.length; s++) sibs[s].classList.toggle('is-on', sibs[s] === this);
        });
      }
    }

    var hlEl = document.getElementById('li-health');
    if (hlEl && LI.computeHealthTendencies) {
      var ht = LI.computeHealthTendencies(res, ms && ms.healthProfile, U.lang);
      hlEl.innerHTML = '<p style="margin:0 0 8px"><strong>Dosha Balance:</strong> ' + esc(ht.dosha) + ' · <span class="badge">' + esc(ht.risk) + '</span></p>' +
        ht.items.map(function (it) {
          return '<div class="li-verify-item" style="margin-bottom:6px"><strong>' + esc(it.house + ' (' + it.planet + ') · ' + it.label) + '</strong><p style="margin:3px 0 0;font-size:.82rem">' + esc(it.tendency) + '</p></div>';
        }).join('') + '<p class="form-note" style="margin:6px 0 0">' + esc(ht.disclaimer) + '</p>';
    }

    var qEl = document.getElementById('li-questions');
    if (qEl && LI.buildClarifyingQuestions) {
      var qs = LI.buildClarifyingQuestions(msList, U.lang);
      qEl.innerHTML = qs.map(function (q) {
        return '<div class="li-verify-item"><strong>' + esc(q.label) + '</strong><div class="li-verify-btns">' +
          q.options.map(function (o) {
            return '<button type="button" class="li-vbtn' + (ctxData[q.id] === o ? ' is-on' : '') + '" data-qkey="' + esc(q.id) + '" data-qval="' + esc(o) + '">' + esc(o) + '</button>';
          }).join('') + '</div></div>';
      }).join('');
      var qBtns = qEl.querySelectorAll ? qEl.querySelectorAll('[data-qkey]') : [];
      for (var qi = 0; qi < qBtns.length; qi++) {
        qBtns[qi].addEventListener('click', function () {
          saveCtx(this.getAttribute('data-qkey'), this.getAttribute('data-qval'));
          var sibs = this.parentNode.querySelectorAll('[data-qkey]');
          for (var s = 0; s < sibs.length; s++) sibs[s].classList.toggle('is-on', sibs[s] === this);
        });
      }
    }

    var cEl = document.getElementById('li-cusps');
    if (cEl && LI.computeCuspReadings) {
      cEl.innerHTML = LI.computeCuspReadings(res, U.lang).map(function (c) {
        return '<div class="li-cusp-item"><div class="li-cusp-item__top"><strong>' + esc(c.title) + '</strong><span class="li-tone-' + c.tone + '">' + esc(c.subLord) + '</span></div><p>' + esc(c.reading) + '</p></div>';
      }).join('');
    }
    var KA = window.KpAdvanced;
    if (KA) {
      var rpEl = document.getElementById('li-remedy-pack');
      if (rpEl && KA.computeCompleteRemedyPack) {
        var pack = KA.computeCompleteRemedyPack(res, ms && ms.lalKitab, U.lang);
        if (pack) {
          var g = pack.primaryGemstone;
          var avoidHtml = pack.avoidGemstones.length
            ? '<p style="margin:8px 0 4px"><strong>Avoid / Do Not Wear:</strong> ' + pack.avoidGemstones.map(function (a) { return esc(a.stone) + ' (' + esc(a.planet) + ' — ' + esc(a.reason) + ')'; }).join(' · ') + '</p>'
            : '';
          rpEl.innerHTML = '<h2>' + (U.lang === 'hg' ? 'Free & Low-Cost Upay (No Pressure)' : 'Free & Low-Cost Practices First') + '</h2>' +
            '<h3 style="margin:6px 0;font-size:.95rem">' + (U.lang === 'hg' ? '1. Aaj Se Shuru Karein (₹0 Free Upay)' : '1. Start Today (Free Daily Practices — ₹0)') + '</h3>' +
            '<div class="chip-row" style="margin-bottom:10px">' + pack.dailyHabits.map(function (x) { return '<span class="chip chip--gold">' + esc(x) + '</span>'; }).join('') + '</div>' +
            '<h3 style="margin:10px 0 6px;font-size:.95rem">' + (U.lang === 'hg' ? '2. Lal Kitab Safe Cultural Habits (Free / Low-Cost)' : '2. Safe House-Based Cultural / Lal Kitab Habits') + '</h3>' +
            '<ul style="margin:0 0 10px;padding-left:1.2em;font-size:.86rem">' + pack.lalKitabRemedies.map(function (x) { return '<li style="margin-bottom:4px">' + esc(x) + '</li>'; }).join('') + '</ul>' +
            '<details class="kpc-settings-box" style="margin-top:8px"><summary>' + (U.lang === 'hg' ? 'Optional Traditional Gemstone Reference (kharidna zaroori nahi)' : 'Optional Traditional Gemstone Reference (no pressure to buy)') + '</summary>' +
              '<div class="li-trait-box" style="margin:8px 0 6px">' +
                '<strong>Optional Reference · ' + esc(g.planet) + ' (Hybrid ' + g.hybridScore + (typeof g.kpPureScore === 'number' ? ' · KP Pure ' + (g.kpPureScore > 0 ? '+' : '') + g.kpPureScore + ' ' + esc(g.kpPureAdvice) : '') + ')</strong>' +
                '<span><b>' + esc(g.stone) + '</b> · ' + esc(g.ratti) + ' · ' + esc(g.metal) + ' · ' + esc(g.finger) + ' · ' + esc(g.day) + '<br>' +
                'Budget Alternative (Uparatna): <b>' + esc(g.substitute) + '</b><br>' +
                'Mantra: <code id="li-gem-mantra">' + esc(g.mantra) + '</code> (' + esc(g.count) + ') <button type="button" class="li-vbtn" id="li-copy-mantra" style="margin-left:6px">Copy</button></span>' +
              '</div>' +
              avoidHtml +
            '</details>' +
            '<p class="form-note" style="margin:8px 0 0">' + esc(pack.note) + '</p>';
          var cpBtn = rpEl.querySelector && rpEl.querySelector('#li-copy-mantra');
          if (cpBtn) {
            cpBtn.addEventListener('click', function () {
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(g.mantra).then(function () { cpBtn.textContent = 'Copied ✓'; });
              }
            });
          }
        }
      }
      var trEl = document.getElementById('li-triggers');
      if (trEl && KA.computeTransitTriggers) {
        var trs = KA.computeTransitTriggers(res, dba, Date.now(), input, J.kpSettings({ ayanamsaMode: ayanEl && ayanEl.value, nodeMode: nodeEl && nodeEl.value }), J);
        trEl.innerHTML = '<h2>' + (U.lang === 'hg' ? 'Next 120 Days — Exact Timing Trigger Windows' : 'Next 120 Days — Exact Transit Degree Triggers') + '</h2>' +
          (trs.length
            ? '<div class="table-scroll"><table class="planet-table planet-table--compact"><thead><tr><th>Window</th><th>Transit Trigger</th><th>Life Area</th></tr></thead><tbody>' +
              trs.map(function (t) {
                return '<tr><td class="t-num"><strong>' + esc(t.start) + ' → ' + esc(t.end) + '</strong></td><td>' + esc(t.planet) + '</td><td>' + esc(t.note) + '</td></tr>';
              }).join('') + '</tbody></table></div>'
            : '<p class="muted">No exact major cusp degree crossings in the next 120 days.</p>');
      }
      var cilEl = document.getElementById('kp-cil-panel');
      if (cilEl && KA.computeCuspalInterlinks) {
        var cil = KA.computeCuspalInterlinks(res);
        if (cil) {
          var exHtml = cil.exceptions.length
            ? '<div class="note-box" style="margin-bottom:10px"><strong>KP Reader IV/V Exceptions (Retro / Node Override):</strong><ul style="margin:6px 0 0;padding-left:1.2em">' +
              cil.exceptions.map(function (e) { return '<li><strong>' + esc(e.planet + ' — ' + e.kind) + ':</strong> ' + esc(e.note) + '</li>'; }).join('') + '</ul></div>'
            : '';
          cilEl.innerHTML = '<h2>Cuspal Interlinks (Khullar CIL) &amp; KP Exceptions</h2>' + exHtml +
            '<div class="table-scroll"><table class="planet-table planet-table--compact"><thead><tr><th>Cusp</th><th>SL → Star(SL) → SSL</th><th>Houses</th><th>Verdict</th></tr></thead><tbody>' +
            cil.links.map(function (l) {
              var cls = l.verdict.indexOf('Promised') === 0 || l.verdict === 'Supportive' ? 'badge--green' : (l.verdict.indexOf('Weak') === 0 ? 'badge--red' : '');
              return '<tr><td><strong>H' + l.house + '</strong> ' + esc(l.area) + '</td><td>' + esc(l.subLord + ' → ' + l.starOfSub + ' → ' + l.ssl) + '</td><td class="t-num">' + esc(l.linkedHouses.join(',')) + '</td><td><span class="badge ' + cls + '">' + esc(l.verdict) + '</span>' + (l.retroNote ? '<br><small class="muted">' + esc(l.retroNote) + '</small>' : '') + '</td></tr>';
            }).join('') + '</tbody></table></div>';
        }
      }
    }
    var askGuruBtn = document.getElementById('li-ask-guru');
    if (askGuruBtn && askAiEl) askGuruBtn.href = askAiEl.href;
    var consultCta = document.getElementById('li-consult-cta');
    if (consultCta && window.DAG_CONSULT_WA) consultCta.href = 'https://wa.me/' + String(window.DAG_CONSULT_WA).replace(/\D+/g, '');
  }

  function renderAllFromInput(input, opts, doSave) {
    var effInput = applyOffset(input, sliceOffsetSec);
    var res = J.kpChart(effInput, opts);
    var rp = J.kpRuling(effInput, opts);
    chart = res;
    lastInput = effInput;
    renderSummary(res);
    if (chartSvgEl && E && E.renderChartSwitcher) E.renderChartSwitcher(chartSvgEl, res, U.lang);
    else if (chartSvgEl && E && E.northChartSvg) chartSvgEl.innerHTML = E.northChartSvg(res, U.lang);
    renderPlanets(res);
    renderCusps(res);
    renderRuling(rp);
    renderSig(houseSel ? (+houseSel.value || 1) : 1);
    renderDasha(res, effInput);
    renderTransit(res, effInput);
    renderVargasAndShadbala(res, effInput);
    renderAspects(res);
    renderVarshaphalAndCalendar(res, effInput, opts);
    renderComparePanel(res, effInput, opts);
    renderMultiSystem(res, effInput);
    renderSimpleInsights(res, effInput);
    if (doSave) {
      var tsBar = document.getElementById('kp-timeslice');
      if (tsBar && !tsBar.dataset.bound) {
        tsBar.dataset.bound = '1';
        tsBar.addEventListener('click', function (ev) {
          var b = ev.target && ev.target.closest ? ev.target.closest('[data-ts]') : null;
          if (!b || !baseInputRef) return;
          var val = b.getAttribute('data-ts');
          sliceOffsetSec = val === '0' ? 0 : (sliceOffsetSec + parseInt(val, 10));
          renderAllFromInput(baseInputRef, opts, false);
        });
      }
    }
  }
  var baseInputRef = null;

  function run(scroll) {
    var dt = U.parseIso(dateEl && dateEl.value);
    var tm = U.parseTime(timeEl && timeEl.value);
    if (!dt || !tm) { alert(S.alertDateTime); return; }
    var opts = J.kpSettings({ ayanamsaMode: ayanEl && ayanEl.value, nodeMode: nodeEl && nodeEl.value });
    U.resolvePlace(cityEl, dateEl.value, timeEl.value, function (place) {
      try {
        sliceOffsetSec = 0;
        var input = {
          year: dt.y, month: dt.m, day: dt.d, hour: tm[0], minute: tm[1], second: tm[2],
          tzOffset: place.tzOffset, lat: place.lat, lon: place.lon
        };
        baseInputRef = input;
        renderAllFromInput(input, opts, true);
        if (result) result.hidden = false;
        U.setUrl('/kp/', params());
        if (E && E.SavedCharts) {
          E.SavedCharts.save({
            name: nameEl ? nameEl.value.trim() : '',
            dob: dateEl.value, bt: timeEl.value,
            city: cityEl ? cityEl.value.trim() : 'Delhi',
            lat: place.lat, lon: place.lon, tz: place.tz, ayanamsaMode: opts.ayanamsaMode, nodeMode: opts.nodeMode
          });
          E.SavedCharts.render(savedEl, loadSaved, U.lang);
        }
        if (askAiEl || reportEl) {
          var bp = params();
          bp.mode = 'birth';
          if (isFinite(place.lat) && isFinite(place.lon)) { bp.lat = place.lat; bp.lon = place.lon; if (place.tz) bp.tz = place.tz; }
          if (askAiEl) askAiEl.href = U.url('/kp-chat/', bp);
          var liAskEl = document.getElementById('li-ask-guru');
          if (liAskEl && askAiEl) liAskEl.href = askAiEl.href;
          if (reportEl) { bp.report = '1'; reportEl.href = U.url('/kp-chat/', bp); }
        }
        if (scroll && result && result.scrollIntoView) result.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (err) {
        alert(S.errCalc);
      }
    });
  }

  function renderHoraryVerdictHtml(seg, j, castLabel) {
    var def = function (k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; };
    var aiLabel = U.lang === 'hi' ? 'इस प्रश्न पर गुरु जी से पूछें →' : (U.lang === 'or' ? 'AI ଗୁରୁଙ୍କୁ ପଚାରନ୍ତୁ →' : (U.lang === 'hg' ? 'Is sawal par Guru Ji se Puchein →' : 'Ask Guru Ji With This Question →'));
    var qSel = document.getElementById('kph-question');
    var qKey = (qSel && qSel.value) || 'job';
    var aiHref = U.url('/kp-chat/', { mode: 'horary', h: seg.n, qKey: qKey, city: (cityEl && cityEl.value.trim()) || 'Delhi' });
    var html = '<div class="kp-horary">' +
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

    if (j) {
      var vCls = j.verdict === 'YES' ? 'kph-badge--yes' : (j.verdict === 'DELAY' ? 'kph-badge--delay' : 'kph-badge--no');
      var rpText = j.rpCheck.fit === 'both'
        ? 'Both Sub Lord & Star Lord match Ruling Planets (firm confirmation).'
        : (j.rpCheck.fit === 'one'
          ? 'One of the two (Sub Lord / Star Lord) matches Ruling Planets — proceed carefully.'
          : 'Neither judge is in Ruling Planets — double-check question, number, time and city (verdict unchanged).');
      var joinTxt = (j.rpCheck.joiningNodes && j.rpCheck.joiningNodes.length)
        ? ' · Nodes joining RP: ' + j.rpCheck.joiningNodes.map(function (n) { return lordName(n.lord); }).join(', ')
        : '';
      var sunTxt = j.rpCheck.sunriseLocal
        ? ('Weekday basis: sunrise ' + j.rpCheck.sunriseLocal + (j.rpCheck.beforeSunrise ? ' (before sunrise → previous day lord)' : ''))
        : 'Weekday basis: calendar day';

      html += '<div class="kph-verdict">' +
        '<div class="kph-verdict__head">' +
          '<div><small class="muted">' + U.esc(castLabel) + '</small><h3 style="margin:2px 0 0">' + U.esc(j.questionLabel) + '</h3></div>' +
          '<span class="kph-badge ' + vCls + '">' + j.verdict + '</span>' +
        '</div>' +
        '<p class="kph-msg">' + U.esc(j.gentleMessage) + '</p>' +
        '<div class="kph-chain">' +
          '<span><strong>Cusp ' + j.cusp + '</strong></span> → ' +
          '<span>Sub: <strong>' + lordName(j.subLord) + '</strong></span> → ' +
          '<span>Star: <strong>' + lordName(j.starOfSub) + '</strong></span> → ' +
          '<span>Delivers: <strong>' + (j.resultHouses.join(', ') || '—') + '</strong></span>' +
        '</div>' +
        '<p class="muted" style="margin:8px 0 0;font-size:.82rem">Favourable: <strong>' + j.fav.join(', ') + '</strong> (hit: ' + (j.favHits.join(', ') || 'none') + ') · Negating: <strong>' + j.neg.join(', ') + '</strong> (hit: ' + (j.negHits.join(', ') || 'none') + ')</p>' +
        (j.emptyNote ? '<p class="muted" style="margin:6px 0 0;font-size:.8rem">ℹ ' + U.esc(j.emptyNote) + '</p>' : '') +
        (j.altViewNote ? '<p class="muted" style="margin:6px 0 0;font-size:.8rem">ℹ ' + U.esc(j.altViewNote) + '</p>' : '') +
        '<div class="kph-rp"><strong>Ruling Planets Check:</strong> ' + U.esc(rpText) + U.esc(joinTxt) + '<br><small class="muted">' + U.esc(sunTxt) + '</small></div>';

      if (j.timing) {
        var tpLabel = j.timing.timingPlanets.length
          ? j.timing.timingPlanets.map(lordName).join(', ')
          : ('No favourable planet in RP — check favourable periods: ' + j.timing.transitHints.map(function (t) { return lordName(t.planet); }).join(', '));
        html += '<div class="kph-timing"><strong>Timing Guide (Period only, not a fixed date):</strong> ' + U.esc(tpLabel) +
          (j.timing.transitHints.length
            ? '<ul style="margin:6px 0 0;padding-left:18px;font-size:.82rem">' + j.timing.transitHints.map(function (t) {
                return '<li><strong>' + lordName(t.planet) + '</strong>' + (t.weekday ? ' (' + t.weekday + ')' : '') +
                  (t.sunSigns.length ? ' · Sun in ' + t.sunSigns.join(' / ') : '') +
                  ' · Moon stars: ' + t.stars.join(', ') + '</li>';
              }).join('') + '</ul>'
            : '') +
          '</div>';
      }
      html += '<p class="kph-note">⚠ ' + U.esc(j.practicalNote) + '</p></div>';
    }
    html += '<div style="margin-top:14px"><a class="btn btn--gold btn--sm" href="' + aiHref + '">' + aiLabel + '</a></div>';
    return html;
  }

  function showHorary(num, scroll) {
    var seg = J.kpHorary(num);
    if (!seg) { alert(S.horary.alert); return; }
    var qSel = document.getElementById('kph-question');
    var qKey = (qSel && qSel.value) || 'job';
    var paint = function (place, fallbackUsed) {
      var j = null, castLabel = '';
      if (place && J.kpHoraryChart && J.kpJudgeQuestion) {
        try {
          var now = new Date();
          var locMs = now.getTime() + place.tzOffset * 3600000;
          var d = new Date(locMs);
          var opts = J.kpSettings({ ayanamsaMode: ayanEl && ayanEl.value, nodeMode: nodeEl && nodeEl.value });
          var hInput = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour: d.getUTCHours(), minute: d.getUTCMinutes(), second: d.getUTCSeconds(), tzOffset: place.tzOffset, lat: place.lat, lon: place.lon };
          var hc = J.kpHoraryChart(num, hInput, opts);
          if (hc) {
            j = J.kpJudgeQuestion(hc, hc.ruling, qKey, hc.dasha);
            castLabel = 'Cast now: ' + d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0') + ' ' + String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') + ' · ' + (place.label || (cityEl && cityEl.value.trim()) || 'Delhi') + (fallbackUsed ? ' (set city above for exact cusps)' : '');
          }
        } catch (err) {}
      }
      hResult.innerHTML = renderHoraryVerdictHtml(seg, j, castLabel);
      hResult.hidden = false;
      if (scroll && hResult.scrollIntoView) hResult.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (cityEl && cityEl.value.trim() && U.resolvePlace) {
      var today = new Date();
      var dStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
      var tStr = String(today.getHours()).padStart(2, '0') + ':' + String(today.getMinutes()).padStart(2, '0');
      U.resolvePlace(cityEl, dStr, tStr, function (place) { paint(place, false); });
    } else {
      paint(null, false);
    }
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
    var settings = J.kpSettings(item);
    if (ayanEl) ayanEl.value = settings.ayanamsaMode;
    if (nodeEl) nodeEl.value = settings.nodeMode;
    if (nameEl) nameEl.value = item.name || '';
    if (dateEl) dateEl.value = item.dob || '';
    if (timeEl) timeEl.value = item.bt || '10:00';
    if (cityEl) {
      cityEl.value = item.city || 'Delhi';
      if (cityEl.dataset) {
        delete cityEl.dataset.placeLabel;
        delete cityEl.dataset.lat;
        delete cityEl.dataset.lon;
        delete cityEl.dataset.tz;
      }
      if (item.lat != null && item.lon != null && isFinite(item.lat) && isFinite(item.lon) && cityEl.dataset) {
        cityEl.dataset.placeLabel = item.city;
        cityEl.dataset.lat = String(item.lat);
        cityEl.dataset.lon = String(item.lon);
        if (item.tz) cityEl.dataset.tz = item.tz;
      }
    }
    run(true);
  }

  // Simple View (default) <-> Pro KP View toggle
  var simplePanel = document.getElementById('kp-simple-panel');
  var proPanel = document.getElementById('kp-pro-panel');
  var viewBtns = document.querySelectorAll ? document.querySelectorAll('[data-kp-view]') : [];
  function applyKpView(mode) {
    var isPro = mode === 'pro';
    if (simplePanel) simplePanel.hidden = isPro;
    if (proPanel) proPanel.hidden = !isPro;
    for (var vi = 0; vi < viewBtns.length; vi++) viewBtns[vi].classList.toggle('is-on', viewBtns[vi].getAttribute('data-kp-view') === (isPro ? 'pro' : 'simple'));
    try { localStorage.setItem('dag_kp_view', isPro ? 'pro' : 'simple'); } catch (e) {}
  }
  if (viewBtns.length) {
    var initView = 'simple';
    try { initView = localStorage.getItem('dag_kp_view') === 'pro' ? 'pro' : 'simple'; } catch (e) {}
    applyKpView(initView);
    for (var vb = 0; vb < viewBtns.length; vb++) {
      viewBtns[vb].addEventListener('click', function () { applyKpView(this.getAttribute('data-kp-view')); });
    }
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

  // 1-Tap Demo Chart & Private Client Notes (localStorage)
  var demoBtn = document.getElementById('kp-demo');
  if (demoBtn) {
    demoBtn.addEventListener('click', function () {
      if (nameEl) nameEl.value = 'Demo Chart (Sample)';
      if (dateEl) dateEl.value = '1995-05-15';
      if (timeEl) timeEl.value = '10:30:15';
      if (cityEl) {
        cityEl.value = 'Delhi';
        if (cityEl.dataset) {
          cityEl.dataset.placeLabel = 'Delhi, India';
          cityEl.dataset.lat = '28.6139';
          cityEl.dataset.lon = '77.2090';
          cityEl.dataset.tz = 'Asia/Kolkata';
        }
      }
      run(true);
    });
  }
  var notesEl = document.getElementById('kp-notes');
  var notesStatusEl = document.getElementById('kp-notes-status');
    function notesKey() {
    return 'dag_notes_' + [dateEl && dateEl.value || '', timeEl && timeEl.value || '', (cityEl && cityEl.value || '').trim().toLowerCase()].join('|');
  }
  function currentVaultId(dob, bt, city, place) {
    if (!E || !E.SavedCharts) return null;
    var list = E.SavedCharts.list();
    for (var i = 0; i < list.length; i++) {
      if (list[i].dob === dob && list[i].bt === bt && String(list[i].city || '').toLowerCase().trim() === String(city || '').toLowerCase().trim()) return list[i].id;
    }
    return null;
  }
  function loadNotes() {
    if (!notesEl) return;
    try { notesEl.value = (window.localStorage && window.localStorage.getItem(notesKey())) || ''; } catch (e) {}
    if (tagEl && E && E.SavedCharts) {
      var id = currentVaultId(dateEl && dateEl.value, timeEl && timeEl.value, cityEl && cityEl.value);
      var hit = id ? E.SavedCharts.list().filter(function (x) { return x.id === id; })[0] : null;
      tagEl.value = (hit && hit.tag) || '';
    }
    if (notesStatusEl) notesStatusEl.textContent = '';
  }
  if (tagEl) {
    tagEl.addEventListener('change', function () {
      if (!E || !E.SavedCharts || !E.SavedCharts.setTag) return;
      var id = currentVaultId(dateEl && dateEl.value, timeEl && timeEl.value, cityEl && cityEl.value);
      if (id) {
        E.SavedCharts.setTag(id, tagEl.value);
        E.SavedCharts.render(savedEl, loadSaved, U.lang);
        if (notesStatusEl) notesStatusEl.textContent = '✓ Tag updated';
      }
    });
  }
  if (notesEl) {
    var notesTimer = null;
    notesEl.addEventListener('input', function () {
      if (notesTimer) clearTimeout(notesTimer);
      notesTimer = setTimeout(function () {
        try {
          if (window.localStorage) window.localStorage.setItem(notesKey(), notesEl.value);
          if (notesStatusEl) notesStatusEl.textContent = '✓ Saved locally (private)';
        } catch (e) {}
      }, 260);
    });
    form.addEventListener('submit', function () { setTimeout(loadNotes, 80); });
  }
  loadNotes();

  if (window.PlacePicker && cityEl) window.PlacePicker.attach(cityEl);

  // URL से पूर्व-भरण: कुंडली (dob, bt, city, name) और होररी (h)
  var qDob = U.param('dob'), qBt = U.param('bt'), qCity = U.param('city'), qName = U.param('name'), qH = U.param('h');
  var querySettings = J.kpSettings({ ayanamsaMode: U.param('ayanamsa'), nodeMode: U.param('nodeMode') });
  if (ayanEl) ayanEl.value = querySettings.ayanamsaMode;
  if (nodeEl) nodeEl.value = querySettings.nodeMode;
  if (cityEl && cityEl.dataset && U.param('lat') !== '' && U.param('lat') != null && U.param('lon') !== '' && U.param('lon') != null) {
    cityEl.dataset.placeLabel = qCity || cityEl.value;
    cityEl.dataset.lat = U.param('lat');
    cityEl.dataset.lon = U.param('lon');
    if (U.param('tz')) cityEl.dataset.tz = U.param('tz');
  }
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
