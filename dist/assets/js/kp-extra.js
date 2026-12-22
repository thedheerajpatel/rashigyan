// KP Extra: उत्तर भारतीय KP कुंडली SVG, लाइव आकाश (Live Sky), Saved Charts, और गोचर (Transit)
(function (root) {
  'use strict';

  var EN_ABBR = { sun: 'Su', moon: 'Mo', mars: 'Ma', mercury: 'Me', jupiter: 'Ju', venus: 'Ve', saturn: 'Sa', rahu: 'Ra', ketu: 'Ke' };
  var HI_ABBR = { sun: 'सू', moon: 'चं', mars: 'मं', mercury: 'बु', jupiter: 'गु', venus: 'शु', saturn: 'श', rahu: 'रा', ketu: 'के' };
  var EN_RASHIS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  var HI_RASHIS = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  var HG_RASHIS = ['Mesh', 'Vrishabh', 'Mithun', 'Kark', 'Singh', 'Kanya', 'Tula', 'Vrishchik', 'Dhanu', 'Makar', 'Kumbh', 'Meen'];
  var EN_LORDS = { sun: 'Sun', moon: 'Moon', mars: 'Mars', mercury: 'Mercury', jupiter: 'Jupiter', venus: 'Venus', saturn: 'Saturn', rahu: 'Rahu', ketu: 'Ketu' };
  var HI_LORDS = { sun: 'सूर्य', moon: 'चन्द्र', mars: 'मंगल', mercury: 'बुध', jupiter: 'गुरु', venus: 'शुक्र', saturn: 'शनि', rahu: 'राहु', ketu: 'केतु' };

  var HOUSE_CENTER = [
    [210, 102], [105, 48], [52, 102], [105, 210], [52, 318], [105, 372],
    [210, 318], [315, 372], [368, 318], [315, 210], [368, 102], [315, 48]
  ];
  var SIGN_POS = [
    [210, 165], [105, 78], [76, 105], [164, 210], [76, 315], [105, 344],
    [210, 256], [315, 344], [344, 315], [256, 210], [344, 105], [315, 78]
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function dmsShort(lon) {
    var d = ((lon % 30) + 30) % 30;
    var tot = Math.floor(d * 3600 + 0.5);
    var deg = Math.floor(tot / 3600);
    var min = Math.floor((tot - deg * 3600) / 60);
    var sec = tot % 60;
    return pad(deg) + '°' + pad(min) + '′' + pad(sec) + '″';
  }

  function lordLabel(key, lang) {
    if (!key) return '—';
    if (lang === 'hi') return HI_LORDS[key] || key;
    return EN_LORDS[key] || key;
  }

  function rashiLabel(idx, lang) {
    if (lang === 'hi') return HI_RASHIS[idx] || '';
    if (lang === 'hg') return HG_RASHIS[idx] || '';
    return EN_RASHIS[idx] || '';
  }

  function abbrOf(key, lang) {
    return (lang === 'hi' ? HI_ABBR[key] : EN_ABBR[key]) || key;
  }

  function northChartSvg(res, lang) {
    if (!res || !res.cusps || !res.planets) return '';
    var byHouse = {};
    res.planets.forEach(function (p) {
      var lbl = abbrOf(p.key, lang) + (p.retro ? '(R)' : '');
      (byHouse[p.house] = byHouse[p.house] || []).push(lbl);
    });
    var title = lang === 'hi' ? 'KP प्लैसिडस भाव चक्र' : (lang === 'hg' ? 'KP Placidus Bhava Chakra' : 'KP Placidus House Chart');
    var s = '<svg class="kp-svg" viewBox="0 0 420 420" role="img" aria-label="' + esc(title) + '">';
    s += '<defs><linearGradient id="kpBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#11131b"/><stop offset="100%" stop-color="#0b0c12"/></linearGradient></defs>';
    s += '<rect x="4" y="4" width="412" height="412" fill="url(#kpBg)" stroke="rgba(202,165,96,.65)" stroke-width="1.5" rx="4"/>';
    // Highlight Lagna diamond
    s += '<polygon points="210,4 313,107 210,210 107,107" fill="rgba(202,165,96,.10)"/>';
    s += '<g stroke="rgba(202,165,96,.48)" stroke-width="1.1">';
    s += '<line x1="4" y1="4" x2="416" y2="416"/><line x1="416" y1="4" x2="4" y2="416"/>';
    s += '<path d="M210 4 L416 210 L210 416 L4 210 Z" fill="none"/>';
    s += '</g>';
    for (var h = 0; h < 12; h++) {
      var sp = SIGN_POS[h], cp = HOUSE_CENTER[h];
      var rashiNum = (res.cusps[h].rashi % 12) + 1;
      s += '<text x="' + sp[0] + '" y="' + sp[1] + '" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="500" font-family="JetBrains Mono, monospace" fill="#caa560" opacity=".88">' + rashiNum + '</text>';
      var list = byHouse[h + 1] || [];
      if (list.length) {
        var cols = list.length > 3 ? 2 : 1;
        list.forEach(function (pl, idx) {
          var row = cols === 2 ? Math.floor(idx / 2) : idx;
          var col = cols === 2 ? (idx % 2) : 0;
          var totalRows = Math.ceil(list.length / cols);
          var xOff = cols === 2 ? (col === 0 ? -24 : 24) : 0;
          var yOff = (row - (totalRows - 1) / 2) * 16;
          var isR = pl.indexOf('(R)') !== -1;
          s += '<text x="' + (cp[0] + xOff) + '" y="' + (cp[1] + yOff) + '" text-anchor="middle" dominant-baseline="middle" font-size="12.5" font-weight="500" font-family="JetBrains Mono, monospace" fill="' + (isR ? '#de9296' : '#f2ece0') + '">' + esc(pl) + '</text>';
        });
      }
    }
    s += '</svg>';
    return s;
  }

  // Saved Charts (localStorage)
  var STORE_KEY = 'dag_saved_charts_v1';
  var SavedCharts = {
    list: function () {
      try {
        var raw = root.localStorage && root.localStorage.getItem(STORE_KEY);
        var arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (e) { return []; }
    },
    save: function (entry) {
      if (!entry || !entry.dob || !entry.bt) return;
      try {
        var list = SavedCharts.list();
        var id = [entry.dob, entry.bt, String(entry.city || '').toLowerCase().trim()].join('|');
        var item = {
          id: id,
          name: (entry.name || '').trim() || 'KP Chart',
          dob: entry.dob,
          bt: entry.bt,
          city: entry.city || 'Delhi',
          lat: entry.lat || null,
          lon: entry.lon || null,
          tz: entry.tz || 'Asia/Kolkata',
          savedAt: Date.now()
        };
        list = list.filter(function (x) { return x.id !== id; });
        list.unshift(item);
        if (list.length > 10) list = list.slice(0, 10);
        if (root.localStorage) root.localStorage.setItem(STORE_KEY, JSON.stringify(list));
      } catch (e) {}
    },
    remove: function (id) {
      try {
        var list = SavedCharts.list().filter(function (x) { return x.id !== id; });
        if (root.localStorage) root.localStorage.setItem(STORE_KEY, JSON.stringify(list));
      } catch (e) {}
    },
    render: function (container, onSelect, lang) {
      if (!container) return;
      var list = SavedCharts.list();
      if (!list.length) { container.hidden = true; container.innerHTML = ''; return; }
      container.hidden = false;
      var title = lang === 'hi' ? 'सहेजी गई कुंडलियाँ (1-क्लिक खोलें)' : (lang === 'hg' ? 'Saved Kundli Charts (1-Click Load)' : 'Saved Charts (1-Click Load)');
      var html = '<div class="saved-bar__head"><span>' + esc(title) + '</span></div><div class="saved-chips">';
      list.forEach(function (c, i) {
        var parts = c.name.trim().split(/\s+/);
        var initials = ((parts[0] ? parts[0][0] : 'K') + (parts[1] ? parts[1][0] : '')).toUpperCase();
        html += '<div class="saved-chip"><button type="button" class="saved-chip__btn" data-saved-idx="' + i + '">' +
          '<span class="saved-chip__av">' + esc(initials) + '</span>' +
          '<span class="saved-chip__info"><strong>' + esc(c.name) + '</strong><small>' + esc(c.dob) + ' · ' + esc(c.bt) + ' · ' + esc(c.city.split(',')[0]) + '</small></span>' +
          '</button><button type="button" class="saved-chip__del" data-del-id="' + esc(c.id) + '" aria-label="Remove ' + esc(c.name) + '">×</button></div>';
      });
      html += '</div>';
      container.innerHTML = html;
      var btns = container.querySelectorAll('[data-saved-idx]');
      for (var i = 0; i < btns.length; i++) {
        btns[i].addEventListener('click', function () {
          var idx = +this.getAttribute('data-saved-idx');
          if (list[idx] && onSelect) onSelect(list[idx]);
        });
      }
      var dels = container.querySelectorAll('[data-del-id]');
      for (var j = 0; j < dels.length; j++) {
        dels[j].addEventListener('click', function () {
          SavedCharts.remove(this.getAttribute('data-del-id'));
          SavedCharts.render(container, onSelect, lang);
        });
      }
    }
  };

  // Transit (Gochar): वर्तमान ग्रहों को जन्म के प्लैसिडस भावों में रखना
  function computeTransit(natalChart, lat, lon, tzOffset) {
    if (!root.Jyotish || !natalChart || !natalChart.cusps) return [];
    var now = new Date();
    var ist = new Date(now.getTime() + (tzOffset == null ? 5.5 : tzOffset) * 3600000);
    var res = root.Jyotish.kpChart({
      year: ist.getUTCFullYear(), month: ist.getUTCMonth() + 1, day: ist.getUTCDate(),
      hour: ist.getUTCHours(), minute: ist.getUTCMinutes(), second: ist.getUTCSeconds(),
      tzOffset: tzOffset == null ? 5.5 : tzOffset,
      lat: lat || 28.6139, lon: lon || 77.2090
    });
    function norm360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
    function natalHouse(pLon) {
      for (var h = 0; h < 12; h++) {
        var a = natalChart.cusps[h].lon, b = natalChart.cusps[(h + 1) % 12].lon;
        if (norm360(pLon - a) < norm360(b - a) - 1e-9) return h + 1;
      }
      return 12;
    }
    return res.planets.map(function (p) {
      return {
        key: p.key, lon: p.lon, rashi: p.rashi,
        starLord: p.starLord, subLord: p.subLord, subSubLord: p.subSubLord,
        retro: p.retro, natalHouse: natalHouse(p.lon)
      };
    });
  }

  // Live Sky Widget (Second-by-second KP Sky Instrument)
  function startLiveSky(el, lang) {
    if (!el || !root.Jyotish) return;
    var prefix = { hi: '', en: '/en', hg: '/hinglish' }[lang] || '';
    var copy = {
      hi: {
        eyebrow: 'लाइव आकाश · KP न्यूकॉम्ब', title: 'इस क्षण का लाइव KP चार्ट',
        asc: 'वर्तमान लग्न', rp: 'रूलिंग प्लैनेट्स (RP)', city: 'नई दिल्ली (IST)',
        cols: ['ग्रह', 'अंश', 'राशि', 'नक्षत्र स्वामी', 'उप स्वामी', 'उप-उप'],
        ctaChat: 'इस समय पर KP AI से पूछें →', ctaKp: 'KP वर्कस्पेस खोलें →'
      },
      en: {
        eyebrow: 'LIVE SKY · KP NEWCOMB', title: 'Real-Time KP Sky Instrument',
        asc: 'Ascendant Now', rp: 'Ruling Planets (RP)', city: 'New Delhi (IST)',
        cols: ['Planet', 'Deg', 'Sign', 'Star', 'Sub', 'Sub-Sub'],
        ctaChat: 'Ask KP AI About Right Now →', ctaKp: 'Open KP Workspace →'
      },
      hg: {
        eyebrow: 'LIVE SKY · KP NEWCOMB', title: 'Abhi ka Live KP Chart',
        asc: 'Lagna Abhi', rp: 'Ruling Planets (RP)', city: 'New Delhi (IST)',
        cols: ['Planet', 'Deg', 'Rashi', 'Star', 'Sub', 'Sub-Sub'],
        ctaChat: 'Abhi ke Time par KP AI se Puchein →', ctaKp: 'KP Workspace Kholein →'
      }
    }[lang] || {};

    function update() {
      var now = new Date();
      var ist = new Date(now.getTime() + 5.5 * 3600000);
      var input = {
        year: ist.getUTCFullYear(), month: ist.getUTCMonth() + 1, day: ist.getUTCDate(),
        hour: ist.getUTCHours(), minute: ist.getUTCMinutes(), second: ist.getUTCSeconds(),
        tzOffset: 5.5, lat: 28.6139, lon: 77.2090
      };
      var c = root.Jyotish.kpChart(input);
      var rp = root.Jyotish.kpRuling(input);
      var asc = c.cusps[0];
      var clock = pad(input.hour) + ':' + pad(input.minute) + ':' + pad(input.second);
      var dateStr = pad(input.day) + '-' + pad(input.month) + '-' + input.year;
      var dobIso = input.year + '-' + pad(input.month) + '-' + pad(input.day);
      var btStr = pad(input.hour) + ':' + pad(input.minute);

      var rpHtml = rp.list.slice(0, 5).map(function (x) {
        return '<span class="chip chip--gold"><strong>' + esc(lordLabel(x.lord, lang)) + '</strong>' + (x.count > 1 ? ' ×' + x.count : '') + '</span>';
      }).join('');

      var rows = c.planets.map(function (p) {
        return '<tr><td><strong>' + esc(lordLabel(p.key, lang)) + (p.retro ? ' <span class="badge badge--red">R</span>' : '') + '</strong></td>' +
          '<td class="t-num">' + dmsShort(p.lon) + '</td>' +
          '<td>' + esc(rashiLabel(p.rashi, lang)) + '</td>' +
          '<td>' + esc(lordLabel(p.starLord, lang)) + '</td>' +
          '<td><strong>' + esc(lordLabel(p.subLord, lang)) + '</strong></td>' +
          '<td>' + esc(lordLabel(p.subSubLord, lang)) + '</td></tr>';
      }).join('');

      el.innerHTML =
        '<div class="live-sky__head">' +
          '<div><span class="eyebrow" style="margin:0 0 4px">' + esc(copy.eyebrow) + '</span>' +
          '<h2 style="margin:0;font-size:1.35rem">' + esc(copy.title) + '</h2></div>' +
          '<div class="live-sky__clock"><strong class="t-num">' + clock + '</strong><small>' + dateStr + ' · ' + esc(copy.city) + '</small></div>' +
        '</div>' +
        '<div class="live-sky__lagna">' +
          '<div><span>' + esc(copy.asc) + '</span><strong>' + esc(rashiLabel(asc.rashi, lang)) + ' · <span class="t-num">' + dmsShort(asc.lon) + '</span></strong>' +
          '<small>' + esc(lordLabel(asc.starLord, lang)) + ' / ' + esc(lordLabel(asc.subLord, lang)) + ' / ' + esc(lordLabel(asc.subSubLord, lang)) + '</small></div>' +
          '<div class="live-sky__rp"><span>' + esc(copy.rp) + '</span><div class="chip-row">' + rpHtml + '</div></div>' +
        '</div>' +
        '<div class="table-scroll"><table class="planet-table planet-table--compact"><thead><tr>' +
          copy.cols.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<div class="live-sky__foot">' +
          '<a class="btn btn--gold btn--sm" href="' + prefix + '/kp-chat/?mode=birth&dob=' + dobIso + '&bt=' + encodeURIComponent(btStr) + '&city=Delhi">' + esc(copy.ctaChat) + '</a>' +
          '<a class="btn btn--line btn--sm" href="' + prefix + '/kp/">' + esc(copy.ctaKp) + '</a>' +
        '</div>';
    }

    update();
    if (typeof root.setInterval === 'function' && !el.dataset.liveBound) {
      el.dataset.liveBound = '1';
      root.setInterval(update, 1000);
    }
  }

  root.KpExtra = {
    northChartSvg: northChartSvg,
    SavedCharts: SavedCharts,
    computeTransit: computeTransit,
    startLiveSky: startLiveSky,
    lordLabel: lordLabel,
    rashiLabel: rashiLabel,
    dmsShort: dmsShort
  };
})(typeof window !== 'undefined' ? window : globalThis);
