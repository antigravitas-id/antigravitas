/* Makan: kebutuhan gizi harian, catatan makan, air minum, dan saran menu.
 * Semua saran dihitung dengan aturan sederhana di HP (bukan AI, tanpa internet).
 * Nilai gizi makanan adalah perkiraan, lihat data/foods.js. */
(function () {
  const S = () => App.Store;
  const N = () => S().state.nutrition;
  const MEALS = [
    { id: "sarapan", nama: "Sarapan", ikon: "🌅" },
    { id: "siang",   nama: "Makan siang", ikon: "☀️" },
    { id: "malam",   nama: "Makan malam", ikon: "🌙" },
    { id: "camilan", nama: "Camilan", ikon: "🍎" }
  ];
  const ACT = [
    { v: 1, label: "Jarang bergerak", desc: "kerja duduk, hampir tidak olahraga", f: 1.2 },
    { v: 2, label: "Ringan", desc: "olahraga 1–3× seminggu", f: 1.375 },
    { v: 3, label: "Sedang", desc: "olahraga 3–5× seminggu", f: 1.55 },
    { v: 4, label: "Berat", desc: "olahraga 6–7× seminggu / kerja fisik", f: 1.725 }
  ];
  const GOALS = [
    { v: "turun", label: "🔥 Turunkan lemak" },
    { v: "jaga",  label: "⚖️ Jaga berat" },
    { v: "naik",  label: "💪 Tambah otot" }
  ];
  const fmt = n => Math.round(n).toLocaleString(App.locale);
  const r1 = n => Math.round(n * 10) / 10;

  let curDate = null;      // tanggal yang sedang dilihat
  let tab = "catat";       // "catat" | "menu"

  /* ---------- data ---------- */
  function foods() { return window.FOODS.concat(N().custom); }
  function food(id) { return foods().find(f => f.id === id) || null; }
  function day(date, create) {
    const d = N().days[date];
    if (d || !create) return d || { items: [], water: 0 };
    return (N().days[date] = { items: [], water: 0 });
  }
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function addItem(date, foodId, qty, meal) {
    const d = day(date, true);
    d.items.push({ id: newId(), food: foodId, qty, meal });
    S().save();
  }
  function removeItem(date, itemId) {
    const d = day(date, true);
    d.items = d.items.filter(i => i.id !== itemId);
    N().deleted.push(itemId);
    N().deleted = N().deleted.slice(-3000);
    S().save();
  }
  function totals(items) {
    const t = { k: 0, p: 0, c: 0, f: 0 };
    items.forEach(it => {
      const f = food(it.food); if (!f) return;
      ["k", "p", "c", "f"].forEach(x => { t[x] += (f[x] || 0) * it.qty; });
    });
    return t;
  }

  /* ---------- kebutuhan harian (rumus Mifflin-St Jeor) ---------- */
  function targets(pr) {
    pr = pr || N().profile;
    if (!pr) return null;
    const male = pr.sex === "l";
    const bmr = 10 * pr.weight + 6.25 * pr.height - 5 * pr.age + (male ? 5 : -161);
    const act = (ACT.find(a => a.v === pr.activity) || ACT[1]).f;
    const tdee = bmr * act;
    let k = pr.goal === "turun" ? tdee * 0.85 : pr.goal === "naik" ? tdee + 300 : tdee;
    k = Math.max(k, male ? 1500 : 1200);
    k = Math.round(k / 10) * 10;
    const p = Math.round(pr.weight * (pr.goal === "turun" ? 2.0 : pr.goal === "naik" ? 1.8 : 1.6));
    const f = Math.round((k * 0.25) / 9);
    const c = Math.max(0, Math.round((k - p * 4 - f * 9) / 4));
    const water = Math.max(8, Math.round((pr.weight * 35) / 250));
    return { k, p, c, f, water, bmr: Math.round(bmr), tdee: Math.round(tdee) };
  }
  const DEFAULT_T = { k: 2000, p: 90, c: 260, f: 55, water: 8 };

  /* ---------- angka acak yang tetap per hari (agar saran tidak berubah tiap dibuka) ---------- */
  function rng(seedStr) {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619); }
    return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];

  /* ---------- saran menu sehari ---------- */
  const SLOTS = {
    sarapan: [
      { slot: "pagi-pokok", pool: ["oatmeal", "roti-gandum", "roti-tawar", "nasi-putih", "ubi-rebus", "jagung-rebus", "nasi-uduk"] },
      { slot: "pagi-protein", pool: ["telur-rebus", "telur-dadar", "telur-ceplok", "susu-low-fat", "yogurt", "tempe-kukus", "susu-kedelai", "tahu-kukus"] },
      { slot: "buah", pool: ["pisang", "pepaya", "apel", "jeruk", "semangka", "melon", "mangga", "buah-naga", "jambu-biji"] }
    ],
    siang: [
      { slot: "pokok", pool: ["nasi-putih", "nasi-merah", "kentang-rebus", "nasi-putih", "lontong"], staple: true },
      { slot: "hewani", pool: ["dada-ayam", "ayam-bakar", "ikan-bakar", "ikan-goreng", "pindang-tongkol", "lele-goreng", "telur-rebus", "udang", "daging-sapi", "tuna-kaleng"], meat: true },
      { slot: "nabati", pool: ["tempe-kukus", "tahu-kukus", "tempe-goreng", "tahu-goreng", "tempe-orek"] },
      { slot: "sayur", pool: ["sayur-bening", "sayur-asem", "sayur-sop", "tumis-kangkung", "capcay", "brokoli", "urap"] }
    ],
    malam: [
      { slot: "pokok", pool: ["nasi-putih", "nasi-merah", "kentang-rebus", "ubi-rebus"], staple: true },
      { slot: "hewani", pool: ["dada-ayam", "ikan-bakar", "pindang-tongkol", "telur-rebus", "ayam-bakar", "udang", "teri", "tuna-kaleng"], meat: true },
      { slot: "sayur", pool: ["sayur-bening", "sayur-sop", "tumis-kangkung", "capcay", "brokoli", "lalapan", "sayur-asem"] }
    ],
    camilan: [
      { slot: "camilan", pool: ["pisang", "yogurt", "kacang-tanah", "almond", "edamame", "susu-kedelai", "pepaya", "jambu-biji", "bubur-kacang-hijau"] }
    ]
  };
  const BOOST = { hemat: ["telur-rebus", "tempe-kukus", "tahu-kukus", "susu-kedelai", "putih-telur"], biasa: ["telur-rebus", "yogurt", "susu-low-fat", "edamame", "whey", "tempe-kukus"] };

  function poolFor(pool, budget, used) {
    let list = pool.filter(id => food(id) && !used.has(id));
    if (budget === "hemat") { const h = list.filter(id => food(id).hemat); if (h.length) list = h; }
    return list.length ? list : pool.filter(id => food(id));
  }

  function buildMenu(date, budget, seed) {
    const T = targets() || DEFAULT_T;
    const rnd = rng(date + "|" + budget + "|" + seed);
    const used = new Set();
    const meals = {};
    MEALS.forEach(m => {
      meals[m.id] = SLOTS[m.id].map(s => {
        const id = pick(poolFor(s.pool, budget, used), rnd);
        used.add(id);
        return { slot: s.slot, food: id, qty: 1, staple: !!s.staple, meat: !!s.meat };
      });
    });
    fitMenu(meals, T, budget, rnd);
    return { date, budget, seed, meals };
  }

  /* Sesuaikan porsi agar mendekati target protein & kalori */
  function fitMenu(meals, T, budget, rnd) {
    const all = () => Object.values(meals).flat();
    const tot = () => totals(all());
    // kalori: atur porsi makanan pokok (kelipatan ½)
    function fitStaples() {
    const scal = all().filter(x => x.staple || x.slot === "pagi-pokok");
    const maxQ = x => (x.slot === "pagi-pokok" || /kentang|ubi|singkong|jagung/.test(x.food) ? 2 : 3);
    for (let i = 0; i < 40; i++) {
      const diff = T.k - tot().k;
      if (Math.abs(diff) < 100) break;
      const up = diff > 0;
      const c = scal.filter(x => up ? x.qty + 0.5 <= maxQ(x) : x.qty - 0.5 >= 0.5);
      if (!c.length) break;
      const s = c.sort((a, b) => up ? a.qty - b.qty : b.qty - a.qty)[0];
      s.qty += up ? 0.5 : -0.5;
    }
    }
    fitStaples();
    // 1) protein: perbesar lauk hewani, lalu tambah camilan protein
    for (let i = 0; i < 6 && tot().p < T.p * 0.9; i++) {
      const meat = all().filter(x => x.meat && x.qty < 2.5).sort((a, b) => a.qty - b.qty)[0];
      if (meat) meat.qty += 0.5;
      else break;
    }
    for (let i = 0; i < 3 && tot().p < T.p * 0.9; i++) {
      const full = new Set(meals.camilan.filter(x => x.qty >= 3).map(x => x.food));
      const opts = (BOOST[budget] || BOOST.biasa).filter(x => !full.has(x));
      if (!opts.length) break;
      // kalori sudah mepet → pilih yang proteinnya paling padat (putih telur, tahu, whey)
      const dense = opts.slice().sort((x, y) => food(y).p / food(y).k - food(x).p / food(x).k).slice(0, 2);
      const id = pick(tot().k >= T.k * 0.8 ? dense : opts, rnd);
      const f = food(id);
      const need = T.p - tot().p;
      const qty = Math.min(3, Math.max(1, Math.round(need / Math.max(1, f.p))));
      const ex = meals.camilan.find(x => x.food === id);
      if (ex) ex.qty = Math.min(4, ex.qty + qty); else meals.camilan.push({ slot: "boost", food: id, qty });
    }
    fitStaples();
    // 3) masih kurang kalori → tambah camilan berenergi
    const ENERGY = ["pisang", "kacang-tanah", "susu-sapi", "susu-kedelai", "roti-gandum", "bubur-kacang-hijau", "ubi-rebus", "alpukat"];
    for (let i = 0; i < 4 && T.k - tot().k > 150; i++) {
      const used = new Set(all().map(x => x.food));
      const id = pick(poolFor(ENERGY, budget, used), rnd), f = food(id);
      const qty = Math.min(2, Math.max(1, Math.round((T.k - tot().k) / f.k * 2) / 2));
      meals.camilan.push({ slot: "energi", food: id, qty });
    }
    // 4) kelebihan kalori → buang camilan biasa, lalu kecilkan lauk selama protein masih cukup
    if (tot().k - T.k > 150) {
      const i = meals.camilan.findIndex(x => x.slot === "camilan");
      const ck = i >= 0 ? food(meals.camilan[i].food).k * meals.camilan[i].qty : 0;
      if (i >= 0 && tot().k - ck >= T.k * 0.92) {
        if (meals.camilan.length > 1) meals.camilan.splice(i, 1);
        else meals.camilan[i] = { slot: "camilan", food: "jeruk", qty: 1 };
      }
    }
    for (let i = 0; i < 6 && tot().k - T.k > 150; i++) {
      const m = all().filter(x => x.meat && x.qty > 1).sort((a, b) => b.qty - a.qty)[0];
      if (!m || tot().p - food(m.food).p * 0.5 < T.p * 0.85) break;
      m.qty -= 0.5;
    }
  }

  function ensureMenu(date) {
    const n = N();
    if (!n.menu || n.menu.date !== date || n.menu.budget !== n.budget) {
      n.menu = buildMenu(date, n.budget, (n.menu && n.menu.date === date) ? n.menu.seed : 0);
      S().save(true);
    }
    return n.menu;
  }

  /* ---------- saran cepat dari sisa kebutuhan ---------- */
  function quickTip(date, T, eaten) {
    const rk = T.k - eaten.k, rp = T.p - eaten.p;
    const rnd = rng(date + "|tip|" + eaten.k.toFixed(0));
    const budget = N().budget;
    if (rk <= 50) return { text: `Kalori hari ini sudah tercapai${rk < -150 ? ` (lebih ${fmt(-rk)} kkal)` : ""}. Kalau masih lapar, pilih sayur atau buah yang rendah kalori.`, items: [{ food: "lalapan", qty: 1 }, { food: "semangka", qty: 1 }] };
    if (rp >= 10) {
      let cands = foods().filter(f => f.p * 4 / Math.max(1, f.k) >= 0.3 && f.k > 0 && f.kat !== "jadi");
      if (budget === "hemat") { const h = cands.filter(f => f.hemat); if (h.length) cands = h; }
      cands = cands.map(f => ({ f, s: (f.p * 4) / f.k + rnd() * 0.35 })).sort((a, b) => b.s - a.s).map(x => x.f);
      const items = []; let p = 0, k = 0;
      for (const f of cands) {
        if (items.length >= 2 || p >= rp * 0.8) break;
        if (k + f.k > rk) continue;
        const qty = Math.max(1, Math.min(2, Math.floor((rp - p) / Math.max(1, f.p)) || 1));
        if (k + f.k * qty > rk) continue;
        items.push({ food: f.id, qty }); p += f.p * qty; k += f.k * qty;
      }
      return { text: `Protein masih kurang <b>${fmt(rp)} g</b>, sisa kalori <b>${fmt(rk)} kkal</b>. Coba tambahkan:`, items, sum: { p, k } };
    }
    return { text: `Protein sudah hampir tercapai 👍 Sisa <b>${fmt(rk)} kkal</b>: lengkapi dengan sayur dan buah.`, items: [{ food: pick(["sayur-bening", "brokoli", "sayur-sop", "tumis-kangkung"], rnd), qty: 1 }, { food: pick(["pisang", "pepaya", "jeruk", "apel"], rnd), qty: 1 }] };
  }
  function mealNow() {
    const h = new Date().getHours();
    return h < 10 ? "sarapan" : h < 15 ? "siang" : h < 18 ? "camilan" : "malam";
  }

  /* ---------- tampilan ---------- */
  function ring(val, target) {
    const R = 52, C = 2 * Math.PI * R, pct = target ? Math.min(1, val / target) : 0;
    return `<svg viewBox="0 0 120 120" class="kc-ring" aria-hidden="true">
      <circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--surface-2)" stroke-width="10"/>
      <circle cx="60" cy="60" r="${R}" fill="none" stroke="${val > target * 1.1 ? "var(--danger)" : "var(--accent)"}" stroke-width="10" stroke-linecap="round"
        stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 60 60)"/>
    </svg>`;
  }
  function macroRow(label, v, t) {
    return `<div class="mac"><div class="mac-h"><span>${label}</span><b>${fmt(v)}${t ? ` / ${fmt(t)}` : ""} g</b></div>
      <span class="bar"><i style="width:${t ? Math.min(100, (v / t) * 100) : 0}%"></i></span></div>`;
  }
  function qtyText(q) { return q === 0.5 ? "½" : String(q).replace(".5", "½").replace(/^0½/, "½"); }
  function itemLine(f, qty) { return `${qtyText(qty)} × ${App.esc(f.porsi)}`; }

  function render(view, p) {
    if (p[0] === "profil") return renderProfile(view);
    const today = S().today();
    if (!curDate || curDate > today) curDate = today;
    const d = day(curDate);
    const T = targets();
    const TT = T || DEFAULT_T;
    const eaten = totals(d.items);
    const isToday = curDate === today;
    const dateLabel = isToday ? "Hari ini" : App.fmtDate(curDate);

    let body = "";
    if (tab === "catat") {
      const tip = isToday && T ? quickTip(curDate, T, eaten) : null;
      body = `
        ${tip ? `<div class="card tip-card">
          <div class="small" style="font-weight:800;color:var(--accent-text)">✨ SARAN SEKARANG</div>
          <p style="margin:6px 0 0">${tip.text}</p>
          ${tip.items.length ? `<div class="tip-items">${tip.items.map(it => { const f = food(it.food); return f ? `
            <button class="tip-it" data-add-food="${f.id}" data-qty="${it.qty}"><span><b>${App.esc(f.nama)}</b><small>${itemLine(f, it.qty)} · ${fmt(f.k * it.qty)} kkal · ${r1(f.p * it.qty)} g protein</small></span><i>＋</i></button>` : ""; }).join("")}</div>` : ""}
        </div>` : ""}
        ${MEALS.map(m => {
          const its = d.items.filter(i => i.meal === m.id);
          const t = totals(its);
          return `<div class="meal">
            <div class="meal-h"><h3>${m.ikon} ${m.nama}</h3><span class="small muted">${its.length ? fmt(t.k) + " kkal" : ""}</span></div>
            ${its.map(it => { const f = food(it.food); if (!f) return ""; return `<div class="fd-row">
              <div class="fd-main"><b>${App.esc(f.nama)}</b><small>${itemLine(f, it.qty)}</small></div>
              <div class="fd-num"><b>${fmt(f.k * it.qty)}</b><small>${r1(f.p * it.qty)} g P</small></div>
              <button class="del" data-del="${it.id}" aria-label="Hapus">×</button></div>`; }).join("")}
            <button class="btn btn-ghost meal-add" data-add="${m.id}">＋ Tambah ${m.nama.toLowerCase()}</button>
          </div>`;
        }).join("")}
        <div class="section"><div class="card" id="kcalChart"></div></div>`;
    } else {
      const menu = ensureMenu(curDate);
      const mt = totals(Object.values(menu.meals).flat());
      body = `
        <div class="btn-row" style="margin-top:12px">
          <div class="seg" style="margin:0;flex:1">
            <button data-budget="hemat" class="${N().budget === "hemat" ? "active" : ""}">💰 Hemat</button>
            <button data-budget="biasa" class="${N().budget === "biasa" ? "active" : ""}">🍽️ Biasa</button>
          </div>
          <button class="btn" data-reroll style="flex:0 0 auto;width:auto">🔄 Acak</button>
        </div>
        <p class="small muted" style="margin:8px 2px 0">Menu disusun agar mendekati target${T ? "mu" : " umum (isi profil supaya lebih pas)"}: <b>${fmt(mt.k)}</b> / ${fmt(TT.k)} kkal · protein <b>${fmt(mt.p)}</b> / ${fmt(TT.p)} g.</p>
        ${MEALS.map(m => {
          const its = menu.meals[m.id] || [];
          const t = totals(its);
          return `<div class="meal">
            <div class="meal-h"><h3>${m.ikon} ${m.nama}</h3><span class="small muted">${fmt(t.k)} kkal · ${fmt(t.p)} g P</span></div>
            ${its.map((it, i) => { const f = food(it.food); if (!f) return ""; return `<div class="fd-row">
              <div class="fd-main"><b>${App.esc(f.nama)}</b><small>${itemLine(f, it.qty)} · ${fmt(f.k * it.qty)} kkal</small></div>
              <button class="link-btn" data-swap="${m.id}:${i}">🔄 Ganti</button></div>`; }).join("")}
            <button class="btn btn-outline-ok meal-add" data-use="${m.id}">✓ Catat sebagai ${m.nama.toLowerCase()} ${isToday ? "hari ini" : ""}</button>
          </div>`;
        }).join("")}`;
    }

    view.innerHTML = `
      <div class="day-nav">
        <button class="icon-btn" data-day="-1" aria-label="Hari sebelumnya"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
        <b>${dateLabel}</b>
        <button class="icon-btn" data-day="1" aria-label="Hari berikutnya" ${isToday ? "disabled style='opacity:.3'" : ""}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>

      ${T ? "" : `<a class="card prof-cta" href="#/makan/profil"><span style="font-size:28px">🧮</span><span><b>Hitung kebutuhan gizimu</b><small>Isi berat, tinggi & tujuan supaya target dan saran makan pas untukmu.</small></span></a>`}

      <div class="card kc-card">
        <div class="kc-ring-w">${ring(eaten.k, TT.k)}
          <div class="kc-c"><b>${fmt(eaten.k)}</b><small>/ ${fmt(TT.k)} kkal</small></div>
        </div>
        <div class="kc-mac">
          ${macroRow("Protein", eaten.p, TT.p)}
          ${macroRow("Karbo", eaten.c, TT.c)}
          ${macroRow("Lemak", eaten.f, TT.f)}
        </div>
      </div>
      <p class="small muted" style="margin:6px 2px 0">${eaten.k <= TT.k ? `Sisa <b>${fmt(TT.k - eaten.k)} kkal</b>` : `Lebih <b>${fmt(eaten.k - TT.k)} kkal</b> dari target`}${T ? "" : " · target umum"} · <a href="#/makan/profil" style="color:var(--accent-text);font-weight:700">${T ? "Ubah profil" : "Isi profil"}</a></p>

      <div class="card water">
        <div style="flex:1"><b>💧 Air minum</b><div class="drops">${Array.from({ length: Math.max(TT.water, d.water) }, (_, i) => `<i class="${i < d.water ? "on" : ""}"></i>`).join("")}</div>
          <small class="muted">${d.water} dari ${TT.water} gelas (250 ml)</small></div>
        <button class="w-btn" data-water="-1" aria-label="Kurangi gelas">−</button>
        <button class="w-btn plus" data-water="1" aria-label="Tambah gelas">＋</button>
      </div>

      ${curDate === today ? App.Body.card() : ""}

      <div class="seg" style="margin-top:14px">
        <button data-tab="catat" class="${tab === "catat" ? "active" : ""}">📋 Catatan</button>
        <button data-tab="menu" class="${tab === "menu" ? "active" : ""}">✨ Menu saran</button>
      </div>
      ${body}
      <p class="small muted" style="margin:18px 2px 0;text-align:center">Nilai gizi adalah perkiraan per porsi umum. Saran dihitung otomatis di HP, bukan nasihat medis/ahli gizi.</p>`;

    // --- event ---
    view.querySelectorAll("[data-day]").forEach(b => b.onclick = () => {
      const [y, m, dd] = curDate.split("-").map(Number);
      const nd = S().dateKey(new Date(y, m - 1, dd + Number(b.dataset.day)));
      if (nd <= today) { curDate = nd; render(view, p); }
    });
    view.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { tab = b.dataset.tab; render(view, p); });
    App.Body.wire(view, () => render(view, p));
    view.querySelectorAll("[data-water]").forEach(b => b.onclick = () => {
      const dd = day(curDate, true);
      dd.water = Math.max(0, Math.min(30, dd.water + Number(b.dataset.water)));
      S().save(); render(view, p);
      if (dd.water === TT.water && b.dataset.water === "1") App.toast("💧 Target air minum tercapai!");
    });
    view.querySelectorAll("[data-add]").forEach(b => b.onclick = () => openPicker(b.dataset.add, () => render(view, p)));
    view.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { removeItem(curDate, b.dataset.del); render(view, p); });
    view.querySelectorAll("[data-add-food]").forEach(b => b.onclick = () => {
      const f = food(b.dataset.addFood);
      addItem(curDate, f.id, Number(b.dataset.qty), mealNow());
      App.toast(`✓ ${f.nama} dicatat`); render(view, p);
    });
    view.querySelectorAll("[data-budget]").forEach(b => b.onclick = () => { N().budget = b.dataset.budget; S().save(); render(view, p); });
    const rr = view.querySelector("[data-reroll]");
    if (rr) rr.onclick = () => { const m = N().menu; N().menu = buildMenu(curDate, N().budget, (m ? m.seed : 0) + 1); S().save(true); render(view, p); };
    view.querySelectorAll("[data-swap]").forEach(b => b.onclick = () => {
      const [meal, i] = b.dataset.swap.split(":");
      const it = N().menu.meals[meal][Number(i)];
      const slotDef = SLOTS[meal].find(s => s.slot === it.slot);
      const used = new Set(Object.values(N().menu.meals).flat().map(x => x.food));
      const pool = slotDef ? slotDef.pool : (BOOST[N().budget] || BOOST.biasa);
      const options = poolFor(pool, N().budget, used);
      it.food = options[Math.floor(Math.random() * options.length)];
      S().save(true); render(view, p);
    });
    view.querySelectorAll("[data-use]").forEach(b => b.onclick = () => {
      const meal = b.dataset.use;
      (N().menu.meals[meal] || []).forEach(it => addItem(curDate, it.food, it.qty, meal));
      App.toast("✓ Menu dicatat"); tab = "catat"; render(view, p);
    });

    const ch = view.querySelector("#kcalChart");
    if (ch) {
      const data = [];
      for (let i = 6; i >= 0; i--) {
        const dt = new Date(); dt.setDate(dt.getDate() - i);
        const k = S().dateKey(dt);
        data.push({ label: dt.toLocaleDateString(App.locale, { weekday: "short" }), value: Math.round(totals(day(k).items).k), date: k });
      }
      App.Charts.bars(ch, data, { title: "Kalori 7 hari terakhir", fmt: x => `${App.fmtDate(x.date)}: <b>${fmt(x.value)}</b> kkal${T ? ` (target ${fmt(T.k)})` : ""}` });
    }
  }

  /* ---------- pemilih makanan ---------- */
  function openPicker(meal, done) {
    let q = "", grp = "semua";
    const mealName = MEALS.find(m => m.id === meal).nama;
    const recent = () => {
      const seen = [], days = Object.keys(N().days).sort().reverse().slice(0, 14);
      days.forEach(k => N().days[k].items.slice().reverse().forEach(it => { if (!seen.includes(it.food) && food(it.food)) seen.push(it.food); }));
      return seen.slice(0, 12);
    };
    App.sheet.open(`
      <h3 class="sheet-title">Tambah ke ${App.esc(mealName.toLowerCase())}</h3>
      <div class="search-box" style="margin-top:4px"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input class="input" id="fq" type="search" placeholder="Cari makanan… (nasi, telur, tempe)" autocomplete="off"></div>
      <div class="filter-chips" id="fg"></div>
      <div class="pick-list" id="fl"></div>
      <button class="btn btn-ghost" id="fcustom" style="margin-top:10px">＋ Buat makanan sendiri</button>`, body => {
      const list = body.querySelector("#fl"), gEl = body.querySelector("#fg");
      const groups = [{ id: "semua", nama: "Semua" }, { id: "terakhir", nama: "🕘 Terakhir" }].concat(window.FOOD_GROUPS.map(g => ({ id: g.id, nama: g.ikon + " " + g.nama }))).concat(N().custom.length ? [{ id: "custom", nama: "⭐ Buatanku" }] : []);
      function draw() {
        gEl.innerHTML = groups.map(g => `<button class="fchip ${grp === g.id ? "active" : ""}" data-g="${g.id}">${App.esc(g.nama)}</button>`).join("");
        gEl.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { grp = b.dataset.g; draw(); });
        let arr;
        if (grp === "terakhir") arr = recent().map(food);
        else if (grp === "custom") arr = N().custom.slice();
        else arr = foods().filter(f => grp === "semua" || f.kat === grp);
        const qq = q.trim().toLowerCase();
        if (qq) arr = foods().filter(f => f.nama.toLowerCase().includes(qq));
        list.innerHTML = arr.length ? arr.map(f => `<button class="pick" data-f="${f.id}">
            <span class="pk-n">${App.esc(f.nama)}<small class="muted" style="display:block;font-weight:500">${App.esc(f.porsi)} · ${fmt(f.k)} kkal · ${r1(f.p)} g protein</small></span>
            <span class="pk-a">＋</span></button>`).join("")
          : `<div class="empty">${grp === "terakhir" && !qq ? "Belum ada makanan yang dicatat." : "Tidak ketemu. Coba kata lain atau buat makanan sendiri."}</div>`;
        list.querySelectorAll("[data-f]").forEach(b => b.onclick = () => openQty(food(b.dataset.f), meal, done));
      }
      body.querySelector("#fq").oninput = e => { q = e.target.value; draw(); };
      body.querySelector("#fcustom").onclick = () => openCustom(meal, done);
      draw();
    });
  }

  function openQty(f, meal, done) {
    let qty = 1;
    App.sheet.open(`
      <h3 class="sheet-title">${App.esc(f.nama)}</h3>
      <p class="muted" style="margin:0">1 porsi = ${App.esc(f.porsi)}</p>
      <label class="field"><span>Jumlah porsi</span>
        <div class="stepper"><button type="button" data-d="-1" aria-label="Kurangi">−</button>
          <input class="input" id="qv" readonly value="1"><button type="button" data-d="1" aria-label="Tambah">+</button></div></label>
      <div class="best" id="qn" style="margin-top:14px"></div>
      <div class="btn-col"><button class="btn btn-primary" id="qok">Tambah</button><button class="btn btn-ghost" id="qback">Kembali</button></div>`, body => {
      const upd = () => {
        body.querySelector("#qv").value = qtyText(qty);
        body.querySelector("#qn").innerHTML = `<div><b>${fmt(f.k * qty)}</b><small>kkal</small></div><div><b>${r1(f.p * qty)}</b><small>g protein</small></div><div><b>${r1(f.c * qty)}</b><small>g karbo</small></div>`;
      };
      body.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { qty = Math.max(0.5, Math.min(10, qty + 0.5 * Number(b.dataset.d))); upd(); });
      body.querySelector("#qok").onclick = () => { addItem(curDate, f.id, qty, meal); App.sheet.close(); App.toast(`✓ ${f.nama} dicatat`); done(); };
      body.querySelector("#qback").onclick = () => openPicker(meal, done);
      upd();
    });
  }

  function openCustom(meal, done) {
    App.sheet.open(`
      <h3 class="sheet-title">Makanan sendiri</h3>
      <p class="muted small" style="margin:0">Lihat label gizi di kemasan, atau perkirakan saja.</p>
      <form id="cf" autocomplete="off">
        <label class="field"><span>Nama makanan</span><input class="input" name="nama" maxlength="40" required placeholder="Contoh: Nasi kucing"></label>
        <label class="field"><span>Ukuran 1 porsi</span><input class="input" name="porsi" maxlength="30" required placeholder="Contoh: 1 bungkus"></label>
        <div class="grid2">
          <label class="field"><span>Kalori (kkal)</span><input class="input" name="k" type="number" inputmode="decimal" min="0" max="3000" step="any" required></label>
          <label class="field"><span>Protein (g)</span><input class="input" name="p" type="number" inputmode="decimal" min="0" max="300" step="any" value="0"></label>
          <label class="field"><span>Karbo (g)</span><input class="input" name="c" type="number" inputmode="decimal" min="0" max="500" step="any" value="0"></label>
          <label class="field"><span>Lemak (g)</span><input class="input" name="f" type="number" inputmode="decimal" min="0" max="300" step="any" value="0"></label>
        </div>
        <div class="btn-col"><button class="btn btn-primary" type="submit">Simpan & tambahkan</button><button class="btn btn-ghost" type="button" id="cback">Kembali</button></div>
      </form>`, body => {
      body.querySelector("#cback").onclick = () => openPicker(meal, done);
      body.querySelector("#cf").onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(e.target), num = k => Math.max(0, Number(fd.get(k)) || 0);
        const f = { id: "c-" + newId(), nama: String(fd.get("nama")).trim(), porsi: String(fd.get("porsi")).trim(), k: num("k"), p: num("p"), c: num("c"), f: num("f"), kat: "custom" };
        N().custom.push(f);
        addItem(curDate, f.id, 1, meal);
        App.sheet.close(); App.toast(`✓ ${f.nama} disimpan`); done();
      };
    });
  }

  /* ---------- profil ---------- */
  function renderProfile(view) {
    const pr = Object.assign({ sex: "l", age: 20, height: 168, weight: 60, activity: 3, goal: "jaga" }, N().profile || {});
    view.innerHTML = `
      <p class="muted" style="margin-top:16px">Data ini hanya dipakai untuk menghitung kebutuhan harianmu.</p>
      <form id="pf" autocomplete="off">
        <div class="field"><span>Jenis kelamin</span>
          <div class="seg" style="margin:0"><button type="button" data-sex="l" class="${pr.sex === "l" ? "active" : ""}">👨 Laki-laki</button><button type="button" data-sex="p" class="${pr.sex === "p" ? "active" : ""}">👩 Perempuan</button></div></div>
        <div class="grid3">
          <label class="field"><span>Umur</span><input class="input" name="age" type="number" inputmode="numeric" min="12" max="90" value="${pr.age}" required></label>
          <label class="field"><span>Tinggi (cm)</span><input class="input" name="height" type="number" inputmode="numeric" min="120" max="230" value="${pr.height}" required></label>
          <label class="field"><span>Berat (kg)</span><input class="input" name="weight" type="number" inputmode="decimal" step="0.1" min="30" max="250" value="${pr.weight}" required></label>
        </div>
        <div class="field"><span>Seberapa aktif?</span>
          <div class="opt-list">${ACT.map(a => `<button type="button" class="opt ${pr.activity === a.v ? "active" : ""}" data-act="${a.v}"><b>${a.label}</b><small>${a.desc}</small></button>`).join("")}</div></div>
        <div class="field"><span>Tujuan</span>
          <div class="opt-list">${GOALS.map(g => `<button type="button" class="opt ${pr.goal === g.v ? "active" : ""}" data-goal="${g.v}"><b>${g.label}</b></button>`).join("")}</div></div>
        <div class="card" id="pv" style="margin-top:16px"></div>
        <div class="btn-col"><button class="btn btn-primary" type="submit">Simpan</button></div>
      </form>
      <p class="small muted" style="margin-top:14px">Rumus: Mifflin-St Jeor × tingkat aktivitas. Turunkan lemak = −15%, tambah otot = +300 kkal. Protein 1,6–2 g per kg berat badan. Remaja dalam masa tumbuh, ibu hamil/menyusui, atau yang punya kondisi medis sebaiknya konsultasi ke ahli gizi.</p>`;
    const form = view.querySelector("#pf");
    const read = () => {
      const fd = new FormData(form);
      pr.age = Number(fd.get("age")) || pr.age; pr.height = Number(fd.get("height")) || pr.height; pr.weight = Number(fd.get("weight")) || pr.weight;
      return pr;
    };
    const preview = () => {
      const t = targets(read());
      view.querySelector("#pv").innerHTML = `<div class="small muted" style="font-weight:700">TARGET HARIANMU</div>
        <div class="best" style="margin-top:8px"><div><b>${fmt(t.k)}</b><small>kkal</small></div><div><b>${t.p}</b><small>g protein</small></div><div><b>${t.water}</b><small>gelas air</small></div></div>
        <p class="small muted" style="margin:8px 0 0">Karbo ±${t.c} g · lemak ±${t.f} g · energi istirahat ${fmt(t.bmr)} kkal · pemakaian harian ${fmt(t.tdee)} kkal</p>`;
    };
    form.oninput = preview;
    view.querySelectorAll("[data-sex]").forEach(b => b.onclick = () => { pr.sex = b.dataset.sex; view.querySelectorAll("[data-sex]").forEach(x => x.classList.toggle("active", x === b)); preview(); });
    view.querySelectorAll("[data-act]").forEach(b => b.onclick = () => { pr.activity = Number(b.dataset.act); view.querySelectorAll("[data-act]").forEach(x => x.classList.toggle("active", x === b)); preview(); });
    view.querySelectorAll("[data-goal]").forEach(b => b.onclick = () => { pr.goal = b.dataset.goal; view.querySelectorAll("[data-goal]").forEach(x => x.classList.toggle("active", x === b)); preview(); });
    form.onsubmit = e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const prevW = (N().profile || {}).weight;
      N().profile = read(); N().menu = null;
      if (N().profile.weight !== prevW) App.Body.record(N().profile.weight, null, true);
      S().save();
      App.toast("Profil tersimpan"); location.hash = "#/makan";
    };
    preview();
  }

  App.Nutrition = { render, targets, totals, buildMenu, food, MEALS };
})();
