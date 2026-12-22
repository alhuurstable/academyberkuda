import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { computeGaitPose, GAIT_SPECS, type LegKinematics } from '../game/gaitKinematics';
import { GAIT_ORDER } from '../game/levels';
import type { Gait } from '../game/types';

const GAIT_DESCRIPTIONS: Record<Gait, { beats: string; feel: string; posture: string }> = {
  WALK: {
    beats: '4 ketukan santai',
    feel: 'Ayunan lembut kiri-kanan tanpa fase melayang.',
    posture: 'Duduk rileks mengikuti gerakan pinggul kuda.',
  },
  TROT: {
    beats: '2 ketukan diagonal',
    feel: 'Pasangan kaki diagonal menapak bersama, punggung tetap stabil dan memantul.',
    posture: 'Posting trot: naik-turun mengikuti satu pasangan diagonal.',
  },
  CANTER: {
    beats: '3 ketukan mengayun',
    feel: 'Irama seperti kuda goyang dengan satu fase melayang singkat.',
    posture: 'Duduk dalam (deep seat) menyerap ayunan pinggul.',
  },
  GALLOP: {
    beats: '4 ketukan cepat',
    feel: 'Tubuh memanjang penuh lalu terlipat rapat di udara.',
    posture: 'Posisi two-point rendah condong ke depan.',
  },
};

const GAIT_FREQ: Record<Gait, number> = {
  WALK: 5.5,
  TROT: 7.4,
  CANTER: 7.6,
  GALLOP: 9.6,
};

function drawLeg(
  ctx: CanvasRenderingContext2D,
  leg: LegKinematics,
  isFore: boolean,
  upperColor: string,
  pointsColor: string
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = upperColor;
  ctx.lineWidth = isFore ? 8 : 9.6;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y);
  ctx.lineTo(leg.knee.x, leg.knee.y);
  ctx.stroke();

  ctx.fillStyle = upperColor;
  ctx.beginPath();
  ctx.arc(leg.knee.x, leg.knee.y, isFore ? 3.5 : 4.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = pointsColor;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(leg.knee.x, leg.knee.y);
  ctx.lineTo(leg.fetlock.x, leg.fetlock.y);
  ctx.stroke();

  ctx.fillStyle = pointsColor;
  ctx.beginPath();
  ctx.arc(leg.fetlock.x, leg.fetlock.y, 2.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = pointsColor;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(leg.fetlock.x, leg.fetlock.y);
  ctx.lineTo(leg.hoof.x, leg.hoof.y - 1);
  ctx.stroke();

  ctx.save();
  ctx.translate(leg.hoof.x, leg.hoof.y);
  ctx.rotate(leg.hoofAngle);
  ctx.fillStyle = leg.isStance ? '#B45309' : '#181310';
  ctx.beginPath();
  ctx.moveTo(-3.4, 1.5);
  ctx.lineTo(-2.5, -3.2);
  ctx.lineTo(2.5, -2.7);
  ctx.lineTo(4.6, 1.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

interface GaitVisualizerProps {
  darkMode?: boolean;
}

export function GaitVisualizer({ darkMode = false }: GaitVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gait, setGait] = useState<Gait>('TROT');
  const [playing, setPlaying] = useState(true);
  const [slowMo, setSlowMo] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [stanceState, setStanceState] = useState({
    backFar: false,
    backNear: false,
    frontFar: false,
    frontNear: false,
  });

  const stateRef = useRef({
    gait,
    playing,
    slowMo,
    soundOn,
    darkMode,
    phase: 0,
    time: 0,
  });

  stateRef.current.gait = gait;
  stateRef.current.playing = playing;
  stateRef.current.slowMo = slowMo;
  stateRef.current.soundOn = soundOn;
  stateRef.current.darkMode = darkMode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let uiSync = 0;

    const tick = (now: number) => {
      const rawDt = (now - lastTs) / 1000;
      lastTs = now;
      const dt = Math.min(0.05, Math.max(0, rawDt));
      const s = stateRef.current;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 560;
      const cssH = canvas.clientHeight || 220;
      if (canvas.width !== Math.floor(cssW * dpr) || canvas.height !== Math.floor(cssH * dpr)) {
        canvas.width = Math.floor(cssW * dpr);
        canvas.height = Math.floor(cssH * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (s.playing) {
        const prevCycle = (s.phase / (Math.PI * 2)) % 1;
        const speedMult = s.slowMo ? 0.45 : 1;
        s.phase += GAIT_FREQ[s.gait] * dt * speedMult;
        s.time += dt * speedMult;
        const currCycle = (s.phase / (Math.PI * 2)) % 1;

        if (s.soundOn) {
          const beats = GAIT_SPECS[s.gait].beatMoments;
          for (const b of beats) {
            const crossed =
              currCycle >= prevCycle
                ? prevCycle < b.phase && currCycle >= b.phase
                : b.phase > prevCycle || b.phase <= currCycle;
            if (crossed) {
              soundEngine.playHoofbeat(s.gait, b.accent);
              break;
            }
          }
        }
      }

      const pose = computeGaitPose(s.gait, s.phase, true, 0);

      // Clean arena study background matched to theme
      const isDark = s.darkMode;
      ctx.fillStyle = isDark ? '#0F1B14' : '#F2EFE8';
      ctx.fillRect(0, 0, cssW, cssH);

      const groundY = cssH - 40;
      ctx.fillStyle = isDark ? '#1A2B20' : '#DFD5C3';
      ctx.fillRect(0, groundY, cssW, cssH - groundY);

      ctx.strokeStyle = isDark ? '#2B4434' : '#C9BBA3';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(cssW, groundY);
      ctx.stroke();

      // Gentle scrolling track markers to convey forward motion
      ctx.fillStyle = isDark ? '#2E4736' : '#B8A88C';
      const scroll = (s.time * (s.gait === 'WALK' ? 40 : s.gait === 'TROT' ? 88 : s.gait === 'CANTER' ? 125 : 175)) % 64;
      for (let x = -scroll; x < cssW + 64; x += 64) {
        ctx.fillRect(x, groundY + 12, 22, 3);
      }

      const scale = Math.min(1.8, Math.max(1.25, cssW / 380));
      const cx = cssW * 0.5;

      // Ground shadow
      ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.36)' : 'rgba(18, 39, 28, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cx, groundY + 2, 46 * scale, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, groundY);
      ctx.scale(scale, scale);
      ctx.translate(0, pose.bodyBob);
      ctx.scale(pose.stretchX, 1);
      ctx.rotate(pose.pitch);

      const coatMain = '#7D3E1C';
      const coatDark = '#4E240E';
      const coatHighlight = '#9C542B';
      const points = '#271710';

      // Far legs
      drawLeg(ctx, pose.backFar, false, coatDark, '#1E110C');
      drawLeg(ctx, pose.frontFar, true, coatDark, '#1E110C');

      // Tail
      ctx.save();
      ctx.translate(-39, -49 + pose.spineFlex * 1.4);
      ctx.rotate(
        (s.gait === 'GALLOP' ? -0.92 : s.gait === 'CANTER' ? -0.68 : s.gait === 'TROT' ? -0.45 : -0.2) +
          Math.sin(s.time * 8 + s.phase) * 0.15
      );
      ctx.fillStyle = points;
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.quadraticCurveTo(-18, 5, -36 - (s.gait === 'GALLOP' ? 8 : 0), 22);
      ctx.quadraticCurveTo(-22, 24, -6, 9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Barrel with spine flex
      const arch = pose.spineFlex * 5.2;
      ctx.fillStyle = coatMain;
      ctx.beginPath();
      ctx.moveTo(-40, -47);
      ctx.quadraticCurveTo(-36, -63, -18, -60 - arch);
      ctx.quadraticCurveTo(4, -56 - arch * 1.25, 22, -62);
      ctx.quadraticCurveTo(39, -59, 41, -44);
      ctx.quadraticCurveTo(39, -29, 20, -29);
      ctx.quadraticCurveTo(-2, -26 + arch * 0.45, -24, -30);
      ctx.quadraticCurveTo(-41, -32, -40, -47);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = coatHighlight;
      ctx.beginPath();
      ctx.ellipse(2, -49 - arch * 0.35, 26, 7.2, -0.04, 0, Math.PI * 2);
      ctx.fill();

      // Neck & head
      ctx.save();
      ctx.translate(29, -52);
      ctx.rotate(pose.neckPitch + pose.headNod * 0.65);
      ctx.fillStyle = coatMain;
      ctx.beginPath();
      ctx.moveTo(-9, 13);
      ctx.quadraticCurveTo(-6, -12, 14, -29);
      ctx.lineTo(27, -23);
      ctx.quadraticCurveTo(18, -3, 9, 15);
      ctx.closePath();
      ctx.fill();

      ctx.translate(22, -26);
      ctx.rotate(0.42 + pose.headNod * 0.55 - Math.max(0, pose.neckPitch) * 0.45);
      ctx.fillStyle = coatMain;
      ctx.beginPath();
      ctx.moveTo(-8, -7);
      ctx.lineTo(22, -3);
      ctx.lineTo(24, 5);
      ctx.lineTo(6, 9);
      ctx.lineTo(-9, 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = coatMain;
      ctx.beginPath();
      ctx.moveTo(-5, -6);
      ctx.lineTo(-2, -16);
      ctx.lineTo(3, -6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Saddle pad + near legs
      ctx.fillStyle = '#F7F3EA';
      ctx.fillRect(-15, -63 - arch * 0.85, 26, 11);
      ctx.fillStyle = '#3F2010';
      ctx.beginPath();
      ctx.ellipse(-2, -61 - arch * 0.85, 12, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();

      drawLeg(ctx, pose.backNear, false, coatMain, points);
      drawLeg(ctx, pose.frontNear, true, coatMain, points);

      ctx.restore();

      uiSync += dt;
      if (uiSync > 0.05) {
        uiSync = 0;
        setStanceState({
          backFar: pose.backFar.isStance,
          backNear: pose.backNear.isStance,
          frontFar: pose.frontFar.isStance,
          frontNear: pose.frontNear.isStance,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const meta = GAIT_DESCRIPTIONS[gait];

  return (
    <div className="rounded-xl border border-[#E2DDD3] bg-white p-5 sm:p-6 dark:border-[#23382C] dark:bg-[#132018]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="text-base font-semibold text-[#12271C] dark:text-[#F3F0E8]">
            Laboratorium Gerak Kuda (Interaktif)
          </h4>
          <p className="text-xs text-[#5E655E] dark:text-[#9AA398]">
            Pilih gaya langkah untuk melihat kuku yang sedang menapak tanah (kuning keemasan).
          </p>
        </div>

        {/* Interactive Gait Selector */}
        <div className="inline-flex rounded-lg bg-[#F2EFE8] p-1 border border-[#E2DDD3] gap-0.5 self-start dark:bg-[#0F1B14] dark:border-[#23382C]">
          {GAIT_ORDER.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGait(g)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                gait === g
                  ? 'bg-[#12271C] text-[#FAF8F4] dark:bg-amber-700 dark:text-[#FAF8F4]'
                  : 'text-[#4A534B] hover:text-[#12271C] dark:text-[#B9C1B6] dark:hover:text-[#F3F0E8]'
              }`}
            >
              {g === 'WALK'
                ? 'Walk'
                : g === 'TROT'
                  ? 'Trot'
                  : g === 'CANTER'
                    ? 'Canter'
                    : 'Gallop'}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E8E3D9] dark:border-[#23382C]">
        <canvas
          ref={canvasRef}
          className="block h-[220px] sm:h-[250px] w-full"
          aria-label={`Visualisasi interaktif gerakan kuda gaya ${gait}`}
        />
      </div>

      {/* Controls & Live Stance Readout */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E3D9] dark:border-[#1E3126]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8D1C5] bg-[#FAF9F6] text-xs font-semibold text-[#12271C] hover:border-[#B45309] transition-colors whitespace-nowrap dark:border-[#2A4234] dark:bg-[#16251C] dark:text-[#EAE3D5] dark:hover:border-amber-500"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playing ? 'Jeda' : 'Putar'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSlowMo((s) => !s)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              slowMo
                ? 'bg-amber-700 border-amber-700 text-white'
                : 'border-[#D8D1C5] bg-[#FAF9F6] text-[#12271C] hover:border-[#B45309] dark:border-[#2A4234] dark:bg-[#16251C] dark:text-[#EAE3D5] dark:hover:border-amber-500'
            }`}
          >
            {slowMo ? 'Lambat 0.45×' : 'Kecepatan Normal'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              setSoundOn((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              soundOn
                ? 'bg-[#12271C] border-[#12271C] text-[#FAF8F4] dark:bg-emerald-800 dark:border-emerald-600'
                : 'border-[#D8D1C5] bg-[#FAF9F6] text-[#12271C] hover:border-[#B45309] dark:border-[#2A4234] dark:bg-[#16251C] dark:text-[#EAE3D5] dark:hover:border-amber-500'
            }`}
          >
            {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>{soundOn ? 'Suara Ketukan' : 'Suara Mati'}</span>
          </button>
        </div>

        {/* Live Footfall Readout */}
        <div className="flex items-center gap-1.5 text-[11px] font-mono-tabular">
          <span className="font-sans text-[#5E655E] dark:text-[#9AA398] mr-1">Menapak:</span>
          {[
            { key: 'backFar' as const, label: 'LH' },
            { key: 'backNear' as const, label: 'RH' },
            { key: 'frontFar' as const, label: 'LF' },
            { key: 'frontNear' as const, label: 'RF' },
          ].map((foot) => (
            <span
              key={foot.key}
              className={`px-2 py-0.5 rounded font-semibold transition-colors ${
                stanceState[foot.key]
                  ? 'bg-amber-600 text-white'
                  : 'bg-[#F2EFE8] text-[#7A827A] dark:bg-[#0F1B14] dark:text-[#728075]'
              }`}
            >
              {foot.label}
            </span>
          ))}
        </div>
      </div>

      {/* Concise Gait Summary */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <div className="text-[#5E655E] dark:text-[#9AA398]">Ketukan</div>
          <div className="mt-0.5 font-semibold text-[#12271C] dark:text-[#F3F0E8]">{meta.beats}</div>
        </div>
        <div>
          <div className="text-[#5E655E] dark:text-[#9AA398]">Rasa Gerakan</div>
          <div className="mt-0.5 text-[#354037] dark:text-[#C8C4B8]">{meta.feel}</div>
        </div>
        <div>
          <div className="text-[#5E655E] dark:text-[#9AA398]">Posisi Penunggang</div>
          <div className="mt-0.5 text-[#354037] dark:text-[#C8C4B8]">{meta.posture}</div>
        </div>
      </div>
    </div>
  );
}
