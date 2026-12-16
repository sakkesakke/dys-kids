const cacheName = "dys-kids-cdc95731dc72";
const assets = ["/learning.js", "/en/learning-data.js", "/fr/learning-data.js", "/nl/learning-data.js", "/de/learning-data.js", "/es/learning-data.js", "/", "/dys-kids-logo.webp", "/dys-kids-mascot.webp", "/dys-kids-friends.webp", "/ocr-models.js", "/styles.css", "/styles-773100d9a4b0.css", "/install.js", "/manifest.webmanifest", "/icon-32.png", "/icon-180.png", "/icon-192.png", "/icon-512.png", "/en/", "/en/manifest.webmanifest", "/en/app.js", "/en/math.js", "/en/homework.js", "/en/coach.js", "/fr/", "/fr/manifest.webmanifest", "/fr/app.js", "/fr/math.js", "/fr/homework.js", "/fr/coach.js", "/nl/", "/nl/manifest.webmanifest", "/nl/app.js", "/nl/math.js", "/nl/homework.js", "/nl/coach.js", "/de/", "/de/manifest.webmanifest", "/de/app.js", "/de/math.js", "/de/homework.js", "/de/coach.js", "/es/", "/es/manifest.webmanifest", "/es/app.js", "/es/math.js", "/es/homework.js", "/es/coach.js", "/en/install/", "/fr/install/", "/nl/install/", "/de/install/", "/es/install/", "/de/faq/", "/de/guides/", "/de/guides/main-idea/", "/de/guides/long-words/", "/de/guides/word-problems/", "/de/guides/one-instruction-at-a-time/", "/de/guides/times-tables/", "/de/guides/spelling-at-home/", "/de/guides/read-it-twice/", "/de/guides/homework-plan/", "/es/faq/", "/es/guides/", "/es/guides/main-idea/", "/es/guides/long-words/", "/es/guides/word-problems/", "/es/guides/one-instruction-at-a-time/", "/es/guides/times-tables/", "/es/guides/spelling-at-home/", "/es/guides/read-it-twice/", "/es/guides/homework-plan/", "/en/faq/", "/en/guides/", "/en/guides/main-idea/", "/en/guides/long-words/", "/en/guides/word-problems/", "/en/guides/one-instruction-at-a-time/", "/en/guides/times-tables/", "/en/guides/spelling-at-home/", "/en/guides/read-it-twice/", "/en/guides/homework-plan/", "/fr/faq/", "/fr/guides/", "/fr/guides/main-idea/", "/fr/guides/long-words/", "/fr/guides/word-problems/", "/fr/guides/one-instruction-at-a-time/", "/fr/guides/times-tables/", "/fr/guides/spelling-at-home/", "/fr/guides/read-it-twice/", "/fr/guides/homework-plan/", "/nl/faq/", "/nl/guides/", "/nl/guides/main-idea/", "/nl/guides/long-words/", "/nl/guides/word-problems/", "/nl/guides/one-instruction-at-a-time/", "/nl/guides/times-tables/", "/nl/guides/spelling-at-home/", "/nl/guides/read-it-twice/", "/nl/guides/homework-plan/", "/ecosystem/", "/en/reading-workshop/", "/en/number-workshop/", "/en/word-building/", "/en/reading-comprehension/", "/en/ten-frames/", "/en/place-value/", "/en/number-lines/", "/fr/reading-workshop/", "/fr/number-workshop/", "/fr/word-building/", "/fr/reading-comprehension/", "/fr/ten-frames/", "/fr/place-value/", "/fr/number-lines/", "/nl/reading-workshop/", "/nl/number-workshop/", "/nl/word-building/", "/nl/reading-comprehension/", "/nl/ten-frames/", "/nl/place-value/", "/nl/number-lines/", "/de/reading-workshop/", "/de/number-workshop/", "/de/word-building/", "/de/reading-comprehension/", "/de/ten-frames/", "/de/place-value/", "/de/number-lines/", "/es/reading-workshop/", "/es/number-workshop/", "/es/word-building/", "/es/reading-comprehension/", "/es/ten-frames/", "/es/place-value/", "/es/number-lines/", "/skill-pages.css", "/print-sheet.js", "/instruction-practice.css", "/ecosystem.css", "/reading-settings.css", "/reading-settings.js", "/word-highlight.css", "/word-highlight.js", "/dys-kids-mascot-192.webp", "/dys-kids-logo-240.webp"];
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
