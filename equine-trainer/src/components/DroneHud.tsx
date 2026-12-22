import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GAIT_INFO, GAIT_ORDER } from '../game/levels';
import type {
  DroneHudSnapshot,
  DroneVirtualInputs,
  Gait,
  TiltStatus,
} from '../game/types';

interface DroneHudProps {
  hud: DroneHudSnapshot;
  levelTitle: string;
  muted: boolean;
  tiltStatus: TiltStatus;
  tiltDeg: number;
  onToggleTilt: () => void;
  onPause: () => void;
  onToggleMute: () => void;
  onVirtualInput: (key: keyof DroneVirtualInputs, pressed: boolean) => void;
  onSelectGait: (gait: Gait) => void;
}

export function DroneHud({
  hud,
  levelTitle,
  muted,
  tiltStatus,
  tiltDeg,
  onToggleTilt,
  onPause,
  onToggleMute,
  onVirtualInput,
  onSelectGait,
}: DroneHudProps) {
  const holdProps = (key: keyof DroneVirtualInputs) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      onVirtualInput(key, true);
    },
    onPointerUp: () => onVirtualInput(key, false),
    onPointerLeave: () => onVirtualInput(key, false),
    onPointerCancel: () => onVirtualInput(key, false),
  });

  const turnBadge =
    hud.nextTurn === 'LEFT'
      ? { label: 'Belok Kiri', icon: 'left' as const }
      : hud.nextTurn === 'RIGHT'
        ? { label: 'Belok Kanan', icon: 'right' as const }
        : { label: 'Lurus', icon: 'straight' as const };

  const tiltLabel =
    tiltStatus === 'ACTIVE'
      ? `Miring ${tiltDeg}°`
      : tiltStatus === 'DENIED'
        ? 'Izin Ditolak'
        : tiltStatus === 'UNSUPPORTED'
          ? 'Tanpa Sensor'
          : 'Miring HP';

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-2.5 sm:p-5">
      {/* Top Perimeter Status Row */}
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          {/* Top-Left: Gates & Turn Guidance */}
          <div className="min-w-0 flex-1 sm:flex-none rounded-xl bg-[#09140E]/82 backdrop-blur-md border border-[#EAE3D5]/16 px-3 py-2 sm:px-3.5 sm:py-2.5 text-[#FAF8F4] sm:min-w-[260px]">
            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs text-[#D6D0C4]">
              <span className="font-medium truncate">{levelTitle}</span>
              <span className="font-mono-tabular text-[#FAF8F4] font-semibold shrink-0">
                Gerbang {hud.gatesCleared}/{hud.totalGates}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#FAF8F4]/15 overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-[width] duration-75"
                style={{ width: `${hud.progressPct}%` }}
              />
            </div>

            <div className="mt-1.5 sm:mt-2 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
              <span
                className={`font-medium ${
                  hud.onTrack ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {hud.onTrack ? 'Di Jalur' : 'Keluar Jalur'}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-amber-300 shrink-0">
                {turnBadge.icon === 'left' && <ArrowLeft className="h-3.5 w-3.5" />}
                {turnBadge.icon === 'right' && <ArrowRight className="h-3.5 w-3.5" />}
                {turnBadge.icon === 'straight' && <ArrowUp className="h-3.5 w-3.5" />}
                <span>
                  {turnBadge.label}
                  {hud.nextGateDist > 0 ? ` · ${hud.nextGateDist}m` : ''}
                </span>
              </span>
            </div>
          </div>

          {/* Top-Right: Telemetry + Tilt Sensor Toggle + Mute/Pause */}
          <div className="flex items-start gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden sm:flex rounded-xl bg-[#09140E]/82 backdrop-blur-md border border-[#EAE3D5]/16 px-3.5 py-2.5 text-[#FAF8F4] items-center gap-4 text-sm">
              <div>
                <div className="text-[11px] text-[#BFB8AA]">Skor</div>
                <div className="font-mono-tabular font-semibold text-base leading-tight">
                  {hud.score.toLocaleString('id-ID')}
                </div>
              </div>
              <div className="h-7 w-px bg-[#FAF8F4]/15" />
              <div>
                <div className="text-[11px] text-[#BFB8AA]">Selaras</div>
                <div className="font-mono-tabular font-semibold text-base leading-tight text-emerald-300">
                  {hud.harmony}%
                </div>
              </div>
              <div className="h-7 w-px bg-[#FAF8F4]/15" />
              <div>
                <div className="text-[11px] text-[#BFB8AA]">Salah</div>
                <div
                  className={`font-mono-tabular font-semibold text-base leading-tight ${
                    hud.faults > 0 ? 'text-rose-300' : 'text-[#FAF8F4]'
                  }`}
                >
                  {hud.faults}/{hud.maxFaults}
                </div>
              </div>
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleTilt}
                aria-label="Aktifkan atau matikan sensor miring HP"
                className={`flex h-10 sm:h-11 px-2.5 sm:px-3 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                  tiltStatus === 'ACTIVE'
                    ? 'bg-amber-700 border-amber-400 text-[#FAF8F4]'
                    : 'bg-[#09140E]/82 backdrop-blur-md border-[#EAE3D5]/16 text-[#FAF8F4] hover:border-amber-500/70'
                }`}
              >
                <Smartphone className="h-4 w-4 shrink-0" />
                <span>{tiltLabel}</span>
              </button>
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

        {/* Mobile Compact Telemetry & Stepped Gait Strip */}
        <div className="pointer-events-auto flex sm:hidden flex-col gap-1.5 rounded-lg bg-[#09140E]/82 backdrop-blur-md border border-[#EAE3D5]/16 px-3 py-1.5 text-[11px] text-[#FAF8F4]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-tabular">
              Skor <strong>{hud.score.toLocaleString('id-ID')}</strong>
            </span>
            <span className="text-[#BFB8AA]">·</span>
            <span>
              <strong>{GAIT_INFO[hud.gait].shortLabel}</strong>{' '}
              <span className="font-mono-tabular text-amber-300">{hud.gaitLevelPct}%</span>
            </span>
            <span className="text-[#BFB8AA]">·</span>
            <span className="font-mono-tabular text-emerald-300">{hud.harmony}%</span>
            <span className="text-[#BFB8AA]">·</span>
            <span className={`font-mono-tabular ${hud.faults > 0 ? 'text-rose-300' : ''}`}>
              Salah {hud.faults}/{hud.maxFaults}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {GAIT_ORDER.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onSelectGait(g)}
                className={`flex-1 rounded py-0.5 text-[10px] font-medium border transition-colors ${
                  hud.gait === g
                    ? 'bg-amber-600 border-amber-400 text-white'
                    : 'border-[#FAF8F4]/10 text-[#BFB8AA]'
                }`}
              >
                {GAIT_INFO[g].shortLabel}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tabular text-[#D6D0C4]">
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
      </div>

      {/* Bottom Rein Pull Controls & Live Steering Gauge */}
      <div className="flex items-end justify-between gap-2 sm:gap-4">
        {/* Bottom-Left: Tarik Kiri + Pace Down */}
        <div className="pointer-events-auto flex items-end gap-1.5">
          <button
            type="button"
            aria-label="Tarik kekang ke kiri"
            {...holdProps('pullLeft')}
            className="touch-none select-none flex h-14 px-4 sm:px-6 items-center justify-center gap-2 rounded-xl border border-[#EAE3D5]/22 bg-[#09140E]/84 backdrop-blur-md text-sm font-semibold text-[#FAF8F4] active:bg-amber-700 active:border-amber-400 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Tarik Kiri</span>
          </button>
          <button
            type="button"
            aria-label="Pelankan kuda"
            {...holdProps('brake')}
            className="touch-none select-none flex h-11 w-11 items-center justify-center rounded-xl border border-[#EAE3D5]/18 bg-[#09140E]/82 backdrop-blur-md text-[#FAF8F4] active:bg-amber-700 transition-colors"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
        </div>

        {/* Center Steering / Tilt Needle + Stepped Gait Presentation */}
        <div className="pointer-events-auto hidden md:flex flex-col items-center rounded-xl bg-[#09140E]/84 backdrop-blur-md border border-[#EAE3D5]/16 px-4 py-2 text-xs text-[#FAF8F4] min-w-[290px]">
          <div className="w-full flex items-center justify-between text-[11px] text-[#BFB8AA] mb-1">
            <span>Tarik Kiri</span>
            <span className="font-mono-tabular text-[#FAF8F4]">
              {GAIT_INFO[hud.gait].shortLabel} {hud.gaitLevelPct}% · {hud.speedKmh} km/j
            </span>
            <span>Tarik Kanan</span>
          </div>
          <div className="relative h-2 w-full rounded-full bg-[#FAF8F4]/15">
            <div
              className="absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-amber-400 transition-transform duration-75"
              style={{
                left: `calc(${((hud.steerInput + 1) / 2) * 100}% - 7px)`,
              }}
            />
          </div>
          <div className="mt-2 w-full flex items-center gap-1">
            {GAIT_ORDER.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onSelectGait(g)}
                className={`flex-1 rounded py-0.5 text-[11px] font-medium border transition-colors ${
                  hud.gait === g
                    ? 'bg-amber-600 border-amber-400 text-white'
                    : 'border-[#FAF8F4]/10 text-[#BFB8AA] hover:text-[#FAF8F4] hover:border-[#FAF8F4]/30'
                }`}
              >
                {GAIT_INFO[g].shortLabel}
              </button>
            ))}
          </div>
          <div className="mt-1.5 w-full flex items-center gap-2 text-[10px] font-mono-tabular text-[#D6D0C4]">
            <div className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-[#FAF8F4]/10">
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

        {/* Bottom-Right: Pace Up + Tarik Kanan */}
        <div className="pointer-events-auto flex items-end gap-1.5">
          <button
            type="button"
            aria-label="Percepat kuda"
            {...holdProps('accelerate')}
            className="touch-none select-none flex h-11 w-11 items-center justify-center rounded-xl border border-[#EAE3D5]/18 bg-[#09140E]/82 backdrop-blur-md text-[#FAF8F4] active:bg-amber-700 transition-colors"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Tarik kekang ke kanan"
            {...holdProps('pullRight')}
            className="touch-none select-none flex h-14 px-4 sm:px-6 items-center justify-center gap-2 rounded-xl border border-[#EAE3D5]/22 bg-[#09140E]/84 backdrop-blur-md text-sm font-semibold text-[#FAF8F4] active:bg-amber-700 active:border-amber-400 transition-colors whitespace-nowrap"
          >
            <span>Tarik Kanan</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
