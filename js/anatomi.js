/* Anatomi Kuda 3D — dunia koboi, kendali orang ketiga ala GTA.
   Seluruh model dibangun dari bentuk dasar (low-poly), tanpa file model eksternal. */
const Anatomi = (() => {
  const THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  let loading = null, current = null;
  const loadThree = () => {
    if (window.THREE) return Promise.resolve();
    if (!loading) loading = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = THREE_URL; s.onload = res; s.onerror = () => rej(new Error('three.js gagal dimuat'));
      document.head.appendChild(s);
    });
    return loading;
  };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Materi: bagian tubuh ---------- */
  const TYPE = { organ: ['Organ', '#3aa0ff'], weak: ['Kelemahan / bahaya', '#ff5252'], safe: ['Titik aman', '#3ddc84'], gear: ['Perlengkapan', '#e0b341'] };
  const PARTS = [
    { id: 'mata', type: 'organ', name: 'Mata', fn: 'Mata kuda berada di sisi kepala sehingga sudut pandangnya sangat lebar (±350°). Mata kuda termasuk yang terbesar di antara hewan darat.', weak: 'Ada dua titik buta: tepat di depan hidung dan tepat di belakang tubuh. Benda atau orang yang muncul mendadak dari area itu mudah membuat kuda kaget.', tip: 'Dekati dari sisi bahu sambil bersuara pelan supaya kuda melihat dan mendengar Anda lebih dulu.' },
    { id: 'telinga', type: 'organ', name: 'Telinga', fn: 'Dapat diputar hampir 180° secara terpisah. Posisi telinga adalah "bahasa" kuda: tegak ke depan berarti tertarik, rileks berarti tenang.', weak: 'Telinga menempel ke belakang berarti marah atau terancam. Kuda bisa menggigit atau menendang tak lama setelahnya.', tip: 'Biasakan membaca telinga sebelum mendekat atau menyentuh kuda.' },
    { id: 'mulut', type: 'organ', name: 'Hidung, mulut & gigi', fn: 'Kuda bernapas hanya lewat hidung (tidak bisa lewat mulut). Gigi tumbuh terus sepanjang hidup dan dipakai untuk memperkirakan umur. Celah antara gigi depan dan geraham (bars) adalah tempat bit.', weak: 'Gigi tajam dapat melukai mulut dan membuat kuda sulit makan. Bibir dan hidung sangat sensitif terhadap tarikan kasar.', tip: 'Gunakan tangan lembut pada tali dan bit. Periksa gigi ke dokter hewan minimal setahun sekali.' },
    { id: 'leher', type: 'organ', name: 'Leher & vena jugularis', fn: 'Leher menyeimbangkan tubuh saat berlari. Di alur jugular sepanjang leher bagian bawah terdapat vena jugularis yang dipakai dokter hewan untuk suntikan dan ambil darah.', weak: 'Leher yang ditarik paksa dapat membuat kuda tegang dan sakit pada otot serta sendi tengkuk.', tip: 'Leher adalah area yang disukai kuda untuk dielus atau digaruk pelan.' },
    { id: 'gumba', type: 'safe', name: 'Gumba (withers)', fn: 'Titik tertinggi punggung, tempat tinggi kuda diukur. Tonjolan tulang di sini menjadi tumpuan pelana.', weak: 'Pelana yang menekan gumba dapat menimbulkan luka dan membuat kuda enggan bekerja.', tip: 'Kuda senang digaruk di gumba (seperti saling merawat dengan kuda lain). Cara bagus untuk membangun kepercayaan.' },
    { id: 'bahu', type: 'safe', name: 'Bahu', fn: 'Otot besar penggerak kaki depan. Dari sisi bahu, kuda dapat melihat Anda dengan jelas.', weak: 'Hampir tidak ada risiko jika kuda dalam kondisi tenang.', tip: 'Titik paling aman untuk mendekat dan pertama kali menyentuh kuda: dari sisi kiri bahu, tangan menyentuh bahu, bukan wajah atau pantat.' },
    { id: 'punggung', type: 'weak', name: 'Punggung & pinggang', fn: 'Menopang pelana dan penunggang. Di bawah area pinggang terdapat ginjal.', weak: 'Punggung kuda relatif lemah menopang beban. Duduk terlalu ke belakang (di atas pinggang) atau beban tidak seimbang bisa menyebabkan nyeri dan cedera tulang belakang.', tip: 'Gunakan pelana yang pas, duduk seimbang di tengah, dan hindari membebani bagian pinggang.' },
    { id: 'jantung', type: 'organ', name: 'Jantung', fn: 'Berukuran sekitar 3,5–4,5 kg. Saat istirahat berdenyut kira-kira 28–44 kali per menit, dan bisa melonjak di atas 200 saat berpacu.', weak: 'Kuda yang dipaksa kerja berat tanpa pemanasan atau dalam cuaca panas berisiko kelelahan jantung dan dehidrasi.', tip: 'Pada endurance, periksa denyut nadi (vet gate) dan beri waktu pulih sebelum melanjutkan.', internal: true },
    { id: 'paru', type: 'organ', name: 'Paru-paru', fn: 'Kapasitas besar untuk menyuplai oksigen ke otot. Pernapasan kuda berpadu dengan langkahnya saat berlari.', weak: 'Debu kandang dan jerami berjamur memicu gangguan napas (mis. heaves). Kuda yang batuk berulang perlu diperiksa.', tip: 'Jaga ventilasi kandang dan pilih jerami yang bersih.', internal: true },
    { id: 'lambung', type: 'weak', name: 'Lambung & usus (risiko kolik)', fn: 'Lambung kuda kecil (sekitar 8–15 liter) sedangkan usus besar dan sekum sangat panjang untuk mencerna serat. Kuda lebih sehat makan sedikit tapi sering.', weak: 'Kuda tidak bisa muntah, sehingga gangguan pencernaan mudah berubah menjadi kolik, salah satu penyebab kematian utama pada kuda.', tip: 'Beri pakan teratur, air bersih selalu tersedia, ubah pakan secara bertahap. Kuda gelisah, menggaruk tanah, atau melihat ke perutnya: segera hubungi dokter hewan.', internal: true },
    { id: 'ginjal', type: 'organ', name: 'Ginjal', fn: 'Menyaring darah dan menjaga keseimbangan cairan serta mineral. Letaknya di bawah tulang belakang bagian pinggang.', weak: 'Tertekan saat pelana atau beban terlalu ke belakang; dehidrasi berat membebani ginjal.', tip: 'Pastikan kuda cukup minum, terutama setelah latihan panjang.', internal: true },
    { id: 'kaki', type: 'weak', name: 'Kaki depan & tendon', fn: 'Di bawah lutut kuda tidak ada otot, hanya tendon, ligamen, dan tulang yang dibungkus kulit. Struktur ini hemat tenaga untuk berlari jauh.', weak: 'Tendon fleksor mudah robek atau meradang (bowed tendon), terutama bila kuda dipacu di tanah keras atau licin.', tip: 'Pemanasan dan pendinginan yang cukup, perhatikan bengkak atau panas di kaki, dan pakai pelindung kaki bila perlu.' },
    { id: 'hock', type: 'weak', name: 'Hock (sendi tumit belakang)', fn: 'Sendi besar kaki belakang yang menyalurkan tenaga dorong saat berlari, melompat, dan berhenti mendadak.', weak: 'Rentan radang sendi (arthritis / spavin) akibat beban berulang.', tip: 'Kuda yang pincang ringan di kaki belakang sebaiknya diistirahatkan dan diperiksa.' },
    { id: 'kuku', type: 'weak', name: 'Kuku & tapak (frog)', fn: 'Kuku kuda terus tumbuh. Bagian lunak berbentuk V di tapak (frog) meredam benturan dan membantu aliran darah.', weak: 'Laminitis (radang lamina) sangat menyakitkan, dipicu pakan terlalu kaya gula atau pati. Kuku yang tidak dirawat membuat kuda pincang.', tip: 'Bersihkan kuku sebelum dan sesudah latihan, dan panggil farrier tiap 6–8 minggu.' },
    { id: 'tendangan', type: 'weak', name: 'Zona belakang (tendangan)', fn: 'Otot pantat dan paha belakang adalah yang terkuat di tubuh kuda. Tendangan bisa menjangkau sekitar 1,5–2 meter ke belakang.', weak: 'Kuda tidak bisa melihat tepat di belakangnya. Jika merasa terancam, refleksnya menendang. Tendangan kuda dewasa dapat mematahkan tulang bahkan fatal.', tip: 'Jangan pernah muncul mendadak dari belakang. Beri tahu dengan suara dan sentuhan di punggung saat berjalan melewatinya, atau lewati dengan jarak lebar.' },
    { id: 'ekor', type: 'organ', name: 'Ekor', fn: 'Pengusir lalat dan penyeimbang. Posisinya juga menunjukkan suasana hati kuda.', weak: 'Ekor naik dan kaku atau mengibas keras berarti kuda tegang, terganggu, atau siap bereaksi.', tip: 'Jangan berdiri tepat di belakang kuda saat ekornya terangkat atau mengibas cepat.' },
    { id: 'pelana', type: 'gear', tack: true, name: 'Pelana (saddle)', fn: 'Menyebar beban penunggang di sepanjang otot punggung agar tidak menekan tulang belakang. Terdiri dari pommel (depan), seat (dudukan), dan cantle (belakang).', weak: 'Pelana yang tidak pas menekan gumba atau punggung, menimbulkan luka, nyeri, dan kuda mulai menolak atau menghentakkan punggung.', tip: 'Pastikan ada celah dua jari di atas gumba, pasang di atas saddle pad, dan minta ahli pelana mengecek kecocokannya minimal setahun sekali.' },
    { id: 'kekang', type: 'gear', tack: true, name: 'Tali kekang (bridle) & bit', fn: 'Headstall, noseband, dan bit dipasang di kepala sebagai alat komunikasi. Rein (tali kendali) menghubungkan tangan penunggang ke mulut kuda.', weak: 'Mulut dan hidung sangat sensitif. Tarikan kasar atau bit yang tidak sesuai menimbulkan luka, kuda menggelengkan kepala, dan mulai melawan.', tip: 'Gunakan tangan yang lembut dan lepas tekanan begitu kuda merespons. Pastikan noseband muat dua jari dan tidak terlalu ketat.' },
    { id: 'sanggurdi', type: 'gear', tack: true, name: 'Sanggurdi (stirrup)', fn: 'Pijakan kaki penunggang, tergantung pada tali kulit (stirrup leather). Membantu naik, menjaga keseimbangan, dan menyerap guncangan.', weak: 'Kaki yang masuk terlalu dalam bisa tersangkut saat jatuh dan terseret kuda (salah satu cedera paling berbahaya).', tip: 'Pakai sanggurdi dengan bentuk yang aman, hanya ujung telapak kaki di atas pijakan, dan tumit selalu lebih rendah dari jari kaki.' },
    { id: 'girth', type: 'gear', tack: true, name: 'Girth (sabuk perut)', fn: 'Sabuk yang melingkari perut kuda di belakang kaki depan untuk menahan pelana tetap di tempat.', weak: 'Terlalu longgar membuat pelana bergeser saat naik atau berlari; terlalu kencang dan tiba-tiba membuat kuda nyeri dan "menggembungkan perut" menolak dipasang.', tip: 'Kencangkan bertahap, cek lagi setelah berjalan beberapa menit, dan pastikan kulit di bawahnya tidak terjepit.' },
    { id: 'pembungkus', type: 'gear', tack: true, name: 'Pembungkus kaki (leg wrap / boots)', fn: 'Pelindung tendon dan sendi kaki kuda dari benturan, goresan, dan tekanan saat latihan dan trekking.', weak: 'Dipasang terlalu kencang menekan tendon dan memicu radang; dibiarkan basah dan kotor menyebabkan luka kulit.', tip: 'Gulung dari bawah ke atas dengan tekanan merata, lepas setelah latihan, dan bersihkan sebelum dipakai lagi.' },
    { id: 'helm', type: 'gear', name: 'Helm berkuda', fn: 'Melindungi kepala dari benturan saat jatuh. Helm berkuda yang bagus punya standar keselamatan (mis. SNELL, VG1, ASTM).', weak: 'Cedera kepala adalah penyebab utama cedera berat pada penunggang. Helm yang sudah pernah terbentur harus diganti walau tampak utuh.', tip: 'Wajib dipakai saat naik, menuntun kuda muda, dan berlatih. Pasang strap dengan pas dan jangan memakai topi biasa sebagai pengganti.' },
    { id: 'sepatu', type: 'gear', name: 'Sepatu berkuda (riding boots)', fn: 'Bersol rata dengan tumit kecil (heel) agar kaki tidak meluncur lewat sanggurdi. Bagian betis menjaga kaki dari gesekan tali pelana.', weak: 'Sepatu bersol tebal bergerigi, bertali panjang, atau tanpa tumit bisa tersangkut di sanggurdi saat jatuh.', tip: 'Pilih boots atau sepatu jodhpur kulit yang menutup mata kaki, bertumit 1–2 cm, dan cocok untuk jalan serta naik.' },
    { id: 'sarung', type: 'gear', name: 'Sarung tangan', fn: 'Menjaga genggaman tali kendali tetap kuat dan melindungi kulit tangan dari lecet dan tali yang meluncur.', weak: 'Tangan basah atau berkeringat mudah licin; tanpa sarung tangan kulit mudah lecet saat kuda menarik.', tip: 'Pilih bahan yang tipis agar tetap peka merasakan gerak mulut kuda.' },
    { id: 'rompi', type: 'gear', name: 'Rompi pelindung (body protector)', fn: 'Menyerap benturan pada dada, tulang rusuk, dan tulang belakang. Wajib dipakai pada berkuda lintas alam dan lompat.', weak: 'Tidak melindungi dari semua cedera dan harus pas di badan; rompi longgar atau kedaluwarsa kurang efektif.', tip: 'Cek tanggal pakai dari pabrik dan ganti setelah benturan keras. Cocok dipakai bersama helm.' },
  ];

  /* ---------- Render halaman ---------- */
  const render = async (root, ctx, user) => {
    if (current) current.stop();
    const key = `ab_anat_${user.id}`;
    const learned = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
    root.innerHTML = `
      <div class="page-head"><div><h1>Anatomi kuda</h1><p>Jelajahi peternakan seperti game: berjalan di dekat kuda, pelajari tiap bagian tubuh dan perlengkapannya (pelana, kekang, helm, sepatu), dan hati-hati dengan bagian belakangnya.</p></div></div>
      <div class="an" id="an"><div class="an-loading">Memuat dunia 3D…</div></div>`;
    const box = root.querySelector('#an');
    try { await loadThree(); } catch (e) { box.innerHTML = '<div class="an-loading">Gagal memuat pustaka 3D. Periksa koneksi internet lalu muat ulang halaman.</div>'; return; }
    if (!document.body.contains(box)) return;
    try {
      current = start(box, learned, (set) => localStorage.setItem(key, JSON.stringify([...set])));
    } catch (e) {
      console.error(e); box.innerHTML = '<div class="an-loading">Perangkat atau browser ini tidak mendukung WebGL.</div>';
    }
  };

  /* ---------- Mesin 3D ---------- */
  const start = (box, learned, persist) => {
    const T = window.THREE;
    box.innerHTML = `
      <canvas class="an-canvas" tabindex="0" aria-label="Adegan 3D anatomi kuda"></canvas>
      <div class="an-top-left">
        <div class="an-legend"><b>Titik pelajaran</b>${Object.values(TYPE).map(([l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>
        <div class="an-progress"><span id="an-prog"></span><div class="bar"><i id="an-bar"></i></div></div>
      </div>
      <div class="an-top-right">
        <button class="an-btn" id="an-xray" aria-pressed="false">Sinar-X: mati</button>
        <button class="an-btn" id="an-tack" aria-pressed="true">Perlengkapan kuda: nyala</button>
        <button class="an-btn" id="an-reset">Reset posisi</button>
        <button class="an-btn" id="an-full">Layar penuh</button>
      </div>
      <div class="an-help"><b>W A S D</b> / panah: jalan · <b>Shift</b>: lari · <b>Seret mouse</b>: putar kamera · <b>Scroll</b>: zoom · arahkan kursor ke titik bercahaya</div>
      <div class="an-toast" id="an-toast" role="status" aria-live="polite"></div>
      <div class="an-flash" id="an-flash"></div>
      <aside class="an-card" id="an-card" hidden></aside>`;
    const $ = (s) => box.querySelector(s);
    const canvas = $('.an-canvas');
    const renderer = new T.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(55, 1, 0.1, 200);

    /* Langit senja & kabut */
    const sky = document.createElement('canvas'); sky.width = 16; sky.height = 256;
    const sg = sky.getContext('2d'), grad = sg.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#2a2146'); grad.addColorStop(.45, '#b9573b'); grad.addColorStop(.75, '#f2a35e'); grad.addColorStop(1, '#f9d08a');
    sg.fillStyle = grad; sg.fillRect(0, 0, 16, 256);
    scene.background = new T.CanvasTexture(sky);
    scene.fog = new T.Fog(0xe8a566, 22, 75);
    scene.add(new T.HemisphereLight(0xffd9a8, 0x7a4b2a, .75));
    const sun = new T.DirectionalLight(0xffd199, 1.15); sun.position.set(-14, 16, 10); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
    scene.add(sun);

    const mat = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .92, metalness: 0, flatShading: true }, o));
    const add = (parent, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };

    /* ---- Dunia: tanah, pagar, kaktus, mesa, papan nama ---- */
    const ground = new T.Mesh(new T.CircleGeometry(90, 48), mat(0xc9a36a)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const arena = new T.Mesh(new T.CircleGeometry(10, 48), mat(0xb98d56)); arena.rotation.x = -Math.PI / 2; arena.position.y = .01; arena.receiveShadow = true; scene.add(arena);
    const wood = mat(0x6b4426), rnd = (a, b) => a + Math.random() * (b - a);
    const FENCE_R = 10;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2; if (Math.abs(((a + Math.PI * 2) % (Math.PI * 2)) - Math.PI * 1.5) < .13) continue;
      add(scene, new T.BoxGeometry(.18, 1.25, .18), wood, Math.cos(a) * FENCE_R, .62, Math.sin(a) * FENCE_R);
    }
    [.55, 1.0].forEach((h) => { const r = new T.Mesh(new T.TorusGeometry(FENCE_R, .05, 6, 72), wood); r.rotation.x = Math.PI / 2; r.position.y = h; r.castShadow = true; scene.add(r); });
    const cactusMat = mat(0x4b7a3a);
    const cactus = (x, z, s = 1) => { const g = new T.Group(); add(g, new T.CylinderGeometry(.28, .32, 2.4, 8), cactusMat, 0, 1.2, 0);
      add(g, new T.CylinderGeometry(.16, .18, .9, 8), cactusMat, .5, 1.5, 0); add(g, new T.CylinderGeometry(.16, .16, .55, 8), cactusMat, .35, 1.1, 0).rotation.z = Math.PI / 2;
      add(g, new T.CylinderGeometry(.14, .16, .7, 8), cactusMat, -.45, 1.3, 0); g.scale.setScalar(s); g.position.set(x, 0, z); g.rotation.y = rnd(0, 6); scene.add(g); };
    for (let i = 0; i < 14; i++) { const a = rnd(0, 6.28), r = rnd(14, 38); cactus(Math.cos(a) * r, Math.sin(a) * r, rnd(.8, 1.5)); }
    const rockMat = mat(0x9a6e47);
    for (let i = 0; i < 40; i++) { const a = rnd(0, 6.28), r = rnd(11, 55); const m = add(scene, new T.DodecahedronGeometry(rnd(.2, 1.1), 0), rockMat, Math.cos(a) * r, .2, Math.sin(a) * r); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); m.scale.y = .7; }
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + .3, r = 70; const h = rnd(8, 20); const m = add(scene, new T.CylinderGeometry(rnd(5, 9), rnd(8, 12), h, 7), mat(0x9b5a37), Math.cos(a) * r, h / 2, Math.sin(a) * r); m.castShadow = false; }
    // papan nama
    const sc = document.createElement('canvas'); sc.width = 512; sc.height = 160; const sx = sc.getContext('2d');
    sx.fillStyle = '#5a3a1e'; sx.fillRect(0, 0, 512, 160); sx.strokeStyle = '#d4af5a'; sx.lineWidth = 8; sx.strokeRect(8, 8, 496, 144);
    sx.fillStyle = '#f0d99a'; sx.font = 'bold 54px Georgia, serif'; sx.textAlign = 'center'; sx.fillText('AL-HUUR RANCH', 256, 78); sx.font = '28px Georgia, serif'; sx.fillText('Kabupaten Bandung', 256, 122);
    const sign = add(scene, new T.BoxGeometry(3.2, 1, .12), [wood, wood, wood, wood, new T.MeshStandardMaterial({ map: new T.CanvasTexture(sc), roughness: .9 }), wood], -7, 2.3, 8.6); sign.rotation.y = Math.PI * .85;
    [-.1, .1].forEach(() => 0); add(scene, new T.BoxGeometry(.2, 2.4, .2), wood, -8.5, 1.2, 8.4); add(scene, new T.BoxGeometry(.2, 2.4, .2), wood, -5.6, 1.2, 9.1);
    // palung air
    add(scene, new T.BoxGeometry(2, .5, .6), wood, -5, .25, 3.4);

    /* ---- Kuda ---- */
    const horse = new T.Group(); scene.add(horse);
    const coat = 0x7b4a27, dark = 0x2a190d, hair = 0x1b110a;
    const skins = []; const S = (c) => { const m = mat(c); skins.push(m); return m; };
    const coatM = S(coat), darkM = S(dark), hairM = S(hair);
    const ell = (p, sx, sy, sz, x, y, z, m = coatM) => { const o = add(p, new T.SphereGeometry(1, 16, 12), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
    ell(horse, .46, .54, .62, 0, 1.3, .55); ell(horse, .44, .52, .72, 0, 1.28, 0); ell(horse, .47, .55, .64, 0, 1.32, -.6); ell(horse, .2, .22, .45, 0, 1.78, .7);
    const neck = new T.Group(); neck.rotation.order = 'YXZ'; neck.position.set(0, 1.55, .95); neck.rotation.x = .75; horse.add(neck);
    add(neck, new T.CylinderGeometry(.14, .25, .95, 10), coatM, 0, .475, 0);
    for (let i = 0; i < 7; i++) add(neck, new T.BoxGeometry(.05, .16, .09), hairM, 0, .1 + i * .12, -.22).rotation.x = -.3;
    const head = new T.Group(); head.position.set(0, .95, 0); head.rotation.x = .95; neck.add(head);
    ell(head, .17, .3, .18, 0, .1, 0); add(head, new T.CylinderGeometry(.085, .125, .5, 10), coatM, 0, .55, 0); ell(head, .1, .08, .1, 0, .82, 0, darkM);
    [-1, 1].forEach((s) => ell(head, .035, .035, .035, s * .16, .15, -.05, new T.MeshStandardMaterial({ color: 0x050505, roughness: .3 })));
    const ears = [-1, 1].map((s) => { const g = new T.Group(); g.position.set(s * .09, -.03, -.16); head.add(g); const c = add(g, new T.ConeGeometry(.05, .2, 6), coatM, 0, 0, -.1); c.rotation.x = -Math.PI / 2; return g; });
    const mkLeg = (x, z, hind) => {
      const g = new T.Group(); g.position.set(x, 1.12, z); horse.add(g);
      add(g, new T.CylinderGeometry(hind ? .13 : .11, .08, .52, 8), coatM, 0, -.26, 0);
      const knee = new T.Group(); knee.position.y = -.52; g.add(knee);
      add(knee, new T.CylinderGeometry(.062, .055, .5, 8), coatM, 0, -.25, 0); add(knee, new T.CylinderGeometry(.075, .09, .1, 8), darkM, 0, -.55, 0);
      return { g, knee };
    };
    const legs = { fl: mkLeg(-.3, .6, false), fr: mkLeg(.3, .6, false), hl: mkLeg(-.3, -.7, true), hr: mkLeg(.3, -.7, true) };
    const tail = new T.Group(); tail.position.set(0, 1.58, -1.2); horse.add(tail);
    add(tail, new T.CylinderGeometry(.04, .08, .6, 7), hairM, 0, -.3, 0);
    const tail2 = new T.Group(); tail2.position.y = -.6; tail.add(tail2); add(tail2, new T.CylinderGeometry(.07, .03, .55, 7), hairM, 0, -.27, 0);

    /* perlengkapan di kuda */
    const tack = new T.Group(); horse.add(tack);
    const leather = mat(0x5a3418), leather2 = mat(0x8a5a2b), iron = mat(0xb9b9b9, { metalness: .6, roughness: .4 }), padM = mat(0xb3262e), wrapM = mat(0x1f3a63);
    add(tack, new T.BoxGeometry(.6, .05, .8), padM, 0, 1.83, -.12);
    add(tack, new T.BoxGeometry(.46, .1, .62), leather2, 0, 1.9, -.1); add(tack, new T.BoxGeometry(.4, .17, .1), leather2, 0, 1.97, .24); add(tack, new T.BoxGeometry(.42, .14, .1), leather2, 0, 1.96, -.46);
    [-1, 1].forEach((sd) => {
      add(tack, new T.BoxGeometry(.05, .62, .14), leather, sd * .47, 1.5, .1); // girth sisi
      add(tack, new T.BoxGeometry(.03, .5, .06), leather, sd * .5, 1.66, -.08); // stirrup leather
      const st = new T.Mesh(new T.TorusGeometry(.09, .018, 6, 14), iron); st.position.set(sd * .5, 1.36, -.08); st.rotation.y = Math.PI / 2; st.castShadow = true; tack.add(st);
    });
    add(tack, new T.BoxGeometry(.95, .05, .14), leather, 0, 1.19, .1);
    [legs.fl, legs.fr, legs.hl, legs.hr].forEach((l) => add(l.knee, new T.CylinderGeometry(.085, .085, .27, 10), wrapM, 0, -.3, 0));
    const hnb = new T.Mesh(new T.TorusGeometry(.115, .014, 6, 18), leather); hnb.rotation.x = Math.PI / 2; hnb.position.set(0, .6, 0); head.add(hnb);
    const hnb2 = new T.Mesh(new T.TorusGeometry(.155, .014, 6, 18), leather); hnb2.rotation.x = Math.PI / 2; hnb2.position.set(0, .3, 0); head.add(hnb2);
    [-1, 1].forEach((sd) => { add(head, new T.BoxGeometry(.015, .42, .015), leather, sd * .15, .42, -.01); add(head, new T.BoxGeometry(.02, .02, .13), iron, sd * .11, .8, 0); });
    const rein = add(neck, new T.CylinderGeometry(.012, .012, .95, 5), leather, .17, .5, .17); rein.rotation.x = .12;

    /* rak perlengkapan penunggang */
    const rack = new T.Group(); rack.position.set(6.2, 0, -2.2); rack.rotation.y = -Math.PI / 2; scene.add(rack);
    [-1.2, 1.2].forEach((x) => add(rack, new T.BoxGeometry(.12, 1.9, .12), wood, x, .95, 0));
    add(rack, new T.BoxGeometry(2.5, .08, .14), wood, 0, 1.9, 0); add(rack, new T.BoxGeometry(2.5, .06, .55), wood, 0, .9, .15);
    const blk = mat(0x161616), orange = mat(0xe8731a), tan = mat(0x6b3b1a), glove = mat(0x8a5a2b);
    const helmet = new T.Mesh(new T.SphereGeometry(.2, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), blk); helmet.position.set(.8, .93, .15); helmet.castShadow = true; rack.add(helmet);
    add(rack, new T.CylinderGeometry(.22, .22, .02, 14), blk, .8, .93, .27).scale.set(1, 1, .6);
    [-.85, -.55].forEach((x) => { add(rack, new T.CylinderGeometry(.075, .085, .5, 10), tan, x, 1.18, .15); add(rack, new T.BoxGeometry(.14, .1, .32), tan, x, .98, .25); });
    [.1, .3].forEach((x) => add(rack, new T.BoxGeometry(.13, .04, .2), glove, x, .94, .15));
    add(rack, new T.BoxGeometry(.5, .62, .1), orange, 0, 1.52, .09);
    add(rack, new T.BoxGeometry(.5, .08, .02), blk, 0, 1.43, .15);

    /* organ dalam (terlihat saat Sinar-X) */
    const organs = new T.Group(); organs.visible = false; horse.add(organs);
    const om = (c) => new T.MeshStandardMaterial({ color: c, roughness: .6, flatShading: true });
    const oe = (sx, sy, sz, x, y, z, c) => { const o = new T.Mesh(new T.SphereGeometry(1, 14, 10), om(c)); o.scale.set(sx, sy, sz); o.position.set(x, y, z); organs.add(o); return o; };
    oe(.17, .27, .33, .2, 1.45, .45, 0xe39aa6); oe(.17, .27, .33, -.2, 1.45, .45, 0xe39aa6); // paru
    oe(.15, .2, .16, -.1, 1.2, .62, 0xc2252f); // jantung
    oe(.2, .2, .22, -.05, 1.15, .1, 0xd9a35c); oe(.3, .22, .5, .12, .95, -.3, 0x9a7a4e); oe(.25, .2, .4, -.15, .98, -.55, 0xb3925f); // lambung & usus
    oe(.07, .1, .13, .22, 1.58, -.2, 0x7a3b3b); oe(.07, .1, .13, -.22, 1.58, -.2, 0x7a3b3b); // ginjal
    const spine = new T.Mesh(new T.CylinderGeometry(.04, .04, 2.0, 6), om(0xe8e2d0)); spine.rotation.x = Math.PI / 2; spine.position.set(0, 1.7, 0); organs.add(spine);

    /* ---- Titik pelajaran (hotspot) ---- */
    const spots = [];
    const hs = (id, parent, x, y, z) => {
      const p = PARTS.find((q) => q.id === id), col = new T.Color(TYPE[p.type][1]);
      const m = new T.Mesh(new T.SphereGeometry(.1, 12, 10), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, depthTest: false }));
      m.position.set(x, y, z); m.renderOrder = 10; parent.add(m);
      const ring = new T.Mesh(new T.RingGeometry(.14, .18, 24), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .55, depthTest: false, side: T.DoubleSide })); ring.renderOrder = 10; m.add(ring);
      spots.push({ p, mesh: m, ring, internal: !!p.internal, tack: !!p.tack, s: 1 }); m.userData.spot = spots[spots.length - 1];
    };
    hs('mata', head, .2, .16, -.05); hs('telinga', head, .1, -.03, -.3); hs('mulut', head, 0, .78, -.1); hs('leher', neck, .2, .45, .08);
    hs('gumba', horse, 0, 1.98, .72); hs('bahu', horse, .5, 1.45, .75); hs('punggung', horse, 0, 1.88, -.55);
    hs('jantung', horse, -.1, 1.2, .62); hs('paru', horse, .2, 1.45, .42); hs('lambung', horse, 0, 1.0, -.2); hs('ginjal', horse, .22, 1.58, -.2);
    hs('kaki', legs.fr.knee, 0, -.25, .1); hs('hock', legs.hr.g, .1, -.55, -.1); hs('kuku', legs.fl.knee, 0, -.57, .1);
    hs('pelana', horse, .28, 1.98, -.15); hs('kekang', head, .16, .5, 0); hs('sanggurdi', horse, .55, 1.36, -.08); hs('girth', horse, .5, 1.32, .12); hs('pembungkus', legs.hl.knee, -.12, -.3, 0);
    hs('helm', rack, .8, 1.2, .15); hs('sepatu', rack, -.7, 1.55, .15); hs('sarung', rack, .2, 1.1, .15); hs('rompi', rack, 0, 1.95, .09);
    hs('tendangan', horse, .25, 1.45, -1.25); hs('ekor', tail2, 0, -.4, 0);
    const spotMeshes = spots.map((s) => s.mesh);

    /* ---- Koboi (pemain) ---- */
    const player = new T.Group(); scene.add(player);
    const jeans = mat(0x2f4a7a), vest = mat(0x6b3a1e), shirt = mat(0xe8dcc0), skin = mat(0xe0b08a), boot = mat(0x3a2415), hatM = mat(0xc79a5a), band = mat(0x3a2415), bandana = mat(0xb3262e);
    const pl = [-1, 1].map((s) => { const g = new T.Group(); g.position.set(s * .1, .95, 0); player.add(g); add(g, new T.CylinderGeometry(.075, .065, .8, 8), jeans, 0, -.4, 0); add(g, new T.BoxGeometry(.13, .2, .26), boot, 0, -.88, .05); return g; });
    add(player, new T.BoxGeometry(.4, .52, .23), shirt, 0, 1.22, 0); add(player, new T.BoxGeometry(.42, .5, .25), vest, 0, 1.22, 0).scale.set(1.0, .96, 1.02);
    const pa = [-1, 1].map((s) => { const g = new T.Group(); g.position.set(s * .27, 1.42, 0); player.add(g); add(g, new T.CylinderGeometry(.05, .045, .5, 8), shirt, 0, -.25, 0); add(g, new T.SphereGeometry(.05, 8, 6), skin, 0, -.54, 0); return g; });
    add(player, new T.CylinderGeometry(.085, .1, .09, 10), bandana, 0, 1.51, .01);
    add(player, new T.SphereGeometry(.115, 12, 10), skin, 0, 1.62, 0);
    add(player, new T.CylinderGeometry(.33, .33, .025, 20), hatM, 0, 1.72, .02); add(player, new T.CylinderGeometry(.14, .17, .17, 16), hatM, 0, 1.8, 0); add(player, new T.CylinderGeometry(.172, .172, .04, 16), band, 0, 1.74, 0);
    const p0 = { x: 2.6, z: 4.2 }; player.position.set(p0.x, 0, p0.z); player.rotation.y = Math.atan2(-p0.x, -p0.z);

    /* ---- Kendali & kamera ---- */
    const keys = {}; let yaw = Math.atan2(p0.x, p0.z) + .85, pitch = .32, dist = 6.2, drag = null, moved = false;
    const down = (e) => { if (/input|textarea|select/i.test(e.target.tagName)) return; keys[e.code] = true; if (/^(Arrow|Space)/.test(e.code) && inView()) e.preventDefault(); };
    const up = (e) => { keys[e.code] = false; };
    const inView = () => { const r = box.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    addEventListener('keydown', down); addEventListener('keyup', up);
    canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; moved = false; canvas.setPointerCapture(e.pointerId); canvas.focus(); });
    canvas.addEventListener('pointerup', (e) => { if (drag && !moved) { if (hover) pin(hover); } drag = null; try { canvas.releasePointerCapture(e.pointerId); } catch (_) {} });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect(); mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1; mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1; mouse.has = true; mouse.px = e.clientX - r.left; mouse.py = e.clientY - r.top;
      if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; yaw -= dx * .006; pitch = Math.max(.02, Math.min(1.2, pitch + dy * .005)); drag.x = e.clientX; drag.y = e.clientY; }
    });
    canvas.addEventListener('pointerleave', () => { mouse.has = false; });
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); dist = Math.max(2.4, Math.min(10, dist + e.deltaY * .004)); }, { passive: false });
    const mouse = { x: 0, y: 0, has: false, px: 0, py: 0 }, ray = new T.Raycaster();

    /* ---- Kartu info ---- */
    const card = $('#an-card'); let hover = null, pinned = null;
    const showCard = (s) => {
      const p = s.p, [lab, col] = TYPE[p.type];
      card.hidden = false; card.style.setProperty('--c', col);
      card.innerHTML = `<span class="an-tag" style="background:${col}">${lab}</span><h3>${esc(p.name)}</h3>
        <h4>Fungsi / organ</h4><p>${esc(p.fn)}</p><h4 class="red">Kelemahan</h4><p>${esc(p.weak)}</p><h4 class="green">Tips aman</h4><p>${esc(p.tip)}</p>
        <small>Informasi edukasi umum. Untuk kondisi kuda tertentu, konsultasikan dokter hewan.</small>`;
      if (!learned.has(p.id)) { learned.add(p.id); persist(learned); drawProgress(); }
    };
    const pin = (s) => { pinned = s; showCard(s); };
    const drawProgress = () => { $('#an-prog').textContent = `Dipelajari ${learned.size} dari ${PARTS.length} bagian`; $('#an-bar').style.width = `${(learned.size / PARTS.length) * 100}%`; };
    drawProgress();

    let toastT = 0; const say = (t, kind = '') => { const el = $('#an-toast'); el.textContent = t; el.className = `an-toast show ${kind}`; clearTimeout(toastT); toastT = setTimeout(() => { el.className = 'an-toast'; }, 3800); };
    say('Selamat datang di Al-Huur Ranch. Dekati kuda dari sisi bahunya, jangan dari belakang!');
    let xray = false, tackOn = true;
    $('#an-xray').onclick = (e) => {
      xray = !xray; organs.visible = xray; e.target.textContent = `Sinar-X: ${xray ? 'nyala' : 'mati'}`; e.target.setAttribute('aria-pressed', xray);
      skins.forEach((m) => { m.transparent = xray; m.opacity = xray ? .16 : 1; m.depthWrite = !xray; m.needsUpdate = true; });
      if (xray) say('Mode Sinar-X: organ dalam kuda terlihat. Arahkan kursor ke titik biru.');
    };
    $('#an-tack').onclick = (e) => { tackOn = !tackOn; tack.visible = tackOn; e.target.textContent = `Perlengkapan kuda: ${tackOn ? 'nyala' : 'mati'}`; e.target.setAttribute('aria-pressed', tackOn); };
    $('#an-reset').onclick = () => { player.position.set(p0.x, 0, p0.z); knock.x = knock.z = 0; yaw = Math.atan2(p0.x, p0.z) + .85; };
    $('#an-full').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen && box.requestFullscreen(); };

    /* ---- Perilaku kuda ---- */
    const knock = { x: 0, z: 0 }; let alert = 0, kickT = -1, cooldown = 0, hit = false, calmMsg = 0, t = 0;
    const horseAI = (dt) => {
      const px = player.position.x, pz = player.position.z, d = Math.hypot(px, pz);
      const rear = pz < -.7 && Math.abs(px) < 1.7 && d < 3.6;
      const front = pz > .9 && d < 7;
      cooldown = Math.max(0, cooldown - dt);
      if (kickT < 0) {
        alert = rear ? Math.min(1.4, alert + dt) : Math.max(0, alert - dt * .7);
        if (rear && alert > .35 && alert < .4) say('Kuda waspada: telinga ke belakang, ekor naik. Segera mundur!', 'warn');
        if (alert >= 1.1 && cooldown === 0 && d < 3.2) { kickT = 0; hit = false; alert = .5; }
      }
      // gerak pose
      const a = Math.min(1, alert / .8), ease = (v, to, k) => v + (to - v) * Math.min(1, k * dt);
      ears.forEach((e, i) => { e.rotation.x = ease(e.rotation.x, -1.05 * a + Math.sin(t * 3 + i) * .04 * (1 - a), 8); });
      tail.rotation.x = ease(tail.rotation.x, a > .1 ? 1.5 + a * .5 : .15 + Math.sin(t * 1.6) * .08, 4);
      tail.rotation.z = Math.sin(t * (1.4 + a * 5)) * (.12 + a * .2); tail2.rotation.z = Math.sin(t * 2 + 1) * .15;
      let yawT = 0;
      if (rear) yawT = Math.max(-.95, Math.min(.95, px * 1.2)); else if (front || Math.abs(px) < 6 && pz > -1) yawT = Math.max(-.7, Math.min(.7, Math.atan2(px, Math.max(pz, .5)) * .8));
      neck.rotation.y = ease(neck.rotation.y, yawT, 3);
      neck.rotation.x = ease(neck.rotation.x, .75 + (front && d < 3 ? -.12 : 0) + Math.sin(t * .8) * .02, 3);
      horse.position.y = Math.sin(t * 1.5) * .008; horse.rotation.x = ease(horse.rotation.x, 0, 6);
      legs.fl.g.rotation.x = Math.sin(t * .6) * .01;
      if (kickT >= 0) {
        kickT += dt; const k = kickT;
        const swing = Math.sin(Math.max(0, Math.min(1, (k - .12) / .5)) * Math.PI);
        legs.hl.g.rotation.x = legs.hr.g.rotation.x = 1.15 * swing; legs.hl.knee.rotation.x = legs.hr.knee.rotation.x = -.55 * swing;
        horse.rotation.x = .1 * Math.sin(Math.min(1, k / .6) * Math.PI); horse.position.y += swing * .06;
        if (!hit && k > .3) {
          hit = true;
          const dd = Math.hypot(px - 0, pz + 1.6);
          if (pz < -.6 && Math.abs(px) < 1.5 && dd < 2.7) {
            knock.x = px * 2.2; knock.z = -9; $('#an-flash').className = 'an-flash on'; setTimeout(() => { $('#an-flash').className = 'an-flash'; }, 500);
            say('Ditendang! Kuda tidak bisa melihat tepat di belakangnya, jadi ia bereaksi refleks. Jangan mendekat dari belakang.', 'bad');
          } else say('Tendangan meleset. Untung Anda cukup jauh!', 'warn');
        }
        if (k > .75) { kickT = -1; cooldown = 3.5; legs.hl.g.rotation.x = legs.hr.g.rotation.x = 0; legs.hl.knee.rotation.x = legs.hr.knee.rotation.x = 0; }
      } else { legs.hl.g.rotation.x = ease(legs.hl.g.rotation.x, 0, 8); legs.hr.g.rotation.x = ease(legs.hr.g.rotation.x, 0, 8); }
      // pesan pendekatan aman
      calmMsg = Math.max(0, calmMsg - dt);
      if (!rear && d < 2.4 && Math.abs(px) > .6 && pz > -.2 && pz < 1.6 && calmMsg === 0) { say('Pendekatan yang baik: dari sisi bahu, perlahan. Kuda melihat Anda dengan tenang.', 'good'); calmMsg = 12; }
    };

    /* ---- Pemain ---- */
    const playerStep = (dt) => {
      const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
      const s = Math.sin(yaw), c = Math.cos(yaw);
      let mx = -s * f + c * r, mz = -c * f - s * r; const len = Math.hypot(mx, mz);
      const speed = (keys.ShiftLeft || keys.ShiftRight ? 5.2 : 2.3);
      let moving = false;
      if (len > 0) { mx /= len; mz /= len; moving = true; player.position.x += mx * speed * dt; player.position.z += mz * speed * dt;
        const target = Math.atan2(mx, mz); let dr = target - player.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); player.rotation.y += dr * Math.min(1, dt * 12); }
      player.position.x += knock.x * dt; player.position.z += knock.z * dt; knock.x *= Math.pow(.02, dt); knock.z *= Math.pow(.02, dt);
      // tabrakan dengan kuda (elips) dan pagar
      const ex = player.position.x / .85, ez = (player.position.z - .1) / 1.95, e2 = ex * ex + ez * ez;
      if (e2 < 1) { const k = 1 / Math.sqrt(e2 || .0001); player.position.x = ex * k * .85; player.position.z = ez * k * 1.95 + .1; }
      const rr = Math.hypot(player.position.x, player.position.z); if (rr > FENCE_R - .6) { player.position.x *= (FENCE_R - .6) / rr; player.position.z *= (FENCE_R - .6) / rr; }
      const w = moving ? Math.sin(t * (speed > 3 ? 13 : 8)) * (speed > 3 ? .8 : .5) : 0;
      pl[0].rotation.x = w; pl[1].rotation.x = -w; pa[0].rotation.x = -w * .8; pa[1].rotation.x = w * .8;
      player.position.y = moving ? Math.abs(Math.sin(t * (speed > 3 ? 13 : 8))) * .03 : 0;
    };

    /* ---- Loop ---- */
    const resize = () => { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    const ro = new ResizeObserver(resize); ro.observe(box); resize();
    let raf = 0, last = performance.now(), dead = false;
    const tick = (now) => {
      if (dead) return; raf = requestAnimationFrame(tick);
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      playerStep(dt); horseAI(dt);
      const tx = player.position.x, ty = 1.35, tz = player.position.z;
      camera.position.set(tx + Math.sin(yaw) * Math.cos(pitch) * dist, ty + Math.sin(pitch) * dist + .3, tz + Math.cos(yaw) * Math.cos(pitch) * dist);
      camera.lookAt(tx, ty, tz);
      // titik pelajaran: denyut & hover
      spots.forEach((s) => { const vis = (!s.internal || xray) && (!s.tack || tackOn); s.mesh.visible = vis; const pulse = 1 + Math.sin(t * 3 + s.p.name.length) * .15; s.s += ((s === hover ? 1.7 : 1) - s.s) * Math.min(1, dt * 12); s.mesh.scale.setScalar(s.s * pulse); s.ring.lookAt(camera.position); s.ring.scale.setScalar(1 + (Math.sin(t * 3 + s.p.name.length) + 1) * .25); });
      if (mouse.has && !drag) {
        ray.setFromCamera(mouse, camera);
        const hits = ray.intersectObjects(spotMeshes.filter((m) => m.visible), false);
        const h = hits.length ? hits[0].object.userData.spot : null;
        if (h !== hover) { hover = h; canvas.style.cursor = h ? 'pointer' : 'grab'; if (h) showCard(h); else if (pinned) showCard(pinned); else card.hidden = true; }
      }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    const onHash = () => { if (location.hash !== '#/anatomi') stop(); };
    addEventListener('hashchange', onHash);
    box.__player = player;
    const stop = () => {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('hashchange', onHash);
      renderer.dispose(); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); if (current && current.stop === stop) current = null;
    };
    return { stop };
  };

  return { render };
})();
