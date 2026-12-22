import { ArrowLeft, Moon, Play, Star, Sun, Volume2, VolumeX } from 'lucide-react';
import { DRONE_LEVELS } from '../game/droneLevels';
import { LEVELS } from '../game/levels';
import type {
  DroneLevelConfig,
  GameMode,
  LevelConfig,
  ProgressData,
} from '../game/types';

interface TitleScreenProps {
  mode: GameMode;
  selectedSideLevelId: LevelConfig['id'];
  selectedDroneLevelId: DroneLevelConfig['id'];
  progress: ProgressData;
  muted: boolean;
  darkMode?: boolean;
  onSelectMode: (mode: GameMode) => void;
  onSelectSideLevel: (id: LevelConfig['id']) => void;
  onSelectDroneLevel: (id: DroneLevelConfig['id']) => void;
  onStart: () => void;
  onToggleMute: () => void;
  onToggleDarkMode?: () => void;
  onBackToAcademy?: () => void;
  embed?: boolean;
}

const MODE_TABS: Array<{ id: GameMode; label: string; kicker: string }> = [
  {
    id: 'BONDING',
    label: 'Bonding Kuda',
    kicker: 'ARENA SIMULASI · MODUL 01',
  },
  {
    id: 'SIDE',
    label: 'Lompat & Tempo',
    kicker: 'ARENA SIMULASI · MODUL 02',
  },
  {
    id: 'DRONE',
    label: 'Drone View',
    kicker: 'ARENA SIMULASI · MODUL 03',
  },
  {
    id: 'RIDER',
    label: 'Rider View',
    kicker: 'ARENA SIMULASI · MODUL 04',
  },
];

export function TitleScreen({
  mode,
  selectedSideLevelId,
  selectedDroneLevelId,
  progress,
  muted,
  darkMode = false,
  onSelectMode,
  onSelectSideLevel,
  onSelectDroneLevel,
  onStart,
  onToggleMute,
  onToggleDarkMode,
  onBackToAcademy,
  embed = false,
}: TitleScreenProps) {
  const activeSide =
    LEVELS.find((l) => l.id === selectedSideLevelId) ?? LEVELS[0];
  const activeDrone =
    DRONE_LEVELS.find((l) => l.id === selectedDroneLevelId) ?? DRONE_LEVELS[0];
  const activeTab = MODE_TABS.find((t) => t.id === mode) ?? MODE_TABS[0];

  const activeHeadline =
    mode === 'BONDING'
      ? 'Kandang Pagi'
      : mode === 'SIDE'
        ? activeSide.subtitle
        : mode === 'DRONE'
          ? `Drone · ${activeDrone.subtitle}`
          : `Rider · ${activeDrone.subtitle}`;

  const activeFocus =
    mode === 'BONDING'
      ? 'Mendekati · Mengusap Wajah · Memberi Makan · Naik ke Pelana'
      : mode === 'SIDE'
        ? activeSide.skillFocus
        : activeDrone.skillFocus;

  const scoreKeyPrefix = mode === 'RIDER' ? 'rider:' : '';
  const bondingBestScore = progress.bestScores['bonding-dasar'] ?? 0;
  const bondingBestStars = progress.bestStars['bonding-dasar'] ?? 0;

  return (
    <div className="absolute inset-0 z-20 overflow-y-auto bg-gradient-to-r from-[#000000]/92 via-[#000000]/72 to-[#000000]/20">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#000000]/80 via-transparent to-[#000000]/45" />

      <div className="relative min-h-full flex flex-col justify-between gap-5 p-4 sm:p-8 lg:px-12 lg:py-9">
        {/* Top Bar matching Academy Berkuda Landing Header */}
        <header className={`flex items-center gap-3 ${embed ? 'justify-end' : 'justify-between'}`}>
          {!embed && <button
            type="button"
            onClick={onBackToAcademy}
            className="flex flex-col items-start text-left focus-visible:outline-2 focus-visible:outline-amber-400 rounded-sm"
          >
            <span className="font-display text-xl sm:text-2xl font-bold tracking-tight leading-none text-[#FFFFFF]">
              Academy Berkuda
            </span>
            <span className="mt-1 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.16em] text-[#E8E8ED]/80">
              Al-Huur Stable, Kab. Bandung
            </span>
          </button>}

          <div className="flex items-center gap-2 shrink-0">
            {onBackToAcademy && !embed && (
              <button
                type="button"
                onClick={onBackToAcademy}
                className="inline-flex h-10 sm:h-11 items-center gap-1.5 rounded-lg border border-[#FFFFFF]/18 bg-[#000000]/78 backdrop-blur-md px-3.5 text-xs sm:text-sm font-semibold text-[#FFFFFF] hover:border-amber-500/70 hover:text-amber-300 transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Akademi</span>
              </button>
            )}
            {onToggleDarkMode && !embed && (
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label={
                  darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'
                }
                title={darkMode ? 'Mode Terang' : 'Mode Gelap'}
                className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg border border-[#FFFFFF]/18 bg-[#000000]/78 backdrop-blur-md text-[#FFFFFF] hover:border-amber-500/70 hover:text-amber-300 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                {darkMode ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}
              className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg border border-[#FFFFFF]/18 bg-[#000000]/78 backdrop-blur-md text-[#FFFFFF] hover:border-amber-500/70 hover:text-amber-300 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              {muted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        {/* Main Editorial Focal Content */}
        <div className="my-auto max-w-2xl">
          <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-amber-300/95">
            {activeTab.kicker}
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-[#FFFFFF] text-balance">
            {activeHeadline}
          </h1>
          <p className="mt-2.5 text-xs sm:text-base text-[#E5E5EA] leading-relaxed max-w-lg text-balance">
            {mode === 'BONDING'
              ? 'Bangun kepercayaan sebelum berkendara: dekati kuda dengan tenang, usap wajahnya, beri makan wortel atau apel, lalu naik ke pelana.'
              : mode === 'SIDE'
                ? 'Kuasai tempo bertahap Walk, Trot, Canter, hingga Gallop, tahan kekang di air, jaga posisi badan, dan lompati rintangan di Zona Tolak.'
                : mode === 'DRONE'
                  ? 'Latih kemudi belok halus kiri dan kanan dari sudut pandang atas dengan tombol Tarik Kiri/Kanan atau sensor miring HP.'
                  : 'Rasakan kendali langsung dari atas pelana sambil mengarahkan tali kekang melewati gerbang slalom dengan halus.'}
          </p>

          {/* Underline Mode Selector matching TopNav language */}
          {!embed && <div
            className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#FFFFFF]/16"
            role="tablist"
            aria-label="Pilih mode latihan berkuda"
          >
            {MODE_TABS.map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectMode(tab.id)}
                  className={`relative pb-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'text-[#FFFFFF]'
                      : 'text-[#E8E8ED]/65 hover:text-[#FFFFFF]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {active && (
                    <span className="absolute inset-x-0 -bottom-px h-0.5 bg-amber-500" />
                  )}
                </button>
              );
            })}
          </div>}

          {/* Translucent Glass Level Cards */}
          {mode === 'BONDING' ? (
            <div className="mt-4 max-w-md">
              <div className="rounded-xl p-3.5 sm:p-4 bg-[#000000]/78 backdrop-blur-md border border-amber-500/70 text-[#FFFFFF]">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold">
                    01. Bonding &amp; Kepercayaan Kuda
                  </span>
                  <span className="font-mono-tabular text-xs text-amber-300">
                    {bondingBestScore > 0
                      ? bondingBestScore.toLocaleString('id-ID')
                      : 'Baru'}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-[#C8C2B4]">
                  <span>4 Tahap: Dekati · Usap · Beri Makan · Naik</span>
                  <span className="flex items-center gap-0.5 text-amber-400">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`h-3.5 w-3.5 ${
                          n <= bondingBestStars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-[#FFFFFF]/25'
                        }`}
                      />
                    ))}
                  </span>
                </div>
              </div>
            </div>
          ) : mode === 'SIDE' ? (
            <div
              className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5"
              role="radiogroup"
              aria-label="Pilih tahap latihan lompat"
            >
              {LEVELS.map((lvl) => {
                const selected = lvl.id === selectedSideLevelId;
                const bestScore = progress.bestScores[lvl.id] ?? 0;
                const bestStars = progress.bestStars[lvl.id] ?? 0;

                return (
                  <button
                    key={lvl.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onSelectSideLevel(lvl.id)}
                    className={`text-left rounded-xl p-3 sm:p-3.5 border backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                      selected
                        ? 'bg-[#121212]/88 border-amber-500/80 text-[#FFFFFF]'
                        : 'bg-[#000000]/72 border-[#FFFFFF]/15 text-[#D2D2D7] hover:border-[#FFFFFF]/35 hover:text-[#FFFFFF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold leading-snug">
                        {lvl.title}
                      </span>
                      <span className="sm:hidden font-mono-tabular text-xs text-amber-300">
                        {bestScore > 0 ? bestScore.toLocaleString('id-ID') : ''}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#C8C2B4]">
                      <span>
                        {lvl.totalDistance} m · {lvl.obstacles.length} rintangan
                      </span>
                      <span className="flex sm:hidden items-center gap-0.5 text-amber-400">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`h-3 w-3 ${
                              n <= bestStars
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-[#FFFFFF]/25'
                            }`}
                          />
                        ))}
                      </span>
                    </div>
                    <div className="mt-2.5 hidden sm:flex items-center justify-between text-xs tabular-nums">
                      <span className="flex items-center gap-0.5 text-amber-400">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`h-3.5 w-3.5 ${
                              n <= bestStars
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-[#FFFFFF]/25'
                            }`}
                          />
                        ))}
                      </span>
                      <span className="font-mono-tabular text-[#E5E5EA]">
                        {bestScore > 0 ? bestScore.toLocaleString('id-ID') : 'Baru'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-lg"
              role="radiogroup"
              aria-label="Pilih tahap latihan belok"
            >
              {DRONE_LEVELS.map((lvl) => {
                const selected = lvl.id === selectedDroneLevelId;
                const key = `${scoreKeyPrefix}${lvl.id}`;
                const bestScore = progress.bestScores[key] ?? 0;
                const bestStars = progress.bestStars[key] ?? 0;

                return (
                  <button
                    key={lvl.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onSelectDroneLevel(lvl.id)}
                    className={`text-left rounded-xl p-3 sm:p-3.5 border backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                      selected
                        ? 'bg-[#121212]/88 border-amber-500/80 text-[#FFFFFF]'
                        : 'bg-[#000000]/72 border-[#FFFFFF]/15 text-[#D2D2D7] hover:border-[#FFFFFF]/35 hover:text-[#FFFFFF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold leading-snug">
                        {lvl.title}
                      </span>
                      <span className="sm:hidden font-mono-tabular text-xs text-amber-300">
                        {bestScore > 0 ? bestScore.toLocaleString('id-ID') : ''}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#C8C2B4]">
                      <span>{lvl.subtitle}</span>
                      <span className="flex sm:hidden items-center gap-0.5 text-amber-400">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`h-3 w-3 ${
                              n <= bestStars
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-[#FFFFFF]/25'
                            }`}
                          />
                        ))}
                      </span>
                    </div>
                    <div className="mt-2.5 hidden sm:flex items-center justify-between text-xs tabular-nums">
                      <span className="flex items-center gap-0.5 text-amber-400">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`h-3.5 w-3.5 ${
                              n <= bestStars
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-[#FFFFFF]/25'
                            }`}
                          />
                        ))}
                      </span>
                      <span className="font-mono-tabular text-[#E5E5EA]">
                        {bestScore > 0 ? bestScore.toLocaleString('id-ID') : 'Baru'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Primary CTA matching HeroSlider */}
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-lg bg-amber-700 px-7 py-3.5 text-sm sm:text-base font-semibold text-[#FFFFFF] hover:bg-amber-600 active:translate-y-px transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Mulai Latihan</span>
            </button>

            <div className="text-xs sm:text-sm text-[#E8E8ED]/85">
              <div className="font-medium text-[#FFFFFF]">Fokus Latihan</div>
              <div className="text-[#C8C2B4]">{activeFocus}</div>
            </div>
          </div>
        </div>

        {/* Single flat control-hint line */}
        <footer className="text-xs sm:text-sm text-[#E5E5EA]/80 font-medium tracking-wide">
          {mode === 'BONDING' ? (
            <span>
              Sentuh / Usap wajah kuda di layar, seret makanan, atau gunakan tombol panduan
            </span>
          ) : mode === 'SIDE' ? (
            <>
              <span className="hidden sm:inline">
                ↑↓ / WS Atur Tempo &nbsp;·&nbsp; ←→ / AD Posisi Badan &nbsp;·&nbsp; Spasi Lompat &nbsp;·&nbsp; Esc Jeda
              </span>
              <span className="sm:hidden">
                Gunakan tombol Pelan, Pacu, Condong &amp; Lompat di layar
              </span>
            </>
          ) : (
            <>
              <span className="hidden sm:inline">
                ←→ / AD Tarik Kiri-Kanan &nbsp;·&nbsp; ↑↓ / WS Atur Kecepatan &nbsp;·&nbsp; Esc Jeda
              </span>
              <span className="sm:hidden">
                Tekan Tarik Kiri/Kanan atau aktifkan Sensor Miring HP saat bermain
              </span>
            </>
          )}
        </footer>
      </div>
    </div>
  );
}
