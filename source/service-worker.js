// Keep every language's tools offline. Save guides as readers open them.
const isGuide = path => path.endsWith('/') && path !== '/' && !/^\/[a-z]{2}\/$/.test(path);
const compactArt = /^\/(dys-kids-(?:mascot|logo))-\d+\.webp$/;
const fullArt = /^\/(dys-kids-(?:mascot|logo))\.webp$/;
const hashedStyle = /^\/styles-[a-f0-9]+\.css$/;
const core = assets.filter(path => !isGuide(path) && !fullArt.test(path) && path !== '/styles.css');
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
        const guide = assets.includes(path) && isGuide(path);
        if ((!guide && !hashedStyle.test(path)) || await current.match(request)) continue;
        const saved = await previous.match(request);
        if (saved) await current.put(request, saved);
      }
      await caches.delete(key);
    }))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin
      || (!assets.includes(url.pathname) && !hashedStyle.test(url.pathname))) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const full = fullArt.exec(url.pathname);
    if (full || compactArt.test(url.pathname) || hashedStyle.test(url.pathname)) {
      const hit = await cache.match(url.pathname);
      if (hit) return hit;
    }
    const fallback = async () => (await cache.match(url.pathname)) ||
      (full ? cache.match(assets.find(path => compactArt.exec(path)?.[1] === full[1])) : undefined);
    try {
      const response = await fetch(event.request, {cache: 'no-cache'});
      if (response.ok) {
        await cache.put(url.pathname, response.clone()).catch(() => {});
        return response;
      }
      return (await fallback()) || response;
    } catch (error) {
      const saved = await fallback();
      if (saved) return saved;
      throw error;
    }
  })());
});
