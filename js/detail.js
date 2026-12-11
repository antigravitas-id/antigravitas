/* Halaman Detail Gerakan */
(function () {
  const S = () => App.Store;
  const STATUS_TXT = { locked: "Terkunci", open: "Terbuka", mastered: "Dikuasai" };

  function videoHTML(ex) {
    const id = (ex.youtubeId || "").trim();
    if (!id) {
      return `<div class="video"><div class="video-empty">
        <svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M10 9.5l5 2.5-5 2.5z"/></svg>
        <b>Video belum ditambahkan</b>
        <span class="small">Isi <code>youtubeId</code> di data/exercises.js</span>
      </div></div>`;
    }
    const safe = encodeURIComponent(id);
    // Lazy load: hanya thumbnail dulu, iframe dimuat saat diketuk
    return `<div class="video" id="video" data-yt="${safe}">
      <img src="https://i.ytimg.com/vi/${safe}/hqdefault.jpg" alt="Thumbnail video ${App.esc(ex.nama)}" loading="lazy">
      <button class="play" aria-label="Putar video"><span><svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg></span></button>
    </div>`;
  }

  function chip(id) {
    const e = S().byId[id];
    if (!e) return `<span class="chip">${App.esc(id)} (tidak ada)</span>`;
    return `<a class="chip ${S().status(id)}" href="#/gerakan/${id}"><span class="dot"></span>${App.esc(e.nama)}</a>`;
  }

  function render(view, params) {
    const ex = S().byId[params[0]];
    if (!ex) {
      view.innerHTML = `<div class="empty">Gerakan tidak ditemukan.<br><br><a class="btn" href="#/pohon">Kembali ke Pohon</a></div>`;
      return;
    }
    App.setTitle(ex.nama);
    const status = S().status(ex.id);
    const next = S().children[ex.id] || [];
    const isHold = ex.tipe === "tahan";

    view.classList.add("has-action-bar");
    view.innerHTML = `
      ${videoHTML(ex)}
      <div class="detail-head">
        <div class="pills">
          <span class="pill ${status}">${STATUS_TXT[status]}</span>
          <span class="pill">Level ${ex.level}</span>
          <span class="pill">${App.esc(App.catName(ex.kategori))}</span>
          <span class="pill">${isHold ? "Tahan" : "Repetisi"}</span>
          ${App.Workout.needs(ex).map(k => `<span class="pill ${App.Workout.hasEquip(ex) ? "" : "warn"}">🧰 ${App.Workout.EQUIP[k]}</span>`).join("")}
        </div>
        <h2>${App.esc(ex.nama)}</h2>
        <p class="muted" style="margin:0">${App.esc(ex.deskripsi)}</p>
      </div>

      <div class="target">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/></svg>
        <div><small>Target lulus</small><b>${App.esc(ex.target)}</b></div>
      </div>

      ${status === "locked" ? `<p class="small muted" style="margin:10px 2px 0">🔒 Kuasai dulu semua prasyarat di bawah untuk membuka gerakan ini. Kamu tetap boleh membaca dan mencoba.</p>` : ""}

      <div class="section">
        <h3 class="section-title">Timer cepat</h3>
        <div class="quick-timer">
          <button class="btn" data-rest>⏱ Istirahat ${App.Timer.restFor(ex)}s</button>
          <button class="btn" data-stopwatch>${isHold ? `⏲ Tahan ${App.Timer.workRec(ex).sec}s` : "⏲ Stopwatch"}</button>
        </div>
      </div>

      <div class="section">
        <h3 class="section-title">Poin teknik</h3>
        <div class="card"><ul class="list good">${ex.teknik.map(t => `<li>${App.esc(t)}</li>`).join("")}</ul></div>
      </div>

      <div class="section">
        <h3 class="section-title">Kesalahan umum</h3>
        <div class="card"><ul class="list bad">${ex.kesalahan.map(t => `<li>${App.esc(t)}</li>`).join("")}</ul></div>
      </div>

      <div class="section">
        <h3 class="section-title">Prasyarat</h3>
        ${ex.prasyarat.length ? `<div class="chips">${ex.prasyarat.map(chip).join("")}</div>` : `<p class="muted" style="margin:0">Tidak ada — langsung bisa dilatih.</p>`}
      </div>

      ${next.length ? `<div class="section">
        <h3 class="section-title">Membuka gerakan</h3>
        <div class="chips">${next.map(chip).join("")}</div>
      </div>` : ""}

      <div class="section" id="history"></div>

      <div class="action-bar">
        <div class="btn-row">
          <button class="btn btn-primary" data-log>＋ Catat Latihan</button>
          ${status === "mastered"
            ? `<button class="btn btn-outline-ok" data-master>✓ Dikuasai</button>`
            : `<button class="btn btn-ok" data-master>Tandai Dikuasai</button>`}
        </div>
      </div>`;

    const v = view.querySelector("#video");
    if (v) {
      v.querySelector(".play").onclick = () => {
        const id = v.dataset.yt;
        v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1"
          title="Video tutorial" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowfullscreen loading="lazy"></iframe>`;
      };
    }

    view.querySelector("[data-log]").onclick = () => App.Log.openForm(ex, () => App.Log.renderHistory(view.querySelector("#history"), ex));
    view.querySelector("[data-master]").onclick = async () => {
      if (S().isMastered(ex.id)) {
        if (await App.confirm("Batalkan status dikuasai?", `${ex.nama} akan kembali ke status terbuka. Gerakan lanjutannya bisa terkunci lagi.`, "Ya, batalkan")) {
          S().setMastered(ex.id, false);
          App.toast("Status dikuasai dibatalkan");
          App.rerender();
        }
        return;
      }
      if (status === "locked" && !(await App.confirm("Prasyarat belum dikuasai", "Kamu yakin sudah menguasai gerakan ini? Prasyaratnya belum ditandai.", "Tetap tandai"))) return;
      S().setMastered(ex.id, true);
      const unlocked = next.filter(id => S().isUnlocked(id) && !S().isMastered(id)).map(id => S().byId[id].nama);
      App.toast(unlocked.length ? `🎉 ${App.t("Dikuasai! Terbuka:")} ${unlocked.join(", ")}` : "🎉 Gerakan dikuasai!");
      if (navigator.vibrate && S().state.settings.vibrate) navigator.vibrate(60);
      App.rerender();
    };
    view.querySelector("[data-rest]").onclick = () => { App.Timer.startRest(App.Timer.restFor(ex), "Istirahat"); App.Timer.openPanel("rest"); };
    view.querySelector("[data-stopwatch]").onclick = () => {
      if (isHold) { App.Timer.startWork(App.Timer.workRec(ex).sec, "Tahan " + ex.nama); App.Timer.openPanel("work"); }
      else App.Timer.openStopwatch();
    };

    App.Log.renderHistory(view.querySelector("#history"), ex);
  }

  App.Detail = { render };
})();
