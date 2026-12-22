import { useState } from 'react';

type ZoneId = 'safe-left' | 'safe-right' | 'blind-front' | 'blind-rear';

interface ZoneInfo {
  id: ZoneId;
  title: string;
  tag: string;
  tone: 'safe' | 'caution';
  description: string;
}

const ZONES: Record<ZoneId, ZoneInfo> = {
  'safe-left': {
    id: 'safe-left',
    title: 'Zona Aman Utama (Bahu Kiri 45°)',
    tag: 'Aman · Disarankan',
    tone: 'safe',
    description:
      'Kuda melihat Anda dengan jelas di sini. Ini adalah jalur pendekatan dan sisi standar untuk menyapa, menuntun, dan naik ke pelana.',
  },
  'safe-right': {
    id: 'safe-right',
    title: 'Zona Pandang Samping Kanan',
    tag: 'Aman · Tetap Tenang',
    tone: 'safe',
    description:
      'Kuda juga dapat melihat jelas dari sisi kanan. Tetap bersuara lembut sebelum berpindah dari sisi kiri ke kanan agar kuda tidak kaget.',
  },
  'blind-front': {
    id: 'blind-front',
    title: 'Titik Buta Depan (Moncong)',
    tag: 'Hati-hati · Titik Buta',
    tone: 'caution',
    description:
      'Area tepat di depan hidung tidak terlihat langsung oleh kuda. Hindari mengulurkan tangan mendadak tepat lurus di depan matanya.',
  },
  'blind-rear': {
    id: 'blind-rear',
    title: 'Titik Buta Belakang (Ekor)',
    tag: 'Bahaya · Beri Jarak',
    tone: 'caution',
    description:
      'Kuda tidak dapat melihat gerakan tepat di belakang ekor dan dapat menendang sebagai refleks kaget. Jangan pernah berdiri diam di area ini.',
  },
};

export function SafetyZoneDiagram() {
  const [selected, setSelected] = useState<ZoneId>('safe-left');
  const active = ZONES[selected];

  return (
    <div className="rounded-xl border border-[#E2DDD3] bg-white p-5 sm:p-6 dark:border-[#23382C] dark:bg-[#132018]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h4 className="text-base font-semibold text-[#12271C] dark:text-[#F3F0E8]">
            Diagram Interaktif Penglihatan &amp; Titik Buta Kuda
          </h4>
          <p className="text-xs text-[#5E655E] dark:text-[#9AA398]">
            Klik area berwarna di sekitar kuda untuk melihat penjelasan singkat.
          </p>
        </div>
        <span className="text-xs font-medium text-[#5E655E] dark:text-[#9AA398] tabular-nums">
          Sudut pandang ≈ 350°
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Top-Down SVG Field Diagram */}
        <div className="md:col-span-7 flex justify-center rounded-xl bg-[#F4F2EC] p-4 border border-[#E8E3D9] dark:bg-[#0F1B14] dark:border-[#23382C]">
          <svg
            viewBox="0 0 360 280"
            className="w-full max-w-[360px] h-auto select-none"
            role="img"
            aria-label="Diagram sudut pandang dan titik buta kuda dari atas"
          >
            {/* Safe left shoulder cone (45° front-left) */}
            <path
              d="M 180 120 L 58 55 A 145 145 0 0 0 60 205 L 180 140 Z"
              fill={selected === 'safe-left' ? '#10B981' : '#34D399'}
              fillOpacity={selected === 'safe-left' ? 0.36 : 0.18}
              stroke={selected === 'safe-left' ? '#047857' : '#10B981'}
              strokeWidth={selected === 'safe-left' ? 2.5 : 1.2}
              className="cursor-pointer transition-opacity"
              onClick={() => setSelected('safe-left')}
            />
            <text
              x="92"
              y="134"
              textAnchor="middle"
              className="fill-[#065F46] dark:fill-[#6EE7B7] text-[11px] font-semibold pointer-events-none"
            >
              Bahu Kiri
            </text>
            <text
              x="92"
              y="148"
              textAnchor="middle"
              className="fill-[#065F46] dark:fill-[#A7F3D0] text-[10px] pointer-events-none"
            >
              (Aman)
            </text>

            {/* Safe right cone */}
            <path
              d="M 180 120 L 302 55 A 145 145 0 0 1 300 205 L 180 140 Z"
              fill={selected === 'safe-right' ? '#0EA5E9' : '#38BDF8'}
              fillOpacity={selected === 'safe-right' ? 0.32 : 0.14}
              stroke={selected === 'safe-right' ? '#0369A1' : '#0EA5E9'}
              strokeWidth={selected === 'safe-right' ? 2.5 : 1.2}
              className="cursor-pointer transition-opacity"
              onClick={() => setSelected('safe-right')}
            />
            <text
              x="268"
              y="134"
              textAnchor="middle"
              className="fill-[#0C4A6E] dark:fill-[#7DD3FC] text-[11px] font-semibold pointer-events-none"
            >
              Sisi Kanan
            </text>
            <text
              x="268"
              y="148"
              textAnchor="middle"
              className="fill-[#0C4A6E] dark:fill-[#BAE6FD] text-[10px] pointer-events-none"
            >
              (Aman)
            </text>

            {/* Front blind spot (directly before muzzle) */}
            <path
              d="M 180 88 L 154 24 A 72 72 0 0 1 206 24 Z"
              fill={selected === 'blind-front' ? '#D97706' : '#F59E0B'}
              fillOpacity={selected === 'blind-front' ? 0.45 : 0.24}
              stroke={selected === 'blind-front' ? '#92400E' : '#D97706'}
              strokeWidth={selected === 'blind-front' ? 2.5 : 1.2}
              className="cursor-pointer transition-opacity"
              onClick={() => setSelected('blind-front')}
            />
            <text
              x="180"
              y="46"
              textAnchor="middle"
              className="fill-[#78350F] dark:fill-[#FCD34D] text-[10px] font-semibold pointer-events-none"
            >
              Titik Buta
            </text>

            {/* Rear blind spot (behind tail) */}
            <path
              d="M 180 184 L 146 258 A 82 82 0 0 0 214 258 Z"
              fill={selected === 'blind-rear' ? '#DC2626' : '#EF4444'}
              fillOpacity={selected === 'blind-rear' ? 0.42 : 0.22}
              stroke={selected === 'blind-rear' ? '#991B1B' : '#DC2626'}
              strokeWidth={selected === 'blind-rear' ? 2.5 : 1.2}
              className="cursor-pointer transition-opacity"
              onClick={() => setSelected('blind-rear')}
            />
            <text
              x="180"
              y="246"
              textAnchor="middle"
              className="fill-[#7F1D1D] dark:fill-[#FCA5A5] text-[10px] font-semibold pointer-events-none"
            >
              Bahaya
            </text>

            {/* Top-Down Horse Silhouette (facing UP toward front blind spot) */}
            <g className="pointer-events-none">
              {/* Tail */}
              <path
                d="M 176 178 Q 180 206 184 178 Z"
                fill="#271710"
              />
              {/* Barrel */}
              <ellipse cx="180" cy="144" rx="22" ry="38" fill="#7D3E1C" />
              <ellipse cx="180" cy="142" rx="13" ry="26" fill="#9C542B" />
              {/* Saddle pad */}
              <rect x="166" y="128" width="28" height="24" rx="4" fill="#F7F3EA" />
              <ellipse cx="180" cy="140" rx="10" ry="9" fill="#4A2511" />
              {/* Neck */}
              <ellipse cx="180" cy="108" rx="11" ry="15" fill="#7D3E1C" />
              <rect x="178" y="96" width="4" height="22" fill="#271710" />
              {/* Head */}
              <ellipse cx="180" cy="88" rx="9" ry="13" fill="#7D3E1C" />
              <rect x="178" y="79" width="4" height="12" rx="2" fill="#F5EFE6" />
              {/* Ears */}
              <ellipse cx="172" cy="92" rx="3" ry="6" transform="rotate(-18 172 92)" fill="#7D3E1C" />
              <ellipse cx="188" cy="92" rx="3" ry="6" transform="rotate(18 188 92)" fill="#7D3E1C" />
            </g>
          </svg>
        </div>

        {/* Zone Selection Buttons & Explanation */}
        <div className="md:col-span-5 flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(ZONES) as ZoneId[]).map((id) => {
              const z = ZONES[id];
              const isSelected = id === selected;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelected(id)}
                  className={`px-3 py-2 text-left text-xs font-semibold rounded-lg border transition-colors ${
                    isSelected
                      ? z.tone === 'safe'
                        ? 'bg-[#12271C] border-[#12271C] text-[#FAF8F4] dark:bg-emerald-800 dark:border-emerald-600 dark:text-[#FAF8F4]'
                        : 'bg-amber-700 border-amber-700 text-[#FAF8F4]'
                      : 'bg-[#FAF9F6] border-[#E2DDD3] text-[#354037] hover:border-[#B45309] dark:bg-[#16251C] dark:border-[#23382C] dark:text-[#C8C4B8] dark:hover:border-amber-500/70'
                  }`}
                >
                  {id === 'safe-left'
                    ? 'Bahu Kiri'
                    : id === 'safe-right'
                      ? 'Sisi Kanan'
                      : id === 'blind-front'
                        ? 'Depan Hidung'
                        : 'Belakang Ekor'}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-[#E8E3D9] dark:border-[#1E3126]">
            <div className="text-xs font-semibold text-[#5E655E] dark:text-amber-400">
              {active.tag}
            </div>
            <h5 className="mt-1 text-base font-semibold text-[#12271C] dark:text-[#F3F0E8]">
              {active.title}
            </h5>
            <p className="mt-1.5 text-sm leading-relaxed text-[#3F4840] dark:text-[#C8C4B8]">
              {active.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
