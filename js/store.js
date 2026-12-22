/* ==========================================================================
   Academy Berkuda — data & autentikasi (MODE DEMO)
   Semua data disimpan di localStorage browser. Cocok untuk prototipe/presentasi.
   Untuk produksi, ganti fungsi di file ini dengan panggilan ke backend
   (mis. Supabase / Firebase / API sendiri) — halaman lain tidak perlu diubah banyak.
   ========================================================================== */
const AB = (() => {
  const DB_KEY = 'ab_db_v1';
  const SESSION_KEY = 'ab_session_v1';
  const HOME = { member: 'member.html', pelatih: 'pelatih.html', admin: 'admin.html' };
  const ROLE_LABEL = { member: 'Member', pelatih: 'Pelatih', admin: 'Admin' };

  const iso = (offsetDays = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  /* ---------- Data awal ---------- */
  const LEVELS = [
    { id: 1, name: 'Basic Horsemanship', desc: 'Mengenal kuda: anatomi, perilaku, keselamatan, dan perawatan harian.' },
    { id: 2, name: 'Basic Riding Technique', desc: 'Naik, duduk seimbang, memegang rein, dan memberi bantuan yang halus.' },
    { id: 3, name: 'Horse Movement', desc: 'Memahami irama langkah dan transisi walk, trot, hingga canter.' },
    { id: 4, name: 'Safety & Arena Training', desc: 'Etika arena, pola latihan, penanganan situasi sulit, dan pertolongan pertama.' },
    { id: 5, name: 'Intro to Endurance', desc: 'Kondisioning, strategi pacing, hidrasi, dan persiapan vet gate.' },
  ];

  const LESSON_TITLES = {
    1: ['Pengenalan Anatomi Kuda', 'Psikologi & Bahasa Tubuh Kuda', 'Keselamatan di Sekitar Kuda', 'Grooming & Perawatan Harian', 'Memasang Halter & Menuntun', 'Mengenal Perlengkapan (Tack)', 'Nutrisi & Pakan Dasar', 'Mengenali Tanda Kuda Sehat'],
    2: ['Naik & Turun dari Kuda', 'Posisi Duduk yang Seimbang', 'Memegang Rein dengan Benar', 'Bantuan Kaki & Berat Badan', 'Berhenti & Memutar', 'Walk yang Rileks', 'Pengenalan Trot', 'Latihan Keseimbangan Tanpa Sanggurdi'],
    3: ['Ritme 4 Gaits', 'Walk Lanjutan', 'Rising Trot & Sitting Trot', 'Transisi Walk – Trot', 'Canter Depart', 'Menjaga Keseimbangan Kuda', 'Lingkaran & Serpentine'],
    4: ['Etika Arena', 'Menenangkan Kuda yang Takut', 'Jatuh dengan Aman', 'Pola & Jalur Arena', 'Dasar Cavaletti & Rintangan Rendah', 'Latihan Ringan di Luar Arena', 'Pertolongan Pertama untuk Rider'],
    5: ['Prinsip Dasar Endurance', 'Kondisioning Kuda', 'Pacing & Strategi', 'Hidrasi & Elektrolit', 'Vet Gate 101', 'Perencanaan Rute & Navigasi'],
  };
  const DURATIONS = ['09:40', '12:15', '14:30', '11:05', '16:20', '10:45', '13:10', '15:35'];

  /* Alokasi dana: tiap pembayaran lunas dibagi ke pos-pos cadangan berikut (persen dapat diubah admin). */
  const defaultAlloc = () => [
    { id: 'affiliate', name: 'Dana afiliator', pct: 25, hint: 'Komisi mitra afiliasi' },
    { id: 'coaching', name: 'Private coaching (offline & online)', pct: 20, hint: 'Honor pelatih, kuda, dan kelas privat' },
    { id: 'ops', name: 'Operasional & platform', pct: 15, hint: 'Server, payment gateway, pakan, perawatan' },
    { id: 'kas', name: 'Kas & laba', pct: 40, hint: 'Dana bebas pengelola' },
  ];
  const INTRO_LESSON = { id: '1-0', levelId: 1, order: 0, title: 'Manfaat Berkuda: Mengapa Memulai', duration: '08:20', preview: true, videoId: '' };
  // Seri pembuka: alasan belajar berkuda, tampil paling awal dan gratis
  const HIKMAH = [
    ['1-h1', 'Hikmah 1 · Kuda Punya Kemauan Sendiri: Belajar Memimpin', '03:20'],
    ['1-h2', 'Hikmah 2 · Kelihatannya Hanya Duduk, Kenapa Berkeringat?', '02:56'],
    ['1-h3', 'Hikmah 3 · Kenapa Pikiran Terasa Plong Setelah Berkuda', '03:04'],
    ['1-h4', 'Hikmah 4 · Enam Sifat yang Diam-diam Dilatih Kuda', '02:59'],
    ['1-h5', 'Hikmah 5 · Kuda, Kebaikan, dan Alasan Anda Memulai', '03:06'],
  ].map(([id, title, duration], i) => ({ id, levelId: 1, order: i - 5, title, duration, preview: true, videoId: '' }));
  /** Pasang seri Hikmah sekali saja; yang sudah menuntaskan Level 1 tidak kehilangan statusnya. */
  const addHikmah = (d) => {
    const lv1 = d.lessons.filter((l) => l.levelId === 1).map((l) => l.id);
    Object.keys(d.progress).forEach((k) => {
      if (lv1.length && lv1.every((id) => d.progress[k].includes(id))) d.progress[k] = [...d.progress[k], ...HIKMAH.map((h) => h.id)];
    });
    d.lessons.unshift(...HIKMAH.map((h) => ({ ...h })));
    d.lessons.filter((l) => l.levelId === 1).sort((a, b) => a.order - b.order).forEach((l, i) => { l.order = i + 1; });
    d.hikmah = true;
    return d;
  };
  const buildLessons = () => {
    const out = [{ ...INTRO_LESSON }];
    LEVELS.forEach((lv) => {
      LESSON_TITLES[lv.id].forEach((title, i) => {
        out.push({
          id: `${lv.id}-${i + 1}`, levelId: lv.id, order: i + 1, title,
          duration: DURATIONS[(lv.id + i) % DURATIONS.length],
          preview: i === 0, videoId: '',
        });
      });
    });
    return out;
  };

  /* Soal ujian: tiap item [pertanyaan, [pilihan A-D], indeks jawaban benar] */
  const EXAM_BANK = {
    1: [
      ['Telinga kuda yang mengarah ke belakang umumnya menandakan…', ['Kuda sangat rileks', 'Kuda waspada atau kesal', 'Kuda sedang lapar', 'Kuda ingin bermain'], 1],
      ['Cara paling aman mendekati kuda adalah…', ['Dari belakang tanpa suara', 'Dari depan secara tiba-tiba', 'Dari samping depan (arah bahu) sambil berbicara pelan', 'Dari arah mana saja asal cepat'], 2],
      ['Selain kebersihan, grooming harian berguna untuk…', ['Membuat kuda lelah', 'Memeriksa kulit, luka, dan kondisi tubuh kuda', 'Menggantikan latihan', 'Mengurangi pakan'], 1],
      ['Pakan utama kuda sebaiknya berupa…', ['Biji-bijian saja', 'Makanan manis', 'Hijauan (rumput/hay)', 'Roti dan sereal'], 2],
      ['Tanda kuda yang sehat adalah…', ['Mata sayu dan malas makan', 'Mata cerah, nafsu makan baik, napas tenang', 'Napas terengah saat diam', 'Sering menyendiri dan lesu'], 1],
    ],
    2: [
      ['Sisi standar untuk naik ke kuda adalah…', ['Sisi kiri (near side)', 'Sisi kanan', 'Dari belakang', 'Bebas'], 0],
      ['Garis ideal posisi duduk yang seimbang menghubungkan…', ['Telinga, bahu, pinggul, tumit', 'Kepala, lutut, ujung kaki', 'Bahu, lutut, tangan', 'Pinggul, tangan, kepala'], 0],
      ['Rein sebaiknya dipegang dengan…', ['Tarikan keras terus-menerus', 'Kontak yang halus dan stabil', 'Dilepas sepenuhnya', 'Digoyang-goyang'], 1],
      ['Cara yang baik meminta kuda berhenti adalah…', ['Menarik rein sekuat mungkin', 'Menendang perut kuda', 'Kombinasi duduk lebih berat, genggaman rein, dan suara', 'Menjatuhkan rein'], 2],
      ['Latihan tanpa sanggurdi terutama melatih…', ['Kecepatan', 'Keseimbangan dan duduk yang dalam', 'Kekuatan tangan', 'Ketahanan kuda'], 1],
    ],
    3: [
      ['Trot memiliki irama…', ['2 ketukan', '3 ketukan', '4 ketukan', '1 ketukan'], 0],
      ['Canter memiliki irama…', ['2 ketukan', '3 ketukan', '4 ketukan', '5 ketukan'], 1],
      ['Gait yang paling cepat adalah…', ['Walk', 'Trot', 'Canter', 'Gallop'], 3],
      ['Transisi gait yang baik diawali dengan…', ['Aba-aba tiba-tiba', 'Persiapan dan keseimbangan sebelum aba-aba', 'Menarik rein keras', 'Menaikkan kecepatan dulu'], 1],
      ['Rising trot dilakukan dengan bangkit mengikuti…', ['Kaki diagonal kuda', 'Ekor kuda', 'Telinga kuda', 'Hentakan rein'], 0],
    ],
    4: [
      ['Perlengkapan keselamatan yang wajib saat berkuda adalah…', ['Topi biasa', 'Helm berkuda yang sesuai standar', 'Syal', 'Kacamata hitam'], 1],
      ['Jika terjatuh dari kuda, sikap yang dianjurkan adalah…', ['Menahan dengan tangan lurus', 'Menggulung tubuh dan melindungi kepala', 'Berdiri secepatnya', 'Memegang rein erat-erat'], 1],
      ['Menghadapi kuda yang ketakutan, sebaiknya…', ['Menghukum agar jera', 'Tetap tenang, beri ruang, bicara pelan', 'Berteriak', 'Memaksa mendekati sumber ketakutan'], 1],
      ['Saat berpapasan dengan rider lain di arena, standar yang dipakai adalah…', ['Bahu kiri bertemu bahu kiri', 'Bebas memilih sisi', 'Memotong jalur', 'Berhenti total'], 0],
      ['Sebelum memasuki arena yang sedang dipakai, sebaiknya…', ['Langsung masuk', 'Memberi tahu pengguna arena dan memastikan jalur aman', 'Berlari masuk', 'Menunggu kuda tenang saja'], 1],
    ],
    5: [
      ['Prioritas utama dalam endurance adalah…', ['Kecepatan maksimal', 'Kesehatan dan kondisi kuda', 'Penampilan rider', 'Peralatan mahal'], 1],
      ['Vet gate adalah…', ['Pos istirahat rider', 'Pemeriksaan veteriner (denyut jantung, kondisi kuda) sebelum lanjut', 'Garis finis', 'Area parkir'], 1],
      ['Strategi pacing yang baik adalah…', ['Sprint di awal', 'Kecepatan stabil sesuai kemampuan kuda', 'Lambat di akhir saja', 'Berhenti tiap menit'], 1],
      ['Selama rute panjang, hidrasi kuda dijaga dengan…', ['Tidak diberi minum', 'Memberi kesempatan minum di sepanjang rute', 'Minum hanya di finis', 'Menyiram wajah saja'], 1],
      ['Kondisioning untuk endurance sebaiknya…', ['Langsung jarak jauh', 'Bertahap menaikkan jarak dan intensitas', 'Hanya di akhir pekan sekali panjang', 'Tanpa istirahat'], 1],
    ],
  };
  const buildExams = () => {
    const out = {};
    Object.entries(EXAM_BANK).forEach(([lv, qs]) => {
      out[lv] = { pass: 70, questions: qs.map(([q, options, answer], i) => ({ id: `q-${lv}-${i + 1}`, q, options, answer })) };
    });
    return out;
  };

  /* ---------- Util tanggal, pembayaran awal & hak akses ---------- */
  const parseIso = (t) => { const [y, m, d] = t.split('-').map(Number); return new Date(y, m - 1, d); };
  const addIso = (t, days) => { const d = parseIso(t); d.setDate(d.getDate() + days); return iso(Math.round((d - parseIso(iso(0))) / 86400000)); };
  const daysBetween = (a, b) => Math.round((parseIso(b) - parseIso(a)) / 86400000);
  const METHODS = ['Transfer Bank', 'QRIS', 'Virtual Account', 'E-Wallet'];

  /** Pembayaran contoh: tiap member membayar tiap 30 hari sejak bergabung; masa aktif = pembayaran terakhir + 30 hari. */
  const buildPayments = (users, price) => {
    const out = []; let n = 1;
    users.filter((u) => u.role === 'member').forEach((u, i) => {
      const lapsed = u.status === 'nonaktif';
      const count = lapsed ? 3 : Math.floor(daysBetween(u.joined, iso(0)) / 30) + 1;
      let last = u.joined;
      for (let k = 0; k < count; k++) {
        last = addIso(u.joined, 30 * k);
        out.push({ id: `p-${String(n++).padStart(3, '0')}`, userId: u.id, amount: price, months: 1, date: last, method: METHODS[(i + k) % METHODS.length], status: 'lunas' });
      }
      u.expires = addIso(last, 30);
      if (lapsed) out.push({ id: `p-${String(n++).padStart(3, '0')}`, userId: u.id, amount: price, months: 1, date: addIso(u.expires, 2), method: 'Virtual Account', status: 'gagal' });
    });
    const m3 = users.find((u) => u.id === 'u-m3');
    if (m3) out.push({ id: `p-${String(n++).padStart(3, '0')}`, userId: m3.id, amount: price, months: 1, date: iso(-1), method: 'Transfer Bank', status: 'pending' });
    return out;
  };

  const defaultPerms = () => ({
    member: { belajar: true, jadwal: true, ujian: true, sertifikat: true, catatan: true, pembayaran: true },
    pelatih: { siswa: true, jadwal: true, hasil: true, catatan: true, pengumuman: true },
  });
  const PERM_LABELS = {
    member: { belajar: 'Belajar (materi video)', jadwal: 'Jadwal & pendaftaran kelas', ujian: 'Ujian kompetensi', sertifikat: 'Sertifikat', catatan: 'Catatan pelatih', pembayaran: 'Pembayaran & perpanjangan' },
    pelatih: { siswa: 'Siswa binaan', jadwal: 'Kelola jadwal kelas', hasil: 'Hasil ujian siswa', catatan: 'Riwayat catatan', pengumuman: 'Kirim pengumuman ke siswa' },
  };

  const seed = () => {
    const users = [
      { id: 'u-admin', role: 'admin', name: 'Admin Utama', email: 'admin@academyberkuda.com', password: 'demo1234', status: 'aktif', joined: iso(-400), phone: '081200000001' },
      { id: 'u-t1', role: 'pelatih', name: 'Coach Hapy Shibgotulloh', email: 'pelatih@academyberkuda.com', password: 'demo1234', status: 'aktif', joined: iso(-380), phone: '081200000002', spec: 'Horsemanship & Psikologi Kuda', bio: 'Mendampingi pemula memahami kuda dari sisi perilaku dan keselamatan.' },
      { id: 'u-t2', role: 'pelatih', name: 'Coach Rafi Al-Faruq', email: 'rafi@academyberkuda.com', password: 'demo1234', status: 'aktif', joined: iso(-300), phone: '081200000003', spec: 'Teknik Riding & Transisi', bio: 'Fokus pada posisi duduk, keseimbangan, dan transisi yang halus.' },
      { id: 'u-t3', role: 'pelatih', name: 'drh. Nadira Kusuma', email: 'nadira@academyberkuda.com', password: 'demo1234', status: 'aktif', joined: iso(-250), phone: '081200000004', spec: 'Kesehatan Kuda & Endurance', bio: 'Dokter hewan yang mendampingi persiapan endurance dan vet gate.' },
      { id: 'u-m1', role: 'member', name: 'Ahmad Zaki', email: 'member@academyberkuda.com', password: 'demo1234', status: 'aktif', joined: iso(-60), phone: '081234567890', weight: 68, trainerId: 'u-t1' },
      { id: 'u-m2', role: 'member', name: 'Siti Rahma', email: 'siti@contoh.com', password: 'demo1234', status: 'aktif', joined: iso(-90), phone: '081211112222', weight: 54, trainerId: 'u-t2' },
      { id: 'u-m3', role: 'member', name: 'Budi Santoso', email: 'budi@contoh.com', password: 'demo1234', status: 'aktif', joined: iso(-45), phone: '081233334444', weight: 74, trainerId: 'u-t1' },
      { id: 'u-m4', role: 'member', name: 'Dewi Lestari', email: 'dewi@contoh.com', password: 'demo1234', status: 'aktif', joined: iso(-120), phone: '081255556666', weight: 58, trainerId: 'u-t3' },
      { id: 'u-m5', role: 'member', name: 'Rizky Maulana', email: 'rizky@contoh.com', password: 'demo1234', status: 'nonaktif', joined: iso(-150), phone: '081277778888', weight: 70, trainerId: 'u-t2' },
      { id: 'u-m6', role: 'member', name: 'Putri Ayu', email: 'putri@contoh.com', password: 'demo1234', status: 'aktif', joined: iso(-12), phone: '081299990000', weight: 52, trainerId: 'u-t3' },
    ];
    const upto = (levelId, n) => Array.from({ length: n }, (_, i) => `${levelId}-${i + 1}`);
    const progress = {
      'u-m1': [...upto(1, 8), ...upto(2, 3)],
      'u-m2': [...upto(1, 8), ...upto(2, 8), ...upto(3, 4)],
      'u-m3': upto(1, 3),
      'u-m4': [...upto(1, 8), ...upto(2, 8), ...upto(3, 7), ...upto(4, 7), ...upto(5, 2)],
      'u-m5': upto(1, 5),
      'u-m6': upto(1, 1),
    };
    const sessions = [
      { id: 's-1', type: 'Webinar', title: 'Membaca Bahasa Tubuh & Psikologi Kuda untuk Pemula', trainerId: 'u-t1', date: iso(5), time: '19:30', place: 'Zoom', quota: 40, enrolled: ['u-m1', 'u-m3'] },
      { id: 's-2', type: 'Clinic', title: 'Biomekanika Duduk & Transisi Halus Trot–Canter', trainerId: 'u-t2', date: iso(12), time: '16:00', place: 'Zoom + bedah video', quota: 20, enrolled: ['u-m2'] },
      { id: 's-3', type: 'Workshop', title: 'Persiapan Endurance & Vet Gate 101', trainerId: 'u-t3', date: iso(19), time: '09:00', place: 'Zoom + tanya jawab', quota: 25, enrolled: ['u-m4', 'u-m6'] },
      { id: 's-4', type: 'Webinar', title: 'Perawatan Harian & Tanda Kuda Sehat', trainerId: 'u-t3', date: iso(26), time: '20:00', place: 'Zoom', quota: 40, enrolled: [] },
    ];
    const feedback = [
      { id: 'f-1', memberId: 'u-m1', trainerId: 'u-t1', date: iso(-9), score: 4, text: 'Pemahaman bahasa tubuh kuda sudah bagus. Lanjutkan ke latihan memegang rein, dan perhatikan posisi bahu saat menuntun.' },
      { id: 'f-2', memberId: 'u-m2', trainerId: 'u-t2', date: iso(-4), score: 5, text: 'Posisi duduk sangat stabil. Siap mencoba transisi walk–trot dengan lebih rileks.' },
    ];
    const results = [
      { id: 'r-1', userId: 'u-m2', levelId: 1, score: 80, passed: true, date: iso(-30), certNo: 'AB-1-0001' },
      { id: 'r-2', userId: 'u-m2', levelId: 2, score: 100, passed: true, date: iso(-10), certNo: 'AB-2-0002' },
      { id: 'r-3', userId: 'u-m4', levelId: 1, score: 100, passed: true, date: iso(-80), certNo: 'AB-1-0003' },
      { id: 'r-4', userId: 'u-m4', levelId: 2, score: 80, passed: true, date: iso(-55), certNo: 'AB-2-0004' },
      { id: 'r-5', userId: 'u-m4', levelId: 3, score: 60, passed: false, date: iso(-35), certNo: null },
      { id: 'r-6', userId: 'u-m4', levelId: 3, score: 80, passed: true, date: iso(-33), certNo: 'AB-3-0005' },
      { id: 'r-7', userId: 'u-m4', levelId: 4, score: 100, passed: true, date: iso(-15), certNo: 'AB-4-0006' },
    ];
    const payments = buildPayments(users, 150000);
    const stamp = (d) => new Date(Date.now() - d * 3600000).toISOString();
    const notifications = [
      { id: 'n-1', userId: 'u-admin', text: 'Pembayaran Budi Santoso menunggu verifikasi.', date: stamp(20), read: false },
      { id: 'n-2', userId: 'u-m1', text: 'Coach Hapy memberi catatan baru untuk Anda.', date: stamp(30), read: false },
      { id: 'n-3', userId: 'u-m1', text: 'Webinar "Membaca Bahasa Tubuh & Psikologi Kuda" dibuka. Anda sudah terdaftar.', date: stamp(70), read: true },
      { id: 'n-4', userId: 'u-t1', text: 'Ahmad Zaki mendaftar webinar Anda.', date: stamp(26), read: false },
    ];
    return {
      settings: { price: 150000, contact: '081200000001', trialDays: 7, alloc: defaultAlloc() }, disbursements: [],
      levels: LEVELS, lessons: buildLessons(), users, progress, sessions, feedback,
      exams: buildExams(), results, payments, permissions: defaultPerms(), notifications, logs: [],
    };
  };

  /* ---------- Penyimpanan ---------- */
  let db;
  const load = () => {
    try { db = JSON.parse(localStorage.getItem(DB_KEY)); } catch (e) { db = null; }
    if (!db || !db.users) { db = seed(); save(); }
    // Migrasi data lama: tambahkan bagian yang belum ada tanpa menghapus data pengguna
    let dirty = false;
    if (!db.lessons.some((l) => l.id === '1-0')) { db.lessons.unshift({ ...INTRO_LESSON }); dirty = true; }
    if (!db.hikmah) { addHikmah(db); dirty = true; }
    if (!db.settings.alloc) { db.settings.alloc = defaultAlloc(); dirty = true; }
    if (!db.disbursements) { db.disbursements = []; dirty = true; }
    if (!db.exams) { db.exams = buildExams(); db.results = db.results || []; dirty = true; }
    if (!db.permissions) { db.permissions = defaultPerms(); dirty = true; }
    if (!db.payments) { db.payments = buildPayments(db.users, db.settings.price); dirty = true; }
    if (!db.notifications) { db.notifications = []; dirty = true; }
    if (!db.logs) { db.logs = []; dirty = true; }
    if (db.settings.trialDays == null) { db.settings.trialDays = 7; dirty = true; }
    // Masa aktif habis → nonaktif otomatis
    db.users.forEach((u) => {
      if (u.role === 'member' && u.expires && u.expires < iso(0) && u.status === 'aktif') { u.status = 'nonaktif'; dirty = true; }
    });
    if (dirty) save();
    return db;
  };
  function save() { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
  const reset = () => { localStorage.removeItem(DB_KEY); db = addHikmah(seed()); save(); };
  const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  load();

  /* ---------- Kueri ---------- */
  const user = (id) => db.users.find((u) => u.id === id);
  const usersBy = (role) => db.users.filter((u) => u.role === role);
  const lessonsOf = (levelId) => db.lessons.filter((l) => l.levelId === levelId).sort((a, b) => a.order - b.order);
  const doneSet = (userId) => new Set(db.progress[userId] || []);
  const pct = (userId, levelId) => {
    const ls = levelId ? lessonsOf(levelId) : db.lessons;
    if (!ls.length) return 0;
    const d = doneSet(userId);
    return Math.round((ls.filter((l) => d.has(l.id)).length / ls.length) * 100);
  };
  const doneCount = (userId) => {
    const d = doneSet(userId);
    return db.lessons.filter((l) => d.has(l.id)).length;
  };
  /** Level aktif = level pertama yang belum selesai 100%. */
  const currentLevel = (userId) => {
    const lv = db.levels.find((l) => pct(userId, l.id) < 100);
    return lv ? lv.id : db.levels[db.levels.length - 1].id;
  };
  const nextLesson = (userId) => {
    const d = doneSet(userId);
    return db.levels.flatMap((l) => lessonsOf(l.id)).find((l) => !d.has(l.id)) || null;
  };
  const toggleLesson = (userId, lessonId) => {
    const set = doneSet(userId);
    set.has(lessonId) ? set.delete(lessonId) : set.add(lessonId);
    db.progress[userId] = [...set];
    save();
    return set.has(lessonId);
  };
  const upcoming = () => db.sessions.filter((s) => s.date >= iso(0)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const studentsOf = (trainerId) => usersBy('member').filter((m) => m.trainerId === trainerId);
  const feedbackFor = (memberId) => db.feedback.filter((f) => f.memberId === memberId).sort((a, b) => b.date.localeCompare(a.date));

  /* ---------- Ujian & sertifikat ---------- */
  const levelComplete = (userId, levelId) => pct(userId, levelId) === 100;
  const resultsOf = (userId) => db.results.filter((r) => r.userId === userId);
  /** Sertifikat yang dimiliki: hasil lulus pertama per level. */
  const certsOf = (userId) =>
    db.levels.map((l) => resultsOf(userId).filter((r) => r.levelId === l.id && r.passed).sort((a, b) => a.date.localeCompare(b.date))[0]).filter(Boolean);
  const bestScore = (userId, levelId) => {
    const s = resultsOf(userId).filter((r) => r.levelId === levelId).map((r) => r.score);
    return s.length ? Math.max(...s) : null;
  };
  /** answers: { [questionId]: indeksPilihan }. Mengembalikan hasil yang tersimpan. */
  const submitExam = (userId, levelId, answers) => {
    const ex = db.exams[levelId];
    const total = ex.questions.length;
    const right = ex.questions.filter((q) => Number(answers[q.id]) === q.answer).length;
    const score = total ? Math.round((right / total) * 100) : 0;
    const passed = score >= ex.pass;
    const hasCert = certsOf(userId).some((c) => c.levelId === levelId);
    const n = db.results.length + 1;
    const res = {
      id: uid('r'), userId, levelId, score, passed, date: iso(0),
      certNo: passed && !hasCert ? `AB-${levelId}-${String(n).padStart(4, '0')}` : null,
    };
    db.results.push(res);
    save();
    const lvName = (db.levels.find((l) => l.id === levelId) || {}).name;
    notify(userId, passed ? `Selamat! Anda lulus ujian Level ${levelId} (${lvName}) dengan nilai ${score}.` : `Nilai ujian Level ${levelId} Anda ${score}. Belum lulus, silakan coba lagi.`);
    const m = user(userId);
    if (passed && m && m.trainerId) notify(m.trainerId, `${m.name} lulus ujian Level ${levelId} dengan nilai ${score}.`);
    return res;
  };

  /* ---------- Notifikasi, log, akses ---------- */
  const notify = (userId, text) => { db.notifications.push({ id: uid('n'), userId, text, date: new Date().toISOString(), read: false }); save(); };
  const notifyRole = (role, text) => usersBy(role).forEach((u) => notify(u.id, text));
  const notifsOf = (userId) => db.notifications.filter((n) => n.userId === userId).sort((a, b) => b.date.localeCompare(a.date));
  const log = (actorId, text) => { db.logs.push({ id: uid('l'), actorId, text, date: new Date().toISOString() }); save(); };
  const can = (role, key) => role === 'admin' || (db.permissions[role] || {})[key] !== false;

  /* ---------- Pembayaran & omset ---------- */
  const extend = (u, months) => {
    const base = u.expires && u.expires > iso(0) ? u.expires : iso(0);
    u.expires = addIso(base, 30 * months);
    u.status = 'aktif';
  };
  /** Catat pembayaran. Status "lunas" langsung memperpanjang masa aktif member. */
  const addPayment = ({ userId, months = 1, method = 'Transfer Bank', status = 'lunas', amount }) => {
    const u = user(userId);
    const pay = { id: uid('p'), userId, amount: amount ?? db.settings.price * months, months, date: iso(0), method, status };
    db.payments.push(pay);
    if (status === 'lunas' && u) extend(u, months);
    save();
    return pay;
  };
  const settlePayment = (id, status) => {
    const p = db.payments.find((x) => x.id === id);
    if (!p || p.status === status) return p;
    const wasPaid = p.status === 'lunas';
    p.status = status;
    if (status === 'lunas' && !wasPaid) { const u = user(p.userId); if (u) extend(u, p.months || 1); }
    save();
    return p;
  };
  const paidIn = (from, to) => db.payments.filter((p) => p.status === 'lunas' && p.date >= from && p.date <= to).reduce((a, p) => a + p.amount, 0);
  const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  /** Omset n bulan terakhir (termasuk bulan ini), urut lama → baru. */
  const monthlyRevenue = (n = 6) => {
    const now = parseIso(iso(0)), out = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const total = db.payments.filter((p) => p.status === 'lunas' && p.date.startsWith(key)).reduce((a, p) => a + p.amount, 0);
      out.push({ key, label: MONTHS_ID[d.getMonth()], total });
    }
    return out;
  };
  /** Alokasi dana dari seluruh pembayaran lunas: dialokasikan, sudah dicairkan, dan saldo yang dijaga. */
  const allocation = () => {
    const total = db.payments.filter((p) => p.status === 'lunas').reduce((a, p) => a + p.amount, 0);
    const buckets = db.settings.alloc.map((b) => {
      const allocated = Math.floor(total * b.pct / 100);
      const disbursed = db.disbursements.filter((d) => d.bucket === b.id).reduce((a, d) => a + d.amount, 0);
      return { ...b, allocated, disbursed, balance: allocated - disbursed };
    });
    return { total, buckets };
  };
  /** Pencairan dari pos: ditolak jika melebihi saldo pos (penjagaan dana). */
  const addDisbursement = ({ bucket, amount, note, byId }) => {
    const b = allocation().buckets.find((x) => x.id === bucket);
    if (!b) return { error: 'Pos dana tidak ditemukan.' };
    if (!(amount > 0)) return { error: 'Jumlah harus lebih dari 0.' };
    if (amount > b.balance) return { error: `Saldo pos "${b.name}" hanya ${b.balance.toLocaleString('id-ID')}. Pencairan ditolak.` };
    const d = { id: uid('d'), bucket, amount, note: note || '', date: iso(0), byId };
    db.disbursements.push(d); save();
    return { disbursement: d };
  };
  const setAlloc = (list) => {
    const sum = list.reduce((a, b) => a + b.pct, 0);
    if (sum !== 100) return { error: `Total persentase harus 100% (sekarang ${sum}%).` };
    db.settings.alloc.forEach((b) => { const n = list.find((x) => x.id === b.id); if (n) b.pct = n.pct; });
    save();
    return { ok: true };
  };
  const paymentsOf = (userId) => db.payments.filter((p) => p.userId === userId).sort((a, b) => b.date.localeCompare(a.date));

  /* ---------- Autentikasi ---------- */
  const me = () => {
    const id = localStorage.getItem(SESSION_KEY);
    return id ? user(id) || null : null;
  };
  const login = (email, password) => {
    const u = db.users.find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!u || u.password !== password) return { error: 'Email atau kata sandi salah.' };
    if (u.status === 'nonaktif' && u.role !== 'member') return { error: 'Akun ini dinonaktifkan. Hubungi admin.' };
    localStorage.setItem(SESSION_KEY, u.id);
    return { user: u };
  };
  const register = ({ name, email, password, weight, phone }) => {
    if (db.users.some((x) => x.email.toLowerCase() === email.trim().toLowerCase())) return { error: 'Email sudah terdaftar. Silakan masuk.' };
    const trainers = usersBy('pelatih');
    const loadOf = (t) => studentsOf(t.id).length;
    const trainer = [...trainers].filter((t) => t.status === 'aktif').sort((a, b) => loadOf(a) - loadOf(b))[0];
    const u = {
      id: uid('u'), role: 'member', name: name.trim(), email: email.trim(), password,
      status: 'aktif', joined: iso(0), phone: phone || '', weight: weight ? Number(weight) : null,
      trainerId: trainer ? trainer.id : null, expires: addIso(iso(0), db.settings.trialDays || 7),
    };
    db.users.push(u);
    save();
    notifyRole('admin', `Member baru mendaftar: ${u.name}.`);
    if (trainer) notify(trainer.id, `Siswa baru ditugaskan kepada Anda: ${u.name}.`);
    notify(u.id, `Selamat datang! Masa percobaan ${db.settings.trialDays || 7} hari aktif sampai sekarang. Perpanjang kapan saja di menu Pembayaran.`);
    localStorage.setItem(SESSION_KEY, u.id);
    return { user: u };
  };
  const logout = () => { localStorage.removeItem(SESSION_KEY); location.href = 'index.html'; };
  /** Dipanggil di halaman dashboard: kembalikan user atau alihkan ke halaman masuk. */
  const guard = (role) => {
    const u = me();
    if (!u || u.role !== role) {
      location.replace(u ? HOME[u.role] : 'masuk.html');
      return null;
    }
    return u;
  };

  return {
    get db() { return db; }, save, reset, uid, iso, HOME, ROLE_LABEL,
    user, usersBy, lessonsOf, doneSet, pct, doneCount, currentLevel, nextLesson, toggleLesson,
    upcoming, studentsOf, feedbackFor, levelComplete, resultsOf, certsOf, bestScore, submitExam, me, login, register, logout, guard,
    notify, notifyRole, notifsOf, log, can, addPayment, settlePayment, paidIn, monthlyRevenue, allocation, addDisbursement, setAlloc, paymentsOf, extend, addIso, daysBetween, PERM_LABELS, MONTHS_ID,
  };
})();
