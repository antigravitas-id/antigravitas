/* Ganti teks gerakan & makanan dengan versi terjemahan (kalau ada). Dimuat setelah data/. */
(function () {
  var I = window.AGI18N, c = I && I.content;
  if (!c || I.lang === "id") return;
  (window.EXERCISES || []).forEach(function (e) {
    var x = c.ex[e.id];
    if (!x) return;
    if (x.n) e.nama = x.n;
    if (x.d) e.deskripsi = x.d;
    if (x.t) e.target = x.t;
    if (x.k) e.teknik = x.k;
    if (x.s) e.kesalahan = x.s;
  });
  (window.FOODS || []).forEach(function (f) {
    var x = c.food[f.id];
    if (x) { f.nama = x[0]; if (x[1]) f.porsi = x[1]; }
  });
})();
