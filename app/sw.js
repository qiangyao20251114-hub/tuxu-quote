const scope = self.registration.scope
const prefix = 'tuxu:' + scope + ':'
const cacheName = prefix + "50962dce541511d8"
const included = ["./NOTICE.txt","./OFL.txt","./app-192.png","./app-512.png","./app-maskable.png","./assets/index-udu_hRco.js","./assets/style-BmNIrgkd.css","./assets/tuxu.ttf-GsVhgYfY.zlib","./index.html","./manifest.webmanifest","./mark.svg"]
// Some static hosts redirect index.html to the directory. Cache the final navigation URL.
const urls = included.map((path) => new URL(path === './index.html' ? './' : path, scope).href)
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.addAll(urls.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const u = new URL(req.url)
  u.search = ''
  u.hash = ''
  if (req.mode === 'navigate' && u.href === scope + 'install.html') {
    event.respondWith(
      fetch(req, { cache: 'no-cache' }).catch(async () => (await caches.open(cacheName)).match(scope)),
    )
    return
  }
  const key = u.href === scope + 'index.html' ? scope : u.href
  if (!urls.includes(key)) return
  event.respondWith(caches.open(cacheName).then(async (cache) => (await cache.match(key)) || fetch(req)))
})
