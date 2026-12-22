import type { Gait } from './types';

export interface Vec2Point {
  x: number;
  y: number;
}

export interface LegKinematics {
  hip: Vec2Point;
  knee: Vec2Point;
  fetlock: Vec2Point;
  hoof: Vec2Point;
  hoofAngle: number;
  isStance: boolean;
  /** Fore-aft hoof offset normalized to [-1, 1] for top-down drone view */
  normX: number;
  /** Lift height normalized to [0, 1] */
  normLift: number;
}

export interface GaitPose {
  cycle: number;
  bodyBob: number;
  pitch: number;
  /** Positive = spine arched/gathered, negative = spine hollowed/extended */
  spineFlex: number;
  /** Horizontal body stretch factor (pronounced during Gallop extension) */
  stretchX: number;
  neckPitch: number;
  headNod: number;
  /** Subtle lateral sway for walk/canter rider view */
  lateralSway: number;
  /** Rider posting vertical lift (negative = rising up out of saddle) */
  riderPostOffset: number;
  /** Rider natural forward lean offset added to player lean */
  riderBaseLean: number;
  frontNear: LegKinematics;
  frontFar: LegKinematics;
  backNear: LegKinematics;
  backFar: LegKinematics;
}

export interface GaitSpec {
  duty: number;
  /** Right-lead footfall cycle offsets in [0, 1) */
  offsets: {
    frontNear: number; // RF
    frontFar: number;  // LF
    backNear: number;  // RH
    backFar: number;   // LH
  };
  /** Beat moments [0, 1) used for synchronized hoofbeat audio */
  beatMoments: Array<{ phase: number; accent: boolean }>;
  frontReachFwd: number;
  frontReachBack: number;
  frontLift: number;
  hindReachFwd: number;
  hindReachBack: number;
  hindLift: number;
  frontOvershoot: number;
  hindOvershoot: number;
}

/**
 * Footfall schedules modeled after classic Muybridge horse locomotion:
 * - WALK:   4-beat steady (LH -> LF -> RH -> RF)
 * - TROT:   2-beat crisp diagonal pairs with aerial suspension (RF+LH, LF+RH)
 * - CANTER: 3-beat asymmetrical right-lead rock + suspension (LH -> RH+LF -> RF)
 * - GALLOP: 4-beat transverse right-lead + gathered suspension (LH -> RH -> LF -> RF)
 */
export const GAIT_SPECS: Record<Gait, GaitSpec> = {
  WALK: {
    duty: 0.62,
    offsets: {
      backFar: 0.0,    // LH
      frontFar: 0.25,  // LF
      backNear: 0.5,   // RH
      frontNear: 0.75, // RF
    },
    beatMoments: [
      { phase: 0.0, accent: false },
      { phase: 0.25, accent: true },
      { phase: 0.5, accent: false },
      { phase: 0.75, accent: true },
    ],
    frontReachFwd: 12,
    frontReachBack: -13,
    frontLift: 9,
    hindReachFwd: 12,
    hindReachBack: -13,
    hindLift: 8.5,
    frontOvershoot: 1.5,
    hindOvershoot: 1,
  },
  TROT: {
    duty: 0.42,
    offsets: {
      frontNear: 0.0, // RF + LH diagonal pair A
      backFar: 0.0,
      frontFar: 0.5,  // LF + RH diagonal pair B
      backNear: 0.5,
    },
    beatMoments: [
      { phase: 0.0, accent: true },
      { phase: 0.5, accent: false },
    ],
    frontReachFwd: 19,
    frontReachBack: -19,
    frontLift: 17,
    hindReachFwd: 18,
    hindReachBack: -19,
    hindLift: 15.5,
    frontOvershoot: 3.2,
    hindOvershoot: 2.2,
  },
  CANTER: {
    duty: 0.32,
    offsets: {
      backFar: 0.0,    // Beat 1: trailing hind (LH)
      backNear: 0.22,  // Beat 2: leading hind (RH) + trailing fore (LF)
      frontFar: 0.22,
      frontNear: 0.45, // Beat 3: leading fore (RF)
    },
    beatMoments: [
      { phase: 0.0, accent: false },
      { phase: 0.22, accent: true },
      { phase: 0.45, accent: true },
    ],
    frontReachFwd: 24,
    frontReachBack: -21,
    frontLift: 19,
    hindReachFwd: 23,
    hindReachBack: -21,
    hindLift: 17,
    frontOvershoot: 4.0,
    hindOvershoot: 3.0,
  },
  GALLOP: {
    duty: 0.24,
    offsets: {
      backFar: 0.0,    // Beat 1: trailing hind (LH)
      backNear: 0.13,  // Beat 2: leading hind (RH)
      frontFar: 0.36,  // Beat 3: trailing fore (LF)
      frontNear: 0.49, // Beat 4: leading fore (RF)
    },
    beatMoments: [
      { phase: 0.0, accent: false },
      { phase: 0.13, accent: false },
      { phase: 0.36, accent: true },
      { phase: 0.49, accent: true },
    ],
    frontReachFwd: 29,
    frontReachBack: -26,
    frontLift: 21.5,
    hindReachFwd: 28,
    hindReachBack: -27,
    hindLift: 19.5,
    frontOvershoot: 5.5,
    hindOvershoot: 4.5,
  },
};

function wrap01(v: number): number {
  return ((v % 1) + 1) % 1;
}

/**
 * Analytic 2-bone IK solver for equine leg segments.
 * Facing +X (right), +Y (down):
 * - Foreleg knee (carpus) points FORWARD (+X) => bendDir = +1
 * - Hindleg hock (tarsus) points BACKWARD (-X) => bendDir = -1
 */
function solveLegIK(
  hip: Vec2Point,
  target: Vec2Point,
  upperLen: number,
  lowerLen: number,
  bendDir: 1 | -1
): { knee: Vec2Point; fetlock: Vec2Point } {
  const dx = target.x - hip.x;
  const dy = target.y - hip.y;
  const rawDist = Math.hypot(dx, dy);
  const maxDist = Math.max(0.01, upperLen + lowerLen - 0.35);
  const minDist = Math.abs(upperLen - lowerLen) + 0.5;
  const d = Math.min(maxDist, Math.max(minDist, rawDist));

  const ux = dx / Math.max(0.0001, rawDist);
  const uy = dy / Math.max(0.0001, rawDist);

  // Law of cosines for distance along hip->target to knee projection
  const a = (upperLen * upperLen - lowerLen * lowerLen + d * d) / (2 * d);
  const hSq = Math.max(0, upperLen * upperLen - a * a);
  const h = Math.sqrt(hSq);

  // Perpendicular normal pointing forward (+X) when pointing downward (+Y)
  const nx = uy * bendDir;
  const ny = -ux * bendDir;

  const knee = {
    x: hip.x + ux * a + nx * h,
    y: hip.y + uy * a + ny * h,
  };
  const fetlock = {
    x: hip.x + ux * d,
    y: hip.y + uy * d,
  };

  return { knee, fetlock };
}

function sampleLegTarget(
  cycle: number,
  offset: number,
  duty: number,
  reachFwd: number,
  reachBack: number,
  maxLift: number,
  overshoot: number,
  hip: Vec2Point,
  groundY: number,
  bendDir: 1 | -1,
  upperLen: number,
  lowerLen: number,
  isGallopGatherBoost: number
): LegKinematics {
  const u = wrap01(cycle - offset);
  let targetX = 0;
  let targetY = groundY;
  let hoofAngle = 0;
  let isStance = false;
  let normLift = 0;

  if (u < duty) {
    // STANCE PHASE: hoof sweeps cleanly backward on the turf under body weight
    isStance = true;
    const t = u / duty;
    targetX = hip.x + reachFwd + (reachBack - reachFwd) * t;
    targetY = groundY;
    // Flat foot at mid-stance, gentle heel lift right before breakover
    hoofAngle = t > 0.72 ? (t - 0.72) * 1.6 : t < 0.14 ? (0.14 - t) * -0.8 : 0;
    normLift = 0;
  } else {
    // SWING PHASE: crisp hoof lift, knee/hock fold, forward protraction
    const s = (u - duty) / (1 - duty);
    const eased = 0.5 - 0.5 * Math.cos(Math.PI * s);
    // Lift peaks quickly after toe-off so knee snaps cleanly forward
    const liftCurve = Math.pow(Math.sin(Math.PI * s), 0.72);
    const extraLift = isGallopGatherBoost > 0 ? isGallopGatherBoost * 3.8 * liftCurve : 0;
    targetX =
      hip.x +
      reachBack +
      (reachFwd - reachBack) * eased +
      overshoot * Math.sin(Math.PI * Math.min(1, s * 1.15));
    targetY = groundY - (maxLift * liftCurve + extraLift);
    normLift = Math.min(1, liftCurve);

    // Tuck hoof naturally during swing, level before strike
    if (s < 0.55) {
      hoofAngle = bendDir === 1 ? 0.65 * Math.sin(s * Math.PI) : -0.55 * Math.sin(s * Math.PI);
    } else {
      hoofAngle = -0.18 * (1 - s);
    }
  }

  // Rigid pastern length above hoof
  const pasternLen = 5.2;
  const desiredFetlock: Vec2Point = {
    x: targetX - Math.sin(hoofAngle) * 1.2,
    y: targetY - pasternLen,
  };

  // Rigid 2-bone IK: upperLen & lowerLen stay strictly constant at all speeds
  const { knee, fetlock } = solveLegIK(hip, desiredFetlock, upperLen, lowerLen, bendDir);
  const hoof: Vec2Point = {
    x: fetlock.x + Math.sin(hoofAngle) * 1.2,
    y: fetlock.y + pasternLen,
  };

  const normX = (hoof.x - hip.x) / Math.max(1, reachFwd);

  return {
    hip,
    knee,
    fetlock,
    hoof,
    hoofAngle,
    isStance,
    normX: Math.max(-1.2, Math.min(1.2, normX)),
    normLift,
  };
}

interface JumpKeyframe {
  p: number;
  pitch: number;
  spineFlex: number;
  stretchX: number;
  neckPitch: number;
  headNod: number;
  riderLean: number;
  riderLift: number;
  fNear: [number, number, number]; // [dx, dy, hoofAngle]
  fFar: [number, number, number];
  bNear: [number, number, number];
  bFar: [number, number, number];
}

// Smooth sequential showjumping bascule: front legs fold FIRST at takeoff,
// hind legs drive then tuck over apex, front legs extend FIRST for landing!
const JUMP_KEYFRAMES: JumpKeyframe[] = [
  {
    // 0.00 — Takeoff initiation: front legs lift & fold FIRST while hind legs push off turf
    p: 0.0,
    pitch: -0.32,
    spineFlex: -0.18,
    stretchX: 1.03,
    neckPitch: -0.06,
    headNod: -0.12,
    riderLean: 0.36,
    riderLift: -2,
    fNear: [12, 16, 0.95],
    fFar: [10, 18, 0.88],
    bNear: [-14, 34, -0.35],
    bFar: [-18, 35, -0.4],
  },
  {
    // 0.20 — Rising: knees folded tight under chest, hind legs pushing & releasing
    p: 0.2,
    pitch: -0.26,
    spineFlex: 0.16,
    stretchX: 1.02,
    neckPitch: 0.18,
    headNod: 0.04,
    riderLean: 0.48,
    riderLift: -4,
    fNear: [9, 13, 1.12],
    fFar: [7, 14, 1.04],
    bNear: [-24, 29, -0.58],
    bFar: [-26, 30, -0.62],
  },
  {
    // 0.45 — Bascule apex: classic arched back over rail, front tucked & hind clearing high
    p: 0.45,
    pitch: -0.04,
    spineFlex: 0.42,
    stretchX: 1.01,
    neckPitch: 0.34,
    headNod: 0.16,
    riderLean: 0.56,
    riderLift: -5,
    fNear: [14, 15, 0.95],
    fFar: [11, 17, 0.86],
    bNear: [-17, 20, -0.78],
    bFar: [-20, 21, -0.82],
  },
  {
    // 0.68 — Early descent: front legs begin extending forward/down FIRST while hind stays tucked
    p: 0.68,
    pitch: 0.18,
    spineFlex: 0.14,
    stretchX: 1.02,
    neckPitch: 0.22,
    headNod: 0.06,
    riderLean: 0.42,
    riderLift: -3,
    fNear: [21, 24, 0.25],
    fFar: [17, 22, 0.35],
    bNear: [-19, 19, -0.68],
    bFar: [-22, 21, -0.72],
  },
  {
    // 0.88 — Landing reach: front legs fully extended toward sand, hind follows smoothly behind
    p: 0.88,
    pitch: 0.26,
    spineFlex: -0.14,
    stretchX: 1.03,
    neckPitch: 0.06,
    headNod: -0.06,
    riderLean: 0.24,
    riderLift: -1,
    fNear: [18, 33, -0.12],
    fFar: [13, 31, -0.05],
    bNear: [-15, 25, -0.35],
    bFar: [-18, 27, -0.4],
  },
  {
    // 1.00 — Touchdown: front hooves absorb load first, hind swings forward underneath
    p: 1.0,
    pitch: 0.12,
    spineFlex: -0.08,
    stretchX: 1.01,
    neckPitch: 0.04,
    headNod: 0.0,
    riderLean: 0.2,
    riderLift: 0,
    fNear: [8, 35, 0.0],
    fFar: [3, 34, 0.06],
    bNear: [-9, 31, -0.16],
    bFar: [-13, 33, -0.22],
  },
];

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothT(t: number): number {
  return t * t * (3 - 2 * t);
}

/**
 * Computes full equine body, spine, neck, rider, and 4-leg IK pose for any gait or jump arc.
 */
export function computeGaitPose(
  gait: Gait,
  stridePhase: number,
  isGrounded: boolean,
  horseVy: number,
  jumpProgress?: number
): GaitPose {
  const cycle = wrap01(stridePhase / (Math.PI * 2));
  const spec = GAIT_SPECS[gait];

  // Smooth sequential 5-phase showjumping bascule (front legs lead takeoff & landing!)
  if (!isGrounded) {
    const rawP =
      jumpProgress !== undefined
        ? Math.max(0, Math.min(1, jumpProgress))
        : Math.max(0, Math.min(1, 0.5 - horseVy * 0.001));

    let k0 = JUMP_KEYFRAMES[0];
    let k1 = JUMP_KEYFRAMES[JUMP_KEYFRAMES.length - 1];
    for (let i = 0; i < JUMP_KEYFRAMES.length - 1; i++) {
      if (rawP >= JUMP_KEYFRAMES[i].p && rawP <= JUMP_KEYFRAMES[i + 1].p) {
        k0 = JUMP_KEYFRAMES[i];
        k1 = JUMP_KEYFRAMES[i + 1];
        break;
      }
    }
    const span = Math.max(0.0001, k1.p - k0.p);
    const t = smoothT((rawP - k0.p) / span);

    const fNearHip = { x: 25, y: -35 };
    const fFarHip = { x: 22, y: -36 };
    const bNearHip = { x: -24, y: -36 };
    const bFarHip = { x: -27, y: -37 };

    const makeJumpLeg = (
      hip: Vec2Point,
      a: [number, number, number],
      b: [number, number, number],
      bendDir: 1 | -1
    ): LegKinematics => {
      const dx = lerpNum(a[0], b[0], t);
      const dy = lerpNum(a[1], b[1], t);
      const hoofAngle = lerpNum(a[2], b[2], t);
      const target = { x: hip.x + dx, y: hip.y + dy };
      const { knee, fetlock } = solveLegIK(hip, target, 18.5, 18, bendDir);
      return {
        hip,
        knee,
        fetlock,
        hoof: { x: fetlock.x + Math.sin(hoofAngle) * 3.5, y: fetlock.y + 4.8 },
        hoofAngle,
        isStance: false,
        normX: dx / 25,
        normLift: 1,
      };
    };

    return {
      cycle,
      bodyBob: 0,
      pitch: lerpNum(k0.pitch, k1.pitch, t),
      spineFlex: lerpNum(k0.spineFlex, k1.spineFlex, t),
      stretchX: lerpNum(k0.stretchX, k1.stretchX, t),
      neckPitch: lerpNum(k0.neckPitch, k1.neckPitch, t),
      headNod: lerpNum(k0.headNod, k1.headNod, t),
      lateralSway: 0,
      riderPostOffset: lerpNum(k0.riderLift, k1.riderLift, t),
      riderBaseLean: lerpNum(k0.riderLean, k1.riderLean, t),
      frontNear: makeJumpLeg(fNearHip, k0.fNear, k1.fNear, 1),
      frontFar: makeJumpLeg(fFarHip, k0.fFar, k1.fFar, 1),
      backNear: makeJumpLeg(bNearHip, k0.bNear, k1.bNear, -1),
      backFar: makeJumpLeg(bFarHip, k0.bFar, k1.bFar, -1),
    };
  }

  let bodyBob = 0;
  let pitch = 0;
  let spineFlex = 0;
  let stretchX = 1;
  let neckPitch = 0;
  let headNod = 0;
  let lateralSway = 0;
  let riderPostOffset = 0;
  let riderBaseLean = 0.08;
  let gallopGather = 0;

  if (gait === 'WALK') {
    bodyBob = -Math.abs(Math.sin(cycle * Math.PI * 2)) * 1.4;
    pitch = Math.sin(cycle * Math.PI * 4) * 0.014;
    neckPitch = 0.06;
    headNod = Math.sin(cycle * Math.PI * 4 - 0.5) * 0.055; // 2 soft nods per stride
    lateralSway = Math.sin(cycle * Math.PI * 2) * 4.2;
    riderBaseLean = 0.04;
  } else if (gait === 'TROT') {
    // Symmetric 2-beat diagonal spring: level back, crisp vertical suspension!
    const bounce = Math.sin(cycle * Math.PI * 4 - Math.PI * 0.35);
    bodyBob = -3.8 - bounce * 3.4; // highest at suspension (~0.45 & ~0.95)
    pitch = Math.sin(cycle * Math.PI * 4) * 0.016; // almost completely flat/level!
    spineFlex = 0.06; // proud collected topline
    stretchX = 1.0;
    neckPitch = -0.14; // proud arched neck
    headNod = Math.sin(cycle * Math.PI * 4) * 0.025; // remarkably steady head!
    lateralSway = Math.sin(cycle * Math.PI * 2) * 2.2;
    // Classic posting trot: rider rises on Pair A (0..0.5), sits on Pair B (0.5..1)
    riderPostOffset = -Math.max(0, Math.sin(cycle * Math.PI * 2)) * 6.5;
    riderBaseLean = 0.14;
  } else if (gait === 'CANTER') {
    // 3-beat right-lead rocking horse motion:
    // LH (0.00) -> forehand lifts; Diagonal (0.22) -> level; RF (0.45) -> forehand drops; Suspend (0.77..1.0)
    const rockWave = Math.sin(cycle * Math.PI * 2 - 0.45);
    bodyBob = -4.2 + rockWave * 5.2;
    pitch = -Math.cos(cycle * Math.PI * 2 + 0.55) * 0.105; // unmistakable rocking pitch!
    spineFlex = Math.sin(cycle * Math.PI * 2 + 1.0) * 0.22;
    stretchX = 1.02 - spineFlex * 0.06;
    neckPitch = -0.04 + Math.cos(cycle * Math.PI * 2 - 0.4) * 0.11;
    headNod = Math.sin(cycle * Math.PI * 2 - 0.6) * 0.12; // graceful single nod per stride
    lateralSway = Math.sin(cycle * Math.PI * 2 + 0.4) * 3.0;
    riderPostOffset = Math.sin(cycle * Math.PI * 2 - 0.2) * 1.4; // deep absorbed seat
    riderBaseLean = 0.22;
  } else {
    // GALLOP: dramatic contrast between gathered suspension (0.75..0.98) & full extension (0.18..0.46)!
    // extensionFactor: +1 when stretched long, -1 when coiled tight under belly
    const ext = Math.sin((cycle - 0.1) * Math.PI * 2);
    gallopGather = Math.max(0, -ext);
    spineFlex = -ext * 0.52; // hollows (-0.52) when stretched, rounds/arches (+0.52) when coiled!
    stretchX = 1.0 + ext * 0.07; // visibly lengthens & coils!
    bodyBob = -6.0 - Math.max(0, -ext - 0.15) * 6.5 + Math.max(0, ext) * 2.0;
    pitch = Math.cos((cycle - 0.08) * Math.PI * 2) * 0.125;
    // Neck stretched LOW & LONG forward (racing/gallop frame!)
    neckPitch = 0.28 + ext * 0.11;
    headNod = ext * 0.11;
    lateralSway = Math.sin(cycle * Math.PI * 2) * 1.8;
    // Jockey / two-point crouch leaning low forward out of saddle
    riderPostOffset = -3.8 + ext * 1.2;
    riderBaseLean = 0.44;
  }

  // Slight dynamic hip motion with spine flex so extension/gather reads unmistakably
  const hipSpread = (stretchX - 1) * 58;
  const fNearHip: Vec2Point = { x: 25 + hipSpread, y: -36 + spineFlex * 1.8 };
  const fFarHip: Vec2Point = { x: 22 + hipSpread, y: -37 + spineFlex * 1.8 };
  const bNearHip: Vec2Point = { x: -24 - hipSpread, y: -36 + spineFlex * 1.8 };
  const bFarHip: Vec2Point = { x: -27 - hipSpread, y: -37 + spineFlex * 1.8 };

  // Compensate ground contact Y for both bodyBob and barrel pitch so planted hooves stay on the turf!
  const sinPitch = Math.sin(pitch);
  const fNearGroundY = -bodyBob - fNearHip.x * sinPitch;
  const fFarGroundY = -bodyBob - fFarHip.x * sinPitch;
  const bNearGroundY = -bodyBob - bNearHip.x * sinPitch;
  const bFarGroundY = -bodyBob - bFarHip.x * sinPitch;

  // Foreleg upper/lower proportions (knee bends FORWARD +1)
  const fUpper = 18.5;
  const fLower = 18.0;
  // Hindleg upper/lower proportions (hock bends BACKWARD -1)
  const hUpper = 19.0;
  const hLower = 18.5;

  const frontNear = sampleLegTarget(
    cycle,
    spec.offsets.frontNear,
    spec.duty,
    spec.frontReachFwd,
    spec.frontReachBack,
    spec.frontLift,
    spec.frontOvershoot,
    fNearHip,
    fNearGroundY,
    1,
    fUpper,
    fLower,
    gallopGather
  );

  const frontFar = sampleLegTarget(
    cycle,
    spec.offsets.frontFar,
    spec.duty,
    spec.frontReachFwd - 1.5,
    spec.frontReachBack + 1.5,
    spec.frontLift - 1,
    spec.frontOvershoot * 0.92,
    fFarHip,
    fFarGroundY,
    1,
    fUpper,
    fLower,
    gallopGather
  );

  const backNear = sampleLegTarget(
    cycle,
    spec.offsets.backNear,
    spec.duty,
    spec.hindReachFwd,
    spec.hindReachBack,
    spec.hindLift,
    spec.hindOvershoot,
    bNearHip,
    bNearGroundY,
    -1,
    hUpper,
    hLower,
    gallopGather
  );

  const backFar = sampleLegTarget(
    cycle,
    spec.offsets.backFar,
    spec.duty,
    spec.hindReachFwd - 1.5,
    spec.hindReachBack + 1.5,
    spec.hindLift - 1,
    spec.hindOvershoot * 0.92,
    bFarHip,
    bFarGroundY,
    -1,
    hUpper,
    hLower,
    gallopGather
  );

  return {
    cycle,
    bodyBob,
    pitch,
    spineFlex,
    stretchX,
    neckPitch,
    headNod,
    lateralSway,
    riderPostOffset,
    riderBaseLean,
    frontNear,
    frontFar,
    backNear,
    backFar,
  };
}
