/* Router sederhana berbasis hash + inisialisasi aplikasi */
(function () {
  const view = document.getElementById("view");
  const titleEl = document.getElementById("pageTitle");
  const brandEl = document.getElementById("brand");
  const backBtn = document.getElementById("backBtn");
  const subEl = document.getElementById("subtabs");

  const ROUTES = {
    pohon:      { nav: "pohon",      title: "",            render: (v, p) => App.Tree.render(v, p) },
    gerakan:    { nav: "pohon",      title: "Detail",      back: true, render: (v, p) => App.Detail.render(v, p) },
    latihan:    { nav: "latihan",    title: "Latihan",     sub: "latihan", back: p => p[0] === "susun", render: (v, p) => App.Workout.render(v, p) },
    progres:    { nav: "progres",    title: "Progres",     render: v => App.Progress.render(v) },
    timer:      { nav: "latihan",    title: "Latihan",     render: () => { location.replace("#/latihan"); setTimeout(() => App.Timer.openPanel(), 50); } },
    napas:      { nav: "latihan",    title: "Napas",       sub: "napas", back: p => !!p[0], render: (v, p) => App.Breath.render(v, p) },
    lentur:     { nav: "latihan",    title: "Kelenturan",  sub: "lentur", back: p => !!p[0], render: (v, p) => App.Stretch.render(v, p) },
    makan:      { nav: "makan",      title: "Makan",       back: p => p[0] === "profil", render: (v, p) => App.Nutrition.render(v, p) },
    pengaturan: { nav: "pengaturan", title: "Pengaturan",  render: v => App.Settings.render(v) },
    mulai:      { nav: "",           title: "",            back: p => p[0] === "profil", render: (v, p) => App.Onboarding.render(v, p) },
    tes:        { nav: "",           title: "Tes Level Awal", back: true, render: v => App.Assessment.render(v) }
  };

  App.setTitle = t => { titleEl.textContent = t; };

  let lastRoute = null;
  function route() {
    const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
    let name = parts[0] || "pohon";
    if (!ROUTES[name]) name = "pohon";
    const r = ROUTES[name];

    if (name !== "tes" && lastRoute === "tes") App.Assessment.reset();
    if (lastRoute === "napas" && !App._rerendering) App.Breath.stop();
    if (lastRoute === "lentur" && !App._rerendering) App.Stretch.stop();
    const keepScroll = lastRoute === name && name === "gerakan" && App._rerendering;
    lastRoute = name;

    view.className = "";
    titleEl.textContent = r.title;
    brandEl.hidden = !!r.title;
    backBtn.hidden = !(typeof r.back === "function" ? r.back(parts.slice(1)) : r.back);
    document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === r.nav));

    const y = window.scrollY;
    r.render(view, parts.slice(1));
    // sub-tab Latihan | Napas | Timer (hanya di halaman utama masing-masing)
    subEl.hidden = !(r.sub && !parts[1]);
    subEl.querySelectorAll("a").forEach(a => a.classList.toggle("active", a.dataset.sub === r.sub));
    window.scrollTo(0, keepScroll ? y : 0);
    App.Timer.updateChip();
  }

  App.rerender = () => { App._rerendering = true; route(); App._rerendering = false; };

  backBtn.onclick = () => {
    if (App._navCount > 0) history.back();
    else location.hash = "#/pohon";
  };

  // Bottom sheet: tutup dengan ketuk latar / pegangan / tombol kembali Android
  document.querySelectorAll("#sheet [data-close]").forEach(el => el.onclick = () => App.sheet.close());

  App._navCount = 0;
  window.addEventListener("hashchange", () => {
    App._navCount++;
    if (!document.getElementById("sheet").hidden) App.sheet.close();
    route();
  });

  let lastW = window.innerWidth, rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (window.innerWidth !== lastW && lastRoute === "pohon") { lastW = window.innerWidth; App.rerender(); }
    }, 150);
  });

  // Pertama kali dibuka → tawarkan tes level awal
  // Pertama kali dibuka → kenalan (akun Google / tamu + data diri), lalu tes level awal
  if (!App.Store.state.profile.onboarded && !App.Store.state.assessmentDone && !location.hash.startsWith("#/mulai")) location.replace("#/mulai");
  else if (App.Store.state.profile.onboarded && !App.Store.state.assessmentDone && !location.hash.startsWith("#/tes")) location.replace("#/tes");
  route();

  // Akun: muat ulang tampilan kalau data berubah karena sinkronisasi / keluar
  App.Cloud.onChange(kind => {
    if (kind === "auth" && (location.hash.startsWith("#/pengaturan") || location.hash.startsWith("#/mulai"))) { route(); return; }
    if (kind !== "data") return;
    window.AGTheme.apply(App.Store.state.settings.theme);
    if (!document.getElementById("sheet").hidden) return;
    if (location.hash.startsWith("#/tes") && App.Store.state.assessmentDone) { location.hash = "#/pohon"; return; }
    if (location.hash === "#/mulai" && App.Store.state.profile.onboarded) { location.hash = App.Store.state.assessmentDone ? "#/pohon" : "#/tes"; return; }
    if (App.Breath.active() || App.Stretch.active()) return;   // jangan ganggu sesi napas yang sedang jalan
    if (!location.hash.startsWith("#/tes")) App.rerender();
  });
  App.Cloud.init();
  App.Badges.check(true);   // lencana dari progres lama: tandai tanpa notifikasi
  App.Reminder.init();

  // PWA: daftarkan service worker
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    const hadController = !!navigator.serviceWorker.controller;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").then(reg => {
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          nw && nw.addEventListener("statechange", () => {
            if (nw.state === "activated" && hadController) App.toast("Aplikasi diperbarui ✨");
          });
        });
      }).catch(() => {});
    });
  }
})();
