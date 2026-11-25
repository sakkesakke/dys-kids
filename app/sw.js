const cacheName = "dys-kids-d8ac598cb98f";
const assets = ["/", "/dys-kids-logo.webp", "/dys-kids-mascot.webp", "/dys-kids-friends.webp", "/ocr-models.js", "/styles.css", "/styles-42b4be5bd08b.css", "/install.js", "/manifest.webmanifest", "/icon-32.png", "/icon-180.png", "/icon-192.png", "/icon-512.png", "/en/", "/en/manifest.webmanifest", "/en/app.js", "/en/math.js", "/en/homework.js", "/en/coach.js", "/fr/", "/fr/manifest.webmanifest", "/fr/app.js", "/fr/math.js", "/fr/homework.js", "/fr/coach.js", "/nl/", "/nl/manifest.webmanifest", "/nl/app.js", "/nl/math.js", "/nl/homework.js", "/nl/coach.js", "/de/", "/de/manifest.webmanifest", "/de/app.js", "/de/math.js", "/de/homework.js", "/de/coach.js", "/es/", "/es/manifest.webmanifest", "/es/app.js", "/es/math.js", "/es/homework.js", "/es/coach.js", "/en/install/", "/fr/install/", "/nl/install/", "/de/install/", "/es/install/", "/de/faq/", "/de/guides/", "/de/guides/main-idea/", "/de/guides/long-words/", "/de/guides/word-problems/", "/de/guides/one-instruction-at-a-time/", "/es/faq/", "/es/guides/", "/es/guides/main-idea/", "/es/guides/long-words/", "/es/guides/word-problems/", "/es/guides/one-instruction-at-a-time/", "/en/faq/", "/en/guides/", "/en/guides/main-idea/", "/en/guides/long-words/", "/en/guides/word-problems/", "/en/guides/one-instruction-at-a-time/", "/fr/faq/", "/fr/guides/", "/fr/guides/main-idea/", "/fr/guides/long-words/", "/fr/guides/word-problems/", "/fr/guides/one-instruction-at-a-time/", "/nl/faq/", "/nl/guides/", "/nl/guides/main-idea/", "/nl/guides/long-words/", "/nl/guides/word-problems/", "/nl/guides/one-instruction-at-a-time/"];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('dys-kids-') && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin
      || !assets.includes(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(event.request, {cache: 'no-cache'});
      if (response.ok) {
        await cache.put(url.pathname, response.clone());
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
