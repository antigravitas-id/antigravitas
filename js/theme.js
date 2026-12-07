/* Tema terang/gelap. Dimuat di <head> supaya tidak berkedip saat halaman dibuka. */
(function () {
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
  function saved() {
    try { return (JSON.parse(localStorage.getItem("antigravitas.v1")) || {}).settings.theme || "dark"; }
    catch (e) { return "dark"; }
  }
  function resolve(mode) { return mode === "auto" ? (mq && mq.matches ? "light" : "dark") : (mode === "light" ? "light" : "dark"); }
  function apply(mode) {
    var t = resolve(mode);
    document.documentElement.setAttribute("data-theme", t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "light" ? "#F4F5F7" : "#0E0F12");
  }
  window.AGTheme = { apply: apply, saved: saved };
  apply(saved());
  if (mq && mq.addEventListener) mq.addEventListener("change", function () { if (saved() === "auto") apply("auto"); });
})();
