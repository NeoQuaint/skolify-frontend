const OFFLINE_CACHE = 'skolify-offline-v1';
self.addEventListener('install', event => { event.waitUntil(caches.open(OFFLINE_CACHE).then(cache => cache.add('/offline.html')).then(() => self.skipWaiting())); });
self.addEventListener('activate', event => { event.waitUntil(self.clients.claim()); });
// Only offline navigation gets a fallback. Never cache accounts, API data or payments.
self.addEventListener('fetch', event => {
 if (event.request.method !== 'GET' || event.request.mode !== 'navigate' || new URL(event.request.url).origin !== self.location.origin) return;
 event.respondWith(fetch(event.request).catch(() => caches.match('/offline.html')));
});
