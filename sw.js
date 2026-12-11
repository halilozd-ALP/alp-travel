// ALP TRAVEL - çevrimdışı çalışma
const APP = 'alp-app-v14', TILES = 'alp-tiles-v1';
const SHELL = ['./','index.html','style.css','app.js','data.js','bilgi2.js','bilgi3.js','iller.json','lib/leaflet.js','lib/leaflet.css','lib/imza.woff2','manifest.webmanifest','icon-192.png','icon-512.png',
  'lib/images/layers.png','lib/images/layers-2x.png','lib/images/marker-icon.png','lib/images/marker-icon-2x.png','lib/images/marker-shadow.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL.map(u => new Request(u, {cache:'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== APP && k !== TILES).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const isTile = u => /tile\.openstreetmap\.org|tile\.opentopomap\.org|arcgisonline\.com\/ArcGIS\/rest\/services\/World_Imagery/.test(u);
self.addEventListener('fetch', e => {
  const u = e.request.url;
  if (e.request.method !== 'GET') return;
  if (isTile(u)) {
    // harita parçaları: önce telefondaki kopya, yoksa internetten al ve sakla
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(u); if (hit) return hit;
      try { const r = await fetch(e.request); if (r.ok) c.put(u, r.clone()); return r; }
      catch (err) { return new Response('', {status: 504}); }
    }));
    return;
  }
  if (new URL(u).origin === location.origin && /\/veri\/[^/]+\.json$/.test(new URL(u).pathname)) {
    // hazır yer verisi: telefondaki kopyayı hemen ver, arkada güncelle
    e.respondWith(caches.open(APP).then(async c => {
      const hit = await c.match(e.request, {ignoreSearch: true});
      const net = fetch(e.request, {cache: 'no-cache'}).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit || new Response('[]', {headers: {'Content-Type': 'application/json'}}));
      return hit || net;
    }));
    return;
  }
  if (new URL(u).origin === location.origin) {
    // uygulama dosyaları: internet varsa güncelini al, yoksa kayıtlıyı kullan
    e.respondWith(fetch(e.request, {cache:'no-cache'}).then(r => { if (r.ok) caches.open(APP).then(c => c.put(e.request, r.clone())); return r; })
      .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
  }
});
