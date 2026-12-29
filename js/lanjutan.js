/* =========================================================
   Jago Hitung — Liburan Lanjutan (10 hari, 2 sesi per hari)
   Fokus: Singapore Math (model batang / bar model) dan
   soal cerita panjang dengan logika bertingkat.
   Setiap hari punya 1 tipe soal + 1 contoh lengkap langkah demi langkah.
   Sesi Pagi & Sesi Sore: 6 soal model batang + soal cerita panjang.
   Soal dibuat dari seed tetap → aplikasi & lembar kerja (lanjutan.html) sama.
   Memakai helper global dari questions.js (R, pick, shuffle, inp, NAMES).
   ========================================================= */
(() => {
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function withSeed(seed, fn) {
    const orig = Math.random;
    Math.random = mulberry32(seed);
    try { return fn(); } finally { Math.random = orig; }
  }

  const T = (lang, id, en) => (lang === 'en' ? en : id);
  const nf = (n, lang) => n.toLocaleString(lang === 'en' ? 'en-US' : 'id-ID');
  const rp = (n, lang) => `Rp ${nf(n, lang)}`;
  const names = (k) => shuffle(NAMES).slice(0, k);
  const ITM = [['kelereng', 'marbles'], ['stiker', 'stickers'], ['kartu', 'cards'], ['permen', 'sweets'], ['manik-manik', 'beads'], ['perangko', 'stamps']];
  const thing = (lang) => { const t = pick(ITM); return T(lang, t[0], t[1]); };

  /* ---------- Model batang (bar model) ----------
     rows: [{ l: label, parts: [{ u: ukuran, t: teks, c: warna 1–4, dash }], r: teks kanan, b: teks kurung kurawal, bu: lebar kurung }] */
  function bm(rows) {
    const tot = (r) => r.parts.reduce((s, p) => s + p.u, 0);
    const max = Math.max(...rows.map(tot));
    return `<div class="bm">${rows.map((r) => {
      const w = (tot(r) / max) * 100;
      const bar = `<div class="bm-row"><span class="bm-l">${r.l || ''}</span><div class="bm-area"><div class="bm-bar" style="width:${w}%">${r.parts.map((p) => `<span class="bm-s c${p.c || 1}${p.dash ? ' dash' : ''}" style="flex:${p.u}">${p.t ?? ''}</span>`).join('')}</div></div><span class="bm-r">${r.r || ''}</span></div>`;
      const brace = r.b ? `<div class="bm-row"><span class="bm-l"></span><div class="bm-area"><div class="bm-brace" style="width:${((r.bu ?? tot(r)) / max) * 100}%">${r.b}</div></div><span class="bm-r"></span></div>` : '';
      return bar + brace;
    }).join('')}</div>`;
  }
  const units = (k, t, c = 1) => Array.from({ length: k }, () => ({ u: 1, t, c }));
  const DRAW = (lang) => T(lang, 'Gambar model batang dulu, baru hitung!', 'Draw a bar model first, then calculate!');
  const Q = (lang, id, en, ans, how, o = {}) => inp(T(lang, id, en), ans, { how: T(lang, how[0], how[1]), lang, ...o });

  /* =========================================================
     TIPE SOAL
     ========================================================= */
  const TYPES = {};

  /* ---------- 1. Bagian & Keseluruhan (Part–Whole) ---------- */
  TYPES.pw = {
    icon: '🧩', id: 'Bagian & Keseluruhan', en: 'Part & Whole',
    rule: ['Keseluruhan = bagian + bagian. Bagian = keseluruhan − bagian lain.', 'Whole = part + part. Part = whole − the other part.'],
    example: {
      q: 'Toko roti Bu Ani membuat <b>120 roti</b>. Pagi hari terjual <b>45 roti</b>. Siang hari terjual <b>35 roti</b> lagi. Sisa roti dimasukkan ke dalam <b>5 kotak</b> sama banyak. Berapa roti di setiap kotak?',
      en: 'A bakery made 120 buns. 45 were sold in the morning and 35 more in the afternoon. The rest were packed equally into 5 boxes. How many buns are in each box?',
      steps: [
        ['📖 Baca · Read', 'Yang diketahui: semua roti 120, terjual 45 dan 35. Yang ditanya: isi <b>1 kotak</b>. Soal ini punya <b>2 langkah</b>: cari sisa dulu, lalu bagi.'],
        ['✏️ Gambar · Draw', 'Satu batang panjang = 120 roti. Potong jadi 3 bagian: 45, 35, dan sisa (?).',
          bm([{ l: 'Roti', parts: [{ u: 45, t: '45', c: 1 }, { u: 35, t: '35', c: 2 }, { u: 40, t: '?', c: 3 }], b: '120' }])],
        ['🧮 Hitung · Solve', 'Terjual semuanya: 45 + 35 = <b>80</b>.<br>Sisa: 120 − 80 = <b>40</b> roti.<br>Sisa dibagi 5 kotak: 40 ÷ 5 = <b>8</b>.',
          bm([{ l: 'Sisa', parts: units(5, '8', 3), b: '40' }])],
        ['✅ Periksa · Check', '5 kotak × 8 = 40. Lalu 40 + 45 + 35 = 120 ✓ Jawaban: <b>8 roti</b> per kotak.'],
      ],
      answer: 8,
    },
    short: [
      (lang) => {
        const [A] = names(1), it = thing(lang), a = R(25, 80), b = R(15, 60);
        return Q(lang, `${A} punya <b>${a}</b> ${it} merah dan <b>${b}</b> ${it} biru. Berapa ${it} semuanya?`,
          `${A} has <b>${a}</b> red ${it} and <b>${b}</b> blue ${it}. How many ${it} altogether?`, a + b,
          [[`Model batang: 2 bagian, ${a} dan ${b}. Yang ditanya keseluruhan.`, `Keseluruhan = ${a} + ${b} = ${a + b}.`],
            [`Bar model: 2 parts, ${a} and ${b}. We want the whole.`, `Whole = ${a} + ${b} = ${a + b}.`]],
          { visual: bm([{ l: A, parts: [{ u: a, t: a, c: 1 }, { u: b, t: b, c: 2 }], b: '?' }]) });
      },
      (lang) => {
        const [A] = names(1), it = thing(lang), W = R(70, 160), a = R(25, W - 20), b = W - a;
        return Q(lang, `${A} punya <b>${W}</b> ${it}. Sebanyak <b>${a}</b> berwarna merah, sisanya biru. Berapa ${it} biru?`,
          `${A} has <b>${W}</b> ${it}. <b>${a}</b> of them are red and the rest are blue. How many are blue?`, b,
          [[`Keseluruhan ${W}, satu bagian ${a}. Bagian lain = keseluruhan − bagian.`, `${W} − ${a} = ${b}.`],
            [`Whole ${W}, one part ${a}. Other part = whole − part.`, `${W} − ${a} = ${b}.`]],
          { visual: bm([{ l: A, parts: [{ u: a, t: a, c: 1 }, { u: b, t: '?', c: 2 }], b: W }]) });
      },
      (lang) => {
        const it = thing(lang), a = R(20, 60), b = R(20, 60), c = R(15, 50), W = a + b + c;
        return Q(lang, `Tiga kotak berisi <b>${W}</b> ${it} semuanya. Kotak 1 berisi <b>${a}</b>, kotak 2 berisi <b>${b}</b>. Berapa isi kotak 3?`,
          `Three boxes hold <b>${W}</b> ${it} altogether. Box 1 has <b>${a}</b> and box 2 has <b>${b}</b>. How many are in box 3?`, c,
          [[`Jumlahkan bagian yang diketahui: ${a} + ${b} = ${a + b}.`, `Kotak 3 = ${W} − ${a + b} = ${c}.`],
            [`Add the known parts: ${a} + ${b} = ${a + b}.`, `Box 3 = ${W} − ${a + b} = ${c}.`]],
          { visual: bm([{ l: '', parts: [{ u: a, t: a, c: 1 }, { u: b, t: b, c: 2 }, { u: c, t: '?', c: 3 }], b: W }]) });
      },
    ],
    long: [
      (lang) => {
        const [A] = names(1), k = R(3, 6), m = R(4, 9), rest = k * m, a = R(20, 45), b = R(15, 40), W = a + b + rest;
        return Q(lang,
          `Toko roti Bu ${A} membuat <b>${W} roti</b> pada hari Minggu. Pagi hari terjual <b>${a} roti</b>. Siang hari terjual <b>${b} roti</b> lagi. Sisa roti dimasukkan ke dalam <b>${k} kotak</b> dengan jumlah yang sama, lalu dibagikan ke panti asuhan. Berapa roti di dalam setiap kotak?`,
          `Mrs ${A}'s bakery made <b>${W} buns</b> on Sunday. <b>${a} buns</b> were sold in the morning and <b>${b} more</b> in the afternoon. The buns left over were packed equally into <b>${k} boxes</b> and given to an orphanage. How many buns were in each box?`, m,
          [[`Ditanya: isi 1 kotak. Ada 2 langkah: cari sisa, lalu bagi.`, `Terjual: ${a} + ${b} = ${a + b} roti.`, `Sisa: ${W} − ${a + b} = ${rest} roti.`, `Setiap kotak: ${rest} ÷ ${k} = ${m}.`, `Periksa: ${m} × ${k} = ${rest}; ${rest} + ${a + b} = ${W} ✓`],
            [`We want 1 box. Two steps: find what is left, then share.`, `Sold: ${a} + ${b} = ${a + b} buns.`, `Left: ${W} − ${a + b} = ${rest} buns.`, `Each box: ${rest} ÷ ${k} = ${m}.`, `Check: ${m} × ${k} = ${rest}; ${rest} + ${a + b} = ${W} ✓`]]);
      },
      (lang) => {
        const x = R(25, 60), y = R(8, 20), z = R(5, 18), B = x + y, C = B - z, tot = x + B + C;
        return Q(lang,
          `Perpustakaan sekolah punya 3 rak buku. Rak A berisi <b>${x} buku</b>. Rak B berisi <b>${y} buku lebih banyak</b> dari rak A. Rak C berisi <b>${z} buku lebih sedikit</b> dari rak B. Berapa buku di ketiga rak itu semuanya?`,
          `The school library has 3 shelves. Shelf A holds <b>${x} books</b>. Shelf B holds <b>${y} more books</b> than shelf A. Shelf C holds <b>${z} fewer books</b> than shelf B. How many books are on the three shelves altogether?`, tot,
          [[`Rak B = ${x} + ${y} = ${B} buku.`, `Rak C = ${B} − ${z} = ${C} buku (hati-hati: dibanding rak B, bukan rak A!).`, `Semuanya: ${x} + ${B} + ${C} = ${tot}.`],
            [`Shelf B = ${x} + ${y} = ${B} books.`, `Shelf C = ${B} − ${z} = ${C} books (careful: compared with shelf B, not A!).`, `Altogether: ${x} + ${B} + ${C} = ${tot}.`]]);
      },
      (lang) => {
        const [A, B, C] = names(3), b = R(40, 90), d = R(10, 25), c = R(30, 90), tot = b + (b + d) + c;
        return Q(lang,
          `${A}, ${B}, dan ${C} mengumpulkan <b>${tot} tutup botol</b> untuk lomba daur ulang. ${A} mengumpulkan <b>${b}</b>. ${B} mengumpulkan <b>${d} lebih banyak</b> dari ${A}. Berapa tutup botol yang dikumpulkan ${C}?`,
          `${A}, ${B} and ${C} collected <b>${tot} bottle caps</b> for a recycling contest. ${A} collected <b>${b}</b>. ${B} collected <b>${d} more</b> than ${A}. How many bottle caps did ${C} collect?`, c,
          [[`${B} = ${b} + ${d} = ${b + d}.`, `${A} dan ${B} bersama: ${b} + ${b + d} = ${2 * b + d}.`, `${C} = ${tot} − ${2 * b + d} = ${c}.`],
            [`${B} = ${b} + ${d} = ${b + d}.`, `${A} and ${B} together: ${b} + ${b + d} = ${2 * b + d}.`, `${C} = ${tot} − ${2 * b + d} = ${c}.`]]);
      },
    ],
  };

  /* ---------- 2. Model Perbandingan (Comparison) ---------- */
  TYPES.cmp = {
    icon: '⚖️', id: 'Model Perbandingan', en: 'Comparison Model',
    rule: ['Gambar 2 batang sejajar. Bagian yang lebih = selisih.', 'Draw 2 bars lined up. The extra bit = the difference.'],
    example: {
      q: 'Siti punya <b>48 kelereng</b>. Andi punya <b>12 kelereng lebih sedikit</b> dari Siti. Budi punya <b>2 kali</b> kelereng Andi. Berapa kelereng Budi <b>lebih banyak</b> dari Siti?',
      en: 'Siti has 48 marbles. Andi has 12 fewer than Siti. Budi has twice as many as Andi. How many more marbles does Budi have than Siti?',
      steps: [
        ['📖 Baca · Read', 'Ada 3 anak. Kita tahu Siti (48). Andi dibanding Siti, Budi dibanding Andi. Yang ditanya: <b>selisih</b> Budi dan Siti. Kerjakan berurutan: Andi → Budi → selisih.'],
        ['✏️ Gambar · Draw', 'Batang Andi lebih pendek 12 dari Siti. Batang Budi = 2 batang Andi.',
          bm([{ l: 'Siti', parts: [{ u: 36, t: '', c: 1 }, { u: 12, t: '12', c: 1, dash: true }], r: '48' }, { l: 'Andi', parts: [{ u: 36, t: '?', c: 2 }] }, { l: 'Budi', parts: [{ u: 36, t: 'Andi', c: 3 }, { u: 36, t: 'Andi', c: 3 }] }])],
        ['🧮 Hitung · Solve', 'Andi = 48 − 12 = <b>36</b>.<br>Budi = 2 × 36 = <b>72</b>.<br>Budi lebih banyak dari Siti: 72 − 48 = <b>24</b>.'],
        ['✅ Periksa · Check', '36 + 12 = 48 ✓, 36 + 36 = 72 ✓, 48 + 24 = 72 ✓. Jawaban: <b>24 kelereng</b>.'],
      ],
      answer: 24,
    },
    short: [
      (lang) => {
        const [A, B] = names(2), it = thing(lang), a = R(20, 70), d = R(5, 30);
        return Q(lang, `${A} punya <b>${a}</b> ${it}. ${B} punya <b>${d} lebih banyak</b> dari ${A}. Berapa ${it} ${B}?`,
          `${A} has <b>${a}</b> ${it}. ${B} has <b>${d} more</b> than ${A}. How many ${it} does ${B} have?`, a + d,
          [[`Batang ${B} = batang ${A} + ${d}.`, `${a} + ${d} = ${a + d}.`], [`${B}'s bar = ${A}'s bar + ${d}.`, `${a} + ${d} = ${a + d}.`]],
          { visual: bm([{ l: A, parts: [{ u: a, t: a, c: 1 }] }, { l: B, parts: [{ u: a, t: '', c: 2 }, { u: d, t: d, c: 2, dash: true }], r: '?' }]) });
      },
      (lang) => {
        const [A, B] = names(2), it = thing(lang), a = R(40, 90), d = R(5, 30);
        return Q(lang, `${A} punya <b>${a}</b> ${it}. ${B} punya <b>${d} lebih sedikit</b> dari ${A}. Berapa ${it} ${B}?`,
          `${A} has <b>${a}</b> ${it}. ${B} has <b>${d} fewer</b> than ${A}. How many ${it} does ${B} have?`, a - d,
          [[`Batang ${B} lebih pendek ${d} dari batang ${A}.`, `${a} − ${d} = ${a - d}.`], [`${B}'s bar is ${d} shorter than ${A}'s.`, `${a} − ${d} = ${a - d}.`]],
          { visual: bm([{ l: A, parts: [{ u: a - d, t: '', c: 1 }, { u: d, t: d, c: 1, dash: true }], r: a }, { l: B, parts: [{ u: a - d, t: '?', c: 2 }] }]) });
      },
      (lang) => {
        const [A, B] = names(2), it = thing(lang), b = R(20, 60), a = b + R(8, 40);
        return Q(lang, `${A} punya <b>${a}</b> ${it} dan ${B} punya <b>${b}</b>. Berapa ${it} ${A} lebih banyak dari ${B}?`,
          `${A} has <b>${a}</b> ${it} and ${B} has <b>${b}</b>. How many more ${it} does ${A} have than ${B}?`, a - b,
          [[`Selisih = batang panjang − batang pendek.`, `${a} − ${b} = ${a - b}.`], [`Difference = long bar − short bar.`, `${a} − ${b} = ${a - b}.`]],
          { visual: bm([{ l: A, parts: [{ u: b, t: '', c: 1 }, { u: a - b, t: '?', c: 1, dash: true }], r: a }, { l: B, parts: [{ u: b, t: b, c: 2 }] }]) });
      },
    ],
    long: [
      (lang) => {
        const [A, B, C] = names(3), a = R(15, 30) * 2, d = R(3, a / 2 - 3), an = a - d, bu = 2 * an;
        return Q(lang,
          `${A} punya <b>${a} kartu</b> bergambar. ${B} punya <b>${d} kartu lebih sedikit</b> dari ${A}. ${C} punya <b>2 kali</b> kartu ${B}. Berapa kartu ${C} <b>lebih banyak</b> dari ${A}?`,
          `${A} has <b>${a} picture cards</b>. ${B} has <b>${d} fewer cards</b> than ${A}. ${C} has <b>twice as many</b> cards as ${B}. How many <b>more</b> cards does ${C} have than ${A}?`, bu - a,
          [[`${B} = ${a} − ${d} = ${an}.`, `${C} = 2 × ${an} = ${bu}.`, `Selisih ${C} dan ${A}: ${bu} − ${a} = ${bu - a}.`],
            [`${B} = ${a} − ${d} = ${an}.`, `${C} = 2 × ${an} = ${bu}.`, `${C} − ${A}: ${bu} − ${a} = ${bu - a}.`]]);
      },
      (lang) => {
        const a = R(80, 150), d = R(15, 40), e = R(10, 30), b = a + d, c = b - e, tot = a + b + c;
        return Q(lang,
          `Kebun binatang menjual <b>${a} tiket</b> pada hari Senin. Pada hari Selasa terjual <b>${d} tiket lebih banyak</b> dari hari Senin. Pada hari Rabu terjual <b>${e} tiket lebih sedikit</b> dari hari Selasa. Berapa tiket yang terjual dalam 3 hari itu?`,
          `A zoo sold <b>${a} tickets</b> on Monday. On Tuesday it sold <b>${d} more tickets</b> than on Monday. On Wednesday it sold <b>${e} fewer tickets</b> than on Tuesday. How many tickets were sold in the 3 days?`, tot,
          [[`Selasa = ${a} + ${d} = ${b}.`, `Rabu = ${b} − ${e} = ${c} (dibanding Selasa!).`, `Total = ${a} + ${b} + ${c} = ${tot}.`],
            [`Tuesday = ${a} + ${d} = ${b}.`, `Wednesday = ${b} − ${e} = ${c} (compared with Tuesday!).`, `Total = ${a} + ${b} + ${c} = ${tot}.`]]);
      },
      (lang) => {
        const [A, B] = names(2), a = R(25, 60), d = R(8, 25), e = R(5, 20), b = a + d;
        return Q(lang,
          `${A} punya <b>${a} perangko</b>. Supaya perangkonya sama banyak dengan ${B}, ${A} masih perlu <b>${d} perangko lagi</b>. Lalu ${B} memberikan <b>${e} perangko</b> kepada adiknya. Berapa perangko ${B} sekarang?`,
          `${A} has <b>${a} stamps</b>. To have as many stamps as ${B}, ${A} still needs <b>${d} more</b>. Then ${B} gives <b>${e} stamps</b> to a younger brother. How many stamps does ${B} have now?`, b - e,
          [[`"Perlu ${d} lagi supaya sama" artinya ${B} punya ${d} lebih banyak: ${a} + ${d} = ${b}.`, `Sesudah memberi: ${b} − ${e} = ${b - e}.`],
            [`"Needs ${d} more to be the same" means ${B} has ${d} more: ${a} + ${d} = ${b}.`, `After giving: ${b} − ${e} = ${b - e}.`]]);
      },
    ],
  };

  /* ---------- 3. Model Satuan: kali lipat (Multiplication units) ---------- */
  TYPES.mul = {
    icon: '✖️', id: 'Model Satuan (kali lipat)', en: 'Units: Times as Many',
    rule: ['"3 kali" = batang yang sama digambar 3 kali. Cari nilai 1 satuan dulu.', '"3 times as many" = the same bar drawn 3 times. Find 1 unit first.'],
    example: {
      q: 'Harga 1 pensil <b>Rp 2.000</b>. Harga 1 buku <b>4 kali</b> harga pensil. Ibu membeli <b>2 buku</b> dan <b>3 pensil</b>. Berapa rupiah Ibu harus membayar?',
      en: 'A pencil costs Rp 2,000. A book costs 4 times as much as a pencil. Mum buys 2 books and 3 pencils. How much does she pay?',
      steps: [
        ['📖 Baca · Read', 'Diketahui harga pensil. Harga buku dibandingkan dengan pensil ("4 kali"). Ditanya: total untuk 2 buku + 3 pensil.'],
        ['✏️ Gambar · Draw', '1 satuan = harga 1 pensil. Buku = 4 satuan.',
          bm([{ l: 'Pensil', parts: units(1, '2.000', 1) }, { l: 'Buku', parts: units(4, '2.000', 2), r: '?' }])],
        ['🧮 Hitung · Solve', 'Harga 1 buku = 4 × Rp 2.000 = <b>Rp 8.000</b>.<br>2 buku = 2 × 8.000 = <b>Rp 16.000</b>.<br>3 pensil = 3 × 2.000 = <b>Rp 6.000</b>.<br>Total = 16.000 + 6.000 = <b>Rp 22.000</b>.'],
        ['✅ Periksa · Check', 'Cara lain: 2 buku = 8 satuan, 3 pensil = 3 satuan → 11 satuan × 2.000 = 22.000 ✓'],
      ],
      answer: 22000,
    },
    short: [
      (lang) => {
        const [A, B] = names(2), it = thing(lang), n = R(4, 12), k = R(2, 5);
        return Q(lang, `${A} punya <b>${n}</b> ${it}. ${B} punya <b>${k} kali</b> ${it} ${A}. Berapa ${it} ${B}?`,
          `${A} has <b>${n}</b> ${it}. ${B} has <b>${k} times as many</b> as ${A}. How many ${it} does ${B} have?`, k * n,
          [[`1 satuan = ${n}. ${B} = ${k} satuan.`, `${k} × ${n} = ${k * n}.`], [`1 unit = ${n}. ${B} = ${k} units.`, `${k} × ${n} = ${k * n}.`]],
          { visual: bm([{ l: A, parts: units(1, n, 1) }, { l: B, parts: units(k, n, 2), r: '?' }]) });
      },
      (lang) => {
        const [A, B] = names(2), it = thing(lang), n = R(4, 12), k = R(2, 5);
        return Q(lang, `${A} punya <b>${n}</b> ${it}. ${B} punya <b>${k} kali</b> ${it} ${A}. Berapa ${it} mereka <b>berdua</b>?`,
          `${A} has <b>${n}</b> ${it}. ${B} has <b>${k} times as many</b>. How many ${it} do they have <b>altogether</b>?`, (k + 1) * n,
          [[`${A} 1 satuan + ${B} ${k} satuan = ${k + 1} satuan.`, `${k + 1} × ${n} = ${(k + 1) * n}.`], [`${A} 1 unit + ${B} ${k} units = ${k + 1} units.`, `${k + 1} × ${n} = ${(k + 1) * n}.`]],
          { visual: bm([{ l: A, parts: units(1, n, 1) }, { l: B, parts: units(k, n, 2) }]) });
      },
      (lang) => {
        const [A, B] = names(2), it = thing(lang), n = R(4, 12), k = R(3, 5);
        return Q(lang, `${A} punya <b>${n}</b> ${it}. ${B} punya <b>${k} kali</b> ${it} ${A}. Berapa ${it} ${B} <b>lebih banyak</b> dari ${A}?`,
          `${A} has <b>${n}</b> ${it}. ${B} has <b>${k} times as many</b>. How many <b>more</b> does ${B} have?`, (k - 1) * n,
          [[`Batang ${B} lebih panjang ${k - 1} satuan.`, `${k - 1} × ${n} = ${(k - 1) * n}.`], [`${B}'s bar is ${k - 1} units longer.`, `${k - 1} × ${n} = ${(k - 1) * n}.`]],
          { visual: bm([{ l: A, parts: units(1, n, 1) }, { l: B, parts: [{ u: 1, t: n, c: 2 }, ...units(k - 1, '?', 2).map((p) => ({ ...p, dash: true }))] }]) });
      },
    ],
    long: [
      (lang) => {
        const p = 500 * R(2, 6), k = R(3, 5), bk = k * p, nb = R(2, 3), np = R(2, 4), tot = nb * bk + np * p;
        return Q(lang,
          `Di koperasi sekolah, harga 1 pensil <b>${rp(p, lang)}</b>. Harga 1 buku tulis <b>${k} kali</b> harga pensil. Ibu membeli <b>${nb} buku tulis</b> dan <b>${np} pensil</b>. Berapa rupiah Ibu harus membayar?`,
          `At the school shop a pencil costs <b>${rp(p, lang)}</b>. An exercise book costs <b>${k} times as much</b> as a pencil. Mum buys <b>${nb} books</b> and <b>${np} pencils</b>. How much does she pay (in rupiah)?`, tot,
          [[`1 buku = ${k} × ${nf(p, lang)} = ${nf(bk, lang)}.`, `${nb} buku = ${nb} × ${nf(bk, lang)} = ${nf(nb * bk, lang)}.`, `${np} pensil = ${np} × ${nf(p, lang)} = ${nf(np * p, lang)}.`, `Total = ${nf(nb * bk, lang)} + ${nf(np * p, lang)} = ${rp(tot, lang)}.`],
            [`1 book = ${k} × ${nf(p, lang)} = ${nf(bk, lang)}.`, `${nb} books = ${nb} × ${nf(bk, lang)} = ${nf(nb * bk, lang)}.`, `${np} pencils = ${np} × ${nf(p, lang)} = ${nf(np * p, lang)}.`, `Total = ${nf(nb * bk, lang)} + ${nf(np * p, lang)} = ${rp(tot, lang)}.`]]);
      },
      (lang) => {
        const c = R(4, 9), k = R(2, 4), ck = k * c, legs = 4 * c + 2 * ck;
        return Q(lang,
          `Di peternakan Pak Tono ada <b>${c} sapi</b>. Jumlah ayamnya <b>${k} kali</b> jumlah sapi. Sapi berkaki 4 dan ayam berkaki 2. Berapa jumlah <b>kaki</b> semua hewan itu?`,
          `Mr Tono's farm has <b>${c} cows</b>. There are <b>${k} times as many</b> chickens as cows. A cow has 4 legs and a chicken has 2 legs. How many <b>legs</b> are there altogether?`, legs,
          [[`Ayam = ${k} × ${c} = ${ck} ekor.`, `Kaki sapi = ${c} × 4 = ${4 * c}.`, `Kaki ayam = ${ck} × 2 = ${2 * ck}.`, `Semua kaki = ${4 * c} + ${2 * ck} = ${legs}.`],
            [`Chickens = ${k} × ${c} = ${ck}.`, `Cow legs = ${c} × 4 = ${4 * c}.`, `Chicken legs = ${ck} × 2 = ${2 * ck}.`, `All legs = ${4 * c} + ${2 * ck} = ${legs}.`]]);
      },
      (lang) => {
        const [A] = names(1), p = R(4, 9), w = 2 * p;
        return Q(lang,
          `${A} membaca buku setiap hari. Dari Senin sampai Jumat ia membaca <b>${p} halaman</b> setiap hari. Pada hari Sabtu dan Minggu ia membaca <b>2 kali</b> lebih banyak setiap harinya. Berapa halaman yang dibaca ${A} dalam <b>1 minggu</b>?`,
          `${A} reads every day. From Monday to Friday ${A} reads <b>${p} pages</b> a day. On Saturday and Sunday ${A} reads <b>twice as many</b> pages each day. How many pages does ${A} read in <b>1 week</b>?`, 5 * p + 2 * w,
          [[`Senin–Jumat: 5 × ${p} = ${5 * p}.`, `Sabtu/Minggu: 2 × ${p} = ${w} per hari, 2 hari = ${2 * w}.`, `1 minggu: ${5 * p} + ${2 * w} = ${5 * p + 2 * w}.`],
            [`Mon–Fri: 5 × ${p} = ${5 * p}.`, `Sat/Sun: 2 × ${p} = ${w} a day, 2 days = ${2 * w}.`, `1 week: ${5 * p} + ${2 * w} = ${5 * p + 2 * w}.`]]);
      },
    ],
  };

  /* ---------- 4. Bagi Rata & Sisa ---------- */
  TYPES.div = {
    icon: '➗', id: 'Bagi Rata & Sisa', en: 'Sharing & Remainders',
    rule: ['Baca baik-baik: yang ditanya hasil bagi, sisa, atau harus dibulatkan ke atas?', 'Read carefully: do they want the answer, the remainder, or do we round up?'],
    example: {
      q: 'Ada <b>38 siswa</b> yang ikut darmawisata. Satu mobil hanya muat <b>6 orang</b>. Berapa mobil <b>paling sedikit</b> yang dibutuhkan supaya semua siswa bisa ikut?',
      en: '38 pupils go on a trip. One car carries only 6 people. What is the smallest number of cars needed so everyone can go?',
      steps: [
        ['📖 Baca · Read', 'Kata kunci: "paling sedikit" dan "semua siswa bisa ikut". Tidak boleh ada siswa yang tertinggal!'],
        ['✏️ Gambar · Draw', 'Kelompokkan 6-6: setiap kotak = 1 mobil penuh.',
          bm([{ l: 'Siswa', parts: [...units(6, '6', 1), { u: 0.4, t: '2', c: 4 }], b: '38' }])],
        ['🧮 Hitung · Solve', '38 ÷ 6 = <b>6 sisa 2</b> (karena 6 × 6 = 36, dan 38 − 36 = 2).<br>6 mobil penuh, tapi masih ada <b>2 siswa</b>. Mereka butuh 1 mobil lagi!<br>6 + 1 = <b>7 mobil</b>.'],
        ['✅ Periksa · Check', '7 mobil × 6 = 42 kursi ≥ 38 ✓. Kalau hanya 6 mobil, cuma 36 kursi — kurang! Jawaban: <b>7 mobil</b>.'],
      ],
      answer: 7,
    },
    short: [
      (lang) => {
        const it = thing(lang), k = R(3, 9), m = R(4, 12), n = k * m;
        return Q(lang, `<b>${n}</b> ${it} dibagi sama rata kepada <b>${k} anak</b>. Berapa yang didapat setiap anak?`,
          `<b>${n}</b> ${it} are shared equally among <b>${k} children</b>. How many does each child get?`, m,
          [[`Batang ${n} dipotong jadi ${k} bagian sama.`, `${n} ÷ ${k} = ${m} (karena ${k} × ${m} = ${n}).`], [`Cut the ${n} bar into ${k} equal parts.`, `${n} ÷ ${k} = ${m} (because ${k} × ${m} = ${n}).`]],
          { visual: bm([{ l: '', parts: units(k, '?', 1), b: n }]) });
      },
      (lang) => {
        const it = thing(lang), k = R(3, 9), m = R(3, 10), r = R(1, k - 1), n = k * m + r;
        return Q(lang, `<b>${n}</b> ${it} dibagi sama rata kepada <b>${k} anak</b>. Setiap anak dapat sama banyak sebanyak mungkin. Berapa ${it} yang <b>tersisa</b>?`,
          `<b>${n}</b> ${it} are shared equally among <b>${k} children</b>, as many as possible each. How many are <b>left over</b>?`, r,
          [[`${k} × ${m} = ${k * m} (paling dekat tanpa lebih dari ${n}).`, `Sisa = ${n} − ${k * m} = ${r}.`], [`${k} × ${m} = ${k * m} (closest without going over ${n}).`, `Left over = ${n} − ${k * m} = ${r}.`]]);
      },
      (lang) => {
        const it = thing(lang), k = R(4, 9), m = R(4, 10), n = k * m;
        return Q(lang, `<b>${n}</b> ${it} dimasukkan ke dalam kantong. Setiap kantong berisi <b>${k}</b>. Berapa kantong yang dibutuhkan?`,
          `<b>${n}</b> ${it} are put into bags of <b>${k}</b>. How many bags are needed?`, m,
          [[`Berapa kali ${k} masuk ke ${n}?`, `${n} ÷ ${k} = ${m}.`], [`How many ${k}s make ${n}?`, `${n} ÷ ${k} = ${m}.`]]);
      },
    ],
    long: [
      (lang) => {
        const c = R(4, 7), q = R(4, 9), r = R(1, c - 1), s = c * q + r;
        return Q(lang,
          `Sebanyak <b>${s} siswa</b> kelas 3 akan pergi ke museum. Sekolah menyewa mobil, dan setiap mobil hanya boleh membawa <b>${c} siswa</b>. Berapa mobil <b>paling sedikit</b> yang harus disewa supaya <b>semua</b> siswa bisa ikut?`,
          `<b>${s} pupils</b> in grade 3 are going to the museum. The school hires cars, and each car may carry only <b>${c} pupils</b>. What is the <b>smallest</b> number of cars needed so that <b>all</b> the pupils can go?`, q + 1,
          [[`${s} ÷ ${c} = ${q} sisa ${r} (${c} × ${q} = ${c * q}).`, `${q} mobil penuh, tapi ${r} siswa belum dapat tempat.`, `Butuh 1 mobil lagi: ${q} + 1 = ${q + 1}.`],
            [`${s} ÷ ${c} = ${q} remainder ${r} (${c} × ${q} = ${c * q}).`, `${q} full cars, but ${r} pupils still need a seat.`, `One more car: ${q} + 1 = ${q + 1}.`]]);
      },
      (lang) => {
        let b, d, k;
        do { b = R(3, 6); d = pick([6, 10, 12]); k = R(4, 9); } while ((b * d) % k === 0);
        const n = b * d, each = Math.floor(n / k), r = n % k;
        return Q(lang,
          `Ibu membeli <b>${b} kotak donat</b>. Setiap kotak berisi <b>${d} donat</b>. Donat dibagikan sama rata kepada <b>${k} anak</b>, setiap anak dapat sebanyak mungkin. Donat yang tersisa dimakan Ayah. Berapa donat yang dimakan Ayah?`,
          `Mum buys <b>${b} boxes of doughnuts</b> with <b>${d} doughnuts</b> in each box. The doughnuts are shared equally among <b>${k} children</b>, as many as possible each. Dad eats the ones left over. How many doughnuts does Dad eat?`, r,
          [[`Semua donat: ${b} × ${d} = ${n}.`, `${n} ÷ ${k} = ${each} sisa ${r} (${k} × ${each} = ${k * each}).`, `Ayah makan sisanya: ${r} donat.`],
            [`All doughnuts: ${b} × ${d} = ${n}.`, `${n} ÷ ${k} = ${each} remainder ${r} (${k} × ${each} = ${k * each}).`, `Dad eats the remainder: ${r}.`]]);
      },
      (lang) => {
        const p = R(6, 15), q = R(4, 9), r = R(1, p - 1), L = p * q + r;
        return Q(lang,
          `Kakak punya pita sepanjang <b>${L} cm</b>. Ia memotong pita itu menjadi potongan-potongan sepanjang <b>${p} cm</b> untuk membuat pita rambut. Ia membuat potongan sebanyak mungkin. Berapa cm pita yang <b>tersisa</b>?`,
          `My sister has a ribbon <b>${L} cm</b> long. She cuts it into pieces <b>${p} cm</b> long to make hair bows, as many pieces as possible. How many cm of ribbon are <b>left over</b>?`, r,
          [[`${L} ÷ ${p} = ${q} sisa ${r} (${p} × ${q} = ${p * q}).`, `Ada ${q} potongan, sisa pita: ${L} − ${p * q} = ${r} cm.`],
            [`${L} ÷ ${p} = ${q} remainder ${r} (${p} × ${q} = ${p * q}).`, `${q} pieces, ribbon left: ${L} − ${p * q} = ${r} cm.`]]);
      },
    ],
  };

  /* ---------- 5. Jumlah & Selisih (Sum & Difference) ---------- */
  TYPES.sd = {
    icon: '🔀', id: 'Jumlah & Selisih', en: 'Sum & Difference',
    rule: ['Potong dulu "kelebihannya", sisanya dibagi 2 → batang yang kecil.', 'Take away the extra bit first, then halve what is left → the smaller bar.'],
    example: {
      q: 'Budi dan Andi punya <b>56 kelereng</b> bersama-sama. Budi punya <b>12 kelereng lebih banyak</b> dari Andi. Berapa kelereng Andi?',
      en: 'Budi and Andi have 56 marbles altogether. Budi has 12 more than Andi. How many marbles does Andi have?',
      steps: [
        ['📖 Baca · Read', 'Kita tahu <b>jumlah</b> (56) dan <b>selisih</b> (12). Ditanya: Andi (yang lebih sedikit).'],
        ['✏️ Gambar · Draw', 'Batang Budi = batang Andi + 12. Kurung kurawal untuk keduanya = 56.',
          bm([{ l: 'Budi', parts: [{ u: 22, t: '', c: 1 }, { u: 12, t: '12', c: 1, dash: true }] }, { l: 'Andi', parts: [{ u: 22, t: '?', c: 2 }], r: '} 56' }])],
        ['🧮 Hitung · Solve', 'Buang dulu kelebihannya: 56 − 12 = <b>44</b>. Sekarang dua batang sama panjang.<br>Satu batang: 44 ÷ 2 = <b>22</b>. Jadi Andi punya <b>22</b>.'],
        ['✅ Periksa · Check', 'Budi = 22 + 12 = 34. 34 + 22 = 56 ✓ dan 34 − 22 = 12 ✓. Jawaban: <b>22 kelereng</b>.'],
      ],
      answer: 22,
    },
    short: [
      (lang) => {
        const [A, B] = names(2), u = R(10, 40), D = R(4, 20), S = 2 * u + D;
        return Q(lang, `${A} dan ${B} punya <b>${S}</b> ${thing(lang)} bersama. ${A} punya <b>${D} lebih banyak</b> dari ${B}. Berapa punya ${B}?`,
          `${A} and ${B} have <b>${S}</b> ${thing(lang)} altogether. ${A} has <b>${D} more</b> than ${B}. How many does ${B} have?`, u,
          [[`${S} − ${D} = ${S - D} (dua batang jadi sama).`, `${S - D} ÷ 2 = ${u}.`], [`${S} − ${D} = ${S - D} (now both bars are equal).`, `${S - D} ÷ 2 = ${u}.`]],
          { visual: bm([{ l: A, parts: [{ u, t: '', c: 1 }, { u: D, t: D, c: 1, dash: true }] }, { l: B, parts: [{ u, t: '?', c: 2 }], r: `} ${S}` }]) });
      },
      (lang) => {
        const [A, B] = names(2), u = R(10, 40), D = R(4, 20), S = 2 * u + D;
        return Q(lang, `${A} dan ${B} punya <b>${S}</b> ${thing(lang)} bersama. ${A} punya <b>${D} lebih banyak</b> dari ${B}. Berapa punya ${A}?`,
          `${A} and ${B} have <b>${S}</b> ${thing(lang)} altogether. ${A} has <b>${D} more</b> than ${B}. How many does ${A} have?`, u + D,
          [[`Batang kecil: (${S} − ${D}) ÷ 2 = ${u}.`, `${A} = ${u} + ${D} = ${u + D}.`], [`Small bar: (${S} − ${D}) ÷ 2 = ${u}.`, `${A} = ${u} + ${D} = ${u + D}.`]],
          { visual: bm([{ l: A, parts: [{ u, t: '', c: 1 }, { u: D, t: D, c: 1, dash: true }], r: '?' }, { l: B, parts: [{ u, t: '', c: 2 }], r: `} ${S}` }]) });
      },
    ],
    long: [
      (lang) => {
        const [A, B] = names(2), u = R(15, 45), D = R(6, 24), S = 2 * u + D;
        return Q(lang,
          `${A} dan ${B} mengumpulkan kerang di pantai. Bersama-sama mereka mendapat <b>${S} kerang</b>. ${A} mendapat <b>${D} kerang lebih banyak</b> dari ${B}. Berapa kerang yang didapat ${B}?`,
          `${A} and ${B} collected shells at the beach. Together they found <b>${S} shells</b>. ${A} found <b>${D} more shells</b> than ${B}. How many shells did ${B} find?`, u,
          [[`Jumlah ${S}, selisih ${D}. Buang kelebihan: ${S} − ${D} = ${S - D}.`, `Bagi 2: ${S - D} ÷ 2 = ${u} → ${B}.`, `Periksa: ${A} = ${u + D}; ${u + D} + ${u} = ${S} ✓`],
            [`Sum ${S}, difference ${D}. Remove the extra: ${S} − ${D} = ${S - D}.`, `Halve it: ${S - D} ÷ 2 = ${u} → ${B}.`, `Check: ${A} = ${u + D}; ${u + D} + ${u} = ${S} ✓`]]);
      },
      (lang) => {
        const u = R(20, 60), D = R(6, 30), S = 2 * u + D;
        return Q(lang,
          `Seutas tali sepanjang <b>${S} cm</b> dipotong menjadi 2 bagian. Potongan yang panjang <b>${D} cm lebih panjang</b> dari potongan yang pendek. Berapa cm panjang potongan yang <b>panjang</b>?`,
          `A rope <b>${S} cm</b> long is cut into 2 pieces. The long piece is <b>${D} cm longer</b> than the short piece. How long is the <b>long</b> piece?`, u + D,
          [[`Potongan pendek: (${S} − ${D}) ÷ 2 = ${S - D} ÷ 2 = ${u} cm.`, `Potongan panjang: ${u} + ${D} = ${u + D} cm.`, `Cara cepat: (${S} + ${D}) ÷ 2 = ${u + D} ✓`],
            [`Short piece: (${S} − ${D}) ÷ 2 = ${S - D} ÷ 2 = ${u} cm.`, `Long piece: ${u} + ${D} = ${u + D} cm.`, `Shortcut: (${S} + ${D}) ÷ 2 = ${u + D} ✓`]]);
      },
      (lang) => {
        const m = R(2, 6), u = R(24, 32), A0 = u + 2 * m, S = A0 + u;
        return Q(lang,
          `Kelas 3A dan kelas 3B punya <b>${S} siswa</b> bersama-sama. Jika <b>${m} siswa</b> pindah dari kelas 3A ke kelas 3B, maka jumlah siswa kedua kelas menjadi <b>sama banyak</b>. Berapa siswa kelas 3A <b>mula-mula</b>?`,
          `Classes 3A and 3B have <b>${S} pupils</b> altogether. If <b>${m} pupils</b> move from 3A to 3B, both classes will have the <b>same number</b> of pupils. How many pupils were in 3A <b>at first</b>?`, A0,
          [[`Jumlah siswa tidak berubah saat pindah: tetap ${S}.`, `Sesudah pindah sama banyak: ${S} ÷ 2 = ${S / 2} per kelas.`, `3A mula-mula = ${S / 2} + ${m} = ${A0}.`, `(Hati-hati: selisih mula-mula = 2 × ${m} = ${2 * m}, bukan ${m}!)`],
            [`The total stays the same: ${S}.`, `Afterwards they are equal: ${S} ÷ 2 = ${S / 2} each.`, `3A at first = ${S / 2} + ${m} = ${A0}.`, `(Careful: the first difference is 2 × ${m} = ${2 * m}, not ${m}!)`]]);
      },
    ],
  };

  /* ---------- 6. Jumlah & Kelipatan (Sum & Multiple) ---------- */
  TYPES.sm = {
    icon: '🧱', id: 'Jumlah & Kelipatan', en: 'Sum & Multiple',
    rule: ['Hitung semua satuan, lalu jumlah ÷ banyak satuan = 1 satuan.', 'Count all the units, then total ÷ number of units = 1 unit.'],
    example: {
      q: 'Jumlah umur Ayah dan Raka adalah <b>48 tahun</b>. Umur Ayah <b>5 kali</b> umur Raka. Berapa umur Ayah?',
      en: 'Dad and Raka are 48 years old altogether. Dad is 5 times as old as Raka. How old is Dad?',
      steps: [
        ['📖 Baca · Read', 'Diketahui jumlah (48) dan "5 kali". Yang kecil (Raka) = 1 satuan, Ayah = 5 satuan.'],
        ['✏️ Gambar · Draw', 'Raka 1 kotak, Ayah 5 kotak yang sama besar. Semua kotak = 48.',
          bm([{ l: 'Raka', parts: units(1, '?', 2) }, { l: 'Ayah', parts: units(5, '', 1), r: '} 48' }])],
        ['🧮 Hitung · Solve', 'Banyak satuan: 1 + 5 = <b>6 satuan</b>.<br>1 satuan = 48 ÷ 6 = <b>8</b> → umur Raka 8 tahun.<br>Ayah = 5 × 8 = <b>40 tahun</b>.'],
        ['✅ Periksa · Check', '40 + 8 = 48 ✓ dan 40 = 5 × 8 ✓. Jawaban: <b>40 tahun</b>.'],
      ],
      answer: 40,
    },
    short: [
      (lang) => {
        const [A, B] = names(2), k = R(2, 5), u = R(4, 12), S = (k + 1) * u;
        return Q(lang, `${A} dan ${B} punya <b>${S}</b> ${thing(lang)}. ${A} punya <b>${k} kali</b> punya ${B}. Berapa punya ${B}?`,
          `${A} and ${B} have <b>${S}</b> ${thing(lang)}. ${A} has <b>${k} times as many</b> as ${B}. How many does ${B} have?`, u,
          [[`Satuan: ${k} + 1 = ${k + 1}.`, `1 satuan = ${S} ÷ ${k + 1} = ${u}.`], [`Units: ${k} + 1 = ${k + 1}.`, `1 unit = ${S} ÷ ${k + 1} = ${u}.`]],
          { visual: bm([{ l: A, parts: units(k, '', 1) }, { l: B, parts: units(1, '?', 2), r: `} ${S}` }]) });
      },
      (lang) => {
        const [A, B] = names(2), k = R(2, 5), u = R(4, 12), S = (k + 1) * u;
        return Q(lang, `${A} dan ${B} punya <b>${S}</b> ${thing(lang)}. ${A} punya <b>${k} kali</b> punya ${B}. Berapa punya ${A}?`,
          `${A} and ${B} have <b>${S}</b> ${thing(lang)}. ${A} has <b>${k} times as many</b> as ${B}. How many does ${A} have?`, k * u,
          [[`1 satuan = ${S} ÷ ${k + 1} = ${u}.`, `${A} = ${k} × ${u} = ${k * u}.`], [`1 unit = ${S} ÷ ${k + 1} = ${u}.`, `${A} = ${k} × ${u} = ${k * u}.`]],
          { visual: bm([{ l: A, parts: units(k, '', 1), r: '?' }, { l: B, parts: units(1, '', 2), r: `} ${S}` }]) });
      },
      (lang) => {
        const [A, B] = names(2), k = R(2, 5), u = R(4, 12), D = (k - 1) * u;
        return Q(lang, `${A} punya <b>${k} kali</b> ${thing(lang)} ${B}. ${A} punya <b>${D} lebih banyak</b> dari ${B}. Berapa punya ${B}?`,
          `${A} has <b>${k} times as many</b> ${thing(lang)} as ${B}. ${A} has <b>${D} more</b> than ${B}. How many does ${B} have?`, u,
          [[`Selisih = ${k} − 1 = ${k - 1} satuan = ${D}.`, `1 satuan = ${D} ÷ ${k - 1} = ${u}.`], [`Difference = ${k} − 1 = ${k - 1} units = ${D}.`, `1 unit = ${D} ÷ ${k - 1} = ${u}.`]],
          { visual: bm([{ l: A, parts: [{ u: 1, t: '', c: 1 }, ...units(k - 1, '', 1).map((p) => ({ ...p, dash: true }))], r: D }, { l: B, parts: units(1, '?', 2) }]) });
      },
    ],
    long: [
      (lang) => {
        const [A] = names(1), k = R(3, 5), u = R(6, 10), S = (k + 1) * u;
        return Q(lang,
          `Jumlah umur Ayah dan ${A} sekarang <b>${S} tahun</b>. Umur Ayah <b>${k} kali</b> umur ${A}. Berapa tahun umur Ayah?`,
          `Dad and ${A} are <b>${S} years old</b> altogether. Dad is <b>${k} times as old</b> as ${A}. How old is Dad?`, k * u,
          [[`${A} = 1 satuan, Ayah = ${k} satuan → ${k + 1} satuan.`, `1 satuan = ${S} ÷ ${k + 1} = ${u} tahun (umur ${A}).`, `Ayah = ${k} × ${u} = ${k * u} tahun.`],
            [`${A} = 1 unit, Dad = ${k} units → ${k + 1} units.`, `1 unit = ${S} ÷ ${k + 1} = ${u} years (${A}'s age).`, `Dad = ${k} × ${u} = ${k * u} years.`]]);
      },
      (lang) => {
        const k = R(2, 4), u = R(8, 15), S = (k + 1) * u;
        return Q(lang,
          `Di dalam keranjang ada <b>${S} buah</b>, yaitu apel dan jeruk. Banyak jeruk <b>${k} kali</b> banyak apel. Ibu mengambil <b>5 jeruk</b> untuk dibuat jus. Berapa jeruk yang <b>masih ada</b> di keranjang?`,
          `A basket holds <b>${S} pieces of fruit</b>: apples and oranges. There are <b>${k} times as many</b> oranges as apples. Mum takes <b>5 oranges</b> to make juice. How many oranges are <b>still</b> in the basket?`, k * u - 5,
          [[`Apel 1 satuan, jeruk ${k} satuan → ${k + 1} satuan = ${S}.`, `1 satuan = ${S} ÷ ${k + 1} = ${u} apel.`, `Jeruk = ${k} × ${u} = ${k * u}.`, `Sesudah diambil 5: ${k * u} − 5 = ${k * u - 5}.`],
            [`Apples 1 unit, oranges ${k} units → ${k + 1} units = ${S}.`, `1 unit = ${S} ÷ ${k + 1} = ${u} apples.`, `Oranges = ${k} × ${u} = ${k * u}.`, `After taking 5: ${k * u} − 5 = ${k * u - 5}.`]]);
      },
      (lang) => {
        const k = R(2, 4), u = 1000 * R(2, 9), D = (k - 1) * u;
        return Q(lang,
          `Uang tabungan Kakak <b>${k} kali</b> uang tabungan Adik. Uang Kakak <b>${rp(D, lang)} lebih banyak</b> dari uang Adik. Berapa rupiah uang tabungan Adik?`,
          `My big sister has saved <b>${k} times as much</b> money as my little brother. She has <b>${rp(D, lang)} more</b> than him. How much has my little brother saved (in rupiah)?`, u,
          [[`Adik 1 satuan, Kakak ${k} satuan. Selisih = ${k - 1} satuan.`, `${k - 1} satuan = ${nf(D, lang)}.`, `1 satuan = ${nf(D, lang)} ÷ ${k - 1} = ${rp(u, lang)}.`],
            [`Brother 1 unit, sister ${k} units. Difference = ${k - 1} units.`, `${k - 1} units = ${nf(D, lang)}.`, `1 unit = ${nf(D, lang)} ÷ ${k - 1} = ${rp(u, lang)}.`]]);
      },
    ],
  };

  /* ---------- 7. Sebelum & Sesudah (Before & After) ---------- */
  TYPES.ba = {
    icon: '🔄', id: 'Sebelum & Sesudah', en: 'Before & After',
    rule: ['Saat benda dipindah antar orang, jumlah semuanya TIDAK berubah.', 'When things move from one person to another, the total does NOT change.'],
    example: {
      q: 'Kotak A berisi <b>26 bola</b> dan kotak B berisi <b>10 bola</b>. Beberapa bola dipindahkan dari kotak A ke kotak B. Sekarang isi kotak B <b>2 kali</b> isi kotak A. Berapa bola yang dipindahkan?',
      en: 'Box A has 26 balls and box B has 10. Some balls are moved from A to B. Now B has twice as many as A. How many balls were moved?',
      steps: [
        ['📖 Baca · Read', 'Ada keadaan <b>sebelum</b> dan <b>sesudah</b>. Bola hanya pindah kotak, jadi jumlah semuanya tetap: 26 + 10 = <b>36</b>.'],
        ['✏️ Gambar · Draw', 'Gambar keadaan SESUDAH: A = 1 satuan, B = 2 satuan.',
          bm([{ l: 'A', parts: units(1, '?', 1) }, { l: 'B', parts: units(2, '', 2), r: '} 36' }])],
        ['🧮 Hitung · Solve', '3 satuan = 36 → 1 satuan = 36 ÷ 3 = <b>12</b>.<br>Sesudah: A = 12, B = 24.<br>A tadinya 26, sekarang 12 → yang dipindah = 26 − 12 = <b>14</b>.'],
        ['✅ Periksa · Check', 'B: 10 + 14 = 24 ✓ dan 24 = 2 × 12 ✓. Jawaban: <b>14 bola</b>.'],
      ],
      answer: 14,
    },
    short: [
      (lang) => {
        const [A, B] = names(2), it = thing(lang), a = R(30, 80), b = R(15, 50), g = R(5, 20);
        return Q(lang, `${A} punya <b>${a}</b> ${it}, ${B} punya <b>${b}</b>. ${A} memberi <b>${g}</b> ${it} kepada ${B}. Berapa ${it} ${B} sekarang?`,
          `${A} has <b>${a}</b> ${it} and ${B} has <b>${b}</b>. ${A} gives <b>${g}</b> to ${B}. How many does ${B} have now?`, b + g,
          [[`${B} menerima ${g}: ${b} + ${g} = ${b + g}.`, `(${A} sekarang ${a - g}, jumlahnya tetap ${a + b}.)`], [`${B} receives ${g}: ${b} + ${g} = ${b + g}.`, `(${A} now has ${a - g}; the total is still ${a + b}.)`]]);
      },
      (lang) => {
        const [A, B] = names(2), it = thing(lang), x = R(20, 50), g = R(3, 12);
        return Q(lang, `${A} dan ${B} masing-masing punya <b>${x}</b> ${it}. ${A} memberi <b>${g}</b> ${it} kepada ${B}. Sekarang ${B} punya berapa <b>lebih banyak</b> dari ${A}?`,
          `${A} and ${B} each have <b>${x}</b> ${it}. ${A} gives <b>${g}</b> to ${B}. Now how many <b>more</b> does ${B} have than ${A}?`, 2 * g,
          [[`${A} = ${x} − ${g} = ${x - g}, ${B} = ${x} + ${g} = ${x + g}.`, `Selisih = ${x + g} − ${x - g} = ${2 * g} (dua kali ${g}!).`], [`${A} = ${x} − ${g} = ${x - g}, ${B} = ${x} + ${g} = ${x + g}.`, `Difference = ${x + g} − ${x - g} = ${2 * g} (twice ${g}!).`]],
          { visual: bm([{ l: A, parts: [{ u: x - g, t: x - g, c: 1 }] }, { l: B, parts: [{ u: x - g, t: '', c: 2 }, { u: 2 * g, t: '?', c: 2, dash: true }] }]) });
      },
    ],
    long: [
      (lang) => {
        const [A, B] = names(2), b = R(20, 50), h = R(4, 15), a = b + 2 * h;
        return Q(lang,
          `${A} punya <b>${a} kelereng</b> dan ${B} punya <b>${b} kelereng</b>. ${A} ingin memberikan sebagian kelerengnya kepada ${B} supaya kelereng mereka menjadi <b>sama banyak</b>. Berapa kelereng yang harus diberikan ${A}?`,
          `${A} has <b>${a} marbles</b> and ${B} has <b>${b} marbles</b>. ${A} wants to give some marbles to ${B} so that they have the <b>same number</b>. How many marbles must ${A} give?`, h,
          [[`Jumlah tetap: ${a} + ${b} = ${a + b}.`, `Sama banyak: ${a + b} ÷ 2 = ${(a + b) / 2} masing-masing.`, `${A} memberi: ${a} − ${(a + b) / 2} = ${h}.`, `(Bukan ${a - b}! Selisih ${a - b} dibagi 2.)`],
            [`The total stays: ${a} + ${b} = ${a + b}.`, `Equal shares: ${a + b} ÷ 2 = ${(a + b) / 2} each.`, `${A} gives: ${a} − ${(a + b) / 2} = ${h}.`, `(Not ${a - b}! Half of the difference ${a - b}.)`]]);
      },
      (lang) => {
        const u = R(8, 15), a = R(u + 2, 2 * u - 1), b = 3 * u - a, T0 = a + b;
        return Q(lang,
          `Rak atas berisi <b>${a} buku</b> dan rak bawah berisi <b>${b} buku</b>. Pak guru memindahkan beberapa buku dari rak atas ke rak bawah. Sekarang buku di rak bawah <b>2 kali</b> buku di rak atas. Berapa buku yang dipindahkan?`,
          `The top shelf has <b>${a} books</b> and the bottom shelf has <b>${b} books</b>. The teacher moves some books from the top shelf to the bottom shelf. Now the bottom shelf has <b>twice as many</b> books as the top shelf. How many books were moved?`, a - u,
          [[`Jumlah tetap: ${a} + ${b} = ${T0}.`, `Sesudah: atas 1 satuan, bawah 2 satuan → 3 satuan = ${T0}.`, `1 satuan = ${T0} ÷ 3 = ${u} → rak atas sekarang ${u}.`, `Dipindah = ${a} − ${u} = ${a - u}.`, `Periksa: ${b} + ${a - u} = ${2 * u} = 2 × ${u} ✓`],
            [`The total stays: ${a} + ${b} = ${T0}.`, `After: top 1 unit, bottom 2 units → 3 units = ${T0}.`, `1 unit = ${T0} ÷ 3 = ${u} → top shelf now has ${u}.`, `Moved = ${a} − ${u} = ${a - u}.`, `Check: ${b} + ${a - u} = ${2 * u} = 2 × ${u} ✓`]]);
      },
      (lang) => {
        const [A, B] = names(2), x = R(30, 60), g = R(4, 12);
        return Q(lang,
          `${A} dan ${B} masing-masing membawa <b>${x} permen</b> ke sekolah. Di jalan, ${A} memberikan <b>${g} permen</b> kepada ${B}. Sekarang berapa permen ${B} <b>lebih banyak</b> dari ${A}?`,
          `${A} and ${B} each bring <b>${x} sweets</b> to school. On the way, ${A} gives <b>${g} sweets</b> to ${B}. Now how many <b>more</b> sweets does ${B} have than ${A}?`, 2 * g,
          [[`${A}: ${x} − ${g} = ${x - g}.`, `${B}: ${x} + ${g} = ${x + g}.`, `Selisih: ${x + g} − ${x - g} = ${2 * g}. Satu kehilangan ${g}, satu mendapat ${g} → selisih 2 × ${g}.`],
            [`${A}: ${x} − ${g} = ${x - g}.`, `${B}: ${x} + ${g} = ${x + g}.`, `Difference: ${x + g} − ${x - g} = ${2 * g}. One loses ${g}, one gains ${g} → difference 2 × ${g}.`]]);
      },
    ],
  };

  /* ---------- 8. Uang Bertahap (Multi-step money) ---------- */
  TYPES.money = {
    icon: '💰', id: 'Uang Bertahap', en: 'Multi-step Money',
    rule: ['Tulis setiap belanjaan dalam satu baris, jumlahkan, baru hitung kembalian.', 'Write each item on its own line, add them up, then work out the change.'],
    example: {
      q: 'Ibu membawa uang <b>Rp 100.000</b> ke pasar. Ibu membeli <b>3 kg beras</b> seharga <b>Rp 13.000</b> per kg dan <b>4 ikat sayur</b> seharga <b>Rp 3.500</b> per ikat. Berapa uang kembalian Ibu?',
      en: 'Mum takes Rp 100,000 to the market. She buys 3 kg of rice at Rp 13,000 per kg and 4 bunches of vegetables at Rp 3,500 each. How much change does she get?',
      steps: [
        ['📖 Baca · Read', 'Ada 2 macam belanjaan dengan banyak dan harga. Ditanya: <b>kembalian</b> = uang dibawa − total belanja.'],
        ['✏️ Gambar · Draw', 'Batang Rp 100.000 = beras + sayur + kembalian.',
          bm([{ l: 'Uang', parts: [{ u: 39, t: 'beras', c: 1 }, { u: 14, t: 'sayur', c: 2 }, { u: 47, t: '?', c: 3 }], b: '100.000' }])],
        ['🧮 Hitung · Solve', 'Beras: 3 × 13.000 = <b>39.000</b>.<br>Sayur: 4 × 3.500 = <b>14.000</b> (3.500 + 3.500 = 7.000, × 2 = 14.000).<br>Total: 39.000 + 14.000 = <b>53.000</b>.<br>Kembalian: 100.000 − 53.000 = <b>Rp 47.000</b>.'],
        ['✅ Periksa · Check', '53.000 + 47.000 = 100.000 ✓. Jawaban: <b>Rp 47.000</b>.'],
      ],
      answer: 47000,
    },
    short: [
      (lang) => {
        const n = R(3, 8), p = 500 * R(2, 10);
        return Q(lang, `Harga 1 buah es krim <b>${rp(p, lang)}</b>. Berapa harga <b>${n}</b> es krim?`,
          `One ice cream costs <b>${rp(p, lang)}</b>. How much do <b>${n}</b> ice creams cost?`, n * p,
          [[`${n} × ${nf(p, lang)} = ${rp(n * p, lang)}.`], [`${n} × ${nf(p, lang)} = ${rp(n * p, lang)}.`]],
          { visual: bm([{ l: '', parts: units(n, nf(p, lang), 2), b: '?' }]) });
      },
      (lang) => {
        const pay = pick([20000, 50000]), c = 500 * R(6, pay / 500 - 4);
        return Q(lang, `Andi membeli mainan seharga <b>${rp(c, lang)}</b> dan membayar dengan uang <b>${rp(pay, lang)}</b>. Berapa kembaliannya?`,
          `Andi buys a toy for <b>${rp(c, lang)}</b> and pays with <b>${rp(pay, lang)}</b>. How much change does he get?`, pay - c,
          [[`Kembalian = ${nf(pay, lang)} − ${nf(c, lang)} = ${rp(pay - c, lang)}.`], [`Change = ${nf(pay, lang)} − ${nf(c, lang)} = ${rp(pay - c, lang)}.`]],
          { visual: bm([{ l: '', parts: [{ u: c, t: nf(c, lang), c: 1 }, { u: pay - c, t: '?', c: 3 }], b: nf(pay, lang) }]) });
      },
    ],
    long: [
      (lang) => {
        const k = R(2, 4), p1 = 1000 * R(11, 15), s = R(2, 4), p2 = 500 * R(4, 10), tot = k * p1 + s * p2;
        return Q(lang,
          `Ibu membawa uang <b>Rp 100.000</b> ke pasar. Ibu membeli <b>${k} kg beras</b> seharga <b>${rp(p1, lang)}</b> per kg dan <b>${s} ikat sayur</b> seharga <b>${rp(p2, lang)}</b> per ikat. Berapa rupiah uang kembalian Ibu?`,
          `Mum takes <b>Rp 100,000</b> to the market. She buys <b>${k} kg of rice</b> at <b>${rp(p1, lang)}</b> per kg and <b>${s} bunches of vegetables</b> at <b>${rp(p2, lang)}</b> each. How much change does she get?`, 100000 - tot,
          [[`Beras: ${k} × ${nf(p1, lang)} = ${nf(k * p1, lang)}.`, `Sayur: ${s} × ${nf(p2, lang)} = ${nf(s * p2, lang)}.`, `Total: ${nf(k * p1, lang)} + ${nf(s * p2, lang)} = ${nf(tot, lang)}.`, `Kembalian: 100.000 − ${nf(tot, lang)} = ${rp(100000 - tot, lang)}.`],
            [`Rice: ${k} × ${nf(p1, lang)} = ${nf(k * p1, lang)}.`, `Vegetables: ${s} × ${nf(p2, lang)} = ${nf(s * p2, lang)}.`, `Total: ${nf(k * p1, lang)} + ${nf(s * p2, lang)} = ${nf(tot, lang)}.`, `Change: 100,000 − ${nf(tot, lang)} = ${rp(100000 - tot, lang)}.`]]);
      },
      (lang) => {
        const [A] = names(1), a = 1000 * R(2, 5), d = R(5, 12), b = 1000 * R(5, 20), M = b + a * d;
        return Q(lang,
          `${A} ingin membeli sepeda mainan seharga <b>${rp(M, lang)}</b>. Sekarang ${A} sudah punya <b>${rp(b, lang)}</b>. Setiap hari ${A} menabung <b>${rp(a, lang)}</b>. Berapa <b>hari lagi</b> ${A} bisa membeli sepeda mainan itu?`,
          `${A} wants to buy a toy bike that costs <b>${rp(M, lang)}</b>. ${A} already has <b>${rp(b, lang)}</b> and saves <b>${rp(a, lang)}</b> every day. In how many <b>more days</b> can ${A} buy the bike?`, d,
          [[`Uang yang masih kurang: ${nf(M, lang)} − ${nf(b, lang)} = ${nf(M - b, lang)}.`, `Setiap hari bertambah ${nf(a, lang)}: ${nf(M - b, lang)} ÷ ${nf(a, lang)} = ${d} hari.`],
            [`Money still needed: ${nf(M, lang)} − ${nf(b, lang)} = ${nf(M - b, lang)}.`, `${nf(a, lang)} more each day: ${nf(M - b, lang)} ÷ ${nf(a, lang)} = ${d} days.`]]);
      },
      (lang) => {
        const g = R(2, 5), j = 500 * R(6, 12), need = 3 * g;
        return Q(lang,
          `Toko sedang promo: <b>"Beli 2 botol jus, gratis 1 botol!"</b> Harga 1 botol jus <b>${rp(j, lang)}</b>. Ibu membutuhkan <b>${need} botol</b> jus untuk pesta. Berapa rupiah yang harus Ibu bayar?`,
          `A shop has a deal: <b>"Buy 2 bottles of juice, get 1 free!"</b> One bottle costs <b>${rp(j, lang)}</b>. Mum needs <b>${need} bottles</b> for a party. How much must she pay?`, 2 * g * j,
          [[`Setiap 3 botol, hanya bayar 2.`, `${need} botol = ${g} kelompok isi 3.`, `Botol yang dibayar: ${g} × 2 = ${2 * g}.`, `Bayar: ${2 * g} × ${nf(j, lang)} = ${rp(2 * g * j, lang)}.`],
            [`For every 3 bottles you pay for only 2.`, `${need} bottles = ${g} groups of 3.`, `Bottles paid for: ${g} × 2 = ${2 * g}.`, `Pay: ${2 * g} × ${nf(j, lang)} = ${rp(2 * g * j, lang)}.`]]);
      },
    ],
  };

  /* ---------- 9. Bekerja Mundur (Working backwards) ---------- */
  TYPES.back = {
    icon: '⏪', id: 'Bekerja Mundur', en: 'Working Backwards',
    rule: ['Mulai dari akhir. Balik setiap langkah: + jadi −, × jadi ÷, "setengah" jadi × 2.', 'Start from the end. Undo each step: + becomes −, × becomes ÷, "half" becomes × 2.'],
    example: {
      q: 'Rina punya beberapa stiker. Ia memberikan <b>setengah</b> stikernya kepada adiknya. Lalu Rina mendapat <b>8 stiker</b> dari temannya. Sekarang Rina punya <b>23 stiker</b>. Berapa stiker Rina <b>mula-mula</b>?',
      en: 'Rina had some stickers. She gave half to her sister. Then a friend gave her 8 stickers. Now she has 23. How many did she have at first?',
      steps: [
        ['📖 Baca · Read', 'Kita tahu akhirnya (23), tapi tidak tahu awalnya. Tulis urutan kejadian: <b>awal → ÷ 2 → + 8 → 23</b>.'],
        ['✏️ Gambar · Draw', 'Jalan mundur dari kanan ke kiri, dan balik setiap langkah:<div class="machine"><span>?</span>→ ÷2 →<span>?</span>→ +8 →<span>23</span></div>'],
        ['🧮 Hitung · Solve', 'Balik "+ 8": 23 − 8 = <b>15</b> (stiker sesudah memberi ke adik).<br>Balik "setengah": 15 × 2 = <b>30</b>.<br>Jadi mula-mula Rina punya <b>30 stiker</b>.'],
        ['✅ Periksa · Check', 'Maju lagi: 30 ÷ 2 = 15, 15 + 8 = 23 ✓. Jawaban: <b>30 stiker</b>.'],
      ],
      answer: 30,
    },
    short: [
      (lang) => {
        const x = R(3, 12), k = R(2, 5), c = R(2, 15), out = x * k + c;
        return Q(lang, `Aku memikirkan sebuah bilangan. Aku kalikan <b>${k}</b>, lalu tambah <b>${c}</b>. Hasilnya <b>${out}</b>. Berapa bilanganku?`,
          `I think of a number. I multiply it by <b>${k}</b>, then add <b>${c}</b>. The answer is <b>${out}</b>. What is my number?`, x,
          [[`Mundur: ${out} − ${c} = ${out - c}.`, `${out - c} ÷ ${k} = ${x}.`], [`Backwards: ${out} − ${c} = ${out - c}.`, `${out - c} ÷ ${k} = ${x}.`]],
          { visual: `<div class="machine"><span>?</span>→ ×${k} →<span></span>→ +${c} →<span>${out}</span></div>` });
      },
      (lang) => {
        const r = R(3, 10), k = R(2, 5), c = R(3, 20), x = r * k + c;
        return Q(lang, `Sebuah bilangan dikurangi <b>${c}</b>, lalu dibagi <b>${k}</b>. Hasilnya <b>${r}</b>. Berapa bilangan itu?`,
          `A number has <b>${c}</b> taken away, then it is divided by <b>${k}</b>. The answer is <b>${r}</b>. What was the number?`, x,
          [[`Mundur: ${r} × ${k} = ${r * k}.`, `${r * k} + ${c} = ${x}.`], [`Backwards: ${r} × ${k} = ${r * k}.`, `${r * k} + ${c} = ${x}.`]],
          { visual: `<div class="machine"><span>?</span>→ −${c} →<span></span>→ ÷${k} →<span>${r}</span></div>` });
      },
    ],
    long: [
      (lang) => {
        const [A] = names(1), g = R(3, 12), n = R(g + 8, g + 30);
        return Q(lang,
          `${A} punya sejumlah stiker. ${A} memberikan <b>setengah</b> stikernya kepada adiknya. Kemudian ${A} mendapat <b>${g} stiker</b> dari temannya. Sekarang ${A} punya <b>${n} stiker</b>. Berapa stiker ${A} <b>mula-mula</b>?`,
          `${A} had some stickers. ${A} gave <b>half</b> of them to a younger sister. Then a friend gave ${A} <b>${g} stickers</b>. Now ${A} has <b>${n} stickers</b>. How many stickers did ${A} have <b>at first</b>?`, 2 * (n - g),
          [[`Urutan: awal → ÷ 2 → + ${g} → ${n}.`, `Balik "+ ${g}": ${n} − ${g} = ${n - g}.`, `Balik "÷ 2": ${n - g} × 2 = ${2 * (n - g)}.`, `Periksa: ${2 * (n - g)} ÷ 2 + ${g} = ${n} ✓`],
            [`Order: start → ÷ 2 → + ${g} → ${n}.`, `Undo "+ ${g}": ${n} − ${g} = ${n - g}.`, `Undo "÷ 2": ${n - g} × 2 = ${2 * (n - g)}.`, `Check: ${2 * (n - g)} ÷ 2 + ${g} = ${n} ✓`]]);
      },
      (lang) => {
        const s = R(5, 15), l = R(6, 20), x = 2 * (l + s);
        return Q(lang,
          `Pak Bima berjualan mangga. Pagi hari terjual <b>setengah</b> dari semua mangganya. Siang hari terjual <b>${s} mangga</b> lagi. Sore hari mangganya tinggal <b>${l} buah</b>. Berapa mangga Pak Bima <b>mula-mula</b>?`,
          `Mr Bima sells mangoes. In the morning he sold <b>half</b> of all his mangoes. At noon he sold <b>${s} more</b>. In the evening he had <b>${l} mangoes</b> left. How many mangoes did he have <b>at first</b>?`, x,
          [[`Urutan: awal → ÷ 2 → − ${s} → ${l}.`, `Balik "− ${s}": ${l} + ${s} = ${l + s} (sesudah pagi).`, `Balik "÷ 2": ${l + s} × 2 = ${x}.`, `Periksa: ${x} ÷ 2 = ${l + s}, ${l + s} − ${s} = ${l} ✓`],
            [`Order: start → ÷ 2 → − ${s} → ${l}.`, `Undo "− ${s}": ${l} + ${s} = ${l + s} (after the morning).`, `Undo "÷ 2": ${l + s} × 2 = ${x}.`, `Check: ${x} ÷ 2 = ${l + s}, ${l + s} − ${s} = ${l} ✓`]]);
      },
      (lang) => {
        const [A] = names(1), a = 1000 * R(2, 8), r = 1000 * R(5, 15), x = 2 * r + a;
        return Q(lang,
          `${A} membawa uang saku. ${A} membeli jajan seharga <b>${rp(a, lang)}</b>. Lalu ${A} memakai <b>setengah</b> dari sisa uangnya untuk membeli buku cerita. Sekarang uang ${A} tinggal <b>${rp(r, lang)}</b>. Berapa uang saku ${A} <b>mula-mula</b>?`,
          `${A} took some pocket money. ${A} spent <b>${rp(a, lang)}</b> on a snack. Then ${A} spent <b>half</b> of the money left on a storybook. Now ${A} has <b>${rp(r, lang)}</b> left. How much pocket money did ${A} have <b>at first</b>?`, x,
          [[`Urutan: awal → − ${nf(a, lang)} → ÷ 2 → ${nf(r, lang)}.`, `Balik "÷ 2": ${nf(r, lang)} × 2 = ${nf(2 * r, lang)}.`, `Balik "− ${nf(a, lang)}": ${nf(2 * r, lang)} + ${nf(a, lang)} = ${rp(x, lang)}.`],
            [`Order: start → − ${nf(a, lang)} → ÷ 2 → ${nf(r, lang)}.`, `Undo "÷ 2": ${nf(r, lang)} × 2 = ${nf(2 * r, lang)}.`, `Undo "− ${nf(a, lang)}": ${nf(2 * r, lang)} + ${nf(a, lang)} = ${rp(x, lang)}.`]]);
      },
    ],
  };

  /* ---------- 10. Soal Umur (Age problems) ---------- */
  TYPES.age = {
    icon: '🎂', id: 'Soal Umur', en: 'Age Problems',
    rule: ['Selisih umur dua orang SELALU sama. Setiap tahun, semua orang bertambah 1 tahun.', 'The age gap between two people NEVER changes. Every year, everyone gets 1 year older.'],
    example: {
      q: 'Umur Ayah sekarang <b>36 tahun</b> dan umur Budi <b>8 tahun</b>. Berapa tahun lagi umur Ayah tepat <b>3 kali</b> umur Budi?',
      en: 'Dad is 36 and Budi is 8. In how many years will Dad be exactly 3 times as old as Budi?',
      steps: [
        ['📖 Baca · Read', 'Rahasianya: <b>selisih umur tidak pernah berubah</b>. Sekarang selisihnya 36 − 8 = <b>28 tahun</b>, dan nanti juga tetap 28.'],
        ['✏️ Gambar · Draw', 'Gambar keadaan NANTI: Budi 1 satuan, Ayah 3 satuan. Selisihnya 2 satuan = 28.',
          bm([{ l: 'Budi', parts: units(1, '?', 2) }, { l: 'Ayah', parts: [{ u: 1, t: 'Budi', c: 1 }, { u: 2, t: 'selisih = 28', c: 1, dash: true }] }])],
        ['🧮 Hitung · Solve', '2 satuan = 28 → 1 satuan = 28 ÷ 2 = <b>14</b>.<br>Nanti Budi berumur 14 tahun (Ayah 42).<br>Budi sekarang 8, jadi: 14 − 8 = <b>6 tahun lagi</b>.'],
        ['✅ Periksa · Check', '6 tahun lagi: Ayah 36 + 6 = 42, Budi 8 + 6 = 14. 42 = 3 × 14 ✓. Jawaban: <b>6 tahun</b>.'],
      ],
      answer: 6,
    },
    short: [
      (lang) => {
        const [A, B] = names(2), D = R(2, 8), y = R(3, 10);
        return Q(lang, `${A} <b>${D} tahun lebih tua</b> dari ${B}. Berapa tahun selisih umur mereka <b>${y} tahun lagi</b>?`,
          `${A} is <b>${D} years older</b> than ${B}. What will the age gap be <b>in ${y} years</b>?`, D,
          [[`Keduanya bertambah ${y} tahun, jadi selisihnya tidak berubah.`, `Selisih tetap ${D} tahun.`], [`Both get ${y} years older, so the gap does not change.`, `The gap is still ${D} years.`]]);
      },
      (lang) => {
        const [A, B] = names(2), S = R(12, 25), y = R(2, 6);
        return Q(lang, `Jumlah umur ${A} dan ${B} sekarang <b>${S} tahun</b>. Berapa jumlah umur mereka <b>${y} tahun lagi</b>?`,
          `${A} and ${B} are <b>${S} years old</b> altogether now. What will their ages add up to <b>in ${y} years</b>?`, S + 2 * y,
          [[`Ada 2 orang, masing-masing bertambah ${y} tahun.`, `${S} + ${y} + ${y} = ${S + 2 * y} (bukan ${S + y}!).`], [`2 people, each gets ${y} years older.`, `${S} + ${y} + ${y} = ${S + 2 * y} (not ${S + y}!).`]]);
      },
    ],
    long: [
      (lang) => {
        const [A] = names(1), u = R(12, 16), y = R(2, 7), b = u - y, F = 3 * u - y;
        return Q(lang,
          `Umur Ayah sekarang <b>${F} tahun</b> dan umur ${A} <b>${b} tahun</b>. Berapa tahun lagi umur Ayah tepat <b>3 kali</b> umur ${A}?`,
          `Dad is <b>${F}</b> years old and ${A} is <b>${b}</b>. In how many years will Dad be exactly <b>3 times</b> as old as ${A}?`, y,
          [[`Selisih umur tetap: ${F} − ${b} = ${F - b}.`, `Nanti: ${A} 1 satuan, Ayah 3 satuan → selisih 2 satuan = ${F - b}.`, `1 satuan = ${F - b} ÷ 2 = ${u} → umur ${A} nanti.`, `${u} − ${b} = ${y} tahun lagi.`, `Periksa: ${F + y} = 3 × ${u} ✓`],
            [`The gap stays: ${F} − ${b} = ${F - b}.`, `Later: ${A} 1 unit, Dad 3 units → gap 2 units = ${F - b}.`, `1 unit = ${F - b} ÷ 2 = ${u} → ${A}'s age then.`, `${u} − ${b} = ${y} years from now.`, `Check: ${F + y} = 3 × ${u} ✓`]]);
      },
      (lang) => {
        const [A, B, C] = names(3), S = R(15, 30), y = R(2, 5);
        return Q(lang,
          `${A}, ${B}, dan ${C} adalah tiga bersaudara. Jumlah umur mereka sekarang <b>${S} tahun</b>. Berapa jumlah umur mereka bertiga <b>${y} tahun lagi</b>?`,
          `${A}, ${B} and ${C} are siblings. Their ages add up to <b>${S} years</b> now. What will their three ages add up to <b>in ${y} years</b>?`, S + 3 * y,
          [[`Setiap anak bertambah ${y} tahun. Ada 3 anak.`, `Tambahan: 3 × ${y} = ${3 * y}.`, `${S} + ${3 * y} = ${S + 3 * y}.`],
            [`Each child gets ${y} years older. There are 3 children.`, `Extra years: 3 × ${y} = ${3 * y}.`, `${S} + ${3 * y} = ${S + 3 * y}.`]]);
      },
      (lang) => {
        const [A, B] = names(2), D = R(2, 6), u = R(5, 9), S = 2 * u + D;
        return Q(lang,
          `${A} lebih tua <b>${D} tahun</b> dari adiknya, ${B}. Jumlah umur mereka berdua <b>${S} tahun</b>. Berapa umur ${A}?`,
          `${A} is <b>${D} years older</b> than ${B}. Their ages add up to <b>${S} years</b>. How old is ${A}?`, u + D,
          [[`Ini soal jumlah & selisih! Adik: (${S} − ${D}) ÷ 2 = ${u}.`, `${A} = ${u} + ${D} = ${u + D} tahun.`, `Periksa: ${u + D} + ${u} = ${S} ✓`],
            [`This is a sum & difference problem! Younger: (${S} − ${D}) ÷ 2 = ${u}.`, `${A} = ${u} + ${D} = ${u + D}.`, `Check: ${u + D} + ${u} = ${S} ✓`]]);
      },
    ],
  };

  /* =========================================================
     RENCANA 10 HARI (29 Des – 12 Jan, Senin–Jumat)
     ========================================================= */
  const ORDER = ['pw', 'cmp', 'mul', 'div', 'sd', 'sm', 'ba', 'money', 'back', 'age'];
  const DATES = ['Sel, 29 Des', 'Rab, 30 Des', 'Kam, 31 Des', 'Sen, 4 Jan', 'Sel, 5 Jan', 'Rab, 6 Jan', 'Kam, 7 Jan', 'Jum, 8 Jan', 'Sen, 11 Jan', 'Sel, 12 Jan'];
  const COLORS = ['#00b8a9', '#1cb0f6', '#ce82ff', '#ff9600', '#58cc02', '#ff4b4b', '#00b8a9', '#ffc800', '#1cb0f6', '#ce82ff'];
  const DARKS = ['#00968a', '#1899d6', '#a568cc', '#e08600', '#58a700', '#ea2b2b', '#00968a', '#e5a800', '#1899d6', '#a568cc'];
  const SESS = { pagi: { id: 'Sesi Pagi', en: 'Morning', icon: '🌅', off: 0 }, sore: { id: 'Sesi Sore', en: 'Afternoon', icon: '🌇', off: 5003 } };

  const tag = (t) => (q) => ({ ...q, tag: `L:${t}`, type: t });
  function pickN(pool, k) {
    const out = [];
    let bag = [];
    while (out.length < k) { if (!bag.length) bag = shuffle(pool); out.push(bag.pop()); }
    return out;
  }

  /** Satu sesi: { bar: 6 soal model batang, test: soal cerita panjang } */
  function getSession(n, s) {
    const t = ORDER[n - 1], prev = ORDER.slice(0, n - 1), last = n === 10;
    return withSeed(n * 10007 + SESS[s].off + 11, () => {
      const langOf = (i) => (i % 2 ? 'en' : 'id');
      // Model batang (6): hari 1–9: tipe hari ini (pagi 6, sore 4 + 2 ulangan); hari 10: campuran.
      let barPlan;
      if (last) barPlan = shuffle(ORDER).slice(0, 6);
      else if (s === 'pagi' || !prev.length) barPlan = Array(6).fill(t);
      else barPlan = [t, t, t, t, ...pickN(prev, 2)];
      const bags = {};
      const nextShort = (ty) => { if (!bags[ty]?.length) bags[ty] = shuffle(TYPES[ty].short); return bags[ty].pop(); };
      const bar = barPlan.map((ty, i) => tag(ty)({ ...nextShort(ty)(langOf(i)), lang: langOf(i), tier: ty === t || last ? 'easy' : 'stretch' }));
      // Soal cerita: pagi 4 tipe hari ini; sore 2 hari ini + 2 ulangan; hari 10: 6 campuran (2 umur).
      let testPlan;
      if (last) testPlan = s === 'pagi' ? ['age', 'sd', 'sm', 'ba', 'back', 'age'] : ['age', 'money', 'cmp', 'div', 'mul', 'pw'];
      else if (s === 'pagi' || !prev.length) testPlan = [t, t, t, t];
      else testPlan = [t, t, ...pickN(prev, 2)];
      const lbags = {};
      const nextLong = (ty) => { if (!lbags[ty]?.length) lbags[ty] = shuffle(TYPES[ty].long); return lbags[ty].pop(); };
      const test = testPlan.map((ty, i) => tag(ty)({
        ...nextLong(ty)(langOf(i + 1)), lang: langOf(i + 1), long: true,
        tier: ty === t ? 'stretch' : 'challenge',
        hint: DRAW(langOf(i + 1)),
      }));
      return { n, s, type: t, bar, test };
    });
  }

  function getDay(n) {
    const t = ORDER[n - 1];
    return { n, type: t, T: TYPES[t], date: DATES[n - 1], color: COLORS[n - 1], dark: DARKS[n - 1], example: TYPES[t].example, last: n === 10 };
  }

  window.JH.LANJUT = { TYPES, ORDER, DATES, SESS, getDay, getSession, bm, DAYS: 10 };
})();
