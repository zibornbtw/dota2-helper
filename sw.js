self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(location.origin)) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open('v1').then(c => c.put(r, copy));
      }
      return res;
    }).catch(() => caches.match(r))
  );
});
