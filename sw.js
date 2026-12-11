/* Service worker Antigravitas.id
 * Strategi: "network first" untuk file aplikasi → saat online selalu ambil versi terbaru
 * (jadi setiap update di GitHub langsung terpakai), saat offline pakai salinan cache.
 * Video YouTube tidak di-cache (tetap butuh internet).
 * Naikkan angka VERSION kalau ingin memaksa cache lama dibersihkan.
 */
const VERSION = "v7";
const CACHE = "antigravitas-" + VERSION;
const SHELL = [
  "./", "./index.html", "./manifest.json", "./css/style.css",
  "./data/exercises.js", "./data/firebase-config.js", "./js/cloud.js", "./js/theme.js",
  "./js/storage.js", "./js/tree.js", "./js/detail.js", "./js/log.js", "./js/timer.js",
  "./js/progress.js", "./js/assessment.js", "./js/settings.js", "./js/app.js",
  "./js/charts.js", "./js/badges.js", "./js/workout.js", "./js/share.js", "./js/reminder.js",
  "./data/foods.js", "./js/nutrition.js", "./js/breath.js", "./js/stretch.js", "./js/body.js", "./js/challenges.js", "./js/photos.js", "./js/calendar.js", "./js/onboarding.js",
  "./js/i18n.js", "./js/i18n-content.js", "./lang/content-en.js",
  "./lang/en.js", "./lang/de.js", "./lang/fr.js", "./lang/es.js", "./lang/pt.js", "./lang/zh.js", "./lang/ar.js", "./lang/hi.js",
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

/* ---------- Pengingat latihan ---------- */
async function readPrefs() {
  try { const c = await caches.open("ag-prefs"); const r = await c.match("prefs"); return r ? await r.json() : null; }
  catch (e) { return null; }
}
function todayKey() {
  const d = new Date(), z = n => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
}
self.addEventListener("periodicsync", e => {
  if (e.tag !== "ag-reminder") return;
  e.waitUntil((async () => {
    const p = await readPrefs();
    if (!p || !p.on || p.trained === todayKey()) return;
    const [h, m] = (p.time || "17:00").split(":").map(Number), now = new Date(), due = new Date();
    due.setHours(h, m, 0, 0);
    if (now < due || now - due > 5 * 3600 * 1000) return;   // hanya dalam 5 jam setelah jam pengingat
    const c = await caches.open("ag-prefs"), shown = await c.match("shown");
    if (shown && (await shown.text()) === todayKey()) return;
    await c.put("shown", new Response(todayKey()));
    await self.registration.showNotification(p.title || "Waktunya latihan 💪", {
      body: p.body || "Latihan harianmu sudah menunggu. Jaga streak-mu!", icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "ag-reminder"
    });
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const url = new URL("./#/latihan", self.registration.scope).href;
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) { if ("focus" in c) { if (c.navigate) c.navigate(url); return c.focus(); } }
    return self.clients.openWindow(url);
  })());
});
