export type GameMode = 'SIDE' | 'DRONE' | 'RIDER' | 'BONDING';

export type BondingStep = 'APPROACH' | 'PET' | 'FEED' | 'MOUNT';

export type TreatType = 'CARROT' | 'APPLE';

export type GamePhase = 'TITLE' | 'PLAYING' | 'PAUSED' | 'VICTORY' | 'GAME_OVER';

export type Gait = 'WALK' | 'TROT' | 'CANTER' | 'GALLOP';

export interface GaitBreakdown {
  walk: number;   // 0..100 integer %
  trot: number;   // 0..100 integer %
  canter: number; // 0..100 integer %
  gallop: number; // 0..100 integer %
}

export type Posture = 'UPRIGHT' | 'BALANCED' | 'TWO_POINT';

export type ObstacleType = 'CAVALETTI' | 'VERTICAL' | 'OXER' | 'WATER';

export interface ObstacleInstance {
  id: number;
  x: number; // distance in meters along track
  type: ObstacleType;
  width: number; // meters
  height: number; // visual height in world px
  takeoffStart: number; // meters before obstacle x
  takeoffEnd: number;
  state: 'UPCOMING' | 'CLEARED' | 'HIT';
  hitFallProgress: number; // 0 -> 1 for knocked rail animation
  perfectBonus: boolean;
}

export interface TargetSegment {
  start: number;
  end: number;
  targetGait: Gait;
  label: string;
}

export interface LevelConfig {
  id: 'dasar' | 'rintangan' | 'ketangkasan';
  index: number;
  title: string;
  subtitle: string;
  skillFocus: string;
  totalDistance: number; // meters
  maxFaults: number;
  initialGait: Gait;
  segments: TargetSegment[];
  obstacles: Omit<ObstacleInstance, 'id' | 'state' | 'hitFallProgress' | 'perfectBonus'>[];
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface DroneGate {
  id: number;
  x: number;
  y: number;
  angle: number; // track tangent angle in radians
  width: number; // meters
  turnHint: 'LEFT' | 'RIGHT' | 'STRAIGHT';
  state: 'UPCOMING' | 'CLEARED' | 'MISSED';
}

export interface DroneCone {
  id: number;
  x: number;
  y: number;
  radius: number; // meters
  hit: boolean;
}

export interface DroneLevelConfig {
  id: 'slalom-dasar' | 'lintasan-berkelok';
  index: number;
  title: string;
  subtitle: string;
  skillFocus: string;
  trackHalfWidth: number; // meters
  maxFaults: number;
  defaultSpeedMs: number;
  waypoints: Vec2[]; // world coordinates in meters
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'DUST' | 'SPLASH' | 'SPARK' | 'TURF';
}

export interface FloatingCue {
  id: number;
  text: string;
  subtext?: string;
  tone: 'good' | 'warn' | 'info';
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

export interface HudSnapshot {
  distance: number;
  totalDistance: number;
  speedKmh: number;
  speedPct: number; // 0..100 overall
  gaitLevelPct: number; // 0..100 inside current gait
  gait: Gait;
  targetGait: Gait;
  gaitMatched: boolean;
  gaitBreakdown: GaitBreakdown;
  lean: number; // -1 (upright/half-halt) to +1 (two-point forward)
  posture: Posture;
  score: number;
  harmony: number; // 0..100
  combo: number;
  maxCombo: number;
  faults: number;
  maxFaults: number;
  perfectJumps: number;
  obstaclesCleared: number;
  totalObstacles: number;
  nextObstacle: {
    type: ObstacleType;
    distanceAway: number;
    label: string;
    hint: string;
    inTakeoffZone: boolean;
  } | null;
}

export interface DroneHudSnapshot {
  gatesCleared: number;
  totalGates: number;
  progressPct: number;
  speedKmh: number;
  speedPct: number; // 0..100 overall
  gaitLevelPct: number; // 0..100 inside current gait
  gait: Gait;
  gaitBreakdown: GaitBreakdown;
  steerInput: number; // -1 left .. +1 right
  onTrack: boolean;
  nextTurn: 'LEFT' | 'RIGHT' | 'STRAIGHT';
  nextGateDist: number;
  score: number;
  harmony: number;
  combo: number;
  maxCombo: number;
  faults: number;
  maxFaults: number;
}

export type TiltStatus = 'OFF' | 'ACTIVE' | 'UNSUPPORTED' | 'DENIED';

export interface RunSummary {
  mode: GameMode;
  levelId: string;
  levelTitle: string;
  score: number;
  stars: number; // 0..3
  harmony: number;
  maxCombo: number;
  perfectJumps: number;
  obstaclesCleared: number;
  totalObstacles: number;
  faults: number;
  maxFaults: number;
  victory: boolean;
  isNewBest: boolean;
  gaitBreakdown?: GaitBreakdown;
}

export interface ProgressData {
  bestScores: Record<string, number>;
  bestStars: Record<string, number>;
  muted: boolean;
  completedLessons?: string[];
  quizScores?: Record<string, number>;
  darkMode?: boolean;
}

export interface VirtualInputs {
  accelerate: boolean;
  brake: boolean;
  leanBack: boolean;
  leanForward: boolean;
}

export interface DroneVirtualInputs {
  pullLeft: boolean;
  pullRight: boolean;
  accelerate: boolean;
  brake: boolean;
}

export interface BondingHudSnapshot {
  step: BondingStep;
  stepIndex: number; // 1..4
  trust: number; // 0..100
  calmness: number; // 0..100
  stepProgress: number; // 0..100
  horseMood: 'WARY' | 'CURIOUS' | 'RELAXED' | 'HAPPY';
  selectedTreat: TreatType;
  treatsGiven: number;
  treatsNeeded: number;
  score: number;
  instruction: string;
}
