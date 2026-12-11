/* Halaman Pengaturan: preferensi, ekspor/impor, reset */
(function () {
  const S = () => App.Store;

  const G_ICON = `<svg viewBox="0 0 48 48" width="22" height="22" style="stroke:none"><path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-4z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-4z"/></svg>`;

  function syncText() {
    const C = App.Cloud;
    if (C.sync === "saving") return "⏳ Menyimpan ke akun…";
    if (C.sync === "error") return "⚠️ Belum tersimpan ke akun (akan dicoba lagi)";
    if (C.sync === "ok") return "✅ Tersimpan di akun · " + new Date(C.lastSync).toLocaleTimeString(App.locale, { hour: "2-digit", minute: "2-digit" });
    return "";
  }

  function accountCard() {
    const C = App.Cloud;
    if (C.status === "disabled") return `<div class="card"><b>Akun online belum aktif</b>
      <p class="muted small" style="margin:6px 0 0">Saat ini datamu hanya tersimpan di HP ini. Untuk login Google dan simpan data online, pemilik situs perlu mengisi <code>data/firebase-config.js</code> (lihat README).</p></div>`;
    if (C.status === "loading") return `<div class="card"><p class="muted" style="margin:0">Memuat layanan akun…</p></div>`;
    if (C.status === "offline") return `<div class="card"><b>Layanan akun tidak terjangkau</b>
      <p class="muted small" style="margin:6px 0 12px">Mungkin sedang offline. Datamu tetap tersimpan di HP dan bisa dipakai seperti biasa.</p>
      <button class="btn" data-acct="retry">Coba lagi</button></div>`;
    if (!C.user) return `<div class="card">
      <b>Simpan progresmu di akun</b>
      <p class="muted small" style="margin:6px 0 14px">Masuk dengan Google agar data tetap ada saat kamu keluar, ganti HP, atau menghapus data browser. Data yang sudah ada di HP ini ikut disimpan.</p>
      <button class="btn g-btn" data-acct="login">${G_ICON} Masuk dengan Google</button></div>`;
    const u = C.user, name = S().state.profile.username;
    return `<div class="card">
      <div class="acct">
        ${u.photo ? `<img class="avatar" src="${App.esc(u.photo)}" alt="" referrerpolicy="no-referrer" width="48" height="48">` : `<div class="avatar ph">${App.esc((u.name || "?")[0])}</div>`}
        <div class="acct-info"><b>${App.esc(name || u.name || "Pengguna")}</b><div class="small muted acct-mail">${App.esc(u.email)}</div></div>
      </div>
      <label class="field"><span>Username (nama tampilan)</span>
        <input class="input" id="unameIn" maxlength="20" autocomplete="off" autocapitalize="off" placeholder="mis. budi_calisthenics" value="${App.esc(name)}">
      </label>
      <p class="small muted" id="unameErr" style="margin:6px 0 0;min-height:18px">3–20 karakter: huruf, angka, atau _</p>
      <button class="btn" data-acct="saveName" style="margin-top:8px">Simpan username</button>
      <p class="small" id="syncStatus" style="margin:14px 0 8px">${syncText()}</p>
      <div class="btn-row">
        <button class="btn" data-acct="sync">Sinkron sekarang</button>
        <button class="btn btn-ghost" data-acct="logout">Keluar</button>
      </div></div>`;
  }

  let viewRef = null;
  App.Cloud.onChange(kind => {
    if (kind !== "sync" || !viewRef || !location.hash.startsWith("#/pengaturan")) return;
    const el = document.getElementById("syncStatus");
    if (el) el.textContent = syncText();
  });

  function profileCard() {
    const P = S().state.profile, N = S().state.nutrition.profile || {};
    const G = { turun: "Turunkan lemak", jaga: "Jaga berat", naik: "Tambah otot" };
    const bits = [N.age ? `${N.age} ${App.t("tahun")}` : "", N.height ? `${N.height} cm` : "", N.weight ? `${N.weight} kg` : "", G[N.goal] ? App.t(G[N.goal]) : ""].filter(Boolean);
    return `<div class="card">
      <b>${App.esc(P.name || App.t("Belum diisi"))}</b>${!App.Cloud.user && P.guest ? ` <span class="pill">👤 ${App.t("Mode tamu")}</span>` : ""}
      ${bits.length ? `<p class="small muted" style="margin:4px 0 0">${bits.join(" · ")}</p>` : ""}
      <a class="btn" href="#/mulai/profil" style="margin-top:12px">✏️ Ubah profil</a></div>`;
  }

  function render(view) {
    viewRef = view;
    const st = S().state.settings;
    const logsCount = Object.values(S().state.logs).reduce((n, a) => n + a.length, 0);
    view.innerHTML = `
      <div class="section">
        <h3 class="section-title">Akun</h3>
        ${accountCard()}
      </div>

      <div class="section">
        <h3 class="section-title">Profil</h3>
        ${profileCard()}
      </div>

      <div class="section">
        <h3 class="section-title">Alat latihan</h3>
        <div class="card">
          <div class="eq-grid">${Object.keys(App.Workout.EQUIP).map(k => `<label class="check"><input type="checkbox" data-eq="${k}" ${st.equip[k] !== false ? "checked" : ""}> ${App.Workout.EQUIP[k]}</label>`).join("")}</div>
          <p class="small muted" style="margin:8px 0 0">Latihan harian hanya memakai gerakan yang alatnya kamu punya.</p>
        </div>
      </div>

      <div class="section">
        <h3 class="section-title">Tampilan</h3>
        <div class="seg three" id="themeSeg" role="radiogroup" aria-label="Tema">
          <button data-theme="dark" class="${st.theme === "dark" ? "active" : ""}">🌙 Gelap</button>
          <button data-theme="light" class="${st.theme === "light" ? "active" : ""}">☀️ Terang</button>
          <button data-theme="auto" class="${st.theme === "auto" ? "active" : ""}">📱 Auto</button>
        </div>
        <p class="small muted" style="margin:8px 2px 0">Otomatis mengikuti pengaturan terang/gelap di HP.</p>
        <div class="card" style="margin-top:12px;padding-top:4px;padding-bottom:4px">
          <div class="set-row">
            <div class="lbl"><b>🌐 Bahasa</b><small>Language</small></div>
            <select class="input" id="langSel" style="width:auto;min-width:150px" data-noi18n>
              <option value="" ${!st.lang ? "selected" : ""}>Auto (HP)</option>
              ${window.AGI18N.LANGS.map(l => `<option value="${l.id}" ${st.lang === l.id ? "selected" : ""}>${l.nama}</option>`).join("")}
            </select>
          </div>
        </div>
      </div>

      <div class="section">
        <h3 class="section-title">Timer</h3>
        <div class="card" style="padding-top:4px;padding-bottom:4px">
          <div class="set-row">
            <div class="lbl"><b>Bunyi</b><small>Peluit mulai/berhenti, ding-dong 10 detik terakhir, bip 3-2-1</small></div>
            <label class="switch"><input type="checkbox" data-set="sound" ${st.sound ? "checked" : ""}><span></span></label>
          </div>
          <div class="set-row">
            <div class="lbl"><b>Getar</b><small>HP bergetar saat mulai, 10 detik terakhir, dan selesai</small></div>
            <label class="switch"><input type="checkbox" data-set="vibrate" ${st.vibrate ? "checked" : ""}><span></span></label>
          </div>
          <div class="set-row">
            <div class="lbl"><b>Istirahat antar set</b><small>Otomatis = sesuai level gerakan (60–180 dtk)</small></div>
            <select class="input" id="restSel" style="width:auto;min-width:110px">
              <option value="0" ${!st.restSec ? "selected" : ""}>✨ Otomatis</option>
              ${[30, 45, 60, 90, 120, 150, 180, 240].map(s => `<option value="${s}" ${s === st.restSec ? "selected" : ""}>${s} detik</option>`).join("")}
            </select>
          </div>
        </div>
      </div>

      <div class="section">
        <h3 class="section-title">Pengingat latihan</h3>
        <div class="card" style="padding-top:4px;padding-bottom:4px">
          <div class="set-row">
            <div class="lbl"><b>Ingatkan saya</b><small>Kalau hari ini belum latihan</small></div>
            <label class="switch"><input type="checkbox" id="remOn" ${st.reminder.on ? "checked" : ""}><span></span></label>
          </div>
          <div class="set-row">
            <div class="lbl"><b>Jam</b><small>Waktu pengingat</small></div>
            <input class="input" type="time" id="remTime" value="${App.esc(st.reminder.time)}" style="width:auto;min-width:120px">
          </div>
        </div>
        <p class="small muted" style="margin:8px 2px 0">${App.Reminder.permissionText()}</p>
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
          <p class="small muted" style="margin:14px 0 8px">Ekspor ke kalender (Google Calendar, dll.)</p>
          <div class="btn-col" style="margin-top:0">
            <button class="btn" data-ics="history">📅 Riwayat latihan (.ics)</button>
            <button class="btn" data-ics="plan">🔁 Rencana mingguan (.ics)</button>
          </div>
          <input type="file" id="importFile" accept="application/json,.json" hidden>
        </div>
      </div>

      <div class="section">
        <h3 class="section-title">Zona bahaya</h3>
        <button class="btn" data-reset style="color:var(--danger);border-color:rgba(255,77,94,.4)">Reset semua progres</button>
      </div>

      <p class="small muted" style="text-align:center;margin-top:28px">
        Antigravitas.id · ${App.Cloud.user ? "data tersimpan di HP ini dan di akun Google-mu." : "data tersimpan di HP ini."}<br>Latihan dengan aman — pemanasan dulu, hentikan jika nyeri.
      </p>`;

    view.querySelector("#remOn").onchange = async e => { await App.Reminder.enable(e.target.checked); render(view); };
    view.querySelector("#remTime").onchange = e => {
      st.reminder.time = e.target.value || "17:00"; S().save(); App.Reminder.persist(); App.Reminder.schedule(); App.toast("Jam pengingat disimpan");
    };

    view.querySelector("#langSel").onchange = e => { st.lang = e.target.value; S().save(); setTimeout(() => location.reload(), 150); };
    view.querySelectorAll("#themeSeg button").forEach(b => b.onclick = () => {
      st.theme = b.dataset.theme; S().save();
      window.AGTheme.apply(st.theme);
      view.querySelectorAll("#themeSeg button").forEach(x => x.classList.toggle("active", x === b));
    });

    view.querySelectorAll("[data-acct]").forEach(b => b.onclick = async () => {
      const C = App.Cloud, act = b.dataset.acct;
      if (act === "login") C.signIn();
      else if (act === "retry") C.init();
      else if (act === "sync") { await C.pull(); App.toast(C.sync === "ok" ? "Tersinkron" : "Gagal sinkron"); }
      else if (act === "logout") { await C.signOut(); }
      else if (act === "saveName") {
        const v = view.querySelector("#unameIn").value.trim();
        const err = view.querySelector("#unameErr");
        if (v && !/^[A-Za-z0-9_]{3,20}$/.test(v)) { err.textContent = "Username harus 3–20 karakter: huruf, angka, atau _"; err.style.color = "var(--danger)"; return; }
        S().state.profile.username = v; S().save();
        err.textContent = "Tersimpan"; err.style.color = "var(--ok)";
        App.toast("Username disimpan");
      }
    });

    view.querySelectorAll("[data-set]").forEach(i => i.onchange = () => {
      st[i.dataset.set] = i.checked; S().save();
      if (i.dataset.set === "vibrate" && i.checked && navigator.vibrate) navigator.vibrate(80);
    });
    view.querySelector("#restSel").onchange = e => { st.restSec = Number(e.target.value); S().save(); App.toast("Tersimpan"); };

    view.querySelectorAll("[data-eq]").forEach(i => i.onchange = () => {
      st.equip[i.dataset.eq] = i.checked;
      const t = S().state.workout.today; if (t && !t.items.some(x => x.done.some(Boolean))) S().state.workout.today = null;
      S().save(); App.toast("Tersimpan");
    });
    view.querySelectorAll("[data-ics]").forEach(b => b.onclick = () => App.Calendar[b.dataset.ics]());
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
      if (!(await App.confirm("Reset semua progres?", "Semua gerakan dikuasai, catatan latihan, dan pengaturan akan dihapus." + (App.Cloud.user ? " Data di akunmu juga ikut terhapus." : "") + " Tidak bisa dibatalkan.", "Lanjut", true))) return;
      if (!(await App.confirm("Benar-benar yakin?", "Sarankan ekspor backup dulu. Hapus semua data sekarang?", "Hapus semua", true))) return;
      S().reset();
      App.toast("Progres direset");
      location.hash = "#/tes";
    };
  }

  App.Settings = { render };
})();
