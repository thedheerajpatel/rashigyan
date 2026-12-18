// अंक ज्योतिष: जन्म तिथि + नाम → मूलांक, भाग्यांक, नामांक, शुभ संकेत और उपाय
(function () {
  'use strict';
  var J = window.Jyotish, U = window.ToolsUI;
  var form = document.getElementById('num-form');
  if (!J || !U || !form) return;
  var I = U.I, N = I.numerology || {};
  var NUM = (window.NUM_DATA && (window.NUM_DATA[U.lang] || window.NUM_DATA.en)) || {};
  var dateEl = document.getElementById('nm-date');
  var nameEl = document.getElementById('nm-name');
  var result = document.getElementById('num-result');
  var mainEl = document.getElementById('nm-main');
  var luckyEl = document.getElementById('nm-lucky');
  var gridEl = document.getElementById('nm-grid');
  var detailEl = document.getElementById('nm-detail');
  var shareBtn = document.getElementById('nm-share');
  var copiedEl = document.getElementById('nm-copied');

  function data(n) { return NUM[n] || NUM[1] || { planet: 'Sun', trait: '', remedy: '', color: '', day: '' }; }
  function planetName(key) { return (I.vals && I.vals.lord && I.vals.lord[key]) || key; }

  function numCard(label, n, hint, d) {
    return '<div class="num-card">' +
      '<span class="num-card__label">' + label + '</span>' +
      '<span class="num-card__num">' + n + '</span>' +
      '<span class="num-card__planet">' + N.ruler + ': ' + planetName(d.planet) + '</span>' +
      '<p>' + d.trait + '</p>' +
      '<small class="muted">' + hint + '</small>' +
      '</div>';
  }

  function params() {
    return { dob: dateEl ? dateEl.value : '', name: nameEl ? nameEl.value.trim() : '' };
  }

  function run(scroll) {
    var dt = U.parseIso(dateEl && dateEl.value);
    if (!dt) { alert(N.alertDate); return; }
    var name = nameEl ? nameEl.value.trim() : '';
    var r = J.numerology({ name: name, year: dt.y, month: dt.m, day: dt.d });

    if (mainEl) {
      var html = numCard(N.mulank, r.mulank, N.mulankHint, data(r.mulank)) +
        numCard(N.bhagyank, r.bhagyank, N.bhagyankHint, data(r.bhagyank));
      if (r.namank) html += numCard(N.namank, r.namank, N.namankHint, data(r.namank));
      else html += '<div class="num-card num-card--empty"><span class="num-card__label">' + N.namank + '</span>' +
        '<span class="num-card__num">—</span><p class="muted">' + N.noLatin + '</p></div>';
      mainEl.innerHTML = html;
    }

    if (luckyEl) {
      var dm = data(r.mulank);
      var nums = [r.mulank, r.bhagyank];
      if (r.namank) nums.push(r.namank);
      nums = nums.filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
      luckyEl.innerHTML = '<div class="lucky-list">' +
        '<div class="lucky-row"><span>' + N.luckyNum + '</span><strong>' + nums.join(' · ') + '</strong></div>' +
        '<div class="lucky-row"><span>' + N.luckyColor + '</span><strong>' + dm.color + '</strong></div>' +
        '<div class="lucky-row"><span>' + N.luckyDay + '</span><strong>' + dm.day + '</strong></div>' +
        '</div>';
    }

    if (gridEl) {
      var cells = '';
      for (var n = 1; n <= 9; n++) {
        var c = r.counts[n] || 0;
        cells += '<div class="num-cell ' + (c ? 'is-on' : 'is-empty') + '"><b>' + n + '</b><small>' + (c ? '× ' + c : '–') + '</small></div>';
      }
      gridEl.innerHTML = cells;
    }

    if (detailEl) {
      var parts = [[N.mulank + ' ' + r.mulank, data(r.mulank)], [N.bhagyank + ' ' + r.bhagyank, data(r.bhagyank)]];
      if (r.namank) parts.push([N.namank + ' ' + r.namank, data(r.namank)]);
      var compat = r.mulank === r.bhagyank ? N.sameNum : U.fmt(N.diffNum, { a: r.mulank, b: r.bhagyank });
      detailEl.innerHTML = parts.map(function (p) {
        return '<div class="remedy-item"><span class="eyebrow" style="margin:0">' + p[0] + ' · ' + planetName(p[1].planet) + '</span>' +
          '<p><strong>' + N.remedy + ':</strong> ' + p[1].remedy + '</p></div>';
      }).join('') +
        '<div class="note-box"><strong>' + N.compat + ':</strong> ' + compat + '</div>';
    }

    if (result) result.hidden = false;
    U.setUrl('/numerology/', params());
    if (scroll && result && result.scrollIntoView) result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    run(true);
  });
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      U.share(shareBtn, copiedEl, '/numerology/', params());
    });
  }

  var qDob = U.param('dob'), qName = U.param('name');
  if (qDob && U.parseIso(qDob) && dateEl) {
    dateEl.value = qDob;
    if (qName && nameEl) nameEl.value = qName;
    run(false);
  }
})();
