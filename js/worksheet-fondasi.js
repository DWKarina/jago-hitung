/* Jago Hitung — Lembar kerja A4 "Fondasi FPB & KPK" (14 hari + Tes Kesiapan).
   Soal setiap hari dibuat dari seed tetap, jadi bisa dicetak ulang dengan isi yang sama. */
(() => {
  const F = window.JH.FONDASI;
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  let childName = '';
  try { childName = (JSON.parse(localStorage.getItem('jagohitung_v1') || '{}').name || '').replace(/[<>&"]/g, ''); } catch (e) { /* abaikan */ }
  if (childName === 'Jagoan') childName = '';
  const COLOR = F.SECTION.color;

  const sel = $('day');
  sel.innerHTML = '<option value="all">Semua (tes + 14 hari)</option><option value="0">📝 Tes Kesiapan</option>' +
    Array.from({ length: F.DAYS }, (_, i) => { const D = F.getDay(i + 1); return `<option value="${i + 1}">Hari ${i + 1} · ${D.title}</option>`; }).join('');
  const pv = params.get('day');
  sel.value = pv === 'all' || (pv !== null && +pv >= 0 && +pv <= F.DAYS) ? pv : 'all';
  if (params.get('key') === '0') $('key').checked = false;

  const TIER = { stretch: '<span class="tier s">💪 Agak sulit</span>', review: '<span class="tier r">🔁 Ulangan</span>' };
  const ansText = (q) => (q.kind === 'choice' ? q.answer : Number(q.answer).toLocaleString('id-ID'));

  function questionHTML(q, i) {
    const opts = q.kind === 'choice'
      ? `<div class="opts">${q.choices.map((c) => `<span><i></i>${c}</span>`).join('')}</div>`
      : '<div class="ans-line">Jawaban: <span></span></div>';
    return `<div class="q ${q.tier === 'stretch' ? 'stretch' : ''}">
      <div class="q-top"><span class="num">${i + 1}</span>${TIER[q.tier] || ''}${q.skill ? `<span class="flag">${q.skill}</span>` : ''}</div>
      <div class="q-text">${q.q}</div>
      ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      ${opts}</div>`;
  }

  function dayHTML(n) {
    const D = F.getDay(n);
    const head = `<header class="head">
        <div class="brand">🧮 Jago Hitung<small>Fondasi FPB &amp; KPK · kelas 3</small></div>
        <div class="day-badge"><b>${n ? `Hari ${n}` : 'Tes'}</b><span>${n ? `dari 14 · 15–20 menit` : 'Kesiapan · 6 soal'}</span></div>
      </header>
      <div class="title-row"><h1>${D.icon} ${D.title}</h1></div>
      <div class="name-row"><span>Nama: <i>${childName}</i></span><span>Tanggal: <i></i></span><span>Mulai jam: <i></i></span></div>`;
    if (!n) {
      return `<section class="sheet" style="--c:${COLOR}">${head}
        <div class="fri">📝 Kerjakan sendiri dulu, tanpa bantuan. Hasilnya untuk melihat kemampuan dasar mana yang perlu diperkuat.</div>
        <div class="qs">${D.questions.map(questionHTML).join('')}</div>
        <div class="score-box"><b>Kemampuan yang sudah dikuasai: ____ / 6</b><br>
          <span>☐ Perkalian acak &nbsp; ☐ Pembagian &nbsp; ☐ Perkalian angka hilang &nbsp; ☐ Habis dibagi &nbsp; ☐ Kelipatan &nbsp; ☐ Faktor</span></div>
        <footer class="foot">Paraf orang tua: ________</footer></section>`;
    }
    const facts = D.facts.map((f) => `<div class="fact">${f.a} × ${f.b} = <span></span></div>`).join('');
    return `<section class="sheet" style="--c:${COLOR}">${head}
      <h2>⚡ 1. Perkalian Acak <small>· tulis secepat mungkin, urutannya acak!</small></h2>
      <div class="facts">${facts}</div>
      <div class="timer-row">⏱️ Waktu: ______ menit ______ detik &nbsp;&nbsp; Benar: ______ / 20</div>
      <h2>🧩 2. Latihan: ${D.title} <small>· soal 9–10 adalah ulangan topik sebelumnya</small></h2>
      <div class="qs">${D.questions.map(questionHTML).join('')}</div>
      <div class="scratch">✏️ Coret-coret (tulis daftar faktor / kelipatan di sini)</div>
      <footer class="foot">Selesai! Beri bintang untuk dirimu: ☆ ☆ ☆ &nbsp;·&nbsp; Paraf orang tua: ________</footer>
    </section>`;
  }

  function keyHTML(days) {
    const brief = (h) => { const t = h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,?!])/g, '$1').trim(); return t.length > 90 ? `${t.slice(0, 88)}…` : t; };
    const blocks = days.map((n) => {
      const D = F.getDay(n);
      const items = D.questions.map((q, i) => {
        const steps = q.how || (q.explain ? [q.explain] : []);
        return `<div class="kq"><div class="kq-head"><span class="kq-n">${i + 1}${q.tier === 'stretch' ? ' 💪' : q.tier === 'review' ? ' 🔁' : ''}</span>
          <span class="kq-ans">${ansText(q)}</span></div>
          <div class="kq-q">${brief(q.q)}</div>
          <ol class="kq-steps">${steps.map((st) => `<li>${st}</li>`).join('')}</ol></div>`;
      }).join('');
      const facts = D.facts.length ? `<p class="key-facts">⚡ Perkalian: ${D.facts.map((f) => `${f.a}×${f.b}=<b>${f.ans}</b>`).join(' · ')}</p>` : '';
      return `<div class="key-day"><h3>${n ? `Hari ${n} · ${D.title}` : '📝 Tes Kesiapan'}</h3><div class="kq-grid">${items}</div>${facts}</div>`;
    }).join('');
    return `<section class="sheet key"><header class="head"><div class="brand">🔑 Kunci Jawaban &amp; Cara Berpikir<small>Fondasi FPB &amp; KPK · untuk orang tua</small></div></header>
      <p class="key-tip">Tip: kalau jawabannya salah, jangan langsung beri tahu jawabannya. Tanyakan langkah pertama saja, lalu biarkan dia mencoba lagi. Pakai metode <b>daftar faktor &amp; kelipatan</b>; pohon faktor nanti saja. 💪 = agak sulit, 🔁 = ulangan.</p>
      ${blocks}</section>`;
  }

  function render() {
    const v = sel.value, days = v === 'all' ? Array.from({ length: F.DAYS + 1 }, (_, i) => i) : [Number(v)];
    $('sheets').innerHTML = days.map(dayHTML).join('') + ($('key').checked ? keyHTML(days) : '');
    document.title = `Jago Hitung — Fondasi FPB & KPK ${v === 'all' ? '(14 hari)' : v === '0' ? '(Tes Kesiapan)' : `Hari ${v}`}`;
    const u = new URL(location.href);
    u.searchParams.set('day', v);
    history.replaceState(null, '', u);
  }
  sel.addEventListener('change', render);
  $('key').addEventListener('change', render);
  $('print').addEventListener('click', () => window.print());
  render();
})();
