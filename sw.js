/* NS PRIME service worker (v22) — minimal cache-first app shell */
const CACHE = "nsp-v22-1";
const CORE = ["../index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(req)
        .then(res => {
          try {
            if (res && res.status === 200 && new URL(req.url).origin === self.location.origin) {
              const copy = res.clone();
              caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
            }
          } catch (err) {}
          return res;
        })
        .catch(() => {
          if (req.mode === "navigate") return caches.match("../index.html", { ignoreSearch: true });
          return Response.error();
        });
    })
  );
});
