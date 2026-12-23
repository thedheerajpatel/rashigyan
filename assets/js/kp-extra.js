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

  function northChartSvg(res, lang, chartType, rotateFrom) {
    if (!res || !res.cusps || !res.planets) return '';
    var mode = (chartType === 'lagna' || chartType === 'chandra') ? chartType : 'kp';
    var rot = (typeof rotateFrom === 'number' && rotateFrom >= 1 && rotateFrom <= 12) ? Math.floor(rotateFrom) : 1;
    var moonObj = res.planets.filter(function (p) { return p.key === 'moon'; })[0];
    var baseRashi = mode === 'chandra'
      ? (moonObj ? moonObj.rashi : res.cusps[0].rashi)
      : (typeof res.ascRashi === 'number' ? res.ascRashi : res.cusps[0].rashi);
    if (mode !== 'kp' && rot > 1) baseRashi = (baseRashi + rot - 1) % 12;
    var byHouse = {};
    res.planets.forEach(function (p) {
      var lbl = abbrOf(p.key, lang) + (p.retro ? '(R)' : '');
      var hNum = mode === 'kp'
        ? (((p.house - rot) + 12) % 12) + 1
        : (((p.rashi - baseRashi + 12) % 12) + 1);
      (byHouse[hNum] = byHouse[hNum] || []).push(lbl);
    });
    var title = mode === 'chandra'
      ? (lang === 'hi' ? 'चन्द्र कुंडली (Moon Chart)' : 'Chandra Kundli (Moon Chart)')
      : (mode === 'lagna'
        ? (lang === 'hi' ? 'वैदिक लग्न चक्र (D1)' : 'Vedic Lagna Chart (D1)')
        : (lang === 'hi' ? 'KP प्लैसिडस भाव चक्र' : (lang === 'hg' ? 'KP Placidus Bhava Chakra' : 'KP Placidus House Chart')));
    var s = '<svg class="kp-svg" viewBox="0 0 420 420" role="img" aria-label="' + esc(title) + '">';
    s += '<defs><linearGradient id="kpBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#141a29" class="svg-bg-a"/><stop offset="100%" stop-color="#0d111b" class="svg-bg-b"/></linearGradient></defs>';
    s += '<rect class="svg-frame" x="4" y="4" width="412" height="412" fill="url(#kpBg)" stroke="#c9a24b" stroke-width="1.4" rx="10"/>';
    // Highlight Lagna diamond
    s += '<polygon class="svg-lagna" points="210,4 313,107 210,210 107,107" fill="rgba(212,175,95,.10)"/>';
    s += '<g class="svg-lines" stroke="#c9a24b" stroke-width="1.0" opacity=".62">';
    s += '<line x1="4" y1="4" x2="416" y2="416"/><line x1="416" y1="4" x2="4" y2="416"/>';
    s += '<path d="M210 4 L416 210 L210 416 L4 210 Z" fill="none"/>';
    s += '</g>';
    for (var h = 0; h < 12; h++) {
      var sp = SIGN_POS[h], cp = HOUSE_CENTER[h];
      var rashiNum = mode === 'kp'
        ? ((res.cusps[(h + rot - 1) % 12].rashi % 12) + 1)
        : (((baseRashi + h) % 12) + 1);
      s += '<text class="svg-sign" x="' + sp[0] + '" y="' + sp[1] + '" text-anchor="middle" dominant-baseline="middle" font-size="11.5" font-weight="600" font-family="JetBrains Mono, monospace" fill="#d4af5f">' + rashiNum + '</text>';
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
          s += '<text class="' + (isR ? 'svg-pl-r' : 'svg-pl') + '" x="' + (cp[0] + xOff) + '" y="' + (cp[1] + yOff) + '" text-anchor="middle" dominant-baseline="middle" font-size="13" font-weight="600" font-family="JetBrains Mono, monospace" fill="' + (isR ? '#fb7185' : '#f4efe4') + '">' + esc(pl) + '</text>';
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
        var ayanamsaMode = entry.ayanamsaMode === 'old' || entry.ayanamsaMode === 'straight' ? entry.ayanamsaMode : 'newcomb';
        var nodeMode = entry.nodeMode === 'true' ? 'true' : 'mean';
        var item = {
          name: (entry.name || '').trim() || 'KP Chart',
          dob: entry.dob,
          bt: entry.bt,
          noTime: !!entry.noTime,
          city: entry.city || 'Delhi',
          lat: entry.lat == null ? null : entry.lat,
          lon: entry.lon == null ? null : entry.lon,
          tz: entry.tz || 'Asia/Kolkata',
          ayanamsaMode: ayanamsaMode,
          nodeMode: nodeMode,
          savedAt: Date.now()
        };
        var id = [item.dob, item.bt, item.city.toLowerCase().trim(), item.noTime ? 'unknown' : 'known', item.lat, item.lon, item.tz, ayanamsaMode, nodeMode].join('|');
        item.id = id;
        list = list.filter(function (x) {
          if (x.id === id) return false;
          if (x.ayanamsaMode != null || x.nodeMode != null) return true;
          return !(ayanamsaMode === 'newcomb' && nodeMode === 'mean' && x.dob === item.dob && x.bt === item.bt &&
            String(x.city || '').toLowerCase().trim() === String(item.city).toLowerCase().trim() && !!x.noTime === item.noTime &&
            x.lat === item.lat && x.lon === item.lon && x.tz === item.tz);
        });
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
      var regional = root.REGIONAL_LANGUAGES && root.REGIONAL_LANGUAGES[lang];
      var title = regional ? regional.text.savedCharts : (lang === 'hi' ? 'सहेजी गई कुंडलियाँ (1-क्लिक खोलें)' : (lang === 'hg' ? 'Saved Kundli Charts (1-Click Load)' : 'Saved Charts (1-Click Load)'));
      var html = '<div class="saved-bar__head"><span>' + esc(title) + '</span></div><div class="saved-chips">';
      list.forEach(function (c, i) {
        var parts = c.name.trim().split(/\s+/);
        var initials = ((parts[0] ? parts[0][0] : 'K') + (parts[1] ? parts[1][0] : '')).toUpperCase();
        html += '<div class="saved-chip"><button type="button" class="saved-chip__btn" data-saved-idx="' + i + '">' +
          '<span class="saved-chip__av">' + esc(initials) + '</span>' +
          '<span class="saved-chip__info"><strong>' + esc(c.name) + '</strong><small>' + esc(c.dob) + ' · ' + esc(c.bt) + ' · ' + esc(c.city.split(',')[0]) + '</small></span>' +
          '</button><button type="button" class="saved-chip__del" data-del-id="' + esc(c.id) + '" aria-label="' + esc(regional ? regional.text.remove : 'Remove') + ' ' + esc(c.name) + '">×</button></div>';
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
        ctaChat: 'इस समय पर गुरु जी से पूछें →', ctaKp: 'पूरी रिपोर्ट खोलें →'
      },
      en: {
        eyebrow: 'LIVE SKY · KP NEWCOMB', title: 'Real-Time KP Sky Instrument',
        asc: 'Ascendant Now', rp: 'Ruling Planets (RP)', city: 'New Delhi (IST)',
        cols: ['Planet', 'Deg', 'Sign', 'Star', 'Sub', 'Sub-Sub'],
        ctaChat: 'Ask Guru Ji About Right Now →', ctaKp: 'Open Full Report →'
      },
      hg: {
        eyebrow: 'LIVE SKY · KP NEWCOMB', title: 'Abhi ka Live KP Chart',
        asc: 'Lagna Abhi', rp: 'Ruling Planets (RP)', city: 'New Delhi (IST)',
        cols: ['Planet', 'Deg', 'Rashi', 'Star', 'Sub', 'Sub-Sub'],
        ctaChat: 'Abhi ke Time par Guru Ji se Puchein →', ctaKp: 'Full Report Kholein →'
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
      var btStr = clock;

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

  function renderChartSwitcher(el, res, lang, opts) {
    if (!el || !res || !res.cusps || !res.planets) return;
    var isNoTime = !!(opts && opts.timeUnknown);
    var active = isNoTime ? 'chandra' : 'kp';
    var rotateFrom = 1;
    var asc = typeof res.ascRashi === 'number' ? res.ascRashi : res.cusps[0].rashi;
    var shifts = [];
    if (!isNoTime) {
      res.planets.forEach(function (p) {
        var wsH = ((p.rashi - asc + 12) % 12) + 1;
        if (wsH !== p.house) shifts.push(lordLabel(p.key, lang) + ': D1 H' + wsH + ' → KP H' + p.house);
      });
    }
    var rotLabels = [
      'H1 Lagna', 'H2 Wealth', 'H3 Siblings', 'H4 Home/Mother', 'H5 Child/Love', 'H6 Job/Health',
      'H7 Spouse/Partner', 'H8 Longevity', 'H9 Luck/Father', 'H10 Career', 'H11 Gains', 'H12 Foreign/Loss'
    ];
    var rotPrefix = lang === 'hi' ? 'भाव घुमाएँ (Rotate):' : (lang === 'hg' ? 'Rotate Chart:' : 'Rotate Chart:');
    var labels = lang === 'hi'
      ? { kp: 'KP भाव (Placidus)', lagna: 'लग्न चक्र (D1)', chandra: 'चन्द्र कुंडली', noteKp: 'KP समय व घटना के लिए Bhava Chalit; वैदिक योग/दोष के लिए Lagna (D1); और बिना जन्म समय के लिए Chandra Kundli देखें।', noteNoTime: 'जन्म समय अज्ञात है — इसलिए अभी चन्द्र कुंडली (BNN + गोचर) सक्रिय है।' }
      : (lang === 'hg'
        ? { kp: 'KP Bhava (Placidus)', lagna: 'Lagna Chart (D1)', chandra: 'Chandra Kundli', noteKp: 'Timing ke liye KP Bhava, Vedic yog/strength ke liye Lagna (D1), aur bina birth time ke liye Chandra Kundli dekhein.', noteNoTime: 'Birth time nahi pata — isliye abhi Chandra Kundli (BNN + Gochar) active hai.' }
        : { kp: 'KP Bhava (Placidus)', lagna: 'Lagna Chart (D1)', chandra: 'Chandra Kundli', noteKp: 'Use KP Bhava for timing, Lagna (D1) for Vedic yogas/strength, and Chandra Kundli when birth time is unknown.', noteNoTime: 'Birth time unknown — showing Chandra Kundli (Moon chart for BNN & Gochar).' });

    function draw() {
      var tabs = isNoTime
        ? '<button type="button" class="cs-tab is-active" data-cs="chandra">' + esc(labels.chandra) + '</button>'
        : '<button type="button" class="cs-tab' + (active === 'kp' ? ' is-active' : '') + '" data-cs="kp">' + esc(labels.kp) + '</button>' +
          '<button type="button" class="cs-tab' + (active === 'lagna' ? ' is-active' : '') + '" data-cs="lagna">' + esc(labels.lagna) + '</button>' +
          '<button type="button" class="cs-tab' + (active === 'chandra' ? ' is-active' : '') + '" data-cs="chandra">' + esc(labels.chandra) + '</button>';
      var rotHtml = isNoTime ? '' : (
        '<div class="cs-rot"><label>' + esc(rotPrefix) + ' <select class="cs-rot-sel" aria-label="Rotate chart house">' +
        rotLabels.map(function (lbl, idx) {
          var v = idx + 1;
          return '<option value="' + v + '"' + (v === rotateFrom ? ' selected' : '') + '>' + esc(lbl) + '</option>';
        }).join('') +
        '</select></label>' +
        (rotateFrom > 1 ? '<span class="badge badge--gold">Rotated → ' + esc(rotLabels[rotateFrom - 1]) + '</span>' : '') +
        '</div>'
      );
      var shiftHtml = (active !== 'chandra' && rotateFrom === 1 && shifts.length)
        ? '<div class="cs-shifts">' + shifts.slice(0, 6).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>'
        : '';
      el.innerHTML =
        '<div class="cs-wrap">' +
        '<div class="cs-tabs" role="tablist" aria-label="Chart type">' + tabs + '</div>' +
        rotHtml +
        northChartSvg(res, lang, active, rotateFrom) +
        '<p class="cs-note">' + esc(isNoTime ? labels.noteNoTime : labels.noteKp) + '</p>' +
        shiftHtml +
        '</div>';
      if (el.querySelectorAll) {
        var btns = el.querySelectorAll('.cs-tab');
        for (var i = 0; i < btns.length; i++) {
          btns[i].addEventListener('click', function () {
            active = this.getAttribute('data-cs') || 'kp';
            draw();
          });
        }
        var rotSel = el.querySelector('.cs-rot-sel');
        if (rotSel) {
          rotSel.addEventListener('change', function () {
            rotateFrom = Math.max(1, Math.min(12, parseInt(this.value, 10) || 1));
            draw();
          });
        }
      }
    }
    draw();
  }

  root.KpExtra = {
    northChartSvg: northChartSvg,
    renderChartSwitcher: renderChartSwitcher,
    SavedCharts: SavedCharts,
    computeTransit: computeTransit,
    startLiveSky: startLiveSky,
    lordLabel: lordLabel,
    rashiLabel: rashiLabel,
    dmsShort: dmsShort
  };
})(typeof window !== 'undefined' ? window : globalThis);
