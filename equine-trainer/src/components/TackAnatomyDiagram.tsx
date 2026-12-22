import { useState } from 'react';
import { ACADEMY_IMAGES } from '../data/curriculum';

interface TackHotspot {
  id: string;
  number: number;
  label: string;
  english: string;
  xPct: number;
  yPct: number;
  functionText: string;
  checkTip: string;
}

const TACK_HOTSPOTS: TackHotspot[] = [
  {
    id: 'bridle',
    number: 1,
    label: 'Kepala Kekang',
    english: 'Bridle',
    xPct: 24,
    yPct: 23,
    functionText:
      'Bingkai kulit di kepala kuda yang menahan bit (besi kendali lembut) agar sinyal tangan terasa jelas.',
    checkTip:
      'Pastikan tali hidung (noseband) tidak terlalu ketat — sisakan ruang sekitar 2 jari di bawah tulang pipi.',
  },
  {
    id: 'reins',
    number: 2,
    label: 'Tali Kekang',
    english: 'Reins',
    xPct: 33,
    yPct: 50,
    functionText:
      'Menghubungkan tangan penunggang ke bridle untuk mengatur arah belok dan tempo langkah secara halus.',
    checkTip:
      'Selalu pegang tali kekang dengan lembut dan seimbang kiri-kanan; jangan menghentak.',
  },
  {
    id: 'saddle',
    number: 3,
    label: 'Pelana',
    english: 'Saddle',
    xPct: 55,
    yPct: 22,
    functionText:
      'Dudukan utama penunggang yang membagi berat badan secara merata di atas otot punggung kuda.',
    checkTip:
      'Cek agar bagian depan pelana tidak menekan tulang gumba (withers) kuda.',
  },
  {
    id: 'saddle-pad',
    number: 4,
    label: 'Alas Pelana',
    english: 'Saddle Pad',
    xPct: 60,
    yPct: 38,
    functionText:
      'Lapisan kain tebal di bawah pelana untuk menyerap keringat dan meredam gesekan.',
    checkTip:
      'Pastikan alas pelana terpasang rata tanpa lipatan agar kulit kuda tidak lecet.',
  },
  {
    id: 'stirrup',
    number: 5,
    label: 'Sanggurdi',
    english: 'Stirrup Iron',
    xPct: 50.5,
    yPct: 54,
    functionText:
      'Pijakan kaki dari baja tahan karat untuk membantu menjaga keseimbangan dan saat naik ke pelana.',
    checkTip:
      'Panjang tali sanggurdi sebaiknya sejajar tulang mata kaki saat kaki dilepas lurus ke bawah.',
  },
  {
    id: 'girth',
    number: 6,
    label: 'Tali Perut',
    english: 'Girth',
    xPct: 48.5,
    yPct: 63,
    functionText:
      'Sabuk kulit kuat yang mengikat pelana melingkari dada kuda tepat di belakang siku depan.',
    checkTip:
      'Periksa ulang kekencangan girth dua kali: sebelum keluar kandang dan setelah jalan 2 menit.',
  },
];

export function TackAnatomyDiagram() {
  const [activeId, setActiveId] = useState<string>(TACK_HOTSPOTS[2].id);
  const active =
    TACK_HOTSPOTS.find((item) => item.id === activeId) ?? TACK_HOTSPOTS[0];

  return (
    <div className="rounded-xl border border-[#E2DDD3] bg-white p-5 sm:p-6 dark:border-[#23382C] dark:bg-[#132018]">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-semibold text-[#12271C] dark:text-[#F3F0E8]">
            Peta Visual Penempatan Alat Berkuda (Tack)
          </h3>
          <p className="text-xs text-[#5E655E] dark:text-[#9AA398]">
            Ketuk angka pada foto untuk mengenali nama, fungsi, dan pemeriksaan cepat setiap alat.
          </p>
        </div>
        <span className="font-mono-tabular text-xs font-medium text-[#5E655E] dark:text-[#9AA398]">
          6 titik utama
        </span>
      </div>

      {/* Annotated Real Photo */}
      <div className="relative overflow-hidden rounded-xl border border-[#E2DDD3] bg-[#0B1610] aspect-[16/9] select-none dark:border-[#23382C]">
        <img
          src={ACADEMY_IMAGES.tackAnatomy}
          alt="Ilustrasi penempatan perlengkapan pelana, bridle, girth, dan sanggurdi pada kuda"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />

        {TACK_HOTSPOTS.map((spot) => {
          const isSelected = spot.id === active.id;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => setActiveId(spot.id)}
              aria-label={`${spot.number}. ${spot.label} (${spot.english})`}
              aria-pressed={isSelected}
              style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border-2 font-mono-tabular text-xs font-bold transition-transform focus-visible:outline-2 focus-visible:outline-amber-300 ${
                isSelected
                  ? 'scale-115 bg-amber-600 border-[#FAF8F4] text-[#FAF8F4] shadow-lg z-10'
                  : 'bg-[#09140E]/85 border-[#FAF8F4]/85 text-[#FAF8F4] hover:scale-110 hover:bg-amber-700'
              }`}
            >
              {spot.number}
            </button>
          );
        })}
      </div>

      {/* Quick Part Selector Strip */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {TACK_HOTSPOTS.map((spot) => {
          const isSelected = spot.id === active.id;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => setActiveId(spot.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                isSelected
                  ? 'bg-[#12271C] border-[#12271C] text-[#FAF8F4] dark:bg-amber-700 dark:border-amber-600 dark:text-[#FAF8F4]'
                  : 'bg-[#FAF9F6] border-[#E2DDD3] text-[#354037] hover:border-[#B45309] dark:bg-[#16251C] dark:border-[#23382C] dark:text-[#C8C4B8] dark:hover:border-amber-500/70'
              }`}
            >
              <span className="font-mono-tabular font-bold opacity-80">
                {spot.number}
              </span>
              <span>{spot.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Detail Card */}
      <div className="mt-4 pt-4 border-t border-[#E8E3D9] dark:border-[#1E3126] grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-7">
          <div className="text-xs font-medium text-amber-800 dark:text-amber-400">
            Titik 0{active.number} · {active.english}
          </div>
          <h4 className="mt-0.5 text-base font-semibold text-[#12271C] dark:text-[#F3F0E8]">
            {active.label}
          </h4>
          <p className="mt-1 text-sm leading-relaxed text-[#3F4840] dark:text-[#C8C4B8]">
            {active.functionText}
          </p>
        </div>
        <div className="sm:col-span-5 rounded-lg bg-[#F5F2EB] p-3.5 text-xs leading-relaxed text-[#354037] dark:bg-[#0F1B14] dark:text-[#C8C4B8]">
          <strong className="block text-[#12271C] dark:text-amber-300 mb-1">
            Pemeriksaan Aman
          </strong>
          {active.checkTip}
        </div>
      </div>
    </div>
  );
}
