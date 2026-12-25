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

  var CHART_STYLE_KEY = 'dag_chart_style';
  function getChartStyle() {
    try {
      var s = root.localStorage && root.localStorage.getItem(CHART_STYLE_KEY);
      if (s === 'south' || s === 'east' || s === 'north') return s;
    } catch (e) {}
    return 'north';
  }
  function setChartStyle(style) {
    var s = (style === 'south' || style === 'east') ? style : 'north';
    try { if (root.localStorage) root.localStorage.setItem(CHART_STYLE_KEY, s); } catch (e) {}
    return s;
  }

  function svgDefsAndFrame(title, idSuffix) {
    var gid = 'kpBg' + (idSuffix || '');
    return '<svg class="kp-svg" viewBox="0 0 420 420" role="img" aria-label="' + esc(title) + '">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#141a29" class="svg-bg-a"/><stop offset="100%" stop-color="#0d111b" class="svg-bg-b"/></linearGradient></defs>' +
      '<rect class="svg-frame" x="4" y="4" width="412" height="412" fill="url(#' + gid + ')" stroke="#c9a24b" stroke-width="1.4" rx="10"/>';
  }

  function renderPlanetsInCell(list, cx, cy, colSpan) {
    if (!list || !list.length) return '';
    var cols = list.length > 3 ? 2 : 1;
    var stepX = colSpan || 22;
    return list.map(function (pl, idx) {
      var row = cols === 2 ? Math.floor(idx / 2) : idx;
      var col = cols === 2 ? (idx % 2) : 0;
      var totalRows = Math.ceil(list.length / cols);
      var xOff = cols === 2 ? (col === 0 ? -stepX : stepX) : 0;
      var yOff = (row - (totalRows - 1) / 2) * 15;
      var isR = pl.indexOf('(R)') !== -1;
      return '<text class="' + (isR ? 'svg-pl-r' : 'svg-pl') + '" x="' + (cx + xOff) + '" y="' + (cy + yOff) + '" text-anchor="middle" dominant-baseline="middle" font-size="12.5" font-weight="600" font-family="JetBrains Mono, monospace" fill="' + (isR ? '#fb7185' : '#f4efe4') + '">' + esc(pl) + '</text>';
    }).join('');
  }

  // Fixed-sign South Indian 4x4 grid coordinates [col, row] for signs 0 (Aries) .. 11 (Pisces)
  var SOUTH_CELL = [
    [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3],
    [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]
  ];
  var SIGN_SHORT = ['Ar', 'Ta', 'Ge', 'Cn', 'Le', 'Vi', 'Li', 'Sc', 'Sg', 'Cp', 'Aq', 'Pi'];

  function southChartSvg(bySign, ascSign, title, idSuffix) {
    var s = svgDefsAndFrame(title, idSuffix || 'South');
    var cw = 103, ch = 103, ox = 4, oy = 4;
    for (var i = 0; i < 12; i++) {
      var c = SOUTH_CELL[i];
      var x = ox + c[0] * cw, y = oy + c[1] * ch;
      if (i === ascSign) s += '<rect class="svg-lagna" x="' + x + '" y="' + y + '" width="' + cw + '" height="' + ch + '" fill="rgba(212,175,95,.12)"/>';
      s += '<rect class="svg-lines" x="' + x + '" y="' + y + '" width="' + cw + '" height="' + ch + '" fill="none" stroke="#c9a24b" stroke-width="1" opacity=".62"/>';
      s += '<text class="svg-sign" x="' + (x + 10) + '" y="' + (y + 15) + '" font-size="10.5" font-weight="600" font-family="JetBrains Mono, monospace" fill="#d4af5f">' + (i + 1) + ' ' + SIGN_SHORT[i] + '</text>';
      if (i === ascSign) s += '<text class="svg-sign" x="' + (x + cw - 10) + '" y="' + (y + 15) + '" text-anchor="end" font-size="9.5" font-weight="700" font-family="JetBrains Mono, monospace" fill="#d4af5f">ASC</text>';
      s += renderPlanetsInCell(bySign[i] || [], x + cw / 2, y + ch / 2 + 8, 22);
    }
    s += '<text class="svg-sign" x="210" y="198" text-anchor="middle" font-size="12" font-weight="700" font-family="Plus Jakarta Sans, sans-serif" fill="#d4af5f">' + esc(title) + '</text>';
    s += '<text class="svg-pl" x="210" y="218" text-anchor="middle" font-size="10" font-family="JetBrains Mono, monospace" opacity=".68" fill="#f4efe4">SOUTH INDIAN · FIXED SIGN</text>';
    return s + '</svg>';
  }

  // East Indian (Bengali / Odia) fixed-sign grid
  var EAST_BOX = [
    { sign: 0, x: 141, y: 4, w: 138, h: 137 },   // Aries top-center
    { sign: 1, x: 4, y: 4, w: 137, h: 68.5 },    // Taurus top-left upper (tri)
    { sign: 2, x: 4, y: 72.5, w: 137, h: 68.5 }, // Gemini top-left lower
    { sign: 3, x: 4, y: 141, w: 137, h: 138 },   // Cancer mid-left
    { sign: 4, x: 4, y: 279, w: 137, h: 68.5 },  // Leo bot-left upper
    { sign: 5, x: 4, y: 347.5, w: 137, h: 68.5 },// Virgo bot-left lower
    { sign: 6, x: 141, y: 279, w: 138, h: 137 }, // Libra bot-center
    { sign: 7, x: 279, y: 347.5, w: 137, h: 68.5 }, // Scorpio
    { sign: 8, x: 279, y: 279, w: 137, h: 68.5 },   // Sagittarius
    { sign: 9, x: 279, y: 141, w: 137, h: 138 },    // Capricorn
    { sign: 10, x: 279, y: 72.5, w: 137, h: 68.5 }, // Aquarius
    { sign: 11, x: 279, y: 4, w: 137, h: 68.5 }     // Pisces
  ];

  function eastChartSvg(bySign, ascSign, title, idSuffix) {
    var s = svgDefsAndFrame(title, idSuffix || 'East');
    EAST_BOX.forEach(function (b) {
      if (b.sign === ascSign) s += '<rect class="svg-lagna" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" fill="rgba(212,175,95,.12)"/>';
      s += '<rect class="svg-lines" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" fill="none" stroke="#c9a24b" stroke-width="1" opacity=".62"/>';
      s += '<text class="svg-sign" x="' + (b.x + 8) + '" y="' + (b.y + 14) + '" font-size="10" font-weight="600" font-family="JetBrains Mono, monospace" fill="#d4af5f">' + (b.sign + 1) + ' ' + SIGN_SHORT[b.sign] + (b.sign === ascSign ? ' · ASC' : '') + '</text>';
      s += renderPlanetsInCell(bySign[b.sign] || [], b.x + b.w / 2, b.y + b.h / 2 + 8, 24);
    });
    s += '<text class="svg-sign" x="210" y="202" text-anchor="middle" font-size="11.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif" fill="#d4af5f">' + esc(title) + '</text>';
    s += '<text class="svg-pl" x="210" y="220" text-anchor="middle" font-size="9.5" font-family="JetBrains Mono, monospace" opacity=".68" fill="#f4efe4">EAST INDIAN</text>';
    return s + '</svg>';
  }

  function renderChartAnyStyle(res, lang, chartType, rotateFrom, style) {
    if (!res || !res.cusps || !res.planets) return '';
    var st = (style === 'south' || style === 'east' || style === 'north') ? style : 'north';
    if (st === 'north') return northChartSvg(res, lang, chartType, rotateFrom);
    var mode = (chartType === 'lagna' || chartType === 'chandra') ? chartType : 'kp';
    var rot = (typeof rotateFrom === 'number' && rotateFrom >= 1 && rotateFrom <= 12) ? Math.floor(rotateFrom) : 1;
    var moonObj = res.planets.filter(function (p) { return p.key === 'moon'; })[0];
    var ascSign = mode === 'chandra'
      ? (moonObj ? moonObj.rashi : res.cusps[0].rashi)
      : (mode === 'kp' ? res.cusps[(rot - 1) % 12].rashi : (((typeof res.ascRashi === 'number' ? res.ascRashi : res.cusps[0].rashi) + rot - 1) % 12));
    var bySign = {};
    res.planets.forEach(function (p) {
      var lbl = abbrOf(p.key, lang) + (p.retro ? '(R)' : '');
      (bySign[p.rashi] = bySign[p.rashi] || []).push(lbl);
    });
    var title = mode === 'chandra' ? 'Chandra Kundli' : (mode === 'lagna' ? 'Vedic D1 Lagna' : 'KP Bhava Chakra');
    return st === 'south' ? southChartSvg(bySign, ascSign, title, 'KP' + mode) : eastChartSvg(bySign, ascSign, title, 'KP' + mode);
  }

  function vargaChartSvg(varga, lang, style) {
    if (!varga || !varga.planets) return '';
    var st = (style === 'south' || style === 'east') ? style : getChartStyle();
    var ascSign = varga.ascSign;
    if (st === 'south' || st === 'east') {
      var bySign = {};
      varga.planets.forEach(function (p) {
        (bySign[p.sign] = bySign[p.sign] || []).push(abbrOf(p.key, lang) + (p.retro ? '(R)' : ''));
      });
      return st === 'south' ? southChartSvg(bySign, ascSign, varga.title, varga.id) : eastChartSvg(bySign, ascSign, varga.title, varga.id);
    }
    var byHouse = {};
    varga.planets.forEach(function (p) {
      var hNum = ((p.sign - ascSign + 12) % 12) + 1;
      (byHouse[hNum] = byHouse[hNum] || []).push(abbrOf(p.key, lang) + (p.retro ? '(R)' : ''));
    });
    var s = svgDefsAndFrame(varga.title, varga.id);
    s += '<polygon class="svg-lagna" points="210,4 313,107 210,210 107,107" fill="rgba(212,175,95,.10)"/>';
    s += '<g class="svg-lines" stroke="#c9a24b" stroke-width="1.0" opacity=".62"><line x1="4" y1="4" x2="416" y2="416"/><line x1="416" y1="4" x2="4" y2="416"/><path d="M210 4 L416 210 L210 416 L4 210 Z" fill="none"/></g>';
    for (var h = 0; h < 12; h++) {
      var sp = SIGN_POS[h], cp = HOUSE_CENTER[h];
      s += '<text class="svg-sign" x="' + sp[0] + '" y="' + sp[1] + '" text-anchor="middle" dominant-baseline="middle" font-size="11.5" font-weight="600" font-family="JetBrains Mono, monospace" fill="#d4af5f">' + (((ascSign + h) % 12) + 1) + '</text>';
      s += renderPlanetsInCell(byHouse[h + 1] || [], cp[0], cp[1], 24);
    }
    return s + '</svg>';
  }

  function downloadSvgEl(svgEl, format, fileBase) {
    if (!svgEl || !root.Blob || !root.URL) return;
    var ser = new root.XMLSerializer().serializeToString(svgEl);
    var fname = (fileBase || 'dheeraj-astro-chart').replace(/[^a-z0-9_-]/gi, '-');
    if (format === 'svg') {
      var url = root.URL.createObjectURL(new root.Blob([ser], { type: 'image/svg+xml;charset=utf-8' }));
      var a = root.document.createElement('a');
      a.href = url; a.download = fname + '.svg';
      root.document.body.appendChild(a); a.click(); a.remove();
      root.setTimeout(function () { root.URL.revokeObjectURL(url); }, 1000);
      return;
    }
    var img = new root.Image();
    var svgUrl = root.URL.createObjectURL(new root.Blob([ser], { type: 'image/svg+xml;charset=utf-8' }));
    img.onload = function () {
      var c = root.document.createElement('canvas');
      c.width = 1080; c.height = 1080;
      var ctx = c.getContext('2d');
      ctx.fillStyle = '#070d1a'; ctx.fillRect(0, 0, 1080, 1080);
      ctx.drawImage(img, 0, 0, 1080, 1080);
      root.URL.revokeObjectURL(svgUrl);
      c.toBlob(function (blob) {
        if (!blob) return;
        var pu = root.URL.createObjectURL(blob);
        var a2 = root.document.createElement('a');
        a2.href = pu; a2.download = fname + '.png';
        root.document.body.appendChild(a2); a2.click(); a2.remove();
        root.setTimeout(function () { root.URL.revokeObjectURL(pu); }, 1000);
      }, 'image/png');
    };
    img.src = svgUrl;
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
        if (list.length > 50) list = list.slice(0, 50);
        if (root.localStorage) root.localStorage.setItem(STORE_KEY, JSON.stringify(list));
      } catch (e) {}
    },
    togglePin: function (id) {
      try {
        var list = SavedCharts.list().map(function (x) {
          if (x.id === id) x.pin = !x.pin;
          return x;
        });
        list.sort(function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (b.savedAt || 0) - (a.savedAt || 0); });
        if (root.localStorage) root.localStorage.setItem(STORE_KEY, JSON.stringify(list));
      } catch (e) {}
    },
    setTag: function (id, tag) {
      try {
        var list = SavedCharts.list().map(function (x) {
          if (x.id === id) x.tag = String(tag || '').trim().slice(0, 24);
          return x;
        });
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
      var fullList = SavedCharts.list();
      if (!fullList.length) { container.hidden = true; container.innerHTML = ''; return; }
      container.hidden = false;
      var qFilter = (container.dataset && container.dataset.q) || '';
      var qLow = qFilter.toLowerCase().trim();
      var list = qLow ? fullList.filter(function (c) {
        return (c.name + ' ' + c.city + ' ' + c.dob + ' ' + (c.tag || '')).toLowerCase().indexOf(qLow) >= 0;
      }) : fullList;
      var regional = root.REGIONAL_LANGUAGES && root.REGIONAL_LANGUAGES[lang];
      var title = regional ? regional.text.savedCharts : (lang === 'hi' ? 'क्लाइंट वॉल्ट (1-क्लिक खोलें)' : (lang === 'hg' ? 'Client Vault (1-Click Load)' : 'Client Vault (' + fullList.length + ')'));
      var html = '<div class="saved-bar__head"><span>' + esc(title) + '</span>' +
        (fullList.length >= 2 ? '<input type="search" class="saved-search" placeholder="Search name, city, tag…" value="' + esc(qFilter) + '" aria-label="Search saved clients">' : '') +
        '</div><div class="saved-chips">';
      list.forEach(function (c, i) {
        var parts = c.name.trim().split(/\s+/);
        var initials = ((parts[0] ? parts[0][0] : 'K') + (parts[1] ? parts[1][0] : '')).toUpperCase();
        html += '<div class="saved-chip' + (c.pin ? ' is-pinned' : '') + '"><button type="button" class="saved-chip__btn" data-saved-idx="' + i + '">' +
          '<span class="saved-chip__av">' + esc(initials) + '</span>' +
          '<span class="saved-chip__info"><strong>' + (c.pin ? '★ ' : '') + esc(c.name) + (c.tag ? ' <em class="saved-tag">' + esc(c.tag) + '</em>' : '') + '</strong><small>' + esc(c.dob) + ' · ' + esc(c.bt) + ' · ' + esc(c.city.split(',')[0]) + '</small></span>' +
          '</button>' +
          '<button type="button" class="saved-chip__pin" data-pin-id="' + esc(c.id) + '" aria-label="Pin ' + esc(c.name) + '" title="Pin">★</button>' +
          '<button type="button" class="saved-chip__del" data-del-id="' + esc(c.id) + '" aria-label="' + esc(regional ? regional.text.remove : 'Remove') + ' ' + esc(c.name) + '">×</button></div>';
      });
      if (!list.length) html += '<span class="muted" style="font-size:.8rem">No matching client found.</span>';
      html += '</div>';
      container.innerHTML = html;
      var sIn = container.querySelector && container.querySelector('.saved-search');
      if (sIn) {
        sIn.addEventListener('input', function () {
          if (!container.dataset) container.dataset = {};
          container.dataset.q = this.value;
          var pos = this.selectionStart;
          SavedCharts.render(container, onSelect, lang);
          var nIn = container.querySelector && container.querySelector('.saved-search');
          if (nIn) { nIn.focus(); try { nIn.setSelectionRange(pos, pos); } catch (e) {} }
        });
      }
      var btns = container.querySelectorAll ? container.querySelectorAll('[data-saved-idx]') : [];
      for (var i = 0; i < btns.length; i++) {
        btns[i].addEventListener('click', function () {
          var idx = +this.getAttribute('data-saved-idx');
          if (list[idx] && onSelect) onSelect(list[idx]);
        });
      }
      var pins = container.querySelectorAll ? container.querySelectorAll('[data-pin-id]') : [];
      for (var k = 0; k < pins.length; k++) {
        pins[k].addEventListener('click', function () {
          SavedCharts.togglePin(this.getAttribute('data-pin-id'));
          SavedCharts.render(container, onSelect, lang);
        });
      }
      var dels = container.querySelectorAll ? container.querySelectorAll('[data-del-id]') : [];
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
    var prefix = { en: '', hg: '/hinglish', hi: '/hi', or: '/or' }[lang] || '';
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
    var style = getChartStyle();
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
      var styleHtml = '<div class="cs-styles" role="group" aria-label="Chart style">' +
        [['north', 'North'], ['south', 'South'], ['east', 'East']].map(function (st) {
          return '<button type="button" class="cs-style-btn' + (style === st[0] ? ' is-active' : '') + '" data-cstyle="' + st[0] + '">' + st[1] + '</button>';
        }).join('') +
        '<span class="cs-exp"><button type="button" class="cs-style-btn" data-cexp="svg" title="Download SVG">↓ SVG</button><button type="button" class="cs-style-btn" data-cexp="png" title="Download PNG">↓ PNG</button></span>' +
        '</div>';
      el.innerHTML =
        '<div class="cs-wrap">' +
        '<div class="cs-tabs" role="tablist" aria-label="Chart type">' + tabs + '</div>' +
        styleHtml +
        rotHtml +
        renderChartAnyStyle(res, lang, active, rotateFrom, style) +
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
        var stBtns = el.querySelectorAll('[data-cstyle]');
        for (var sIdx = 0; sIdx < stBtns.length; sIdx++) {
          stBtns[sIdx].addEventListener('click', function () {
            style = setChartStyle(this.getAttribute('data-cstyle'));
            draw();
          });
        }
        var expBtns = el.querySelectorAll('[data-cexp]');
        for (var eIdx = 0; eIdx < expBtns.length; eIdx++) {
          expBtns[eIdx].addEventListener('click', function () {
            if (el.querySelector) downloadSvgEl(el.querySelector('svg.kp-svg'), this.getAttribute('data-cexp'), 'dheeraj-kp-' + active + '-' + style);
          });
        }
        var rotSel = el.querySelector && el.querySelector('.cs-rot-sel');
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
    southChartSvg: southChartSvg,
    eastChartSvg: eastChartSvg,
    renderChartAnyStyle: renderChartAnyStyle,
    vargaChartSvg: vargaChartSvg,
    getChartStyle: getChartStyle,
    setChartStyle: setChartStyle,
    downloadSvgEl: downloadSvgEl,
    renderChartSwitcher: renderChartSwitcher,
    SavedCharts: SavedCharts,
    computeTransit: computeTransit,
    startLiveSky: startLiveSky,
    lordLabel: lordLabel,
    rashiLabel: rashiLabel,
    dmsShort: dmsShort
  };
})(typeof window !== 'undefined' ? window : globalThis);
