# Jago Hitung 🧮

Website latihan matematika harian bergaya game untuk anak SD, persiapan Olimpiade (OSN SD).

## Cara membuka
Klik dua kali `index.html` (buka di Chrome/Safari/Edge). Tidak perlu internet, kecuali untuk memuat font.
Untuk tablet/HP: unggah folder ini ke hosting statis (mis. GitHub Pages / Netlify), lalu buka alamatnya.

## Isi materi (mengikuti Silabus OSN SD)
| Bagian | Topik |
|---|---|
| 1. Aritmatika | Penjumlahan, Pengurangan, Perkalian, Pembagian, Kotak Misteri, Operasi Campuran, Soal Cerita, Hitung Cerdas |
| 2. Bilangan | Nilai Tempat, Ganjil & Genap, Pola Bilangan, Pecahan, Faktor & Kelipatan, Bilangan Prima, KPK & FPB |
| 3. Geometri | Bangun Datar, Keliling, Luas, Sudut, Simetri, Bangun Ruang |
| 4. Data & Pengukuran | Waktu & Jam, Satuan Ukuran, Membaca Diagram, Modus/Rata-rata/Median |
| 5. Logika & Kombinatorik | Pola Gambar, Banyak Cara, Teka-teki Logika |

Setiap topik punya 3 level (2 pelajaran per level, 8 soal per pelajaran). Soal dibuat acak, jadi selalu baru.
Di akhir setiap bagian ada **Ujian Bagian** 🏆.

## Fondasi FPB & KPK 🧱 (kelas 3, 14 hari)

Bagian ke-2 di halaman Belajar. Urutannya: perkalian acak 1–10 → pembagian (habis & bersisa) → kelipatan → faktor → bilangan prima → faktor persekutuan → kelipatan persekutuan → FPB & KPK → soal cerita. FPB dan KPK dicari dengan **metode daftar** dulu; pohon faktor menyusul setelah konsepnya paham.

- **Tes Kesiapan** (6 soal): perkalian, pembagian, angka hilang, habis dibagi, kelipatan, faktor. Hasilnya x/6 dan topik yang perlu diperkuat.
- **Jadwal 14 hari** (15–20 menit sehari) tampil di kartu bagian ini.
- Soal ada di `js/fondasi.js`.

## Program Liburan 🏖️ (3 minggu, 15 hari)
Menu **Liburan**: setiap hari ada ⚡ Kali Kilat (latihan cepat perkalian, mencatat fakta yang masih lambat),
🧩 10 teka-teki (7 mudah, 2 agak sulit, 1 tantangan; Jumat 3 tantangan) dalam Bahasa Indonesia & English,
dan 🛒 misi matematika di dunia nyata.
- Minggu 1: teka-teki tambah & kurang · Minggu 2: dua langkah & hitung cerdas · Minggu 3: teka-teki perkalian
- `worksheet.html` = lembar kerja A4 siap cetak (soal sama persis dengan aplikasi) + kunci jawaban.

## Fitur game
- Jalur belajar, mahkota 👑 per level, hati ❤️, combo 🔥, XP ⚡, permata 💎
- Runtunan harian & target harian, Latihan Kilat 60 detik
- Toko topi untuk maskot Momo, Pembeku Api, lencana prestasi
- Pengaturan orang tua (Profil): nama, target harian, suara, buka semua topik, reset

Progres tersimpan di browser perangkat (localStorage).

## Kali Kilat — tabel perkalian ⚡

- **Tab Kilat:** pilih tabel (2–10, campur, atau 🎯 fakta yang lambat), soal × / ÷ / campur, mode *Sprint 60 detik* atau *20 soal*. Ada **Peta Tabel Perkalian** 9×9: hijau = cepat (≤ 3 detik), kuning = benar tapi lambat, merah = terakhir salah.
- **Belajar:** kartu *Pemanasan Kali Kilat* 1 menit setiap hari (otomatis memilih fakta yang lambat).
- **Liburan:** aktivitas ke-4 setiap hari, *Sprint 60 Detik* dengan tabel minggu itu. Kali Kilat harian juga mengisi peta.
- **Lembar Kilat (cetak):** `kilat.html` — 100 soal per halaman A4, set A–E (A/B/C = minggu 1–3 liburan, D = pembagian, E = kali & bagi), 5 lembar per set, catatan kecepatan, dan kunci jawaban.

## 📊 Liburan Lanjutan (10 hari × 2 sesi) — Singapore Math

Tab **Liburan** → bagian atas. 29 Des – 12 Jan (Senin–Jumat), satu tipe soal per hari:
Bagian & Keseluruhan · Perbandingan · Model Satuan · Bagi Rata & Sisa · Jumlah & Selisih ·
Jumlah & Kelipatan · Sebelum & Sesudah · Uang Bertahap · Bekerja Mundur · Soal Umur (+ Ujian Akhir).

- **Contoh soal + langkah** (Baca → Gambar → Hitung → Periksa) harus dibaca dulu sebelum tes cerita terbuka.
- **Sesi Pagi** dan **Sesi Sore**: Sprint 60 detik, 6 soal model batang, 4 soal cerita panjang (sore: 2 ulangan dari hari sebelumnya; hari 10: 6 soal campuran).
- Lembar kerja A4: `lanjutan.html?day=1..10|all` (5 halaman per hari: contoh, pagi 1/2, pagi 2/2, sore 1/2, sore 2/2) + kunci jawaban dengan langkah. Kode: `js/lanjutan.js`, `js/worksheet-lanjutan.js`.

## 📋 Laporan untuk Orang Tua

**Rapor Mingguan (baru):** Profil → *Rapor Mingguan & Saran*. Satu halaman A4 per minggu (Senin–Minggu): ringkasan angka dibanding minggu lalu, tabel pagi/sore per hari, 3 kekuatan, 3 hal yang perlu dilatih (dengan contoh soal yang salah, saran, tombol ke halaman aplikasi dan nomor halaman PDF), rencana minggu depan, dan catatan untuk orang tua. Tombol ◀ ▶ untuk minggu lain, *Salin teks rapor*, dan *Cetak A4*. Data diambil dari catatan harian yang mulai disimpan sejak versi ini (`log` di localStorage, disimpan 180 hari); skor lama yang sudah bertanggal ikut dipakai.


Profil → **Laporan & Saran** (atau tab Liburan). Membaca progres di perangkat ini dan memberi prioritas latihan
dengan tombol langsung ke halaman aplikasi dan nomor halaman PDF. Mulai versi ini setiap jawaban pertama dicatat
per topik (`S.stats`) beserta 30 soal terakhir yang salah (`S.wrongs`). Tombol "Salin teks laporan" untuk dikirim ke chat.
