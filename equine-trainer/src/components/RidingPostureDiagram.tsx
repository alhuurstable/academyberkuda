import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { ACADEMY_IMAGES } from '../data/curriculum';

type PostureMode = 'BALANCED' | 'TWO_POINT' | 'UPRIGHT';

interface PostureInfo {
  id: PostureMode;
  label: string;
  useCase: string;
  description: string;
  torsoAngle: number;
  hipOffsetX: number;
  hipOffsetY: number;
}

const POSTURES: PostureInfo[] = [
  {
    id: 'BALANCED',
    label: 'Duduk Seimbang',
    useCase: 'Walk · Trot · Canter',
    description:
      'Bahu, pinggul, dan tumit membentuk satu garis lurus tegak lurus dengan tanah. Berat badan menyatu di tengah pelana.',
    torsoAngle: 4,
    hipOffsetX: 0,
    hipOffsetY: 0,
  },
  {
    id: 'TWO_POINT',
    label: 'Condong (Two-Point)',
    useCase: 'Gallop · Mendekati Lompatan',
    description:
      'Pinggul sedikit terangkat dari pelana, punggung condong ke depan mengikuti gerak leher kuda sementara tumit tetap turun.',
    torsoAngle: 36,
    hipOffsetX: 6,
    hipOffsetY: -10,
  },
  {
    id: 'UPRIGHT',
    label: 'Tegak (Tahan)',
    useCase: 'Air · Menurunkan Tempo',
    description:
      'Bahu sedikit dibuka lebih tegak ke belakang untuk memberi sinyal lembut menahan kekang dan menstabilkan langkah.',
    torsoAngle: -16,
    hipOffsetX: -3,
    hipOffsetY: 1,
  },
];

function PostureStickFigure({ info }: { info: PostureInfo }) {
  const hipX = 110 + info.hipOffsetX;
  const hipY = 82 + info.hipOffsetY;
  const rad = ((info.torsoAngle - 90) * Math.PI) / 180;
  const shoulderX = hipX + Math.cos(rad) * 34;
  const shoulderY = hipY + Math.sin(rad) * 34;
  const headX = shoulderX + Math.cos(rad) * 14;
  const headY = shoulderY + Math.sin(rad) * 14;

  const kneeX = 128;
  const kneeY = 98;
  const heelX = 110;
  const heelY = 132;
  const handX = shoulderX + (info.id === 'TWO_POINT' ? 28 : 22);
  const handY = shoulderY + (info.id === 'TWO_POINT' ? 16 : 22);

  return (
    <svg
      viewBox="0 0 220 156"
      className="w-full max-w-[220px] h-auto"
      role="img"
      aria-label={`Diagram postur berkuda: ${info.label}`}
    >
      {/* Saddle contour */}
      <path
        d="M 80 86 Q 112 96 144 82"
        fill="none"
        stroke="#78350F"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Horse back line */}
      <path
        d="M 46 98 C 80 94, 146 90, 186 68"
        fill="none"
        stroke="#7C3F20"
        strokeWidth="12"
        strokeLinecap="round"
        opacity="0.3"
      />
      {/* Vertical gravity line reference */}
      <line
        x1="110"
        y1="14"
        x2="110"
        y2="146"
        stroke="#D97706"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        opacity="0.7"
      />

      {/* Legs */}
      <path
        d={`M ${hipX} ${hipY} L ${kneeX} ${kneeY} L ${heelX} ${heelY}`}
        fill="none"
        stroke="#12271C"
        className="dark:stroke-[#E6DFD1]"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Boot toe angled slightly up (heel down) */}
      <line
        x1={heelX - 4}
        y1={heelY + 2}
        x2={heelX + 14}
        y2={heelY - 4}
        stroke="#12271C"
        className="dark:stroke-[#E6DFD1]"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Torso */}
      <line
        x1={hipX}
        y1={hipY}
        x2={shoulderX}
        y2={shoulderY}
        stroke="#047857"
        strokeWidth="7"
        strokeLinecap="round"
      />
      {/* Arm & rein line */}
      <path
        d={`M ${shoulderX} ${shoulderY} L ${handX - 10} ${handY - 6} L ${handX} ${handY}`}
        fill="none"
        stroke="#065F46"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1={handX}
        y1={handY}
        x2="188"
        y2="70"
        stroke="#92400E"
        strokeWidth="1.5"
      />

      {/* Head & Helmet */}
      <circle cx={headX} cy={headY} r="9" fill="#E5B994" />
      <path
        d={`M ${headX - 10} ${headY - 1} A 10 10 0 0 1 ${headX + 10} ${headY - 1} Z`}
        fill="#1E293B"
      />

      {/* Joint alignment dots */}
      <circle cx={shoulderX} cy={shoulderY} r="3" fill="#F59E0B" />
      <circle cx={hipX} cy={hipY} r="3" fill="#F59E0B" />
      <circle cx={heelX} cy={heelY} r="3" fill="#F59E0B" />
    </svg>
  );
}

export function RidingPostureDiagram() {
  const [showOverlay, setShowOverlay] = useState(true);
  const [mode, setMode] = useState<PostureMode>('BALANCED');
  const active = POSTURES.find((p) => p.id === mode) ?? POSTURES[0];

  return (
    <div className="space-y-4">
      {/* Real Side-Profile Alignment Photo with Toggleable Vertical Line */}
      <div className="rounded-xl border border-[#E2DDD3] bg-white p-5 sm:p-6 dark:border-[#23382C] dark:bg-[#132018]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-[#12271C] dark:text-[#F3F0E8]">
              Garis Keseimbangan Vertikal di Atas Pelana
            </h3>
            <p className="text-xs text-[#5E655E] dark:text-[#9AA398]">
              Telinga, bahu, pinggul, dan tumit harus sejajar dalam satu garis tegak lurus.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowOverlay((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#12271C] hover:border-[#B45309] transition-colors dark:border-[#2A4234] dark:bg-[#0F1B14] dark:text-[#EAE3D5]"
          >
            {showOverlay ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                <span>Sembunyikan Garis</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>Tampilkan Garis</span>
              </>
            )}
          </button>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-[#E2DDD3] bg-[#0B1610] aspect-[16/9] dark:border-[#23382C]">
          <img
            src={ACADEMY_IMAGES.balancedSeat}
            alt="Postur duduk berkuda seimbang: garis lurus telinga, bahu, pinggul, dan tumit"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />

          {showOverlay && (
            <svg
              viewBox="0 0 100 56.25"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {/* Main vertical plumb line aligned through rider ear -> shoulder -> hip -> heel */}
              <line
                x1="52.6"
                y1="5.5"
                x2="50.8"
                y2="37.5"
                stroke="#F59E0B"
                strokeWidth="0.45"
                strokeDasharray="1.2 0.8"
              />
              {[
                { cx: 52.7, cy: 8.5, label: 'Telinga' },
                { cx: 53.0, cy: 15.2, label: 'Bahu' },
                { cx: 52.3, cy: 23.6, label: 'Pinggul' },
                { cx: 50.8, cy: 35.0, label: 'Tumit' },
              ].map((pt) => (
                <g key={pt.label}>
                  <circle
                    cx={pt.cx}
                    cy={pt.cy}
                    r="0.95"
                    fill="#F59E0B"
                    stroke="#070E0A"
                    strokeWidth="0.3"
                  />
                  <rect
                    x={pt.cx + 1.8}
                    y={pt.cy - 1.6}
                    width="11.5"
                    height="3.2"
                    rx="0.8"
                    fill="rgba(9,20,14,0.82)"
                  />
                  <text
                    x={pt.cx + 7.55}
                    y={pt.cy + 0.65}
                    textAnchor="middle"
                    fill="#FAF8F4"
                    fontSize="2.1"
                    fontWeight="600"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          )}
        </div>
      </div>

      {/* 3-Mode Interactive Posture Comparison */}
      <div className="rounded-xl border border-[#E2DDD3] bg-white p-5 sm:p-6 dark:border-[#23382C] dark:bg-[#132018]">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-[#12271C] dark:text-[#F3F0E8]">
            Perbandingan 3 Posisi Badan Saat Berkuda
          </h3>
          <p className="text-xs text-[#5E655E] dark:text-[#9AA398]">
            Klik tiap posisi untuk melihat perubahan titik berat badan terhadap garis lurus emas.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {POSTURES.map((p) => {
            const isSelected = p.id === mode;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setMode(p.id)}
                className={`flex flex-col items-center rounded-xl border p-3 text-center transition-colors ${
                  isSelected
                    ? 'border-[#12271C] bg-[#F5F2EB] dark:border-amber-500 dark:bg-[#192D21]'
                    : 'border-[#E8E3D9] bg-[#FAF9F6] hover:border-[#B45309] dark:border-[#23382C] dark:bg-[#0F1B14]'
                }`}
              >
                <PostureStickFigure info={p} />
                <div className="mt-1.5 text-sm font-semibold text-[#12271C] dark:text-[#F3F0E8]">
                  {p.label}
                </div>
                <div className="text-[11px] text-[#5E655E] dark:text-[#9AA398]">
                  {p.useCase}
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-4 pt-3 border-t border-[#E8E3D9] dark:border-[#1E3126] text-sm leading-relaxed text-[#3F4840] dark:text-[#C8C4B8]">
          <strong className="text-[#12271C] dark:text-amber-300">
            {active.label}:{' '}
          </strong>
          {active.description}
        </p>
      </div>
    </div>
  );
}
