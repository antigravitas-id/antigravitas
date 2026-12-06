/* Tes Level Awal: menandai gerakan yang sudah dikuasai berdasarkan jawaban.
   Setiap pilihan berisi daftar id gerakan yang dianggap sudah dikuasai
   (prasyaratnya ikut ditandai otomatis). Boleh diedit sesuai kebutuhan. */
(function () {
  const S = () => App.Store;

  const QUESTIONS = [
    {
      q: "Berapa push up beruntun yang bisa kamu lakukan dengan teknik bagus?",
      options: [
        { em: "🌱", label: "Belum bisa sama sekali", master: [] },
        { em: "🙂", label: "1 – 5", master: ["incline-push-up", "knee-push-up"] },
        { em: "💪", label: "6 – 15", master: ["push-up"] },
        { em: "🔥", label: "16 – 30", master: ["push-up", "wide-push-up", "diamond-push-up"] },
        { em: "🚀", label: "Lebih dari 30", master: ["wide-push-up", "diamond-push-up", "decline-push-up"] }
      ]
    },
    {
      q: "Bagaimana kemampuan pull up kamu?",
      options: [
        { em: "🌱", label: "Menggantung saja masih sulit", master: [] },
        { em: "🙂", label: "Bisa menggantung 30 detik, belum bisa pull up", master: ["dead-hang"] },
        { em: "💪", label: "1 – 4 pull up", master: ["scapula-pull", "australian-row", "negative-pull-up"] },
        { em: "🔥", label: "5 – 10 pull up", master: ["pull-up", "chin-up"] },
        { em: "🚀", label: "Lebih dari 10 pull up", master: ["pull-up", "chin-up", "wide-pull-up", "explosive-pull-up"] }
      ]
    },
    {
      q: "Bagaimana dengan dip di palang paralel?",
      options: [
        { em: "🌱", label: "Belum pernah / belum bisa", master: [] },
        { em: "🙂", label: "Bisa bench dip di kursi", master: ["bench-dip"] },
        { em: "💪", label: "1 – 7 dip di palang", master: ["negative-dip"] },
        { em: "🔥", label: "8 dip atau lebih", master: ["parallel-bar-dip"] }
      ]
    },
    {
      q: "Berapa lama kamu bisa menahan plank?",
      options: [
        { em: "🌱", label: "Kurang dari 60 detik", master: [] },
        { em: "🙂", label: "60 detik atau lebih", master: ["plank"] },
        { em: "💪", label: "60 detik + side plank 30 detik per sisi", master: ["plank", "side-plank"] },
        { em: "🔥", label: "Lebih dari 60 detik + bisa hollow body & tuck L-sit", master: ["plank", "side-plank", "hollow-body-hold", "tuck-l-sit"] }
      ]
    },
    {
      q: "Seberapa kuat kaki kamu?",
      options: [
        { em: "🌱", label: "Squat 20x masih berat", master: [] },
        { em: "🙂", label: "Bisa 20 squat dengan mudah", master: ["squat"] },
        { em: "💪", label: "Bisa lunge & bulgarian split squat", master: ["reverse-lunge", "bulgarian-split-squat"] },
        { em: "🔥", label: "Bisa pistol squat", master: ["box-pistol", "pistol-squat"] }
      ]
    },
    {
      q: "Pengalaman handstand kamu?",
      options: [
        { em: "🌱", label: "Belum pernah", master: [] },
        { em: "🙂", label: "Bisa pike hold / wall walk", master: ["pike-hold", "wall-walk"] },
        { em: "💪", label: "Bisa handstand di dinding 30 detik+", master: ["chest-to-wall-handstand", "back-to-wall-handstand"] },
        { em: "🔥", label: "Bisa handstand bebas", master: ["freestanding-handstand"] }
      ]
    }
  ];

  let step = 0, picks = [];

  function render(view) {
    if (step >= QUESTIONS.length) return finish(view);
    const Q = QUESTIONS[step];
    view.innerHTML = `
      <div class="q-progress"><i style="width:${(step / QUESTIONS.length) * 100}%"></i></div>
      ${step === 0 ? `<div class="card" style="margin-top:16px"><b>👋 Selamat datang di Antigravitas.id!</b>
        <p class="muted small" style="margin:4px 0 0">Jawab ${QUESTIONS.length} pertanyaan singkat supaya gerakan yang sudah kamu kuasai langsung terbuka. Kurang dari 1 menit.</p>
        ${App.Cloud.canLogin() ? `<button class="btn" data-login style="margin-top:12px">Sudah punya akun? Masuk dengan Google</button>` : ""}</div>` : ""}
      <p class="small muted" style="margin:12px 0 0">Pertanyaan ${step + 1} dari ${QUESTIONS.length}</p>
      <h2 class="q-title">${App.esc(Q.q)}</h2>
      <div class="options">
        ${Q.options.map((o, i) => `<button class="option" data-i="${i}"><span class="em">${o.em}</span>${App.esc(o.label)}</button>`).join("")}
      </div>
      <div class="btn-row" style="margin-top:20px">
        ${step > 0 ? `<button class="btn btn-ghost" data-back>← Sebelumnya</button>` : ""}
        <button class="btn btn-ghost" data-skip>Lewati tes</button>
      </div>`;
    view.querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
      picks[step] = Q.options[Number(b.dataset.i)].master;
      step++; render(view); window.scrollTo(0, 0);
    });
    const lg = view.querySelector("[data-login]");
    if (lg) lg.onclick = () => App.Cloud.signIn();
    const back = view.querySelector("[data-back]");
    if (back) back.onclick = () => { step--; render(view); };
    view.querySelector("[data-skip]").onclick = () => {
      S().state.assessmentDone = true; S().save();
      reset(); location.hash = "#/pohon";
    };
  }

  function finish(view) {
    const before = Object.keys(S().state.mastered).length;
    picks.flat().forEach(id => S().masterWithAncestors(id));
    S().state.assessmentDone = true;
    S().save();
    const added = Object.keys(S().state.mastered).length - before;
    const open = window.EXERCISES.filter(e => S().status(e.id) === "open").length;
    reset();
    view.innerHTML = `
      <div class="q-progress"><i style="width:100%"></i></div>
      <div class="empty" style="padding-top:40px">
        <div style="font-size:64px">🎯</div>
        <h2 class="q-title" style="color:var(--text)">Tes selesai!</h2>
        <p>${added} gerakan ditandai sudah dikuasai,<br>${open} gerakan siap kamu latih sekarang.</p>
      </div>
      <a class="btn btn-primary big-btn" href="#/pohon">Lihat Pohon Skill</a>
      <p class="small muted" style="text-align:center">Kamu tetap bisa mengubah status setiap gerakan kapan saja.</p>`;
  }

  function reset() { step = 0; picks = []; }

  App.Assessment = { render, reset };
})();
