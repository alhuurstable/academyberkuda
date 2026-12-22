import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GAIT_INFO, GAIT_ORDER } from '../game/levels';
import type { Gait, HudSnapshot, VirtualInputs } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  levelTitle: string;
  muted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
  onVirtualInput: (key: keyof VirtualInputs, pressed: boolean) => void;
  onSelectGait: (gait: Gait) => void;
  onJump: () => void;
}

export function GameHud({
  hud,
  levelTitle,
  muted,
  onPause,
  onToggleMute,
  onVirtualInput,
  onSelectGait,
  onJump,
}: GameHudProps) {
  const progressPct = Math.min(
    100,
    Math.max(0, (hud.distance / Math.max(1, hud.totalDistance)) * 100)
  );

  const currentIdx = GAIT_ORDER.indexOf(hud.gait);
  const targetIdx = GAIT_ORDER.indexOf(hud.targetGait);

  const tempoCue =
    currentIdx < targetIdx
      ? { label: 'Naikkan Tempo', icon: 'up' as const, ok: false }
      : currentIdx > targetIdx
        ? { label: 'Tahan Kekang', icon: 'down' as const, ok: false }
        : { label: 'Tempo Tepat', icon: 'ok' as const, ok: true };

  const postureLabel =
    hud.posture === 'TWO_POINT'
      ? 'Condong Lompat'
      : hud.posture === 'UPRIGHT'
        ? 'Tegak (Tahan)'
        : 'Seimbang';

  const holdProps = (key: keyof VirtualInputs) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      onVirtualInput(key, true);
    },
    onPointerUp: () => onVirtualInput(key, false),
    onPointerLeave: () => onVirtualInput(key, false),
    onPointerCancel: () => onVirtualInput(key, false),
  });

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-2.5 sm:p-5">
      {/* Top Perimeter Status Row (responsive, never overflows 360px phones) */}
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          {/* Top-Left: Course Progress & Target Gait */}
          <div className="min-w-0 flex-1 sm:flex-none rounded-xl bg-[#000000]/82 backdrop-blur-md border border-[#E8E8ED]/16 px-3 py-2 sm:px-3.5 sm:py-2.5 text-[#FFFFFF] sm:min-w-[270px]">
            <div className="flex items-center justify-between gap-2 sm:gap-4 text-[11px] sm:text-xs text-[#D2D2D7]">
              <span className="font-medium truncate">{levelTitle}</span>
              <span className="font-mono-tabular text-[#FFFFFF] font-semibold shrink-0">
                {hud.distance}/{hud.totalDistance} m
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#FFFFFF]/15 overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-[width] duration-75"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mt-1.5 sm:mt-2 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
              <span className="text-[#D2D2D7] truncate">
                Target: <strong className="text-[#FFFFFF]">{GAIT_INFO[hud.targetGait].shortLabel}</strong>
              </span>
              <span
                className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                  tempoCue.ok ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {tempoCue.icon === 'up' && <ArrowUp className="h-3.5 w-3.5" />}
                {tempoCue.icon === 'down' && <ArrowDown className="h-3.5 w-3.5" />}
                {tempoCue.icon === 'ok' && <Check className="h-3.5 w-3.5" />}
                <span>{tempoCue.label}</span>
              </span>
            </div>
          </div>

          {/* Top-Right: Desktop Metrics + Pause/Mute Controls */}
          <div className="flex items-start gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden sm:flex rounded-xl bg-[#000000]/82 backdrop-blur-md border border-[#E8E8ED]/16 px-3.5 py-2.5 text-[#FFFFFF] items-center gap-4 text-sm">
              <div>
                <div className="text-[11px] text-[#B8B8BD]">Skor</div>
                <div className="font-mono-tabular font-semibold text-base leading-tight">
                  {hud.score.toLocaleString('id-ID')}
                </div>
              </div>
              <div className="h-7 w-px bg-[#FFFFFF]/15" />
              <div>
                <div className="text-[11px] text-[#B8B8BD]">Selaras</div>
                <div className="font-mono-tabular font-semibold text-base leading-tight text-emerald-300">
                  {hud.harmony}%
                </div>
              </div>
              <div className="h-7 w-px bg-[#FFFFFF]/15" />
              <div>
                <div className="text-[11px] text-[#B8B8BD]">Salah</div>
                <div
                  className={`font-mono-tabular font-semibold text-base leading-tight ${
                    hud.faults > 0 ? 'text-rose-300' : 'text-[#FFFFFF]'
                  }`}
                >
                  {hud.faults}/{hud.maxFaults}
                </div>
              </div>
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}
                className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl border border-[#E8E8ED]/16 bg-[#000000]/82 backdrop-blur-md text-[#FFFFFF] hover:border-amber-500/70 transition-colors"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onPause}
                aria-label="Jeda latihan"
                className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl border border-[#E8E8ED]/16 bg-[#000000]/82 backdrop-blur-md text-[#FFFFFF] hover:border-amber-500/70 transition-colors"
              >
                <Pause className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Compact Telemetry Strip */}
        <div className="flex sm:hidden flex-col gap-1 rounded-lg bg-[#000000]/82 backdrop-blur-md border border-[#E8E8ED]/16 px-3 py-1.5 text-[11px] text-[#FFFFFF]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-tabular">
              Skor <strong>{hud.score.toLocaleString('id-ID')}</strong>
            </span>
            <span className="text-[#B8B8BD]">·</span>
            <span>
              <strong>{GAIT_INFO[hud.gait].shortLabel}</strong>{' '}
              <span className="font-mono-tabular text-amber-300">{hud.gaitLevelPct}%</span>
            </span>
            <span className="text-[#B8B8BD]">·</span>
            <span className="font-mono-tabular text-emerald-300">{hud.harmony}%</span>
            <span className="text-[#B8B8BD]">·</span>
            <span className={`font-mono-tabular ${hud.faults > 0 ? 'text-rose-300' : ''}`}>
              Salah {hud.faults}/{hud.maxFaults}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tabular text-[#D2D2D7]">
            <span>
              Trot <strong className="text-emerald-300">{hud.gaitBreakdown.trot}%</strong>
            </span>
            <span>
              Canter <strong className="text-amber-300">{hud.gaitBreakdown.canter}%</strong>
            </span>
            <span>
              Gallop <strong className="text-orange-300">{hud.gaitBreakdown.gallop}%</strong>
            </span>
          </div>
        </div>

        {/* Mobile Upcoming Obstacle Alert */}
        {hud.nextObstacle && (
          <div className="flex md:hidden items-center justify-between gap-2 rounded-lg bg-[#000000]/82 backdrop-blur-md border border-[#E8E8ED]/16 px-3 py-1 text-[11px]">
            <span
              className={`font-semibold ${
                hud.nextObstacle.inTakeoffZone ? 'text-amber-300' : 'text-[#FFFFFF]'
              }`}
            >
              {hud.nextObstacle.label} ({hud.nextObstacle.distanceAway} m)
            </span>
            <span className="text-[#D2D2D7] truncate">
              {hud.nextObstacle.inTakeoffZone
                ? 'Lompat Sekarang!'
                : hud.nextObstacle.hint}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Low-Profile Rider Strip & Touch Controls */}
      <div className="flex items-end justify-between gap-2 sm:gap-3">
        {/* Left Touch / Pointer Tempo & Posture Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Tahan kekang / pelankan"
            {...holdProps('brake')}
            className="touch-none select-none flex h-11 px-3 items-center justify-center gap-1 rounded-xl border border-[#E8E8ED]/18 bg-[#000000]/82 backdrop-blur-md text-xs font-semibold text-[#FFFFFF] active:bg-amber-700 transition-colors whitespace-nowrap"
          >
            <ArrowDown className="h-4 w-4" />
            <span>Pelan</span>
          </button>
          <button
            type="button"
            aria-label="Naikkan tempo"
            {...holdProps('accelerate')}
            className="touch-none select-none flex h-11 px-3 items-center justify-center gap-1 rounded-xl border border-[#E8E8ED]/18 bg-[#000000]/82 backdrop-blur-md text-xs font-semibold text-[#FFFFFF] active:bg-amber-700 transition-colors whitespace-nowrap"
          >
            <ArrowUp className="h-4 w-4" />
            <span>Pacu</span>
          </button>
          <button
            type="button"
            aria-label="Condong ke depan"
            {...holdProps('leanForward')}
            className="touch-none select-none flex h-11 px-3 items-center justify-center gap-1 rounded-xl border border-[#E8E8ED]/18 bg-[#000000]/82 backdrop-blur-md text-xs font-semibold text-[#FFFFFF] active:bg-amber-700 transition-colors whitespace-nowrap"
          >
            <ArrowRight className="h-4 w-4" />
            <span className="hidden sm:inline">Condong</span>
          </button>
        </div>

        {/* Center Compact Saddle Gauge (Desktop) */}
        <div className="pointer-events-auto hidden md:flex items-center gap-4 rounded-xl bg-[#000000]/84 backdrop-blur-md border border-[#E8E8ED]/16 px-4 py-2 text-xs text-[#FFFFFF]">
          <div className="min-w-[238px]">
            <div className="flex items-center justify-between gap-3 text-[11px] text-[#B8B8BD] mb-1">
              <span>
                Gaya: <strong className="text-[#FFFFFF]">{GAIT_INFO[hud.gait].shortLabel}</strong>{' '}
                <span className="font-mono-tabular text-amber-300">({hud.gaitLevelPct}%)</span>
              </span>
              <span className="font-mono-tabular text-[#D2D2D7]">{hud.speedKmh} km/j · {hud.speedPct}%</span>
            </div>
            <div className="flex items-center gap-1">
              {GAIT_ORDER.map((g) => {
                const isCurrent = hud.gait === g;
                const isTarget = hud.targetGait === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onSelectGait(g)}
                    className={`flex-1 px-2 py-0.5 rounded text-[11px] font-medium border transition-colors ${
                      isCurrent
                        ? isTarget
                          ? 'bg-emerald-600 border-emerald-400 text-white'
                          : 'bg-amber-600 border-amber-400 text-white'
                        : isTarget
                          ? 'border-emerald-400/70 text-emerald-300 hover:bg-emerald-950/60'
                          : 'border-[#FFFFFF]/10 text-[#B8B8BD] hover:text-[#FFFFFF] hover:border-[#FFFFFF]/30'
                    }`}
                  >
                    {GAIT_INFO[g].shortLabel}
                  </button>
                );
              })}
            </div>
            <div className="mt-1.5 flex items-center gap-2 text-[10px] font-mono-tabular text-[#D2D2D7]">
              <div className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-[#FFFFFF]/10">
                <div className="h-full bg-slate-400" style={{ width: `${hud.gaitBreakdown.walk}%` }} />
                <div className="h-full bg-emerald-500" style={{ width: `${hud.gaitBreakdown.trot}%` }} />
                <div className="h-full bg-amber-500" style={{ width: `${hud.gaitBreakdown.canter}%` }} />
                <div className="h-full bg-orange-500" style={{ width: `${hud.gaitBreakdown.gallop}%` }} />
              </div>
              <span className="shrink-0">
                <span className="text-emerald-300">T {hud.gaitBreakdown.trot}%</span>{' · '}
                <span className="text-amber-300">C {hud.gaitBreakdown.canter}%</span>{' · '}
                <span className="text-orange-300">G {hud.gaitBreakdown.gallop}%</span>
              </span>
            </div>
          </div>

          <div className="h-8 w-px bg-[#FFFFFF]/15" />

          <div className="w-36">
            <div className="flex items-center justify-between text-[11px] text-[#B8B8BD] mb-1.5">
              <span>Posisi</span>
              <span className="text-[#FFFFFF] font-medium">{postureLabel}</span>
            </div>
            <div className="relative h-2 rounded-full bg-[#FFFFFF]/15">
              <div
                className="absolute top-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-amber-400 transition-transform duration-75"
                style={{
                  left: `calc(${((hud.lean + 1) / 2) * 100}% - 6px)`,
                }}
              />
            </div>
          </div>

          {hud.nextObstacle && (
            <>
              <div className="h-8 w-px bg-[#FFFFFF]/15" />
              <div className="min-w-[165px]">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`font-semibold ${
                      hud.nextObstacle.inTakeoffZone
                        ? 'text-amber-300'
                        : 'text-[#FFFFFF]'
                    }`}
                  >
                    {hud.nextObstacle.label}
                  </span>
                  <span className="font-mono-tabular text-[#D2D2D7]">
                    {hud.nextObstacle.distanceAway} m
                  </span>
                </div>
                <div className="text-[11px] text-[#D2D2D7] truncate max-w-[190px]">
                  {hud.nextObstacle.inTakeoffZone
                    ? 'Zona Tolak — Lompat Sekarang!'
                    : hud.nextObstacle.hint}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Jump Button */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onJump();
            }}
            className={`touch-none select-none flex h-11 px-4 sm:px-5 items-center justify-center gap-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              hud.nextObstacle?.inTakeoffZone
                ? 'bg-amber-600 border-amber-300 text-[#FFFFFF]'
                : 'bg-[#000000]/82 backdrop-blur-md border-[#E8E8ED]/22 text-[#FFFFFF] hover:border-amber-500/70 active:bg-amber-700'
            }`}
          >
            <span>Lompat</span>
            <span className="hidden sm:inline text-[11px] opacity-80">(Spasi)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
