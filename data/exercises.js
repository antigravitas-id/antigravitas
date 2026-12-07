/*
 * ============================================================
 *  DATA GERAKAN — Antigravitas.id
 * ============================================================
 *  Cukup edit file ini untuk menambah / mengubah gerakan.
 *  Lihat README.md bagian "Menambah gerakan baru".
 *
 *  Field setiap gerakan:
 *    id         : unik, huruf kecil + tanda minus (contoh: "push-up")
 *    nama       : nama yang tampil
 *    kategori   : salah satu id di CATEGORIES di bawah
 *    level      : 1 (paling mudah) – 10 (paling sulit)
 *    tipe       : "reps" (dihitung repetisi) atau "tahan" (dihitung detik)
 *    deskripsi  : penjelasan singkat
 *    prasyarat  : daftar id gerakan yang harus dikuasai dulu ([] = langsung terbuka)
 *    target     : target lulus, contoh "3 set x 8 repetisi"
 *    teknik     : 3–5 poin teknik
 *    kesalahan  : 2–3 kesalahan umum
 *    youtubeId  : ID video YouTube (bagian setelah "v=" atau "youtu.be/").
 *                 Biarkan "" kalau belum ada video.
 * ============================================================
 */

window.CATEGORIES = [
  { id: "push",       nama: "Push",        grup: "Dasar", ikon: "💪" },
  { id: "pull",       nama: "Pull",        grup: "Dasar", ikon: "🧗" },
  { id: "dip",        nama: "Dip",         grup: "Dasar", ikon: "⬇️" },
  { id: "core",       nama: "Core",        grup: "Dasar", ikon: "🔥" },
  { id: "kaki",       nama: "Kaki",        grup: "Dasar", ikon: "🦵" },
  { id: "mobilitas",  nama: "Mobilitas",   grup: "Dasar", ikon: "🧘" },
  { id: "handstand",  nama: "Handstand",   grup: "Skill", ikon: "🤸" },
  { id: "muscleup",   nama: "Muscle Up",   grup: "Skill", ikon: "🚀" },
  { id: "frontlever", nama: "Front Lever", grup: "Skill", ikon: "➖" },
  { id: "backlever",  nama: "Back Lever",  grup: "Skill", ikon: "🔙" },
  { id: "planche",    nama: "Planche",     grup: "Skill", ikon: "🛫" },
  { id: "flag",       nama: "Human Flag",  grup: "Skill", ikon: "🚩" },
  { id: "plyo",       nama: "Eksplosif",   grup: "Skill", ikon: "⚡" },
  { id: "rings",      nama: "Rings",       grup: "Skill", ikon: "⭕" }
];

window.EXERCISES = [
  /* ======================= PUSH ======================= */
  {
    id: "wall-push-up", nama: "Wall Push Up", kategori: "push", level: 1, tipe: "reps",
    deskripsi: "Push up berdiri dengan tangan bertumpu di dinding. Titik awal untuk membangun kekuatan dada, bahu, dan trisep.",
    prasyarat: [],
    target: "3 set x 20 repetisi",
    teknik: [
      "Tangan selebar bahu, setinggi dada",
      "Badan lurus dari kepala sampai tumit",
      "Turunkan dada sampai hampir menyentuh dinding",
      "Dorong kembali dengan terkontrol"
    ],
    kesalahan: ["Pinggul menekuk ke belakang", "Siku terbuka lebar 90° ke samping"],
    youtubeId: "wIPJvBQs7RA"
  },
  {
    id: "incline-push-up", nama: "Incline Push Up", kategori: "push", level: 2, tipe: "reps",
    deskripsi: "Push up dengan tangan di permukaan lebih tinggi (meja, bangku, tangga). Makin rendah pijakan, makin berat.",
    prasyarat: ["wall-push-up"],
    target: "3 set x 15 repetisi",
    teknik: [
      "Tangan sedikit lebih lebar dari bahu di tepi bangku",
      "Kencangkan perut dan bokong",
      "Siku membentuk sudut ±45° dari badan",
      "Dada menyentuh tepi bangku setiap repetisi"
    ],
    kesalahan: ["Kepala maju duluan", "Gerakan setengah, tidak turun penuh"],
    youtubeId: "XJtwYIaq-Yg"
  },
  {
    id: "knee-push-up", nama: "Knee Push Up", kategori: "push", level: 2, tipe: "reps",
    deskripsi: "Push up di lantai dengan lutut sebagai tumpuan. Melatih pola gerak push up penuh dengan beban lebih ringan.",
    prasyarat: ["wall-push-up"],
    target: "3 set x 15 repetisi",
    teknik: [
      "Garis lurus dari kepala sampai lutut",
      "Tangan di bawah bahu",
      "Turun sampai dada sekitar 5 cm dari lantai",
      "Buang napas saat mendorong"
    ],
    kesalahan: ["Pinggul terangkat tinggi", "Bahu naik ke arah telinga"],
    youtubeId: "bwWlK8f1-NM"
  },
  {
    id: "push-up", nama: "Push Up", kategori: "push", level: 3, tipe: "reps",
    deskripsi: "Gerakan dasar paling penting untuk dorong. Fondasi hampir semua skill push.",
    prasyarat: ["incline-push-up", "knee-push-up"],
    target: "3 set x 12 repetisi",
    teknik: [
      "Posisi plank tinggi, tangan di bawah bahu",
      "Perut dan bokong dikencangkan, badan seperti papan",
      "Siku ±45° dari badan",
      "Dada hampir menyentuh lantai, lalu dorong sampai lengan lurus",
      "Di atas, dorong lantai sedikit lagi (protraksi bahu)"
    ],
    kesalahan: ["Pinggang melengkung ke bawah (banana back)", "Kepala menunduk mencari lantai", "Siku mengembang 90°"],
    youtubeId: "IODxDxX7oi4"
  },
  {
    id: "wide-push-up", nama: "Wide Push Up", kategori: "push", level: 3, tipe: "reps",
    deskripsi: "Push up dengan tangan lebih lebar. Lebih menekankan dada dan menyiapkan archer push up.",
    prasyarat: ["push-up"],
    target: "3 set x 12 repetisi",
    teknik: [
      "Tangan ±1,5x lebar bahu, jari sedikit menghadap luar",
      "Tetap jaga badan lurus",
      "Turun terkontrol 2 detik"
    ],
    kesalahan: ["Tangan terlalu lebar sampai bahu sakit", "Turun tidak penuh"],
    youtubeId: "EsIdzx1J0iA"
  },
  {
    id: "diamond-push-up", nama: "Diamond Push Up", kategori: "push", level: 4, tipe: "reps",
    deskripsi: "Push up dengan ibu jari dan telunjuk membentuk berlian di bawah dada. Fokus ke trisep.",
    prasyarat: ["push-up"],
    target: "3 set x 10 repetisi",
    teknik: [
      "Tangan rapat membentuk berlian di bawah tulang dada",
      "Siku tetap dekat ke badan",
      "Dada turun menyentuh punggung tangan"
    ],
    kesalahan: ["Siku melebar ke samping", "Pinggul naik untuk mempermudah"],
    youtubeId: "kGhDnFwMY3E"
  },
  {
    id: "decline-push-up", nama: "Decline Push Up", kategori: "push", level: 5, tipe: "reps",
    deskripsi: "Push up dengan kaki di permukaan tinggi. Lebih banyak beban ke bahu dan dada atas.",
    prasyarat: ["push-up"],
    target: "3 set x 12 repetisi",
    teknik: [
      "Kaki di bangku setinggi lutut",
      "Badan tetap lurus, jangan melengkung",
      "Kepala sedikit di depan tangan saat turun"
    ],
    kesalahan: ["Pinggang turun karena core lemah", "Leher ditekuk ke bawah"],
    youtubeId: "J2m7ndoF4Ww"
  },
  {
    id: "archer-push-up", nama: "Archer Push Up", kategori: "push", level: 6, tipe: "reps",
    deskripsi: "Push up lebar dengan berat badan dipindah ke satu tangan, tangan lain lurus seperti memanah.",
    prasyarat: ["wide-push-up", "diamond-push-up"],
    target: "3 set x 6 repetisi per sisi",
    teknik: [
      "Tangan sangat lebar, jari menghadap luar",
      "Turun ke satu sisi, lengan lain tetap lurus",
      "Bahu tetap sejajar lantai",
      "Bergantian kiri dan kanan"
    ],
    kesalahan: ["Lengan yang lurus ikut menekuk", "Badan berputar"],
    youtubeId: "25t7UBYCMbE"
  },
  {
    id: "pseudo-planche-push-up", nama: "Pseudo Planche Push Up", kategori: "push", level: 7, tipe: "reps",
    deskripsi: "Push up dengan tangan di samping pinggang dan badan condong jauh ke depan. Membangun kekuatan untuk planche.",
    prasyarat: ["decline-push-up", "diamond-push-up"],
    target: "3 set x 8 repetisi",
    teknik: [
      "Tangan di samping perut/pinggang, jari menghadap samping atau belakang",
      "Condongkan bahu jauh melewati tangan",
      "Pertahankan condong itu sepanjang gerakan",
      "Badan tetap lurus seperti hollow"
    ],
    kesalahan: ["Condong hilang saat naik", "Siku melebar", "Pergelangan tidak dipanaskan dulu"],
    youtubeId: "lpZUsYQVwuE"
  },
  {
    id: "one-arm-push-up-incline", nama: "One Arm Push Up (Incline)", kategori: "push", level: 8, tipe: "reps",
    deskripsi: "Push up satu tangan dengan tangan di bangku. Turunkan tinggi bangku perlahan.",
    prasyarat: ["archer-push-up"],
    target: "3 set x 6 repetisi per sisi",
    teknik: [
      "Kaki dibuka lebar untuk keseimbangan",
      "Tangan bebas di belakang punggung",
      "Kencangkan seluruh badan, pinggul jangan berputar",
      "Turun terkontrol sampai dada menyentuh bangku"
    ],
    kesalahan: ["Badan berputar ke samping", "Kaki terlalu rapat"],
    youtubeId: "xp1tgjT_3k0"
  },
  {
    id: "one-arm-push-up", nama: "One Arm Push Up", kategori: "push", level: 9, tipe: "reps",
    deskripsi: "Push up penuh dengan satu tangan di lantai. Puncak progresi push dasar.",
    prasyarat: ["one-arm-push-up-incline"],
    target: "3 set x 5 repetisi per sisi",
    teknik: [
      "Kaki lebar, tangan di bawah dada",
      "Badan sedikit miring wajar, tapi pinggul tetap rata",
      "Turun sampai dada ±5 cm dari lantai",
      "Dorong eksplosif tapi terkontrol"
    ],
    kesalahan: ["Pinggul naik dan badan berputar", "Turun setengah"],
    youtubeId: "xp1tgjT_3k0"
  },

  /* ======================= PULL ======================= */
  {
    id: "dead-hang", nama: "Dead Hang", kategori: "pull", level: 1, tipe: "tahan",
    deskripsi: "Menggantung di palang dengan lengan lurus. Membangun kekuatan genggaman dan bahu.",
    prasyarat: [],
    target: "3 set x 30 detik tahan",
    teknik: [
      "Genggam palang selebar bahu, ibu jari melingkar",
      "Lengan lurus, badan rileks",
      "Bernapas normal"
    ],
    kesalahan: ["Melepas tiba-tiba, bukan turun dengan kaki", "Badan berayun"],
    youtubeId: "Qy3dd98NpWA"
  },
  {
    id: "scapula-pull", nama: "Scapula Pull", kategori: "pull", level: 2, tipe: "reps",
    deskripsi: "Dari dead hang, tarik tulang belikat ke bawah tanpa menekuk siku. Mengaktifkan otot punggung.",
    prasyarat: ["dead-hang"],
    target: "3 set x 10 repetisi",
    teknik: [
      "Mulai dari dead hang",
      "Tarik bahu menjauh dari telinga, lengan tetap lurus",
      "Badan naik sedikit (2–5 cm)",
      "Tahan 1 detik di atas"
    ],
    kesalahan: ["Siku ikut menekuk", "Gerakan terburu-buru"],
    youtubeId: ""
  },
  {
    id: "australian-row", nama: "Australian Row", kategori: "pull", level: 2, tipe: "reps",
    deskripsi: "Tarikan horizontal di palang rendah dengan badan miring di bawahnya.",
    prasyarat: ["dead-hang"],
    target: "3 set x 12 repetisi",
    teknik: [
      "Palang setinggi pinggang, badan lurus di bawahnya",
      "Tarik dada ke palang",
      "Rapatkan tulang belikat di atas",
      "Turun perlahan sampai lengan lurus"
    ],
    kesalahan: ["Pinggul jatuh", "Dagu dijulurkan ke palang"],
    youtubeId: "UaTnPqbK9ZA"
  },
  {
    id: "negative-pull-up", nama: "Negative Pull Up", kategori: "pull", level: 3, tipe: "reps",
    deskripsi: "Lompat ke posisi atas pull up, lalu turun sangat perlahan. Membangun kekuatan untuk pull up pertama.",
    prasyarat: ["scapula-pull", "australian-row"],
    target: "3 set x 5 repetisi (turun 5 detik)",
    teknik: [
      "Lompat atau naik kursi sampai dagu di atas palang",
      "Turun perlahan selama 5 detik",
      "Tetap kontrol sampai lengan lurus penuh"
    ],
    kesalahan: ["Jatuh cepat di setengah bawah", "Tidak sampai lurus penuh"],
    youtubeId: "jBSMDqs7OzM"
  },
  {
    id: "pull-up", nama: "Pull Up", kategori: "pull", level: 4, tipe: "reps",
    deskripsi: "Tarikan vertikal dengan telapak menghadap depan sampai dagu melewati palang.",
    prasyarat: ["negative-pull-up"],
    target: "3 set x 8 repetisi",
    teknik: [
      "Genggaman sedikit lebih lebar dari bahu (overhand)",
      "Mulai dengan menarik bahu ke bawah",
      "Tarik siku ke arah pinggang",
      "Dagu melewati palang, lalu turun sampai lurus"
    ],
    kesalahan: ["Menendang kaki (kipping) tanpa sengaja", "Setengah repetisi", "Bahu naik ke telinga"],
    youtubeId: "eGo4IYlbE5g"
  },
  {
    id: "chin-up", nama: "Chin Up", kategori: "pull", level: 4, tipe: "reps",
    deskripsi: "Seperti pull up tapi telapak menghadap ke wajah. Lebih banyak melibatkan bisep.",
    prasyarat: ["negative-pull-up"],
    target: "3 set x 8 repetisi",
    teknik: [
      "Genggaman underhand selebar bahu",
      "Dada dibusungkan ke arah palang",
      "Turun terkontrol sampai lengan lurus"
    ],
    kesalahan: ["Pergelangan ditekuk", "Mengayun badan"],
    youtubeId: "UfhT0OSUU0w"
  },
  {
    id: "wide-pull-up", nama: "Wide Pull Up", kategori: "pull", level: 5, tipe: "reps",
    deskripsi: "Pull up dengan genggaman lebar. Menekankan otot latissimus dan persiapan archer pull up.",
    prasyarat: ["pull-up"],
    target: "3 set x 8 repetisi",
    teknik: [
      "Genggaman ±1,5x lebar bahu",
      "Tarik dada ke palang",
      "Siku mengarah ke bawah dan samping"
    ],
    kesalahan: ["Genggaman terlalu lebar sehingga jangkauan pendek", "Leher dijulurkan"],
    youtubeId: "P8s_LRBp9lo"
  },
  {
    id: "l-sit-pull-up", nama: "L-Sit Pull Up", kategori: "pull", level: 6, tipe: "reps",
    deskripsi: "Pull up sambil menahan kaki lurus ke depan membentuk huruf L.",
    prasyarat: ["pull-up", "tuck-l-sit"],
    target: "3 set x 6 repetisi",
    teknik: [
      "Angkat kaki lurus sejajar lantai sebelum menarik",
      "Pertahankan L sepanjang gerakan",
      "Tarik tanpa mengayun"
    ],
    kesalahan: ["Kaki turun saat menarik", "Lutut menekuk"],
    youtubeId: "sbIxXuOI8D4"
  },
  {
    id: "typewriter-pull-up", nama: "Typewriter Pull Up", kategori: "pull", level: 7, tipe: "reps",
    deskripsi: "Naik ke atas palang lalu geser badan kiri-kanan di posisi atas.",
    prasyarat: ["wide-pull-up"],
    target: "3 set x 4 repetisi (kiri+kanan = 1)",
    teknik: [
      "Genggaman lebar",
      "Naik ke atas, lalu geser dada ke satu tangan",
      "Geser ke tangan lain tanpa turun",
      "Turun terkontrol"
    ],
    kesalahan: ["Badan turun saat bergeser", "Mengayun kaki"],
    youtubeId: "qKbCUP_vU5Y"
  },
  {
    id: "archer-pull-up", nama: "Archer Pull Up", kategori: "pull", level: 7, tipe: "reps",
    deskripsi: "Pull up lebar yang menarik ke satu sisi sementara lengan lain hampir lurus.",
    prasyarat: ["wide-pull-up", "chin-up"],
    target: "3 set x 5 repetisi per sisi",
    teknik: [
      "Genggaman sangat lebar",
      "Tarik ke arah satu tangan",
      "Lengan lain lurus mendorong palang ke samping",
      "Turun terkontrol"
    ],
    kesalahan: ["Lengan bantu menekuk terlalu banyak", "Gerakan tidak penuh"],
    youtubeId: "ziQjz1-DmX8"
  },
  {
    id: "one-arm-negative", nama: "One Arm Negative", kategori: "pull", level: 8, tipe: "reps",
    deskripsi: "Naik dengan dua tangan, lepas satu tangan, lalu turun perlahan dengan satu tangan.",
    prasyarat: ["archer-pull-up"],
    target: "3 set x 3 repetisi per sisi (turun 5 detik)",
    teknik: [
      "Naik dengan dua tangan sampai atas",
      "Lepas satu tangan, kencangkan seluruh badan",
      "Turun selama 5 detik",
      "Kaki rapat dan badan tidak berputar"
    ],
    kesalahan: ["Jatuh di bagian bawah", "Badan berputar"],
    youtubeId: "HZ67gjyQt0E"
  },
  {
    id: "one-arm-pull-up-assisted", nama: "One Arm Pull Up (Dibantu)", kategori: "pull", level: 9, tipe: "reps",
    deskripsi: "Pull up satu tangan dengan tangan lain memegang handuk atau tali di bawah sebagai bantuan.",
    prasyarat: ["one-arm-negative"],
    target: "3 set x 3 repetisi per sisi",
    teknik: [
      "Tangan kerja di palang, tangan bantu memegang handuk",
      "Pindahkan pegangan handuk makin rendah seiring kuat",
      "Bantuan sesedikit mungkin"
    ],
    kesalahan: ["Terlalu bergantung pada tangan bantu", "Mengayun"],
    youtubeId: "HZ67gjyQt0E"
  },
  {
    id: "one-arm-pull-up", nama: "One Arm Pull Up", kategori: "pull", level: 10, tipe: "reps",
    deskripsi: "Pull up penuh dengan satu tangan. Salah satu puncak kekuatan tarik calisthenics.",
    prasyarat: ["one-arm-pull-up-assisted"],
    target: "3 set x 1 repetisi per sisi",
    teknik: [
      "Mulai dari dead hang aktif satu tangan",
      "Kencangkan core dan kaki",
      "Tarik siku ke pinggang sambil sedikit memutar badan",
      "Dagu melewati palang"
    ],
    kesalahan: ["Kipping berlebihan", "Bahu tidak diaktifkan di bawah"],
    youtubeId: "HZ67gjyQt0E"
  },

  /* ======================= DIP ======================= */
  {
    id: "bench-dip", nama: "Bench Dip", kategori: "dip", level: 2, tipe: "reps",
    deskripsi: "Dip dengan tangan di bangku di belakang badan. Pengenalan gerakan dip.",
    prasyarat: [],
    target: "3 set x 15 repetisi",
    teknik: [
      "Tangan di tepi bangku, jari ke depan",
      "Punggung dekat bangku",
      "Turun sampai siku ±90°",
      "Bahu tetap turun, jauh dari telinga"
    ],
    kesalahan: ["Turun terlalu dalam sampai bahu sakit", "Siku melebar ke samping"],
    youtubeId: "E7WwqwD7NWE"
  },
  {
    id: "negative-dip", nama: "Negative Dip", kategori: "dip", level: 3, tipe: "reps",
    deskripsi: "Mulai dari posisi atas di palang paralel, turun perlahan.",
    prasyarat: ["bench-dip"],
    target: "3 set x 5 repetisi (turun 5 detik)",
    teknik: [
      "Lompat ke posisi topang, lengan lurus",
      "Badan sedikit condong ke depan",
      "Turun selama 5 detik sampai bahu sejajar siku"
    ],
    kesalahan: ["Jatuh cepat di bawah", "Bahu naik ke telinga"],
    youtubeId: "y9yrMvmS-yU"
  },
  {
    id: "parallel-bar-dip", nama: "Parallel Bar Dip", kategori: "dip", level: 4, tipe: "reps",
    deskripsi: "Dip penuh di palang paralel. Membangun dada bawah, bahu, dan trisep.",
    prasyarat: ["negative-dip"],
    target: "3 set x 10 repetisi",
    teknik: [
      "Lengan lurus di atas, bahu ditekan ke bawah",
      "Turun sampai bahu sedikit di bawah siku",
      "Dorong sampai lengan lurus penuh",
      "Kaki rapat atau ditekuk ke belakang"
    ],
    kesalahan: ["Turun terlalu dangkal", "Bahu membungkuk ke depan"],
    youtubeId: "2z8JmcrW-As"
  },
  {
    id: "ring-support-hold", nama: "Ring Support Hold", kategori: "dip", level: 5, tipe: "tahan",
    deskripsi: "Menahan posisi atas di gelang (ring) dengan lengan lurus dan stabil.",
    prasyarat: ["parallel-bar-dip"],
    target: "3 set x 30 detik tahan",
    teknik: [
      "Lengan lurus terkunci, ring dekat badan",
      "Putar ring sedikit ke luar (turn out)",
      "Bahu ditekan ke bawah, badan hollow"
    ],
    kesalahan: ["Ring bergoyang lebar", "Siku menekuk"],
    youtubeId: "kONbxg4kzkE"
  },
  {
    id: "ring-dip", nama: "Ring Dip", kategori: "dip", level: 6, tipe: "reps",
    deskripsi: "Dip di gelang yang tidak stabil. Jauh lebih berat dari dip palang.",
    prasyarat: ["ring-support-hold"],
    target: "3 set x 8 repetisi",
    teknik: [
      "Mulai dari support hold yang stabil",
      "Ring tetap dekat badan saat turun",
      "Turun sampai bahu di bawah siku",
      "Kunci lengan dan turn out di atas"
    ],
    kesalahan: ["Ring melebar menjauhi badan", "Repetisi dangkal"],
    youtubeId: "85vj2qzhEYc"
  },

  /* ======================= CORE ======================= */
  {
    id: "plank", nama: "Plank", kategori: "core", level: 1, tipe: "tahan",
    deskripsi: "Menahan badan lurus bertumpu pada lengan bawah. Dasar kekuatan inti.",
    prasyarat: [],
    target: "3 set x 60 detik tahan",
    teknik: [
      "Siku di bawah bahu",
      "Badan lurus dari kepala sampai tumit",
      "Kencangkan perut dan bokong",
      "Bernapas teratur"
    ],
    kesalahan: ["Pinggul terlalu tinggi atau jatuh", "Menahan napas"],
    youtubeId: "kL_NJAkCQBg"
  },
  {
    id: "side-plank", nama: "Side Plank", kategori: "core", level: 2, tipe: "tahan",
    deskripsi: "Plank menyamping bertumpu satu lengan. Melatih otot samping perut, penting untuk human flag.",
    prasyarat: ["plank"],
    target: "3 set x 30 detik per sisi",
    teknik: [
      "Siku di bawah bahu",
      "Pinggul diangkat, badan lurus",
      "Kaki ditumpuk atau satu di depan"
    ],
    kesalahan: ["Pinggul turun", "Badan condong ke depan"],
    youtubeId: "NXr4Fw8q60o"
  },
  {
    id: "hollow-body-hold", nama: "Hollow Body Hold", kategori: "core", level: 3, tipe: "tahan",
    deskripsi: "Berbaring telentang, angkat bahu dan kaki membentuk 'pisang'. Posisi tubuh dasar senam.",
    prasyarat: ["plank"],
    target: "3 set x 30 detik tahan",
    teknik: [
      "Punggung bawah menempel lantai",
      "Lengan lurus di atas kepala, kaki lurus rapat",
      "Bahu dan kaki sedikit terangkat",
      "Mulai dengan lutut ditekuk kalau terlalu berat"
    ],
    kesalahan: ["Punggung bawah terangkat", "Leher tegang menekuk"],
    youtubeId: "BQCdzRPE9Ao"
  },
  {
    id: "hanging-knee-raise", nama: "Hanging Knee Raise", kategori: "core", level: 3, tipe: "reps",
    deskripsi: "Menggantung di palang lalu angkat lutut ke dada.",
    prasyarat: ["hollow-body-hold", "dead-hang"],
    target: "3 set x 12 repetisi",
    teknik: [
      "Gantung dengan bahu aktif",
      "Angkat lutut setinggi dada, gulung panggul",
      "Turun perlahan tanpa berayun"
    ],
    kesalahan: ["Mengayun badan", "Lutut hanya sampai pinggang"],
    youtubeId: "dPwg1E_ygjc"
  },
  {
    id: "tuck-l-sit", nama: "Tuck L-Sit", kategori: "core", level: 4, tipe: "tahan",
    deskripsi: "Bertumpu dua tangan di lantai/paralel, angkat badan dengan lutut ditekuk ke dada.",
    prasyarat: ["hollow-body-hold"],
    target: "3 set x 15 detik tahan",
    teknik: [
      "Tangan di samping pinggul, lengan lurus terkunci",
      "Tekan lantai, bahu turun",
      "Lutut ke dada, kaki terangkat"
    ],
    kesalahan: ["Siku menekuk", "Bahu naik ke telinga"],
    youtubeId: "fEQg1Tr6LN4"
  },
  {
    id: "l-sit", nama: "L-Sit", kategori: "core", level: 5, tipe: "tahan",
    deskripsi: "Menahan badan di atas tangan dengan kaki lurus ke depan membentuk huruf L.",
    prasyarat: ["tuck-l-sit"],
    target: "3 set x 15 detik tahan",
    teknik: [
      "Lengan lurus, bahu ditekan ke bawah",
      "Kaki lurus rapat sejajar lantai",
      "Ujung kaki diruncingkan",
      "Latih dengan satu kaki lurus dulu kalau perlu"
    ],
    kesalahan: ["Lutut menekuk", "Kaki turun di bawah sejajar"],
    youtubeId: "cu0fHp8HCDo"
  },
  {
    id: "hanging-leg-raise", nama: "Hanging Leg Raise", kategori: "core", level: 5, tipe: "reps",
    deskripsi: "Menggantung lalu angkat kaki lurus sampai sejajar atau lebih tinggi.",
    prasyarat: ["hanging-knee-raise"],
    target: "3 set x 10 repetisi",
    teknik: [
      "Kaki lurus rapat",
      "Angkat minimal sejajar lantai",
      "Turun terkontrol 2 detik",
      "Tanpa ayunan"
    ],
    kesalahan: ["Lutut menekuk", "Menggunakan ayunan"],
    youtubeId: ""
  },
  {
    id: "toes-to-bar", nama: "Toes to Bar", kategori: "core", level: 6, tipe: "reps",
    deskripsi: "Leg raise penuh sampai ujung kaki menyentuh palang.",
    prasyarat: ["hanging-leg-raise"],
    target: "3 set x 8 repetisi",
    teknik: [
      "Mulai dari gantung aktif",
      "Kaki lurus naik, dorong palang ke bawah dengan lengan",
      "Sentuh palang dengan ujung kaki",
      "Turun terkontrol"
    ],
    kesalahan: ["Kipping besar", "Lutut menekuk banyak"],
    youtubeId: "v6dgseykbLI"
  },
  {
    id: "v-sit", nama: "V-Sit", kategori: "core", level: 8, tipe: "tahan",
    deskripsi: "Lanjutan L-sit: kaki diangkat lebih tinggi membentuk huruf V.",
    prasyarat: ["l-sit", "hanging-leg-raise"],
    target: "3 set x 10 detik tahan",
    teknik: [
      "Dari L-sit, condongkan bahu sedikit ke belakang",
      "Angkat kaki setinggi mungkin",
      "Lengan lurus, tekan lantai kuat",
      "Butuh kelenturan hamstring yang baik"
    ],
    kesalahan: ["Lengan menekuk", "Punggung membungkuk berlebihan"],
    youtubeId: ""
  },

  /* ======================= KAKI ======================= */
  {
    id: "squat", nama: "Squat", kategori: "kaki", level: 1, tipe: "reps",
    deskripsi: "Jongkok berdiri dengan berat badan. Dasar kekuatan kaki.",
    prasyarat: [],
    target: "3 set x 20 repetisi",
    teknik: [
      "Kaki selebar bahu, ujung kaki sedikit keluar",
      "Dorong pinggul ke belakang dan bawah",
      "Lutut searah ujung kaki",
      "Paha minimal sejajar lantai, tumit tetap menempel"
    ],
    kesalahan: ["Lutut masuk ke dalam", "Tumit terangkat", "Punggung membungkuk"],
    youtubeId: "gsNoPYwWXeM"
  },
  {
    id: "reverse-lunge", nama: "Reverse Lunge", kategori: "kaki", level: 2, tipe: "reps",
    deskripsi: "Melangkah ke belakang lalu turunkan lutut. Melatih kaki satu per satu dan keseimbangan.",
    prasyarat: ["squat"],
    target: "3 set x 10 repetisi per kaki",
    teknik: [
      "Langkah ke belakang cukup jauh",
      "Turun sampai lutut belakang hampir menyentuh lantai",
      "Badan tegak",
      "Dorong dengan tumit kaki depan"
    ],
    kesalahan: ["Lutut depan masuk ke dalam", "Badan condong jauh ke depan"],
    youtubeId: "Ry-wqegeKlE"
  },
  {
    id: "bulgarian-split-squat", nama: "Bulgarian Split Squat", kategori: "kaki", level: 3, tipe: "reps",
    deskripsi: "Split squat dengan kaki belakang di bangku. Sangat efektif untuk kekuatan satu kaki.",
    prasyarat: ["reverse-lunge"],
    target: "3 set x 10 repetisi per kaki",
    teknik: [
      "Punggung kaki belakang di bangku",
      "Kaki depan cukup jauh di depan bangku",
      "Turun lurus ke bawah",
      "Lutut depan searah jari kaki"
    ],
    kesalahan: ["Kaki depan terlalu dekat bangku", "Tumit depan terangkat"],
    youtubeId: "hiLF_pF3EJM"
  },
  {
    id: "box-pistol", nama: "Box Pistol", kategori: "kaki", level: 4, tipe: "reps",
    deskripsi: "Pistol squat ke kotak/kursi. Turunkan tinggi kotak bertahap.",
    prasyarat: ["bulgarian-split-squat"],
    target: "3 set x 8 repetisi per kaki",
    teknik: [
      "Berdiri satu kaki di depan kursi",
      "Kaki lain lurus ke depan",
      "Turun terkontrol sampai duduk ringan",
      "Berdiri tanpa ayunan"
    ],
    kesalahan: ["Menjatuhkan badan ke kursi", "Lutut masuk ke dalam"],
    youtubeId: "vo4wzSG3QT0"
  },
  {
    id: "shrimp-squat-assisted", nama: "Shrimp Squat (Bantuan)", kategori: "kaki", level: 5, tipe: "reps",
    deskripsi: "Squat satu kaki dengan kaki lain ditekuk ke belakang, sambil berpegangan untuk bantuan.",
    prasyarat: ["bulgarian-split-squat"],
    target: "3 set x 8 repetisi per kaki",
    teknik: [
      "Pegang dinding/tiang untuk keseimbangan",
      "Tekuk kaki bebas ke belakang",
      "Turun sampai lutut belakang menyentuh bantal",
      "Badan condong sedikit ke depan"
    ],
    kesalahan: ["Terlalu banyak menarik dengan tangan", "Tumit depan terangkat"],
    youtubeId: "rTzhpKLvJko"
  },
  {
    id: "shrimp-squat", nama: "Shrimp Squat", kategori: "kaki", level: 6, tipe: "reps",
    deskripsi: "Shrimp squat penuh tanpa pegangan.",
    prasyarat: ["shrimp-squat-assisted"],
    target: "3 set x 6 repetisi per kaki",
    teknik: [
      "Pegang kaki belakang dengan tangan (versi sulit) atau lepas",
      "Lengan lain ke depan untuk keseimbangan",
      "Lutut belakang menyentuh lantai pelan",
      "Naik tanpa melompat"
    ],
    kesalahan: ["Lutut menghantam lantai", "Kehilangan keseimbangan karena terburu-buru"],
    youtubeId: "rTzhpKLvJko"
  },
  {
    id: "pistol-squat", nama: "Pistol Squat", kategori: "kaki", level: 6, tipe: "reps",
    deskripsi: "Squat satu kaki penuh dengan kaki lain lurus ke depan.",
    prasyarat: ["box-pistol"],
    target: "3 set x 5 repetisi per kaki",
    teknik: [
      "Kaki bebas lurus ke depan, tidak menyentuh lantai",
      "Lengan ke depan sebagai penyeimbang",
      "Turun penuh, tumit tetap menempel",
      "Naik dengan terkontrol"
    ],
    kesalahan: ["Tumit terangkat (kurang mobilitas pergelangan kaki)", "Memantul di bawah"],
    youtubeId: "FU6zxas1NXM"
  },

  /* ======================= HANDSTAND ======================= */
  {
    id: "pike-hold", nama: "Pike Hold", kategori: "handstand", level: 3, tipe: "tahan",
    deskripsi: "Posisi V terbalik dengan pinggul tinggi dan beban di tangan. Membiasakan bahu menopang beban di atas kepala.",
    prasyarat: [],
    target: "3 set x 30 detik tahan",
    teknik: [
      "Tangan selebar bahu, jari terbuka",
      "Pinggul setinggi mungkin, kaki lurus",
      "Dorong lantai menjauh, telinga di antara lengan"
    ],
    kesalahan: ["Punggung membungkuk", "Bahu tidak didorong"],
    youtubeId: "lIZ_C4VJnmc"
  },
  {
    id: "pike-push-up", nama: "Pike Push Up", kategori: "handstand", level: 5, tipe: "reps",
    deskripsi: "Push up dalam posisi pike. Membangun kekuatan bahu untuk handstand push up.",
    prasyarat: ["pike-hold", "push-up"],
    target: "3 set x 10 repetisi",
    teknik: [
      "Mulai dari pike hold",
      "Turunkan kepala ke depan tangan, membentuk segitiga",
      "Siku mengarah ke belakang",
      "Dorong sampai lengan lurus"
    ],
    kesalahan: ["Kepala turun tepat di antara tangan", "Pinggul turun"],
    youtubeId: "lIZ_C4VJnmc"
  },
  {
    id: "wall-walk", nama: "Wall Walk", kategori: "handstand", level: 4, tipe: "reps",
    deskripsi: "Kaki di dinding, berjalan mundur dengan tangan sampai badan hampir tegak. Melatih keberanian terbalik.",
    prasyarat: ["pike-hold"],
    target: "3 set x 5 repetisi",
    teknik: [
      "Mulai dari posisi push up, kaki di dinding",
      "Jalan kaki naik, tangan mundur ke dinding",
      "Berhenti saat dada ±30 cm dari dinding",
      "Turun dengan jalan yang sama"
    ],
    kesalahan: ["Punggung melengkung", "Turun dengan menjatuhkan diri"],
    youtubeId: "NK_OcHEm8yM"
  },
  {
    id: "chest-to-wall-handstand", nama: "Chest-to-Wall Handstand", kategori: "handstand", level: 5, tipe: "tahan",
    deskripsi: "Handstand menghadap dinding. Membangun garis tubuh lurus yang benar.",
    prasyarat: ["wall-walk"],
    target: "3 set x 45 detik tahan",
    teknik: [
      "Tangan 10–20 cm dari dinding",
      "Badan lurus, perut ke dinding",
      "Bahu didorong ke telinga (elevasi)",
      "Lihat lantai di antara tangan"
    ],
    kesalahan: ["Punggung melengkung (banana)", "Bahu tidak terbuka penuh"],
    youtubeId: "hLYXOP-rFk8"
  },
  {
    id: "back-to-wall-handstand", nama: "Back-to-Wall Handstand", kategori: "handstand", level: 5, tipe: "tahan",
    deskripsi: "Handstand membelakangi dinding (kick up). Latih tendangan naik dan lepas tumit dari dinding.",
    prasyarat: ["wall-walk"],
    target: "3 set x 45 detik tahan",
    teknik: [
      "Tangan ±20 cm dari dinding",
      "Tendang naik dengan satu kaki, kaki lain mengikuti",
      "Latih melepas tumit dari dinding beberapa detik",
      "Koreksi dengan jari tangan"
    ],
    kesalahan: ["Tendangan terlalu keras", "Siku menekuk"],
    youtubeId: "hLYXOP-rFk8"
  },
  {
    id: "freestanding-handstand", nama: "Freestanding Handstand", kategori: "handstand", level: 7, tipe: "tahan",
    deskripsi: "Handstand bebas tanpa dinding.",
    prasyarat: ["chest-to-wall-handstand", "back-to-wall-handstand"],
    target: "5 x 20 detik tahan",
    teknik: [
      "Kick up terkontrol ke tengah",
      "Garis lurus: pergelangan–bahu–pinggul–kaki",
      "Seimbangkan dengan jari (kalau jatuh ke depan) dan pangkal telapak (ke belakang)",
      "Pelajari cara jatuh aman: putar badan (cartwheel)"
    ],
    kesalahan: ["Takut jatuh sehingga tidak berani naik penuh", "Badan melengkung"],
    youtubeId: "KNC5lkoE2Fs"
  },
  {
    id: "wall-handstand-push-up", nama: "Wall Handstand Push Up", kategori: "handstand", level: 8, tipe: "reps",
    deskripsi: "Push up dalam posisi handstand di dinding.",
    prasyarat: ["pike-push-up", "chest-to-wall-handstand"],
    target: "3 set x 5 repetisi",
    teknik: [
      "Handstand membelakangi dinding",
      "Turun membentuk segitiga: kepala di depan tangan",
      "Kepala menyentuh bantal tipis",
      "Dorong kembali sampai lengan lurus"
    ],
    kesalahan: ["Kepala dijatuhkan keras ke lantai", "Siku melebar ke samping"],
    youtubeId: "gdhmNaZ7nAk"
  },

  /* ======================= MUSCLE UP ======================= */
  {
    id: "explosive-pull-up", nama: "Explosive Pull Up", kategori: "muscleup", level: 5, tipe: "reps",
    deskripsi: "Pull up secepat dan setinggi mungkin. Dasar tenaga untuk muscle up.",
    prasyarat: ["pull-up"],
    target: "3 set x 6 repetisi",
    teknik: [
      "Mulai dari dead hang aktif",
      "Tarik secepat mungkin",
      "Targetkan dada setinggi palang",
      "Turun terkontrol"
    ],
    kesalahan: ["Pelan di tengah gerakan", "Ayunan kaki tidak terkontrol"],
    youtubeId: "s85LNjqQknM"
  },
  {
    id: "chest-to-bar-pull-up", nama: "Chest-to-Bar Pull Up", kategori: "muscleup", level: 6, tipe: "reps",
    deskripsi: "Pull up eksplosif sampai dada bawah menyentuh palang.",
    prasyarat: ["explosive-pull-up"],
    target: "3 set x 5 repetisi",
    teknik: [
      "Tarik palang ke arah pinggang",
      "Badan sedikit condong ke belakang",
      "Dada bawah menyentuh palang"
    ],
    kesalahan: ["Berhenti di dagu", "Siku membuka lebar"],
    youtubeId: "zLDKemkGuzg"
  },
  {
    id: "straight-bar-dip", nama: "Straight Bar Dip", kategori: "muscleup", level: 5, tipe: "reps",
    deskripsi: "Dip di atas palang lurus. Melatih fase akhir muscle up.",
    prasyarat: ["parallel-bar-dip"],
    target: "3 set x 10 repetisi",
    teknik: [
      "Topang di atas palang, palang di depan pinggul",
      "Condongkan badan ke depan",
      "Turun sampai dada menyentuh palang",
      "Dorong sampai lurus"
    ],
    kesalahan: ["Badan terlalu tegak sehingga jatuh ke belakang", "Repetisi dangkal"],
    youtubeId: "ljC-qdlYktM"
  },
  {
    id: "negative-muscle-up", nama: "Negative Muscle Up", kategori: "muscleup", level: 7, tipe: "reps",
    deskripsi: "Mulai dari atas palang, turun perlahan melewati fase transisi.",
    prasyarat: ["chest-to-bar-pull-up", "straight-bar-dip"],
    target: "3 set x 3 repetisi (turun 5 detik)",
    teknik: [
      "Mulai di posisi atas straight bar dip",
      "Turun ke dip bawah",
      "Lewati transisi perlahan, siku tetap dekat",
      "Lanjutkan sampai dead hang"
    ],
    kesalahan: ["Jatuh di transisi", "Genggaman tidak false grip (kalau dipakai)"],
    youtubeId: "p7q0UhxPdLY"
  },
  {
    id: "muscle-up", nama: "Muscle Up", kategori: "muscleup", level: 8, tipe: "reps",
    deskripsi: "Pull up eksplosif yang dilanjutkan dengan transisi dan dip di atas palang.",
    prasyarat: ["negative-muscle-up"],
    target: "3 set x 3 repetisi",
    teknik: [
      "Ayunan kecil terkontrol (hollow → arch)",
      "Tarik eksplosif ke arah pinggang",
      "Lempar dada ke atas palang, siku cepat ke depan",
      "Dorong keluar seperti straight bar dip"
    ],
    kesalahan: ["Satu tangan naik duluan (chicken wing)", "Tarikan kurang tinggi"],
    youtubeId: "p7q0UhxPdLY"
  },

  /* ======================= FRONT LEVER ======================= */
  {
    id: "tuck-front-lever", nama: "Tuck Front Lever", kategori: "frontlever", level: 5, tipe: "tahan",
    deskripsi: "Menggantung horizontal menghadap atas dengan lutut ditekuk ke dada.",
    prasyarat: ["pull-up", "hollow-body-hold"],
    target: "3 set x 15 detik tahan",
    teknik: [
      "Lengan lurus, tekan palang ke arah pinggul",
      "Punggung sejajar lantai",
      "Lutut rapat ke dada",
      "Bahu turun dan sedikit ke depan"
    ],
    kesalahan: ["Siku menekuk", "Pinggul lebih rendah dari bahu"],
    youtubeId: "lkGhntOoLNk"
  },
  {
    id: "advanced-tuck-front-lever", nama: "Advanced Tuck Front Lever", kategori: "frontlever", level: 6, tipe: "tahan",
    deskripsi: "Seperti tuck tapi punggung rata dan lutut dijauhkan dari dada (paha 90°).",
    prasyarat: ["tuck-front-lever"],
    target: "3 set x 12 detik tahan",
    teknik: [
      "Punggung rata, tidak membulat",
      "Paha tegak lurus badan",
      "Lengan lurus terkunci"
    ],
    kesalahan: ["Punggung membulat", "Pinggul turun"],
    youtubeId: "D-dOt8Ey5Ig"
  },
  {
    id: "one-leg-front-lever", nama: "One Leg Front Lever", kategori: "frontlever", level: 7, tipe: "tahan",
    deskripsi: "Satu kaki lurus, satu ditekuk. Jembatan menuju straddle.",
    prasyarat: ["advanced-tuck-front-lever"],
    target: "3 set x 10 detik per kaki",
    teknik: [
      "Mulai dari advanced tuck",
      "Luruskan satu kaki, sejajar badan",
      "Pinggul tetap rata"
    ],
    kesalahan: ["Pinggul berputar", "Kaki lurus turun"],
    youtubeId: "R8WPTBPznTA"
  },
  {
    id: "straddle-front-lever", nama: "Straddle Front Lever", kategori: "frontlever", level: 8, tipe: "tahan",
    deskripsi: "Front lever dengan kaki lurus terbuka lebar.",
    prasyarat: ["one-leg-front-lever"],
    target: "3 set x 8 detik tahan",
    teknik: [
      "Kaki lurus, buka selebar mungkin",
      "Badan lurus sejajar lantai",
      "Kencangkan bokong dan perut"
    ],
    kesalahan: ["Pinggang melengkung ke bawah", "Lutut menekuk"],
    youtubeId: "5g8-sj-8snc"
  },
  {
    id: "front-lever", nama: "Front Lever", kategori: "frontlever", level: 9, tipe: "tahan",
    deskripsi: "Badan lurus horizontal penuh dengan kaki rapat.",
    prasyarat: ["straddle-front-lever"],
    target: "3 set x 8 detik tahan",
    teknik: [
      "Lengan lurus, tekan palang ke bawah",
      "Badan lurus seperti papan, kaki rapat",
      "Jari kaki diruncingkan",
      "Bahu sejajar pinggul"
    ],
    kesalahan: ["Pinggul jatuh", "Siku menekuk"],
    youtubeId: "5g8-sj-8snc"
  },

  /* ======================= BACK LEVER ======================= */
  {
    id: "skin-the-cat", nama: "Skin the Cat", kategori: "backlever", level: 4, tipe: "reps",
    deskripsi: "Dari gantung, putar badan ke belakang melewati lengan lalu kembali. Membuka mobilitas bahu.",
    prasyarat: ["dead-hang", "hanging-knee-raise"],
    target: "3 set x 5 repetisi",
    teknik: [
      "Angkat lutut, putar badan ke belakang di antara lengan",
      "Turun perlahan sampai bahu terasa meregang",
      "Kembali dengan jalur yang sama",
      "Gerak pelan dan terkontrol"
    ],
    kesalahan: ["Turun terlalu cepat", "Memaksa bahu yang sakit"],
    youtubeId: "QHnpUcVwZOk"
  },
  {
    id: "german-hang", nama: "German Hang", kategori: "backlever", level: 4, tipe: "tahan",
    deskripsi: "Menahan posisi paling bawah skin the cat. Meregangkan bahu.",
    prasyarat: ["skin-the-cat"],
    target: "3 set x 20 detik tahan",
    teknik: [
      "Turun ke posisi german hang dengan pelan",
      "Rileks tapi bahu tetap aktif",
      "Kaki boleh menyentuh lantai saat awal"
    ],
    kesalahan: ["Bahu sepenuhnya lemas", "Masuk terlalu dalam di awal"],
    youtubeId: "v65qjfCG6es"
  },
  {
    id: "tuck-back-lever", nama: "Tuck Back Lever", kategori: "backlever", level: 5, tipe: "tahan",
    deskripsi: "Horizontal menghadap bawah dengan lutut ditekuk ke dada.",
    prasyarat: ["german-hang"],
    target: "3 set x 15 detik tahan",
    teknik: [
      "Masuk dari skin the cat",
      "Punggung sejajar lantai",
      "Lengan lurus, tekan palang"
    ],
    kesalahan: ["Siku menekuk", "Kepala terlalu menunduk"],
    youtubeId: "FZZqbeZti84"
  },
  {
    id: "advanced-tuck-back-lever", nama: "Advanced Tuck Back Lever", kategori: "backlever", level: 6, tipe: "tahan",
    deskripsi: "Back lever dengan punggung rata dan paha 90°.",
    prasyarat: ["tuck-back-lever"],
    target: "3 set x 12 detik tahan",
    teknik: [
      "Punggung rata",
      "Paha tegak lurus badan",
      "Pinggul sejajar bahu"
    ],
    kesalahan: ["Pinggul terlalu tinggi", "Punggung membulat"],
    youtubeId: "FZZqbeZti84"
  },
  {
    id: "straddle-back-lever", nama: "Straddle Back Lever", kategori: "backlever", level: 7, tipe: "tahan",
    deskripsi: "Back lever dengan kaki lurus terbuka.",
    prasyarat: ["advanced-tuck-back-lever"],
    target: "3 set x 10 detik tahan",
    teknik: [
      "Kaki lurus terbuka lebar",
      "Badan lurus horizontal",
      "Bokong dikencangkan"
    ],
    kesalahan: ["Pinggang melengkung", "Kaki menekuk"],
    youtubeId: "FZZqbeZti84"
  },
  {
    id: "back-lever", nama: "Back Lever", kategori: "backlever", level: 8, tipe: "tahan",
    deskripsi: "Badan lurus horizontal menghadap lantai dengan kaki rapat.",
    prasyarat: ["straddle-back-lever"],
    target: "3 set x 10 detik tahan",
    teknik: [
      "Badan seperti papan, kaki rapat",
      "Lengan lurus",
      "Pinggul tidak menekuk",
      "Kepala netral"
    ],
    kesalahan: ["Pinggul menekuk (pike)", "Pinggang melengkung"],
    youtubeId: "FZZqbeZti84"
  },

  /* ======================= PLANCHE ======================= */
  {
    id: "planche-lean", nama: "Planche Lean", kategori: "planche", level: 4, tipe: "tahan",
    deskripsi: "Posisi push up dengan bahu condong jauh melewati tangan.",
    prasyarat: ["push-up"],
    target: "3 set x 30 detik tahan",
    teknik: [
      "Jari menghadap samping atau belakang",
      "Condongkan bahu ke depan tangan",
      "Lengan lurus terkunci",
      "Badan hollow, bahu didorong (protraksi)"
    ],
    kesalahan: ["Siku menekuk", "Pinggang melengkung"],
    youtubeId: "oyCCOwhaiZI"
  },
  {
    id: "frog-stand", nama: "Frog Stand", kategori: "planche", level: 4, tipe: "tahan",
    deskripsi: "Lutut bertumpu di siku, condongkan badan sampai kaki terangkat. Melatih keseimbangan di tangan.",
    prasyarat: ["push-up"],
    target: "3 set x 30 detik tahan",
    teknik: [
      "Jongkok, tangan di lantai selebar bahu",
      "Letakkan lutut di bagian belakang lengan atas",
      "Condong ke depan sampai kaki lepas",
      "Pandangan sedikit ke depan"
    ],
    kesalahan: ["Takut condong", "Jari tidak menekan untuk keseimbangan"],
    youtubeId: "m6Dsxcuv4Xs"
  },
  {
    id: "tuck-planche", nama: "Tuck Planche", kategori: "planche", level: 6, tipe: "tahan",
    deskripsi: "Menahan badan horizontal di tangan dengan lutut ditekuk, tanpa bersandar di siku.",
    prasyarat: ["planche-lean", "frog-stand"],
    target: "3 set x 15 detik tahan",
    teknik: [
      "Lengan lurus terkunci",
      "Bahu condong ke depan tangan",
      "Punggung sedikit membulat, bahu didorong",
      "Pinggul setinggi bahu"
    ],
    kesalahan: ["Siku menekuk", "Pinggul terlalu rendah"],
    youtubeId: "M5il8Jpltt8"
  },
  {
    id: "advanced-tuck-planche", nama: "Advanced Tuck Planche", kategori: "planche", level: 7, tipe: "tahan",
    deskripsi: "Tuck planche dengan punggung rata dan lutut lebih jauh dari dada.",
    prasyarat: ["tuck-planche"],
    target: "3 set x 12 detik tahan",
    teknik: [
      "Punggung rata",
      "Pinggul setinggi bahu",
      "Condong lebih jauh dari tuck",
      "Lengan tetap lurus"
    ],
    kesalahan: ["Punggung membulat kembali", "Condong kurang"],
    youtubeId: "52kD1wrjYy8"
  },
  {
    id: "straddle-planche", nama: "Straddle Planche", kategori: "planche", level: 9, tipe: "tahan",
    deskripsi: "Planche dengan kaki lurus terbuka lebar.",
    prasyarat: ["advanced-tuck-planche"],
    target: "3 set x 8 detik tahan",
    teknik: [
      "Kaki lurus terbuka lebar",
      "Badan lurus sejajar lantai",
      "Condong bahu jauh ke depan",
      "Kencangkan bokong"
    ],
    kesalahan: ["Pinggang melengkung", "Siku menekuk"],
    youtubeId: "81nA7xl7BaY"
  },

  /* ======================= HUMAN FLAG ======================= */
  {
    id: "vertical-flag", nama: "Vertical Flag", kategori: "flag", level: 5, tipe: "tahan",
    deskripsi: "Memegang tiang dengan dua tangan, badan tegak lurus ke atas. Belajar posisi tangan dorong-tarik.",
    prasyarat: ["side-plank", "pull-up"],
    target: "3 set x 15 detik tahan",
    teknik: [
      "Tangan atas menarik, tangan bawah mendorong",
      "Jarak tangan lebih dari lebar bahu",
      "Badan lurus vertikal",
      "Lengan bawah lurus terkunci"
    ],
    kesalahan: ["Lengan bawah menekuk", "Badan menempel tiang"],
    youtubeId: "TF9XhvYh_m8"
  },
  {
    id: "tuck-flag", nama: "Tuck Flag", kategori: "flag", level: 6, tipe: "tahan",
    deskripsi: "Human flag dengan lutut ditekuk ke dada.",
    prasyarat: ["vertical-flag"],
    target: "3 set x 10 detik tahan",
    teknik: [
      "Dari vertical flag, turunkan pinggul ke samping",
      "Lutut ke dada",
      "Dorong tangan bawah kuat",
      "Bahu atas aktif menarik"
    ],
    kesalahan: ["Lengan bawah menekuk", "Badan berputar ke depan"],
    youtubeId: "TF9XhvYh_m8"
  },
  {
    id: "straddle-flag", nama: "Straddle Flag", kategori: "flag", level: 8, tipe: "tahan",
    deskripsi: "Human flag dengan kaki lurus terbuka lebar.",
    prasyarat: ["tuck-flag"],
    target: "3 set x 8 detik tahan",
    teknik: [
      "Kaki lurus terbuka lebar",
      "Pinggul sejajar bahu",
      "Otot samping (obliques) dikencangkan"
    ],
    kesalahan: ["Pinggul jatuh", "Badan menghadap lantai"],
    youtubeId: "TF9XhvYh_m8"
  },
  {
    id: "human-flag", nama: "Human Flag", kategori: "flag", level: 9, tipe: "tahan",
    deskripsi: "Badan lurus horizontal di samping tiang seperti bendera.",
    prasyarat: ["straddle-flag"],
    target: "3 set x 8 detik tahan",
    teknik: [
      "Kaki rapat, badan lurus horizontal",
      "Tangan bawah dorong, tangan atas tarik",
      "Pandangan ke depan",
      "Seluruh badan kencang"
    ],
    kesalahan: ["Pinggul turun", "Kaki terbuka tanpa sengaja"],
    youtubeId: "TF9XhvYh_m8"
  },

  /* ============ CABANG BARU: PUSH ============ */
  { id: "hindu-push-up", nama: "Hindu Push Up", kategori: "push", level: 5, tipe: "reps",
    deskripsi: "Push up bergelombang: mulai dari posisi pike, sapu dada ke depan sampai posisi cobra, lalu kembali. Melatih dada, bahu, dan mobilitas tulang belakang.",
    prasyarat: ["push-up", "pike-hold"], target: "3 set x 8 repetisi",
    teknik: ["Mulai dari pike: pinggul tinggi, kaki lurus", "Turunkan kepala dan dada melewati antara kedua tangan", "Sapu ke depan dan dorong dada ke atas sampai lengan lurus (posisi cobra)", "Kembali lewat jalur yang sama, dorong pinggul ke belakang-atas"],
    kesalahan: ["Gerakan terputus-putus, bukan satu aliran", "Punggung bawah dilengkungkan paksa di posisi atas"], youtubeId: "" },
  { id: "dive-bomber-push-up", nama: "Dive Bomber Push Up", kategori: "push", level: 6, tipe: "reps",
    deskripsi: "Hindu push up dengan sapuan lebih dalam dan panjang. Beban ke bahu dan trisep lebih besar.",
    prasyarat: ["hindu-push-up"], target: "3 set x 6 repetisi",
    teknik: ["Mulai dari pike dengan tangan agak lebar", "Selam dalam sampai dada nyaris menyapu lantai", "Dorong ke depan sampai lengan lurus dan pinggul rendah", "Kembali ke pike dengan mendorong pinggul ke belakang"],
    kesalahan: ["Pinggul jatuh saat fase sapuan", "Tidak turun cukup dalam"], youtubeId: "" },
  { id: "typewriter-push-up", nama: "Typewriter Push Up", kategori: "push", level: 5, tipe: "reps",
    deskripsi: "Push up lebar yang bergeser kiri-kanan di posisi bawah. Jembatan menuju archer push up.",
    prasyarat: ["wide-push-up"], target: "3 set x 6 repetisi (kiri + kanan = 1)",
    teknik: ["Tangan sangat lebar, jari sedikit menghadap keluar", "Turun ke satu sisi, lengan sisi lain tetap lurus", "Geser dada ke sisi lain di posisi bawah tanpa naik", "Dorong naik dari sisi yang sama"],
    kesalahan: ["Pinggul bergoyang saat bergeser", "Lengan yang lurus ikut menekuk"], youtubeId: "" },
  { id: "spiderman-push-up", nama: "Spiderman Push Up", kategori: "push", level: 4, tipe: "reps",
    deskripsi: "Push up sambil menarik lutut ke arah siku. Melatih core dan koordinasi.",
    prasyarat: ["push-up"], target: "3 set x 10 repetisi (gantian sisi)",
    teknik: ["Posisi push up standar, badan lurus", "Saat turun, tarik satu lutut ke siku sisi yang sama", "Lutut tidak menyentuh lantai", "Ganti sisi di setiap repetisi"],
    kesalahan: ["Pinggul naik saat lutut ditarik", "Turun setengah karena fokus ke lutut"], youtubeId: "" },

  /* ============ CABANG BARU: PULL ============ */
  { id: "archer-row", nama: "Archer Row", kategori: "pull", level: 4, tipe: "reps",
    deskripsi: "Australian row dengan menarik ke satu sisi sementara lengan sisi lain lurus. Jembatan menuju row satu tangan.",
    prasyarat: ["australian-row"], target: "3 set x 6 repetisi per sisi",
    teknik: ["Palang setinggi pinggang, genggaman lebar", "Tarik ke satu tangan, lengan sisi lain lurus ke samping", "Badan lurus seperti papan", "Turun terkontrol lalu ganti sisi"],
    kesalahan: ["Pinggul turun", "Lengan yang lurus ikut menarik"], youtubeId: "" },
  { id: "one-arm-row", nama: "One Arm Row", kategori: "pull", level: 6, tipe: "reps",
    deskripsi: "Australian row dengan satu tangan. Makin rendah palang dan makin rapat kaki, makin berat.",
    prasyarat: ["archer-row"], target: "3 set x 5 repetisi per sisi",
    teknik: ["Kaki dibuka lebar untuk keseimbangan", "Tarik siku ke pinggang, dada ke palang", "Pinggul tetap rata, badan tidak berputar", "Turun sampai lengan lurus"],
    kesalahan: ["Badan berputar mengikuti tarikan", "Gerakan setengah"], youtubeId: "" },
  { id: "commando-pull-up", nama: "Commando Pull Up", kategori: "pull", level: 5, tipe: "reps",
    deskripsi: "Pull up dengan kedua tangan sejajar di satu palang (satu di depan, satu di belakang), kepala naik bergantian di kiri dan kanan palang.",
    prasyarat: ["pull-up"], target: "3 set x 6 repetisi (kiri + kanan = 1)",
    teknik: ["Badan menghadap ke samping palang, tangan rapat", "Tarik sampai kepala melewati sisi palang", "Turun lurus, naik lagi ke sisi lawan", "Kontrol badan, hindari berputar"],
    kesalahan: ["Mengayun untuk membantu naik", "Leher dijulurkan mencari palang"], youtubeId: "" },
  { id: "weighted-pull-up", nama: "Weighted Pull Up", kategori: "pull", level: 6, tipe: "reps",
    deskripsi: "Pull up dengan beban tambahan (rompi, sabuk, atau tas). Cara paling lurus untuk menambah kekuatan tarik.",
    prasyarat: ["pull-up"], target: "3 set x 5 repetisi dengan beban ±10% berat badan",
    teknik: ["Pakai rompi atau sabuk beban yang stabil", "Teknik sama persis dengan pull up biasa", "Tambah beban sedikit demi sedikit saat target tercapai", "Turun penuh sampai lengan lurus"],
    kesalahan: ["Menambah beban terlalu cepat", "Setengah repetisi karena beban berat"], youtubeId: "" },

  /* ============ CABANG BARU: DIP ============ */
  { id: "weighted-dip", nama: "Weighted Dip", kategori: "dip", level: 6, tipe: "reps",
    deskripsi: "Dip palang paralel dengan beban tambahan.",
    prasyarat: ["parallel-bar-dip"], target: "3 set x 6 repetisi dengan beban ±10% berat badan",
    teknik: ["Pakai sabuk beban atau rompi yang stabil", "Turun sampai bahu sedikit di bawah siku", "Dorong sampai lengan lurus penuh", "Tambah beban pelan-pelan"],
    kesalahan: ["Beban terlalu berat sehingga bahu membungkuk", "Turun dangkal"], youtubeId: "" },
  { id: "russian-dip", nama: "Russian Dip", kategori: "dip", level: 6, tipe: "reps",
    deskripsi: "Variasi dip yang turun sangat dalam sampai lengan bawah mendekati palang, lalu didorong naik. Menekankan trisep dan bahu. Lakukan setelah dip biasa kuat dan bahu sehat.",
    prasyarat: ["parallel-bar-dip"], target: "3 set x 6 repetisi",
    teknik: ["Mulai dari posisi topang, lengan lurus", "Turun dalam dan terkontrol", "Dorong naik dengan trisep, jangan memantul", "Bahu tetap turun dan stabil"],
    kesalahan: ["Memantul dari posisi bawah", "Bahu naik ke arah telinga saat dalam"], youtubeId: "" },
  { id: "korean-dip", nama: "Korean Dip", kategori: "dip", level: 7, tipe: "reps",
    deskripsi: "Dip di palang lurus dengan tangan berada di belakang badan. Sangat menekan bahu depan dan butuh mobilitas bahu yang baik.",
    prasyarat: ["parallel-bar-dip", "straight-bar-dip"], target: "3 set x 5 repetisi",
    teknik: ["Pemanasan bahu dulu, jangan langsung mencoba", "Pegang palang di belakang badan dengan lengan lurus", "Turun pelan dan dangkal dulu, perdalam bertahap", "Dorong naik sampai lengan lurus penuh"],
    kesalahan: ["Turun terlalu dalam sebelum bahu siap", "Memaksa saat bahu terasa nyeri"], youtubeId: "" },

  /* ============ CABANG BARU: CORE ============ */
  { id: "arch-body-hold", nama: "Arch Body Hold", kategori: "core", level: 2, tipe: "tahan",
    deskripsi: "Berbaring tengkurap, angkat dada dan kaki membentuk busur. Lawan dari hollow body; melatih punggung dan bokong.",
    prasyarat: ["plank"], target: "3 set x 30 detik tahan",
    teknik: ["Lengan lurus di atas kepala", "Angkat dada, lengan, dan kaki bersamaan", "Bokong dikencangkan, leher netral", "Bernapas teratur"],
    kesalahan: ["Leher didongakkan ke atas", "Kaki ditekuk"], youtubeId: "" },
  { id: "hollow-rock", nama: "Hollow Rock", kategori: "core", level: 4, tipe: "reps",
    deskripsi: "Dari hollow body hold, goyangkan badan maju-mundur seperti kursi goyang tanpa melepas bentuk 'pisang'.",
    prasyarat: ["hollow-body-hold"], target: "3 set x 15 repetisi",
    teknik: ["Pertahankan punggung bawah menempel lantai", "Goyang dari bahu, bentuk badan tetap sama", "Lengan dan kaki lurus", "Gerak kecil dan terkontrol"],
    kesalahan: ["Bentuk hollow hilang saat bergoyang", "Menarik leher dengan tangan"], youtubeId: "" },
  { id: "ab-wheel-kneeling", nama: "Ab Wheel Rollout (Lutut)", kategori: "core", level: 4, tipe: "reps",
    deskripsi: "Mendorong roda ke depan dari posisi berlutut lalu kembali. Core bekerja menahan badan agar tidak melengkung.",
    prasyarat: ["plank", "hollow-body-hold"], target: "3 set x 10 repetisi",
    teknik: ["Mulai berlutut, tangan memegang roda di bawah bahu", "Gulung pinggul sedikit (posisi hollow)", "Dorong ke depan selama punggung tetap datar", "Kembali dengan mengencangkan perut, bukan menarik pinggul"],
    kesalahan: ["Punggung bawah melengkung ke bawah", "Meluncur terlalu jauh sebelum core kuat"], youtubeId: "" },
  { id: "ab-wheel-standing", nama: "Ab Wheel Rollout (Berdiri)", kategori: "core", level: 8, tipe: "reps",
    deskripsi: "Rollout dari posisi berdiri sampai badan hampir sejajar lantai.",
    prasyarat: ["ab-wheel-kneeling", "hanging-leg-raise"], target: "3 set x 5 repetisi",
    teknik: ["Kaki sedikit terbuka untuk stabilitas", "Gulung pinggul dan kencangkan bokong", "Dorong sampai badan hampir sejajar lantai", "Kembali dengan kontrol penuh"],
    kesalahan: ["Pinggang jatuh melengkung", "Mencoba tanpa melewati versi lutut"], youtubeId: "" },
  { id: "tuck-dragon-flag", nama: "Tuck Dragon Flag", kategori: "core", level: 5, tipe: "tahan",
    deskripsi: "Berbaring di bangku, pegang tepi di atas kepala, angkat badan dengan lutut ditekuk. Awal dari dragon flag.",
    prasyarat: ["hollow-body-hold", "hanging-knee-raise"], target: "3 set x 10 detik tahan",
    teknik: ["Pegang bangku atau tiang di atas kepala, bahu tertumpu", "Angkat pinggul dan punggung bawah dari bangku", "Lutut ditarik ke dada, badan lurus dari bahu ke pinggul", "Bahu tetap menjadi satu-satunya tumpuan"],
    kesalahan: ["Leher menanggung beban", "Pinggul menekuk, bukan terangkat"], youtubeId: "" },
  { id: "single-leg-dragon-flag", nama: "Single Leg Dragon Flag", kategori: "core", level: 6, tipe: "tahan",
    deskripsi: "Dragon flag dengan satu kaki lurus dan satu ditekuk.",
    prasyarat: ["tuck-dragon-flag"], target: "3 set x 8 detik per kaki",
    teknik: ["Mulai dari tuck dragon flag", "Luruskan satu kaki, sejajar badan", "Pinggul tetap tinggi", "Turun terkontrol lalu ganti kaki"],
    kesalahan: ["Pinggul turun saat kaki diluruskan", "Menahan napas"], youtubeId: "" },
  { id: "dragon-flag", nama: "Dragon Flag", kategori: "core", level: 7, tipe: "reps",
    deskripsi: "Badan lurus kaku dari bahu sampai kaki, ditahan hanya dengan bahu di bangku. Dilatih dengan fase turun (negatif) dulu.",
    prasyarat: ["single-leg-dragon-flag", "hanging-leg-raise"], target: "3 set x 5 repetisi negatif (turun 5 detik)",
    teknik: ["Angkat badan lurus sampai bertumpu di bahu atas", "Turun pelan dengan badan tetap lurus kaku", "Berhenti sebelum pinggul menekuk", "Mulai dengan negatif, baru penuh"],
    kesalahan: ["Pinggul menekuk di tengah gerakan", "Leher menanggung beban"], youtubeId: "" },
  { id: "windshield-wiper", nama: "Windshield Wiper", kategori: "core", level: 7, tipe: "reps",
    deskripsi: "Menggantung, angkat kaki ke atas, lalu goyangkan ke kiri dan kanan seperti wiper. Melatih otot samping perut.",
    prasyarat: ["toes-to-bar"], target: "3 set x 6 repetisi (kiri + kanan = 1)",
    teknik: ["Angkat kaki lurus sampai menyentuh palang", "Putar pinggul, turunkan kaki ke satu sisi", "Bahu tetap diam dan stabil", "Kembali ke tengah dengan kontrol, ganti sisi"],
    kesalahan: ["Badan ikut mengayun", "Kaki jatuh cepat di sisi bawah"], youtubeId: "" },
  { id: "manna", nama: "Manna", kategori: "core", level: 10, tipe: "tahan",
    deskripsi: "Tubuh ditahan horizontal dengan kaki lurus di depan dan pinggul di belakang tangan. Salah satu kompresi tersulit.",
    prasyarat: ["v-sit"], target: "3 set x 3 detik tahan",
    teknik: ["Mulai dari V-sit yang kuat", "Tekan lantai, dorong bahu ke depan", "Angkat pinggul ke belakang sambil kaki tetap tinggi", "Butuh kompresi dan kelenturan hamstring sangat baik"],
    kesalahan: ["Lengan menekuk", "Memaksa tanpa kekuatan V-sit yang cukup"], youtubeId: "" },

  /* ============ CABANG BARU: KAKI ============ */
  { id: "single-calf-raise", nama: "Single Leg Calf Raise", kategori: "kaki", level: 2, tipe: "reps",
    deskripsi: "Berjinjit dengan satu kaki. Penting untuk pergelangan kaki yang kuat dan stabil.",
    prasyarat: ["squat"], target: "3 set x 15 repetisi per kaki",
    teknik: ["Berdiri satu kaki, pegangan ringan untuk keseimbangan", "Naik setinggi mungkin", "Turun penuh di tepi anak tangga bila ada", "Gerak lambat tanpa memantul"],
    kesalahan: ["Memantul", "Lutut menekuk saat naik"], youtubeId: "" },
  { id: "cossack-squat", nama: "Cossack Squat", kategori: "kaki", level: 3, tipe: "reps",
    deskripsi: "Squat menyamping ke satu kaki sementara kaki lain lurus. Melatih kekuatan sekaligus kelenturan paha dalam.",
    prasyarat: ["squat"], target: "3 set x 8 repetisi per sisi",
    teknik: ["Kaki lebar, ujung kaki sedikit keluar", "Geser badan ke satu sisi, jongkok dalam", "Kaki lain lurus, tumit boleh terangkat", "Dada tegak, dorong naik dengan kaki yang menekuk"],
    kesalahan: ["Lutut masuk ke dalam", "Badan membungkuk ke depan"], youtubeId: "" },
  { id: "single-leg-rdl", nama: "Single Leg Romanian Deadlift", kategori: "kaki", level: 3, tipe: "reps",
    deskripsi: "Membungkuk dengan satu kaki sebagai tumpuan dan kaki lain lurus ke belakang. Melatih hamstring, bokong, dan keseimbangan.",
    prasyarat: ["reverse-lunge"], target: "3 set x 8 repetisi per kaki",
    teknik: ["Lutut tumpuan sedikit menekuk", "Dorong pinggul ke belakang, badan dan kaki belakang sejajar lantai", "Punggung datar, pinggul tidak berputar", "Kembali tegak dengan mengencangkan bokong"],
    kesalahan: ["Punggung membulat", "Pinggul terbuka ke samping"], youtubeId: "" },
  { id: "sissy-squat", nama: "Sissy Squat", kategori: "kaki", level: 4, tipe: "reps",
    deskripsi: "Squat dengan lutut maju dan badan condong ke belakang. Menempa otot paha depan.",
    prasyarat: ["squat"], target: "3 set x 8 repetisi",
    teknik: ["Berjinjit, badan lurus dari lutut sampai kepala", "Dorong lutut ke depan sambil badan miring ke belakang", "Pegangan ringan untuk keseimbangan", "Turun sejauh nyaman, jangan memaksa lutut"],
    kesalahan: ["Pinggul menekuk, bukan lurus", "Memaksa turun dalam saat lutut sakit"], youtubeId: "" },
  { id: "nordic-curl-negative", nama: "Nordic Curl Negatif", kategori: "kaki", level: 4, tipe: "reps",
    deskripsi: "Berlutut dengan pergelangan kaki ditahan, lalu jatuhkan badan ke depan secepat tertahan mungkin. Menguatkan hamstring.",
    prasyarat: ["squat", "plank"], target: "3 set x 5 repetisi (turun 5 detik)",
    teknik: ["Kaitkan pergelangan kaki di bawah sofa atau dipegang teman", "Badan lurus dari lutut sampai kepala", "Turun selambat mungkin dengan hamstring", "Tangan menangkap lantai di akhir"],
    kesalahan: ["Pinggul menekuk saat turun", "Jatuh bebas tanpa kontrol"], youtubeId: "" },
  { id: "skater-squat", nama: "Skater Squat", kategori: "kaki", level: 5, tipe: "reps",
    deskripsi: "Squat satu kaki dengan kaki belakang ditekuk dan lutut hampir menyentuh lantai. Jembatan menuju pistol squat.",
    prasyarat: ["bulgarian-split-squat"], target: "3 set x 6 repetisi per kaki",
    teknik: ["Berdiri satu kaki, kaki lain ditekuk ke belakang", "Turun dengan pinggul didorong ke belakang", "Lengan ke depan sebagai penyeimbang", "Lutut belakang menyentuh bantal tipis pelan-pelan"],
    kesalahan: ["Lutut menghantam lantai", "Lutut tumpuan masuk ke dalam"], youtubeId: "" },
  { id: "nordic-curl", nama: "Nordic Curl", kategori: "kaki", level: 7, tipe: "reps",
    deskripsi: "Nordic curl penuh: turun dan naik kembali hanya dengan hamstring.",
    prasyarat: ["nordic-curl-negative"], target: "3 set x 5 repetisi",
    teknik: ["Mulai dari posisi nordic negatif", "Turun terkontrol sampai dada dekat lantai", "Naik dengan hamstring, dorong sedikit dengan tangan bila perlu", "Pinggul tetap lurus sepanjang gerakan"],
    kesalahan: ["Pinggul menekuk saat naik", "Melewatkan versi negatif"], youtubeId: "" },
  { id: "dragon-squat", nama: "Dragon Squat", kategori: "kaki", level: 8, tipe: "reps",
    deskripsi: "Squat satu kaki dengan kaki lain menyilang di belakang. Menuntut kekuatan, keseimbangan, dan mobilitas pinggul.",
    prasyarat: ["pistol-squat"], target: "3 set x 3 repetisi per kaki",
    teknik: ["Kaki bebas disilangkan di belakang kaki tumpuan", "Turun dengan badan sedikit condong ke depan", "Lengan ke depan untuk keseimbangan", "Berhenti sebelum kehilangan kontrol, turunkan kedalaman bertahap"],
    kesalahan: ["Lutut tumpuan masuk ke dalam", "Memaksa kedalaman sebelum mobilitas siap"], youtubeId: "" },

  /* ============ CABANG BARU: HANDSTAND ============ */
  { id: "elevated-pike-push-up", nama: "Elevated Pike Push Up", kategori: "handstand", level: 6, tipe: "reps",
    deskripsi: "Pike push up dengan kaki di bangku. Lebih mendekati beban handstand push up.",
    prasyarat: ["pike-push-up"], target: "3 set x 8 repetisi",
    teknik: ["Kaki di bangku setinggi lutut atau pinggang", "Pinggul tinggi, badan membentuk huruf V terbalik", "Turun sampai kepala hampir menyentuh lantai di depan tangan", "Dorong sampai lengan lurus"],
    kesalahan: ["Pinggul turun ke arah lantai", "Kepala jatuh keras"], youtubeId: "" },
  { id: "tuck-press-handstand", nama: "Tuck Press to Handstand", kategori: "handstand", level: 6, tipe: "reps",
    deskripsi: "Naik ke handstand dengan kekuatan, dari frog stand dengan lutut ditekuk, tanpa tendangan.",
    prasyarat: ["chest-to-wall-handstand", "frog-stand"], target: "3 set x 3 repetisi (di dinding)",
    teknik: ["Mulai dari frog stand atau jongkok dengan tangan di lantai", "Condongkan bahu ke depan tangan", "Angkat pinggul tinggi di atas bahu", "Luruskan kaki ke atas sambil lengan tetap lurus"],
    kesalahan: ["Menendang dengan kaki", "Pinggul tidak sampai di atas bahu"], youtubeId: "" },
  { id: "straddle-press-handstand", nama: "Straddle Press to Handstand", kategori: "handstand", level: 7, tipe: "reps",
    deskripsi: "Naik ke handstand dengan kaki terbuka lurus. Butuh kekuatan bahu dan kelenturan kaki.",
    prasyarat: ["tuck-press-handstand", "pancake-stretch"], target: "3 set x 3 repetisi (di dinding)",
    teknik: ["Kaki lurus terbuka lebar, dekatkan pinggul ke atas tangan", "Condongkan bahu jauh ke depan", "Angkat pinggul di atas bahu dengan tenaga bahu dan core", "Rapatkan kaki pelan di atas"],
    kesalahan: ["Lengan menekuk", "Mengayun untuk naik"], youtubeId: "" },
  { id: "pike-press-handstand", nama: "Pike Press to Handstand", kategori: "handstand", level: 9, tipe: "reps",
    deskripsi: "Naik ke handstand dengan kaki rapat dan lurus. Butuh kompresi pinggul dan kekuatan bahu sangat besar.",
    prasyarat: ["straddle-press-handstand", "v-sit"], target: "3 set x 2 repetisi",
    teknik: ["Kaki rapat lurus, pinggul tinggi di atas tangan", "Condongkan bahu jauh melewati tangan", "Angkat kaki dengan kompresi pinggul, bukan ayunan", "Kunci lengan lurus selama naik"],
    kesalahan: ["Lutut menekuk", "Pinggul tidak cukup tinggi sebelum mengangkat kaki"], youtubeId: "" },
  { id: "handstand-shoulder-tap", nama: "Handstand Shoulder Tap", kategori: "handstand", level: 8, tipe: "reps",
    deskripsi: "Dalam handstand bebas, pindahkan berat ke satu tangan lalu sentuh bahu dengan tangan lain.",
    prasyarat: ["freestanding-handstand"], target: "3 set x 5 repetisi per sisi",
    teknik: ["Pindahkan berat ke satu tangan dengan geser bahu", "Tangan bebas menyentuh bahu seberang", "Garis badan tetap lurus", "Kembalikan tangan dengan kontrol"],
    kesalahan: ["Badan melengkung saat memindahkan berat", "Tangan bebas diangkat terlalu cepat"], youtubeId: "" },
  { id: "handstand-walk", nama: "Handstand Walk", kategori: "handstand", level: 8, tipe: "reps",
    deskripsi: "Berjalan dengan tangan dalam posisi handstand.",
    prasyarat: ["freestanding-handstand"], target: "3 set x 5 langkah beruntun",
    teknik: ["Condongkan badan sedikit ke depan agar mulai bergerak", "Langkah pendek, pindahkan berat ke satu tangan", "Jari tangan mengontrol keseimbangan", "Jaga kaki dekat dan tubuh lurus"],
    kesalahan: ["Langkah terlalu lebar", "Badan melengkung berlebihan"], youtubeId: "" },
  { id: "freestanding-handstand-push-up", nama: "Freestanding Handstand Push Up", kategori: "handstand", level: 9, tipe: "reps",
    deskripsi: "Handstand push up tanpa dinding.",
    prasyarat: ["wall-handstand-push-up", "freestanding-handstand"], target: "3 set x 3 repetisi",
    teknik: ["Mulai dari handstand yang stabil", "Turun terkontrol sampai kepala hampir menyentuh lantai", "Dorong naik dengan bahu dan trisep", "Garis badan tetap lurus"],
    kesalahan: ["Kehilangan keseimbangan di posisi bawah", "Badan melengkung saat naik"], youtubeId: "" },
  { id: "one-arm-handstand", nama: "One Arm Handstand", kategori: "handstand", level: 10, tipe: "tahan",
    deskripsi: "Handstand dengan satu tangan. Butuh keseimbangan, kekuatan, dan bertahun-tahun latihan.",
    prasyarat: ["handstand-shoulder-tap"], target: "3 set x 5 detik per sisi",
    teknik: ["Mulai dari handstand dengan kaki terbuka lebar", "Pindahkan berat penuh ke satu tangan", "Kaki dirapatkan perlahan di atas tangan tumpuan", "Latihan di dekat dinding untuk keamanan"],
    kesalahan: ["Memindahkan berat terlalu cepat", "Berlatih tanpa tahu cara jatuh aman"], youtubeId: "" },
  { id: "push-up-90-derajat", nama: "90 Degree Push Up", kategori: "handstand", level: 10, tipe: "reps",
    deskripsi: "Dari handstand, turun lewat planche ke posisi horizontal lalu naik kembali. Salah satu gerakan statis-dinamis tersulit.",
    prasyarat: ["freestanding-handstand-push-up", "straddle-planche"], target: "3 set x 1 repetisi",
    teknik: ["Mulai dari handstand yang sangat stabil", "Turunkan badan ke arah planche sambil tetap lurus", "Bahu terus condong ke depan tangan", "Dorong kembali ke handstand dengan kendali penuh"],
    kesalahan: ["Mencoba sebelum planche dan HSPU kuat", "Pergelangan tangan tidak dipanaskan"], youtubeId: "" },

  /* ============ CABANG BARU: MUSCLE UP ============ */
  { id: "false-grip-hang", nama: "False Grip Hang", kategori: "muscleup", level: 4, tipe: "tahan",
    deskripsi: "Menggantung dengan pangkal telapak di atas palang atau gelang, bukan jari saja. Genggaman dasar untuk muscle up gelang.",
    prasyarat: ["dead-hang"], target: "3 set x 20 detik tahan",
    teknik: ["Letakkan pangkal telapak di atas palang atau gelang", "Pergelangan tangan melengkung di atas palang", "Mulai di palang rendah atau dengan kaki menyentuh lantai", "Rileks di bahu, tetap aktif"],
    kesalahan: ["Genggaman terlalu dalam di jari", "Langsung menggantung penuh sebelum pergelangan terbiasa"], youtubeId: "" },
  { id: "slow-muscle-up", nama: "Slow Muscle Up", kategori: "muscleup", level: 9, tipe: "reps",
    deskripsi: "Muscle up tanpa ayunan dan tanpa tenaga eksplosif, murni dengan kekuatan.",
    prasyarat: ["muscle-up"], target: "3 set x 3 repetisi",
    teknik: ["Mulai dari dead hang tanpa ayunan", "Tarik pelan dan stabil sampai dada ke palang", "Transisi lambat, siku dekat badan", "Dorong sampai lengan lurus"],
    kesalahan: ["Mengayun kaki", "Tersangkut di transisi karena menyerah"], youtubeId: "" },
  { id: "ring-muscle-up", nama: "Ring Muscle Up", kategori: "muscleup", level: 9, tipe: "reps",
    deskripsi: "Muscle up di gelang yang tidak stabil. Butuh false grip dan transisi yang bersih.",
    prasyarat: ["muscle-up", "ring-dip", "false-grip-hang"], target: "3 set x 3 repetisi",
    teknik: ["Pakai false grip dari awal gerakan", "Tarik gelang ke arah pinggang dan dada bawah", "Putar bahu ke depan melewati transisi dengan cepat", "Kunci di posisi topang dengan gelang dekat badan"],
    kesalahan: ["Gelang melebar saat transisi", "Genggaman lepas dari false grip"], youtubeId: "" },

  /* ============ CABANG BARU: FRONT & BACK LEVER ============ */
  { id: "front-lever-raise", nama: "Front Lever Raise", kategori: "frontlever", level: 8, tipe: "reps",
    deskripsi: "Dari posisi gantung, naikkan badan sampai horizontal dengan kaki ditekuk atau lurus lalu turun terkontrol.",
    prasyarat: ["one-leg-front-lever"], target: "3 set x 5 repetisi",
    teknik: ["Mulai dari gantung terbalik atau gantung biasa dengan kaki ditekuk", "Tarik badan ke posisi horizontal dengan lengan lurus", "Pinggul tetap setinggi bahu di atas", "Turun lambat dengan kontrol"],
    kesalahan: ["Siku menekuk", "Mengayun naik"], youtubeId: "" },
  { id: "front-lever-pull-up", nama: "Front Lever Pull Up", kategori: "frontlever", level: 10, tipe: "reps",
    deskripsi: "Dari front lever penuh, tarik badan ke palang lalu kembali ke lever.",
    prasyarat: ["front-lever", "front-lever-raise"], target: "3 set x 3 repetisi",
    teknik: ["Mulai dari front lever lurus sempurna", "Tarik dada ke palang dengan badan tetap horizontal", "Turunkan kembali tanpa pinggul jatuh", "Jaga badan lurus selama gerakan"],
    kesalahan: ["Pinggul turun saat menarik", "Mencoba sebelum front lever stabil beberapa detik"], youtubeId: "" },
  { id: "inverted-hang", nama: "Inverted Hang", kategori: "backlever", level: 3, tipe: "tahan",
    deskripsi: "Menggantung terbalik di palang dengan pinggul tinggi. Membiasakan badan dengan posisi terbalik di palang.",
    prasyarat: ["dead-hang"], target: "3 set x 20 detik tahan",
    teknik: ["Dari gantung, angkat lutut ke dada lalu naikkan pinggul", "Luruskan kaki ke atas sampai badan terbalik", "Pegang erat dan bernapas teratur", "Turun dengan cara yang sama, pelan"],
    kesalahan: ["Langsung dilepas saat terbalik", "Tidak ada pegangan kaki atau pengaman saat belajar"], youtubeId: "" },
  { id: "back-lever-raise", nama: "Back Lever Raise", kategori: "backlever", level: 9, tipe: "reps",
    deskripsi: "Dari gantung terbalik, turunkan badan ke posisi back lever lalu naik lagi dengan lengan lurus.",
    prasyarat: ["back-lever"], target: "3 set x 3 repetisi",
    teknik: ["Mulai dari gantung terbalik", "Turun pelan sampai badan horizontal menghadap bawah", "Lengan lurus sepanjang gerakan", "Naik kembali tanpa mengayun"],
    kesalahan: ["Pinggul menekuk saat naik", "Siku menekuk"], youtubeId: "" },

  /* ============ CABANG BARU: PLANCHE & FLAG ============ */
  { id: "elbow-lever", nama: "Elbow Lever", kategori: "planche", level: 5, tipe: "tahan",
    deskripsi: "Menumpu badan horizontal dengan siku menekan perut. Jembatan menuju planche.",
    prasyarat: ["frog-stand"], target: "3 set x 15 detik tahan",
    teknik: ["Tangan di lantai dengan jari menghadap ke belakang atau samping", "Letakkan siku di perut atau pinggul bawah", "Condongkan badan ke depan sampai kaki terangkat", "Badan lurus, kepala sedikit terangkat"],
    kesalahan: ["Siku terlalu tinggi sehingga menekan tulang rusuk", "Mengangkat kaki sebelum seimbang"], youtubeId: "" },
  { id: "one-leg-planche", nama: "One Leg Planche", kategori: "planche", level: 8, tipe: "tahan",
    deskripsi: "Planche dengan satu kaki lurus dan satu ditekuk. Jembatan menuju straddle planche.",
    prasyarat: ["advanced-tuck-planche"], target: "3 set x 8 detik per kaki",
    teknik: ["Mulai dari advanced tuck planche", "Luruskan satu kaki sejajar badan", "Bahu tetap condong ke depan tangan", "Ganti kaki di sesi berbeda"],
    kesalahan: ["Pinggul naik sehingga badan melengkung", "Siku menekuk"], youtubeId: "" },
  { id: "tuck-planche-push-up", nama: "Tuck Planche Push Up", kategori: "planche", level: 8, tipe: "reps",
    deskripsi: "Push up dari posisi tuck planche, tanpa kaki menyentuh lantai.",
    prasyarat: ["tuck-planche", "pseudo-planche-push-up"], target: "3 set x 3 repetisi",
    teknik: ["Masuk ke tuck planche yang stabil", "Turun sampai dada dekat tangan", "Condong tetap dipertahankan", "Dorong naik tanpa kaki menyentuh lantai"],
    kesalahan: ["Pinggul naik di fase bawah", "Siku melebar"], youtubeId: "" },
  { id: "full-planche", nama: "Full Planche", kategori: "planche", level: 10, tipe: "tahan",
    deskripsi: "Badan lurus sepenuhnya horizontal di atas tangan dengan kaki rapat. Puncak progresi planche.",
    prasyarat: ["straddle-planche"], target: "3 set x 5 detik tahan",
    teknik: ["Lengan lurus terkunci, bahu jauh di depan tangan", "Badan lurus dari bahu sampai ujung kaki", "Kaki rapat, bokong dan perut kencang", "Protraksi bahu maksimal"],
    kesalahan: ["Pinggul naik atau turun", "Mencoba terlalu cepat tanpa conditioning pergelangan"], youtubeId: "" },
  { id: "straddle-planche-push-up", nama: "Straddle Planche Push Up", kategori: "planche", level: 10, tipe: "reps",
    deskripsi: "Push up penuh dari straddle planche.",
    prasyarat: ["straddle-planche", "tuck-planche-push-up"], target: "3 set x 2 repetisi",
    teknik: ["Masuk ke straddle planche yang stabil", "Turun sambil menjaga badan horizontal", "Siku dekat badan", "Dorong naik tanpa pinggul bergerak"],
    kesalahan: ["Kehilangan condong saat turun", "Pergelangan tangan tidak dipanaskan"], youtubeId: "" },
  { id: "maltese", nama: "Maltese", kategori: "planche", level: 10, tipe: "tahan",
    deskripsi: "Planche dengan lengan terbuka ke samping. Menuntut kekuatan bahu, bisep, dan tendon yang sangat tinggi.",
    prasyarat: ["full-planche"], target: "3 set x 3 detik tahan",
    teknik: ["Mulai dari planche penuh yang kokoh", "Buka lengan ke samping dengan bahu tetap rendah", "Tubuh tetap lurus dan horizontal", "Naikkan beban tendon bertahap, jangan terburu-buru"],
    kesalahan: ["Berlatih tanpa dasar planche yang matang (risiko cedera siku/bisep)", "Menahan terlalu lama saat tendon terasa nyeri"], youtubeId: "" },
  { id: "clutch-flag", nama: "Clutch Flag", kategori: "flag", level: 7, tipe: "tahan",
    deskripsi: "Human flag dengan lengan atas ditekuk. Lebih mudah dari flag penuh, melatih posisi dan tenaga dasar.",
    prasyarat: ["tuck-flag"], target: "3 set x 8 detik tahan",
    teknik: ["Lengan bawah (yang mendorong) lurus", "Lengan atas ditekuk di dekat badan", "Pinggul naik sejajar bahu", "Kaki bersama-sama, badan miring horizontal"],
    kesalahan: ["Lengan bawah menekuk", "Pinggul turun"], youtubeId: "" },

  /* ============ KATEGORI BARU: EKSPLOSIF ============ */
  { id: "jump-squat", nama: "Jump Squat", kategori: "plyo", level: 2, tipe: "reps",
    deskripsi: "Squat lalu melompat setinggi mungkin. Melatih tenaga kaki dan pendaratan.",
    prasyarat: ["squat"], target: "3 set x 12 repetisi",
    teknik: ["Turun ke squat, lengan ke belakang", "Lompat eksplosif dengan lengan mengayun ke atas", "Mendarat pelan dengan lutut menekuk", "Lutut searah jari kaki"],
    kesalahan: ["Mendarat dengan kaki kaku", "Lutut masuk ke dalam saat mendarat"], youtubeId: "" },
  { id: "box-jump", nama: "Box Jump", kategori: "plyo", level: 3, tipe: "reps",
    deskripsi: "Melompat ke atas bangku atau kotak yang kokoh.",
    prasyarat: ["jump-squat"], target: "3 set x 8 repetisi",
    teknik: ["Mulai dari kotak rendah, naikkan bertahap", "Ayun lengan dan lompat eksplosif", "Mendarat penuh kedua kaki di atas kotak", "Turun dengan melangkah, bukan melompat"],
    kesalahan: ["Kotak tidak stabil", "Melompat turun dari kotak tinggi berulang (menyiksa sendi)"], youtubeId: "" },
  { id: "broad-jump", nama: "Broad Jump", kategori: "plyo", level: 3, tipe: "reps",
    deskripsi: "Lompat jauh ke depan dari posisi berdiri.",
    prasyarat: ["jump-squat"], target: "3 set x 6 repetisi",
    teknik: ["Ayun lengan ke belakang, turun setengah squat", "Lompat ke depan sejauh mungkin", "Mendarat dengan lutut menekuk, dada tegak", "Berhenti sebentar di pendaratan lalu ulangi"],
    kesalahan: ["Mendarat dengan lutut lurus", "Lompatan tanpa ayunan lengan"], youtubeId: "" },
  { id: "tuck-jump", nama: "Tuck Jump", kategori: "plyo", level: 4, tipe: "reps",
    deskripsi: "Melompat tinggi sambil menarik lutut ke dada.",
    prasyarat: ["jump-squat"], target: "3 set x 8 repetisi",
    teknik: ["Lompat setinggi mungkin", "Tarik lutut ke dada di titik tertinggi", "Luruskan kaki sebelum mendarat", "Mendarat pelan dan terkontrol"],
    kesalahan: ["Mendarat dengan kaki kaku", "Menarik lutut tanpa lompatan cukup tinggi"], youtubeId: "" },
  { id: "explosive-push-up", nama: "Explosive Push Up", kategori: "plyo", level: 4, tipe: "reps",
    deskripsi: "Push up dengan dorongan cepat sampai tangan terangkat sedikit dari lantai.",
    prasyarat: ["push-up"], target: "3 set x 8 repetisi",
    teknik: ["Turun terkontrol, dorong secepat mungkin", "Tangan terangkat sedikit dari lantai", "Mendarat dengan siku sedikit menekuk", "Badan tetap lurus"],
    kesalahan: ["Mendarat dengan siku terkunci", "Pinggang melengkung saat mendorong"], youtubeId: "" },
  { id: "clap-push-up", nama: "Clap Push Up", kategori: "plyo", level: 5, tipe: "reps",
    deskripsi: "Push up eksplosif dengan tepukan tangan di udara.",
    prasyarat: ["explosive-push-up"], target: "3 set x 6 repetisi",
    teknik: ["Dorong cukup tinggi agar sempat menepuk", "Tepuk di depan dada", "Siap mendarat dengan siku sedikit menekuk", "Pertahankan badan lurus"],
    kesalahan: ["Mendarat dengan siku lurus (risiko cedera)", "Pinggul jatuh di posisi atas"], youtubeId: "" },
  { id: "clap-pull-up", nama: "Clap Pull Up", kategori: "plyo", level: 7, tipe: "reps",
    deskripsi: "Pull up eksplosif sampai tangan terlepas dari palang untuk menepuk di udara.",
    prasyarat: ["explosive-pull-up"], target: "3 set x 3 repetisi",
    teknik: ["Tarik secepat mungkin sampai dada setinggi palang", "Tepuk cepat di bawah dagu", "Pegang palang kembali dengan kedua tangan", "Gunakan palang tinggi dengan ruang aman"],
    kesalahan: ["Melepas palang saat tarikan belum cukup tinggi", "Genggaman meleset saat menangkap"], youtubeId: "" },
  { id: "clap-behind-back-push-up", nama: "Clap Behind Back Push Up", kategori: "plyo", level: 7, tipe: "reps",
    deskripsi: "Push up eksplosif dengan tepukan di belakang punggung.",
    prasyarat: ["clap-push-up"], target: "3 set x 3 repetisi",
    teknik: ["Dorong lebih tinggi dari clap push up biasa", "Tepuk tangan di belakang punggung bawah", "Mendarat dengan siku menekuk", "Lakukan di alas empuk"],
    kesalahan: ["Dorongan kurang tinggi", "Mendarat dengan wajah lebih dulu"], youtubeId: "" },
  { id: "superman-push-up", nama: "Superman Push Up", kategori: "plyo", level: 8, tipe: "reps",
    deskripsi: "Push up eksplosif sampai seluruh badan terangkat dari lantai, lengan terulur ke depan.",
    prasyarat: ["clap-push-up"], target: "3 set x 3 repetisi",
    teknik: ["Dorong sekuat tenaga ke atas dan depan", "Seluruh badan terangkat sebentar", "Mendarat dengan tangan dan siku menekuk", "Gunakan alas empuk"],
    kesalahan: ["Mendarat dengan lengan lurus", "Mencoba sebelum clap push up kuat"], youtubeId: "" },
  { id: "jumping-pistol", nama: "Jumping Pistol Squat", kategori: "plyo", level: 8, tipe: "reps",
    deskripsi: "Pistol squat lalu melompat naik dengan satu kaki.",
    prasyarat: ["pistol-squat", "tuck-jump"], target: "3 set x 3 repetisi per kaki",
    teknik: ["Turun ke pistol squat yang stabil", "Lompat eksplosif dengan satu kaki", "Mendarat dengan kaki yang sama", "Lengan membantu keseimbangan"],
    kesalahan: ["Mendarat dengan lutut lurus", "Lutut masuk ke dalam saat mendarat"], youtubeId: "" },

  /* ============ KATEGORI BARU: RINGS ============ */
  { id: "ring-row", nama: "Ring Row", kategori: "rings", level: 3, tipe: "reps",
    deskripsi: "Australian row dengan gelang. Gelang yang bergerak melatih stabilitas bahu.",
    prasyarat: ["australian-row"], target: "3 set x 10 repetisi",
    teknik: ["Gelang setinggi pinggang, pegang dengan genggaman netral", "Badan lurus miring di bawah gelang", "Tarik gelang ke arah dada bawah", "Putar telapak ke luar di atas"],
    kesalahan: ["Pinggul turun", "Gelang melebar di bawah"], youtubeId: "" },
  { id: "ring-push-up", nama: "Ring Push Up", kategori: "rings", level: 4, tipe: "reps",
    deskripsi: "Push up di gelang. Stabilitas yang dituntut jauh lebih besar.",
    prasyarat: ["push-up"], target: "3 set x 8 repetisi",
    teknik: ["Gelang rendah, setinggi 20–30 cm dari lantai", "Tangan selebar bahu, badan lurus", "Tahan gelang agar tidak bergoyang", "Putar telapak sedikit ke luar di posisi atas"],
    kesalahan: ["Gelang melebar saat turun", "Pinggang melengkung"], youtubeId: "" },
  { id: "ring-pull-up", nama: "Ring Pull Up", kategori: "rings", level: 5, tipe: "reps",
    deskripsi: "Pull up di gelang. Melatih stabilitas dan menyiapkan tubuh untuk muscle up gelang.",
    prasyarat: ["pull-up", "ring-row"], target: "3 set x 6 repetisi",
    teknik: ["Genggaman netral atau pronasi", "Tarik gelang ke arah dada", "Jaga gelang tetap sejajar bahu", "Turun lambat sampai lengan lurus"],
    kesalahan: ["Gelang berayun", "Siku melebar"], youtubeId: "" },
  { id: "ring-turned-out-support", nama: "Ring Turned-Out Support", kategori: "rings", level: 6, tipe: "tahan",
    deskripsi: "Menahan posisi topang di gelang dengan telapak diputar ke luar. Dasar semua gerakan kekuatan gelang.",
    prasyarat: ["ring-support-hold"], target: "3 set x 20 detik tahan",
    teknik: ["Lengan lurus terkunci", "Putar telapak dan siku ke luar", "Bahu ditekan ke bawah", "Badan sedikit hollow"],
    kesalahan: ["Siku menekuk", "Gelang bergoyang karena pegangan lemah"], youtubeId: "" },
  { id: "ring-flye", nama: "Ring Fly", kategori: "rings", level: 7, tipe: "reps",
    deskripsi: "Membuka lengan ke samping di gelang dari posisi push up atau topang. Menekan dada dan bahu dengan beban besar.",
    prasyarat: ["ring-push-up", "ring-turned-out-support"], target: "3 set x 5 repetisi",
    teknik: ["Mulai dari ring push up yang kuat", "Buka lengan ke samping dengan siku sedikit ditekuk", "Turun hanya sejauh yang nyaman, perdalam bertahap", "Tarik kembali dengan dada dan bahu"],
    kesalahan: ["Terlalu lebar dan dalam sebelum siap (risiko cedera dada atau bahu)", "Siku terkunci"], youtubeId: "" },
  { id: "assisted-cross", nama: "Assisted Cross Hold", kategori: "rings", level: 8, tipe: "tahan",
    deskripsi: "Menahan posisi salib di gelang dengan bantuan karet atau kaki di bangku untuk mengurangi beban.",
    prasyarat: ["ring-flye"], target: "3 set x 5 detik tahan",
    teknik: ["Gunakan karet atau bangku untuk mengurangi beban", "Lengan lurus ke samping membentuk salib", "Bahu tetap di bawah dan stabil", "Kurangi bantuan perlahan seiring kuat"],
    kesalahan: ["Terlalu sedikit bantuan sejak awal (risiko cedera siku)", "Menahan saat tendon bisep terasa nyeri"], youtubeId: "" },
  { id: "iron-cross", nama: "Iron Cross", kategori: "rings", level: 10, tipe: "tahan",
    deskripsi: "Menahan badan di gelang dengan lengan lurus terbuka ke samping membentuk salib. Salah satu gerakan gelang paling sulit dan berisiko bagi tendon.",
    prasyarat: ["assisted-cross"], target: "3 set x 3 detik tahan",
    teknik: ["Hanya setelah assisted cross sangat kuat", "Lengan lurus di samping, gelang setinggi bahu", "Badan lurus dan kencang", "Tambah waktu tahan sedikit demi sedikit"],
    kesalahan: ["Melompat ke latihan ini tanpa dasar bertahun-tahun", "Mengabaikan nyeri siku atau bisep"], youtubeId: "" },

  /* ============ KATEGORI BARU: MOBILITAS ============ */
  { id: "wrist-warmup", nama: "Pemanasan Pergelangan", kategori: "mobilitas", level: 1, tipe: "reps",
    deskripsi: "Rutinitas singkat untuk menyiapkan pergelangan tangan sebelum push up, handstand, atau planche.",
    prasyarat: [], target: "2 set x 10 putaran per arah",
    teknik: ["Putar pergelangan pelan ke kedua arah", "Posisi merangkak, goyang badan maju-mundur dengan telapak rata", "Ulangi dengan jari menghadap ke samping dan belakang", "Jangan paksa sampai nyeri"],
    kesalahan: ["Langsung menumpu penuh tanpa pemanasan", "Gerak terlalu cepat"], youtubeId: "" },
  { id: "shoulder-dislocate", nama: "Shoulder Dislocate", kategori: "mobilitas", level: 1, tipe: "reps",
    deskripsi: "Mengayun tali, tongkat, atau handuk dari depan ke belakang badan dengan lengan lurus. Membuka mobilitas bahu.",
    prasyarat: [], target: "2 set x 10 repetisi",
    teknik: ["Pegang tali atau tongkat dengan genggaman lebar", "Angkat ke atas, lalu bawa ke belakang dengan lengan lurus", "Lebarkan genggaman kalau terasa sempit", "Gerak lambat dan terkontrol"],
    kesalahan: ["Genggaman terlalu sempit sehingga bahu sakit", "Siku menekuk untuk memaksa lewat"], youtubeId: "" },
  { id: "deep-squat-hold", nama: "Deep Squat Hold", kategori: "mobilitas", level: 1, tipe: "tahan",
    deskripsi: "Jongkok dalam dan bertahan di bawah. Membuka pinggul dan pergelangan kaki.",
    prasyarat: [], target: "3 set x 60 detik tahan",
    teknik: ["Kaki selebar bahu atau sedikit lebih lebar", "Pinggul turun serendah nyaman, tumit menempel", "Dorong lutut ke luar dengan siku", "Dada tegak, napas teratur"],
    kesalahan: ["Tumit terangkat", "Punggung membungkuk"], youtubeId: "" },
  { id: "pike-stretch", nama: "Pike Stretch", kategori: "mobilitas", level: 2, tipe: "tahan",
    deskripsi: "Duduk dengan kaki lurus ke depan, membungkuk dari pinggul. Meregangkan hamstring dan punggung bawah.",
    prasyarat: [], target: "3 set x 45 detik tahan",
    teknik: ["Kaki lurus rapat, ujung kaki menghadap ke atas", "Membungkuk dari pinggul, bukan dari punggung", "Punggung sedapat mungkin datar", "Rileks, napas dalam"],
    kesalahan: ["Punggung membulat", "Menarik paksa sampai nyeri"], youtubeId: "" },
  { id: "pancake-stretch", nama: "Pancake Stretch", kategori: "mobilitas", level: 3, tipe: "tahan",
    deskripsi: "Duduk dengan kaki terbuka lebar, membungkuk ke depan. Meregangkan paha dalam dan hamstring; penting untuk straddle dan press.",
    prasyarat: ["pike-stretch"], target: "3 set x 45 detik tahan",
    teknik: ["Kaki terbuka selebar nyaman, lutut menghadap ke atas", "Pinggul didorong ke belakang, duduk tinggi", "Membungkuk dari pinggul dengan punggung datar", "Tambah lebar kaki bertahap"],
    kesalahan: ["Lutut menghadap ke dalam", "Punggung membulat dan memaksa turun"], youtubeId: "" },
  { id: "bridge", nama: "Bridge", kategori: "mobilitas", level: 4, tipe: "tahan",
    deskripsi: "Melengkungkan badan ke atas bertumpu pada tangan dan kaki. Membuka bahu, dada, dan punggung.",
    prasyarat: ["wrist-warmup", "shoulder-dislocate"], target: "3 set x 20 detik tahan",
    teknik: ["Berbaring telentang, tangan di samping kepala, jari ke arah bahu", "Dorong badan ke atas sampai lengan lurus", "Bahu didorong ke depan di atas tangan", "Kaki menekan lantai, pinggul tinggi"],
    kesalahan: ["Lengan menekuk, hanya kepala menyentuh lantai", "Tidak dipanaskan lebih dulu"], youtubeId: "" },
  { id: "front-split", nama: "Front Split", kategori: "mobilitas", level: 6, tipe: "tahan",
    deskripsi: "Split ke depan dan belakang sampai paha menyentuh lantai.",
    prasyarat: ["pike-stretch", "deep-squat-hold"], target: "3 set x 45 detik per sisi",
    teknik: ["Panaskan dulu pinggul dan hamstring", "Kaki depan lurus, kaki belakang lurus", "Pinggul tetap sejajar menghadap depan", "Gunakan balok atau bantal bila belum sampai lantai"],
    kesalahan: ["Pinggul terbuka ke samping", "Memaksa dengan meloncat turun"], youtubeId: "" },
  { id: "middle-split", nama: "Middle Split", kategori: "mobilitas", level: 7, tipe: "tahan",
    deskripsi: "Split ke samping sampai kaki membentuk satu garis lurus.",
    prasyarat: ["pancake-stretch"], target: "3 set x 45 detik tahan",
    teknik: ["Panaskan pinggul dulu", "Turun pelan dengan kaki lurus ke samping", "Ujung kaki menghadap ke atas", "Bertahap, jangan memaksa sampai nyeri"],
    kesalahan: ["Lutut menghadap ke bawah", "Meluncur turun tanpa kontrol"], youtubeId: "" }
];
