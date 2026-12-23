// हर स्थान के लिए ऑफ़लाइन + लाइव जियोकोडिंग पिकर (गाँव, शहर, विश्व) और टाइमज़ोन गणना
(function (root) {
  'use strict';

  var OFFLINE_PLACES = [
    ['Delhi, India', ['दिल्ली', 'ଦିଲ୍ଲୀ', 'દિલ્હી', 'দিল্লি', 'delhi', 'new delhi', 'नई दिल्ली'], 28.6139, 77.2090, 'Asia/Kolkata'],
    ['Mumbai, Maharashtra, India', ['मुंबई', 'ମୁମ୍ବାଇ', 'મુંબઈ', 'মুম্বই', 'মুম্বাই', 'mumbai', 'bombay'], 19.0760, 72.8777, 'Asia/Kolkata'],
    ['Kolkata, West Bengal, India', ['कोलकाता', 'କୋଲକାତା', 'કોલકાતા', 'কলকাতা', 'kolkata', 'calcutta'], 22.5726, 88.3639, 'Asia/Kolkata'],
    ['Chennai, Tamil Nadu, India', ['चेन्नई', 'chennai', 'madras'], 13.0827, 80.2707, 'Asia/Kolkata'],
    ['Bengaluru, Karnataka, India', ['बेंगल', 'bengaluru', 'bangalore'], 12.9716, 77.5946, 'Asia/Kolkata'],
    ['Hyderabad, Telangana, India', ['हैदराबाद', 'hyderabad'], 17.3850, 78.4867, 'Asia/Kolkata'],
    ['Jaipur, Rajasthan, India', ['जयपुर', 'jaipur'], 26.9124, 75.7873, 'Asia/Kolkata'],
    ['Lucknow, Uttar Pradesh, India', ['लखनऊ', 'lucknow'], 26.8467, 80.9462, 'Asia/Kolkata'],
    ['Patna, Bihar, India', ['पटना', 'patna'], 25.5941, 85.1376, 'Asia/Kolkata'],
    ['Ahmedabad, Gujarat, India', ['अहमदाबाद', 'અમદાવાદ', 'ahmedabad'], 23.0225, 72.5714, 'Asia/Kolkata'],
    ['Pune, Maharashtra, India', ['पुणे', 'ପୁଣେ', 'પુણે', 'পুনে', 'pune'], 18.5204, 73.8567, 'Asia/Kolkata'],
    ['Bhopal, Madhya Pradesh, India', ['भोपाल', 'bhopal'], 23.2599, 77.4126, 'Asia/Kolkata'],
    ['Indore, Madhya Pradesh, India', ['इंदौर', 'indore'], 22.7196, 75.8577, 'Asia/Kolkata'],
    ['Varanasi, Uttar Pradesh, India', ['वाराणसी', 'varanasi', 'banaras', 'kashi'], 25.3176, 82.9739, 'Asia/Kolkata'],
    ['Nagpur, Maharashtra, India', ['नागपुर', 'नागपूर', 'nagpur'], 21.1458, 79.0882, 'Asia/Kolkata'],
    ['Surat, Gujarat, India', ['सूरत', 'સુરત', 'surat'], 21.1702, 72.8311, 'Asia/Kolkata'],
    ['Kanpur, Uttar Pradesh, India', ['कानपुर', 'kanpur'], 26.4499, 80.3319, 'Asia/Kolkata'],
    ['Jodhpur, Rajasthan, India', ['जोधपुर', 'jodhpur'], 26.2389, 73.0243, 'Asia/Kolkata'],
    ['Chandigarh, India', ['चंडीगढ़', 'chandigarh'], 30.7333, 76.7794, 'Asia/Kolkata'],
    ['Guwahati, Assam, India', ['गुवाहाटी', 'guwahati'], 26.1445, 91.7362, 'Asia/Kolkata'],
    ['Ranchi, Jharkhand, India', ['रांची', 'ranchi'], 23.3441, 85.3096, 'Asia/Kolkata'],
    ['Raipur, Chhattisgarh, India', ['रायपुर', 'raipur'], 21.2514, 81.6296, 'Asia/Kolkata'],
    ['Dehradun, Uttarakhand, India', ['देहरादून', 'dehradun'], 30.3165, 78.0322, 'Asia/Kolkata'],
    ['Jammu, J&K, India', ['जम्मू', 'jammu'], 32.7266, 74.8570, 'Asia/Kolkata'],
    ['Srinagar, J&K, India', ['श्रीनगर', 'srinagar'], 34.0837, 74.7973, 'Asia/Kolkata'],
    ['Amritsar, Punjab, India', ['अमृतसर', 'amritsar'], 31.6340, 74.8723, 'Asia/Kolkata'],
    ['Kochi, Kerala, India', ['कोच्चि', 'kochi', 'cochin'], 9.9312, 76.2673, 'Asia/Kolkata'],
    ['Thiruvananthapuram, Kerala, India', ['तिरुवनंतपुरम', 'thiruvananthapuram', 'trivandrum'], 8.5241, 76.9366, 'Asia/Kolkata'],
    ['Gaya, Bihar, India', ['गया', 'gaya'], 24.7914, 85.0002, 'Asia/Kolkata'],
    ['Agra, Uttar Pradesh, India', ['आगरा', 'agra'], 27.1767, 78.0081, 'Asia/Kolkata'],
    ['Prayagraj, Uttar Pradesh, India', ['प्रयागराज', 'prayagraj', 'allahabad'], 25.4358, 81.8463, 'Asia/Kolkata'],
    ['Gorakhpur, Uttar Pradesh, India', ['गोरखपुर', 'gorakhpur'], 26.7606, 83.3732, 'Asia/Kolkata'],
    ['Ayodhya, Uttar Pradesh, India', ['अयोध्या', 'ayodhya', 'faizabad'], 26.7922, 82.1998, 'Asia/Kolkata'],
    ['Mathura, Uttar Pradesh, India', ['मथुरा', 'mathura', 'vrindavan'], 27.4924, 77.6737, 'Asia/Kolkata'],
    ['Meerut, Uttar Pradesh, India', ['मेरठ', 'meerut'], 28.9845, 77.7064, 'Asia/Kolkata'],
    ['Noida, Uttar Pradesh, India', ['नोएडा', 'noida', 'greater noida'], 28.5355, 77.3910, 'Asia/Kolkata'],
    ['Ghaziabad, Uttar Pradesh, India', ['गाजियाबाद', 'ghaziabad'], 28.6692, 77.4538, 'Asia/Kolkata'],
    ['Gurugram, Haryana, India', ['गुरुग्राम', 'gurugram', 'gurgaon'], 28.4595, 77.0266, 'Asia/Kolkata'],
    ['Faridabad, Haryana, India', ['फरीदाबाद', 'faridabad'], 28.4089, 77.3178, 'Asia/Kolkata'],
    ['Bareilly, Uttar Pradesh, India', ['बरेली', 'bareilly'], 28.3670, 79.4304, 'Asia/Kolkata'],
    ['Aligarh, Uttar Pradesh, India', ['अलीगढ़', 'aligarh'], 27.8974, 78.0880, 'Asia/Kolkata'],
    ['Moradabad, Uttar Pradesh, India', ['मुरादाबाद', 'moradabad'], 28.8386, 78.7733, 'Asia/Kolkata'],
    ['Jhansi, Uttar Pradesh, India', ['झाँसी', 'jhansi'], 25.4484, 78.5685, 'Asia/Kolkata'],
    ['Udaipur, Rajasthan, India', ['उदयपुर', 'udaipur'], 24.5854, 73.7125, 'Asia/Kolkata'],
    ['Kota, Rajasthan, India', ['कोटा', 'kota'], 25.2138, 75.8648, 'Asia/Kolkata'],
    ['Bikaner, Rajasthan, India', ['बीकानेर', 'bikaner'], 28.0229, 73.3119, 'Asia/Kolkata'],
    ['Ajmer, Rajasthan, India', ['अजमेर', 'ajmer'], 26.4499, 74.6399, 'Asia/Kolkata'],
    ['Jabalpur, Madhya Pradesh, India', ['जबलपुर', 'jabalpur'], 23.1815, 79.9864, 'Asia/Kolkata'],
    ['Gwalior, Madhya Pradesh, India', ['ग्वालियर', 'gwalior'], 26.2183, 78.1828, 'Asia/Kolkata'],
    ['Ujjain, Madhya Pradesh, India', ['उज्जैन', 'ujjain'], 23.1765, 75.7885, 'Asia/Kolkata'],
    ['Vadodara, Gujarat, India', ['वडोदरा', 'વડોદરા', 'vadodara', 'baroda'], 22.3072, 73.1812, 'Asia/Kolkata'],
    ['Rajkot, Gujarat, India', ['राजकोट', 'rajkot'], 22.3039, 70.8022, 'Asia/Kolkata'],
    ['Bhavnagar, Gujarat, India', ['भावनगर', 'bhavnagar'], 21.7645, 72.1519, 'Asia/Kolkata'],
    ['Nashik, Maharashtra, India', ['नाशिक', 'nashik'], 19.9975, 73.7898, 'Asia/Kolkata'],
    ['Chhatrapati Sambhajinagar, Maharashtra, India', ['औरंगाबाद', 'aurangabad', 'sambhajinagar'], 19.8762, 75.3433, 'Asia/Kolkata'],
    ['Kolhapur, Maharashtra, India', ['कोल्हापुर', 'kolhapur'], 16.7050, 74.2433, 'Asia/Kolkata'],
    ['Thane, Maharashtra, India', ['ठाणे', 'thane'], 19.2183, 72.9781, 'Asia/Kolkata'],
    ['Bhubaneswar, Odisha, India', ['भुवनेश्वर', 'ଭୁବନେଶ୍ୱର', 'ଭୁବନେଶ୍ବର', 'bhubaneswar'], 20.2961, 85.8245, 'Asia/Kolkata'],
    ['Cuttack, Odisha, India', ['कटक', 'କଟକ', 'cuttack'], 20.4625, 85.8830, 'Asia/Kolkata'],
    ['Puri, Odisha, India', ['पुरी', 'ପୁରୀ', 'puri'], 19.8135, 85.8312, 'Asia/Kolkata'],
    ['Muzaffarpur, Bihar, India', ['मुजफ्फरपुर', 'muzaffarpur'], 26.1197, 85.3910, 'Asia/Kolkata'],
    ['Bhagalpur, Bihar, India', ['भागलपुर', 'bhagalpur'], 25.2425, 86.9842, 'Asia/Kolkata'],
    ['Darbhanga, Bihar, India', ['दरभंगा', 'darbhanga'], 26.1542, 85.8918, 'Asia/Kolkata'],
    ['Jamshedpur, Jharkhand, India', ['जमशेदपुर', 'jamshedpur'], 22.8046, 86.2029, 'Asia/Kolkata'],
    ['Dhanbad, Jharkhand, India', ['धनबाद', 'dhanbad'], 23.7957, 86.4304, 'Asia/Kolkata'],
    ['Siliguri, West Bengal, India', ['सिलीगुड़ी', 'siliguri'], 26.7271, 88.3953, 'Asia/Kolkata'],
    ['Durgapur, West Bengal, India', ['दुर्गापुर', 'durgapur'], 23.5204, 87.3119, 'Asia/Kolkata'],
    ['Ludhiana, Punjab, India', ['लुधियाना', 'ludhiana'], 30.9010, 75.8573, 'Asia/Kolkata'],
    ['Jalandhar, Punjab, India', ['जालंधर', 'jalandhar'], 31.3260, 75.5762, 'Asia/Kolkata'],
    ['Patiala, Punjab, India', ['पटियाला', 'patiala'], 30.3398, 76.3869, 'Asia/Kolkata'],
    ['Haridwar, Uttarakhand, India', ['हरिद्वार', 'haridwar'], 29.9457, 78.1642, 'Asia/Kolkata'],
    ['Rishikesh, Uttarakhand, India', ['ऋषिकेश', 'rishikesh'], 30.0869, 78.2676, 'Asia/Kolkata'],
    ['Shimla, Himachal Pradesh, India', ['शिमला', 'shimla'], 31.1048, 77.1734, 'Asia/Kolkata'],
    ['Visakhapatnam, Andhra Pradesh, India', ['विशाखापत्तनम', 'visakhapatnam', 'vizag'], 17.6868, 83.2185, 'Asia/Kolkata'],
    ['Vijayawada, Andhra Pradesh, India', ['विजयवाड़ा', 'vijayawada'], 16.5062, 80.6480, 'Asia/Kolkata'],
    ['Tirupati, Andhra Pradesh, India', ['तिरुपति', 'tirupati'], 13.6288, 79.4192, 'Asia/Kolkata'],
    ['Madurai, Tamil Nadu, India', ['मदुरै', 'madurai'], 9.9252, 78.1198, 'Asia/Kolkata'],
    ['Coimbatore, Tamil Nadu, India', ['कोयंबटूर', 'coimbatore'], 11.0168, 76.9558, 'Asia/Kolkata'],
    ['Mysuru, Karnataka, India', ['मैसूर', 'mysuru', 'mysore'], 12.2958, 76.6394, 'Asia/Kolkata'],
    ['Mangaluru, Karnataka, India', ['मंगलुरु', 'mangaluru', 'mangalore'], 12.9141, 74.8560, 'Asia/Kolkata'],
    ['Kozhikode, Kerala, India', ['कोझिकोड', 'kozhikode', 'calicut'], 11.2588, 75.7804, 'Asia/Kolkata'],
    ['Bilaspur, Chhattisgarh, India', ['बिलासपुर', 'bilaspur'], 22.0797, 82.1409, 'Asia/Kolkata'],
    ['Panaji, Goa, India', ['पणजी', 'panaji', 'goa'], 15.4909, 73.8278, 'Asia/Kolkata'],
    ['Imphal, Manipur, India', ['इम्फाल', 'imphal'], 24.8170, 93.9368, 'Asia/Kolkata'],
    ['Agartala, Tripura, India', ['अगरतला', 'agartala'], 23.8315, 91.2868, 'Asia/Kolkata'],
    ['Shillong, Meghalaya, India', ['शिलांग', 'shillong'], 25.5788, 91.8933, 'Asia/Kolkata'],
    ['Kathmandu, Nepal', ['काठमांडू', 'kathmandu'], 27.7172, 85.3240, 'Asia/Kathmandu'],
    ['Dhaka, Bangladesh', ['ढाका', 'dhaka'], 23.8103, 90.4125, 'Asia/Dhaka'],
    ['Colombo, Sri Lanka', ['कोलंबो', 'colombo'], 6.9271, 79.8612, 'Asia/Colombo'],
    ['Dubai, UAE', ['दुबई', 'dubai'], 25.2048, 55.2708, 'Asia/Dubai'],
    ['Abu Dhabi, UAE', ['अबू धाबी', 'abu dhabi'], 24.4539, 54.3773, 'Asia/Dubai'],
    ['Riyadh, Saudi Arabia', ['रियाद', 'riyadh'], 24.7136, 46.6753, 'Asia/Riyadh'],
    ['Doha, Qatar', ['दोहा', 'doha'], 25.2854, 51.5310, 'Asia/Qatar'],
    ['Singapore', ['सिंगापुर', 'singapore'], 1.3521, 103.8198, 'Asia/Singapore'],
    ['Kuala Lumpur, Malaysia', ['कुआलालंपुर', 'kuala lumpur'], 3.1390, 101.6869, 'Asia/Kuala_Lumpur'],
    ['Tokyo, Japan', ['टोक्यो', 'tokyo'], 35.6762, 139.6503, 'Asia/Tokyo'],
    ['London, United Kingdom', ['लंदन', 'london'], 51.5072, -0.1276, 'Europe/London'],
    ['Paris, France', ['पेरिस', 'paris'], 48.8566, 2.3522, 'Europe/Paris'],
    ['Berlin, Germany', ['बर्लिन', 'berlin'], 52.5200, 13.4050, 'Europe/Berlin'],
    ['New York, USA', ['न्यूयॉर्क', 'new york', 'nyc'], 40.7128, -74.0060, 'America/New_York'],
    ['San Francisco, USA', ['सैन फ्रांसिस्को', 'san francisco'], 37.7749, -122.4194, 'America/Los_Angeles'],
    ['Chicago, USA', ['शिकागो', 'chicago'], 41.8781, -87.6298, 'America/Chicago'],
    ['Toronto, Canada', ['टोरंटो', 'toronto'], 43.6532, -79.3832, 'America/Toronto'],
    ['Vancouver, Canada', ['वैंकूवर', 'vancouver'], 49.2827, -123.1207, 'America/Vancouver'],
    ['Sydney, Australia', ['सिडनी', 'sydney'], -33.8688, 151.2093, 'Australia/Sydney'],
    ['Melbourne, Australia', ['मेलबर्न', 'melbourne'], -37.8136, 144.9631, 'Australia/Melbourne']
  ];

  var queryCache = {};

  function findOffline(v) {
    var q = String(v || '').toLowerCase().trim();
    if (!q) return null;
    for (var i = 0; i < OFFLINE_PLACES.length; i++) {
      var row = OFFLINE_PLACES[i];
      for (var j = 0; j < row[1].length; j++) {
        if (q === row[0].toLowerCase() || q === row[1][j]) {
          return { label: row[0], lat: row[2], lon: row[3], tz: row[4] };
        }
      }
    }
    return null;
  }

  function matchOfflineList(q) {
    var s = String(q || '').toLowerCase().trim();
    if (s.length < 2) return [];
    var out = [];
    for (var i = 0; i < OFFLINE_PLACES.length && out.length < 6; i++) {
      var row = OFFLINE_PLACES[i];
      var hit = row[0].toLowerCase().indexOf(s) !== -1;
      if (!hit) {
        for (var j = 0; j < row[1].length; j++) {
          if (row[1][j].indexOf(s) !== -1) { hit = true; break; }
        }
      }
      if (hit) out.push({ label: row[0], lat: row[2], lon: row[3], tz: row[4] });
    }
    return out;
  }

  function resolveLocalTime(ianaTz, dateStr, timeStr) {
    try {
      if (!ianaTz) return { ok: false, error: 'timezone' };
      var fmt = new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn', {
        timeZone: ianaTz, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
      });
      function wallAt(utcMs) {
        var parts = {};
        fmt.formatToParts(new Date(utcMs)).forEach(function (part) { parts[part.type] = part.value; });
        return Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute, +parts.second);
      }
      if (!dateStr) {
        var now = Math.floor(Date.now() / 1000) * 1000;
        return { ok: true, tzOffset: (wallAt(now) - now) / 3600000, utcMs: now };
      }
      var date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr));
      var time = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(String(timeStr || '12:00'));
      if (!date || !time || +date[1] < 100 || +time[1] > 23 || +time[2] > 59 || +(time[3] || 0) > 59) return { ok: false, error: 'datetime' };
      var wall = Date.UTC(+date[1], +date[2] - 1, +date[3], +time[1], +time[2], +(time[3] || 0));
      var check = new Date(wall);
      if (check.getUTCFullYear() !== +date[1] || check.getUTCMonth() + 1 !== +date[2] || check.getUTCDate() !== +date[3]) return { ok: false, error: 'datetime' };
      var matches = [];
      for (var day = -2; day <= 2; day++) {
        var probe = wall + day * 86400000;
        var offset = wallAt(probe) - probe;
        var candidate = wall - offset;
        if (wallAt(candidate) === wall && matches.indexOf(candidate) === -1) matches.push(candidate);
      }
      if (matches.length !== 1) return { ok: false, error: matches.length ? 'ambiguous' : 'nonexistent' };
      return { ok: true, tzOffset: (wall - matches[0]) / 3600000, utcMs: matches[0] };
    } catch (e) {
      return { ok: false, error: 'timezone' };
    }
  }

  function tzOffsetFor(ianaTz, dateStr, timeStr) {
    var resolved = resolveLocalTime(ianaTz, dateStr, timeStr);
    return resolved.ok ? resolved.tzOffset : NaN;
  }

  function fmtOffset(h) {
    var sign = h >= 0 ? '+' : '-';
    var abs = Math.abs(h);
    var hh = Math.floor(abs);
    var mm = Math.round((abs - hh) * 60);
    return 'UTC' + sign + hh + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '');
  }

  function fetchPlaces(q) {
    var key = String(q || '').toLowerCase().trim();
    if (key.length < 2) return Promise.resolve([]);
    if (queryCache[key]) return Promise.resolve(queryCache[key]);
    if (typeof fetch !== 'function') return Promise.resolve([]);
    return fetch('/api/places?q=' + encodeURIComponent(q))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var list = (d && d.ok && Array.isArray(d.places)) ? d.places : [];
        if (list.length) queryCache[key] = list;
        return list;
      })
      .catch(function () { return []; });
  }

  function fetchTz(place) {
    if (!place || place.tz) return Promise.resolve(place);
    if (typeof fetch !== 'function') return Promise.resolve(place);
    var u = '/api/places?tz=1&lat=' + encodeURIComponent(place.lat) + '&lon=' + encodeURIComponent(place.lon) +
      (place.countryCode ? '&cc=' + encodeURIComponent(place.countryCode) : '');
    return fetch(u)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (d && d.ok && d.tz) place.tz = d.tz;
        return place;
      })
      .catch(function () { return place; });
  }

  function updateMeta(metaEl, place) {
    if (!metaEl) return;
    if (!place) { metaEl.textContent = ''; return; }
    var latS = Math.abs(place.lat).toFixed(2) + '°' + (place.lat >= 0 ? 'N' : 'S');
    var lonS = Math.abs(place.lon).toFixed(2) + '°' + (place.lon >= 0 ? 'E' : 'W');
    var tzLabel = place.tz ? (' · ' + fmtOffset(tzOffsetFor(place.tz, '', ''))) : '';
    metaEl.textContent = latS + ', ' + lonS + tzLabel;
  }

  function setInputPlace(inputEl, place, metaEl) {
    if (!inputEl) return;
    if (!place) {
      delete inputEl.dataset.placeLabel;
      delete inputEl.dataset.lat;
      delete inputEl.dataset.lon;
      delete inputEl.dataset.tz;
      updateMeta(metaEl, null);
      return;
    }
    inputEl.value = place.label;
    inputEl.dataset.placeLabel = place.label;
    inputEl.dataset.lat = String(place.lat);
    inputEl.dataset.lon = String(place.lon);
    inputEl.dataset.tz = place.tz || '';
    updateMeta(metaEl, place);
  }

  function attach(inputEl) {
    if (!inputEl || !inputEl.parentNode || typeof document.createElement !== 'function') return;
    if (inputEl.dataset.ppReady === '1') return;
    inputEl.dataset.ppReady = '1';
    inputEl.removeAttribute('list');
    inputEl.setAttribute('autocomplete', 'off');
    inputEl.setAttribute('role', 'combobox');
    inputEl.setAttribute('aria-autocomplete', 'list');
    inputEl.setAttribute('aria-expanded', 'false');

    var wrap = document.createElement('div');
    wrap.className = 'place-wrap';
    inputEl.parentNode.insertBefore(wrap, inputEl);
    wrap.appendChild(inputEl);

    var menu = document.createElement('div');
    menu.className = 'place-menu';
    menu.setAttribute('role', 'listbox');
    menu.hidden = true;
    wrap.appendChild(menu);

    var meta = document.createElement('small');
    meta.className = 'place-meta';
    wrap.appendChild(meta);

    var items = [];
    var activeIdx = -1;
    var timer = null;
    var reqSeq = 0;

    function closeMenu() {
      menu.hidden = true;
      menu.innerHTML = '';
      items = [];
      activeIdx = -1;
      inputEl.setAttribute('aria-expanded', 'false');
    }

    function pickItem(item) {
      closeMenu();
      setInputPlace(inputEl, item, meta);
      if (typeof Event === 'function' && inputEl.dispatchEvent) inputEl.dispatchEvent(new Event('change', { bubbles: true }));
      if (!item.tz) {
        fetchTz(item).then(function (updated) {
          if (inputEl.dataset.placeLabel === updated.label) {
            inputEl.dataset.tz = updated.tz || '';
            updateMeta(meta, updated);
          }
        });
      }
    }

    function renderMenu(list) {
      items = list || [];
      activeIdx = -1;
      menu.innerHTML = '';
      if (!items.length) { closeMenu(); return; }
      items.forEach(function (it, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'place-item';
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', 'false');
        var nameSpan = document.createElement('span');
        nameSpan.className = 'place-item__name';
        nameSpan.textContent = it.label;
        var coordSpan = document.createElement('small');
        coordSpan.className = 'place-item__coords';
        coordSpan.textContent = it.lat.toFixed(2) + ', ' + it.lon.toFixed(2);
        btn.appendChild(nameSpan);
        btn.appendChild(coordSpan);
        btn.addEventListener('mousedown', function (e) {
          e.preventDefault();
          pickItem(it);
        });
        btn.addEventListener('click', function () { pickItem(it); });
        menu.appendChild(btn);
      });
      menu.hidden = false;
      inputEl.setAttribute('aria-expanded', 'true');
    }

    function mergePlaces(localList, remoteList) {
      var out = [];
      var seen = {};
      function add(it) {
        var k = it.label.toLowerCase();
        if (seen[k]) return;
        seen[k] = true;
        out.push(it);
      }
      (remoteList || []).forEach(add);
      (localList || []).forEach(add);
      return out.slice(0, 8);
    }

    inputEl.addEventListener('input', function () {
      if (inputEl.dataset.placeLabel && inputEl.value.trim() !== inputEl.dataset.placeLabel) {
        delete inputEl.dataset.placeLabel;
        delete inputEl.dataset.lat;
        delete inputEl.dataset.lon;
        delete inputEl.dataset.tz;
        updateMeta(meta, null);
      }
      var q = inputEl.value.trim();
      if (q.length < 2) { closeMenu(); return; }
      var local = matchOfflineList(q);
      if (local.length) renderMenu(local);
      clearTimeout(timer);
      if (q.length < 3) return;
      var mySeq = ++reqSeq;
      timer = setTimeout(function () {
        fetchPlaces(q).then(function (remote) {
          if (mySeq !== reqSeq) return;
          if (document.activeElement !== inputEl && !menu.matches(':hover')) return;
          renderMenu(mergePlaces(local, remote));
        });
      }, 260);
    });

    inputEl.addEventListener('keydown', function (e) {
      if (menu.hidden || !items.length) return;
      var btns = menu.querySelectorAll('.place-item');
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % items.length;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + items.length) % items.length;
      } else if (e.key === 'Enter' && activeIdx >= 0) {
        e.preventDefault();
        pickItem(items[activeIdx]);
        return;
      } else if (e.key === 'Escape') {
        closeMenu();
        return;
      } else {
        return;
      }
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('is-active', i === activeIdx);
        btns[i].setAttribute('aria-selected', i === activeIdx ? 'true' : 'false');
      }
    });

    inputEl.addEventListener('blur', function () {
      setTimeout(closeMenu, 150);
    });

    // Show initial offline coordinates if input already has a default city
    var initHit = findOffline(inputEl.value);
    if (initHit) updateMeta(meta, initHit);
  }

  function resolveSync(inputEl, dateStr, timeStr) {
    var val = inputEl ? String(inputEl.value || '').trim() : '';
    if (inputEl && inputEl.dataset && inputEl.dataset.lat && inputEl.dataset.lon &&
        (!inputEl.dataset.placeLabel || val === inputEl.dataset.placeLabel)) {
      var lat0 = Number(inputEl.dataset.lat), lon0 = Number(inputEl.dataset.lon);
      var tz0 = inputEl.dataset.tz || '';
      if (isFinite(lat0) && isFinite(lon0) && Math.abs(lat0) <= 90 && Math.abs(lon0) <= 180) {
        return {
          label: val, lat: lat0, lon: lon0, tz: tz0, tzOffset: tzOffsetFor(tz0, dateStr, timeStr)
        };
      }
    }
    var off = findOffline(val);
    if (off) {
      return {
        label: val || off.label, lat: off.lat, lon: off.lon, tz: off.tz,
        tzOffset: tzOffsetFor(off.tz, dateStr, timeStr)
      };
    }
    return null;
  }

  function resolveCb(inputEl, dateStr, timeStr, cb) {
    function finish(place) {
      if (!place || !isFinite(place.lat) || !isFinite(place.lon) || Math.abs(place.lat) > 90 || Math.abs(place.lon) > 180) { cb(null, 'place'); return; }
      var instant = resolveLocalTime(place.tz, dateStr, timeStr);
      if (!instant.ok) { cb(null, instant.error); return; }
      place.tzOffset = instant.tzOffset;
      place.utcMs = instant.utcMs;
      cb(place);
    }
    var selected = inputEl && inputEl.dataset;
    if (selected && selected.placeLabel === String(inputEl.value || '').trim() &&
        (!selected.lat || !selected.lon || !isFinite(Number(selected.lat)) || !isFinite(Number(selected.lon)) || Math.abs(Number(selected.lat)) > 90 || Math.abs(Number(selected.lon)) > 180)) {
      cb(null, 'place'); return;
    }
    var hit = resolveSync(inputEl, dateStr, timeStr);
    if (hit) { finish(hit); return; }
    var val = inputEl ? String(inputEl.value || '').trim() : '';
    if (val.length >= 2) {
      fetchPlaces(val).then(function (list) {
        if (inputEl && String(inputEl.value || '').trim() !== val) { cb(null, 'stale'); return; }
        if (list && list.length === 1) {
          return fetchTz(list[0]).then(function (ready) {
            if (inputEl && String(inputEl.value || '').trim() !== val) { cb(null, 'stale'); return; }
            var tz = ready.tz || '';
            var meta = inputEl && inputEl.parentNode ? inputEl.parentNode.querySelector('.place-meta') : null;
            setInputPlace(inputEl, { label: val, lat: ready.lat, lon: ready.lon, tz: tz }, meta);
            finish({
              label: val, lat: ready.lat, lon: ready.lon, tz: tz,
              tzOffset: tzOffsetFor(tz, dateStr, timeStr)
            });
          });
        }
        cb(null, 'place');
      });
      return;
    }
    cb(null, 'place');
  }

  function resolve(inputEl, dateStr, timeStr) {
    return new Promise(function (done) { resolveCb(inputEl, dateStr, timeStr, done); });
  }

  root.PlacePicker = {
    OFFLINE_PLACES: OFFLINE_PLACES,
    findOffline: findOffline,
    tzOffsetFor: tzOffsetFor,
    resolveLocalTime: resolveLocalTime,
    attach: attach,
    resolveCb: resolveCb,
    resolve: resolve
  };
})(typeof window !== 'undefined' ? window : globalThis);
