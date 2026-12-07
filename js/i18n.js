/* Multi-bahasa. Dimuat di <head>.
 * Cara kerja: aplikasi tetap ditulis dalam Bahasa Indonesia; setiap teks yang tampil
 * diterjemahkan otomatis memakai kamus di folder lang/ (kunci = teks Indonesia).
 * Angka di dalam teks ditulis {1}, {2} … di kamus; bagian bebas (nama gerakan dll.) ditulis {s}. */
(function () {
  var LANGS = [
    { id: "id", nama: "Bahasa Indonesia", locale: "id-ID" },
    { id: "en", nama: "English", locale: "en-US" },
    { id: "de", nama: "Deutsch", locale: "de-DE" },
    { id: "fr", nama: "Français", locale: "fr-FR" },
    { id: "es", nama: "Español", locale: "es-ES" },
    { id: "pt", nama: "Português", locale: "pt-PT" },
    { id: "zh", nama: "中文", locale: "zh-CN" },
    { id: "ar", nama: "العربية", locale: "ar-u-nu-latn", rtl: true },
    { id: "hi", nama: "हिन्दी", locale: "hi-IN" }
  ];
  function saved() {
    try { var s = (JSON.parse(localStorage.getItem("antigravitas.v1")) || {}).settings || {}; return s.lang || ""; }
    catch (e) { return ""; }
  }
  function detect() {
    var list = (navigator.languages || [navigator.language || "id"]);
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i]).toLowerCase().split("-")[0];
      if (code === "in" || code === "ms") code = "id";
      for (var j = 0; j < LANGS.length; j++) if (LANGS[j].id === code) return code;
    }
    return "id";
  }
  var lang = saved() || detect();
  var info = LANGS.filter(function (l) { return l.id === lang; })[0] || LANGS[0];
  lang = info.id;

  document.documentElement.lang = lang;
  if (info.rtl) document.documentElement.dir = "rtl";

  var I = window.AGI18N = {
    LANGS: LANGS, lang: lang, locale: info.locale, rtl: !!info.rtl,
    dict: {}, content: null,     // diisi oleh lang/xx.js dan lang/content-en.js
    t: function (s) { return s; }
  };
  if (lang === "id") return;

  // muat kamus bahasa terpilih (sinkron, sebelum aplikasi digambar)
  document.write('<script src="lang/content-en.js"><\/script>');
  if (lang !== "en") document.write('<script src="lang/' + lang + '.js"><\/script>');
  document.write('<script src="lang/en.js"><\/script>');   // cadangan kalau ada teks yang belum diterjemahkan

  var exact = null, numeric = null, patterns = null;
  function build() {
    if (exact) return;
    exact = {}; numeric = {}; patterns = [];
    var sources = [I.dict[lang] || {}, lang !== "en" ? (I.dict.en || {}) : {}];
    // bahasa utama dulu, lalu bahasa Inggris sebagai cadangan
    for (var si = sources.length - 1; si >= 0; si--) {
      var d = sources[si];
      for (var k in d) {
        if (!d.hasOwnProperty(k)) continue;
        if (k.indexOf("{s}") >= 0) {
          var re = new RegExp("^" + k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{s\}/g, "((?:(?! · ).)+?)").replace(/\{(\d)\}/g, "(-?\\d+(?:[.,]\\d+)*)") + "$");
          patterns.push([re, d[k], k]);
        } else if (/\{\d\}/.test(k)) numeric[k] = d[k];
        else exact[k] = d[k];
      }
    }
    // pola dengan teks tetap terpanjang dicoba lebih dulu (dicari dari belakang)
    var lit = function (k) { return k.replace(/\{s\}|\{\d\}/g, "").length; };
    patterns.sort(function (a, b) { return lit(a[2]) - lit(b[2]); });
  }
  var NUM = /-?\d+(?:[.,]\d+)*/g;
  function lookup(s) {
    build();
    if (exact.hasOwnProperty(s)) return exact[s];
    var nums = s.match(NUM);
    if (nums) {
      var i = 0;
      var key = s.replace(NUM, function () { i++; return "{" + i + "}"; });
      if (numeric.hasOwnProperty(key)) return fill(numeric[key], nums);
    }
    for (var p = patterns.length - 1; p >= 0; p--) {
      var m = patterns[p][0].exec(s);
      if (m) {
        // isi {s} dengan bagian bebas (yang juga diterjemahkan bila ada di kamus) dan {n} dengan angka
        var parts = m.slice(1), kk = patterns[p][2], order = kk.match(/\{s\}|\{\d\}/g) || [];
        var ss = [], nn = [];
        order.forEach(function (tok, idx) { if (tok === "{s}") ss.push(parts[idx]); else nn[Number(tok.slice(1, -1)) - 1] = parts[idx]; });
        var out = patterns[p][1], si2 = 0;
        out = out.replace(/\{s\}/g, function () { var v = ss[si2++] || ""; return lookup(v) || v; });
        return fill(out, nn);
      }
    }
    return null;
  }
  function fill(tpl, nums) { return tpl.replace(/\{(\d)\}/g, function (_, n) { return nums[Number(n) - 1] != null ? nums[Number(n) - 1] : ""; }); }

  /* coba terjemahkan; kalau gagal, coba per bagian (" · ", ": ") dan tanpa awalan emoji/simbol */
  var PRE = /^([^A-Za-zÀ-ɏ\d(]+)([\s\S]+)$/;
  function tr(x, depth) {
    var r = lookup(x);
    if (r != null || depth > 2) return r;
    var m = PRE.exec(x);
    if (m) { var y = tr(m[2], depth + 1); if (y != null) return m[1] + y; }
    m = /^([\s\S]+?)([.:]|…)$/.exec(x);
    if (m) { var z = lookup(m[1]); if (z != null) return z + m[2]; }
    var seps = [" · ", ": "];
    for (var k = 0; k < seps.length; k++) {
      if (x.indexOf(seps[k]) <= 0) continue;
      var segs = x.split(seps[k]), changed = false;
      segs = segs.map(function (q) { var w = tr(q.trim(), depth + 1); if (w != null) { changed = true; return w; } return q.trim(); });
      if (changed) return segs.join(seps[k]);
    }
    return null;
  }

  /* terjemahkan satu teks (tetap pertahankan spasi di awal/akhir) */
  function t(s) {
    if (s == null) return s;
    s = String(s);
    var core = s.trim().replace(/\s+/g, " ");
    if (!core || !/[A-Za-zÀ-ɏ]/.test(core)) return s;
    var r = tr(core, 0);
    if (r == null) { if (I.collect) I.collect(core); return s; }
    var lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    return lead + r + trail;
  }
  I.t = t;

  /* pantau DOM: setiap teks baru langsung diterjemahkan */
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1 };
  var ATTRS = ["placeholder", "aria-label", "title"];
  function doText(n) {
    var p = n.parentNode;
    if (!p || SKIP[p.nodeName] || (p.closest && p.closest("[data-noi18n]"))) return;
    var v = n.nodeValue, r = t(v);
    if (r !== v) n.nodeValue = r;
  }
  function doEl(el) {
    if (SKIP[el.nodeName] || (el.closest && el.closest("[data-noi18n]"))) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = el.getAttribute && el.getAttribute(ATTRS[i]);
      if (a) { var r = t(a); if (r !== a) el.setAttribute(ATTRS[i], r); }
    }
    if (el.nodeName === "INPUT" && (el.type === "button" || el.type === "submit") && el.value) el.value = t(el.value);
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doEl(root);
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = tw.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); }
  }
  I.walk = walk;
  var mo = new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.type === "characterData") doText(m.target);
      else if (m.type === "attributes") doEl(m.target);
      else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  document.addEventListener("DOMContentLoaded", function () { walk(document.body); document.title = t(document.title); });
})();
