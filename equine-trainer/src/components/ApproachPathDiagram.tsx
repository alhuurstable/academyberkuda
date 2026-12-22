import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ApproachStep {
  number: number;
  title: string;
  tip: string;
  x: number;
  y: number;
}

const STEPS: ApproachStep[] = [
  {
    number: 1,
    title: 'Berhenti & Sapa',
    tip: 'Berdiri sekitar 2,5 meter di depan-samping. Panggil lembut agar kuda melihat Anda lebih dulu.',
    x: 54,
    y: 52,
  },
  {
    number: 2,
    title: 'Jalan Melengkung 45°',
    tip: 'Berjalanlah melengkung menuju bahu kiri — hindari lurus tepat ke hidung atau ke belakang ekor.',
    x: 84,
    y: 92,
  },
  {
    number: 3,
    title: 'Bahu Rileks',
    tip: 'Turunkan bahu dan jangan menatap mata kuda tajam terus-menerus agar ia merasa tenang.',
    x: 112,
    y: 120,
  },
  {
    number: 4,
    title: 'Biarkan Mengendus',
    tip: 'Ulurkan punggung tangan perlahan. Biarkan kuda mengenali aroma Anda tanpa memaksa.',
    x: 136,
    y: 124,
  },
  {
    number: 5,
    title: 'Sentuh Bahu / Leher',
    tip: 'Awali usapan lembut dan mantap di bahu atau sisi leher sebelum beralih ke wajah.',
    x: 150,
    y: 136,
  },
];

export function ApproachPathDiagram() {
  const [stepIdx, setStepIdx] = useState(0);
  const current = STEPS[stepIdx] ?? STEPS[0];

  return (
    <div className="rounded-xl border border-[#E5E5EA] bg-white p-5 sm:p-6 dark:border-[#1C1C1C] dark:bg-[#0B0B0B]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-semibold text-[#0A0A0A] dark:text-[#F5F5F7]">
            Simulasi Jalur Pendekatan Bahu Kiri 45°
          </h3>
          <p className="text-xs text-[#5F5F5F] dark:text-[#9A9A9A]">
            Ikuti urutan langkah 1–5 untuk melihat posisi berdiri penunggang terhadap kuda.
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            aria-label="Langkah sebelumnya"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5EA] bg-[#FAFAFA] text-[#0A0A0A] disabled:opacity-40 dark:border-[#1C1C1C] dark:bg-[#050505] dark:text-[#F5F5F7]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono-tabular text-xs font-semibold px-1.5 text-[#0A0A0A] dark:text-[#F5F5F7]">
            {current.number}/5
          </span>
          <button
            type="button"
            disabled={stepIdx === STEPS.length - 1}
            onClick={() => setStepIdx((i) => Math.min(STEPS.length - 1, i + 1))}
            aria-label="Langkah berikutnya"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5EA] bg-[#FAFAFA] text-[#0A0A0A] disabled:opacity-40 dark:border-[#1C1C1C] dark:bg-[#050505] dark:text-[#F5F5F7]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Top-down Approach SVG */}
        <div className="md:col-span-7 flex justify-center rounded-xl bg-[#F0F0F2] p-4 border border-[#E8E8ED] dark:bg-[#050505] dark:border-[#1C1C1C]">
          <svg
            viewBox="0 0 360 270"
            className="w-full max-w-[360px] h-auto select-none"
            role="img"
            aria-label="Diagram urutan mendekati kuda dari sudut bahu kiri 45 derajat"
          >
            {/* Safe approach arc zone */}
            <path
              d="M 192 122 L 42 36 A 168 168 0 0 0 42 204 L 192 142 Z"
              fill="#10B981"
              fillOpacity="0.14"
              stroke="#10B981"
              strokeOpacity="0.4"
              strokeWidth="1"
            />
            {/* Front blind spot */}
            <path
              d="M 192 86 L 166 22 A 70 70 0 0 1 218 22 Z"
              fill="#B8892A"
              fillOpacity="0.22"
              stroke="#B8892A"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
            <text
              x="192"
              y="44"
              textAnchor="middle"
              className="fill-[#6B4D10] dark:fill-[#E6C97A] text-[9px] font-semibold"
            >
              Jangan lurus
            </text>

            {/* Rear blind spot */}
            <path
              d="M 192 190 L 158 254 A 74 74 0 0 0 226 254 Z"
              fill="#DC2626"
              fillOpacity="0.2"
              stroke="#DC2626"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
            <text
              x="192"
              y="240"
              textAnchor="middle"
              className="fill-[#991B1B] dark:fill-[#FCA5A5] text-[9px] font-semibold"
            >
              Hindari belakang
            </text>

            {/* Curved recommended approach guide */}
            <path
              d="M 54 52 Q 86 116 150 136"
              fill="none"
              stroke="#343434"
              strokeWidth="3"
              strokeDasharray="6 4"
              strokeLinecap="round"
            />

            {/* Horse top-down silhouette */}
            <g>
              <path d="M 188 182 Q 192 208 196 182 Z" fill="#271710" />
              <ellipse cx="192" cy="144" rx="22" ry="40" fill="#7C3F20" />
              <ellipse cx="192" cy="142" rx="13" ry="26" fill="#9C5630" />
              <ellipse cx="192" cy="108" rx="11" ry="15" fill="#7C3F20" />
              <rect x="190" y="96" width="4" height="22" fill="#271710" />
              <ellipse cx="192" cy="88" rx="9" ry="13" fill="#7C3F20" />
              <rect x="190" y="79" width="4" height="12" rx="2" fill="#EDEDEF" />
              <ellipse
                cx="184"
                cy="92"
                rx="3"
                ry="6"
                transform="rotate(-18 184 92)"
                fill="#7C3F20"
              />
              <ellipse
                cx="200"
                cy="92"
                rx="3"
                ry="6"
                transform="rotate(18 200 92)"
                fill="#7C3F20"
              />
            </g>

            {/* Numbered Step Waypoints */}
            {STEPS.map((st, idx) => {
              const isActive = idx === stepIdx;
              const isPassed = idx < stepIdx;
              return (
                <g
                  key={st.number}
                  className="cursor-pointer"
                  onClick={() => setStepIdx(idx)}
                >
                  <circle
                    cx={st.x}
                    cy={st.y}
                    r={isActive ? 13 : 9}
                    fill={
                      isActive
                        ? '#A87B1F'
                        : isPassed
                          ? '#343434'
                          : '#252525'
                    }
                    stroke="#FFFFFF"
                    strokeWidth={isActive ? 2.5 : 1.5}
                    className="transition-all duration-200"
                  />
                  <text
                    x={st.x}
                    y={st.y + 3.5}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={isActive ? 11 : 9}
                    fontWeight="700"
                  >
                    {st.number}
                  </text>
                </g>
              );
            })}

            {/* Label 45° */}
            <text
              x="286"
              y="138"
              textAnchor="middle"
              className="fill-[#5F5F5F] dark:fill-[#9A9A9A] text-[10px] font-medium"
            >
              Sisi Kanan
            </text>
          </svg>
        </div>

        {/* Step List */}
        <div className="md:col-span-5 space-y-1.5">
          {STEPS.map((st, idx) => {
            const active = idx === stepIdx;
            return (
              <button
                key={st.number}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`w-full text-left rounded-lg border px-3.5 py-2.5 transition-colors ${
                  active
                    ? 'border-[#0A0A0A] bg-[#F0F0F2] dark:border-amber-500 dark:bg-[#1D1D1D]'
                    : 'border-[#E8E8ED] bg-[#FAFAFA] hover:border-[#A87B1F] dark:border-[#1C1C1C] dark:bg-[#050505]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono-tabular text-[11px] font-bold ${
                      active
                        ? 'bg-amber-700 text-[#FFFFFF]'
                        : 'bg-[#E5E5EA] text-[#363636] dark:bg-[#1C1C1C] dark:text-[#C7C7CC]'
                    }`}
                  >
                    {st.number}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-[#0A0A0A] dark:text-[#F5F5F7]">
                    {st.title}
                  </span>
                </div>
                {active && (
                  <p className="mt-1.5 pl-7 text-xs leading-relaxed text-[#404040] dark:text-[#C7C7CC]">
                    {st.tip}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
