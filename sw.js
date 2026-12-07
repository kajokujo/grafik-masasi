/* Grafik Masası uygulama kabuğu: sayfa ve grafik kütüphanesi telefonda saklanır, açılış hızlı olur.
   Piyasa verisi her zaman canlı çekilir (saklanmaz). Sayfa güncellenince yeni sürüm ağdan gelir. */
const CACHE = "gm-v1";
const SHELL = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png",
  "https://cdn.jsdelivr.net/npm/lightweight-charts@4.2.0/dist/lightweight-charts.standalone.production.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  const shell = SHELL.some(s => e.request.url === new URL(s, self.registration.scope).href) || u.pathname.endsWith("/index.html");
  if (!shell) return;   // borsa verisi: dokunma, doğrudan ağdan
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
