const CACHE_NAME = 'waste-collection-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Inštalácia Service Workera
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

// Aktivácia Service Workera
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch - offline podpora
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});

// Push notifikácie
self.addEventListener('push', event => {
  const options = {
    body: event.data ? event.data.text() : 'Nové upozornenie',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 100, 200],
    tag: 'waste-reminder',
    requireInteraction: true
  };

  event.waitUntil(
    self.registration.showNotification('Vývoz odpadu', options)
  );
});

// Klik na notifikáciu
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow('/')
  );
});