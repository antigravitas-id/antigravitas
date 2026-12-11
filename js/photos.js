/* Foto progres: disimpan di HP (IndexedDB), tidak dikirim ke akun / backup supaya tetap pribadi. */
(function () {
  const S = () => App.Store;
  const DB = "antigravitas-photos", STORE = "photos";
  let dbp = null;
  const urls = [];

  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      if (!("indexedDB" in window)) return rej(new Error("no idb"));
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function tx(mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction(STORE, mode), st = t.objectStore(STORE);
      const out = fn(st);
      t.oncomplete = () => res(out && out.result !== undefined ? out.result : out);
      t.onerror = () => rej(t.error);
    });
  }
  const all = async () => {
    const list = await tx("readonly", st => st.getAll());
    return (list || []).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : 1));
  };
  const put = p => tx("readwrite", st => st.put(p));
  const del = id => tx("readwrite", st => st.delete(id));

  /* perkecil gambar (maks. 1000 px) supaya hemat memori */
  function shrink(file) {
    return new Promise((res, rej) => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 1000 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob(b => b ? res(b) : rej(new Error("blob")), "image/jpeg", 0.82);
      };
      img.onerror = () => { URL.revokeObjectURL(u); rej(new Error("img")); };
      img.src = u;
    });
  }
  const url = blob => { const u = URL.createObjectURL(blob); urls.push(u); return u; };
  const freeUrls = () => { while (urls.length) URL.revokeObjectURL(urls.pop()); };

  function section() {
    return `<div class="section" id="photoSec">
      <h3 class="section-title">📸 Foto progres</h3>
      <div class="card"><div id="photoGrid" class="ph-grid"><span class="small muted">Memuat…</span></div>
        <div class="btn-row" style="margin-top:10px">
          <button class="btn" data-ph-add>＋ Tambah foto</button>
          <button class="btn btn-ghost" data-ph-cmp hidden style="flex:0 0 auto;width:auto">⚖️ Bandingkan</button>
        </div>
        <p class="small muted" style="margin:8px 0 0">🔒 Foto hanya disimpan di HP ini, tidak dikirim ke akun atau file backup.</p>
        <input type="file" id="phFile" accept="image/*" hidden>
      </div></div>`;
  }

  async function wire(view) {
    const grid = view.querySelector("#photoGrid");
    if (!grid) return;
    freeUrls();
    let list = [];
    try { list = await all(); }
    catch (e) { grid.innerHTML = `<span class="small muted">Browser ini tidak mendukung penyimpanan foto.</span>`; view.querySelector("[data-ph-add]").disabled = true; return; }
    grid.innerHTML = list.length ? list.slice().reverse().map(p => `<button class="ph-th" data-ph="${p.id}"><img src="${url(p.blob)}" alt=""><span>${App.fmtDate(p.date)}</span></button>`).join("")
      : `<span class="small muted">Belum ada foto. Foto badanmu dari depan/samping tiap bulan untuk melihat perubahan.</span>`;
    const cmp = view.querySelector("[data-ph-cmp]");
    cmp.hidden = list.length < 2;
    cmp.onclick = () => compare(list);
    grid.querySelectorAll("[data-ph]").forEach(b => b.onclick = () => open(list.find(p => p.id === b.dataset.ph), view));
    const fi = view.querySelector("#phFile");
    view.querySelector("[data-ph-add]").onclick = () => fi.click();
    fi.onchange = async () => {
      const f = fi.files[0]; fi.value = "";
      if (!f) return;
      try {
        const blob = await shrink(f);
        await put({ id: Date.now().toString(36), date: S().today(), note: "", blob });
        App.toast("📸 Foto disimpan");
        wire(view);
      } catch (e) { App.toast("Gagal menyimpan foto"); }
    };
  }

  function open(p, view) {
    if (!p) return;
    App.sheet.open(`
      <img class="ph-big" src="${url(p.blob)}" alt="">
      <p class="small muted" style="margin:8px 0">${App.fmtDate(p.date)}</p>
      <label class="field"><span>Catatan</span><input class="input" id="phNote" maxlength="80" value="${App.esc(p.note || "")}" placeholder="Contoh: berat 62 kg, tampak depan"></label>
      <div class="btn-row"><button class="btn btn-primary" data-save>Simpan</button><button class="btn btn-ghost" data-del style="color:var(--danger)">Hapus</button></div>`, body => {
      body.querySelector("[data-save]").onclick = async () => { p.note = body.querySelector("#phNote").value.trim(); await put(p); App.sheet.close(); wire(view); };
      body.querySelector("[data-del]").onclick = async () => {
        if (!(await App.confirm("Hapus foto?", "Foto ini akan dihapus dari HP.", "Hapus", true))) return;
        await del(p.id); App.sheet.close(); wire(view);
      };
    });
  }

  function compare(list) {
    let a = 0, b = list.length - 1;
    const opt = (sel) => list.map((p, i) => `<option value="${i}" ${i === sel ? "selected" : ""}>${App.fmtDate(p.date)}${p.note ? " · " + App.esc(p.note) : ""}</option>`).join("");
    App.sheet.open(`
      <h3 class="sheet-title">⚖️ Sebelum & sesudah</h3>
      <div class="ph-cmp">
        <div><select class="input" id="pa">${opt(a)}</select><img id="ia" alt=""></div>
        <div><select class="input" id="pb">${opt(b)}</select><img id="ib" alt=""></div>
      </div>`, body => {
      const set = () => { body.querySelector("#ia").src = url(list[a].blob); body.querySelector("#ib").src = url(list[b].blob); };
      body.querySelector("#pa").onchange = e => { a = Number(e.target.value); set(); };
      body.querySelector("#pb").onchange = e => { b = Number(e.target.value); set(); };
      set();
    });
  }

  App.Photos = { section, wire };
})();
