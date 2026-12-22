import { useState } from 'react';
import { ACADEMY_IMAGES } from '../data/curriculum';

interface TackHotspot {
  id: string;
  label: string;
  english: string;
  /** titik yang ditunjuk panah (% dari foto) */
  xPct: number;
  yPct: number;
  /** pangkal panah, tempat nama alat (% dari foto) */
  lxPct: number;
  lyPct: number;
  functionText: string;
  checkTip: string;
}

const TACK_HOTSPOTS: TackHotspot[] = [
  {
    id: 'bridle',
    label: 'Kepala Kekang',
    english: 'Bridle',
    xPct: 21.8,
    yPct: 27,
    lxPct: 13,
    lyPct: 12,
    functionText:
      'Bingkai kulit di kepala kuda yang menahan bit (besi kendali lembut) agar sinyal tangan terasa jelas.',
    checkTip:
      'Pastikan tali hidung (noseband) tidak terlalu ketat — sisakan ruang sekitar 2 jari di bawah tulang pipi.',
  },
  {
    id: 'reins',
    label: 'Tali Kekang',
    english: 'Reins',
    xPct: 31.8,
    yPct: 47.8,
    lxPct: 14,
    lyPct: 70,
    functionText:
      'Menghubungkan tangan penunggang ke bridle untuk mengatur arah belok dan tempo langkah secara halus.',
    checkTip:
      'Selalu pegang tali kekang dengan lembut dan seimbang kiri-kanan; jangan menghentak.',
  },
  {
    id: 'saddle',
    label: 'Pelana',
    english: 'Saddle',
    xPct: 57.5,
    yPct: 23.5,
    lxPct: 66,
    lyPct: 8,
    functionText:
      'Dudukan utama penunggang yang membagi berat badan secara merata di atas otot punggung kuda.',
    checkTip:
      'Cek agar bagian depan pelana tidak menekan tulang gumba (withers) kuda.',
  },
  {
    id: 'saddle-pad',
    label: 'Alas Pelana',
    english: 'Saddle Pad',
    xPct: 60.5,
    yPct: 37,
    lxPct: 80,
    lyPct: 27,
    functionText:
      'Lapisan kain tebal di bawah pelana untuk menyerap keringat dan meredam gesekan.',
    checkTip:
      'Pastikan alas pelana terpasang rata tanpa lipatan agar kulit kuda tidak lecet.',
  },
  {
    id: 'stirrup',
    label: 'Sanggurdi',
    english: 'Stirrup Iron',
    xPct: 52,
    yPct: 50.5,
    lxPct: 71,
    lyPct: 68,
    functionText:
      'Pijakan kaki dari baja tahan karat untuk membantu menjaga keseimbangan dan saat naik ke pelana.',
    checkTip:
      'Panjang tali sanggurdi sebaiknya sejajar tulang mata kaki saat kaki dilepas lurus ke bawah.',
  },
  {
    id: 'girth',
    label: 'Tali Perut',
    english: 'Girth',
    xPct: 50,
    yPct: 56.5,
    lxPct: 57,
    lyPct: 84,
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
    <div className="rounded-xl border border-[#E5E5EA] bg-white p-5 sm:p-6 dark:border-[#1C1C1C] dark:bg-[#0B0B0B]">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-semibold text-[#0A0A0A] dark:text-[#F5F5F7]">
            Peta Visual Penempatan Alat Berkuda (Tack)
          </h3>
          <p className="text-xs text-[#5F5F5F] dark:text-[#9A9A9A]">
            Ketuk nama alat pada foto untuk mengenali nama, fungsi, dan pemeriksaan cepat setiap alat.
          </p>
        </div>
        <span className="font-mono-tabular text-xs font-medium text-[#5F5F5F] dark:text-[#9A9A9A]">
          6 alat utama
        </span>
      </div>

      {/* Annotated Real Photo */}
      <div className="relative overflow-hidden rounded-xl border border-[#E5E5EA] bg-[#0E0E0E] aspect-[16/9] select-none dark:border-[#1C1C1C]">
        <img
          src={ACADEMY_IMAGES.tackAnatomy}
          alt="Ilustrasi penempatan perlengkapan pelana, bridle, girth, dan sanggurdi pada kuda"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />

        {/* Panah putus-putus dari nama ke alat yang ditunjuk */}
        <svg viewBox="0 0 160 90" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          <defs>
            {[['tack-arrow', '#FFFFFF'], ['tack-arrow-on', '#F2C14E']].map(([id, color]) => (
              <marker key={id} id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3.6" markerHeight="3.6" markerUnits="userSpaceOnUse" orient="auto">
                <path d="M0 0 L10 5 L0 10 Z" fill={color} stroke="#000000" strokeWidth="0.8" />
              </marker>
            ))}
          </defs>
          {TACK_HOTSPOTS.map((spot) => {
            const on = spot.id === active.id;
            const line = { x1: spot.lxPct * 1.6, y1: spot.lyPct * 0.9, x2: spot.xPct * 1.6, y2: spot.yPct * 0.9 };
            return (
              <g key={spot.id}>
                <line {...line} stroke="#000000" strokeOpacity="0.55" strokeWidth={on ? 1.5 : 1.1} strokeLinecap="round" strokeDasharray="1.6 1.6" />
                <line {...line} stroke={on ? '#F2C14E' : '#FFFFFF'} strokeWidth={on ? 0.8 : 0.5} strokeLinecap="round" strokeDasharray="1.6 1.6" markerEnd={`url(#${on ? 'tack-arrow-on' : 'tack-arrow'})`} />
              </g>
            );
          })}
        </svg>

        {TACK_HOTSPOTS.map((spot) => {
          const isSelected = spot.id === active.id;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => setActiveId(spot.id)}
              aria-label={`${spot.label} (${spot.english})`}
              aria-pressed={isSelected}
              style={{ left: `${spot.lxPct}%`, top: `${spot.lyPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border px-1.5 py-0.5 text-[9px] sm:px-3 sm:py-1.5 sm:text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 ${
                isSelected
                  ? 'z-10 bg-amber-600 border-[#FFFFFF] text-[#FFFFFF] shadow-lg'
                  : 'bg-[#000000]/80 border-[#FFFFFF]/60 text-[#FFFFFF] hover:bg-amber-700'
              }`}
            >
              {spot.label}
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
                  ? 'bg-[#0A0A0A] border-[#0A0A0A] text-[#FFFFFF] dark:bg-amber-700 dark:border-amber-600 dark:text-[#FFFFFF]'
                  : 'bg-[#FAFAFA] border-[#E5E5EA] text-[#363636] hover:border-[#A87B1F] dark:bg-[#0D0D0D] dark:border-[#1C1C1C] dark:text-[#C7C7CC] dark:hover:border-amber-500/70'
              }`}
            >
              <span>{spot.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Detail Card */}
      <div className="mt-4 pt-4 border-t border-[#E8E8ED] dark:border-[#161616] grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-7">
          <div className="text-xs font-medium text-amber-800 dark:text-amber-400">
            {active.english}
          </div>
          <h4 className="mt-0.5 text-base font-semibold text-[#0A0A0A] dark:text-[#F5F5F7]">
            {active.label}
          </h4>
          <p className="mt-1 text-sm leading-relaxed text-[#404040] dark:text-[#C7C7CC]">
            {active.functionText}
          </p>
        </div>
        <div className="sm:col-span-5 rounded-lg bg-[#F0F0F2] p-3.5 text-xs leading-relaxed text-[#363636] dark:bg-[#050505] dark:text-[#C7C7CC]">
          <strong className="block text-[#0A0A0A] dark:text-amber-300 mb-1">
            Pemeriksaan Aman
          </strong>
          {active.checkTip}
        </div>
      </div>
    </div>
  );
}
