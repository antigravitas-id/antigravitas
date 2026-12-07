/* Timer melayang (dock) di halaman Pohon & Latihan.
 * Mode: Istirahat, Tahan (hitung mundur kerja), Interval (kerja/istirahat × ronde), Stopwatch.
 * Bunyi: peluit saat mulai & berhenti, "ding-dong" saat 10 detik terakhir, bip 3-2-1. */
(function () {
  const S = () => App.Store;
  const DOCK_ROUTES = ["pohon", "gerakan", "latihan"];
  const IV_PRESETS = [
    { id: "tabata", nama: "Tabata", work: 20, rest: 10, rounds: 8 },
    { id: "pemula", nama: "Pemula", work: 30, rest: 30, rounds: 6 },
    { id: "sirkuit", nama: "Sirkuit", work: 40, rest: 20, rounds: 8 },
    { id: "emom", nama: "EMOM", work: 45, rest: 15, rounds: 10 }
  ];

  // run = hitung mundur berfase: { kind: "rest"|"work"|"interval", phases:[{type,dur}], idx, endAt, left, running, done, label }
  const t = {
    mode: "rest",
    run: null,
    sw: { startAt: 0, acc: 0, running: false, laps: [] },
    iv: { work: 30, rest: 30, rounds: 6 },
    workSec: 30
  };
  let audio = null, wakeLock = null, tickId = null;

  /* ---------- suara ---------- */
  function ensureAudio() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
    } catch (e) { /* tidak didukung */ }
  }
  const soundOn = () => S().state.settings.sound && audio;
  const buzz = p => { if (S().state.settings.vibrate && navigator.vibrate) navigator.vibrate(p); };
  function tone(freq, dur, at = 0, type = "sine", vol = 0.25) {
    if (!soundOn()) return;
    const t0 = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(audio.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  /* peluit wasit: nada tinggi bergetar cepat (efek bola di dalam peluit) */
  function whistle(dur, at = 0, vol = 0.22) {
    if (!soundOn()) return;
    const t0 = audio.currentTime + at;
    const o = audio.createOscillator(), o2 = audio.createOscillator(), lfo = audio.createOscillator();
    const lg = audio.createGain(), g = audio.createGain(), g2 = audio.createGain();
    o.type = "sine"; o.frequency.value = 2750;
    o2.type = "triangle"; o2.frequency.value = 2750 * 1.5; g2.gain.value = 0.25;
    lfo.frequency.value = 32; lg.gain.value = 170;
    lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    g.gain.setValueAtTime(vol, t0 + Math.max(0.03, dur - 0.06));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); o2.connect(g2).connect(g); g.connect(audio.destination);
    [o, o2, lfo].forEach(x => { x.start(t0); x.stop(t0 + dur + 0.03); });
  }
  const CUE = {
    start()  { whistle(0.45); buzz(250); },                                        // mulai: 1 tiupan
    stop()   { whistle(0.22); whistle(0.6, 0.32); buzz([250, 120, 400]); },        // berhenti: tiit–tiiiit
    finish() { whistle(0.2); whistle(0.2, 0.3); whistle(0.9, 0.6); buzz([250, 100, 250, 100, 600]); },
    warn()   { tone(660, 0.22, 0, "sine", 0.3); tone(990, 0.3, 0.22, "sine", 0.3); buzz([60, 80, 60]); }, // 10 detik lagi
    count(n) { tone(n === 1 ? 1175 : 880, 0.12, 0, "square", 0.12); buzz(35); }    // 3-2-1
  };

  async function keepAwake(on) {
    try {
      if (on && "wakeLock" in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request("screen");
      if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
    } catch (e) { wakeLock = null; }
  }

  /* ---------- rekomendasi ---------- */
  function restRec(ex) {
    if (!ex) return { sec: 90, why: "Standar latihan kekuatan dasar." };
    if (ex.kategori === "mobilitas") return { sec: 30, why: "Peregangan/mobilitas cukup jeda singkat." };
    if (ex.kategori === "plyo") return { sec: 120, why: "Gerakan eksplosif butuh pulih penuh agar tetap cepat." };
    if (ex.level <= 3) return { sec: 60, why: `Lv ${ex.level}: gerakan ringan, 60 detik cukup.` };
    if (ex.level <= 6) return { sec: 90, why: `Lv ${ex.level}: 90 detik untuk pulih tanpa otot dingin.` };
    if (ex.level <= 8) return { sec: 120, why: `Lv ${ex.level}: gerakan berat, istirahat 2 menit.` };
    return { sec: 180, why: `Lv ${ex.level}: skill sangat berat, istirahat 3 menit agar teknik tetap rapi.` };
  }
  const restFor = ex => S().state.settings.restSec || restRec(ex).sec;
  function workRec(ex) {
    if (!ex || ex.tipe !== "tahan") return null;
    const tgt = App.Workout ? App.Workout.parseTarget(ex).value : 20;
    const best = S().best(ex.id);
    const sec = best ? Math.min(tgt, best.value + 5) : Math.max(10, Math.round(tgt * 0.6));
    return { sec, why: best ? `Rekormu ${best.value} dtk → coba ${sec} dtk (target ${tgt}).` : `Mulai dari 60% target (${tgt} dtk).` };
  }
  /* gerakan yang sedang "dibahas" di layar */
  function contextEx() {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    if (parts[0] === "gerakan") return S().byId[decodeURIComponent(parts[1] || "")] || null;
    if (parts[0] === "latihan" && S().state.workout.today) {
      const its = S().state.workout.today.items || [];
      const it = its.find(i => i.phase === "main" && !i.done.every(Boolean)) || its.find(i => !i.done.every(Boolean));
      return it ? S().byId[it.ex] : null;
    }
    return null;
  }

  /* ---------- mesin hitung mundur ---------- */
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const fmtSw = ms => { const cs = Math.floor(ms / 10) % 100, s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + "." + String(cs).padStart(2, "0"); };
  const swElapsed = () => t.sw.acc + (t.sw.running ? Date.now() - t.sw.startAt : 0);
  const left = () => !t.run ? 0 : t.run.running ? t.run.endAt - Date.now() : t.run.left;
  const phase = () => t.run && t.run.phases[t.run.idx];

  function begin(kind, phases, label) {
    ensureAudio();
    t.run = { kind, phases, idx: 0, left: phases[0].dur * 1000, endAt: Date.now() + phases[0].dur * 1000, running: true, done: false, label, lastSec: null };
    if (phases[0].type === "rest") { whistle(0.18, 0, 0.12); buzz(80); }   // tanda istirahat dimulai (pelan)
    keepAwake(true); startTick(); tick();
  }
  function startRest(sec, label) {
    t.mode = "rest";
    begin("rest", [{ type: "rest", dur: sec }], label || "Istirahat");
  }
  function startWork(sec, label) {
    t.mode = "work"; t.workSec = sec;
    begin("work", [{ type: "prep", dur: 3 }, { type: "work", dur: sec }], label || "Tahan");
  }
  function startInterval() {
    t.mode = "interval";
    const ph = [{ type: "prep", dur: 3 }];
    for (let r = 1; r <= t.iv.rounds; r++) {
      ph.push({ type: "work", dur: t.iv.work, round: r });
      if (r < t.iv.rounds && t.iv.rest > 0) ph.push({ type: "rest", dur: t.iv.rest, round: r });
    }
    begin("interval", ph, `Interval ${t.iv.work}/${t.iv.rest} × ${t.iv.rounds}`);
  }
  function toggle() {
    ensureAudio();
    const r = t.run;
    if (!r) return;
    if (r.done) { // ulangi
      if (r.kind === "rest") startRest(r.phases[0].dur, r.label);
      else if (r.kind === "work") startWork(r.phases[1].dur, r.label);
      else startInterval();
      return;
    }
    if (r.running) { r.left = left(); r.running = false; }
    else { r.endAt = Date.now() + r.left; r.running = true; keepAwake(true); startTick(); }
    stopTickIfIdle(); updateAll();
  }
  function reset() { t.run = null; stopTickIfIdle(); updateAll(); }
  function adjust(sec) {
    const r = t.run; if (!r || r.done) return;
    if (r.running) r.endAt = Math.max(Date.now() + 1000, r.endAt + sec * 1000);
    else r.left = Math.max(1000, r.left + sec * 1000);
    r.phases[r.idx].dur = Math.max(1, r.phases[r.idx].dur + sec);
    updateAll();
  }

  function startTick() { if (!tickId) tickId = setInterval(tick, 100); }
  function stopTickIfIdle() {
    if (!(t.run && t.run.running) && !t.sw.running) { clearInterval(tickId); tickId = null; keepAwake(false); }
  }
  function tick() {
    const r = t.run;
    if (r && r.running) {
      const l = left(), sec = Math.ceil(l / 1000), ph = phase();
      if (sec !== r.lastSec && l > 0) {
        r.lastSec = sec;
        if (sec === 10 && ph.dur >= 15 && ph.type !== "prep") CUE.warn();
        else if (sec <= 3 && sec >= 1) CUE.count(sec);
      }
      if (l <= 0) advance();
    }
    updateAll();
  }
  function advance() {
    const r = t.run;
    r.idx++;
    r.lastSec = null;
    if (r.idx >= r.phases.length) {
      r.running = false; r.done = true; r.idx = r.phases.length - 1; r.left = 0;
      if (r.kind === "rest") { CUE.start(); App.toast("⏰ Istirahat selesai, ayo set berikutnya!"); }
      else if (r.kind === "work") { CUE.stop(); App.toast("✅ Waktu tahan selesai!"); }
      else { CUE.finish(); App.toast("🏁 Interval selesai!"); }
      stopTickIfIdle();
      return;
    }
    const ph = phase();
    r.left = ph.dur * 1000; r.endAt = Date.now() + r.left;
    if (ph.type === "work") CUE.start(); else if (ph.type === "rest") CUE.stop();
  }

  function toggleSw() {
    ensureAudio();
    if (t.sw.running) { t.sw.acc = swElapsed(); t.sw.running = false; }
    else { t.sw.startAt = Date.now(); t.sw.running = true; keepAwake(true); startTick(); CUE.start(); }
    stopTickIfIdle(); updateAll();
  }
  function lapSw() { if (swElapsed() > 0) { t.sw.laps.unshift(swElapsed()); tone(1000, 0.08); updateAll(); } }
  function resetSw() { t.sw.running = false; t.sw.acc = 0; t.sw.laps = []; stopTickIfIdle(); updateAll(); }

  /* ---------- tampilan: bar dock + panel ---------- */
  const PH_LABEL = { prep: "Bersiap", work: "KERJA", rest: "ISTIRAHAT" };
  function status() {
    const r = t.run;
    if (r && (r.running || r.left > 0 || r.done)) {
      const ph = phase();
      let title = r.kind === "interval" ? `${PH_LABEL[ph.type]}${ph.round ? ` · ronde ${ph.round}/${t.iv.rounds}` : ""}` : (ph.type === "prep" ? "Bersiap…" : r.label);
      if (r.done) title = r.kind === "rest" ? "Istirahat selesai 💪" : "Selesai ✅";
      return { active: true, time: r.done ? "0:00" : fmt(left()), title, pct: r.done ? 1 : 1 - Math.max(0, left()) / (ph.dur * 1000), running: r.running, type: ph.type };
    }
    if (t.sw.running || t.sw.acc > 0) return { active: true, time: fmtSw(swElapsed()).slice(0, -3), title: "Stopwatch", pct: (swElapsed() % 60000) / 60000, running: t.sw.running, sw: true };
    return { active: false };
  }

  function updateChip() {
    const name = (location.hash.replace(/^#\/?/, "").split("/")[0]) || "pohon";
    const dockPage = DOCK_ROUTES.includes(name);
    const dock = document.getElementById("timerDock");
    const chip = document.getElementById("timerChip");
    const st = status();
    document.body.classList.toggle("has-dock", dockPage);
    dock.hidden = !dockPage;
    chip.hidden = dockPage || !st.active || !st.running;
    if (!chip.hidden) chip.textContent = (st.sw ? "⏲ " : "⏱ ") + st.time;
    if (dockPage) drawDock(st);
  }

  function drawDock(st) {
    const dock = document.getElementById("timerDock");
    const ex = contextEx();
    let title, sub, act;
    if (st.active) {
      title = st.time; sub = st.title;
      act = st.sw ? (st.running ? "Jeda" : "Lanjut") : (t.run.done ? "↻ Ulang" : st.running ? "Jeda" : "Lanjut");
    } else {
      const w = ex && workRec(ex), rr = restRec(ex);
      title = "Timer";
      sub = w ? `Saran: tahan ${w.sec} dtk · istirahat ${restFor(ex)} dtk` : `Saran istirahat ${restFor(ex)} dtk${ex ? " · " + ex.nama : ""}`;
      act = "▶ " + (w ? w.sec : restFor(ex)) + "s";
      dock.dataset.quick = w ? "work:" + w.sec : "rest:" + restFor(ex);
      void rr;
    }
    const key = title + "|" + sub + "|" + act + "|" + (st.type || "") + "|" + !!st.running;
    if (dock._key !== key) {
      dock._key = key;
      dock.querySelector(".td-time").textContent = title;
      dock.querySelector(".td-sub").textContent = sub;
      dock.querySelector(".td-act").textContent = act;
      dock.classList.toggle("is-active", !!st.active);
      dock.classList.toggle("is-work", st.type === "work");
      dock.classList.toggle("is-low", !!(st.active && !st.sw && st.running && left() <= 10000));
    }
    dock.querySelector(".td-prog").style.width = (st.active ? st.pct * 100 : 0) + "%";
  }

  function dockAction() {
    ensureAudio();
    const st = status();
    if (st.active) { if (st.sw) toggleSw(); else toggle(); return; }
    const [kind, sec] = (document.getElementById("timerDock").dataset.quick || "rest:90").split(":");
    const ex = contextEx();
    if (kind === "work") startWork(Number(sec), ex ? "Tahan " + ex.nama : "Tahan");
    else startRest(Number(sec), "Istirahat");
  }

  /* panel lengkap di bottom sheet */
  const R = 100, CIRC = 2 * Math.PI * R;
  function openPanel(mode) {
    ensureAudio();
    if (mode) t.mode = mode;
    else if (t.run && !t.run.done) t.mode = t.run.kind;
    else if (t.sw.running) t.mode = "sw";
    App.sheet.open(`<div id="tPanel"></div>`, body => drawPanel(body.querySelector("#tPanel")));
  }

  function chipsRec(list) {
    return `<div class="t-recs">${list.map(x => `<button class="t-rec ${x.on ? "on" : ""}" data-q="${x.q}"><b>${x.label}</b><small>${App.esc(x.why)}</small></button>`).join("")}</div>`;
  }

  function drawPanel(el) {
    const ex = contextEx();
    const m = t.mode;
    let controls = "";
    if (m === "rest") {
      const rr = restRec(ex), cur = restFor(ex);
      const generic = [{ s: 60, w: "pemula / gerakan ringan" }, { s: 90, w: "standar kekuatan" }, { s: 120, w: "gerakan berat" }, { s: 180, w: "skill sangat berat" }];
      controls = `
        <div class="small muted t-h">✨ Rekomendasi${ex ? ` untuk <b>${App.esc(ex.nama)}</b>` : ""}</div>
        ${chipsRec([{ q: "rest:" + rr.sec, label: `${rr.sec} dtk`, why: rr.why, on: true }].concat(cur !== rr.sec ? [{ q: "rest:" + cur, label: `${cur} dtk`, why: "waktu tetap dari Pengaturan" }] : []))}
        <div class="presets" style="margin-top:10px">${generic.map(g => `<button data-q="rest:${g.s}" title="${g.w}">${g.s}s</button>`).join("")}</div>`;
    } else if (m === "work") {
      const w = workRec(ex);
      controls = `
        <div class="small muted t-h">✨ Rekomendasi${ex ? ` untuk <b>${App.esc(ex.nama)}</b>` : ""}</div>
        ${w ? chipsRec([{ q: "work:" + w.sec, label: `${w.sec} dtk`, why: w.why, on: true }]) : `<p class="small muted" style="margin:4px 0 0">Untuk gerakan tahan (plank, L-sit, lever…). Pilih durasi:</p>`}
        <div class="presets" style="margin-top:10px">${[15, 20, 30, 45, 60, 90, 120, 180].map(s => `<button data-q="work:${s}">${s}s</button>`).join("")}</div>`;
    } else if (m === "interval") {
      const iv = t.iv;
      const step = (k, v, lbl, st) => `<div class="t-step"><span>${lbl}</span><div><button data-iv="${k}:-${st}">−</button><b>${v}${k === "rounds" ? "×" : "s"}</b><button data-iv="${k}:${st}">+</button></div></div>`;
      controls = `
        <div class="small muted t-h">✨ Rekomendasi</div>
        <div class="t-ivp">${IV_PRESETS.map(p => `<button class="fchip ${iv.work === p.work && iv.rest === p.rest && iv.rounds === p.rounds ? "active" : ""}" data-ivp="${p.id}">${p.nama} ${p.work}/${p.rest}×${p.rounds}</button>`).join("")}</div>
        ${step("work", iv.work, "Kerja", 5)}${step("rest", iv.rest, "Istirahat", 5)}${step("rounds", iv.rounds, "Ronde", 1)}
        <p class="small muted" style="margin:6px 0 0">Total ± ${Math.round((iv.work * iv.rounds + iv.rest * (iv.rounds - 1)) / 60 * 10) / 10} menit</p>`;
    }

    const isSw = m === "sw";
    el.innerHTML = `
      <div class="seg t-seg">
        ${[["rest", "Istirahat"], ["work", "Tahan"], ["interval", "Interval"], ["sw", "Stopwatch"]].map(([k, l]) => `<button data-m="${k}" class="${m === k ? "active" : ""}">${l}</button>`).join("")}
      </div>
      <div class="clock t-clock" id="clock">
        <svg viewBox="0 0 220 220"><circle class="track" cx="110" cy="110" r="${R}"/>
          <circle class="prog" id="prog" cx="110" cy="110" r="${R}" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC}"/></svg>
        <div class="readout"><div class="time" id="time">0:00</div><div class="sub" id="sub"></div></div>
      </div>
      ${controls}
      ${!isSw && t.run && t.run.kind === m && !t.run.done ? `<div class="btn-row" style="margin-top:10px"><button class="btn" data-adj="-15">−15s</button><button class="btn" data-adj="15">+15s</button></div>` : ""}
      <div class="btn-row" style="margin-top:12px">
        <button class="btn btn-ghost big-btn" id="tReset" style="flex:1">Reset</button>
        <button class="btn btn-primary big-btn" id="tToggle" style="flex:2">Mulai</button>
      </div>
      ${isSw ? `<button class="btn" id="tLap" style="margin-top:10px">Catat waktu (lap)</button><div class="laps" id="laps"></div>` : ""}
      <p class="small muted" style="text-align:center;margin:12px 0 0">🔊 Peluit saat mulai & berhenti · ding-dong 10 detik terakhir · bip 3-2-1</p>`;

    el.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { t.mode = b.dataset.m; drawPanel(el); });
    el.querySelectorAll("[data-q]").forEach(b => b.onclick = () => {
      const [k, s] = b.dataset.q.split(":");
      if (k === "rest") startRest(Number(s), "Istirahat"); else startWork(Number(s), ex ? "Tahan " + ex.nama : "Tahan");
      drawPanel(el);
    });
    el.querySelectorAll("[data-iv]").forEach(b => b.onclick = () => {
      const [k, d] = b.dataset.iv.split(":");
      const lim = { work: [5, 600], rest: [0, 600], rounds: [1, 50] }[k];
      t.iv[k] = Math.min(lim[1], Math.max(lim[0], t.iv[k] + Number(d)));
      drawPanel(el);
    });
    el.querySelectorAll("[data-ivp]").forEach(b => b.onclick = () => { const p = IV_PRESETS.find(x => x.id === b.dataset.ivp); Object.assign(t.iv, { work: p.work, rest: p.rest, rounds: p.rounds }); drawPanel(el); });
    el.querySelectorAll("[data-adj]").forEach(b => b.onclick = () => adjust(Number(b.dataset.adj)));
    el.querySelector("#tToggle").onclick = () => {
      if (isSw) toggleSw();
      else if (t.run && t.run.kind === m) toggle();
      else if (m === "rest") startRest(restFor(ex), "Istirahat");
      else if (m === "work") { const w = workRec(ex); startWork(w ? w.sec : t.workSec, ex ? "Tahan " + ex.nama : "Tahan"); }
      else startInterval();
      drawPanel(el);
    };
    el.querySelector("#tReset").onclick = () => { if (isSw) resetSw(); else reset(); drawPanel(el); };
    const lap = el.querySelector("#tLap"); if (lap) lap.onclick = lapSw;
    updatePanel();
  }

  function updatePanel() {
    const time = document.getElementById("time"), tg = document.getElementById("tToggle");
    if (!time || !tg) return;
    const prog = document.getElementById("prog"), sub = document.getElementById("sub"), clock = document.getElementById("clock");
    if (t.mode === "sw") {
      const ms = swElapsed();
      time.textContent = fmtSw(ms);
      prog.style.strokeDashoffset = CIRC * (1 - (ms % 60000) / 60000);
      sub.textContent = t.sw.running ? "berjalan…" : "untuk gerakan tahan";
      tg.textContent = t.sw.running ? "Jeda" : (ms > 0 ? "Lanjut" : "Mulai");
      clock.className = "clock t-clock";
      const laps = document.getElementById("laps");
      if (laps && laps.childElementCount !== t.sw.laps.length) laps.innerHTML = t.sw.laps.map((l, i) => `<div><span class="muted">#${t.sw.laps.length - i}</span><b>${fmtSw(l)}</b></div>`).join("");
      return;
    }
    const r = t.run && t.run.kind === t.mode ? t.run : null;
    if (!r) {
      const ex = contextEx(), w = workRec(ex);
      const sec = t.mode === "rest" ? restFor(ex) : t.mode === "work" ? (w ? w.sec : t.workSec) : t.iv.work;
      time.textContent = fmt(sec * 1000);
      prog.style.strokeDashoffset = 0;
      sub.textContent = t.mode === "interval" ? `${t.iv.rounds} ronde` : "siap";
      tg.textContent = "Mulai";
      clock.className = "clock t-clock";
      return;
    }
    const ph = phase(), l = left();
    time.textContent = r.done ? "0:00" : fmt(l);
    prog.style.strokeDashoffset = r.done ? CIRC : CIRC * (1 - Math.max(0, l) / (ph.dur * 1000));
    sub.textContent = r.done ? "Selesai! 💪" : r.kind === "interval" ? `${PH_LABEL[ph.type]}${ph.round ? ` · ${ph.round}/${t.iv.rounds}` : ""}` : ph.type === "prep" ? "bersiap…" : (r.running ? (r.kind === "rest" ? "istirahat…" : "tahan!") : "dijeda");
    tg.textContent = r.done ? "Ulangi" : r.running ? "Jeda" : "Lanjut";
    clock.className = "clock t-clock" + (r.done ? " done" : "") + (ph.type === "work" && !r.done ? " work" : "") + (!r.done && r.running && l <= 10000 ? " low" : "");
  }

  function updateAll() { updatePanel(); updateChip(); }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && ((t.run && t.run.running) || t.sw.running)) { wakeLock = null; keepAwake(true); tick(); }
  });

  /* pasang dock sekali */
  const dock = document.getElementById("timerDock");
  dock.querySelector(".td-main").onclick = () => openPanel();
  dock.querySelector(".td-act").onclick = e => { e.stopPropagation(); dockAction(); };
  document.getElementById("timerChip").onclick = () => openPanel();

  App.Timer = {
    startRest, startWork, updateChip, openPanel, restFor, restRec, workRec,
    openStopwatch() { openPanel("sw"); },
    _state: t
  };
})();
