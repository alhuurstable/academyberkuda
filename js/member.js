/* Portal Member */
(() => {
  const user = AB.guard('member');
  if (!user) return;
  const { esc, icon, fmtDate, rupiah } = UI;
  const db = AB.db;
  const isActive = () => user.status === 'aktif';
  const daysLeft = () => (user.expires ? AB.daysBetween(AB.iso(0), user.expires) : null);
  const planBadge = () => isActive()
    ? `<span class="badge ok">Aktif${user.expires ? ' sampai ' + fmtDate(user.expires) : ''}</span>`
    : '<span class="badge bad">Nonaktif</span>';
  const noteItem = (f) => {
    const t = AB.user(f.trainerId);
    return `<div class="list-item" style="align-items:flex-start">
      <div><div class="t">${esc(t ? t.name : 'Pelatih')} <span class="muted" style="font-weight:500">· ${fmtDate(f.date)}</span></div><div class="s" style="margin-top:4px;color:var(--ink)">${esc(f.text)}</div></div>
      <span class="badge ok nowrap">Nilai ${f.score}/5</span></div>`;
  };
  let activeLevel = null;

  /* ---------- Dashboard ---------- */
  const ringkasan = (root, ctx) => {
    const total = db.lessons.length, done = AB.doneCount(user.id), overall = AB.pct(user.id);
    const lvId = AB.currentLevel(user.id), lv = db.levels.find((l) => l.id === lvId);
    const next = AB.nextLesson(user.id);
    const mine = AB.upcoming().filter((s) => s.enrolled.includes(user.id)).slice(0, 3);
    const notes = AB.feedbackFor(user.id).slice(0, 2);
    const trainer = AB.user(user.trainerId);
    const left = daysLeft();
    const perms = db.permissions.member;
    const warn = !isActive()
      ? 'Keanggotaan Anda <b>nonaktif</b>. Hanya materi pratinjau yang dapat dibuka.'
      : left !== null && left <= 7 ? `Masa aktif Anda berakhir dalam <b>${Math.max(left, 0)} hari</b>.` : '';
    root.innerHTML = `
      <div class="greet"><h1>${UI.greeting()}, ${esc(user.name.split(' ')[0])}!</h1><span class="badge gold">Member</span> ${planBadge()}</div>
      ${warn ? `<div class="banner"><span>${warn}</span><button class="btn btn-gold btn-sm" data-go="pembayaran">Perpanjang membership</button></div>` : ''}
      <div class="hero-card">
        <span class="chip-label">Lanjutkan belajar</span>
        ${next ? `<h2>${esc(next.title)}</h2><p>Level ${next.levelId} · ${next.duration} menit. Teruskan dari langkah terakhirmu.</p><button class="btn btn-light" data-open="${next.id}">${icon('play', 14)} Lanjutkan</button>`
          : `<h2>Seluruh materi selesai 🎉</h2><p>Ikuti ujian yang tersisa untuk melengkapi sertifikat Anda.</p><button class="btn btn-light" data-go="ujian">Ke halaman ujian</button>`}
      </div>
      <div class="grid g-4">
        <div class="card stat"><div class="num">${done}</div><div class="sub">materi selesai</div></div>
        <div class="card stat"><div class="num">${total}</div><div class="sub">materi tersedia</div></div>
        <div class="card stat"><div class="num">L${lv.id}</div><div class="sub">${esc(lv.name)}</div></div>
        <div class="card stat"><div class="num">${AB.certsOf(user.id).length}</div><div class="sub">sertifikat diraih</div></div>
      </div>

      <div class="grid g-2" style="margin-top:16px;grid-template-columns:repeat(auto-fit,minmax(290px,1fr))">
        <div class="card"><div class="card-head"><h3>Kemajuan belajar</h3><span class="badge">${overall}%</span></div>
          <div class="mini-bars">${db.levels.map((l) => `<div class="row"><span>Level ${l.id} · ${esc(l.name)}</span><span>${AB.pct(user.id, l.id)}%</span><div class="bar"><i style="width:${AB.pct(user.id, l.id)}%"></i></div></div>`).join('')}</div>
          <button class="btn btn-ghost btn-sm" style="margin-top:18px" data-go="laporan">Lihat laporan lengkap</button></div>
        <div class="card"><div class="card-head"><h3>Paket dan akses</h3></div>
          <div class="pill-row">${Object.entries(AB.PERM_LABELS.member).map(([k, label]) => `<span class="tag ${perms[k] !== false && isActive() ? 'on' : 'off'}">${esc(label.split(' (')[0])}${perms[k] !== false && isActive() ? ' ✓' : ''}</span>`).join('')}</div>
          <p class="hint" style="margin-top:14px">${isActive() ? `Masa aktif sampai ${user.expires ? fmtDate(user.expires) : '—'}${left !== null ? ` (${Math.max(left, 0)} hari lagi)` : ''}.` : 'Aktifkan membership untuk membuka seluruh akses.'}</p>
          <button class="btn btn-primary btn-sm" style="margin-top:12px" data-go="pembayaran">${isActive() ? 'Perpanjang' : 'Aktifkan membership'}</button></div>
        <div class="card"><div class="card-head"><h3>Pelatih Anda</h3></div>
          ${trainer ? `<div style="display:flex;gap:14px;align-items:center"><span class="avatar">${esc(UI.initials(trainer.name))}</span><div><b>${esc(trainer.name)}</b><div class="s muted" style="font-size:13px">${esc(trainer.spec || 'Pelatih')}</div></div></div>
            <p class="hint" style="margin-top:14px">${notes.length ? 'Catatan terakhir: ' + fmtDate(notes[0].date) : 'Belum ada catatan dari pelatih.'}</p>
            <button class="btn btn-ghost btn-sm" style="margin-top:12px" data-go="catatan">Lihat catatan</button>` : '<div class="empty">Belum ada pelatih yang ditugaskan.</div>'}</div>
      </div>

      <h3 class="section-title">Kurikulum</h3>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr))">${db.levels.map((l) => `
        <button class="card" data-level="${l.id}" style="text-align:left;cursor:pointer;border-top:4px solid ${AB.pct(user.id, l.id) === 100 ? 'var(--ok)' : 'var(--gold)'}">
          <div class="eyebrow">Level ${l.id}</div><h3 style="margin:8px 0 12px;font-size:13px">${esc(l.name)}</h3>
          <div class="bar"><i style="width:${AB.pct(user.id, l.id)}%"></i></div><div class="hint" style="margin-top:8px">${AB.pct(user.id, l.id)}% · ${AB.lessonsOf(l.id).length} materi</div></button>`).join('')}</div>

      <div class="grid g-2" style="margin-top:16px">
        <div class="card"><div class="card-head"><h3>Kelas mendatang</h3><a class="btn btn-ghost btn-sm" href="#/jadwal">Semua jadwal</a></div>
          ${mine.length ? `<div class="list">${mine.map((s) => `<div class="list-item"><div><div class="t">${esc(s.title)}</div><div class="s">${fmtDate(s.date)} · ${s.time} WIB</div></div><span class="badge gold">${esc(s.type)}</span></div>`).join('')}</div>` : '<div class="empty">Belum ada kelas yang Anda ikuti.</div>'}</div>
        <div class="card"><div class="card-head"><h3>Catatan dari pelatih</h3><a class="btn btn-ghost btn-sm" href="#/catatan">Lihat semua</a></div>
          ${notes.length ? `<div class="list">${notes.map(noteItem).join('')}</div>` : '<div class="empty">Belum ada catatan.</div>'}</div>
      </div>`;
    root.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => ctx.go(b.dataset.go)));
    root.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => openLesson(b.dataset.open, ctx)));
    root.querySelectorAll('[data-level]').forEach((b) => (b.onclick = () => { activeLevel = Number(b.dataset.level); ctx.go('belajar'); }));
  };

  /* ---------- Belajar ---------- */
  const belajar = (root, ctx) => {
    if (!activeLevel) activeLevel = AB.currentLevel(user.id);
    const lv = db.levels.find((l) => l.id === activeLevel);
    const done = AB.doneSet(user.id);
    root.innerHTML = `${UI.pageHead('Belajar', 'Pilih level dan selesaikan materi satu per satu.')}
      <div class="level-tabs">${db.levels.map((l) => `<button data-lv="${l.id}" class="${l.id === activeLevel ? 'on' : ''}">Level ${l.id} · ${AB.pct(user.id, l.id)}%</button>`).join('')}</div>
      <div class="card" style="margin-bottom:18px"><h3>${esc(lv.name)}</h3><p class="muted" style="margin:6px 0 14px">${esc(lv.desc)}</p><div class="bar"><i style="width:${AB.pct(user.id, lv.id)}%"></i></div></div>
      <div>${AB.lessonsOf(lv.id).map((l, idx) => {
        const locked = !isActive() && !l.preview;
        return `<button class="lesson ${done.has(l.id) ? 'done' : ''}" data-lesson="${l.id}" ${locked ? 'disabled style="opacity:.55;cursor:not-allowed"' : ''}>
          <span class="no">${done.has(l.id) ? icon('check', 16) : idx + 1}</span>
          <span class="grow"><span class="t">${esc(l.title)}</span><br><span class="s">${l.duration} menit${l.preview ? ' · Pratinjau gratis' : ''}${locked ? ' · Terkunci' : ''}</span></span>${icon('play', 16)}</button>`;
      }).join('')}</div>`;
    root.querySelectorAll('[data-lv]').forEach((b) => (b.onclick = () => { activeLevel = Number(b.dataset.lv); ctx.rerender(); }));
    root.querySelectorAll('[data-lesson]').forEach((b) => (b.onclick = () => openLesson(b.dataset.lesson, ctx)));
  };

  const openLesson = (lessonId, ctx) => {
    const l = db.lessons.find((x) => x.id === lessonId);
    if (!l) return;
    if (!isActive() && !l.preview) return UI.toast('Materi ini khusus member aktif.', 'err');
    const done = AB.doneSet(user.id).has(l.id);
    const video = l.videoId
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(l.videoId)}" title="${esc(l.title)}" allowfullscreen loading="lazy"></iframe>`
      : `<div class="ph"><div class="circle">${icon('play', 24)}</div><span>Video materi akan tersedia di sini</span></div>`;
    const g = typeof MATERI !== 'undefined' ? MATERI.get(l.id) : null;
    const guide = g ? `<div class="guide">
        <p class="guide-sum">${esc(g.summary)}</p>
        <h4>Langkah demi langkah</h4>
        <ol class="steps">${g.steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
        <h4>Kesalahan yang sering terjadi</h4>
        <ul class="miss">${g.mistakes.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="tip"><b>Tips pelatih</b>${esc(g.tip)}</div></div>` : '';
    const seq = db.levels.flatMap((lv) => AB.lessonsOf(lv.id)), nx = seq[seq.findIndex((x) => x.id === l.id) + 1];
    const canNext = nx && (isActive() || nx.preview);
    const m = UI.modal(l.title, `<p class="muted" style="margin:-8px 0 16px">Level ${l.levelId} · ${l.duration} menit</p><div class="player">${video}</div>${guide}`,
      `<button class="btn btn-ghost" data-close>Tutup</button>${canNext ? '<button class="btn btn-ghost" id="nxt">Materi berikutnya</button>' : ''}<button class="btn ${done ? 'btn-ghost' : 'btn-primary'}" id="mark">${done ? 'Batalkan tanda selesai' : 'Tandai selesai'}</button>`);
    m.el.style.width = 'min(720px,100%)';
    const nb = m.el.querySelector('#nxt'); if (nb) nb.onclick = () => { m.close(); activeLevel = nx.levelId; ctx.rerender(); openLesson(nx.id, ctx); };
    m.el.querySelector('#mark').onclick = () => {
      const now = AB.toggleLesson(user.id, l.id);
      m.close(); UI.toast(now ? 'Materi ditandai selesai.' : 'Tanda selesai dibatalkan.'); ctx.rerender();
    };
  };

  /* ---------- Ujian & sertifikat ---------- */
  const certData = (r) => ({ name: user.name, levelId: r.levelId, levelName: db.levels.find((l) => l.id === r.levelId).name, score: r.score, date: r.date, no: r.certNo });

  const ujian = (root, ctx) => {
    const certs = AB.certsOf(user.id);
    root.innerHTML = `${UI.pageHead('Ujian kompetensi', 'Selesaikan seluruh materi satu level, lalu uji pemahaman Anda. Nilai lulus 70 untuk mendapat sertifikat.')}
      ${isActive() ? '' : '<div class="banner"><span>Ujian hanya tersedia untuk member aktif.</span></div>'}
      <div class="grid" style="gap:14px">${db.levels.map((l) => {
        const ex = db.exams[l.id], complete = AB.levelComplete(user.id, l.id);
        const best = AB.bestScore(user.id, l.id), cert = certs.find((c) => c.levelId === l.id);
        const ready = complete && isActive() && ex && ex.questions.length > 0;
        let status;
        if (cert) status = `<span class="badge ok">Lulus · nilai ${cert.score}</span>`;
        else if (best !== null) status = `<span class="badge bad">Belum lulus · terbaik ${best}</span>`;
        else if (complete) status = '<span class="badge gold">Siap diujikan</span>';
        else status = `<span class="badge">Selesaikan materi (${AB.pct(user.id, l.id)}%)</span>`;
        return `<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap">
          <div><div class="eyebrow" style="margin-bottom:6px">Level ${l.id}</div><h3 style="margin:0">${esc(l.name)}</h3><div class="muted" style="font-size:13px;margin-top:6px">${ex ? ex.questions.length : 0} soal · nilai lulus ${ex ? ex.pass : '-'}</div></div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">${status}
            ${cert ? `<button class="btn btn-ghost btn-sm" data-cert="${cert.id}">Sertifikat</button>` : ''}
            <button class="btn btn-primary btn-sm" data-exam="${l.id}" ${ready ? '' : 'disabled'}>${best !== null ? 'Ulangi ujian' : 'Mulai ujian'}</button></div></div>`;
      }).join('')}</div>`;
    root.querySelectorAll('[data-exam]').forEach((b) => (b.onclick = () => takeExam(Number(b.dataset.exam), ctx)));
    root.querySelectorAll('[data-cert]').forEach((b) => (b.onclick = () => showCert(b.dataset.cert)));
  };

  const takeExam = (levelId, ctx) => {
    const ex = db.exams[levelId], lv = db.levels.find((l) => l.id === levelId);
    const body = `<p class="muted" style="margin:-8px 0 18px">${ex.questions.length} soal · pilih satu jawaban untuk tiap soal.</p>
      <form id="exam" novalidate>${ex.questions.map((q, i) => `<fieldset style="border:0;padding:0;margin:0 0 22px"><legend style="font-weight:800;margin-bottom:10px;padding:0">${i + 1}. ${esc(q.q)}</legend>
        ${q.options.map((o, k) => `<label class="check" style="padding:8px 0"><input type="radio" name="${q.id}" value="${k}"> ${esc(o)}</label>`).join('')}</fieldset>`).join('')}</form>`;
    const m = UI.modal(`Ujian Level ${levelId}`, body, '<button class="btn btn-ghost" data-close>Batal</button><button class="btn btn-primary" id="send">Kirim jawaban</button>');
    m.el.style.width = 'min(640px,100%)';
    m.el.querySelector('#send').onclick = () => {
      const answers = {}, f = m.el.querySelector('#exam');
      const missing = ex.questions.filter((q) => { const sel = f.querySelector(`input[name="${q.id}"]:checked`); if (sel) answers[q.id] = sel.value; return !sel; });
      if (missing.length) return UI.toast(`Masih ada ${missing.length} soal yang belum dijawab.`, 'err');
      const res = AB.submitExam(user.id, levelId, answers);
      m.close();
      const cert = AB.certsOf(user.id).find((c) => c.levelId === levelId);
      const r = UI.modal(res.passed ? 'Selamat, Anda lulus!' : 'Belum lulus',
        `<div style="text-align:center;padding:8px 0 4px"><div style="font:800 64px/1 var(--sans);color:${res.passed ? 'var(--ok)' : 'var(--danger)'}">${res.score}</div>
          <p class="muted" style="margin-top:10px">${res.passed ? `Level ${levelId} — ${esc(lv.name)} telah Anda selesaikan.` : `Nilai lulus ${ex.pass}. Pelajari kembali materi lalu coba lagi.`}</p></div>`,
        `<button class="btn btn-ghost" data-close>Tutup</button>${res.passed && cert ? '<button class="btn btn-primary" id="see">Lihat sertifikat</button>' : ''}`);
      const see = r.el.querySelector('#see');
      if (see) see.onclick = () => { r.close(); showCert(cert.id); };
      ctx.refreshBell(); ctx.rerender();
    };
  };

  const showCert = async (resultId) => {
    const r = db.results.find((x) => x.id === resultId);
    if (!r) return;
    const data = certData(r);
    const m = UI.modal(`Sertifikat Level ${r.levelId}`, '<div id="cv" class="muted" style="min-height:160px;display:grid;place-items:center">Menyiapkan sertifikat…</div>',
      '<button class="btn btn-ghost" data-close>Tutup</button><button class="btn btn-ghost" id="png">Unduh PNG</button><button class="btn btn-primary" id="pdf">Unduh PDF</button>');
    m.el.style.width = 'min(860px,100%)';
    const canvas = await Cert.draw(data);
    canvas.style.cssText = 'width:100%;height:auto;border:1px solid var(--line);border-radius:10px';
    const box = m.el.querySelector('#cv'); box.innerHTML = ''; box.style.display = 'block'; box.appendChild(canvas);
    m.el.querySelector('#png').onclick = () => Cert.savePng(data);
    m.el.querySelector('#pdf').onclick = () => Cert.savePdf(data).catch(() => UI.toast('PDF gagal dibuat. Periksa koneksi internet atau unduh PNG.', 'err'));
  };

  const sertifikat = (root) => {
    const certs = AB.certsOf(user.id);
    root.innerHTML = `${UI.pageHead('Sertifikat', 'Sertifikat dari level yang telah Anda lulusi.')}
      ${certs.length ? `<div class="grid g-2">${certs.map((c) => `<div class="card"><div class="eyebrow" style="margin-bottom:8px">Level ${c.levelId}</div><h3>${esc(db.levels.find((l) => l.id === c.levelId).name)}</h3>
        <p class="muted" style="margin:8px 0 16px;font-size:13.5px">Nilai ${c.score} · terbit ${fmtDate(c.date)}<br>No. ${esc(c.certNo)}</p><button class="btn btn-primary btn-sm" data-cert="${c.id}">Lihat &amp; unduh</button></div>`).join('')}</div>`
        : '<div class="card empty">Belum ada sertifikat. Lulus ujian pertama Anda di menu Ujian.</div>'}`;
    root.querySelectorAll('[data-cert]').forEach((b) => (b.onclick = () => showCert(b.dataset.cert)));
  };

  /* ---------- Laporan belajar ---------- */
  const laporan = (root) => {
    const certs = AB.certsOf(user.id), res = AB.resultsOf(user.id).sort((a, b) => b.date.localeCompare(a.date));
    const rows = db.levels.map((l) => ({ l, done: AB.lessonsOf(l.id).filter((x) => AB.doneSet(user.id).has(x.id)).length, total: AB.lessonsOf(l.id).length, best: AB.bestScore(user.id, l.id), cert: certs.find((c) => c.levelId === l.id) }));
    root.innerHTML = `${UI.pageHead('Laporan belajar', 'Rekap perkembangan Anda di setiap level.', `<button class="btn btn-ghost" id="csv">${icon('download', 16)} Unduh CSV</button>`)}
      <div class="grid g-4" style="margin-bottom:18px">
        <div class="card stat"><div class="label">Progres total</div><div class="num">${AB.pct(user.id)}%</div></div>
        <div class="card stat"><div class="label">Materi selesai</div><div class="num">${AB.doneCount(user.id)}<span style="font-size:18px;color:var(--muted)"> / ${db.lessons.length}</span></div></div>
        <div class="card stat"><div class="label">Percobaan ujian</div><div class="num">${res.length}</div></div>
        <div class="card stat"><div class="label">Rata-rata nilai catatan</div><div class="num">${(() => { const f = AB.feedbackFor(user.id); return f.length ? (f.reduce((a, x) => a + x.score, 0) / f.length).toFixed(1) : '–'; })()}</div></div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>Level</th><th>Materi</th><th style="min-width:160px">Progres</th><th>Nilai ujian</th><th>Sertifikat</th></tr></thead><tbody>
        ${rows.map((r) => `<tr><td><b>Level ${r.l.id}</b><br><span class="hint">${esc(r.l.name)}</span></td><td>${r.done}/${r.total}</td><td><div class="bar"><i style="width:${Math.round((r.done / r.total) * 100)}%"></i></div></td><td>${r.best ?? '—'}</td><td>${r.cert ? `<span class="badge ok">${esc(r.cert.certNo)}</span>` : '<span class="badge">Belum</span>'}</td></tr>`).join('')}
      </tbody></table></div>
      <h3 class="section-title">Riwayat ujian</h3>
      ${res.length ? `<div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Level</th><th>Nilai</th><th>Hasil</th></tr></thead><tbody>${res.map((r) => `<tr><td>${fmtDate(r.date)}</td><td>Level ${r.levelId}</td><td>${r.score}</td><td><span class="badge ${r.passed ? 'ok' : 'bad'}">${r.passed ? 'Lulus' : 'Belum lulus'}</span></td></tr>`).join('')}</tbody></table></div>` : '<div class="card empty">Belum ada percobaan ujian.</div>'}`;
    root.querySelector('#csv').onclick = () => UI.download(`laporan-belajar-${user.name.replace(/\W+/g, '-')}.csv`, UI.csv([['Level', 'Nama level', 'Materi selesai', 'Total materi', 'Nilai ujian terbaik', 'No. sertifikat'], ...rows.map((r) => [r.l.id, r.l.name, r.done, r.total, r.best ?? '', r.cert ? r.cert.certNo : ''])]));
  };

  /* ---------- Jadwal ---------- */
  let jadwalTab = 'semua';
  const jadwal = (root, ctx) => {
    let list = AB.upcoming();
    if (jadwalTab === 'saya') list = list.filter((s) => s.enrolled.includes(user.id));
    root.innerHTML = `${UI.pageHead('Jadwal kelas', 'Daftar webinar, clinic, dan workshop bersama pelatih.')}
      <div class="level-tabs"><button data-tab="semua" class="${jadwalTab === 'semua' ? 'on' : ''}">Semua kelas</button><button data-tab="saya" class="${jadwalTab === 'saya' ? 'on' : ''}">Kelas saya</button></div>
      ${list.length ? `<div class="events">${list.map((s) => {
        const t = AB.user(s.trainerId), joined = s.enrolled.includes(user.id), full = s.enrolled.length >= s.quota;
        return `<article class="event-card"><div><div class="event-top"><span class="badge gold">${esc(s.type)}</span><span class="badge">${Math.max(0, s.quota - s.enrolled.length)} kursi tersisa</span></div>
          <h3>${esc(s.title)}</h3><div class="event-meta"><span>🗓 ${fmtDate(s.date)} · ${s.time} WIB</span><span>📍 ${esc(s.place)}</span><span>🎓 ${esc(t ? t.name : '')}</span></div></div>
          <div class="event-foot"><span class="hint">${s.enrolled.length}/${s.quota} peserta</span>
          ${joined ? `<button class="btn btn-ghost btn-sm" data-leave="${s.id}">Batalkan</button>` : `<button class="btn btn-primary btn-sm" data-join="${s.id}" ${full || !isActive() ? 'disabled' : ''}>${full ? 'Penuh' : 'Daftar'}</button>`}</div></article>`;
      }).join('')}</div>` : '<div class="card empty">Tidak ada kelas pada tampilan ini.</div>'}
      ${isActive() ? '' : '<p class="hint" style="margin-top:14px">Pendaftaran kelas tersedia untuk member aktif.</p>'}`;
    root.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { jadwalTab = b.dataset.tab; ctx.rerender(); }));
    root.querySelectorAll('[data-join]').forEach((b) => (b.onclick = () => {
      const s = db.sessions.find((x) => x.id === b.dataset.join);
      if (s && !s.enrolled.includes(user.id) && s.enrolled.length < s.quota) {
        s.enrolled.push(user.id); AB.save(); AB.notify(s.trainerId, `${user.name} mendaftar kelas "${s.title}".`);
        UI.toast('Berhasil mendaftar kelas.'); ctx.rerender();
      }
    }));
    root.querySelectorAll('[data-leave]').forEach((b) => (b.onclick = () => {
      const s = db.sessions.find((x) => x.id === b.dataset.leave);
      if (s) { s.enrolled = s.enrolled.filter((id) => id !== user.id); AB.save(); UI.toast('Pendaftaran dibatalkan.'); ctx.rerender(); }
    }));
  };

  /* ---------- Catatan ---------- */
  const catatan = (root) => {
    const notes = AB.feedbackFor(user.id);
    const avg = notes.length ? (notes.reduce((a, x) => a + x.score, 0) / notes.length).toFixed(1) : null;
    root.innerHTML = `${UI.pageHead('Catatan pelatih', 'Umpan balik personal atas perkembangan Anda.')}
      ${avg ? `<div class="grid g-4" style="margin-bottom:18px"><div class="card stat"><div class="label">Rata-rata nilai</div><div class="num">${avg}<span style="font-size:18px;color:var(--muted)"> / 5</span></div></div><div class="card stat"><div class="label">Jumlah catatan</div><div class="num">${notes.length}</div></div></div>` : ''}
      <div class="card">${notes.length ? `<div class="list">${notes.map(noteItem).join('')}</div>` : '<div class="empty">Belum ada catatan.</div>'}</div>`;
  };

  /* ---------- Pembayaran ---------- */
  const STATUS = { lunas: ['ok', 'Lunas'], pending: ['gold', 'Menunggu verifikasi'], gagal: ['bad', 'Gagal'] };
  const pembayaran = (root, ctx) => {
    const pays = AB.paymentsOf(user.id), left = daysLeft();
    const price = db.settings.price;
    root.innerHTML = `${UI.pageHead('Pembayaran', 'Kelola keanggotaan dan lihat riwayat transaksi.')}
      <div class="grid g-2">
        <div class="card"><div class="card-head"><h3>Status keanggotaan</h3>${planBadge()}</div>
          <dl class="kv"><dt>Paket</dt><dd>Premium All-Access</dd><dt>Harga</dt><dd>${rupiah(price)} / bulan</dd><dt>Masa aktif</dt><dd>${user.expires ? fmtDate(user.expires) : '—'}</dd><dt>Sisa</dt><dd>${left === null ? '—' : left > 0 ? left + ' hari' : 'Habis'}</dd></dl></div>
        <div class="card"><div class="card-head"><h3>Perpanjang membership</h3></div>
          <div class="pill-row">${[1, 3, 6].map((n) => `<button class="btn btn-ghost" data-pay="${n}">${n} bulan · ${rupiah(price * n)}</button>`).join('')}</div>
          <p class="hint" style="margin-top:14px">Simulasi pembayaran: belum terhubung ke payment gateway. Transfer Bank menunggu verifikasi admin; metode lain langsung aktif.</p></div>
      </div>
      <h3 class="section-title">Riwayat transaksi</h3>
      ${pays.length ? `<div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Metode</th><th class="right">Jumlah</th><th>Status</th></tr></thead><tbody>${pays.map((p) => `<tr><td class="nowrap">${fmtDate(p.date)}</td><td>Membership ${p.months || 1} bulan</td><td>${esc(p.method)}</td><td class="right money">${rupiah(p.amount)}</td><td><span class="badge ${STATUS[p.status][0]}">${STATUS[p.status][1]}</span></td></tr>`).join('')}</tbody></table></div>` : '<div class="card empty">Belum ada transaksi.</div>'}`;
    root.querySelectorAll('[data-pay]').forEach((b) => (b.onclick = async () => {
      const months = Number(b.dataset.pay);
      const v = await UI.form({ title: `Bayar ${months} bulan — ${rupiah(price * months)}`, submit: 'Bayar sekarang', fields: [{ name: 'method', label: 'Metode pembayaran', type: 'select', options: [['QRIS', 'QRIS'], ['Virtual Account', 'Virtual Account'], ['E-Wallet', 'E-Wallet'], ['Transfer Bank', 'Transfer Bank (verifikasi admin)']] }] });
      if (!v) return;
      const status = v.method === 'Transfer Bank' ? 'pending' : 'lunas';
      AB.addPayment({ userId: user.id, months, method: v.method, status });
      AB.notifyRole('admin', `${status === 'lunas' ? 'Pembayaran diterima' : 'Pembayaran menunggu verifikasi'}: ${user.name} · ${rupiah(price * months)} (${v.method}).`);
      UI.toast(status === 'lunas' ? 'Pembayaran berhasil. Membership aktif.' : 'Pembayaran dicatat, menunggu verifikasi admin.');
      ctx.refreshBell(); UI.mount({ user, nav }); location.hash = '#/pembayaran';
    }));
  };

  /* ---------- Profil ---------- */
  const profil = (root) => {
    root.innerHTML = `${UI.pageHead('Profil', 'Data akun dan keamanan.')}
      <div class="grid g-2">
        <form class="card" id="pf" novalidate><h3 style="margin-bottom:16px">Data diri</h3>
          <div class="field"><label for="p-name">Nama lengkap</label><input class="input" id="p-name" required value="${esc(user.name)}"></div>
          <div class="field"><label>Email</label><input class="input" value="${esc(user.email)}" disabled></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="field"><label for="p-phone">WhatsApp</label><input class="input" id="p-phone" value="${esc(user.phone || '')}"></div>
          <div class="field"><label for="p-weight">Berat badan (kg)</label><input class="input" id="p-weight" type="number" min="20" max="150" value="${user.weight ?? ''}"></div></div>
          <p class="hint" style="margin-bottom:16px">Bergabung ${fmtDate(user.joined)}</p><button class="btn btn-primary" type="submit">Simpan perubahan</button></form>
        <form class="card" id="pw" novalidate><h3 style="margin-bottom:16px">Ganti kata sandi</h3>
          <div class="field"><label for="pw-old">Kata sandi saat ini</label><input class="input" id="pw-old" type="password" autocomplete="current-password" required></div>
          <div class="field"><label for="pw-new">Kata sandi baru</label><input class="input" id="pw-new" type="password" minlength="8" autocomplete="new-password" required><span class="hint">Minimal 8 karakter.</span></div>
          <button class="btn btn-primary" type="submit">Perbarui kata sandi</button></form>
      </div>`;
    root.querySelector('#pf').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = root.querySelector('#p-name').value.trim();
      if (!name) return UI.toast('Nama tidak boleh kosong.', 'err');
      user.name = name; user.phone = root.querySelector('#p-phone').value.trim();
      const w = root.querySelector('#p-weight').value; user.weight = w ? Number(w) : null;
      AB.save(); UI.toast('Profil diperbarui.'); UI.mount({ user, nav }); location.hash = '#/profil';
    });
    root.querySelector('#pw').addEventListener('submit', (e) => {
      e.preventDefault();
      const o = root.querySelector('#pw-old').value, n = root.querySelector('#pw-new').value;
      if (o !== user.password) return UI.toast('Kata sandi saat ini salah.', 'err');
      if (n.length < 8) return UI.toast('Kata sandi baru minimal 8 karakter.', 'err');
      user.password = n; AB.save(); e.target.reset(); UI.toast('Kata sandi diperbarui.');
    });
  };

  const GAME_TABS = [
    { id: '3d', label: 'Berkuda 3D', icon: 'cube' },
    { id: 'bonding', label: 'Bonding Kuda', icon: 'heart' },
    { id: 'side', label: 'Lompat & Tempo', icon: 'ramp' },
    { id: 'drone', label: 'Drone View', icon: 'drone' },
    { id: 'rider', label: 'Rider View', icon: 'eye' },
  ];
  let gameTab = '3d';
  // Halaman berisi game/kurikulum yang ditanam (tab hanya untuk simulasi)
  const embedPage = (root, ctx, o) => {
    const dark = () => document.documentElement.dataset.theme === 'dark';
    const url = (t) => t === '3d' ? 'game3d/index.html' : 'game/index.html?embed=1&view=' + t + (dark() ? '&theme=dark' : '');
    const flow = !o.tabs, start = o.tabs ? gameTab : o.view;
    root.innerHTML = UI.pageHead(o.title, o.sub,
      '<a class="btn btn-ghost btn-sm" id="gm-full" href="' + url(start) + '" target="_blank" rel="noopener">Layar penuh</a>') +
      (o.tabs ? '<div class="gtabs" role="tablist" aria-label="Pilih simulasi">' + o.tabs.map((t) =>
        '<button type="button" role="tab" data-t="' + t.id + '" aria-selected="' + (t.id === start) + '">' + UI.icon(t.icon, 17) + '<span>' + t.label + '</span></button>').join('') + '</div>' : '') +
      '<div class="gm ' + (flow ? 'flow' : 'sim') + '" id="gm"><iframe id="gm-frame" src="' + url(start) + '" title="' + o.title + '" allow="fullscreen; accelerometer; gyroscope"></iframe></div>';
    const frame = root.querySelector('#gm-frame'), full = root.querySelector('#gm-full');
    const pick = (id) => {
      if (!GAME_TABS.some((t) => t.id === id)) return;
      gameTab = id;
      if (!o.tabs) return ctx.go('game');
      root.querySelectorAll('.gtabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.t === id)));
      frame.src = url(id); full.href = url(id);
    };
    root.querySelectorAll('.gtabs button').forEach((b) => b.addEventListener('click', () => pick(b.dataset.t)));
    const onMsg = (e) => {
      if (!document.body.contains(frame)) { window.removeEventListener('message', onMsg); return; }
      if (e.source !== frame.contentWindow || !e.data) return;
      if (e.data.type === 'ab-game-tab') pick(e.data.tab);
      else if (e.data.type === 'ab-game-h' && flow) frame.style.height = Math.max(320, e.data.h) + 'px';
      else if (e.data.type === 'ab-game-top') { const y = frame.getBoundingClientRect().top + window.scrollY - 90; if (window.scrollY > y) window.scrollTo({ top: y, behavior: 'smooth' }); }
    };
    window.addEventListener('message', onMsg);
    new MutationObserver(() => frame.contentWindow && frame.contentWindow.postMessage({ type: 'ab-theme', dark: dark() }, '*'))
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  };
  const game = (root, ctx) => embedPage(root, ctx, { title: 'Simulasi & game', sub: 'Latihan interaktif: berkuda 3D, bonding, lompat, drone view, dan rider view.', tabs: GAME_TABS });
  const kurikulum = (root, ctx) => embedPage(root, ctx, { title: 'Kurikulum', sub: 'Jalur belajar bertahap: modul, kuis, dan praktik.', view: 'kurikulum' });
  const alat = (root, ctx) => embedPage(root, ctx, { title: 'Alat berkuda', sub: 'Kenali perlengkapan penunggang dan kuda beserta fungsinya.', view: 'alat' });

  const nav = [
    { key: 'ringkasan', label: 'Ringkasan', icon: 'grid', render: ringkasan },
    { key: 'kurikulum', label: 'Kurikulum', icon: 'route', group: 'E-Course', perm: 'belajar', render: kurikulum },
    { key: 'belajar', label: 'Materi video', icon: 'video', group: 'E-Course', perm: 'belajar', render: belajar },
    { key: 'alat', label: 'Alat berkuda', icon: 'bag', group: 'E-Course', perm: 'belajar', render: alat },
    { key: 'ujian', label: 'Ujian', icon: 'clipboard', group: 'E-Course', perm: 'ujian', render: ujian },
    { key: 'sertifikat', label: 'Sertifikat', icon: 'award', group: 'E-Course', perm: 'sertifikat', render: sertifikat },
    { key: 'laporan', label: 'Laporan belajar', icon: 'trending', group: 'E-Course', render: laporan },
    { key: 'game', label: 'Simulasi & game', icon: 'gamepad', group: 'Simulasi & Game', render: game },
    { key: 'anatomi', label: 'Anatomi kuda 3D', icon: 'cube', group: 'Simulasi & Game', render: (root, ctx) => Anatomi.render(root, ctx, user) },
    { key: 'jadwal', label: 'Jadwal kelas', icon: 'calendar', group: 'Aktivitas', perm: 'jadwal', render: jadwal },
    { key: 'catatan', label: 'Catatan pelatih', icon: 'message', group: 'Aktivitas', perm: 'catatan', render: catatan },
    { key: 'pembayaran', label: 'Pembayaran', icon: 'wallet', group: 'Akun', perm: 'pembayaran', render: pembayaran },
    { key: 'profil', label: 'Profil', icon: 'user', group: 'Akun', render: profil },
  ];

  UI.mount({ user, nav });
})();
