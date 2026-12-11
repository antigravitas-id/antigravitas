/* Catatan berat badan & lingkar pinggang (di halaman Makan).
 * Berat terbaru otomatis dipakai di profil Makan sehingga target kalori & protein ikut menyesuaikan. */
(function () {
  const S = () => App.Store;
  const N = () => S().state.nutrition;
  const r1 = n => Math.round(n * 10) / 10;
  const fmt1 = n => r1(n).toLocaleString(App.locale);

  /* simpan berat hari ini (satu catatan per hari) */
  function record(weight, waist, silent) {
    weight = Number(weight); if (!weight || weight < 25 || weight > 300) return false;
    const date = S().today();
    let e = N().body.find(x => x.date === date);
    if (!e) { e = { id: "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), date }; N().body.push(e); }
    e.weight = r1(weight);
    if (waist) e.waist = r1(Number(waist));
    N().body.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    let adjusted = false;
    if (N().profile && N().profile.weight !== e.weight) { N().profile.weight = e.weight; N().menu = null; adjusted = true; }
    if (!silent) { S().save(); App.toast(adjusted ? "✓ Berat dicatat · target kalori disesuaikan" : "✓ Berat dicatat"); }
    return true;
  }

  function card() {
    const b = N().body;
    if (!b.length) return `<div class="card body-card">
        <b>⚖️ Berat badan</b>
        <p class="small muted" style="margin:4px 0 10px">Catat berat secara rutin (misalnya tiap minggu). Target kalori dan protein ikut menyesuaikan.</p>
        <button class="btn" data-body-add>＋ Catat berat</button></div>`;
    const last = b[b.length - 1], first = b[0];
    const diff = r1(last.weight - first.weight);
    const goal = (N().profile || {}).goal;
    const good = goal === "turun" ? diff < 0 : goal === "naik" ? diff > 0 : Math.abs(diff) <= 1;
    const waist = [...b].reverse().find(x => x.waist);
    return `<div class="card body-card">
        <div class="body-h"><b>⚖️ Berat badan</b><span class="small muted">${App.fmtDate(last.date)}</span></div>
        <div class="best" style="margin-top:8px">
          <div><b>${fmt1(last.weight)}</b><small>kg sekarang</small></div>
          <div><b class="${b.length > 1 ? (good ? "up" : "down") : ""}">${b.length > 1 ? (diff > 0 ? "+" : "") + fmt1(diff) : "–"}</b><small>kg sejak awal</small></div>
          <div><b>${waist ? fmt1(waist.waist) : "–"}</b><small>cm pinggang</small></div>
        </div>
        ${b.length >= 2 ? `<div id="bodyChart" style="margin-top:10px"></div>` : ""}
        <div class="btn-row" style="margin-top:10px"><button class="btn" data-body-add>＋ Catat berat</button>${b.length ? `<button class="btn btn-ghost" data-body-list style="flex:0 0 auto;width:auto">Riwayat</button>` : ""}</div>
      </div>`;
  }

  function wire(view, rerender) {
    const add = view.querySelector("[data-body-add]");
    if (add) add.onclick = () => openForm(rerender);
    const ls = view.querySelector("[data-body-list]");
    if (ls) ls.onclick = () => openList(rerender);
    const ch = view.querySelector("#bodyChart");
    if (ch) {
      const data = N().body.slice(-30).map(x => {
        const [y, m, d] = x.date.split("-").map(Number);
        return { label: new Date(y, m - 1, d).toLocaleDateString(App.locale, { day: "numeric", month: "short" }), value: x.weight, date: x.date };
      });
      App.Charts.line(ch, data, { title: "Berat badan (kg)", fmt: d => `${App.fmtDate(d.date)} · <b>${fmt1(d.value)} kg</b>` });
    }
  }

  function openForm(done) {
    const b = N().body, last = b[b.length - 1] || {};
    const w0 = last.weight || (N().profile || {}).weight || "";
    App.sheet.open(`
      <h3 class="sheet-title">⚖️ Catat berat badan</h3>
      <form id="bf">
        <div class="two-col">
          <label class="field"><span>Berat (kg)</span><input class="input" name="w" type="number" inputmode="decimal" step="0.1" min="25" max="300" required value="${w0}"></label>
          <label class="field"><span>Lingkar pinggang (cm)</span><input class="input" name="waist" type="number" inputmode="decimal" step="0.5" min="40" max="200" placeholder="boleh kosong" value="${last.waist || ""}"></label>
        </div>
        <p class="small muted" style="margin:0">Timbang di waktu yang sama (misalnya pagi setelah bangun) supaya hasilnya bisa dibandingkan.</p>
        <div class="btn-col"><button class="btn btn-primary" type="submit">Simpan</button></div>
      </form>`, body => {
      body.querySelector("#bf").onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(e.target), n = k => Number(String(fd.get(k) || "").replace(",", "."));
        if (record(n("w"), n("waist"))) { App.sheet.close(); done && done(); App.Badges && App.Badges.check(); }
      };
    });
  }

  function openList(done) {
    const b = N().body.slice().reverse();
    App.sheet.open(`
      <h3 class="sheet-title">Riwayat berat badan</h3>
      <div class="card" style="padding-top:4px;padding-bottom:4px">${b.map(x => `<div class="log-item"><div class="main">
        <div class="val">${fmt1(x.weight)} kg${x.waist ? ` · ${fmt1(x.waist)} cm` : ""}</div><div class="small muted">${App.fmtDate(x.date)}</div></div>
        <button class="del" data-bdel="${x.id}" aria-label="Hapus catatan">✕</button></div>`).join("")}</div>`, body => {
      body.querySelectorAll("[data-bdel]").forEach(btn => btn.onclick = () => {
        N().body = N().body.filter(x => x.id !== btn.dataset.bdel);
        N().deleted.push(btn.dataset.bdel);
        S().save(); App.sheet.close(); done && done();
      });
    });
  }

  App.Body = { record, card, wire };
})();
