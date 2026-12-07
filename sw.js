/* Service worker Antigravitas.id
 * Strategi: "network first" untuk file aplikasi → saat online selalu ambil versi terbaru
 * (jadi setiap update di GitHub langsung terpakai), saat offline pakai salinan cache.
 * Video YouTube tidak di-cache (tetap butuh internet).
 * Naikkan angka VERSION kalau ingin memaksa cache lama dibersihkan.
 */
const VERSION = "v1";
const CACHE = "antigravitas-" + VERSION;
const SHELL = [
  "./", "./index.html", "./manifest.json", "./css/style.css",
  "./data/exercises.js", "./data/firebase-config.js", "./js/cloud.js", "./js/theme.js",
  "./js/storage.js", "./js/tree.js", "./js/detail.js", "./js/log.js", "./js/timer.js",
  "./js/progress.js", "./js/assessment.js", "./js/settings.js", "./js/app.js",
  "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // YouTube dll. langsung ke jaringan

  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })
        .then(r => r || (req.mode === "navigate" ? caches.match("./index.html") : Response.error())))
  );
});
