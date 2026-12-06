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
