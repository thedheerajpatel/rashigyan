// Cloudflare Pages Function: GET /api/places?q=<query>
// Live worldwide geocoding (Photon OSM + Nominatim fallback) + IANA timezone mapping

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

const COUNTRY_TZ = {
  IN: 'Asia/Kolkata', NP: 'Asia/Kathmandu', LK: 'Asia/Colombo', BD: 'Asia/Dhaka',
  PK: 'Asia/Karachi', BT: 'Asia/Thimphu', MM: 'Asia/Yangon', MV: 'Indian/Maldives',
  AE: 'Asia/Dubai', SA: 'Asia/Riyadh', QA: 'Asia/Qatar', KW: 'Asia/Kuwait',
  OM: 'Asia/Muscat', BH: 'Asia/Bahrain', IR: 'Asia/Tehran', IQ: 'Asia/Baghdad',
  IL: 'Asia/Jerusalem', JO: 'Asia/Amman', TR: 'Europe/Istanbul', EG: 'Africa/Cairo',
  SG: 'Asia/Singapore', MY: 'Asia/Kuala_Lumpur', TH: 'Asia/Bangkok', VN: 'Asia/Ho_Chi_Minh',
  PH: 'Asia/Manila', JP: 'Asia/Tokyo', KR: 'Asia/Seoul', CN: 'Asia/Shanghai',
  HK: 'Asia/Hong_Kong', TW: 'Asia/Taipei', NZ: 'Pacific/Auckland', FJ: 'Pacific/Fiji',
  GB: 'Europe/London', IE: 'Europe/Dublin', FR: 'Europe/Paris', DE: 'Europe/Berlin',
  NL: 'Europe/Amsterdam', BE: 'Europe/Brussels', CH: 'Europe/Zurich', AT: 'Europe/Vienna',
  IT: 'Europe/Rome', ES: 'Europe/Madrid', PT: 'Europe/Lisbon', SE: 'Europe/Stockholm',
  NO: 'Europe/Oslo', DK: 'Europe/Copenhagen', FI: 'Europe/Helsinki', PL: 'Europe/Warsaw',
  CZ: 'Europe/Prague', GR: 'Europe/Athens', UA: 'Europe/Kyiv', RO: 'Europe/Bucharest',
  ZA: 'Africa/Johannesburg', KE: 'Africa/Nairobi', NG: 'Africa/Lagos', GH: 'Africa/Accra',
  MU: 'Indian/Mauritius', AR: 'America/Argentina/Buenos_Aires', CL: 'America/Santiago',
  CO: 'America/Bogota', PE: 'America/Lima'
};

function approxTzFromLon(lon) {
  const h = Math.round(lon / 15);
  if (h === 0) return 'UTC';
  return 'Etc/GMT' + (h > 0 ? '-' + h : '+' + Math.abs(h));
}

async function fetchJson(url, headers = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json', ...headers }
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function lookupTimezone(lat, lon, countryCode) {
  const cc = String(countryCode || '').toUpperCase();
  if (COUNTRY_TZ[cc]) return COUNTRY_TZ[cc];
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&timezone=auto&forecast_days=1`;
    const data = await fetchJson(url);
    if (data && typeof data.timezone === 'string' && data.timezone) return data.timezone;
  } catch {}
  return approxTzFromLon(lon);
}

function normalizePhoton(data) {
  const feats = Array.isArray(data && data.features) ? data.features : [];
  const out = [];
  const seen = new Set();
  for (const f of feats) {
    const coords = f && f.geometry && Array.isArray(f.geometry.coordinates) ? f.geometry.coordinates : null;
    const p = (f && f.properties) || {};
    if (!coords || coords.length < 2) continue;
    const lon = Number(coords[0]), lat = Number(coords[1]);
    if (!isFinite(lat) || !isFinite(lon)) continue;
    const parts = [p.name, p.county || p.district, p.state, p.country].filter(Boolean);
    const uniqParts = parts.filter((x, i) => parts.indexOf(x) === i);
    const label = uniqParts.join(', ') || `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
    const dedupeKey = `${label.toLowerCase()}|${lat.toFixed(2)}|${lon.toFixed(2)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    const cc = String(p.countrycode || '').toUpperCase();
    out.push({
      label,
      name: p.name || uniqParts[0] || label,
      lat: Math.round(lat * 10000) / 10000,
      lon: Math.round(lon * 10000) / 10000,
      countryCode: cc,
      tz: COUNTRY_TZ[cc] || ''
    });
  }
  return out;
}

function normalizeNominatim(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  const seen = new Set();
  for (const item of list) {
    const lat = Number(item.lat), lon = Number(item.lon);
    if (!isFinite(lat) || !isFinite(lon)) continue;
    const a = item.address || {};
    const name = a.city || a.town || a.village || a.suburb || a.county || item.name || '';
    const state = a.state || a.region || '';
    const country = a.country || '';
    const parts = [name, state, country].filter(Boolean);
    const label = parts.length ? parts.join(', ') : String(item.display_name || '').split(',').slice(0, 3).join(',').trim();
    const dedupeKey = `${label.toLowerCase()}|${lat.toFixed(2)}|${lon.toFixed(2)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    const cc = String(a.country_code || '').toUpperCase();
    out.push({
      label,
      name: name || label,
      lat: Math.round(lat * 10000) / 10000,
      lon: Math.round(lon * 10000) / 10000,
      countryCode: cc,
      tz: COUNTRY_TZ[cc] || ''
    });
  }
  return out;
}

function jsonResp(body, status = 200, cacheSec = 0) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS };
  if (cacheSec > 0) headers['Cache-Control'] = `public, max-age=${cacheSec}`;
  else headers['Cache-Control'] = 'no-store';
  return new Response(JSON.stringify(body), { status, headers });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);

  // Optional timezone-only lookup for multi-timezone coordinates
  if (url.searchParams.get('tz') === '1') {
    const lat = Number(url.searchParams.get('lat'));
    const lon = Number(url.searchParams.get('lon'));
    const cc = url.searchParams.get('cc') || '';
    if (!isFinite(lat) || !isFinite(lon)) {
      return jsonResp({ ok: false, error: 'Valid lat and lon required.' }, 400);
    }
    const tz = await lookupTimezone(lat, lon, cc);
    return jsonResp({ ok: true, tz }, 200, 86400);
  }

  const q = String(url.searchParams.get('q') || '').trim();
  if (q.length < 2 || q.length > 100) {
    return jsonResp({ ok: false, error: 'Query must be 2–100 characters.' }, 400);
  }

  let places = [];
  try {
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=8&lang=en`;
    const data = await fetchJson(photonUrl, { 'User-Agent': 'DheerajAstroGuru/1.0' });
    places = normalizePhoton(data);
  } catch {}

  if (!places.length) {
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=8&q=${encodeURIComponent(q)}`;
      const data = await fetchJson(nomUrl, { 'User-Agent': 'DheerajAstroGuru/1.0 (hello@dheerajastroguru.com)' });
      places = normalizeNominatim(data);
    } catch {}
  }

  // Fill IANA timezone for the top result if it's outside single-zone countries
  if (places.length && !places[0].tz) {
    places[0].tz = await lookupTimezone(places[0].lat, places[0].lon, places[0].countryCode);
  }

  return jsonResp({ ok: true, places }, 200, places.length ? 86400 : 60);
}
