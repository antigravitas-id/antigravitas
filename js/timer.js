/* Timer istirahat + stopwatch. Tetap berjalan walau pindah halaman. */
(function () {
  const S = () => App.Store;
  const PRESETS = [60, 90, 120, 180];
  const t = {
    mode: "rest",
    rest: { duration: 90, endAt: 0, left: 90 * 1000, running: false, done: false },
    sw: { startAt: 0, acc: 0, running: false, laps: [] }
  };
  let audioCtx = null, wakeLock = null, tickId = null;

  function ensureAudio() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
    } catch (e) { /* tidak didukung */ }
  }
  function beep(times = 3) {
    const st = S().state.settings;
    if (st.vibrate && navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]);
    if (!st.sound || !audioCtx) return;
    for (let i = 0; i < times; i++) {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      const at = audioCtx.currentTime + i * 0.35;
      o.type = "square"; o.frequency.value = i === times - 1 ? 1320 : 880;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.25);
      o.connect(g).connect(audioCtx.destination);
      o.start(at); o.stop(at + 0.26);
    }
  }
  async function keepAwake(on) {
    try {
      if (on && "wakeLock" in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request("screen");
      if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
    } catch (e) { wakeLock = null; }
  }

  const fmt = ms => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };
  const fmtSw = ms => {
    const cs = Math.floor(ms / 10) % 100, s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + "." + String(cs).padStart(2, "0");
  };
  const restLeft = () => (t.rest.running ? t.rest.endAt - Date.now() : t.rest.left);
  const swElapsed = () => t.sw.acc + (t.sw.running ? Date.now() - t.sw.startAt : 0);

  function startTick() {
    if (tickId) return;
    tickId = setInterval(tick, 100);
  }
  function stopTickIfIdle() {
    if (!t.rest.running && !t.sw.running) { clearInterval(tickId); tickId = null; keepAwake(false); }
  }
  function tick() {
    if (t.rest.running && restLeft() <= 0) {
      t.rest.running = false; t.rest.left = 0; t.rest.done = true;
      beep();
      App.toast("⏰ Istirahat selesai — ayo set berikutnya!");
      stopTickIfIdle();
    }
    updateDom();
    updateChip();
  }

  function updateChip() {
    const chip = document.getElementById("timerChip");
    const onTimer = location.hash.startsWith("#/timer");
    if (!onTimer && t.rest.running) { chip.hidden = false; chip.textContent = "⏱ " + fmt(restLeft()); }
    else if (!onTimer && t.sw.running) { chip.hidden = false; chip.textContent = "⏲ " + fmtSw(swElapsed()).slice(0, -3); }
    else chip.hidden = true;
  }

  /* ---------- aksi ---------- */
  function startRest(sec) {
    ensureAudio();
    t.mode = "rest";
    t.rest.duration = sec;
    t.rest.left = sec * 1000;
    t.rest.endAt = Date.now() + t.rest.left;
    t.rest.running = true; t.rest.done = false;
    keepAwake(true); startTick();
  }
  function toggleRest() {
    ensureAudio();
    if (t.rest.running) { t.rest.left = restLeft(); t.rest.running = false; stopTickIfIdle(); }
    else {
      if (t.rest.left <= 0 || t.rest.done) t.rest.left = t.rest.duration * 1000;
      t.rest.done = false;
      t.rest.endAt = Date.now() + t.rest.left; t.rest.running = true; keepAwake(true); startTick();
    }
    updateDom();
  }
  function resetRest() { t.rest.running = false; t.rest.done = false; t.rest.left = t.rest.duration * 1000; stopTickIfIdle(); updateDom(); }
  function addRest(sec) {
    if (t.rest.running) t.rest.endAt += sec * 1000; else t.rest.left = Math.max(0, t.rest.left + sec * 1000);
    updateDom();
  }
  function toggleSw() {
    ensureAudio();
    if (t.sw.running) { t.sw.acc = swElapsed(); t.sw.running = false; stopTickIfIdle(); }
    else { t.sw.startAt = Date.now(); t.sw.running = true; keepAwake(true); startTick(); }
    updateDom();
  }
  function lapSw() { if (swElapsed() > 0) { t.sw.laps.unshift(swElapsed()); updateDom(); } }
  function resetSw() { t.sw.running = false; t.sw.acc = 0; t.sw.laps = []; stopTickIfIdle(); updateDom(); }

  /* ---------- tampilan ---------- */
  const R = 135, CIRC = 2 * Math.PI * R;
  function render(view) {
    // Timer belum dipakai → ikuti waktu istirahat dari pengaturan
    if (!t.rest.running && !t.rest.done && t.rest.left === t.rest.duration * 1000) {
      t.rest.duration = S().state.settings.restSec;
      t.rest.left = t.rest.duration * 1000;
    }

    view.innerHTML = `
      <div class="seg" role="tablist">
        <button data-mode="rest" class="${t.mode === "rest" ? "active" : ""}">Istirahat</button>
        <button data-mode="sw" class="${t.mode === "sw" ? "active" : ""}">Stopwatch</button>
      </div>
      <div id="timerBody"></div>`;
    view.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { t.mode = b.dataset.mode; render(view); });
    const body = view.querySelector("#timerBody");

    if (t.mode === "rest") {
      body.innerHTML = `
        <div class="clock" id="clock">
          <svg viewBox="0 0 300 300"><circle class="track" cx="150" cy="150" r="${R}"/>
            <circle class="prog" id="prog" cx="150" cy="150" r="${R}" stroke-dasharray="${CIRC}" stroke-dashoffset="0"/></svg>
          <div class="readout"><div class="time" id="time"></div><div class="sub" id="sub"></div></div>
        </div>
        <div class="presets">${PRESETS.map(p => `<button data-p="${p}" class="${p === t.rest.duration ? "active" : ""}">${p}s</button>`).join("")}</div>
        <div class="btn-row" style="margin-top:10px">
          <button class="btn" data-add="-15">−15s</button>
          <button class="btn" data-add="15">+15s</button>
          <button class="btn" data-custom>Atur…</button>
        </div>
        <div class="btn-row" style="margin-top:14px">
          <button class="btn btn-ghost big-btn" data-reset style="flex:1">Reset</button>
          <button class="btn btn-primary big-btn" data-toggle style="flex:2"></button>
        </div>
        <p class="small muted" style="text-align:center;margin-top:14px">HP akan bergetar dan berbunyi saat waktu habis. Layar dijaga tetap menyala selama timer berjalan (jika didukung).</p>`;
      body.querySelectorAll("[data-p]").forEach(b => b.onclick = () => {
        const sec = Number(b.dataset.p);
        S().state.settings.restSec = sec; S().save();
        startRest(sec); render(view);
      });
      body.querySelectorAll("[data-add]").forEach(b => b.onclick = () => addRest(Number(b.dataset.add)));
      body.querySelector("[data-toggle]").onclick = toggleRest;
      body.querySelector("[data-reset]").onclick = resetRest;
      body.querySelector("[data-custom]").onclick = () => openCustom(view);
    } else {
      body.innerHTML = `
        <div class="clock" id="clock">
          <svg viewBox="0 0 300 300"><circle class="track" cx="150" cy="150" r="${R}"/>
            <circle class="prog" id="prog" cx="150" cy="150" r="${R}" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC}"/></svg>
          <div class="readout"><div class="time" id="time"></div><div class="sub" id="sub">untuk gerakan tahan</div></div>
        </div>
        <div class="btn-row">
          <button class="btn btn-ghost big-btn" data-reset style="flex:1">Reset</button>
          <button class="btn btn-primary big-btn" data-toggle style="flex:2"></button>
        </div>
        <button class="btn" data-lap style="margin-top:10px">Catat waktu (lap)</button>
        <div class="laps" id="laps"></div>`;
      body.querySelector("[data-toggle]").onclick = toggleSw;
      body.querySelector("[data-reset]").onclick = resetSw;
      body.querySelector("[data-lap]").onclick = lapSw;
    }
    updateDom();
  }

  function openCustom(view) {
    App.sheet.open(`
      <h3 class="sheet-title">Atur waktu istirahat</h3>
      <label class="field"><span>Detik (10–600)</span>
        <input class="input" id="customSec" type="number" inputmode="numeric" min="10" max="600" value="${t.rest.duration}">
      </label>
      <div class="btn-col"><button class="btn btn-primary" data-ok>Mulai</button><button class="btn btn-ghost" data-cancel>Batal</button></div>`,
      body => {
        body.querySelector("[data-cancel]").onclick = () => App.sheet.close();
        body.querySelector("[data-ok]").onclick = () => {
          const v = Math.min(600, Math.max(10, parseInt(body.querySelector("#customSec").value, 10) || 90));
          S().state.settings.restSec = v; S().save();
          App.sheet.close(); startRest(v); render(view);
        };
      });
  }

  function updateDom() {
    const time = document.getElementById("time");
    if (!time) return;
    const prog = document.getElementById("prog");
    const toggle = document.querySelector("#timerBody [data-toggle]");
    const clock = document.getElementById("clock");
    if (t.mode === "rest") {
      const left = restLeft();
      time.textContent = fmt(left);
      prog.style.strokeDashoffset = CIRC * (1 - Math.max(0, left) / (t.rest.duration * 1000));
      document.getElementById("sub").textContent = t.rest.done ? "Selesai! 💪" : t.rest.running ? "istirahat…" : "siap";
      clock.classList.toggle("done", t.rest.done);
      toggle.textContent = t.rest.running ? "Jeda" : (t.rest.done ? "Ulangi" : (t.rest.left < t.rest.duration * 1000 ? "Lanjut" : "Mulai"));
    } else {
      const ms = swElapsed();
      time.textContent = fmtSw(ms);
      prog.style.strokeDashoffset = CIRC * (1 - (ms % 60000) / 60000);
      toggle.textContent = t.sw.running ? "Jeda" : (ms > 0 ? "Lanjut" : "Mulai");
      const laps = document.getElementById("laps");
      if (laps && laps.childElementCount !== t.sw.laps.length) {
        laps.innerHTML = t.sw.laps.map((l, i) => `<div><span class="muted">#${t.sw.laps.length - i}</span><b>${fmtSw(l)}</b></div>`).join("");
      }
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && (t.rest.running || t.sw.running)) { wakeLock = null; keepAwake(true); tick(); }
  });

  App.Timer = {
    render, startRest, updateChip,
    openStopwatch() { t.mode = "sw"; }
  };
})();
