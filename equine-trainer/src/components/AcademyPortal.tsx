import { useEffect, useRef } from 'react';
import { ArrowRight, CheckCircle2, Play, Star } from 'lucide-react';
import {
  ACADEMY_IMAGES,
  CURRICULUM_MODULES,
  HERO_SLIDES,
  type HeroSlide,
} from '../data/curriculum';
import type { GameMode, ProgressData } from '../game/types';
import { AcademyFooter } from './AcademyFooter';
import { EquipmentView } from './EquipmentView';
import { HeroSlider } from './HeroSlider';
import { LessonView } from './LessonView';
import { TopNav, type AcademyPage } from './TopNav';

interface AcademyPortalProps {
  page: AcademyPage;
  activeLessonId: string;
  progress: ProgressData;
  darkMode: boolean;
  embed?: boolean;
  onToggleDarkMode: () => void;
  onNavigate: (page: AcademyPage) => void;
  onOpenLesson: (lessonId: string) => void;
  onLaunchSimulator: (mode: GameMode) => void;
  onToggleLessonComplete: (lessonId: string, complete: boolean) => void;
  onSaveQuizScore: (lessonId: string, scorePct: number) => void;
  onResetProgress: () => void;
}

const SIMULATOR_CARDS: Array<{
  mode: GameMode;
  title: string;
  subtitle: string;
  description: string;
  scoreKey: string;
  image: string;
}> = [
  {
    mode: 'BONDING',
    title: 'Bonding Kuda',
    subtitle: '4 Tahap · Kandang Pagi',
    description:
      'Latih mendekati kuda dengan tenang, mengusap wajah, memberi wortel/apel dengan telapak rata, lalu naik ke pelana.',
    scoreKey: 'bonding-dasar',
    image: ACADEMY_IMAGES.approachBonding,
  },
  {
    mode: 'SIDE',
    title: 'Lompat & Tempo',
    subtitle: '3 Lintasan · Tampilan Samping',
    description:
      'Rasakan ritme Walk, Trot, Canter, dan Gallop bertahap dengan gerak kaki realistis, air, dan rintangan lompat.',
    scoreKey: 'dasar',
    image: ACADEMY_IMAGES.ridingGait,
  },
  {
    mode: 'DRONE',
    title: 'Drone View (Belok Slalom)',
    subtitle: '2 Lintasan · Kemudi Atas',
    description:
      'Latih tarikan kekang kiri dan kanan yang halus menggunakan tombol layar, keyboard, atau sensor miring HP.',
    scoreKey: 'slalom-dasar',
    image: ACADEMY_IMAGES.heroArena,
  },
  {
    mode: 'RIDER',
    title: 'Rider View (Dari Pelana)',
    subtitle: '2 Lintasan · Sudut Penunggang',
    description:
      'Nikmati sudut pandang langsung di belakang telinga kuda sambil menjaga tempo dan arah gerbang slalom.',
    scoreKey: 'rider:slalom-dasar',
    image: ACADEMY_IMAGES.tackRoom,
  },
];

export function AcademyPortal({
  page,
  activeLessonId,
  progress,
  darkMode,
  embed = false,
  onToggleDarkMode,
  onNavigate,
  onOpenLesson,
  onLaunchSimulator,
  onToggleLessonComplete,
  onSaveQuizScore,
  onResetProgress,
}: AcademyPortalProps) {
  const completed = progress.completedLessons ?? [];
  const quizScores = progress.quizScores ?? {};
  const completedCount = CURRICULUM_MODULES.filter((m) =>
    completed.includes(m.id)
  ).length;
  const totalModules = CURRICULUM_MODULES.length;
  const progressPct = Math.round((completedCount / Math.max(1, totalModules)) * 100);

  const nextUnread =
    CURRICULUM_MODULES.find((m) => !completed.includes(m.id)) ??
    CURRICULUM_MODULES[0];

  const activeLesson =
    CURRICULUM_MODULES.find((m) => m.id === activeLessonId) ??
    CURRICULUM_MODULES[0];

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [page, activeLessonId]);

  const handlePrimaryAction = () => {
    onOpenLesson(nextUnread.id);
  };

  const handleSlideAction = (slide: HeroSlide) => {
    if (slide.action === 'SIMULATOR') {
      onNavigate('SIMULATOR_HUB');
      return;
    }
    if (slide.action === 'EQUIPMENT') {
      onNavigate('EQUIPMENT');
      return;
    }
    onOpenLesson(slide.targetId ?? nextUnread.id);
  };

  return (
    <div
      ref={scrollRef}
      className="ab-root h-full w-full overflow-y-auto bg-[#F3F3F5] text-[#0A0A0A] transition-colors flex flex-col dark:bg-[#0D0D0D] dark:text-[#F5F5F7]"
    >
      {!embed && <TopNav
        page={page}
        hasProgress={completedCount > 0}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
        onNavigate={onNavigate}
        onPrimaryAction={handlePrimaryAction}
      />}

      <div className="flex-1">
        {page === 'HOME' && (
          <>
            {/* Exclusive Full-Bleed Photo Slider Landing Hero */}
            <HeroSlider slides={HERO_SLIDES} onAction={handleSlideAction} />

            {/* 4-Column Learning Path Strip */}
            <section className="mx-auto max-w-6xl px-4 sm:px-8 py-10">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    step: '01. Alat',
                    label: '10 perlengkapan dasar penunggang & kuda',
                  },
                  {
                    step: '02. Pendekatan',
                    label: 'Bahasa tubuh, titik buta, & arah bahu kiri',
                  },
                  {
                    step: '03. Bonding',
                    label: 'Usapan tenang, perawatan, & memberi makan aman',
                  },
                  {
                    step: '04. Praktik',
                    label: `${completedCount}/${totalModules} modul selesai (${progressPct}%)`,
                  },
                ].map((item) => (
                  <div key={item.step}>
                    <div className="text-sm font-semibold text-[#0A0A0A] dark:text-[#F5F5F7] tabular-nums">
                      {item.step}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#5F5F5F] dark:text-[#9A9A9A]">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Structured Curriculum Overview */}
            <section className="border-t border-[#E5E5EA] bg-white py-14 transition-colors dark:border-[#161616] dark:bg-[#050505]">
              <div className="mx-auto max-w-6xl px-4 sm:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E8E8ED] dark:border-[#1C1C1C]">
                  <div>
                    <div className="text-xs font-medium text-[#5F5F5F] dark:text-[#9A9A9A]">
                      Kurikulum Terstruktur
                    </div>
                    <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#0A0A0A] dark:text-[#F5F5F7]">
                      Enam Langkah Dasar Menjadi Horseman
                    </h2>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#4B4B4B] dark:text-[#BCBCBC] tabular-nums">
                    <span>
                      Progres:{' '}
                      <strong className="text-[#0A0A0A] dark:text-[#F5F5F7]">
                        {completedCount}/{totalModules}
                      </strong>
                    </span>
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#E8E8ED] dark:bg-[#161616]">
                      <div
                        className="h-full bg-emerald-700 dark:bg-emerald-500 transition-[width]"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {CURRICULUM_MODULES.map((mod) => {
                    const done = completed.includes(mod.id);
                    const qScore = quizScores[mod.id];
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => onOpenLesson(mod.id)}
                        className="group text-left overflow-hidden rounded-xl border border-[#E5E5EA] bg-[#FAFAFA] hover:border-[#A87B1F] transition-colors flex flex-col dark:border-[#1C1C1C] dark:bg-[#0B0B0B] dark:hover:border-amber-500/80"
                      >
                        {mod.coverImage && (
                          <div className="h-36 w-full overflow-hidden bg-[#DADADF] dark:bg-[#050505]">
                            <img
                              src={mod.coverImage}
                              alt={mod.title}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                            />
                          </div>
                        )}
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs text-[#5F5F5F] dark:text-[#9A9A9A]">
                              <span className="font-mono-tabular font-semibold text-amber-800 dark:text-amber-400">
                                Modul {mod.number}
                              </span>
                              <span>
                                {mod.level} · {mod.durationLabel}
                              </span>
                            </div>
                            <h3 className="mt-2 font-display text-xl font-bold text-[#0A0A0A] group-hover:text-amber-800 transition-colors dark:text-[#F5F5F7] dark:group-hover:text-amber-400">
                              {mod.title}
                            </h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#4B4B4B] dark:text-[#BCBCBC]">
                              {mod.subtitle}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-[#E8E8ED] dark:border-[#161616] flex items-center justify-between text-xs font-medium">
                            {done ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Selesai{qScore !== undefined ? ` · Kuis ${qScore}%` : ''}
                              </span>
                            ) : (
                              <span className="text-[#5F5F5F] dark:text-[#9A9A9A]">
                                {mod.quiz.length} soal kuis
                                {mod.practiceMode ? ' · Ada simulasi' : ''}
                              </span>
                            )}
                            <ArrowRight className="h-4 w-4 text-[#5F5F5F] group-hover:text-amber-700 group-hover:translate-x-0.5 transition-transform dark:text-[#9A9A9A] dark:group-hover:text-amber-400" />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Dual Spotlight: Interactive Tack Explorer & Practice Arena */}
            <section className="mx-auto max-w-6xl px-4 sm:px-8 py-14">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button
                  type="button"
                  onClick={() => onNavigate('EQUIPMENT')}
                  className="group text-left overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white hover:border-[#A87B1F] transition-colors flex flex-col dark:border-[#1C1C1C] dark:bg-[#0B0B0B] dark:hover:border-amber-500/80"
                >
                  <div className="h-52 w-full overflow-hidden bg-[#DADADF] dark:bg-[#050505]">
                    <img
                      src={ACADEMY_IMAGES.tackRoom}
                      alt="Katalog alat berkuda dan perlengkapan keselamatan"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="text-xs font-medium text-[#5F5F5F] dark:text-[#9A9A9A]">
                        Katalog Interaktif
                      </div>
                      <h3 className="mt-1 font-display text-2xl font-bold text-[#0A0A0A] dark:text-[#F5F5F7]">
                        Pengenalan Alat Berkuda
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4B4B4B] dark:text-[#BCBCBC]">
                        Pelajari 10 perlengkapan dasar mulai dari helm, boot, pelana, tali perut,
                        sanggurdi, hingga halter lengkap dengan tips pemeriksaan.
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-800 dark:text-amber-400">
                      <span>Lihat Semua Alat</span>
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('SIMULATOR_HUB')}
                  className="group text-left overflow-hidden rounded-2xl border border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF] hover:border-amber-600 transition-colors flex flex-col dark:border-[#262626] dark:bg-[#1A1A1A] dark:hover:border-amber-500"
                >
                  <div className="h-52 w-full overflow-hidden bg-[#242424]">
                    <img
                      src={ACADEMY_IMAGES.ridingGait}
                      alt="Simulasi interaktif berkuda Trot, Canter, Gallop, dan Bonding"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="text-xs font-medium text-[#D2D2D7]">
                        Laboratorium Praktik
                      </div>
                      <h3 className="mt-1 font-display text-2xl font-bold">
                        4 Mode Simulasi Berkuda
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#DCD6C8]">
                        Praktikkan bonding dengan kuda, lompat &amp; tempo (Trot, Canter, Gallop),
                        serta latihan belok halus dari Drone View dan Rider View.
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300">
                      <span>Buka Ruang Simulasi</span>
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              </div>
            </section>
          </>
        )}

        {page === 'CURRICULUM' && (
          <section className="mx-auto max-w-6xl px-4 sm:px-8 py-10 sm:py-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E5E5EA] dark:border-[#1C1C1C]">
              <div>
                <div className="text-xs font-medium text-[#5F5F5F] dark:text-[#9A9A9A]">
                  Academy Berkuda · Kurikulum
                </div>
                <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0A0A0A] dark:text-[#F5F5F7]">
                  Jalur Belajar Berkuda
                </h1>
                <p className="mt-3 max-w-2xl text-base text-[#404040] dark:text-[#C7C7CC]">
                  Ikuti urutan modul dari atas ke bawah agar setiap keterampilan dasar terbangun
                  rapi dan aman sebelum masuk ke tempo lebih cepat.
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <div className="font-mono-tabular text-2xl font-bold text-[#0A0A0A] dark:text-[#F5F5F7]">
                  {completedCount}/{totalModules}
                </div>
                <div className="text-xs text-[#5F5F5F] dark:text-[#9A9A9A]">
                  Modul selesai ({progressPct}%)
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              {CURRICULUM_MODULES.map((mod) => {
                const done = completed.includes(mod.id);
                const qScore = quizScores[mod.id];
                return (
                  <div
                    key={mod.id}
                    className="overflow-hidden rounded-xl border border-[#E5E5EA] bg-white flex flex-col md:flex-row md:items-stretch justify-between dark:border-[#1C1C1C] dark:bg-[#0B0B0B]"
                  >
                    {mod.coverImage && (
                      <div className="h-44 md:h-auto md:w-56 shrink-0 overflow-hidden bg-[#DADADF] dark:bg-[#050505]">
                        <img
                          src={mod.coverImage}
                          alt={mod.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-center"
                        />
                      </div>
                    )}
                    <div className="flex-1 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
                      <div className="max-w-xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F5F5F] dark:text-[#9A9A9A]">
                          <span className="font-mono-tabular font-semibold text-amber-800 dark:text-amber-400">
                            Modul {mod.number}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{mod.level}</span>
                          <span aria-hidden="true">·</span>
                          <span>{mod.durationLabel}</span>
                          {done && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Selesai{qScore !== undefined ? ` (${qScore}%)` : ''}
                              </span>
                            </>
                          )}
                        </div>
                        <h2 className="mt-1.5 font-display text-2xl font-bold text-[#0A0A0A] dark:text-[#F5F5F7]">
                          {mod.title}
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-[#4B4B4B] dark:text-[#BCBCBC]">
                          {mod.summary}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        {mod.practiceMode && (
                          <button
                            type="button"
                            onClick={() => onLaunchSimulator(mod.practiceMode!.mode)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6D6DB] bg-[#FAFAFA] px-4 py-2.5 text-xs font-semibold text-[#0A0A0A] hover:border-[#A87B1F] transition-colors whitespace-nowrap dark:border-[#262626] dark:bg-[#0D0D0D] dark:text-[#E8E8ED] dark:hover:border-amber-500"
                          >
                            <Play className="h-3.5 w-3.5" />
                            <span>Simulasi</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenLesson(mod.id)}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#0A0A0A] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#FFFFFF] hover:bg-[#242424] transition-colors whitespace-nowrap dark:bg-amber-700 dark:hover:bg-amber-600"
                        >
                          <span>{done ? 'Baca Ulang' : 'Mulai Modul'}</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {page === 'EQUIPMENT' && <EquipmentView onOpenLesson={onOpenLesson} />}

        {page === 'LESSON' && (
          <LessonView
            lesson={activeLesson}
            isCompleted={completed.includes(activeLesson.id)}
            savedQuizScore={quizScores[activeLesson.id]}
            darkMode={darkMode}
            onBack={() => onNavigate('CURRICULUM')}
            onOpenLesson={onOpenLesson}
            onOpenEquipment={() => onNavigate('EQUIPMENT')}
            onToggleComplete={onToggleLessonComplete}
            onSaveQuizScore={onSaveQuizScore}
            onLaunchSimulator={onLaunchSimulator}
          />
        )}

        {page === 'SIMULATOR_HUB' && (
          <section className="mx-auto max-w-6xl px-4 sm:px-8 py-10 sm:py-14">
            <div className="relative overflow-hidden rounded-2xl bg-[#0B0B0B] border border-[#E5E5EA]/40 dark:border-[#1C1C1C]">
              <img
                src={ACADEMY_IMAGES.sliderShowjump}
                alt="Arena simulasi berkuda Academy Berkuda"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#000000]/94 via-[#000000]/78 to-[#000000]/28"
                aria-hidden="true"
              />
              <div className="relative z-[1] px-6 py-10 sm:px-10 sm:py-12">
                <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-amber-300/95">
                  Academy Berkuda · Ruang Praktik
                </div>
                <h1 className="mt-2.5 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-[#FFFFFF]">
                  Simulasi Latihan Berkuda
                </h1>
                <p className="mt-2.5 max-w-xl text-sm sm:text-base leading-relaxed text-[#E5E5EA]">
                  Pilih mode praktik untuk langsung mencoba materi yang telah dipelajari di arena interaktif.
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {SIMULATOR_CARDS.map((card) => {
                const bestScore = progress.bestScores[card.scoreKey] ?? 0;
                const bestStars = progress.bestStars[card.scoreKey] ?? 0;
                return (
                  <div
                    key={card.mode}
                    className="overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white flex flex-col dark:border-[#1C1C1C] dark:bg-[#0B0B0B]"
                  >
                    <div className="h-48 w-full overflow-hidden bg-[#DADADF] dark:bg-[#050505]">
                      <img
                        src={card.image}
                        alt={card.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#5F5F5F] dark:text-[#9A9A9A]">
                          <span>{card.subtitle}</span>
                          <span className="flex items-center gap-0.5 text-amber-500">
                            {[1, 2, 3].map((n) => (
                              <Star
                                key={n}
                                className={`h-3.5 w-3.5 ${
                                  n <= bestStars
                                    ? 'fill-amber-500 text-amber-500'
                                    : 'text-[#D6D6DB] dark:text-[#393939]'
                                }`}
                              />
                            ))}
                          </span>
                        </div>
                        <h2 className="mt-1.5 font-display text-2xl font-bold text-[#0A0A0A] dark:text-[#F5F5F7]">
                          {card.title}
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#4B4B4B] dark:text-[#BCBCBC]">
                          {card.description}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#E8E8ED] dark:border-[#161616] flex items-center justify-between gap-3">
                        <span className="font-mono-tabular text-xs text-[#5F5F5F] dark:text-[#9A9A9A]">
                          {bestScore > 0
                            ? `Skor Terbaik: ${bestScore.toLocaleString('id-ID')}`
                            : 'Belum dicoba'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onLaunchSimulator(card.mode)}
                          className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-[#FFFFFF] hover:bg-amber-600 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>Mulai</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {!embed && <AcademyFooter onNavigate={onNavigate} onResetProgress={onResetProgress} />}
    </div>
  );
}
