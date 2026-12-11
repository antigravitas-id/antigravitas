/* Latihan Harian: rekomendasi otomatis (aturan pintar, offline) atau susunan sendiri (custom). */
(function () {
  const S = () => App.Store;
  const SKILL = ["handstand", "muscleup", "frontlever", "backlever", "planche", "flag", "rings", "plyo"];
  const FOCUS = [
    { id: "seimbang", label: "⚖️ Seimbang", desc: "Dorong, tarik, kaki, dan core bergantian" },
    { id: "dorong", label: "💪 Dorong", desc: "Push, dip, handstand, planche" },
    { id: "tarik", label: "🧗 Tarik", desc: "Pull, muscle up, lever, rings" },
    { id: "kaki", label: "🦵 Kaki", desc: "Kaki dan lompatan" },
    { id: "core", label: "🔥 Core", desc: "Perut, punggung, flag" },
    { id: "skill", label: "🤸 Skill", desc: "Handstand, lever, planche, muscle up, rings" },
    { id: "mobilitas", label: "🧘 Mobilitas", desc: "Kelenturan dan pemulihan" },
    { id: "istirahat", label: "😴 Istirahat", desc: "Hari libur untuk pemulihan" }
  ];
  /* rencana mingguan (Senin–Minggu) berdasarkan jumlah hari latihan */
  const PLAN_TPL = {
    2: ["seimbang", "istirahat", "istirahat", "seimbang", "istirahat", "istirahat", "istirahat"],
    3: ["seimbang", "istirahat", "seimbang", "istirahat", "seimbang", "istirahat", "istirahat"],
    4: ["dorong", "tarik", "istirahat", "kaki", "skill", "istirahat", "istirahat"],
    5: ["dorong", "tarik", "kaki", "istirahat", "skill", "seimbang", "istirahat"],
    6: ["dorong", "tarik", "kaki", "dorong", "tarik", "kaki", "istirahat"]
  };
  const weekday = d => ((d || new Date()).getDay() + 6) % 7;   // 0 = Senin
  const dayShort = i => App.locale === "id-ID" ? ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"][i]
    : new Date(2024, 0, 1 + i).toLocaleDateString(App.locale, { weekday: "short" });
  const dayLong = i => new Date(2024, 0, 1 + i).toLocaleDateString(App.locale, { weekday: "long" });
  function todayFocus() {
    const p = S().state.workout.prefs;
    if (p.override && p.override.date === S().today()) return p.override.focus;
    if (Array.isArray(p.plan) && p.plan[weekday()]) return p.plan[weekday()];
    return p.focus;
  }
  const isRestDay = () => todayFocus() === "istirahat";

  /* alat yang dibutuhkan sebuah gerakan */
  function needs(ex) {
    const id = ex.id, c = ex.kategori;
    if (c === "rings" || /^ring-/.test(id)) return ["rings"];
    if (c === "flag") return ["tiang"];
    if (/bench-dip/.test(id)) return [];
    if (/straight-bar-dip|korean-dip/.test(id)) return ["palang"];
    if (c === "dip" || /parallel|weighted-dip|russian-dip/.test(id)) return ["paralel"];
    if (["pull", "muscleup", "frontlever", "backlever"].includes(c)) return ["palang"];
    if (/pull-up|chin-up|hang|muscle-up|lever|toes-to-bar|windshield|skin-the-cat|row|scapula-pull|inverted/.test(id)) return ["palang"];
    return [];
  }
  const hasEquip = ex => { const eq = S().state.settings.equip || {}; return needs(ex).every(k => eq[k] !== false); };
  const EQUIP = { palang: "Palang pull up", paralel: "Palang paralel / dip", rings: "Gelang (rings)", tiang: "Tiang (untuk flag)" };
  const PHASE_TITLE = { warmup: "Pemanasan", main: "Inti", cool: "Pendinginan" };

  /* ---------- bantuan ---------- */
  function group(ex) {
    const c = ex.kategori, id = ex.id;
    if (c === "rings" || c === "plyo") {
      if (/push|dip|support|fly|cross/.test(id)) return "dorong";
      if (/pull|row/.test(id)) return "tarik";
      return "kaki";
    }
    return ({ push: "dorong", dip: "dorong", handstand: "dorong", planche: "dorong",
      pull: "tarik", muscleup: "tarik", frontlever: "tarik", backlever: "tarik",
      kaki: "kaki", core: "core", flag: "core", mobilitas: "mobilitas" })[c] || "core";
  }
  function parseTarget(ex) {
    const t = ex.target || "";
    let sets = +(t.match(/(\d+)\s*set/i) || [])[1] || +(t.match(/^\s*(\d+)\s*x/i) || [])[1] || 3;
    const value = +(t.match(/x\s*(\d+)/i) || [])[1] || (ex.tipe === "tahan" ? 20 : 8);
    return { sets: Math.min(sets, 6), value };
  }
  const dayNum = key => { const [y, m, d] = key.split("-").map(Number); return Math.round(new Date(y, m - 1, d).getTime() / 86400000); };
  function rng(seedStr) { // acak yang stabil per hari (supaya tidak berubah tiap dibuka)
    let h = 2166136261;
    for (const ch of seedStr) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function planValue(ex) {
    const tgt = parseTarget(ex), best = S().best(ex.id), hold = ex.tipe === "tahan";
    let value, sets = tgt.sets;
    if (best) value = best.value >= tgt.value ? tgt.value : Math.min(tgt.value, best.value + (hold ? 5 : 1));
    else { value = Math.max(hold ? 10 : 3, Math.round(tgt.value * 0.6)); sets = Math.min(sets, 3); }
    if (hold) value = Math.max(5, Math.round(value / 5) * 5);
    return { sets, value };
  }
  function makeItem(ex, phase, reason, override) {
    const pv = override || (phase === "main" ? planValue(ex) : parseTarget(ex));   // pemanasan/pendinginan: target penuh
    const sets = phase === "main" ? pv.sets : Math.min(pv.sets, 2);
    return { ex: ex.id, phase, sets, value: pv.value, done: Array(sets).fill(false), logged: false, reason };
  }

  /* ---------- mesin rekomendasi ---------- */
  function recommend(opts) {
    const st = S().state, today = S().today(), todayN = dayNum(today);
    const prefs = st.workout.prefs, tf = todayFocus(), focus = tf === "istirahat" ? "mobilitas" : tf, count = Math.min(6, Math.max(3, prefs.count || 4));
    const rand = rng(today + "|" + (opts && opts.seed || 0));
    const exclude = new Set((opts && opts.exclude) || []);

    // kapan terakhir tiap gerakan & tiap kelompok dilatih
    const lastEx = {}, lastGroup = {};
    Object.entries(st.logs).forEach(([id, arr]) => {
      const ex = S().byId[id]; if (!ex || !arr.length) return;
      const n = Math.max(...arr.map(l => dayNum(l.date)));
      lastEx[id] = n;
      const g = group(ex); lastGroup[g] = Math.max(lastGroup[g] || -1e9, n);
    });
    const since = n => (n == null ? Infinity : todayN - n);

    const matchFocus = ex => focus === "seimbang" ? false
      : focus === "skill" ? SKILL.includes(ex.kategori) : group(ex) === focus;

    const score = (ex, maintenance) => {
      let s = 10, why = [];
      const g = group(ex), dg = since(lastGroup[g]), de = since(lastEx[ex.id]);
      s += Math.min(dg, 7) * 1.2;
      if (dg >= 3 && dg !== Infinity) why.push(`Sudah ${dg} hari tidak melatih ${g}`);
      if (de <= 1) s -= 6;
      const best = S().best(ex.id), tgt = parseTarget(ex);
      if (best && best.value >= 0.8 * tgt.value && !maintenance) { s += 4; why.push(`Hampir lulus: rekor ${best.value}/${tgt.value}`); }
      if (!best && !maintenance) { s += 1; why.push("Terbuka dan belum pernah dilatih"); }
      if (matchFocus(ex)) s += 8;
      if (ex.level >= 9 && focus !== "skill") s -= 2;
      if (maintenance) { s -= 3; why = ["Pertahankan kekuatan (sudah dikuasai)"]; }
      s += (rand() - 0.5) * 3;
      return { ex, s, g, why: why[0] || "Langkah berikutnya di pohon skillmu" };
    };

    const allowMob = focus === "mobilitas";
    const pool = window.EXERCISES.filter(e => !exclude.has(e.id) && hasEquip(e) && (allowMob || e.kategori !== "mobilitas"));
    let cands = pool.filter(e => S().status(e.id) === "open").map(e => score(e, false));
    if (cands.length < count + 2) {
      // pengguna mahir: tambahkan gerakan yang sudah dikuasai sebagai latihan pemeliharaan
      const extra = pool.filter(e => S().isMastered(e.id)).sort((a, b) => b.level - a.level).slice(0, 12).map(e => score(e, true));
      cands = cands.concat(extra);
    }
    cands.sort((a, b) => b.s - a.s);

    const picks = [], perCat = {};
    const take = c => { picks.push(c); perCat[c.ex.kategori] = (perCat[c.ex.kategori] || 0) + 1; };
    const free = c => !picks.includes(c) && (perCat[c.ex.kategori] || 0) < 2;
    let order = ["dorong", "tarik", "kaki", "core"];
    const shift = todayN % 4; order = order.slice(shift).concat(order.slice(0, shift));
    if (focus !== "seimbang" && focus !== "skill") order = [focus, focus].concat(order.filter(g => g !== focus));
    for (const g of order) {
      if (picks.length >= count) break;
      const c = cands.find(x => x.g === g && free(x));
      if (c) take(c);
    }
    for (const c of cands) { if (picks.length >= count) break; if (free(c)) take(c); }

    // pemanasan sesuai otot yang akan dipakai
    const used = new Set(picks.map(p => p.g));
    const warm = [];
    if (used.has("dorong")) warm.push("wrist-warmup");
    if (used.has("tarik") || picks.some(p => p.ex.kategori === "handstand")) warm.push("shoulder-dislocate");
    if (used.has("kaki") && warm.length < 2) warm.push("deep-squat-hold");
    if (!warm.length) warm.push("wrist-warmup", "shoulder-dislocate");
    const items = warm.slice(0, 2).filter(id => S().byId[id] && !picks.some(p => p.ex.id === id))
      .map(id => makeItem(S().byId[id], "warmup", "Siapkan sendi sebelum latihan inti"));
    picks.forEach(p => items.push(makeItem(p.ex, "main", p.why)));
    const cool = ["pike-stretch", "pancake-stretch", "deep-squat-hold"].find(id => S().byId[id] && S().isUnlocked(id) && !items.some(i => i.ex === id));
    if (cool && !allowMob) items.push(makeItem(S().byId[cool], "cool", "Pendinginan dan kelenturan"));
    return items;
  }

  /* ---------- rencana hari ini ---------- */
  function fromCustom() {
    return S().state.workout.custom.filter(c => S().byId[c.ex])
      .map(c => makeItem(S().byId[c.ex], "main", "Dari susunan latihanmu", { sets: c.sets, value: c.value }));
  }
  function build(seed) {
    const w = S().state.workout;
    w.today = { date: S().today(), mode: w.mode, seed: seed || 0, focus: todayFocus(), items: w.mode === "custom" ? fromCustom() : recommend({ seed }) };
    S().save(true);
  }
  function ensureToday() {
    const w = S().state.workout;
    if (!w.today || w.today.date !== S().today() || w.today.mode !== w.mode || (w.mode === "auto" && w.today.focus && w.today.focus !== todayFocus() && !w.today.items.some(i => i.done.some(Boolean)))) build(0);
    return w.today;
  }
  const progressOf = t => {
    const total = t.items.length, done = t.items.filter(i => i.done.every(Boolean)).length;
    return { total, done, all: total > 0 && done === total };
  };

  function completeSet(item, idx, view) {
    item.done[idx] = !item.done[idx];
    const ex = S().byId[item.ex];
    const finished = item.done.every(Boolean);
    if (finished && !item.logged) {
      item.logged = true;
      S().addLog(item.ex, { date: S().today(), sets: item.sets, value: item.value, note: "Latihan harian" });
      App.toast(`✅ ${ex.nama} tercatat`);
    } else if (item.done[idx] && !finished) {
      const rs = App.Timer.restFor(ex);
      App.Timer.startRest(rs, "Istirahat · " + ex.nama);
      App.toast(`Istirahat ${rs} detik`);
    }
    const t = S().state.workout.today;
    const pr = progressOf(t);
    if (pr.all && !S().state.workout.completed.includes(t.date)) {
      S().state.workout.completed.push(t.date);
      S().save();
      if (navigator.vibrate && S().state.settings.vibrate) navigator.vibrate([80, 60, 80]);
      if (App.Reminder) { App.Reminder.celebrate(); App.Reminder.persist(); }
    } else S().save();
    if (App.Badges) App.Badges.check();
    render(view);
  }

  /* ---------- tampilan ---------- */
  function itemCard(item, i, mode) {
    const ex = S().byId[item.ex];
    if (!ex) return "";
    const unit = ex.tipe === "tahan" ? "detik" : "repetisi";
    const fin = item.done.every(Boolean);
    return `<div class="wo-item ${fin ? "fin" : ""}" data-i="${i}">
      <div class="wo-top">
        <a class="wo-name" href="#/gerakan/${ex.id}">${App.esc(ex.nama)}</a>
        <span class="pill">Lv ${ex.level}</span>
      </div>
      <div class="wo-target"><b>${item.sets} × ${item.value}</b> ${unit} <span class="muted small">· ${App.esc(App.catName(ex.kategori))}</span></div>
      <div class="small muted wo-why">${App.esc(item.reason || "")}</div>
      <div class="wo-sets" role="group" aria-label="Set ${App.esc(ex.nama)}">
        ${item.done.map((d, k) => `<button class="set-dot ${d ? "on" : ""}" data-set="${k}" aria-pressed="${d}" aria-label="Set ${k + 1}">${d ? "✓" : k + 1}</button>`).join("")}
      </div>
      <div class="wo-actions">
        ${mode === "auto" && item.phase === "main" ? `<button class="link-btn" data-swap>🔄 Ganti</button>` : ""}
        <button class="link-btn" data-remove>✕ Hapus</button>
      </div>
    </div>`;
  }

  function render(view, params) {
    params = params || [];
    if (params[0] === "susun") return renderEditor(view);
    const w = S().state.workout;
    const t = ensureToday();
    const pr = progressOf(t);
    const minutes = Math.max(5, Math.round(t.items.reduce((s, it) => s + it.sets * (40 + (S().state.settings.restSec || 90)), 0) / 60));
    const focus = FOCUS.find(f => f.id === todayFocus()) || FOCUS[0];
    const plan = w.prefs.plan, wd = weekday();

    let list = "";
    ["warmup", "main", "cool"].forEach(ph => {
      const its = t.items.map((it, i) => [it, i]).filter(([it]) => it.phase === ph);
      if (!its.length) return;
      const guide = ph === "warmup" ? App.Stretch.warmFor(t.items.filter(x => x.phase === "main")) : ph === "cool" ? "pendinginan" : null;
      list += `<h3 class="section-title" style="margin-top:18px">${PHASE_TITLE[ph]}</h3>`
        + (guide ? `<a class="btn btn-ghost st-guide" href="#/lentur/${guide}">▶ ${ph === "warmup" ? "Ikuti pemanasan terpandu" : "Ikuti pendinginan terpandu"} · ± ${Math.max(1, Math.round(App.Stretch.totalSec(guide) / 60))} menit</a>` : "")
        + its.map(([it, i]) => itemCard(it, i, t.mode)).join("");
    });
    if (t.items.length && !t.items.some(x => x.phase === "cool"))
      list += `<h3 class="section-title" style="margin-top:18px">${PHASE_TITLE.cool}</h3><a class="btn btn-ghost st-guide" href="#/lentur/pendinginan">▶ Ikuti pendinginan terpandu · ± ${Math.max(1, Math.round(App.Stretch.totalSec("pendinginan") / 60))} menit</a>`;

    view.innerHTML = `
      <div class="hero wo-hero">
        <div style="flex:1">
          <h2>Latihan hari ini</h2>
          <p>${new Date().toLocaleDateString(App.locale, { weekday: "long", day: "numeric", month: "long" })} · ± ${minutes} menit</p>
          <div class="bar" style="margin-top:10px"><i style="width:${pr.total ? (pr.done / pr.total) * 100 : 0}%;background:var(--accent)"></i></div>
          <p class="small" style="margin-top:6px">${pr.done} dari ${pr.total} gerakan selesai</p>
        </div>
      </div>

      ${plan ? `<button class="card plan-card" data-plan>
          <div class="plan-h"><b>📅 Rencana minggu ini</b><span class="small muted">Ubah ›</span></div>
          <div class="plan-days">${plan.map((f, i) => { const F = FOCUS.find(x => x.id === f) || FOCUS[0]; return `<span class="pd ${i === wd ? "today" : ""} ${f === "istirahat" ? "rest" : ""}"><small>${dayShort(i)}</small><i>${F.label.split(" ")[0]}</i></span>`; }).join("")}</div>
        </button>` : `<button class="btn btn-ghost" data-plan style="margin-top:14px;width:100%">📅 Buat rencana mingguan</button>`}

      ${w.mode === "auto" && isRestDay() ? `<div class="card rest-card">
          <div style="font-size:36px">😴</div>
          <b>Hari istirahat sesuai rencana</b>
          <p class="small muted" style="margin:4px 0 10px">Otot tumbuh saat istirahat. Isi dengan kelenturan atau latihan napas ringan.</p>
          <div class="btn-row"><a class="btn" href="#/lentur">🤸 Kelenturan</a><a class="btn" href="#/napas">🫁 Napas</a></div>
          <button class="btn btn-ghost" data-trainanyway style="margin-top:8px">Tetap latihan hari ini</button>
        </div>` : ""}

      <div class="seg" style="margin-top:14px">
        <button data-mode="auto" class="${w.mode === "auto" ? "active" : ""}">✨ Rekomendasi</button>
        <button data-mode="custom" class="${w.mode === "custom" ? "active" : ""}">✏️ Custom</button>
      </div>

      ${w.mode === "auto" ? `
        <div class="btn-row" style="margin-top:10px">
          <button class="btn" data-prefs>${focus.label} · ${w.prefs.count} gerakan</button>
          <button class="btn" data-shuffle style="flex:0 0 auto;width:auto">🔄 Acak</button>
        </div>
        <p class="small muted" style="margin:8px 2px 0">Disusun otomatis dari gerakan yang sudah terbuka, rekor terakhirmu, dan otot yang paling lama tidak dilatih. Semua dihitung di HP, tanpa internet.</p>`
      : `<div class="btn-row" style="margin-top:10px"><a class="btn" href="#/latihan/susun">✏️ Edit susunan latihan</a></div>`}

      ${pr.all ? `<div class="card done-card">
          <div style="font-size:44px">🎉</div>
          <h3 style="margin:4px 0">Latihan hari ini selesai!</h3>
          <p class="muted small" style="margin:0 0 12px">Semua gerakan sudah tercatat di riwayat.</p>
          <button class="btn btn-primary" data-share>📤 Bagikan progres</button>
        </div>` : ""}

      ${t.items.length ? list : `<div class="card empty" style="margin-top:16px">
          ${w.mode === "custom" ? `Susunan latihanmu masih kosong.<br><br><a class="btn btn-primary" href="#/latihan/susun">＋ Susun latihan</a>`
          : "Belum ada gerakan yang bisa direkomendasikan. Coba ubah fokus latihan."}</div>`}
      <p class="small muted" style="text-align:center;margin-top:18px">Ketuk lingkaran setelah menyelesaikan tiap set. Timer istirahat berjalan otomatis, dan gerakan tercatat saat semua set selesai.</p>`;

    view.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
      w.mode = b.dataset.mode; S().save(); build(0); render(view);
    });
    const sh = view.querySelector("[data-shuffle]");
    if (sh) sh.onclick = () => {
      if (t.items.some(i => i.done.some(Boolean))) App.toast("Rencana diacak ulang");
      build((t.seed || 0) + 1); render(view);
    };
    view.querySelectorAll("[data-plan]").forEach(b => b.onclick = () => openPlan(view));
    const ta = view.querySelector("[data-trainanyway]");
    if (ta) ta.onclick = () => { w.prefs.override = { date: S().today(), focus: "seimbang" }; S().save(); build(0); render(view); };
    const pf = view.querySelector("[data-prefs]");
    if (pf) pf.onclick = () => openPrefs(view);
    const share = view.querySelector("[data-share]");
    if (share) share.onclick = () => App.Share.open();

    view.querySelectorAll(".wo-item").forEach(card => {
      const i = Number(card.dataset.i), item = t.items[i];
      card.querySelectorAll("[data-set]").forEach(b => b.onclick = () => completeSet(item, Number(b.dataset.set), view));
      const rm = card.querySelector("[data-remove]");
      rm.onclick = () => { t.items.splice(i, 1); S().save(true); render(view); };
      const sw = card.querySelector("[data-swap]");
      if (sw) sw.onclick = () => {
        const alt = recommend({ seed: Date.now() % 1000, exclude: t.items.map(x => x.ex) }).find(x => x.phase === "main");
        if (!alt) { App.toast("Tidak ada gerakan pengganti"); return; }
        t.items[i] = alt; S().save(true); render(view);
        App.toast(App.t("Diganti dengan") + " " + S().byId[alt.ex].nama);
      };
    });
  }

  function openPrefs(view) {
    const w = S().state.workout;
    let focus = w.prefs.focus, count = w.prefs.count;
    App.sheet.open(`
      <h3 class="sheet-title">Atur rekomendasi</h3>
      <p class="muted small" style="margin:0 0 8px">Fokus latihan hari ini</p>
      <div class="options" id="focusOpts" style="margin-top:0">
        ${FOCUS.filter(f => f.id !== "istirahat").map(f => `<button class="option ${f.id === focus ? "sel" : ""}" data-f="${f.id}"><span><b>${f.label}</b><br><span class="small muted" style="font-weight:500">${f.desc}</span></span></button>`).join("")}
      </div>
      <label class="field"><span>Jumlah gerakan inti</span>
        <div class="stepper"><button type="button" data-c="-1">−</button><input class="input" id="cnt" readonly value="${count}"><button type="button" data-c="1">+</button></div>
      </label>
      <div class="btn-col"><button class="btn btn-primary" data-ok>Susun ulang latihan</button></div>`, body => {
      body.querySelectorAll("[data-f]").forEach(b => b.onclick = () => {
        focus = b.dataset.f;
        body.querySelectorAll("[data-f]").forEach(x => x.classList.toggle("sel", x === b));
      });
      body.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
        count = Math.min(6, Math.max(3, count + Number(b.dataset.c)));
        body.querySelector("#cnt").value = count;
      });
      body.querySelector("[data-ok]").onclick = () => {
        Object.assign(w.prefs, { focus, count }); if (w.prefs.plan) w.prefs.override = { date: S().today(), focus }; S().save(); App.sheet.close(); build(0); render(view);
      };
    });
  }

  /* ---------- rencana mingguan ---------- */
  function openPlan(view) {
    const w = S().state.workout;
    let plan = (w.prefs.plan || PLAN_TPL[3]).slice();
    const opts = f => FOCUS.map(x => `<option value="${x.id}" ${x.id === f ? "selected" : ""}>${x.label}</option>`).join("");
    const draw = body => {
      body.querySelector("#planRows").innerHTML = plan.map((f, i) => `<label class="plan-row"><span>${dayLong(i)}</span>
        <select class="input" data-d="${i}">${opts(f)}</select></label>`).join("");
      body.querySelectorAll("[data-d]").forEach(s => s.onchange = () => { plan[Number(s.dataset.d)] = s.value; });
      body.querySelector("#planCount").textContent = plan.filter(f => f !== "istirahat").length;
    };
    App.sheet.open(`
      <h3 class="sheet-title">📅 Rencana mingguan</h3>
      <p class="small muted" style="margin:0 0 8px">Tiap hari punya fokus. Latihan harian otomatis mengikuti rencana ini.</p>
      <p class="small" style="margin:0 0 6px"><b>Pilih cepat:</b></p>
      <div class="br-opts" style="margin-top:0">${[2, 3, 4, 5, 6].map(n => `<button class="fchip" data-tpl="${n}">${n}× seminggu</button>`).join("")}</div>
      <div id="planRows" style="margin-top:12px"></div>
      <p class="small muted"><span id="planCount"></span> hari latihan per minggu</p>
      <div class="btn-col"><button class="btn btn-primary" data-ok>Simpan rencana</button>
        ${w.prefs.plan ? `<button class="btn btn-ghost" data-clear>Hapus rencana</button>` : ""}</div>`, body => {
      draw(body);
      body.querySelectorAll("[data-tpl]").forEach(b => b.onclick = () => { plan = PLAN_TPL[b.dataset.tpl].slice(); draw(body); });
      body.querySelector("[data-ok]").onclick = () => { w.prefs.plan = plan; w.prefs.override = null; S().save(); App.sheet.close(); build(0); render(view); App.Reminder && App.Reminder.persist && App.Reminder.persist(); };
      const cl = body.querySelector("[data-clear]");
      if (cl) cl.onclick = () => { w.prefs.plan = null; w.prefs.override = null; S().save(); App.sheet.close(); build(0); render(view); };
    });
  }

  /* ---------- penyusun latihan custom ---------- */
  function renderEditor(view) {
    App.setTitle("Susun Latihan");
    const w = S().state.workout;
    const rows = w.custom.map((c, i) => {
      const ex = S().byId[c.ex]; if (!ex) return "";
      return `<div class="wo-item" data-i="${i}">
        <div class="wo-top"><b>${i + 1}. ${App.esc(ex.nama)}</b>
          <span class="ed-move">
            <button class="icon-btn sm" data-up ${i === 0 ? "disabled" : ""} aria-label="Naikkan">▲</button>
            <button class="icon-btn sm" data-down ${i === w.custom.length - 1 ? "disabled" : ""} aria-label="Turunkan">▼</button>
            <button class="icon-btn sm" data-del aria-label="Hapus">✕</button>
          </span></div>
        <div class="two-col" style="margin-top:8px">
          <div class="mini-step"><span class="small muted">Set</span><div><button data-k="sets" data-d="-1">−</button><b>${c.sets}</b><button data-k="sets" data-d="1">+</button></div></div>
          <div class="mini-step"><span class="small muted">${ex.tipe === "tahan" ? "Detik" : "Repetisi"}</span><div><button data-k="value" data-d="-1">−</button><b>${c.value}</b><button data-k="value" data-d="1">+</button></div></div>
        </div></div>`;
    }).join("");
    view.innerHTML = `
      <p class="muted" style="margin-top:16px">Susun daftar gerakan favoritmu. Susunan ini dipakai setiap kali mode <b>Custom</b> dipilih.</p>
      ${rows || `<div class="card empty">Belum ada gerakan. Tambahkan di bawah.</div>`}
      <div class="btn-col">
        <button class="btn" data-add>＋ Tambah gerakan</button>
        <button class="btn" data-fromauto>✨ Salin dari rekomendasi hari ini</button>
        <button class="btn btn-primary" data-save ${w.custom.length ? "" : "disabled"}>Simpan & mulai latihan</button>
      </div>`;
    view.querySelectorAll(".wo-item").forEach(row => {
      const i = Number(row.dataset.i), c = w.custom[i], ex = S().byId[c.ex];
      const up = row.querySelector("[data-up]"), dn = row.querySelector("[data-down]");
      up.onclick = () => { [w.custom[i - 1], w.custom[i]] = [w.custom[i], w.custom[i - 1]]; S().save(); renderEditor(view); };
      dn.onclick = () => { [w.custom[i + 1], w.custom[i]] = [w.custom[i], w.custom[i + 1]]; S().save(); renderEditor(view); };
      row.querySelector("[data-del]").onclick = () => { w.custom.splice(i, 1); S().save(); renderEditor(view); };
      row.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
        const k = b.dataset.k, step = k === "value" && ex.tipe === "tahan" ? 5 : 1;
        c[k] = Math.max(1, Math.min(k === "sets" ? 10 : 600, c[k] + Number(b.dataset.d) * step));
        S().save(); renderEditor(view);
      });
    });
    view.querySelector("[data-add]").onclick = () => openPicker(view);
    view.querySelector("[data-fromauto]").onclick = () => {
      const items = recommend({ seed: 0 }).filter(i => i.phase !== "cool");
      items.forEach(it => { if (!w.custom.some(c => c.ex === it.ex)) w.custom.push({ ex: it.ex, sets: it.sets, value: it.value }); });
      S().save(); renderEditor(view); App.toast(items.length + " gerakan disalin");
    };
    view.querySelector("[data-save]").onclick = () => {
      w.mode = "custom"; S().save(); build(0); location.hash = "#/latihan";
    };
  }

  function openPicker(view) {
    const w = S().state.workout;
    App.sheet.open(`
      <h3 class="sheet-title">Tambah gerakan</h3>
      <input class="input" id="pickQ" type="search" placeholder="Cari nama gerakan…" autocomplete="off">
      <div id="pickList" class="pick-list"></div>
      <div class="btn-col"><button class="btn btn-primary" data-done>Selesai</button></div>`, body => {
      const q = body.querySelector("#pickQ"), list = body.querySelector("#pickList");
      const draw = () => {
        const term = q.value.trim().toLowerCase();
        const res = window.EXERCISES.filter(e => !term || e.nama.toLowerCase().includes(term) || App.catName(e.kategori).toLowerCase().includes(term))
          .sort((a, b) => ({ open: 0, mastered: 1, locked: 2 }[S().status(a.id)] - { open: 0, mastered: 1, locked: 2 }[S().status(b.id)]) || a.level - b.level)
          .slice(0, 40);
        list.innerHTML = res.map(e => {
          const added = w.custom.some(c => c.ex === e.id);
          return `<button class="pick ${S().status(e.id)}" data-id="${e.id}" ${added ? "disabled" : ""}>
            <span class="dot"></span><span class="pk-n">${App.esc(e.nama)}<br><span class="small muted">${App.esc(App.catName(e.kategori))} · Lv ${e.level}</span></span>
            <span class="pk-a">${added ? "✓" : "＋"}</span></button>`;
        }).join("") || `<p class="muted">Tidak ditemukan.</p>`;
        list.querySelectorAll("[data-id]").forEach(b => b.onclick = () => {
          const ex = S().byId[b.dataset.id], pv = planValue(ex);
          w.custom.push({ ex: ex.id, sets: pv.sets, value: pv.value }); S().save();
          App.toast(App.t("Ditambahkan:") + " " + ex.nama); draw(); renderEditor(view);
        });
      };
      q.oninput = draw; draw();
      body.querySelector("[data-done]").onclick = () => { App.sheet.close(); renderEditor(view); };
    });
  }

  App.Workout = { render, recommend, parseTarget, group, progressOf, ensureToday, todayFocus, isRestDay, weekday, needs, hasEquip, EQUIP, PLAN_TPL, FOCUS };
})();
