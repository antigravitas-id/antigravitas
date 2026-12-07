// Bangun lang/xx.js dari lang/src/*.txt  —  jalankan: node tools/build-lang.js
// Format baris: teks Indonesia ‖ en ‖ de ‖ fr ‖ es ‖ pt ‖ zh ‖ ar ‖ hi
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), src = path.join(root, "lang", "src");
const L = ["en", "de", "fr", "es", "pt", "zh", "ar", "hi"];
const out = Object.fromEntries(L.map(l => [l, {}]));
let n = 0;
for (const f of fs.readdirSync(src).filter(f => f.endsWith(".txt")).sort()) {
  fs.readFileSync(path.join(src, f), "utf8").split("\n").forEach((line, i) => {
    if (!line.trim() || line.startsWith("#")) return;
    const p = line.split("‖").map(s => s.trim());
    if (p.length !== 9) { console.warn(`${f}:${i + 1} kolom ${p.length}`); return; }
    n++;
    L.forEach((l, j) => { if (p[j + 1]) out[l][p[0]] = p[j + 1]; });
  });
}
for (const l of L) fs.writeFileSync(path.join(root, "lang", l + ".js"), `/* dibuat otomatis oleh tools/build-lang.js — edit lang/src/*.txt */\nAGI18N.dict.${l} = ${JSON.stringify(out[l], null, 0).replace(/","/g, '",\n"')};\n`);
// konten gerakan & makanan (bahasa Inggris) -> lang/content-en.js
const parts = fs.readdirSync(src).filter(f => /^content-.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(src, f), "utf8"));
fs.writeFileSync(path.join(root, "lang", "content-en.js"), "/* dibuat otomatis oleh tools/build-lang.js — edit lang/src/content-*.js */\nAGI18N.content = { ex: {}, food: {} };\n" + parts.join("\n"));
console.log("entri:", n);
