/* global self, caches */
const cacheName = "healthguard-field-shell-v1";
const root = new URL("./", self.location.href);
const shell = new URL("index.html", root).href;

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const manifest = await fetch(new URL("asset-manifest.json", root), { cache: "no-store" });
    if (!manifest.ok) throw new Error("Offline assets unavailable");
    const { entrypoints } = await manifest.json();
    const cache = await caches.open(cacheName);
    await cache.addAll([shell, ...entrypoints.map(path => new URL(path, root).href)]);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== root.origin) return;
  if (request.mode === "navigate" && url.pathname === new URL("symptom-reports", root).pathname) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok && response.headers.get("content-type")?.includes("text/html")) {
          const cache = await caches.open(cacheName);
          await cache.put(shell, response.clone());
        }
        return response;
      } catch {
        return (await caches.match(shell)) || Response.error();
      }
    })());
  } else if (url.pathname.startsWith(new URL("static/", root).pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })());
  }
});
