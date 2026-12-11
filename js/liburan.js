/* =========================================================
   Jago Hitung — Program Liburan 3 Minggu (15 hari, Senin–Jumat)
   Minggu 1: Teka-teki tambah & kurang   (Tahap 1)
   Minggu 2: Dua langkah & hitung cerdas (Tahap 2)
   Minggu 3: Teka-teki perkalian         (Tahap 3)
   Soal setiap hari dibuat dari "seed" tetap, jadi aplikasi dan
   lembar kerja A4 (worksheet.html) selalu berisi soal yang sama.
   Bahasa soal bergantian: Indonesia / English.
   Memakai helper dari questions.js (R, pick, chance, shuffle, inp, ch, eq, BOX, ...).
   ========================================================= */
(() => {
  /* ---------- Seed: Math.random sementara diganti PRNG tetap ---------- */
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

  /* ---------- Bahasa ---------- */
  const T = (lang, id, en) => (lang === 'en' ? en : id);
  const nf = (n, lang) => n.toLocaleString(lang === 'en' ? 'en-US' : 'id-ID');
  const rp = (n, lang) => `Rp ${nf(n, lang)}`;
  const Q = (lang) => ({ box: T(lang, 'Berapa angka di kotak?', 'What number goes in the box?') });
  const IT = [
    ['kelereng', 'marbles', '🔵'], ['permen', 'candies', '🍬'], ['apel', 'apples', '🍎'], ['buku', 'books', '📘'],
    ['bola', 'balls', '⚽'], ['kue', 'cupcakes', '🧁'], ['bunga', 'flowers', '🌸'], ['jeruk', 'oranges', '🍊'],
    ['pensil', 'pencils', '✏️'], ['stiker', 'stickers', '⭐'],
  ];
  const item = (lang) => { const it = pick(IT); return { n: T(lang, it[0], it[1]), e: it[2] }; };
  const seqHTML = (arr) => `<div class="seq">${arr.map((v) => (v === null ? '<span class="box">?</span>' : `<span class="seq-item">${v}</span>`)).join('')}</div>`;

  /* ---------- Langkah penjelasan (untuk kunci jawaban) ---------- */
  const skipList = (k, n) => Array.from({ length: n }, (_, i) => k * (i + 1)).join(', ');
  function colAdd(a, b, lang) {
    const nm = T(lang, ['Satuan', 'Puluhan', 'Ratusan', 'Ribuan'], ['Ones', 'Tens', 'Hundreds', 'Thousands']);
    const out = [T(lang, 'Susun ke bawah, mulai dari satuan (kanan).', 'Line them up and start from the ones (right).')];
    let carry = 0, x = a, y = b, p = 0;
    while (x > 0 || y > 0) {
      const da = x % 10, db = y % 10, s = da + db + carry;
      out.push(`${nm[p]}: ${da} + ${db}${carry ? T(lang, ' + 1 (simpanan)', ' + 1 (carried)') : ''} = ${s}${s >= 10 ? T(lang, ` → tulis ${s % 10}, simpan 1`, ` → write ${s % 10}, carry 1`) : ''}`);
      carry = s >= 10 ? 1 : 0; x = Math.floor(x / 10); y = Math.floor(y / 10); p++;
    }
    if (carry) out.push(`${nm[p]}: 1`);
    out.push(T(lang, `Jadi ${a} + ${b} = ${a + b}.`, `So ${a} + ${b} = ${a + b}.`));
    return out;
  }
  function colSub(a, b, lang) {
    const nm = T(lang, ['Satuan', 'Puluhan', 'Ratusan'], ['Ones', 'Tens', 'Hundreds']);
    const out = [T(lang, 'Susun ke bawah, mulai dari satuan (kanan).', 'Line them up and start from the ones (right).')];
    let borrow = 0, x = a, y = b, p = 0;
    while (x > 0) {
      const da = (x % 10) - borrow, db = y % 10;
      const lent = borrow ? T(lang, ` (${da + 1} dipinjam 1 → ${da})`, ` (${da + 1} lent 1 → ${da})`) : '';
      if (da < db) {
        out.push(`${nm[p]}${lent}: ${da} < ${db}, ${T(lang, 'pinjam 10', 'borrow 10')} → ${da + 10} − ${db} = ${da + 10 - db}`);
        borrow = 1;
      } else {
        out.push(`${nm[p]}${lent}: ${da} − ${db} = ${da - db}`);
        borrow = 0;
      }
      x = Math.floor(x / 10); y = Math.floor(y / 10); p++;
    }
    out.push(T(lang, `Jadi ${a} − ${b} = ${a - b}. Cek: ${a - b} + ${b} = ${a} ✓`, `So ${a} − ${b} = ${a - b}. Check: ${a - b} + ${b} = ${a} ✓`));
    return out;
  }

  /* ---------- Gambar khusus ---------- */
  // Piramida angka: rows[0] = baris paling bawah. null = kotak "?" , '' = kotak kosong
  function pyramidHTML(rows) {
    return `<div class="pyr">${[...rows].reverse().map((r) => `<div class="pyr-row">${r.map((v) =>
      v === null ? '<span class="pyr-cell pq">?</span>' : v === '' ? '<span class="pyr-cell blank"></span>' : `<span class="pyr-cell">${v}</span>`).join('')}</div>`).join('')}</div>`;
  }
  // Segitiga ajaib: 3 sudut + 3 tengah. vals: [A, B, C, AB, BC, CA]
  function triangleHTML(vals) {
    const P = [[110, 22], [200, 176], [20, 176], [155, 99], [110, 176], [65, 99]];
    const circ = P.map(([x, y], i) => {
      const v = vals[i];
      const fill = v === null ? '#ddf4ff' : v === '' ? '#fff' : '#fff1dd';
      const stroke = v === null ? '#1cb0f6' : '#ff9600';
      return `<circle cx="${x}" cy="${y}" r="19" fill="${fill}" stroke="${stroke}" stroke-width="3.5" ${v === null ? 'stroke-dasharray="5 4"' : ''}/>
        <text x="${x}" y="${y + 7}" text-anchor="middle" class="svg-label" style="font-size:20px;${v === null ? 'fill:#1899d6' : ''}">${v === null ? '?' : v}</text>`;
    }).join('');
    return `<div class="visual"><svg viewBox="0 0 220 200" class="vis-svg" xmlns="http://www.w3.org/2000/svg">
      <polygon points="110,22 200,176 20,176" fill="none" stroke="#e5e5e5" stroke-width="6" stroke-linejoin="round"/>${circ}</svg></div>`;
  }
  function dotsHTML(r, c, e) {
    return `<div class="dots" style="grid-template-columns:repeat(${c},auto)">${Array.from({ length: r * c }, () => `<span>${e}</span>`).join('')}</div>`;
  }

  /* =========================================================
     TAHAP 1 — teka-teki tambah & kurang (d = hari ke-1..5 dalam minggu)
     ========================================================= */
  const S1 = {
    easy: [
      function missingAdd(lang, d) {
        const b = R(11, 40 + d * 10), a = R(10, 30 + d * 12), c = a + b;
        return inp(`${Q(lang).box}${eq(`${BOX} + ${b} = ${c}`)}`, a, {
          explain: T(lang, `Kotak = ${c} − ${b} = ${a}`, `Box = ${c} − ${b} = ${a}`),
          how: T(lang,
            [`Kotak + ${b} = ${c}. Kebalikan dari tambah adalah kurang.`, `Jadi kotak = ${c} − ${b} = ${a}.`, `Cek: ${a} + ${b} = ${c} ✓`],
            [`Box + ${b} = ${c}. The opposite of adding is taking away.`, `So box = ${c} − ${b} = ${a}.`, `Check: ${a} + ${b} = ${c} ✓`]),
        });
      },
      function missingSub(lang, d) {
        const a = R(40, 60 + d * 15), x = R(6, a - 12), c = a - x;
        return inp(`${Q(lang).box}${eq(`${a} − ${BOX} = ${c}`)}`, x, {
          explain: T(lang, `Kotak = ${a} − ${c} = ${x}`, `Box = ${a} − ${c} = ${x}`),
          how: T(lang,
            [`${a} dikurangi kotak tinggal ${c}. Jadi kotak = berapa yang diambil dari ${a}.`, `Kotak = ${a} − ${c} = ${x}.`, `Cek: ${a} − ${x} = ${c} ✓`],
            [`${a} take away the box leaves ${c}, so the box is the amount taken away.`, `Box = ${a} − ${c} = ${x}.`, `Check: ${a} − ${x} = ${c} ✓`]),
        });
      },
      function patternNext(lang, d) {
        const step = d <= 2 ? pick([2, 3, 5, 10]) : pick([4, 6, 7, 8, 9, 11, 15]);
        const down = d >= 3 && chance(0.5);
        const start = down ? R(60, 99) : R(1, 25);
        const s = Array.from({ length: 5 }, (_, i) => start + (down ? -1 : 1) * step * i);
        return inp(`${T(lang, 'Lanjutkan polanya!', 'What comes next?')}${seqHTML([...s.slice(0, 4), null])}`, s[4], {
          explain: T(lang, `Polanya ${down ? 'dikurangi' : 'ditambah'} ${step} setiap kali.`, `The pattern goes ${down ? 'down' : 'up'} by ${step} each time.`),
          how: T(lang,
            [`Cari selisihnya: ${s.slice(0, 4).join(' → ')}, setiap kali ${down ? '−' : '+'}${step}.`, `Berikutnya: ${s[3]} ${down ? '−' : '+'} ${step} = ${s[4]}.`],
            [`Find the gap: ${s.slice(0, 4).join(' → ')}, each time ${down ? '−' : '+'}${step}.`, `Next: ${s[3]} ${down ? '−' : '+'} ${step} = ${s[4]}.`]),
        });
      },
      function word1(lang, d) {
        const nm = pick(NAMES), it = item(lang), a = R(12, 40 + d * 8), b = R(5, 30);
        if (chance(0.5))
          return inp(T(lang, `${nm} punya <b>${a} ${it.n}</b>. Lalu ${nm} mendapat <b>${b}</b> lagi. Berapa ${it.n} ${nm} sekarang?`,
            `${nm} has <b>${a} ${it.n}</b> and gets <b>${b}</b> more. How many ${it.n} does ${nm} have now?`), a + b, { explain: `${a} + ${b} = ${a + b}`,
              how: T(lang, ['"Mendapat lagi" berarti jumlahnya bertambah → pakai tambah.', `${a} + ${b} = ${a + b}.`],
                ['"Gets more" means the amount grows → add.', `${a} + ${b} = ${a + b}.`]) });
        const big = a + b;
        return inp(T(lang, `${nm} punya <b>${big} ${it.n}</b>. Sebanyak <b>${b}</b> diberikan kepada teman. Berapa sisanya?`,
          `${nm} has <b>${big} ${it.n}</b> and gives <b>${b}</b> to a friend. How many are left?`), a, { explain: `${big} − ${b} = ${a}`,
          how: T(lang, ['"Diberikan" berarti jumlahnya berkurang → pakai kurang.', `${big} − ${b} = ${a}.`, `Cek: ${a} + ${b} = ${big} ✓`],
            ['"Gives away" means the amount gets smaller → take away.', `${big} − ${b} = ${a}.`, `Check: ${a} + ${b} = ${big} ✓`]) });
      },
      function oddEven(lang, d) {
        const opts = T(lang, ['ganjil', 'genap'], ['odd', 'even']);
        if (d >= 3 && chance(0.5)) {
          const a = R(11, 99), b = R(11, 99), s = a + b;
          return ch(T(lang, `Tanpa menghitung semuanya: <b>${a} + ${b}</b> hasilnya ganjil atau genap?`, `Without adding it all up: is <b>${a} + ${b}</b> odd or even?`),
            opts, opts[s % 2 ? 0 : 1], {
              explain: T(lang, 'Ganjil + ganjil = genap, genap + genap = genap, ganjil + genap = ganjil.', 'Odd + odd = even, even + even = even, odd + even = odd.'),
              how: T(lang,
                [`${a} → angka terakhir ${a % 10} → ${a % 2 ? 'ganjil' : 'genap'}. ${b} → angka terakhir ${b % 10} → ${b % 2 ? 'ganjil' : 'genap'}.`,
                  'Aturan: ganjil + ganjil = genap, genap + genap = genap, ganjil + genap = ganjil.', `Jadi ${a} + ${b} ${s % 2 ? 'ganjil' : 'genap'} (memang ${s}).`],
                [`${a} → last digit ${a % 10} → ${a % 2 ? 'odd' : 'even'}. ${b} → last digit ${b % 10} → ${b % 2 ? 'odd' : 'even'}.`,
                  'Rule: odd + odd = even, even + even = even, odd + even = odd.', `So ${a} + ${b} is ${s % 2 ? 'odd' : 'even'} (it is ${s}).`]),
            });
        }
        const n = R(10, 99 + d * 150);
        return ch(T(lang, `Bilangan <b>${n}</b> itu ganjil atau genap?`, `Is <b>${n}</b> odd or even?`), opts, opts[n % 2 ? 0 : 1], {
          explain: T(lang, `Lihat angka terakhir: ${n % 10}.`, `Look at the last digit: ${n % 10}.`),
          how: T(lang,
            [`Cukup lihat angka terakhir (satuan): ${n % 10}.`, `${n % 10} ${n % 2 ? 'tidak bisa' : 'bisa'} dibagi 2 sama rata → ${n % 2 ? 'ganjil' : 'genap'}.`],
            [`Just look at the last digit (ones): ${n % 10}.`, `${n % 10} ${n % 2 ? 'cannot' : 'can'} be split into 2 equal groups → ${n % 2 ? 'odd' : 'even'}.`]),
        });
      },
      function calc(lang, d) {
        const big = d >= 3;
        if (chance(0.5)) {
          const a = big ? R(120, 480) : R(18, 69), b = big ? R(115, 390) : R(14, 29);
          return inp(eq(`${a} + ${b} = ?`), a + b, { how: colAdd(a, b, lang) });
        }
        const a = big ? R(320, 900) : R(41, 95), b = big ? R(115, a - 100) : R(16, a - 12);
        return inp(eq(`${a} − ${b} = ?`), a - b, { how: colSub(a, b, lang) });
      },
      function digits(lang, d) {
        let ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
        if (d >= 4 && chance(0.5)) ds[2] = 0;
        const largest = chance(0.5) || !ds.includes(0) && chance(0.3);
        const sorted = [...ds].sort((x, y) => y - x);
        let ans;
        if (largest) ans = Number(sorted.join(''));
        else {
          const asc = [...ds].sort((x, y) => x - y);
          if (asc[0] === 0) [asc[0], asc[1]] = [asc[1], asc[0]];
          ans = Number(asc.join(''));
        }
        return inp(T(lang, `Pakai angka <b>${ds.join(', ')}</b> masing-masing sekali. Buatlah bilangan 3-angka yang <b>${largest ? 'terbesar' : 'terkecil'}</b>.`,
          `Use the digits <b>${ds.join(', ')}</b> once each. Make the <b>${largest ? 'largest' : 'smallest'}</b> 3-digit number.`), ans, {
          explain: largest ? T(lang, 'Angka terbesar di depan (ratusan).', 'Put the biggest digit first (hundreds).')
            : T(lang, 'Angka terkecil di depan, tapi tidak boleh 0 di depan.', 'Smallest digit first, but a number cannot start with 0.'),
          how: largest
            ? T(lang, ['Bilangan terbesar: angka terbesar ditaruh di tempat yang paling bernilai (ratusan).', `Urutkan dari besar ke kecil: ${sorted.join(', ')}.`, `Jadi ${ans}.`],
              ['Largest number: put the biggest digit in the most valuable place (hundreds).', `Order them biggest to smallest: ${sorted.join(', ')}.`, `So ${ans}.`])
            : T(lang, ['Bilangan terkecil: angka terkecil ditaruh di ratusan.', ds.includes(0) ? '0 tidak boleh di depan, jadi ratusan diisi angka terkecil berikutnya, lalu 0 di puluhan.' : `Urutkan dari kecil ke besar: ${String(ans).split('').join(', ')}.`, `Jadi ${ans}.`],
              ['Smallest number: put the smallest digit in the hundreds.', ds.includes(0) ? 'A number cannot start with 0, so the next smallest digit goes first and 0 goes in the tens.' : `Order them smallest to biggest: ${String(ans).split('').join(', ')}.`, `So ${ans}.`]),
        });
      },
      function moreLess(lang, d) {
        const n = R(105, 880), k = pick([10, 100, 10]), up = chance(0.5);
        return inp(T(lang, `Berapa <b>${k} ${up ? 'lebih dari' : 'kurang dari'}</b> ${n}?`, `What is <b>${k} ${up ? 'more than' : 'less than'}</b> ${n}?`), up ? n + k : n - k, {
          explain: T(lang, `Hanya angka ${k === 10 ? 'puluhan' : 'ratusan'} yang berubah.`, `Only the ${k === 10 ? 'tens' : 'hundreds'} digit changes.`),
          how: (() => {
            const dg = Math.floor(n / k) % 10, res = up ? n + k : n - k, roll = up ? dg === 9 : dg === 0;
            const pl = T(lang, k === 10 ? 'puluhan' : 'ratusan', k === 10 ? 'tens' : 'hundreds');
            return T(lang,
              [`${k} ${up ? 'lebih dari' : 'kurang dari'} ${n} berarti ${n} ${up ? '+' : '−'} ${k}.`,
                roll ? `Angka ${pl} ${dg} ${up ? 'jadi 10 → tulis 0, simpan 1 ke tempat di kirinya' : 'tidak bisa dikurangi → pinjam 1 dari tempat di kirinya'}.` : `Hanya angka ${pl} yang berubah: ${dg} → ${up ? dg + 1 : dg - 1}.`,
                `Jadi ${res}.`],
              [`${k} ${up ? 'more than' : 'less than'} ${n} means ${n} ${up ? '+' : '−'} ${k}.`,
                roll ? `The ${pl} digit ${dg} ${up ? 'becomes 10 → write 0, carry 1 to the left' : 'cannot go down → borrow 1 from the left'}.` : `Only the ${pl} digit changes: ${dg} → ${up ? dg + 1 : dg - 1}.`,
                `So ${res}.`]);
          })(),
        });
      },
    ],
    stretch: [
      function twoStep(lang, d) {
        const nm = pick(NAMES), it = item(lang), a = R(20, 50), b = R(10, 30), c = R(5, 25);
        return inp(T(lang, `${nm} punya <b>${a} ${it.n}</b>. Ia mendapat <b>${b}</b> lagi, lalu memberikan <b>${c}</b> kepada adiknya. Berapa ${it.n} ${nm} sekarang?`,
          `${nm} has <b>${a} ${it.n}</b>, gets <b>${b}</b> more, then gives <b>${c}</b> away. How many ${it.n} does ${nm} have now?`), a + b - c, {
          explain: `${a} + ${b} = ${a + b}, ${a + b} − ${c} = ${a + b - c}`,
          how: T(lang,
            [`Langkah 1 — mendapat lagi (tambah): ${a} + ${b} = ${a + b}.`, `Langkah 2 — memberikan (kurang): ${a + b} − ${c} = ${a + b - c}.`],
            [`Step 1 — gets more (add): ${a} + ${b} = ${a + b}.`, `Step 2 — gives away (take away): ${a + b} − ${c} = ${a + b - c}.`]),
        });
      },
      function sumDiff(lang, d) {
        const small = R(4, 20), diff = pick([2, 4, 6, 8, 10]), big = small + diff, sum = small + big;
        return inp(T(lang, `Dua bilangan jika dijumlah hasilnya <b>${sum}</b>. Bilangan yang satu <b>${diff} lebih besar</b> dari yang lain. Berapa bilangan yang <b>lebih besar</b>?`,
          `Two numbers add up to <b>${sum}</b>. One is <b>${diff} more</b> than the other. What is the <b>bigger</b> number?`), big, {
          hint: T(lang, 'Coba tebak, periksa, lalu perbaiki!', 'Guess, check, then improve!'),
          explain: `${big} + ${small} = ${sum}, ${big} − ${small} = ${diff}`,
          how: T(lang,
            [`Gambar 2 batang: yang besar lebih panjang ${diff}.`, `Buang kelebihannya: ${sum} − ${diff} = ${sum - diff}. Sekarang dua batang sama panjang.`,
              `Bagi 2: ${sum - diff} ÷ 2 = ${small} (bilangan kecil).`, `Bilangan besar = ${small} + ${diff} = ${big}.`, `Cek: ${big} + ${small} = ${sum} ✓`],
            [`Draw 2 bars: the big one is ${diff} longer.`, `Remove the extra: ${sum} − ${diff} = ${sum - diff}. Now both bars are equal.`,
              `Halve it: ${sum - diff} ÷ 2 = ${small} (the smaller number).`, `Bigger number = ${small} + ${diff} = ${big}.`, `Check: ${big} + ${small} = ${sum} ✓`]),
        });
      },
      function growPattern(lang, d) {
        let v = R(1, 10), g = R(1, 3);
        const s = [];
        for (let i = 0; i < 6; i++) { s.push(v); v += g + i; }
        return inp(`${T(lang, 'Lanjutkan polanya! Perhatikan selisihnya.', 'What comes next? Look at the gaps.')}${seqHTML([...s.slice(0, 5), null])}`, s[5], {
          explain: T(lang, `Selisihnya bertambah 1: +${g}, +${g + 1}, +${g + 2}, ...`, `The gap grows by 1: +${g}, +${g + 1}, +${g + 2}, ...`),
          how: T(lang,
            [`Tulis selisih tiap langkah: +${g}, +${g + 1}, +${g + 2}, +${g + 3}.`, `Selisihnya naik 1 setiap kali, jadi berikutnya +${g + 4}.`, `${s[4]} + ${g + 4} = ${s[5]}.`],
            [`Write the gap at each step: +${g}, +${g + 1}, +${g + 2}, +${g + 3}.`, `The gap grows by 1 each time, so next is +${g + 4}.`, `${s[4]} + ${g + 4} = ${s[5]}.`]),
        });
      },
    ],
    challenge: [
      function pyramid(lang, d) {
        const a = R(2, 9 + d), b = R(2, 9 + d), c = R(2, 9 + d), m1 = a + b, m2 = b + c, top = m1 + m2;
        if (d >= 3 && chance(0.6))
          return inp(`${T(lang, 'Setiap kotak = jumlah dua kotak di bawahnya. Berapa angka <b>?</b>', 'Each block = the two blocks below it added. What is <b>?</b>')}${pyramidHTML([[a, null, c], ['', ''], [top]])}`, b, {
            hint: T(lang, 'Coba tebak angka ?, lalu hitung ke atas.', 'Guess ?, then add your way up.'),
            explain: `${a} + ${b} = ${m1}, ${b} + ${c} = ${m2}, ${m1} + ${m2} = ${top}`,
            how: T(lang,
              [`Baris tengah: kiri = ${a} + ?, kanan = ? + ${c}.`, `Puncak = ${a} + ? + ? + ${c} = ${top}. Angka ? terpakai dua kali!`,
                `${top} − ${a} − ${c} = ${top - a - c} = ? + ?, jadi ? = ${top - a - c} ÷ 2 = ${b}.`, `(Boleh juga tebak-dan-periksa.) Cek: ${a}+${b}=${m1}, ${b}+${c}=${m2}, ${m1}+${m2}=${top} ✓`],
              [`Middle row: left = ${a} + ?, right = ? + ${c}.`, `Top = ${a} + ? + ? + ${c} = ${top}. The ? is used twice!`,
                `${top} − ${a} − ${c} = ${top - a - c} = ? + ?, so ? = ${top - a - c} ÷ 2 = ${b}.`, `(Guess-and-check works too.) Check: ${a}+${b}=${m1}, ${b}+${c}=${m2}, ${m1}+${m2}=${top} ✓`]),
          });
        return inp(`${T(lang, 'Setiap kotak = jumlah dua kotak di bawahnya. Berapa angka paling atas?', 'Each block = the two blocks below it added. What is the top number?')}${pyramidHTML([[a, b, c], ['', ''], [null]])}`, top, {
          explain: `${a} + ${b} = ${m1}, ${b} + ${c} = ${m2}, ${m1} + ${m2} = ${top}`,
          how: T(lang,
            [`Isi baris tengah dulu: ${a} + ${b} = ${m1} dan ${b} + ${c} = ${m2}.`, `Puncak = ${m1} + ${m2} = ${top}.`],
            [`Fill the middle row first: ${a} + ${b} = ${m1} and ${b} + ${c} = ${m2}.`, `Top = ${m1} + ${m2} = ${top}.`]),
        });
      },
      function magicTriangle(lang, d) {
        // [sudut A,B,C, tengah AB,BC,CA, jumlah sisi]
        const sol = pick([[1, 2, 3, 6, 4, 5, 9], [1, 3, 5, 6, 2, 4, 10], [2, 4, 6, 5, 1, 3, 11], [4, 5, 6, 3, 1, 2, 12]]);
        const S = sol[6], vals = sol.slice(0, 6);
        const ask = R(3, 5), show = vals.map((v, i) => (i === ask ? null : i < 3 ? v : ''));
        return inp(`${T(lang, `Segitiga ajaib: isi angka 1–6 sehingga <b>setiap sisi berjumlah ${S}</b>. Berapa angka <b>?</b>`, `Magic triangle: use 1–6 so that <b>every side adds up to ${S}</b>. What goes in <b>?</b>`)}${triangleHTML(show)}`, vals[ask], {
          explain: T(lang, `Sudut-sudutnya ${vals[0]}, ${vals[1]}, ${vals[2]}. Tengah: ${vals[3]}, ${vals[4]}, ${vals[5]}.`, `Corners ${vals[0]}, ${vals[1]}, ${vals[2]}. Middles: ${vals[3]}, ${vals[4]}, ${vals[5]}.`),
          how: (() => {
            const [p, q] = [[0, 1], [1, 2], [2, 0]][ask - 3], u = vals[p], w = vals[q];
            return T(lang,
              [`? ada di sisi antara sudut ${u} dan ${w}.`, `${u} + ? + ${w} = ${S}, jadi ? = ${S} − ${u} − ${w} = ${vals[ask]}.`,
                `Isian lengkap: sudut ${vals[0]}, ${vals[1]}, ${vals[2]}; tengah ${vals[3]}, ${vals[4]}, ${vals[5]} — setiap sisi = ${S} ✓`],
              [`? sits on the side between corners ${u} and ${w}.`, `${u} + ? + ${w} = ${S}, so ? = ${S} − ${u} − ${w} = ${vals[ask]}.`,
                `Full answer: corners ${vals[0]}, ${vals[1]}, ${vals[2]}; middles ${vals[3]}, ${vals[4]}, ${vals[5]} — every side = ${S} ✓`]);
          })(),
        });
      },
      function digitSum(lang, d) {
        const k = R(3, 8), list = Array.from({ length: k }, (_, i) => (i + 1) * 10 + (k - i - 1));
        return inp(T(lang, `Ada berapa bilangan <b>2-angka</b> yang jumlah angka-angkanya <b>${k}</b>? (contoh: ${k === 3 ? '21 → 2 + 1 = 3' : `${list[0]} → 1 + ${k - 1} = ${k}`})`,
          `How many <b>2-digit</b> numbers have digits that add up to <b>${k}</b>? (e.g. ${k === 3 ? '21 → 2 + 1 = 3' : `${list[0]} → 1 + ${k - 1} = ${k}`})`), k, {
          hint: T(lang, 'Buat daftar dengan teratur: mulai dari puluhan 1, 2, 3, ...', 'Make an organised list: tens digit 1, 2, 3, ...'),
          explain: list.join(', '),
          how: T(lang,
            [`Buat daftar teratur, puluhan 1, 2, 3, … (puluhan tidak boleh 0):`, `${list.join(', ')}.`, `Berhenti di ${k}0 karena puluhan sudah ${k}. Ada ${k} bilangan.`],
            [`Make an organised list, tens digit 1, 2, 3, … (the tens digit cannot be 0):`, `${list.join(', ')}.`, `Stop at ${k}0 because the tens digit is already ${k}. That is ${k} numbers.`]),
        });
      },
    ],
  };

  /* =========================================================
     TAHAP 2 — dua langkah, hitung cerdas, logika
     ========================================================= */
  const S2 = {
    easy: [
      function compensate(lang, d) {
        const base = pick(d <= 2 ? [99, 98] : [99, 98, 199, 198]), b = R(23, 79), r = 100 * Math.ceil(base / 100) - base;
        return inp(`${T(lang, 'Hitung cerdas di kepala:', 'Do it in your head:')}${eq(`${base} + ${b} = ?`)}`, base + b, {
          hint: T(lang, `${base} itu hampir ${base + r}!`, `${base} is almost ${base + r}!`),
          explain: `${base + r} + ${b} − ${r} = ${base + b}`,
          how: T(lang,
            [`${base} hampir ${base + r} (kurang ${r}).`, `Tambah yang mudah dulu: ${base + r} + ${b} = ${base + r + b}.`, `Tadi kelebihan ${r}, jadi kurangi: ${base + r + b} − ${r} = ${base + b}.`],
            [`${base} is almost ${base + r} (${r} short).`, `Add the easy way first: ${base + r} + ${b} = ${base + r + b}.`, `That was ${r} too many, so take it off: ${base + r + b} − ${r} = ${base + b}.`]),
        });
      },
      function makeTen(lang, d) {
        const a = R(1, 9), b = R(1, 9), extra = d >= 3 ? [R(11, 25)] : [];
        const nums = shuffle([a, 10 - a, b, 10 - b, ...extra]);
        const tot = 20 + (extra[0] || 0);
        return inp(`${T(lang, 'Cari pasangan yang jumlahnya 10!', 'Find pairs that make 10!')}${eq(`${nums.join(' + ')} = ?`)}`, tot, {
          explain: `(${a} + ${10 - a}) + (${b} + ${10 - b})${extra.length ? ` + ${extra[0]}` : ''} = ${tot}`,
          how: T(lang,
            [`Cari pasangan 10: ${a} + ${10 - a} = 10 dan ${b} + ${10 - b} = 10.`, `10 + 10 = 20${extra.length ? `, lalu 20 + ${extra[0]} = ${tot}` : ''}.`],
            [`Find pairs that make 10: ${a} + ${10 - a} = 10 and ${b} + ${10 - b} = 10.`, `10 + 10 = 20${extra.length ? `, then 20 + ${extra[0]} = ${tot}` : ''}.`]),
        });
      },
      function money(lang, d) {
        const pay = pick(d <= 2 ? [5000, 10000] : [10000, 20000]), price = R(2, pay / 500 - 1) * 500;
        const nm = pick(NAMES), thing = pick(T(lang, ['roti', 'es krim', 'buku tulis', 'jus'], ['some bread', 'an ice cream', 'a notebook', 'a juice']));
        return inp(T(lang, `${nm} membeli ${thing} seharga <b>${rp(price, lang)}</b> dan membayar dengan uang <b>${rp(pay, lang)}</b>. Berapa rupiah kembaliannya?`,
          `${nm} buys ${thing} for <b>${rp(price, lang)}</b> and pays with <b>${rp(pay, lang)}</b>. How much change (in rupiah)?`), pay - price, {
          explain: `${nf(pay, lang)} − ${nf(price, lang)} = ${nf(pay - price, lang)}`,
          how: T(lang,
            ['Kembalian = uang yang dibayar − harga.', `${nf(pay, lang)} − ${nf(price, lang)} = ${nf(pay - price, lang)}.`, `Cek dengan menghitung naik: ${nf(price, lang)} + ${nf(pay - price, lang)} = ${nf(pay, lang)} ✓`],
            ['Change = money paid − price.', `${nf(pay, lang)} − ${nf(price, lang)} = ${nf(pay - price, lang)}.`, `Check by counting up: ${nf(price, lang)} + ${nf(pay - price, lang)} = ${nf(pay, lang)} ✓`]),
        });
      },
      function doubleHalf(lang, d) {
        const dbl = chance(0.5), n = dbl ? R(12, 45 + d * 5) : R(6, 30 + d * 4) * 2;
        return inp(T(lang, `Berapa <b>${dbl ? 'dua kali lipat' : 'setengah'}</b> dari ${n}?`, `What is <b>${dbl ? 'double' : 'half of'}</b> ${n}?`), dbl ? n * 2 : n / 2, {
          explain: dbl ? `${n} + ${n} = ${n * 2}` : `${n / 2} + ${n / 2} = ${n}`,
          how: (() => {
            const t = Math.floor(n / 10) * 10, o = n % 10;
            return dbl
              ? T(lang, [`Dua kali lipat = ${n} + ${n}. Pecah puluhan dan satuan.`, `${t} + ${t} = ${2 * t}, ${o} + ${o} = ${2 * o}.`, `${2 * t} + ${2 * o} = ${2 * n}.`],
                [`Double = ${n} + ${n}. Split into tens and ones.`, `${t} + ${t} = ${2 * t}, ${o} + ${o} = ${2 * o}.`, `${2 * t} + ${2 * o} = ${2 * n}.`])
              : T(lang, [`Setengah = bagi 2 sama rata. Pecah puluhan dan satuan.`, `Setengah dari ${t} = ${t / 2}, setengah dari ${o} = ${o / 2}.`, `${t / 2} + ${o / 2} = ${n / 2}. Cek: ${n / 2} + ${n / 2} = ${n} ✓`],
                [`Half = split into 2 equal parts. Split into tens and ones.`, `Half of ${t} = ${t / 2}, half of ${o} = ${o / 2}.`, `${t / 2} + ${o / 2} = ${n / 2}. Check: ${n / 2} + ${n / 2} = ${n} ✓`]);
          })(),
        });
      },
      function skip25(lang, d) {
        const step = pick([25, 50, 20, 5]), start = step * R(1, 4);
        const s = Array.from({ length: 5 }, (_, i) => start + step * i), hole = R(2, 4);
        return inp(`${T(lang, 'Hitung loncat! Berapa yang hilang?', 'Skip counting! What is missing?')}${seqHTML(s.map((v, i) => (i === hole ? null : v)))}`, s[hole], {
          explain: T(lang, `Loncat ${step}.`, `Jump by ${step}.`),
          how: T(lang,
            [`Lihat dua angka pertama: ${s[0]} → ${s[1]}, loncat ${step}.`, `Yang hilang = ${s[hole - 1]} + ${step} = ${s[hole]}.`, ...(hole < 4 ? [`Cek: ${s[hole]} + ${step} = ${s[hole + 1]} ✓`] : [])],
            [`Look at the first two: ${s[0]} → ${s[1]}, jumps of ${step}.`, `Missing = ${s[hole - 1]} + ${step} = ${s[hole]}.`, ...(hole < 4 ? [`Check: ${s[hole]} + ${step} = ${s[hole + 1]} ✓`] : [])]),
        });
      },
      function missing3(lang, d) {
        const a = R(10, 40), x = R(5, 35), c = R(10, 40), tot = a + x + c;
        return inp(`${Q(lang).box}${eq(`${a} + ${BOX} + ${c} = ${tot}`)}`, x, {
          explain: `${a} + ${c} = ${a + c}, ${tot} − ${a + c} = ${x}`,
          how: T(lang,
            [`Jumlahkan dulu yang sudah diketahui: ${a} + ${c} = ${a + c}.`, `Kotak = ${tot} − ${a + c} = ${x}.`, `Cek: ${a} + ${x} + ${c} = ${tot} ✓`],
            [`First add the numbers you know: ${a} + ${c} = ${a + c}.`, `Box = ${tot} − ${a + c} = ${x}.`, `Check: ${a} + ${x} + ${c} = ${tot} ✓`]),
        });
      },
      function word2easy(lang, d) {
        const nm = pick(NAMES), a = R(15, 40), b = R(10, 30);
        return inp(T(lang, `Di bus ada <b>${a + b} penumpang</b>. Di halte pertama <b>${b} orang turun</b> dan <b>${a > 20 ? 7 : 12} orang naik</b>. Berapa penumpang sekarang?`,
          `There are <b>${a + b} people</b> on a bus. At the first stop <b>${b} get off</b> and <b>${a > 20 ? 7 : 12} get on</b>. How many people are on the bus now?`), a + (a > 20 ? 7 : 12), {
          explain: `${a + b} − ${b} = ${a}, ${a} + ${a > 20 ? 7 : 12} = ${a + (a > 20 ? 7 : 12)}`,
          how: (() => {
            const k = a > 20 ? 7 : 12;
            return T(lang,
              [`Mulai: ${a + b} penumpang.`, `${b} turun → kurang: ${a + b} − ${b} = ${a}.`, `${k} naik → tambah: ${a} + ${k} = ${a + k}.`],
              [`Start: ${a + b} people.`, `${b} get off → take away: ${a + b} − ${b} = ${a}.`, `${k} get on → add: ${a} + ${k} = ${a + k}.`]);
          })(),
        });
      },
    ],
    stretch: [
      function order3(lang, d) {
        const ns = shuffle([...NAMES]).slice(0, 3); // urutan: paling tinggi → paling pendek
        const [x, y, z] = ns;
        const s1 = chance(0.5) ? T(lang, `${x} lebih tinggi dari ${y}.`, `${x} is taller than ${y}.`) : T(lang, `${y} lebih pendek dari ${x}.`, `${y} is shorter than ${x}.`);
        const s2 = chance(0.5) ? T(lang, `${z} lebih pendek dari ${y}.`, `${z} is shorter than ${y}.`) : T(lang, `${y} lebih tinggi dari ${z}.`, `${y} is taller than ${z}.`);
        const tallest = chance(0.5);
        return ch(`${chance(0.5) ? `${s1} ${s2}` : `${s2} ${s1}`} ${T(lang, `Siapa yang <b>paling ${tallest ? 'tinggi' : 'pendek'}</b>?`, `Who is the <b>${tallest ? 'tallest' : 'shortest'}</b>?`)}`,
          ns, tallest ? x : z, { hint: T(lang, 'Gambar mereka berjajar!', 'Draw them in a line!'), explain: T(lang, `Urutan: ${x} > ${y} > ${z}`, `Order: ${x} > ${y} > ${z}`),
            how: T(lang,
              [`Ubah setiap kalimat jadi "lebih tinggi": ${x} lebih tinggi dari ${y}; ${y} lebih tinggi dari ${z}.`, `Susun dari tinggi ke pendek: ${x} → ${y} → ${z}.`, `Jadi paling ${tallest ? 'tinggi' : 'pendek'}: ${tallest ? x : z}.`],
              [`Turn each sentence into "taller than": ${x} is taller than ${y}; ${y} is taller than ${z}.`, `Line them up tallest to shortest: ${x} → ${y} → ${z}.`, `So the ${tallest ? 'tallest' : 'shortest'} is ${tallest ? x : z}.`]) });
      },
      function workBack(lang, d) {
        const x = R(5, 30), a = R(5, 20), b = R(3, 15), res = x + a - b;
        return inp(T(lang, `Aku memikirkan sebuah bilangan. Aku <b>tambah ${a}</b>, lalu <b>kurangi ${b}</b>. Hasilnya <b>${res}</b>. Berapa bilanganku?`,
          `I think of a number. I <b>add ${a}</b>, then <b>take away ${b}</b>. I get <b>${res}</b>. What was my number?`), x, {
          hint: T(lang, 'Kerjakan mundur dari akhir!', 'Work backwards from the end!'),
          explain: `${res} + ${b} = ${res + b}, ${res + b} − ${a} = ${x}`,
          how: T(lang,
            [`Kerjakan mundur dari ${res} dan balik setiap langkah.`, `Terakhir dikurangi ${b} → tambah balik: ${res} + ${b} = ${res + b}.`, `Sebelumnya ditambah ${a} → kurangi balik: ${res + b} − ${a} = ${x}.`, `Cek: ${x} + ${a} − ${b} = ${res} ✓`],
            [`Work backwards from ${res} and undo each step.`, `Last step was −${b} → add it back: ${res} + ${b} = ${res + b}.`, `Before that was +${a} → take it off: ${res + b} − ${a} = ${x}.`, `Check: ${x} + ${a} − ${b} = ${res} ✓`]),
        });
      },
      function gauss(lang, d) {
        const n = pick(d <= 3 ? [10, 10, 12] : [12, 20]);
        return inp(`${T(lang, 'Jumlahkan dengan cerdas:', 'Add them the smart way:')}${eq(`1 + 2 + 3 + … + ${n} = ?`)}`, (n * (n + 1)) / 2, {
          hint: T(lang, `Pasangkan: 1 + ${n}, 2 + ${n - 1}, ...`, `Pair them: 1 + ${n}, 2 + ${n - 1}, ...`),
          explain: T(lang, `${n / 2} pasang, setiap pasang = ${n + 1}. Jadi ${n / 2} × ${n + 1} = ${(n * (n + 1)) / 2}`, `${n / 2} pairs, each = ${n + 1}. So ${n / 2} × ${n + 1} = ${(n * (n + 1)) / 2}`),
          how: T(lang,
            [`Pasangkan ujung dengan ujung: 1 + ${n} = ${n + 1}, 2 + ${n - 1} = ${n + 1}, 3 + ${n - 2} = ${n + 1}, …`, `Ada ${n} bilangan → ${n / 2} pasang, setiap pasang ${n + 1}.`, `${n / 2} × ${n + 1} = ${(n * (n + 1)) / 2}.`],
            [`Pair the ends: 1 + ${n} = ${n + 1}, 2 + ${n - 1} = ${n + 1}, 3 + ${n - 2} = ${n + 1}, …`, `${n} numbers → ${n / 2} pairs, each worth ${n + 1}.`, `${n / 2} × ${n + 1} = ${(n * (n + 1)) / 2}.`]),
        });
      },
    ],
    challenge: [
      function ageSum(lang, d) {
        const [A, B] = twoNames(), a = R(7, 10), b = R(30, 40), y = R(2, 6), tgt = a + b + 2 * y;
        return inp(T(lang, `Umur ${A} <b>${a} tahun</b>. Umur ayah ${A} <b>${b} tahun</b>. Berapa tahun lagi jumlah umur mereka menjadi <b>${tgt}</b>?`,
          `${A} is <b>${a}</b> years old and ${A}'s dad is <b>${b}</b>. In how many years will their ages add up to <b>${tgt}</b>?`), y, {
          hint: T(lang, 'Setiap tahun, jumlah umur mereka bertambah berapa?', 'Each year, how much does the total grow?'),
          explain: T(lang, `Sekarang ${a + b}. Kurang ${tgt - a - b}. Setiap tahun bertambah 2 → ${y} tahun.`, `Now ${a + b}. Need ${tgt - a - b} more. It grows by 2 each year → ${y} years.`),
          how: T(lang,
            [`Jumlah umur sekarang: ${a} + ${b} = ${a + b}.`, `Masih kurang: ${tgt} − ${a + b} = ${tgt - a - b}.`, `Setiap tahun ${A} +1 dan ayah +1 → jumlahnya naik 2.`, `${tgt - a - b} ÷ 2 = ${y} tahun.`, `Cek: ${a + y} + ${b + y} = ${tgt} ✓`],
            [`Ages now: ${a} + ${b} = ${a + b}.`, `Still needed: ${tgt} − ${a + b} = ${tgt - a - b}.`, `Each year ${A} gets 1 older and so does Dad → the total grows by 2.`, `${tgt - a - b} ÷ 2 = ${y} years.`, `Check: ${a + y} + ${b + y} = ${tgt} ✓`]),
        });
      },
      function shareDiff(lang, d) {
        const [A, B] = twoNames(), b = R(6, 20), diff = pick([2, 4, 6, 8]), a = b + diff, it = item(lang);
        return inp(T(lang, `${A} dan ${B} punya <b>${a + b} ${it.n}</b> bersama-sama. ${A} punya <b>${diff} lebih banyak</b> dari ${B}. Berapa ${it.n} milik ${A}?`,
          `${A} and ${B} have <b>${a + b} ${it.n}</b> altogether. ${A} has <b>${diff} more</b> than ${B}. How many does ${A} have?`), a, {
          hint: T(lang, 'Gambar dua batang: punya A lebih panjang sedikit.', "Draw two bars: A's bar is a bit longer."),
          explain: T(lang, `${a + b} − ${diff} = ${a + b - diff}, dibagi 2 = ${b} (punya ${B}). ${A}: ${b} + ${diff} = ${a}`, `${a + b} − ${diff} = ${a + b - diff}, half is ${b} (${B}). ${A}: ${b} + ${diff} = ${a}`),
          how: T(lang,
            [`Gambar 2 batang: batang ${A} lebih panjang ${diff}.`, `Potong kelebihannya: ${a + b} − ${diff} = ${a + b - diff}. Sekarang kedua batang sama.`, `${a + b - diff} ÷ 2 = ${b} → punya ${B}.`, `${A} = ${b} + ${diff} = ${a}. Cek: ${a} + ${b} = ${a + b} ✓`],
            [`Draw 2 bars: ${A}'s bar is ${diff} longer.`, `Cut off the extra: ${a + b} − ${diff} = ${a + b - diff}. Now the bars are equal.`, `${a + b - diff} ÷ 2 = ${b} → that's ${B}.`, `${A} = ${b} + ${diff} = ${a}. Check: ${a} + ${b} = ${a + b} ✓`]),
        });
      },
      function coinWays(lang, d) {
        const N = pick([1000, 1500, 2000, 2500]);
        const ways = [];
        for (let f = 0; f * 500 <= N; f++) { const r = N - f * 500; if (r % 200 === 0) ways.push(`${f}×500 + ${r / 200}×200`); }
        return inp(T(lang, `Kamu punya banyak koin <b>Rp 200</b> dan <b>Rp 500</b>. Ada berapa cara membayar tepat <b>${rp(N, lang)}</b>?`,
          `You have lots of <b>Rp 200</b> and <b>Rp 500</b> coins. How many ways can you pay exactly <b>${rp(N, lang)}</b>?`), ways.length, {
          hint: T(lang, 'Buat daftar: pakai 0 koin 500, 1 koin 500, 2 koin 500, ...', 'Make a list: 0 coins of 500, 1 coin, 2 coins, ...'),
          explain: ways.join(' · '),
          how: (() => {
            const rows = [];
            for (let f = 0; f * 500 <= N; f++) {
              const r = N - f * 500;
              rows.push(r % 200 === 0 ? T(lang, `${f} koin 500 → sisa ${nf(r, lang)} = ${r / 200} koin 200 ✓`, `${f} × 500 → ${nf(r, lang)} left = ${r / 200} coins of 200 ✓`)
                : T(lang, `${f} koin 500 → sisa ${nf(r, lang)}, tidak bisa dengan koin 200 ✗`, `${f} × 500 → ${nf(r, lang)} left, can't make it with 200s ✗`));
            }
            return [T(lang, 'Buat daftar teratur menurut banyaknya koin 500:', 'Make an organised list by the number of 500 coins:'), ...rows,
              T(lang, `Ada ${ways.length} cara.`, `That is ${ways.length} ways.`)];
          })(),
        });
      },
      (lang, d) => S1.challenge[0](lang, 5),
    ],
  };

  /* =========================================================
     TAHAP 3 — teka-teki perkalian (dia sudah hafal perkalian)
     ========================================================= */
  const ANIM = [
    ['ayam', 'chickens', '🐔', 2], ['bebek', 'ducks', '🦆', 2], ['kucing', 'cats', '🐱', 4], ['sapi', 'cows', '🐮', 4],
    ['semut', 'ants', '🐜', 6], ['laba-laba', 'spiders', '🕷️', 8],
  ];
  const S3 = {
    easy: [
      function legs(lang, d) {
        const [i, e, em, k] = pick(d <= 2 ? ANIM.slice(0, 4) : ANIM), n = R(3, 9);
        return inp(T(lang, `Ada <b>${n} ${i}</b> ${em}. Berapa jumlah semua kakinya?`, `There are <b>${n} ${e}</b> ${em}. How many legs altogether?`), n * k, {
          explain: `${n} × ${k} = ${n * k}`,
          how: T(lang,
            [`Setiap ${i} punya ${k} kaki.`, `${n} ekor × ${k} kaki = ${n * k}.`, `(Hitung loncat ${k}: ${skipList(k, n)}.)`],
            [`Each one has ${k} legs.`, `${n} animals × ${k} legs = ${n * k}.`, `(Skip count by ${k}: ${skipList(k, n)}.)`]),
        });
      },
      function array(lang, d) {
        const r = R(2, 6), c = R(3, 7), [, , e] = pick(IT);
        return inp(`${T(lang, `Ada <b>${r} baris</b>, setiap baris ada <b>${c}</b>. Berapa semuanya?`, `There are <b>${r} rows</b> with <b>${c}</b> in each row. How many in total?`)}`, r * c, {
          visual: dotsHTML(r, c, e), explain: `${r} × ${c} = ${r * c}`,
          how: T(lang,
            [`${r} baris, setiap baris ${c} → ${c} sebanyak ${r} kali.`, `${r} × ${c} = ${r * c}. (Hitung loncat: ${skipList(c, r)}.)`],
            [`${r} rows of ${c} → ${c}, ${r} times.`, `${r} × ${c} = ${r * c}. (Skip count: ${skipList(c, r)}.)`]),
        });
      },
      function groups(lang, d) {
        const g = R(3, 9), n = R(3, 9), it = item(lang);
        return inp(T(lang, `Ada <b>${g} kotak</b>. Setiap kotak berisi <b>${n} ${it.n}</b>. Berapa ${it.n} semuanya?`, `There are <b>${g} boxes</b> with <b>${n} ${it.n}</b> in each. How many ${it.n} in all?`), g * n, {
          explain: `${g} × ${n} = ${g * n}`,
          how: T(lang,
            [`${g} kotak, setiap kotak ${n} → kelompok yang sama besar → kali.`, `${g} × ${n} = ${g * n}.`],
            [`${g} boxes with ${n} in each → equal groups → multiply.`, `${g} × ${n} = ${g * n}.`]),
        });
      },
      function skipMissing(lang, d) {
        const t = R(3, 9), s = Array.from({ length: 6 }, (_, i) => t * (i + 1)), hole = R(2, 5);
        return inp(`${T(lang, 'Berapa yang hilang?', 'What is missing?')}${seqHTML(s.map((v, i) => (i === hole ? null : v)))}`, s[hole], {
          explain: T(lang, `Kelipatan ${t}.`, `Multiples of ${t}.`),
          how: T(lang,
            [`Selisihnya selalu ${t} → ini perkalian ${t}.`, `Angka ke-${hole + 1} = ${hole + 1} × ${t} = ${s[hole]}.`],
            [`The gap is always ${t} → it is the ${t} times table.`, `Number ${hole + 1} = ${hole + 1} × ${t} = ${s[hole]}.`]),
        });
      },
      function missingFactor(lang, d) {
        const a = R(3, 9), x = R(2, 9);
        return inp(`${Q(lang).box}${eq(chance(0.5) ? `${BOX} × ${a} = ${a * x}` : `${a} × ${BOX} = ${a * x}`)}`, x, { explain: `${a} × ${x} = ${a * x}`,
          how: T(lang, [`Pikirkan perkalian ${a}: ${a} × berapa = ${a * x}?`, `${a} × ${x} = ${a * x}, jadi kotak = ${x}.`, `(Ini sama dengan ${a * x} ÷ ${a} = ${x}.)`],
            [`Think of the ${a} times table: ${a} × what = ${a * x}?`, `${a} × ${x} = ${a * x}, so the box is ${x}.`, `(This is the same as ${a * x} ÷ ${a} = ${x}.)`]) });
      },
      function doubling(lang, d) {
        const a = R(2, 6), s = [a, a * 2, a * 4, a * 8, a * 16];
        return inp(`${T(lang, 'Lanjutkan polanya!', 'What comes next?')}${seqHTML([...s.slice(0, 4), null])}`, s[4], {
          explain: T(lang, 'Setiap bilangan dikali 2 (dua kali lipat).', 'Each number is doubled (× 2).'),
          how: T(lang,
            [`${s.slice(0, 4).join(' → ')}: setiap kali dikali 2.`, `${s[3]} × 2 = ${s[3]} + ${s[3]} = ${s[4]}.`],
            [`${s.slice(0, 4).join(' → ')}: each time × 2.`, `${s[3]} × 2 = ${s[3]} + ${s[3]} = ${s[4]}.`]),
        });
      },
      function compare(lang, d) {
        let a, b, c, e;
        do { a = R(3, 9); b = R(3, 9); c = R(3, 9); e = R(3, 9); } while (a * b === c * e);
        const L = `${a} × ${b}`, Rr = `${c} × ${e}`;
        return ch(T(lang, 'Mana yang lebih besar?', 'Which is bigger?'), [L, Rr], a * b > c * e ? L : Rr, {
          explain: `${L} = ${a * b}, ${Rr} = ${c * e}`,
          how: T(lang,
            [`Hitung keduanya: ${L} = ${a * b} dan ${Rr} = ${c * e}.`, `${Math.max(a * b, c * e)} lebih besar dari ${Math.min(a * b, c * e)}, jadi jawabannya ${a * b > c * e ? L : Rr}.`],
            [`Work out both: ${L} = ${a * b} and ${Rr} = ${c * e}.`, `${Math.max(a * b, c * e)} is bigger than ${Math.min(a * b, c * e)}, so the answer is ${a * b > c * e ? L : Rr}.`]),
        });
      },
    ],
    stretch: [
      function legsMix(lang, d) {
        const A = pick(ANIM.slice(0, 2)), B = pick(ANIM.slice(2, 4)), a = R(2, 7), b = R(2, 6);
        return inp(T(lang, `Di kebun ada <b>${a} ${A[0]}</b> ${A[2]} dan <b>${b} ${B[0]}</b> ${B[2]}. Berapa jumlah semua kakinya?`,
          `On a farm there are <b>${a} ${A[1]}</b> ${A[2]} and <b>${b} ${B[1]}</b> ${B[2]}. How many legs altogether?`), a * 2 + b * 4, {
          explain: `${a} × 2 = ${a * 2}, ${b} × 4 = ${b * 4}, ${a * 2} + ${b * 4} = ${a * 2 + b * 4}`,
          how: T(lang,
            [`Kaki ${A[0]} 2: ${a} × 2 = ${a * 2}.`, `Kaki ${B[0]} 4: ${b} × 4 = ${b * 4}.`, `Jumlahkan: ${a * 2} + ${b * 4} = ${a * 2 + b * 4}.`],
            [`${A[1][0].toUpperCase() + A[1].slice(1)} have 2 legs: ${a} × 2 = ${a * 2}.`, `${B[1][0].toUpperCase() + B[1].slice(1)} have 4 legs: ${b} × 4 = ${b * 4}.`, `Add them: ${a * 2} + ${b * 4} = ${a * 2 + b * 4}.`]),
        });
      },
      function shop(lang, d) {
        const n = R(2, 5), price = pick([1000, 1500, 2000, 2500, 3000]), pay = Math.ceil((n * price + 1) / 10000) * 10000;
        const thing = T(lang, pick(['pensil', 'penghapus', 'buku tulis']), pick(['pencils', 'erasers', 'notebooks']));
        return inp(T(lang, `Harga 1 ${thing} <b>${rp(price, lang)}</b>. Kamu membeli <b>${n}</b> dan membayar <b>${rp(pay, lang)}</b>. Berapa kembaliannya?`,
          `One of these ${thing} costs <b>${rp(price, lang)}</b>. You buy <b>${n}</b> and pay <b>${rp(pay, lang)}</b>. How much change?`), pay - n * price, {
          explain: `${n} × ${nf(price, lang)} = ${nf(n * price, lang)}, ${nf(pay, lang)} − ${nf(n * price, lang)} = ${nf(pay - n * price, lang)}`,
          how: T(lang,
            [`Langkah 1 — total harga: ${n} × ${nf(price, lang)} = ${nf(n * price, lang)}.`, `Langkah 2 — kembalian: ${nf(pay, lang)} − ${nf(n * price, lang)} = ${nf(pay - n * price, lang)}.`],
            [`Step 1 — total cost: ${n} × ${nf(price, lang)} = ${nf(n * price, lang)}.`, `Step 2 — change: ${nf(pay, lang)} − ${nf(n * price, lang)} = ${nf(pay - n * price, lang)}.`]),
        });
      },
      function share(lang, d) {
        const k = R(2, 6), each = R(2, 8), tot = k * each, it = item(lang);
        return inp(T(lang, `<b>${tot} ${it.n}</b> dibagi sama rata untuk <b>${k} anak</b>. Setiap anak mendapat berapa?`, `<b>${tot} ${it.n}</b> are shared equally by <b>${k} children</b>. How many does each child get?`), each, {
          hint: T(lang, `${k} × ? = ${tot}`, `${k} × ? = ${tot}`), explain: `${k} × ${each} = ${tot}`,
          how: T(lang,
            [`Bagi sama rata → cari ${k} × ? = ${tot}.`, `Hitung loncat ${k}: ${skipList(k, each)} → ${each} loncatan.`, `Jadi setiap anak mendapat ${each} (${tot} ÷ ${k} = ${each}).`],
            [`Share equally → find ${k} × ? = ${tot}.`, `Skip count by ${k}: ${skipList(k, each)} → ${each} jumps.`, `So each child gets ${each} (${tot} ÷ ${k} = ${each}).`]),
        });
      },
    ],
    challenge: [
      function chickRabbit(lang, d) {
        const H = R(4, 9), rb = R(1, H - 1), L = 2 * H + 2 * rb;
        return inp(T(lang, `Ada ayam 🐔 dan kelinci 🐰. Jumlah kepalanya <b>${H}</b> dan jumlah kakinya <b>${L}</b>. Berapa ekor <b>kelinci</b>?`,
          `There are chickens 🐔 and rabbits 🐰. There are <b>${H} heads</b> and <b>${L} legs</b>. How many <b>rabbits</b>?`), rb, {
          hint: T(lang, 'Coba: kalau semuanya ayam, berapa kakinya?', 'Try: if they were all chickens, how many legs?'),
          explain: T(lang, `Semua ayam: ${H} × 2 = ${2 * H} kaki. Kurang ${L - 2 * H}. Setiap kelinci +2 kaki → ${rb} kelinci.`, `All chickens: ${H} × 2 = ${2 * H} legs. ${L - 2 * H} short. Each rabbit adds 2 → ${rb} rabbits.`),
          how: T(lang,
            [`Bayangkan semuanya ayam: ${H} × 2 = ${2 * H} kaki.`, `Seharusnya ${L} kaki, jadi kurang ${L} − ${2 * H} = ${L - 2 * H}.`, 'Mengganti 1 ayam dengan 1 kelinci menambah 2 kaki.',
              `${L - 2 * H} ÷ 2 = ${rb} kelinci (dan ${H - rb} ayam).`, `Cek: ${H - rb} × 2 + ${rb} × 4 = ${2 * (H - rb)} + ${4 * rb} = ${L} ✓`],
            [`Pretend they are all chickens: ${H} × 2 = ${2 * H} legs.`, `We need ${L} legs, so we are ${L} − ${2 * H} = ${L - 2 * H} short.`, 'Swapping 1 chicken for 1 rabbit adds 2 legs.',
              `${L - 2 * H} ÷ 2 = ${rb} rabbits (and ${H - rb} chickens).`, `Check: ${H - rb} × 2 + ${rb} × 4 = ${2 * (H - rb)} + ${4 * rb} = ${L} ✓`]),
        });
      },
      function squares(lang, d) {
        const n = d <= 3 ? 2 : pick([2, 3]);
        return inp(T(lang, 'Ada berapa <b>persegi</b> (semua ukuran) pada gambar ini?', 'How many <b>squares</b> (of every size) are in this picture?'), n === 2 ? 5 : 14, {
          visual: squareGridSVG(n),
          hint: T(lang, 'Jangan lupa persegi yang besar!', "Don't forget the big squares!"),
          explain: n === 2 ? T(lang, '4 kecil + 1 besar = 5', '4 small + 1 big = 5') : T(lang, '9 kecil + 4 sedang + 1 besar = 14', '9 small + 4 medium + 1 big = 14'),
          how: n === 2
            ? T(lang, ['Hitung per ukuran supaya tidak ada yang terlewat.', 'Persegi kecil (1 kotak): 4.', 'Persegi besar (2×2, seluruh gambar): 1.', 'Total: 4 + 1 = 5.'],
              ['Count one size at a time so none are missed.', 'Small squares (1 box): 4.', 'Big square (2×2, the whole picture): 1.', 'Total: 4 + 1 = 5.'])
            : T(lang, ['Hitung per ukuran supaya tidak ada yang terlewat.', 'Persegi kecil (1×1): 3 × 3 = 9.', 'Persegi sedang (2×2): kiri-atas, kanan-atas, kiri-bawah, kanan-bawah = 4.', 'Persegi besar (3×3): 1.', 'Total: 9 + 4 + 1 = 14.'],
              ['Count one size at a time so none are missed.', 'Small squares (1×1): 3 × 3 = 9.', 'Medium squares (2×2): top-left, top-right, bottom-left, bottom-right = 4.', 'Big square (3×3): 1.', 'Total: 9 + 4 + 1 = 14.']),
        });
      },
      function handshake(lang, d) {
        const k = R(3, 6);
        return inp(T(lang, `<b>${k} teman</b> bertemu. Setiap orang bersalaman <b>satu kali</b> dengan setiap teman lainnya. Berapa kali salaman terjadi?`,
          `<b>${k} friends</b> meet. Everyone shakes hands <b>once</b> with everyone else. How many handshakes?`), (k * (k - 1)) / 2, {
          hint: T(lang, 'Gambar titik untuk setiap orang, lalu tarik garis.', 'Draw a dot for each person and join them with lines.'),
          explain: Array.from({ length: k - 1 }, (_, i) => k - 1 - i).join(' + ') + ` = ${(k * (k - 1)) / 2}`,
          how: T(lang,
            [`Orang ke-1 bersalaman dengan ${k - 1} orang lain.`, `Orang ke-2 sudah salaman dengan orang ke-1, jadi tinggal ${k - 2} salaman baru.`,
              `Begitu seterusnya: ${Array.from({ length: k - 1 }, (_, i) => k - 1 - i).join(' + ')} = ${(k * (k - 1)) / 2}.`],
            [`Person 1 shakes hands with ${k - 1} others.`, `Person 2 already shook hands with person 1, so only ${k - 2} new handshakes.`,
              `Keep going: ${Array.from({ length: k - 1 }, (_, i) => k - 1 - i).join(' + ')} = ${(k * (k - 1)) / 2}.`]),
        });
      },
    ],
  };

  /* =========================================================
     RENCANA 15 HARI
     ========================================================= */
  const WEEKS = [
    { n: 1, stage: S1, title: 'Teka-teki Tambah & Kurang', en: 'Adding & Subtracting Puzzles', icon: '🧩', color: '#58cc02', dark: '#58a700',
      tables: [2, 3, 4, 5, 10], facts: 20, target: 5 },
    { n: 2, stage: S2, title: 'Dua Langkah & Hitung Cerdas', en: 'Two Steps & Smart Mental Math', icon: '🧠', color: '#1cb0f6', dark: '#1899d6',
      tables: [6, 7, 8, 9], facts: 25, target: 4 },
    { n: 3, stage: S3, title: 'Teka-teki Perkalian', en: 'Multiplication Puzzles', icon: '✖️', color: '#ce82ff', dark: '#a568cc',
      tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], facts: 30, target: 4 },
  ];
  const DAYNAMES = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
  const WORDS = [
    ['jumlah', 'sum'], ['selisih', 'difference'], ['pola', 'pattern'], ['ganjil · genap', 'odd · even'], ['angka · bilangan', 'digit · number'],
    ['kembalian', 'change (money)'], ['dua kali lipat', 'double'], ['setengah', 'half'], ['lebih dari · kurang dari', 'more than · less than'], ['paling tinggi', 'tallest'],
    ['hasil kali', 'product'], ['kelipatan', 'multiple'], ['baris · kolom', 'row · column'], ['dibagi sama rata', 'shared equally'], ['kaki', 'legs'],
  ];
  const MISSIONS = [
    ['Hitung semua kursi di rumah. Berapa kursi kalau ditambah 1 kursi untuk tamu?', 'Count all the chairs at home. How many with 1 extra chair for a guest?'],
    ['Jumlahkan umur semua orang di rumah!', 'Add up the ages of everyone at home!'],
    ['Cari 5 pola di sekitar rumah (ubin, baju, pagar). Gambar satu!', 'Find 5 patterns around the house (tiles, clothes, fences). Draw one!'],
    ['Lihat nomor-nomor rumah di jalanmu: ganjil di satu sisi, genap di sisi lain?', 'Look at the house numbers on your street: are odd and even on different sides?'],
    ['Main tebak angka 1–100 dengan keluarga ("lebih besar / lebih kecil").', 'Play guess-my-number 1–100 with your family ("higher / lower").'],
    ['Ikut belanja: hitung kembalian sebelum kasir memberikannya.', 'Go shopping: work out the change before the cashier gives it.'],
    ['Bantu memasak: resep untuk 2 orang, berapa takaran untuk 4 orang?', 'Help cook: a recipe is for 2 people — how much for 4 people?'],
    ['Potong kue / roti jadi setengah, lalu setengahnya lagi. Jadi berapa bagian?', 'Cut a cake or bread in half, then in half again. How many pieces?'],
    ['Dalam perjalanan, jumlahkan angka pada plat nomor mobil.', 'On a car ride, add up the digits on car number plates.'],
    ['Buat 3 soal cerita sendiri, lalu tanyakan ke Ayah/Ibu!', 'Make up 3 story problems and quiz Mom or Dad!'],
    ['Hitung semua kaki di rumah: orang, hewan, kursi, meja!', 'Count all the legs at home: people, pets, chairs, tables!'],
    ['Cari benda yang tersusun dalam baris & kolom (telur, jendela, ubin). Hitung dengan perkalian!', 'Find things in rows & columns (eggs, windows, tiles). Count them with multiplication!'],
    ['Bagi camilan sama rata untuk semua orang di rumah.', 'Share a snack equally with everyone at home.'],
    ['Uang saku Rp 2.000 sehari. Berapa dalam 1 minggu? 2 minggu?', 'Pocket money is Rp 2,000 a day. How much in 1 week? 2 weeks?'],
    ['Pesta Juara! Ajari keluargamu 1 trik matematika yang kamu pelajari.', 'Champion party! Teach your family 1 math trick you learned.'],
  ];

  function drillFacts(week, seedN) {
    return withSeed(seedN * 104729 + 17, () => {
      const W = WEEKS[week - 1], all = [];
      for (const t of W.tables) for (let b = 2; b <= 10; b++) all.push(chance(0.5) ? [t, b] : [b, t]);
      const seen = new Set(), out = [];
      for (const [a, b] of shuffle(all)) {
        const k = `${a}x${b}`;
        if (seen.has(k) || (a === 10 && b === 10)) continue;
        seen.add(k); out.push({ a, b, ans: a * b });
        if (out.length >= W.facts) break;
      }
      return out;
    });
  }

  /** Semua isi satu hari (n = 1..15). Selalu sama untuk n yang sama. */
  function getDay(n) {
    const week = Math.ceil(n / 5), di = (n - 1) % 5, d = di + 1, W = WEEKS[week - 1], friday = di === 4;
    const counts = friday ? [5, 2, 3] : [7, 2, 1];
    const questions = withSeed(n * 7919 + 3, () => {
      const pickN = (pool, k) => {
        const out = [];
        let bag = [];
        while (out.length < k) { if (!bag.length) bag = shuffle(pool); out.push(bag.pop()); }
        return out;
      };
      const plan = [
        ...pickN(W.stage.easy, counts[0]).map((g) => [g, 'easy']),
        ...pickN(W.stage.stretch, counts[1]).map((g) => [g, 'stretch']),
        ...pickN(W.stage.challenge, counts[2]).map((g) => [g, 'challenge']),
      ];
      return plan.map(([g, tier], i) => ({ ...g(i % 2 ? 'en' : 'id', d), tier, lang: i % 2 ? 'en' : 'id' }));
    });
    return {
      n, week, d, friday, W, dayName: DAYNAMES[di],
      word: WORDS[n - 1], mission: MISSIONS[n - 1],
      facts: drillFacts(week, n), target: W.target, questions,
    };
  }

  window.JH.HOLIDAY = { WEEKS, getDay, DAYS: 15 };
})();
