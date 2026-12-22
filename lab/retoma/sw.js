const CACHE_VERSION = 'retoma-v2-0df80d0dc62c';
const BASE_PATH = new URL('./', self.location).pathname;

const RELATIVE_PRECACHE_ASSETS = [
  "",
  "assets/charts-DktA9dI3.js",
  "assets/index-CmCdmWL9.css",
  "assets/index-DJR4_rXT.js",
  "assets/jetbrains-mono-latin-400-normal-V6pRDFza.woff2",
  "assets/jetbrains-mono-latin-500-normal-BWZEU5yA.woff2",
  "assets/newsreader-latin-400-normal-BFBkh4jY.woff2",
  "assets/newsreader-latin-600-normal-30OJ_TG_.woff2",
  "assets/plus-jakarta-sans-latin-400-normal-Dhut76fR.woff2",
  "assets/plus-jakarta-sans-latin-500-normal-Bf-nb4oT.woff2",
  "assets/plus-jakarta-sans-latin-600-normal-DLTa1BUW.woff2",
  "assets/storage-DYnVp2cY.js",
  "content/benchmark-spanish.json",
  "content/conversation-scenarios.json",
  "content/curriculum-inventory.json",
  "content/curriculum-manifest.json",
  "content/diagnostic-items.json",
  "content/grammar.json",
  "content/listening.json",
  "content/passages.json",
  "content/vocabulary.json",
  "icon.svg",
  "index.html",
  "manifest.webmanifest"
];

const CORE_ASSETS = (
  RELATIVE_PRECACHE_ASSETS[0] === '__RETOMA_PRECACHE_PLACEHOLDER__'
    ? [
        '',
        'index.html',
        'manifest.webmanifest',
        'icon.svg',
        'content/curriculum-manifest.json',
        'content/vocabulary.json',
        'content/grammar.json',
        'content/passages.json',
        'content/listening.json',
        'content/diagnostic-items.json',
        'content/conversation-scenarios.json',
        'content/benchmark-spanish.json',
      ]
    : RELATIVE_PRECACHE_ASSETS
).map((rel) => `${BASE_PATH}${rel}`);

async function matchPrecached(request, pathname) {
  const cache = await caches.open(CACHE_VERSION);
  const direct = await cache.match(request, { ignoreVary: true });
  if (direct) return direct;
  const byPath = await cache.match(pathname, { ignoreVary: true });
  if (byPath) return byPath;
  return caches.match(pathname, { ignoreVary: true });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('retoma-') && k !== CACHE_VERSION)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(BASE_PATH)) return;

  // Navigation requests: network-first with cached shell fallback for cold offline restart
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(`${BASE_PATH}index.html`, clone));
          }
          return response;
        })
        .catch(() =>
          matchPrecached(request, `${BASE_PATH}index.html`).then(
            (cached) => cached || matchPrecached(request, BASE_PATH),
          ),
        ),
    );
    return;
  }

  // Hashed static assets (JS, CSS, WOFF2 fonts): cache-first (precached during initial install)
  if (url.pathname.includes('/assets/')) {
    event.respondWith(
      matchPrecached(request, url.pathname).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const clone = response.clone();
              caches.open(CACHE_VERSION).then((cache) => cache.put(url.pathname, clone));
            }
            return response;
          }),
      ),
    );
    return;
  }

  // Curriculum JSON & other same-scope files: cache-first with background network refresh
  event.respondWith(
    matchPrecached(request, url.pathname).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(url.pathname, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    }),
  );
});
