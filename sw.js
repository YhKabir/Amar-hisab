const CACHE_NAME = 'amar-hisab-shell-v10';
const APP_SHELL = [
  './', './index.html', './manifest.webmanifest',
  './assets/amar-hisab-logo.svg', './assets/amar-hisab-icon.svg',
  './assets/icon-192.png', './assets/icon-512.png'
];
const FIREBASE_ORIGIN = 'https://www.gstatic.com';
const FIREBASE_PATH_PREFIX = '/firebasejs/13.4.0/';

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Pre-cache shell assets; a first install still needs internet.
    await Promise.allSettled(APP_SHELL.map(async (url) => {
      const response = await fetch(url, { cache: 'reload' });
      if (response.ok) await cache.put(url, response);
    }));
    // Firebase modules and their ESM dependencies are cached as they are requested.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('amar-hisab-shell-') && key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Firebase ESM: cache-first so offline startup never waits for a network timeout.
  if (url.origin === FIREBASE_ORIGIN && url.pathname.startsWith(FIREBASE_PATH_PREFIX)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response && response.ok) await cache.put(request, response.clone());
      return response;
    })());
    return;
  }
  if (url.origin !== self.location.origin) return;

  // Critical fix: navigation is CACHE-FIRST. Never wait for a failed network
  // request before showing the app shell. New versions are installed via SW update.
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match('./index.html') || await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && response.ok) await cache.put('./index.html', response.clone());
        return response;
      } catch (error) {
        return new Response('অফলাইনে পৃষ্ঠা পাওয়া যাচ্ছে না। আগে একবার ইন্টারনেট দিয়ে অ্যাপ খুলুন।', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  // Same-origin static assets: cache-first, update quietly when not cached.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response && response.ok) await cache.put(request, response.clone());
    return response;
  })());
});
