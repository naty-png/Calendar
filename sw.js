
const CACHE_NAME = 'neon-calendar-v2';

const APP_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// Install and cache the app shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(APP_FILES)
    )
  );
  self.skipWaiting();
});

// Remove old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith('neon-calendar-') &&
                         key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Serve cached files when offline
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Handle app navigation
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(async () =>
        (await caches.match('./index.html')) ||
        Response.error()
      )
    );
    return;
  }

  // Cache-first for local app files
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then(async cached => {
        if (cached) return cached;

        try {
          return await fetch(event.request);
        } catch {
          return Response.error();
        }
      })
    );
  }
});
