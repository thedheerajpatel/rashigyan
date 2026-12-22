// पंचांग पेज: तारीख + शहर → तिथि, नक्षत्र, योग, करण, राहु काल, अभिजित, चौघड़िया
(function () {
  'use strict';
  var J = window.Jyotish, U = window.ToolsUI;
  var form = document.getElementById('panchang-form');
  if (!J || !U || !form) return;
  var I = U.I, K = U.K, P = I.panchang || {};
  var dateEl = document.getElementById('pc-date');
  var cityEl = document.getElementById('pc-city');
  var result = document.getElementById('panchang-result');
  var statsEl = document.getElementById('pc-stats');
  var coreEl = document.getElementById('pc-core');
  var kaalEl = document.getElementById('pc-kaal');
  var chogEl = document.getElementById('pc-choghadiya');
  var shareBtn = document.getElementById('pc-share');
  var copiedEl = document.getElementById('pc-copied');

  function stat(label, value) {
    return '<div class="stat"><span>' + label + '</span><strong>' + value + '</strong></div>';
  }
  function endHtml(x) {
    return x.endLabel + (x.endNext ? ' <small class="muted">(' + I.plusNextDay + ')</small>' : '');
  }
  function kaalRow(label, range, hint, gold) {
    return '<div class="time-row' + (gold ? ' time-row--gold' : '') + '">' +
      '<div><strong>' + label + '</strong>' + (hint ? '<small>' + hint + '</small>' : '') + '</div>' +
      '<span class="time-row__val">' + range + '</span></div>';
  }

  function render(scroll) {
    var dt = U.parseIso(dateEl && dateEl.value);
    if (!dt) { alert(I.alertDate); return; }
    var city = cityEl ? cityEl.value.trim() : '';
    U.resolvePlace(cityEl, dateEl.value, '06:00', function (place) {
      var p = J.panchang({ year: dt.y, month: dt.m, day: dt.d, tzOffset: place.tzOffset, lat: place.lat, lon: place.lon });

    if (statsEl) {
      statsEl.innerHTML =
        stat(P.sunrise, p.sunrise) +
        stat(P.sunset, p.sunset) +
        stat(P.weekday, I.weekdays[p.weekday]) +
        stat(P.moonRashi, K.rashis[p.moonRashi]) +
        stat(P.sunRashi, K.rashis[p.sunRashi]);
    }

    var tithiName = p.tithi.index === 29 ? I.amavasya : I.tithis[p.tithi.nameIdx];
    var tithiFull = I.paksha[p.tithi.paksha] + ' ' + tithiName;
    if (coreEl) {
      var rows = [
        [P.tithi, tithiFull, endHtml(p.tithi)],
        [P.nakshatra, K.nakshatras[p.nakshatra.index] + ' <span class="muted">· ' + P.pada + ' ' + p.nakshatra.pada + '</span>', endHtml(p.nakshatra)],
        [P.yoga, I.yogas[p.yoga.index], endHtml(p.yoga)],
        [P.karana, I.karanas[p.karana.nameIdx], endHtml(p.karana)]
      ];
      coreEl.innerHTML = rows.map(function (r) {
        return '<tr><td><strong>' + r[0] + '</strong></td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>';
      }).join('');
    }

    if (kaalEl) {
      kaalEl.innerHTML =
        kaalRow(P.rahu, p.rahu.startLabel + ' – ' + p.rahu.endLabel, P.rahuHint) +
        kaalRow(P.yama, p.yama.startLabel + ' – ' + p.yama.endLabel, '') +
        kaalRow(P.gulik, p.gulik.startLabel + ' – ' + p.gulik.endLabel, '') +
        kaalRow(P.abhijit, p.abhijit.startLabel + ' – ' + p.abhijit.endLabel, P.abhijitHint, true);
    }

    if (chogEl) {
      chogEl.innerHTML = p.choghadiya.map(function (s) {
        return '<div class="chog ' + (s.good ? 'chog--good' : 'chog--bad') + '">' +
          '<strong>' + I.chog[s.key] + '</strong>' +
          '<span>' + s.start + ' – ' + s.end + '</span>' +
          '<em>' + (s.good ? I.good : I.bad) + '</em></div>';
      }).join('');
    }

      if (result) result.hidden = false;
      if (cityEl) cityEl.value = city;
      U.setUrl('/panchang/', { date: U.isoOf(dt.y, dt.m, dt.d), city: city });
      if (scroll && result && result.scrollIntoView) result.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    render(true);
  });

  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      U.share(shareBtn, copiedEl, '/panchang/', { date: dateEl ? dateEl.value : '', city: cityEl ? cityEl.value.trim() : '' });
    });
  }

  if (window.PlacePicker && cityEl) window.PlacePicker.attach(cityEl);

  // आरंभ: कैश में पुरानी तारीख न रहे – आज की तारीख; URL में date हो तो वही
  var qDate = U.param('date'), qCity = U.param('city');
  if (dateEl) dateEl.value = (qDate && U.parseIso(qDate)) ? qDate : U.todayIso();
  if (qCity && cityEl) cityEl.value = qCity;
  render(false);
})();
