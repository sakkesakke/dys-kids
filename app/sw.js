const cacheName = "dys-kids-cf91d2ab7276";
const assets = ["/", "/dys-kids-logo.png", "/ocr-models.js", "/styles.css", "/install.js", "/manifest.webmanifest", "/icon-32.png", "/icon-180.png", "/icon-192.png", "/icon-512.png", "/en/", "/en/manifest.webmanifest", "/en/app.js", "/en/math.js", "/en/homework.js", "/en/coach.js", "/fr/", "/fr/manifest.webmanifest", "/fr/app.js", "/fr/math.js", "/fr/homework.js", "/fr/coach.js", "/nl/", "/nl/manifest.webmanifest", "/nl/app.js", "/nl/math.js", "/nl/homework.js", "/nl/coach.js", "/en/install/", "/en/guides/", "/en/guides/main-idea/", "/en/guides/long-words/", "/en/guides/word-problems/", "/fr/install/", "/fr/guides/", "/fr/guides/main-idea/", "/fr/guides/long-words/", "/fr/guides/word-problems/", "/nl/install/", "/nl/guides/", "/nl/guides/main-idea/", "/nl/guides/long-words/", "/nl/guides/word-problems/"];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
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
  event.respondWith(caches.open(cacheName).then(cache =>
    cache.match(url.pathname).then(response => response || fetch(event.request))));
});
