/* ============================================================
   Shashka service worker.

   Only used by the hosted copy, where it makes the app installable
   and genuinely offline. It never contacts anything but this origin,
   and it stores only the app's own files — no user data, ever.
   ============================================================ */

const CACHE = 'shashka-v1.1.0';

// Pages serves the multi-file index. Read its dependencies during installation
// so even the first visit prepares every tool for offline use.
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './docs/icon-192.png',
  './docs/icon-512.png'
];

async function install() {
  const cache = await caches.open(CACHE);
  await cache.addAll(CORE.map((url) => new Request(url, { cache: 'reload' })));
  const html = await (await cache.match('./index.html')).text();
  const files = Array.from(html.matchAll(/(?:src|href)="(src\/[\w./-]+\.(?:js|css))"/g), (m) => m[1]);
  await cache.addAll(files.map((url) => new Request(url, { cache: 'reload' })));
  await self.skipWaiting();
}

self.addEventListener('install', (event) => {
  event.waitUntil(install());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith('shashka-v') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (!url.href.startsWith(self.registration.scope)) return;

  // Serve from cache immediately, refresh in the background: the app opens
  // instantly and offline, and picks up a new build on the next visit.
  const cache = caches.open(CACHE);
  const cached = cache.then((store) => store.match(request, { ignoreSearch: true }));
  const network = fetch(request);
  event.waitUntil(network.then(async (response) => {
    if (response.ok && response.type === 'basic' && !request.url.includes('?')) {
      const copy = response.clone();
      await (await cache).put(request, copy);
    }
  }).catch(() => {}));
  event.respondWith(cached.then((hit) => hit || network));
});

// Lets a future version take over without waiting for every tab to close.
self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});
