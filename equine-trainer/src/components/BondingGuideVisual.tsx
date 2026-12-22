import { useState } from 'react';
import { Check, X } from 'lucide-react';

type TouchZoneId = 'neck' | 'forehead' | 'shoulder' | 'muzzle' | 'flank';

interface TouchZoneInfo {
  id: TouchZoneId;
  label: string;
  safe: boolean;
  note: string;
}

const TOUCH_ZONES: Record<TouchZoneId, TouchZoneInfo> = {
  forehead: {
    id: 'forehead',
    label: 'Dahi & Pipi',
    safe: true,
    note: 'Usap pelan searah bulu setelah kuda mengendus tangan Anda.',
  },
  neck: {
    id: 'neck',
    label: 'Pangkal Leher',
    safe: true,
    note: 'Area favorit kuda; usapan lembut di sini menenangkan detak jantung.',
  },
  shoulder: {
    id: 'shoulder',
    label: 'Bahu',
    safe: true,
    note: 'Titik sentuhan pertama paling aman saat baru mendekat.',
  },
  muzzle: {
    id: 'muzzle',
    label: 'Moncong & Mata',
    safe: false,
    note: 'Sangat sensitif; hindari mencolek lubang hidung atau menepuk dekat mata.',
  },
  flank: {
    id: 'flank',
    label: 'Perut Belakang',
    safe: false,
    note: 'Area geli/rentan refleks; sentuh hanya saat sudah akrab dan selalu tenang.',
  },
};

export function BondingGuideVisual() {
  const [zoneId, setZoneId] = useState<TouchZoneId>('shoulder');
  const active = TOUCH_ZONES[zoneId];

  return (
    <div className="space-y-4">
      {/* Touch Zones Interactive Side Diagram */}
      <div className="rounded-xl border border-[#E2DDD3] bg-white p-5 sm:p-6 dark:border-[#23382C] dark:bg-[#132018]">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-[#12271C] dark:text-[#F3F0E8]">
            Peta Zona Usapan Favorit &amp; Sensitif
          </h3>
          <p className="text-xs text-[#5E655E] dark:text-[#9AA398]">
            Klik lingkaran hijau atau merah pada ilustrasi kuda untuk mengetahui area yang nyaman disentuh.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-7 flex justify-center rounded-xl bg-[#F4F2EC] p-4 border border-[#E8E3D9] dark:bg-[#0F1B14] dark:border-[#23382C]">
            <svg
              viewBox="0 0 360 220"
              className="w-full max-w-[360px] h-auto select-none"
              role="img"
              aria-label="Ilustrasi zona sentuhan favorit dan sensitif pada tubuh kuda"
            >
              {/* Ground shadow */}
              <ellipse cx="188" cy="202" rx="112" ry="7" fill="#000000" opacity="0.12" />

              {/* Legs */}
              <path d="M 134 128 L 130 198 L 140 198 L 146 128 Z" fill="#5E2E16" />
              <path d="M 150 128 L 148 198 L 158 198 L 162 128 Z" fill="#70381C" />
              <path d="M 226 124 L 236 198 L 246 198 L 242 124 Z" fill="#5E2E16" />
              <path d="M 244 122 L 254 198 L 264 198 L 260 122 Z" fill="#70381C" />
              {/* Hooves */}
              <rect x="128" y="196" width="13" height="6" rx="2" fill="#231915" />
              <rect x="147" y="196" width="13" height="6" rx="2" fill="#231915" />
              <rect x="235" y="196" width="13" height="6" rx="2" fill="#231915" />
              <rect x="253" y="196" width="13" height="6" rx="2" fill="#231915" />

              {/* Tail */}
              <path
                d="M 262 84 C 288 94, 294 134, 282 172 C 276 144, 272 114, 258 98 Z"
                fill="#221510"
              />

              {/* Torso */}
              <path
                d="M 122 92 C 138 78, 178 82, 224 76 C 254 72, 270 86, 268 112 C 266 134, 236 136, 198 136 C 154 136, 122 132, 122 92 Z"
                fill="#7C3F20"
              />
              {/* Neck */}
              <path
                d="M 134 94 C 118 76, 98 54, 86 42 L 72 60 C 86 80, 102 108, 122 122 Z"
                fill="#7C3F20"
              />
              {/* Mane */}
              <path
                d="M 88 40 C 102 52, 122 68, 138 80 L 128 84 C 112 72, 96 58, 82 48 Z"
                fill="#221510"
              />
              {/* Head */}
              <path
                d="M 88 40 L 66 56 L 44 82 C 40 90, 48 98, 56 94 L 84 74 C 94 66, 98 52, 88 40 Z"
                fill="#7C3F20"
              />
              {/* Ears */}
              <path d="M 82 42 L 88 26 L 94 42 Z" fill="#633018" />
              <circle cx="72" cy="58" r="2.6" fill="#181210" />

              {/* Interactive Touch Zone Hotspots */}
              {(
                [
                  { id: 'forehead', cx: 74, cy: 49 },
                  { id: 'muzzle', cx: 48, cy: 86 },
                  { id: 'neck', cx: 112, cy: 76 },
                  { id: 'shoulder', cx: 138, cy: 102 },
                  { id: 'flank', cx: 222, cy: 112 },
                ] as Array<{ id: TouchZoneId; cx: number; cy: number }>
              ).map((dot) => {
                const info = TOUCH_ZONES[dot.id];
                const isSelected = zoneId === dot.id;
                return (
                  <g
                    key={dot.id}
                    className="cursor-pointer"
                    onClick={() => setZoneId(dot.id)}
                  >
                    <circle
                      cx={dot.cx}
                      cy={dot.cy}
                      r={isSelected ? 13 : 9}
                      fill={info.safe ? '#059669' : '#DC2626'}
                      fillOpacity={isSelected ? 0.92 : 0.72}
                      stroke="#FAF8F4"
                      strokeWidth={isSelected ? 2.5 : 1.5}
                      className="transition-all duration-150"
                    />
                    <text
                      x={dot.cx}
                      y={dot.cy + 3.5}
                      textAnchor="middle"
                      fill="#FAF8F4"
                      fontSize="10"
                      fontWeight="700"
                    >
                      {info.safe ? '✓' : '!'}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="md:col-span-5 space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {(Object.values(TOUCH_ZONES) as TouchZoneInfo[]).map((z) => {
                const selected = z.id === zoneId;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => setZoneId(z.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? z.safe
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'bg-rose-700 border-rose-700 text-white'
                        : 'bg-[#FAF9F6] border-[#E2DDD3] text-[#354037] dark:bg-[#16251C] dark:border-[#23382C] dark:text-[#C8C4B8]'
                    }`}
                  >
                    {z.label}
                  </button>
                );
              })}
            </div>
            <div className="pt-2 border-t border-[#E8E3D9] dark:border-[#1E3126]">
              <div
                className={`text-xs font-semibold ${
                  active.safe
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {active.safe ? 'Zona Nyaman · Disarankan' : 'Zona Sensitif · Hati-hati'}
              </div>
              <h4 className="mt-0.5 text-base font-semibold text-[#12271C] dark:text-[#F3F0E8]">
                {active.label}
              </h4>
              <p className="mt-1 text-sm leading-relaxed text-[#3F4840] dark:text-[#C8C4B8]">
                {active.note}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Do vs Don't Hand Feeding Comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-700 text-white">
              <Check className="h-3 w-3" />
            </span>
            <span>Benar: Telapak Rata</span>
          </div>
          <svg
            viewBox="0 0 220 96"
            className="mt-3 w-full max-w-[220px] h-auto"
            role="img"
            aria-label="Ilustrasi telapak tangan rata saat memberi makan wortel"
          >
            {/* Flat palm */}
            <path
              d="M 24 62 L 138 62 C 154 62, 166 58, 170 52 C 168 48, 154 48, 138 50 L 106 52 L 24 52 Z"
              fill="#E5B994"
              stroke="#A46B43"
              strokeWidth="1.5"
            />
            {/* Wrist sleeve */}
            <rect x="8" y="48" width="28" height="19" rx="3" fill="#1C3A2B" />
            {/* Carrot lying flat */}
            <path
              d="M 96 49 L 146 41 L 148 48 L 96 52 Z"
              fill="#EA580C"
            />
            <path d="M 146 41 L 158 36 M 147 45 L 160 44" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
            {/* Flat guideline */}
            <line x1="60" y1="70" x2="168" y2="70" stroke="#059669" strokeWidth="1.5" strokeDasharray="4 3" />
          </svg>
          <p className="mt-1 text-xs leading-relaxed text-emerald-950/85 dark:text-emerald-200/90">
            Rapatkan semua jari membentuk piring datar agar bibir kuda mengambil camilan tanpa menyentuh jari.
          </p>
        </div>

        <div className="rounded-xl border border-rose-300 bg-rose-50/70 p-4 dark:border-rose-900 dark:bg-rose-950/25">
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-800 dark:text-rose-300">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-700 text-white">
              <X className="h-3 w-3" />
            </span>
            <span>Salah: Menjepit Jari</span>
          </div>
          <svg
            viewBox="0 0 220 96"
            className="mt-3 w-full max-w-[220px] h-auto"
            role="img"
            aria-label="Ilustrasi posisi tangan menjepit yang tidak aman saat memberi makan"
          >
            {/* Pinched hand */}
            <path
              d="M 24 66 L 78 62 L 106 46 C 112 42, 114 48, 108 54 L 88 64 L 112 66 C 116 70, 110 74, 102 74 L 24 74 Z"
              fill="#E5B994"
              stroke="#A46B43"
              strokeWidth="1.5"
            />
            <rect x="8" y="60" width="28" height="19" rx="3" fill="#1C3A2B" />
            {/* Carrot sticking out vertically toward fingertips */}
            <path
              d="M 106 45 L 146 32 L 148 40 L 108 50 Z"
              fill="#EA580C"
            />
            <path d="M 146 32 L 158 27 M 148 36 L 160 35" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
            {/* Warning ring around fingertips */}
            <circle cx="106" cy="52" r="14" fill="none" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="3 3" />
          </svg>
          <p className="mt-1 text-xs leading-relaxed text-rose-950/85 dark:text-rose-200/90">
            Menjepit wortel dengan dua jari membuat ujung jari sangat rawan ikut tergigit tanpa sengaja.
          </p>
        </div>
      </div>
    </div>
  );
}
