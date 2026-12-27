// Jaringan dulu, cache sebagai cadangan saat offline
const C = 'skd-v1'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/tryout-cpns/')) return
  e.respondWith(
    fetch(e.request)
      .then((r) => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(C).then((c) => c.put(e.request, copy))) } return r })
      .catch(async () => (await caches.match(e.request)) || (await caches.match(e.request, { ignoreSearch: true })) || Response.error()),
  )
})
