/* Jago Hitung — Lembar kerja A4: Liburan Lanjutan (10 hari × 2 sesi).
   Soal dari seed yang sama dengan aplikasi. Per hari 5 halaman:
   1 Contoh · 2 Pagi: model batang + kilat · 3 Pagi: soal cerita · 4 Sore: model batang + kilat · 5 Sore: soal cerita. */
(() => {
  const LJ = window.JH.LANJUT;
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  let childName = '';
  try { childName = (JSON.parse(localStorage.getItem('jagohitung_v1') || '{}').name || '').replace(/[<>&"]/g, ''); } catch (e) { /* abaikan */ }
  if (childName === 'Jagoan') childName = '';

  const sel = $('day');
  sel.innerHTML = '<option value="all">Semua 10 hari</option>' +
    Array.from({ length: LJ.DAYS }, (_, i) => { const D = LJ.getDay(i + 1); return `<option value="${i + 1}">Hari ${i + 1} · ${D.date} · ${D.T.id}</option>`; }).join('');
  const pv = params.get('day');
  sel.value = pv === 'all' || (+pv >= 1 && +pv <= LJ.DAYS) ? pv : '1';
  if (params.get('key') === '0') $('key').checked = false;

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /** 20 fakta kali & bagi campuran (tabel 2–10), tetap per hari/sesi. */
  function facts(n, s) {
    const rnd = mulberry32(n * 31337 + (s === 'sore' ? 77 : 7)), out = [], seen = [];
    while (out.length < 20) {
      const a = 2 + Math.floor(rnd() * 9), b = 2 + Math.floor(rnd() * 9), k = `${Math.min(a, b)}x${Math.max(a, b)}`;
      if (seen.slice(-8).includes(k) || (a === 10 && b === 10)) continue;
      seen.push(k);
      const div = s === 'sore' && rnd() < 0.5;
      out.push(div ? { t: `${a * b} ÷ ${a}`, ans: b } : { t: `${a} × ${b}`, ans: a * b });
    }
    return out;
  }

  const ansText = (q) => Number(q.answer).toLocaleString(q.lang === 'en' ? 'en-US' : 'id-ID');
  const head = (D, sub, badge) => `<header class="head"><div class="brand">🧮 Jago Hitung<small>Liburan Lanjutan · ${sub}</small></div>
      <div class="day-badge"><b>Hari ${D.n}</b><span>${badge}</span></div></header>`;
  const nameRow = (s) => `<div class="name-row"><span>Nama: <i>${childName}</i></span><span>Tanggal: <i></i></span><span>${s ? 'Mulai jam' : 'Paraf'}: <i></i></span></div>`;
  const STEPS4 = '<div class="lj4"><span>1 📖 Baca<small>Read</small></span><span>2 ✏️ Gambar<small>Draw</small></span><span>3 🧮 Hitung<small>Solve</small></span><span>4 ✅ Periksa<small>Check</small></span></div>';

  function exampleSheet(D) {
    const E = D.example;
    const steps = E.steps.map(([h, t, viz], i) => `<div class="lj-step"><div class="lj-sh"><span>${i + 1}</span>${h}</div><div class="lj-st">${t}</div>${viz ? `<div class="lj-viz">${viz}</div>` : ''}</div>`).join('');
    return `<section class="sheet lj" style="--c:${D.color}">
      ${head(D, 'Contoh soal · Worked example', D.date)}
      <div class="title-row"><h1>${D.T.icon} ${D.T.id}</h1><span class="en">${D.T.en}${D.last ? ' · Ujian Akhir Liburan 🏆' : ''}</span></div>
      <div class="lj-rule"><b>📌 Aturan hari ini · Today's rule:</b> ${D.T.rule[0]}<br><i>${D.T.rule[1]}</i></div>
      ${STEPS4}
      <div class="lj-exq"><small>👀 CONTOH · EXAMPLE — baca bersama sebelum mengerjakan tes!</small>${E.q}<div class="en">${E.en}</div></div>
      ${steps}
      <div class="lj-foot">Sudah paham? Ceritakan lagi langkah-langkahnya ke Ayah/Ibu dengan kata-katamu sendiri. ☐ Sudah</div>
    </section>`;
  }

  function barSheet(D, s) {
    const Ss = LJ.getSession(D.n, s), M = LJ.SESS[s];
    const qs = Ss.bar.map((q, i) => `<div class="ljq ${q.tier}"><div class="q-top"><span class="num">${i + 1}</span>${q.tier === 'stretch' ? '<span class="tier s">🔁 Ulangan</span>' : ''}<span class="flag">${q.lang === 'en' ? 'EN' : 'ID'}</span></div>
      <div class="q-text">${q.q}</div>${q.visual ? `<div class="lj-viz">${q.visual}</div>` : '<div class="lj-draw sm">✏️</div>'}
      <div class="ans-line">${q.lang === 'en' ? 'Answer' : 'Jawaban'}: <span></span></div></div>`).join('');
    const fx = facts(D.n, s).map((f) => `<div class="fact">${f.t} = <span></span></div>`).join('');
    return `<section class="sheet lj" style="--c:${D.color}">
      ${head(D, `${M.icon} ${M.id} · ${M.en}`, `${M.id} · 1/2`)}
      ${nameRow(true)}
      <h2>⚡ 1. Kilat 20 soal <small>· ${s === 'pagi' ? 'perkalian' : 'kali & bagi'} — secepat mungkin!</small></h2>
      <div class="facts lj-facts">${fx}</div>
      <div class="timer-row">⏱️ Waktu: ______ menit ______ detik &nbsp;&nbsp; Benar: ______ / 20</div>
      <h2>📊 2. Model Batang <small>· Bar models — lihat batangnya, cari yang ditanya (?)</small></h2>
      <div class="ljqs">${qs}</div>
    </section>`;
  }

  function testSheet(D, s) {
    const Ss = LJ.getSession(D.n, s), M = LJ.SESS[s], many = Ss.test.length > 4;
    const qs = Ss.test.map((q, i) => `<div class="ljt ${many ? 'many' : ''}"><div class="q-top"><span class="num">${i + 1}</span>
        <span class="tier ${q.tier === 'challenge' ? 'c' : 's'}">${q.type === D.type ? `${D.T.icon} ${D.T.id}` : `🔁 Ulangan: ${LJ.TYPES[q.type].id}`}</span><span class="flag">${q.lang === 'en' ? 'EN' : 'ID'}</span></div>
      <div class="q-text">${q.q}</div>
      <div class="lj-draw">✏️ ${q.lang === 'en' ? 'Bar model & working' : 'Model batang & cara'}</div>
      <div class="ans-line">${q.lang === 'en' ? 'Answer' : 'Jawaban'}: <span></span></div></div>`).join('');
    return `<section class="sheet lj lj-t" style="--c:${D.color}">
      ${head(D, `${M.icon} ${M.id} · Tes Soal Cerita`, `${M.id} · 2/2`)}
      <div class="title-row"><h1>📖 3. Tes Soal Cerita</h1><span class="en">Story test — ingat 4 langkah: Baca → Gambar → Hitung → Periksa</span></div>
      ${qs}
      <footer class="foot">Selesai! Beri bintang untuk dirimu: ☆ ☆ ☆ &nbsp;·&nbsp; Benar: ____ / ${Ss.test.length} &nbsp;·&nbsp; Paraf orang tua: ________</footer>
    </section>`;
  }

  function keyHTML(days) {
    const brief = (h) => { const t = h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,?!])/g, '$1').trim(); return t.length > 110 ? `${t.slice(0, 108)}…` : t; };
    const item = (q, label) => `<div class="kq"><div class="kq-head"><span class="kq-n">${label}</span><span class="kq-ans">${ansText(q)}</span></div>
      <div class="kq-q">${brief(q.q)}</div><ol class="kq-steps">${(q.how || []).map((st) => `<li>${st}</li>`).join('')}</ol></div>`;
    const blocks = days.map((n) => {
      const D = LJ.getDay(n);
      const sess = ['pagi', 'sore'].map((s) => {
        const Ss = LJ.getSession(n, s), M = LJ.SESS[s], fx = facts(n, s).map((f) => `${f.t}=<b>${f.ans}</b>`).join(' · ');
        return `<h4>${M.icon} ${M.id}</h4><div class="kq-grid">${Ss.bar.map((q, i) => item(q, `📊 ${i + 1}`)).join('')}${Ss.test.map((q, i) => item(q, `📖 ${i + 1}`)).join('')}</div>
          <p class="key-facts">⚡ ${fx}</p>`;
      }).join('');
      return `<div class="key-day"><h3>Hari ${n} · ${D.date} · ${D.T.icon} ${D.T.id} — contoh: <b>${D.example.answer.toLocaleString('id-ID')}</b></h3>${sess}</div>`;
    }).join('');
    return `<section class="sheet key"><header class="head"><div class="brand">🔑 Kunci Jawaban &amp; Langkah<small>Liburan Lanjutan · untuk orang tua</small></div></header>
      <p class="key-tip">Tip: kalau jawabannya salah, minta dia menunjukkan <b>model batangnya</b> dulu. Biasanya kesalahannya di langkah "Gambar", bukan di hitungan. 📊 = model batang, 📖 = soal cerita.</p>
      ${blocks}</section>`;
  }

  function render() {
    const v = sel.value, days = v === 'all' ? Array.from({ length: LJ.DAYS }, (_, i) => i + 1) : [Number(v)];
    const keyOnly = params.get('sheets') === '0';
    $('sheets').innerHTML = (keyOnly ? '' : days.map((n) => {
      const D = LJ.getDay(n);
      return exampleSheet(D) + barSheet(D, 'pagi') + testSheet(D, 'pagi') + barSheet(D, 'sore') + testSheet(D, 'sore');
    }).join('')) + ($('key').checked ? keyHTML(days) : '');
    document.title = `Jago Hitung — Liburan Lanjutan ${v === 'all' ? '(10 hari)' : `Hari ${v}`}`;
    const u = new URL(location.href);
    u.searchParams.set('day', v);
    history.replaceState(null, '', u);
  }
  sel.addEventListener('change', render);
  $('key').addEventListener('change', render);
  $('print').addEventListener('click', () => window.print());
  render();
})();
