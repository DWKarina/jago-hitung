/* =========================================================
   Jago Hitung — Bagian "Fondasi FPB & KPK" (untuk kelas 3)
   Urutan: perkalian acak → pembagian → kelipatan → faktor →
   bilangan prima → faktor persekutuan → kelipatan persekutuan →
   FPB & KPK (metode daftar, belum pohon faktor) → soal cerita.
   Ditambah Tes Kesiapan 6 soal dan jadwal 14 hari (15–20 menit/hari).
   Memakai helper dari questions.js (R, pick, chance, shuffle, gcd, lcm,
   isPrime, factors, inp, ch, eq, BOX, NAMES, ITEMS, twoNames).
   ========================================================= */
(() => {
  const YN = ['Ya', 'Tidak'];
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const mults = (t, n) => Array.from({ length: n }, (_, i) => t * (i + 1));
  const list = (arr) => arr.join(', ');
  const seq = (arr) => `<div class="seq">${arr.map((v) => (v === null ? '<span class="box">?</span>' : `<span class="seq-item">${v}</span>`)).join('')}</div>`;
  const pairsOf = (n) => factors(n).filter((d) => d * d <= n).map((d) => `${d} × ${n / d}`);
  const factorWhy = (n) => `Pasangan perkalian ${n}: ${list(pairsOf(n))}. Jadi faktor ${n}: <b>${list(factors(n))}</b>.`;
  const common = (a, b) => factors(a).filter((d) => b % d === 0);
  // Pilihan berupa daftar bilangan: jawaban benar + pengecoh yang berbeda
  function listChoice(q, correct, wrongs, o) {
    const c = list(correct), seen = new Set([c]), opts = [c];
    for (const w of wrongs) { const s = list(w); if (w.length && !seen.has(s)) { seen.add(s); opts.push(s); } if (opts.length === 4) break; }
    return ch(q, opts, c, o);
  }
  const item = () => pick(ITEMS);

  /* ---------- 1. Perkalian acak 1–10 ---------- */
  function kaliFact(a, b) {
    return inp(eq(`${a} × ${b} = ?`), a * b, { explain: `Hitung loncat ${b} sebanyak ${a} kali: ${list(mults(b, a))}.`, how: stepsMul(a, b) });
  }
  function kaliMissing(a, b, left) {
    return inp(eq(left ? `${BOX} × ${a} = ${a * b}` : `${a} × ${BOX} = ${a * b}`), b, {
      explain: `Pikirkan perkalian ${a}: ${a} × ${b} = ${a * b}. Jadi kotak = ${b}.`,
      how: [`Pikirkan perkalian ${a}: ${a} × berapa = ${a * b}?`, `Hitung loncat ${a}: ${list(mults(a, b))} → ${b} loncatan.`, `${a} × ${b} = ${a * b}, jadi kotak = ${b}.`, `(Sama dengan ${a * b} ÷ ${a} = ${b}.)`],
    });
  }
  function genKaliAcak(l) {
    const a = pick(l === 1 ? [2, 3, 4, 5, 10] : l === 2 ? range(2, 9) : [6, 7, 8, 9]);
    const b = R(l === 3 ? 3 : 2, 10);
    const t = R(0, l === 1 ? 1 : 3);
    if (t === 0) return kaliFact(chance(0.5) ? a : b, chance(0.5) ? b : a);
    if (t === 1) return kaliMissing(a, b, false);
    if (t === 3) return kaliMissing(a, b, true);
    const good = `${a} × ${b}`, set = new Set([good]), opts = [good];
    for (const [x, y] of shuffle([[a, b + 1], [a + 1, b], [a, b - 1], [a - 1, b], [a + 1, b + 1]])) {
      const s = `${x} × ${y}`;
      if (x >= 1 && y >= 1 && x * y !== a * b && !set.has(s)) { set.add(s); opts.push(s); }
      if (opts.length === 4) break;
    }
    return ch(`Mana yang hasilnya <b>${a * b}</b>?`, opts, good, { explain: `${a} × ${b} = ${a * b}.`, how: ['Hitung setiap pilihan:', ...opts.map((o) => { const [x, y] = o.split(' × ').map(Number); return `${o} = ${x * y}${x * y === a * b ? ' ✓' : ''}`; }), `Yang hasilnya ${a * b}: ${good}.`] });
  }

  /* ---------- 2. Pembagian (habis & bersisa) ---------- */
  function habisDibagi(n, a) {
    const q = Math.floor(n / a), s = n % a;
    return ch(`Apakah <b>${n}</b> habis dibagi <b>${a}</b>?`, YN, s === 0 ? 'Ya' : 'Tidak', {
      explain: s === 0 ? `${a} × ${q} = ${n}, tidak ada sisa. Jadi habis dibagi.` : `${a} × ${q} = ${a * q}, lalu ${n} − ${a * q} = ${s}. Ada sisa ${s}, jadi tidak habis dibagi.`,
    });
  }
  function bagiFact(a, q) {
    return inp(eq(`${a * q} ÷ ${a} = ?`), q, { how: stepsDiv(a * q, a), explain: `Pembagian adalah kebalikan perkalian. Cari ${a} × ? = ${a * q} → ${a} × ${q} = ${a * q}. Jadi ${q}.` });
  }
  function genBagiDasar(l) {
    const a = pick(l === 1 ? [2, 3, 4, 5, 10] : range(2, 9)), q = R(2, l === 1 ? 6 : 10), c = a * q, s = R(1, a - 1);
    const t = R(0, l === 1 ? 2 : l === 2 ? 4 : 5);
    if (t === 0)
      return inp(`Karena <b>${a} × ${q} = ${c}</b>, maka:${eq(`${c} ÷ ${a} = ?`)}`, q, {
        explain: `Pembagian adalah kebalikan perkalian. Dari ${a} × ${q} = ${c}, kita tahu ${c} dibagi ${a} hasilnya ${q}. Jadi ${c} ÷ ${a} = ${q}.`,
      });
    if (t === 1) return bagiFact(a, q);
    if (t === 2) return habisDibagi(chance(0.5) ? c : c + s, a);
    if (t === 3)
      return inp(`${eq(`${c + s} ÷ ${a} = ${q} sisa ?`)}`, s, { explain: `Cari perkalian ${a} terdekat yang tidak lebih dari ${c + s}: ${a} × ${q} = ${c}. Sisanya ${c + s} − ${c} = ${s}.` });
    const [nm, e] = item();
    if (t === 4)
      return inp(`${e} Ada <b>${c} ${nm}</b> dibagi sama banyak kepada <b>${a} anak</b>. Setiap anak mendapat berapa?`, q, {
        explain: `Dibagi sama banyak, jadi pakai pembagian: ${c} ÷ ${a}. Pikirkan: ${a} × berapa = ${c}? ${a} × ${q} = ${c}. Jadi setiap anak mendapat ${q}.`,
      });
    return inp(`${e} Ada <b>${c + s} ${nm}</b> dibagi sama banyak kepada <b>${a} anak</b>. Setiap anak mendapat ${q}. Berapa <b>sisanya</b>?`, s, {
      explain: `Setiap anak mendapat ${q}, jadi yang terbagi: ${a} anak × ${q} = ${c}. Sisa = semua − yang terbagi: ${c + s} − ${c} = ${s}. Cek: sisa ${s} lebih kecil dari ${a}, jadi tidak bisa dibagi lagi.`,
    });
  }

  /* ---------- 3. Kelipatan ---------- */
  function limaKelipatan(t) {
    const good = mults(t, 5);
    const w1 = [...good]; w1[3] = good[3] + 1;
    return listChoice(`Lima kelipatan pertama dari <b>${t}</b> adalah…`, good,
      shuffle([range(1, 5), w1, mults(t, 6).slice(1), range(t, t + 4)]), {
        explain: `Hitung loncat ${t}, mulai dari ${t}: ${list(good)}.`,
      });
  }
  function genKelipatan(l) {
    const t = pick(l === 1 ? [2, 3, 4, 5, 10] : l === 2 ? range(2, 9) : range(3, 12));
    const ty = R(0, l === 1 ? 2 : l === 2 ? 4 : 5);
    if (ty === 0) {
      const s = mults(t, 6), h = R(1, 5);
      return inp(`Kelipatan ${t}. Berapa yang hilang?${seq(s.map((v, i) => (i === h ? null : v)))}`, s[h], {
        explain: `Kelipatan ${t}: tambah ${t} terus. ${s[h - 1]} + ${t} = ${s[h]}.`,
      });
    }
    if (ty === 1) return limaKelipatan(t);
    if (ty === 2) {
      const k = R(3, 9), n = chance(0.5) ? t * k : t * k + R(1, t - 1 || 1);
      const yes = n % t === 0;
      return ch(`Apakah <b>${n}</b> termasuk kelipatan <b>${t}</b>?`, YN, yes ? 'Ya' : 'Tidak', {
        explain: yes ? `${t} × ${n / t} = ${n}, jadi ${n} kelipatan ${t}.` : `${t} × ${Math.floor(n / t)} = ${t * Math.floor(n / t)} dan ${t} × ${Math.floor(n / t) + 1} = ${t * (Math.floor(n / t) + 1)}. ${n} ada di antaranya, jadi bukan kelipatan ${t}.`,
      });
    }
    if (ty === 3) {
      const k = R(4, 9);
      return inp(`Berapa kelipatan <b>ke-${k}</b> dari ${t}?`, k * t, { explain: `Kelipatan ke-${k} = ${k} × ${t} = ${k * t}.` });
    }
    if (ty === 4) {
      const ms = shuffle(mults(t, 9)).slice(0, 3), bad = t * R(2, 8) + R(1, t - 1 || 1);
      return ch(`Mana yang <b>BUKAN</b> kelipatan ${t}?`, [...ms, bad], bad, {
        explain: `${list(ms)} ada di perkalian ${t}. ${bad} tidak (${bad} ÷ ${t} ada sisa).`,
      });
    }
    const N = R(20, 50), k = Math.floor(N / t);
    return inp(`Ada berapa kelipatan ${t} dari 1 sampai <b>${N}</b>?`, k, {
      explain: `Tulis: ${list(mults(t, k))}. Berikutnya ${t * (k + 1)} sudah lebih dari ${N}. Ada ${k}.`,
    });
  }

  /* ---------- 4. Faktor ---------- */
  function semuaFaktor(n) {
    const F = factors(n), mid = F.slice(1, -1);
    const miss = F.filter((d) => d !== pick(mid));
    const extra = [...F, pick(range(2, n - 1).filter((d) => n % d))].sort((x, y) => x - y);
    return listChoice(`Semua faktor dari <b>${n}</b> adalah…`, F, shuffle([miss, extra, mid.length >= 2 ? mid : [n, 2 * n, 3 * n], [n, 2 * n, 3 * n]]), {
      explain: factorWhy(n),
    });
  }
  function genFaktorDasar(l) {
    const n = pick(l === 1 ? [6, 8, 10, 12, 14, 15, 16, 18, 20] : l === 2 ? [12, 16, 18, 20, 24, 28, 30, 32, 36] : [24, 30, 36, 40, 42, 45, 48]);
    const F = factors(n), mid = F.slice(1, -1);
    const ty = R(0, l === 1 ? 2 : l === 2 ? 3 : 4);
    if (ty === 0) {
      const d = pick(mid);
      return inp(`Pasangan perkalian untuk ${n}:${eq(`${d} × ${BOX} = ${n}`)}`, n / d, { explain: factorWhy(n) });
    }
    if (ty === 1) {
      const k = chance(0.5) ? pick(mid) : pick(range(2, n - 1).filter((d) => n % d));
      return ch(`Apakah <b>${k}</b> faktor dari <b>${n}</b>?`, YN, n % k === 0 ? 'Ya' : 'Tidak', {
        explain: n % k === 0 ? `${k} × ${n / k} = ${n}, jadi ${k} membagi ${n} habis.` : `${n} ÷ ${k} ada sisa ${n % k}, jadi ${k} bukan faktor ${n}.`,
      });
    }
    if (ty === 2) return semuaFaktor(n);
    if (ty === 3) return inp(`Ada berapa faktor dari <b>${n}</b>?`, F.length, { explain: `${factorWhy(n)} Ada ${F.length}.` });
    return inp(`Berapa faktor <b>terbesar</b> dari ${n}, selain ${n} sendiri?`, F[F.length - 2], {
      explain: `${factorWhy(n)} Selain ${n}, yang terbesar ${F[F.length - 2]}.`,
    });
  }

  /* ---------- 5. Bilangan prima ---------- */
  const primeWhy = (n) => (n === 1 ? '1 hanya punya satu faktor (yaitu 1), jadi bukan prima.'
    : isPrime(n) ? `Faktor ${n} hanya 1 dan ${n}. Jadi prima.`
      : `${n} = ${factors(n)[1]} × ${n / factors(n)[1]}, jadi faktornya lebih dari dua (${list(factors(n))}). Bukan prima.`);
  function genPrimaDasar(l) {
    const max = l === 1 ? 20 : l === 2 ? 30 : 50;
    const ty = R(0, l === 1 ? 1 : l === 2 ? 2 : 3);
    if (ty === 0) {
      const n = R(l >= 2 ? 1 : 2, max);
      return ch(`Apakah <b>${n}</b> bilangan prima?`, YN, isPrime(n) ? 'Ya' : 'Tidak', { explain: primeWhy(n) });
    }
    if (ty === 1) {
      const p = pick(range(2, max).filter(isPrime));
      const comp = shuffle([...(l >= 2 ? [1] : []), ...range(4, max).filter((n) => !isPrime(n))]).slice(0, 3);
      return ch('Mana yang bilangan <b>prima</b>?', [p, ...comp], p, { explain: `${primeWhy(p)} Yang lain punya faktor lebih dari dua.` });
    }
    if (ty === 2) {
      const n = R(2, max - 8);
      let p = n + 1;
      const steps = [];
      while (!isPrime(p)) { steps.push(`${p} = ${factors(p)[1]} × ${p / factors(p)[1]} ✗`); p++; }
      return inp(`Berapa bilangan prima <b>pertama sesudah</b> ${n}?`, p, { explain: `Cek satu per satu: ${[...steps, `${p} hanya bisa dibagi 1 dan ${p} ✓`].join(', ')}.` });
    }
    const N = pick([10, 20, 30]), ps = range(2, N).filter(isPrime);
    return inp(`Ada berapa bilangan prima dari 1 sampai <b>${N}</b>?`, ps.length, {
      explain: `Coret 1, lalu coret kelipatan 2, 3, 5 (selain dirinya). Sisa: ${list(ps)} → ${ps.length} bilangan.`,
    });
  }

  /* ---------- 6. Faktor persekutuan ---------- */
  function pairWithCommon(pool, needGcd) {
    let a, b, g = 0;
    do { a = pick(pool); b = pick(pool); g = a === b ? 0 : gcd(a, b); } while (!g || (needGcd && g < 2));
    return a < b ? [a, b] : [b, a];
  }
  const fpbWhy = (a, b) => `Faktor ${a}: ${list(factors(a))}. Faktor ${b}: ${list(factors(b))}. Yang sama: <b>${list(common(a, b))}</b>.`;
  function genFaktorSama(l) {
    const [a, b] = pairWithCommon(l === 1 ? [4, 6, 8, 9, 10, 12, 15, 16, 18, 20] : l === 2 ? range(8, 30) : range(12, 48), l < 3);
    const C = common(a, b), show = l === 1;
    const lists = show ? `<p>Faktor ${a}: <b>${list(factors(a))}</b><br>Faktor ${b}: <b>${list(factors(b))}</b></p>` : '';
    const ty = R(0, 2);
    if (ty === 0)
      return inp(`${lists}Ada berapa <b>faktor persekutuan</b> (faktor yang sama) dari ${a} dan ${b}?`, C.length, { explain: `${fpbWhy(a, b)} Ada ${C.length}.` });
    if (ty === 1) {
      const onlyOne = [...factors(a), ...factors(b)].filter((d) => !C.includes(d));
      const k = C.length > 1 && (chance(0.5) || !onlyOne.length) ? pick(C.slice(1)) : pick(onlyOne.length ? onlyOne : C);
      return ch(`${lists}Apakah <b>${k}</b> faktor persekutuan dari ${a} dan ${b}?`, YN, C.includes(k) ? 'Ya' : 'Tidak', {
        explain: C.includes(k) ? `${k} membagi habis ${a} dan juga ${b}. ${fpbWhy(a, b)}` : `${k} hanya membagi habis salah satunya. ${fpbWhy(a, b)}`,
      });
    }
    const extra = [...C, pick(factors(a).concat(factors(b)).filter((d) => !C.includes(d)).concat([a * b]))].sort((x, y) => x - y);
    return listChoice(`${lists}Faktor persekutuan dari ${a} dan ${b} adalah…`, C, shuffle([factors(a), factors(b), extra, C.slice(0, -1)]), { explain: fpbWhy(a, b) });
  }

  /* ---------- 7. Kelipatan persekutuan ---------- */
  function lcmPair(l) {
    const pool = l === 1 ? range(2, 6) : l === 2 ? range(2, 9) : range(3, 12), cap = l === 1 ? 30 : l === 2 ? 45 : 72;
    let a, b;
    do { a = pick(pool); b = pick(pool); } while (a >= b || lcm(a, b) > cap || (l === 1 && b % a === 0));
    return [a, b];
  }
  const upTo = (t, lim) => mults(t, Math.floor(lim / t));
  const kpkWhy = (a, b) => { const L = lcm(a, b); return `Kelipatan ${a}: ${list(upTo(a, L))}. Kelipatan ${b}: ${list(upTo(b, L))}. Yang sama pertama kali: <b>${L}</b>.`; };
  function genKelipatanSama(l) {
    const [a, b] = lcmPair(l), L = lcm(a, b);
    const show = l === 1 ? `<p>Kelipatan ${a}: <b>${list(upTo(a, L + a))}</b>, …<br>Kelipatan ${b}: <b>${list(upTo(b, L + b))}</b>, …</p>` : '';
    const ty = R(0, l === 1 ? 1 : 2);
    if (ty === 0) return inp(`${show}Berapa kelipatan persekutuan <b>pertama</b> (terkecil) dari ${a} dan ${b}?`, L, { explain: kpkWhy(a, b) });
    if (ty === 1) {
      const n = chance(0.5) ? L * R(1, 2) : pick([a, b]) * R(2, 9);
      const yes = n % a === 0 && n % b === 0;
      return ch(`${show}Apakah <b>${n}</b> kelipatan persekutuan dari ${a} dan ${b}?`, YN, yes ? 'Ya' : 'Tidak', {
        explain: `${n} ${n % a ? 'bukan' : 'adalah'} kelipatan ${a}, dan ${n % b ? 'bukan' : 'adalah'} kelipatan ${b}. ${yes ? 'Dua-duanya, jadi Ya.' : 'Harus kelipatan keduanya, jadi Tidak.'}`,
      });
    }
    return inp(`Berapa kelipatan persekutuan <b>kedua</b> dari ${a} dan ${b}?`, 2 * L, {
      explain: `${kpkWhy(a, b)} Yang sama berikutnya: ${2 * L}.`,
    });
  }

  /* ---------- 8. FPB & KPK sederhana (metode daftar) ---------- */
  function fpbQ(a, b, show) {
    const lists = show ? `<p>Faktor ${a}: <b>${list(factors(a))}</b><br>Faktor ${b}: <b>${list(factors(b))}</b></p>` : '';
    return inp(`${lists}Berapa <b>FPB</b> dari ${a} dan ${b}?`, gcd(a, b), {
      explain: `${fpbWhy(a, b)} Ambil yang paling besar → FPB = ${gcd(a, b)}.`,
    });
  }
  function kpkQ(a, b, show) {
    const L = lcm(a, b);
    const lists = show ? `<p>Kelipatan ${a}: <b>${list(upTo(a, L + a))}</b>, …<br>Kelipatan ${b}: <b>${list(upTo(b, L + b))}</b>, …</p>` : '';
    return inp(`${lists}Berapa <b>KPK</b> dari ${a} dan ${b}?`, L, { explain: `${kpkWhy(a, b)} → KPK = ${L}.` });
  }
  function genFpbKpk(l) {
    if (chance(0.5)) {
      const [a, b] = pairWithCommon(l === 1 ? [4, 6, 8, 9, 10, 12, 15, 16, 18] : l === 2 ? range(8, 30) : range(12, 48), true);
      return fpbQ(a, b, l === 1);
    }
    const [a, b] = lcmPair(l);
    return kpkQ(a, b, l === 1);
  }

  /* ---------- 9. Soal cerita FPB & KPK ---------- */
  function genCeritaFK(l) {
    const kpk = chance(0.5);
    let text, ans, why;
    if (kpk) {
      const [a, b] = lcmPair(l), L = lcm(a, b), [A, B] = twoNames();
      text = pick([
        `🚦 Lampu merah berkedip setiap <b>${a} detik</b>, lampu hijau setiap <b>${b} detik</b>. Sekarang keduanya berkedip bersamaan. Berapa detik lagi mereka berkedip <b>bersamaan lagi</b>?`,
        `🏊 ${A} berenang setiap <b>${a} hari</b>, ${B} setiap <b>${b} hari</b>. Hari ini mereka berenang bersama. Berapa hari lagi mereka berenang <b>bersama lagi</b>?`,
        `🚌 Bus biru berangkat setiap <b>${a} menit</b>, bus kuning setiap <b>${b} menit</b>. Pukul 07.00 keduanya berangkat bersama. Berapa menit kemudian mereka berangkat <b>bersama lagi</b>?`,
      ]);
      ans = L;
      why = `Kata kunci "bersama lagi" → cari <b>KPK</b>. ${kpkWhy(a, b)}`;
    } else {
      const [x, y] = pairWithCommon(l === 1 ? [6, 8, 10, 12, 15, 16, 18, 20] : l === 2 ? range(10, 36) : range(16, 60), true), g = gcd(x, y);
      text = pick([
        `🍎 Ada <b>${x} apel</b> dan <b>${y} jeruk</b>. Semua buah dimasukkan ke kantong; setiap kantong isinya sama (apelnya sama banyak, jeruknya sama banyak). <b>Paling banyak</b> berapa kantong?`,
        `🎀 Pita merah <b>${x} cm</b> dan pita biru <b>${y} cm</b> dipotong menjadi potongan yang sama panjang tanpa sisa. <b>Paling panjang</b> berapa cm setiap potongan?`,
        `✏️ Ada <b>${x} pensil</b> dan <b>${y} buku</b>. Semuanya dibagikan sama rata kepada beberapa anak tanpa sisa. <b>Paling banyak</b> berapa anak?`,
      ]);
      ans = g;
      why = `Kata kunci "dibagi sama rata / paling banyak" → cari <b>FPB</b>. ${fpbWhy(x, y)} Yang terbesar: ${g}.`;
    }
    if (l <= 2 && chance(l === 1 ? 0.5 : 0.3))
      return ch(`${text}<p><b>Soal ini diselesaikan dengan FPB atau KPK?</b></p>`, ['FPB', 'KPK'], kpk ? 'KPK' : 'FPB', {
        explain: kpk ? 'Mencari kapan sesuatu terjadi bersamaan lagi → KPK (kelipatan).' : 'Membagi sama rata sebanyak-banyaknya / potongan terpanjang → FPB (faktor).',
      });
    return inp(text, ans, { explain: why });
  }

  /* ---------- Tes kesiapan (6 kemampuan dasar) ---------- */
  function readiness() {
    const big = () => R(6, 9);
    const n4 = (() => { const t = R(3, 6), k = R(3, 8); return [t * k + (chance(0.5) ? 0 : 1), t]; })();
    return [
      { ...kaliFact(big(), big()), skill: 'Perkalian acak', unit: 0 },
      { ...bagiFact(big(), R(3, 9)), skill: 'Pembagian', unit: 1 },
      { ...kaliMissing(big(), R(3, 9), false), skill: 'Perkalian dengan angka hilang', unit: 0 },
      { ...habisDibagi(n4[0], n4[1]), skill: 'Habis dibagi', unit: 1 },
      { ...limaKelipatan(R(3, 6)), skill: 'Kelipatan', unit: 2 },
      { ...semuaFaktor(pick([10, 12, 15, 18, 20])), skill: 'Faktor', unit: 3 },
    ].map((q) => (q.how ? q : { ...q, how: toSteps(q.explain) }));
  }

  // Soal tanpa q.how: pecah penjelasan menjadi langkah per kalimat
  const toSteps = (ex) => String(ex || '').split(/\.\s+(?=[A-Z0-9("'(]|<b>|Kata|Yang|Jadi|Cek)/).map((t, i, arr) => (i < arr.length - 1 ? `${t}.` : t)).filter((t) => t.trim());
  const withHow = (gen) => (l) => { const q = gen(l); if (!q.how && q.explain) q.how = toSteps(q.explain); return q; };

  const SECTION = {
    id: 'fondasi', title: 'Fondasi FPB & KPK', desc: 'Kali → bagi → kelipatan → faktor → prima → FPB & KPK', icon: '🧱', color: '#00b8a9', dark: '#00968a',
    units: [
      { id: 'f_kali', title: 'Perkalian Acak 1–10', icon: '✖️', gen: withHow(genKaliAcak) },
      { id: 'f_bagi', title: 'Pembagian', icon: '➗', gen: withHow(genBagiDasar) },
      { id: 'f_kelipatan', title: 'Kelipatan', icon: '🦘', gen: withHow(genKelipatan) },
      { id: 'f_faktor', title: 'Faktor', icon: '🧩', gen: withHow(genFaktorDasar) },
      { id: 'f_prima', title: 'Bilangan Prima', icon: '💎', gen: withHow(genPrimaDasar) },
      { id: 'f_fsama', title: 'Faktor Persekutuan', icon: '🤝', gen: withHow(genFaktorSama) },
      { id: 'f_ksama', title: 'Kelipatan Persekutuan', icon: '🔔', gen: withHow(genKelipatanSama) },
      { id: 'f_fpbkpk', title: 'FPB & KPK', icon: '🏅', gen: withHow(genFpbKpk) },
      { id: 'f_cerita', title: 'Soal Cerita FPB & KPK', icon: '📖', gen: withHow(genCeritaFK) },
    ],
  };
  // Jadwal 14 hari: [hari, indeks topik]
  const SCHEDULE = [['1–3', 0], ['4–5', 1], ['6–7', 2], ['8–9', 3], ['10', 4], ['11', 5], ['12', 6], ['13', 7], ['14', 8]];

  /* ---------- Lembar kerja 14 hari (soal tetap dari seed) ---------- */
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
  // [topik, level 5 soal pertama, level 3 soal berikutnya]
  const DAYPLAN = [null, [0, 1, 2], [0, 2, 2], [0, 2, 3], [1, 1, 2], [1, 2, 3], [2, 1, 2], [2, 2, 3], [3, 1, 2], [3, 2, 3], [4, 1, 3], [5, 1, 2], [6, 1, 2], [7, 1, 3], [8, 1, 3]];
  const DAYS = 14;
  function getDay(n) {
    if (n === 0) return withSeed(4242, () => ({ n: 0, title: 'Tes Kesiapan', icon: '📝', questions: readiness().map((q) => ({ ...q, tier: 'easy' })), facts: [] }));
    const [ui, l1, l2] = DAYPLAN[n], u = SECTION.units[ui];
    return withSeed(n * 7919 + 101, () => {
      const facts = Array.from({ length: 20 }, () => { const a = R(2, 10), b = R(2, 10); return { a, b, ans: a * b }; });
      const qs = [], seen = new Set();
      const add = (gen, lvl, tier) => {
        let q, g = 0;
        do q = gen(lvl); while (seen.has(q.q) && g++ < 30);
        seen.add(q.q);
        qs.push({ ...q, tier });
      };
      for (let i = 0; i < 8; i++) add(u.gen, i < 5 ? l1 : l2, i < 5 ? 'easy' : 'stretch');
      for (let i = 0; i < 2; i++) {
        const prev = ui > 0 ? SECTION.units[R(0, ui - 1)] : u;
        add(prev.gen, ui > 0 ? 2 : 3, ui > 0 ? 'review' : 'stretch');
      }
      const day = SCHEDULE.find(([d]) => { const [x, y] = d.split('–').map(Number); return n >= x && n <= (y || x); });
      return { n, title: u.title, icon: u.icon, unit: ui, range: day ? day[0] : String(n), facts, questions: qs };
    });
  }

  SECTIONS.splice(1, 0, SECTION); // sesudah Aritmatika
  window.JH.FONDASI = { SECTION, SCHEDULE, readiness, getDay, DAYS };
})();
