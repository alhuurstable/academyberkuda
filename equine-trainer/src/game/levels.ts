import type { Gait, GaitBreakdown, LevelConfig, ObstacleType } from './types';

export const GAIT_ORDER: Gait[] = ['WALK', 'TROT', 'CANTER', 'GALLOP'];

export const GAIT_INFO: Record<
  Gait,
  {
    label: string;
    shortLabel: string;
    englishLabel: string;
    minSpeed: number; // m/s
    maxSpeed: number; // m/s
    idealSpeed: number; // m/s
    kmhRange: string;
  }
> = {
  WALK: {
    label: 'Jalan (Walk)',
    shortLabel: 'Walk',
    englishLabel: 'Walk',
    minSpeed: 2.2,
    maxSpeed: 5.2,
    idealSpeed: 3.8,
    kmhRange: '8–18 km/j',
  },
  TROT: {
    label: 'Derap (Trot)',
    shortLabel: 'Trot',
    englishLabel: 'Trot',
    minSpeed: 5.2,
    maxSpeed: 8.8,
    idealSpeed: 7.0,
    kmhRange: '19–31 km/j',
  },
  CANTER: {
    label: 'Congklang (Canter)',
    shortLabel: 'Canter',
    englishLabel: 'Canter',
    minSpeed: 8.8,
    maxSpeed: 12.6,
    idealSpeed: 10.6,
    kmhRange: '32–45 km/j',
  },
  GALLOP: {
    label: 'Pacu (Gallop)',
    shortLabel: 'Gallop',
    englishLabel: 'Gallop',
    minSpeed: 12.6,
    maxSpeed: 16.5,
    idealSpeed: 14.5,
    kmhRange: '46–59 km/j',
  },
};

export const OBSTACLE_META: Record<
  ObstacleType,
  { label: string; hint: string; heightPx: number; widthM: number }
> = {
  CAVALETTI: {
    label: 'Palang Cavaletti',
    hint: 'Trot stabil atau Spasi untuk melompat',
    heightPx: 26,
    widthM: 1.4,
  },
  VERTICAL: {
    label: 'Pagar Kayu',
    hint: 'Tekan Spasi di Zona Tolak',
    heightPx: 54,
    widthM: 1.5,
  },
  OXER: {
    label: 'Pagar Semak Lebar',
    hint: 'Canter + Condong (→) + Spasi',
    heightPx: 62,
    widthM: 3.1,
  },
  WATER: {
    label: 'Lintasan Air',
    hint: 'Tahan kekang (↓) ke Walk atau Trot',
    heightPx: 12,
    widthM: 8.5,
  },
};

export function speedToGait(speedMs: number): Gait {
  if (speedMs < 5.2) return 'WALK';
  if (speedMs < 8.8) return 'TROT';
  if (speedMs < 12.6) return 'CANTER';
  return 'GALLOP';
}

export function getGaitProgressPct(speedMs: number): number {
  const gait = speedToGait(speedMs);
  const info = GAIT_INFO[gait];
  const raw = ((speedMs - info.minSpeed) / Math.max(0.1, info.maxSpeed - info.minSpeed)) * 100;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function getTotalSpeedPct(speedMs: number): number {
  const min = GAIT_INFO.WALK.minSpeed;
  const max = GAIT_INFO.GALLOP.maxSpeed;
  return Math.max(0, Math.min(100, Math.round(((speedMs - min) / (max - min)) * 100)));
}

export function computeGaitPercentages(times: Record<Gait, number>): GaitBreakdown {
  const total = times.WALK + times.TROT + times.CANTER + times.GALLOP;
  if (total <= 0.01) {
    return { walk: 0, trot: 100, canter: 0, gallop: 0 };
  }
  const walk = Math.round((times.WALK / total) * 100);
  const trot = Math.round((times.TROT / total) * 100);
  const canter = Math.round((times.CANTER / total) * 100);
  let gallop = 100 - walk - trot - canter;
  if (gallop < 0) gallop = 0;
  return { walk, trot, canter, gallop };
}

function obs(
  x: number,
  type: ObstacleType,
  takeoffBefore = 5.2,
  takeoffEnd = 0.6
) {
  const meta = OBSTACLE_META[type];
  return {
    x,
    type,
    width: meta.widthM,
    height: meta.heightPx,
    takeoffStart: takeoffBefore,
    takeoffEnd,
  };
}

export const LEVELS: LevelConfig[] = [
  {
    id: 'dasar',
    index: 1,
    title: '01. Dasar & Keseimbangan',
    subtitle: 'Arena Latihan Pagi',
    skillFocus: 'Kontrol Tempo · Half-Halt · Lompatan Dasar',
    totalDistance: 420,
    maxFaults: 3,
    initialGait: 'WALK',
    segments: [
      { start: 0, end: 85, targetGait: 'TROT', label: 'Pemanasan Derap' },
      { start: 85, end: 185, targetGait: 'TROT', label: 'Ritme Cavaletti' },
      { start: 185, end: 270, targetGait: 'WALK', label: 'Kontrol Kekang' },
      { start: 270, end: 420, targetGait: 'CANTER', label: 'Pagar Pembuka' },
    ],
    obstacles: [
      obs(95, 'CAVALETTI', 4.6, 0.5),
      obs(145, 'CAVALETTI', 4.6, 0.5),
      obs(215, 'WATER', 4.0, 0.5),
      obs(305, 'VERTICAL', 5.8, 0.5),
      obs(370, 'VERTICAL', 5.8, 0.5),
    ],
  },
  {
    id: 'rintangan',
    index: 2,
    title: '02. Lintasan Rintangan',
    subtitle: 'Lapangan Lompat Terbuka',
    skillFocus: 'Posisi Condong (Two-Point) · Transisi Congklang',
    totalDistance: 620,
    maxFaults: 3,
    initialGait: 'TROT',
    segments: [
      { start: 0, end: 150, targetGait: 'CANTER', label: 'Pendekatan Congklang' },
      { start: 150, end: 265, targetGait: 'TROT', label: 'Pulihkan Ritme' },
      { start: 265, end: 455, targetGait: 'CANTER', label: 'Seri Pagar Semak' },
      { start: 455, end: 620, targetGait: 'CANTER', label: 'Finis Arena' },
    ],
    obstacles: [
      obs(72, 'VERTICAL', 5.8, 0.5),
      obs(135, 'OXER', 6.2, 0.5),
      obs(205, 'WATER', 4.0, 0.5),
      obs(248, 'CAVALETTI', 4.8, 0.5),
      obs(320, 'VERTICAL', 5.8, 0.5),
      obs(392, 'OXER', 6.2, 0.5),
      obs(485, 'VERTICAL', 5.8, 0.5),
      obs(560, 'OXER', 6.2, 0.5),
    ],
  },
  {
    id: 'ketangkasan',
    index: 3,
    title: '03. Uji Ketangkasan',
    subtitle: 'Kejuaraan Lintas Alam',
    skillFocus: 'Pacu Penuh · Kendali Mendadak · Rintangan Ganda',
    totalDistance: 840,
    maxFaults: 3,
    initialGait: 'TROT',
    segments: [
      { start: 0, end: 195, targetGait: 'CANTER', label: 'Lintasan Awal' },
      { start: 195, end: 335, targetGait: 'GALLOP', label: 'Pacu Rintangan Lebar' },
      { start: 335, end: 445, targetGait: 'WALK', label: 'Half-Halt Air' },
      { start: 445, end: 645, targetGait: 'CANTER', label: 'Kombinasi Ganda' },
      { start: 645, end: 840, targetGait: 'GALLOP', label: 'Sprint Akhir' },
    ],
    obstacles: [
      obs(68, 'CAVALETTI', 4.8, 0.5),
      obs(132, 'VERTICAL', 5.8, 0.5),
      obs(220, 'OXER', 6.5, 0.5),
      obs(295, 'OXER', 6.5, 0.5),
      obs(375, 'WATER', 4.0, 0.5),
      obs(475, 'VERTICAL', 5.8, 0.5),
      obs(535, 'VERTICAL', 5.8, 0.5),
      obs(615, 'OXER', 6.4, 0.5),
      obs(700, 'WATER', 4.0, 0.5),
      obs(775, 'OXER', 6.8, 0.5),
    ],
  },
];
