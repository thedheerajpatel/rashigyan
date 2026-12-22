// कुंडली पेज: फ़ॉर्म → गणना → उत्तर भारतीय शैली का चार्ट + विवरण (hi / en / hg)
(function () {
  'use strict';
  var A = window.Astro;
  var form = document.getElementById('kundli-form');
  if (!A || !form) return;

  var lang = document.body.getAttribute('data-lang') || 'hi';
  var I = (window.KUNDLI_I18N && window.KUNDLI_I18N[lang]) || window.KUNDLI_I18N.hi;
  var PREFIX = { hi: '', en: '/en', hg: '/hinglish' }[lang] || '';
  // GitHub Pages preview subpath support
  var path = location.pathname;
  var base = path.indexOf('/rashigyan/') === 0 ? '/rashigyan' : '';

  function fmt(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
  }

  function cityCoords(v) {
    if (typeof window !== 'undefined' && window.PlacePicker && window.PlacePicker.findOffline) {
      var hit = window.PlacePicker.findOffline(v);
      if (hit) return [hit.lat, hit.lon];
    }
    v = (v || '').toLowerCase();
    var C = [
      [['दिल्ली', 'delhi', 'new delhi'], [28.6139, 77.2090]],
      [['मुंबई', 'mumbai'], [19.0760, 72.8777]],
      [['कोलकाता', 'kolkata', 'calcutta'], [22.5726, 88.3639]],
      [['चेन्नई', 'chennai'], [13.0827, 80.2707]],
      [['बेंगल', 'bengaluru', 'bangalore'], [12.9716, 77.5946]],
      [['हैदराबाद', 'hyderabad'], [17.3850, 78.4867]],
      [['जयपुर', 'jaipur'], [26.9124, 75.7873]],
      [['लखनऊ', 'lucknow'], [26.8467, 80.9462]],
      [['पटना', 'patna'], [25.5941, 85.1376]],
      [['अहमदाबाद', 'ahmedabad'], [23.0225, 72.5714]],
      [['पुणे', 'pune'], [18.5204, 73.8567]],
      [['भोपाल', 'bhopal'], [23.2599, 77.4126]],
      [['इंदौर', 'indore'], [22.7196, 75.8577]],
      [['वाराणसी', 'varanasi', 'banaras'], [25.3176, 82.9739]],
      [['नागपुर', 'nagpur'], [21.1458, 79.0882]],
      [['सूरत', 'surat'], [21.1702, 72.8311]],
      [['कानपुर', 'kanpur'], [26.4499, 80.3319]],
      [['जोधपुर', 'jodhpur'], [26.2389, 73.0243]],
      [['चंडीगढ़', 'chandigarh'], [30.7333, 76.7794]],
      [['गुवाहाटी', 'guwahati'], [26.1445, 91.7362]],
      [['रांची', 'ranchi'], [23.3441, 85.3096]],
      [['रायपुर', 'raipur'], [21.2514, 81.6296]],
      [['देहरादून', 'dehradun'], [30.3165, 78.0322]],
      [['जम्मू', 'jammu'], [32.7266, 74.8570]],
      [['श्रीनगर', 'srinagar'], [34.0837, 74.7973]],
      [['अमृतसर', 'amritsar'], [31.6340, 74.8723]],
      [['कोच्चि', 'kochi', 'तिरुवनंतपुरम'], [9.9312, 76.2673]],
      [['गया', 'gaya'], [24.7914, 85.0002]]
    ];
    for (var i = 0; i < C.length; i++) {
      for (var j = 0; j < C[i][0].length; j++) {
        if (v.indexOf(C[i][0][j]) !== -1) return C[i][1];
      }
    }
    return [25.3176, 82.9739]; // Varanasi – central India longitude fallback
  }

  var HOUSE_CENTER = [
    [200, 100], [100, 50], [50, 100], [100, 200], [50, 300], [100, 350],
    [200, 300], [300, 350], [350, 300], [300, 200], [350, 100], [300, 50]
  ];

  function chartSVG(res) {
    var asc = res.ascRashi;
    var byHouse = {};
    res.planets.forEach(function (p, i) {
      (byHouse[p.house] = byHouse[p.house] || []).push(I.abbr[i]);
    });
    var s = '<svg viewBox="0 0 400 400" role="img" aria-label="' + (lang === 'hi' ? 'उत्तर भारतीय शैली की जन्म कुंडली' : 'North Indian birth chart') + '">';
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
        s += '<text x="' + c[0] + '" y="' + (c[1] - 34) + '" text-anchor="middle" font-size="10" fill="#173b33" letter-spacing="1.5" font-family="Mukta, sans-serif">' + I.lagna + '</text>';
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

    document.getElementById('k-chart').innerHTML = chartSVG(res);

    document.getElementById('k-basic').innerHTML =
      '<div class="def-list">' +
      '<div><dt>' + I.labels.asc + '</dt><dd>' + rashiName(res.ascRashi) + ' ' + I.lagnaWord + '</dd></div>' +
      '<div><dt>' + I.labels.moon + '</dt><dd>' + rashiName(res.moonRashi) + '</dd></div>' +
      '<div><dt>' + I.labels.sun + '</dt><dd>' + rashiName(res.sunRashi) + '</dd></div>' +
      '<div><dt>' + I.labels.nak + '</dt><dd>' + nakName(res.moonNakshatra) + ' · ' + I.padaWord + ' ' + res.moonPada + '</dd></div>' +
      '<div><dt>' + I.labels.tithi + '</dt><dd>' + tithiText(res.tithi) + '</dd></div>' +
      '<div><dt>' + I.labels.dasha + '</dt><dd>' + res.currentDasha.lord + ' <small class="muted">(' + fmtDate(res.currentDasha.start) + ' – ' + fmtDate(res.currentDasha.end) + ')</small></dd></div>' +
      '</div>' + who;

    var rows = res.planets.map(function (p, i) {
      return '<tr><td><strong>' + I.planets[i] + '</strong></td><td>' + rashiName(p.rashi) + '</td><td>' + degStr(p) + '</td><td>' + p.house + '</td><td>' + nakName(p.nakshatra) + '</td></tr>';
    }).join('');
    document.getElementById('k-planets').innerHTML =
      '<thead><tr>' + I.th.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody>';

    var activeIdx = 0;
    res.dashas.forEach(function (d, i) { if (d.active) activeIdx = i; });
    var dRows = res.dashas.slice(activeIdx, activeIdx + 4).map(function (d) {
      return '<tr><td>' + d.lord + '</td><td>' + fmtDate(d.start) + '</td><td>' + fmtDate(d.end) + '</td><td>' + (d.active ? '<span class="badge badge--green">' + I.active + '</span>' : '<span class="badge">' + I.upcoming + '</span>') + '</td></tr>';
    }).join('');
    document.getElementById('k-dasha').innerHTML = '<thead><tr>' + I.dh.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + dRows + '</tbody>';

    var mangalEl = document.getElementById('k-mangal');
    var mars = res.planets[2];
    if (res.marsDosha) {
      var moonPart = res.marsFromMoonHouse !== mars.house ? fmt(I.mangalMoonPart, { mh: res.marsFromMoonHouse }) : '';
      mangalEl.innerHTML = fmt(I.mangalHas, { lh: mars.house, moonPart: moonPart });
    } else {
      mangalEl.innerHTML = fmt(I.mangalNo, { lh: mars.house, mh: res.marsFromMoonHouse });
    }

    var gem = I.gems[res.moonRashi];
    var kpChatLink = base + PREFIX + '/kp-chat/';
    document.getElementById('k-gem').innerHTML =
      fmt(I.gemIntro, { rashi: rashiName(res.moonRashi), gem: gem }) +
      ' <a href="' + kpChatLink + '">' + I.gemLink + '</a>';
  }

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
        document.getElementById('kundli-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (err) {
        alert(I.errCalc);
      }
    }
    if (typeof window !== 'undefined' && window.PlacePicker && window.PlacePicker.resolveCb) {
      window.PlacePicker.resolveCb(form.city, dateIso, timeStr, function (place) {
        calcWith(place.lat, place.lon, place.tzOffset);
      });
    } else {
      var coords = cityCoords(form.city.value.trim());
      calcWith(coords[0], coords[1], 5.5);
    }
  });
})();
