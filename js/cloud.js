/* Akun Google + sinkronisasi data (Firebase Auth + Firestore).
 * Data tetap disimpan di HP (localStorage) lebih dulu; kalau sudah masuk,
 * salinannya dikirim ke akun sehingga bisa kembali setelah keluar/masuk atau ganti HP. */
(function () {
  const S = () => App.Store;
  const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";

  const C = { status: "loading", user: null, sync: "idle", lastSync: 0, error: "", backend: null };
  const listeners = [];
  const emit = kind => listeners.forEach(f => { try { f(kind); } catch (e) { /* abaikan */ } });
  C.onChange = f => listeners.push(f);
  C.canLogin = () => C.status === "signedout";
  C.displayName = () => {
    if (!C.user) return "";
    const u = S().state.profile.username;
    return u || S().state.profile.name || (C.user.name || "").split(" ")[0] || "Atlet";
  };

  /* ---------- penggabungan data lokal + akun (fungsi murni) ---------- */
  function merge(local, remote, uid) {
    const out = JSON.parse(JSON.stringify(local));
    const r = remote;
    const same = local.meta && local.meta.uid === uid;
    const rT = (r.meta && r.meta.updatedAt) || 0, lT = (local.meta && local.meta.updatedAt) || 0;
    const useRemote = rT > lT;

    // catatan latihan: gabungkan semua, buang yang pernah dihapus di perangkat mana pun
    const dead = new Set([...(local.deletedLogs || []), ...(r.deletedLogs || [])]);
    const logs = {};
    [local.logs, r.logs].forEach(src => Object.entries(src || {}).forEach(([ex, arr]) => arr.forEach(l => {
      if (dead.has(l.id)) return;
      const list = logs[ex] = logs[ex] || [];
      if (!list.some(x => x.id === l.id)) list.push(l);
    })));
    Object.values(logs).forEach(a => a.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)));
    out.logs = logs;
    out.deletedLogs = [...dead].slice(-2000);

    if (same) {
      // akun yang sama: versi terbaru menang
      out.mastered = useRemote ? (r.mastered || {}) : local.mastered;
      out.settings = useRemote ? Object.assign({}, local.settings, r.settings) : local.settings;
      out.profile = Object.assign({}, useRemote ? r.profile : local.profile);
    } else {
      // data tamu / akun baru dipasang: gabungkan, jangan ada yang hilang
      out.mastered = Object.assign({}, r.mastered || {});
      Object.entries(local.mastered || {}).forEach(([id, d]) => {
        if (!out.mastered[id] || d < out.mastered[id]) out.mastered[id] = d;
      });
      out.settings = Object.assign({}, local.settings, r.settings);
      out.profile = Object.assign({}, local.profile, r.profile, { username: (r.profile && r.profile.username) || (local.profile && local.profile.username) || "" });
      out.profile.onboarded = !!((local.profile && local.profile.onboarded) || (r.profile && r.profile.onboarded));
    }
    out.assessmentDone = !!(local.assessmentDone || r.assessmentDone);
    // latihan harian: susunan & preferensi ikut versi terbaru; hari selesai digabung
    const lw = local.workout || {}, rw = r.workout || {};
    const newer = same ? (useRemote ? rw : lw) : (rw.custom ? rw : lw);
    out.workout = Object.assign({}, lw, {
      mode: newer.mode || lw.mode, prefs: newer.prefs || lw.prefs, custom: newer.custom || lw.custom || [],
      today: (lw.today && rw.today && rw.today.date > lw.today.date) || (!lw.today && rw.today) ? rw.today : lw.today,
      completed: [...new Set([...(lw.completed || []), ...(rw.completed || [])])].sort().slice(-400)
    });
    // tantangan bulanan: gabungkan
    out.challenges = Object.assign({}, r.challenges || {}, local.challenges || {});
    // lencana: gabungkan, simpan tanggal paling awal
    out.badges = Object.assign({}, r.badges || {});
    Object.entries(local.badges || {}).forEach(([k, d]) => { if (!out.badges[k] || d < out.badges[k]) out.badges[k] = d; });
    // makan: item digabung (kecuali yang dihapus), air minum ambil terbanyak
    const ln = local.nutrition || {}, rn = r.nutrition || {};
    const ndead = new Set([...(ln.deleted || []), ...(rn.deleted || [])]);
    const days = {};
    [ln.days, rn.days].forEach(src => Object.entries(src || {}).forEach(([k, d]) => {
      const o = days[k] = days[k] || { items: [], water: 0 };
      (d.items || []).forEach(it => { if (!ndead.has(it.id) && !o.items.some(x => x.id === it.id)) o.items.push(it); });
      o.water = Math.max(o.water, d.water || 0);
    }));
    Object.keys(days).sort().slice(0, -400).forEach(k => delete days[k]);
    const custom = (ln.custom || []).slice();
    (rn.custom || []).forEach(f => { if (!custom.some(x => x.id === f.id)) custom.push(f); });
    const nNewer = same ? (useRemote ? rn : ln) : (rn.profile ? rn : ln);
    out.nutrition = Object.assign({}, ln, {
      profile: nNewer.profile || ln.profile || rn.profile || null, budget: nNewer.budget || ln.budget || "hemat",
      days, custom, deleted: [...ndead].slice(-3000), menu: ln.menu || null,
      body: (() => { const b = (ln.body || []).slice(); (rn.body || []).forEach(x => { if (!b.some(y => y.id === x.id)) b.push(x); });
        return b.filter(x => !ndead.has(x.id)).sort((a, b2) => (a.date < b2.date ? -1 : a.date > b2.date ? 1 : 0)).slice(-1000); })()
    });
    // napas: sesi digabung
    const lb = local.breath || {}, rb = r.breath || {};
    const sessions = (lb.sessions || []).slice();
    (rb.sessions || []).forEach(x => { if (!sessions.some(y => y.id === x.id)) sessions.push(x); });
    sessions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    out.breath = Object.assign({}, lb, {
      safetyOk: !!(lb.safetyOk || rb.safetyOk),
      prefs: (same && useRemote ? rb.prefs : lb.prefs) || lb.prefs || rb.prefs,
      sessions: sessions.slice(-500)
    });
    // kelenturan: sesi digabung
    const lx = local.stretch || {}, rx = r.stretch || {};
    const xs = (lx.sessions || []).slice();
    (rx.sessions || []).forEach(x => { if (!xs.some(y => y.id === x.id)) xs.push(x); });
    xs.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    out.stretch = Object.assign({}, lx, { prefs: (same && useRemote ? rx.prefs : lx.prefs) || lx.prefs || rx.prefs, sessions: xs.slice(-500) });
    out.meta = { uid, updatedAt: Math.max(lT, rT) };
    return out;
  }
  C.merge = merge;
  const sig = s => JSON.stringify([s.mastered, s.logs, s.settings, s.profile, s.assessmentDone, s.deletedLogs, s.workout, s.badges, s.nutrition && s.nutrition.days, s.nutrition && s.nutrition.profile, s.nutrition && s.nutrition.body, s.challenges, s.breath && s.breath.sessions, s.stretch && s.stretch.sessions]);

  /* ---------- kirim / ambil ---------- */
  let timer = null, pushing = false, again = false;
  function doc() {
    const st = S().state;
    return { payload: JSON.stringify(st), updatedAt: st.meta.updatedAt, username: st.profile.username || "" };
  }
  C.queue = function () {
    if (C.status !== "signedin") return;
    C.sync = "saving"; emit("sync");
    clearTimeout(timer);
    timer = setTimeout(C.push, 1500);
  };
  C.push = async function () {
    if (C.status !== "signedin" || !C.backend) return false;
    clearTimeout(timer);
    if (pushing) { again = true; return false; }
    pushing = true;
    let ok = false;
    try {
      S().state.meta.uid = C.user.uid;
      await C.backend.save(C.user.uid, doc());
      C.sync = "ok"; C.lastSync = Date.now(); C.error = ""; ok = true;
    } catch (e) {
      C.sync = "error"; C.error = e && e.message ? e.message : String(e);
    }
    pushing = false;
    emit("sync");
    if (again) { again = false; C.push(); }
    return ok;
  };
  C.pull = async function () {
    if (C.status !== "signedin" || !C.backend) return;
    C.sync = "saving"; emit("sync");
    try {
      const uid = C.user.uid;
      const remote = await C.backend.load(uid);
      const local = S().state;
      const before = sig(local);
      let merged;
      if (remote && remote.payload) merged = merge(local, JSON.parse(remote.payload), uid);
      else { merged = JSON.parse(JSON.stringify(local)); merged.meta.uid = uid; }
      S().replace(merged);
      const changed = sig(S().state) !== before;
      const remoteSig = remote && remote.payload ? sig(JSON.parse(remote.payload)) : null;
      if (sig(S().state) !== remoteSig) { S().state.meta.updatedAt = Date.now(); await C.push(); }
      else { C.sync = "ok"; C.lastSync = Date.now(); emit("sync"); }
      if (changed) emit("data");
    } catch (e) {
      C.sync = "error"; C.error = e && e.message ? e.message : String(e); emit("sync");
    }
  };

  /* ---------- masuk / keluar ---------- */
  C.signIn = async function () {
    if (!C.backend) return;
    try { await C.backend.signIn(); }
    catch (e) {
      const code = (e && e.code) || "";
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
      App.toast(code === "auth/unauthorized-domain" ? "Domain situs belum didaftarkan di Firebase" : "Gagal masuk: " + (e.message || code));
    }
  };
  C.signOut = async function () {
    if (!C.backend || !C.user) return;
    clearTimeout(timer);
    const ok = await C.push();
    if (!ok && !(await App.confirm("Data belum tersimpan ke akun", "Koneksi bermasalah. Kalau keluar sekarang, perubahan terakhir di HP ini akan hilang. Tetap keluar?", "Tetap keluar", true))) return;
    await C.backend.signOut();
    S().clearLocal();
    App.toast("Berhasil keluar. Datamu aman di akun.");
    emit("data");
  };

  function onAuth(u) {
    C.user = u;
    if (!u) { C.status = "signedout"; C.sync = "idle"; emit("auth"); return; }
    C.status = "signedin"; emit("auth");
    // akun lain masuk di HP yang sama: pastikan data lokal milik akun sebelumnya tidak terbawa
    const st = S().state;
    if (st.meta.uid && st.meta.uid !== u.uid) S().clearLocal();
    C.pull().then(() => {
      if (!sessionStorage.getItem("welcomed:" + u.uid)) { sessionStorage.setItem("welcomed:" + u.uid, "1"); App.toast("Halo, " + C.displayName() + "! Data tersinkron ✅"); }
    });
  }

  C.useBackend = function (b) {
    C.backend = b;
    C.status = "loading"; emit("auth");
    b.onAuth(onAuth);
  };

  /* ---------- Firebase (dimuat dari CDN hanya jika dikonfigurasi) ---------- */
  async function firebaseBackend(cfg) {
    const [A, Au, F] = await Promise.all([
      import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js"), import(SDK + "firebase-firestore.js")
    ]);
    const app = A.initializeApp(cfg), auth = Au.getAuth(app), db = F.getFirestore(app);
    const provider = new Au.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    return {
      onAuth: cb => Au.onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, name: u.displayName || "", email: u.email || "", photo: u.photoURL || "" } : null)),
      async signIn() {
        try { await Au.signInWithPopup(auth, provider); }
        catch (e) {
          if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") await Au.signInWithRedirect(auth, provider);
          else throw e;
        }
      },
      signOut: () => Au.signOut(auth),
      async load(uid) { const s = await F.getDoc(F.doc(db, "users", uid)); return s.exists() ? s.data() : null; },
      save: (uid, d) => F.setDoc(F.doc(db, "users", uid), d)
    };
  }

  C.init = async function () {
    const cfg = window.FIREBASE_CONFIG;
    if (!cfg || !cfg.apiKey || !cfg.projectId) { C.status = "disabled"; emit("auth"); return; }
    if (C.backend) return;
    C.status = "loading"; emit("auth");
    try { C.useBackend(await firebaseBackend(cfg)); }
    catch (e) { C.status = "offline"; C.error = String(e && e.message || e); emit("auth"); }
  };

  window.addEventListener("online", () => {
    if (C.status === "offline") C.init();
    else if (C.status === "signedin" && C.sync === "error") C.push();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && C.status === "signedin" && C.sync === "saving") C.push();
  });

  App.Cloud = C;
})();
