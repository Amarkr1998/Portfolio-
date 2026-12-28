// Shows /offline when a page can't be reached. Everything else goes to the
// network untouched, so visitors never see a stale version of the site.
// Raise the number when /offline changes, or visitors keep their saved copy.
const CACHE = "offline-v2";
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.add("/offline")).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) =>
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
);
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(async () => (await caches.match("/offline")) ?? Response.error()));
});
