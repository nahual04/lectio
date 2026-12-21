// Lectio service worker: app shell offline + caché de fuentes y pdf.js
const VERSION = 'lectio-v6';
const SHELL = ['./', './index.html', './css/styles.css?v=5', './js/app.js?v=5', './js/store.js?v=5', './js/owl.js?v=5', './js/medals.js?v=5', './js/samples.js?v=5', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-192.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];
const RUNTIME = /fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin === location.origin) {
    // red primero para tener siempre la última versión; caché si no hay conexión
    e.respondWith(fetch(request, { cache: "no-cache" }).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(request, copy)); return r; }).catch(() => caches.match(request).then((r) => r || caches.match('./index.html'))));
  } else if (RUNTIME.test(url.hostname)) {
    e.respondWith(caches.match(request).then((hit) => {
      const net = fetch(request).then((r) => { if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(request, copy)); } return r; });
      return hit || net;
    }));
  }
});
