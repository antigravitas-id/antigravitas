/* Penyimpanan progres di localStorage + utilitas umum */
(function () {
  const KEY = "antigravitas.v1";
  const DEFAULT = () => ({
    version: 1,
    mastered: {},          // { idGerakan: "YYYY-MM-DD" }
    logs: {},              // { idGerakan: [ {id, date, sets, value, note} ] }
    settings: { restSec: 90, sound: true, vibrate: true },
    assessmentDone: false,
    lastCategory: "push"
  });

  let state;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      state = Object.assign(DEFAULT(), parsed || {});
      state.settings = Object.assign(DEFAULT().settings, state.settings || {});
    } catch (e) {
      state = DEFAULT();
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { App.toast("Gagal menyimpan: memori penuh"); }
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
      state = Object.assign(DEFAULT(), data);
      state.settings = Object.assign(DEFAULT().settings, data.settings || {});
      save();
    },
    reset() { state = DEFAULT(); save(); }
  };

  window.App = window.App || {};
  App.Store = Store;

  /* ---------- utilitas UI ---------- */
  App.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  App.catName = id => (window.CATEGORIES.find(c => c.id === id) || { nama: id }).nama;
  App.unit = ex => (ex.tipe === "tahan" ? "detik" : "repetisi");
  App.fmtDate = key => {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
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
