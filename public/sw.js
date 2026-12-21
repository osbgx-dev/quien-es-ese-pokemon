// Service worker: permite jugar sin conexión después de la primera visita.
const VERSION = 'v1';
const APP = `quien-es-app-${VERSION}`;
const SPRITES = 'quien-es-sprites';
const MAX_SPRITES = 600;
const scope = new URL(self.registration.scope);
const PRECACHE = [scope.pathname, `${scope.pathname}en/`];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(APP).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('quien-es-app-') && k !== APP).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Imágenes de PokeAPI: primero caché, luego red.
  if (url.hostname === 'raw.githubusercontent.com' && url.pathname.startsWith('/PokeAPI/sprites/')) {
    event.respondWith(
      caches.open(SPRITES).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const res = await fetch(request);
        if (res.ok || res.type === 'opaque') {
          cache.put(request, res.clone()).then(() => trim(SPRITES, MAX_SPRITES));
        }
        return res;
      }),
    );
    return;
  }

  if (url.origin !== location.origin) return;

  // Páginas: primero red, si falla, la copia guardada.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(APP).then((c) => c.put(request, copy));
          return res;
        })
        .catch(async () => (await caches.match(request)) || caches.match(scope.pathname)),
    );
    return;
  }

  // Recursos estáticos: caché y actualización en segundo plano.
  event.respondWith(
    caches.open(APP).then(async (cache) => {
      const hit = await cache.match(request);
      const network = fetch(request)
        .then((res) => {
          if (res.ok) cache.put(request, res.clone());
          return res;
        })
        .catch(() => hit);
      return hit || network;
    }),
  );
});
