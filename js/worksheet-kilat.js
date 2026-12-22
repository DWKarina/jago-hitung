/* Jago Hitung — Lembar Kilat: 100 fakta perkalian/pembagian per halaman A4.
   Dua cara memakai: (1) berhenti setelah 1 menit dan hitung yang benar, atau
   (2) kerjakan semua 100 dan catat waktunya. Soal tetap (seed), jadi bisa dicetak ulang. */
(() => {
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  let childName = '';
  try { childName = (JSON.parse(localStorage.getItem('jagohitung_v1') || '{}').name || '').replace(/[<>&"]/g, ''); } catch (e) { /* abaikan */ }
  if (childName === 'Jagoan') childName = '';

  const ALL = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  const SETS = [
    { id: 'A', title: 'Tabel 2, 3, 4, 5, 10', note: 'Minggu 1 Liburan', tables: [2, 3, 4, 5, 10], op: 'x', color: '#58cc02', target: 6 },
    { id: 'B', title: 'Tabel 6, 7, 8, 9', note: 'Minggu 2 Liburan', tables: [6, 7, 8, 9], op: 'x', color: '#1cb0f6', target: 7 },
    { id: 'C', title: 'Semua tabel 2–10', note: 'Minggu 3 Liburan', tables: ALL, op: 'x', color: '#ce82ff', target: 7 },
    { id: 'D', title: 'Pembagian 2–10', note: 'Fondasi FPB & KPK', tables: ALL, op: 'd', color: '#00b8a9', target: 8 },
    { id: 'E', title: 'Kali & Bagi campur', note: 'Tantangan olimpiade', tables: ALL, op: 'm', color: '#ff9600', target: 8 },
  ];
  const VARIANTS = 5;

  function mulberry32(a) {
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** 100 soal: semua pasangan tabel × 2..10 diulang bergiliran, diacak, tanpa soal sama berurutan. */
  function facts(set, v) {
    const rnd = mulberry32(set.id.charCodeAt(0) * 9973 + v * 131);
    const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const seenK = new Set(), pairs = [];
    for (const t of set.tables) for (const o of ALL) { const k = `${Math.min(t, o)}x${Math.max(t, o)}`; if (!seenK.has(k)) { seenK.add(k); pairs.push([t, o]); } }
    const out = [];
    let bag = [];
    while (out.length < 100) {
      if (!bag.length) bag = shuffle(pairs.slice());
      let k = bag.length - 1;
      const recent = new Set(out.slice(-8).map((f) => f.key));
      while (k > 0 && recent.has(`${Math.min(...bag[k])}x${Math.max(...bag[k])}`)) k--;
      let [t, o] = bag.splice(k, 1)[0];
      if (rnd() < 0.5) [t, o] = [o, t];
      const div = set.op === 'd' || (set.op === 'm' && rnd() < 0.5);
      out.push(div ? { text: `${t * o} ÷ ${t}`, ans: o, key: `${Math.min(t, o)}x${Math.max(t, o)}` }
        : { text: `${t} × ${o}`, ans: t * o, key: `${Math.min(t, o)}x${Math.max(t, o)}` });
    }
    return out;
  }

  const head = (set, v, sub) => `<header class="head">
      <div class="brand">🧮 Jago Hitung<small>Lembar Kilat · ${sub}</small></div>
      <div class="day-badge"><b>${set ? `${set.id}${v}` : '📈'}</b><span>${set ? `Set ${set.id} · lembar ${v}` : 'Catatan'}</span></div></header>`;

  function sheetHTML(set, v) {
    const F = facts(set, v);
    const cells = F.map((f, i) => `<div class="kf"><span class="kn">${i + 1}</span><span class="kt">${f.text} =</span><span class="ka"></span></div>`).join('');
    return `<section class="sheet" style="--c:${set.color}">${head(set, v, `${set.note}`)}
      <div class="title-row"><h1>⚡ ${set.title}</h1><span class="en">100 soal · 100 facts</span></div>
      <div class="name-row"><span>Nama: <i>${childName}</i></span><span>Tanggal: <i></i></span></div>
      <div class="k-how"><div><b>⏱️ Cara 1 · 1 menit</b>Stop di 1 menit. Benar: <i></i></div>
        <div><b>🏁 Cara 2 · selesaikan</b>Waktu: <i></i> Benar: <i></i>/100</div>
        <div><b>🎯 Target</b>Selesai &lt; ${set.target} menit, semua benar</div></div>
      <div class="kgrid">${cells}</div>
      <footer class="foot">Baca dari kiri ke kanan. Lewati yang sulit, kembali nanti. Lingkari soal yang lambat untuk dilatih di aplikasi (mode 🎯).</footer></section>`;
  }

  function logHTML() {
    const rows = Array.from({ length: 22 }, (_, i) => `<tr><td>${i + 1}</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('');
    return `<section class="sheet" style="--c:#ff9600">${head(null, 0, 'catatan kecepatan')}
      <div class="title-row"><h1>📈 Catatan Kecepatan</h1><span class="en">Speed log: makin hari makin cepat!</span></div>
      <div class="name-row"><span>Nama: <i>${childName}</i></span></div>
      <table class="klog"><tr><th>#</th><th>Tanggal</th><th>Lembar</th><th>Benar dalam 1 menit</th><th>Waktu 100 soal</th><th>Benar /100</th><th>Paraf</th></tr>${rows}</table>
      <div class="k-tips"><b>Tips untuk orang tua</b>
        <ul><li>Cukup 1 lembar sehari, 5–10 menit. Bandingkan dengan dirinya sendiri, bukan dengan anak lain.</li>
        <li>Pakai lembar yang berbeda (A1, A2, A3…) supaya ia tidak menghafal urutan jawaban.</li>
        <li>Soal yang salah atau lambat: ucapkan keras-keras 3 kali ("tujuh kali delapan, lima puluh enam"), lalu latih di aplikasi, tab ⏱️ Kilat → 🎯 Yang lambat.</li>
        <li>Pindah ke set berikutnya kalau sudah 2 kali selesai di bawah target dengan semua benar.</li></ul></div></section>`;
  }

  function keyHTML(list) {
    const blocks = list.map(([set, v]) => {
      const F = facts(set, v);
      return `<div class="kkey"><h3 style="--c:${set.color}">${set.id}${v} · ${set.title}</h3>
        <div class="kkgrid">${F.map((f, i) => `<span><small>${i + 1}</small>${f.ans}</span>`).join('')}</div></div>`;
    });
    const pages = [];
    for (let i = 0; i < blocks.length; i += 4) pages.push(blocks.slice(i, i + 4).join(''));
    return pages.map((p) => `<section class="sheet key"><header class="head"><div class="brand">🔑 Kunci Jawaban Lembar Kilat<small>untuk orang tua · baca dari kiri ke kanan</small></div></header>
      <div class="kkeys">${p}</div></section>`).join('');
  }

  const setSel = $('set'), varSel = $('var');
  setSel.innerHTML = '<option value="all">Semua set (A–E)</option>' + SETS.map((s) => `<option value="${s.id}">Set ${s.id} · ${s.title}</option>`).join('');
  varSel.innerHTML = '<option value="all">Semua lembar</option>' + Array.from({ length: VARIANTS }, (_, i) => `<option value="${i + 1}">Lembar ${i + 1}</option>`).join('');
  const ps = params.get('set'), pv = params.get('v');
  setSel.value = SETS.some((s) => s.id === ps) ? ps : 'all';
  varSel.value = pv && +pv >= 1 && +pv <= VARIANTS ? pv : 'all';
  if (params.get('key') === '0') $('key').checked = false;

  function render() {
    const sv = setSel.value, vv = varSel.value;
    const sets = sv === 'all' ? SETS : SETS.filter((s) => s.id === sv);
    // "Semua set + semua lembar" = 3 lembar per set (15 halaman); satu set = 5 lembar.
    const vs = vv !== 'all' ? [Number(vv)] : sv === 'all' ? [1, 2, 3] : [1, 2, 3, 4, 5];
    const list = sets.flatMap((s) => vs.map((v) => [s, v]));
    $('sheets').innerHTML = list.map(([s, v]) => sheetHTML(s, v)).join('') + logHTML() + ($('key').checked ? keyHTML(list) : '');
    document.title = `Jago Hitung — Lembar Kilat ${sv === 'all' ? '' : sv}${vv === 'all' ? '' : vv}`.trim();
    const u = new URL(location.href);
    u.searchParams.set('set', sv); u.searchParams.set('v', vv);
    history.replaceState(null, '', u);
  }
  [setSel, varSel, $('key')].forEach((el) => el.addEventListener('change', render));
  $('print').addEventListener('click', () => window.print());
  render();
})();
