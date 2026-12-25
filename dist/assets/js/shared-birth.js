// Shared Reusable Birth Profile Store (Browser UMD)
// Enter birth details ONCE on any tool (Home, Kundli, KP, AI Chat, Milan, Panchang, Numerology)
// and every other tool auto-prefills cleanly while keeping URL query params in priority.
(function (root) {
  'use strict';

  var STORAGE_KEY = 'dag_active_birth_v1';
  var PREFIX_MAP = { en: '', hg: '/hinglish', hi: '/hi', or: '/or' };

  function langPrefix(lang) {
    return PREFIX_MAP[lang] || '';
  }

  function load() {
    try {
      var raw = root.localStorage && root.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var d = JSON.parse(raw);
      return (d && typeof d === 'object' && (d.date || d.city)) ? d : null;
    } catch (e) { return null; }
  }

  function save(partial) {
    if (!partial || typeof partial !== 'object') return null;
    var cur = load() || {};
    var next = {
      name: partial.name !== undefined ? String(partial.name).trim().slice(0, 60) : (cur.name || ''),
      date: partial.date !== undefined ? String(partial.date).trim() : (cur.date || ''),
      time: partial.time !== undefined ? String(partial.time).trim() : (cur.time || ''),
      noTime: partial.noTime !== undefined ? !!partial.noTime : !!cur.noTime,
      city: partial.city !== undefined ? String(partial.city).trim().slice(0, 120) : (cur.city || ''),
      lat: (typeof partial.lat === 'number' && isFinite(partial.lat)) ? partial.lat : cur.lat,
      lon: (typeof partial.lon === 'number' && isFinite(partial.lon)) ? partial.lon : cur.lon,
      tz: partial.tz !== undefined ? String(partial.tz || '') : (cur.tz || ''),
      updatedAt: Date.now()
    };
    try {
      if (root.localStorage) root.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {}
    return next;
  }

  function clear() {
    try { if (root.localStorage) root.localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }

  function hasParam(keys) {
    try {
      var sp = new URLSearchParams(root.location ? (root.location.search || '') : '');
      for (var i = 0; i < keys.length; i++) if (sp.get(keys[i])) return true;
    } catch (e) {}
    return false;
  }

  function setCityMeta(el, p) {
    if (!el) return;
    if (p.city) el.value = p.city;
    if (el.dataset && typeof p.lat === 'number' && typeof p.lon === 'number' && isFinite(p.lat) && isFinite(p.lon)) {
      el.dataset.placeLabel = p.city || '';
      el.dataset.lat = String(p.lat);
      el.dataset.lon = String(p.lon);
      if (p.tz) el.dataset.tz = p.tz;
    }
  }

  function readCityCoords(el) {
    if (!el || !el.dataset) return {};
    var lat = Number(el.dataset.lat), lon = Number(el.dataset.lon);
    return (el.dataset.lat && el.dataset.lon && isFinite(lat) && isFinite(lon))
      ? { lat: lat, lon: lon, tz: el.dataset.tz || '' }
      : {};
  }

  function bindFormSync(doc) {
    if (!doc || !doc.getElementById) return;
    var p = load();

    // 1. Home Quick Form (#hq-birth-form)
    var hqForm = doc.getElementById('hq-birth-form');
    if (hqForm) {
      var hn = doc.getElementById('hq-name'), hd = doc.getElementById('hq-date'),
        ht = doc.getElementById('hq-time'), hnt = doc.getElementById('hq-no-time'), hc = doc.getElementById('hq-city');
      if (p) {
        if (hn && p.name && !hn.value) hn.value = p.name;
        if (hd && p.date) hd.value = p.date;
        if (ht && p.time) ht.value = p.time;
        if (hnt && p.noTime) { hnt.checked = true; if (ht) ht.disabled = true; }
        if (hc && p.city) setCityMeta(hc, p);
      }
      var saveHq = function () {
        save(Object.assign({
          name: hn ? hn.value : '', date: hd ? hd.value : '', time: ht ? ht.value : '',
          noTime: !!(hnt && hnt.checked), city: hc ? hc.value : ''
        }, readCityCoords(hc)));
      };
      if (hqForm.addEventListener) {
        hqForm.addEventListener('submit', saveHq);
        hqForm.addEventListener('change', saveHq);
      }
    }

    // 2. Kundli Form (#kundli-form: split day/month/year/hour/minute)
    var kForm = doc.getElementById('kundli-form');
    if (kForm && kForm.addEventListener) {
      var kn = doc.getElementById('k-name');
      var ky = kForm.year, km = kForm.month, kd = kForm.day, kh = kForm.hour, kmi = kForm.minute, kc = kForm.city;
      if (p && !hasParam(['dob', 'year'])) {
        if (kn && p.name && !kn.value) kn.value = p.name;
        if (p.date && /^\d{4}-\d{2}-\d{2}$/.test(p.date)) {
          var dp = p.date.split('-');
          if (ky) ky.value = String(+dp[0]);
          if (km) km.value = String(+dp[1]);
          if (kd) kd.value = String(+dp[2]);
        }
        if (p.time && /^\d{2}:\d{2}/.test(p.time)) {
          var tp = p.time.split(':');
          if (kh) kh.value = String(+tp[0]);
          if (kmi) kmi.value = String(+tp[1]);
        }
        if (kc && p.city) setCityMeta(kc, p);
      }
      kForm.addEventListener('submit', function () {
        var yy = ky && +ky.value, mm = km && +km.value, dd = kd && +kd.value;
        var hh = kh && +kh.value, mi = kmi && +kmi.value;
        var pad = function (n) { return (n < 10 ? '0' : '') + n; };
        if (yy && mm && dd) {
          save(Object.assign({
            name: kn ? kn.value : '',
            date: yy + '-' + pad(mm) + '-' + pad(dd),
            time: (!isNaN(hh) && !isNaN(mi)) ? (pad(hh) + ':' + pad(mi)) : '',
            noTime: false,
            city: kc ? kc.value : ''
          }, readCityCoords(kc)));
        }
      });
    }

    // 3. KP Studio (#kp-form) & KP AI Chat (#kpc-birth-form)
    [['kp-form', 'kp-'], ['kpc-birth-form', 'kpc-']].forEach(function (pair) {
      var f = doc.getElementById(pair[0]), pre = pair[1];
      if (!f) return;
      var fn = doc.getElementById(pre + 'name'), fd = doc.getElementById(pre + 'date'),
        ft = doc.getElementById(pre + 'time'), fnt = doc.getElementById(pre + 'no-time'), fc = doc.getElementById(pre + 'city');
      if (p && !hasParam(['dob', 'h', 'mode'])) {
        if (fn && p.name && !fn.value) fn.value = p.name;
        if (fd && p.date && !fd.value) fd.value = p.date;
        if (ft && p.time) ft.value = p.time;
        if (fnt && p.noTime) { fnt.checked = true; if (ft) ft.disabled = true; }
        if (fc && p.city) setCityMeta(fc, p);
      }
      if (f.addEventListener) {
        var saveFn = function () {
          save(Object.assign({
            name: fn ? fn.value : '', date: fd ? fd.value : '', time: ft ? ft.value : '',
            noTime: !!(fnt && fnt.checked), city: fc ? fc.value : ''
          }, readCityCoords(fc)));
        };
        f.addEventListener('submit', saveFn);
        f.addEventListener('change', saveFn);
      }
    });

    // 4. Milan Person A (#ml-b-*)
    var mlForm = doc.getElementById('milan-form');
    if (mlForm) {
      var bn = doc.getElementById('ml-b-name'), bd = doc.getElementById('ml-b-date'),
        bt = doc.getElementById('ml-b-time'), bc = doc.getElementById('ml-b-city');
      if (p && !hasParam(['bd', 'gd'])) {
        if (bn && p.name && !bn.value) bn.value = p.name;
        if (bd && p.date && !bd.value) bd.value = p.date;
        if (bt && p.time && !bt.value) bt.value = p.time.slice(0, 5);
        if (bc && p.city && !bc.value) setCityMeta(bc, p);
      }
      if (mlForm.addEventListener) {
        mlForm.addEventListener('submit', function () {
          if (bd && bd.value) {
            save(Object.assign({
              name: bn ? bn.value : '', date: bd.value, time: bt ? bt.value : '', city: bc ? bc.value : ''
            }, readCityCoords(bc)));
          }
        });
      }
    }

    // 5. Numerology (#num-form)
    var numForm = doc.getElementById('num-form');
    if (numForm) {
      var nd = doc.getElementById('nm-date'), nn = doc.getElementById('nm-name');
      if (p && !hasParam(['dob'])) {
        if (nd && p.date && !nd.value) nd.value = p.date;
        if (nn && p.name && !nn.value) nn.value = p.name;
      }
    }

    // 6. Panchang city (#pc-city)
    var pcCity = doc.getElementById('pc-city');
    if (pcCity && p && p.city && !hasParam(['city'])) {
      setCityMeta(pcCity, p);
    }
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    langPrefix: langPrefix,
    load: load,
    save: save,
    clear: clear,
    bindFormSync: bindFormSync
  };
  root.SharedBirth = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { bindFormSync(document); });
    } else {
      bindFormSync(document);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
