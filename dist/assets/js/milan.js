// कुंडली मिलान: वर-वधू की जन्म तिथि/समय/स्थान → अष्टकूट 36 गुण + मंगल दोष जाँच
(function () {
  'use strict';
  var A = window.Astro, J = window.Jyotish, U = window.ToolsUI;
  var form = document.getElementById('milan-form');
  if (!A || !J || !U || !form) return;
  var I = U.I, K = U.K, M = I.milan || {};
  var els = {
    result: document.getElementById('milan-result'),
    score: document.getElementById('ml-score'),
    kootas: document.getElementById('ml-kootas'),
    mangal: document.getElementById('ml-mangal'),
    notes: document.getElementById('ml-notes'),
    share: document.getElementById('ml-share'),
    reset: document.getElementById('ml-reset'),
    copied: document.getElementById('ml-copied')
  };

  function val(id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; }
  function setVal(id, v) { var e = document.getElementById(id); if (e && v) e.value = v; }

  // एक व्यक्ति की चन्द्र स्थिति + मंगल दोष (लग्न व चन्द्र दोनों से)
  function person(prefix, cb) {
    var dateStr = val(prefix + '-date'), timeStr = val(prefix + '-time');
    var d = U.parseIso(dateStr);
    var t = U.parseTime(timeStr);
    if (!d || !t) { cb(null); return; }
    var cityEl = typeof document !== 'undefined' && document.getElementById ? document.getElementById(prefix + '-city') : null;
    U.resolvePlace(cityEl || { value: val(prefix + '-city') }, dateStr, timeStr, function (place) {
      var input = { year: d.y, month: d.m, day: d.d, hour: t[0], minute: t[1], tzOffset: place.tzOffset, lat: place.lat, lon: place.lon };
      var chart = A.compute(input);
      var all = A.computeAll(input);
      cb({
        name: val(prefix + '-name'),
        moonLon: chart.moon, moonRashi: chart.moonRashi, moonNakshatra: chart.moonNakshatra, moonPada: chart.moonPada,
        marsDosha: !!all.marsDosha, marsHouse: all.planets[2].house, marsMoonHouse: all.marsFromMoonHouse
      });
    });
  }

  function params() {
    var out = {};
    ['b', 'g'].forEach(function (k) {
      out[k + 'd'] = val('ml-' + k + '-date');
      out[k + 't'] = val('ml-' + k + '-time');
      out[k + 'c'] = val('ml-' + k + '-city');
      out[k + 'n'] = val('ml-' + k + '-name');
    });
    return out;
  }

  function kootaSide(k, who) {
    var v = k[who];
    if (k.key === 'tara') {
      var good = who === 'boy' ? k.boyGood : k.girlGood;
      return I.taraNames[v - 1] + ' <small class="muted">(' + (good ? I.taraGood : I.taraBad) + ')</small>';
    }
    if (k.key === 'bhakoot') return K.rashis[v];
    if (k.key === 'maitri') return I.vals.lord[v] || v;
    return (I.vals[k.key] && I.vals[k.key][v]) || v;
  }

  function scoreHtml(r, boy, girl) {
    var pct = Math.max(0, Math.min(100, r.percent));
    var C = 2 * Math.PI * 52;
    var dash = (C * pct / 100).toFixed(1);
    var chip = function (who, s) {
      return '<span class="chip">' + who + (s.name ? ' ' + U.esc(s.name) : '') + ': ' +
        K.rashis[s.moonRashi] + ' · ' + K.nakshatras[s.moonNakshatra] + '</span>';
    };
    return '<div class="score-ring" aria-hidden="true">' +
        '<svg viewBox="0 0 120 120">' +
          '<circle class="ring-bg" cx="60" cy="60" r="52"/>' +
          '<circle class="ring--' + r.verdict + '" cx="60" cy="60" r="52" stroke-dasharray="' + dash + ' ' + C.toFixed(1) + '" transform="rotate(-90 60 60)"/>' +
        '</svg>' +
        '<div class="score-ring__num"><strong>' + r.total + '</strong><span>' + M.outOf + '</span></div>' +
      '</div>' +
      '<div class="score-hero__copy">' +
        '<span class="eyebrow" style="margin:0">' + M.score + ' · ' + r.percent + '%</span>' +
        '<h2>' + M.verdicts[r.verdict] + '</h2>' +
        '<p class="muted">' + M.scoreNote + '</p>' +
        '<div class="chip-row">' + chip(M.boyLabel, boy) + chip(M.girlLabel, girl) + '</div>' +
      '</div>';
  }

  function kootasHtml(r) {
    return r.kootas.map(function (k) {
      var pct = Math.round(k.points / k.max * 100);
      var cls = k.points >= k.max ? 'is-full' : (pct >= 50 ? 'is-mid' : 'is-low');
      var badge = k.points >= k.max ? 'badge badge--green' : (k.points <= 0 ? 'badge badge--red' : 'badge');
      return '<div class="koota">' +
        '<div class="koota__head"><strong>' + I.kootaNames[k.key] + '</strong><span class="' + badge + '">' + k.points + ' / ' + k.max + '</span></div>' +
        '<p class="koota__meaning">' + I.kootaMeaning[k.key] + '</p>' +
        '<div class="koota__bar" aria-hidden="true"><span class="koota__fill ' + cls + '" style="width:' + pct + '%"></span></div>' +
        '<div class="koota__people"><span>' + M.boyLabel + ': ' + kootaSide(k, 'boy') + '</span><span>' + M.girlLabel + ': ' + kootaSide(k, 'girl') + '</span></div>' +
      '</div>';
    }).join('');
  }

  function mangalHtml(boy, girl) {
    function card(who, s) {
      return '<div class="mangal-card ' + (s.marsDosha ? 'is-yes' : 'is-no') + '">' +
        '<div><span class="eyebrow" style="margin:0">' + who + (s.name ? ' · ' + U.esc(s.name) : '') + '</span>' +
        '<strong>' + (s.marsDosha ? M.mangalYes : M.mangalNo) + '</strong></div>' +
        '<span class="muted small">' + M.fromLagna + ' ' + s.marsHouse + ' · ' + M.fromMoon + ' ' + s.marsMoonHouse + '</span></div>';
    }
    return card(M.boyLabel, boy) + card(M.girlLabel, girl);
  }

  function notesHtml(r, boy, girl) {
    var get = {};
    r.kootas.forEach(function (k) { get[k.key] = k; });
    var list = [];
    if (get.nadi && get.nadi.points === 0) list.push(M.notes.nadi);
    if (get.bhakoot && get.bhakoot.points === 0) list.push(M.notes.bhakoot);
    if (get.gana && get.gana.points <= 1) list.push(M.notes.gana);
    if (get.yoni && get.yoni.points <= 2) list.push(M.notes.yoni);
    if (boy.marsDosha || girl.marsDosha) list.push(M.notes.mangal);
    if (!list.length) return '<p class="muted" style="margin:0;font-size:.93rem">' + M.noDosha + '</p>';
    return '<ul class="notes-list">' + list.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>';
  }

  function run(scroll) {
    person('ml-b', function (boy) {
      if (!boy) { alert(M.alertDate); return; }
      person('ml-g', function (girl) {
        if (!girl) { alert(M.alertDate); return; }
        var r = J.ashtakoot(boy, girl);
        if (els.score) els.score.innerHTML = scoreHtml(r, boy, girl);
        if (els.kootas) els.kootas.innerHTML = kootasHtml(r);
        if (els.mangal) els.mangal.innerHTML = mangalHtml(boy, girl);
        if (els.notes) els.notes.innerHTML = notesHtml(r, boy, girl);
        if (els.result) els.result.hidden = false;
        U.setUrl('/milan/', params());
        if (scroll && els.result && els.result.scrollIntoView) els.result.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    run(true);
  });

  if (els.share) {
    els.share.addEventListener('click', function () {
      U.share(els.share, els.copied, '/milan/', params());
    });
  }
  if (els.reset) {
    els.reset.addEventListener('click', function () {
      if (els.result) els.result.hidden = true;
      U.setUrl('/milan/', {});
      if (form.scrollIntoView) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (window.PlacePicker && typeof document.getElementById === 'function') {
    var bCity = document.getElementById('ml-b-city'), gCity = document.getElementById('ml-g-city');
    if (bCity) window.PlacePicker.attach(bCity);
    if (gCity) window.PlacePicker.attach(gCity);
  }

  // URL से पूर्व-भरण (?bd=&bt=&bc=&gd=&gt=&gc=)
  [['b', 'ml-b'], ['g', 'ml-g']].forEach(function (pair) {
    var k = pair[0], p = pair[1];
    setVal(p + '-date', U.param(k + 'd'));
    setVal(p + '-time', U.param(k + 't'));
    setVal(p + '-city', U.param(k + 'c'));
    setVal(p + '-name', U.param(k + 'n'));
  });
  if (U.parseIso(U.param('bd')) && U.parseTime(U.param('bt')) && U.parseIso(U.param('gd')) && U.parseTime(U.param('gt'))) {
    run(false);
  }
})();
