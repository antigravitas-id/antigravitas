/* Penyimpanan progres di localStorage + utilitas umum */
(function () {
  const KEY = "antigravitas.v1";
  const DEFAULT = () => ({
    version: 1,
    mastered: {},          // { idGerakan: "YYYY-MM-DD" }
    logs: {},              // { idGerakan: [ {id, date, sets, value, note} ] }
    settings: { restSec: 0, sound: true, vibrate: true, theme: "dark", lang: "", reminder: { on: false, time: "17:00" },
      equip: { palang: true, paralel: true, rings: true, tiang: true } },   // alat latihan yang tersedia
    assessmentDone: false,
    lastCategory: "push",
    profile: { username: "", name: "", onboarded: false, guest: false },
    challenges: {},        // { "YYYY-MM:idTantangan": "YYYY-MM-DD" }
    deletedLogs: [],       // id catatan yang dihapus (agar tidak "hidup lagi" saat sinkron)
    meta: { updatedAt: 0, uid: null },
    workout: {             // latihan harian
      mode: "auto",        // "auto" = rekomendasi, "custom" = susunan sendiri
      prefs: { focus: "seimbang", count: 4, plan: null, override: null },   // plan: 7 fokus Senin–Minggu ("istirahat" = libur)
      custom: [],          // [{ ex, sets, value }]
      today: null,         // rencana hari ini
      completed: []        // tanggal latihan harian yang selesai
    },
    badges: {},            // { idLencana: "YYYY-MM-DD" }
    nutrition: {           // fitur Makan
      profile: null,       // { sex, age, height, weight, activity, goal }
      budget: "hemat",
      days: {},            // { "YYYY-MM-DD": { items: [{id, food, qty, meal}], water } }
      custom: [],          // makanan buatan sendiri
      body: [],            // catatan berat badan [{id, date, weight, waist}]
      deleted: [],         // id item yang dihapus (untuk sinkron)
      menu: null           // saran menu yang sedang tampil
    },
    breath: {              // latihan napas
      safetyOk: false,
      prefs: { box: 6, r478: 4, pulih: 9, powerRounds: 3, powerBreaths: 30 },
      sessions: []         // [{id, date, mode, dur, rounds:[detik tahan]}]
    },
    stretch: {             // pemanasan, pendinginan & kelenturan
      prefs: { hold: 30 },
      sessions: []         // [{id, date, routine, dur, steps}]
    }
  });
  function normalize(o) {
    const s = Object.assign(DEFAULT(), o || {});
    s.settings = Object.assign(DEFAULT().settings, s.settings || {});
    const hadOnb = s.profile && "onboarded" in s.profile;
    s.profile = Object.assign({ username: "", name: "", onboarded: false, guest: false }, s.profile || {});
    if (!hadOnb) s.profile.onboarded = !!s.assessmentDone;   // pengguna lama tidak perlu onboarding
    s.settings.equip = Object.assign({ palang: true, paralel: true, rings: true, tiang: true }, s.settings.equip || {});
    if (!s.challenges || typeof s.challenges !== "object") s.challenges = {};
    s.meta = Object.assign({ updatedAt: 0, uid: null }, s.meta || {});
    if (!Array.isArray(s.deletedLogs)) s.deletedLogs = [];
    s.settings.reminder = Object.assign({ on: false, time: "17:00" }, s.settings.reminder || {});
    const w = DEFAULT().workout;
    s.workout = Object.assign(w, s.workout || {});
    s.workout.prefs = Object.assign(DEFAULT().workout.prefs, s.workout.prefs || {});
    if (!Array.isArray(s.workout.custom)) s.workout.custom = [];
    if (!Array.isArray(s.workout.completed)) s.workout.completed = [];
    if (!s.badges || typeof s.badges !== "object") s.badges = {};
    const D = DEFAULT();
    s.nutrition = Object.assign(D.nutrition, s.nutrition || {});
    if (!s.nutrition.days || typeof s.nutrition.days !== "object") s.nutrition.days = {};
    ["custom", "deleted", "body"].forEach(k => { if (!Array.isArray(s.nutrition[k])) s.nutrition[k] = []; });
    s.breath = Object.assign(D.breath, s.breath || {});
    s.breath.prefs = Object.assign(DEFAULT().breath.prefs, s.breath.prefs || {});
    if (!Array.isArray(s.breath.sessions)) s.breath.sessions = [];
    s.stretch = Object.assign(D.stretch, s.stretch || {});
    s.stretch.prefs = Object.assign(DEFAULT().stretch.prefs, s.stretch.prefs || {});
    if (!Array.isArray(s.stretch.sessions)) s.stretch.sessions = [];
    return s;
  }

  let state;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      state = normalize(parsed);
    } catch (e) {
      state = DEFAULT();
    }
  }
  /* save(true) = simpan diam-diam (perubahan tampilan saja, tidak disinkronkan) */
  function save(silent) {
    if (!silent) state.meta.updatedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { App.toast("Gagal menyimpan: memori penuh"); }
    if (!silent && window.App && App.Cloud) App.Cloud.queue();
    if (!silent && window.App) {
      clearTimeout(save._t);
      save._t = setTimeout(() => { if (App.Badges) App.Badges.check(); if (App.Reminder) App.Reminder.persist(); }, 50);
    }
  }
  load();

  const EX = window.EXERCISES;
  const byId = {};
  EX.forEach(e => { byId[e.id] = e; });
  const children = {};
  EX.forEach(e => e.prasyarat.forEach(p => { (children[p] = children[p] || []).push(e.id); }));

  function today() { return dateKey(new Date()); }
  function dateKey(d) {
    const z = n => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  }

  const Store = {
    get state() { return state; },
    save,
    byId, children, today, dateKey,

    isMastered: id => !!state.mastered[id],
    isUnlocked: id => byId[id] && byId[id].prasyarat.every(p => state.mastered[p]),
    status(id) {
      if (state.mastered[id]) return "mastered";
      return Store.isUnlocked(id) ? "open" : "locked";
    },
    setMastered(id, on) {
      if (on) state.mastered[id] = today(); else delete state.mastered[id];
      save();
    },
    /* Tandai gerakan beserta seluruh prasyaratnya (dipakai tes level) */
    masterWithAncestors(id) {
      const stack = [id];
      while (stack.length) {
        const cur = stack.pop();
        if (!byId[cur]) continue;
        if (!state.mastered[cur]) state.mastered[cur] = today();
        byId[cur].prasyarat.forEach(p => stack.push(p));
      }
    },

    logs: id => state.logs[id] || [],
    addLog(id, entry) {
      entry.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      (state.logs[id] = state.logs[id] || []).push(entry);
      state.logs[id].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
      save();
    },
    deleteLog(id, logId) {
      if (!state.deletedLogs.includes(logId)) state.deletedLogs.push(logId);
      state.deletedLogs = state.deletedLogs.slice(-2000);
      state.logs[id] = (state.logs[id] || []).filter(l => l.id !== logId);
      if (!state.logs[id].length) delete state.logs[id];
      save();
    },
    best(id) {
      const l = Store.logs(id);
      if (!l.length) return null;
      return l.reduce((b, x) => (x.value > b.value || (x.value === b.value && x.sets > b.sets) ? x : b), l[0]);
    },
    trainingDays() {
      const set = new Set();
      Object.values(state.logs).forEach(arr => arr.forEach(l => set.add(l.date)));
      return set;
    },

    exportJSON() {
      return JSON.stringify({ app: "antigravitas.id", exportedAt: new Date().toISOString(), data: state }, null, 2);
    },
    importJSON(text) {
      const obj = JSON.parse(text);
      const data = obj && obj.data ? obj.data : obj;
      if (!data || typeof data !== "object" || !data.mastered || !data.logs) throw new Error("Format file tidak dikenali");
      const uid = state.meta.uid;
      state = normalize(data);
      state.meta = { updatedAt: 0, uid };   // akun tetap milik pengguna yang sedang masuk
      save();
    },
    reset() {
      const uid = state.meta.uid, name = state.profile.username;
      const dead = state.deletedLogs.concat(Object.values(state.logs).flat().map(l => l.id)).slice(-2000);
      state = DEFAULT();
      state.meta.uid = uid; state.profile.username = name;
      state.deletedLogs = uid ? dead : [];
      save();
    },
    /* dipakai sinkronisasi akun */
    replace(s) { state = normalize(s); save(true); },
    clearLocal() { const theme = state.settings.theme; state = DEFAULT(); state.settings.theme = theme; save(true); }
  };

  window.App = window.App || {};
  App.locale = (window.AGI18N && AGI18N.locale) || "id-ID";
  App.t = s => (window.AGI18N ? AGI18N.t(s) : s);
  App.Store = Store;

  /* ---------- utilitas UI ---------- */
  App.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  App.catName = id => (window.CATEGORIES.find(c => c.id === id) || { nama: id }).nama;
  App.unit = ex => (ex.tipe === "tahan" ? "detik" : "repetisi");
  App.fmtDate = key => {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(App.locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  };

  let toastTimer;
  App.toast = msg => {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  };

  /* Bottom sheet sederhana */
  App.sheet = {
    open(html, onMount) {
      const root = document.getElementById("sheet");
      root.querySelector(".sheet-body").innerHTML = html;
      root.hidden = false;
      requestAnimationFrame(() => root.classList.add("open"));
      document.body.classList.add("no-scroll");
      if (onMount) onMount(root.querySelector(".sheet-body"));
    },
    close() {
      const root = document.getElementById("sheet");
      root.classList.remove("open");
      document.body.classList.remove("no-scroll");
      setTimeout(() => { root.hidden = true; root.querySelector(".sheet-body").innerHTML = ""; }, 220);
    }
  };

  /* Dialog konfirmasi (pakai bottom sheet, lebih ramah HP dibanding confirm()) */
  App.confirm = (title, text, okLabel, danger) => new Promise(resolve => {
    App.sheet.open(
      `<h3 class="sheet-title">${App.esc(title)}</h3>
       <p class="muted">${App.esc(text)}</p>
       <div class="btn-col">
         <button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-ok>${App.esc(okLabel || "Ya")}</button>
         <button class="btn btn-ghost" data-cancel>Batal</button>
       </div>`,
      body => {
        body.querySelector("[data-ok]").onclick = () => { App.sheet.close(); resolve(true); };
        body.querySelector("[data-cancel]").onclick = () => { App.sheet.close(); resolve(false); };
      }
    );
  });
})();
