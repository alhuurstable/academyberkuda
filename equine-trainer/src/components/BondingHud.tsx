import {
  ArrowRight,
  ArrowUp,
  Check,
  Hand,
  Heart,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { BondingHudSnapshot, BondingStep, TreatType } from '../game/types';

interface BondingHudProps {
  hud: BondingHudSnapshot;
  muted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
  onSelectTreat: (treat: TreatType) => void;
  onActionHold: (pressed: boolean) => void;
  onQuickAction: () => void;
}

const STEPS: { id: BondingStep; label: string }[] = [
  { id: 'APPROACH', label: '1. Dekati' },
  { id: 'PET', label: '2. Usap' },
  { id: 'FEED', label: '3. Makan' },
  { id: 'MOUNT', label: '4. Naik' },
];

export function BondingHud({
  hud,
  muted,
  onPause,
  onToggleMute,
  onSelectTreat,
  onActionHold,
  onQuickAction,
}: BondingHudProps) {
  const moodLabel =
    hud.horseMood === 'HAPPY'
      ? 'Senang'
      : hud.horseMood === 'RELAXED'
        ? 'Tenang'
        : hud.horseMood === 'CURIOUS'
          ? 'Penasaran'
          : 'Waspada';

  const holdProps = {
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      onActionHold(true);
    },
    onPointerUp: () => onActionHold(false),
    onPointerLeave: () => onActionHold(false),
    onPointerCancel: () => onActionHold(false),
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-2.5 sm:p-5">
      {/* Top Perimeter Status */}
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          {/* Top-Left: 4-Step Bonding Trail */}
          <div className="min-w-0 flex-1 sm:flex-none rounded-xl bg-[#09140E]/82 backdrop-blur-md border border-[#EAE3D5]/16 px-3 py-2 sm:px-3.5 sm:py-2.5 text-[#FAF8F4] sm:min-w-[320px]">
            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
              {STEPS.map((st, idx) => {
                const done = idx + 1 < hud.stepIndex;
                const active = idx + 1 === hud.stepIndex;
                return (
                  <span
                    key={st.id}
                    className={`inline-flex items-center gap-1 font-medium whitespace-nowrap ${
                      done
                        ? 'text-emerald-300'
                        : active
                          ? 'text-amber-300 font-semibold'
                          : 'text-[#9CA3AF]'
                    }`}
                  >
                    {done && <Check className="h-3 w-3 shrink-0" />}
                    <span>{st.label}</span>
                  </span>
                );
              })}
            </div>

            <div className="mt-2 h-1.5 w-full rounded-full bg-[#FAF8F4]/15 overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-[width] duration-75"
                style={{ width: `${hud.stepProgress}%` }}
              />
            </div>

            <div className="mt-1.5 text-[11px] sm:text-xs text-[#E6E0D4] leading-snug">
              {hud.instruction}
            </div>
          </div>

          {/* Top-Right: Trust, Mood, Score & Utilities */}
          <div className="flex items-start gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden sm:flex rounded-xl bg-[#09140E]/82 backdrop-blur-md border border-[#EAE3D5]/16 px-3.5 py-2.5 text-[#FAF8F4] items-center gap-4 text-sm">
              <div>
                <div className="text-[11px] text-[#BFB8AA]">Kepercayaan</div>
                <div className="font-mono-tabular font-semibold text-base leading-tight text-amber-300 inline-flex items-center gap-1">
                  <Heart className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>{hud.trust}%</span>
                </div>
              </div>
              <div className="h-7 w-px bg-[#FAF8F4]/15" />
              <div>
                <div className="text-[11px] text-[#BFB8AA]">Suasana Kuda</div>
                <div className="font-semibold text-sm leading-tight text-emerald-300">
                  {moodLabel}
                </div>
              </div>
              <div className="h-7 w-px bg-[#FAF8F4]/15" />
              <div>
                <div className="text-[11px] text-[#BFB8AA]">Skor</div>
                <div className="font-mono-tabular font-semibold text-base leading-tight">
                  {hud.score.toLocaleString('id-ID')}
                </div>
              </div>
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}
                className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl border border-[#EAE3D5]/16 bg-[#09140E]/82 backdrop-blur-md text-[#FAF8F4] hover:border-amber-500/70 transition-colors"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onPause}
                aria-label="Jeda latihan"
                className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl border border-[#EAE3D5]/16 bg-[#09140E]/82 backdrop-blur-md text-[#FAF8F4] hover:border-amber-500/70 transition-colors"
              >
                <Pause className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Compact Trust Strip */}
        <div className="flex sm:hidden items-center justify-between gap-2 rounded-lg bg-[#09140E]/82 backdrop-blur-md border border-[#EAE3D5]/16 px-3 py-1.5 text-[11px] text-[#FAF8F4]">
          <span className="font-mono-tabular text-amber-300">
            Kepercayaan <strong>{hud.trust}%</strong>
          </span>
          <span className="text-[#BFB8AA]">·</span>
          <span className="text-emerald-300">{moodLabel}</span>
          <span className="text-[#BFB8AA]">·</span>
          <span className="font-mono-tabular">
            Skor <strong>{hud.score.toLocaleString('id-ID')}</strong>
          </span>
        </div>
      </div>

      {/* Bottom Step-Specific Action Controls */}
      <div className="flex items-end justify-center sm:justify-between gap-3">
        {hud.step === 'APPROACH' && (
          <div className="pointer-events-auto flex w-full sm:w-auto items-center justify-center gap-3">
            <button
              type="button"
              {...holdProps}
              className="touch-none select-none flex h-12 w-full sm:w-auto px-6 items-center justify-center gap-2 rounded-xl border border-amber-500/60 bg-amber-700 text-sm font-semibold text-[#FAF8F4] hover:bg-amber-600 active:bg-amber-600 transition-colors whitespace-nowrap"
            >
              <span>Tahan: Langkah Pelan</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {hud.step === 'PET' && (
          <div className="pointer-events-auto flex w-full sm:w-auto items-center justify-center gap-3">
            <button
              type="button"
              {...holdProps}
              className="touch-none select-none flex h-12 w-full sm:w-auto px-6 items-center justify-center gap-2 rounded-xl border border-amber-500/60 bg-amber-700 text-sm font-semibold text-[#FAF8F4] hover:bg-amber-600 active:bg-amber-600 transition-colors whitespace-nowrap"
            >
              <Hand className="h-4 w-4" />
              <span>Tahan: Usap Lembut</span>
            </button>
          </div>
        )}

        {hud.step === 'FEED' && (
          <div className="pointer-events-auto flex w-full sm:w-auto flex-wrap items-center justify-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl bg-[#09140E]/84 backdrop-blur-md border border-[#EAE3D5]/16 p-1">
              <button
                type="button"
                onClick={() => onSelectTreat('CARROT')}
                className={`h-10 px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  hud.selectedTreat === 'CARROT'
                    ? 'bg-amber-600 text-[#FAF8F4]'
                    : 'text-[#D6D0C4] hover:text-[#FAF8F4]'
                }`}
              >
                Wortel
              </button>
              <button
                type="button"
                onClick={() => onSelectTreat('APPLE')}
                className={`h-10 px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  hud.selectedTreat === 'APPLE'
                    ? 'bg-amber-600 text-[#FAF8F4]'
                    : 'text-[#D6D0C4] hover:text-[#FAF8F4]'
                }`}
              >
                Apel
              </button>
            </div>

            <button
              type="button"
              onClick={onQuickAction}
              className="touch-none select-none flex h-12 px-5 items-center justify-center gap-2 rounded-xl border border-amber-500/60 bg-amber-700 text-sm font-semibold text-[#FAF8F4] hover:bg-amber-600 active:bg-amber-600 transition-colors whitespace-nowrap"
            >
              <span>
                Suapi Kuda ({hud.treatsGiven}/{hud.treatsNeeded})
              </span>
            </button>
          </div>
        )}

        {hud.step === 'MOUNT' && (
          <div className="pointer-events-auto flex w-full sm:w-auto items-center justify-center gap-3">
            <button
              type="button"
              {...holdProps}
              className="touch-none select-none flex h-12 w-full sm:w-auto px-6 items-center justify-center gap-2 rounded-xl border border-amber-500/60 bg-amber-700 text-sm font-semibold text-[#FAF8F4] hover:bg-amber-600 active:bg-amber-600 transition-colors whitespace-nowrap"
            >
              <ArrowUp className="h-4 w-4" />
              <span>Tahan: Naik ke Pelana</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
