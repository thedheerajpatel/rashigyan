// नए टूल्स (पंचांग, मिलान, साढ़े साती, अंक ज्योतिष) के लिए साझा ब्राउज़र हेल्पर
(function () {
  'use strict';
  var body = typeof document !== 'undefined' ? document.body : null;
  var lang = (body && body.getAttribute && body.getAttribute('data-lang')) || 'hi';
  var T = window.TOOLS_I18N || {};
  var I = T[lang] || T.en || T.hi || {};
  var K = (window.KUNDLI_I18N && (window.KUNDLI_I18N[lang] || window.KUNDLI_I18N.en || window.KUNDLI_I18N.hi)) || {};
  var PREFIX = { en: '', hg: '/hinglish', hi: '/hi', or: '/or' }[lang] || '';
  var loc = typeof location !== 'undefined' ? location : { pathname: '/', search: '', origin: 'https://dheerajastroguru.pages.dev' };
  var path = loc.pathname || '/';
  var base = path.indexOf('/rashigyan/') === 0 ? '/rashigyan' : '';

  // शहर → [अक्षांश, देशांतर] (कुंडली पेज जैसी ही सूची)
  var CITIES = [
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

  function cityCoords(v) {
    if (typeof window !== 'undefined' && window.PlacePicker && window.PlacePicker.findOffline) {
      var hit = window.PlacePicker.findOffline(v);
      if (hit) return [hit.lat, hit.lon];
    }
    v = (v || '').toLowerCase().trim();
    for (var i = 0; i < CITIES.length; i++) {
      for (var j = 0; j < CITIES[i][0].length; j++) {
        if (v.indexOf(CITIES[i][0][j]) !== -1) return CITIES[i][1];
      }
    }
    return null; // Fail closed: never silently fall back to Varanasi or another city
  }

  function showStatus(anchorEl, msg, kind) {
    if (!anchorEl || typeof document === 'undefined' || !document.createElement) return;
    var parent = anchorEl.parentNode;
    if (!parent || typeof parent.insertBefore !== 'function') return;
    var key = 'dag-status-' + (anchorEl.id || 'place');
    var box = (typeof document.getElementById === 'function' ? document.getElementById(key) : null);
    if (!msg) {
      if (box && box.parentNode && box.parentNode.removeChild) box.parentNode.removeChild(box);
      return;
    }
    if (!box) {
      box = document.createElement('div');
      box.id = key;
      if (box.setAttribute) box.setAttribute('aria-live', 'polite');
      parent.insertBefore(box, anchorEl.nextSibling || null);
    }
    box.className = 'dag-inline-status ' + (kind === 'error' ? 'is-error' : 'is-loading');
    if (box.setAttribute) box.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    box.textContent = msg;
  }

  function setBusy(el, busy) {
    if (!el || !el.setAttribute) return;
    el.setAttribute('aria-busy', busy ? 'true' : 'false');
  }

  function resolvePlace(inputEl, dateStr, timeStr, cb) {
    var loadingMsg = {
      hi: 'शहर और टाइमज़ोन जाँच रहे हैं…',
      en: 'Checking city & timezone…',
      hg: 'City aur timezone check ho raha hai…',
      or: 'ସହର ଓ ସମୟ ମଣ୍ଡଳ ଯାଞ୍ଚ ହେଉଛି…'
    }[lang] || 'Checking city & timezone…';
    function showPlaceError() {
        var messages = {
          hi: 'शहर सूची से चुनें और तारीख/समय जाँचें। टाइमज़ोन या दोहराए/छूटे स्थानीय समय की पुष्टि नहीं हुई।',
          en: 'Select a city from the suggestions and check date/time. Timezone or repeated/skipped local time could not be verified.',
          hg: 'City suggestions se chunein aur date/time check karein. Timezone ya repeated/skipped local time verify nahi hua.',
          or: 'ତାଲିକାରୁ ସହର ବାଛନ୍ତୁ ଏବଂ ତାରିଖ ଓ ସମୟ ଯାଞ୍ଚ କରନ୍ତୁ। ସମୟ ମଣ୍ଡଳ ନିଶ୍ଚିତ ହୋଇନାହିଁ।',
          mr: 'यादीतून शहर निवडा आणि तारीख व वेळ तपासा. वेळ क्षेत्र किंवा स्थानिक वेळ निश्चित करता आली नाही.',
          gu: 'યાદીમાંથી શહેર પસંદ કરો અને તારીખ તથા સમય તપાસો. સમય ક્ષેત્ર અથવા સ્થાનિક સમયની ખાતરી થઈ નથી.',
          bn: 'তালিকা থেকে শহর বাছুন এবং তারিখ ও সময় যাচাই করুন। সময় অঞ্চল বা স্থানীয় সময় নিশ্চিত করা যায়নি।'
        };
        var msg = messages[lang] || messages.en;
        setBusy(inputEl, false);
        showStatus(inputEl, msg, 'error');
        if (typeof alert === 'function') alert(msg);
    }
    if (typeof window !== 'undefined' && window.PlacePicker && window.PlacePicker.resolveCb) {
      setBusy(inputEl, true);
      showStatus(inputEl, loadingMsg, 'loading');
      window.PlacePicker.resolveCb(inputEl, dateStr, timeStr, function (place, error) {
        setBusy(inputEl, false);
        if (error === 'stale') return;
        if (!place) { showPlaceError(); return; }
        showStatus(inputEl, '', '');
        cb(place);
      });
      return;
    }
    showPlaceError();
  }

  function fmt(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] !== undefined ? vars[k] : m; });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  // "YYYY-MM-DD" → {y, m, d}
  function parseIso(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || '').trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var chk = new Date(Date.UTC(y, mo - 1, d));
    if (chk.getUTCFullYear() !== y || chk.getUTCMonth() !== mo - 1 || chk.getUTCDate() !== d) return null;
    return { y: y, m: mo, d: d };
  }

  function parseTime(v) {
    var m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(String(v || '').trim());
    if (!m) return null;
    var h = +m[1], mi = +m[2], second = +(m[3] || 0);
    if (h > 23 || mi > 59 || second > 59) return null;
    return [h, mi, second];
  }

  // किसी क्षण (Date/JD-से-बना Date) की IST तिथि "18 दिसम्बर 2026"
  function fmtDate(d) {
    var ist = new Date(d.getTime() + 5.5 * 3600000);
    var months = (K && K.months) || ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return ist.getUTCDate() + ' ' + months[ist.getUTCMonth()] + ' ' + ist.getUTCFullYear();
  }

  function isoOf(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }

  // आज की स्थानीय तारीख (YYYY-MM-DD) – फ़ॉर्म डिफ़ॉल्ट हेतु
  function todayIso() {
    var n = new Date();
    return isoOf(n.getFullYear(), n.getMonth() + 1, n.getDate());
  }

  function param(name) {
    try {
      if (typeof URLSearchParams !== 'undefined') {
        return new URLSearchParams(loc.search || '').get(name);
      }
    } catch (e) {}
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(loc.search || '');
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : null;
  }

  function url(pathKey, params) {
    var qs = [];
    for (var k in params) {
      if (!Object.prototype.hasOwnProperty.call(params, k)) continue;
      var v = params[k];
      if (v === undefined || v === null || v === '') continue;
      qs.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
    }
    var origin = (loc.origin && loc.origin !== 'null') ? loc.origin : 'https://dheerajastroguru.pages.dev';
    return origin + base + PREFIX + pathKey + (qs.length ? '?' + qs.join('&') : '');
  }

  function setUrl(pathKey, params) {
    try {
      if (typeof history !== 'undefined' && history.replaceState) {
        history.replaceState(null, '', url(pathKey, params));
      }
    } catch (e) {}
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand && document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }

  function copyText(text) {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
      }
    } catch (e) {}
    return legacyCopy(text);
  }

  function share(btn, statusEl, pathKey, params) {
    var link = url(pathKey, params);
    function done(ok) {
      if (statusEl) {
        statusEl.textContent = ok ? (I.copied || 'Copied ✓') : link;
        if (ok) setTimeout(function () { if (statusEl.textContent === (I.copied || 'Copied ✓')) statusEl.textContent = ''; }, 3000);
      }
    }
    var p = copyText(link);
    if (p && p.then) p.then(done); else done(!!p);
  }

  window.ToolsUI = {
    lang: lang, I: I, K: K, PREFIX: PREFIX, base: base,
    fmt: fmt, esc: esc, pad: pad, cityCoords: cityCoords, resolvePlace: resolvePlace, showStatus: showStatus, setBusy: setBusy,
    parseIso: parseIso, parseTime: parseTime,
    fmtDate: fmtDate, isoOf: isoOf, todayIso: todayIso,
    param: param, url: url, setUrl: setUrl, copyText: copyText, share: share
  };
})();
