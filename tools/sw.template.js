// Written by tools/build.py: do not edit sw.js by hand.
const VERSION = 'legends-__VERSION__',
  FILES = __FILES__;
const tell = async (m) => {
  for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage(m);
};
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION);
      let n = 0;
      const queue = [...FILES];
      const worker = async () => {
        for (let f; (f = queue.shift());) {
          const u = new URL(f, self.registration.scope).href;
          if (!(await cache.match(u))) {
            const r = await fetch(u, { cache: 'no-cache' });
            if (!r.ok) throw new Error(f);
            await cache.put(u, r);
          }
          tell({ n: ++n, of: FILES.length });
        }
      };
      await Promise.all([1, 2, 3, 4, 5, 6].map(worker));
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith('legends-') && k !== VERSION) await caches.delete(k);
      await self.clients.claim();
      tell({ ready: true });
    })(),
  ),
);
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  u.search = u.hash = '';
  if (u.pathname.endsWith('/')) u.pathname += 'index.html';
  e.respondWith((async () => (await (await caches.open(VERSION)).match(u.href)) || fetch(e.request))());
});
