import { useState } from 'react';

type EarMood = 'RELAXED' | 'LISTENING' | 'PINNED';

interface EarState {
  id: EarMood;
  label: string;
  signal: string;
  meaning: string;
  action: string;
  toneClass: string;
}

const EAR_STATES: EarState[] = [
  {
    id: 'RELAXED',
    label: 'Ke Depan',
    signal: 'Rileks & Penasaran',
    meaning:
      'Kuda tertarik pada sesuatu di depannya, suasana hati baik, dan siap berinteraksi.',
    action: 'Sapa lembut lalu dekati perlahan dari sudut bahu kiri.',
    toneClass: 'text-emerald-700 dark:text-emerald-400',
  },
  {
    id: 'LISTENING',
    label: 'Menoleh Satu',
    signal: 'Mendengarkan Anda',
    meaning:
      'Satu telinga mengarah ke penunggang menandakan kuda fokus mendengarkan suara atau aba-aba.',
    action: 'Pertahankan suara tenang dan beri instruksi yang jelas serta konsisten.',
    toneClass: 'text-amber-700 dark:text-amber-400',
  },
  {
    id: 'PINNED',
    label: 'Rebah Belakang',
    signal: 'Tidak Nyaman / Peringatan',
    meaning:
      'Kedua telinga menempel rata ke leher adalah tanda kesal, takut, atau merasa terancam.',
    action: 'Hentikan langkah, beri jarak aman, dan jangan memaksakan sentuhan.',
    toneClass: 'text-rose-700 dark:text-rose-400',
  },
];

function EarSilhouette({ mood }: { mood: EarMood }) {
  const leftEarRotate =
    mood === 'RELAXED' ? -8 : mood === 'LISTENING' ? -6 : -68;
  const rightEarRotate =
    mood === 'RELAXED' ? 8 : mood === 'LISTENING' ? -36 : -64;

  const browLift = mood === 'PINNED' ? 2 : 0;
  const muzzleRelax = mood === 'PINNED' ? -2 : 1;

  return (
    <svg
      viewBox="0 0 180 128"
      className="w-full max-w-[180px] h-auto"
      role="img"
      aria-label={`Ilustrasi posisi telinga kuda: ${mood}`}
    >
      {/* Neck */}
      <path
        d="M 88 128 C 94 94, 114 68, 152 60 L 180 60 L 180 128 Z"
        fill="#70381C"
      />
      <path
        d="M 96 128 C 102 98, 118 76, 150 68 L 180 68 L 180 86 C 148 92, 126 108, 118 128 Z"
        fill="#8A4826"
        opacity="0.6"
      />
      {/* Mane crest */}
      <path
        d="M 102 44 C 122 46, 146 50, 178 60 L 160 66 C 140 60, 118 58, 100 56 Z"
        fill="#221510"
      />

      {/* Back Ear (further side) */}
      <g transform={`translate(90 42) rotate(${leftEarRotate})`}>
        <path
          d="M -6 6 C -8 -8, -4 -22, 0 -28 C 4 -22, 8 -8, 6 6 Z"
          fill="#5B2D16"
        />
        <path
          d="M -2.5 2 C -3 -8, -2 -16, 0 -21 C 2 -16, 3 -8, 2.5 2 Z"
          fill="#B67C5A"
          opacity="0.55"
        />
      </g>

      {/* Head profile facing left */}
      <path
        d="M 98 38 C 108 42, 112 58, 102 74 C 92 90, 72 104, 52 104 C 36 104, 28 96, 30 85 C 32 76, 46 68, 60 56 C 72 45, 82 34, 98 38 Z"
        fill="#7C3F20"
      />
      {/* Cheek highlight */}
      <ellipse
        cx="84"
        cy="66"
        rx="16"
        ry="18"
        transform="rotate(-18 84 66)"
        fill="#9C5630"
        opacity="0.55"
      />
      {/* White blaze hint */}
      <path
        d="M 70 50 L 38 82 L 43 85 L 74 54 Z"
        fill="#EDEDEF"
        opacity="0.55"
      />

      {/* Front Ear (near side) */}
      <g transform={`translate(100 42) rotate(${rightEarRotate})`}>
        <path
          d="M -7 6 C -9 -10, -4 -25, 0 -31 C 5 -25, 9 -10, 7 6 Z"
          fill="#7C3F20"
          stroke="#4F2612"
          strokeWidth="1"
        />
        <path
          d="M -3 1 C -3.5 -9, -2 -18, 0 -23 C 2 -18, 3.5 -9, 3 1 Z"
          fill="#D4A27E"
          opacity="0.7"
        />
      </g>

      {/* Eye */}
      <ellipse cx="75" cy={61 + browLift} rx="4" ry="3.2" fill="#181210" />
      <circle cx="76.2" cy={60 + browLift} r="1" fill="#FFFFFF" opacity="0.85" />
      {mood === 'PINNED' && (
        <path
          d="M 69 57 L 82 61"
          stroke="#2A1610"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}

      {/* Nostril & mouth expression */}
      <ellipse cx="38" cy="87" rx="3.2" ry="2.2" fill="#2A1812" />
      <path
        d={`M 32 95 Q 40 ${97 + muzzleRelax} 48 ${94 + muzzleRelax}`}
        fill="none"
        stroke="#2E1A13"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Subtle motion indicator arc for pinned ears */}
      {mood === 'PINNED' && (
        <path
          d="M 110 24 Q 124 22 134 32"
          fill="none"
          stroke="#E11D48"
          strokeWidth="2"
          strokeDasharray="3 3"
          strokeLinecap="round"
        />
      )}
      {mood === 'LISTENING' && (
        <path
          d="M 112 22 A 10 10 0 0 1 120 30"
          fill="none"
          stroke="#B8892A"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function HorseEarsVisual() {
  const [selected, setSelected] = useState<EarMood>('RELAXED');
  const active =
    EAR_STATES.find((state) => state.id === selected) ?? EAR_STATES[0];

  return (
    <div className="rounded-xl border border-[#E5E5EA] bg-white p-5 sm:p-6 dark:border-[#1C1C1C] dark:bg-[#0B0B0B]">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-[#0A0A0A] dark:text-[#F5F5F7]">
          Panduan Visual Ekspresi Telinga Kuda
        </h3>
        <p className="text-xs text-[#5F5F5F] dark:text-[#9A9A9A]">
          Pilih kondisi telinga untuk mengenali perasaan kuda dan sikap yang tepat.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {EAR_STATES.map((state) => {
          const isSelected = state.id === selected;
          return (
            <button
              key={state.id}
              type="button"
              onClick={() => setSelected(state.id)}
              className={`flex flex-col items-center rounded-xl border p-3.5 text-center transition-colors ${
                isSelected
                  ? 'border-[#0A0A0A] bg-[#F0F0F2] dark:border-amber-500 dark:bg-[#1D1D1D]'
                  : 'border-[#E8E8ED] bg-[#FAFAFA] hover:border-[#A87B1F] dark:border-[#1C1C1C] dark:bg-[#050505] dark:hover:border-amber-500/60'
              }`}
            >
              <EarSilhouette mood={state.id} />
              <div className="mt-2 text-sm font-semibold text-[#0A0A0A] dark:text-[#F5F5F7]">
                {state.label}
              </div>
              <div className={`text-[11px] font-medium ${state.toneClass}`}>
                {state.signal}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-[#E8E8ED] dark:border-[#161616] grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-7">
          <div className={`text-xs font-semibold ${active.toneClass}`}>
            {active.signal}
          </div>
          <p className="mt-1 text-sm leading-relaxed text-[#404040] dark:text-[#C7C7CC]">
            {active.meaning}
          </p>
        </div>
        <div className="sm:col-span-5 rounded-lg bg-[#F0F0F2] p-3.5 text-xs leading-relaxed text-[#363636] dark:bg-[#050505] dark:text-[#C7C7CC]">
          <strong className="block text-[#0A0A0A] dark:text-amber-300 mb-1">
            Tindakan Terbaik
          </strong>
          {active.action}
        </div>
      </div>
    </div>
  );
}
