/* Ekspor ke kalender (.ics): riwayat latihan dan rencana mingguan, bisa dibuka di Google Calendar dll. */
(function () {
  const S = () => App.Store;
  const esc = s => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const ymd = k => k.replace(/-/g, "");
  const stamp = () => new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const nextDay = k => { const [y, m, d] = k.split("-").map(Number); return ymd(S().dateKey(new Date(y, m - 1, d + 1))); };
  const wrap = events => ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Antigravitas.id//ID", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR"].join("\r\n");

  function download(text, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* riwayat: satu acara sehari penuh per hari latihan */
  function history() {
    const st = S().state, byDay = {};
    const add = (d, line) => (byDay[d] = byDay[d] || []).push(line);
    Object.entries(st.logs).forEach(([id, arr]) => {
      const ex = S().byId[id]; if (!ex) return;
      arr.forEach(l => add(l.date, `${App.t(ex.nama)} ${l.sets}×${l.value}${ex.tipe === "tahan" ? "s" : ""}`));
    });
    (st.breath.sessions || []).forEach(x => add(x.date, `🫁 ${App.t(App.Breath.MODES[x.mode] ? App.Breath.MODES[x.mode].nama : x.mode)}`));
    ((st.stretch || {}).sessions || []).forEach(x => add(x.date, `🤸 ${App.t(App.Stretch.ROUTINES[x.routine] ? App.Stretch.ROUTINES[x.routine].nama : x.routine)}`));
    const days = Object.keys(byDay).sort();
    if (!days.length) { App.toast("Belum ada riwayat latihan"); return; }
    const ev = days.map(d => ["BEGIN:VEVENT", `UID:ag-${d}@antigravitas.id`, `DTSTAMP:${stamp()}`, `DTSTART;VALUE=DATE:${ymd(d)}`, `DTEND;VALUE=DATE:${nextDay(d)}`,
      `SUMMARY:${esc("💪 " + App.t("Latihan Antigravitas") + ` (${byDay[d].length})`)}`, `DESCRIPTION:${esc(byDay[d].join("\n"))}`, "TRANSP:TRANSPARENT", "END:VEVENT"].join("\r\n"));
    download(wrap(ev), `antigravitas-riwayat-${S().today()}.ics`);
    App.toast(`📅 ${App.t("File kalender diunduh")} (${days.length})`);
  }

  /* rencana mingguan: acara berulang tiap minggu di jam pengingat */
  function plan() {
    const p = S().state.workout.prefs.plan;
    if (!p) { App.toast("Buat rencana mingguan dulu di halaman Latihan"); return; }
    const BY = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
    const [h, m] = (S().state.settings.reminder.time || "17:00").split(":").map(Number);
    const ev = [];
    p.forEach((f, i) => {
      if (f === "istirahat") return;
      const F = App.Workout.FOCUS.find(x => x.id === f) || App.Workout.FOCUS[0];
      const d = new Date(); d.setHours(h, m, 0, 0);
      d.setDate(d.getDate() + ((i - App.Workout.weekday(d) + 7) % 7));
      const t = x => `${S().dateKey(x).replace(/-/g, "")}T${String(x.getHours()).padStart(2, "0")}${String(x.getMinutes()).padStart(2, "0")}00`;
      const e = new Date(d); e.setMinutes(e.getMinutes() + 45);
      ev.push(["BEGIN:VEVENT", `UID:ag-plan-${i}@antigravitas.id`, `DTSTAMP:${stamp()}`, `DTSTART:${t(d)}`, `DTEND:${t(e)}`, `RRULE:FREQ=WEEKLY;BYDAY=${BY[i]}`,
        `SUMMARY:${esc(App.t("Latihan") + ": " + App.t(F.label))}`, `DESCRIPTION:${esc(App.t(F.desc))}`,
        "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(App.t("Waktunya latihan 💪"))}`, "TRIGGER:-PT10M", "END:VALARM", "END:VEVENT"].join("\r\n"));
    });
    download(wrap(ev), "antigravitas-rencana.ics");
    App.toast("📅 File kalender diunduh");
  }

  App.Calendar = { history, plan };
})();
