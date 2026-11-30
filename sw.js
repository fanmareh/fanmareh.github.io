const CACHE = "arfan-portfolio-v10";
const scope = new URL(self.registration.scope);
const paths = ["./", "index.html", "guide/", "guide/index.html", "style.css", "manifest.webmanifest",
  "pwa.js", "images/profile.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable.png", "icons/apple-touch-icon.png"];
const assets = new Set(paths.map(path => new URL(path, scope).href));

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll([...assets].map(url => new Request(url, { cache: "reload" })))
  ).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith("arfan-portfolio-") && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== scope.origin) return;
  if (event.request.mode === "navigate") url.search = "";
  if (!assets.has(url.href)) return;

  event.respondWith(fetch(event.request, { cache: "no-cache" }).catch(async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(url.href)) ?? Response.error();
  }));
});