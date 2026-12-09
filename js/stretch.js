/* Kelenturan: pemanasan, pendinginan & rutinitas peregangan terpandu (ikuti timer).
 * Setiap gerakan punya durasi; gerakan "per sisi" otomatis dibagi kiri lalu kanan. */
(function () {
  const S = () => App.Store;
  const X = () => S().state.stretch;

  /* id: [nama, petunjuk singkat, per sisi?] */
  const MOVES = {
    "march":          ["Jalan di tempat", "Lutut tinggi, ayunkan lengan, napas teratur"],
    "jack":           ["Jumping jack", "Mendarat pelan di ujung kaki"],
    "arm-circle":     ["Putar lengan", "Lingkaran besar: maju, lalu mundur"],
    "wrist-circle":   ["Putar pergelangan", "Jari saling mengunci, putar ke dua arah"],
    "wrist-rock":     ["Goyang pergelangan", "Merangkak, telapak rata, goyang maju-mundur pelan"],
    "scap-pushup":    ["Scapula push up", "Posisi plank, lengan lurus: rapatkan lalu dorong tulang belikat"],
    "pushup-easy":    ["Push up ringan", "Setengah tenaga, 5–8 repetisi pelan"],
    "dislocate":      ["Shoulder dislocate", "Pegang handuk/tali lebar, bawa dari depan ke belakang, lengan lurus"],
    "cat-cow":        ["Cat-cow", "Merangkak: lengkungkan lalu bulatkan punggung pelan"],
    "hip-circle":     ["Putar pinggul", "Tangan di pinggang, lingkaran besar ke dua arah"],
    "leg-swing":      ["Ayun kaki", "Pegang dinding, ayun kaki depan-belakang", true],
    "squat-slow":     ["Squat pelan", "Turun 3 detik, naik biasa, tumit menempel"],
    "lunge-twist":    ["Lunge + putar badan", "Lunge ke depan, putar dada ke arah kaki depan", true],
    "inchworm":       ["Inchworm", "Bungkuk, jalan tangan ke depan sampai plank, lalu kembali"],
    "worlds-greatest":["World's greatest stretch", "Lunge, siku turun ke lantai, lalu buka lengan ke atas", true],
    "ankle-rock":     ["Lutut ke dinding", "Dorong lutut melewati jari kaki, tumit tetap menempel", true],
    "calf-raise":     ["Jinjit", "Naik-turun pelan di ujung kaki"],
    "deep-squat":     ["Jongkok dalam", "Tumit menempel, siku dorong lutut ke luar, dada tegak"],
    "downward-dog":   ["Downward dog", "Pinggul tinggi, dorong lantai, tumit turun ke lantai"],
    "child-pose":     ["Child's pose", "Duduk di tumit, lengan lurus ke depan, dahi ke lantai"],
    "cobra":          ["Cobra", "Tengkurap, dorong dada naik, pinggul tetap di lantai"],
    "forward-fold":   ["Membungkuk berdiri", "Lutut boleh sedikit ditekuk, kepala dan leher lemas"],
    "seated-pike":    ["Pike duduk", "Kaki lurus rapat, bungkuk dari pinggul, punggung datar"],
    "hamstring-one":  ["Hamstring satu kaki", "Duduk, satu kaki lurus, raih ujung kaki", true],
    "pike-compress":  ["Angkat kaki (kompresi)", "Duduk pike, tangan di samping lutut, angkat kaki lurus sebentar"],
    "calf-wall":      ["Betis di dinding", "Tangan di dinding, kaki belakang lurus, tumit menempel", true],
    "butterfly":      ["Butterfly", "Telapak kaki bertemu, lutut turun pelan, punggung tegak"],
    "low-lunge":      ["Low lunge", "Lutut belakang di lantai, dorong pinggul ke depan", true],
    "couch":          ["Couch stretch", "Kaki belakang di dinding/sofa, kencangkan bokong", true],
    "pigeon":         ["Pigeon", "Kaki depan ditekuk menyilang, pinggul turun lurus", true],
    "frog":           ["Frog stretch", "Merangkak, lutut dibuka lebar, pinggul mundur pelan"],
    "pancake":        ["Pancake", "Duduk kangkang lebar, bungkuk dari pinggul, punggung datar"],
    "side-split":     ["Kangkang samping", "Berdiri, buka kaki ke samping sampai terasa meregang, tangan di lantai"],
    "wall-shoulder":  ["Bahu di dinding", "Tangan di dinding setinggi pinggul, turunkan dada, lengan lurus"],
    "chest-doorway":  ["Dada di kusen pintu", "Lengan di kusen setinggi bahu, langkah maju pelan", true],
    "cross-arm":      ["Tarik lengan menyilang", "Tarik lengan lurus ke depan dada, bahu tetap turun", true],
    "triceps":        ["Trisep di atas kepala", "Tekuk lengan di belakang kepala, dorong siku pelan", true],
    "thread-needle":  ["Thread the needle", "Merangkak, selipkan satu lengan ke bawah badan, bahu ke lantai", true],
    "bridge-hold":    ["Bridge", "Dorong pinggul dan dada ke atas, lengan lurus kalau bisa"],
    "supine-twist":   ["Putar punggung berbaring", "Berbaring, lutut jatuh ke satu sisi, bahu tetap di lantai", true],
    "neck":           ["Leher samping", "Telinga ke arah bahu, bahu seberang turun", true],
    "deep-breath":    ["Napas dalam", "Berbaring, tarik 4 detik, buang 6 detik"]
  };

  /* langkah: [id gerakan, detik] — 0 = pakai durasi tahan pilihanmu */
  const ROUTINES = {
    pemanasan: { nama: "Pemanasan Umum", ikon: "🔥", jenis: "warm",
      guna: "Sebelum latihan apa pun. Menaikkan suhu badan & membuka sendi.",
      steps: [["march", 45], ["jack", 30], ["arm-circle", 30], ["wrist-circle", 30], ["cat-cow", 30], ["hip-circle", 30], ["leg-swing", 20], ["squat-slow", 40], ["inchworm", 40], ["worlds-greatest", 20]] },
    "pemanasan-atas": { nama: "Pemanasan Tubuh Atas", ikon: "💪", jenis: "warm",
      guna: "Sebelum push, pull, handstand, atau planche.",
      steps: [["arm-circle", 30], ["dislocate", 30], ["wrist-circle", 30], ["wrist-rock", 40], ["cat-cow", 30], ["scap-pushup", 30], ["downward-dog", 30], ["pushup-easy", 40]] },
    "pemanasan-kaki": { nama: "Pemanasan Kaki", ikon: "🦵", jenis: "warm",
      guna: "Sebelum squat, pistol, lompat, atau lari.",
      steps: [["march", 40], ["hip-circle", 30], ["leg-swing", 20], ["ankle-rock", 20], ["squat-slow", 40], ["lunge-twist", 20], ["calf-raise", 30], ["deep-squat", 40]] },
    pendinginan: { nama: "Pendinginan", ikon: "🧊", jenis: "cool",
      guna: "Setelah latihan. Menurunkan detak jantung & melemaskan otot.",
      steps: [["deep-breath", 40], ["forward-fold", 0], ["cross-arm", 0], ["triceps", 0], ["child-pose", 0], ["cobra", 0], ["supine-twist", 0], ["deep-breath", 40]] },
    hamstring: { nama: "Hamstring & Pike", ikon: "📐", jenis: "flex",
      guna: "Untuk L-sit, V-sit, pike press, dan menyentuh ujung kaki.",
      steps: [["forward-fold", 0], ["hamstring-one", 0], ["seated-pike", 0], ["pike-compress", 30], ["downward-dog", 0], ["calf-wall", 0]] },
    pinggul: { nama: "Pinggul & Split", ikon: "🧘", jenis: "flex",
      guna: "Untuk straddle, pancake, split, dan jongkok dalam.",
      steps: [["butterfly", 0], ["low-lunge", 0], ["couch", 0], ["pigeon", 0], ["frog", 0], ["pancake", 0], ["side-split", 0]] },
    bahu: { nama: "Bahu & Dada", ikon: "🤸", jenis: "flex",
      guna: "Untuk handstand, bridge, dan skin the cat.",
      steps: [["dislocate", 40], ["wall-shoulder", 0], ["chest-doorway", 0], ["thread-needle", 0], ["child-pose", 0], ["cobra", 0], ["bridge-hold", 20]] },
    harian: { nama: "Mobilitas Harian", ikon: "🌿", jenis: "flex",
      guna: "Seluruh tubuh. Enak tiap pagi atau sebelum tidur.",
      steps: [["neck", 0], ["cat-cow", 40], ["worlds-greatest", 30], ["deep-squat", 0], ["forward-fold", 0], ["pigeon", 0], ["thread-needle", 0], ["supine-twist", 0], ["deep-breath", 40]] }
  };
  const GROUPS = [
    ["warm", "Pemanasan", "Lakukan sebelum latihan inti."],
    ["cool", "Pendinginan", "Lakukan setelah latihan."],
    ["flex", "Kelenturan", "Tahan peregangan dengan napas pelan, jangan sampai nyeri."]
  ];
  const HOLDS = [20, 30, 45, 60];
  const PREP = 5, SWITCH = 3;   // detik bersiap sebelum gerakan baru / ganti sisi

  /* ---------- susun langkah ---------- */
  function build(id) {
    const r = ROUTINES[id], hold = X().prefs.hold, out = [];
    r.steps.forEach(([mid, sec]) => {
      const m = MOVES[mid], dur = sec || hold;
      if (m[2]) {
        out.push({ mid, side: "Kiri", dur });
        out.push({ mid, side: "Kanan", dur });
      } else out.push({ mid, dur });
    });
    return out;
  }
  const totalSec = id => { const st = build(id); return st.reduce((n, s, i) => n + s.dur + (i === 0 || st[i - 1].mid !== s.mid ? PREP : SWITCH), 0); };
  const mins = sec => Math.max(1, Math.round(sec / 60));
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  /* ---------- suara, getar, layar tetap nyala ---------- */
  let ac = null, wake = null;
  function tone(freq, ms, vol = 0.22) {
    if (!S().state.settings.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(vol, ac.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + ms / 1000);
      o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + ms / 1000 + 0.05);
    } catch (e) { /* abaikan */ }
  }
  const buzz = p => { if (S().state.settings.vibrate && navigator.vibrate) navigator.vibrate(p); };
  async function keepAwake(on) {
    try {
      if (on && "wakeLock" in navigator && !wake) wake = await navigator.wakeLock.request("screen");
      if (!on && wake) { await wake.release(); wake = null; }
    } catch (e) { wake = null; }
  }

  /* ---------- mesin sesi ---------- */
  let sess = null;   // { id, steps, i, phase: "prep"|"move", endAt, left, paused, tick, start, view, lastSec }
  const active = () => !!sess;

  function start(view, id) {
    stop();
    const r = ROUTINES[id];
    view.innerHTML = `
      <div class="br-stage st-stage">
        <div class="br-top small muted" id="stInfo">${r.ikon} ${App.esc(r.nama)}</div>
        <div class="st-ring-w">
          <svg class="st-ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="st-bg"/><circle cx="60" cy="60" r="52" class="st-fg" id="stArc" pathLength="100"/></svg>
          <div class="br-center"><div class="st-phase" id="stPhase">Bersiap</div><div class="br-count" id="stCount">5</div><div class="st-side" id="stSide"></div></div>
        </div>
        <h2 class="st-name" id="stName"></h2>
        <div class="br-sub muted" id="stCue"></div>
        <div class="small muted st-next" id="stNext"></div>
        <div class="bar st-bar"><i id="stBar"></i></div>
        <div class="btn-row" style="margin-top:14px;width:100%;max-width:360px">
          <button class="btn btn-ghost" id="stPause" style="flex:1">Jeda</button>
          <button class="btn btn-ghost" id="stSkip" style="flex:1">Lewati ⏭</button>
        </div>
        <button class="btn btn-ghost" id="stStop" style="margin-top:8px">⏹ Berhenti</button>
      </div>`;
    sess = { id, steps: build(id), i: -1, start: Date.now(), view, paused: false };
    keepAwake(true);
    const $ = s => view.querySelector(s);
    $("#stStop").onclick = () => finish(true);
    $("#stSkip").onclick = () => { if (sess) advance(); };
    $("#stPause").onclick = () => {
      if (!sess) return;
      sess.paused = !sess.paused;
      if (sess.paused) sess.left = sess.endAt - Date.now(); else sess.endAt = Date.now() + sess.left;
      $("#stPause").textContent = sess.paused ? "Lanjut" : "Jeda";
      view.querySelector(".st-stage").classList.toggle("paused", sess.paused);
    };
    advance();
    sess.tick = setInterval(tick, 200);
  }

  /* maju: bersiap → gerakan → bersiap (gerakan berikutnya) … */
  function advance() {
    if (!sess) return;
    if (sess.phase === "prep") { begin("move"); return; }
    sess.i++;
    if (sess.i >= sess.steps.length) return finish(false);
    const s = sess.steps[sess.i], prev = sess.steps[sess.i - 1];
    sess.prepSec = prev && prev.mid === s.mid ? SWITCH : PREP;
    begin("prep");
  }

  function begin(phase) {
    const s = sess.steps[sess.i], m = MOVES[s.mid], v = sess.view, $ = q => v.querySelector(q);
    if (!$("#stName")) return stop();
    sess.phase = phase;
    const dur = phase === "prep" ? sess.prepSec : s.dur;
    sess.dur = dur; sess.endAt = Date.now() + dur * 1000; sess.left = dur * 1000; sess.lastSec = null;
    v.querySelector(".st-stage").classList.toggle("prep", phase === "prep");
    $("#stPhase").textContent = phase === "prep" ? (sess.prepSec === SWITCH ? "Ganti sisi" : "Bersiap") : "Tahan / gerak";
    $("#stName").textContent = m[0];
    $("#stSide").textContent = s.side || "";
    $("#stCue").textContent = m[1];
    const nx = sess.steps[sess.i + 1];
    $("#stNext").textContent = nx ? `${App.t("Berikutnya:")} ${App.t(MOVES[nx.mid][0])}${nx.side ? " (" + App.t(nx.side) + ")" : ""}` : App.t("Gerakan terakhir");
    $("#stInfo").textContent = `${ROUTINES[sess.id].ikon} ${App.t(ROUTINES[sess.id].nama)} · ${sess.i + 1}/${sess.steps.length}`;
    $("#stBar").style.width = (sess.i / sess.steps.length * 100) + "%";
    if (phase === "move") { tone(880, 220); buzz(120); }
    else if (sess.i === 0) tone(1, 10);
  }

  function tick() {
    if (!sess || sess.paused) return;
    const v = sess.view, el = v.querySelector("#stCount");
    if (!el) return stop();
    const left = Math.max(0, sess.endAt - Date.now()), sec = Math.ceil(left / 1000);
    el.textContent = sec;
    const arc = v.querySelector("#stArc");
    if (arc) arc.style.strokeDashoffset = 100 - (1 - left / (sess.dur * 1000)) * 100;
    if (sec !== sess.lastSec) {
      sess.lastSec = sec;
      if (sec > 0 && sec <= 3) { tone(sess.phase === "prep" ? 520 : 660, 110, 0.18); if (sess.phase === "move") buzz(40); }
    }
    if (left <= 0) {
      if (sess.phase === "move" && sess.i === sess.steps.length - 1) return finish(false);
      if (sess.phase === "move") { tone(440, 160, 0.15); }
      advance();
    }
  }

  function stop() {
    if (!sess) return;
    clearInterval(sess.tick);
    sess = null; keepAwake(false);
  }

  function finish(early) {
    if (!sess) return;
    const s = sess, dur = Math.round((Date.now() - s.start) / 1000), done = early ? s.i : s.steps.length;
    stop();
    const r = ROUTINES[s.id];
    if (!early || dur >= 60) {
      X().sessions.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: S().today(), routine: s.id, dur, steps: done });
      X().sessions = X().sessions.slice(-500);
      S().save();
      tone(784, 180); setTimeout(() => tone(988, 180), 200); setTimeout(() => tone(1319, 380), 400); buzz([200, 100, 400]);
      s.view.innerHTML = `<div class="card done-card" style="margin-top:20px">
          <div style="font-size:44px">${early ? "👍" : "🎉"}</div>
          <h3 style="margin:4px 0">${early ? "Sesi dihentikan & dicatat" : "Selesai! 💪"}</h3>
          <p class="muted small" style="margin:0">${r.ikon} ${App.esc(r.nama)} · ${mmss(dur)} menit</p>
          <div class="btn-col">
            ${r.jenis === "warm" ? `<a class="btn btn-primary" href="#/latihan">▶ Lanjut latihan inti</a>` : ""}
            <a class="btn ${r.jenis === "warm" ? "btn-ghost" : "btn-primary"}" href="#/lentur">Kembali</a>
          </div>
        </div>`;
      App.Badges && App.Badges.check();
    } else location.hash = "#/lentur";
  }

  /* ---------- daftar gerakan dalam rutinitas ---------- */
  function preview(id) {
    const r = ROUTINES[id], hold = X().prefs.hold;
    App.sheet.open(`
      <h3 class="sheet-title">${r.ikon} ${App.esc(r.nama)}</h3>
      <p class="small muted" style="margin:0 0 10px">${r.guna} · ± ${mins(totalSec(id))} menit</p>
      <ol class="st-list">${r.steps.map(([mid, sec]) => {
        const m = MOVES[mid];
        return `<li><b>${m[0]}</b> <span class="muted small">· ${sec || hold} dtk${m[2] ? " · per sisi" : ""}</span><br><span class="small muted">${m[1]}</span></li>`;
      }).join("")}</ol>
      <div class="btn-col"><button class="btn btn-primary" data-go>▶ Mulai</button><button class="btn btn-ghost" data-x>Tutup</button></div>`, body => {
      body.querySelector("[data-x]").onclick = () => App.sheet.close();
      body.querySelector("[data-go]").onclick = () => { tone(1, 10); App.sheet.close(); location.hash = "#/lentur/" + id; };
    });
  }

  /* ---------- halaman ---------- */
  function render(view, p) {
    if (p[0] && ROUTINES[p[0]]) return start(view, p[0]);
    stop();
    const ss = X().sessions, pr = X().prefs;
    const total = Math.round(ss.reduce((n, x) => n + x.dur, 0) / 60);
    const days = new Set(ss.map(x => x.date)).size;
    const today = ss.filter(x => x.date === S().today()).length;
    const card = id => {
      const r = ROUTINES[id];
      return `<div class="card br-card">
        <div class="br-card-h"><span class="br-ic">${r.ikon}</span><div style="flex:1;min-width:0"><b>${r.nama}</b><small>± ${mins(totalSec(id))} menit · ${build(id).length} gerakan</small></div></div>
        <p class="small muted" style="margin:8px 0 0">${r.guna}</p>
        <div class="btn-row" style="margin-top:12px">
          <button class="btn btn-primary" data-start="${id}" style="flex:2">▶ Mulai</button>
          <button class="btn btn-ghost" data-prev="${id}" style="flex:1">Lihat</button>
        </div>
      </div>`;
    };
    view.innerHTML = `
      <div class="stats" style="margin-top:14px">
        <div class="stat"><b>${ss.length}</b><small>sesi</small></div>
        <div class="stat"><b>${total}</b><small>menit total</small></div>
        <div class="stat hl"><b>${today}</b><small>hari ini</small></div>
      </div>

      <details class="card tut">
        <summary><b>📖 Kenapa pemanasan, pendinginan & kelenturan?</b></summary>
        <ul>
          <li><b>Pemanasan</b> (5–8 menit) menaikkan suhu otot dan menyiapkan sendi, terutama pergelangan & bahu. Pakai gerakan dinamis, jangan peregangan tahan lama sebelum latihan berat.</li>
          <li><b>Pendinginan</b> menurunkan detak jantung dan membantu badan rileks setelah latihan.</li>
          <li><b>Kelenturan</b> membuka skill seperti L-sit, pike press, straddle, bridge, dan handstand yang lurus. Latih 3–5× seminggu, paling enak saat badan sudah hangat.</li>
          <li>Regang sampai terasa tarikan ringan–sedang, <b>bukan nyeri</b>. Napas pelan dan panjang.</li>
        </ul>
      </details>

      <div class="card" style="margin-top:12px">
        <b class="small">Durasi tahan peregangan</b>
        <div class="br-opts">${HOLDS.map(h => `<button class="fchip ${h === pr.hold ? "active" : ""}" data-hold="${h}">${h} dtk</button>`).join("")}</div>
        <p class="small muted" style="margin:6px 0 0">Untuk pendinginan & kelenturan. Pemanasan memakai durasi tetap.</p>
      </div>

      ${GROUPS.map(([j, t, d]) => `<h3 class="section-title" style="margin-top:20px">${t}</h3>
        <p class="small muted" style="margin:-4px 2px 8px">${d}</p>
        ${Object.keys(ROUTINES).filter(id => ROUTINES[id].jenis === j).map(card).join("")}`).join("")}

      ${ss.length ? `<div class="section"><h3 class="section-title">Riwayat terakhir</h3><div class="card" style="padding-top:4px;padding-bottom:4px">
        ${ss.slice(-6).reverse().map(x => { const r = ROUTINES[x.routine]; return `<div class="log-item"><div class="main"><div class="val">${r ? r.ikon + " " + r.nama : x.routine}</div>
          <div class="small muted">${App.fmtDate(x.date)} · ${mmss(x.dur)}</div></div></div>`; }).join("")}
      </div></div>` : ""}

      <p class="small muted" style="margin:18px 2px 0;text-align:center">${days} hari berlatih kelenturan. Berhenti bila terasa nyeri tajam.</p>`;

    view.querySelectorAll("[data-hold]").forEach(b => b.onclick = () => { pr.hold = Number(b.dataset.hold); S().save(true); render(view, p); });
    view.querySelectorAll("[data-start]").forEach(b => b.onclick = () => { tone(1, 10); location.hash = "#/lentur/" + b.dataset.start; });
    view.querySelectorAll("[data-prev]").forEach(b => b.onclick = () => preview(b.dataset.prev));
  }

  /* pemanasan yang cocok dengan latihan hari ini */
  function warmFor(items) {
    const cats = (items || []).map(i => (S().byId[i.ex] || {}).kategori);
    const legs = cats.filter(c => c === "kaki" || c === "plyo").length;
    const upper = cats.filter(c => c && c !== "kaki" && c !== "plyo" && c !== "mobilitas").length;
    return legs > upper ? "pemanasan-kaki" : upper ? "pemanasan-atas" : "pemanasan";
  }

  App.Stretch = { render, stop, active, ROUTINES, MOVES, warmFor, totalSec };
})();
