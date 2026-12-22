import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  CURRICULUM_MODULES,
  type LessonModule,
} from '../data/curriculum';
import type { GameMode } from '../game/types';
import { ApproachPathDiagram } from './ApproachPathDiagram';
import { BondingGuideVisual } from './BondingGuideVisual';
import { GaitVisualizer } from './GaitVisualizer';
import { HorseEarsVisual } from './HorseEarsVisual';
import { RidingPostureDiagram } from './RidingPostureDiagram';
import { SafetyZoneDiagram } from './SafetyZoneDiagram';
import { TackAnatomyDiagram } from './TackAnatomyDiagram';

interface LessonViewProps {
  lesson: LessonModule;
  isCompleted: boolean;
  savedQuizScore?: number;
  darkMode?: boolean;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenEquipment: () => void;
  onToggleComplete: (lessonId: string, complete: boolean) => void;
  onSaveQuizScore: (lessonId: string, scorePct: number) => void;
  onLaunchSimulator: (mode: GameMode) => void;
}

export function LessonView({
  lesson,
  isCompleted,
  savedQuizScore,
  darkMode = false,
  onBack,
  onOpenLesson,
  onOpenEquipment,
  onToggleComplete,
  onSaveQuizScore,
  onLaunchSimulator,
}: LessonViewProps) {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Reset checklist & quiz selection when changing lesson
  useEffect(() => {
    setCheckedItems({});
    setAnswers({});
    setQuizSubmitted(false);
  }, [lesson.id]);

  const moduleIdx = CURRICULUM_MODULES.findIndex((m) => m.id === lesson.id);
  const prevLesson = moduleIdx > 0 ? CURRICULUM_MODULES[moduleIdx - 1] : null;
  const nextLesson =
    moduleIdx >= 0 && moduleIdx < CURRICULUM_MODULES.length - 1
      ? CURRICULUM_MODULES[moduleIdx + 1]
      : null;

  const allAnswered = lesson.quiz.every((q) => answers[q.id] !== undefined);
  const correctCount = lesson.quiz.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const quizPct = Math.round((correctCount / Math.max(1, lesson.quiz.length)) * 100);

  const handleSubmitQuiz = () => {
    if (!allAnswered) return;
    setQuizSubmitted(true);
    onSaveQuizScore(lesson.id, quizPct);
    if (quizPct >= 66 && !isCompleted) {
      onToggleComplete(lesson.id, true);
    }
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setQuizSubmitted(false);
  };

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-8 py-8 sm:py-12">
      {/* Back navigation */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B4B4B] hover:text-[#0A0A0A] transition-colors dark:text-[#BCBCBC] dark:hover:text-[#F5F5F7]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Kurikulum</span>
      </button>

      {/* Lesson Header */}
      <header className="mt-6 pb-8 border-b border-[#E5E5EA] dark:border-[#1C1C1C]">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5F5F5F] dark:text-[#9A9A9A]">
          <span>Modul {lesson.number}</span>
          <span aria-hidden="true">·</span>
          <span>Tingkat {lesson.level}</span>
          <span aria-hidden="true">·</span>
          <span>{lesson.durationLabel} baca</span>
          {isCompleted && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Selesai
              </span>
            </>
          )}
        </div>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A0A0A] dark:text-[#F5F5F7] text-balance">
          {lesson.number}. {lesson.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#404040] dark:text-[#C7C7CC] max-w-2xl">
          {lesson.summary}
        </p>

        {lesson.coverImage && (
          <div className="mt-6 h-56 sm:h-72 w-full overflow-hidden rounded-xl border border-[#E5E5EA] bg-[#DADADF] dark:border-[#1C1C1C] dark:bg-[#0B0B0B]">
            <img
              src={lesson.coverImage}
              alt={lesson.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        )}
      </header>

      {/* Learning Objectives */}
      <section className="py-8 border-b border-[#E5E5EA] dark:border-[#1C1C1C]">
        <h2 className="text-sm font-semibold text-[#0A0A0A] dark:text-[#F5F5F7]">
          Tujuan Pembelajaran
        </h2>
        <ul className="mt-3 space-y-2 text-sm text-[#404040] dark:text-[#C7C7CC]">
          {lesson.objectives.map((obj, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-0.5 font-mono-tabular text-xs font-semibold text-amber-700 dark:text-amber-400">
                0{idx + 1}
              </span>
              <span>{obj}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Core Concept Sections */}
      <section className="py-8 space-y-8 border-b border-[#E5E5EA] dark:border-[#1C1C1C]">
        {lesson.sections.map((sec, idx) => (
          <div key={idx}>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0A0A0A] dark:text-[#F5F5F7]">
              {sec.title}
            </h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#363636] dark:text-[#C7C7CC]">
              {sec.body}
            </p>
            {sec.points && (
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#363636] dark:text-[#D5D1C6]">
                {sec.points.map((pt, pIdx) => (
                  <li
                    key={pIdx}
                    className="rounded-lg border border-[#E8E8ED] bg-white px-4 py-3 dark:border-[#1C1C1C] dark:bg-[#0B0B0B]"
                  >
                    {pt}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}

        {/* Embedded Interactive Concept Widgets */}
        {lesson.interactiveWidget === 'EQUIPMENT_LINK' && (
          <div className="space-y-4">
            <TackAnatomyDiagram />
            <div className="rounded-xl border border-[#E5E5EA] bg-[#EDEDEF] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 dark:border-[#1C1C1C] dark:bg-[#0D0D0D]">
              <div>
                <h3 className="text-base font-semibold text-[#0A0A0A] dark:text-[#F5F5F7]">
                  Jelajahi Katalog Interaktif Alat Berkuda
                </h3>
                <p className="mt-1 text-sm text-[#4B4B4B] dark:text-[#BCBCBC]">
                  Lihat daftar 10 perlengkapan penunggang dan kuda lengkap dengan pemeriksaan keselamatannya.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenEquipment}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0A0A0A] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#242424] transition-colors whitespace-nowrap shrink-0 dark:bg-amber-700 dark:hover:bg-amber-600"
              >
                <span>Buka Katalog Alat</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {lesson.interactiveWidget === 'SAFETY_ZONE' && (
          <div className="space-y-4">
            <SafetyZoneDiagram />
            <HorseEarsVisual />
          </div>
        )}
        {lesson.interactiveWidget === 'APPROACH_DIAGRAM' && (
          <ApproachPathDiagram />
        )}
        {lesson.interactiveWidget === 'BONDING_GUIDE' && (
          <BondingGuideVisual />
        )}
        {lesson.interactiveWidget === 'POSTURE_DIAGRAM' && (
          <RidingPostureDiagram />
        )}
        {lesson.interactiveWidget === 'GAIT_VISUALIZER' && (
          <GaitVisualizer darkMode={darkMode} />
        )}
      </section>

      {/* Practical Checklist */}
      <section className="py-8 border-b border-[#E5E5EA] dark:border-[#1C1C1C]">
        <h2 className="text-lg font-semibold text-[#0A0A0A] dark:text-[#F5F5F7]">
          Daftar Periksa Praktik
        </h2>
        <p className="mt-1 text-xs text-[#5F5F5F] dark:text-[#9A9A9A]">
          Centang poin di bawah saat Anda sudah memahaminya atau menerapkannya di kandang.
        </p>
        <div className="mt-4 space-y-2">
          {lesson.checklist.map((item, idx) => {
            const checked = Boolean(checkedItems[idx]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }))
                }
                className={`w-full flex items-center gap-3 text-left rounded-lg border px-4 py-3 text-sm transition-colors ${
                  checked
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-200'
                    : 'bg-white border-[#E5E5EA] text-[#363636] hover:border-[#A87B1F] dark:bg-[#0B0B0B] dark:border-[#1C1C1C] dark:text-[#D5D1C6] dark:hover:border-amber-500/70'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                    checked
                      ? 'bg-emerald-700 border-emerald-700 text-white dark:bg-emerald-600 dark:border-emerald-600'
                      : 'border-[#C8C0B2] bg-white dark:border-[#393939] dark:bg-[#050505]'
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5" />}
                </span>
                <span>{item}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Practice Simulator CTA */}
      {lesson.practiceMode && (
        <section className="py-8 border-b border-[#E5E5EA] dark:border-[#1C1C1C]">
          <div className="rounded-xl bg-[#0A0A0A] p-6 text-[#FFFFFF] flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-transparent dark:bg-[#1A1A1A] dark:border-[#2D2D2D]">
            <div>
              <div className="text-xs font-medium text-[#D2D2D7]">
                Praktik Interaktif
              </div>
              <h3 className="mt-1 font-display text-xl font-bold">
                {lesson.practiceMode.label}
              </h3>
              <p className="mt-1 text-sm text-[#DCD6C8] max-w-lg">
                {lesson.practiceMode.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onLaunchSimulator(lesson.practiceMode!.mode)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-600 px-5 py-3 text-sm font-semibold text-[#FFFFFF] hover:bg-amber-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Buka Simulasi</span>
            </button>
          </div>
        </section>
      )}

      {/* Interactive Mini Quiz */}
      <section className="py-8 border-b border-[#E5E5EA] dark:border-[#1C1C1C]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0A0A0A] dark:text-[#F5F5F7]">
              Kuis Singkat
            </h2>
            <p className="mt-1 text-xs text-[#5F5F5F] dark:text-[#9A9A9A]">
              Jawab {lesson.quiz.length} pertanyaan sederhana untuk mengunci pemahaman Anda.
            </p>
          </div>
          {savedQuizScore !== undefined && (
            <span className="font-mono-tabular text-xs font-semibold text-emerald-800 dark:text-emerald-400">
              Skor Terbaik: {savedQuizScore}%
            </span>
          )}
        </div>

        <div className="mt-5 space-y-5">
          {lesson.quiz.map((q, qIdx) => {
            const chosen = answers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-xl border border-[#E5E5EA] bg-white p-5 dark:border-[#1C1C1C] dark:bg-[#0B0B0B]"
              >
                <div className="text-sm font-semibold text-[#0A0A0A] dark:text-[#F5F5F7]">
                  {qIdx + 1}. {q.question}
                </div>
                <div className="mt-3 space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = chosen === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    let cls =
                      'bg-[#FAFAFA] border-[#E5E5EA] text-[#363636] hover:border-[#A87B1F] dark:bg-[#0D0D0D] dark:border-[#1C1C1C] dark:text-[#D5D1C6] dark:hover:border-amber-500/70';
                    if (quizSubmitted) {
                      if (isCorrect) {
                        cls =
                          'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium dark:bg-emerald-950/45 dark:border-emerald-500 dark:text-emerald-200';
                      } else if (isPicked && !isCorrect) {
                        cls =
                          'bg-rose-50 border-rose-400 text-rose-950 dark:bg-rose-950/40 dark:border-rose-500 dark:text-rose-200';
                      }
                    } else if (isPicked) {
                      cls =
                        'bg-[#0A0A0A] border-[#0A0A0A] text-[#FFFFFF] dark:bg-amber-700 dark:border-amber-700 dark:text-[#FFFFFF]';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`w-full text-left rounded-lg border px-4 py-2.5 text-sm transition-colors ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="mt-3 pt-3 border-t border-[#E7E7E9] dark:border-[#161616] text-xs leading-relaxed text-[#404040] dark:text-[#C7C7CC]">
                    <strong
                      className={
                        chosen === q.correctIndex
                          ? 'text-emerald-800 dark:text-emerald-400'
                          : 'text-amber-800 dark:text-amber-400'
                      }
                    >
                      {chosen === q.correctIndex ? 'Benar. ' : 'Penjelasan: '}
                    </strong>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {!quizSubmitted ? (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleSubmitQuiz}
              className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                allAnswered
                  ? 'bg-amber-700 text-[#FFFFFF] hover:bg-amber-600'
                  : 'bg-[#E5E5EA] text-[#8A8377] cursor-not-allowed dark:bg-[#1F1F1F] dark:text-[#6B786E]'
              }`}
            >
              Periksa Jawaban
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <div className="text-sm font-semibold text-[#0A0A0A] dark:text-[#F5F5F7] tabular-nums">
                Nilai Kuis: {correctCount}/{lesson.quiz.length} ({quizPct}%)
              </div>
              <button
                type="button"
                onClick={handleResetQuiz}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6D6DB] bg-white px-3.5 py-2 text-xs font-semibold text-[#0A0A0A] hover:border-[#A87B1F] transition-colors whitespace-nowrap dark:border-[#262626] dark:bg-[#0B0B0B] dark:text-[#E8E8ED] dark:hover:border-amber-500"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Coba Lagi</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onToggleComplete(lesson.id, !isCompleted)}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              isCompleted
                ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/45 dark:text-emerald-300 dark:border-emerald-500'
                : 'border-[#0A0A0A] bg-white text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF] dark:border-[#3E3E3E] dark:bg-[#0B0B0B] dark:text-[#F5F5F7] dark:hover:bg-amber-700 dark:hover:border-amber-700'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{isCompleted ? 'Sudah Selesai' : 'Tandai Selesai'}</span>
          </button>
        </div>
      </section>

      {/* Previous / Next Module Navigation */}
      <footer className="pt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {prevLesson ? (
          <button
            type="button"
            onClick={() => onOpenLesson(prevLesson.id)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E5E5EA] bg-white px-4 py-3 text-left text-sm font-medium text-[#0A0A0A] hover:border-[#A87B1F] transition-colors dark:border-[#1C1C1C] dark:bg-[#0B0B0B] dark:text-[#F5F5F7] dark:hover:border-amber-500"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[#5F5F5F] dark:text-[#9A9A9A]" />
            <span>
              <span className="block text-xs text-[#5F5F5F] dark:text-[#9A9A9A]">Sebelumnya</span>
              <span>
                {prevLesson.number}. {prevLesson.title}
              </span>
            </span>
          </button>
        ) : (
          <div />
        )}

        {nextLesson && (
          <button
            type="button"
            onClick={() => onOpenLesson(nextLesson.id)}
            className="inline-flex items-center justify-between sm:justify-end gap-2 rounded-xl border border-[#0A0A0A] bg-[#0A0A0A] px-4 py-3 text-left sm:text-right text-sm font-semibold text-[#FFFFFF] hover:bg-[#242424] transition-colors dark:border-amber-700 dark:bg-amber-700 dark:hover:bg-amber-600"
          >
            <span>
              <span className="block text-xs font-normal text-[#D2D2D7] dark:text-amber-100">
                Modul Berikutnya
              </span>
              <span>
                {nextLesson.number}. {nextLesson.title}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        )}
      </footer>
    </article>
  );
}
