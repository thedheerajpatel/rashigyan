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
    copied: document.getElementById('ml-copied'),
    aiBtn: document.getElementById('ml-ai-btn'),
    cardBtn: document.getElementById('ml-card-btn'),
    aiBox: document.getElementById('ml-ai-box'),
    aiBody: document.getElementById('ml-ai-body'),
    aiWa: document.getElementById('ml-ai-wa'),
    waShare: document.getElementById('ml-wa-share'),
    waInc: document.getElementById('ml-wa-inc')
  };
  var lastMilan = null;

  ['b', 'g'].forEach(function (k) {
    var nt = document.getElementById('ml-' + k + '-no-time');
    var ti = document.getElementById('ml-' + k + '-time');
    if (nt && ti && nt.addEventListener) {
      nt.addEventListener('change', function () {
        ti.disabled = !!nt.checked;
        if (ti.style) ti.style.opacity = nt.checked ? '0.45' : '1';
      });
    }
  });

  function val(id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; }
  function setVal(id, v) { var e = document.getElementById(id); if (e && v) e.value = v; }
  function isChecked(id) { var e = document.getElementById(id); return !!(e && e.checked); }

  // एक व्यक्ति की चन्द्र स्थिति + मंगल दोष (लग्न व चन्द्र दोनों से)
  function person(prefix, cb) {
    var noTime = isChecked(prefix + '-no-time');
    var dateStr = val(prefix + '-date');
    var timeStr = noTime ? '12:00' : val(prefix + '-time');
    var d = U.parseIso(dateStr);
    var t = U.parseTime(timeStr);
    if (!d || !t) { cb(null); return; }
    var cityEl = typeof document !== 'undefined' && document.getElementById ? document.getElementById(prefix + '-city') : null;
    U.resolvePlace(cityEl || { value: val(prefix + '-city') }, dateStr, timeStr, function (place) {
      var input = { year: d.y, month: d.m, day: d.d, hour: t[0], minute: t[1], second: t[2], tzOffset: place.tzOffset, lat: place.lat, lon: place.lon };
      var chart = A.compute(input);
      var all = A.computeAll(input);
      var num = J.numerology ? J.numerology({ name: val(prefix + '-name'), year: d.y, month: d.m, day: d.d }) : null;
      var venus = all.planets && all.planets[5] ? all.planets[5] : null;
      var activeMaha = all.dasha && all.dasha.current ? all.dasha.current.lord : null;
      cb({
        name: val(prefix + '-name'),
        date: dateStr,
        time: noTime ? '' : timeStr,
        noTime: noTime,
        city: place.label || val(prefix + '-city'),
        moonLon: chart.moon, moonRashi: chart.moonRashi, moonNakshatra: chart.moonNakshatra, moonPada: chart.moonPada,
        lagnaRashi: noTime ? null : all.lagnaRashi,
        venusHouse: (venus && !noTime) ? venus.house : null,
        venusRashi: venus ? venus.rashi : null,
        marsDosha: noTime ? false : !!all.marsDosha,
        marsHouse: noTime ? null : all.planets[2].house,
        marsMoonHouse: all.marsFromMoonHouse,
        mulank: num ? num.mulank : null, bhagyank: num ? num.bhagyank : null,
        activeDasha: activeMaha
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
    var ntLbl = U.lang === 'hi' ? 'जन्म समय अज्ञात (केवल चन्द्र)' : (U.lang === 'hg' ? 'Time unknown (sirf Moon)' : (U.lang === 'or' ? 'ଜନ୍ମ ସମୟ ନାହିଁ (କେବଳ ଚନ୍ଦ୍ର)' : 'Birth time unknown (Moon-only)'));
    function card(who, s) {
      return '<div class="mangal-card ' + (s.marsDosha ? 'is-yes' : 'is-no') + '">' +
        '<div><span class="eyebrow" style="margin:0">' + who + (s.name ? ' · ' + U.esc(s.name) : '') + '</span>' +
        '<strong>' + (s.noTime ? U.esc(ntLbl) : (s.marsDosha ? M.mangalYes : M.mangalNo)) + '</strong></div>' +
        '<span class="muted small">' + (s.noTime ? (M.fromMoon + ' ' + s.marsMoonHouse) : (M.fromLagna + ' ' + s.marsHouse + ' · ' + M.fromMoon + ' ' + s.marsMoonHouse)) + '</span></div>';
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
        lastMilan = { r: r, boy: boy, girl: girl, aiText: '' };
        if (els.aiBox) els.aiBox.hidden = true;
        if (els.score) els.score.innerHTML = scoreHtml(r, boy, girl);
        if (els.kootas) els.kootas.innerHTML = kootasHtml(r);
        if (els.mangal) els.mangal.innerHTML = mangalHtml(boy, girl);
        if (els.notes) els.notes.innerHTML = notesHtml(r, boy, girl);
        if (els.result) els.result.hidden = false;
        if (window.dagTrack) window.dagTrack('chart_created');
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
      var inc = !!(els.waInc && els.waInc.checked);
      U.share(els.share, els.copied, '/milan/', inc ? params() : {});
    });
  }
  function buildMilanWaText(lm, includeAi) {
    var inc = !!(els.waInc && els.waInc.checked);
    var cleanUrl = 'https://dheerajastroguru.pages.dev' + (U.PREFIX || '') + '/milan/';
    var verdict = M.verdicts[lm.r.verdict] || (lm.r.percent + '% Match');
    var lines = ['Dheeraj Astro Guru — Kundli Milan: ' + lm.r.total + '/36 (' + verdict + ')'];
    if (inc) {
      var bInfo = (lm.boy.name || M.boyLabel) + ' (' + lm.boy.date + (lm.boy.noTime ? ', no time' : (lm.boy.time ? ' ' + lm.boy.time : '')) + (lm.boy.city ? ', ' + lm.boy.city : '') + ')';
      var gInfo = (lm.girl.name || M.girlLabel) + ' (' + lm.girl.date + (lm.girl.noTime ? ', no time' : (lm.girl.time ? ' ' + lm.girl.time : '')) + (lm.girl.city ? ', ' + lm.girl.city : '') + ')';
      lines.push(bInfo + ' × ' + gInfo);
    } else {
      lines.push(M.boyLabel + ': ' + K.rashis[lm.boy.moonRashi] + ' · ' + M.girlLabel + ': ' + K.rashis[lm.girl.moonRashi]);
    }
    if (includeAi && lm.aiText) {
      var txt = String(lm.aiText || '').replace(/\*\*/g, '');
      if (!inc) {
        [lm.boy.name, lm.girl.name, lm.boy.date, lm.girl.date, lm.boy.city, lm.girl.city].forEach(function (v) {
          var s = String(v || '').trim();
          if (s && s.length >= 2) txt = txt.split(s).join('');
        });
      }
      lines.push('', txt.slice(0, 1200));
    }
    lines.push('', inc ? U.url('/milan/', params()) : cleanUrl);
    return lines.join('\n');
  }
  if (els.waShare && els.waShare.addEventListener) {
    els.waShare.addEventListener('click', function () {
      if (!lastMilan) return;
      if (window.open) window.open('https://wa.me/?text=' + encodeURIComponent(buildMilanWaText(lastMilan, false)), '_blank', 'noopener');
    });
  }
  if (els.reset) {
    els.reset.addEventListener('click', function () {
      if (els.result) els.result.hidden = true;
      if (els.aiBox) els.aiBox.hidden = true;
      U.setUrl('/milan/', {});
      if (form.scrollIntoView) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function formatMilanMd(text) {
    var out = [], inUl = false;
    String(text || '').replace(/\r\n/g, '\n').split('\n').forEach(function (ln) {
      var s = ln.trim();
      if (!s) { if (inUl) { out.push('</ul>'); inUl = false; } return; }
      var esc = U.esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      if (/^[-*•]\s+/.test(s)) {
        if (!inUl) { out.push('<ul>'); inUl = true; }
        out.push('<li>' + esc.replace(/^[-*•]\s+/, '') + '</li>');
      } else {
        if (inUl) { out.push('</ul>'); inUl = false; }
        if (/^#{1,4}\s+/.test(s)) out.push('<h4>' + esc.replace(/^#{1,4}\s+/, '') + '</h4>');
        else out.push('<p>' + esc + '</p>');
      }
    });
    if (inUl) out.push('</ul>');
    return out.join('');
  }

  if (els.cardBtn && els.cardBtn.addEventListener) {
    els.cardBtn.addEventListener('click', function () {
      if (!lastMilan || !window.ShareCard) return;
      var lm = lastMilan;
      var bN = lm.boy.name || M.boyLabel || 'Partner A';
      var gN = lm.girl.name || M.girlLabel || 'Partner B';
      window.ShareCard.share({
        fileName: 'milan-' + lm.r.total + '-of-36',
        eyebrow: 'Ashtakoot Kundli Milan',
        title: bN + '  ♥  ' + gN,
        hero: lm.r.total + ' / 36',
        verdict: M.verdicts[lm.r.verdict] || (lm.r.percent + '% Match'),
        bullets: [
          bN + ': ' + K.rashis[lm.boy.moonRashi] + ' · ' + K.nakshatras[lm.boy.moonNakshatra],
          gN + ': ' + K.rashis[lm.girl.moonRashi] + ' · ' + K.nakshatras[lm.girl.moonNakshatra],
          'Manglik: ' + (lm.boy.marsDosha ? 'Yes' : 'No') + ' / ' + (lm.girl.marsDosha ? 'Yes' : 'No') +
            (lm.boy.mulank && lm.girl.mulank ? '  ·  Mulank ' + lm.boy.mulank + ' & ' + lm.girl.mulank : '')
        ]
      });
    });
  }

  if (els.aiBtn && els.aiBtn.addEventListener) {
    els.aiBtn.addEventListener('click', function () {
      if (!lastMilan || !els.aiBox || !els.aiBody) return;
      var cEl = document.getElementById('ml-ai-consent');
      var okConsent = (cEl && cEl.checked);
      if (!okConsent) {
        els.aiBox.hidden = false;
        els.aiBody.innerHTML = '<p class="kpc-error">' + U.esc(U.lang === 'hi'
          ? 'कृपया पहले AI डेटा सहमति बॉक्स पर टिक करें।'
          : (U.lang === 'hg' ? 'Kripya pehle AI consent checkbox tick karein.' : 'Please tick the AI consent box first.')) + '</p>';
        if (cEl && cEl.focus) cEl.focus();
        return;
      }
      var lm = lastMilan;
      els.aiBox.hidden = false;
      els.aiBtn.disabled = true;
      els.aiBody.innerHTML = '<p><span class="kpc-typing"><i></i><i></i><i></i></span> ' +
        (U.lang === 'hi' ? 'गुरु जी दोनों कुंडलियों का मिलान कर रहे हैं…' : 'Guru ji is comparing both charts…') + '</p>';
      if (els.aiBox.scrollIntoView) els.aiBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      var payload = {
        aiConsent: true,
        lang: U.lang || 'hi',
        ashtakoot: {
          total: lm.r.total, max: 36, percent: lm.r.percent, verdict: lm.r.verdict,
          kootas: lm.r.kootas.map(function (k) { return { name: k.key, pts: k.points, max: k.max }; })
        },
        boy: {
          name: lm.boy.name || 'Partner A', moonSign: K.rashis[lm.boy.moonRashi], nakshatra: K.nakshatras[lm.boy.moonNakshatra],
          lagna: K.rashis[lm.boy.lagnaRashi] || null, marsDosha: lm.boy.marsDosha, marsHouse: lm.boy.marsHouse,
          marsMoonHouse: lm.boy.marsMoonHouse, venusHouse: lm.boy.venusHouse, mulank: lm.boy.mulank, bhagyank: lm.boy.bhagyank
        },
        girl: {
          name: lm.girl.name || 'Partner B', moonSign: K.rashis[lm.girl.moonRashi], nakshatra: K.nakshatras[lm.girl.moonNakshatra],
          lagna: K.rashis[lm.girl.lagnaRashi] || null, marsDosha: lm.girl.marsDosha, marsHouse: lm.girl.marsHouse,
          marsMoonHouse: lm.girl.marsMoonHouse, venusHouse: lm.girl.venusHouse, mulank: lm.girl.mulank, bhagyank: lm.girl.bhagyank
        }
      };
      fetch('/api/milan-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) { return res.json().then(function (d) { return { ok: res.ok, d: d }; }); })
        .then(function (pack) {
          if (!pack.ok || !pack.d || !pack.d.ok) throw new Error((pack.d && pack.d.error) || 'AI error');
          lm.aiText = pack.d.answer;
          els.aiBody.innerHTML = formatMilanMd(pack.d.answer);
        })
        .catch(function (err) {
          els.aiBody.innerHTML = '<p class="kpc-error">' + U.esc(err.message || 'Could not load AI couple report.') +
            ' <button type="button" class="dag-retry-btn" id="ml-ai-retry">' +
            (U.lang === 'hi' ? 'पुनः प्रयास करें' : 'Retry') + '</button></p>';
          var rb = document.getElementById('ml-ai-retry');
          if (rb && rb.addEventListener && els.aiBtn && els.aiBtn.click) {
            rb.addEventListener('click', function () { els.aiBtn.click(); });
          }
        })
        .finally(function () {
          els.aiBtn.disabled = false;
        });
    });
  }

  if (els.aiWa && els.aiWa.addEventListener) {
    els.aiWa.addEventListener('click', function () {
      if (!lastMilan) return;
      if (window.open) window.open('https://wa.me/?text=' + encodeURIComponent(buildMilanWaText(lastMilan, true)), '_blank', 'noopener');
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
