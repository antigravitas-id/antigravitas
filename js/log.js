/* Catat Latihan + riwayat + rekor terbaik */
(function () {
  const S = () => App.Store;
  const TRASH = `<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>`;

  function openForm(ex, onSaved) {
    const isHold = ex.tipe === "tahan";
    const last = S().logs(ex.id)[0];
    const sets = last ? last.sets : 3;
    const value = last ? last.value : (isHold ? 20 : 8);

    App.sheet.open(`
      <h3 class="sheet-title">Catat Latihan</h3>
      <p class="muted" style="margin:0">${App.esc(ex.nama)} · target ${App.esc(ex.target)}</p>
      <form id="logForm" autocomplete="off">
        <label class="field"><span>Jumlah set</span>
          <div class="stepper" data-step="1">
            <button type="button" data-d="-1" aria-label="Kurangi">−</button>
            <input class="input" name="sets" type="number" inputmode="numeric" min="1" max="99" value="${sets}" required>
            <button type="button" data-d="1" aria-label="Tambah">+</button>
          </div>
        </label>
        <label class="field"><span>${isHold ? "Detik per set (terbaik)" : "Repetisi per set (terbaik)"}</span>
          <div class="stepper" data-step="${isHold ? 5 : 1}">
            <button type="button" data-d="-1" aria-label="Kurangi">−</button>
            <input class="input" name="value" type="number" inputmode="numeric" min="1" max="9999" value="${value}" required>
            <button type="button" data-d="1" aria-label="Tambah">+</button>
          </div>
        </label>
        <label class="field"><span>Tanggal</span>
          <input class="input" name="date" type="date" value="${S().today()}" max="${S().today()}" required>
        </label>
        <label class="field"><span>Catatan (opsional)</span>
          <textarea class="input" name="note" maxlength="300" placeholder="Contoh: set terakhir berat, pakai karet bantu"></textarea>
        </label>
        <div class="btn-col">
          <button class="btn btn-primary" type="submit">Simpan</button>
          <button class="btn btn-ghost" type="button" data-cancel>Batal</button>
        </div>
      </form>`, body => {
      const form = body.querySelector("#logForm");
      body.querySelectorAll(".stepper").forEach(st => {
        const step = Number(st.dataset.step);
        const input = st.querySelector("input");
        st.querySelectorAll("button").forEach(b => {
          b.onclick = () => {
            const v = Math.max(1, (parseInt(input.value, 10) || 0) + Number(b.dataset.d) * step);
            input.value = v;
          };
        });
      });
      body.querySelector("[data-cancel]").onclick = () => App.sheet.close();
      form.onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(form);
        const entry = {
          date: fd.get("date") || S().today(),
          sets: Math.max(1, parseInt(fd.get("sets"), 10) || 1),
          value: Math.max(1, parseInt(fd.get("value"), 10) || 1),
          note: String(fd.get("note") || "").trim()
        };
        const prevBest = S().best(ex.id);
        S().addLog(ex.id, entry);
        App.sheet.close();
        const isRecord = !prevBest || entry.value > prevBest.value;
        App.toast(isRecord ? "🏆 Rekor baru! Latihan tersimpan" : "Latihan tersimpan");
        if (onSaved) onSaved();
      };
    });
  }

  function renderHistory(el, ex) {
    const logs = S().logs(ex.id);
    const unit = ex.tipe === "tahan" ? "dtk" : "rep";
    if (!logs.length) {
      el.innerHTML = `<h3 class="section-title">Riwayat latihan</h3>
        <div class="card empty">Belum ada catatan. Tekan <b>＋ Catat Latihan</b> setelah berlatih.</div>`;
      return;
    }
    const best = S().best(ex.id);
    const totalSets = logs.reduce((s, l) => s + l.sets, 0);
    el.innerHTML = `
      <h3 class="section-title">Rekor terbaik</h3>
      <div class="best">
        <div><b>${best.value}</b><small>${unit} / set</small></div>
        <div><b>${logs.length}</b><small>sesi</small></div>
        <div><b>${totalSets}</b><small>total set</small></div>
      </div>
      ${logs.length >= 2 ? `<div class="card" id="exChart" style="margin-top:12px"></div>` : ""}
      <h3 class="section-title" style="margin-top:20px">Riwayat latihan</h3>
      <div class="card" style="padding-top:4px;padding-bottom:4px">
        ${logs.map(l => `
          <div class="log-item">
            <div class="main">
              <div class="val">${l.sets} set × ${l.value} ${unit}${l.id === best.id ? '<span class="tag-best">REKOR</span>' : ""}</div>
              <div class="small muted">${App.fmtDate(l.date)}</div>
              ${l.note ? `<div class="note">${App.esc(l.note)}</div>` : ""}
            </div>
            <button class="del" data-del="${l.id}" aria-label="Hapus catatan">${TRASH}</button>
          </div>`).join("")}
      </div>`;
    const chartEl = el.querySelector("#exChart");
    if (chartEl) {
      const fullUnit = ex.tipe === "tahan" ? "detik" : "repetisi";
      const data = logs.slice(0, 20).reverse().map(l => {
        const [y, m, d] = l.date.split("-").map(Number);
        return { label: new Date(y, m - 1, d).toLocaleDateString(App.locale, { day: "numeric", month: "short" }), value: l.value, sets: l.sets, date: l.date };
      });
      App.Charts.line(chartEl, data, {
        title: `Perkembangan ${fullUnit} per set`,
        fmt: d => `${App.fmtDate(d.date)} · <b>${d.sets} × ${d.value}</b> ${fullUnit}`
      });
    }
    el.querySelectorAll("[data-del]").forEach(b => {
      b.onclick = async () => {
        if (await App.confirm("Hapus catatan ini?", "Catatan latihan akan dihapus permanen.", "Hapus", true)) {
          S().deleteLog(ex.id, b.dataset.del);
          renderHistory(el, ex);
        }
      };
    });
  }

  App.Log = { openForm, renderHistory };
})();
