/* Halaman Pengaturan: preferensi, ekspor/impor, reset */
(function () {
  const S = () => App.Store;

  function render(view) {
    const st = S().state.settings;
    const logsCount = Object.values(S().state.logs).reduce((n, a) => n + a.length, 0);
    view.innerHTML = `
      <div class="section">
        <h3 class="section-title">Timer</h3>
        <div class="card" style="padding-top:4px;padding-bottom:4px">
          <div class="set-row">
            <div class="lbl"><b>Bunyi</b><small>Beep saat istirahat selesai</small></div>
            <label class="switch"><input type="checkbox" data-set="sound" ${st.sound ? "checked" : ""}><span></span></label>
          </div>
          <div class="set-row">
            <div class="lbl"><b>Getar</b><small>HP bergetar saat istirahat selesai</small></div>
            <label class="switch"><input type="checkbox" data-set="vibrate" ${st.vibrate ? "checked" : ""}><span></span></label>
          </div>
          <div class="set-row">
            <div class="lbl"><b>Istirahat default</b><small>Detik antar set</small></div>
            <select class="input" id="restSel" style="width:auto;min-width:110px">
              ${[30, 45, 60, 90, 120, 150, 180, 240].map(s => `<option value="${s}" ${s === st.restSec ? "selected" : ""}>${s} detik</option>`).join("")}
            </select>
          </div>
        </div>
      </div>

      <div class="section">
        <h3 class="section-title">Level</h3>
        <a class="btn" href="#/tes">🎯 Ulangi tes level awal</a>
      </div>

      <div class="section">
        <h3 class="section-title">Backup progres</h3>
        <div class="card">
          <p class="muted" style="margin:0 0 12px">${Object.keys(S().state.mastered).length} gerakan dikuasai · ${logsCount} catatan latihan.
          Simpan file backup sebelum ganti HP atau menghapus data browser.</p>
          <div class="btn-col" style="margin-top:0">
            <button class="btn btn-primary" data-export>⬇ Ekspor ke file JSON</button>
            <button class="btn" data-import>⬆ Impor dari file JSON</button>
          </div>
          <input type="file" id="importFile" accept="application/json,.json" hidden>
        </div>
      </div>

      <div class="section">
        <h3 class="section-title">Zona bahaya</h3>
        <button class="btn" data-reset style="color:var(--danger);border-color:rgba(255,77,94,.4)">Reset semua progres</button>
      </div>

      <p class="small muted" style="text-align:center;margin-top:28px">
        Antigravitas.id · semua data tersimpan hanya di HP ini.<br>Latihan dengan aman — pemanasan dulu, hentikan jika nyeri.
      </p>`;

    view.querySelectorAll("[data-set]").forEach(i => i.onchange = () => {
      st[i.dataset.set] = i.checked; S().save();
      if (i.dataset.set === "vibrate" && i.checked && navigator.vibrate) navigator.vibrate(80);
    });
    view.querySelector("#restSel").onchange = e => { st.restSec = Number(e.target.value); S().save(); App.toast("Tersimpan"); };

    view.querySelector("[data-export]").onclick = () => {
      const blob = new Blob([S().exportJSON()], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `antigravitas-backup-${S().today()}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      App.toast("File backup diunduh");
    };

    const fileIn = view.querySelector("#importFile");
    view.querySelector("[data-import]").onclick = () => fileIn.click();
    fileIn.onchange = async () => {
      const f = fileIn.files[0];
      if (!f) return;
      const text = await f.text();
      fileIn.value = "";
      if (!(await App.confirm("Impor progres?", "Progres di HP ini akan diganti dengan isi file backup.", "Ya, impor"))) return;
      try { S().importJSON(text); App.toast("✅ Progres berhasil diimpor"); render(view); }
      catch (e) { App.toast("❌ File tidak valid: " + e.message); }
    };

    view.querySelector("[data-reset]").onclick = async () => {
      if (!(await App.confirm("Reset semua progres?", "Semua gerakan dikuasai, catatan latihan, dan pengaturan akan dihapus. Tidak bisa dibatalkan.", "Lanjut", true))) return;
      if (!(await App.confirm("Benar-benar yakin?", "Sarankan ekspor backup dulu. Hapus semua data sekarang?", "Hapus semua", true))) return;
      S().reset();
      App.toast("Progres direset");
      location.hash = "#/tes";
    };
  }

  App.Settings = { render };
})();
