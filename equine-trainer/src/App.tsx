/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AcademyPortal } from './components/AcademyPortal';
import { BondingHud } from './components/BondingHud';
import { DroneHud } from './components/DroneHud';
import { GameHud } from './components/GameHud';
import { GameModal } from './components/GameModal';
import { TitleScreen } from './components/TitleScreen';
import type { AcademyPage } from './components/TopNav';
import { soundEngine } from './game/audio';
import { BondingEngine } from './game/bondingEngine';
import { DroneEquestrianEngine } from './game/droneEngine';
import { DRONE_LEVELS } from './game/droneLevels';
import { EquestrianEngine } from './game/engine';
import { LEVELS } from './game/levels';
import type {
  BondingHudSnapshot,
  DroneHudSnapshot,
  DroneLevelConfig,
  DroneVirtualInputs,
  Gait,
  GameMode,
  GamePhase,
  HudSnapshot,
  LevelConfig,
  ProgressData,
  RunSummary,
  TreatType,
  VirtualInputs,
} from './game/types';
import { useTiltControl } from './game/useTiltControl';

const STORAGE_KEY = 'pelana_progress_v1';

// Mode embed: dipakai di dashboard member (?embed=1&view=bonding|side|drone|rider|kurikulum|alat)
const QS = new URLSearchParams(window.location.search);
const EMBED = QS.get('embed') === '1';
const EMBED_VIEW = (QS.get('view') ?? 'bonding').toLowerCase();
const EMBED_MODES: Record<string, GameMode> = {
  bonding: 'BONDING',
  side: 'SIDE',
  drone: 'DRONE',
  rider: 'RIDER',
};
const EMBED_MODE: GameMode | null = EMBED ? (EMBED_MODES[EMBED_VIEW] ?? null) : null;
const EMBED_PAGE: AcademyPage = EMBED_VIEW === 'alat' ? 'EQUIPMENT' : 'CURRICULUM';

const DEFAULT_PROGRESS: ProgressData = {
  bestScores: {},
  bestStars: {},
  muted: false,
  darkMode: false,
  completedLessons: [],
  quizScores: {},
};

function loadProgress(): ProgressData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressData>;
    return {
      bestScores: parsed.bestScores ?? {},
      bestStars: parsed.bestStars ?? {},
      muted: Boolean(parsed.muted),
      darkMode: Boolean(parsed.darkMode),
      completedLessons: Array.isArray(parsed.completedLessons)
        ? parsed.completedLessons
        : [],
      quizScores: parsed.quizScores ?? {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function saveProgress(data: ProgressData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

const INITIAL_SIDE_HUD: HudSnapshot = {
  distance: 0,
  totalDistance: LEVELS[0].totalDistance,
  speedKmh: 16,
  speedPct: 20,
  gaitLevelPct: 45,
  gaitBreakdown: { walk: 100, trot: 0, canter: 0, gallop: 0 },
  gait: 'WALK',
  targetGait: 'TROT',
  gaitMatched: false,
  lean: 0,
  posture: 'BALANCED',
  score: 0,
  harmony: 100,
  combo: 0,
  maxCombo: 0,
  faults: 0,
  maxFaults: LEVELS[0].maxFaults,
  perfectJumps: 0,
  obstaclesCleared: 0,
  totalObstacles: LEVELS[0].obstacles.length,
  nextObstacle: null,
};

const INITIAL_DRONE_HUD: DroneHudSnapshot = {
  gatesCleared: 0,
  totalGates: 9,
  progressPct: 0,
  speedKmh: 26,
  speedPct: 45,
  gaitLevelPct: 50,
  gaitBreakdown: { walk: 0, trot: 100, canter: 0, gallop: 0 },
  gait: 'TROT',
  steerInput: 0,
  onTrack: true,
  nextTurn: 'STRAIGHT',
  nextGateDist: 25,
  score: 0,
  harmony: 100,
  combo: 0,
  maxCombo: 0,
  faults: 0,
  maxFaults: DRONE_LEVELS[0].maxFaults,
};

const INITIAL_BONDING_HUD: BondingHudSnapshot = {
  step: 'APPROACH',
  stepIndex: 1,
  trust: 35,
  calmness: 100,
  stepProgress: 0,
  horseMood: 'CURIOUS',
  selectedTreat: 'CARROT',
  treatsGiven: 0,
  treatsNeeded: 3,
  score: 0,
  instruction: 'Tahan Langkah Pelan (→) untuk mendekati bahu kuda dengan tenang.',
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sideEngineRef = useRef<EquestrianEngine | null>(null);
  const droneEngineRef = useRef<DroneEquestrianEngine | null>(null);
  const bondingEngineRef = useRef<BondingEngine | null>(null);

  const [progress, setProgress] = useState<ProgressData>(() => loadProgress());
  const [appView, setAppView] = useState<'ACADEMY' | 'ARENA'>(
    EMBED ? (EMBED_MODE ? 'ARENA' : 'ACADEMY') : 'ACADEMY'
  );
  const [academyPage, setAcademyPage] = useState<AcademyPage>(
    EMBED ? EMBED_PAGE : 'HOME'
  );
  const [activeLessonId, setActiveLessonId] = useState<string>('alat-berkuda');

  const [mode, setMode] = useState<GameMode>(EMBED_MODE ?? 'BONDING');
  const [selectedSideLevelId, setSelectedSideLevelId] =
    useState<LevelConfig['id']>('dasar');
  const [selectedDroneLevelId, setSelectedDroneLevelId] =
    useState<DroneLevelConfig['id']>('slalom-dasar');
  const [phase, setPhase] = useState<GamePhase>('TITLE');

  const [sideHud, setSideHud] = useState<HudSnapshot>(INITIAL_SIDE_HUD);
  const [droneHud, setDroneHud] = useState<DroneHudSnapshot>(INITIAL_DRONE_HUD);
  const [bondingHud, setBondingHud] =
    useState<BondingHudSnapshot>(INITIAL_BONDING_HUD);
  const [summary, setSummary] = useState<RunSummary | null>(null);

  const phaseRef = useRef<GamePhase>(phase);
  phaseRef.current = phase;
  const modeRef = useRef<GameMode>(mode);
  modeRef.current = mode;
  const appViewRef = useRef<'ACADEMY' | 'ARENA'>(appView);
  appViewRef.current = appView;

  useEffect(() => {
    soundEngine.setMuted(progress.muted);
  }, [progress.muted]);

  const [embedDark, setEmbedDark] = useState(QS.get('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle(
      'dark',
      EMBED ? embedDark : Boolean(progress.darkMode)
    );
  }, [progress.darkMode, embedDark]);

  // Mode embed: tinggi otomatis (halaman belajar) + sinkron tema & navigasi dengan dashboard
  useEffect(() => {
    if (!EMBED) return;
    const html = document.documentElement;
    html.classList.add('embed');
    html.classList.toggle('flow', !EMBED_MODE);
    const onMsg = (e: MessageEvent) => {
      if (e.data && e.data.type === 'ab-theme') setEmbedDark(Boolean(e.data.dark));
    };
    window.addEventListener('message', onMsg);
    let ro: ResizeObserver | null = null;
    if (!EMBED_MODE) {
      const rootEl = document.getElementById('root');
      if (rootEl) {
        const post = () =>
          window.parent?.postMessage(
            { type: 'ab-game-h', h: Math.ceil(rootEl.getBoundingClientRect().height) },
            '*'
          );
        ro = new ResizeObserver(post);
        ro.observe(rootEl);
        post();
      }
    }
    return () => {
      window.removeEventListener('message', onMsg);
      ro?.disconnect();
    };
  }, []);

  const handleToggleMute = useCallback(() => {
    setProgress((prev) => {
      const next = { ...prev, muted: !prev.muted };
      saveProgress(next);
      soundEngine.setMuted(next.muted);
      return next;
    });
  }, []);

  const handleToggleDarkMode = useCallback(() => {
    setProgress((prev) => {
      const next = { ...prev, darkMode: !prev.darkMode };
      saveProgress(next);
      return next;
    });
  }, []);

  const handlePauseToggle = useCallback(() => {
    const current = phaseRef.current;
    const activeEngine =
      modeRef.current === 'SIDE'
        ? sideEngineRef.current
        : modeRef.current === 'BONDING'
          ? bondingEngineRef.current
          : droneEngineRef.current;

    if (current === 'PLAYING') {
      activeEngine?.setPhase('PAUSED');
      setPhase('PAUSED');
    } else if (current === 'PAUSED') {
      activeEngine?.setPhase('PLAYING');
      setPhase('PLAYING');
    }
  }, []);

  const handleRunEnd = useCallback((runSummary: RunSummary) => {
    const storageId =
      runSummary.mode === 'RIDER'
        ? `rider:${runSummary.levelId}`
        : runSummary.levelId;

    setProgress((prev) => {
      const prevBest = prev.bestScores[storageId] ?? 0;
      const prevStars = prev.bestStars[storageId] ?? 0;
      const isNewBest = runSummary.victory && runSummary.score > prevBest;
      const next: ProgressData = {
        ...prev,
        bestScores: {
          ...prev.bestScores,
          [storageId]: Math.max(
            prevBest,
            runSummary.victory ? runSummary.score : 0
          ),
        },
        bestStars: {
          ...prev.bestStars,
          [storageId]: Math.max(prevStars, runSummary.stars),
        },
      };
      saveProgress(next);
      setSummary({ ...runSummary, isNewBest });
      return next;
    });
    setPhase(runSummary.victory ? 'VICTORY' : 'GAME_OVER');
  }, []);

  // Phone tilt sensor for Drone View & Rider View steering
  const { tiltStatus, tiltDeg, toggleTilt, disableTilt } = useTiltControl({
    enabled: (mode === 'DRONE' || mode === 'RIDER') && phase === 'PLAYING',
    onSteer: (normalized) => {
      droneEngineRef.current?.setTiltSteer(normalized);
    },
  });

  // Mount appropriate 60fps Canvas Engine by mode family (SIDE | BONDING | STEERING)
  const engineFamily =
    mode === 'SIDE' ? 'SIDE' : mode === 'BONDING' ? 'BONDING' : 'STEERING';

  useEffect(() => {
    if (appView !== 'ARENA') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (engineFamily === 'SIDE') {
      const engine = new EquestrianEngine(canvas, {
        onHudUpdate: (snapshot) => setSideHud(snapshot),
        onRunEnd: handleRunEnd,
        onPauseToggle: handlePauseToggle,
      });
      sideEngineRef.current = engine;
      return () => {
        engine.destroy();
        sideEngineRef.current = null;
      };
    }

    if (engineFamily === 'BONDING') {
      const bondingEngine = new BondingEngine(canvas, {
        onHudUpdate: (snapshot) => setBondingHud(snapshot),
        onRunEnd: handleRunEnd,
        onPauseToggle: handlePauseToggle,
      });
      bondingEngine.setPhase('TITLE');
      bondingEngineRef.current = bondingEngine;
      return () => {
        bondingEngine.destroy();
        bondingEngineRef.current = null;
      };
    }

    const droneEngine = new DroneEquestrianEngine(canvas, {
      onHudUpdate: (snapshot) => setDroneHud(snapshot),
      onRunEnd: handleRunEnd,
      onPauseToggle: handlePauseToggle,
    });
    droneEngine.setViewMode(modeRef.current === 'RIDER' ? 'RIDER' : 'DRONE');
    droneEngine.setPhase('TITLE');
    droneEngineRef.current = droneEngine;
    return () => {
      droneEngine.destroy();
      droneEngineRef.current = null;
    };
  }, [appView, engineFamily, handlePauseToggle, handleRunEnd]);

  // Keep steering engine's viewMode synced when toggling between DRONE and RIDER on Title Screen
  useEffect(() => {
    if (mode === 'DRONE' || mode === 'RIDER') {
      droneEngineRef.current?.setViewMode(mode);
    }
  }, [mode]);

  const startCurrentSelection = useCallback(() => {
    setSummary(null);
    setPhase('PLAYING');
    if (modeRef.current === 'SIDE') {
      sideEngineRef.current?.startRun(selectedSideLevelId);
    } else if (modeRef.current === 'BONDING') {
      bondingEngineRef.current?.startRun();
    } else {
      droneEngineRef.current?.setViewMode(
        modeRef.current === 'RIDER' ? 'RIDER' : 'DRONE'
      );
      droneEngineRef.current?.startRun(selectedDroneLevelId);
    }
  }, [selectedDroneLevelId, selectedSideLevelId]);

  // Title Screen Enter/Space keyboard start shortcut (only when inside Arena view)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        appViewRef.current === 'ARENA' &&
        phaseRef.current === 'TITLE' &&
        (e.code === 'Enter' || e.code === 'Space')
      ) {
        e.preventDefault();
        startCurrentSelection();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [startCurrentSelection]);

  const handleMainMenu = useCallback(() => {
    setSummary(null);
    setPhase('TITLE');
    disableTilt();
    sideEngineRef.current?.setPhase('TITLE');
    droneEngineRef.current?.setPhase('TITLE');
    bondingEngineRef.current?.setPhase('TITLE');
  }, [disableTilt]);

  const handleNextLevel = useCallback(() => {
    if (mode === 'BONDING') {
      setMode('SIDE');
      setSummary(null);
      setPhase('TITLE');
      return;
    }

    if (mode === 'SIDE') {
      const idx = LEVELS.findIndex((l) => l.id === selectedSideLevelId);
      const nextLvl = LEVELS[idx + 1];
      if (nextLvl) {
        setSelectedSideLevelId(nextLvl.id);
        setSummary(null);
        setPhase('PLAYING');
        sideEngineRef.current?.startRun(nextLvl.id);
        return;
      }
    } else {
      const idx = DRONE_LEVELS.findIndex((l) => l.id === selectedDroneLevelId);
      const nextLvl = DRONE_LEVELS[idx + 1];
      if (nextLvl) {
        setSelectedDroneLevelId(nextLvl.id);
        setSummary(null);
        setPhase('PLAYING');
        droneEngineRef.current?.startRun(nextLvl.id);
        return;
      }
    }
    handleMainMenu();
  }, [handleMainMenu, mode, selectedDroneLevelId, selectedSideLevelId]);

  const handleSideVirtualInput = useCallback(
    (key: keyof VirtualInputs, pressed: boolean) => {
      sideEngineRef.current?.setVirtualInput(key, pressed);
    },
    []
  );

  const handleDroneVirtualInput = useCallback(
    (key: keyof DroneVirtualInputs, pressed: boolean) => {
      droneEngineRef.current?.setVirtualInput(key, pressed);
    },
    []
  );

  const handleSideSelectGait = useCallback((gait: Gait) => {
    sideEngineRef.current?.setTargetGait(gait);
  }, []);

  const handleDroneSelectGait = useCallback((gait: Gait) => {
    droneEngineRef.current?.setTargetGait(gait);
  }, []);

  const handleJump = useCallback(() => {
    sideEngineRef.current?.triggerJump();
  }, []);

  // Academy Navigation & Progress Handlers
  const handleAcademyNavigate = useCallback((nextPage: AcademyPage) => {
    setAcademyPage(nextPage);
    setAppView('ACADEMY');
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (EMBED) window.parent?.postMessage({ type: 'ab-game-top' }, '*');
  }, []);

  const handleOpenLesson = useCallback((lessonId: string) => {
    setActiveLessonId(lessonId);
    setAcademyPage('LESSON');
    setAppView('ACADEMY');
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (EMBED) window.parent?.postMessage({ type: 'ab-game-top' }, '*');
  }, []);

  const handleLaunchSimulator = useCallback((targetMode: GameMode) => {
    if (EMBED) {
      // Minta dashboard berpindah ke tab simulasi yang sesuai.
      window.parent?.postMessage({ type: 'ab-game-tab', tab: targetMode.toLowerCase() }, '*');
      return;
    }
    setMode(targetMode);
    setSummary(null);
    setPhase('TITLE');
    setAppView('ARENA');
  }, []);

  const handleBackToAcademy = useCallback(() => {
    disableTilt();
    setSummary(null);
    setPhase('TITLE');
    setAppView('ACADEMY');
  }, [disableTilt]);

  const handleToggleLessonComplete = useCallback(
    (lessonId: string, complete: boolean) => {
      setProgress((prev) => {
        const list = prev.completedLessons ?? [];
        const nextList = complete
          ? Array.from(new Set([...list, lessonId]))
          : list.filter((id) => id !== lessonId);
        const next: ProgressData = { ...prev, completedLessons: nextList };
        saveProgress(next);
        return next;
      });
    },
    []
  );

  const handleSaveQuizScore = useCallback((lessonId: string, scorePct: number) => {
    setProgress((prev) => {
      const prevBest = prev.quizScores?.[lessonId] ?? 0;
      const next: ProgressData = {
        ...prev,
        quizScores: {
          ...(prev.quizScores ?? {}),
          [lessonId]: Math.max(prevBest, scorePct),
        },
      };
      saveProgress(next);
      return next;
    });
  }, []);

  const handleResetProgress = useCallback(() => {
    saveProgress(DEFAULT_PROGRESS);
    setProgress(DEFAULT_PROGRESS);
  }, []);

  const handleSelectTreat = useCallback((treat: TreatType) => {
    bondingEngineRef.current?.setSelectedTreat(treat);
  }, []);

  const handleBondingHold = useCallback((pressed: boolean) => {
    bondingEngineRef.current?.setVirtualActionHeld(pressed);
  }, []);

  const handleBondingQuickAction = useCallback(() => {
    bondingEngineRef.current?.triggerQuickAction();
  }, []);

  const activeSideLevel =
    LEVELS.find((l) => l.id === selectedSideLevelId) ?? LEVELS[0];
  const activeDroneLevel =
    DRONE_LEVELS.find((l) => l.id === selectedDroneLevelId) ?? DRONE_LEVELS[0];

  const activeTitle =
    mode === 'BONDING'
      ? '01. Bonding & Kepercayaan Kuda'
      : mode === 'SIDE'
        ? activeSideLevel.title
        : activeDroneLevel.title;

  const hasNextLevel =
    mode === 'BONDING'
      ? false
      : mode === 'SIDE'
        ? LEVELS.findIndex((l) => l.id === selectedSideLevelId) < LEVELS.length - 1
        : DRONE_LEVELS.findIndex((l) => l.id === selectedDroneLevelId) <
          DRONE_LEVELS.length - 1;

  if (appView === 'ACADEMY') {
    return (
      <AcademyPortal
        page={academyPage}
        activeLessonId={activeLessonId}
        progress={progress}
        darkMode={Boolean(progress.darkMode)}
        embed={EMBED}
        onToggleDarkMode={handleToggleDarkMode}
        onNavigate={handleAcademyNavigate}
        onOpenLesson={handleOpenLesson}
        onLaunchSimulator={handleLaunchSimulator}
        onToggleLessonComplete={handleToggleLessonComplete}
        onSaveQuizScore={handleSaveQuizScore}
        onResetProgress={handleResetProgress}
      />
    );
  }

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#0B0B0B] select-none">
      {/* Isolated 60fps Canvas Viewport */}
      <canvas
        ref={canvasRef}
        className="block h-full w-full touch-none"
        aria-label="Arena Latihan Berkuda Academy Berkuda"
      />

      {phase === 'TITLE' && (
        <TitleScreen
          mode={mode}
          selectedSideLevelId={selectedSideLevelId}
          selectedDroneLevelId={selectedDroneLevelId}
          progress={progress}
          muted={progress.muted}
          darkMode={Boolean(progress.darkMode)}
          onSelectMode={setMode}
          onSelectSideLevel={setSelectedSideLevelId}
          onSelectDroneLevel={setSelectedDroneLevelId}
          onStart={startCurrentSelection}
          onToggleMute={handleToggleMute}
          onToggleDarkMode={handleToggleDarkMode}
          onBackToAcademy={handleBackToAcademy}
          embed={EMBED}
        />
      )}

      {(phase === 'PLAYING' || phase === 'PAUSED') && mode === 'BONDING' && (
        <BondingHud
          hud={bondingHud}
          muted={progress.muted}
          onPause={handlePauseToggle}
          onToggleMute={handleToggleMute}
          onSelectTreat={handleSelectTreat}
          onActionHold={handleBondingHold}
          onQuickAction={handleBondingQuickAction}
        />
      )}

      {(phase === 'PLAYING' || phase === 'PAUSED') && mode === 'SIDE' && (
        <GameHud
          hud={sideHud}
          levelTitle={activeSideLevel.title}
          muted={progress.muted}
          onPause={handlePauseToggle}
          onToggleMute={handleToggleMute}
          onVirtualInput={handleSideVirtualInput}
          onSelectGait={handleSideSelectGait}
          onJump={handleJump}
        />
      )}

      {(phase === 'PLAYING' || phase === 'PAUSED') &&
        (mode === 'DRONE' || mode === 'RIDER') && (
          <DroneHud
            hud={droneHud}
            levelTitle={activeDroneLevel.title}
            muted={progress.muted}
            tiltStatus={tiltStatus}
            tiltDeg={tiltDeg}
            onToggleTilt={toggleTilt}
            onPause={handlePauseToggle}
            onToggleMute={handleToggleMute}
            onVirtualInput={handleDroneVirtualInput}
            onSelectGait={handleDroneSelectGait}
          />
        )}

      {(phase === 'PAUSED' || phase === 'VICTORY' || phase === 'GAME_OVER') && (
        <GameModal
          phase={phase}
          levelTitle={activeTitle}
          summary={summary}
          hasNextLevel={hasNextLevel}
          onResume={handlePauseToggle}
          onRestart={startCurrentSelection}
          onNextLevel={handleNextLevel}
          onMainMenu={handleMainMenu}
        />
      )}
    </main>
  );
}
