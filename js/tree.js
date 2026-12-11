/* Halaman Pohon Skill */
(function () {
  const S = () => App.Store;
  const ROW_H = 128, NODE_H = 96, TOP = 16;
  const STATUS_ICON = { locked: "🔒", open: "▶", mastered: "✓" };

  /* Tata letak berlapis: kedalaman node = jalur prasyarat terpanjang (dalam kategori yang sama).
     Garis yang melompati baris diberi titik bantu (dummy) supaya tidak menembus node lain. */
  function layout(cat, width) {
    const list = window.EXERCISES.filter(e => e.kategori === cat);
    const inCat = new Set(list.map(e => e.id));
    const depth = {};
    const getDepth = (id, seen = new Set()) => {
      if (depth[id] != null) return depth[id];
      if (seen.has(id)) return 0;
      seen.add(id);
      const ps = S().byId[id].prasyarat.filter(p => inCat.has(p));
      depth[id] = ps.length ? Math.max(...ps.map(p => getDepth(p, seen))) + 1 : 0;
      return depth[id];
    };
    list.forEach(e => getDepth(e.id));

    const rows = [];
    const preds = {};            // key -> daftar key di baris sebelumnya
    const add = (d, key) => { (rows[d] = rows[d] || []).push(key); preds[key] = preds[key] || []; };
    list.forEach(e => add(depth[e.id], e.id));
    const edges = [];            // { from, to, chain: [key...] }
    list.forEach(e => e.prasyarat.filter(p => inCat.has(p)).forEach(p => {
      const chain = [p];
      for (let d = depth[p] + 1; d < depth[e.id]; d++) {
        const k = `~${p}>${e.id}@${d}`;
        add(d, k); preds[k].push(chain[chain.length - 1]); chain.push(k);
      }
      preds[e.id].push(chain[chain.length - 1]);
      chain.push(e.id);
      edges.push({ from: p, to: e.id, chain });
    }));

    const pos = {};
    const pad = 8;
    const place = (row, d) => {
      // jalur bantu (dummy) cukup diberi ruang sempit agar node tetap lebar
      const weight = k => (k[0] === "~" ? 0.4 : 1);
      const total = row.reduce((s, k) => s + weight(k), 0);
      const unit = (width - pad * 2) / total;
      let x = pad;
      row.forEach(k => {
        const slot = unit * weight(k);
        pos[k] = { x: x + slot / 2, y: TOP + d * ROW_H, w: Math.min(slot - 8, 168), dummy: k[0] === "~" };
        x += slot;
      });
    };
    rows.forEach((row, d) => {
      if (d > 0) {
        const bary = k => preds[k].length ? preds[k].reduce((s, q) => s + pos[q].x, 0) / preds[k].length : width / 2;
        row.sort((a, b) => bary(a) - bary(b));
      }
      place(row, d);
    });
    return { list, pos, edges, inCat, height: TOP + rows.length * ROW_H - (ROW_H - NODE_H) + 24 };
  }

  function catCounts(cat) {
    const list = window.EXERCISES.filter(e => e.kategori === cat);
    return { done: list.filter(e => S().isMastered(e.id)).length, total: list.length };
  }

  function render(view, params) {
    const st = S().state;
    let cat = params[0] || st.lastCategory || "push";
    if (!window.CATEGORIES.some(c => c.id === cat)) cat = "push";
    if (st.lastCategory !== cat) { st.lastCategory = cat; S().save(true); }

    const total = window.EXERCISES.length;
    const done = Object.keys(st.mastered).filter(id => S().byId[id]).length;
    const pct = total ? done / total : 0;
    const C = 2 * Math.PI * 26;

    let tabs = "", prevGroup = null;
    window.CATEGORIES.forEach(c => {
      if (prevGroup && prevGroup !== c.grup) tabs += `<span class="cat-sep"></span>`;
      prevGroup = c.grup;
      const k = catCounts(c.id);
      tabs += `<button class="cat-tab ${c.id === cat ? "active" : ""}" data-cat="${c.id}">
        <span>${c.ikon}</span>${App.esc(c.nama)} <span class="cnt">${k.done}/${k.total}</span></button>`;
    });

    view.innerHTML = `
      <div class="hero">
        <svg class="hero-ring" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" stroke="var(--surface-2)"/>
          <circle cx="32" cy="32" r="26" stroke="var(--ok)" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 32 32)"/>
          <text x="32" y="37" text-anchor="middle" fill="var(--text)" stroke="none" font-size="15" font-weight="800">${Math.round(pct * 100)}%</text>
        </svg>
        <div>
          <h2>${done} dari ${total} gerakan</h2>
          <p>${(App.Cloud.user || App.Store.state.profile.name) ? "Halo, " + App.esc(App.Cloud.displayName() || App.Store.state.profile.name) + "! " : ""}sudah kamu kuasai. Ketuk node untuk melihat tutorial.</p>
        </div>
      </div>
      ${App.Reminder ? App.Reminder.banner() : ""}
      <div class="search-box">
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>
        <input class="input" id="treeQ" type="search" placeholder="Cari gerakan…" autocomplete="off" value="${App.esc(search.q)}" aria-label="Cari gerakan">
      </div>
      <div class="filter-chips" role="group" aria-label="Filter">
        ${FILTERS.map(f => `<button class="fchip ${search.f === f.id ? "active" : ""}" data-f="${f.id}">${f.label}</button>`).join("")}
      </div>
      <div id="searchRes"></div>
      <div id="treeWrap">
        <div class="cat-tabs" id="catTabs">${tabs}</div>
        <div class="legend">
          <span><i style="background:var(--dim)"></i>Terkunci</span>
          <span><i style="background:var(--accent)"></i>Terbuka</span>
          <span><i style="background:var(--ok)"></i>Dikuasai</span>
        </div>
        <div class="tree" id="tree"></div>
      </div>`;

    const qIn = view.querySelector("#treeQ");
    qIn.oninput = () => { search.q = qIn.value; drawSearch(view); };
    view.querySelectorAll(".fchip").forEach(b => b.onclick = () => {
      search.f = b.dataset.f;
      view.querySelectorAll(".fchip").forEach(x => x.classList.toggle("active", x === b));
      drawSearch(view);
    });

    view.querySelectorAll(".cat-tab").forEach(b => {
      b.onclick = () => { location.replace("#/pohon/" + b.dataset.cat); };
    });
    const active = view.querySelector(".cat-tab.active");
    if (active) active.scrollIntoView({ inline: "center", block: "nearest" });

    drawTree(view.querySelector("#tree"), cat);
    drawSearch(view);
  }

  /* ---------- cari & filter ---------- */
  const FILTERS = [
    { id: "semua", label: "Semua" },
    { id: "siap", label: "▶ Siap dilatih" },
    { id: "dikuasai", label: "✓ Dikuasai" },
    { id: "video", label: "🎬 Ada video" },
    { id: "tanpa-video", label: "Tanpa video" }
  ];
  const search = { q: "", f: "semua" };
  function drawSearch(view) {
    const box = view.querySelector("#searchRes"), wrap = view.querySelector("#treeWrap");
    const term = search.q.trim().toLowerCase();
    const active = term || search.f !== "semua";
    wrap.hidden = !!active;
    if (!active) { box.innerHTML = ""; return; }
    const test = {
      semua: () => true,
      siap: e => S().status(e.id) === "open",
      dikuasai: e => S().isMastered(e.id),
      video: e => !!e.youtubeId,
      "tanpa-video": e => !e.youtubeId
    }[search.f];
    const res = window.EXERCISES.filter(e => test(e) && (!term ||
      e.nama.toLowerCase().includes(term) || App.catName(e.kategori).toLowerCase().includes(term) || e.deskripsi.toLowerCase().includes(term)))
      .sort((a, b) => a.level - b.level || a.nama.localeCompare(b.nama));
    const ICON = { locked: "🔒", open: "▶", mastered: "✓" };
    box.innerHTML = `<p class="small muted" style="margin:12px 2px 8px">${res.length} gerakan</p>
      <div class="res-list">${res.map(e => {
        const st = S().status(e.id);
        return `<a class="res ${st}" href="#/gerakan/${e.id}">
          <span class="res-ic">${ICON[st]}</span>
          <span class="res-main"><b>${App.esc(e.nama)}</b><span class="small muted">${App.esc(App.catName(e.kategori))} · Lv ${e.level}${e.youtubeId ? " · 🎬" : ""}</span></span>
          <svg viewBox="0 0 24 24" class="res-go"><path d="M9 5l7 7-7 7"/></svg></a>`;
      }).join("") || `<div class="card empty">Tidak ada gerakan yang cocok.</div>`}</div>`;
  }

  function drawTree(el, cat) {
    const width = el.clientWidth || 340;
    const L = layout(cat, width);
    el.style.height = L.height + "px";

    let paths = "";
    L.edges.forEach(ed => {
      const cls = S().isMastered(ed.to) ? "edge-mastered" : S().isMastered(ed.from) ? "edge-open" : "edge-locked";
      let d = "";
      for (let i = 0; i < ed.chain.length - 1; i++) {
        const a = L.pos[ed.chain[i]], b = L.pos[ed.chain[i + 1]];
        const y1 = a.y + NODE_H, y2 = b.y, my = (y1 + y2) / 2;
        if (a.dummy) d += `M${a.x},${a.y} L${a.x},${y1} `;
        d += `M${a.x},${y1} C${a.x},${my} ${b.x},${my} ${b.x},${y2} `;
      }
      paths += `<path class="${cls}" d="${d}"/>`;
    });

    let nodes = "";
    L.list.forEach(e => {
      const p = L.pos[e.id];
      const status = S().status(e.id);
      const cross = e.prasyarat.filter(x => !L.inCat.has(x)).map(x => S().byId[x]);
      const crossTxt = cross.length
        ? `<span class="xreq">+ ${cross.map(c => App.esc(c ? c.nama : "?")).join(", ")}</span>` : "";
      nodes += `<a class="node ${status}${cross.length ? " hasx" : ""}${p.w < 92 ? " sm" : ""}" href="#/gerakan/${e.id}"
          style="left:${p.x}px; top:${p.y}px; width:${p.w}px; height:${NODE_H}px">
          <span class="badge">${STATUS_ICON[status]}</span>
          <span class="lvl">LV ${e.level}</span>
          <span class="nm">${App.esc(e.nama)}</span>${crossTxt}
        </a>`;
    });

    el.innerHTML = `<svg class="edges" viewBox="0 0 ${width} ${L.height}" preserveAspectRatio="none">${paths}</svg>${nodes}`;
  }

  App.Tree = { render };
})();
