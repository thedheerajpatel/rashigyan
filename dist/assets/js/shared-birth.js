// Shared Reusable Birth Profile Store (Browser UMD)
// Enter birth details ONCE on any tool (Home, Kundli, KP, AI Chat, Milan, Panchang, Numerology)
// and every other tool auto-prefills cleanly while keeping URL query params in priority.
(function (root) {
  'use strict';

  var STORAGE_KEY = 'dag_active_birth_v1';
  var VAULT_KEY = 'dag_saved_charts_v1';
  var PREFIX_MAP = { en: '', hg: '/hinglish', hi: '/hi', or: '/or' };

  function listFamilyProfiles() {
    try {
      var raw = root.localStorage && root.localStorage.getItem(VAULT_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function applyProfileToDoc(doc, prof) {
    if (!doc || !prof) return;
    var p = save({
      name: prof.name || '', date: prof.dob || prof.date || '',
      time: prof.bt || prof.time || '', noTime: !!prof.noTime,
      city: prof.city || '', lat: prof.lat, lon: prof.lon, tz: prof.tz || ''
    });
    if (!p) return;
    var mapVal = function (id, val) { var el = doc.getElementById(id); if (el && val !== undefined) el.value = val; };
    mapVal('k-name', p.name);
    if (p.date && /^\d{4}-\d{2}-\d{2}$/.test(p.date)) {
      var dp = p.date.split('-');
      var kf = doc.getElementById('kundli-form');
      if (kf) {
        if (kf.year) kf.year.value = String(+dp[0]);
        if (kf.month) kf.month.value = String(+dp[1]);
        if (kf.day) kf.day.value = String(+dp[2]);
        var ndt2 = doc.getElementById('k-date-native');
        if (ndt2) ndt2.value = p.date;
        if (p.time && /^\d{2}:\d{2}/.test(p.time)) {
          var tp = p.time.split(':');
          if (kf.hour) kf.hour.value = String(+tp[0]);
          if (kf.minute) kf.minute.value = String(+tp[1]);
          var ntm2 = doc.getElementById('k-time-native');
          if (ntm2) ntm2.value = p.time.slice(0, 5);
        }
        if (kf.city && p.city) setCityMeta(kf.city, p);
      }
    }
    ['kp-', 'kpc-', 'hq-'].forEach(function (pre) {
      mapVal(pre + 'name', p.name);
      mapVal(pre + 'date', p.date);
      mapVal(pre + 'time', p.time);
      var nt = doc.getElementById(pre + 'no-time');
      var ti = doc.getElementById(pre + 'time');
      if (nt) { nt.checked = !!p.noTime; if (ti) ti.disabled = !!p.noTime; }
      setCityMeta(doc.getElementById(pre + 'city'), p);
    });
    mapVal('ml-b-name', p.name);
    mapVal('ml-b-date', p.date);
    if (p.time) mapVal('ml-b-time', p.time.slice(0, 5));
    var bnt = doc.getElementById('ml-b-no-time');
    var bti = doc.getElementById('ml-b-time');
    if (bnt) { bnt.checked = !!p.noTime; if (bti) bti.disabled = !!p.noTime; }
    setCityMeta(doc.getElementById('ml-b-city'), p);
    mapVal('nm-date', p.date);
    mapVal('nm-name', p.name);
    setCityMeta(doc.getElementById('pc-city'), p);
  }

  function renderFamilyBar(doc) {
    if (!doc || !doc.createElement || !doc.getElementById) return;
    var anchorForm = doc.getElementById('kundli-form') || doc.getElementById('kp-form') || doc.getElementById('kpc-birth-form') || doc.getElementById('milan-form');
    if (!anchorForm || !anchorForm.parentNode || !anchorForm.parentNode.insertBefore) return;
    var list = listFamilyProfiles();
    // Deduplicate identical charts (fixes repeated "KP Chart" chips cluttering the family bar)
    var seen = {};
    var uniqueList = [];
    list.forEach(function (prof) {
      if (!prof) return;
      var k = [String(prof.dob || prof.date || '').trim(), prof.noTime ? 'nt' : String(prof.bt || prof.time || '').trim(), String(prof.city || '').toLowerCase().trim()].join('|');
      if (k !== '||') {
        if (seen[k]) {
          var prev = seen[k];
          if ((!prev.name || prev.name === 'KP Chart') && prof.name && prof.name !== 'KP Chart') prev.name = prof.name;
          if (prof.pinned) prev.pinned = true;
          return;
        }
        seen[k] = prof;
      }
      uniqueList.push(prof);
    });
    var existing = doc.getElementById('dag-shared-fam-bar');
    if (existing) existing.remove();
    if (!uniqueList.length) return;
    var bar = doc.createElement('div');
    bar.id = 'dag-shared-fam-bar';
    bar.className = 'dag-fam-bar';
    bar.setAttribute('aria-label', 'Saved family profiles');
    var bodyLang = (doc.body && doc.body.getAttribute && doc.body.getAttribute('data-lang')) || 'en';
    var lblText = { en: 'Family:', hg: 'Saved:', hi: 'परिवार:', or: 'ପରିବାର:' }[bodyLang] || 'Family:';
    var lbl = doc.createElement('span');
    lbl.className = 'dag-fam-lbl';
    lbl.textContent = lblText;
    bar.appendChild(lbl);
    uniqueList.slice(0, 5).forEach(function (prof) {
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'dag-fam-chip';
      btn.setAttribute('data-fam-apply', prof.id || '');
      var nm = (prof.name && prof.name !== 'KP Chart') ? prof.name : (prof.dob || prof.date || 'Chart');
      btn.textContent = (prof.pinned ? '★ ' : '') + String(nm).slice(0, 18);
      if (btn.addEventListener) {
        btn.addEventListener('click', function () { applyProfileToDoc(doc, prof); });
      }
      bar.appendChild(btn);
    });
    anchorForm.parentNode.insertBefore(bar, anchorForm);
  }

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
      tzOffset: (typeof partial.tzOffset === 'number' && isFinite(partial.tzOffset)) ? partial.tzOffset : cur.tzOffset,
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
          var ndt = doc.getElementById('k-date-native');
          if (ndt) ndt.value = p.date;
        }
        if (p.time && /^\d{2}:\d{2}/.test(p.time)) {
          var tp = p.time.split(':');
          if (kh) kh.value = String(+tp[0]);
          if (kmi) kmi.value = String(+tp[1]);
          var ntm = doc.getElementById('k-time-native');
          if (ntm) ntm.value = p.time.slice(0, 5);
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
        bt = doc.getElementById('ml-b-time'), bnt2 = doc.getElementById('ml-b-no-time'), bc = doc.getElementById('ml-b-city');
      if (p && !hasParam(['bd', 'gd'])) {
        if (bn && p.name && !bn.value) bn.value = p.name;
        if (bd && p.date && !bd.value) bd.value = p.date;
        if (bt && p.time && !bt.value) bt.value = p.time.slice(0, 5);
        if (bnt2 && p.noTime) { bnt2.checked = true; if (bt) bt.disabled = true; }
        if (bc && p.city && !bc.value) setCityMeta(bc, p);
      }
      if (mlForm.addEventListener) {
        mlForm.addEventListener('submit', function () {
          if (bd && bd.value) {
            save(Object.assign({
              name: bn ? bn.value : '', date: bd.value, time: bt ? bt.value : '',
              noTime: !!(bnt2 && bnt2.checked), city: bc ? bc.value : ''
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

    // 7. Unified Saved Family Profiles bar above primary tool forms
    renderFamilyBar(doc);
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    VAULT_KEY: VAULT_KEY,
    langPrefix: langPrefix,
    load: load,
    save: save,
    clear: clear,
    listFamilyProfiles: listFamilyProfiles,
    applyProfileToDoc: applyProfileToDoc,
    renderFamilyBar: renderFamilyBar,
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
