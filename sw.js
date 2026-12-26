const CACHE = 'gospel-tracts-v1.1.2';
const SHELL = ['./', './index.html', './play.html', './card.html', './css/style.css?v=1.1.2', './js/lang.js?v=2', './js/player.js?v=1.1.2', './js/site.js?v=1.1.2'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => Promise.all(SHELL.map(url => fetch(url, { cache: 'reload' }).then(response => {
    if (!response.ok) throw new Error('Precache failed: ' + url);
    return cache.put(url, response);
  })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('gospel-tracts-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || request.headers.has('range') || /\.(mp3|m4a|wav|ogg|aac)$/i.test(url.pathname)) return;
  if (request.mode === 'navigate') {
    event.respondWith(caches.open(CACHE).then(async cache => {
      const key = new URL(url.pathname, url.origin).href;
      try {
        const response = await fetch(request, { cache: 'reload' });
        if (response.ok) await cache.put(key, response.clone());
        return response;
      } catch (error) {
        return (await cache.match(key)) || Response.error();
      }
    }));
    return;
  }
  // Prefetched HTML is stored under the same query-free key as navigations.
  if (/\.html$/i.test(url.pathname)) {
    event.respondWith(caches.open(CACHE).then(async cache => {
      const response = await fetch(request);
      if (response.ok) await cache.put(new URL(url.pathname, url.origin).href, response.clone());
      return response;
    }));
    return;
  }
  if (!/\.(css|js|woff2?|png|jpe?g|webp|svg|json)$/i.test(url.pathname)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && response.status === 200) await cache.put(request, response.clone());
    return response;
  }));
});
