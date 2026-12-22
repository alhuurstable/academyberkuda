/* ==========================================================================
   Academy Berkuda — generator sertifikat (canvas → PNG / PDF)
   ========================================================================== */
const Cert = (() => {
  const W = 1600, H = 1130;
  const GREEN = '#21402f', GOLD = '#a8814a', INK = '#1c2420', MUTED = '#667069';
  const SERIF = "'Cormorant Garamond', Georgia, serif";
  const SANS = "'Inter', system-ui, sans-serif";

  const longDate = (iso) => {
    const m = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const [y, mo, d] = iso.split('-').map(Number);
    return `${d} ${m[mo - 1]} ${y}`;
  };

  /** data: { name, levelId, levelName, score, date (ISO), no } */
  const draw = async (data) => {
    try { await Promise.all([document.fonts.load(`600 80px ${SERIF}`), document.fonts.load(`italic 500 80px ${SERIF}`), document.fonts.load(`500 20px ${SANS}`)]); } catch (e) { /* pakai font cadangan */ }
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const center = (text, y, font, color, spacing = 0) => {
      g.font = font; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      if ('letterSpacing' in g) g.letterSpacing = `${spacing}px`;
      g.fillText(text, W / 2, y);
      if ('letterSpacing' in g) g.letterSpacing = '0px';
    };

    // Latar & bingkai
    g.fillStyle = '#fdfbf6'; g.fillRect(0, 0, W, H);
    g.strokeStyle = GREEN; g.lineWidth = 6; g.strokeRect(50, 50, W - 100, H - 100);
    g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(70, 70, W - 140, H - 140);
    [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]].forEach(([x, y]) => {
      g.fillStyle = GOLD; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
    });

    // Lambang
    g.fillStyle = GREEN; g.beginPath(); g.arc(W / 2, 190, 44, 0, Math.PI * 2); g.fill();
    center('AB', 205, `700 40px ${SERIF}`, '#f4ebda');

    center('ACADEMY BERKUDA', 290, `600 22px ${SANS}`, GOLD, 8);
    center('Sertifikat Kelulusan', 400, `600 96px ${SERIF}`, GREEN);

    // Garis hias
    g.strokeStyle = GOLD; g.lineWidth = 2;
    g.beginPath(); g.moveTo(W / 2 - 120, 440); g.lineTo(W / 2 + 120, 440); g.stroke();

    center('Dengan bangga diberikan kepada', 510, `500 28px ${SANS}`, MUTED);

    // Nama (kecilkan bila terlalu panjang)
    let size = 120;
    g.font = `italic 600 ${size}px ${SERIF}`;
    while (g.measureText(data.name).width > W - 360 && size > 50) { size -= 4; g.font = `italic 600 ${size}px ${SERIF}`; }
    center(data.name, 650, `italic 600 ${size}px ${SERIF}`, INK);
    g.strokeStyle = '#d9d1bf'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(W / 2 - 420, 685); g.lineTo(W / 2 + 420, 685); g.stroke();

    center('atas keberhasilannya menyelesaikan seluruh materi dan lulus ujian', 760, `500 28px ${SANS}`, MUTED);
    center(`Level ${data.levelId} — ${data.levelName}`, 840, `600 58px ${SERIF}`, GREEN);
    center(`Nilai ujian ${data.score}`, 895, `500 26px ${SANS}`, MUTED);

    // Kaki: tanggal & nomor
    g.strokeStyle = GOLD; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(200, 990); g.lineTo(560, 990); g.moveTo(W - 560, 990); g.lineTo(W - 200, 990); g.stroke();
    g.textAlign = 'center';
    g.font = `500 24px ${SANS}`; g.fillStyle = INK;
    g.fillText(longDate(data.date), 380, 975);
    g.fillText(data.no || '—', W - 380, 975);
    g.font = `500 18px ${SANS}`; g.fillStyle = MUTED;
    if ('letterSpacing' in g) g.letterSpacing = '3px';
    g.fillText('TANGGAL TERBIT', 380, 1025);
    g.fillText('NOMOR SERTIFIKAT', W - 380, 1025);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    return c;
  };

  const fileBase = (data) => `Sertifikat-Level${data.levelId}-${data.name.replace(/[^\w]+/g, '-')}`;

  const savePng = async (data) => {
    const c = await draw(data);
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `${fileBase(data)}.png`;
    document.body.appendChild(a); a.click(); a.remove();
  };

  const loadJsPdf = () => new Promise((resolve, reject) => {
    if (window.jspdf) return resolve(window.jspdf);
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s.onload = () => resolve(window.jspdf);
    s.onerror = () => reject(new Error('jsPDF gagal dimuat'));
    document.head.appendChild(s);
  });

  const savePdf = async (data) => {
    const [c, lib] = await Promise.all([draw(data), loadJsPdf()]);
    const pdf = new lib.jsPDF({ orientation: 'landscape', unit: 'px', format: [W, H], hotfixes: ['px_scaling'] });
    pdf.addImage(c.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, W, H);
    pdf.save(`${fileBase(data)}.pdf`);
  };

  return { draw, savePng, savePdf };
})();
