/* =========================================================
   byTime — sw.js (service worker, registered only on https)
   Works offline after the first visit:
   - the app's own files: network-first (always fresh when online,
     the cached copy when offline or the network is very slow);
   - Google Fonts: cached after first use.
   ========================================================= */
importScripts('js/config.js');

var CACHE = APP.STORAGE_KEY + '-' + APP.VERSION;
var FONTS = APP.STORAGE_KEY + '-fonts';
var SHELL = [
  './', 'index.html', 'styles.css', 'manifest.json',
  'js/config.js', 'js/calc.js', 'js/i18n.js', 'js/islamic.js', 'js/storage.js', 'js/share.js', 'js/ui.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    /* 'reload' skips the browser's HTTP cache, so a new version never stores old files */
    return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf(APP.STORAGE_KEY) === 0 && k !== CACHE && k !== FONTS; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin === self.location.origin) e.respondWith(networkFirst(req));
  else if (url.hostname === 'fonts.gstatic.com') e.respondWith(cacheFirst(req));
  else if (url.hostname === 'fonts.googleapis.com') e.respondWith(staleWhileRevalidate(req));
});

function networkFirst(req) {
  return caches.open(CACHE).then(function (cache) {
    var net = fetch(req).then(function (res) {
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    });
    var slow = new Promise(function (resolve) { setTimeout(resolve, 4000); });
    return Promise.race([net.catch(function () { return null; }), slow]).then(function (res) {
      if (res) return res;
      return cache.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return cache.match('./').then(function (home) { return home || net; });
        return net;
      });
    });
  });
}

function keep(cache, req, res) {
  if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
  return res;
}
function cacheFirst(req) {
  return caches.open(FONTS).then(function (cache) {
    return cache.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) { return keep(cache, req, res); });
    });
  });
}
function staleWhileRevalidate(req) {
  return caches.open(FONTS).then(function (cache) {
    return cache.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) { return keep(cache, req, res); }).catch(function () {
        /* offline and never cached: an empty stylesheet, so the app quietly uses system fonts */
        return hit || new Response('', { headers: { 'Content-Type': 'text/css' } });
      });
      return hit || net;
    });
  });
}
