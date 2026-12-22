import { Home, Play, RotateCcw, Star, ArrowRight } from 'lucide-react';
import type { GamePhase, RunSummary } from '../game/types';

interface GameModalProps {
  phase: Extract<GamePhase, 'PAUSED' | 'VICTORY' | 'GAME_OVER'>;
  levelTitle: string;
  summary: RunSummary | null;
  hasNextLevel: boolean;
  onResume: () => void;
  onRestart: () => void;
  onNextLevel: () => void;
  onMainMenu: () => void;
}

export function GameModal({
  phase,
  levelTitle,
  summary,
  hasNextLevel,
  onResume,
  onRestart,
  onNextLevel,
  onMainMenu,
}: GameModalProps) {
  const isPause = phase === 'PAUSED';
  const isVictory = phase === 'VICTORY';

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-[#070707]/80 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-[#E8E8ED]/18 bg-[#0E0E0E]/96 backdrop-blur-md p-6 text-[#FFFFFF] shadow-2xl"
      >
        {/* Header */}
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300/90">
          Academy Berkuda · {levelTitle}
        </div>
        <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
          {isPause
            ? 'Latihan Dijeda'
            : isVictory
              ? 'Latihan Selesai!'
              : 'Kuda Kehilangan Ritme'}
        </h2>
        <p className="mt-1.5 text-sm text-[#D2D2D7]">
          {isPause
            ? 'Ambil napas sejenak sebelum melanjutkan lintasan.'
            : isVictory
              ? 'Anda berhasil menyelesaikan seluruh lintasan dengan kendali yang baik.'
              : 'Terlalu banyak kesalahan rintangan. Atur tempo dan perhatikan Zona Tolak.'}
        </p>

        {/* Results Breakdown (Victory / Game Over) */}
        {!isPause && summary && (
          <div className="mt-5 pt-4 border-t border-[#FFFFFF]/15">
            {isVictory && (
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs text-[#D2D2D7]">Penilaian Pelatih</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`h-5 w-5 ${
                        n <= summary.stars
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-[#FFFFFF]/20'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-sm">
              <div>
                <div className="text-xs text-[#B8B8BD]">Skor Akhir</div>
                <div className="font-mono-tabular text-lg font-semibold text-amber-300">
                  {summary.score.toLocaleString('id-ID')}
                  {summary.isNewBest && (
                    <span className="ml-2 text-xs font-sans font-medium text-emerald-300">
                      Rekor Baru
                    </span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#B8B8BD]">
                  {summary.mode === 'BONDING'
                    ? 'Kepercayaan'
                    : 'Keselarasan'}
                </div>
                <div className="font-mono-tabular text-lg font-semibold">
                  {summary.harmony}%
                </div>
              </div>
              <div>
                <div className="text-xs text-[#B8B8BD]">
                  {summary.mode === 'BONDING'
                    ? 'Tahap Selesai'
                    : summary.mode !== 'SIDE'
                      ? 'Gerbang Terlewati'
                      : 'Rintangan Terlewati'}
                </div>
                <div className="font-mono-tabular text-base font-semibold">
                  {summary.obstaclesCleared} / {summary.totalObstacles}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#B8B8BD]">
                  {summary.mode === 'BONDING'
                    ? 'Makanan Diberikan'
                    : summary.mode !== 'SIDE'
                      ? 'Kombo Tertinggi'
                      : 'Lompatan Sempurna'}
                </div>
                <div className="font-mono-tabular text-base font-semibold">
                  {summary.mode === 'BONDING'
                    ? `${summary.maxCombo} porsi`
                    : summary.mode !== 'SIDE'
                      ? `${summary.maxCombo}x`
                      : `${summary.perfectJumps} · Kombo ${summary.maxCombo}x`}
                </div>
              </div>
            </div>

            {summary.mode !== 'BONDING' && summary.gaitBreakdown && (
              <div className="mt-4 pt-3.5 border-t border-[#FFFFFF]/15">
                <div className="flex items-center justify-between text-xs text-[#B8B8BD] mb-2">
                  <span>Presentasi Gaya Berkuda</span>
                  <span className="font-mono-tabular text-[#D2D2D7]">
                    Walk {summary.gaitBreakdown.walk}%
                  </span>
                </div>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#FFFFFF]/10">
                  {summary.gaitBreakdown.walk > 0 && (
                    <div
                      className="h-full bg-slate-400"
                      style={{ width: `${summary.gaitBreakdown.walk}%` }}
                    />
                  )}
                  {summary.gaitBreakdown.trot > 0 && (
                    <div
                      className="h-full bg-emerald-500"
                      style={{ width: `${summary.gaitBreakdown.trot}%` }}
                    />
                  )}
                  {summary.gaitBreakdown.canter > 0 && (
                    <div
                      className="h-full bg-amber-500"
                      style={{ width: `${summary.gaitBreakdown.canter}%` }}
                    />
                  )}
                  {summary.gaitBreakdown.gallop > 0 && (
                    <div
                      className="h-full bg-orange-500"
                      style={{ width: `${summary.gaitBreakdown.gallop}%` }}
                    />
                  )}
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-xs font-mono-tabular">
                  <div className="flex items-center justify-between gap-1 text-emerald-300">
                    <span className="font-sans text-[#D2D2D7]">Trot</span>
                    <strong>{summary.gaitBreakdown.trot}%</strong>
                  </div>
                  <div className="flex items-center justify-between gap-1 text-amber-300">
                    <span className="font-sans text-[#D2D2D7]">Canter</span>
                    <strong>{summary.gaitBreakdown.canter}%</strong>
                  </div>
                  <div className="flex items-center justify-between gap-1 text-orange-300">
                    <span className="font-sans text-[#D2D2D7]">Gallop</span>
                    <strong>{summary.gaitBreakdown.gallop}%</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
          {isPause ? (
            <button
              type="button"
              onClick={onResume}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-amber-700 px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-amber-600 transition-colors whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Lanjutkan</span>
            </button>
          ) : isVictory && hasNextLevel ? (
            <button
              type="button"
              onClick={onNextLevel}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-amber-700 px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-amber-600 transition-colors whitespace-nowrap"
            >
              <span>Tahap Berikutnya</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={onRestart}
            className={`flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              !isPause && (!isVictory || !hasNextLevel)
                ? 'bg-amber-700 text-[#FFFFFF] hover:bg-amber-600'
                : 'border border-[#E8E8ED]/18 bg-[#161616] text-[#FFFFFF] hover:border-[#E8E8ED]/38'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Ulangi Latihan</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E8E8ED]/18 bg-transparent px-4 py-2.5 text-sm font-medium text-[#D2D2D7] hover:text-[#FFFFFF] hover:border-[#E8E8ED]/38 transition-colors whitespace-nowrap"
          >
            <Home className="h-4 w-4" />
            <span>Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
