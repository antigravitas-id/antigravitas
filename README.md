# Antigravitas.id

Aplikasi web untuk belajar calisthenics secara bertahap dengan **pohon skill**.
Setiap gerakan punya video tutorial, target lulus, poin teknik, kesalahan umum,
catatan latihan, dan timer.

- Web statis murni (HTML, CSS, JavaScript biasa), tanpa framework dan tanpa build step
- Dirancang untuk HP Android (layar vertikal)
- Progres tersimpan di HP (localStorage), tanpa login dan tanpa server
- Bisa di-install ke layar utama (PWA) dan tetap terbuka saat offline (video tetap butuh internet)

## Struktur file

```
index.html          halaman utama
manifest.json       pengaturan PWA (nama, ikon, warna)
sw.js               service worker (mode offline)
css/style.css       tampilan
js/                 logika aplikasi (pohon, detail, catatan, timer, progres, tes, pengaturan)
data/exercises.js   ← SEMUA DATA GERAKAN ADA DI SINI
icons/              ikon aplikasi
firestore.rules     aturan keamanan database (ditempel di Firebase)
```

---

## a) Cara menambah gerakan baru

Buka `data/exercises.js`. Salin satu blok gerakan yang sudah ada, tempel di dalam
daftar `window.EXERCISES = [ ... ]`, lalu ubah isinya:

```js
{
  id: "pike-push-up-elevated",          // unik, huruf kecil, pakai tanda minus
  nama: "Elevated Pike Push Up",        // nama yang tampil
  kategori: "handstand",                // id kategori (lihat CATEGORIES di atas file)
  level: 6,                             // 1 (mudah) – 10 (sulit)
  tipe: "reps",                         // "reps" = repetisi, "tahan" = detik
  deskripsi: "Pike push up dengan kaki di bangku.",
  prasyarat: ["pike-push-up"],          // id gerakan yang harus dikuasai dulu; [] = langsung terbuka
  target: "3 set x 8 repetisi",
  teknik: [                             // 3–5 poin
    "Kaki di bangku setinggi lutut",
    "Pinggul tetap tinggi",
    "Kepala turun ke depan tangan"
  ],
  kesalahan: [                          // 2–3 poin
    "Siku melebar",
    "Pinggul turun"
  ],
  youtubeId: ""                         // kosongkan dulu kalau belum ada video
},
```

Hal yang perlu diperhatikan:

- Pisahkan setiap blok dengan **koma** `,`.
- Teks diapit tanda kutip `"..."`. Kalau teks berisi tanda kutip, tulis `\"`.
- `id` yang ditulis di `prasyarat` harus benar-benar ada.
  Kalau salah tulis, gerakan itu akan terkunci terus.
- Posisi node di pohon dihitung **otomatis** dari prasyarat, jadi kamu tidak perlu mengatur koordinat.
- Prasyarat boleh berasal dari kategori lain (contoh: Muscle Up butuh Pull Up).
  Prasyarat dari kategori lain tampil sebagai teks kecil "+ Nama Gerakan" di node.
- **Menambah kategori baru:** tambahkan satu baris di `window.CATEGORIES`,
  misalnya `{ id: "mobilitas", nama: "Mobilitas", grup: "Dasar", ikon: "🧘" }`.

Setelah menyimpan, buka ulang aplikasi. Kalau perubahan belum terlihat, tarik layar
ke bawah untuk refresh, atau tutup lalu buka lagi aplikasinya.

## b) Cara mengisi `youtubeId`

`youtubeId` adalah kode video, **bukan** link lengkap.

| Link YouTube                                    | youtubeId      |
|-------------------------------------------------|----------------|
| `https://www.youtube.com/watch?v=AbCdEfGhIjK`   | `AbCdEfGhIjK`  |
| `https://www.youtube.com/watch?v=AbCdEfGhIjK&t=30s` | `AbCdEfGhIjK` (ambil sebelum `&`) |
| `https://youtu.be/AbCdEfGhIjK`                  | `AbCdEfGhIjK`  |
| `https://youtu.be/AbCdEfGhIjK?si=xyz`           | `AbCdEfGhIjK` (ambil sebelum `?`) |
| `https://www.youtube.com/shorts/AbCdEfGhIjK`    | `AbCdEfGhIjK`  |

Jadi, ambil bagian **setelah `v=`** atau **setelah `youtu.be/`**, sampai sebelum tanda `&` atau `?`.
Biasanya panjangnya 11 karakter.

```js
youtubeId: "AbCdEfGhIjK"
```

Cara mengambilnya di HP: buka video di aplikasi YouTube → **Bagikan** → **Salin link**.
Tempel link itu di catatan, lalu ambil kodenya.

Video diputar lewat `youtube-nocookie.com` dan baru dimuat setelah tombol ▶ diketuk,
supaya halaman tetap ringan. Kalau `youtubeId` kosong, yang tampil kotak "Video belum ditambahkan".

> Catatan: sebagian kecil pemilik video menonaktifkan fitur embed. Kalau videonya
> tidak bisa diputar di aplikasi, pilih video lain.

## c) Cara mengaktifkan GitHub Pages

1. Buka repository ini di github.com.
2. Masuk ke **Settings** → **Pages** (menu sebelah kiri).
3. Di bagian **Build and deployment**:
   - **Source:** pilih `Deploy from a branch`
   - **Branch:** pilih `main` dan folder `/ (root)`, lalu klik **Save**
4. Tunggu 1–2 menit, lalu refresh halaman itu. Akan muncul link seperti
   `https://USERNAME.github.io/NAMA-REPO/`.
5. Buka link tersebut di Chrome Android → menu ⋮ → **Tambahkan ke layar utama** / **Install aplikasi**.

Setiap kali kamu mengedit file lalu commit ke branch `main` (bisa langsung lewat
tombol ✏️ di github.com), GitHub Pages otomatis memperbarui situsnya dalam 1–2 menit.
Aplikasi di HP mengambil versi terbaru setiap kali dibuka saat online.

### Memakai domain sendiri (Antigravitas.id), opsional

Kalau domain `antigravitas.id` sudah kamu beli:

1. Di **Settings → Pages → Custom domain**, isi `antigravitas.id`, lalu klik **Save**.
2. Di pengelola DNS domain, buat 4 record `A` untuk `@` yang mengarah ke
   `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   Buat juga record `CNAME` untuk `www` yang mengarah ke `USERNAME.github.io`.
3. Setelah DNS aktif, centang **Enforce HTTPS**.

---

## Login Google & simpan data online (Firebase)

Fitur akun memakai **Firebase** (gratis, paket Spark, tanpa kartu kredit untuk pemakaian kecil).
Selama `data/firebase-config.js` masih `null`, aplikasi tetap jalan normal dan datanya hanya di HP.

Cara mengaktifkan:

1. Buka **https://console.firebase.google.com** → **Add project** → beri nama (misalnya `antigravitas`) → matikan Google Analytics → **Create project**.
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**, isi email dukungan, lalu **Save**.
3. **Authentication → Settings → Authorized domains → Add domain**, isi domain situsmu, misalnya `USERNAME.github.io`
   (tanpa `https://` dan tanpa nama repo). Kalau nanti pindah domain, tambahkan domain barunya di sini juga.
4. **Build → Firestore Database → Create database** → pilih lokasi (misalnya `asia-southeast2` Jakarta) → mode **production**.
5. Di tab **Rules** Firestore, hapus isinya, tempel isi file `firestore.rules` dari repo ini, lalu **Publish**.
   Aturan ini membuat setiap pengguna hanya bisa membaca dan menulis datanya sendiri.
6. **Project settings (ikon roda gigi) → Your apps → ikon web `</>`** → daftarkan aplikasi → salin objek `firebaseConfig`.
7. Tempel ke `data/firebase-config.js`:

```js
window.FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "nama-project.firebaseapp.com",
  projectId: "nama-project",
  appId: "1:123456:web:abcdef"
};
```

8. Commit. Setelah 1–2 menit, buka **Atur → Akun → Masuk dengan Google**.

Catatan:
- `apiKey` Firebase **bukan rahasia**; yang melindungi data adalah aturan Firestore dan daftar domain yang diizinkan.
- Yang tersimpan di akun: gerakan dikuasai, catatan latihan, pengaturan, dan username. Data tidak dibagikan ke pengguna lain.
- Saat **Keluar**, data di HP dibersihkan (supaya tidak terbawa ke akun lain di HP yang sama), dan akan kembali saat masuk lagi.
- Kalau sedang offline, aplikasi tetap bisa dipakai dan data dikirim otomatis saat online lagi. Login sendiri butuh internet.
- Kalau dua HP mengubah status "dikuasai" bersamaan, versi yang paling baru menang. Catatan latihan selalu digabung.
- Username hanya nama tampilan, tidak harus unik.

---

## Fitur latihan & progres

- **Latihan harian** (tab Latihan): *Rekomendasi* otomatis disusun dari gerakan yang sudah terbuka, rekor terakhir, dan otot yang paling lama tidak dilatih (logika di `js/workout.js`, dihitung di HP tanpa internet, bukan AI/LLM). *Custom*: susun sendiri lewat tombol ✏️. Ketuk lingkaran set → timer istirahat jalan; semua set selesai → otomatis tercatat.
- **Cari & filter** di halaman Pohon (siap dilatih, dikuasai, ada/tanpa video).
- **Lencana** (`js/badges.js`): daftar syarat lencana bisa ditambah di array `LIST`.
- **Grafik**: perkembangan per gerakan (halaman detail) dan hari latihan per minggu (Progres).
- **Pengingat** (Pengaturan → Pengingat): notifikasi harian. Di Android paling andal kalau aplikasi di-*install* ke layar utama; browser bisa menunda notifikasi.
- **Bagikan progres**: tombol di halaman Progres membuat gambar 1080×1350 untuk Story/WA.
- **Awal masuk** (`js/onboarding.js`): pengguna baru melihat pilihan *Masuk dengan Google* atau *Lanjut sebagai tamu*, lalu mengisi nama, umur, jenis kelamin, tinggi, berat, tujuan, hari latihan per minggu, dan alat yang dimiliki, baru kemudian tes level. Tombol Google aktif otomatis setelah Firebase diisi (lihat bagian Login Google); sebelum itu hanya mode tamu. Profil bisa diubah lagi di Pengaturan → Profil.
- **Rencana mingguan**: tiap hari punya fokus (dorong/tarik/kaki/skill/seimbang/istirahat). Latihan harian mengikuti rencana; di hari istirahat muncul kartu istirahat dengan tombol *Tetap latihan hari ini*.
- **Filter alat** (Pengaturan → Alat latihan): rekomendasi hanya memakai gerakan yang alatnya ada (palang pull up, paralel, rings, tiang).
- **Tantangan bulanan** (`js/challenges.js`, halaman Progres): 7 target baru tiap bulan, terhubung ke lencana.
- **Grafik per gerakan** (Progres): rekor terbaik atau volume per hari untuk gerakan pilihan.
- **Berat & lingkar pinggang** (tab Makan): catatan harian + grafik; target kalori ikut menyesuaikan.
- **Foto progres** (Progres): disimpan di IndexedDB HP saja (tidak ikut akun/backup), bisa dibandingkan berdampingan.
- **Ekspor kalender** (Pengaturan): file `.ics` riwayat latihan dan rencana mingguan berulang (dengan pengingat) untuk Google Calendar dll.
- **Pengingat pintar**: pesan menyesuaikan streak dan jumlah hari tidak latihan; hari istirahat tidak diingatkan.

## Makan & latihan napas

- **Makan** (tab Makan): isi profil (berat, tinggi, umur, aktivitas, tujuan) → target kalori, protein, karbo, lemak, dan air minum dihitung dengan rumus Mifflin-St Jeor. Catat makan per Sarapan/Siang/Malam/Camilan, tambah gelas air, lihat grafik kalori 7 hari.
  - **Saran sekarang**: makanan yang cocok untuk menutup sisa protein/kalori hari ini.
  - **Menu saran**: menu sehari (pilihan *Hemat* / *Biasa*) yang porsinya disesuaikan ke targetmu; tiap item bisa diganti, lalu dicatat sekali ketuk.
  - Daftar makanan ada di `data/foods.js` (nilai gizi = perkiraan per porsi umum). Tambah makanan baru dengan menyalin satu baris. Pengguna juga bisa membuat "makanan sendiri" dari aplikasi.
- **Napas** (tab Latihan → Napas): tutorial inhale/exhale, Box Breathing, 4-7-8, Napas Pemulihan, dan Napas Power (gaya metode Wim Hof) dengan animasi, suara, getar, dan pencatat rekor tahan napas. Napas Power selalu menampilkan peringatan keamanan sebelum pertama kali dipakai.
- **Lentur** (tab Latihan → Lentur, `js/stretch.js`): pemanasan umum/tubuh atas/kaki, pendinginan, dan rutinitas kelenturan (hamstring, pinggul, bahu, mobilitas harian) dengan timer terpandu, ganti sisi otomatis, suara, dan getar. Latihan harian punya tombol pemanasan & pendinginan terpandu.
- **Timer** melayang di bawah halaman Pohon, detail gerakan, dan Latihan (tidak pindah tab). Ketuk bar untuk panel lengkap: Istirahat, Tahan, Interval (Tabata dll.), Stopwatch, dengan rekomendasi waktu per gerakan. Bunyi: peluit saat mulai/berhenti, ding-dong di 10 detik terakhir, bip 3-2-1. Istirahat "Otomatis" (Pengaturan) memakai 60–180 dtk sesuai level gerakan.

## Bahasa (multi-bahasa)

Tersedia: Indonesia, English, Deutsch, Français, Español, Português, 中文, العربية (kanan-ke-kiri), हिन्दी.
Bahasa dipilih otomatis sesuai bahasa HP, atau ganti di **Atur → Bahasa**.

- Teks aplikasi tetap ditulis dalam Bahasa Indonesia; `js/i18n.js` menerjemahkannya otomatis memakai kamus di `lang/`.
- **Mengubah terjemahan:** edit `lang/src/*.txt` (satu baris = `teks Indonesia ‖ en ‖ de ‖ fr ‖ es ‖ pt ‖ zh ‖ ar ‖ hi`; angka ditulis `{1}`, `{2}`…, bagian bebas `{s}`), lalu jalankan `node tools/build-lang.js`.
- **Deskripsi gerakan & nama makanan** diterjemahkan ke bahasa Inggris (`lang/src/content-*.js`). Bahasa lain selain Indonesia memakai versi Inggris ini.
- Gerakan/makanan baru yang belum ada terjemahannya tetap tampil dalam Bahasa Indonesia.

## Mencoba di komputer

Cukup buka `index.html` di browser. Untuk mencoba fitur PWA/offline, jalankan server lokal:

```bash
python3 -m http.server 8000
```

lalu buka `http://localhost:8000`.

## Backup data

Semua progres tersimpan **hanya di browser HP**. Gunakan menu **Atur → Ekspor ke file JSON**
secara berkala, terutama sebelum ganti HP atau menghapus data Chrome. Di HP baru,
pilih **Impor dari file JSON**.

## Mengatur tes level awal

Pertanyaan tes ada di `js/assessment.js` (bagian `QUESTIONS`).
Setiap jawaban berisi daftar id gerakan yang langsung ditandai "dikuasai",
dan prasyaratnya ikut ditandai otomatis.

---

Latihan dengan aman: lakukan pemanasan dulu, dan hentikan latihan jika terasa nyeri.
