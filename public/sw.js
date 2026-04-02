// DOR — Service Worker (stale-while-revalidate for better UX)
const CACHE_NAME = 'dor-v3';

// Critical assets to pre-cache on install
// Note: Vite-generated JS/CSS (with hashes) are loaded dynamically from index.html,
// so they don't need to be pre-cached. Google Fonts (Manrope, Plus Jakarta Sans)
// are loaded from CDN and will be cached on first use via fetch event handler.
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
];

// Install: pre-cache shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS);
    }).then(() => self.skipWaiting())
  );
});

// Activate: clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: smart caching strategy per request type
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // Handle Google Fonts (fonts.googleapis.com, fonts.gstatic.com): cache-first with network fallback
  if (request.url.includes('fonts.googleapis.com') || request.url.includes('fonts.gstatic.com')) {
    event.respondWith(
      caches.match(request)
        .then((cached) => {
          if (cached) return cached;
          return fetch(request)
            .then((response) => {
              if (response && response.ok && response.status === 200) {
                const clone = response.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
              }
              return response;
            })
            .catch(() => {
              // Font not available offline
              return new Response('Font not available', { status: 503 });
            });
        })
    );
    return;
  }

  // Skip cross-origin requests (except fonts handled above)
  if (!request.url.startsWith(self.location.origin)) return;

  // Navigation requests (HTML pages): network-first with fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Cache successful responses
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => {
          // Network failed: try cache, then offline fallback
          return caches.match(request)
            .then((cached) => cached || caches.match('./index.html'));
        })
    );
    return;
  }

  // Static assets (JS, CSS, fonts, images): stale-while-revalidate
  // Serve cached copy immediately, revalidate in background
  event.respondWith(
    caches.match(request).then((cached) => {
      // If we have a cached response, return it immediately
      if (cached) {
        // Revalidate in background (don't wait for it)
        fetch(request)
          .then((response) => {
            // Only cache successful responses
            if (response && response.ok && response.status === 200) {
              const clone = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            }
          })
          .catch(() => {
            // Silently ignore revalidation failures
          });

        return cached;
      }

      // No cached response: fetch from network
      return fetch(request)
        .then((response) => {
          // Only cache successful responses
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => {
          // Network failed and no cache: fail gracefully
          return new Response('Offline — asset not available', {
            status: 503,
            statusText: 'Service Unavailable',
          });
        });
    })
  );
});
