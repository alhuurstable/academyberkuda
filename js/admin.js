/* Portal Admin */
(() => {
  const user = AB.guard('admin');
  if (!user) return;
  const { esc, icon, fmtDate, rupiah } = UI;
  const db = AB.db;
  const L = (text) => AB.log(user.id, text);
  const trainerOpts = (blank = true) => [...(blank ? [['', '— Belum ditentukan —']] : []), ...AB.usersBy('pelatih').map((t) => [t.id, t.name])];
  const PAY = { lunas: ['ok', 'Lunas'], pending: ['gold', 'Menunggu'], gagal: ['bad', 'Gagal'] };
  const METHODS = ['Transfer Bank', 'QRIS', 'Virtual Account', 'E-Wallet'];
  const daysLeft = (u) => (u.expires ? AB.daysBetween(AB.iso(0), u.expires) : null);
  const growth = (cur, prev) => (prev ? `${cur >= prev ? '▲' : '▼'} ${Math.abs(Math.round(((cur - prev) / prev) * 100))}% vs bulan lalu` : 'bulan pertama');

  /* ---------- Ringkasan ---------- */
  const ringkasan = (root, ctx) => {
    const members = AB.usersBy('member'), active = members.filter((m) => m.status === 'aktif');
    const months = AB.monthlyRevenue(6), cur = months[months.length - 1], prev = months[months.length - 2];
    const maxRev = Math.max(1, ...months.map((m) => m.total));
    const total = db.payments.filter((p) => p.status === 'lunas').reduce((a, p) => a + p.amount, 0);
    const pending = db.payments.filter((p) => p.status === 'pending');
    const pendingSum = pending.reduce((a, p) => a + p.amount, 0);
    const perLevel = db.levels.map((l) => ({ l, n: members.filter((m) => AB.currentLevel(m.id) === l.id).length }));
    const maxN = Math.max(1, ...perLevel.map((x) => x.n));
    const recentPay = [...db.payments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
    const expiring = active.filter((m) => { const d = daysLeft(m); return d !== null && d <= 7; });
    const certs = db.results.filter((r) => r.certNo).length;
    const since = AB.iso(-30);
    const lunas30 = db.payments.filter((p) => p.status === 'lunas' && p.date.slice(0, 10) >= since.slice(0, 10));
    const rev30 = lunas30.reduce((a, p) => a + p.amount, 0);
    const alloc = AB.allocation();
    const bucket = (id) => alloc.buckets.find((b) => b.id === id) || { balance: 0, pct: 0 };
    const reservedPct = bucket('affiliate').pct + bucket('coaching').pct;
    const newMembers = members.filter((m) => m.joined && m.joined.slice(0, 10) >= since.slice(0, 10)).length;
    const card = (go, label, value, note, tone = '') =>
      `<button type="button" class="sum-card ${tone}" data-go="${go}"><span class="sum-l">${label}</span><b class="sum-v">${value}</b><span class="sum-n">${note}</span></button>`;
    const group = (title, cards) => `<h2 class="sum-title">${title}</h2><div class="sum-grid">${cards.join('')}</div>`;
    root.innerHTML = `
      <div class="greet"><h1>Ringkasan Admin</h1><span class="badge gold">Admin</span></div>
      <p class="sum-sub">${UI.greeting()}, ${esc(user.name.split(' ')[0])}. Satu layar mewakili semua menu, klik kartu untuk membuka detailnya.</p>
      ${group('Bisnis · 30 hari terakhir', [
        card('keuangan', 'Pendapatan 30 hari', rupiah(rev30), `Total sepanjang waktu ${rupiah(total)}`, 't-green'),
        card('alokasi', 'Sisa setelah dana dijaga', rupiah(Math.round(rev30 * (100 - reservedPct) / 100)), `Pendapatan 30 hari dikurangi porsi afiliator & coaching (${reservedPct}%). Belum dikurangi biaya operasional.`, 't-blue'),
        card('pengguna', 'Member aktif', active.length, `Perkiraan berulang ${rupiah(active.length * db.settings.price)} / bulan`, 't-teal'),
        card('pengguna', 'Member baru 30 hari', newMembers, `Total member ${members.length}`, 't-amber'),
      ])}
      ${group('Perlu tindakan', [
        card('keuangan', 'Pembayaran menunggu', pending.length, pending.length ? `${rupiah(pendingSum)} menunggu verifikasi` : 'Tidak ada antrean', pending.length ? 'hot' : ''),
        card('pengguna', 'Masa aktif hampir habis', expiring.length, 'Member berakhir dalam 7 hari', expiring.length ? 'hot' : ''),
        card('alokasi', 'Dana untuk afiliator', rupiah(bucket('affiliate').balance), 'Saldo dijaga, belum dicairkan', 'gold'),
        card('alokasi', 'Dana private coaching', rupiah(bucket('coaching').balance), 'Offline & online, belum dicairkan', 'gold'),
      ])}
      ${group('E-Course & kelas', [
        card('materi', 'Modul video', db.lessons.length, `${db.levels.length} level berjenjang`),
        card('jadwal', 'Kelas mendatang', AB.upcoming().length, 'Lihat jadwal'),
        card('pengguna', 'Pelatih', AB.usersBy('pelatih').length, 'Pendamping aktif'),
        card('ujian', 'Sertifikat terbit', certs, 'Dari ujian yang lulus'),
      ])}
      <h2 class="sum-title">Grafik & aktivitas</h2>
      <div class="grid g-2">
        <div class="card"><div class="card-head"><h3>Omset 6 bulan terakhir</h3><button class="chip-btn" data-go="keuangan">Detail</button></div>
          <div class="vchart">${months.map((m, i) => `<div class="col ${i === months.length - 1 ? 'now' : ''}"><b>${m.total ? Math.round(m.total / 1000) + 'k' : '0'}</b><i style="height:${Math.max(2, (m.total / maxRev) * 150)}px"></i><span>${m.label}</span></div>`).join('')}</div></div>
        <div class="card"><div class="card-head"><h3>Sebaran member per level</h3></div>
          <div class="mini-bars">${perLevel.map(({ l, n }) => `<div class="row"><span>Level ${l.id} · ${esc(l.name)}</span><span>${n}</span><div class="bar"><i style="width:${(n / maxN) * 100}%"></i></div></div>`).join('')}</div></div>
        <div class="card"><div class="card-head"><h3>Transaksi terbaru</h3><button class="chip-btn" data-go="keuangan">Semua</button></div>
          ${recentPay.length ? `<div class="list">${recentPay.map((p) => { const u = AB.user(p.userId); return `<div class="list-item"><div><div class="t">${esc(u ? u.name : '(dihapus)')}</div><div class="s">${fmtDate(p.date)} · ${esc(p.method)}</div></div><div style="text-align:right"><div class="money">${rupiah(p.amount)}</div><span class="badge ${PAY[p.status][0]}">${PAY[p.status][1]}</span></div></div>`; }).join('')}</div>` : '<div class="empty">Belum ada transaksi.</div>'}</div>
        <div class="card"><div class="card-head"><h3>Masa aktif segera habis</h3><button class="chip-btn" data-go="pengguna">Kelola</button></div>
          ${expiring.length ? `<div class="list">${expiring.map((m) => `<div class="list-item"><div><div class="t">${esc(m.name)}</div><div class="s">Berakhir ${fmtDate(m.expires)} (${Math.max(daysLeft(m), 0)} hari)</div></div><button class="btn btn-ghost btn-sm" data-ext="${m.id}">+30 hari</button></div>`).join('')}</div>` : '<div class="empty">Tidak ada member yang akan habis dalam 7 hari.</div>'}</div>
      </div>`;
    root.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => ctx.go(b.dataset.go)));
    root.querySelectorAll('[data-ext]').forEach((b) => (b.onclick = () => extend(b.dataset.ext, ctx)));
  };

  const extend = (id, ctx) => {
    const u = AB.user(id);
    AB.addPayment({ userId: id, months: 1, method: 'Transfer Bank', status: 'lunas', amount: 0 });
    L(`Memperpanjang ${u.name} +30 hari (manual, tanpa biaya).`); AB.notify(id, 'Admin memperpanjang masa aktif Anda 30 hari.');
    UI.toast(`Masa aktif ${u.name} diperpanjang sampai ${fmtDate(u.expires)}.`); ctx.rerender();
  };

  /* ---------- Pengguna ---------- */
  const filt = { q: '', role: 'all', status: 'all' };
  const pengguna = (root, ctx) => {
    const draw = () => {
      const list = db.users.filter((u) =>
        (u.name + u.email).toLowerCase().includes(filt.q.toLowerCase()) &&
        (filt.role === 'all' || u.role === filt.role) && (filt.status === 'all' || u.status === filt.status));
      root.querySelector('#count').textContent = `${list.length} pengguna`;
      root.querySelector('#tbody').innerHTML = list.length ? list.map((u) => {
        const t = u.role === 'member' ? AB.user(u.trainerId) : null;
        const self = u.id === user.id, d = daysLeft(u);
        return `<tr>
          <td><div class="person"><span class="avatar">${esc(UI.initials(u.name))}</span><div><b>${esc(u.name)}${self ? ' (Anda)' : ''}</b><span>${esc(u.email)}</span></div></div></td>
          <td><span class="badge ${u.role === 'admin' ? 'gold' : u.role === 'pelatih' ? 'ok' : ''}">${esc(AB.ROLE_LABEL[u.role])}</span></td>
          <td class="muted">${t ? esc(t.name) : '—'}</td>
          <td class="nowrap">${u.role === 'member' ? (u.expires ? fmtDate(u.expires) + (d !== null && d <= 7 ? ` <span class="badge ${d < 0 ? 'bad' : 'gold'}">${d < 0 ? 'habis' : d + ' hr'}</span>` : '') : '—') : '<span class="muted">—</span>'}</td>
          <td><span class="badge ${u.status === 'aktif' ? 'ok' : 'bad'}">${esc(u.status)}</span></td>
          <td><div class="row-actions">${u.role === 'member' ? `<button class="chip-btn" data-ext="${u.id}" title="Perpanjang 30 hari">+30 hr</button>` : ''}<button class="btn btn-ghost btn-sm" data-edit="${u.id}">Ubah</button>${self ? '' : `<button class="btn btn-danger btn-sm" data-del="${u.id}" aria-label="Hapus ${esc(u.name)}">${icon('trash', 15)}</button>`}</div></td></tr>`;
      }).join('') : '<tr><td colspan="6"><div class="empty">Tidak ada pengguna yang cocok.</div></td></tr>';
      root.querySelectorAll('[data-edit]').forEach((b) => (b.onclick = () => editUser(b.dataset.edit, ctx)));
      root.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => delUser(b.dataset.del, ctx)));
      root.querySelectorAll('[data-ext]').forEach((b) => (b.onclick = () => extend(b.dataset.ext, ctx)));
    };
    const cnt = (r) => db.users.filter((u) => u.role === r).length;
    root.innerHTML = `${UI.pageHead('Manajemen pengguna', 'Atur peran (member, pelatih, admin), status, masa aktif, dan kata sandi.', `<button class="btn btn-ghost" id="csv">${icon('download', 16)} CSV</button><button class="btn btn-primary" id="add">${icon('plus', 16)} Tambah pengguna</button>`)}
      <div class="grid g-4" style="margin-bottom:16px"><div class="card stat"><div class="num">${db.users.length}</div><div class="sub">total akun</div></div><div class="card stat"><div class="num">${cnt('member')}</div><div class="sub">member</div></div><div class="card stat"><div class="num">${cnt('pelatih')}</div><div class="sub">pelatih</div></div><div class="card stat"><div class="num">${cnt('admin')}</div><div class="sub">admin</div></div></div>
      <div class="toolbar">
        <input class="input" id="q" type="search" placeholder="Cari nama atau email…" value="${esc(filt.q)}">
        <select class="select" id="role"><option value="all">Semua peran</option><option value="member">Member</option><option value="pelatih">Pelatih</option><option value="admin">Admin</option></select>
        <select class="select" id="status"><option value="all">Semua status</option><option value="aktif">Aktif</option><option value="nonaktif">Nonaktif</option></select>
        <span class="hint" id="count" style="align-self:center"></span>
      </div>
      <div class="table-wrap"><table><thead><tr><th>Pengguna</th><th>Peran</th><th>Pelatih</th><th>Masa aktif</th><th>Status</th><th></th></tr></thead><tbody id="tbody"></tbody></table></div>`;
    root.querySelector('#role').value = filt.role; root.querySelector('#status').value = filt.status;
    root.querySelector('#q').oninput = (e) => { filt.q = e.target.value; draw(); };
    root.querySelector('#role').onchange = (e) => { filt.role = e.target.value; draw(); };
    root.querySelector('#status').onchange = (e) => { filt.status = e.target.value; draw(); };
    root.querySelector('#add').onclick = () => addUser(ctx);
    root.querySelector('#csv').onclick = () => UI.download('pengguna.csv', UI.csv([['Nama', 'Email', 'Peran', 'Status', 'WhatsApp', 'Bergabung', 'Masa aktif', 'Pelatih'], ...db.users.map((u) => [u.name, u.email, AB.ROLE_LABEL[u.role], u.status, u.phone || '', u.joined, u.expires || '', (AB.user(u.trainerId) || {}).name || ''])]));
    draw();
  };

  const addUser = async (ctx) => {
    const v = await UI.form({
      title: 'Tambah pengguna', submit: 'Buat akun',
      fields: [
        { name: 'name', label: 'Nama lengkap', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'role', label: 'Peran', type: 'select', options: [['member', 'Member'], ['pelatih', 'Pelatih'], ['admin', 'Admin']] },
        { name: 'password', label: 'Kata sandi awal', type: 'password', required: true, hint: 'Minimal 8 karakter. Minta pengguna menggantinya setelah masuk.' },
      ],
    });
    if (!v) return;
    if (v.password.length < 8) return UI.toast('Kata sandi minimal 8 karakter.', 'err');
    if (db.users.some((u) => u.email.toLowerCase() === v.email.toLowerCase())) return UI.toast('Email sudah terdaftar.', 'err');
    const u = { id: AB.uid('u'), status: 'aktif', joined: AB.iso(0), phone: '', ...v };
    if (u.role === 'member') { u.trainerId = null; u.expires = AB.addIso(AB.iso(0), db.settings.trialDays || 7); }
    db.users.push(u); AB.save(); L(`Menambah akun ${u.name} (${AB.ROLE_LABEL[u.role]}).`); UI.toast('Pengguna ditambahkan.'); ctx.rerender();
  };

  const editUser = async (id, ctx) => {
    const u = AB.user(id);
    const self = u.id === user.id;
    const fields = [
      { name: 'name', label: 'Nama lengkap', required: true, value: u.name },
      { name: 'phone', label: 'WhatsApp', value: u.phone || '' },
      { name: 'role', label: 'Peran', type: 'select', value: u.role, options: [['member', 'Member'], ['pelatih', 'Pelatih'], ['admin', 'Admin']] },
      { name: 'status', label: 'Status', type: 'select', value: u.status, options: [['aktif', 'Aktif'], ['nonaktif', 'Nonaktif']] },
    ];
    if (u.role === 'member') {
      fields.push({ name: 'expires', label: 'Masa aktif sampai', type: 'date', value: u.expires || '' });
      fields.push({ name: 'trainerId', label: 'Pelatih pendamping', type: 'select', value: u.trainerId || '', options: trainerOpts() });
    }
    fields.push({ name: 'password', label: 'Reset kata sandi (opsional)', type: 'password', hint: 'Kosongkan jika tidak diubah. Minimal 8 karakter.' });
    const v = await UI.form({ title: `Ubah ${u.name}`, fields });
    if (!v) return;
    if (self && (v.role !== 'admin' || v.status !== 'aktif')) return UI.toast('Anda tidak dapat menurunkan atau menonaktifkan akun sendiri.', 'err');
    if (v.password && v.password.length < 8) return UI.toast('Kata sandi baru minimal 8 karakter.', 'err');
    const changes = [];
    if (v.role !== u.role) changes.push(`peran ${AB.ROLE_LABEL[u.role]} → ${AB.ROLE_LABEL[v.role]}`);
    if (v.status !== u.status) changes.push(`status ${u.status} → ${v.status}`);
    const pw = !!v.password;
    Object.assign(u, { name: v.name, phone: v.phone, role: v.role, status: v.status });
    if (pw) u.password = v.password;
    if (u.role === 'member') { u.trainerId = v.trainerId || null; if (v.expires) u.expires = v.expires; else if (!u.expires) u.expires = AB.addIso(AB.iso(0), 7); }
    else { delete u.trainerId; delete u.expires; }
    AB.save();
    if (changes.length || pw) L(`Mengubah ${u.name}: ${[...changes, ...(pw ? ['kata sandi direset'] : [])].join(', ')}.`);
    if (changes.length) AB.notify(u.id, `Akun Anda diperbarui admin: ${changes.join(', ')}.`);
    UI.toast('Perubahan disimpan.'); ctx.rerender();
  };

  const delUser = async (id, ctx) => {
    const u = AB.user(id);
    if (!(await UI.confirm(`Akun ${u.name} beserta progres, pembayaran, dan catatannya akan dihapus permanen.`, { title: 'Hapus pengguna?', ok: 'Hapus', danger: true }))) return;
    db.users = db.users.filter((x) => x.id !== id);
    delete db.progress[id];
    db.results = db.results.filter((r) => r.userId !== id);
    db.payments = db.payments.filter((p) => p.userId !== id);
    db.notifications = db.notifications.filter((n) => n.userId !== id);
    db.feedback = db.feedback.filter((f) => f.memberId !== id && f.trainerId !== id);
    db.sessions.forEach((s) => { s.enrolled = s.enrolled.filter((x) => x !== id); });
    db.sessions = db.sessions.filter((s) => s.trainerId !== id);
    db.users.forEach((m) => { if (m.trainerId === id) m.trainerId = null; });
    AB.save(); L(`Menghapus akun ${u.name}.`); UI.toast('Pengguna dihapus.'); ctx.rerender();
  };

  /* ---------- Keuangan ---------- */
  const fin = { q: '', status: 'all' };
  const keuangan = (root, ctx) => {
    const all = [...db.payments].sort((a, b) => b.date.localeCompare(a.date));
    const sum = (st) => all.filter((p) => p.status === st).reduce((a, p) => a + p.amount, 0);
    const byMethod = METHODS.map((m) => ({ m, v: all.filter((p) => p.status === 'lunas' && p.method === m).reduce((a, p) => a + p.amount, 0) }));
    const maxM = Math.max(1, ...byMethod.map((x) => x.v));
    const draw = () => {
      const list = all.filter((p) => { const u = AB.user(p.userId); return (fin.status === 'all' || p.status === fin.status) && ((u ? u.name : '') + p.method).toLowerCase().includes(fin.q.toLowerCase()); });
      root.querySelector('#tbody').innerHTML = list.length ? list.map((p) => {
        const u = AB.user(p.userId);
        return `<tr><td class="nowrap">${fmtDate(p.date)}</td><td><b>${esc(u ? u.name : '(dihapus)')}</b><br><span class="hint">${p.months || 1} bulan</span></td><td>${esc(p.method)}</td><td class="right money">${rupiah(p.amount)}</td><td><span class="badge ${PAY[p.status][0]}">${PAY[p.status][1]}</span></td>
          <td>${p.status === 'pending' ? `<div class="row-actions"><button class="btn btn-primary btn-sm" data-ok="${p.id}">Setujui</button><button class="btn btn-danger btn-sm" data-no="${p.id}">Tolak</button></div>` : ''}</td></tr>`;
      }).join('') : '<tr><td colspan="6"><div class="empty">Tidak ada transaksi.</div></td></tr>';
      root.querySelectorAll('[data-ok]').forEach((b) => (b.onclick = () => settle(b.dataset.ok, 'lunas', ctx)));
      root.querySelectorAll('[data-no]').forEach((b) => (b.onclick = () => settle(b.dataset.no, 'gagal', ctx)));
    };
    root.innerHTML = `${UI.pageHead('Keuangan & omset', 'Pantau pemasukan dan verifikasi pembayaran member.', `<button class="btn btn-ghost" id="csv">${icon('download', 16)} CSV</button><button class="btn btn-primary" id="add">${icon('plus', 16)} Catat pembayaran</button>`)}
      <div class="grid g-4" style="margin-bottom:16px">
        <div class="card stat"><div class="label">Lunas</div><div class="num" style="font-size:24px;padding-top:10px">${rupiah(sum('lunas'))}</div></div>
        <div class="card stat"><div class="label">Menunggu</div><div class="num" style="font-size:24px;padding-top:10px">${rupiah(sum('pending'))}</div></div>
        <div class="card stat"><div class="label">Gagal</div><div class="num" style="font-size:24px;padding-top:10px">${rupiah(sum('gagal'))}</div></div>
        <div class="card stat"><div class="label">Transaksi</div><div class="num">${all.length}</div></div>
      </div>
      <div class="card" style="margin-bottom:16px"><div class="card-head"><h3>Omset per metode pembayaran</h3></div><div class="mini-bars">${byMethod.map((x) => `<div class="row"><span>${x.m}</span><span class="money">${rupiah(x.v)}</span><div class="bar"><i style="width:${(x.v / maxM) * 100}%"></i></div></div>`).join('')}</div></div>
      <div class="toolbar"><input class="input" id="q" type="search" placeholder="Cari nama atau metode…" value="${esc(fin.q)}">
        <select class="select" id="st"><option value="all">Semua status</option><option value="lunas">Lunas</option><option value="pending">Menunggu</option><option value="gagal">Gagal</option></select></div>
      <div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Member</th><th>Metode</th><th class="right">Jumlah</th><th>Status</th><th></th></tr></thead><tbody id="tbody"></tbody></table></div>`;
    root.querySelector('#st').value = fin.status;
    root.querySelector('#q').oninput = (e) => { fin.q = e.target.value; draw(); };
    root.querySelector('#st').onchange = (e) => { fin.status = e.target.value; draw(); };
    root.querySelector('#csv').onclick = () => UI.download('transaksi.csv', UI.csv([['ID', 'Tanggal', 'Member', 'Bulan', 'Metode', 'Jumlah', 'Status'], ...all.map((p) => [p.id, p.date, (AB.user(p.userId) || {}).name || '', p.months || 1, p.method, p.amount, p.status])]));
    root.querySelector('#add').onclick = async () => {
      const members = AB.usersBy('member');
      if (!members.length) return UI.toast('Belum ada member.', 'err');
      const v = await UI.form({ title: 'Catat pembayaran manual', submit: 'Simpan', fields: [
        { name: 'userId', label: 'Member', type: 'select', options: members.map((m) => [m.id, m.name]) },
        { name: 'months', label: 'Jumlah bulan', type: 'select', value: 1, options: [[1, '1 bulan'], [3, '3 bulan'], [6, '6 bulan'], [12, '12 bulan']] },
        { name: 'method', label: 'Metode', type: 'select', options: METHODS.map((m) => [m, m]) },
        { name: 'status', label: 'Status', type: 'select', options: [['lunas', 'Lunas (aktifkan membership)'], ['pending', 'Menunggu']] },
      ] });
      if (!v) return;
      const p = AB.addPayment({ userId: v.userId, months: Number(v.months), method: v.method, status: v.status });
      const m = AB.user(v.userId);
      L(`Mencatat pembayaran ${rupiah(p.amount)} dari ${m.name} (${v.status}).`);
      if (v.status === 'lunas') AB.notify(m.id, `Pembayaran ${rupiah(p.amount)} diterima. Membership aktif sampai ${fmtDate(m.expires)}.`);
      UI.toast('Pembayaran dicatat.'); ctx.rerender();
    };
    draw();
  };

  /* ---------- Alokasi dana ---------- */
  const alokasi = (root, ctx) => {
    const { total, buckets } = AB.allocation();
    const reserved = buckets.filter((b) => b.id === 'affiliate' || b.id === 'coaching').reduce((s, b) => s + b.balance, 0);
    const disb = [...db.disbursements].sort((x, y) => y.date.localeCompare(x.date));
    const name = (id) => (buckets.find((b) => b.id === id) || {}).name || id;
    root.innerHTML = `${UI.pageHead('Alokasi dana', 'Setiap pembayaran lunas otomatis dibagi ke pos cadangan. Dana afiliator dan private coaching dijaga: tidak bisa dicairkan melebihi saldo pos.', `<button class="btn btn-ghost" id="edit">${icon('sliders', 16)} Atur persentase</button><button class="btn btn-primary" id="out">${icon('wallet', 16)} Cairkan dana</button>`)}
      <div class="grid g-4" style="margin-bottom:16px">
        <div class="card stat"><div class="label">Total omset lunas</div><div class="num" style="font-size:24px;padding-top:10px">${rupiah(total)}</div></div>
        <div class="card stat"><div class="label">Dana dijaga (afiliator + coaching)</div><div class="num" style="font-size:24px;padding-top:10px">${rupiah(reserved)}</div></div>
        <div class="card stat"><div class="label">Sudah dicairkan</div><div class="num" style="font-size:24px;padding-top:10px">${rupiah(buckets.reduce((s, b) => s + b.disbursed, 0))}</div></div>
        <div class="card stat"><div class="label">Jumlah pos</div><div class="num">${buckets.length}</div></div>
      </div>
      <div class="grid g-2" style="margin-bottom:16px">${buckets.map((b) => `<div class="card"><div class="card-head"><h3>${esc(b.name)}</h3><span class="badge">${b.pct}%</span></div>
        <p class="muted" style="margin:-6px 0 12px;font-size:13px">${esc(b.hint || '')}</p>
        <div class="arow"><span>Dialokasikan</span><b class="money">${rupiah(b.allocated)}</b></div>
        <div class="arow"><span>Sudah dicairkan</span><b class="money">${rupiah(b.disbursed)}</b></div>
        <div class="arow"><span>Saldo dijaga</span><b class="money">${rupiah(b.balance)}</b></div>
        <div class="bar" style="margin-top:12px"><i style="width:${b.allocated ? Math.min(100, (b.disbursed / b.allocated) * 100) : 0}%"></i></div></div>`).join('')}</div>
      <div class="card"><div class="card-head"><h3>Riwayat pencairan</h3></div><div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Pos</th><th>Keterangan</th><th class="right">Jumlah</th></tr></thead><tbody>${disb.length ? disb.map((d) => `<tr><td class="nowrap">${fmtDate(d.date)}</td><td>${esc(name(d.bucket))}</td><td>${esc(d.note || '—')}</td><td class="right money">${rupiah(d.amount)}</td></tr>`).join('') : '<tr><td colspan="4"><div class="empty">Belum ada pencairan.</div></td></tr>'}</tbody></table></div></div>
      <p class="hint" style="margin-top:12px">Alokasi dihitung dari seluruh pembayaran berstatus lunas memakai persentase saat ini. Mengubah persentase menghitung ulang semua pos.</p>`;
    root.querySelector('#out').onclick = async () => {
      const v = await UI.form({ title: 'Cairkan dana dari pos', submit: 'Cairkan', fields: [
        { name: 'bucket', label: 'Pos dana', type: 'select', options: buckets.map((b) => [b.id, `${b.name} · saldo ${rupiah(b.balance)}`]) },
        { name: 'amount', label: 'Jumlah (Rp)', type: 'number', min: 1000, required: true },
        { name: 'note', label: 'Keterangan', type: 'textarea', placeholder: 'mis. Komisi afiliator A, honor private coaching offline' },
      ] });
      if (!v) return;
      const r = AB.addDisbursement({ bucket: v.bucket, amount: v.amount, note: v.note, byId: user.id });
      if (r.error) return UI.toast(r.error, 'err');
      L(`Mencairkan ${rupiah(v.amount)} dari pos ${name(v.bucket)}${v.note ? ': ' + v.note : ''}.`);
      UI.toast('Dana dicairkan dan dicatat.'); ctx.rerender();
    };
    root.querySelector('#edit').onclick = async () => {
      const v = await UI.form({ title: 'Atur persentase alokasi', submit: 'Simpan', fields: buckets.map((b) => ({ name: b.id, label: b.name, type: 'number', min: 0, max: 100, value: b.pct, required: true, hint: b.hint })) });
      if (!v) return;
      const r = AB.setAlloc(buckets.map((b) => ({ id: b.id, pct: Math.round(v[b.id]) })));
      if (r.error) return UI.toast(r.error, 'err');
      L('Mengubah persentase alokasi dana.'); UI.toast('Persentase disimpan.'); ctx.rerender();
    };
  };

  const settle = (id, status, ctx) => {
    const p = AB.settlePayment(id, status), u = AB.user(p.userId);
    L(`${status === 'lunas' ? 'Menyetujui' : 'Menolak'} pembayaran ${rupiah(p.amount)} dari ${u ? u.name : '—'}.`);
    if (u) AB.notify(u.id, status === 'lunas' ? `Pembayaran ${rupiah(p.amount)} Anda disetujui. Membership aktif sampai ${fmtDate(u.expires)}.` : `Pembayaran ${rupiah(p.amount)} Anda ditolak. Silakan coba lagi atau hubungi admin.`);
    UI.toast(status === 'lunas' ? 'Pembayaran disetujui, membership aktif.' : 'Pembayaran ditolak.'); ctx.refreshBell(); ctx.rerender();
  };

  /* ---------- Akses & peran ---------- */
  const akses = (root, ctx) => {
    const roleCard = (role, title, desc) => `<div class="card"><div class="card-head"><h3>${title}</h3><span class="badge">${AB.usersBy(role).length} akun</span></div><p class="muted" style="margin:-6px 0 8px;font-size:13.5px">${desc}</p>
      ${Object.entries(AB.PERM_LABELS[role]).map(([k, label]) => `<div class="perm-row"><span>${esc(label)}</span><label class="switch"><input type="checkbox" data-role="${role}" data-key="${k}" ${db.permissions[role][k] !== false ? 'checked' : ''} aria-label="${esc(label)}"><span></span></label></div>`).join('')}</div>`;
    root.innerHTML = `${UI.pageHead('Akses & peran', 'Matikan fitur tertentu untuk satu peran. Menu langsung hilang dari dashboard peran tersebut.')}
      <div class="grid g-2">${roleCard('member', 'Hak akses Member', 'Atur fitur apa saja yang boleh dipakai member.')}${roleCard('pelatih', 'Hak akses Pelatih', 'Atur fitur apa saja yang boleh dipakai pelatih.')}</div>
      <div class="card" style="margin-top:16px"><div class="card-head"><h3>Admin</h3><span class="badge gold">Akses penuh</span></div>
        <p class="muted">Admin selalu memiliki seluruh akses dan tidak dapat dibatasi, supaya tidak ada risiko terkunci dari sistem. Ubah peran seseorang di menu <a href="#/pengguna" style="color:var(--gold);font-weight:800">Pengguna</a>.</p></div>
      <div style="margin-top:16px"><button class="btn btn-ghost" id="def">Kembalikan ke bawaan</button></div>`;
    root.querySelectorAll('[data-role]').forEach((c) => (c.onchange = () => {
      db.permissions[c.dataset.role][c.dataset.key] = c.checked; AB.save();
      L(`${c.checked ? 'Mengaktifkan' : 'Menonaktifkan'} akses "${AB.PERM_LABELS[c.dataset.role][c.dataset.key]}" untuk ${AB.ROLE_LABEL[c.dataset.role]}.`);
      UI.toast(`${c.checked ? 'Diaktifkan' : 'Dinonaktifkan'}: ${AB.PERM_LABELS[c.dataset.role][c.dataset.key]}`);
    }));
    root.querySelector('#def').onclick = () => {
      Object.keys(db.permissions).forEach((r) => Object.keys(db.permissions[r]).forEach((k) => { db.permissions[r][k] = true; }));
      AB.save(); L('Mengembalikan hak akses ke bawaan.'); UI.toast('Hak akses dikembalikan ke bawaan.'); ctx.rerender();
    };
  };

  /* ---------- Pengumuman ---------- */
  const pengumuman = (root) => {
    root.innerHTML = `${UI.pageHead('Pengumuman', 'Kirim pesan ke notifikasi pengguna.')}
      <form class="card" id="af" style="max-width:620px" novalidate>
        <div class="field"><label for="a-to">Penerima</label><select class="select" id="a-to"><option value="all">Semua pengguna</option><option value="member">Semua member</option><option value="aktif">Member aktif saja</option><option value="pelatih">Semua pelatih</option></select></div>
        <div class="field"><label for="a-text">Pesan</label><textarea class="textarea" id="a-text" maxlength="300" required placeholder="Contoh: Platform akan maintenance Sabtu pukul 23.00–01.00 WIB."></textarea><span class="hint">Maksimal 300 karakter.</span></div>
        <button class="btn btn-primary" type="submit">${icon('megaphone', 16)} Kirim pengumuman</button></form>`;
    root.querySelector('#af').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = root.querySelector('#a-text').value.trim(), to = root.querySelector('#a-to').value;
      if (!text) return UI.toast('Pesan tidak boleh kosong.', 'err');
      const targets = db.users.filter((u) => u.id !== user.id && (to === 'all' || (to === 'member' && u.role === 'member') || (to === 'pelatih' && u.role === 'pelatih') || (to === 'aktif' && u.role === 'member' && u.status === 'aktif')));
      targets.forEach((u) => AB.notify(u.id, `Pengumuman: ${text}`));
      L(`Mengirim pengumuman ke ${targets.length} pengguna.`); UI.toast(`Terkirim ke ${targets.length} pengguna.`); e.target.reset();
    });
  };

  /* ---------- Log aktivitas ---------- */
  const logs = (root) => {
    const list = [...db.logs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 150);
    root.innerHTML = `${UI.pageHead('Log aktivitas', 'Catatan tindakan admin (150 terakhir).', `<button class="btn btn-ghost" id="csv">${icon('download', 16)} CSV</button>`)}
      ${list.length ? `<div class="table-wrap"><table><thead><tr><th>Waktu</th><th>Admin</th><th>Tindakan</th></tr></thead><tbody>${list.map((l) => { const a = AB.user(l.actorId); return `<tr><td class="nowrap muted">${new Date(l.date).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</td><td>${esc(a ? a.name : '—')}</td><td>${esc(l.text)}</td></tr>`; }).join('')}</tbody></table></div>` : '<div class="card empty">Belum ada aktivitas tercatat. Tindakan seperti mengubah peran atau menyetujui pembayaran akan muncul di sini.</div>'}`;
    root.querySelector('#csv').onclick = () => UI.download('log-aktivitas.csv', UI.csv([['Waktu', 'Admin', 'Tindakan'], ...db.logs.map((l) => [l.date, (AB.user(l.actorId) || {}).name || '', l.text])]));
  };

  /* ---------- Materi ---------- */
  let lvSel = 1;
  const materi = (root, ctx) => {
    const lv = db.levels.find((l) => l.id === lvSel);
    root.innerHTML = `${UI.pageHead('Materi', `${db.lessons.length} materi di ${db.levels.length} level.`, `<button class="btn btn-primary" id="add">${icon('plus', 16)} Tambah materi</button>`)}
      <div class="level-tabs">${db.levels.map((l) => `<button data-lv="${l.id}" class="${l.id === lvSel ? 'on' : ''}">Level ${l.id}</button>`).join('')}</div>
      <div class="card" style="margin-bottom:18px"><h3>${esc(lv.name)}</h3><p class="muted">${esc(lv.desc)}</p></div>
      <div class="table-wrap"><table><thead><tr><th style="width:54px">No</th><th>Judul</th><th>Durasi</th><th>Video</th><th></th></tr></thead><tbody>
        ${AB.lessonsOf(lv.id).map((l) => `<tr><td>${l.order}</td><td><b>${esc(l.title)}</b>${l.preview ? ' <span class="badge gold">Pratinjau</span>' : ''}</td><td>${esc(l.duration)}</td><td>${l.videoId ? '<span class="badge ok">Terpasang</span>' : '<span class="badge">Belum</span>'}</td>
          <td><div class="row-actions"><button class="btn btn-ghost btn-sm" data-edit="${l.id}">Ubah</button><button class="btn btn-danger btn-sm" data-del="${l.id}" aria-label="Hapus materi">${icon('trash', 15)}</button></div></td></tr>`).join('')}
      </tbody></table></div>`;
    root.querySelectorAll('[data-lv]').forEach((b) => (b.onclick = () => { lvSel = Number(b.dataset.lv); ctx.rerender(); }));
    root.querySelector('#add').onclick = () => lessonForm(null, ctx);
    root.querySelectorAll('[data-edit]').forEach((b) => (b.onclick = () => lessonForm(db.lessons.find((l) => l.id === b.dataset.edit), ctx)));
    root.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
      const l = db.lessons.find((x) => x.id === b.dataset.del);
      if (!(await UI.confirm(`Materi “${l.title}” akan dihapus dari kurikulum.`, { title: 'Hapus materi?', ok: 'Hapus', danger: true }))) return;
      db.lessons = db.lessons.filter((x) => x.id !== l.id);
      Object.keys(db.progress).forEach((k) => { db.progress[k] = db.progress[k].filter((x) => x !== l.id); });
      AB.lessonsOf(l.levelId).forEach((x, i) => { x.order = i + 1; });
      AB.save(); L(`Menghapus materi "${l.title}".`); UI.toast('Materi dihapus.'); ctx.rerender();
    }));
  };

  const lessonForm = async (l, ctx) => {
    const v = await UI.form({
      title: l ? 'Ubah materi' : 'Tambah materi', submit: l ? 'Simpan' : 'Terbitkan',
      fields: [
        { name: 'levelId', label: 'Level', type: 'select', value: l ? l.levelId : lvSel, options: db.levels.map((x) => [x.id, `Level ${x.id} — ${x.name}`]) },
        { name: 'title', label: 'Judul materi', required: true, value: l ? l.title : '' },
        { name: 'duration', label: 'Durasi (MM:SS)', required: true, value: l ? l.duration : '12:00', placeholder: '12:30' },
        { name: 'videoId', label: 'ID video YouTube (opsional)', value: l ? l.videoId : '', hint: 'Contoh: dari youtu.be/ABC123xyz isi ABC123xyz.' },
        { name: 'preview', label: 'Jadikan pratinjau gratis', type: 'checkbox', value: l ? l.preview : false },
      ],
    });
    if (!v) return;
    if (!/^\d{1,2}:\d{2}$/.test(v.duration)) return UI.toast('Format durasi harus MM:SS, contoh 12:30.', 'err');
    v.levelId = Number(v.levelId);
    if (l) {
      const moved = l.levelId !== v.levelId;
      Object.assign(l, v);
      if (moved) { l.order = AB.lessonsOf(v.levelId).length; l.id = `${v.levelId}-${AB.uid('x')}`; }
    } else {
      db.lessons.push({ id: `${v.levelId}-${AB.uid('x')}`, order: AB.lessonsOf(v.levelId).length + 1, ...v });
    }
    // rapikan nomor urut
    db.levels.forEach((lv) => AB.lessonsOf(lv.id).forEach((x, i) => { x.order = i + 1; }));
    AB.save(); L(`${l ? 'Mengubah' : 'Menambah'} materi "${v.title}".`); UI.toast('Materi disimpan.'); ctx.rerender();
  };

  /* ---------- Ujian ---------- */
  let exLv = 1;
  const ujian = (root, ctx) => {
    const ex = db.exams[exLv];
    const results = [...db.results].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);
    root.innerHTML = `${UI.pageHead('Ujian', 'Kelola bank soal tiap level dan pantau hasil.', `<button class="btn btn-primary" id="add">${icon('plus', 16)} Tambah soal</button>`)}
      <div class="level-tabs">${db.levels.map((l) => `<button data-lv="${l.id}" class="${l.id === exLv ? 'on' : ''}">Level ${l.id}</button>`).join('')}</div>
      <div class="card" style="margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap">
        <div><h3 style="margin:0">${esc(db.levels.find((l) => l.id === exLv).name)}</h3><p class="muted" style="font-size:13.5px">${ex.questions.length} soal</p></div>
        <div style="display:flex;align-items:center;gap:10px"><label for="pass" style="font-size:13px;font-weight:600">Nilai lulus</label><input class="input" id="pass" type="number" min="1" max="100" value="${ex.pass}" style="width:90px"></div>
      </div>
      ${ex.questions.length ? `<div class="table-wrap" style="margin-bottom:28px"><table><thead><tr><th style="width:54px">No</th><th>Soal</th><th>Jawaban benar</th><th></th></tr></thead><tbody>
        ${ex.questions.map((q, i) => `<tr><td>${i + 1}</td><td><b>${esc(q.q)}</b></td><td>${'ABCD'[q.answer]}. ${esc(q.options[q.answer])}</td>
          <td><div class="row-actions"><button class="btn btn-danger btn-sm" data-del="${q.id}" aria-label="Hapus soal">${icon('trash', 15)}</button></div></td></tr>`).join('')}</tbody></table></div>`
        : '<div class="card empty" style="margin-bottom:28px">Belum ada soal. Member tidak dapat mengikuti ujian level ini.</div>'}
      <h3 style="font-size:15px;margin-bottom:14px">Hasil terbaru</h3>
      ${results.length ? `<div class="table-wrap"><table><thead><tr><th>Member</th><th>Level</th><th>Nilai</th><th>Hasil</th><th>Tanggal</th></tr></thead><tbody>${results.map((r) => { const u = AB.user(r.userId); return `<tr><td>${esc(u ? u.name : '(dihapus)')}</td><td>Level ${r.levelId}</td><td>${r.score}</td><td><span class="badge ${r.passed ? 'ok' : 'bad'}">${r.passed ? 'Lulus' : 'Belum lulus'}</span></td><td class="muted">${fmtDate(r.date)}</td></tr>`; }).join('')}</tbody></table></div>` : '<div class="card empty">Belum ada hasil ujian.</div>'}`;
    root.querySelectorAll('[data-lv]').forEach((b) => (b.onclick = () => { exLv = Number(b.dataset.lv); ctx.rerender(); }));
    root.querySelector('#pass').onchange = (e) => {
      const v = Number(e.target.value);
      if (!(v >= 1 && v <= 100)) { e.target.value = ex.pass; return UI.toast('Nilai lulus harus 1–100.', 'err'); }
      ex.pass = v; AB.save(); UI.toast('Nilai lulus disimpan.');
    };
    root.querySelector('#add').onclick = async () => {
      const v = await UI.form({
        title: `Tambah soal — Level ${exLv}`, submit: 'Simpan soal',
        fields: [
          { name: 'q', label: 'Pertanyaan', type: 'textarea', required: true },
          { name: 'a', label: 'Pilihan A', required: true }, { name: 'b', label: 'Pilihan B', required: true },
          { name: 'c', label: 'Pilihan C', required: true }, { name: 'd', label: 'Pilihan D', required: true },
          { name: 'answer', label: 'Jawaban benar', type: 'select', options: [[0, 'A'], [1, 'B'], [2, 'C'], [3, 'D']] },
        ],
      });
      if (!v) return;
      ex.questions.push({ id: AB.uid('q'), q: v.q, options: [v.a, v.b, v.c, v.d], answer: Number(v.answer) });
      AB.save(); L(`Menambah soal ujian Level ${exLv}.`); UI.toast('Soal ditambahkan.'); ctx.rerender();
    };
    root.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
      if (!(await UI.confirm('Soal ini akan dihapus dari bank soal level ini.', { title: 'Hapus soal?', ok: 'Hapus', danger: true }))) return;
      ex.questions = ex.questions.filter((q) => q.id !== b.dataset.del);
      AB.save(); L(`Menghapus soal ujian Level ${exLv}.`); UI.toast('Soal dihapus.'); ctx.rerender();
    }));
  };

  /* ---------- Jadwal ---------- */
  const jadwal = (root, ctx) => {
    const all = [...db.sessions].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    root.innerHTML = `${UI.pageHead('Jadwal kelas', 'Seluruh kelas dari semua pelatih.', `<button class="btn btn-primary" id="add">${icon('plus', 16)} Tambah kelas</button>`)}
      ${all.length ? `<div class="table-wrap"><table><thead><tr><th>Kelas</th><th>Pelatih</th><th>Waktu</th><th>Peserta</th><th></th></tr></thead><tbody>${all.map((s) => {
        const t = AB.user(s.trainerId);
        return `<tr><td><b>${esc(s.title)}</b><br><span class="badge gold">${esc(s.type)}</span></td><td>${esc(t ? t.name : '—')}</td><td>${fmtDate(s.date)}<br><span class="hint">${s.time} WIB${s.date < AB.iso(0) ? ' · selesai' : ''}</span></td><td>${s.enrolled.length} / ${s.quota}</td>
          <td><div class="row-actions"><button class="btn btn-danger btn-sm" data-del="${s.id}" aria-label="Hapus kelas">${icon('trash', 15)}</button></div></td></tr>`;
      }).join('')}</tbody></table></div>` : '<div class="card empty">Belum ada kelas.</div>'}`;
    root.querySelector('#add').onclick = async () => {
      if (!AB.usersBy('pelatih').length) return UI.toast('Tambahkan pelatih terlebih dahulu.', 'err');
      const v = await UI.form({
        title: 'Tambah kelas', submit: 'Terbitkan',
        fields: [
          { name: 'title', label: 'Judul kelas', required: true },
          { name: 'type', label: 'Jenis', type: 'select', options: [['Webinar', 'Webinar'], ['Clinic', 'Clinic'], ['Workshop', 'Workshop']] },
          { name: 'trainerId', label: 'Pelatih', type: 'select', options: trainerOpts(false) },
          { name: 'date', label: 'Tanggal', type: 'date', required: true, value: AB.iso(7), min: AB.iso(0) },
          { name: 'time', label: 'Jam (WIB)', type: 'time', required: true, value: '19:00' },
          { name: 'place', label: 'Tempat / platform', required: true, value: 'Zoom' },
          { name: 'quota', label: 'Kuota', type: 'number', value: 30, min: 1, max: 500, required: true },
        ],
      });
      if (!v) return;
      db.sessions.push({ id: AB.uid('s'), enrolled: [], ...v });
      AB.save(); L(`Menerbitkan kelas "${v.title}".`); AB.notifyRole('member', `Kelas baru: "${v.title}" (${fmtDate(v.date)}).`); UI.toast('Kelas diterbitkan.'); ctx.rerender();
    };
    root.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
      if (!(await UI.confirm('Kelas dan daftar pesertanya akan dihapus.', { title: 'Hapus kelas?', ok: 'Hapus', danger: true }))) return;
      db.sessions = db.sessions.filter((x) => x.id !== b.dataset.del);
      AB.save(); L('Menghapus sebuah kelas.'); UI.toast('Kelas dihapus.'); ctx.rerender();
    }));
  };

  /* ---------- Pengaturan ---------- */
  const pengaturan = (root, ctx) => {
    root.innerHTML = `${UI.pageHead('Pengaturan', 'Konfigurasi dasar akademi.')}
      <form class="card" id="sf" style="max-width:520px" novalidate>
        <div class="field"><label for="s-price">Harga membership (Rp / bulan)</label><input class="input" id="s-price" type="number" min="0" step="1000" required value="${db.settings.price}"><span class="hint">Dipakai untuk pembayaran baru dan perkiraan pendapatan.</span></div>
        <div class="field"><label for="s-trial">Masa percobaan member baru (hari)</label><input class="input" id="s-trial" type="number" min="0" max="60" value="${db.settings.trialDays ?? 7}"></div>
        <div class="field"><label for="s-contact">Kontak WhatsApp admin</label><input class="input" id="s-contact" value="${esc(db.settings.contact || '')}"></div>
        <button class="btn btn-primary" type="submit">Simpan pengaturan</button>
      </form>
      <div class="card" style="max-width:520px;margin-top:18px">
        <h3>Data demo</h3>
        <p class="muted" style="margin:4px 0 16px">Data tersimpan di browser ini. Reset akan mengembalikan seluruh data ke contoh awal.</p>
        <button class="btn btn-danger" id="reset">Reset data demo</button>
      </div>`;
    root.querySelector('#sf').addEventListener('submit', (e) => {
      e.preventDefault();
      const p = Number(root.querySelector('#s-price').value);
      if (!(p >= 0)) return UI.toast('Harga tidak valid.', 'err');
      db.settings.trialDays = Math.max(0, Number(root.querySelector('#s-trial').value) || 0); db.settings.price = p; db.settings.contact = root.querySelector('#s-contact').value.trim();
      AB.save(); L(`Mengubah pengaturan (harga ${rupiah(p)}).`); UI.toast('Pengaturan disimpan.');
    });
    root.querySelector('#reset').onclick = async () => {
      if (!(await UI.confirm('Seluruh perubahan akan hilang dan Anda akan keluar dari akun.', { title: 'Reset data demo?', ok: 'Reset', danger: true }))) return;
      AB.reset(); AB.logout();
    };
  };

  const nav = [
    { key: 'ringkasan', label: 'Ringkasan', icon: 'grid', render: ringkasan },
    { key: 'keuangan', label: 'Keuangan & omset', icon: 'wallet', group: 'Keuangan', badge: () => db.payments.filter((p) => p.status === 'pending').length, render: keuangan },
    { key: 'alokasi', label: 'Alokasi dana', icon: 'pie', group: 'Keuangan', render: alokasi },
    { key: 'pengguna', label: 'Pengguna', icon: 'users', group: 'Pengguna & akses', render: pengguna },
    { key: 'akses', label: 'Akses & peran', icon: 'shield', group: 'Pengguna & akses', render: akses },
    { key: 'materi', label: 'Materi', icon: 'video', group: 'E-Course', render: materi },
    { key: 'ujian', label: 'Ujian', icon: 'clipboard', group: 'E-Course', render: ujian },
    { key: 'jadwal', label: 'Jadwal kelas', icon: 'calendar', group: 'E-Course', render: jadwal },
    { key: 'pengumuman', label: 'Pengumuman', icon: 'megaphone', group: 'Sistem', render: pengumuman },
    { key: 'log', label: 'Log aktivitas', icon: 'list', group: 'Sistem', render: logs },
    { key: 'pengaturan', label: 'Pengaturan', icon: 'sliders', group: 'Sistem', render: pengaturan },
  ];
  UI.mount({ user, nav });
})();
