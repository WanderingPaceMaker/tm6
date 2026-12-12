// Sans réseau : la page et ses fichiers viennent du cache. Avec réseau : le cache est servi tout de suite et revalidé en
// arrière-plan auprès du serveur, sans passer par le cache HTTP du navigateur (no-cache). Une nouvelle version arrive par un
// nouveau sw.js (numéro de cache changé) : il charge les nouveaux fichiers sans le cache HTTP (reload), prend la main, et la
// page se recharge dès qu'aucun test ne tourne (voir le script en bas de index.html).
const CACHE = 'tm6-f58dc86a36';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'manifest-en.webmanifest', 'icon-180.png', 'icon-512.png', 'icon-en-180.png', 'icon-en-512.png',
  'AtkinsonHyperlegible-Regular.ttf', 'AtkinsonHyperlegible-Bold.ttf', 'AtkinsonHyperlegibleMono.ttf'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (hit) { net.catch(() => {}); return hit; }
    return net;
  })));
});
