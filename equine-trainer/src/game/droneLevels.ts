import type { DroneCone, DroneGate, DroneLevelConfig, Vec2 } from './types';

export const DRONE_LEVELS: DroneLevelConfig[] = [
  {
    id: 'slalom-dasar',
    index: 1,
    title: '01. Slalom Kekang Dasar',
    subtitle: 'Arena Belok Terbuka',
    skillFocus: 'Tarik Kiri/Kanan · Tikungan Halus · Gerbang Slalom',
    trackHalfWidth: 5.4,
    maxFaults: 3,
    defaultSpeedMs: 7.2,
    waypoints: [
      { x: 0, y: 0 },
      { x: 0, y: -24 },
      { x: -12, y: -48 },
      { x: -24, y: -74 },
      { x: -8, y: -102 },
      { x: 14, y: -128 },
      { x: 24, y: -156 },
      { x: 6, y: -186 },
      { x: -16, y: -214 },
      { x: -8, y: -244 },
      { x: 10, y: -272 },
      { x: 0, y: -302 },
    ],
  },
  {
    id: 'lintasan-berkelok',
    index: 2,
    title: '02. Lintasan Berkelok',
    subtitle: 'Sirkuit Ketangkasan Penuh',
    skillFocus: 'Tikungan Tajam · Rintangan Kerucut · Keseimbangan Cepat',
    trackHalfWidth: 4.5,
    maxFaults: 3,
    defaultSpeedMs: 8.6,
    waypoints: [
      { x: 0, y: 0 },
      { x: 0, y: -22 },
      { x: 18, y: -44 },
      { x: 28, y: -70 },
      { x: 10, y: -96 },
      { x: -18, y: -116 },
      { x: -30, y: -144 },
      { x: -12, y: -172 },
      { x: 16, y: -194 },
      { x: 28, y: -224 },
      { x: 4, y: -252 },
      { x: -22, y: -276 },
      { x: -14, y: -308 },
      { x: 8, y: -336 },
      { x: 0, y: -366 },
    ],
  },
];

export interface SampledTrack {
  points: Vec2[]; // dense centerline samples every ~2m
  cumLengths: number[];
  totalLength: number;
  gates: DroneGate[];
  cones: DroneCone[];
}

function catmullRom(p0: Vec2, p1: Vec2, p2: Vec2, p3: Vec2, t: number): Vec2 {
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x:
      0.5 *
      (2 * p1.x +
        (-p0.x + p2.x) * t +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y:
      0.5 *
      (2 * p1.y +
        (-p0.y + p2.y) * t +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
  };
}

export function buildDroneTrack(config: DroneLevelConfig): SampledTrack {
  const wps = config.waypoints;
  const rawPoints: Vec2[] = [];

  for (let i = 0; i < wps.length - 1; i++) {
    const p0 = wps[Math.max(0, i - 1)];
    const p1 = wps[i];
    const p2 = wps[i + 1];
    const p3 = wps[Math.min(wps.length - 1, i + 2)];

    const steps = 16;
    for (let s = 0; s < steps; s++) {
      rawPoints.push(catmullRom(p0, p1, p2, p3, s / steps));
    }
  }
  rawPoints.push(wps[wps.length - 1]);

  const cumLengths: number[] = [0];
  let total = 0;
  for (let i = 1; i < rawPoints.length; i++) {
    const dx = rawPoints[i].x - rawPoints[i - 1].x;
    const dy = rawPoints[i].y - rawPoints[i - 1].y;
    total += Math.hypot(dx, dy);
    cumLengths.push(total);
  }

  // Place slalom gates evenly along the curve (skipping very start & very end)
  const gateCount = config.id === 'slalom-dasar' ? 9 : 12;
  const gates: DroneGate[] = [];
  const cones: DroneCone[] = [];
  let coneSeq = 1;

  for (let g = 1; g <= gateCount; g++) {
    const targetDist = (g / (gateCount + 0.5)) * total;
    const idx = findIndexAtDist(cumLengths, targetDist);
    const p = rawPoints[idx];
    const nextP = rawPoints[Math.min(rawPoints.length - 1, idx + 3)];
    const prevP = rawPoints[Math.max(0, idx - 3)];
    const aheadP = rawPoints[Math.min(rawPoints.length - 1, idx + 12)];

    const angle = Math.atan2(nextP.y - prevP.y, nextP.x - prevP.x);
    const aheadAngle = Math.atan2(aheadP.y - p.y, aheadP.x - p.x);
    let delta = aheadAngle - angle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;

    const turnHint: DroneGate['turnHint'] =
      delta < -0.14 ? 'LEFT' : delta > 0.14 ? 'RIGHT' : 'STRAIGHT';

    const gateWidth = config.trackHalfWidth * 1.48;
    gates.push({
      id: g,
      x: p.x,
      y: p.y,
      angle,
      width: gateWidth,
      turnHint,
      state: 'UPCOMING',
    });

    // Place edge training cones flanking gates or inner apexes on harder stage
    if (config.id === 'lintasan-berkelok' && g % 2 === 0) {
      const perpX = -Math.sin(angle);
      const perpY = Math.cos(angle);
      const side = g % 4 === 0 ? 1 : -1;
      const offset = config.trackHalfWidth * 0.58 * side;
      const coneIdx = Math.max(4, idx - 6);
      const cp = rawPoints[coneIdx];
      cones.push({
        id: coneSeq++,
        x: cp.x + perpX * offset,
        y: cp.y + perpY * offset,
        radius: 0.65,
        hit: false,
      });
    }
  }

  return {
    points: rawPoints,
    cumLengths,
    totalLength: total,
    gates,
    cones,
  };
}

function findIndexAtDist(cumLengths: number[], dist: number): number {
  for (let i = 0; i < cumLengths.length; i++) {
    if (cumLengths[i] >= dist) return i;
  }
  return cumLengths.length - 1;
}
