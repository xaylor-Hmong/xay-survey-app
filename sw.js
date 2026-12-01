/* Xay offline shell 1.0.0 (40f64521) — keeps the app's files on the phone. Never stores records: they live in IndexedDB,
   which this worker never touches. A new version waits until the app asks for it (no takeover while a form is open). */
var CACHE = 'xay-shell-40f64521';
var PRECACHE = ["./","index.html","app.1a8af196.js","styles.df01b9ba.css","config.js","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js","https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css","https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600&family=Noto+Sans+Lao:wght@400;600&display=swap"];
var RUNTIME = /^https:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) { return c.add(new Request(u, { mode: /^https?:/.test(u) ? 'no-cors' : 'same-origin' })).catch(function () {}); }));
  }));
});
self.addEventListener('message', function (e) { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.startsWith('xay-shell-') && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = req.url;
  if (req.method !== 'GET') return;                                   // saves go to Apps Script (doPost), never cached
  if (/script\.google(usercontent)?\.com/.test(url) || /tile|arcgisonline/.test(url)) return;   // data and map tiles: network only
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(function () { return caches.match('index.html'); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      if (RUNTIME.test(url) || new URL(url).origin === self.location.origin) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    });
  }));
});
