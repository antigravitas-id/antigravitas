/* Pengingat latihan.
 * - Spanduk di aplikasi kalau jam pengingat sudah lewat dan hari ini belum latihan.
 * - Notifikasi HP saat aplikasi masih terbuka/di latar belakang.
 * - Bila didukung (Chrome Android, aplikasi ter-install), service worker mencoba
 *   mengirim notifikasi berkala. Waktunya diatur browser, jadi tidak dijamin tepat. */
(function () {
  const S = () => App.Store;
  let timer = null;

  const cfg = () => S().state.settings.reminder;
  const trainedToday = () => S().trainingDays().has(S().today()) || S().state.workout.completed.includes(S().today());
  const due = () => {
    const [h, m] = (cfg().time || "17:00").split(":").map(Number);
    const t = new Date(); t.setHours(h, m, 0, 0);
    return t;
  };

  /* ---------- pengingat pintar ---------- */
  const restToday = () => !!(App.Workout && App.Workout.isRestDay && App.Workout.isRestDay());
  function streak() {
    const days = S().trainingDays();
    const d = new Date(); let n = 0;
    if (!days.has(S().dateKey(d))) d.setDate(d.getDate() - 1);   // hari ini belum latihan: hitung sampai kemarin
    while (days.has(S().dateKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function daysSince() {
    const days = [...S().trainingDays()].sort();
    if (!days.length) return null;
    const [y, m, dd] = days[days.length - 1].split("-").map(Number);
    return Math.round((new Date().setHours(0, 0, 0, 0) - new Date(y, m - 1, dd).getTime()) / 86400000);
  }
  /* pesan sesuai keadaan: lama tidak latihan, sedang streak, atau biasa */
  function message() {
    const gap = daysSince(), st = streak();
    if (gap != null && gap >= 3) return { title: App.t("Kangen latihan? 💪"), body: App.t(`Sudah ${gap} hari tidak latihan. Mulai lagi dengan 10 menit saja.`) };
    if (st >= 2) return { title: App.t("Jaga streak 🔥"), body: App.t(`Streak ${st} hari! Latihan hari ini supaya tidak putus.`) };
    return { title: App.t("Waktunya latihan 💪"), body: App.t("Latihan harianmu sudah menunggu. Jaga streak-mu!") };
  }
  /* ucapan saat latihan harian selesai di hari-hari istimewa */
  function celebrate() {
    const n = streak();
    if ([3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365].includes(n)) setTimeout(() => App.toast(`🔥 Streak ${n} hari! Mantap, pertahankan.`), 1600);
  }

  function banner() {
    if (!cfg().on || trainedToday() || restToday() || Date.now() < due().getTime()) return "";
    const m = message();
    return `<a class="remind" href="#/latihan">⏰ <span><b>${m.title}</b><br><span class="small">${m.body}</span></span><span class="remind-go">Mulai ›</span></a>`;
  }

  async function notify() {
    if (!cfg().on || trainedToday() || restToday() || !("Notification" in window) || Notification.permission !== "granted") return;
    const key = "ag-notified-" + S().today();
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
    try {
      const reg = await navigator.serviceWorker.ready;
      const m = message();
      reg.showNotification(m.title, { body: m.body, icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "ag-reminder" });
    } catch (e) { /* tidak didukung */ }
  }

  function schedule() {
    clearTimeout(timer);
    if (!cfg().on) return;
    const ms = due().getTime() - Date.now();
    if (ms <= 0) notify();
    else if (ms < 24 * 3600 * 1000) timer = setTimeout(notify, ms);
  }

  /* simpan pengaturan agar bisa dibaca service worker (yang tidak bisa membaca localStorage) */
  async function persist() {
    try {
      const c = await caches.open("ag-prefs");
      const m = message();
      await c.put("prefs", new Response(JSON.stringify({ on: cfg().on, time: cfg().time, trained: trainedToday() || restToday() ? S().today() : "", title: m.title, body: m.body })));
    } catch (e) { /* abaikan */ }
  }

  async function enable(on) {
    if (on && "Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
    cfg().on = on; S().save();
    if (on) {
      try {
        const reg = await navigator.serviceWorker.ready;
        if ("periodicSync" in reg) {
          const st = await navigator.permissions.query({ name: "periodic-background-sync" }).catch(() => ({ state: "denied" }));
          if (st.state === "granted") await reg.periodicSync.register("ag-reminder", { minInterval: 6 * 3600 * 1000 });
        }
      } catch (e) { /* tidak didukung */ }
    } else {
      try { const reg = await navigator.serviceWorker.ready; if ("periodicSync" in reg) await reg.periodicSync.unregister("ag-reminder"); } catch (e) { }
    }
    persist(); schedule();
  }

  function permissionText() {
    if (!("Notification" in window)) return "Browser ini tidak mendukung notifikasi; pengingat tampil di dalam aplikasi.";
    if (Notification.permission === "denied") return "Izin notifikasi ditolak. Aktifkan di pengaturan situs Chrome agar HP bisa memberi notifikasi.";
    return "Notifikasi paling andal saat aplikasi di-install ke layar utama. Waktunya bisa sedikit meleset karena diatur oleh Android.";
  }

  function init() { schedule(); persist(); }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") schedule(); });

  App.Reminder = { banner, enable, schedule, persist, permissionText, init, celebrate, streak, daysSince };
})();
