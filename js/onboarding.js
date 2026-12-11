/* Awal masuk: pilih akun Google atau mode tamu, lalu isi data diri (nama, umur, tinggi, berat,
 * tujuan, hari latihan, alat). Dipakai juga untuk mengubah profil dari Atur (#/mulai/profil). */
(function () {
  const S = () => App.Store;
  let chosen = false;   // sudah lewat layar pilih akun/tamu

  const G_ICON = `<svg viewBox="0 0 48 48" width="22" height="22" style="stroke:none"><path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-4z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-4z"/></svg>`;

  function welcome(view) {
    const C = App.Cloud;
    const note = C.status === "disabled" ? "Login Google belum aktif di situs ini. Pakai mode tamu dulu: datamu tersimpan di HP dan nanti bisa dipindah ke akun saat login sudah aktif."
      : C.status === "offline" ? "Layanan akun tidak terjangkau (mungkin offline). Pakai mode tamu dulu."
      : C.status === "loading" ? "Memuat layanan akun…" : "";
    view.innerHTML = `
      <div class="onb">
        <img src="icons/icon.svg" alt="" width="88" height="88" class="onb-logo">
        <h2 class="onb-title">Selamat datang di Antigravitas.id!</h2>
        <p class="muted" style="margin:0 0 20px">Pohon skill calisthenics: dari push up pertama sampai planche. Gratis, bisa offline.</p>

        <div class="card" style="text-align:start">
          <b>Simpan progres di akun Google</b>
          <p class="small muted" style="margin:4px 0 12px">Data tetap aman saat ganti HP atau menghapus data browser.</p>
          <button class="btn g-btn" data-login ${C.status === "signedout" ? "" : "disabled"}>${G_ICON} Masuk dengan Google</button>
          ${note ? `<p class="small muted" style="margin:8px 0 0">${note}</p>` : ""}
        </div>

        <button class="btn btn-primary big-btn" data-guest style="margin-top:14px">👤 Lanjut sebagai tamu</button>
        <p class="small muted" style="margin:6px 0 0">Mode tamu: semua data disimpan di HP ini saja.</p>
      </div>`;
    view.querySelector("[data-login]").onclick = () => App.Cloud.signIn();
    view.querySelector("[data-guest]").onclick = () => { chosen = true; S().state.profile.guest = true; render(view, []); };
  }

  function form(view, edit) {
    const st = S().state, P = st.profile, N = st.nutrition.profile || {};
    const C = App.Cloud;
    const name = P.name || (C.user && (C.user.name || "").split(" ")[0]) || "";
    const sex = N.sex || "l", goal = N.goal || "jaga", eq = st.settings.equip;
    const plan = st.workout.prefs.plan;
    let days = plan ? plan.filter(f => f !== "istirahat").length : 3;
    const EQ = App.Workout.EQUIP;
    view.innerHTML = `
      ${edit ? "" : `<div class="q-progress"><i style="width:15%"></i></div>`}
      <h2 class="q-title" style="margin-top:14px">${edit ? "Profil kamu" : "Kenalan dulu, yuk"}</h2>
      <p class="muted small" style="margin:0 0 6px">${edit ? "Dipakai untuk target makan, rencana latihan, dan sapaan." : "Data ini dipakai untuk target makan, rencana latihan mingguan, dan memilih gerakan yang cocok. Semua tersimpan di HP-mu."}</p>
      ${C.user ? `<p class="small" style="margin:0 0 6px">✅ ${App.t("Masuk sebagai")} <b>${App.esc(C.user.email || C.user.name || "")}</b></p>` : (P.guest ? `<p class="small muted" style="margin:0 0 6px">👤 Mode tamu</p>` : "")}
      <form id="onbForm" autocomplete="off">
        <label class="field"><span>Nama panggilan</span><input class="input" name="name" maxlength="30" required value="${App.esc(name)}" placeholder="Contoh: Budi"></label>
        <div class="two-col">
          <label class="field"><span>Umur</span><input class="input" name="age" type="number" inputmode="numeric" min="10" max="90" required value="${N.age || ""}"></label>
          <div class="field"><span>Jenis kelamin</span>
            <div class="seg" style="margin-top:0"><button type="button" data-sex="l" class="${sex === "l" ? "active" : ""}">Laki-laki</button><button type="button" data-sex="p" class="${sex === "p" ? "active" : ""}">Perempuan</button></div></div>
        </div>
        <div class="two-col">
          <label class="field"><span>Tinggi (cm)</span><input class="input" name="height" type="number" inputmode="numeric" min="120" max="230" required value="${N.height || ""}"></label>
          <label class="field"><span>Berat (kg)</span><input class="input" name="weight" type="number" inputmode="decimal" step="0.1" min="30" max="250" required value="${N.weight || ""}"></label>
        </div>
        <div class="field"><span>Tujuan</span>
          <div class="seg three" style="margin-top:4px">
            <button type="button" data-goal="turun" class="${goal === "turun" ? "active" : ""}">Turunkan lemak</button>
            <button type="button" data-goal="jaga" class="${goal === "jaga" ? "active" : ""}">Jaga berat</button>
            <button type="button" data-goal="naik" class="${goal === "naik" ? "active" : ""}">Tambah otot</button>
          </div></div>
        ${edit ? "" : `<div class="field"><span>Mau latihan berapa hari seminggu?</span>
          <div class="br-opts" style="margin-top:4px">${[2, 3, 4, 5, 6].map(n => `<button type="button" class="fchip ${n === days ? "active" : ""}" data-days="${n}">${n} hari</button>`).join("")}</div></div>`}
        <div class="field"><span>Alat yang kamu punya</span>
          <div class="eq-grid">${Object.keys(EQ).map(k => `<label class="check"><input type="checkbox" name="eq" value="${k}" ${eq[k] !== false ? "checked" : ""}> ${EQ[k]}</label>`).join("")}</div>
          <small class="muted">Tanpa alat pun bisa: push up, squat, core, dan handstand.</small></div>
        <button class="btn btn-primary big-btn" type="submit">${edit ? "Simpan profil" : "Lanjut ke tes level →"}</button>
      </form>`;
    let sx = sex, gl = goal;
    view.querySelectorAll("[data-sex]").forEach(b => b.onclick = () => { sx = b.dataset.sex; view.querySelectorAll("[data-sex]").forEach(x => x.classList.toggle("active", x === b)); });
    view.querySelectorAll("[data-goal]").forEach(b => b.onclick = () => { gl = b.dataset.goal; view.querySelectorAll("[data-goal]").forEach(x => x.classList.toggle("active", x === b)); });
    view.querySelectorAll("[data-days]").forEach(b => b.onclick = () => { days = Number(b.dataset.days); view.querySelectorAll("[data-days]").forEach(x => x.classList.toggle("active", x === b)); });
    view.querySelector("#onbForm").onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const num = k => Number(String(fd.get(k)).replace(",", "."));
      P.name = String(fd.get("name")).trim().slice(0, 30);
      const np = st.nutrition.profile = Object.assign({ activity: 3 }, st.nutrition.profile || {}, { sex: sx, age: num("age"), height: num("height"), weight: num("weight"), goal: gl });
      st.nutrition.menu = null;
      const eqOn = new Set(fd.getAll("eq"));
      Object.keys(EQ).forEach(k => { st.settings.equip[k] = eqOn.has(k); });
      if (App.Body) App.Body.record(np.weight, null, true);
      if (!edit) {
        st.workout.prefs.plan = App.Workout.PLAN_TPL[days].slice();
        st.workout.prefs.override = null;
        st.workout.today = null;
      }
      P.onboarded = true;
      S().save();
      if (edit) { App.toast("Profil disimpan"); location.hash = "#/pengaturan"; }
      else location.hash = st.assessmentDone ? "#/pohon" : "#/tes";
    };
  }

  function render(view, p) {
    const edit = p[0] === "profil";
    if (edit || chosen || App.Cloud.user) return form(view, edit);
    welcome(view);
  }

  App.Onboarding = { render, reset: () => { chosen = false; } };
})();
