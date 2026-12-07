/* Daftar makanan untuk fitur Makan.
 * Nilai gizi adalah PERKIRAAN per porsi umum (dirangkum dari tabel komposisi pangan
 * dan label kemasan yang umum). Masakan rumahan bisa berbeda tergantung resep & minyak.
 *
 * Kolom: id, nama, porsi (teks), k = kalori (kkal), p = protein (g), c = karbohidrat (g),
 *        f = lemak (g), kat = kelompok, hemat = murah & mudah didapat.
 * Kelompok: pokok, hewani, nabati, sayur, buah, minum, camilan, jadi (makanan jadi/porsi lengkap)
 *
 * Mau menambah makanan? Salin satu baris, ganti id (huruf kecil-tanda-hubung, unik) dan nilainya. */
window.FOOD_GROUPS = [
  { id: "pokok",   nama: "Makanan pokok", ikon: "🍚" },
  { id: "hewani",  nama: "Lauk hewani",   ikon: "🍗" },
  { id: "nabati",  nama: "Lauk nabati",   ikon: "🫘" },
  { id: "sayur",   nama: "Sayur",         ikon: "🥬" },
  { id: "buah",    nama: "Buah",          ikon: "🍌" },
  { id: "minum",   nama: "Minuman",       ikon: "🥛" },
  { id: "camilan", nama: "Camilan",       ikon: "🥜" },
  { id: "jadi",    nama: "Makanan jadi",  ikon: "🍜" }
];

window.FOODS = [
  // ---- Makanan pokok ----
  { id: "nasi-putih",     nama: "Nasi putih",          porsi: "1 centong (100 g)",      k: 130, p: 2.7, c: 28,  f: 0.3, kat: "pokok", hemat: true },
  { id: "nasi-merah",     nama: "Nasi merah",          porsi: "1 centong (100 g)",      k: 110, p: 2.6, c: 23,  f: 0.9, kat: "pokok" },
  { id: "nasi-uduk",      nama: "Nasi uduk",           porsi: "1 porsi (150 g)",        k: 260, p: 4,   c: 40,  f: 9,   kat: "pokok" },
  { id: "lontong",        nama: "Lontong / ketupat",   porsi: "1 potong (100 g)",       k: 120, p: 2,   c: 27,  f: 0.2, kat: "pokok", hemat: true },
  { id: "kentang-rebus",  nama: "Kentang rebus",       porsi: "1 buah sedang (150 g)",  k: 130, p: 3,   c: 30,  f: 0.2, kat: "pokok" },
  { id: "ubi-rebus",      nama: "Ubi rebus",           porsi: "1 buah sedang (150 g)",  k: 130, p: 2,   c: 30,  f: 0.2, kat: "pokok", hemat: true },
  { id: "singkong-rebus", nama: "Singkong rebus",      porsi: "1 potong (100 g)",       k: 150, p: 1.2, c: 35,  f: 0.3, kat: "pokok", hemat: true },
  { id: "jagung-rebus",   nama: "Jagung rebus",        porsi: "1 tongkol (100 g)",      k: 100, p: 3.4, c: 21,  f: 1.5, kat: "pokok", hemat: true },
  { id: "roti-tawar",     nama: "Roti tawar",          porsi: "2 lembar (60 g)",        k: 160, p: 5,   c: 30,  f: 2,   kat: "pokok" },
  { id: "roti-gandum",    nama: "Roti gandum",         porsi: "2 lembar (60 g)",        k: 160, p: 7,   c: 28,  f: 2,   kat: "pokok" },
  { id: "oatmeal",        nama: "Oatmeal",             porsi: "4 sdm kering (40 g)",    k: 150, p: 5,   c: 27,  f: 3,   kat: "pokok" },
  { id: "mie-instan",     nama: "Mi instan",           porsi: "1 bungkus",              k: 370, p: 8,   c: 52,  f: 14,  kat: "pokok", hemat: true },
  { id: "bihun",          nama: "Bihun / soun matang", porsi: "1 porsi (100 g)",        k: 110, p: 0.2, c: 26,  f: 0.1, kat: "pokok" },

  // ---- Lauk hewani ----
  { id: "telur-rebus",    nama: "Telur rebus",         porsi: "1 butir",                k: 75,  p: 6.5, c: 0.5, f: 5,   kat: "hewani", hemat: true },
  { id: "telur-ceplok",   nama: "Telur ceplok",        porsi: "1 butir",                k: 110, p: 6.5, c: 0.5, f: 9,   kat: "hewani", hemat: true },
  { id: "telur-dadar",    nama: "Telur dadar",         porsi: "1 butir",                k: 120, p: 7,   c: 1,   f: 10,  kat: "hewani", hemat: true },
  { id: "putih-telur",    nama: "Putih telur",         porsi: "1 butir",                k: 17,  p: 3.6, c: 0.2, f: 0,   kat: "hewani", hemat: true },
  { id: "dada-ayam",      nama: "Dada ayam rebus/panggang", porsi: "1 potong (100 g)",  k: 165, p: 31,  c: 0,   f: 3.6, kat: "hewani" },
  { id: "ayam-goreng",    nama: "Ayam goreng (paha)",  porsi: "1 potong (100 g)",       k: 260, p: 25,  c: 5,   f: 16,  kat: "hewani" },
  { id: "ayam-bakar",     nama: "Ayam bakar",          porsi: "1 potong (100 g)",       k: 200, p: 27,  c: 3,   f: 9,   kat: "hewani" },
  { id: "hati-ayam",      nama: "Hati ayam",           porsi: "1 buah (40 g)",          k: 70,  p: 7,   c: 0.5, f: 2,   kat: "hewani", hemat: true },
  { id: "ikan-goreng",    nama: "Ikan goreng (kembung/nila)", porsi: "1 ekor sedang (100 g)", k: 200, p: 20, c: 3, f: 12, kat: "hewani" },
  { id: "ikan-bakar",     nama: "Ikan bakar",          porsi: "1 ekor sedang (100 g)",  k: 150, p: 22,  c: 2,   f: 6,   kat: "hewani" },
  { id: "pindang-tongkol",nama: "Pindang tongkol",     porsi: "1 potong (50 g)",        k: 60,  p: 13,  c: 0,   f: 1,   kat: "hewani", hemat: true },
  { id: "lele-goreng",    nama: "Lele goreng",         porsi: "1 ekor (100 g)",         k: 240, p: 18,  c: 5,   f: 16,  kat: "hewani", hemat: true },
  { id: "teri",           nama: "Teri goreng",         porsi: "2 sdm (20 g)",           k: 70,  p: 10,  c: 1,   f: 3,   kat: "hewani", hemat: true },
  { id: "tuna-kaleng",    nama: "Tuna kaleng (dalam air)", porsi: "1 kaleng kecil (100 g)", k: 115, p: 25, c: 0, f: 1,  kat: "hewani" },
  { id: "udang",          nama: "Udang rebus/tumis",   porsi: "1 porsi (100 g)",        k: 100, p: 20,  c: 1,   f: 1.5, kat: "hewani" },
  { id: "rendang",        nama: "Rendang sapi",        porsi: "1 potong (50 g)",        k: 140, p: 12,  c: 3,   f: 9,   kat: "hewani" },
  { id: "daging-sapi",    nama: "Daging sapi rebus",   porsi: "1 potong (50 g)",        k: 110, p: 13,  c: 0,   f: 6,   kat: "hewani" },
  { id: "sate-ayam",      nama: "Sate ayam + bumbu",   porsi: "5 tusuk",                k: 220, p: 18,  c: 8,   f: 13,  kat: "hewani" },
  { id: "susu-sapi",      nama: "Susu sapi full cream",porsi: "1 gelas (250 ml)",       k: 150, p: 8,   c: 12,  f: 8,   kat: "hewani" },
  { id: "susu-low-fat",   nama: "Susu rendah lemak",   porsi: "1 gelas (250 ml)",       k: 100, p: 8.5, c: 12,  f: 2.5, kat: "hewani" },
  { id: "yogurt",         nama: "Yogurt plain",        porsi: "1 cup (150 g)",          k: 90,  p: 5,   c: 7,   f: 5,   kat: "hewani" },
  { id: "keju",           nama: "Keju lembaran",       porsi: "1 lembar (20 g)",        k: 60,  p: 3.5, c: 1,   f: 5,   kat: "hewani" },
  { id: "whey",           nama: "Whey protein",        porsi: "1 scoop (30 g)",         k: 120, p: 24,  c: 3,   f: 1.5, kat: "hewani" },

  // ---- Lauk nabati ----
  { id: "tempe-goreng",   nama: "Tempe goreng",        porsi: "1 potong (50 g)",        k: 120, p: 7,   c: 5,   f: 8,   kat: "nabati", hemat: true },
  { id: "tempe-kukus",    nama: "Tempe kukus/bacem",   porsi: "1 potong (50 g)",        k: 100, p: 10,  c: 7,   f: 4,   kat: "nabati", hemat: true },
  { id: "tempe-orek",     nama: "Orek tempe",          porsi: "1 porsi (50 g)",         k: 140, p: 8,   c: 9,   f: 8,   kat: "nabati", hemat: true },
  { id: "mendoan",        nama: "Tempe mendoan",       porsi: "1 potong",               k: 130, p: 6,   c: 10,  f: 8,   kat: "nabati", hemat: true },
  { id: "tahu-goreng",    nama: "Tahu goreng",         porsi: "1 potong (50 g)",        k: 75,  p: 5,   c: 2,   f: 5,   kat: "nabati", hemat: true },
  { id: "tahu-kukus",     nama: "Tahu kukus/rebus",    porsi: "1 potong (100 g)",       k: 80,  p: 8,   c: 2,   f: 4.7, kat: "nabati", hemat: true },
  { id: "perkedel",       nama: "Perkedel kentang",    porsi: "1 buah",                 k: 90,  p: 2,   c: 10,  f: 5,   kat: "nabati" },
  { id: "kacang-tanah",   nama: "Kacang tanah sangrai",porsi: "1 genggam (30 g)",       k: 170, p: 7,   c: 5,   f: 14,  kat: "nabati", hemat: true },
  { id: "edamame",        nama: "Edamame rebus",       porsi: "1 mangkuk (100 g)",      k: 120, p: 11,  c: 9,   f: 5,   kat: "nabati" },
  { id: "bubur-kacang-hijau", nama: "Bubur kacang hijau", porsi: "1 mangkuk",           k: 230, p: 8,   c: 40,  f: 4,   kat: "nabati", hemat: true },
  { id: "susu-kedelai",   nama: "Susu kedelai",        porsi: "1 gelas (250 ml)",       k: 120, p: 7,   c: 12,  f: 4,   kat: "nabati", hemat: true },

  // ---- Sayur ----
  { id: "sayur-bening",   nama: "Sayur bening bayam",  porsi: "1 mangkuk",              k: 35,  p: 3,   c: 5,   f: 0.5, kat: "sayur", hemat: true },
  { id: "sayur-asem",     nama: "Sayur asem",          porsi: "1 mangkuk",              k: 60,  p: 2,   c: 10,  f: 1.5, kat: "sayur", hemat: true },
  { id: "sayur-sop",      nama: "Sayur sop",           porsi: "1 mangkuk",              k: 70,  p: 3,   c: 10,  f: 2,   kat: "sayur", hemat: true },
  { id: "sayur-lodeh",    nama: "Sayur lodeh",         porsi: "1 mangkuk",              k: 150, p: 4,   c: 10,  f: 11,  kat: "sayur", hemat: true },
  { id: "tumis-kangkung", nama: "Tumis kangkung",      porsi: "1 porsi (100 g)",        k: 90,  p: 3,   c: 5,   f: 7,   kat: "sayur", hemat: true },
  { id: "capcay",         nama: "Capcay",              porsi: "1 porsi",                k: 120, p: 6,   c: 10,  f: 6,   kat: "sayur" },
  { id: "brokoli",        nama: "Brokoli rebus",       porsi: "1 porsi (100 g)",        k: 35,  p: 2.4, c: 7,   f: 0.4, kat: "sayur" },
  { id: "urap",           nama: "Urap sayur",          porsi: "1 porsi",                k: 120, p: 4,   c: 10,  f: 7,   kat: "sayur", hemat: true },
  { id: "lalapan",        nama: "Lalapan (timun, kol, kemangi)", porsi: "1 porsi",     k: 15,  p: 1,   c: 3,   f: 0,   kat: "sayur", hemat: true },
  { id: "pecel",          nama: "Pecel (tanpa nasi)",  porsi: "1 porsi",                k: 250, p: 9,   c: 20,  f: 15,  kat: "sayur", hemat: true },
  { id: "gado-gado",      nama: "Gado-gado (tanpa lontong)", porsi: "1 porsi",          k: 300, p: 13,  c: 20,  f: 19,  kat: "sayur" },
  { id: "sambal",         nama: "Sambal",              porsi: "1 sdm",                  k: 20,  p: 0.3, c: 2,   f: 1.5, kat: "sayur", hemat: true },

  // ---- Buah ----
  { id: "pisang",         nama: "Pisang",              porsi: "1 buah sedang",          k: 90,  p: 1.1, c: 23,  f: 0.3, kat: "buah", hemat: true },
  { id: "pepaya",         nama: "Pepaya",              porsi: "1 potong (150 g)",       k: 65,  p: 0.7, c: 16,  f: 0.4, kat: "buah", hemat: true },
  { id: "apel",           nama: "Apel",                porsi: "1 buah (150 g)",         k: 80,  p: 0.4, c: 21,  f: 0.3, kat: "buah" },
  { id: "jeruk",          nama: "Jeruk",               porsi: "1 buah",                 k: 45,  p: 0.9, c: 11,  f: 0.1, kat: "buah", hemat: true },
  { id: "semangka",       nama: "Semangka",            porsi: "1 potong (200 g)",       k: 60,  p: 1.2, c: 15,  f: 0.3, kat: "buah", hemat: true },
  { id: "melon",          nama: "Melon",               porsi: "1 potong (150 g)",       k: 50,  p: 1.2, c: 12,  f: 0.3, kat: "buah" },
  { id: "mangga",         nama: "Mangga",              porsi: "1 buah (200 g)",         k: 120, p: 1.6, c: 30,  f: 0.8, kat: "buah" },
  { id: "alpukat",        nama: "Alpukat",             porsi: "½ buah (100 g)",         k: 160, p: 2,   c: 9,   f: 15,  kat: "buah" },
  { id: "buah-naga",      nama: "Buah naga",           porsi: "½ buah (150 g)",         k: 90,  p: 2,   c: 20,  f: 0.5, kat: "buah" },
  { id: "jambu-biji",     nama: "Jambu biji",          porsi: "1 buah (100 g)",         k: 70,  p: 2.6, c: 14,  f: 1,   kat: "buah", hemat: true },

  // ---- Minuman ----
  { id: "teh-manis",      nama: "Teh manis",           porsi: "1 gelas",                k: 90,  p: 0,   c: 22,  f: 0,   kat: "minum", hemat: true },
  { id: "teh-tawar",      nama: "Teh tawar",           porsi: "1 gelas",                k: 2,   p: 0,   c: 0.5, f: 0,   kat: "minum", hemat: true },
  { id: "kopi-hitam",     nama: "Kopi hitam tanpa gula", porsi: "1 gelas",              k: 5,   p: 0.3, c: 0,   f: 0,   kat: "minum", hemat: true },
  { id: "kopi-sachet",    nama: "Kopi susu sachet",    porsi: "1 sachet",               k: 90,  p: 1,   c: 15,  f: 3,   kat: "minum", hemat: true },
  { id: "es-kopi-susu",   nama: "Es kopi susu gula aren", porsi: "1 gelas",             k: 220, p: 4,   c: 35,  f: 7,   kat: "minum" },
  { id: "jus-jeruk",      nama: "Jus jeruk tanpa gula",porsi: "1 gelas",                k: 110, p: 1.7, c: 26,  f: 0.5, kat: "minum" },
  { id: "jus-alpukat",    nama: "Jus alpukat + susu kental", porsi: "1 gelas",          k: 300, p: 3,   c: 35,  f: 17,  kat: "minum" },
  { id: "susu-coklat",    nama: "Susu cokelat kotak",  porsi: "1 kotak (200 ml)",       k: 130, p: 6,   c: 18,  f: 4,   kat: "minum" },

  // ---- Camilan ----
  { id: "bakwan",         nama: "Bakwan / bala-bala",  porsi: "1 buah",                 k: 140, p: 2.5, c: 14,  f: 8,   kat: "camilan", hemat: true },
  { id: "pisang-goreng",  nama: "Pisang goreng",       porsi: "1 buah",                 k: 150, p: 1.5, c: 22,  f: 7,   kat: "camilan", hemat: true },
  { id: "martabak-manis", nama: "Martabak manis",      porsi: "1 potong",               k: 230, p: 5,   c: 33,  f: 9,   kat: "camilan" },
  { id: "martabak-telur", nama: "Martabak telur",      porsi: "1 potong",               k: 190, p: 8,   c: 13,  f: 12,  kat: "camilan" },
  { id: "kerupuk",        nama: "Kerupuk",             porsi: "1 keping besar",         k: 50,  p: 0.5, c: 6,   f: 3,   kat: "camilan", hemat: true },
  { id: "biskuit",        nama: "Biskuit",             porsi: "4 keping (30 g)",        k: 140, p: 2,   c: 20,  f: 6,   kat: "camilan" },
  { id: "cokelat",        nama: "Cokelat batang",      porsi: "30 g",                   k: 160, p: 2,   c: 17,  f: 9,   kat: "camilan" },
  { id: "almond",         nama: "Kacang almond",       porsi: "1 genggam (30 g)",       k: 170, p: 6,   c: 6,   f: 15,  kat: "camilan" },
  { id: "selai-kacang",   nama: "Selai kacang",        porsi: "1 sdm",                  k: 95,  p: 4,   c: 3,   f: 8,   kat: "camilan" },
  { id: "madu",           nama: "Madu",                porsi: "1 sdm",                  k: 64,  p: 0,   c: 17,  f: 0,   kat: "camilan" },

  // ---- Makanan jadi (porsi lengkap) ----
  { id: "nasi-goreng",    nama: "Nasi goreng + telur", porsi: "1 piring",               k: 550, p: 17,  c: 70,  f: 22,  kat: "jadi" },
  { id: "mie-ayam",       nama: "Mi ayam",             porsi: "1 mangkuk",              k: 450, p: 20,  c: 60,  f: 15,  kat: "jadi" },
  { id: "bakso",          nama: "Bakso + mi",          porsi: "1 mangkuk",              k: 380, p: 18,  c: 40,  f: 15,  kat: "jadi" },
  { id: "soto-ayam",      nama: "Soto ayam (tanpa nasi)", porsi: "1 mangkuk",           k: 180, p: 15,  c: 8,   f: 10,  kat: "jadi" },
  { id: "rawon",          nama: "Rawon (tanpa nasi)",  porsi: "1 mangkuk",              k: 250, p: 20,  c: 6,   f: 16,  kat: "jadi" },
  { id: "bubur-ayam",     nama: "Bubur ayam",          porsi: "1 mangkuk",              k: 370, p: 17,  c: 50,  f: 11,  kat: "jadi" },
  { id: "ketoprak",       nama: "Ketoprak",            porsi: "1 porsi",                k: 450, p: 15,  c: 55,  f: 18,  kat: "jadi" },
  { id: "siomay",         nama: "Siomay",              porsi: "1 porsi",                k: 350, p: 17,  c: 40,  f: 13,  kat: "jadi" },
  { id: "nasi-padang",    nama: "Nasi Padang (rendang/ayam + sayur)", porsi: "1 bungkus", k: 750, p: 30, c: 85, f: 30, kat: "jadi" },
  { id: "ayam-geprek",    nama: "Ayam geprek + nasi",  porsi: "1 porsi",                k: 650, p: 30,  c: 75,  f: 25,  kat: "jadi" },
  { id: "pecel-lele",     nama: "Pecel lele + nasi",   porsi: "1 porsi",                k: 550, p: 22,  c: 60,  f: 22,  kat: "jadi", hemat: true },
  { id: "warteg",         nama: "Nasi warteg (nasi + 2 lauk + sayur)", porsi: "1 porsi", k: 600, p: 22, c: 80, f: 20, kat: "jadi", hemat: true }
];
