/* ==========================================================================
   Academy Berkuda — komponen UI bersama (ikon, toast, modal, kerangka dashboard)
   ========================================================================== */
const UI = (() => {
  const ICONS = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20c0-2.8-1.7-4.8-4-5.6"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    message: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    logout: '<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.6 17.6l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.6 6.4l1.4-1.4"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    megaphone: '<path d="M3 11v3a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21l5-3 5 3-1.5-7"/>',
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
    video: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9l5 3-5 3z"/>',
    route: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5"/>',
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/>',
    trending: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    gamepad: '<path d="M7 7h10a5 5 0 0 1 5 5.5v1A4.5 4.5 0 0 1 14 16h-4a4.5 4.5 0 0 1-8-2.5v-1A5 5 0 0 1 7 7z"/><path d="M7 10v4M5 12h4M15.5 11h.01M18 13h.01"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    pie: '<path d="M11 4a8.5 8.5 0 1 0 9 9h-9z"/><path d="M15 3.5A8 8 0 0 1 20.5 9H15z"/>',
    flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
    fence: '<path d="M4 20V8l2-3 2 3v12M16 20V8l2-3 2 3v12M2 11h20M2 16h20"/>',
    ramp: '<path d="M3 20h18M6 20V9M18 20V9M6 12h12M6 16h12"/>',
    drone: '<circle cx="5.5" cy="5.5" r="2.5"/><circle cx="18.5" cy="5.5" r="2.5"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/><path d="M7.5 7.5l9 9M16.5 7.5l-9 9"/>',
    eye: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    heart: '<path d="M12 20s-8-4.6-8-10.5A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.5C20 15.4 12 20 12 20z"/>',
    horse:'<path d="M5 20v-5l3-4 2-5 4 1 3 3v3l-2 1v6M8 11l-3 1"/><path d="M14 6l1-3"/>',
  };
  const icon = (name, size = 18) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = (name) => String(name).replace(/^(Coach|drh\.|dr\.)\s+/i, '').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const parse = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtDate = (iso) => { const d = parse(iso); return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
  const day = (iso) => parse(iso).getDate();
  const mon = (iso) => MONTHS[parse(iso).getMonth()];
  const rupiah = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');

  /* ---------- Toast ---------- */
  const toast = (msg, type = '') => {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = 'toast ' + type;
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, 3200);
  };

  /* ---------- Modal ---------- */
  const openOverlay = (html) => {
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(ov);
    const close = () => { ov.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') { close(); ov._onClose && ov._onClose(); } };
    document.addEventListener('keydown', onKey);
    ov.addEventListener('mousedown', (e) => { if (e.target === ov) { close(); ov._onClose && ov._onClose(); } });
    return { ov, close, el: ov.firstElementChild };
  };

  /** Dialog bebas: body = HTML; kembalikan elemen modal & fungsi close. */
  const modal = (title, body, actionsHtml = '') => {
    const m = openOverlay(`<h3>${esc(title)}</h3>${body}${actionsHtml ? `<div class="modal-actions">${actionsHtml}</div>` : ''}`);
    m.el.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', m.close));
    return m;
  };

  const confirm = (message, { title = 'Konfirmasi', ok = 'Ya, lanjutkan', danger = false } = {}) =>
    new Promise((resolve) => {
      const m = openOverlay(`<h3>${esc(title)}</h3><p class="muted">${esc(message)}</p>
        <div class="modal-actions"><button class="btn btn-ghost" data-no>Batal</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-yes>${esc(ok)}</button></div>`);
      m.ov._onClose = () => resolve(false);
      m.el.querySelector('[data-no]').onclick = () => { m.close(); resolve(false); };
      m.el.querySelector('[data-yes]').onclick = () => { m.close(); resolve(true); };
    });

  /**
   * Form dalam modal. fields: [{name,label,type:'text|email|number|date|time|password|textarea|select|checkbox',
   * options:[[value,label]], value, required, hint, min, max, placeholder}]
   * Resolve: objek nilai, atau null bila dibatalkan.
   */
  const form = ({ title, fields, submit = 'Simpan' }) =>
    new Promise((resolve) => {
      const row = (f) => {
        const v = f.value ?? '';
        const req = f.required ? 'required' : '';
        const attrs = `name="${f.name}" id="ff-${f.name}" ${req} ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} ${f.placeholder ? `placeholder="${esc(f.placeholder)}"` : ''}`;
        if (f.type === 'checkbox') return `<div class="field"><label class="check"><input type="checkbox" name="${f.name}" ${f.value ? 'checked' : ''}> ${esc(f.label)}</label></div>`;
        let ctl;
        if (f.type === 'textarea') ctl = `<textarea class="textarea" ${attrs}>${esc(v)}</textarea>`;
        else if (f.type === 'select') ctl = `<select class="select" ${attrs}>${f.options.map(([val, lab]) => `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`).join('')}</select>`;
        else ctl = `<input class="input" type="${f.type || 'text'}" value="${esc(v)}" ${attrs}>`;
        return `<div class="field"><label for="ff-${f.name}">${esc(f.label)}</label>${ctl}${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ''}</div>`;
      };
      const m = openOverlay(`<h3>${esc(title)}</h3><form novalidate>${fields.map(row).join('')}
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-no>Batal</button><button type="submit" class="btn btn-primary">${esc(submit)}</button></div></form>`);
      const f = m.el.querySelector('form');
      m.ov._onClose = () => resolve(null);
      m.el.querySelector('[data-no]').onclick = () => { m.close(); resolve(null); };
      const first = f.querySelector('input,select,textarea'); if (first) first.focus();
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!f.checkValidity()) { f.reportValidity(); return; }
        const out = {};
        fields.forEach((fd) => {
          const el = f.elements[fd.name];
          out[fd.name] = fd.type === 'checkbox' ? el.checked : fd.type === 'number' ? (el.value === '' ? null : Number(el.value)) : el.value.trim();
        });
        m.close();
        resolve(out);
      });
    });

  /* ---------- Util tambahan ---------- */
  const timeAgo = (isoStr) => {
    const m = Math.round((Date.now() - new Date(isoStr).getTime()) / 60000);
    if (m < 1) return 'baru saja';
    if (m < 60) return `${m} menit lalu`;
    if (m < 1440) return `${Math.round(m / 60)} jam lalu`;
    return `${Math.round(m / 1440)} hari lalu`;
  };
  const download = (name, text, mime = 'text/csv;charset=utf-8') => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: mime }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const csv = (rows) => rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const greeting = () => { const h = new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 19 ? 'Selamat sore' : 'Selamat malam'; };

  /* ---------- Kerangka dashboard ---------- */
  const THEME_KEY = 'ab_theme';
  const applyTheme = () => { document.documentElement.dataset.theme = localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; };
  applyTheme();

  /**
   * mount({ user, nav }) — nav: [{ key, label, icon, group?, perm?, badge?(), render(root, ctx) }]
   * `perm` = kunci hak akses; admin dapat mematikannya per peran (menu disembunyikan & rute diblokir).
   */
  const mount = ({ user, nav }) => {
    const app = document.getElementById('app');
    const role = user.role, roleLabel = AB.ROLE_LABEL[role];
    const items = nav.filter((n) => !n.perm || AB.can(role, n.perm));
    let lastGroup = null;
    const navHtml = items.map((n) => {
      const g = n.group && n.group !== lastGroup ? `<div class="side-group">${esc(n.group)}</div>` : '';
      if (n.group) lastGroup = n.group;
      const b = n.badge ? n.badge() : 0;
      return `${g}<a href="#/${n.key}" data-key="${n.key}">${icon(n.icon)}<span>${esc(n.label)}</span>${b ? `<span class="nbadge">${b}</span>` : ''}</a>`;
    }).join('');
    app.className = 'app' + (localStorage.getItem('ab_side') === 'collapsed' ? ' collapsed' : '');
    app.innerHTML = `
      <aside class="sidebar" id="sidebar">
        <a class="brand" href="index.html"><span class="brand-mark"><img src="assets/logo-mark.png" alt="Logo Al-Huur Stable" width="40" height="40"></span><span>Academy Berkuda<small>EQUESTRIAN E-LEARNING</small></span></a>
        <div class="role-tag">Portal ${esc(roleLabel)}</div>
        <nav class="side-nav" id="side-nav">${navHtml}</nav>
        <div class="side-user">
          <div class="who"><span class="avatar">${esc(initials(user.name))}</span><div><b>${esc(user.name)}</b><span>${esc(user.email)}</span></div></div>
          <button class="btn btn-ghost btn-sm btn-block" id="logout">${icon('logout', 16)} Keluar</button>
        </div>
      </aside>
      <div>
        <header class="topbar">
          <button class="icon-btn" id="toggle-side" aria-label="Tampilkan atau sembunyikan menu samping" title="Sembunyikan / tampilkan menu">${icon('panel')}</button>
          <div class="title" id="page-title"></div>
          <button class="icon-btn" id="theme-btn" aria-label="Ganti tema terang/gelap" title="Terang / Gelap"></button>
          <div style="position:relative">
            <button class="icon-btn" id="bell" aria-label="Notifikasi" aria-expanded="false">${icon('bell')}<span class="dot hidden" id="bell-dot"></span></button>
            <div class="dropdown hidden" id="bell-panel"></div>
          </div>
          <div class="user-chip"><span class="avatar">${esc(initials(user.name))}</span><span class="hide-sm">${esc(user.name.split(' ')[0])}</span></div>
        </header>
        <main class="main" id="main"></main>
      </div>`;

    const $ = (id) => document.getElementById(id);
    const side = $('sidebar');
    $('logout').onclick = () => AB.logout();
    $('toggle-side').onclick = () => {
      if (window.innerWidth <= 960) return side.classList.toggle('open');
      const c = app.classList.toggle('collapsed');
      localStorage.setItem('ab_side', c ? 'collapsed' : 'open');
    };
    const themeBtn = $('theme-btn');
    const drawTheme = () => { themeBtn.innerHTML = icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon'); };
    themeBtn.onclick = () => { localStorage.setItem(THEME_KEY, document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); applyTheme(); drawTheme(); };
    drawTheme();

    // Notifikasi
    const bell = $('bell'), panel = $('bell-panel'), dot = $('bell-dot');
    const drawBell = () => {
      const list = AB.notifsOf(user.id), unread = list.filter((n) => !n.read).length;
      dot.textContent = unread; dot.classList.toggle('hidden', !unread);
      panel.innerHTML = `<header><span>Notifikasi</span><button id="read-all">Tandai semua dibaca</button></header>` +
        (list.length ? list.slice(0, 20).map((n) => `<div class="notif ${n.read ? '' : 'unread'}">${esc(n.text)}<small>${timeAgo(n.date)}</small></div>`).join('') : '<div class="empty">Belum ada notifikasi.</div>');
      const ra = $('read-all'); if (ra) ra.onclick = () => { AB.db.notifications.forEach((n) => { if (n.userId === user.id) n.read = true; }); AB.save(); drawBell(); };
    };
    bell.onclick = (e) => { e.stopPropagation(); panel.classList.toggle('hidden'); bell.setAttribute('aria-expanded', !panel.classList.contains('hidden')); };
    panel.onclick = (e) => e.stopPropagation();
    if (mount._doc) document.removeEventListener('click', mount._doc);
    mount._doc = () => panel.classList.add('hidden');
    document.addEventListener('click', mount._doc);
    drawBell();

    const main = $('main');
    const ctx = { user, rerender: () => route(), go: (k) => { location.hash = '#/' + k; }, refreshBell: drawBell };
    const route = () => {
      const key = (location.hash.replace(/^#\//, '') || items[0].key).split('?')[0];
      const item = items.find((n) => n.key === key);
      const known = nav.find((n) => n.key === key);
      document.querySelectorAll('#side-nav a').forEach((a) => a.classList.toggle('on', a.dataset.key === (item || items[0]).key));
      side.classList.remove('open');
      main.innerHTML = '';
      if (!item) {
        const t = known ? known.label : 'Halaman';
        $('page-title').textContent = t;
        main.innerHTML = `<div class="card empty" style="padding:56px 20px"><h3 style="margin-bottom:10px">Akses dinonaktifkan</h3><p>Admin telah menonaktifkan menu <b>${esc(t)}</b> untuk peran ${esc(roleLabel)}.</p></div>`;
      } else {
        $('page-title').textContent = item.label;
        document.title = `${item.label} — Academy Berkuda`;
        item.render(main, ctx);
      }
      drawBell();
      window.scrollTo(0, 0);
    };
    // Di HP tabel tampil sebagai kartu: tiap sel diberi label dari judul kolomnya
    const labelTables = () => $('main').querySelectorAll('.table-wrap table').forEach((t) => {
      const heads = [...t.querySelectorAll('thead th')].map((th) => th.textContent.trim());
      t.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => {
        if (td.dataset.label === undefined) td.dataset.label = td.colSpan > 1 ? '' : (heads[i] || '');
      }));
    });
    new MutationObserver(labelTables).observe($('main'), { childList: true, subtree: true });

    if (mount._onHash) window.removeEventListener('hashchange', mount._onHash);
    mount._onHash = route;
    window.addEventListener('hashchange', route);
    route();
    return ctx;
  };

  const pageHead = (title, sub = '', action = '') =>
    `<div class="page-head"><div><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div>${action}</div>`;

  return { icon, esc, initials, fmtDate, day, mon, rupiah, toast, modal, confirm, form, mount, pageHead, timeAgo, download, csv, greeting };
})();
