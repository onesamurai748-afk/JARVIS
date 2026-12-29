// Gets the newest files when online, and uses the saved copy when offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      if (res.ok) caches.open('jarvis').then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request))
  );
});
