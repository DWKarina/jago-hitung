/* =========================================================
   Jago Hitung — Aplikasi
   Semua progres disimpan di localStorage perangkat ini.
   ========================================================= */
(() => {
  const { SECTIONS, makeQuestions, genKilat, shuffle, pick, HOLIDAY, FONDASI, LANJUT } = window.JH;
  const KEY = 'jagohitung_v1';
  const LESSON_LEN = 8, EXAM_LEN = 12, LESSONS_PER_LEVEL = 2, MAX_LEVEL = 3, HEARTS = 5, BLITZ_SECS = 60;

  const DEFAULT = {
    onboarded: false, name: 'Jagoan', dailyGoal: 30, sound: true, unlockAll: false,
    xp: 0, gems: 50, streak: 0, bestStreak: 0, lastDay: null, freeze: 0,
    today: { date: null, xp: 0, goalDone: false }, history: {},
    progress: {}, exams: {}, lessonsDone: 0, perfect: 0, bestCombo: 0, blitzBest: 0,
    owned: [], hat: null, badges: {}, sectionIdx: 0,
    holiday: { puzzle: {}, drill: {}, mission: {}, sprint: {} }, ready: null,
    facts: {}, speed: { sprint: {}, set: {}, warmup: null, rounds: 0, bestSprint: 0 },
    lanjut: { ex: {}, bar: {}, test: {}, sprint: {} }, stats: {}, wrongs: [], log: {}, logInit: false,
  };

  /* ---------------- Penyimpanan ---------------- */
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && typeof raw === 'object') {
        const s = { ...structuredClone(DEFAULT), ...raw };
        s.holiday = { ...structuredClone(DEFAULT.holiday), ...(raw.holiday || {}) };
        s.speed = { ...structuredClone(DEFAULT.speed), ...(raw.speed || {}) };
        s.facts = raw.facts || {};
        s.lanjut = { ...structuredClone(DEFAULT.lanjut), ...(raw.lanjut || {}) };
        s.stats = raw.stats || {};
        s.wrongs = Array.isArray(raw.wrongs) ? raw.wrongs : [];
        s.log = raw.log && typeof raw.log === 'object' ? raw.log : {};
        return s;
      }
    } catch (e) { /* abaikan */ }
    return structuredClone(DEFAULT);
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* abaikan */ }
  }
  let S = load();

  /* ---------------- Tanggal & runtunan ---------------- */
  const p2 = (n) => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const dayDiff = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 86400000);
  const addDays = (k, n) => { const d = new Date(k + 'T00:00'); d.setDate(d.getDate() + n); return dayKey(d); };

  function refreshDay() {
    const t = dayKey();
    if (S.today.date !== t) S.today = { date: t, xp: 0, goalDone: false };
    if (S.lastDay && S.streak > 0) {
      const gap = dayDiff(S.lastDay, t);
      if (gap > 1) {
        const missed = gap - 1;
        if (S.freeze >= missed) {
          S.freeze -= missed;
          S.lastDay = addDays(t, -1);
          setTimeout(() => toast('🧊', `Pembeku Api dipakai! Runtunanmu aman.`), 600);
        } else S.streak = 0;
      }
    }
    save();
  }

  function addXP(x) {
    refreshDay();
    const t = dayKey();
    S.xp += x;
    S.today.xp += x;
    S.history[t] = (S.history[t] || 0) + x;
    if (S.lastDay !== t) {
      S.streak = S.lastDay === addDays(t, -1) ? S.streak + 1 : 1;
      S.lastDay = t;
      S.bestStreak = Math.max(S.bestStreak, S.streak);
      if (S.streak > 1) setTimeout(() => toast('🔥', `Runtunan ${S.streak} hari! Hebat!`), 900);
    }
    if (!S.today.goalDone && S.today.xp >= S.dailyGoal) {
      S.today.goalDone = true;
      S.gems += 10;
      setTimeout(() => toast('🎯', 'Target harian tercapai! +10 💎'), 1400);
    }
    save();
  }

  /* ---------------- Progres topik ---------------- */
  const done = (u) => S.progress[u.id] || 0;
  const levelOf = (u) => Math.min(MAX_LEVEL, Math.floor(done(u) / LESSONS_PER_LEVEL) + 1);
  const crownsOf = (u) => Math.min(MAX_LEVEL, Math.floor(done(u) / LESSONS_PER_LEVEL));
  const mastered = (u) => done(u) >= LESSONS_PER_LEVEL * MAX_LEVEL;
  const unitUnlocked = (sec, i) => S.unlockAll || i === 0 || done(sec.units[i - 1]) >= LESSONS_PER_LEVEL;
  const examUnlocked = (sec) => S.unlockAll || sec.units.every((u) => done(u) >= LESSONS_PER_LEVEL);
  const ringPct = (u) => (mastered(u) ? 100 : ((done(u) % LESSONS_PER_LEVEL) / LESSONS_PER_LEVEL) * 100);

  /* ---------------- Toko & lencana ---------------- */
  const HATS = [
    { id: 'cap', e: '🧢', n: 'Topi Keren', p: 30 },
    { id: 'bow', e: '🎀', n: 'Pita Manis', p: 30 },
    { id: 'flower', e: '🌻', n: 'Bunga Matahari', p: 40 },
    { id: 'tophat', e: '🎩', n: 'Topi Pesulap', p: 60 },
    { id: 'grad', e: '🎓', n: 'Topi Wisuda', p: 80 },
    { id: 'crown', e: '👑', n: 'Mahkota Juara', p: 150 },
  ];
  const BADGES = [
    { id: 'first', e: '🌱', n: 'Langkah Pertama', d: 'Selesaikan 1 pelajaran', ok: (s) => s.lessonsDone >= 1 },
    { id: 'l10', e: '📚', n: 'Rajin Belajar', d: 'Selesaikan 10 pelajaran', ok: (s) => s.lessonsDone >= 10 },
    { id: 'l50', e: '🏫', n: 'Kutu Buku', d: 'Selesaikan 50 pelajaran', ok: (s) => s.lessonsDone >= 50 },
    { id: 's3', e: '🔥', n: 'Api Kecil', d: 'Runtunan 3 hari', ok: (s) => s.bestStreak >= 3 },
    { id: 's7', e: '🌋', n: 'Api Besar', d: 'Runtunan 7 hari', ok: (s) => s.bestStreak >= 7 },
    { id: 's30', e: '☀️', n: 'Api Matahari', d: 'Runtunan 30 hari', ok: (s) => s.bestStreak >= 30 },
    { id: 'xp100', e: '⚡', n: '100 XP', d: 'Kumpulkan 100 XP', ok: (s) => s.xp >= 100 },
    { id: 'xp500', e: '🌟', n: '500 XP', d: 'Kumpulkan 500 XP', ok: (s) => s.xp >= 500 },
    { id: 'xp1000', e: '🚀', n: '1000 XP', d: 'Kumpulkan 1000 XP', ok: (s) => s.xp >= 1000 },
    { id: 'perfect', e: '💯', n: 'Sempurna', d: 'Pelajaran tanpa salah', ok: (s) => s.perfect >= 1 },
    { id: 'combo10', e: '🎯', n: 'Combo 10', d: '10 benar berturut-turut', ok: (s) => s.bestCombo >= 10 },
    { id: 'blitz15', e: '⏱️', n: 'Si Kilat', d: 'Skor 15 di Latihan Kilat', ok: (s) => s.blitzBest >= 15 },
    { id: 'sprint25', e: '🏃', n: 'Kilat Perkalian', d: '25 benar dalam Sprint 60 detik', ok: (s) => (s.speed?.bestSprint || 0) >= 25 },
    { id: 'tabel', e: '🧠', n: 'Raja Tabel', d: 'Semua 45 fakta perkalian hijau (cepat)', ok: (s) => Object.values(s.facts || {}).filter((f) => f.last === 'ok' && f.ok >= 2 && f.t <= 3).length >= 45 },
    { id: 'master', e: '👑', n: 'Master Topik', d: 'Kuasai 1 topik (level 3)', ok: (s) => Object.values(s.progress).some((v) => v >= 6) },
    { id: 'exam', e: '🏆', n: 'Juara Bagian', d: 'Lulus 1 Ujian Bagian', ok: (s) => Object.keys(s.exams).length >= 1 },
    { id: 'allexam', e: '🥇', n: 'Calon Olimpiade', d: 'Lulus semua Ujian Bagian', ok: (s) => Object.keys(s.exams).length >= SECTIONS.length },
    { id: 'lanjut', e: '📊', n: 'Master Model Batang', d: 'Selesaikan 10 hari Liburan Lanjutan', ok: (s) => Array.from({ length: 10 }, (_, i) => i + 1).every((n) => s.lanjut?.test?.[`${n}pagi`] && s.lanjut?.test?.[`${n}sore`]) },
    { id: 'holiday', e: '🏖️', n: 'Juara Liburan', d: 'Selesaikan 15 hari Program Liburan', ok: (s) => Object.keys(s.holiday?.puzzle || {}).length >= 15 },
  ];
  function checkBadges() {
    let delay = 1800;
    for (const b of BADGES) {
      if (!S.badges[b.id] && b.ok(S)) {
        S.badges[b.id] = dayKey();
        setTimeout(() => { toast(b.e, `Lencana baru: ${b.n}!`); sfx('win'); }, delay);
        delay += 1200;
      }
    }
    save();
  }

  /* ---------------- Suara ---------------- */
  let actx;
  function tone(freqs, dur = 0.12, type = 'sine', gap = 0.09, vol = 0.22) {
    if (!S.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach((fq, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * gap;
        o.type = type;
        o.frequency.value = fq;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(actx.destination);
        o.start(t);
        o.stop(t + dur + 0.03);
      });
    } catch (e) { /* abaikan */ }
  }
  const sfx = (k) => ({
    ok: () => tone([660, 990], 0.14),
    bad: () => tone([260, 200], 0.18, 'square', 0.12, 0.08),
    win: () => tone([523, 659, 784, 1047], 0.18, 'triangle', 0.11),
    tap: () => tone([520], 0.05, 'sine', 0, 0.08),
    buy: () => tone([880, 1320], 0.1, 'triangle'),
  }[k] || (() => {}))();

  /* ---------------- Maskot "Momo" ---------------- */
  function mascotSVG(mood = 'happy') {
    const py = mood === 'sad' ? 55 : mood === 'think' ? 46 : 52;
    const px = mood === 'think' ? 3 : 1;
    const mouth =
      mood === 'sad' ? '<path d="M50 76 Q60 68 70 76" fill="none" stroke="#7a2e00" stroke-width="4" stroke-linecap="round"/>'
      : mood === 'wow' ? '<ellipse cx="60" cy="74" rx="7" ry="8" fill="#7a2e00"/>'
      : mood === 'think' ? '<path d="M52 74 L68 72" stroke="#7a2e00" stroke-width="4" stroke-linecap="round"/>'
      : '<path d="M46 68 Q60 86 74 68 Z" fill="#7a2e00"/><path d="M53 76 Q60 81 67 76" fill="#ff6f91"/>';
    const brow = mood === 'sad' ? '<path d="M33 38 L49 32 M87 38 L71 32" stroke="#7a2e00" stroke-width="3.5" stroke-linecap="round"/>' : '';
    return `<svg viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="60" cy="125" rx="34" ry="4.5" fill="#000" opacity=".08"/>
      <line x1="60" y1="24" x2="60" y2="9" stroke="#e07b00" stroke-width="4" stroke-linecap="round"/>
      <polygon points="60,0 63,6 69,7 64.5,11 66,17 60,14 54,17 55.5,11 51,7 57,6" fill="#ffc800" stroke="#e5a800" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="33" y="106" width="20" height="17" rx="8" fill="#e07b00"/>
      <rect x="67" y="106" width="20" height="17" rx="8" fill="#e07b00"/>
      <rect x="6" y="62" width="16" height="32" rx="8" fill="#ff9600" transform="rotate(18 14 78)"/>
      <rect x="98" y="62" width="16" height="32" rx="8" fill="#ff9600" transform="rotate(-18 106 78)"/>
      <rect x="16" y="22" width="88" height="92" rx="36" fill="#ff9600"/>
      <path d="M24 40 Q30 26 48 24" stroke="#ffb347" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="98" rx="26" ry="13" fill="#ffd8a8"/>
      <path d="M60 91 v14 M53 98 h14" stroke="#ff9600" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="43" cy="50" r="14" fill="#fff"/><circle cx="77" cy="50" r="14" fill="#fff"/>
      <circle cx="${43 + px}" cy="${py}" r="7" fill="#3c3c3c"/><circle cx="${77 + px}" cy="${py}" r="7" fill="#3c3c3c"/>
      <circle cx="${45 + px}" cy="${py - 3}" r="2.5" fill="#fff"/><circle cx="${79 + px}" cy="${py - 3}" r="2.5" fill="#fff"/>
      ${brow}
      <ellipse cx="28" cy="68" rx="6" ry="4" fill="#ff6f91" opacity=".55"/><ellipse cx="92" cy="68" rx="6" ry="4" fill="#ff6f91" opacity=".55"/>
      ${mouth}
    </svg>`;
  }
  function mascot(size, mood = 'happy', cls = '') {
    const hat = S.hat ? HATS.find((h) => h.id === S.hat) : null;
    return `<div class="mascot ${cls}" style="width:${size}px">${hat ? `<span class="hat" style="font-size:${Math.round(size * 0.42)}px;top:${-Math.round(size * 0.2)}px">${hat.e}</span>` : ''}${mascotSVG(mood)}</div>`;
  }

  /* ---------------- Utilitas UI ---------------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $app = document.getElementById('app');

  function toast(e, text) {
    const w = document.getElementById('toast-wrap');
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span class="e">${e}</span>${text}`;
    w.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  }

  function modal(html) {
    closeModal();
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.id = 'modal';
    bg.innerHTML = `<div class="modal">${html}</div>`;
    document.body.appendChild(bg);
    return bg;
  }
  function closeModal() { document.getElementById('modal')?.remove(); }

  function confetti() {
    const c = document.getElementById('confetti'), ctx = c.getContext('2d');
    c.width = innerWidth * devicePixelRatio;
    c.height = innerHeight * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    const colors = ['#58cc02', '#1cb0f6', '#ffc800', '#ff4b4b', '#ce82ff', '#ff9600'];
    const ps = Array.from({ length: 160 }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 200, y: innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4,
      s: Math.random() * 8 + 5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: pick(colors),
    }));
    const t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of ps) {
        p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
      }
      if (t - t0 < 3000) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })(t0);
  }

  /* ---------------- Status aplikasi ---------------- */
  let view = 'learn';
  let openPop = null;  // indeks node yang popover-nya terbuka
  let lesson = null;   // pelajaran yang sedang berjalan
  let result = null;   // layar hasil
  let blitz = null;    // latihan kilat
  let blitzTimer = null;
  let lday = null;     // hari Liburan Lanjutan yang dibuka (1..10)
  let exv = null;      // contoh soal yang sedang dibaca { n, step }
  let holiDay = null;  // hari liburan yang sedang dibuka (1..15)
  let drill = null;    // latihan Kali Kilat
  let drillTimer = null;

  /* ---------------- Kerangka halaman ---------------- */
  const NAV = [['learn', '🏠', 'Belajar'], ['liburan', '🏖️', 'Liburan'], ['blitz', '⏱️', 'Kilat'], ['shop', '🛍️', 'Toko'], ['profile', '😊', 'Profil']];
  const navItems = () => NAV.map(([id, ic, lab]) => `<button class="nav-item ${view === id ? 'active' : ''}" data-act="nav" data-id="${id}"><span class="ico">${ic}</span><span class="lab">${lab}</span></button>`).join('');
  const statsHTML = () => `
    <div class="stat fire ${S.lastDay === dayKey() ? '' : 'off'}" title="Runtunan hari"><span class="e">🔥</span>${S.streak}</div>
    <div class="stat gem" title="Permata"><span class="e">💎</span>${S.gems}</div>
    <div class="stat xp" title="XP hari ini"><span class="e">⚡</span>${S.today.xp}/${S.dailyGoal}</div>`;
  function goalCard() {
    const pct = Math.min(100, (S.today.xp / S.dailyGoal) * 100);
    return `<div class="card"><h3>Target Harian</h3>
      <div class="goal-row"><span class="big">${S.today.goalDone ? '🏅' : '🎯'}</span>
      <div style="flex:1"><div class="muted small" style="margin-bottom:6px">${S.today.goalDone ? 'Target tercapai! Hebat!' : `Kumpulkan ${S.dailyGoal} XP hari ini`}</div>
      <div class="bar"><div style="width:${pct}%"></div></div><div class="muted small" style="margin-top:4px">${S.today.xp} / ${S.dailyGoal} XP</div></div></div></div>`;
  }
  function shell(content) {
    return `<div class="layout">
      <nav class="sidebar"><div class="logo"><span>🧮</span>Jago Hitung</div>${navItems()}</nav>
      <main class="main"><div class="mobile-top stats">${statsHTML()}</div>${content}</main>
      <aside class="rightbar"><div class="stats">${statsHTML()}</div>${goalCard()}
        <div class="card"><h3>Liburan Lanjutan 📊</h3><p class="muted" style="margin:0 0 12px">10 hari · 2 sesi sehari · model batang & soal cerita. Selesai: <b>${Array.from({ length: 10 }, (_, i) => i + 1).filter((n) => S.lanjut.test[`${n}sore`] && S.lanjut.test[`${n}pagi`]).length}/10</b> hari.</p><button class="btn blue block" data-act="nav" data-id="liburan">Buka</button></div>
        <div class="card"><h3>Latihan Kilat ⏱️</h3><p class="muted" style="margin:0 0 12px">Jawab sebanyak mungkin soal hitung dalam ${BLITZ_SECS} detik! Rekor: <b>${S.blitzBest}</b></p><button class="btn yellow block" data-act="nav" data-id="blitz">Main</button></div>
        <div class="card"><h3>Persiapan Olimpiade 🏆</h3><p class="muted" style="margin:0">Materi mengikuti Silabus OSN SD: Bilangan, Aritmatika, Geometri, Statistika & Pengukuran, dan Kombinatorik.</p></div>
      </aside></div><nav class="bottom-nav">${navItems()}</nav>`;
  }

  /* ---------------- Halaman Belajar (jalur) ---------------- */
  const OFF = [0, -60, -95, -60, 0, 60, 95, 60];
  const GREET = ['Ayo latihan hari ini! 💪', 'Kamu pasti bisa! ⭐', 'Satu pelajaran lagi, yuk!', 'Otak makin tajam! 🧠', 'Siap jadi juara olimpiade? 🏆'];
  let greet = pick(GREET);

  function viewLearn() {
    const si = S.sectionIdx, sec = SECTIONS[si];
    const tabs = SECTIONS.map((s, i) => `<button class="sec-tab ${i === si ? 'active' : ''}" style="--c:${s.color}" data-act="sec" data-i="${i}">${s.icon} ${s.title}</button>`).join('');
    const nodes = [...sec.units.map((u, i) => ({ u, i })), { exam: true, i: sec.units.length }];
    const currentIdx = nodes.findIndex((n) => (n.exam ? examUnlocked(sec) && !S.exams[sec.id] : unitUnlocked(sec, n.i) && done(n.u) < LESSONS_PER_LEVEL));
    const mIdx = sec.units.length > 3 ? 3 : 1;
    const path = nodes.map((n) => {
      const off = OFF[n.i % OFF.length];
      let inner, cls = '', label, popHTML = '';
      if (n.exam) {
        const unl = examUnlocked(sec);
        cls = `exam ${unl ? '' : 'locked'} ${S.exams[sec.id] ? 'mastered' : ''}`;
        inner = `<span class="ni">${S.exams[sec.id] ? '🏆' : '🎁'}</span>`;
        label = 'Ujian Bagian';
        if (openPop === n.i)
          popHTML = unl
            ? `<div class="pop"><h3>🏆 Ujian Bagian</h3><p>${EXAM_LEN} soal campuran dari semua topik ${esc(sec.title)}. Hadiah: 💎 30!</p><button class="btn" data-act="start" data-i="exam">Mulai ujian</button></div>`
            : `<div class="pop locked"><h3>🔒 Ujian Bagian</h3><p>Selesaikan level 1 di semua topik bagian ini dulu ya!</p></div>`;
      } else {
        const u = n.u, unl = unitUnlocked(sec, n.i);
        cls = `${unl ? '' : 'locked'} ${mastered(u) ? 'mastered' : ''}`;
        inner = `<span class="ni">${unl ? u.icon : '🔒'}</span>${crownsOf(u) ? `<span class="crowns">👑${crownsOf(u)}</span>` : ''}`;
        label = u.title;
        if (openPop === n.i)
          popHTML = unl
            ? `<div class="pop"><h3>${u.icon} ${esc(u.title)}</h3><p>${mastered(u) ? 'Sudah dikuasai! 👑 Latihan lagi biar makin jago.' : `Level ${levelOf(u)} dari ${MAX_LEVEL} · Pelajaran ${(done(u) % LESSONS_PER_LEVEL) + 1} dari ${LESSONS_PER_LEVEL}`}</p><button class="btn" data-act="start" data-i="${n.i}">Mulai +10 XP</button></div>`
            : `<div class="pop locked"><h3>🔒 ${esc(u.title)}</h3><p>Selesaikan level 1 topik sebelumnya untuk membuka ini!</p></div>`;
      }
      const ring = !n.exam && unitUnlocked(sec, n.i) ? `<span class="ring" style="--p:${ringPct(n.u)}"></span>` : '';
      const mascotHTML = n.i === mIdx
        ? `<div class="path-mascot" style="left:${off < 0 ? 150 : -190}px;top:-20px"><div class="bubble" style="width:170px;margin-bottom:10px">Halo ${esc(S.name)}! ${greet}</div>${mascot(110, 'happy', 'bounce')}</div>`
        : '';
      return `<div class="node-wrap" style="transform:translateX(${off}px);${openPop === n.i ? 'z-index:20' : ''}">
        ${n.i === currentIdx && openPop !== n.i ? '<div class="start-tip">MULAI</div>' : ''}
        ${ring}<button class="node ${cls}" data-act="node" data-i="${n.i}" aria-label="${esc(label)}">${inner}</button>
        <div class="node-label">${esc(label)}</div>${popHTML}${mascotHTML}</div>`;
    }).join('');
    return `<div style="--sec:${sec.color};--sec-d:${sec.dark}">
      <div class="sec-tabs">${tabs}</div>
      <div class="sec-banner"><div><div class="k">Bagian ${si + 1}</div><h2>${esc(sec.title)}</h2><p>${esc(sec.desc)}</p></div><div class="icon">${sec.icon}</div></div>
      ${warmupCard()}
      ${sec.id === 'fondasi' ? fondasiCard(sec) : ''}
      <div class="path">${path}</div>
      ${si < SECTIONS.length - 1 ? `<div style="text-align:center;margin-top:10px"><button class="btn white" data-act="sec" data-i="${si + 1}">Bagian berikutnya: ${SECTIONS[si + 1].icon} ${esc(SECTIONS[si + 1].title)} →</button></div>` : ''}
    </div>`;
  }

  /* ---------------- Fondasi FPB & KPK: tes kesiapan & jadwal ---------------- */
  function fondasiCard(sec) {
    const r = S.ready;
    const sched = FONDASI.SCHEDULE.map(([d, ui]) => {
      const u = sec.units[ui];
      return `<tr><td>Hari ${d}</td><td>${u.icon} ${esc(u.title)}</td><td>${crownsOf(u) ? `👑${crownsOf(u)}` : done(u) ? '…' : ''}</td></tr>`;
    }).join('');
    return `<div class="card fondasi-card">
      <div class="fc-row"><div><h3>📝 Tes Kesiapan</h3>
        <p class="muted small" style="margin:0">6 soal untuk melihat kemampuan dasar sebelum belajar FPB & KPK.${r ? ` Terakhir: <b>${r.score}/6</b> (${r.date}).` : ''}</p></div>
        <button class="btn" data-act="ready">${r ? 'Ulangi tes' : 'Mulai tes'}</button></div>
      <details class="fc-sched"><summary>📅 Jadwal 14 hari · 15–20 menit sehari</summary>
        <table>${sched}</table>
        <p class="muted small">Pakai metode <b>daftar faktor & kelipatan</b> dulu. Pohon faktor nanti saja, setelah konsepnya benar-benar paham (kelas 4).</p>
      </details>
      <a class="btn white block" style="margin-top:12px" href="fondasi.html?day=all" target="_blank" rel="noopener">🖨️ Cetak lembar kerja 14 hari (A4) + kunci jawaban</a>
      <a class="btn white block" style="margin-top:10px" href="kilat.html?set=D&v=all" target="_blank" rel="noopener">⚡ Cetak Lembar Kilat pembagian · 100 soal (A4)</a></div>`;
  }
  function startReady() {
    const qs = FONDASI.readiness();
    lesson = {
      ready: true, si: SECTIONS.indexOf(FONDASI.SECTION), ui: null, title: 'Tes Kesiapan', icon: '📝', level: null,
      qs, total: qs.length, idx: 0, solved: 0,
      hearts: HEARTS, mistakes: 0, firstTry: 0, combo: 0, maxCombo: 0, start: Date.now(),
      state: 'ask', sel: null, input: '', anim: '', praise: '',
    };
    openPop = null;
    render();
    scrollTo(0, 0);
  }
  function finishReady(L) {
    const secs = Math.round((Date.now() - L.start) / 1000);
    logTime(secs);
    const missed = new Set(L.qs.filter((q) => q._retry).map((q) => q.skill));
    const orig = L.qs.filter((q) => !q._retry), score = orig.filter((q) => !missed.has(q.skill)).length;
    S.ready = { score, date: dayKey(), missed: [...missed] };
    const units = FONDASI.SECTION.units;
    const weak = [...new Set(orig.filter((q) => missed.has(q.skill)).map((q) => q.unit))].sort((x, y) => x - y).map((i) => `${units[i].icon} ${units[i].title}`);
    const rows = orig.map((q) => `<li>${missed.has(q.skill) ? '✗' : '✓'} ${esc(q.skill)}</li>`).join('');
    const advice = score === 6
      ? 'Semua dasar sudah dikuasai! 🎉 Boleh langsung mulai dari <b>Kelipatan</b> dan <b>Faktor</b>.'
      : `Sebaiknya perkuat dulu: <b>${weak.join(', ')}</b>. Ikuti jalur dari atas, 15–20 menit sehari.`;
    const xp = 10, gems = 5 + (score === 6 ? 5 : 0);
    S.gems += gems;
    addXP(xp);
    checkBadges();
    const wrongList = `<div class="card" style="max-width:440px;text-align:left"><h3>Kemampuan yang sudah dikuasai: ${score}/6</h3>
      <ul class="ready-list">${rows}</ul><p class="small" style="margin:0">${advice}</p></div>`;
    result = { success: true, heading: 'Tes Kesiapan Selesai! 📝', xp, gems, acc: Math.round((score / 6) * 100), secs, perfect: score === 6, levelUp: null, isExam: false, title: L.title, wrongList };
    lesson = null;
    render();
    sfx('win');
    if (score === 6) confetti();
  }

  /* ---------------- Pelajaran ---------------- */
  function startLesson(i) {
    const sec = SECTIONS[S.sectionIdx];
    let qs, title, icon, level;
    if (i === 'exam') {
      const per = Math.ceil(EXAM_LEN / sec.units.length);
      qs = shuffle(sec.units.flatMap((u) => makeQuestions(u.gen, Math.max(levelOf(u), 2), per).map((q) => ({ ...q, tag: `U:${u.id}` })))).slice(0, EXAM_LEN);
      title = 'Ujian Bagian'; icon = '🏆'; level = null;
    } else {
      const u = sec.units[i];
      level = levelOf(u);
      qs = makeQuestions(u.gen, level, LESSON_LEN).map((q) => ({ ...q, tag: `U:${u.id}` }));
      title = u.title; icon = u.icon;
    }
    lesson = {
      si: S.sectionIdx, ui: i, title, icon, level, qs, total: qs.length, idx: 0, solved: 0,
      hearts: HEARTS, mistakes: 0, firstTry: 0, combo: 0, maxCombo: 0, start: Date.now(),
      state: 'ask', sel: null, input: '', anim: '', praise: '',
    };
    openPop = null;
    render();
    scrollTo(0, 0);
  }

  const TIER = {
    stretch: ' <span class="tier s">💪 Agak sulit · A bit harder</span>',
    challenge: ' <span class="tier c">⭐ Tantangan · Challenge!</span>',
  };
  const PRAISE = ['Hebat!', 'Luar biasa!', 'Mantap!', 'Keren!', 'Pintar sekali!', 'Betul!', 'Jenius!', 'Wah, hebat!'];

  // Langkah penjelasan: q.how (daftar langkah) atau penjelasan singkat
  const stepsOf = (q) => (Array.isArray(q.how) && q.how.length ? q.how : q.explain ? [q.explain] : []);

  function renderLesson() {
    const L = lesson, q = L.qs[L.idx], sec = L.sec || SECTIONS[L.si];
    const pct = L.state === 'ask' ? (L.solved / L.total) * 100 : (Math.min(L.solved, L.total) / L.total) * 100;
    const mood = L.state === 'right' ? 'happy' : L.state === 'wrong' ? 'sad' : 'think';
    let answer;
    if (q.kind === 'choice') {
      answer = `<div class="choices">${q.choices.map((c, i) => {
        let cls = '';
        if (L.state === 'ask') cls = L.sel === i ? 'sel' : '';
        else if (c === q.answer) cls = 'right';
        else if (L.sel === i) cls = 'wrong';
        return `<button class="choice ${q.big ? 'big' : ''} ${cls}" data-act="pick" data-i="${i}" ${L.state !== 'ask' ? 'disabled' : ''}><span class="k">${i + 1}</span>${c}</button>`;
      }).join('')}</div>`;
    } else {
      const cls = L.state === 'right' ? 'right' : L.state === 'wrong' ? 'wrong' : '';
      answer = `<div class="answer-box ${L.input ? '' : 'empty'} ${cls}">${L.input ? esc(L.input) : 'Ketik jawabanmu'}${L.state === 'ask' ? '<span class="caret"></span>' : ''}</div>
        ${L.state !== 'ask' ? '' : `<div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button class="key" data-act="key" data-id="${d}">${d}</button>`).join('')}
        <button class="key del" data-act="key" data-id="C">C</button><button class="key" data-act="key" data-id="0">0</button><button class="key del" data-act="key" data-id="del">⌫</button></div>`}`;
    }
    const steps = stepsOf(q);
    const stepsHTML = L.state === 'ask' || !steps.length ? ''
      : `<details class="steps ${L.state}" ${L.state === 'wrong' ? 'open' : ''}><summary>📖 ${L.state === 'wrong' ? 'Cara mengerjakan, langkah demi langkah' : 'Lihat cara mengerjakan'}</summary>
        <ol>${steps.map((st) => `<li>${st}</li>`).join('')}</ol>
        <div class="steps-ans">Jawaban: <b>${q.kind === 'choice' ? q.answer : q.answer.toLocaleString('id-ID')}</b></div></details>`;
    const ready = q.kind === 'choice' ? L.sel !== null : L.input.length > 0;
    let bar;
    if (L.state === 'ask') {
      bar = `<div class="check-bar"><div class="check-inner"><div></div><button class="btn" data-act="check" ${ready ? '' : 'disabled'}>Periksa</button></div></div>`;
    } else if (L.state === 'right') {
      bar = `<div class="check-bar right"><div class="check-inner"><div class="fb"><div class="ic">✅</div><div><h3>${L.praise}</h3>
        <div class="ex">${L.combo >= 3 ? `🔥 ${L.combo} benar berturut-turut!` : q.explain ? q.explain : ''}</div></div></div>
        <button class="btn" data-act="next">Lanjut</button></div></div>`;
    } else {
      bar = `<div class="check-bar wrong"><div class="check-inner"><div class="fb"><div class="ic">💡</div><div><h3>Jawaban benar: ${q.kind === 'choice' ? q.answer : q.answer.toLocaleString('id-ID')}</h3>
        <div class="ex">${steps.length ? 'Baca langkah-langkahnya di atas ☝️ Soal ini akan muncul lagi nanti.' : q.explain || 'Tidak apa-apa, soal ini akan muncul lagi nanti!'}</div></div></div>
        <button class="btn red" data-act="next">Lanjut</button></div></div>`;
    }
    return `<div class="lesson" style="--sec:${sec.color};--sec-d:${sec.dark}">
      <div class="lesson-top"><button class="x-btn" data-act="quit" aria-label="Keluar">✕</button>
        <div class="bar"><div style="width:${pct}%"></div></div>
        <div class="combo-badge">${L.combo >= 3 ? `🔥 ${L.combo}` : ''}</div>
        <div class="hearts">${L.ready ? '<span class="e">📝</span>' : L.lanjut ? '<span class="e">📊</span>' : L.holiday ? '<span class="e">🌴</span>' : `<span class="e">❤️</span>${L.hearts}`}</div></div>
      <div class="lesson-body">
        <div class="q-kicker">${L.icon} ${esc(L.title)}${L.level ? ` · Level ${L.level}` : ''}${q._retry ? ' · <span style="color:var(--orange)">Coba lagi!</span>' : ''}${TIER[q.tier] || ''}</div>
        <div class="q-head">${mascot(92, mood, L.anim)}<div class="bubble ${q.long ? 'long' : ''}">${q.q}</div></div>
        ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
        ${q.hint ? `<div class="hint">💡 ${q.hint}</div>` : ''}
        ${answer}
        ${stepsHTML}
      </div>${bar}</div>`;
  }

  function check() {
    const L = lesson, q = L.qs[L.idx];
    if (L.state !== 'ask') return;
    let ok;
    if (q.kind === 'choice') {
      if (L.sel === null) return;
      ok = q.choices[L.sel] === q.answer;
    } else {
      if (!L.input) return;
      ok = Number(L.input) === q.answer;
    }
    if (!q._retry) recStat(L, q, ok);
    if (ok) {
      L.combo++;
      L.maxCombo = Math.max(L.maxCombo, L.combo);
      L.solved++;
      if (!q._retry) L.firstTry++;
      L.state = 'right';
      L.anim = 'jump';
      L.praise = pick(PRAISE);
      sfx('ok');
    } else {
      L.combo = 0;
      L.mistakes++;
      if (!L.holiday && !L.ready && !L.lanjut) L.hearts--;
      L.state = 'wrong';
      L.anim = 'shake';
      if (!q._retry) L.qs.push({ ...q, _retry: true });
      sfx('bad');
    }
    render();
    if (!ok) setTimeout(() => document.querySelector('.steps')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
  }

  function nextQ() {
    const L = lesson;
    if (L.hearts <= 0) return finishLesson(false);
    L.idx++;
    if (L.idx >= L.qs.length) return finishLesson(true);
    L.state = 'ask'; L.sel = null; L.input = ''; L.anim = '';
    render();
    scrollTo(0, 0);
  }

  function finishLesson(success) {
    const L = lesson;
    if (L.holiday) return finishHolidayPuzzle(L);
    if (L.lanjut) return finishLanjut(L);
    if (L.ready) return finishReady(L);
    const sec = SECTIONS[L.si];
    const secs = Math.round((Date.now() - L.start) / 1000);
    logTime(secs);
    const acc = Math.round((L.firstTry / L.total) * 100);
    if (!success) {
      result = { success: false, L };
      lesson = null;
      render();
      return;
    }
    const perfect = L.mistakes === 0;
    const isExam = L.ui === 'exam';
    const xp = (isExam ? 20 : 10) + (perfect ? 5 : 0);
    const gems = (isExam ? 30 : 5) + (perfect ? 5 : 0);
    let levelUp = null;
    if (isExam) S.exams[sec.id] = true;
    else {
      const u = sec.units[L.ui];
      const before = crownsOf(u);
      S.progress[u.id] = done(u) + 1;
      if (crownsOf(u) > before) levelUp = crownsOf(u);
    }
    S.lessonsDone++;
    if (perfect) S.perfect++;
    S.bestCombo = Math.max(S.bestCombo, L.maxCombo);
    S.gems += gems;
    addXP(xp);
    checkBadges();
    result = { success: true, xp, gems, acc, secs, perfect, levelUp, isExam, title: L.title };
    lesson = null;
    greet = pick(GREET);
    render();
    sfx('win');
    confetti();
  }

  function renderResult() {
    const r = result;
    if (!r.success) {
      return `<div class="result fail">${mascot(170, 'sad', 'shake')}
        <h1>Hati kamu habis 💔</h1><p class="muted" style="font-size:18px;max-width:420px;margin:0">Tidak apa-apa! Belajar itu memang ada salahnya. Coba lagi, pasti makin jago!</p>
        <div class="check-bar"><div class="check-inner"><button class="btn white" data-act="home">Kembali</button><button class="btn" data-act="retry" data-i="${r.L.ui}">Coba lagi</button></div></div></div>`;
    }
    const mm = Math.floor(r.secs / 60), ss = String(r.secs % 60).padStart(2, '0');
    return `<div class="result">${mascot(170, 'happy', 'bounce')}
      <h1>${r.heading ? r.heading : r.isExam ? 'Ujian Lulus! 🏆' : r.perfect ? 'Sempurna! 💯' : 'Pelajaran Selesai!'}</h1>
      ${r.levelUp ? `<div class="bubble" style="font-size:18px">👑 ${esc(r.title)} naik ke <b>mahkota ${r.levelUp}</b>!${r.levelUp < MAX_LEVEL ? ' Soal berikutnya lebih menantang!' : ' Kamu sudah menguasai topik ini!'}</div>` : ''}
      <div class="res-cards">
        <div class="res-card" style="--c:var(--yellow)"><div class="t">Total XP</div><div class="v">⚡ ${r.xp}</div></div>
        <div class="res-card" style="--c:var(--green)"><div class="t">Akurasi</div><div class="v">🎯 ${r.acc}%</div></div>
        <div class="res-card" style="--c:var(--blue)"><div class="t">Permata</div><div class="v">💎 +${r.gems}</div></div>
      </div>
      <p class="muted" style="margin:0">⏱️ Waktu: ${mm}:${ss}</p>
      ${r.wrongList || ''}
      <div class="check-bar"><div class="check-inner"><div></div><button class="btn" data-act="${r.lanjut ? 'lhome' : r.holiday ? 'hhome' : 'home'}">Lanjut</button></div></div></div>`;
  }

  /* ---------------- Latihan Kilat ---------------- */
  function startBlitz() {
    blitz = { score: 0, left: BLITZ_SECS, q: genKilat(0), input: '', over: false, flash: '' };
    clearInterval(blitzTimer);
    blitzTimer = setInterval(() => {
      if (!blitz || blitz.over) return clearInterval(blitzTimer);
      blitz.left--;
      const el = document.getElementById('timer');
      if (el) { el.textContent = blitz.left; el.classList.toggle('low', blitz.left <= 10); }
      if (blitz.left <= 0) endBlitz();
    }, 1000);
    render();
  }
  function endBlitz() {
    clearInterval(blitzTimer);
    blitz.over = true;
    const isRecord = blitz.score > S.blitzBest;
    S.blitzBest = Math.max(S.blitzBest, blitz.score);
    logTime(BLITZ_SECS);
    blitz.xp = Math.min(30, blitz.score);
    blitz.gems = Math.floor(blitz.score / 3);
    blitz.record = isRecord && blitz.score > 0;
    S.gems += blitz.gems;
    if (blitz.xp > 0) addXP(blitz.xp);
    S.bestCombo = Math.max(S.bestCombo, blitz.score);
    checkBadges();
    save();
    sfx('win');
    if (blitz.score >= 5) confetti();
    render();
  }
  function blitzKey(k) {
    const b = blitz;
    if (!b || b.over) return;
    if (k === 'del') b.input = b.input.slice(0, -1);
    else if (k === 'C') b.input = '';
    else if (b.input.length < 6) b.input += k;
    const ans = String(b.q.answer);
    if (b.input === ans) {
      b.score++;
      sfx('ok');
      b.q = genKilat(b.score);
      b.input = '';
      b.flash = 'right';
    } else if (b.input.length >= ans.length && !ans.startsWith(b.input)) {
      sfx('bad');
      b.flash = 'wrong';
      b.input = '';
    } else b.flash = '';
    render();
  }
  function viewBlitz() {
    if (blitz && !blitz.over) {
      const b = blitz;
      return `<div class="lesson"><div class="lesson-top"><button class="x-btn" data-act="blitzquit">✕</button>
        <div style="flex:1;text-align:center"><span id="timer" class="timer ${b.left <= 10 ? 'low' : ''}">${b.left}</span></div>
        <div class="hearts" style="color:var(--yellow-d)"><span class="e">⭐</span>${b.score}</div></div>
        <div class="lesson-body" style="padding-bottom:60px">
          <div class="q-head">${mascot(80, b.flash === 'wrong' ? 'sad' : 'happy', b.flash === 'right' ? 'jump' : b.flash === 'wrong' ? 'shake' : '')}<div class="bubble">${b.q.q}</div></div>
          <div class="answer-box ${b.input ? '' : 'empty'} ${b.flash === 'wrong' ? 'wrong' : ''}">${b.input || 'Ketik jawabanmu'}<span class="caret"></span></div>
          <div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button class="key" data-act="bkey" data-id="${d}">${d}</button>`).join('')}
          <button class="key del" data-act="bkey" data-id="C">C</button><button class="key" data-act="bkey" data-id="0">0</button><button class="key del" data-act="bkey" data-id="del">⌫</button></div>
          <div style="text-align:center"><button class="btn ghost" data-act="bskip">Lewati soal ⏭️</button></div>
        </div></div>`;
    }
    if (blitz && blitz.over) {
      return shell(`<div class="blitz">${mascot(150, 'happy', 'bounce')}
        <h1 style="font-size:32px;color:var(--orange)">${blitz.record ? 'Rekor Baru! 🎉' : 'Waktu habis!'}</h1>
        <div class="res-cards">
          <div class="res-card" style="--c:var(--orange)"><div class="t">Skor</div><div class="v">⭐ ${blitz.score}</div></div>
          <div class="res-card" style="--c:var(--yellow)"><div class="t">XP</div><div class="v">⚡ ${blitz.xp}</div></div>
          <div class="res-card" style="--c:var(--blue)"><div class="t">Permata</div><div class="v">💎 +${blitz.gems}</div></div>
        </div>
        <p class="muted">Rekor kamu: <b>${S.blitzBest}</b></p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><button class="btn white" data-act="blitzreset">Selesai</button><button class="btn yellow" data-act="blitzstart">Main lagi</button></div></div>`);
    }
    return shell(`<div class="blitz">
      <div class="blitz-hero"><div style="font-size:54px">⏱️</div><h2>Latihan Kilat</h2><p style="margin:6px 0 0;font-size:17px">Latihan kecepatan berhitung untuk olimpiade. Jawaban langsung diperiksa saat diketik!</p></div>
      ${speedHome()}
      <div class="card" style="width:100%;text-align:left"><h3 style="margin:0 0 4px">🔀 Kilat Campur (+ − × ÷)</h3>
        <p class="muted" style="margin:0 0 12px">Jawab soal tambah, kurang, kali, dan bagi sebanyak mungkin dalam <b>${BLITZ_SECS} detik</b>. Rekor: <b>${S.blitzBest}</b></p>
        <button class="btn yellow block" data-act="blitzstart">Mulai Kilat Campur</button></div></div>`);
  }

  /* ---------------- Kali Kilat: pelatih kecepatan tabel perkalian ----------------
     Setiap fakta (2×2 … 10×10) dicatat: berapa kali benar, salah, dan rata-rata waktunya.
     Dipakai di tab Kilat, di halaman Belajar (pemanasan), dan di Program Liburan (sprint). */
  const FAST = 3; // detik: dianggap "cepat"
  const TBL = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  const fKey = (a, b) => `${Math.min(a, b)}x${Math.max(a, b)}`;
  function factStatus(a, b) {
    const f = S.facts[fKey(a, b)];
    if (!f) return 'new';
    if (f.last === 'miss') return 'red';
    return f.ok >= 2 && f.t <= FAST ? 'green' : 'yellow';
  }
  const ALL_PAIRS = TBL.flatMap((a) => TBL.filter((b) => b >= a).map((b) => [a, b]));
  const masteredCount = () => ALL_PAIRS.filter(([a, b]) => factStatus(a, b) === 'green').length;
  function recFact(a, b, ok, secs) {
    if (a < 2 || b < 2 || a > 10 || b > 10) return;
    const k = fKey(a, b), f = S.facts[k] || { ok: 0, miss: 0, t: 0, last: '' };
    if (ok) { const s = Math.min(secs, 15); f.t = f.ok ? +(0.6 * f.t + 0.4 * s).toFixed(2) : +s.toFixed(2); f.ok++; f.last = 'ok'; }
    else { f.miss++; f.last = 'miss'; }
    S.facts[k] = f;
  }

  let sp = null, spTimer = null;
  let spOp = 'x', spTable = 'mix'; // pilihan di tab Kilat
  const OPS = { x: '× Kali', d: '÷ Bagi', m: '🔀 Kali & Bagi' };
  const spKey = (op, table) => `${op}-${table}`;
  const tableLabel = (t, tables) => (t === 'weak' ? '🎯 Fakta yang lambat' : t === 'mix' ? (tables ? `Tabel ${tables.join(', ')}` : 'Tabel 2–10 campur') : `Tabel ${t}`);

  function nextFact(s) {
    let a, b, g = 0;
    do {
      if (s.table === 'weak') {
        const W = { red: 6, new: 4, yellow: 3, green: 1 };
        const pool = ALL_PAIRS.flatMap(([x, y]) => Array(W[factStatus(x, y)]).fill([x, y]));
        [a, b] = pick(pool);
        if (Math.random() < 0.5) [a, b] = [b, a];
      } else {
        const t = pick(s.tables), o = pick(TBL);
        [a, b] = Math.random() < 0.5 ? [t, o] : [o, t];
      }
    } while (s.q && fKey(a, b) === fKey(s.q.a, s.q.b) && g++ < 20);
    const div = s.op === 'd' || (s.op === 'm' && Math.random() < 0.5);
    return div ? { a, b, text: `${a * b} ÷ ${a}`, ans: b } : { a, b, text: `${a} × ${b}`, ans: a * b };
  }

  /** opts: { mode:'sprint'|'set', op:'x'|'d'|'m', table: n|'mix'|'weak', tables?, from:'kilat'|'learn'|'holiday', hday? } */
  function startSpeed(opts) {
    const tables = opts.tables || (typeof opts.table === 'number' ? [opts.table] : TBL);
    sp = { ...opts, tables, i: 0, n: opts.mode === 'set' ? 20 : Infinity, score: 0, left: 60, t0: Date.now(), tq: Date.now(),
      input: '', flash: '', reveal: '', times: [], missed: new Set(), firstTry: true, over: false, q: null };
    sp.q = nextFact(sp);
    clearInterval(spTimer);
    spTimer = setInterval(() => {
      if (!sp || sp.over) return clearInterval(spTimer);
      const el = document.getElementById('sptimer');
      if (sp.mode === 'sprint') {
        sp.left = Math.max(0, 60 - Math.floor((Date.now() - sp.t0) / 1000));
        if (el) { el.textContent = sp.left; el.classList.toggle('low', sp.left <= 10); }
        if (sp.left <= 0) endSpeed();
      } else if (el) el.textContent = fmtTime((Date.now() - sp.t0) / 1000);
    }, 250);
    sfx('tap');
    render();
  }
  function speedKey(k) {
    const s = sp;
    if (!s || s.over) return;
    if (k === 'del') s.input = s.input.slice(0, -1);
    else if (k === 'C') s.input = '';
    else if (s.input.length < 3) s.input += k;
    const ans = String(s.q.ans);
    if (s.input === ans) {
      const secs = (Date.now() - s.tq) / 1000;
      recFact(s.q.a, s.q.b, s.firstTry, secs);
      s.times.push({ text: s.q.text, a: s.q.a, b: s.q.b, secs, first: s.firstTry });
      s.score++; s.i++;
      sfx('ok');
      s.flash = 'right'; s.reveal = ''; s.input = ''; s.firstTry = true; s.tq = Date.now();
      if (s.i >= s.n) return endSpeed();
      s.q = nextFact(s);
    } else if (!ans.startsWith(s.input)) {
      sfx('bad');
      if (s.firstTry) recFact(s.q.a, s.q.b, false, 0);
      s.firstTry = false;
      s.missed.add(s.q.text);
      s.flash = 'wrong'; s.input = '';
      s.reveal = `${s.q.text} = ${s.q.ans}. Ketik jawabannya untuk lanjut.`;
    } else s.flash = '';
    render();
  }
  function endSpeed() {
    clearInterval(spTimer);
    const s = sp;
    s.over = true;
    s.secs = (Date.now() - s.t0) / 1000;
    s.avg = s.times.length ? s.times.reduce((x, t) => x + t.secs, 0) / s.times.length : 0;
    const slow = new Set(s.missed);
    for (const t of s.times) if (t.secs > FAST + 1) slow.add(t.text);
    s.slow = [...slow].slice(0, 12);
    const key = spKey(s.op, s.from === 'holiday' ? `h${s.hday}` : s.from === 'lanjut' ? `l${s.lkey}` : s.table);
    if (s.mode === 'sprint') {
      const prev = S.speed.sprint[key] || 0;
      s.record = s.score > prev && s.score > 0;
      S.speed.sprint[key] = Math.max(prev, s.score);
      S.speed.bestSprint = Math.max(S.speed.bestSprint || 0, s.score);
      s.xp = Math.min(20, s.score); s.gems = Math.floor(s.score / 3);
    } else {
      const prev = S.speed.set[key];
      s.record = !prev || s.secs < prev;
      S.speed.set[key] = prev ? Math.min(prev, s.secs) : s.secs;
      s.xp = 10; s.gems = 5;
    }
    if (s.from === 'holiday') S.holiday.sprint[s.hday] = Math.max(S.holiday.sprint[s.hday] || 0, s.score);
    if (s.from === 'lanjut') S.lanjut.sprint[s.lkey] = Math.max(S.lanjut.sprint[s.lkey] || 0, s.score);
    if (s.from === 'learn') S.speed.warmup = dayKey();
    { const d = logDay(); logTime(s.secs); if (s.mode === 'sprint') { d.sp = Math.max(d.sp || 0, s.score); d.spn = (d.spn || 0) + 1; }
      s.times.forEach((t) => logFact(d, t.a, t.b, t.secs, !t.first)); }
    S.speed.rounds = (S.speed.rounds || 0) + 1;
    S.gems += s.gems;
    if (s.xp > 0) addXP(s.xp);
    checkBadges();
    save();
    sfx('win');
    if (s.record || s.missed.size === 0) confetti();
    render();
  }
  function speedDone() {
    const from = sp.from;
    sp = null;
    view = from === 'holiday' || from === 'lanjut' ? 'liburan' : from === 'learn' ? 'learn' : 'blitz';
    render(); scrollTo(0, 0);
  }

  function viewSpeed() {
    const s = sp;
    if (!s.over) {
      const top = s.mode === 'sprint'
        ? `<span id="sptimer" class="timer ${s.left <= 10 ? 'low' : ''}" style="font-size:32px">${s.left}</span>`
        : `<span id="sptimer" class="timer" style="font-size:26px">${fmtTime((Date.now() - s.t0) / 1000)}</span>`;
      const bar = s.mode === 'set' ? `<div class="bar"><div style="width:${(s.i / s.n) * 100}%;background:var(--yellow)"></div></div>` : '<div style="flex:1"></div>';
      return `<div class="lesson" style="--sec:#ffc800;--sec-d:#e5a800"><div class="lesson-top"><button class="x-btn" data-act="spquit" aria-label="Keluar">✕</button>
        ${bar}${top}<div class="hearts" style="color:var(--yellow-d)"><span class="e">⭐</span>${s.score}</div></div>
        <div class="lesson-body" style="padding-bottom:60px">
          <div class="q-kicker" style="color:var(--yellow-d)">⚡ Kali Kilat · ${s.mode === 'sprint' ? 'Sprint 60 detik' : `${Math.min(s.i + 1, s.n)} / ${s.n}`} · ${tableLabel(s.table, s.from === 'holiday' || s.from === 'lanjut' ? s.tables : null)}</div>
          <div class="q-head">${mascot(80, s.flash === 'wrong' ? 'sad' : 'happy', s.flash === 'right' ? 'jump' : s.flash === 'wrong' ? 'shake' : '')}<div class="bubble"><div class="eq">${s.q.text} = ?</div></div></div>
          <div class="answer-box ${s.input ? '' : 'empty'} ${s.flash === 'wrong' ? 'wrong' : ''}">${s.input || 'Ketik jawabanmu'}<span class="caret"></span></div>
          ${s.reveal ? `<div class="sp-reveal">💡 ${s.reveal}</div>` : ''}
          <div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => `<button class="key" data-act="spkey" data-id="${x}">${x}</button>`).join('')}
          <button class="key del" data-act="spkey" data-id="C">C</button><button class="key" data-act="spkey" data-id="0">0</button><button class="key del" data-act="spkey" data-id="del">⌫</button></div>
          <p class="hint">Jawaban langsung diperiksa saat diketik. Cepat = ≤ ${FAST} detik per soal.</p>
        </div></div>`;
    }
    const firstOK = s.times.filter((t) => t.first).length;
    const cards = s.mode === 'sprint'
      ? `<div class="res-card" style="--c:var(--orange)"><div class="t">Benar</div><div class="v">⭐ ${s.score}</div></div>
         <div class="res-card" style="--c:var(--green)"><div class="t">Per soal</div><div class="v">${s.avg.toFixed(1)} dtk</div></div>
         <div class="res-card" style="--c:var(--blue)"><div class="t">Permata</div><div class="v">💎 +${s.gems}</div></div>`
      : `<div class="res-card" style="--c:var(--orange)"><div class="t">Waktu</div><div class="v">⏱️ ${fmtTime(s.secs)}</div></div>
         <div class="res-card" style="--c:var(--green)"><div class="t">Langsung benar</div><div class="v">${firstOK}/${s.n}</div></div>
         <div class="res-card" style="--c:var(--blue)"><div class="t">Permata</div><div class="v">💎 +${s.gems}</div></div>`;
    const key = spKey(s.op, s.from === 'holiday' ? `h${s.hday}` : s.from === 'lanjut' ? `l${s.lkey}` : s.table);
    const best = s.mode === 'sprint' ? `${S.speed.sprint[key]} benar` : fmtTime(S.speed.set[key]);
    return shell(`<div class="blitz">${mascot(140, 'happy', 'bounce')}
      <h1 style="font-size:30px;color:var(--orange)">${s.record ? 'Rekor baru! 🎉' : s.mode === 'sprint' ? 'Waktu habis! ⏱️' : 'Selesai! 👏'}</h1>
      <div class="res-cards">${cards}</div>
      <p class="muted" style="margin:0">Rekor terbaik: <b>${best}</b> · Fakta perkalian yang sudah cepat: <b>${masteredCount()}/${ALL_PAIRS.length}</b></p>
      ${s.slow.length ? `<div class="card" style="width:100%"><h3>Latih lagi · Practise these</h3><div class="chips">${s.slow.map((x) => `<span>${x}</span>`).join('')}</div>
        <p class="muted small" style="margin:8px 0 0">Tip: ucapkan keras-keras 3 kali, misalnya "tujuh kali delapan, lima puluh enam".</p></div>` : '<p style="font-size:18px">Semua cepat dan benar! 🌟</p>'}
      <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><button class="btn white" data-act="spdone">Selesai</button>
        <button class="btn yellow" data-act="spagain">Main lagi</button>
        ${s.slow.length || s.table !== 'weak' ? `<button class="btn blue" data-act="spweak">🎯 Latih yang lambat</button>` : ''}</div></div>`);
  }

  /** Peta 9×9 tabel perkalian: hijau = cepat, kuning = benar tapi lambat, merah = terakhir salah. */
  function factGrid() {
    const head = `<tr><th>×</th>${TBL.map((b) => `<th>${b}</th>`).join('')}</tr>`;
    const rows = TBL.map((a) => `<tr><th>${a}</th>${TBL.map((b) => `<td class="fg-${factStatus(a, b)}">${a * b}</td>`).join('')}</tr>`).join('');
    return `<div class="sp-grid-wrap"><table class="sp-grid">${head}${rows}</table></div>
      <div class="sp-legend"><span class="fg-green">cepat</span><span class="fg-yellow">benar, masih lambat</span><span class="fg-red">terakhir salah</span><span class="fg-new">belum dicoba</span></div>`;
  }

  function speedHome() {
    const chips = [...TBL, 'mix', 'weak'].map((t) => `<button class="sp-chip ${spTable === t ? 'on' : ''}" data-act="sptable" data-id="${t}">${t === 'mix' ? '2–10 campur' : t === 'weak' ? '🎯 Yang lambat' : t}</button>`).join('');
    const ops = Object.entries(OPS).map(([k, l]) => `<button class="sp-chip ${spOp === k ? 'on' : ''}" data-act="spop" data-id="${k}">${l}</button>`).join('');
    const k = spKey(spOp, spTable), bs = S.speed.sprint[k], bt = S.speed.set[k];
    return `<div class="card sp-card" style="width:100%;text-align:left">
        <h2 style="margin:0 0 4px">⚡ Kali Kilat · Tabel Perkalian</h2>
        <p class="muted" style="margin:0 0 12px">Latih kecepatan perkalian dan pembagian. Fakta yang lambat akan lebih sering muncul di mode 🎯.</p>
        <div class="muted small">Soal</div><div class="sp-chips">${ops}</div>
        <div class="muted small" style="margin-top:10px">Tabel</div><div class="sp-chips">${chips}</div>
        <div class="sp-modes">
          <button class="btn yellow" data-act="spgo" data-id="sprint">🏃 Sprint 60 detik<small>${bs ? `Rekor: ${bs} benar` : 'Sebanyak mungkin!'}</small></button>
          <button class="btn blue" data-act="spgo" data-id="set">📝 20 soal<small>${bt ? `Rekor: ${fmtTime(bt)}` : 'Secepat mungkin!'}</small></button>
        </div></div>
      <div class="card" style="width:100%;text-align:left"><h3 style="margin:0 0 4px">🗺️ Peta Tabel Perkalian</h3>
        <p class="muted small" style="margin:0 0 10px">Sudah cepat (≤ ${FAST} detik): <b>${masteredCount()} dari ${ALL_PAIRS.length}</b> fakta. Targetnya semua hijau!</p>${factGrid()}</div>
      <a class="btn white block" style="width:100%" href="kilat.html?set=all&v=all" target="_blank" rel="noopener">🖨️ Cetak Lembar Kilat · 100 soal per halaman (A4)</a>`;
  }

  /** Kartu pemanasan harian di halaman Belajar. */
  function warmupCard() {
    const doneToday = S.speed.warmup === dayKey(), m = masteredCount();
    return `<div class="card warm-card ${doneToday ? 'done' : ''}"><div class="ac-ic">⚡</div>
      <div class="ac-body"><h3>Pemanasan Kali Kilat <span class="muted small">· 1 menit</span></h3>
        <p class="muted small" style="margin:2px 0 6px">${doneToday ? 'Sudah pemanasan hari ini ✓ Mau lagi?' : 'Sebelum belajar, latih perkalian 60 detik. Otak jadi cepat untuk olimpiade!'}</p>
        <div class="bar" style="height:10px"><div style="width:${(m / ALL_PAIRS.length) * 100}%;background:var(--yellow)"></div></div>
        <div class="muted small" style="margin-top:4px">Fakta perkalian yang sudah cepat: ${m}/${ALL_PAIRS.length} · <button class="linkbtn" data-act="nav" data-id="blitz">lihat peta →</button></div></div>
      <button class="btn yellow" data-act="spwarm">${doneToday ? 'Lagi' : 'Mulai'}</button></div>`;
  }

  /* ---------------- Program Liburan (3 minggu) ---------------- */
  const H = HOLIDAY;
  const hUnlocked = (n) => S.unlockAll || n === 1 || !!S.holiday.puzzle[n - 1];
  const hStatus = (n) => ({ drill: !!S.holiday.drill[n], puzzle: !!S.holiday.puzzle[n], mission: !!S.holiday.mission[n] });
  const hDone = (n) => { const s = hStatus(n); return s.drill && s.puzzle; };

  function viewHoliday() {
    const doneDays = Array.from({ length: H.DAYS }, (_, i) => i + 1).filter(hDone).length;
    const weeks = H.WEEKS.map((W) => {
      const tiles = [1, 2, 3, 4, 5].map((di) => {
        const n = (W.n - 1) * 5 + di, st = hStatus(n), unl = hUnlocked(n), D = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum'][di - 1];
        return `<button class="hday ${unl ? '' : 'locked'} ${hDone(n) ? 'done' : ''} ${di === 5 ? 'fri' : ''}" data-act="${unl ? 'hday' : ''}" data-i="${n}" ${unl ? '' : 'disabled'}>
          <span class="hd-n">${unl ? (hDone(n) ? '✅' : n) : '🔒'}</span><span class="hd-d">${D}${di === 5 ? ' ⭐' : ''}</span>
          <span class="hd-s"><i class="${st.drill ? 'on' : ''}">⚡</i><i class="${st.puzzle ? 'on' : ''}">🧩</i><i class="${st.mission ? 'on' : ''}">🛒</i></span></button>`;
      }).join('');
      return `<div class="hweek" style="--c:${W.color};--cd:${W.dark}">
        <div class="hweek-h"><span class="ic">${W.icon}</span><div><div class="k">Minggu ${W.n} · Week ${W.n}</div><b>${W.title}</b><div class="muted small">${W.en} · ⚡ tabel ${W.tables.length > 5 ? '2–10' : W.tables.join(', ')}</div></div></div>
        <div class="hdays">${tiles}</div></div>`;
    }).join('');
    return `${lanjutHero()}<h2 class="section-h lj-old">🏖️ Bagian 1 · Program Liburan 3 Minggu ${doneDays === H.DAYS ? '✅' : ''}</h2>
      <div class="holi-hero"><div><div class="k">Program Liburan · Holiday Plan</div><h2>3 Minggu Jago Hitung 🏖️</h2>
        <p>Setiap hari: ⚡ Kali Kilat · 🧩 10 teka-teki · 🛒 Misi matematika</p>
        <div class="bar" style="background:rgba(255,255,255,.35)"><div style="width:${(doneDays / H.DAYS) * 100}%;background:#fff"></div></div>
        <div style="margin-top:6px;font-size:14px">${doneDays} / ${H.DAYS} hari selesai</div></div>${mascot(96, 'happy', 'bounce')}</div>
      ${weeks}
      <div class="card" style="margin-top:18px"><h3>🖨️ Lembar kerja A4 (untuk orang tua)</h3>
        <p class="muted" style="margin:0 0 12px">Soal di kertas <b>sama persis</b> dengan soal di aplikasi untuk hari itu, lengkap dengan kunci jawaban.</p>
        <a class="btn white" href="worksheet.html?day=all" target="_blank" rel="noopener">Cetak semua 15 hari</a></div>
      <p class="muted small" style="margin-top:14px">Tips: 45–60 menit per hari sudah cukup. Sabtu & Minggu: main game matematika saja. Hari berikutnya terbuka setelah teka-teki hari ini selesai.</p>`;
  }

  function viewHoliDay() {
    const D = H.getDay(holiDay), W = D.W, st = hStatus(D.n), dr = S.holiday.drill[D.n], pz = S.holiday.puzzle[D.n];
    const slow = dr && dr.slow && dr.slow.length ? `<div class="chips">${dr.slow.map((f) => `<span>${f}</span>`).join('')}</div>` : '';
    return `<div style="--sec:${W.color};--sec-d:${W.dark}">
      <button class="btn ghost" data-act="hback" style="padding:6px 0">← Semua hari</button>
      <div class="sec-banner" style="position:static"><div><div class="k">Minggu ${W.n} · Hari ${D.n} · ${D.dayName}</div><h2>${W.title}</h2><p>${W.en}</p></div><div class="icon">${D.friday ? '⭐' : W.icon}</div></div>
      ${D.friday ? `<div class="card fri-card">⭐ <b>Hari Tantangan! · Challenge Day!</b> Ada 3 soal tantangan hari ini. Mencoba saja sudah hebat! Bonus 💎 20.</div>` : ''}
      <div class="card word-card"><div class="muted small">KATA HARI INI · WORD OF THE DAY</div><div class="word"><b>${D.word[0]}</b> = <i>${D.word[1]}</i></div></div>
      <div class="act-card ${st.drill ? 'done' : ''}"><div class="ac-ic">⚡</div><div class="ac-body"><h3>1. Kali Kilat <span class="muted small">· Speed drill</span></h3>
        <p class="muted">${D.facts.length} soal perkalian (tabel ${W.tables.length > 5 ? '2–10' : W.tables.join(', ')}). Target: kurang dari <b>${D.target} detik</b> per soal.</p>
        ${dr ? `<p class="small">🏅 Terbaik: <b>${fmtTime(dr.best)}</b> (${dr.bestAvg.toFixed(1)} dtk/soal)${dr.slow?.length ? ' · Masih lambat:' : ' · Semua cepat! 🎉'}</p>${slow}` : ''}</div>
        <button class="btn yellow" data-act="hdrill" data-i="${D.n}">${st.drill ? 'Lagi' : 'Mulai'}</button></div>
      <div class="act-card ${st.puzzle ? 'done' : ''}"><div class="ac-ic">🧩</div><div class="ac-body"><h3>2. Teka-teki <span class="muted small">· Puzzles</span></h3>
        <p class="muted">10 soal: ${D.friday ? '5 mudah, 2 agak sulit, 3 tantangan' : '7 mudah, 2 agak sulit, 1 tantangan'}. Bahasa Indonesia & English.</p>
        ${pz ? `<p class="small">🏅 Akurasi terbaik: <b>${pz.acc}%</b></p>` : ''}</div>
        <button class="btn" data-act="hpuzzle" data-i="${D.n}">${st.puzzle ? 'Lagi' : 'Mulai'}</button></div>
      <div class="act-card ${st.mission ? 'done' : ''}"><div class="ac-ic">🛒</div><div class="ac-body"><h3>3. Misi Matematika <span class="muted small">· Math mission</span></h3>
        <p>${D.mission[0]}</p><p class="muted"><i>${D.mission[1]}</i></p></div>
        <button class="btn blue" data-act="hmission" data-i="${D.n}" ${st.mission ? 'disabled' : ''}>${st.mission ? 'Selesai ✓' : 'Sudah!'}</button></div>
      <div class="act-card ${S.holiday.sprint[D.n] ? 'done' : ''}"><div class="ac-ic">🏃</div><div class="ac-body"><h3>4. Sprint 60 Detik <span class="muted small">· Bonus speed round</span></h3>
        <p class="muted">Berapa banyak soal ${D.week === 3 ? 'kali &amp; bagi' : 'perkalian'} (tabel ${W.tables.length > 5 ? '2–10' : W.tables.join(', ')}) yang bisa kamu jawab dalam 1 menit?</p>
        ${S.holiday.sprint[D.n] ? `<p class="small">🏅 Rekor: <b>${S.holiday.sprint[D.n]} benar</b>${D.n > 1 && S.holiday.sprint[D.n - 1] ? ` · kemarin ${S.holiday.sprint[D.n - 1]}` : ''}</p>` : ''}</div>
        <button class="btn yellow" data-act="hsprint" data-i="${D.n}">${S.holiday.sprint[D.n] ? 'Lagi' : 'Mulai'}</button></div>
      <a class="btn white block" style="margin-top:16px" href="worksheet.html?day=${D.n}" target="_blank" rel="noopener">🖨️ Cetak lembar kerja hari ${D.n} (A4)</a>
      <a class="btn white block" style="margin-top:10px" href="kilat.html?set=${'ABC'[D.week - 1]}&v=${((D.n - 1) % 5) + 1}" target="_blank" rel="noopener">⚡ Cetak Lembar Kilat ${'ABC'[D.week - 1]}${((D.n - 1) % 5) + 1} · 100 soal (A4)</a>
      ${D.n < H.DAYS && hUnlocked(D.n + 1) ? `<div style="text-align:center;margin-top:14px"><button class="btn white" data-act="hday" data-i="${D.n + 1}">Hari ${D.n + 1} →</button></div>` : ''}
    </div>`;
  }

  const fmtTime = (secs) => `${Math.floor(secs / 60)}:${String(Math.round(secs % 60)).padStart(2, '0')}`;

  function startHolidayPuzzle(n) {
    const D = H.getDay(n);
    lesson = {
      holiday: n, sec: { color: D.W.color, dark: D.W.dark }, friday: D.friday,
      si: 0, ui: null, title: `Hari ${n} · Teka-teki`, icon: '🧩', level: null,
      qs: D.questions.map((q) => ({ ...q })), total: D.questions.length, idx: 0, solved: 0,
      hearts: HEARTS, mistakes: 0, firstTry: 0, combo: 0, maxCombo: 0, start: Date.now(),
      state: 'ask', sel: null, input: '', anim: '', praise: '', wrong: [],
    };
    render();
    scrollTo(0, 0);
  }

  function finishHolidayPuzzle(L) {
    const n = L.holiday, secs = Math.round((Date.now() - L.start) / 1000);
    const acc = Math.round((L.firstTry / L.total) * 100), perfect = L.mistakes === 0;
    const first = !S.holiday.puzzle[n];
    const xp = 15 + (perfect ? 5 : 0), gems = 10 + (perfect ? 5 : 0) + (L.friday && first ? 20 : 0);
    S.holiday.puzzle[n] = { acc: Math.max(acc, S.holiday.puzzle[n]?.acc || 0), date: dayKey() };
    logTime(secs);
    logDay().ses[`H${n}`] = { pz: acc, h: half() };
    S.lessonsDone++;
    if (perfect) S.perfect++;
    S.bestCombo = Math.max(S.bestCombo, L.maxCombo);
    S.gems += gems;
    addXP(xp);
    checkBadges();
    const missed = L.qs.filter((q) => q._retry);
    const wrongList = missed.length
      ? `<div class="card" style="max-width:440px;text-align:left"><h3>Perlu dilatih lagi · Needs more practice</h3><p class="muted small" style="margin:0">Soal yang tadi salah dulu: ${missed.length}. Tidak apa-apa, ini bagian dari belajar! 💪</p></div>`
      : '';
    result = { success: true, holiday: n, xp, gems, acc, secs, perfect, levelUp: null, isExam: false, title: L.title, wrongList };
    lesson = null;
    render();
    sfx('win');
    confetti();
  }

  function missionDone(n) {
    if (S.holiday.mission[n]) return;
    S.holiday.mission[n] = dayKey();
    S.gems += 5;
    addXP(5);
    save();
    sfx('win');
    toast('🛒', 'Misi selesai! +5 💎');
    render();
  }

  /* ---------- Kali Kilat (latihan cepat perkalian) ---------- */
  function startDrill(n) {
    const D = H.getDay(n);
    drill = { n, facts: shuffle(D.facts), target: D.target, i: 0, input: '', t0: Date.now(), tq: Date.now(), times: [], missed: new Set(), flash: '', over: false };
    clearInterval(drillTimer);
    drillTimer = setInterval(() => {
      if (!drill || drill.over) return clearInterval(drillTimer);
      const el = document.getElementById('dtimer');
      if (el) el.textContent = fmtTime((Date.now() - drill.t0) / 1000);
    }, 500);
    render();
  }
  function drillKey(k) {
    const d = drill;
    if (!d || d.over) return;
    if (k === 'del') d.input = d.input.slice(0, -1);
    else if (k === 'C') d.input = '';
    else if (d.input.length < 3) d.input += k;
    const f = d.facts[d.i], ans = String(f.ans);
    if (d.input === ans) {
      d.times.push({ f, secs: (Date.now() - d.tq) / 1000 });
      recFact(f.a, f.b, !d.missed.has(`${f.a} × ${f.b}`), (Date.now() - d.tq) / 1000);
      sfx('ok');
      d.i++; d.input = ''; d.flash = 'right'; d.tq = Date.now();
      if (d.i >= d.facts.length) return endDrill();
    } else if (!ans.startsWith(d.input)) {
      sfx('bad');
      if (!d.missed.has(`${f.a} × ${f.b}`)) recFact(f.a, f.b, false, 0);
      d.missed.add(`${f.a} × ${f.b}`);
      d.flash = 'wrong'; d.input = '';
    } else d.flash = '';
    render();
  }
  function endDrill() {
    clearInterval(drillTimer);
    const d = drill;
    d.over = true;
    d.secs = (Date.now() - d.t0) / 1000;
    d.avg = d.secs / d.facts.length;
    const slow = new Set(d.missed);
    for (const t of d.times) if (t.secs > d.target) slow.add(`${t.f.a} × ${t.f.b}`);
    d.slow = [...slow];
    { const g = logDay(); logTime(d.secs); d.times.forEach((t) => logFact(g, t.f.a, t.f.b, t.secs, d.missed.has(`${t.f.a} × ${t.f.b}`))); }
    const prev = S.holiday.drill[d.n];
    d.record = !prev || d.secs < prev.best;
    S.holiday.drill[d.n] = {
      best: prev ? Math.min(prev.best, d.secs) : d.secs,
      bestAvg: prev ? Math.min(prev.bestAvg, d.avg) : d.avg,
      slow: d.slow, date: dayKey(),
    };
    S.gems += 5;
    addXP(10);
    checkBadges();
    sfx('win');
    if (d.avg <= d.target) confetti();
    render();
  }
  function viewDrill() {
    const d = drill;
    if (!d.over) {
      const f = d.facts[d.i];
      return `<div class="lesson" style="--sec:#ffc800;--sec-d:#e5a800"><div class="lesson-top"><button class="x-btn" data-act="dquit" aria-label="Keluar">✕</button>
        <div class="bar"><div style="width:${(d.i / d.facts.length) * 100}%;background:var(--yellow)"></div></div>
        <span id="dtimer" class="timer" style="font-size:26px">${fmtTime((Date.now() - d.t0) / 1000)}</span></div>
        <div class="lesson-body" style="padding-bottom:60px">
          <div class="q-kicker" style="color:var(--yellow-d)">⚡ Kali Kilat · Hari ${d.n} · ${d.i + 1} / ${d.facts.length}</div>
          <div class="q-head">${mascot(80, d.flash === 'wrong' ? 'sad' : 'happy', d.flash === 'right' ? 'jump' : d.flash === 'wrong' ? 'shake' : '')}<div class="bubble"><div class="eq">${f.a} × ${f.b} = ?</div></div></div>
          <div class="answer-box ${d.input ? '' : 'empty'} ${d.flash === 'wrong' ? 'wrong' : ''}">${d.input || 'Ketik jawabanmu'}<span class="caret"></span></div>
          <div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => `<button class="key" data-act="dkey" data-id="${x}">${x}</button>`).join('')}
          <button class="key del" data-act="dkey" data-id="C">C</button><button class="key" data-act="dkey" data-id="0">0</button><button class="key del" data-act="dkey" data-id="del">⌫</button></div>
          <p class="hint">Jawaban langsung diperiksa saat diketik. Target: &lt; ${d.target} detik per soal.</p>
        </div></div>`;
    }
    const good = d.avg <= d.target;
    return shell(`<div class="blitz">${mascot(140, 'happy', 'bounce')}
      <h1 style="font-size:30px;color:var(--orange)">${good ? 'Super cepat! ⚡' : 'Selesai! 👏'}</h1>
      <div class="res-cards">
        <div class="res-card" style="--c:var(--orange)"><div class="t">Waktu</div><div class="v">⏱️ ${fmtTime(d.secs)}</div></div>
        <div class="res-card" style="--c:${good ? 'var(--green)' : 'var(--yellow)'}"><div class="t">Per soal</div><div class="v">${d.avg.toFixed(1)} dtk</div></div>
        <div class="res-card" style="--c:var(--blue)"><div class="t">Permata</div><div class="v">💎 +5</div></div>
      </div>
      <p class="muted" style="margin:0">Target: ${d.target} detik per soal${d.record ? ' · 🎉 Rekor baru hari ini!' : ''}</p>
      ${d.slow.length ? `<div class="card" style="width:100%"><h3>Latih lagi · Practise these</h3><div class="chips">${d.slow.map((x) => `<span>${x}</span>`).join('')}</div></div>` : '<p style="font-size:18px">Semua soal cepat dan benar! 🌟</p>'}
      <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><button class="btn white" data-act="ddone">Selesai</button><button class="btn yellow" data-act="hdrill" data-i="${d.n}">Main lagi</button></div></div>`);
  }

  /* ---------------- Liburan Lanjutan (10 hari × 2 sesi) ---------------- */
  const LJ = LANJUT;
  const SK = (n, s) => `${n}${s}`;
  const ljUnlocked = (n) => S.unlockAll || n === 1 || !!S.lanjut.test[SK(n - 1, 'pagi')];
  const ljSessDone = (n, s) => !!S.lanjut.test[SK(n, s)] && !!S.lanjut.bar[SK(n, s)];
  const ljDayDone = (n) => ljSessDone(n, 'pagi') && ljSessDone(n, 'sore');
  const LJ_PDF = 'Lembar-Kerja-Liburan-Lanjutan-10-Hari.pdf';
  const ljPages = (n) => `${5 * n - 4}–${5 * n}`;

  function lanjutHero() {
    const doneDays = Array.from({ length: LJ.DAYS }, (_, i) => i + 1).filter(ljDayDone).length;
    const tiles = Array.from({ length: LJ.DAYS }, (_, i) => {
      const n = i + 1, D = LJ.getDay(n), unl = ljUnlocked(n);
      return `<button class="lday ${unl ? '' : 'locked'} ${ljDayDone(n) ? 'done' : ''}" style="--c:${D.color};--cd:${D.dark}" data-act="${unl ? 'lday' : ''}" data-i="${n}" ${unl ? '' : 'disabled'}>
        <span class="ld-ic">${unl ? (ljDayDone(n) ? '✅' : D.T.icon) : '🔒'}</span><span class="ld-n">Hari ${n}${D.last ? ' 🏆' : ''}</span>
        <span class="ld-t">${D.T.id}</span><span class="ld-d">${D.date}</span>
        <span class="hd-s"><i class="${ljSessDone(n, 'pagi') ? 'on' : ''}">🌅</i><i class="${ljSessDone(n, 'sore') ? 'on' : ''}">🌇</i></span></button>`;
    }).join('');
    return `<div class="holi-hero" style="background:linear-gradient(135deg,#00b8a9,#1cb0f6)"><div><div class="k">Liburan Lanjutan · Holiday Part 2</div><h2>10 Hari Soal Cerita & Model Batang 📊</h2>
        <p>Singapore Math · 2 sesi sehari: 🌅 pagi &amp; 🌇 sore · 29 Des – 12 Jan</p>
        <div class="bar" style="background:rgba(255,255,255,.35)"><div style="width:${(doneDays / LJ.DAYS) * 100}%;background:#fff"></div></div>
        <div style="margin-top:6px;font-size:14px">${doneDays} / ${LJ.DAYS} hari selesai</div></div>${mascot(96, 'happy', 'bounce')}</div>
      <div class="ldays">${tiles}</div>
      <div class="card" style="margin-top:14px"><h3>Untuk orang tua</h3>
        <p class="muted small" style="margin:0 0 12px">Setiap hari: 1 tipe soal baru + contoh lengkap langkah demi langkah. Sesi pagi ±30 menit, sesi sore ±30 menit (soal berbeda, ada ulangan dari hari sebelumnya). Hari berikutnya terbuka setelah tes pagi selesai.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn white" href="lanjutan.html?day=all" target="_blank" rel="noopener">🖨️ Cetak 10 hari (A4) + kunci</a>
        <button class="btn blue" data-act="nav" data-id="report">📋 Laporan & saran</button></div></div>`;
  }

  function viewLanjutDay() {
    const D = LJ.getDay(lday), T = D.T, ex = !!S.lanjut.ex[D.n];
    const res = (r) => (r ? `<p class="small">🏅 Akurasi terbaik: <b>${r.acc}%</b>${r.last !== undefined && r.last !== r.acc ? ` · terakhir ${r.last}%` : ''}</p>` : '');
    const sess = (s) => {
      const k = SK(D.n, s), M = LJ.SESS[s], b = S.lanjut.bar[k], t = S.lanjut.test[k], spr = S.lanjut.sprint[k];
      const nTest = D.last ? 6 : 4;
      return `<h2 class="section-h">${M.icon} ${M.id} <span class="muted small">· ${M.en} session</span>${ljSessDone(D.n, s) ? ' ✅' : ''}</h2>
        <div class="act-card ${spr ? 'done' : ''}"><div class="ac-ic">⚡</div><div class="ac-body"><h3>1. Sprint 60 detik <span class="muted small">· ${s === 'pagi' ? 'perkalian' : 'kali & bagi'}</span></h3>
          <p class="muted">Pemanasan: tabel 2–10.</p>${spr ? `<p class="small">🏅 Rekor: <b>${spr} benar</b></p>` : ''}</div>
          <button class="btn yellow" data-act="lsprint" data-i="${D.n}" data-id="${s}">${spr ? 'Lagi' : 'Mulai'}</button></div>
        <div class="act-card ${b ? 'done' : ''}"><div class="ac-ic">📊</div><div class="ac-body"><h3>2. Model Batang <span class="muted small">· Bar models</span></h3>
          <p class="muted">6 soal: baca model batangnya, lalu hitung.${s === 'sore' && D.n > 1 && !D.last ? ' Ada 2 soal ulangan dari hari sebelumnya.' : ''}</p>${res(b)}</div>
          <button class="btn" data-act="lbar" data-i="${D.n}" data-id="${s}">${b ? 'Lagi' : 'Mulai'}</button></div>
        <div class="act-card ${t ? 'done' : ''} ${ex ? '' : 'locked'}"><div class="ac-ic">📖</div><div class="ac-body"><h3>3. Tes Soal Cerita <span class="muted small">· Story test</span></h3>
          <p class="muted">${nTest} soal cerita panjang dengan beberapa langkah.${ex ? ' Gambar model batang di kertas dulu!' : ' 🔒 Baca contoh soal di atas dulu ya.'}</p>${res(t)}</div>
          ${ex ? `<button class="btn purple" data-act="ltest" data-i="${D.n}" data-id="${s}">${t ? 'Lagi' : 'Mulai'}</button>` : `<button class="btn blue" data-act="lex" data-i="${D.n}">Lihat contoh</button>`}</div>`;
    };
    return `<div style="--sec:${D.color};--sec-d:${D.dark}">
      <button class="btn ghost" data-act="lback" style="padding:6px 0">← Semua hari</button>
      <div class="sec-banner" style="position:static"><div><div class="k">Liburan Lanjutan · Hari ${D.n} · ${D.date}</div><h2>${T.id}</h2><p>${T.en}${D.last ? ' · Ujian Akhir Liburan 🏆 (semua tipe soal)' : ''}</p></div><div class="icon">${T.icon}</div></div>
      <div class="card lj-rule"><b>📌 Aturan hari ini · Today's rule</b><p style="margin:6px 0 2px">${T.rule[0]}</p><p class="muted" style="margin:0"><i>${T.rule[1]}</i></p></div>
      <div class="act-card ${ex ? 'done' : ''}"><div class="ac-ic">👀</div><div class="ac-body"><h3>Contoh soal + langkah <span class="muted small">· Worked example</span></h3>
        <p class="muted">Baca dulu <b>sebelum</b> tes: 1. Baca → 2. Gambar → 3. Hitung → 4. Periksa.</p></div>
        <button class="btn blue" data-act="lex" data-i="${D.n}">${ex ? 'Lihat lagi' : 'Mulai'}</button></div>
      ${sess('pagi')}${sess('sore')}
      <a class="btn white block" style="margin-top:16px" href="lanjutan.html?day=${D.n}" target="_blank" rel="noopener">🖨️ Cetak lembar kerja hari ${D.n} (A4) + kunci jawaban</a>
      <a class="btn white block" style="margin-top:10px" href="kilat.html?set=E&v=${((D.n - 1) % 5) + 1}" target="_blank" rel="noopener">⚡ Cetak Lembar Kilat E${((D.n - 1) % 5) + 1} · 100 soal campuran (A4)</a>
      ${D.n < LJ.DAYS && ljUnlocked(D.n + 1) ? `<div style="text-align:center;margin-top:14px"><button class="btn white" data-act="lday" data-i="${D.n + 1}">Hari ${D.n + 1} →</button></div>` : ''}
    </div>`;
  }

  function viewExample() {
    const D = LJ.getDay(exv.n), E = D.example, k = exv.step, all = k >= E.steps.length;
    const steps = E.steps.slice(0, k).map(([h, t, viz], i) => `<div class="ex-step ${i === k - 1 ? 'new' : ''}"><div class="ex-h"><span>${i + 1}</span>${h}</div><div class="ex-t">${t}</div>${viz ? `<div class="visual">${viz}</div>` : ''}</div>`).join('');
    return `<div style="--sec:${D.color};--sec-d:${D.dark}">
      <button class="btn ghost" data-act="exclose" style="padding:6px 0">← Kembali</button>
      <div class="q-kicker">👀 Contoh · Worked example · ${D.T.icon} ${D.T.id}</div>
      <div class="q-head">${mascot(80, 'think')}<div class="bubble long">${E.q}<div class="en-line">${E.en}</div></div></div>
      ${steps}
      ${all ? `<div class="card ex-done"><h3>🎉 Jawaban: ${E.answer.toLocaleString('id-ID')}</h3>
          <p class="small" style="margin:0 0 12px">Sekarang giliranmu! Untuk setiap soal cerita, pakai 4 langkah yang sama: <b>Baca → Gambar → Hitung → Periksa</b>. Siapkan kertas untuk menggambar model batang.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn purple" data-act="ltest" data-i="${D.n}" data-id="pagi">📖 Mulai tes pagi</button>
          <button class="btn white" data-act="exclose">Kembali ke Hari ${D.n}</button></div></div>`
        : `<button class="btn block" data-act="exnext" style="margin-top:14px">${k === 0 ? 'Langkah 1: Baca ▶' : `Langkah ${k + 1} ▶`}</button>`}
    </div>`;
  }
  function exStep() {
    const E = LJ.getDay(exv.n).example;
    exv.step++;
    sfx('tap');
    if (exv.step >= E.steps.length && !S.lanjut.ex[exv.n]) { S.lanjut.ex[exv.n] = dayKey(); addXP(5); sfx('win'); }
    render();
    setTimeout(() => [...document.querySelectorAll('.ex-step, .ex-done')].pop()?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  }

  function startLanjut(n, s, kind) {
    const D = LJ.getDay(n), Ss = LJ.getSession(n, s), qs = (kind === 'bar' ? Ss.bar : Ss.test).map((q) => ({ ...q }));
    lesson = {
      lanjut: { n, s, kind }, sec: { color: D.color, dark: D.dark },
      si: 0, ui: null, title: `Hari ${n} · ${kind === 'bar' ? 'Model Batang' : 'Soal Cerita'} · ${LJ.SESS[s].id}`, icon: kind === 'bar' ? '📊' : '📖', level: null,
      qs, total: qs.length, idx: 0, solved: 0,
      hearts: HEARTS, mistakes: 0, firstTry: 0, combo: 0, maxCombo: 0, start: Date.now(),
      state: 'ask', sel: null, input: '', anim: '', praise: '',
    };
    exv = null;
    render();
    scrollTo(0, 0);
  }
  function finishLanjut(L) {
    const { n, s, kind } = L.lanjut, k = SK(n, s), store = S.lanjut[kind];
    const secs = Math.round((Date.now() - L.start) / 1000), acc = Math.round((L.firstTry / L.total) * 100), perfect = L.mistakes === 0;
    const wrongTypes = [...new Set(L.qs.filter((q) => q._retry).map((q) => q.type))];
    store[k] = { acc: Math.max(acc, store[k]?.acc || 0), last: acc, date: dayKey(), wrong: wrongTypes };
    logTime(secs);
    { const d = logDay(); d.ses[k] = { ...(d.ses[k] || {}), [kind]: acc }; }
    const xp = (kind === 'test' ? 20 : 10) + (perfect ? 5 : 0), gems = (kind === 'test' ? 10 : 5) + (perfect ? 5 : 0);
    S.lessonsDone++;
    if (perfect) S.perfect++;
    S.bestCombo = Math.max(S.bestCombo, L.maxCombo);
    S.gems += gems;
    addXP(xp);
    checkBadges();
    const tips = wrongTypes.map((t) => `<li><b>${LJ.TYPES[t].icon} ${LJ.TYPES[t].id}</b>: ${LJ.TYPES[t].rule[0]}</li>`).join('');
    const wrongList = wrongTypes.length
      ? `<div class="card" style="max-width:480px;text-align:left"><h3>Perlu dilatih lagi · Needs more practice</h3><ul class="small" style="margin:0;padding-left:18px">${tips}</ul>
        <p class="muted small" style="margin:8px 0 0">Tip: buka lagi "Contoh soal + langkah" untuk tipe ini.</p></div>` : '';
    result = { success: true, lanjut: n, xp, gems, acc, secs, perfect, levelUp: null, isExam: false, title: L.title, wrongList,
      heading: kind === 'test' ? (perfect ? 'Tes Sempurna! 💯' : 'Tes Soal Cerita Selesai! 📖') : 'Model Batang Selesai! 📊' };
    lesson = null;
    render();
    sfx('win');
    confetti();
  }

  /* ---------------- Catatan harian (untuk rapor mingguan) ----------------
     S.log[YYYY-MM-DD] = { n, ok, sec, t:{tag:[n,ok,nSore,okSore]}, h:{pagi|sore:[..]}, lg:{id|en:[..]},
                           ses:{'4pagi':{bar,test}, 'H3':{pz,h}}, sp, spn, f:{'7x8':[n,detik,lambat]} } */
  const half = (L) => (L && L.lanjut ? L.lanjut.s : new Date().getHours() < 13 ? 'pagi' : 'sore');
  function logDay(k = dayKey()) {
    ensureLog();
    if (!S.log[k]) {
      const old = addDays(k, -180);
      Object.keys(S.log).forEach((x) => { if (x < old) delete S.log[x]; });
      S.log[k] = { n: 0, ok: 0, sec: 0, t: {}, h: {}, lg: {}, ses: {}, sp: 0, spn: 0, f: {} };
    }
    return S.log[k];
  }
  function logTime(secs) { if (secs > 0) logDay().sec += Math.min(Math.round(secs), 1800); }
  function logFact(d, a, b, secs, slow) {
    if (a < 2 || b < 2 || a > 10 || b > 10) return;
    const k = fKey(a, b), f = d.f[k] || (d.f[k] = [0, 0, 0]);
    f[0]++; f[1] = +(f[1] + Math.min(secs, 15)).toFixed(1); if (slow || secs > FAST + 1) f[2]++;
  }
  // Sekali saja: isi catatan dari skor lama yang sudah bertanggal (sebelum rapor mingguan ada).
  function ensureLog() {
    if (S.logInit) return;
    S.logInit = true;
    const get = (k) => S.log[k] || (S.log[k] = { n: 0, ok: 0, sec: 0, t: {}, h: {}, lg: {}, ses: {}, sp: 0, spn: 0, f: {}, bf: true });
    for (const kind of ['bar', 'test']) for (const [k, v] of Object.entries(S.lanjut[kind] || {})) {
      const m = /^(\d+)(pagi|sore)$/.exec(k);
      if (!m || !v?.date) continue;
      const n = +m[1], acc = v.last ?? v.acc, Ss = LJ.getSession(n, m[2]), tot = (kind === 'bar' ? Ss.bar : Ss.test).length, d = get(v.date);
      d.ses[k] = { ...(d.ses[k] || {}), [kind]: acc };
      d.n += tot; d.ok += Math.round((acc * tot) / 100); d.bf = true;
    }
    for (const [n, v] of Object.entries(S.holiday.puzzle || {})) {
      if (!v?.date) continue;
      const d = get(v.date), tot = H.getDay(+n).questions.length;
      d.ses[`H${n}`] = { pz: v.acc, h: 'pagi' };
      d.n += tot; d.ok += Math.round((v.acc * tot) / 100); d.bf = true;
    }
  }

  /* ---------------- Statistik per keterampilan (untuk laporan) ---------------- */
  function recStat(L, q, ok) {
    const tag = q.tag || (L.ready ? 'R:fondasi' : L.holiday ? `H:w${Math.ceil(L.holiday / 5)}` : null);
    if (!tag) return;
    const st = S.stats[tag] || { n: 0, ok: 0 };
    st.n++;
    if (ok) st.ok++;
    st.d = dayKey();
    S.stats[tag] = st;
    { const d = logDay(), h = half(L), inc = (o, k) => { const a = o[k] || (o[k] = [0, 0, 0, 0]); a[0]++; if (ok) a[1]++; if (h === 'sore') { a[2]++; if (ok) a[3]++; } };
      d.n++; if (ok) d.ok++; inc(d.t, tag); inc(d.h, h); if (q.lang) inc(d.lg, q.lang); }
    if (!ok) {
      const txt = String(q.q).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      S.wrongs.unshift({ tag, t: txt.length > 150 ? `${txt.slice(0, 148)}…` : txt, a: String(q.answer), d: dayKey() });
      if (S.wrongs.length > 60) S.wrongs.length = 60;
    }
  }

  /* ---------------- Laporan & saran untuk orang tua ---------------- */
  const pctOf = (st) => (st && st.n ? Math.round((st.ok / st.n) * 100) : null);
  const lvlOf = (p) => (p === null || p === undefined ? 'none' : p >= 85 ? 'good' : p >= 70 ? 'mid' : 'low');
  const UNIT_OF = {};
  SECTIONS.forEach((sec, si) => sec.units.forEach((u) => { UNIT_OF[u.id] = { u, si, sec }; }));
  const secIdx = (id) => SECTIONS.findIndex((s) => s.id === id);
  const H_WEEK = { 1: ['Tambah & kurang', 'aritmatika', 1], 2: ['Soal dua langkah & hitung cerdas', 'aritmatika', 5], 3: ['Perkalian & pembagian (soal cerita)', 'fondasi', 3] };
  const tagName = (tag) => {
    const [k, v] = tag.split(':');
    if (k === 'U') return UNIT_OF[v] ? `${UNIT_OF[v].u.icon} ${UNIT_OF[v].u.title}` : v;
    if (k === 'L') return `${LJ.TYPES[v].icon} ${LJ.TYPES[v].id}`;
    if (k === 'H') return `🏖️ Liburan minggu ${v.slice(1)}: ${H_WEEK[v.slice(1)][0]}`;
    return '📝 Tes Kesiapan Fondasi';
  };
  const typeDay = (t) => LJ.ORDER.indexOf(t) + 1;

  function analyze() {
    const recs = [], good = [];
    const add = (pri, title, why, todo, go) => recs.push({ pri, title, why, todo, go });
    // 1. Tabel perkalian
    const tStats = TBL.map((t) => {
      const st = TBL.map((b) => factStatus(t, b));
      const c = (x) => st.filter((y) => y === x).length;
      return { t, green: c('green'), yellow: c('yellow'), red: c('red'), nw: c('new') };
    });
    const slowCount = {};
    const normF = (f) => { const m = String(f).match(/(\d+)\s*×\s*(\d+)/); return m ? `${Math.min(+m[1], +m[2])} × ${Math.max(+m[1], +m[2])}` : f; };
    Object.values(S.holiday.drill || {}).forEach((d) => [...new Set((d.slow || []).map(normF))].forEach((f) => { slowCount[f] = (slowCount[f] || 0) + 1; }));
    const slowTop = Object.entries(slowCount).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const redFacts = ALL_PAIRS.filter(([a, b]) => factStatus(a, b) === 'red').map(([a, b]) => `${a} × ${b}`);
    const weakT = tStats.filter((x) => x.nw < 9 && (x.red > 0 || x.green < 6)).sort((a, b) => (b.red * 2 + b.yellow) - (a.red * 2 + a.yellow)).slice(0, 3);
    if (weakT.length) {
      const t = weakT[0].t;
      add(weakT.some((x) => x.red > 1) ? 1 : 2, `Kecepatan tabel perkalian ${weakT.map((x) => x.t).join(', ')}`,
        weakT.map((x) => `Tabel ${x.t}: ${x.green} cepat, ${x.yellow} masih lambat, ${x.red} salah terakhir`).join(' · ') + (redFacts.length ? `. Fakta yang terakhir salah: ${redFacts.slice(0, 8).join(', ')}.` : '.'),
        'Setiap hari 5 menit: 1× Sprint 60 detik pada tabel ini + ucapkan fakta yang lambat keras-keras 3 kali. Target: semua kotak hijau di Peta Tabel.',
        [{ act: 'rtable', id: t, label: `⚡ Sprint tabel ${t}` }, { act: 'nav', id: 'blitz', label: '🗺️ Peta Tabel (tab Kilat)' },
          { href: `kilat.html?set=${[6, 7, 8, 9].includes(t) ? 'B' : 'A'}&v=1`, label: `🖨️ Lembar Kilat ${[6, 7, 8, 9].includes(t) ? 'B (tabel 6–9)' : 'A (tabel 2, 3, 4, 5, 10)'}` }]);
    } else if (tStats.some((x) => x.nw < 9)) good.push('Kecepatan tabel perkalian');
    // 2. Program Liburan 15 hari
    for (const w of [1, 2, 3]) {
      const days = [1, 2, 3, 4, 5].map((d) => (w - 1) * 5 + d), rows = days.filter((n) => S.holiday.puzzle[n]);
      if (!rows.length) continue;
      const avg = Math.round(rows.reduce((s, n) => s + S.holiday.puzzle[n].acc, 0) / rows.length);
      const low = rows.filter((n) => S.holiday.puzzle[n].acc < 70).sort((a, b) => S.holiday.puzzle[a].acc - S.holiday.puzzle[b].acc);
      const slowDays = days.filter((n) => S.holiday.drill[n] && S.holiday.drill[n].bestAvg > H.getDay(n).target);
      if (avg < 80 || low.length) {
        const n = low[0] || rows.sort((a, b) => S.holiday.puzzle[a].acc - S.holiday.puzzle[b].acc)[0];
        add(avg < 70 ? 1 : 2, `Liburan minggu ${w}: ${H_WEEK[w][0]}`,
          `Rata-rata akurasi teka-teki ${avg}%.${low.length ? ` Hari di bawah 70%: ${low.map((d) => `Hari ${d} (${S.holiday.puzzle[d].acc}%)`).join(', ')}.` : ''}`,
          'Ulangi teka-teki hari terlemah di aplikasi (soalnya sama dengan lembar kerja). Kalau salah, minta dia membaca "Cara mengerjakan" lalu menjelaskan kembali dengan kata-katanya sendiri.',
          [{ act: 'goHday', i: n, label: `🧩 Buka Liburan Hari ${n}` }, { href: `worksheet.html?day=${n}`, label: `🖨️ Lembar Hari ${n} (PDF Liburan hal. ${2 * n - 1}–${2 * n})` },
            { act: 'lday', i: H_WEEK[w][2], label: `📊 Lanjutan Hari ${H_WEEK[w][2]}: ${LJ.TYPES[LJ.ORDER[H_WEEK[w][2] - 1]].id}` },
            { act: 'goSec', i: secIdx(H_WEEK[w][1]), label: `📚 Belajar → ${SECTIONS[secIdx(H_WEEK[w][1])].title}` }]);
      } else good.push(`Liburan minggu ${w}: ${H_WEEK[w][0]} (${avg}%)`);
      if (slowDays.length >= 2) add(3, `Kali Kilat minggu ${w} masih di atas target waktu`, `Hari ${slowDays.join(', ')}: rata-rata detik per soal masih di atas target.`,
        'Ulangi Kali Kilat hari tersebut sampai di bawah target. Jangan dipaksa — cukup 1–2 kali sehari.',
        [{ act: 'goHday', i: slowDays[0], label: `⚡ Buka Liburan Hari ${slowDays[0]}` }]);
    }
    // 3. Topik Belajar (dicatat mulai versi ini)
    for (const [tag, st] of Object.entries(S.stats)) {
      if (!tag.startsWith('U:') || st.n < 6 || !UNIT_OF[tag.slice(2)]) continue;
      const p = pctOf(st), U = UNIT_OF[tag.slice(2)];
      if (p < 70) add(2, `Topik ${U.u.icon} ${U.u.title} (${U.sec.title})`, `Akurasi jawaban pertama ${p}% dari ${st.n} soal.`,
        'Ulangi topik ini di jalur Belajar. Setelah setiap soal yang salah, baca langkah-langkahnya bersama.',
        [{ act: 'goSec', i: U.si, label: `📚 Belajar → ${U.sec.title} → ${U.u.title}` }].concat(U.sec.id === 'fondasi' ? [{ href: 'fondasi.html?day=all', label: '🖨️ Lembar kerja Fondasi' }] : []));
      else if (p >= 85) good.push(`${U.u.icon} ${U.u.title} (${p}%)`);
    }
    // 4. Fondasi
    if (S.ready && S.ready.score < 6) add(2, 'Dasar sebelum FPB & KPK', `Tes kesiapan ${S.ready.score}/6. Belum kuat: ${S.ready.missed.join(', ')}.`,
      'Ikuti jadwal Fondasi 14 hari dari atas, 15–20 menit sehari.',
      [{ act: 'goSec', i: secIdx('fondasi'), label: '🧱 Belajar → Fondasi FPB & KPK' }, { href: 'fondasi.html?day=0', label: '🖨️ Tes kesiapan (kertas)' }]);
    // 5. Liburan Lanjutan per tipe
    for (const t of LJ.ORDER) {
      const st = S.stats[`L:${t}`], p = pctOf(st), d = typeDay(t), T = LJ.TYPES[t];
      if (!st || st.n < 4) continue;
      if (p < 75) add(p < 60 ? 1 : 2, `Soal cerita: ${T.icon} ${T.id}`, `Akurasi jawaban pertama ${p}% dari ${st.n} soal.`,
        `Baca lagi contoh Hari ${d} bersama, lalu minta dia menggambar model batangnya di kertas sebelum menghitung. Aturan: ${T.rule[0]}`,
        [{ act: 'lday', i: d, label: `👀 Hari ${d}: contoh + latihan` }, { href: `lanjutan.html?day=${d}`, label: `🖨️ Lembar Hari ${d} (PDF Lanjutan hal. ${ljPages(d)})` }]);
      else if (p >= 85) good.push(`${T.icon} ${T.id} (${p}%)`);
    }
    // 6. Belum dikerjakan
    const notStarted = LJ.ORDER.map((t, i) => i + 1).filter((n) => !S.lanjut.test[SK(n, 'pagi')]);
    recs.sort((a, b) => a.pri - b.pri);
    return { recs, good, tStats, slowTop, redFacts, notStarted };
  }

  /* ---------------- Rapor mingguan ---------------- */
  const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'], BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const kDate = (k) => new Date(k + 'T00:00');
  const fmtD = (k, wd = true) => { const d = kDate(k); return `${wd ? `${HARI[d.getDay()]} ` : ''}${d.getDate()} ${BLN[d.getMonth()]}`; };
  const mondayOf = (k) => addDays(k, -((kDate(k).getDay() + 6) % 7));
  const weekDays = (mon) => Array.from({ length: 7 }, (_, i) => addDays(mon, i));
  const pc = (a) => (a && a[0] ? Math.round((a[1] / a[0]) * 100) : null);
  const add4 = (o, k, a) => { const x = o[k] || (o[k] = [0, 0, 0, 0]); for (let i = 0; i < 4; i++) x[i] += a[i] || 0; };
  let rtab = 'week', rweek = null;

  function weekAgg(mon) {
    ensureLog();
    const A = { mon, days: weekDays(mon), n: 0, ok: 0, sec: 0, act: [], xp: 0, t: {}, h: {}, lg: {}, sp: 0, spn: 0, f: {}, bf: false };
    for (const k of A.days) {
      const d = S.log[k], xp = S.history[k] || 0;
      A.xp += xp;
      if (xp > 0 || (d && (d.n || d.sec || Object.keys(d.ses).length))) A.act.push(k);
      if (!d) continue;
      A.n += d.n; A.ok += d.ok; A.sec += d.sec || 0; A.sp = Math.max(A.sp, d.sp || 0); A.spn += d.spn || 0;
      if (d.bf) A.bf = true;
      for (const g of ['t', 'h', 'lg']) for (const [k2, a] of Object.entries(d[g] || {})) add4(A[g], k2, a);
      for (const [k2, a] of Object.entries(d.f || {})) { const x = A.f[k2] || (A.f[k2] = [0, 0, 0]); x[0] += a[0]; x[1] += a[1]; x[2] += a[2]; }
    }
    A.acc = A.n ? Math.round((A.ok / A.n) * 100) : null;
    // kecepatan per tabel
    A.tables = TBL.map((t) => {
      let n = 0, secs = 0, slow = 0;
      const facts = [];
      for (const [k2, a] of Object.entries(A.f)) {
        const [x, y] = k2.split('x').map(Number);
        if (x !== t && y !== t) continue;
        n += a[0]; secs += a[1]; slow += a[2];
        facts.push({ f: `${x} × ${y}`, avg: a[1] / a[0], slow: a[2] });
      }
      return { t, n, avg: n ? secs / n : 0, slow, facts: facts.sort((p, q) => q.avg - p.avg) };
    });
    A.wrongs = S.wrongs.filter((w) => w.d >= A.days[0] && w.d <= A.days[6]);
    return A;
  }
  function latestWeek() {
    const keys = [...Object.keys(S.log).filter((k) => S.log[k].n || S.log[k].sec || Object.keys(S.log[k].ses).length), ...Object.keys(S.history)].sort();
    const thisMon = mondayOf(dayKey());
    if (!keys.length || keys[keys.length - 1] >= thisMon) return thisMon;
    return mondayOf(keys[keys.length - 1]);
  }

  // Tautan "buka di mana" + saran per topik
  const goBtn = (g) => (g.href ? `<a class="btn white sm" href="${g.href}" target="_blank" rel="noopener">${g.label}</a>`
    : `<button class="btn ${g.act === 'rtable' ? 'yellow' : 'blue'} sm" data-act="${g.act}" ${g.i !== undefined ? `data-i="${g.i}"` : ''} ${g.id !== undefined ? `data-id="${g.id}"` : ''}>${g.label}</button>`);
  function tagAdvice(tag) {
    const [k, v] = tag.split(':');
    if (k === 'L') {
      const d = typeDay(v), T = LJ.TYPES[v];
      return { todo: `Baca lagi contoh Hari ${d} bersama, lalu minta dia menggambar model batangnya di kertas sebelum menghitung. Aturan: ${T.rule[0]}`,
        go: [{ act: 'lday', i: d, label: `📱 Lanjutan Hari ${d} → contoh + sesi sore` }, { href: `lanjutan.html?day=${d}`, label: `📄 PDF Lanjutan hal. ${ljPages(d)}` }],
        plan: `ulang Lanjutan Hari ${d} sesi sore (${T.id})` };
    }
    if (k === 'U' && UNIT_OF[v]) {
      const U = UNIT_OF[v];
      return { todo: 'Ulangi topik ini di jalur Belajar. Setelah soal yang salah, baca langkah-langkahnya bersama, lalu minta dia menjelaskan kembali dengan kata-katanya sendiri.',
        go: [{ act: 'goSec', i: U.si, label: `📱 Belajar → ${U.sec.title} → ${U.u.title}` }].concat(U.sec.id === 'fondasi' ? [{ href: 'fondasi.html?day=all', label: '📄 Lembar kerja Fondasi' }] : []),
        plan: `Belajar → ${U.u.title}` };
    }
    if (k === 'H') {
      const w = +v.slice(1), days = [1, 2, 3, 4, 5].map((d) => (w - 1) * 5 + d).filter((n) => S.holiday.puzzle[n]);
      const n = days.sort((a, b) => S.holiday.puzzle[a].acc - S.holiday.puzzle[b].acc)[0] || (w - 1) * 5 + 1, ld = H_WEEK[w][2];
      return { todo: 'Ulangi teka-teki hari terlemah (soalnya sama dengan lembar kerja). Kalau salah, baca "Cara mengerjakan" bersama.',
        go: [{ act: 'goHday', i: n, label: `📱 Liburan Hari ${n}` }, { href: `worksheet.html?day=${n}`, label: `📄 PDF Liburan hal. ${2 * n - 1}–${2 * n}` }, { act: 'lday', i: ld, label: `📱 Lanjutan Hari ${ld}` }],
        plan: `ulang Liburan Hari ${n}` };
    }
    return { todo: 'Ikuti jadwal Fondasi dari atas, 15–20 menit sehari.', go: [{ act: 'goSec', i: secIdx('fondasi'), label: '📱 Belajar → Fondasi FPB & KPK' }], plan: 'Fondasi FPB & KPK' };
  }

  function weekAnalyze(mon) {
    const A = weekAgg(mon), P = weekAgg(addDays(mon, -7));
    const strengths = [], improve = [], notes = [];
    // --- kekuatan
    const tagList = Object.entries(A.t).filter(([, a]) => a[0] >= 4).map(([tag, a]) => ({ tag, a, p: pc(a) }));
    tagList.filter((x) => x.p >= 85).sort((x, y) => y.p - x.p || y.a[0] - x.a[0]).slice(0, 3)
      .forEach((x) => strengths.push({ s: 3, title: `${tagName(x.tag)} — ${x.p}%`, txt: `${x.a[1]} dari ${x.a[0]} soal benar pada percobaan pertama.${x.tag.startsWith('L:') ? ` Sudah paham: ${LJ.TYPES[x.tag.slice(2)].rule[0]}` : ''}` }));
    const en = pc(A.lg.en), id = pc(A.lg.id);
    if (A.lg.en?.[0] >= 4 && en >= 80) strengths.push({ s: 2, title: `Soal bahasa Inggris — ${en}%`, txt: `English story problems: ${A.lg.en[1]}/${A.lg.en[0]} correct${id !== null ? ` (Bahasa Indonesia ${id}%)` : ''}. Great reading!` });
    if (A.sp && P.sp && A.sp > P.sp) strengths.push({ s: 2, title: `Sprint naik ${P.sp} → ${A.sp}`, txt: `Rekor sprint 60 detik minggu ini naik ${A.sp - P.sp} soal dibanding minggu lalu.` });
    const fastT = A.tables.filter((x) => x.n >= 5 && x.avg <= 2.5).map((x) => x.t);
    if (fastT.length >= 2) strengths.push({ s: 1, title: `Tabel ${fastT.join(', ')} sudah cepat`, txt: 'Rata-rata di bawah 2,5 detik per soal. Hafalannya sudah otomatis.' });
    if (A.act.length >= 5) strengths.push({ s: 1, title: `Rajin: ${A.act.length} hari belajar`, txt: 'Latihan teratur setiap hari, inilah kunci kemajuannya.' });
    strengths.sort((x, y) => y.s - x.s);
    // --- perlu dilatih
    tagList.filter((x) => x.p < 75).forEach((x) => {
      const adv = tagAdvice(x.tag), pm = [x.a[0] - x.a[2], x.a[1] - x.a[3]], sr = [x.a[2], x.a[3]];
      let why = `${x.a[1]} dari ${x.a[0]} soal benar pada percobaan pertama.`;
      if (pm[0] >= 2 && sr[0] >= 2) why += ` Pagi ${pc(pm)}% · sore ${pc(sr)}%.`;
      const ex = A.wrongs.filter((w) => w.tag === x.tag).slice(0, 2);
      improve.push({ bad: 100 - x.p, title: `${tagName(x.tag)} — ${x.p}%`, why, ex, todo: adv.todo, go: adv.go, plan: adv.plan });
    });
    // Dari skor sesi (untuk data lama tanpa rincian per topik)
    const bySes = {};
    for (const k of A.days) for (const [sk, v] of Object.entries(S.log[k]?.ses || {})) {
      const m = /^(\d+)(pagi|sore)$/.exec(sk);
      if (!m || +m[1] === 10) continue;
      const t = LJ.ORDER[+m[1] - 1];
      if ((A.t[`L:${t}`]?.[0] || 0) >= 4) continue;
      (bySes[t] || (bySes[t] = [])).push({ n: +m[1], s: m[2], acc: v.test ?? v.bar });
    }
    for (const [t, list] of Object.entries(bySes)) {
      const avg = Math.round(list.reduce((x, y) => x + y.acc, 0) / list.length), T = LJ.TYPES[t], why = `Skor sesi: ${list.map((x) => `Hari ${x.n} ${x.s} ${x.acc}%`).join(', ')}.`;
      if (avg < 70 || list.some((x) => x.acc <= 50)) { const adv = tagAdvice(`L:${t}`); improve.push({ bad: 100 - avg, title: `${T.icon} ${T.id} — ${avg}%`, why, ex: A.wrongs.filter((w) => w.tag === `L:${t}`).slice(0, 2), todo: adv.todo, go: adv.go, plan: adv.plan }); }
      else if (avg >= 85) strengths.push({ s: 3, title: `${T.icon} ${T.id} — ${avg}%`, txt: `${why} Sudah paham: ${T.rule[0]}` });
    }
    const slowT = A.tables.filter((x) => x.n >= 5 && (x.avg > FAST || x.slow / x.n > 0.3)).sort((x, y) => y.avg - x.avg).slice(0, 2);
    if (slowT.length) {
      const facts = slowT.flatMap((x) => x.facts.filter((f) => f.avg > FAST || f.slow)).sort((p, q) => q.avg - p.avg);
      const uniq = [...new Map(facts.map((f) => [f.f, f])).values()].slice(0, 5);
      const ts = slowT.map((x) => x.t).sort((p, q) => p - q), avg = slowT.reduce((s, x) => s + x.avg * x.n, 0) / slowT.reduce((s, x) => s + x.n, 0);
      const fast = A.tables.filter((x) => x.n >= 5 && x.avg <= 2.5).map((x) => x.t);
      improve.push({ bad: Math.min(60, (avg - 2) * 15 + 10), title: `Tabel ${ts.join(' & ')} masih lambat — rata-rata ${avg.toFixed(1).replace('.', ',')} dtk`,
        why: `${uniq.length ? `Paling lambat: ${uniq.map((f) => f.f).join(', ')} (target &lt; ${FAST} dtk).` : ''}${fast.length ? ` Tabel ${fast.join(', ')} sudah cepat.` : ''}`, ex: [],
        todo: 'Setiap hari 5 menit: Sprint 60 detik tabel ini, lalu ucapkan fakta yang lambat keras-keras 3 kali.',
        go: [{ act: 'rtable', id: ts[0], label: `⚡ Sprint tabel ${ts[0]}` }, { href: `kilat.html?set=${[6, 7, 8, 9].includes(ts[0]) ? 'B' : 'A'}&v=1`, label: `📄 Lembar Kilat ${[6, 7, 8, 9].includes(ts[0]) ? 'B (tabel 6–9)' : 'A'}` }],
        plan: `Sprint tabel ${ts.join(' & ')}` });
    }
    improve.sort((x, y) => y.bad - x.bad);
    improve.length = Math.min(improve.length, 3);
    // --- hari per hari
    const grid = A.days.map((k) => {
      const d = S.log[k], cell = { pagi: null, sore: null, topic: [] };
      if (d) {
        for (const [sk, v] of Object.entries(d.ses)) {
          let h, label, acc;
          const m = /^(\d+)(pagi|sore)$/.exec(sk);
          if (m) { h = m[2]; label = `Hari ${m[1]}`; acc = v.test ?? v.bar; cell.topic.push(LJ.getDay(+m[1]).T.id); }
          else if (sk[0] === 'H') { h = v.h || 'pagi'; label = `Liburan ${sk.slice(1)}`; acc = v.pz; cell.topic.push(`Liburan Hari ${sk.slice(1)}`); }
          else continue;
          if (!cell[h] || acc < cell[h].acc) cell[h] = { acc, label };
        }
        for (const h of ['pagi', 'sore']) if (!cell[h] && d.h[h]?.[0]) cell[h] = { acc: pc(d.h[h]), label: `${d.h[h][0]} soal` };
        if (!cell.topic.length) cell.topic = Object.entries(d.t).sort((a, b) => b[1][0] - a[1][0]).slice(0, 2).map(([tg]) => tagName(tg).replace(/^\S+\s/, ''));
      }
      cell.active = A.act.includes(k);
      cell.topic = [...new Set(cell.topic)];
      return { k, ...cell };
    });
    // --- catatan orang tua
    const ph = pc(A.h.pagi), sh = pc(A.h.sore);
    if (A.h.pagi?.[0] >= 6 && A.h.sore?.[0] >= 6 && ph - sh >= 10) notes.push(`Sore hari akurasinya turun ±${ph - sh}% (pagi ${ph}%, sore ${sh}%). Kalau memungkinkan, mulai sesi sore setelah istirahat/snack.`);
    else if (A.h.pagi?.[0] >= 6 && A.h.sore?.[0] >= 6 && sh - ph >= 10) notes.push(`Sore justru lebih baik (pagi ${ph}%, sore ${sh}%). Mungkin pagi dia belum "panas", jadi coba mulai dengan sprint singkat.`);
    const pmMiss = grid.filter((g) => g.pagi && !g.sore && kDate(g.k).getDay() % 6 && Object.keys(S.log[g.k]?.ses || {}).some((x) => x.endsWith('pagi'))).map((g) => fmtD(g.k));
    if (pmMiss.length) notes.push(`Sesi sore terlewat: ${pmMiss.join(', ')}. Tidak apa-apa, soalnya bisa dikerjakan di akhir pekan.`);
    const mins = A.act.length ? Math.round(A.sec / 60 / A.act.length) : 0;
    if (mins > 75) notes.push(`Rata-rata ±${mins} menit sehari. Cukup banyak; kalau dia terlihat lelah, cukup 1 sesi soal cerita per hari.`);
    if (A.acc !== null && P.acc !== null && P.n >= 10) {
      if (A.acc - P.acc >= 5) notes.push(`Akurasi naik ${A.acc - P.acc}% dari minggu lalu, jadi sampaikan pujiannya!`);
      else if (P.acc - A.acc >= 8) notes.push(`Akurasi turun ${P.acc - A.acc}% dari minggu lalu. Soal minggu ini memang lebih sulit; fokus pada bagian "Perlu dilatih".`);
    }
    notes.push('Pujian yang tepat: "Kamu menggambar model batangnya rapi!" Puji prosesnya, bukan hanya jawabannya.');
    if (A.bf) notes.push('Sebagian data minggu ini diambil dari skor yang tersimpan sebelum rapor mingguan ada, jadi rincian per topik belum lengkap.');
    // --- rencana minggu depan
    const nextMon = addDays(mon, 7), todo = LJ.ORDER.map((t, i) => i + 1).filter((n) => !S.lanjut.test[SK(n, 'pagi')]);
    const redo = improve.map((x) => x.plan), plan = [];
    for (let i = 0; i < 5; i++) {
      const k = addDays(nextMon, i), n = todo[i];
      const pagi = n ? `Lanjutan Hari ${n} (${LJ.getDay(n).T.id})` : redo.length ? redo[i % redo.length] : 'Belajar: lanjutkan topik berikutnya';
      const sore = redo.length ? (n || i >= redo.length ? redo[i % redo.length] : redo[i]) : n ? `Lanjutan Hari ${n} sesi sore` : 'Sprint + 1 topik Belajar';
      plan.push([fmtD(k), `Pagi: ${pagi} · Sore: ${pagi === sore ? 'Sprint + soal cerita sesi sore' : sore}`]);
    }
    const sT = slowT[0]?.t;
    plan.push(['Setiap hari', `Sprint 60 detik ${sT ? `tabel ${slowT.map((x) => x.t).sort((p, q) => p - q).join(' & ')}` : 'campur'} sebelum mulai${A.sp ? ` · target ${A.sp + 4} soal per menit` : ''}`]);
    return { A, P, strengths: strengths.sort((x, y) => y.s - x.s).slice(0, 3), improve, notes, grid, plan, mins };
  }

  function viewWeekly() {
    if (!rweek) rweek = latestWeek();
    const W = weekAnalyze(rweek), A = W.A, P = W.P, thisMon = mondayOf(dayKey());
    const delta = (a, b, unit = '') => (a !== null && b !== null && b !== 0 ? (a > b ? `<span class="wk-up">▲ ${a - b}${unit}</span>` : a < b ? `<span class="wk-down">▼ ${b - a}${unit}</span>` : '') : '');
    const cls = (p) => (p === null || p === undefined ? 'no' : p >= 80 ? 'ok' : 'mid');
    const shown = W.grid.filter((g, i) => i < 5 || g.active);
    const cellH = (g, h) => (g[h] ? `<div class="wk-${cls(g[h].acc)}">✔ ${g[h].acc ?? '–'}%<small>${g[h].label}</small></div>` : `<div class="wk-no">${g.k > dayKey() ? '·' : g.active || h === 'sore' ? '—' : '— libur'}</div>`);
    const PRI = ['UTAMA', 'PENTING', 'TAMBAHAN'];
    const imp = W.improve.map((x, i) => `<div class="wk-imp"><div class="wk-it">${i + 1}. ${x.title} <em>${PRI[i]}</em></div>
      <p><b>Yang terlihat:</b> ${x.why}</p>
      ${x.ex.length ? `<p class="wk-ex"><b>Contoh soal yang salah:</b> ${x.ex.map((w) => `“${esc(w.t.length > 90 ? `${w.t.slice(0, 88)}…` : w.t)}” <b>→ ${esc(w.a)}</b>`).join(' · ')}</p>` : ''}
      <p><b>Saran:</b> ${x.todo}</p><div class="wk-go">${x.go.map(goBtn).join('')}</div></div>`).join('');
    const enough = A.n >= 15 || A.act.length >= 2;
    return `<div class="weekly">
      <div class="wk-nav no-print"><button class="btn white sm" data-act="rweek" data-id="${addDays(rweek, -7)}">◀ Minggu lalu</button>
        <b>${fmtD(A.days[0], false)} – ${fmtD(A.days[6], false)} ${kDate(A.days[6]).getFullYear()}</b>
        <button class="btn white sm" data-act="rweek" data-id="${addDays(rweek, 7)}" ${rweek >= thisMon ? 'disabled' : ''}>Minggu depan ▶</button></div>
      <div class="wk-head"><div><h2>📋 Rapor Mingguan · ${esc(S.name)}</h2><div class="muted small">Senin ${fmtD(A.days[0], false)} – Minggu ${fmtD(A.days[6], false)} ${kDate(A.days[6]).getFullYear()}${rweek === thisMon ? ' · minggu ini (masih berjalan)' : ''}</div></div>
        <div class="rp-actions no-print"><button class="btn blue sm" data-act="rcopyw">📋 Salin teks rapor</button><button class="btn white sm" onclick="window.print()">🖨️ Cetak A4</button></div></div>
      ${!A.act.length ? `<div class="card"><p>Belum ada latihan yang tercatat pada minggu ini.</p><p class="muted small">Rapor mingguan dibuat dari catatan harian di perangkat ini. Pilih minggu lain dengan tombol di atas.</p></div>` : `
      <div class="wk-kpis">
        <div><b>${A.act.length}/${A.act.length > 5 ? 7 : 5}</b><span>hari belajar</span></div>
        <div><b>${A.n}</b><span>soal dikerjakan</span> ${delta(A.n, P.n)}</div>
        <div><b>${A.acc ?? '–'}${A.acc !== null ? '%' : ''}</b><span>benar percobaan pertama</span> ${P.n >= 10 ? delta(A.acc, P.acc, '%') : ''}</div>
        <div><b>${A.sp || '–'}</b><span>sprint terbaik / 60 dtk</span> ${delta(A.sp || null, P.sp || null)}</div>
        <div><b>${W.mins ? `±${W.mins}` : '–'}</b><span>menit per hari</span></div>
      </div>
      <div class="wk-grid" style="grid-template-columns:64px repeat(${shown.length},1fr)">
        <div class="h"></div>${shown.map((g) => `<div class="h">${fmtD(g.k)}</div>`).join('')}
        <div class="h">🌅 Pagi</div>${shown.map((g) => cellH(g, 'pagi')).join('')}
        <div class="h">🌇 Sore</div>${shown.map((g) => cellH(g, 'sore')).join('')}
        <div class="h">Topik</div>${shown.map((g) => `<div class="wk-tp">${g.topic.join(', ') || '–'}</div>`).join('')}
      </div>
      <h3 class="wk-h g">✅ Kekuatan · Strengths</h3>
      ${W.strengths.length ? `<div class="wk-str">${W.strengths.map((x) => `<div><b>${x.title}</b>${x.txt}</div>`).join('')}</div>` : '<p class="muted small">Belum cukup data untuk menentukan kekuatan (minimal 4 soal per topik).</p>'}
      <h3 class="wk-h r">⚠️ Perlu Dilatih · To improve <span class="muted small">(urut dari yang paling penting)</span></h3>
      ${imp || `<p class="small">${enough ? '🌟 Tidak ada topik di bawah 75% minggu ini. Pertahankan, dan lanjutkan ke materi berikutnya!' : 'Data minggu ini masih sedikit. Rapor akan lebih tepat setelah beberapa sesi lagi.'}</p>`}
      <h3 class="wk-h b">📅 Rencana Minggu Depan · Next week</h3>
      <table class="wk-plan">${W.plan.map(([d, t]) => `<tr><td>${d}</td><td>${t}</td></tr>`).join('')}</table>
      <h3 class="wk-h p">💬 Untuk Orang Tua</h3>
      <ul class="wk-notes">${W.notes.map((n) => `<li>${n}</li>`).join('')}</ul>`}
      <div class="wk-foot muted small">Jago Hitung · Rapor Mingguan · dibuat ${fmtD(dayKey())} ${kDate(dayKey()).getFullYear()} · data hanya ada di perangkat ini</div>
    </div>`;
  }

  function weekText() {
    const W = weekAnalyze(rweek || latestWeek()), A = W.A;
    const L = [`RAPOR MINGGUAN JAGO HITUNG — ${S.name} · ${fmtD(A.days[0], false)} – ${fmtD(A.days[6], false)}`,
      `Hari belajar ${A.act.length} · Soal ${A.n} · Benar percobaan pertama ${A.acc ?? '-'}% (minggu lalu ${W.P.acc ?? '-'}%) · Sprint terbaik ${A.sp || '-'} · ±${W.mins} menit/hari`, '', 'PER HARI:'];
    W.grid.filter((g) => g.active).forEach((g) => L.push(`${fmtD(g.k)}: pagi ${g.pagi ? `${g.pagi.acc}% (${g.pagi.label})` : '-'} · sore ${g.sore ? `${g.sore.acc}% (${g.sore.label})` : '-'} · ${g.topic.join(', ')}`));
    L.push('', 'KEKUATAN:'); W.strengths.forEach((x) => L.push(`- ${x.title.replace(/^\S+\s/, '')}: ${x.txt}`));
    L.push('', 'PERLU DILATIH:'); W.improve.forEach((x, i) => L.push(`${i + 1}. ${x.title.replace(/^\S+\s/, '')} — ${x.why.replace(/&lt;/g, '<')}${x.ex.length ? ` Salah: ${x.ex.map((w) => `${w.t} → ${w.a}`).join(' | ')}` : ''} → ${x.go.map((g) => g.label.replace(/^\S+\s/, '')).join(' | ')}`));
    const topics = Object.entries(A.t).map(([t, a]) => `${tagName(t).replace(/^\S+\s/, '')} ${pc(a)}% (${a[0]})`);
    if (topics.length) L.push('', `AKURASI TOPIK: ${topics.join('; ')}`);
    const tb = A.tables.filter((x) => x.n).map((x) => `${x.t}: ${x.avg.toFixed(1)} dtk`);
    if (tb.length) L.push(`KECEPATAN TABEL: ${tb.join(' · ')}`);
    L.push('', 'RENCANA MINGGU DEPAN:'); W.plan.forEach(([d, t]) => L.push(`${d}: ${t}`));
    return L.join('\n');
  }

  function viewReport() {
    const tabs = `<div class="rp-tabs no-print"><button class="${rtab === 'week' ? 'on' : ''}" data-act="rtab" data-id="week">📅 Rapor Mingguan</button><button class="${rtab === 'all' ? 'on' : ''}" data-act="rtab" data-id="all">📋 Laporan Lengkap</button></div>`;
    if (rtab === 'week') return tabs + viewWeekly();
    return tabs + viewReportAll();
  }
  function viewReportAll() {
    const A = analyze(), today = dayKey();
    const allSt = Object.values(S.stats), totN = allSt.reduce((s, x) => s + x.n, 0), totOk = allSt.reduce((s, x) => s + x.ok, 0);
    const daysActive = Object.keys(S.history).length, lastDay = Object.keys(S.history).sort().pop();
    const cell = (p, txt) => `<td class="rp-${lvlOf(p)}">${txt ?? (p === null || p === undefined ? '–' : `${p}%`)}</td>`;
    const PRI = { 1: ['🔴', 'Utama'], 2: ['🟠', 'Penting'], 3: ['🟡', 'Tambahan'] };
    const recs = A.recs.length ? A.recs.map((r, i) => `<div class="rp-rec p${r.pri}"><div class="rp-rh"><span class="rp-no">${i + 1}</span><b>${r.title}</b><span class="rp-pri">${PRI[r.pri][0]} ${PRI[r.pri][1]}</span></div>
        <p class="small" style="margin:6px 0">📊 ${r.why}</p><p class="small" style="margin:0 0 8px">✅ <b>Yang perlu dilakukan:</b> ${r.todo}</p>
        <div class="rp-go"><span class="muted small">👉 Buka:</span>${r.go.map(goBtn).join('')}</div></div>`).join('')
      : `<p class="muted">Belum ada area yang lemah dari data yang tersedia. ${totN < 30 ? 'Data masih sedikit — laporan akan lebih tepat setelah beberapa sesi lagi.' : 'Pertahankan! 🌟'}</p>`;
    const hRows = Array.from({ length: H.DAYS }, (_, i) => {
      const n = i + 1, pz = S.holiday.puzzle[n], dr = S.holiday.drill[n], D = H.getDay(n), spv = S.holiday.sprint[n];
      if (!pz && !dr) return '';
      const sp2 = dr ? (dr.bestAvg <= D.target ? 90 : dr.bestAvg <= D.target + 1.5 ? 75 : 50) : null;
      return `<tr><td><button class="linkbtn" data-act="goHday" data-i="${n}">Hari ${n}</button></td><td>${H_WEEK[D.week][0]}</td>${cell(pz?.acc)}${cell(sp2, dr ? `${dr.bestAvg.toFixed(1)} dtk <span class="muted">/ ${D.target}</span>` : '–')}<td>${spv || '–'}</td><td class="muted small">hal. ${2 * n - 1}–${2 * n}</td></tr>`;
    }).join('');
    const lRows = Array.from({ length: LJ.DAYS }, (_, i) => {
      const n = i + 1, D = LJ.getDay(n), g = (k, s) => S.lanjut[k][SK(n, s)]?.acc;
      if (!S.lanjut.ex[n] && g('bar', 'pagi') === undefined && g('test', 'pagi') === undefined) return '';
      return `<tr><td><button class="linkbtn" data-act="lday" data-i="${n}">Hari ${n}</button></td><td>${D.T.icon} ${D.T.id}</td>${cell(g('bar', 'pagi'))}${cell(g('test', 'pagi'))}${cell(g('bar', 'sore'))}${cell(g('test', 'sore'))}<td class="muted small">hal. ${ljPages(n)}</td></tr>`;
    }).join('');
    const tRows = A.tStats.map((x) => `<div class="rp-tb"><b>${x.t}</b><div class="rp-tbar"><span class="g" style="flex:${x.green}"></span><span class="y" style="flex:${x.yellow}"></span><span class="r" style="flex:${x.red}"></span><span class="n" style="flex:${x.nw}"></span></div>
      <span class="small muted">${x.green}/9 cepat</span><button class="btn yellow sm" data-act="rtable" data-id="${x.t}">Sprint</button></div>`).join('');
    const topics = Object.entries(S.stats).filter(([t, st]) => st.n >= 3).sort((a, b) => pctOf(a[1]) - pctOf(b[1]))
      .map(([t, st]) => `<tr><td>${tagName(t)}</td><td>${st.n}</td>${cell(pctOf(st))}</tr>`).join('');
    const units = SECTIONS.map((sec) => {
      const list = sec.units.filter((u) => done(u)).map((u) => `${u.icon} ${u.title} ${'👑'.repeat(crownsOf(u)) || '·'}`);
      return `<tr><td>${sec.icon} ${sec.title}</td><td>${list.length}/${sec.units.length}</td><td class="small">${list.join(', ') || '<span class="muted">belum dimulai</span>'}</td></tr>`;
    }).join('');
    const wrongs = S.wrongs.slice(0, 10).map((w) => `<li><span class="muted small">${w.d} · ${tagName(w.tag)}</span><br>${esc(w.t)} <b>→ ${esc(w.a)}</b></li>`).join('');
    return `<div class="report">
      <div class="rp-head"><div><div class="k">📋 Laporan untuk Orang Tua · Parent report</div><h2>${esc(S.name)}</h2><div class="muted small">Dibuat ${today}${lastDay ? ` · terakhir belajar ${lastDay}` : ''}</div></div>
        <div class="rp-actions"><button class="btn blue sm" data-act="rcopy">📋 Salin teks laporan</button><button class="btn white sm" onclick="window.print()">🖨️ Cetak</button></div></div>
      <div class="stat-grid">
        <div class="stat-box"><span class="e">📅</span><div><b>${daysActive} hari</b><span>Hari belajar (runtunan terbaik ${S.bestStreak})</span></div></div>
        <div class="stat-box"><span class="e">✅</span><div><b>${totN ? `${Math.round((totOk / totN) * 100)}%` : '–'}</b><span>Benar pada percobaan pertama (${totN} soal tercatat)</span></div></div>
        <div class="stat-box"><span class="e">🧠</span><div><b>${masteredCount()}/${ALL_PAIRS.length}</b><span>Fakta perkalian sudah cepat</span></div></div>
        <div class="stat-box"><span class="e">🏃</span><div><b>${S.speed.bestSprint || 0}</b><span>Rekor Sprint 60 detik</span></div></div>
      </div>
      <h2 class="section-h">🎯 Prioritas latihan · Where to improve</h2>${recs}
      ${A.good.length ? `<h2 class="section-h">🌟 Sudah kuat · Strengths</h2><div class="chips rp-good">${A.good.map((g) => `<span>${g}</span>`).join('')}</div>` : ''}
      ${A.notStarted.length && A.notStarted.length < 10 ? `<p class="small">⏳ Liburan Lanjutan yang belum dikerjakan: Hari ${A.notStarted.join(', ')}.</p>` : ''}
      <h2 class="section-h">📊 Liburan Lanjutan (10 hari)</h2>
      ${lRows ? `<div class="card rp-tbl"><table><tr><th>Hari</th><th>Tipe soal</th><th>🌅 Model</th><th>🌅 Cerita</th><th>🌇 Model</th><th>🌇 Cerita</th><th>PDF</th></tr>${lRows}</table></div>` : '<p class="muted">Belum dimulai.</p>'}
      <h2 class="section-h">🏖️ Program Liburan 15 hari</h2>
      ${hRows ? `<div class="card rp-tbl"><table><tr><th>Hari</th><th>Topik</th><th>Teka-teki</th><th>Kali Kilat (target)</th><th>Sprint</th><th>PDF</th></tr>${hRows}</table>
        <p class="muted small" style="margin:8px 0 0">Akurasi = benar pada percobaan pertama (nilai terbaik). Kali Kilat = detik per soal (terbaik) dibanding target. PDF = halaman di ${'Lembar-Kerja-Liburan-15-Hari.pdf'}.</p></div>` : '<p class="muted">Belum ada data.</p>'}
      <h2 class="section-h">✖️ Tabel perkalian</h2>
      <div class="card">${tRows}<div class="sp-legend" style="margin-top:8px"><span class="fg-green">cepat</span><span class="fg-yellow">lambat</span><span class="fg-red">terakhir salah</span><span class="fg-new">belum dicoba</span></div>
        ${A.slowTop.length ? `<p class="small" style="margin:12px 0 4px"><b>Paling sering lambat di Kali Kilat liburan:</b></p><div class="chips">${A.slowTop.map(([f, c]) => `<span>${f}${c > 1 ? ` ×${c}` : ''}</span>`).join('')}</div>` : ''}</div>
      ${topics ? `<h2 class="section-h">📚 Akurasi per topik</h2><div class="card rp-tbl"><table><tr><th>Topik</th><th>Soal</th><th>Benar</th></tr>${topics}</table></div>` : ''}
      <h2 class="section-h">🗺️ Jalur Belajar (olimpiade)</h2><div class="card rp-tbl"><table><tr><th>Bagian</th><th>Topik</th><th>Sudah dikerjakan</th></tr>${units}</table></div>
      ${wrongs ? `<h2 class="section-h">❌ Soal terakhir yang salah</h2><div class="card"><ol class="rp-wrong">${wrongs}</ol></div>` : ''}
      <p class="muted small" style="margin-top:16px">Catatan: akurasi per topik dan daftar soal yang salah mulai dicatat sejak versi 29 Des 2026. Data Program Liburan 15 hari (skor teka-teki, waktu Kali Kilat, sprint) dan peta perkalian sudah tercatat dari awal. Semua data hanya ada di perangkat ini.</p>
    </div>`;
  }

  function reportText() {
    const A = analyze(), allSt = Object.values(S.stats), totN = allSt.reduce((s, x) => s + x.n, 0), totOk = allSt.reduce((s, x) => s + x.ok, 0);
    const L = [`LAPORAN JAGO HITUNG — ${S.name} (${dayKey()})`, `Hari belajar: ${Object.keys(S.history).length} · XP: ${S.xp} · Pelajaran: ${S.lessonsDone} · Runtunan terbaik: ${S.bestStreak}`,
      `Benar percobaan pertama: ${totN ? Math.round((totOk / totN) * 100) : '-'}% dari ${totN} soal · Fakta perkalian cepat: ${masteredCount()}/${ALL_PAIRS.length} · Rekor sprint: ${S.speed.bestSprint || 0}`, '', 'PRIORITAS:'];
    A.recs.forEach((r, i) => L.push(`${i + 1}. ${r.title} — ${r.why} → ${r.go.map((g) => g.label.replace(/^\S+\s/, '')).join(' | ')}`));
    if (!A.recs.length) L.push('- (belum ada area lemah)');
    if (A.good.length) L.push('', `SUDAH KUAT: ${A.good.join('; ')}`);
    L.push('', 'LIBURAN 15 HARI (teka-teki % · Kali Kilat dtk/soal · sprint):');
    for (let n = 1; n <= H.DAYS; n++) { const p = S.holiday.puzzle[n], d = S.holiday.drill[n]; if (p || d) L.push(`Hari ${n}: ${p ? `${p.acc}%` : '-'} · ${d ? d.bestAvg.toFixed(1) : '-'} · ${S.holiday.sprint[n] || '-'}`); }
    L.push('', 'LIBURAN LANJUTAN (model pagi/cerita pagi/model sore/cerita sore):');
    for (let n = 1; n <= LJ.DAYS; n++) { const g = (k, s) => S.lanjut[k][SK(n, s)]?.acc ?? '-'; if (S.lanjut.ex[n] || S.lanjut.bar[SK(n, 'pagi')]) L.push(`Hari ${n} ${LJ.getDay(n).T.id}: ${g('bar', 'pagi')}/${g('test', 'pagi')}/${g('bar', 'sore')}/${g('test', 'sore')}`); }
    L.push('', `TABEL: ${A.tStats.map((x) => `${x.t}:${x.green}/9`).join(' ')}`);
    if (A.redFacts.length) L.push(`Fakta terakhir salah: ${A.redFacts.join(', ')}`);
    if (A.slowTop.length) L.push(`Sering lambat: ${A.slowTop.map(([f, c]) => `${f} (${c}x)`).join(', ')}`);
    const topics = Object.entries(S.stats).filter(([, st]) => st.n >= 3).map(([t, st]) => `${tagName(t).replace(/^\S+\s/, '')} ${pctOf(st)}% (${st.n})`);
    if (topics.length) L.push('', `AKURASI TOPIK: ${topics.join('; ')}`);
    if (S.wrongs.length) { L.push('', 'SOAL TERAKHIR SALAH:'); S.wrongs.slice(0, 10).forEach((w) => L.push(`- ${w.t} → ${w.a}`)); }
    return L.join('\n');
  }
  function copyReport(el, txt = reportText()) {
    const done = () => { el.textContent = '✅ Tersalin!'; toast('📋', 'Laporan tersalin — tempel di chat atau WhatsApp'); };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(done, () => fallback());
    else fallback();
    function fallback() {
      modal(`<h2>Salin laporan</h2><textarea style="width:100%;height:260px;font-size:12px">${esc(txt)}</textarea><button class="btn block" data-act="modal-close">Tutup</button>`);
      setTimeout(() => document.querySelector('#modal textarea')?.select(), 50);
    }
  }

  /* ---------------- Toko ---------------- */
  function viewShop() {
    const items = HATS.map((h) => {
      const owned = S.owned.includes(h.id), wearing = S.hat === h.id;
      const btn = wearing ? `<button class="btn white" data-act="wear" data-id="">Lepas</button>`
        : owned ? `<button class="btn blue" data-act="wear" data-id="${h.id}">Pakai</button>`
        : `<button class="btn ${S.gems >= h.p ? '' : ''}" data-act="buy" data-id="${h.id}" ${S.gems >= h.p ? '' : 'disabled'}>💎 ${h.p}</button>`;
      return `<div class="shop-item ${wearing ? 'wearing' : ''}"><div class="e">${h.e}</div><div class="n">${h.n}</div>${btn}</div>`;
    }).join('');
    return shell(`<h1 class="page-title">Toko 🛍️</h1><p class="page-sub">Tukarkan permata 💎 yang kamu kumpulkan dari belajar!</p>
      <div class="card" style="display:flex;align-items:center;gap:18px;margin-bottom:22px">${mascot(100, 'happy', 'bounce')}<div><div class="muted">Permata kamu</div><div style="font-size:34px;font-weight:900;color:var(--blue)">💎 ${S.gems}</div></div></div>
      <h2 class="section-h">Perlengkapan</h2>
      <div class="shop-grid"><div class="shop-item"><div class="e">🧊</div><div class="n">Pembeku Api</div><div class="muted small">Menjaga runtunan 🔥 jika lupa latihan sehari. Punya: ${S.freeze}/2</div>
        <button class="btn blue" data-act="buy" data-id="freeze" ${S.gems >= 50 && S.freeze < 2 ? '' : 'disabled'}>💎 50</button></div></div>
      <h2 class="section-h">Topi untuk Momo</h2><div class="shop-grid">${items}</div>`);
  }
  function buy(id) {
    if (id === 'freeze') {
      if (S.gems < 50 || S.freeze >= 2) return;
      S.gems -= 50; S.freeze++;
      toast('🧊', 'Pembeku Api dibeli!');
    } else {
      const h = HATS.find((x) => x.id === id);
      if (!h || S.gems < h.p || S.owned.includes(id)) return;
      S.gems -= h.p; S.owned.push(id); S.hat = id;
      toast(h.e, `${h.n} dibeli! Momo memakainya sekarang.`);
    }
    sfx('buy');
    save();
    render();
  }

  /* ---------------- Profil & Pengaturan ---------------- */
  function viewProfile() {
    const DAYN = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const days = Array.from({ length: 7 }, (_, i) => addDays(dayKey(), i - 6));
    const max = Math.max(S.dailyGoal, ...days.map((d) => S.history[d] || 0));
    const week = days.map((d, i) => {
      const v = S.history[d] || 0;
      return `<div class="col ${i === 6 ? 'today' : ''}"><div class="n">${v || ''}</div><div class="b" style="height:${(v / max) * 100}%"></div><div class="d">${DAYN[new Date(d + 'T00:00').getDay()]}</div></div>`;
    }).join('');
    const secProg = SECTIONS.map((s) => {
      const tot = s.units.length * LESSONS_PER_LEVEL * MAX_LEVEL;
      const got = s.units.reduce((a, u) => a + Math.min(done(u), LESSONS_PER_LEVEL * MAX_LEVEL), 0);
      const pct = Math.round((got / tot) * 100);
      return `<div class="row" style="--c:${s.color}"><span class="lab">${s.icon} ${esc(s.title)}</span><div class="bar"><div style="width:${pct}%"></div></div><span class="small muted" style="width:44px;text-align:right">${pct}%</span></div>`;
    }).join('');
    const badges = BADGES.map((b) => `<div class="badge ${S.badges[b.id] ? '' : 'off'}"><div class="e">${b.e}</div><div class="n">${b.n}</div><div class="d">${b.d}</div></div>`).join('');
    return shell(`<div class="profile-head">${mascot(110, 'happy', 'bounce')}<div><h2>${esc(S.name)}</h2><div class="muted">Calon juara olimpiade matematika 🏆</div></div></div>
      <button class="btn blue block" data-act="nav" data-id="report" style="margin-bottom:16px">📋 Rapor Mingguan & Saran untuk Orang Tua</button>
      <h2 class="section-h" style="margin-top:0">Statistik</h2>
      <div class="stat-grid">
        <div class="stat-box"><span class="e">🔥</span><div><b>${S.streak} hari</b><span>Runtunan (terbaik ${S.bestStreak})</span></div></div>
        <div class="stat-box"><span class="e">⚡</span><div><b>${S.xp}</b><span>Total XP</span></div></div>
        <div class="stat-box"><span class="e">📚</span><div><b>${S.lessonsDone}</b><span>Pelajaran selesai</span></div></div>
        <div class="stat-box"><span class="e">⏱️</span><div><b>${S.blitzBest}</b><span>Rekor kilat</span></div></div>
      </div>
      <div class="card"><h3>XP 7 hari terakhir</h3><div class="week">${week}</div></div>
      <h2 class="section-h">Kemajuan per Bagian</h2><div class="card sec-progress">${secProg}</div>
      <h2 class="section-h">Lencana</h2><div class="badges">${badges}</div>
      <h2 class="section-h">Pengaturan (untuk orang tua)</h2>
      <div class="card form">
        <label>Nama anak<input type="text" maxlength="20" value="${esc(S.name)}" data-set="name" /></label>
        <label>Target harian<select data-set="dailyGoal">${[[20, 'Santai'], [30, 'Biasa'], [50, 'Serius'], [80, 'Juara']].map(([v, n]) => `<option value="${v}" ${S.dailyGoal === v ? 'selected' : ''}>${n} — ${v} XP per hari</option>`).join('')}</select></label>
        <label class="toggle">Suara efek<input type="checkbox" data-set="sound" ${S.sound ? 'checked' : ''} /></label>
        <label class="toggle"><span>Buka semua topik<br><span class="muted small">Anak bisa langsung memilih topik mana saja</span></span><input type="checkbox" data-set="unlockAll" ${S.unlockAll ? 'checked' : ''} /></label>
        <button class="btn red" data-act="reset" style="align-self:flex-start">Hapus semua progres</button>
      </div>
      <p class="muted small" style="margin-top:18px">Progres tersimpan di browser perangkat ini. Materi disusun berdasarkan Silabus OSN SD (Pusat Prestasi Nasional).</p>`);
  }

  function onboarding() {
    const m = modal(`${mascot(110, 'happy', 'bounce')}<h2>Halo! Aku Momo 👋</h2>
      <p class="muted" style="margin:0">Aku akan menemanimu berlatih matematika setiap hari. Siapa namamu?</p>
      <div class="form"><input type="text" id="ob-name" maxlength="20" placeholder="Tulis namamu" />
      <select id="ob-goal">${[[20, 'Santai — 2 pelajaran/hari'], [30, 'Biasa — 3 pelajaran/hari'], [50, 'Serius — 5 pelajaran/hari']].map(([v, n]) => `<option value="${v}" ${v === 30 ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <button class="btn block" data-act="ob-done">Ayo mulai!</button>`);
    setTimeout(() => m.querySelector('#ob-name')?.focus(), 50);
  }

  /* ---------------- Render ---------------- */
  function render() {
    if (lesson) $app.innerHTML = renderLesson();
    else if (result) $app.innerHTML = renderResult();
    else if (sp) $app.innerHTML = viewSpeed();
    else if (drill) $app.innerHTML = viewDrill();
    else if (exv) $app.innerHTML = shell(viewExample());
    else if (view === 'liburan') $app.innerHTML = shell(lday ? viewLanjutDay() : holiDay ? viewHoliDay() : viewHoliday());
    else if (view === 'report') $app.innerHTML = shell(viewReport());
    else if (view === 'blitz') $app.innerHTML = viewBlitz();
    else if (view === 'shop') $app.innerHTML = viewShop();
    else if (view === 'profile') $app.innerHTML = viewProfile();
    else $app.innerHTML = shell(viewLearn());
  }

  /* ---------------- Event ---------------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) {
      if (openPop !== null && !e.target.closest('.pop')) { openPop = null; render(); }
      return;
    }
    const act = el.dataset.act, id = el.dataset.id, i = el.dataset.i;
    switch (act) {
      case 'nav':
        view = id; openPop = null;
        if (drill?.over) drill = null;
        if (sp?.over) sp = null;
        if (id === 'liburan') { holiDay = null; lday = null; }
        exv = null;
        if (id === 'blitz' && blitz?.over) blitz = null;
        render(); scrollTo(0, 0); break;
      case 'sec': S.sectionIdx = Number(i); openPop = null; save(); render(); scrollTo(0, 0); break;
      case 'node': openPop = openPop === Number(i) ? null : Number(i); sfx('tap'); render(); break;
      case 'start': startLesson(i === 'exam' ? 'exam' : Number(i)); break;
      case 'pick': if (lesson.state === 'ask') { lesson.sel = Number(i); sfx('tap'); render(); } break;
      case 'key': lessonKey(id); break;
      case 'check': check(); break;
      case 'next': nextQ(); break;
      case 'quit':
        modal(`${mascot(110, 'sad')}<h2>Yakin mau berhenti?</h2><p class="muted" style="margin:0">Progres pelajaran ini akan hilang.</p>
          <button class="btn block" data-act="modal-close">Lanjut belajar</button><button class="btn ghost block" data-act="quit-yes">Berhenti</button>`);
        break;
      case 'quit-yes': closeModal(); lesson = null; render(); break;
      case 'modal-close': closeModal(); break;
      case 'ready': startReady(); break;
      case 'home': result = null; view = 'learn'; render(); scrollTo(0, 0); break;
      case 'retry': result = null; startLesson(i === 'exam' ? 'exam' : Number(i)); break;
      case 'blitzstart': startBlitz(); break;
      case 'bkey': blitzKey(id); break;
      case 'bskip': if (blitz && !blitz.over) { blitz.q = genKilat(blitz.score); blitz.input = ''; blitz.flash = ''; render(); } break;
      case 'blitzquit': clearInterval(blitzTimer); blitz = null; render(); break;
      case 'blitzreset': blitz = null; view = 'learn'; render(); break;
      case 'buy': buy(id); break;
      case 'hday': holiDay = Number(i); sfx('tap'); render(); scrollTo(0, 0); break;
      case 'hback': holiDay = null; render(); scrollTo(0, 0); break;
      case 'lday': lday = Number(i); holiDay = null; view = 'liburan'; sfx('tap'); render(); scrollTo(0, 0); break;
      case 'lback': lday = null; render(); scrollTo(0, 0); break;
      case 'lex': exv = { n: Number(i), step: 0 }; sfx('tap'); render(); scrollTo(0, 0); break;
      case 'exnext': exStep(); break;
      case 'exclose': exv = null; render(); scrollTo(0, 0); break;
      case 'lbar': startLanjut(Number(i), id, 'bar'); break;
      case 'ltest': startLanjut(Number(i), id, 'test'); break;
      case 'lsprint': startSpeed({ mode: 'sprint', op: id === 'pagi' ? 'x' : 'm', table: 'mix', tables: TBL, from: 'lanjut', lkey: `${i}${id}` }); break;
      case 'lhome': result = null; view = 'liburan'; render(); scrollTo(0, 0); break;
      case 'goSec': S.sectionIdx = Number(i); view = 'learn'; lday = null; holiDay = null; save(); render(); scrollTo(0, 0); break;
      case 'goHday': view = 'liburan'; holiDay = Number(i); lday = null; render(); scrollTo(0, 0); break;
      case 'rtable': startSpeed({ mode: 'sprint', op: 'x', table: Number(id), from: 'kilat' }); break;
      case 'rcopy': copyReport(el); break;
      case 'rcopyw': copyReport(el, weekText()); break;
      case 'rtab': rtab = id; render(); scrollTo(0, 0); break;
      case 'rweek': rweek = id; render(); break;
      case 'hpuzzle': startHolidayPuzzle(Number(i)); break;
      case 'hdrill': startDrill(Number(i)); break;
      case 'hmission': missionDone(Number(i)); break;
      case 'hhome': result = null; view = 'liburan'; render(); scrollTo(0, 0); break;
      case 'dkey': drillKey(id); break;
      case 'spkey': speedKey(id); break;
      case 'spquit': clearInterval(spTimer); speedDone(); break;
      case 'spdone': speedDone(); break;
      case 'spagain': { const { mode, op, table, tables, from, hday, lkey } = sp; startSpeed({ mode, op, table, tables: table === 'mix' || from === 'holiday' || from === 'lanjut' ? tables : undefined, from, hday, lkey }); break; }
      case 'spweak': { const { mode, op, from, hday } = sp; startSpeed({ mode, op, table: 'weak', from: from === 'holiday' || from === 'lanjut' ? 'kilat' : from, hday }); break; }
      case 'sptable': spTable = /^\d+$/.test(id) ? Number(id) : id; sfx('tap'); render(); break;
      case 'spop': spOp = id; sfx('tap'); render(); break;
      case 'spgo': startSpeed({ mode: id, op: spOp, table: spTable, from: 'kilat' }); break;
      case 'spwarm': startSpeed({ mode: 'sprint', op: 'x', table: 'weak', from: 'learn' }); break;
      case 'hsprint': { const D = H.getDay(Number(i)); startSpeed({ mode: 'sprint', op: D.week === 3 ? 'm' : 'x', table: 'mix', tables: D.W.tables, from: 'holiday', hday: D.n }); break; }
      case 'dquit': clearInterval(drillTimer); drill = null; render(); break;
      case 'ddone': drill = null; render(); scrollTo(0, 0); break;
      case 'wear': S.hat = id || null; save(); sfx('tap'); render(); break;
      case 'reset':
        modal(`${mascot(110, 'sad')}<h2>Hapus semua progres?</h2><p class="muted" style="margin:0">XP, runtunan, permata, topi, dan kemajuan topik akan kembali ke awal. Tindakan ini tidak bisa dibatalkan.</p>
          <button class="btn red block" data-act="reset-yes">Ya, hapus</button><button class="btn ghost block" data-act="modal-close">Batal</button>`);
        break;
      case 'reset-yes': S = structuredClone(DEFAULT); save(); closeModal(); view = 'learn'; render(); onboarding(); break;
      case 'ob-done': {
        const name = document.getElementById('ob-name').value.trim();
        S.name = name || 'Jagoan';
        S.dailyGoal = Number(document.getElementById('ob-goal').value) || 30;
        S.onboarded = true;
        save(); closeModal(); render(); sfx('win');
        break;
      }
    }
  });

  document.addEventListener('change', (e) => {
    const k = e.target.dataset?.set;
    if (!k) return;
    if (k === 'name') S.name = e.target.value.trim() || 'Jagoan';
    else if (k === 'dailyGoal') {
      S.dailyGoal = Number(e.target.value);
      S.today.goalDone = S.today.xp >= S.dailyGoal ? S.today.goalDone : false;
    } else S[k] = e.target.checked;
    save();
    render();
  });

  function lessonKey(k) {
    const L = lesson;
    if (!L || L.state !== 'ask' || L.qs[L.idx].kind !== 'input') return;
    if (k === 'del') L.input = L.input.slice(0, -1);
    else if (k === 'C') L.input = '';
    else if (L.input.length < 7) L.input = L.input === '0' ? k : L.input + k;
    render();
  }

  document.addEventListener('keydown', (e) => {
    if (e.target.matches?.('input, select, textarea')) {
      if (e.key === 'Enter' && document.getElementById('ob-name')) document.querySelector('[data-act="ob-done"]')?.click();
      return;
    }
    if (document.getElementById('modal')) return;
    const k = e.key;
    if (sp && !sp.over && !lesson) {
      if (/^[0-9]$/.test(k)) speedKey(k);
      else if (k === 'Backspace') speedKey('del');
      return;
    }
    if (drill && !drill.over && !lesson) {
      if (/^[0-9]$/.test(k)) drillKey(k);
      else if (k === 'Backspace') drillKey('del');
      return;
    }
    if (blitz && !blitz.over && view === 'blitz' && !lesson) {
      if (/^[0-9]$/.test(k)) blitzKey(k);
      else if (k === 'Backspace') blitzKey('del');
      return;
    }
    if (!lesson) return;
    const q = lesson.qs[lesson.idx];
    if (k === 'Enter') {
      e.preventDefault();
      if (lesson.state === 'ask') check();
      else nextQ();
      return;
    }
    if (lesson.state !== 'ask') return;
    if (q.kind === 'input') {
      if (/^[0-9]$/.test(k)) lessonKey(k);
      else if (k === 'Backspace') lessonKey('del');
    } else if (/^[1-9]$/.test(k) && Number(k) <= q.choices.length) {
      lesson.sel = Number(k) - 1;
      sfx('tap');
      render();
    }
  });

  /* ---------------- Mulai ---------------- */
  refreshDay();
  render();
  if (!S.onboarded) onboarding();
})();
