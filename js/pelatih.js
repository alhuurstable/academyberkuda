/* Portal Pelatih */
(() => {
  const user = AB.guard('pelatih');
  if (!user) return;
  const { esc, icon, fmtDate } = UI;
  const db = AB.db;
  db.announcements = db.announcements || [];

  const myStudents = () => AB.studentsOf(user.id);
  const myIds = () => new Set(myStudents().map((s) => s.id));
  const myNotes = () => db.feedback.filter((f) => f.trainerId === user.id).sort((a, b) => b.date.localeCompare(a.date));
  const lastNote = (memberId) => AB.feedbackFor(memberId).find((f) => f.trainerId === user.id);
  const myResults = () => { const ids = myIds(); return db.results.filter((r) => ids.has(r.userId)).sort((a, b) => b.date.localeCompare(a.date)); };
  const levelName = (id) => (db.levels.find((l) => l.id === id) || {}).name || '';
  const waLink = (phone, text = '') => { const n = String(phone || '').replace(/\D/g, '').replace(/^0/, '62'); return n ? `https://wa.me/${n}${text ? '?text=' + encodeURIComponent(text) : ''}` : null; };

  const noteForm = async (memberId, existing) => {
    const m = AB.user(memberId);
    return UI.form({
      title: `${existing ? 'Ubah catatan' : 'Catatan'} — ${m.name}`, submit: existing ? 'Simpan' : 'Kirim catatan',
      fields: [
        { name: 'score', label: 'Nilai perkembangan', type: 'select', value: existing ? existing.score : 4, options: [[5, '5 — Sangat baik'], [4, '4 — Baik'], [3, '3 — Cukup'], [2, '2 — Perlu latihan'], [1, '1 — Perlu pendampingan']] },
        { name: 'text', label: 'Catatan', type: 'textarea', required: true, value: existing ? existing.text : '', placeholder: 'Apa yang sudah baik dan apa yang perlu ditingkatkan?' },
      ],
    });
  };
  const giveNote = async (memberId, then) => {
    const v = await noteForm(memberId);
    if (!v) return;
    db.feedback.push({ id: AB.uid('f'), memberId, trainerId: user.id, date: AB.iso(0), score: Number(v.score), text: v.text });
    AB.save(); AB.notify(memberId, `${user.name} memberi catatan baru untuk Anda.`);
    UI.toast('Catatan terkirim ke siswa.'); then();
  };

  /* ---------- Dashboard ---------- */
  const ringkasan = (root, ctx) => {
    const students = myStudents(), active = students.filter((s) => s.status === 'aktif');
    const avg = students.length ? Math.round(students.reduce((a, s) => a + AB.pct(s.id), 0) / students.length) : 0;
    const sessions = AB.upcoming().filter((s) => s.trainerId === user.id);
    const attention = active.filter((s) => !lastNote(s.id) || AB.pct(s.id) < 15).slice(0, 5);
    const recent = myResults().slice(0, 5);
    const perLevel = db.levels.map((l) => ({ l, n: students.filter((s) => AB.currentLevel(s.id) === l.id).length }));
    const maxN = Math.max(1, ...perLevel.map((x) => x.n));
    const passed = myResults().filter((r) => r.passed).length;
    root.innerHTML = `
      <div class="greet"><h1>${UI.greeting()}, ${esc(user.name.replace(/^(Coach|drh\.|dr\.)\s+/i, '').split(' ')[0])}!</h1><span class="badge gold">Pelatih</span> <span class="badge">${esc(user.spec || 'Pelatih')}</span></div>
      <div class="hero-card"><span class="chip-label">Ringkasan hari ini</span>
        <h2>${attention.length ? `${attention.length} siswa perlu perhatian Anda` : 'Semua siswa terpantau dengan baik'}</h2>
        <p>${sessions.length ? `Kelas terdekat: ${esc(sessions[0].title)} — ${fmtDate(sessions[0].date)}, ${sessions[0].time} WIB.` : 'Belum ada kelas terjadwal. Buat kelas baru agar siswa dapat mendaftar.'}</p>
        <button class="btn btn-light" data-go="${attention.length ? 'siswa' : 'jadwal'}">${attention.length ? 'Lihat siswa' : 'Atur jadwal'}</button></div>
      <div class="grid g-4">
        <div class="card stat"><div class="num">${students.length}</div><div class="sub">siswa binaan (${active.length} aktif)</div></div>
        <div class="card stat"><div class="num">${avg}%</div><div class="sub">rata-rata progres</div></div>
        <div class="card stat"><div class="num">${sessions.length}</div><div class="sub">kelas mendatang</div></div>
        <div class="card stat"><div class="num">${passed}</div><div class="sub">kelulusan ujian siswa</div></div>
      </div>
      <div class="grid g-2" style="margin-top:16px">
        <div class="card"><div class="card-head"><h3>Perlu perhatian</h3><a class="btn btn-ghost btn-sm" href="#/siswa">Semua siswa</a></div>
          ${attention.length ? `<div class="list">${attention.map((s) => `<div class="list-item"><div><div class="t">${esc(s.name)}</div><div class="s">${lastNote(s.id) ? 'Progres ' + AB.pct(s.id) + '% (rendah)' : 'Belum pernah diberi catatan'}</div></div><button class="btn btn-primary btn-sm" data-note="${s.id}">Beri catatan</button></div>`).join('')}</div>` : '<div class="empty">Tidak ada siswa yang perlu perhatian khusus.</div>'}</div>
        <div class="card"><div class="card-head"><h3>Sebaran level siswa</h3></div>
          <div class="mini-bars">${perLevel.map(({ l, n }) => `<div class="row"><span>Level ${l.id} · ${esc(l.name)}</span><span>${n}</span><div class="bar"><i style="width:${(n / maxN) * 100}%"></i></div></div>`).join('')}</div></div>
        <div class="card"><div class="card-head"><h3>Kelas saya</h3><a class="btn btn-ghost btn-sm" href="#/jadwal">Kelola</a></div>
          ${sessions.length ? `<div class="list">${sessions.slice(0, 4).map((s) => `<div class="list-item"><div><div class="t">${esc(s.title)}</div><div class="s">${fmtDate(s.date)} · ${s.time} WIB</div></div><span class="badge">${s.enrolled.length} peserta</span></div>`).join('')}</div>` : '<div class="empty">Belum ada kelas terjadwal.</div>'}</div>
        <div class="card"><div class="card-head"><h3>Aktivitas ujian terbaru</h3><a class="btn btn-ghost btn-sm" href="#/hasil">Semua hasil</a></div>
          ${recent.length ? `<div class="list">${recent.map((r) => { const m = AB.user(r.userId); return `<div class="list-item"><div><div class="t">${esc(m ? m.name : '—')}</div><div class="s">Level ${r.levelId} · ${fmtDate(r.date)}</div></div><span class="badge ${r.passed ? 'ok' : 'bad'}">${r.score} · ${r.passed ? 'Lulus' : 'Belum'}</span></div>`; }).join('')}</div>` : '<div class="empty">Belum ada hasil ujian dari siswa Anda.</div>'}</div>
      </div>`;
    root.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => ctx.go(b.dataset.go)));
    root.querySelectorAll('[data-note]').forEach((b) => (b.onclick = () => giveNote(b.dataset.note, ctx.rerender)));
  };

  /* ---------- Siswa ---------- */
  const f = { q: '', level: 'all', status: 'all' };
  const siswa = (root, ctx) => {
    const draw = () => {
      const list = myStudents().filter((s) => (s.name + s.email).toLowerCase().includes(f.q.toLowerCase())
        && (f.level === 'all' || AB.currentLevel(s.id) === Number(f.level)) && (f.status === 'all' || s.status === f.status));
      root.querySelector('#count').textContent = `${list.length} siswa`;
      root.querySelector('#tbody').innerHTML = list.length ? list.map((s) => {
        const n = lastNote(s.id);
        return `<tr><td><div class="person"><span class="avatar">${esc(UI.initials(s.name))}</span><div><b>${esc(s.name)}</b><span>${esc(s.email)}</span></div></div></td>
          <td>Level ${AB.currentLevel(s.id)}</td>
          <td style="min-width:160px"><div class="bar"><i style="width:${AB.pct(s.id)}%"></i></div><span class="hint">${AB.doneCount(s.id)}/${db.lessons.length} materi · ${AB.pct(s.id)}%</span></td>
          <td><span class="badge ${s.status === 'aktif' ? 'ok' : 'bad'}">${esc(s.status)}</span></td>
          <td class="muted nowrap" style="font-size:13px">${n ? fmtDate(n.date) : '—'}</td>
          <td><div class="row-actions"><button class="btn btn-ghost btn-sm" data-detail="${s.id}">Detail</button><button class="btn btn-primary btn-sm" data-note="${s.id}">Catatan</button></div></td></tr>`;
      }).join('') : '<tr><td colspan="6"><div class="empty">Tidak ada siswa yang cocok.</div></td></tr>';
      root.querySelectorAll('[data-note]').forEach((b) => (b.onclick = () => giveNote(b.dataset.note, draw)));
      root.querySelectorAll('[data-detail]').forEach((b) => (b.onclick = () => detail(b.dataset.detail, draw)));
    };
    root.innerHTML = `${UI.pageHead('Siswa binaan', 'Pantau progres, lihat detail, dan beri catatan personal.', `<button class="btn btn-ghost" id="csv">${icon('download', 16)} Unduh CSV</button>`)}
      <div class="toolbar"><input class="input" id="q" type="search" placeholder="Cari nama atau email…" value="${esc(f.q)}">
        <select class="select" id="lv"><option value="all">Semua level</option>${db.levels.map((l) => `<option value="${l.id}">Level ${l.id}</option>`).join('')}</select>
        <select class="select" id="st"><option value="all">Semua status</option><option value="aktif">Aktif</option><option value="nonaktif">Nonaktif</option></select>
        <span class="hint" id="count" style="align-self:center"></span></div>
      <div class="table-wrap"><table><thead><tr><th>Siswa</th><th>Level</th><th>Progres</th><th>Status</th><th>Catatan terakhir</th><th></th></tr></thead><tbody id="tbody"></tbody></table></div>`;
    root.querySelector('#lv').value = f.level; root.querySelector('#st').value = f.status;
    root.querySelector('#q').oninput = (e) => { f.q = e.target.value; draw(); };
    root.querySelector('#lv').onchange = (e) => { f.level = e.target.value; draw(); };
    root.querySelector('#st').onchange = (e) => { f.status = e.target.value; draw(); };
    root.querySelector('#csv').onclick = () => UI.download('siswa-binaan.csv', UI.csv([['Nama', 'Email', 'WhatsApp', 'Level', 'Progres %', 'Materi selesai', 'Status'], ...myStudents().map((s) => [s.name, s.email, s.phone || '', AB.currentLevel(s.id), AB.pct(s.id), AB.doneCount(s.id), s.status])]));
    draw();
  };

  const detail = (id, after) => {
    const s = AB.user(id), certs = AB.certsOf(id), notes = AB.feedbackFor(id).filter((n) => n.trainerId === user.id), res = AB.resultsOf(id).sort((a, b) => b.date.localeCompare(a.date));
    const wa = waLink(s.phone, `Halo ${s.name}, saya ${user.name} dari Academy Berkuda.`);
    const m = UI.modal(s.name, `
      <p class="muted" style="margin:-8px 0 18px">${esc(s.email)}${s.phone ? ' · ' + esc(s.phone) : ''} · bergabung ${fmtDate(s.joined)}</p>
      <div class="pill-row" style="margin-bottom:18px"><span class="badge ${s.status === 'aktif' ? 'ok' : 'bad'}">${esc(s.status)}</span>${s.expires ? `<span class="badge">Aktif s/d ${fmtDate(s.expires)}</span>` : ''}<span class="badge gold">${certs.length} sertifikat</span>${s.weight ? `<span class="badge">${s.weight} kg</span>` : ''}</div>
      <div class="mini-bars">${db.levels.map((l) => `<div class="row"><span>Level ${l.id} · ${esc(l.name)}</span><span>${AB.pct(id, l.id)}%${AB.bestScore(id, l.id) !== null ? ` · ujian ${AB.bestScore(id, l.id)}` : ''}</span><div class="bar"><i style="width:${AB.pct(id, l.id)}%"></i></div></div>`).join('')}</div>
      <h3 class="section-title" style="margin-top:24px">Catatan dari Anda</h3>
      ${notes.length ? `<div class="list">${notes.slice(0, 4).map((n) => `<div class="list-item" style="align-items:flex-start"><div><div class="s">${fmtDate(n.date)}</div><div style="margin-top:2px">${esc(n.text)}</div></div><span class="badge ok nowrap">${n.score}/5</span></div>`).join('')}</div>` : '<p class="muted">Belum ada catatan.</p>'}
      ${res.length ? `<h3 class="section-title">Ujian terakhir</h3><div class="pill-row">${res.slice(0, 4).map((r) => `<span class="badge ${r.passed ? 'ok' : 'bad'}">L${r.levelId} · ${r.score}</span>`).join('')}</div>` : ''}`,
      `<button class="btn btn-ghost" data-close>Tutup</button>${wa ? `<a class="btn btn-ghost" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ''}<button class="btn btn-primary" id="add-note">Beri catatan</button>`);
    m.el.style.width = 'min(640px,100%)';
    m.el.querySelector('#add-note').onclick = () => { m.close(); giveNote(id, after); };
  };

  /* ---------- Hasil ujian ---------- */
  let hasilFilter = 'all';
  const hasil = (root, ctx) => {
    const all = myResults();
    const list = all.filter((r) => hasilFilter === 'all' || (hasilFilter === 'lulus' ? r.passed : !r.passed));
    const rate = all.length ? Math.round((all.filter((r) => r.passed).length / all.length) * 100) : 0;
    root.innerHTML = `${UI.pageHead('Hasil ujian siswa', 'Seluruh percobaan ujian dari siswa binaan Anda.')}
      <div class="grid g-4" style="margin-bottom:18px"><div class="card stat"><div class="label">Total percobaan</div><div class="num">${all.length}</div></div><div class="card stat"><div class="label">Tingkat kelulusan</div><div class="num">${rate}%</div></div><div class="card stat"><div class="label">Rata-rata nilai</div><div class="num">${all.length ? Math.round(all.reduce((a, r) => a + r.score, 0) / all.length) : '–'}</div></div></div>
      <div class="level-tabs">${[['all', 'Semua'], ['lulus', 'Lulus'], ['belum', 'Belum lulus']].map(([k, t]) => `<button data-f="${k}" class="${hasilFilter === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      ${list.length ? `<div class="table-wrap"><table><thead><tr><th>Siswa</th><th>Level</th><th>Nilai</th><th>Hasil</th><th>Tanggal</th></tr></thead><tbody>${list.map((r) => { const m = AB.user(r.userId); return `<tr><td><b>${esc(m ? m.name : '—')}</b></td><td>Level ${r.levelId}<br><span class="hint">${esc(levelName(r.levelId))}</span></td><td>${r.score}</td><td><span class="badge ${r.passed ? 'ok' : 'bad'}">${r.passed ? 'Lulus' : 'Belum lulus'}</span></td><td class="muted nowrap">${fmtDate(r.date)}</td></tr>`; }).join('')}</tbody></table></div>` : '<div class="card empty">Tidak ada data.</div>'}`;
    root.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { hasilFilter = b.dataset.f; ctx.rerender(); }));
  };

  /* ---------- Riwayat catatan ---------- */
  const catatan = (root, ctx) => {
    const notes = myNotes();
    root.innerHTML = `${UI.pageHead('Riwayat catatan', 'Semua catatan yang pernah Anda berikan.')}
      ${notes.length ? `<div class="card"><div class="list">${notes.map((n) => { const m = AB.user(n.memberId); return `<div class="list-item" style="align-items:flex-start"><div><div class="t">${esc(m ? m.name : '(dihapus)')} <span class="muted" style="font-weight:500">· ${fmtDate(n.date)}</span></div><div style="margin-top:4px">${esc(n.text)}</div></div>
        <div class="row-actions" style="align-items:center"><span class="badge ok">${n.score}/5</span><button class="btn btn-ghost btn-sm" data-edit="${n.id}">Ubah</button><button class="btn btn-danger btn-sm" data-del="${n.id}" aria-label="Hapus catatan">${icon('trash', 15)}</button></div></div>`; }).join('')}</div></div>` : '<div class="card empty">Belum ada catatan yang Anda tulis.</div>'}`;
    root.querySelectorAll('[data-edit]').forEach((b) => (b.onclick = async () => {
      const n = db.feedback.find((x) => x.id === b.dataset.edit); const v = await noteForm(n.memberId, n);
      if (!v) return; n.score = Number(v.score); n.text = v.text; AB.save(); UI.toast('Catatan diperbarui.'); ctx.rerender();
    }));
    root.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
      if (!(await UI.confirm('Catatan ini akan dihapus dari riwayat siswa.', { title: 'Hapus catatan?', ok: 'Hapus', danger: true }))) return;
      db.feedback = db.feedback.filter((x) => x.id !== b.dataset.del); AB.save(); UI.toast('Catatan dihapus.'); ctx.rerender();
    }));
  };

  /* ---------- Jadwal ---------- */
  const sessionFields = (s = {}) => [
    { name: 'title', label: 'Judul kelas', required: true, value: s.title || '' },
    { name: 'type', label: 'Jenis', type: 'select', value: s.type || 'Webinar', options: [['Webinar', 'Webinar'], ['Clinic', 'Clinic'], ['Workshop', 'Workshop']] },
    { name: 'date', label: 'Tanggal', type: 'date', required: true, value: s.date || AB.iso(7), min: AB.iso(0) },
    { name: 'time', label: 'Jam (WIB)', type: 'time', required: true, value: s.time || '19:00' },
    { name: 'place', label: 'Tempat / tautan', value: s.place || 'Zoom', required: true },
    { name: 'quota', label: 'Kuota peserta', type: 'number', value: s.quota || 30, min: 1, max: 500, required: true },
  ];
  const jadwal = (root, ctx) => {
    const mine = db.sessions.filter((s) => s.trainerId === user.id).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    root.innerHTML = `${UI.pageHead('Jadwal kelas', 'Kelas yang Anda ampu.', `<button class="btn btn-primary" id="add">${icon('plus', 16)} Buat kelas</button>`)}
      ${mine.length ? `<div class="table-wrap"><table><thead><tr><th>Kelas</th><th>Waktu</th><th>Peserta</th><th></th></tr></thead><tbody>${mine.map((s) => `
        <tr><td><b>${esc(s.title)}</b><br><span class="badge gold">${esc(s.type)}</span> <span class="hint">${esc(s.place)}</span></td>
        <td class="nowrap">${fmtDate(s.date)}<br><span class="hint">${s.time} WIB${s.date < AB.iso(0) ? ' · selesai' : ''}</span></td>
        <td>${s.enrolled.length} / ${s.quota}${s.attended && s.attended.length ? `<br><span class="hint">${s.attended.length} hadir</span>` : ''}</td>
        <td><div class="row-actions"><button class="btn btn-ghost btn-sm" data-ppl="${s.id}">Peserta</button><button class="btn btn-ghost btn-sm" data-edit="${s.id}">Ubah</button><button class="btn btn-danger btn-sm" data-del="${s.id}" aria-label="Hapus kelas">${icon('trash', 15)}</button></div></td></tr>`).join('')}</tbody></table></div>`
        : '<div class="card empty">Belum ada kelas. Buat kelas pertama Anda.</div>'}`;
    root.querySelector('#add').onclick = async () => {
      const v = await UI.form({ title: 'Buat kelas baru', submit: 'Terbitkan', fields: sessionFields() });
      if (!v) return;
      db.sessions.push({ id: AB.uid('s'), trainerId: user.id, enrolled: [], attended: [], ...v });
      AB.save(); myStudents().forEach((s) => AB.notify(s.id, `Kelas baru dari ${user.name}: "${v.title}" (${fmtDate(v.date)}).`));
      UI.toast('Kelas diterbitkan & siswa diberi tahu.'); ctx.rerender();
    };
    root.querySelectorAll('[data-edit]').forEach((b) => (b.onclick = async () => {
      const s = db.sessions.find((x) => x.id === b.dataset.edit);
      const v = await UI.form({ title: 'Ubah kelas', submit: 'Simpan', fields: sessionFields(s) });
      if (!v) return; Object.assign(s, v); AB.save();
      s.enrolled.forEach((id) => AB.notify(id, `Jadwal kelas "${s.title}" diperbarui: ${fmtDate(s.date)}, ${s.time} WIB.`));
      UI.toast('Kelas diperbarui.'); ctx.rerender();
    }));
    root.querySelectorAll('[data-ppl]').forEach((b) => (b.onclick = () => {
      const s = db.sessions.find((x) => x.id === b.dataset.ppl);
      s.attended = s.attended || [];
      const m = UI.modal(`Peserta — ${s.title}`, s.enrolled.length ? `<p class="hint" style="margin:-8px 0 12px">Centang untuk menandai kehadiran.</p><div class="list">${s.enrolled.map((id) => { const u = AB.user(id); return u ? `<div class="list-item"><label class="check"><input type="checkbox" data-att="${id}" ${s.attended.includes(id) ? 'checked' : ''}> <span><b>${esc(u.name)}</b><br><span class="hint">${esc(u.email)}</span></span></label></div>` : ''; }).join('')}</div>` : '<div class="empty">Belum ada peserta.</div>', '<button class="btn btn-ghost" data-close>Tutup</button>');
      m.el.querySelectorAll('[data-att]').forEach((c) => (c.onchange = () => {
        s.attended = c.checked ? [...new Set([...s.attended, c.dataset.att])] : s.attended.filter((x) => x !== c.dataset.att);
        AB.save(); ctx.rerender();
      }));
    }));
    root.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
      const s = db.sessions.find((x) => x.id === b.dataset.del);
      if (!(await UI.confirm('Kelas dihapus dan peserta akan diberi tahu.', { title: 'Hapus kelas?', ok: 'Hapus', danger: true }))) return;
      s.enrolled.forEach((id) => AB.notify(id, `Kelas "${s.title}" dibatalkan oleh pelatih.`));
      db.sessions = db.sessions.filter((x) => x.id !== s.id); AB.save(); UI.toast('Kelas dihapus.'); ctx.rerender();
    }));
  };

  /* ---------- Pengumuman ---------- */
  const pengumuman = (root, ctx) => {
    const history = db.announcements.filter((a) => a.fromId === user.id).sort((a, b) => b.date.localeCompare(a.date));
    root.innerHTML = `${UI.pageHead('Pengumuman', 'Kirim pesan ke siswa binaan. Muncul di notifikasi mereka.')}
      <div class="grid g-2"><form class="card" id="af" novalidate><h3 style="margin-bottom:16px">Pesan baru</h3>
        <div class="field"><label for="a-to">Penerima</label><select class="select" id="a-to"><option value="all">Semua siswa binaan (${myStudents().length})</option>${db.levels.map((l) => `<option value="${l.id}">Siswa Level ${l.id}</option>`).join('')}</select></div>
        <div class="field"><label for="a-text">Pesan</label><textarea class="textarea" id="a-text" required maxlength="300" placeholder="Contoh: Jangan lupa membawa perlengkapan keselamatan pada kelas Sabtu."></textarea><span class="hint">Maksimal 300 karakter.</span></div>
        <button class="btn btn-primary" type="submit">${icon('megaphone', 16)} Kirim</button></form>
        <div class="card"><h3 style="margin-bottom:14px">Riwayat</h3>${history.length ? `<div class="list">${history.slice(0, 8).map((a) => `<div class="list-item" style="align-items:flex-start"><div><div class="s">${UI.timeAgo(a.date)} · ${esc(a.target)}</div><div>${esc(a.text)}</div></div><span class="badge">${a.count} penerima</span></div>`).join('')}</div>` : '<div class="empty">Belum ada pengumuman.</div>'}</div></div>`;
    root.querySelector('#af').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = root.querySelector('#a-text').value.trim(), to = root.querySelector('#a-to').value;
      if (!text) return UI.toast('Pesan tidak boleh kosong.', 'err');
      const targets = myStudents().filter((s) => to === 'all' || AB.currentLevel(s.id) === Number(to));
      if (!targets.length) return UI.toast('Tidak ada siswa pada kelompok itu.', 'err');
      targets.forEach((s) => AB.notify(s.id, `Pengumuman dari ${user.name}: ${text}`));
      db.announcements.push({ id: AB.uid('a'), fromId: user.id, text, date: new Date().toISOString(), count: targets.length, target: to === 'all' ? 'Semua siswa' : `Level ${to}` });
      AB.save(); UI.toast(`Terkirim ke ${targets.length} siswa.`); ctx.rerender();
    });
  };

  /* ---------- Profil ---------- */
  const profil = (root) => {
    root.innerHTML = `${UI.pageHead('Profil', 'Informasi ini tampil di halaman publik.')}
      <div class="grid g-2"><form class="card" id="pf" novalidate>
        <div class="field"><label for="p-name">Nama</label><input class="input" id="p-name" required value="${esc(user.name)}"></div>
        <div class="field"><label for="p-spec">Bidang keahlian</label><input class="input" id="p-spec" value="${esc(user.spec || '')}"></div>
        <div class="field"><label for="p-phone">WhatsApp</label><input class="input" id="p-phone" value="${esc(user.phone || '')}"></div>
        <div class="field"><label for="p-bio">Bio singkat</label><textarea class="textarea" id="p-bio">${esc(user.bio || '')}</textarea></div>
        <button class="btn btn-primary" type="submit">Simpan perubahan</button></form>
      <form class="card" id="pw" novalidate><h3 style="margin-bottom:16px">Ganti kata sandi</h3>
        <div class="field"><label for="pw-old">Kata sandi saat ini</label><input class="input" id="pw-old" type="password" required></div>
        <div class="field"><label for="pw-new">Kata sandi baru</label><input class="input" id="pw-new" type="password" minlength="8" required><span class="hint">Minimal 8 karakter.</span></div>
        <button class="btn btn-primary" type="submit">Perbarui kata sandi</button></form></div>`;
    root.querySelector('#pf').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = root.querySelector('#p-name').value.trim();
      if (!name) return UI.toast('Nama tidak boleh kosong.', 'err');
      Object.assign(user, { name, spec: root.querySelector('#p-spec').value.trim(), phone: root.querySelector('#p-phone').value.trim(), bio: root.querySelector('#p-bio').value.trim() });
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

  const nav = [
    { key: 'ringkasan', label: 'Ringkasan', icon: 'grid', render: ringkasan },
    { key: 'siswa', label: 'Siswa binaan', icon: 'users', group: 'Siswa', perm: 'siswa', render: siswa },
    { key: 'hasil', label: 'Hasil ujian', icon: 'clipboard', group: 'Siswa', perm: 'hasil', render: hasil },
    { key: 'catatan', label: 'Riwayat catatan', icon: 'message', group: 'Siswa', perm: 'catatan', render: catatan },
    { key: 'jadwal', label: 'Jadwal kelas', icon: 'calendar', group: 'Kelas', perm: 'jadwal', render: jadwal },
    { key: 'pengumuman', label: 'Pengumuman', icon: 'megaphone', group: 'Kelas', perm: 'pengumuman', render: pengumuman },
    { key: 'profil', label: 'Profil', icon: 'user', group: 'Akun', render: profil },
  ];
  UI.mount({ user, nav });
})();
