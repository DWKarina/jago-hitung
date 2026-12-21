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
