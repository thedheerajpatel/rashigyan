// Privacy-safe structured server error logger (Cloudflare Pages Functions).
// Strips birth dates, phone numbers, emails, coordinates, and secret keys so PII never enters logs.

export function sanitizeErrorMessage(raw) {
  let s = String(raw || 'unknown error');
  // Scrub API keys, emails, ISO dates, long digit strings (phones/IDs), and decimal coordinates
  s = s.replace(/AIza[0-9A-Za-z_-]{10,}/g, '[KEY]');
  s = s.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]');
  s = s.replace(/\b(?:19|20|21)\d{2}-\d{2}-\d{2}\b/g, '[DATE]');
  s = s.replace(/\+?\d[\d\s()-]{6,}\d/g, '[NUM]');
  s = s.replace(/-?\d{1,3}\.\d{3,}/g, '[COORD]');
  s = s.replace(/\s+/g, ' ').trim();
  return s.slice(0, 160);
}

export function logServerError(route, code, err, extra = {}) {
  const entry = {
    ts: new Date().toISOString(),
    level: 'error',
    route: String(route || 'unknown').split('?')[0].slice(0, 48),
    code: String(code || 'ERROR').slice(0, 40),
    status: extra.status != null ? Number(extra.status) : undefined,
    model: extra.model ? String(extra.model).slice(0, 40) : undefined,
    msg: sanitizeErrorMessage(err && err.message ? err.message : err)
  };
  try { console.error(JSON.stringify(entry)); } catch {}
  return entry;
}
