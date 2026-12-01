/* iRadio FM — Service Worker
 * Strategy:
 *  - App shell (HTML/manifest/icons): cache-first, works fully offline
 *  - Radio Browser API (station list): network-first, cache fallback offline
 *  - Live audio streams (m3u8/mp3/…): network ONLY, never cached (live + large)
 */
const VERSION = 'v5';
const SHELL_CACHE = 'iradio-shell-' + VERSION;
const DATA_CACHE = 'iradio-data-' + VERSION;
const KEEP = [SHELL_CACHE, DATA_CACHE];

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }

  // Live audio streams — network only, never intercept/cache
  if (
    req.destination === 'audio' ||
    /\.(m3u8|mp3|aac|ogg|opus|pls|flac)(\?|#|$)/i.test(url.pathname)
  ) {
    return;
  }

  // Radio Browser API — network-first, fall back to cached JSON offline
  if (url.hostname.endsWith('radio-browser.info')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(DATA_CACHE).then((c) => c.put(req, clone));
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((cached) => cached || Response.error())
        )
    );
    return;
  }

  // Same-origin static assets — cache-first, then network (and cache it)
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req, { ignoreSearch: false }).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(SHELL_CACHE).then((c) => c.put(req, clone));
          }
          return res;
        });
      })
    );
  }
});
