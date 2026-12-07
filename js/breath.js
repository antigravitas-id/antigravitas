/* Latihan napas: tutorial inhale/exhale, box breathing, 4-7-8, napas pemulihan,
 * dan Napas Power (gaya metode Wim Hof: napas dalam berulang + menahan napas). */
(function () {
  const S = () => App.Store;
  const B = () => S().state.breath;

  const MODES = {
    box: {
      nama: "Box Breathing", ikon: "⬜", pola: "tarik 4 · tahan 4 · buang 4 · tahan 4",
      guna: "Menenangkan & fokus, pas sebelum mencoba skill sulit.",
      phases: [["in", 4], ["hold", 4], ["out", 4], ["hold2", 4]], key: "box", opts: [4, 6, 10], optLabel: n => `${n} putaran`
    },
    "478": {
      nama: "Napas 4-7-8", ikon: "🌙", pola: "tarik 4 · tahan 7 · buang 8",
      guna: "Rileks, menurunkan tegang, enak sebelum tidur.",
      phases: [["in", 4], ["hold", 7], ["out", 8]], key: "r478", opts: [4, 6, 8], optLabel: n => `${n} putaran`
    },
    pulih: {
      nama: "Napas Pemulihan", ikon: "🫁", pola: "tarik 4 · buang 6 (buang lebih panjang)",
      guna: "Menurunkan detak jantung di antara set atau setelah latihan.",
      phases: [["in", 4], ["out", 6]], key: "pulih", opts: [6, 9, 18], optLabel: n => `${Math.round(n * 10 / 60 * 10) / 10} menit`.replace(".", ",")
    },
    power: {
      nama: "Napas Power", ikon: "⚡", pola: "30 napas dalam → buang & tahan → tarik & tahan 15 dtk",
      guna: "Gaya metode Wim Hof. Memberi energi & melatih tahan napas.", key: "powerRounds", opts: [1, 3, 4], optLabel: n => `${n} ronde`
    }
  };
  const LABEL = { in: "Tarik napas", hold: "Tahan", out: "Buang napas", hold2: "Tahan (paru kosong)" };
  const SUB = { in: "pelan lewat hidung, perut mengembang", hold: "rileks, bahu turun", out: "pelan lewat mulut / hidung", hold2: "tetap rileks" };

  /* ---------- suara & getar ---------- */
  let ac = null, wake = null;
  function tone(freq, ms) {
    if (!S().state.settings.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.25, ac.currentTime + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + ms / 1000);
      o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + ms / 1000 + 0.05);
    } catch (e) { /* abaikan */ }
  }
  const buzz = p => { if (S().state.settings.vibrate && navigator.vibrate) navigator.vibrate(p); };
  const CUE = { in: () => { tone(523, 260); buzz(40); }, out: () => { tone(392, 260); buzz(40); }, hold: () => { tone(659, 160); buzz([30, 60, 30]); }, hold2: () => { tone(659, 160); buzz([30, 60, 30]); } };
  async function keepAwake(on) {
    try {
      if (on && "wakeLock" in navigator && !wake) wake = await navigator.wakeLock.request("screen");
      if (!on && wake) { await wake.release(); wake = null; }
    } catch (e) { wake = null; }
  }

  /* ---------- mesin sesi ---------- */
  let sess = null;   // { mode, steps, i, t0, timer, raf, rounds, start, el }
  const active = () => !!sess;

  function stepsFor(mode) {
    const pr = B().prefs;
    if (mode === "power") {
      const out = [];
      for (let r = 1; r <= pr.powerRounds; r++) {
        for (let b = 1; b <= pr.powerBreaths; b++) {
          out.push({ kind: "in", dur: 1700, round: r, breath: b, quiet: b > 1 });
          out.push({ kind: "out", dur: 1300, round: r, breath: b, quiet: true });
        }
        out.push({ kind: "retain", round: r });
        out.push({ kind: "in", dur: 2500, round: r, label: "Tarik napas penuh", sub: "isi paru-paru sampai penuh" });
        out.push({ kind: "hold", dur: 15000, round: r, label: "Tahan 15 detik", sub: "dada penuh, rileks" });
        out.push({ kind: "out", dur: 3000, round: r, label: "Lepaskan", sub: r < pr.powerRounds ? "ronde berikutnya segera dimulai" : "selesai sebentar lagi" });
      }
      return out;
    }
    const m = MODES[mode];
    const n = pr[m.key];
    const out = [];
    for (let c = 1; c <= n; c++) m.phases.forEach(([k, s]) => out.push({ kind: k, dur: s * 1000, cycle: c, cycles: n }));
    return out;
  }

  function start(view, mode) {
    stop();
    const m = MODES[mode];
    view.innerHTML = `
      <div class="br-stage">
        <div class="br-top small muted" id="brInfo">${m.ikon} ${App.esc(m.nama)}</div>
        <div class="br-orb-w"><div class="br-orb" id="brOrb"></div>
          <div class="br-center"><div class="br-label" id="brLabel">Bersiap…</div><div class="br-count" id="brCount">3</div></div></div>
        <div class="br-sub muted" id="brSub">Duduk atau berbaring dengan nyaman</div>
        <button class="btn btn-primary br-act" id="brAct" hidden>Tarik napas sekarang</button>
        <div class="br-rounds" id="brRounds"></div>
        <button class="btn btn-ghost" id="brStop" style="margin-top:12px">⏹ Berhenti</button>
      </div>`;
    sess = { mode, steps: stepsFor(mode), i: -1, rounds: [], start: Date.now(), view };
    keepAwake(true);
    const $ = id => view.querySelector(id);
    $("#brStop").onclick = () => finish(true);
    $("#brAct").onclick = () => { if (sess && sess.steps[sess.i] && sess.steps[sess.i].kind === "retain") endRetain(); };
    $("#brOrb").onclick = () => { if (sess && sess.steps[sess.i] && sess.steps[sess.i].kind === "retain") endRetain(); };
    // hitung mundur 3 detik
    let c = 3;
    sess.timer = setInterval(() => {
      c--;
      if (!sess) return;
      if (c > 0) { $("#brCount").textContent = c; tone(440, 90); }
      else { clearInterval(sess.timer); next(); }
    }, 1000);
    loop();
  }

  function next() {
    if (!sess) return;
    sess.i++;
    if (sess.i >= sess.steps.length) return finish(false);
    const s = sess.steps[sess.i], v = sess.view, $ = id => v.querySelector(id);
    if (!$("#brOrb")) return stop();
    sess.t0 = performance.now();
    const orb = $("#brOrb");
    const scale = s.kind === "in" ? 1 : s.kind === "out" ? 0.55 : s.kind === "retain" ? 0.62 : null;
    if (scale !== null) { orb.style.transitionDuration = (s.dur || 1200) + "ms"; orb.style.transform = `scale(${scale})`; }
    orb.className = "br-orb " + s.kind;
    $("#brLabel").textContent = s.kind === "retain" ? "Buang & tahan" : (s.label || LABEL[s.kind]);
    $("#brSub").textContent = s.kind === "retain" ? "Buang napas santai lalu tahan selama nyaman. Ketuk tombol saat perlu bernapas." : (s.sub || (sess.mode === "power" ? (s.kind === "in" ? "dalam, lewat hidung atau mulut" : "lepaskan saja, jangan dipaksa") : SUB[s.kind]));
    $("#brAct").hidden = s.kind !== "retain";
    const info = sess.mode === "power" ? `⚡ Ronde ${s.round} dari ${B().prefs.powerRounds}` : `${MODES[sess.mode].ikon} Putaran ${s.cycle} dari ${s.cycles}`;
    $("#brInfo").textContent = info;
    if (s.kind === "retain") { tone(330, 400); buzz([80, 80, 80]); }
    else if (!s.quiet) (CUE[s.kind] || (() => {}))();
    clearTimeout(sess.timer);
    if (s.dur) sess.timer = setTimeout(next, s.dur);
  }

  function endRetain() {
    const secs = Math.round((performance.now() - sess.t0) / 1000);
    sess.rounds.push(secs);
    const r = sess.view.querySelector("#brRounds");
    if (r) r.innerHTML = sess.rounds.map((x, i) => `<span>R${i + 1}: <b>${mmss(x)}</b></span>`).join("");
    next();
  }

  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  function loop() {
    if (!sess) return;
    const s = sess.steps[sess.i], el = sess.view.querySelector("#brCount");
    if (s && el) {
      const t = performance.now() - sess.t0;
      if (s.kind === "retain") el.textContent = mmss(Math.floor(t / 1000));
      else if (sess.mode === "power" && s.breath) el.textContent = s.breath;
      else el.textContent = Math.max(1, Math.ceil((s.dur - t) / 1000));
    }
    sess.raf = requestAnimationFrame(loop);
  }

  function stop() {
    if (!sess) return;
    clearTimeout(sess.timer); clearInterval(sess.timer); cancelAnimationFrame(sess.raf);
    sess = null; keepAwake(false);
  }

  function finish(early) {
    if (!sess) return;
    const s = sess, dur = Math.round((Date.now() - s.start) / 1000);
    stop();
    const meaningful = s.mode === "power" ? s.rounds.length > 0 : dur >= 30;
    if (meaningful) {
      const prevBest = bestRetention();
      B().sessions.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: S().today(), mode: s.mode, dur, rounds: s.rounds });
      B().sessions = B().sessions.slice(-500);
      S().save();
      const best = Math.max(0, ...s.rounds);
      s.view.innerHTML = `<div class="card done-card" style="margin-top:20px">
          <div style="font-size:44px">${early ? "👍" : "🎉"}</div>
          <h3 style="margin:4px 0">${early ? "Sesi dihentikan & dicatat" : "Sesi napas selesai!"}</h3>
          <p class="muted small" style="margin:0">${MODES[s.mode].nama} · ${mmss(dur)} menit</p>
          ${s.rounds.length ? `<div class="br-rounds" style="justify-content:center;margin-top:12px">${s.rounds.map((x, i) => `<span>R${i + 1}: <b>${mmss(x)}</b></span>`).join("")}</div>
            ${best > prevBest ? `<p style="margin:10px 0 0;color:var(--accent-text);font-weight:800">🏆 Rekor tahan napas baru: ${mmss(best)}</p>` : ""}` : ""}
          <a class="btn btn-primary" href="#/napas" style="margin-top:16px">Kembali</a>
        </div>`;
    } else {
      location.hash = "#/napas";
    }
  }

  function bestRetention() {
    return Math.max(0, ...B().sessions.filter(x => x.mode === "power").flatMap(x => x.rounds || []));
  }

  /* ---------- peringatan keamanan ---------- */
  function safety(onOk) {
    App.sheet.open(`
      <h3 class="sheet-title">⚠️ Baca dulu sebelum Napas Power</h3>
      <ul class="warn-list">
        <li>Lakukan sambil <b>duduk atau berbaring</b> di tempat aman.</li>
        <li><b>JANGAN</b> di dalam air, di kamar mandi, saat mengemudi, atau sambil berdiri: kamu bisa pingsan tanpa sadar.</li>
        <li>Kesemutan & sedikit pusing itu normal. <b>Berhenti</b> kalau pusing berat, nyeri dada, atau tidak nyaman.</li>
        <li>Jangan dipaksa menahan napas. Tarik napas kapan pun kamu perlu.</li>
        <li>Hindari kalau sedang hamil, punya epilepsi, penyakit jantung, darah tinggi, atau gangguan pernapasan. Tanyakan dokter dulu.</li>
        <li>Jangan langsung latihan berat sesudahnya; istirahat 1–2 menit.</li>
      </ul>
      <label class="check"><input type="checkbox" id="sfOk"> Saya sudah membaca dan akan berlatih di tempat aman</label>
      <div class="btn-col"><button class="btn btn-primary" id="sfGo" disabled>Mulai</button><button class="btn btn-ghost" data-x>Batal</button></div>`, body => {
      const go = body.querySelector("#sfGo");
      body.querySelector("#sfOk").onchange = e => { go.disabled = !e.target.checked; };
      body.querySelector("[data-x]").onclick = () => App.sheet.close();
      go.onclick = () => { B().safetyOk = true; S().save(); App.sheet.close(); onOk(); };
    });
  }

  /* ---------- halaman ---------- */
  function render(view, p) {
    if (p[0] && MODES[p[0]]) {
      if (p[0] === "power" && !B().safetyOk) { location.replace("#/napas"); return; }
      return start(view, p[0]);
    }
    stop();
    const ss = B().sessions;
    const mins = Math.round(ss.reduce((n, x) => n + x.dur, 0) / 60);
    const best = bestRetention();
    const pr = B().prefs;
    const card = id => {
      const m = MODES[id];
      const cur = pr[m.key];
      return `<div class="card br-card">
        <div class="br-card-h"><span class="br-ic">${m.ikon}</span><div style="flex:1;min-width:0"><b>${m.nama}</b><small>${m.pola}</small></div></div>
        <p class="small muted" style="margin:8px 0 0">${m.guna}</p>
        ${id === "power" ? `<p class="small warn-line">⚠️ Duduk/berbaring. Jangan di air, kamar mandi, atau saat mengemudi.</p>` : ""}
        <div class="br-opts">${m.opts.map(o => `<button class="fchip ${o === cur ? "active" : ""}" data-opt="${id}:${o}">${m.optLabel(o)}</button>`).join("")}
          ${id === "power" ? `<button class="fchip" data-breaths>${pr.powerBreaths} napas ▾</button>` : ""}</div>
        <button class="btn btn-primary" data-start="${id}" style="margin-top:12px">▶ Mulai</button>
      </div>`;
    };
    view.innerHTML = `
      <div class="stats" style="margin-top:14px">
        <div class="stat"><b>${ss.length}</b><small>sesi napas</small></div>
        <div class="stat"><b>${mins}</b><small>menit total</small></div>
        <div class="stat hl"><b>${best ? mmss(best) : "–"}</b><small>rekor tahan</small></div>
      </div>

      <details class="card tut" ${ss.length ? "" : "open"}>
        <summary><b>📖 Tutorial: inhale & exhale yang benar</b></summary>
        <h4>1. Napas perut (diafragma)</h4>
        <ol>
          <li>Duduk tegak atau berbaring. Satu tangan di dada, satu di perut.</li>
          <li><b>Inhale</b> pelan lewat hidung: yang naik <b>perut</b>, dada hampir diam.</li>
          <li><b>Exhale</b> pelan lewat mulut/hidung, perut kembali turun. Buang napas sedikit lebih lama dari tarik napas.</li>
          <li>Ulangi 5–10 kali. Bahu tetap turun dan rileks.</li>
        </ol>
        <h4>2. Napas saat latihan calisthenics</h4>
        <ul>
          <li><b>Exhale saat fase berat</b> (naik pull-up, dorong push-up, berdiri dari squat).</li>
          <li><b>Inhale saat fase ringan</b> (turun pelan).</li>
          <li>Untuk tahan statis (plank, L-sit, lever): napas pendek dan teratur sambil perut tetap kencang, <b>jangan menahan napas</b> lama.</li>
          <li>Di antara set: pakai <b>Napas Pemulihan</b> supaya detak jantung cepat turun.</li>
        </ul>
        <h4>3. Napas Power (gaya Wim Hof)</h4>
        <ol>
          <li>Tarik napas dalam & penuh, lalu lepaskan begitu saja (tidak dipaksa). Ulangi 30×.</li>
          <li>Setelah napas terakhir, buang napas santai lalu <b>tahan dengan paru-paru kosong</b> selama nyaman.</li>
          <li>Saat perlu bernapas: tarik napas penuh, <b>tahan 15 detik</b>, lepaskan. Itu 1 ronde.</li>
          <li>Ulangi 3 ronde. Waktu tahan napasmu dicatat sebagai rekor.</li>
        </ol>
      </details>

      <h3 class="section-title" style="margin-top:20px">Pilih latihan napas</h3>
      ${["box", "pulih", "478", "power"].map(card).join("")}

      ${ss.filter(x => x.mode === "power").length >= 2 ? `<div class="section"><div class="card" id="retChart"></div></div>` : ""}

      ${ss.length ? `<div class="section"><h3 class="section-title">Riwayat terakhir</h3><div class="card" style="padding-top:4px;padding-bottom:4px">
        ${ss.slice(-6).reverse().map(x => `<div class="log-item"><div class="main"><div class="val">${MODES[x.mode] ? MODES[x.mode].ikon + " " + MODES[x.mode].nama : x.mode}</div>
          <div class="small muted">${App.fmtDate(x.date)} · ${mmss(x.dur)}${x.rounds && x.rounds.length ? " · tahan " + x.rounds.map(mmss).join(", ") : ""}</div></div></div>`).join("")}
      </div></div>` : ""}

      <p class="small muted" style="margin:18px 2px 0;text-align:center">Latihan napas bukan pengganti saran medis. Berhenti bila merasa tidak nyaman.</p>`;

    view.querySelectorAll("[data-opt]").forEach(b => b.onclick = () => {
      const [id, v] = b.dataset.opt.split(":");
      pr[MODES[id].key] = Number(v); S().save(true); render(view, p);
    });
    const bb = view.querySelector("[data-breaths]");
    if (bb) bb.onclick = () => { const o = [20, 30, 40]; pr.powerBreaths = o[(o.indexOf(pr.powerBreaths) + 1) % o.length]; S().save(true); render(view, p); };
    view.querySelectorAll("[data-start]").forEach(b => b.onclick = () => {
      const id = b.dataset.start;
      tone(1, 10);   // buka audio dengan sentuhan pengguna (syarat browser HP)
      if (id === "power" && !B().safetyOk) safety(() => { location.hash = "#/napas/power"; });
      else location.hash = "#/napas/" + id;
    });
    const ch = view.querySelector("#retChart");
    if (ch) {
      const data = ss.filter(x => x.mode === "power" && x.rounds && x.rounds.length).slice(-20).map(x => {
        const [y, m, d] = x.date.split("-").map(Number);
        return { label: new Date(y, m - 1, d).toLocaleDateString(App.locale, { day: "numeric", month: "short" }), value: Math.max(...x.rounds), date: x.date };
      });
      App.Charts.line(ch, data, { title: "Tahan napas terlama per sesi (detik)", fmt: d => `${App.fmtDate(d.date)} · <b>${mmss(d.value)}</b>` });
    }
  }

  App.Breath = { render, stop, active, bestRetention, MODES };
})();
