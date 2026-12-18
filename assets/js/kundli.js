// कुंडली पेज: फ़ॉर्म → गणना → उत्तर भारतीय शैली का चार्ट + विवरण
(function () {
  'use strict';
  var A = window.Astro;
  var form = document.getElementById('kundli-form');
  if (!A || !form) return;

  var RASHI_NUM = ['१', '२', '३', '४', '५', '६', '७', '८', '९', '१०', '११', '१२'];
  var HI_MONTHS = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितम्बर', 'अक्टूबर', 'नवम्बर', 'दिसम्बर'];

  var CITY_COORDS = function (v) {
    v = (v || '').toLowerCase();
    if (v.indexOf('दिल्ली') !== -1 || v.indexOf('delhi') !== -1 || v.indexOf('नई दिल्ली') !== -1) return [28.6139, 77.2090];
    if (v.indexOf('मुंबई') !== -1 || v.indexOf('mumbai') !== -1) return [19.0760, 72.8777];
    if (v.indexOf('कोलकाता') !== -1 || v.indexOf('kolkata') !== -1) return [22.5726, 88.3639];
    if (v.indexOf('चेन्नई') !== -1 || v.indexOf('chennai') !== -1) return [13.0827, 80.2707];
    if (v.indexOf('बेंगल') !== -1 || v.indexOf('bengaluru') !== -1 || v.indexOf('bangalore') !== -1) return [12.9716, 77.5946];
    if (v.indexOf('हैदराबाद') !== -1 || v.indexOf('hyderabad') !== -1) return [17.3850, 78.4867];
    if (v.indexOf('जयपुर') !== -1 || v.indexOf('jaipur') !== -1) return [26.9124, 75.7873];
    if (v.indexOf('लखनऊ') !== -1 || v.indexOf('lucknow') !== -1) return [26.8467, 80.9462];
    if (v.indexOf('पटना') !== -1 || v.indexOf('patna') !== -1) return [25.5941, 85.1376];
    if (v.indexOf('अहमदाबाद') !== -1 || v.indexOf('ahmedabad') !== -1) return [23.0225, 72.5714];
    if (v.indexOf('पुणे') !== -1 || v.indexOf('pune') !== -1) return [18.5204, 73.8567];
    if (v.indexOf('भोपाल') !== -1 || v.indexOf('bhopal') !== -1) return [23.2599, 77.4126];
    if (v.indexOf('इंदौर') !== -1 || v.indexOf('indore') !== -1) return [22.7196, 75.8577];
    if (v.indexOf('वाराणसी') !== -1 || v.indexOf('banaras') !== -1 || v.indexOf('varanasi') !== -1) return [25.3176, 82.9739];
    if (v.indexOf('नागपुर') !== -1 || v.indexOf('nagpur') !== -1) return [21.1458, 79.0882];
    if (v.indexOf('सूरत') !== -1 || v.indexOf('surat') !== -1) return [21.1702, 72.8311];
    if (v.indexOf('कानपुर') !== -1 || v.indexOf('kanpur') !== -1) return [26.4499, 80.3319];
    if (v.indexOf('जोधपुर') !== -1 || v.indexOf('jodhpur') !== -1) return [26.2389, 73.0243];
    if (v.indexOf('चंडीगढ़') !== -1 || v.indexOf('chandigarh') !== -1) return [30.7333, 76.7794];
    if (v.indexOf('गुवाहाटी') !== -1 || v.indexOf('guwahati') !== -1) return [26.1445, 91.7362];
    if (v.indexOf('रांची') !== -1 || v.indexOf('ranchi') !== -1) return [23.3441, 85.3096];
    if (v.indexOf('रायपुर') !== -1 || v.indexOf('raipur') !== -1) return [21.2514, 81.6296];
    if (v.indexOf('देहरादून') !== -1 || v.indexOf('dehradun') !== -1) return [30.3165, 78.0322];
    if (v.indexOf('जम्मू') !== -1 || v.indexOf('jammu') !== -1) return [32.7266, 74.8570];
    if (v.indexOf('श्रीनगर') !== -1 || v.indexOf('srinagar') !== -1) return [34.0837, 74.7973];
    if (v.indexOf('अमृतसर') !== -1 || v.indexOf('amritsar') !== -1) return [31.6340, 74.8723];
    if (v.indexOf('कोच्चि') !== -1 || v.indexOf('kochi') !== -1 || v.indexOf('तिरुवनंतपुरम') !== -1) return [9.9312, 76.2673];
    if (v.indexOf('गया') !== -1) return [24.7914, 85.0002];
    return [25.3176, 82.9739]; // वाराणसी (डिफ़ॉल्ट – भारत का केंद्रीय देशांतर क्षेत्र)
  };

  // उत्तर भारतीय शैली चार्ट: 12 गृहों के केंद्र (400x400)
  var HOUSE_CENTER = [
    [200, 100], [100, 50], [50, 100], [100, 200], [50, 300], [100, 350],
    [200, 300], [300, 350], [350, 300], [300, 200], [350, 100], [300, 50]
  ];

  function chartSVG(result) {
    var asc = result.ascRashi;
    var byHouse = {};
    result.planets.forEach(function (p) {
      (byHouse[p.house] = byHouse[p.house] || []).push(p.abbr);
    });
    var s = '<svg viewBox="0 0 400 400" role="img" aria-label="उत्तर भारतीय शैली की जन्म कुंडली">';
    s += '<rect x="4" y="4" width="392" height="392" fill="#fffaf0" stroke="#c8922a" stroke-width="2" rx="6"/>';
    s += '<g stroke="#8b6a2a" stroke-width="1.2" opacity=".85">';
    s += '<line x1="0" y1="0" x2="400" y2="400"/><line x1="400" y1="0" x2="0" y2="400"/>';
    s += '<path d="M200 0 L400 200 L200 400 L0 200 Z" fill="none"/>';
    s += '</g>';
    for (var h = 0; h < 12; h++) {
      var rashi = (asc + h) % 12;
      var c = HOUSE_CENTER[h];
      s += '<text x="' + c[0] + '" y="' + (c[1] + 26) + '" text-anchor="middle" font-size="11" fill="#a08a5a" font-family="Mukta, sans-serif">' + RASHI_NUM[rashi] + '</text>';
      var pls = byHouse[h + 1] || [];
      if (pls.length) {
        var startY = c[1] - (pls.length - 1) * 8 + 2;
        pls.forEach(function (ab, i) {
          s += '<text x="' + c[0] + '" y="' + (startY + i * 16) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#14122b" font-family="Mukta, sans-serif">' + ab + '</text>';
        });
      }
      if (h === 0) {
        s += '<text x="' + (c[0]) + '" y="' + (c[1] - 34) + '" text-anchor="middle" font-size="10" fill="#8b2a3c" font-family="Mukta, sans-serif">लग्न</text>';
      }
    }
    s += '</svg>';
    return s;
  }

  function fmtDate(d) {
    return d.getUTCDate() + ' ' + HI_MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  }
  function degStr(p) {
    var d = Math.floor(p.degInSign);
    var m = Math.floor((p.degInSign - d) * 60);
    return d + '° ' + String(m).padStart(2, '0') + "'";
  }

  function render(res, name) {
    var el = document.getElementById('kundli-result');
    if (el) el.hidden = false;
    var who = name ? '<p class="muted">जन्म: <strong>' + name + '</strong></p>' : '';

    document.getElementById('k-chart').innerHTML = chartSVG(res);

    document.getElementById('k-basic').innerHTML =
      '<div class="def-list">' +
      '<div><dt>लग्न (Ascendant)</dt><dd>' + A.RASHIS[res.ascRashi] + ' लग्न</dd></div>' +
      '<div><dt>चन्द्र राशि</dt><dd>' + A.RASHIS[res.moonRashi] + '</dd></div>' +
      '<div><dt>सूर्य राशि</dt><dd>' + A.RASHIS[res.sunRashi] + '</dd></div>' +
      '<div><dt>जन्म नक्षत्र</dt><dd>' + A.NAKSHATRAS[res.moonNakshatra] + ' · पद ' + res.moonPada + '</dd></div>' +
      '<div><dt>तिथि</dt><dd>' + res.tithi.label + '</dd></div>' +
      '<div><dt>वर्तमान महादशा</dt><dd>' + res.currentDasha.lord + ' <small class="muted">(' + fmtDate(res.currentDasha.start) + ' – ' + fmtDate(res.currentDasha.end) + ')</small></dd></div>' +
      '</div>' + who;

    // ग्रह स्थिति तालिका
    var rows = res.planets.map(function (p) {
      return '<tr><td><strong>' + p.name + '</strong></td><td>' + A.RASHIS[p.rashi] + '</td><td>' + degStr(p) + '</td><td>' + p.house + '</td><td>' + A.NAKSHATRAS[p.nakshatra] + '</td></tr>';
    }).join('');
    document.getElementById('k-planets').innerHTML =
      '<thead><tr><th>ग्रह</th><th>राशि</th><th>अंश</th><th>भाव</th><th>नक्षत्र</th></tr></thead><tbody>' + rows + '</tbody>';

    // महादशा तालिका (वर्तमान से अगली 3 दशाएँ)
    var activeIdx = 0;
    res.dashas.forEach(function (d, i) { if (d.active) activeIdx = i; });
    var dRows = res.dashas.slice(activeIdx, activeIdx + 4).map(function (d) {
      return '<tr><td>' + d.lord + '</td><td>' + fmtDate(d.start) + '</td><td>' + fmtDate(d.end) + '</td><td>' + (d.active ? '<span class="badge badge--green">चल रही</span>' : '<span class="badge">आगामी</span>') + '</td></tr>';
    }).join('');
    document.getElementById('k-dasha').innerHTML = '<thead><tr><th>महादशा</th><th>प्रारंभ</th><th>समाप्ति</th><th>स्थिति</th></tr></thead><tbody>' + dRows + '</tbody>';

    // मंगल दोष
    var mangalEl = document.getElementById('k-mangal');
    if (res.marsDosha) {
      var mars = res.planets[2];
      mangalEl.innerHTML = '<strong>मंगल दोष (मांगलिक) का संकेत मिलता है।</strong> मंगल लग्न से ' + mars.house + 'वें भाव' + (res.marsFromMoonHouse !== mars.house ? ' तथा चन्द्र से ' + res.marsFromMoonHouse + 'वें भाव' : '') + ' में होने से यह संकेत बनता है। यह केवल प्रारंभिक विचार है – विवाह-मिलान से पहले योग्य ज्योतिषी से पूर्ण विचार कराएँ।';
    } else {
      mangalEl.innerHTML = '<strong>मंगल दोष नहीं दिखता।</strong> मंगल लग्न से ' + res.planets[2].house + 'वें भाव में तथा चन्द्र से ' + res.marsFromMoonHouse + 'वें भाव में है, जो दोष-भावों (1, 2, 4, 7, 8, 12) में नहीं आता।';
    }

    // शुभ रत्न सुझाव चन्द्र राशि के आधार पर
    var rashiIndex = res.moonRashi;
    var gem = RASHI_GEM[rashiIndex];
    document.getElementById('k-gem').innerHTML =
      '<strong>चन्द्र राशि ' + A.RASHIS[rashiIndex] + ' के अनुसार:</strong> ' + gem.text +
      ' <a href="/ratna/">रत्न गाइड पढ़ें →</a>';
  }

  var RASHI_GEM = [
    { text: 'मूँगा (Red Coral) – मंगल का रत्न। धारण से पहले ज्योतिषी से परामर्श करें।' },
    { text: 'हीरा / सफ़ेद पुखराज (White Sapphire) – शुक्र का रत्न।' },
    { text: 'पन्ना (Emerald) – बुध का रत्न।' },
    { text: 'मोती (Pearl) – चन्द्र का रत्न।' },
    { text: 'माणिक्य (Ruby) – सूर्य का रत्न।' },
    { text: 'पन्ना (Emerald) – बुध का रत्न।' },
    { text: 'हीरा / सफ़ेद पुखराज (White Sapphire) – शुक्र का रत्न।' },
    { text: 'मूँगा (Red Coral) – मंगल का रत्न।' },
    { text: 'पुखराज (Yellow Sapphire) – गुरु का रत्न।' },
    { text: 'नीलम (Blue Sapphire) – शनि का रत्न; सावधानी से धारण करें।' },
    { text: 'नीलम (Blue Sapphire) – शनि का रत्न; सावधानी से धारण करें।' },
    { text: 'पुखराज (Yellow Sapphire) – गुरु का रत्न।' }
  ];

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var y = +form.year.value, m = +form.month.value, d = +form.day.value;
    var hh = +form.hour.value, mm = +form.minute.value;
    if (!y || !m || !d || isNaN(hh) || isNaN(mm)) {
      alert('कृपया जन्म तिथि और समय पूरा भरें।');
      return;
    }
    var city = form.city.value.trim();
    var coords = CITY_COORDS(city);
    var lat = coords[0], lon = coords[1];
    var tz = 5.5; // भारतीय मानक समय
    try {
      var res = A.computeAll({ year: y, month: m, day: d, hour: hh, minute: mm, tzOffset: tz, lat: lat, lon: lon });
      render(res, form.name.value.trim());
      document.getElementById('kundli-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      alert('गणना में कुछ गड़बड़ हुई। कृपया तिथि जाँचें।');
    }
  });
})();
