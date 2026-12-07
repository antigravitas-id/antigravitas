/* Bagikan progres sebagai gambar (1080x1350) lewat menu Bagikan HP, atau unduh. */
(function () {
  const S = () => App.Store;

  function stats() {
    const st = S().state, days = S().trainingDays();
    const d = new Date(); if (!days.has(S().dateKey(d))) d.setDate(d.getDate() - 1);
    let streak = 0; while (days.has(S().dateKey(d))) { streak++; d.setDate(d.getDate() - 1); }
    const mastered = Object.keys(st.mastered).filter(id => S().byId[id]).length;
    const cats = window.CATEGORIES.map(c => {
      const list = window.EXERCISES.filter(e => e.kategori === c.id);
      return { c, done: list.filter(e => st.mastered[e.id]).length, total: list.length };
    }).sort((a, b) => b.done / b.total - a.done / a.total || b.done - a.done).slice(0, 6);
    const badges = App.Badges ? App.Badges.status().filter(b => b.earned).sort((a, b) => (b.date || "").localeCompare(a.date || "")) : [];
    const top = window.EXERCISES.filter(e => st.mastered[e.id]).sort((a, b) => b.level - a.level)[0];
    return { streak, mastered, total: window.EXERCISES.length, days: days.size, cats, badges, top };
  }

  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

  function draw() {
    const W = 1080, H = 1350, cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d"), s = stats();
    const rawFill = ctx.fillText.bind(ctx);
    ctx.fillText = (txt, x, y) => rawFill(App.t(String(txt)), x, y);   // teks kartu ikut bahasa
    if (window.AGI18N && AGI18N.rtl) ctx.direction = "ltr";
    const name = (App.Cloud && App.Cloud.user && App.Cloud.displayName()) || S().state.profile.username || "Atlet Antigravitas";
    const F = (w, px) => `${w} ${px}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;

    // latar
    ctx.fillStyle = "#0E0F12"; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W, 0, 50, W, 0, 900);
    g.addColorStop(0, "rgba(255,107,26,.35)"); g.addColorStop(1, "rgba(255,107,26,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // judul
    ctx.fillStyle = "#F2F3F5"; ctx.font = F(800, 46); ctx.fillText("Antigravitas", 80, 120);
    const tw = ctx.measureText("Antigravitas").width;
    ctx.fillStyle = "#FF6B1A"; ctx.fillText(".id", 80 + tw, 120);
    ctx.fillStyle = "#9AA0AB"; ctx.font = F(600, 30); ctx.fillText("Progres calisthenics", 80, 168);
    ctx.fillStyle = "#F2F3F5"; ctx.font = F(800, 76); ctx.fillText(name.slice(0, 22), 80, 290);

    // tiga angka besar
    const box = (x, val, label, hl) => {
      rr(ctx, x, 340, 290, 200, 28); ctx.fillStyle = "#17191E"; ctx.fill();
      ctx.fillStyle = hl ? "#FF6B1A" : "#F2F3F5"; ctx.font = F(800, 88); ctx.textAlign = "center";
      ctx.fillText(String(val), x + 145, 455); ctx.fillStyle = "#9AA0AB"; ctx.font = F(600, 28); ctx.fillText(label, x + 145, 505);
      ctx.textAlign = "left";
    };
    box(80, s.streak, "🔥 hari beruntun", true);
    box(395, s.mastered, `dari ${s.total} dikuasai`);
    box(710, s.days, "hari latihan");

    // gerakan tersulit
    if (s.top) {
      ctx.fillStyle = "#9AA0AB"; ctx.font = F(600, 28); ctx.fillText("Gerakan tersulit yang dikuasai", 80, 610);
      ctx.fillStyle = "#2ED47A"; ctx.font = F(800, 48); ctx.fillText(`${s.top.nama}  ·  Lv ${s.top.level}`.slice(0, 34), 80, 668);
    }

    // progres per kategori
    let y = 740;
    ctx.fillStyle = "#9AA0AB"; ctx.font = F(600, 28); ctx.fillText("Progres pohon skill", 80, y); y += 34;
    s.cats.forEach(k => {
      ctx.fillStyle = "#F2F3F5"; ctx.font = F(700, 30); ctx.fillText(k.c.nama, 80, y + 32);
      rr(ctx, 380, y + 12, 520, 22, 11); ctx.fillStyle = "#20232A"; ctx.fill();
      const w = Math.max(k.done ? 22 : 0, 520 * k.done / k.total);
      if (w) { rr(ctx, 380, y + 12, w, 22, 11); ctx.fillStyle = "#2ED47A"; ctx.fill(); }
      ctx.fillStyle = "#9AA0AB"; ctx.font = F(600, 26); ctx.textAlign = "right"; ctx.fillText(`${k.done}/${k.total}`, 1000, y + 32); ctx.textAlign = "left";
      y += 56;
    });

    // lencana
    if (s.badges.length) {
      y += 44; ctx.fillStyle = "#9AA0AB"; ctx.font = F(600, 28); ctx.fillText(`Lencana (${s.badges.length})`, 80, y);
      ctx.font = F(400, 64);
      s.badges.slice(0, 8).forEach((b, i) => ctx.fillText(b.ikon, 80 + i * 110, y + 84));
    }

    // kaki
    ctx.fillStyle = "#5E6470"; ctx.font = F(600, 28);
    ctx.fillText(location.host + location.pathname.replace(/index\.html$/, ""), 80, H - 70);
    return cv;
  }

  async function open() {
    const cv = draw();
    const blob = await new Promise(r => cv.toBlob(r, "image/png"));
    const file = new File([blob], `antigravitas-progres-${S().today()}.png`, { type: "image/png" });
    const url = URL.createObjectURL(blob);
    App.sheet.open(`
      <h3 class="sheet-title">Bagikan progres</h3>
      <img src="${url}" alt="Gambar progres" class="share-img">
      <div class="btn-col">
        <button class="btn btn-primary" data-share>📤 Bagikan</button>
        <button class="btn" data-dl>⬇ Simpan gambar</button>
      </div>`, body => {
      const shareBtn = body.querySelector("[data-share]");
      const canShare = navigator.canShare && navigator.canShare({ files: [file] });
      if (!canShare) shareBtn.hidden = true;
      shareBtn.onclick = async () => {
        try { await navigator.share({ files: [file], title: "Progres Antigravitas", text: "Progres calisthenics-ku di Antigravitas.id 💪" }); }
        catch (e) { /* dibatalkan */ }
      };
      body.querySelector("[data-dl]").onclick = () => {
        const a = document.createElement("a"); a.href = url; a.download = file.name;
        document.body.appendChild(a); a.click(); a.remove(); App.toast("Gambar disimpan");
      };
    });
  }

  App.Share = { open, draw };
})();
