// कुंडली पेज: फ़ॉर्म → गणना → उत्तर भारतीय शैली का चार्ट + विवरण (hi / en / hg)
(function () {
  'use strict';
  var A = window.Astro;
  var form = document.getElementById('kundli-form');
  if (!A || !form) return;

  var lang = document.body.getAttribute('data-lang') || 'hi';
  var I = (window.KUNDLI_I18N && (window.KUNDLI_I18N[lang] || window.KUNDLI_I18N.en)) || window.KUNDLI_I18N.hi;
  var PREFIX = { en: '', hg: '/hinglish', hi: '/hi', or: '/or' }[lang] || '';
  // GitHub Pages preview subpath support
  var path = location.pathname;
  var base = path.indexOf('/rashigyan/') === 0 ? '/rashigyan' : '';

  function fmt(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
  }

  var HOUSE_CENTER = [
    [200, 100], [100, 50], [50, 100], [100, 200], [50, 300], [100, 350],
    [200, 300], [300, 350], [350, 300], [300, 200], [350, 100], [300, 50]
  ];

  function navamsaSign(lon) {
    var norm = ((lon % 360) + 360) % 360;
    var sign = Math.floor(norm / 30);
    var part = Math.min(8, Math.floor((norm % 30) / (30 / 9)));
    var start = [0, 9, 6, 3][sign % 4];
    return (start + part) % 12;
  }

  function chartSVG(asc, placements, ariaLabel, centerTag) {
    var byHouse = {};
    placements.forEach(function (pl) {
      (byHouse[pl.house] = byHouse[pl.house] || []).push(pl.abbr);
    });
    var s = '<svg viewBox="0 0 400 400" role="img" aria-label="' + ariaLabel + '">';
    s += '<rect x="4" y="4" width="392" height="392" fill="#fcfaf5" stroke="#b58b3e" stroke-width="1.5" rx="4"/>';
    s += '<polygon points="200,4 300,104 200,204 100,104" fill="rgba(181,139,62,.09)"/>';
    s += '<g stroke="#b58b3e" stroke-width="1.1" opacity=".75">';
    s += '<line x1="0" y1="0" x2="400" y2="400"/><line x1="400" y1="0" x2="0" y2="400"/>';
    s += '<path d="M200 0 L400 200 L200 400 L0 200 Z" fill="none"/>';
    s += '</g>';
    for (var h = 0; h < 12; h++) {
      var rashi = (asc + h) % 12;
      var c = HOUSE_CENTER[h];
      s += '<text x="' + c[0] + '" y="' + (c[1] + 26) + '" text-anchor="middle" font-size="11" font-weight="600" fill="#8f6b24" font-family="JetBrains Mono, monospace">' + I.nums[rashi] + '</text>';
      var pls = byHouse[h + 1] || [];
      if (pls.length) {
        var startY = c[1] - (pls.length - 1) * 8 + 2;
        pls.forEach(function (ab, i) {
          s += '<text x="' + c[0] + '" y="' + (startY + i * 16) + '" text-anchor="middle" font-size="14" font-weight="600" fill="#12203a" font-family="JetBrains Mono, monospace">' + ab + '</text>';
        });
      }
      if (h === 0) {
        s += '<text x="' + c[0] + '" y="' + (c[1] - 34) + '" text-anchor="middle" font-size="10" fill="#173b33" letter-spacing="1.2" font-family="Mukta, sans-serif">' + (centerTag || I.lagna) + '</text>';
      }
    }
    s += '</svg>';
    return s;
  }

  function fmtDate(d) {
    return d.getUTCDate() + ' ' + I.months[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  }
  function tithiText(t) {
    if (!I.tithis) return t.label;
    var paksha = I.paksha[t.index < 15 ? 0 : 1];
    var name = t.index === 29 ? I.amavasya : I.tithis[t.index % 15];
    return paksha + ' ' + name;
  }

  function degStr(p) {
    var d = Math.floor(p.degInSign);
    var m = Math.floor((p.degInSign - d) * 60);
    return d + '° ' + String(m).padStart(2, '0') + "'";
  }

  function render(res, name) {
    var el = document.getElementById('kundli-result');
    if (el) el.hidden = false;
    var who = name ? '<p class="muted">' + I.birthWord + ': <strong>' + name.replace(/[<>&]/g, '') + '</strong></p>' : '';
    var rashiName = function (idx) { return I.rashis[idx]; };
    var nakName = function (idx) { return I.nakshatras[idx]; };

    var d1Label = lang === 'hi' ? 'D1 लग्न कुंडली' : (lang === 'or' ? 'D1 ଲଗ୍ନ କୁଣ୍ଡଳୀ' : 'D1 North Indian birth chart');
    document.getElementById('k-chart').innerHTML = chartSVG(
      res.ascRashi,
      res.planets.map(function (p, i) { return { house: p.house, abbr: I.abbr[i] }; }),
      d1Label,
      I.lagna
    );
    var d9El = document.getElementById('k-chart-d9');
    if (d9El && typeof res.asc === 'number') {
      var d9Asc = navamsaSign(res.asc);
      var d9Label = lang === 'hi' ? 'D9 नवमांश कुंडली' : (lang === 'or' ? 'D9 ନବାଂଶ କୁଣ୍ଡଳୀ' : 'D9 Navamsa chart');
      d9El.innerHTML = chartSVG(
        d9Asc,
        res.planets.map(function (p, i) {
          var s9 = navamsaSign(p.lon);
          return { house: ((s9 - d9Asc + 12) % 12) + 1, abbr: I.abbr[i] };
        }),
        d9Label,
        'D9'
      );
    }

    var HI_PLANETS = ['सूर्य', 'चन्द्र', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'राहु', 'केतु'];
    var lordName = function (name) {
      var idx = HI_PLANETS.indexOf(name);
      return (idx !== -1 && I.planets && I.planets[idx]) ? I.planets[idx] : name;
    };

    var simpleEl = document.getElementById('k-simple');
    var kpChatLink = base + PREFIX + '/kp-chat/';
    var waShareLbl = lang === 'hi' ? '📲 WhatsApp पर शेयर करें' : (lang === 'hg' ? '📲 WhatsApp par Share' : (lang === 'or' ? '📲 WhatsApp ରେ ସେୟାର କରନ୍ତୁ' : '📲 Share on WhatsApp'));
    var waIncLbl = lang === 'hi' ? 'जन्म विवरण शामिल करें' : (lang === 'hg' ? 'Birth details include karein' : (lang === 'or' ? 'ଜନ୍ମ ତଥ୍ୟ ଯୋଡ଼ନ୍ତୁ' : 'Include birth details'));
    if (simpleEl && I.simpleDesc) {
      simpleEl.innerHTML =
        '<h2 class="k-simple__title">' + (I.simpleTitle || 'Your Chart in Plain Words') + '</h2>' +
        '<p class="k-simple__text">' + fmt(I.simpleDesc, {
          asc: rashiName(res.ascRashi),
          moon: rashiName(res.moonRashi),
          nak: nakName(res.moonNakshatra),
          pada: res.moonPada,
          dasha: lordName(res.currentDasha.lord),
          dStart: fmtDate(res.currentDasha.start),
          dEnd: fmtDate(res.currentDasha.end)
        }) + '</p>' +
        '<p class="k-simple__habit">' + (I.simpleHabit || '') + '</p>' +
        '<div class="k-simple__actions">' +
          '<a class="btn btn--gold btn--sm" href="' + kpChatLink + '">' + (I.simpleAsk || I.gemLink) + '</a>' +
          '<button type="button" class="btn btn--line btn--sm" id="k-wa-share">' + waShareLbl + '</button>' +
        '</div>' +
        '<label class="dag-wa-opt"><input type="checkbox" id="k-wa-inc"><span>' + waIncLbl + '</span></label>';
      var kWaBtn = document.getElementById('k-wa-share');
      if (kWaBtn && kWaBtn.addEventListener) {
        kWaBtn.addEventListener('click', function () {
          var incEl = document.getElementById('k-wa-inc');
          var inc = !!(incEl && incEl.checked);
          var lines = [
            'Dheeraj Astro Guru — Kundli Summary',
            I.labels.asc + ': ' + rashiName(res.ascRashi),
            I.labels.moon + ': ' + rashiName(res.moonRashi) + ' (' + nakName(res.moonNakshatra) + ')',
            I.labels.dasha + ': ' + lordName(res.currentDasha.lord)
          ];
          if (inc) {
            var dobVal = (form.year.value || '') + '-' + String(form.month.value || '').padStart(2, '0') + '-' + String(form.day.value || '').padStart(2, '0');
            var btVal = String(form.hour.value || '').padStart(2, '0') + ':' + String(form.minute.value || '').padStart(2, '0');
            var cVal = form.city ? String(form.city.value || '').trim() : '';
            lines.push((name ? name + ' · ' : '') + dobVal + ' ' + btVal + (cVal ? ' · ' + cVal : ''));
          }
          lines.push('https://dheerajastroguru.pages.dev' + PREFIX + '/kundli/');
          if (window.open) window.open('https://wa.me/?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
        });
      }
    }

    document.getElementById('k-basic').innerHTML =
      '<div class="def-list">' +
      '<div><dt>' + I.labels.asc + '</dt><dd>' + rashiName(res.ascRashi) + ' ' + I.lagnaWord + '</dd></div>' +
      '<div><dt>' + I.labels.moon + '</dt><dd>' + rashiName(res.moonRashi) + '</dd></div>' +
      '<div><dt>' + I.labels.sun + '</dt><dd>' + rashiName(res.sunRashi) + '</dd></div>' +
      '<div><dt>' + I.labels.nak + '</dt><dd>' + nakName(res.moonNakshatra) + ' · ' + I.padaWord + ' ' + res.moonPada + '</dd></div>' +
      '<div><dt>' + I.labels.tithi + '</dt><dd>' + tithiText(res.tithi) + '</dd></div>' +
      '<div><dt>' + I.labels.dasha + '</dt><dd>' + lordName(res.currentDasha.lord) + ' <small class="muted">(' + fmtDate(res.currentDasha.start) + ' – ' + fmtDate(res.currentDasha.end) + ')</small></dd></div>' +
      '</div>' + who;

    var rows = res.planets.map(function (p, i) {
      return '<tr><td><strong>' + I.planets[i] + '</strong></td><td>' + rashiName(p.rashi) + '</td><td>' + degStr(p) + '</td><td>' + p.house + '</td><td>' + nakName(p.nakshatra) + '</td></tr>';
    }).join('');
    document.getElementById('k-planets').innerHTML =
      '<thead><tr>' + I.th.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody>';

    var activeIdx = 0;
    res.dashas.forEach(function (d, i) { if (d.active) activeIdx = i; });
    var dRows = res.dashas.slice(activeIdx, activeIdx + 4).map(function (d) {
      return '<tr><td>' + lordName(d.lord) + '</td><td>' + fmtDate(d.start) + '</td><td>' + fmtDate(d.end) + '</td><td>' + (d.active ? '<span class="badge badge--green">' + I.active + '</span>' : '<span class="badge">' + I.upcoming + '</span>') + '</td></tr>';
    }).join('');
    document.getElementById('k-dasha').innerHTML = '<thead><tr>' + I.dh.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + dRows + '</tbody>';

    var mangalEl = document.getElementById('k-mangal');
    var mars = res.planets[2];
    var OR_ORD = ['', '1ମ', '2ୟ', '3ୟ', '4ର୍ଥ', '5ମ', '6ଷ୍ଠ', '7ମ', '8ମ', '9ମ', '10ମ', '11ଶ', '12ଶ'];
    var hFmt = function (n) { return (lang === 'or' && OR_ORD[n]) ? OR_ORD[n] : n; };
    if (res.marsDosha) {
      var moonPart = res.marsFromMoonHouse !== mars.house ? fmt(I.mangalMoonPart, { mh: hFmt(res.marsFromMoonHouse) }) : '';
      mangalEl.innerHTML = fmt(I.mangalHas, { lh: hFmt(mars.house), moonPart: moonPart });
    } else {
      mangalEl.innerHTML = fmt(I.mangalNo, { lh: hFmt(mars.house), mh: hFmt(res.marsFromMoonHouse) });
    }

    var gem = I.gems[res.moonRashi];
    document.getElementById('k-gem').innerHTML =
      fmt(I.gemIntro, { rashi: rashiName(res.moonRashi), gem: gem }) +
      ' <a href="' + kpChatLink + '">' + I.gemLink + '</a>';
  }

  // Native mobile date/time pickers synced bidirectionally with day/month/year/hour/minute inputs
  var nativeDate = document.getElementById('k-date-native');
  var nativeTime = document.getElementById('k-time-native');
  function syncNativeFromParts() {
    if (nativeDate && form.year.value && form.month.value && form.day.value) {
      nativeDate.value = String(+form.year.value).padStart(4, '0') + '-' + String(+form.month.value).padStart(2, '0') + '-' + String(+form.day.value).padStart(2, '0');
    }
    if (nativeTime && form.hour.value !== '' && form.minute.value !== '') {
      nativeTime.value = String(+form.hour.value).padStart(2, '0') + ':' + String(+form.minute.value).padStart(2, '0');
    }
  }
  if (nativeDate && nativeDate.addEventListener) {
    nativeDate.addEventListener('change', function () {
      var m = String(nativeDate.value || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (m) { form.year.value = String(+m[1]); form.month.value = String(+m[2]); form.day.value = String(+m[3]); }
    });
  }
  if (nativeTime && nativeTime.addEventListener) {
    nativeTime.addEventListener('change', function () {
      var m = String(nativeTime.value || '').match(/^(\d{2}):(\d{2})/);
      if (m) { form.hour.value = String(+m[1]); form.minute.value = String(+m[2]); }
    });
  }
  ['year', 'month', 'day', 'hour', 'minute'].forEach(function (k) {
    if (form[k] && form[k].addEventListener) form[k].addEventListener('change', syncNativeFromParts);
  });
  syncNativeFromParts();

  if (typeof window !== 'undefined' && window.PlacePicker && form.city) {
    window.PlacePicker.attach(form.city);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var y = +form.year.value, m = +form.month.value, d = +form.day.value;
    var hh = +form.hour.value, mm = +form.minute.value;
    if (!y || !m || !d || isNaN(hh) || isNaN(mm)) {
      alert(I.alertDate);
      return;
    }
    var dateIso = y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    var timeStr = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    function calcWith(lat, lon, tzOff) {
      try {
        var res = A.computeAll({ year: y, month: m, day: d, hour: hh, minute: mm, tzOffset: tzOff, lat: lat, lon: lon });
        // NB: don't use form.name – on a real HTMLFormElement that's the form's own name string, not the input.
        var nameEl = document.getElementById('k-name');
        render(res, nameEl ? nameEl.value.trim() : '');
        if (window.dagTrack) window.dagTrack('chart_created');
        document.getElementById('kundli-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (err) {
        if (window.dagTrack) window.dagTrack('error');
        alert(I.errCalc);
      }
    }
    if (typeof window !== 'undefined' && window.PlacePicker && window.PlacePicker.resolveCb) {
      if (form.setAttribute) form.setAttribute('aria-busy', 'true');
      window.PlacePicker.resolveCb(form.city, dateIso, timeStr, function (place, errCode) {
        if (form.setAttribute) form.setAttribute('aria-busy', 'false');
        if (!place) {
          if (window.dagTrack) window.dagTrack('error');
          var reasonMsg = errCode === 'ambiguous'
            ? (lang === 'hi' ? 'DST बदलाव के कारण यह समय दो बार आया — कृपया समय जाँचें।' : 'Ambiguous DST time — please verify birth time.')
            : (errCode === 'nonexistent'
              ? (lang === 'hi' ? 'DST बदलाव के कारण यह समय उस दिन छूटा हुआ था।' : 'Skipped DST time — please verify birth time.')
              : (lang === 'hi' ? 'स्थान नहीं मिला — ज़िला/राज्य जोड़कर लिखें (जैसे "Pipili, Puri, Odisha") और सुझाव चुनें।'
                : (lang === 'or' ? 'ସ୍ଥାନ ମିଳିଲା ନାହିଁ — ଜିଲ୍ଲା/ରାଜ୍ୟ ଯୋଡ଼ି ଲେଖନ୍ତୁ (ଯେପରି "Pipili, Puri, Odisha")।'
                  : 'Place not found — try adding district or state (e.g. "Pipili, Puri, Odisha") and pick from suggestions.')));
          alert(reasonMsg || I.errCalc);
          return;
        }
        calcWith(place.lat, place.lon, place.tzOffset);
      });
    } else {
      if (window.dagTrack) window.dagTrack('error');
      alert(I.errCalc);
    }
  });
})();
