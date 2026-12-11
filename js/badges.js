/* Lencana & pencapaian. Dihitung dari data yang ada; tanggal pertama kali didapat disimpan. */
(function () {
  const S = () => App.Store;
  const totalLogs = st => Object.values(st.logs).reduce((n, a) => n + a.length, 0);
  const masteredN = st => Object.keys(st.mastered).filter(id => S().byId[id]).length;
  const catDone = (st, cat) => {
    const list = window.EXERCISES.filter(e => e.kategori === cat);
    return [list.filter(e => st.mastered[e.id]).length, list.length];
  };
  function bestStreak() {
    const days = [...S().trainingDays()].sort();
    let best = 0, run = 0, prev = null;
    days.forEach(k => {
      const [y, m, d] = k.split("-").map(Number), cur = new Date(y, m - 1, d);
      run = prev && Math.round((cur - prev) / 86400000) === 1 ? run + 1 : 1;
      best = Math.max(best, run); prev = cur;
    });
    return best;
  }
  const foodDays = st => Object.values(st.nutrition.days).filter(d => d.items && d.items.length).length;
  function proteinHit(st) {
    if (!App.Nutrition) return 0;
    const t = App.Nutrition.targets();
    if (!t) return 0;
    return Object.values(st.nutrition.days).some(d => App.Nutrition.totals(d.items || []).p >= t.p) ? 1 : 0;
  }
  function waterHit(st) {
    const t = App.Nutrition && App.Nutrition.targets();
    const need = t ? t.water : 8;
    return Object.values(st.nutrition.days).some(d => (d.water || 0) >= need) ? 1 : 0;
  }
  const has = id => st => [st.mastered[id] ? 1 : 0, 1];

  /* Setiap lencana: progress(state) -> [nilai, target] */
  const LIST = [
    { id: "log-1", ikon: "📝", nama: "Langkah Pertama", desc: "Catat latihan pertamamu", progress: st => [totalLogs(st), 1] },
    { id: "log-50", ikon: "📚", nama: "Rajin Mencatat", desc: "50 catatan latihan", progress: st => [totalLogs(st), 50] },
    { id: "streak-3", ikon: "🔥", nama: "Mulai Panas", desc: "Latihan 3 hari beruntun", progress: () => [bestStreak(), 3] },
    { id: "streak-7", ikon: "🔥", nama: "Seminggu Penuh", desc: "Latihan 7 hari beruntun", progress: () => [bestStreak(), 7] },
    { id: "streak-30", ikon: "☄️", nama: "Tak Terhentikan", desc: "Latihan 30 hari beruntun", progress: () => [bestStreak(), 30] },
    { id: "days-30", ikon: "📅", nama: "30 Hari Latihan", desc: "Total 30 hari latihan", progress: () => [S().trainingDays().size, 30] },
    { id: "daily-1", ikon: "✅", nama: "Tuntas!", desc: "Selesaikan 1 latihan harian", progress: st => [st.workout.completed.length, 1] },
    { id: "daily-20", ikon: "🏋️", nama: "Disiplin", desc: "Selesaikan 20 latihan harian", progress: st => [st.workout.completed.length, 20] },
    { id: "master-1", ikon: "🌱", nama: "Tunas", desc: "Kuasai 1 gerakan", progress: st => [masteredN(st), 1] },
    { id: "master-10", ikon: "🌿", nama: "Bercabang", desc: "Kuasai 10 gerakan", progress: st => [masteredN(st), 10] },
    { id: "master-30", ikon: "🌳", nama: "Pohon Kokoh", desc: "Kuasai 30 gerakan", progress: st => [masteredN(st), 30] },
    { id: "master-75", ikon: "🏔️", nama: "Separuh Jalan", desc: "Kuasai 75 gerakan", progress: st => [masteredN(st), 75] },
    { id: "pull-up", ikon: "🧗", nama: "Pull Up Pertama", desc: "Kuasai Pull Up", progress: has("pull-up") },
    { id: "pistol", ikon: "🔫", nama: "Satu Kaki", desc: "Kuasai Pistol Squat", progress: has("pistol-squat") },
    { id: "handstand", ikon: "🤸", nama: "Dunia Terbalik", desc: "Kuasai Freestanding Handstand", progress: has("freestanding-handstand") },
    { id: "muscle-up", ikon: "🚀", nama: "Lewat Palang", desc: "Kuasai Muscle Up", progress: has("muscle-up") },
    { id: "front-lever", ikon: "➖", nama: "Melayang", desc: "Kuasai Front Lever", progress: has("front-lever") },
    { id: "human-flag", ikon: "🚩", nama: "Bendera Manusia", desc: "Kuasai Human Flag", progress: has("human-flag") },
    { id: "planche", ikon: "🛫", nama: "Antigravitas", desc: "Kuasai Full Planche", progress: has("full-planche") },
    { id: "one-arm", ikon: "☝️", nama: "Satu Lengan", desc: "Kuasai One Arm Pull Up", progress: has("one-arm-pull-up") },
    { id: "makan-1", ikon: "🍽️", nama: "Mulai Mencatat Makan", desc: "Catat makanan pertamamu", progress: st => [foodDays(st), 1] },
    { id: "makan-7", ikon: "🥗", nama: "Seminggu Makan Teratur", desc: "Catat makan di 7 hari berbeda", progress: st => [foodDays(st), 7] },
    { id: "protein", ikon: "🥚", nama: "Protein Tercapai", desc: "Capai target protein harian (isi profil Makan)", progress: st => [proteinHit(st), 1] },
    { id: "air", ikon: "💧", nama: "Cukup Minum", desc: "Capai target air minum dalam sehari", progress: st => [waterHit(st), 1] },
    { id: "napas-1", ikon: "🫁", nama: "Tarik Napas", desc: "Selesaikan 1 sesi latihan napas", progress: st => [st.breath.sessions.length, 1] },
    { id: "napas-20", ikon: "🧘", nama: "Napas Teratur", desc: "20 sesi latihan napas", progress: st => [st.breath.sessions.length, 20] },
    { id: "lentur-1", ikon: "🤸", nama: "Mulai Lentur", desc: "Selesaikan 1 sesi pemanasan, pendinginan, atau kelenturan", progress: st => [(st.stretch || { sessions: [] }).sessions.length, 1] },
    { id: "lentur-20", ikon: "🐈", nama: "Selentur Kucing", desc: "20 sesi kelenturan", progress: st => [(st.stretch || { sessions: [] }).sessions.filter(x => ["hamstring", "pinggul", "bahu", "harian"].includes(x.routine)).length, 20] },
    { id: "pemanasan-10", ikon: "🔥", nama: "Selalu Pemanasan", desc: "10 sesi pemanasan terpandu", progress: st => [(st.stretch || { sessions: [] }).sessions.filter(x => /^pemanasan/.test(x.routine)).length, 10] },
    { id: "tantangan-1", ikon: "🏆", nama: "Penakluk Tantangan", desc: "Selesaikan 1 tantangan bulanan", progress: () => [App.Challenges ? App.Challenges.completedTotal() : 0, 1] },
    { id: "tantangan-10", ikon: "🥇", nama: "Pemburu Tantangan", desc: "Selesaikan 10 tantangan bulanan", progress: () => [App.Challenges ? App.Challenges.completedTotal() : 0, 10] },
    { id: "tantangan-full", ikon: "👑", nama: "Juara Bulanan", desc: "Selesaikan semua tantangan dalam satu bulan", progress: () => [App.Challenges ? App.Challenges.fullMonths() : 0, 1] },
    { id: "berat-4", ikon: "⚖️", nama: "Pantau Badan", desc: "Catat berat badan di 4 hari berbeda", progress: st => [(st.nutrition.body || []).length, 4] },
    { id: "tahan-60", ikon: "⏱️", nama: "Satu Menit", desc: "Tahan napas 1 menit di Napas Power", progress: () => [App.Breath ? App.Breath.bestRetention() : 0, 60] },
    { id: "tahan-120", ikon: "🐋", nama: "Paus", desc: "Tahan napas 2 menit di Napas Power", progress: () => [App.Breath ? App.Breath.bestRetention() : 0, 120] }
  ].concat(window.CATEGORIES.map(c => ({
    id: "cat-" + c.id, ikon: c.ikon, nama: "Tuntas " + c.nama, desc: "Kuasai semua gerakan " + c.nama, progress: st => catDone(st, c.id)
  })));

  function status() {
    const st = S().state;
    return LIST.map(b => {
      const [v, t] = b.progress(st);
      return Object.assign({}, b, { value: Math.min(v, t), target: t, earned: !!st.badges[b.id] || v >= t, date: st.badges[b.id] || null });
    });
  }

  /* Periksa lencana baru; tampilkan notifikasi untuk yang baru didapat */
  function check(quiet) {
    if (App.Challenges) App.Challenges.check(quiet);
    const st = S().state, fresh = [];
    LIST.forEach(b => {
      if (st.badges[b.id]) return;
      const [v, t] = b.progress(st);
      if (v >= t) { st.badges[b.id] = S().today(); fresh.push(b); }
    });
    if (fresh.length) {
      S().save(true);
      if (!quiet) App.toast(`🏅 ${App.t("Lencana baru:")} ${fresh.map(b => App.t(b.nama)).join(", ")}`);
    }
    return fresh;
  }

  App.Badges = { status, check, LIST };
})();
