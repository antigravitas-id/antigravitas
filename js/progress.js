/* Halaman Progres: statistik, streak, kalender */
(function () {
  const S = () => App.Store;
  let calOffset = 0; // 0 = bulan ini, -1 = bulan lalu, dst.

  function streaks(days) {
    const has = k => days.has(k);
    const d = new Date();
    // streak saat ini: dihitung dari hari ini, atau kemarin kalau hari ini belum latihan
    if (!has(S().dateKey(d))) d.setDate(d.getDate() - 1);
    let current = 0;
    while (has(S().dateKey(d))) { current++; d.setDate(d.getDate() - 1); }

    const sorted = [...days].sort();
    let longest = 0, run = 0, prev = null;
    sorted.forEach(k => {
      const [y, m, dd] = k.split("-").map(Number);
      const cur = new Date(y, m - 1, dd);
      if (prev && Math.round((cur - prev) / 86400000) === 1) run++; else run = 1;
      longest = Math.max(longest, run);
      prev = cur;
    });
    return { current, longest };
  }

  function calendar(days) {
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth() + calOffset, 1);
    const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const startDow = (first.getDay() + 6) % 7; // Senin = 0
    const todayKey = S().today();
    let count = 0;
    let cells = (App.locale === "id-ID" ? ["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"] : [0, 1, 2, 3, 4, 5, 6].map(i => new Date(2024, 0, 1 + i).toLocaleDateString(App.locale, { weekday: "short" }))).map(d => `<div class="dow">${d}</div>`).join("");
    for (let i = 0; i < startDow; i++) cells += `<div></div>`;
    for (let d = 1; d <= daysInMonth; d++) {
      const k = S().dateKey(new Date(first.getFullYear(), first.getMonth(), d));
      const on = days.has(k);
      if (on) count++;
      cells += `<div class="d ${on ? "on" : ""} ${k === todayKey ? "today" : ""}">${d}</div>`;
    }
    const label = first.toLocaleDateString(App.locale, { month: "long", year: "numeric" });
    return { html: cells, label, count };
  }

  let exSel = null, exMode = "best";
  function render(view) {
    const days = S().trainingDays();
    const st = streaks(days);
    const mastered = Object.keys(S().state.mastered).filter(id => S().byId[id]).length;
    const cal = calendar(days);

    const bars = window.CATEGORIES.map(c => {
      const list = window.EXERCISES.filter(e => e.kategori === c.id);
      const done = list.filter(e => S().isMastered(e.id)).length;
      return `<a class="bar-row" href="#/pohon/${c.id}">
        <span class="nm">${c.ikon} ${App.esc(c.nama)}</span>
        <span class="bar"><i style="width:${list.length ? (done / list.length) * 100 : 0}%"></i></span>
        <span class="n">${done}/${list.length}</span></a>`;
    }).join("");

    // gerakan terbuka yang siap dilatih (rekomendasi)
    const badges = App.Badges.status().sort((a, b) => (b.earned - a.earned) || (b.value / b.target - a.value / a.target));
    const ready = window.EXERCISES.filter(e => S().status(e.id) === "open").sort((a, b) => a.level - b.level).slice(0, 6);
    const logged = window.EXERCISES.filter(e => S().logs(e.id).length).sort((a, b) => S().logs(b.id).length - S().logs(a.id).length);
    if (!logged.some(e => e.id === exSel)) exSel = logged.length ? logged[0].id : null;

    view.innerHTML = `
      <div class="stats">
        <div class="stat hl"><b>${st.current}</b><small>🔥 streak hari</small></div>
        <div class="stat"><b>${st.longest}</b><small>streak terlama</small></div>
        <div class="stat"><b>${days.size}</b><small>hari latihan</small></div>
      </div>

      <div class="section">
        <div class="card">
          <div class="cal-head">
            <button class="icon-btn" data-cal="-1" aria-label="Bulan sebelumnya"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
            <div style="text-align:center"><b>${cal.label}</b><div class="small muted">${cal.count} hari latihan</div></div>
            <button class="icon-btn" data-cal="1" aria-label="Bulan berikutnya" ${calOffset >= 0 ? "disabled style='opacity:.3'" : ""}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
          </div>
          <div class="cal">${cal.html}</div>
        </div>
      </div>

      <div class="section"><div class="card" id="weekChart"></div></div>

      ${App.Challenges.section()}

      ${logged.length ? `<div class="section">
        <h3 class="section-title">📈 Grafik per gerakan</h3>
        <div class="card">
          <select class="input" id="exSel">${logged.map(e => `<option value="${e.id}" ${e.id === exSel ? "selected" : ""}>${App.esc(e.nama)} (${S().logs(e.id).length})</option>`).join("")}</select>
          <div class="seg" style="margin-top:8px"><button data-em="best" class="${exMode === "best" ? "active" : ""}">Terbaik per hari</button><button data-em="vol" class="${exMode === "vol" ? "active" : ""}">Volume (set × nilai)</button></div>
          <div id="exProg" style="margin-top:8px"></div>
        </div></div>` : ""}

      ${App.Photos.section()}

      <div class="section">
        <h3 class="section-title">Lencana · ${badges.filter(b => b.earned).length}/${badges.length}</h3>
        <div class="badges">${badges.map((b, i) => `<button class="badge-c ${b.earned ? "on" : ""}" data-b="${i}">
            <span class="b-ic">${b.ikon}</span><span class="b-nm">${App.esc(b.nama)}</span>
            ${b.earned ? "" : `<span class="b-bar"><i style="width:${(b.value / b.target) * 100}%"></i></span>`}
          </button>`).join("")}</div>
      </div>

      <div class="section"><button class="btn btn-primary" data-share>📤 Bagikan progres sebagai gambar</button></div>

      <div class="section">
        <h3 class="section-title">Dikuasai per kategori · ${mastered} total</h3>
        <div class="card" style="padding-top:8px;padding-bottom:8px">${bars}</div>
      </div>

      <div class="section">
        <h3 class="section-title">Siap dilatih sekarang</h3>
        ${ready.length ? `<div class="chips">${ready.map(e => `<a class="chip open" href="#/gerakan/${e.id}"><span class="dot"></span>${App.esc(e.nama)} · Lv${e.level}</a>`).join("")}</div>`
          : `<p class="muted">Semua gerakan terbuka sudah dikuasai. Luar biasa!</p>`}
      </div>`;

    // hari latihan per minggu (8 minggu terakhir, Senin–Minggu)
    const weeks = [];
    const mon = new Date(); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
    for (let w = 7; w >= 0; w--) {
      const start = new Date(mon); start.setDate(start.getDate() - w * 7);
      let n = 0;
      for (let d = 0; d < 7; d++) { const x = new Date(start); x.setDate(x.getDate() + d); if (days.has(S().dateKey(x))) n++; }
      weeks.push({ label: start.toLocaleDateString(App.locale, { day: "numeric", month: "short" }), value: n });
    }
    App.Charts.bars(view.querySelector("#weekChart"), weeks, {
      title: "Hari latihan per minggu",
      fmt: d => `Minggu mulai ${d.label}: <b>${d.value}</b> hari latihan`
    });
    view.querySelectorAll("[data-b]").forEach(btn => btn.onclick = () => {
      const b = badges[Number(btn.dataset.b)];
      App.toast(`${b.ikon} ${App.t(b.nama)}: ${App.t(b.desc)}` + (b.earned ? (b.date ? ` · ${App.t("didapat")} ${App.fmtDate(b.date)}` : "") : ` · ${b.value}/${b.target}`));
    });
    view.querySelector("[data-share]").onclick = () => App.Share.open();
    App.Photos.wire(view);
    const drawEx = () => {
      const el = view.querySelector("#exProg"); if (!el || !exSel) return;
      const ex = S().byId[exSel], unit = ex.tipe === "tahan" ? App.t("detik") : App.t("repetisi");
      const byDay = {};
      S().logs(exSel).forEach(l => { const o = byDay[l.date] = byDay[l.date] || { best: 0, vol: 0 }; o.best = Math.max(o.best, l.value); o.vol += l.sets * l.value; });
      const data = Object.keys(byDay).sort().slice(-30).map(d => {
        const [y, m, dd] = d.split("-").map(Number);
        return { label: new Date(y, m - 1, dd).toLocaleDateString(App.locale, { day: "numeric", month: "short" }), value: byDay[d][exMode], date: d };
      });
      if (data.length < 2) { el.innerHTML = `<p class="small muted" style="margin:6px 0 0">Catat minimal 2 hari latihan untuk melihat grafik.</p>`; return; }
      const first = data[0].value, last = data[data.length - 1].value, pct = first ? Math.round((last - first) / first * 100) : 0;
      App.Charts.line(el, data, { title: exMode === "best" ? `${App.t("Terbaik per hari")} (${unit})` : `${App.t("Volume")} (${unit})`, fmt: d => `${App.fmtDate(d.date)} · <b>${d.value}</b> ${unit}` });
      el.insertAdjacentHTML("beforeend", `<p class="small ${pct >= 0 ? "" : "muted"}" style="margin:6px 0 0">${pct >= 0 ? "📈" : "📉"} ${pct >= 0 ? "+" : ""}${pct}% ${App.t("sejak catatan pertama")}</p>`);
    };
    const es = view.querySelector("#exSel");
    if (es) es.onchange = () => { exSel = es.value; drawEx(); };
    view.querySelectorAll("[data-em]").forEach(b => b.onclick = () => { exMode = b.dataset.em; view.querySelectorAll("[data-em]").forEach(x => x.classList.toggle("active", x === b)); drawEx(); });
    drawEx();

    view.querySelectorAll("[data-cal]").forEach(b => b.onclick = () => {
      const n = calOffset + Number(b.dataset.cal);
      if (n <= 0) { calOffset = n; render(view); }
    });
  }

  App.Progress = { render };
})();
