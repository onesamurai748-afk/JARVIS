// Gets the newest files when online, and uses the saved copy when offline
const CACHE = 'jarvis-v4';
const FILES = ['./', 'index.html', 'native.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('jarvis') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  // On slow internet, use the saved copy after 2.5 seconds and refresh it in the background
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const fresh = fetch(e.request).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(e.request, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  const late = new Promise(r => setTimeout(r, 2500)).then(saved).then(hit => hit || fresh);
  e.respondWith(Promise.race([fresh, late]).catch(saved));
});
