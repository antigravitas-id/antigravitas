/* Bagan kecil (SVG) satu seri, warna aksen. Ketuk/arahkan ke titik atau batang untuk melihat nilainya. */
(function () {
  const W = 320, H = 150, PAD = { l: 34, r: 12, t: 14, b: 26 };
  function niceMax(v) {
    if (v <= 5) return 5;
    const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p;
    return (n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
  }
  function frame(max, ticks) {
    let g = "";
    for (let i = 0; i <= ticks; i++) {
      const val = (max / ticks) * i, y = PAD.t + (H - PAD.t - PAD.b) * (1 - i / ticks);
      g += `<line x1="${PAD.l}" x2="${W - PAD.r}" y1="${y}" y2="${y}" class="ch-grid"/>`;
      g += `<text x="${PAD.l - 6}" y="${y + 4}" text-anchor="end" class="ch-axis">${Math.round(val)}</text>`;
    }
    return g;
  }
  function wire(el, data, fmt) {
    const tip = el.querySelector(".ch-tip");
    const show = i => {
      const d = data[i];
      el.querySelectorAll("[data-i]").forEach(m => m.classList.toggle("hl", Number(m.dataset.i) === i));
      tip.innerHTML = fmt(d);
      tip.hidden = false;
    };
    el.querySelectorAll(".ch-hit").forEach(h => {
      const i = Number(h.dataset.h);
      h.addEventListener("pointerenter", () => show(i));
      h.addEventListener("click", () => show(i));
    });
    show(data.length - 1);
  }

  /* Garis: data = [{label, value, sub}] */
  function line(el, data, opts) {
    if (!data.length) { el.innerHTML = ""; return; }
    const max = niceMax(Math.max(...data.map(d => d.value)) * 1.1);
    const iw = W - PAD.l - PAD.r, ih = H - PAD.t - PAD.b;
    const x = i => PAD.l + (data.length === 1 ? iw / 2 : (iw * i) / (data.length - 1));
    const y = v => PAD.t + ih * (1 - v / max);
    const pts = data.map((d, i) => `${x(i)},${y(d.value)}`).join(" ");
    const area = `M${x(0)},${y(0)} L${pts.replace(/ /g, " L")} L${x(data.length - 1)},${y(0)} Z`;
    const slot = data.length > 1 ? iw / (data.length - 1) : iw;
    el.innerHTML = `<figure class="chart">
      <figcaption class="ch-title">${opts.title}</figcaption>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${opts.title}">
        ${frame(max, 3)}
        <path d="${area}" class="ch-area"/>
        <polyline points="${pts}" class="ch-line"/>
        ${data.map((d, i) => `<circle data-i="${i}" cx="${x(i)}" cy="${y(d.value)}" r="4.5" class="ch-dot"/>`).join("")}
        <text x="${x(0)}" y="${H - 8}" class="ch-axis" text-anchor="start">${data[0].label}</text>
        ${data.length > 1 ? `<text x="${x(data.length - 1)}" y="${H - 8}" class="ch-axis" text-anchor="end">${data[data.length - 1].label}</text>` : ""}
        ${data.map((d, i) => `<rect class="ch-hit" data-h="${i}" x="${x(i) - slot / 2}" y="0" width="${slot}" height="${H}"/>`).join("")}
      </svg>
      <div class="ch-tip" hidden></div>
    </figure>`;
    wire(el, data, opts.fmt);
  }

  /* Batang: data = [{label, value, sub}] */
  function bars(el, data, opts) {
    const max = niceMax(Math.max(1, ...data.map(d => d.value)));
    const iw = W - PAD.l - PAD.r, ih = H - PAD.t - PAD.b, slot = iw / data.length;
    const bw = Math.min(24, slot - 6), r = 4;
    const bar = (d, i) => {
      const h = ih * (d.value / max), x0 = PAD.l + slot * i + (slot - bw) / 2, y0 = PAD.t + ih - h;
      if (h <= 0) return `<line data-i="${i}" x1="${x0}" x2="${x0 + bw}" y1="${PAD.t + ih}" y2="${PAD.t + ih}" class="ch-zero"/>`;
      const rr = Math.min(r, h);
      return `<path data-i="${i}" class="ch-bar" d="M${x0},${PAD.t + ih} V${y0 + rr} Q${x0},${y0} ${x0 + rr},${y0} H${x0 + bw - rr} Q${x0 + bw},${y0} ${x0 + bw},${y0 + rr} V${PAD.t + ih} Z"/>`;
    };
    el.innerHTML = `<figure class="chart">
      <figcaption class="ch-title">${opts.title}</figcaption>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${opts.title}">
        ${frame(max, max <= 5 ? max : 4)}
        ${data.map(bar).join("")}
        ${data.map((d, i) => (i % Math.ceil(data.length / 4) === 0 || i === data.length - 1) ? `<text x="${PAD.l + slot * (i + 0.5)}" y="${H - 8}" text-anchor="middle" class="ch-axis">${d.label}</text>` : "").join("")}
        ${data.map((d, i) => `<rect class="ch-hit" data-h="${i}" x="${PAD.l + slot * i}" y="0" width="${slot}" height="${H}"/>`).join("")}
      </svg>
      <div class="ch-tip" hidden></div>
    </figure>`;
    wire(el, data, opts.fmt);
  }

  App.Charts = { line, bars };
})();
