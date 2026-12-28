// Dheeraj Astro Guru PWA service worker — offline Kundli & Panchang shell
const CACHE = 'dag-v20';
const SHELL = [
  '/',
  '/kundli/',
  '/hi/kundli/',
  '/hinglish/kundli/',
  '/or/kundli/',
  '/panchang/',
  '/favicon.svg',
  '/manifest.json',
  '/assets/img/icon-192.png',
  '/assets/img/icon-512.png',
  '/assets/css/bundle.css',
  '/assets/css/v6-theme.css',
  '/assets/js/astronomy-engine.js',
  '/assets/js/astro.js',
  '/assets/js/jyotish.js',
  '/assets/js/kundli-i18n.js',
  '/assets/js/regional-i18n.js',
  '/assets/js/kundli.js',
  '/assets/js/places.js',
  '/assets/js/shared-birth.js',
  '/assets/js/site.js'
];
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (url.pathname.startsWith('/assets/fonts/') || url.pathname.startsWith('/assets/img/')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
      return res;
    })));
    return;
  }
  e.respondWith(
    fetch(e.request).then(res => {
      if (res && res.ok && (url.pathname.endsWith('/') || url.pathname.endsWith('.js') || url.pathname.endsWith('.css'))) {
        const cp = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, cp));
      }
      return res;
    }).catch(() =>
      caches.match(e.request, { ignoreSearch: true })
        .then(r => r || (e.request.mode === 'navigate' ? caches.match('/kundli/') || caches.match('/') : undefined))
    )
  );
});
