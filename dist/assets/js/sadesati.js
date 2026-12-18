// साढ़े साती कैलकुलेटर: चन्द्र राशि → शनि की वर्तमान स्थिति, साढ़े साती/ढैया अवधियाँ
(function () {
  'use strict';
  var A = window.Astro, J = window.Jyotish, U = window.ToolsUI;
  var form = document.getElementById('ss-form');
  if (!A || !J || !U || !form) return;
  var I = U.I, K = U.K, S = I.sadesati || {};
  var select = document.getElementById('ss-rashi');
  var result = document.getElementById('ss-result');
  var statusEl = document.getElementById('ss-status');
  var ssListEl = document.getElementById('ss-ss-list');
  var dhListEl = document.getElementById('ss-dhaiya-list');
  var shareBtn = document.getElementById('ss-share');
  var copiedEl = document.getElementById('ss-copied');
  var SLUGS = ['mesh', 'vrishabh', 'mithun', 'kark', 'singh', 'kanya', 'tula', 'vrishchik', 'dhanu', 'makar', 'kumbh', 'meen'];
  var tlCache = null;

  function timeline() {
    if (!tlCache) tlCache = J.saturnIngresses(1985, 2070);
    return tlCache;
  }
  function nowJd() { return A.toJulian(new Date()); }
  function jdDate(jd) { return new Date((jd - 2440587.5) * 86400000); }
  function lenTxt(p) {
    var yrs = (p.endJd - p.startJd) / 365.2425;
    return (Math.round(yrs * 10) / 10) + ' ' + S.yrs;
  }
  function progress(now, start, end) {
    var pct = Math.max(0, Math.min(100, (now - start) / (end - start) * 100));
    return '<div class="progress" aria-hidden="true"><span style="width:' + pct.toFixed(1) + '%"></span></div>' +
      '<div class="ss-progress-label"><span>' + U.fmtDate(jdDate(start)) + '</span><span>' + U.fmtDate(jdDate(end)) + '</span></div>';
  }

  function statusHtml(idx, cur, plan, now) {
    var activeSS = null, activeDh = null, nextSS = null, nextDh = null;
    plan.sadeSati.forEach(function (p) {
      if (p.startJd <= now && now <= p.endJd) activeSS = p;
      else if (p.startJd > now && !nextSS) nextSS = p;
    });
    plan.dhaiyas.forEach(function (p) {
      if (p.startJd <= now && now <= p.endJd) activeDh = p;
      else if (p.startJd > now && !nextDh) nextDh = p;
    });

    var right = '', prog = '';
    if (activeSS) {
      var dates = [
        [S.phaseShort.rising, activeSS.start],
        [S.peakFrom, activeSS.peakStart],
        [S.settingFrom, activeSS.settingStart],
        [I.endsAt, activeSS.end]
      ].filter(function (x) { return !!x[1]; });
      right = '<div class="ss-dates">' + dates.map(function (x) {
        return '<div><span>' + x[0] + '</span><strong>' + U.fmtDate(x[1]) + '</strong></div>';
      }).join('') + '</div>';
      prog = progress(now, activeSS.startJd, activeSS.endJd);
    } else if (activeDh) {
      right = '<div class="ss-dates">' +
        '<div><span>' + S.startLabel + '</span><strong>' + U.fmtDate(activeDh.start) + '</strong></div>' +
        '<div><span>' + I.endsAt + '</span><strong>' + U.fmtDate(activeDh.end) + '</strong></div>' +
        '</div>';
      prog = progress(now, activeDh.startJd, activeDh.endJd);
    } else {
      var up = [];
      if (nextSS) up.push('<div class="ss-next"><span>' + S.nextUp + '</span><strong>' + U.fmtDate(nextSS.start) + ' – ' + U.fmtDate(nextSS.end) + '</strong></div>');
      if (nextDh) up.push('<div class="ss-next"><span>' + S.upcoming + ' · ' + S.phaseShort[nextDh.phase] + '</span><strong>' + U.fmtDate(nextDh.start) + ' – ' + U.fmtDate(nextDh.end) + '</strong></div>');
      right = up.length ? '<div class="ss-nexts">' + up.join('') + '</div>' : '';
    }

    return '<div class="ss-status">' +
      '<div>' +
        '<span class="eyebrow">' + S.statusTitle + ' · ' + K.rashis[idx] + '</span>' +
        '<h2>' + S.phases[cur.phase] + '</h2>' +
        '<p class="muted" style="margin-bottom:0">' + S.saturnNow + ' ' + K.rashis[cur.saturnRashi] + ' ' + S.inSign + '</p>' +
        prog +
      '</div>' +
      (right ? '<div>' + right + '</div>' : '') +
    '</div>';
  }

  function itemHtml(p, now, sub) {
    var st = (p.startJd <= now && now <= p.endJd) ? 'now' : (p.startJd > now ? 'upcoming' : 'past');
    var badge = st === 'now' ? 'badge badge--green' : (st === 'upcoming' ? 'badge' : 'badge badge--mute');
    var label = st === 'now' ? S.current : S[st];
    return '<div class="ss-item is-' + st + '">' +
      '<div><span class="' + badge + '">' + label + '</span>' +
      '<strong>' + U.fmtDate(p.start) + ' – ' + U.fmtDate(p.end) + '</strong>' +
      (sub ? '<span class="muted">' + sub + '</span>' : '') +
      '</div>' +
      '<span class="ss-item__len">' + lenTxt(p) + '</span></div>';
  }

  function ssListHtml(plan, now) {
    if (!plan.sadeSati.length) return '<p class="muted">' + S.noSS + '</p>';
    return '<div class="ss-list">' + plan.sadeSati.map(function (p) {
      var sub = S.peakFrom + ' ' + U.fmtDate(p.peakStart) + (p.settingStart ? ' · ' + S.settingFrom + ' ' + U.fmtDate(p.settingStart) : '');
      return itemHtml(p, now, sub);
    }).join('') + '</div>';
  }

  function dhListHtml(plan, now) {
    if (!plan.dhaiyas.length) return '<p class="muted">—</p>';
    return '<div class="ss-list">' + plan.dhaiyas.map(function (p) {
      return itemHtml(p, now, S.phaseShort[p.phase]);
    }).join('') + '</div>';
  }

  function run(scroll) {
    var slug = select ? select.value : '';
    var idx = SLUGS.indexOf(slug);
    if (idx < 0) { alert(S.alertSelect); return; }
    var now = nowJd();
    var cur = J.sadeSati(idx, now);
    var plan = J.sadeSatiPlan(idx, timeline());
    if (statusEl) statusEl.innerHTML = statusHtml(idx, cur, plan, now);
    if (ssListEl) ssListEl.innerHTML = ssListHtml(plan, now);
    if (dhListEl) dhListEl.innerHTML = dhListHtml(plan, now);
    if (result) result.hidden = false;
    U.setUrl('/sadesati/', { rashi: slug });
    if (scroll && result && result.scrollIntoView) result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    run(true);
  });
  if (select) {
    select.addEventListener('change', function () { if (select.value) run(true); });
  }
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      U.share(shareBtn, copiedEl, '/sadesati/', { rashi: select ? select.value : '' });
    });
  }

  var q = U.param('rashi');
  if (q && SLUGS.indexOf(q) !== -1 && select) {
    select.value = q;
    run(false);
  }
})();
