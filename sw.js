// Lectio service worker: la app completa funciona sin conexión
// · VERSION: la app (HTML, CSS, JS, íconos) — se renueva en cada versión
// · LIBS: herramientas para leer archivos (PDF, Word, Excel, OCR) — se conservan entre versiones
// · RUNTIME: fuentes, imágenes de enlaces y definiciones ya consultadas — se conservan entre versiones
const VERSION = 'lectio-v11';
const LIBS = 'lectio-libs-1';
const RUNTIME = 'lectio-runtime-1';
const KEEP = [VERSION, LIBS, RUNTIME];
const SHELL = ['./', './index.html', './css/styles.css?v=10', './css/fonts.css?v=10', './fonts/Archivo-43070ef1.woff2', './fonts/Archivo-fac1fd04.woff2', './fonts/Doto-fa8d4898.woff2', './fonts/Doto-faa24d0d.woff2', './fonts/Inter-85f3b60b.woff2', './fonts/Inter-8db98500.woff2', './fonts/Literata-3f218c11.woff2', './fonts/Literata-590e6dca.woff2', './fonts/Montserrat-2f5adf11.woff2', './fonts/Montserrat-de38a218.woff2', './js/app.js?v=10', './js/store.js?v=10', './js/owl.js?v=10', './js/medals.js?v=10', './js/samples.js?v=10', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-192.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];
const FONT_HOSTS = /^fonts\.(googleapis|gstatic)\.com$/;
const DICT_HOSTS = /(^|\.)wiktionary\.org$|(^|\.)wikipedia\.org$|^api\.dictionaryapi\.dev$/;

self.addEventListener('install', (e) => {
  // cache: 'reload' evita guardar copias viejas que el navegador tenga en su memoria temporal
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const put = (name, req, res) => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(name).then((c) => c.put(req, copy)).catch(() => {}); } return res; };
// red con límite de tiempo: si la conexión es lenta o no hay, se usa la copia guardada
const timed = (p, ms) => Promise.race([p, new Promise((_, ko) => setTimeout(() => ko(new Error('timeout')), ms))]);

async function networkFirst(req, cacheName, ms) {
  const net = fetch(req, { cache: 'no-cache' }).then((r) => put(cacheName, req, r));
  try { return await timed(net, ms); }
  catch {
    const hit = await caches.match(req);
    if (hit) return hit;
    try { return await net; } catch {}
    if (req.mode === 'navigate') return (await caches.match('./index.html')) || (await caches.match('./'));
    return Response.error();
  }
}
// la app abre al instante desde la copia guardada (con o sin internet) y se actualiza en segundo plano
async function cacheThenUpdate(e, req) {
  const nav = req.mode === 'navigate';
  const hit = (await caches.match(req, { ignoreSearch: nav })) || (nav ? (await caches.match('./index.html')) || (await caches.match('./')) : null);
  const net = fetch(req, { cache: 'no-cache' }).then((r) => put(VERSION, req, r));
  if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
  try { return await net; }
  catch { return nav ? (await caches.match('./index.html')) || Response.error() : Response.error(); }
}
async function cacheFirst(req, cacheName) {
  const hit = await caches.match(req);
  if (hit) return hit;
  try { return put(cacheName, req, await fetch(req)); }
  catch { return Response.error(); }
}

// imágenes externas: se guardan solo si el sitio permite leerlas (CORS), para no llenar el almacenamiento
async function imageFirst(req) {
  const hit = await caches.match(req.url);
  if (hit) return hit;
  try {
    const r = await fetch(req.url, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (r.ok) { const copy = r.clone(); caches.open(RUNTIME).then((c) => c.put(req.url, copy)).catch(() => {}); return r; }
  } catch {}
  try { return await fetch(req); } catch { return Response.error(); }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (url.pathname.includes('/vendor/')) e.respondWith(cacheFirst(req, LIBS));
    else e.respondWith(cacheThenUpdate(e, req));
  } else if (FONT_HOSTS.test(url.hostname) || url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(cacheFirst(req, RUNTIME));
  } else if (DICT_HOSTS.test(url.hostname) && url.pathname.includes('api')) {
    e.respondWith(networkFirst(req, RUNTIME, 6000)); // definiciones ya consultadas sirven sin conexión
  } else if (req.destination === 'image') {
    e.respondWith(imageFirst(req)); // imágenes de enlaces
  }
});
