// Cloudflare Pages Function: GET /api/places?q=<query>
// Live worldwide geocoding (Photon OSM + Nominatim fallback) + IANA timezone mapping

import { buildCorsHeaders, checkRateLimit, rateLimitResponse } from '../lib/rate-limit.js';
import { logServerError } from '../lib/error-log.js';

const COUNTRY_TZ = {
  IN: 'Asia/Kolkata', NP: 'Asia/Kathmandu', LK: 'Asia/Colombo', BD: 'Asia/Dhaka',
  PK: 'Asia/Karachi', BT: 'Asia/Thimphu', MM: 'Asia/Yangon', MV: 'Indian/Maldives',
  AE: 'Asia/Dubai', SA: 'Asia/Riyadh', QA: 'Asia/Qatar', KW: 'Asia/Kuwait',
  OM: 'Asia/Muscat', BH: 'Asia/Bahrain', IR: 'Asia/Tehran', IQ: 'Asia/Baghdad',
  IL: 'Asia/Jerusalem', JO: 'Asia/Amman', TR: 'Europe/Istanbul', EG: 'Africa/Cairo',
  SG: 'Asia/Singapore', TH: 'Asia/Bangkok', VN: 'Asia/Ho_Chi_Minh',
  PH: 'Asia/Manila', JP: 'Asia/Tokyo', KR: 'Asia/Seoul', CN: 'Asia/Shanghai',
  HK: 'Asia/Hong_Kong', TW: 'Asia/Taipei', FJ: 'Pacific/Fiji',
  GB: 'Europe/London', IE: 'Europe/Dublin', FR: 'Europe/Paris', DE: 'Europe/Berlin',
  NL: 'Europe/Amsterdam', BE: 'Europe/Brussels', CH: 'Europe/Zurich', AT: 'Europe/Vienna',
  IT: 'Europe/Rome', SE: 'Europe/Stockholm',
  NO: 'Europe/Oslo', DK: 'Europe/Copenhagen', FI: 'Europe/Helsinki', PL: 'Europe/Warsaw',
  CZ: 'Europe/Prague', GR: 'Europe/Athens', RO: 'Europe/Bucharest',
  ZA: 'Africa/Johannesburg', KE: 'Africa/Nairobi', NG: 'Africa/Lagos', GH: 'Africa/Accra',
  MU: 'Indian/Mauritius',
  CO: 'America/Bogota', PE: 'America/Lima'
};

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
  return '';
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
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) continue;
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
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) continue;
    const a = item.address || {};
    const name = a.city || a.town || a.village || a.suburb || a.hamlet || a.county || item.name || '';
    const dist = a.state_district || a.county || '';
    const state = a.state || a.region || '';
    const country = a.country || '';
    const rawParts = [name, dist, state, country].filter(Boolean);
    const parts = rawParts.filter((x, i) => rawParts.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i);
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

function jsonResp(body, status = 200, cacheSec = 0, request = null) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    ...buildCorsHeaders(request, 'GET, OPTIONS', 'Content-Type')
  };
  if (cacheSec > 0) headers['Cache-Control'] = `public, max-age=${cacheSec}`;
  else headers['Cache-Control'] = 'no-store';
  return new Response(JSON.stringify(body), { status, headers });
}

export async function onRequestOptions(context) {
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(context && context.request, 'GET, OPTIONS', 'Content-Type')
  });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const rl = await checkRateLimit(request, env, 'places-min', 60, 60);
  if (!rl.allowed) return rateLimitResponse(request, rl, 'GET, OPTIONS', 'Content-Type');

  const url = new URL(request.url);

  // Optional timezone-only lookup for multi-timezone coordinates
  if (url.searchParams.get('tz') === '1') {
    const lat = Number(url.searchParams.get('lat'));
    const lon = Number(url.searchParams.get('lon'));
    const cc = url.searchParams.get('cc') || '';
    if (!url.searchParams.get('lat')?.trim() || !url.searchParams.get('lon')?.trim() || !isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
      return jsonResp({ ok: false, error: 'Valid lat and lon required.' }, 400, 0, request);
    }
    const tz = await lookupTimezone(lat, lon, cc);
    if (!tz) return jsonResp({ ok: false, error: 'Timezone could not be verified. Please retry.' }, 503, 0, request);
    return jsonResp({ ok: true, tz }, 200, 86400, request);
  }

  const q = String(url.searchParams.get('q') || '').trim();
  if (q.length < 2 || q.length > 100) {
    return jsonResp({ ok: false, error: 'Query must be 2–100 characters.' }, 400, 0, request);
  }

  let places = [];
  try {
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=8&lang=en`;
    const data = await fetchJson(photonUrl, { 'User-Agent': 'DheerajAstroGuru/1.0' });
    places = normalizePhoton(data);
  } catch (err) {
    logServerError('/api/places', 'PHOTON_FAIL', err);
  }

  if (!places.length) {
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=8&q=${encodeURIComponent(q)}`;
      const data = await fetchJson(nomUrl, { 'User-Agent': 'DheerajAstroGuru/1.0 (hello@dheerajastroguru.com)' });
      places = normalizeNominatim(data);
    } catch (err) {
      logServerError('/api/places', 'NOMINATIM_FAIL', err);
    }
  }

  // Resolve exact coordinate-based IANA timezone for top 3 results in parallel (handles multi-TZ countries)
  const missingTz = places.slice(0, 3).filter(p => !p.tz);
  if (missingTz.length) {
    await Promise.all(missingTz.map(async p => {
      p.tz = await lookupTimezone(p.lat, p.lon, p.countryCode);
    }));
  }

  return jsonResp({ ok: true, places }, 200, places.length ? 86400 : 60, request);
}
