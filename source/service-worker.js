// Keep every language's tools offline. Save guides as readers open them.
const isGuide = path => path.endsWith('/') && path !== '/' && !/^\/[a-z]{2}\/$/.test(path);
const core = assets.filter(path => !isGuide(path) && path !== '/styles.css');
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(core)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('dys-kids-') && key !== cacheName)
    .map(async key => {
      const previous = await caches.open(key);
      const current = await caches.open(cacheName);
      // Carry saved guides forward until their next online visit.
      for (const request of await previous.keys()) {
        const path = new URL(request.url).pathname;
        if (!assets.includes(path) || !isGuide(path) || await current.match(request)) continue;
        const saved = await previous.match(request);
        if (saved) await current.put(request, saved);
      }
      await caches.delete(key);
    }))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin
      || !assets.includes(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (/^\/styles-[a-f0-9]+\.css$/.test(url.pathname)) {
      const hit = await cache.match(url.pathname);
      if (hit) return hit;
    }
    try {
      const response = await fetch(event.request, {cache: 'no-cache'});
      if (response.ok) {
        await cache.put(url.pathname, response.clone()).catch(() => {});
        return response;
      }
      return (await cache.match(url.pathname)) || response;
    } catch (error) {
      const saved = await cache.match(url.pathname);
      if (saved) return saved;
      throw error;
    }
  })());
});
