const CACHE_NAME = 'amar-hisab-shell-v9';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/amar-hisab-logo.svg',
  './assets/amar-hisab-icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

// Firebase SDK modules must also be available offline. Their nested ESM
// dependencies are cached automatically as the app loads while online.
const FIREBASE_MODULES = [
  'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js',
  'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js',
  'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js'
];
const FIREBASE_ORIGIN = 'https://www.gstatic.com';
const FIREBASE_PATH_PREFIX = '/firebasejs/13.4.0/';

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(APP_SHELL.map(async (url) => {
      const response = await fetch(url, { cache: 'reload' });
      if (response.ok) await cache.put(url, response);
    }));
    await Promise.allSettled(FIREBASE_MODULES.map(async (url) => {
      const response = await fetch(url, { mode: 'cors', cache: 'reload' });
      if (response.ok) await cache.put(url, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((key) => key.startsWith('amar-hisab-shell-') && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Cache Firebase's versioned ESM files, including transitive dependencies.
  if (url.origin === FIREBASE_ORIGIN && url.pathname.startsWith(FIREBASE_PATH_PREFIX)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && response.ok) await cache.put(request, response.clone());
        return response;
      } catch (error) {
        const fallback = await cache.match(request);
        if (fallback) return fallback;
        throw error;
      }
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: 'no-store' });
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put('./index.html', response.clone());
        }
        return response;
      } catch (error) {
        const cachedPage = await caches.match(request) || await caches.match('./index.html');
        if (cachedPage) return cachedPage;
        return new Response('অফলাইনে পৃষ্ঠা পাওয়া যাচ্ছে না। আগে একবার ইন্টারনেট দিয়ে অ্যাপ খুলুন।', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const fallback = await caches.match(request);
      if (fallback) return fallback;
      throw error;
    }
  })());
});
