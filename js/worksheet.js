/* Jago Hitung — Lembar kerja A4 untuk Program Liburan.
   Soal dibuat dari seed yang sama dengan aplikasi, jadi isinya sama persis. */
(() => {
  const H = window.JH.HOLIDAY;
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  let childName = '';
  try { childName = (JSON.parse(localStorage.getItem('jagohitung_v1') || '{}').name || '').replace(/[<>&"]/g, ''); } catch (e) { /* abaikan */ }
  if (childName === 'Jagoan') childName = '';

  const sel = $('day');
  sel.innerHTML = '<option value="all">Semua 15 hari</option>' +
    Array.from({ length: H.DAYS }, (_, i) => {
      const D = H.getDay(i + 1);
      return `<option value="${i + 1}">Hari ${i + 1} · Minggu ${D.week} · ${D.dayName}</option>`;
    }).join('');
  sel.value = params.get('day') && (params.get('day') === 'all' || +params.get('day') >= 1) ? params.get('day') : '1';
  if (params.get('key') === '0') $('key').checked = false;

  const TIER = { easy: '', stretch: '<span class="tier s">💪 Agak sulit · A bit harder</span>', challenge: '<span class="tier c">⭐ Tantangan · Challenge</span>' };
  const strip = (h) => h.replace(/<[^>]+>/g, '');
  const ansText = (q) => (q.kind === 'choice' ? q.answer : Number(q.answer).toLocaleString(q.lang === 'en' ? 'en-US' : 'id-ID'));

  function questionHTML(q, i) {
    const opts = q.kind === 'choice'
      ? `<div class="opts">${q.choices.map((c) => `<span><i></i>${c}</span>`).join('')}</div>`
      : `<div class="ans-line">${q.lang === 'en' ? 'Answer' : 'Jawaban'}: <span></span></div>`;
    return `<div class="q ${q.tier}">
      <div class="q-top"><span class="num">${i + 1}</span>${TIER[q.tier]}<span class="flag">${q.lang === 'en' ? 'EN' : 'ID'}</span></div>
      <div class="q-text">${q.q}</div>
      ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      ${q.hint ? `<div class="hint">💡 ${q.hint}</div>` : ''}
      ${opts}</div>`;
  }

  function dayHTML(n) {
    const D = H.getDay(n), W = D.W;
    const facts = D.facts.map((f) => `<div class="fact">${f.a} × ${f.b} = <span></span></div>`).join('');
    return `<section class="sheet ${D.friday ? 'friday' : ''}" style="--c:${W.color}">
      <header class="head">
        <div class="brand">🧮 Jago Hitung<small>Program Liburan · Holiday Plan</small></div>
        <div class="day-badge"><b>Hari ${D.n}</b><span>${D.dayName} · Minggu ${D.week}</span></div>
      </header>
      <div class="title-row"><h1>${W.icon} ${W.title}</h1><span class="en">${W.en}</span></div>
      <div class="name-row"><span>Nama: <i>${childName}</i></span><span>Tanggal: <i></i></span><span>Mulai jam: <i></i></span></div>
      ${D.friday ? '<div class="fri">⭐ <b>Hari Tantangan · Challenge Day!</b> Ada 3 soal tantangan. Mencoba saja sudah hebat!</div>' : ''}
      <div class="info">
        <div class="word"><small>KATA HARI INI · WORD OF THE DAY</small><b>${D.word[0]}</b> = <i>${D.word[1]}</i></div>
        <div class="mission"><small>🛒 MISI · MISSION</small>${D.mission[0]}<br><i>${D.mission[1]}</i><span class="tick">☐ Selesai</span></div>
      </div>
      <h2>⚡ 1. Kali Kilat <small>· Speed drill — tulis secepat mungkin! Target: &lt; ${D.target} detik per soal</small></h2>
      <div class="facts">${facts}</div>
      <div class="timer-row">⏱️ Waktu / Time: ______ menit ______ detik &nbsp;&nbsp; Benar / Correct: ______ / ${D.facts.length}</div>
      <h2>🧩 2. Teka-teki <small>· Puzzles — boleh coret-coret di kotak! You can scribble in the box!</small></h2>
      <div class="qs">${D.questions.map(questionHTML).join('')}</div>
      <div class="scratch">✏️ Coret-coret · Scratch space</div>
      <footer class="foot">Selesai! Beri bintang untuk dirimu: ☆ ☆ ☆ &nbsp;·&nbsp; Paraf orang tua: ________</footer>
    </section>`;
  }

  function keyHTML(days) {
    const TIER = { easy: '', stretch: ' ⭐', challenge: ' 🏆' };
    const brief = (h) => { const t = h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,?!])/g, '$1').trim(); return t.length > 90 ? `${t.slice(0, 88)}…` : t; };
    const blocks = days.map((n) => {
      const D = H.getDay(n);
      const items = D.questions.map((q, i) => {
        const steps = q.how || (q.explain ? [strip(q.explain)] : []);
        return `<div class="kq"><div class="kq-head"><span class="kq-n">${i + 1}${TIER[q.tier] || ''}</span>
          <span class="kq-ans">${ansText(q)}</span></div>
          <div class="kq-q">${brief(q.q)}</div>
          <ol class="kq-steps">${steps.map((st) => `<li>${st}</li>`).join('')}</ol></div>`;
      }).join('');
      const facts = D.facts.map((f) => `${f.a}×${f.b}=<b>${f.ans}</b>`).join(' · ');
      return `<div class="key-day"><h3>Hari ${n} · ${D.dayName} · Minggu ${D.week}</h3>
        <div class="kq-grid">${items}</div><p class="key-facts">⚡ Kali Kilat: ${facts}</p></div>`;
    }).join('');
    return `<section class="sheet key"><header class="head"><div class="brand">🔑 Kunci Jawaban &amp; Cara Berpikir<small>Answer key with the thinking steps · untuk orang tua</small></div></header>
      <p class="key-tip">Tip: kalau jawabannya salah, jangan langsung beri tahu jawabannya. Tanyakan langkah pertama saja, lalu biarkan dia mencoba lagi. ⭐ = soal agak sulit, 🏆 = tantangan.</p>
      ${blocks}</section>`;
  }

  function render() {
    const v = sel.value, days = v === 'all' ? Array.from({ length: H.DAYS }, (_, i) => i + 1) : [Number(v)];
    $('sheets').innerHTML = days.map(dayHTML).join('') + ($('key').checked ? keyHTML(days) : '');
    document.title = `Jago Hitung — Lembar Kerja ${v === 'all' ? 'Liburan (15 hari)' : `Hari ${v}`}`;
    const u = new URL(location.href);
    u.searchParams.set('day', v);
    history.replaceState(null, '', u);
  }
  sel.addEventListener('change', render);
  $('key').addEventListener('change', render);
  $('print').addEventListener('click', () => window.print());
  render();
})();
