/* Tantangan bulanan: target yang direset tiap bulan, dihitung dari catatan latihan, napas & kelenturan. */
(function () {
  const S = () => App.Store;
  const monthKey = d => (d || S().today()).slice(0, 7);

  /* total repetisi (set × rep) per kelompok otot di bulan ini */
  function reps(st, mk, groups) {
    let n = 0;
    Object.entries(st.logs).forEach(([id, arr]) => {
      const ex = S().byId[id];
      if (!ex || ex.tipe === "tahan" || !groups.includes(App.Workout.group(ex))) return;
      arr.forEach(l => { if (l.date.slice(0, 7) === mk) n += (l.sets || 1) * (l.value || 0); });
    });
    return n;
  }
  function holdSec(st, mk) {
    let n = 0;
    Object.entries(st.logs).forEach(([id, arr]) => {
      const ex = S().byId[id];
      if (!ex || ex.tipe !== "tahan") return;
      arr.forEach(l => { if (l.date.slice(0, 7) === mk) n += (l.sets || 1) * (l.value || 0); });
    });
    return n;
  }
  const days = (st, mk) => [...S().trainingDays()].filter(d => d.slice(0, 7) === mk).length;

  const LIST = [
    { id: "hari", ikon: "📅", nama: "Rajin Bulan Ini", desc: "Latihan di 12 hari berbeda", target: 12, unit: "hari", value: days },
    { id: "dorong", ikon: "💪", nama: "Seribu Dorongan", desc: "Total 1.000 repetisi dorong (push up, dip, dll.)", target: 1000, unit: "rep", value: (st, mk) => reps(st, mk, ["dorong"]) },
    { id: "tarik", ikon: "🧗", nama: "Tarik Terus", desc: "Total 300 repetisi tarik (pull up, row, dll.)", target: 300, unit: "rep", value: (st, mk) => reps(st, mk, ["tarik"]) },
    { id: "kaki", ikon: "🦵", nama: "Kaki Baja", desc: "Total 800 repetisi kaki", target: 800, unit: "rep", value: (st, mk) => reps(st, mk, ["kaki"]) },
    { id: "tahan", ikon: "⏱️", nama: "Tahan Statis", desc: "Total 15 menit gerakan tahan (plank, L-sit, handstand…)", target: 900, unit: "dtk", value: holdSec },
    { id: "lentur", ikon: "🤸", nama: "Lentur Rutin", desc: "8 sesi pemanasan, pendinginan, atau kelenturan", target: 8, unit: "sesi", value: (st, mk) => ((st.stretch || {}).sessions || []).filter(x => x.date.slice(0, 7) === mk).length },
    { id: "napas", ikon: "🫁", nama: "Napas Teratur", desc: "8 sesi latihan napas", target: 8, unit: "sesi", value: (st, mk) => ((st.breath || {}).sessions || []).filter(x => x.date.slice(0, 7) === mk).length }
  ];

  function status(mk) {
    const st = S().state; mk = mk || monthKey();
    return LIST.map(c => {
      const v = c.value(st, mk);
      const key = mk + ":" + c.id;
      return Object.assign({}, c, { v, done: v >= c.target || !!st.challenges[key], date: st.challenges[key] || null, key });
    });
  }

  /* tandai yang baru selesai + beri ucapan */
  function check(quiet) {
    const st = S().state, fresh = [];
    status().forEach(c => { if (c.v >= c.target && !st.challenges[c.key]) { st.challenges[c.key] = S().today(); fresh.push(c); } });
    if (fresh.length) {
      S().save(true);
      if (!quiet) App.toast(`🏆 ${App.t("Tantangan selesai:")} ${fresh.map(c => App.t(c.nama)).join(", ")}`);
    }
    return fresh;
  }
  const completedTotal = () => Object.keys(S().state.challenges).length;
  const fullMonths = () => {
    const by = {};
    Object.keys(S().state.challenges).forEach(k => { const m = k.split(":")[0]; by[m] = (by[m] || 0) + 1; });
    return Object.values(by).filter(n => n >= LIST.length).length;
  };

  function section() {
    const list = status(), done = list.filter(c => c.done).length;
    const [y, m] = monthKey().split("-").map(Number);
    const label = new Date(y, m - 1, 1).toLocaleDateString(App.locale, { month: "long", year: "numeric" });
    const left = new Date(y, m, 0).getDate() - new Date().getDate();
    const fmtV = c => c.unit === "dtk" ? `${Math.floor(c.v / 60)}/${c.target / 60} ${App.t("menit")}` : `${Math.min(c.v, c.target).toLocaleString(App.locale)}/${c.target.toLocaleString(App.locale)} ${App.t(c.unit)}`;
    return `<div class="section">
      <h3 class="section-title">🏆 Tantangan ${label} · ${done}/${list.length}</h3>
      <p class="small muted" style="margin:-4px 2px 8px">Sisa ${left} hari. Tantangan baru setiap awal bulan.</p>
      <div class="card ch-list">${list.map(c => `<div class="ch-it ${c.done ? "on" : ""}">
        <span class="ch-ic">${c.done ? "✅" : c.ikon}</span>
        <div style="flex:1;min-width:0"><b>${c.nama}</b><small class="muted">${c.desc}</small>
          <div class="bar" style="margin-top:6px"><i style="width:${Math.min(100, (c.v / c.target) * 100)}%"></i></div></div>
        <span class="ch-v small">${fmtV(c)}</span></div>`).join("")}</div>
    </div>`;
  }

  App.Challenges = { status, check, section, completedTotal, fullMonths, LIST };
})();
