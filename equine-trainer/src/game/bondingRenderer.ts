import type { BondingStep, FloatingCue, TreatType } from './types';
import {
  drawAtmosphericVignette,
  drawOakTree,
  drawPineTree,
  drawSunShafts,
  drawTaperedSegment,
  drawVolumetricCloud,
  getProceduralTextures,
} from './visualAssets';

export interface BondingParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'SPARK' | 'HEART' | 'CRUMB';
}

export interface BondingRenderState {
  width: number;
  height: number;
  time: number;
  step: BondingStep;
  riderX: number; // world units (-3.0 .. +0.4)
  riderWalkPhase: number;
  horseX: number; // world units (~1.4)
  horseMood: 'WARY' | 'CURIOUS' | 'RELAXED' | 'HAPPY';
  blinkAmount: number; // 0..1
  chewTimer: number; // > 0 when munching
  headNod: number; // radians
  earAngle: number; // radians (-0.2 relaxed .. +0.25 alert)
  petHighlightAlpha: number;
  treatPos: { x: number; y: number; visible: boolean; type: TreatType };
  mountProgress: number; // 0..1
  cameraZoom: number; // 1.0 .. 1.42
  cameraOffsetX: number; // world units
  cameraOffsetY: number; // world units
  particles: BondingParticle[];
  floatingCues: FloatingCue[];
  isTitleDemo: boolean;
}

export function getBondingTransform(
  width: number,
  height: number,
  zoom: number,
  camOffsetX: number,
  camOffsetY: number
) {
  const baseScale = Math.min(width / 680, height / 460);
  const ppm = Math.max(54, Math.min(135, baseScale * 95)) * zoom;
  const originX = width * 0.5 - camOffsetX * ppm;
  const originY = height * 0.72 - camOffsetY * ppm;
  return { ppm, originX, originY };
}

export function renderBondingScene(
  ctx: CanvasRenderingContext2D,
  s: BondingRenderState
): void {
  const { width, height, time } = s;
  if (width <= 0 || height <= 0) return;

  const { ppm, originX, originY } = getBondingTransform(
    width,
    height,
    s.cameraZoom,
    s.cameraOffsetX,
    s.cameraOffsetY
  );
  const textures = getProceduralTextures(ctx);

  ctx.save();

  // 1. Atmospheric golden-hour morning paddock sky
  const horizonY = Math.round(originY - 1.38 * ppm);
  const skyGrad = ctx.createLinearGradient(0, 0, 0, Math.max(120, horizonY));
  skyGrad.addColorStop(0, '#2B4249');
  skyGrad.addColorStop(0.32, '#5F7775');
  skyGrad.addColorStop(0.68, '#B8AC91');
  skyGrad.addColorStop(1, '#F2CF98');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Soft golden sun & volumetric shafts
  const sunX = width * 0.78;
  const sunY = Math.max(56, horizonY * 0.42);
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 210);
  sunGlow.addColorStop(0, 'rgba(255, 250, 232, 0.96)');
  sunGlow.addColorStop(0.24, 'rgba(255, 224, 162, 0.48)');
  sunGlow.addColorStop(1, 'rgba(229, 174, 108, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 210, 0, Math.PI * 2);
  ctx.fill();

  drawSunShafts(ctx, sunX, sunY, originY, time);

  // Volumetric morning clouds
  drawVolumetricCloud(ctx, width * 0.24 + Math.sin(time * 0.08) * 18, Math.max(52, horizonY * 0.28), 160, 38, 0.56);
  drawVolumetricCloud(ctx, width * 0.62 - Math.cos(time * 0.06) * 14, Math.max(66, horizonY * 0.4), 140, 32, 0.48);

  // Distant pine ridge + estate hills
  ctx.fillStyle = '#334F41';
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 20);
  for (let x = 0; x <= width + 40; x += 40) {
    const h = Math.sin(x * 0.0055) * 18 + Math.cos(x * 0.011) * 10 + 38;
    ctx.lineTo(x, horizonY - h);
  }
  ctx.lineTo(width, horizonY + 40);
  ctx.closePath();
  ctx.fill();

  // Scattered distant pine & oak trees
  for (let i = 0; i < 6; i++) {
    const tx = width * (0.08 + i * 0.18);
    if (i % 2 === 0) {
      drawPineTree(ctx, tx, horizonY - 8, 56 + (i % 3) * 12, '#1D3528', '#335840');
    } else {
      drawOakTree(ctx, tx, horizonY - 6, 0.95, '#193221', '#274B30', '#587A48');
    }
  }

  // Timber stable shelter silhouette on right midground
  drawStableBarn(ctx, originX + 3.15 * ppm, originY - 0.15 * ppm, ppm, textures.woodPattern);

  // Warm meadow paddock ground
  const turfGrad = ctx.createLinearGradient(0, horizonY, 0, height);
  turfGrad.addColorStop(0, '#3C6242');
  turfGrad.addColorStop(0.28, '#23472F');
  turfGrad.addColorStop(1, '#0D1E14');
  ctx.fillStyle = turfGrad;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // Textured woodgrain paddock fence
  drawPaddockFence(ctx, width, originY, ppm, originX, textures.woodPattern);

  // All-weather sand paddock footing strip
  const sandGrad = ctx.createLinearGradient(0, originY - 0.06 * ppm, 0, originY + 0.24 * ppm);
  sandGrad.addColorStop(0, '#96764E');
  sandGrad.addColorStop(0.6, '#6E5234');
  sandGrad.addColorStop(1, '#44321F');
  ctx.fillStyle = sandGrad;
  ctx.fillRect(0, originY - 0.06 * ppm, width, 0.3 * ppm);

  if (textures.sandPattern) {
    ctx.save();
    ctx.translate(originX % 128, originY - 0.06 * ppm);
    ctx.fillStyle = textures.sandPattern;
    ctx.fillRect(-originX - 128, 0, width + 320, 0.3 * ppm);
    ctx.restore();
  }

  if (textures.grassPattern) {
    ctx.save();
    ctx.translate(originX % 128, originY + 0.24 * ppm);
    ctx.fillStyle = textures.grassPattern;
    ctx.fillRect(-originX - 128, 0, width + 320, height - originY);
    ctx.restore();
  }

  // Hay bale prop on far right
  drawHayBale(ctx, originX + 2.95 * ppm, originY + 0.04 * ppm, ppm);

  // 2. Soft grounded radial shadows
  const horseScreenX = originX + s.horseX * ppm;
  const riderScreenX = originX + s.riderX * ppm;

  const hSh = ctx.createRadialGradient(horseScreenX, originY + 0.07 * ppm, 0.1 * ppm, horseScreenX, originY + 0.07 * ppm, 1.05 * ppm);
  hSh.addColorStop(0, 'rgba(6, 14, 9, 0.48)');
  hSh.addColorStop(1, 'rgba(6, 14, 9, 0)');
  ctx.fillStyle = hSh;
  ctx.beginPath();
  ctx.ellipse(horseScreenX, originY + 0.07 * ppm, 1.05 * ppm, 0.15 * ppm, 0, 0, Math.PI * 2);
  ctx.fill();

  if (s.mountProgress < 0.75) {
    const rSh = ctx.createRadialGradient(riderScreenX, originY + 0.07 * ppm, 0.04 * ppm, riderScreenX, originY + 0.07 * ppm, 0.38 * ppm);
    rSh.addColorStop(0, 'rgba(6, 14, 9, 0.42)');
    rSh.addColorStop(1, 'rgba(6, 14, 9, 0)');
    ctx.fillStyle = rSh;
    ctx.beginPath();
    ctx.ellipse(riderScreenX, originY + 0.07 * ppm, 0.38 * ppm, 0.1 * ppm, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Draw Realistic Standing Horse (facing LEFT toward rider)
  drawBondingHorse(ctx, horseScreenX, originY, ppm, s);

  // 4. Draw Rider
  if (!s.isTitleDemo) {
    drawBondingRider(ctx, riderScreenX, horseScreenX, originY, ppm, s);
  }

  // 5. Petting target aura on horse face during PET step
  if (!s.isTitleDemo && s.step === 'PET' && s.petHighlightAlpha > 0.02) {
    const faceX = horseScreenX - 1.02 * ppm;
    const faceY = originY - 1.42 * ppm;
    ctx.save();
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.58 + Math.sin(time * 4) * 0.25})`;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.ellipse(faceX, faceY, 0.36 * ppm, 0.26 * ppm, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 6. Floating Treat
  if (!s.isTitleDemo && s.step === 'FEED' && s.treatPos.visible) {
    const tx = originX + s.treatPos.x * ppm;
    const ty = originY + s.treatPos.y * ppm;
    drawTreat(ctx, tx, ty, ppm * 0.3, s.treatPos.type);
  }

  // 7. Particles
  for (const p of s.particles) {
    if (!p.active) continue;
    const px = originX + p.x * ppm;
    const py = originY + p.y * ppm;
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.kind === 'HEART') {
      drawHeart(ctx, px, py, p.size * (ppm / 90), p.color);
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(px, py, p.size * (ppm / 95), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Subtle vignette framing
  drawAtmosphericVignette(ctx, width, height, 0.26);

  // 8. Floating cues
  if (!s.isTitleDemo) {
    ctx.save();
    ctx.textAlign = 'center';
    for (const c of s.floatingCues) {
      const t = 1 - c.life / c.maxLife;
      const alpha = c.life < 0.35 ? c.life / 0.35 : 1;
      const cx = originX + c.x * ppm;
      const cy = originY + c.y * ppm - t * 34;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = 'rgba(7, 14, 10, 0.82)';
      ctx.fillText(c.text, cx + 1, cy + 1.5);
      ctx.fillStyle =
        c.tone === 'good'
          ? '#6EE7B7'
          : c.tone === 'warn'
            ? '#FCA5A5'
            : '#FCD34D';
      ctx.fillText(c.text, cx, cy);
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawStableBarn(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  ppm: number,
  woodPattern: CanvasPattern | null
): void {
  const bw = 2.1 * ppm;
  const bh = 1.25 * ppm;

  ctx.save();
  // Barn wall
  const wGrad = ctx.createLinearGradient(0, baseY - bh, 0, baseY);
  wGrad.addColorStop(0, '#5A3A24');
  wGrad.addColorStop(1, '#3B2516');
  ctx.fillStyle = wGrad;
  ctx.fillRect(x - bw * 0.5, baseY - bh, bw, bh);

  if (woodPattern) {
    ctx.fillStyle = woodPattern;
    ctx.fillRect(x - bw * 0.5, baseY - bh, bw, bh);
  }

  // Dark arched stable door opening
  ctx.fillStyle = '#18100A';
  ctx.fillRect(x - bw * 0.16, baseY - bh * 0.62, bw * 0.32, bh * 0.62);

  // Slanted dark slate roof with overhang
  ctx.fillStyle = '#1F2925';
  ctx.beginPath();
  ctx.moveTo(x - bw * 0.62, baseY - bh + 0.05 * ppm);
  ctx.lineTo(x, baseY - bh - 0.55 * ppm);
  ctx.lineTo(x + bw * 0.62, baseY - bh + 0.05 * ppm);
  ctx.closePath();
  ctx.fill();

  // Warm roof rim highlight
  ctx.strokeStyle = 'rgba(245, 206, 146, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, baseY - bh - 0.55 * ppm);
  ctx.lineTo(x + bw * 0.62, baseY - bh + 0.05 * ppm);
  ctx.stroke();

  ctx.restore();
}

function drawPaddockFence(
  ctx: CanvasRenderingContext2D,
  width: number,
  originY: number,
  ppm: number,
  originX: number,
  woodPattern: CanvasPattern | null
): void {
  const topY = originY - 0.88 * ppm;
  const midY = originY - 0.46 * ppm;

  const railGrad = ctx.createLinearGradient(0, topY, 0, topY + 0.09 * ppm);
  railGrad.addColorStop(0, '#B07B4B');
  railGrad.addColorStop(0.5, '#7A4E29');
  railGrad.addColorStop(1, '#4C2E17');
  ctx.fillStyle = railGrad;
  ctx.fillRect(0, topY, width, 0.09 * ppm);
  ctx.fillRect(0, midY, width, 0.08 * ppm);

  if (woodPattern) {
    ctx.fillStyle = woodPattern;
    ctx.fillRect(0, topY, width, 0.09 * ppm);
    ctx.fillRect(0, midY, width, 0.08 * ppm);
  }

  const postSpacing = 1.65 * ppm;
  const offset = ((originX % postSpacing) + postSpacing) % postSpacing;
  for (let px = offset - postSpacing; px < width + postSpacing; px += postSpacing) {
    ctx.fillStyle = '#5E391D';
    ctx.fillRect(px - 0.065 * ppm, originY - 1.08 * ppm, 0.13 * ppm, 1.12 * ppm);
    ctx.fillStyle = '#9D6D41';
    ctx.fillRect(px + 0.01 * ppm, originY - 1.08 * ppm, 0.05 * ppm, 1.12 * ppm);
  }
}

function drawHayBale(
  ctx: CanvasRenderingContext2D,
  x: number,
  originY: number,
  ppm: number
): void {
  const w = 0.88 * ppm;
  const h = 0.52 * ppm;
  const grad = ctx.createLinearGradient(0, originY - h, 0, originY);
  grad.addColorStop(0, '#D4A847');
  grad.addColorStop(1, '#8C661A');
  ctx.fillStyle = grad;
  ctx.fillRect(x - w / 2, originY - h, w, h);

  // Subtle straw texture lines
  ctx.strokeStyle = 'rgba(255, 232, 165, 0.45)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 12; i++) {
    const sy = originY - h + (i / 12) * h + 2;
    const sx = x - w * 0.45 + ((i * 19) % Math.max(10, w * 0.6));
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + w * 0.22, sy + ((i % 2) * 2 - 1) * 2);
    ctx.stroke();
  }

  // Twine cords
  ctx.strokeStyle = '#5A3E10';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.22, originY - h);
  ctx.lineTo(x - w * 0.22, originY);
  ctx.moveTo(x + w * 0.22, originY - h);
  ctx.lineTo(x + w * 0.22, originY);
  ctx.stroke();
}

function drawBondingHorse(
  ctx: CanvasRenderingContext2D,
  x: number,
  originY: number,
  ppm: number,
  s: BondingRenderState
): void {
  const breath = Math.sin(s.time * 2.1) * 0.015;
  const coatDark = '#32170A';
  const coatMid = '#5F2B13';
  const coatRich = '#7E3C1C';
  const coatSheen = '#B46939';
  const darkPoints = '#180E0A';

  ctx.save();
  ctx.translate(x, originY);

  // Far legs (tapered anatomy, darker shade)
  drawAnatomicalStandingLeg(ctx, -0.48 * ppm, -0.68 * ppm, ppm, coatDark, '#110A07');
  drawAnatomicalStandingLeg(ctx, 0.48 * ppm, -0.68 * ppm, ppm, coatDark, '#110A07');

  // Flowing multi-strand swishing tail
  const tailSway = Math.sin(s.time * 2.8) * 0.09;
  ctx.save();
  ctx.translate(0.76 * ppm, -1.04 * ppm);
  ctx.rotate(0.26 + tailSway);
  ctx.fillStyle = darkPoints;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(0.29 * ppm, 0.16 * ppm, 0.36 * ppm, 0.6 * ppm);
  ctx.quadraticCurveTo(0.14 * ppm, 0.56 * ppm, 0.06 * ppm, 0.18 * ppm);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Barrel & hindquarters with warm golden-hour gradient coat
  const bodyGrad = ctx.createLinearGradient(0, -1.3 * ppm, 0, -0.6 * ppm);
  bodyGrad.addColorStop(0, coatSheen);
  bodyGrad.addColorStop(0.32, coatRich);
  bodyGrad.addColorStop(0.72, coatMid);
  bodyGrad.addColorStop(1, coatDark);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, -0.94 * ppm + breath * ppm, 0.8 * ppm, 0.33 * ppm, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shoulder & croup muscle volume
  const shGrad = ctx.createRadialGradient(-0.46 * ppm, -1.02 * ppm, 0.04 * ppm, -0.46 * ppm, -0.94 * ppm, 0.32 * ppm);
  shGrad.addColorStop(0, 'rgba(202, 128, 76, 0.38)');
  shGrad.addColorStop(1, 'rgba(95, 43, 19, 0)');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.arc(-0.48 * ppm, -0.94 * ppm, 0.31 * ppm, 0, Math.PI * 2);
  ctx.fill();

  const crGrad = ctx.createRadialGradient(0.48 * ppm, -1.02 * ppm, 0.04 * ppm, 0.48 * ppm, -0.94 * ppm, 0.32 * ppm);
  crGrad.addColorStop(0, 'rgba(202, 128, 76, 0.38)');
  crGrad.addColorStop(1, 'rgba(95, 43, 19, 0)');
  ctx.fillStyle = crGrad;
  ctx.beginPath();
  ctx.arc(0.5 * ppm, -0.94 * ppm, 0.31 * ppm, 0, Math.PI * 2);
  ctx.fill();

  // Cream dressage saddle pad with gold piping + sculpted English saddle
  ctx.fillStyle = '#F5EFE2';
  ctx.fillRect(-0.26 * ppm, -1.29 * ppm, 0.48 * ppm, 0.22 * ppm);
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = Math.max(1.2, 0.018 * ppm);
  ctx.strokeRect(-0.26 * ppm, -1.29 * ppm, 0.48 * ppm, 0.22 * ppm);

  const saddleGrad = ctx.createLinearGradient(0, -1.32 * ppm, 0, -1.16 * ppm);
  saddleGrad.addColorStop(0, '#592E16');
  saddleGrad.addColorStop(1, '#261208');
  ctx.fillStyle = saddleGrad;
  ctx.beginPath();
  ctx.ellipse(-0.02 * ppm, -1.24 * ppm, 0.25 * ppm, 0.095 * ppm, 0, 0, Math.PI * 2);
  ctx.fill();

  // Leather Girth strap
  ctx.strokeStyle = '#20110A';
  ctx.lineWidth = Math.max(3, 0.055 * ppm);
  ctx.beginPath();
  ctx.moveTo(-0.08 * ppm, -1.18 * ppm);
  ctx.lineTo(-0.08 * ppm, -0.63 * ppm);
  ctx.stroke();

  // Hanging stirrup leather & metallic iron
  ctx.strokeStyle = '#2B160B';
  ctx.lineWidth = Math.max(2, 0.028 * ppm);
  ctx.beginPath();
  ctx.moveTo(-0.04 * ppm, -1.2 * ppm);
  ctx.lineTo(-0.07 * ppm, -0.78 * ppm);
  ctx.stroke();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = Math.max(1.5, 0.02 * ppm);
  ctx.strokeRect(-0.12 * ppm, -0.78 * ppm, 0.1 * ppm, 0.085 * ppm);

  // Near legs (tapered anatomy)
  drawAnatomicalStandingLeg(ctx, -0.4 * ppm, -0.68 * ppm, ppm, coatRich, darkPoints);
  drawAnatomicalStandingLeg(ctx, 0.56 * ppm, -0.68 * ppm, ppm, coatRich, darkPoints);

  // Neck & Expressive Head (facing LEFT toward rider)
  ctx.save();
  ctx.translate(-0.52 * ppm, -1.04 * ppm);
  ctx.rotate(s.headNod);

  const nGrad = ctx.createLinearGradient(0.1 * ppm, 0.1 * ppm, -0.5 * ppm, -0.45 * ppm);
  nGrad.addColorStop(0, coatMid);
  nGrad.addColorStop(0.55, coatRich);
  nGrad.addColorStop(1, coatSheen);
  ctx.fillStyle = nGrad;
  ctx.beginPath();
  ctx.moveTo(0.14 * ppm, 0.19 * ppm);
  ctx.quadraticCurveTo(-0.05 * ppm, -0.22 * ppm, -0.34 * ppm, -0.48 * ppm);
  ctx.lineTo(-0.56 * ppm, -0.34 * ppm);
  ctx.quadraticCurveTo(-0.34 * ppm, 0.02 * ppm, -0.12 * ppm, 0.24 * ppm);
  ctx.closePath();
  ctx.fill();

  // Layered mane wisps
  ctx.fillStyle = darkPoints;
  for (let m = 0; m < 6; m++) {
    const t = m / 5;
    const mx = 0.06 * ppm - t * 0.42 * ppm;
    const my = 0.02 * ppm - t * 0.48 * ppm;
    ctx.beginPath();
    ctx.ellipse(mx + 0.04 * ppm, my - 0.03 * ppm, 0.095 * ppm, 0.042 * ppm, 0.72, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head angled toward rider
  ctx.translate(-0.46 * ppm, -0.4 * ppm);
  ctx.rotate(-0.42);

  const chewOffset = s.chewTimer > 0 ? Math.abs(Math.sin(s.time * 16)) * 0.045 * ppm : 0;

  const hGrad = ctx.createLinearGradient(-0.45 * ppm, -0.1 * ppm, 0.15 * ppm, 0.14 * ppm);
  hGrad.addColorStop(0, coatDark);
  hGrad.addColorStop(0.4, coatRich);
  hGrad.addColorStop(1, coatMid);
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.moveTo(0.14 * ppm, -0.14 * ppm);
  ctx.lineTo(-0.44 * ppm, -0.06 * ppm);
  ctx.lineTo(-0.46 * ppm, 0.1 * ppm + chewOffset);
  ctx.lineTo(-0.08 * ppm, 0.17 * ppm + chewOffset * 0.5);
  ctx.lineTo(0.16 * ppm, 0.1 * ppm);
  ctx.closePath();
  ctx.fill();

  // Velvety dark muzzle
  ctx.fillStyle = '#1E1410';
  ctx.beginPath();
  ctx.ellipse(-0.42 * ppm, 0.02 * ppm + chewOffset * 0.4, 0.07 * ppm, 0.08 * ppm, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // White forehead blaze
  ctx.fillStyle = '#F5EEE1';
  ctx.beginPath();
  ctx.moveTo(-0.04 * ppm, -0.11 * ppm);
  ctx.lineTo(-0.34 * ppm, -0.06 * ppm);
  ctx.lineTo(-0.32 * ppm, -0.01 * ppm);
  ctx.lineTo(-0.03 * ppm, -0.06 * ppm);
  ctx.closePath();
  ctx.fill();

  // Alert ears showing mood
  ctx.save();
  ctx.translate(0.06 * ppm, -0.13 * ppm);
  ctx.rotate(s.earAngle);
  ctx.fillStyle = coatRich;
  ctx.beginPath();
  ctx.moveTo(-0.045 * ppm, 0.02 * ppm);
  ctx.lineTo(0.02 * ppm, -0.19 * ppm);
  ctx.lineTo(0.09 * ppm, 0.02 * ppm);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Expressive glossy eye (blinks warmly when petted!)
  const eyeX = -0.09 * ppm;
  const eyeY = -0.03 * ppm;
  if (s.blinkAmount > 0.5 || s.horseMood === 'HAPPY') {
    ctx.strokeStyle = '#120C0A';
    ctx.lineWidth = Math.max(2, 0.028 * ppm);
    ctx.beginPath();
    ctx.arc(eyeX, eyeY + 0.01 * ppm, 0.044 * ppm, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#120C0A';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 0.038 * ppm, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 252, 245, 0.9)';
    ctx.beginPath();
    ctx.arc(eyeX - 0.012 * ppm, eyeY - 0.012 * ppm, 0.013 * ppm, 0, Math.PI * 2);
    ctx.fill();
  }

  // Leather halter & brass ring
  ctx.strokeStyle = '#20110A';
  ctx.lineWidth = Math.max(2, 0.024 * ppm);
  ctx.beginPath();
  ctx.moveTo(0.04 * ppm, -0.12 * ppm);
  ctx.lineTo(-0.01 * ppm, 0.13 * ppm);
  ctx.moveTo(-0.3 * ppm, -0.07 * ppm);
  ctx.lineTo(-0.28 * ppm, 0.11 * ppm);
  ctx.moveTo(-0.01 * ppm, 0.06 * ppm);
  ctx.lineTo(-0.29 * ppm, 0.04 * ppm);
  ctx.stroke();

  ctx.strokeStyle = '#D99B26';
  ctx.lineWidth = Math.max(1.5, 0.018 * ppm);
  ctx.beginPath();
  ctx.arc(-0.28 * ppm, 0.1 * ppm, 0.032 * ppm, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawAnatomicalStandingLeg(
  ctx: CanvasRenderingContext2D,
  x: number,
  topY: number,
  ppm: number,
  legColor: string,
  pointsColor: string
): void {
  const kneeY = -0.32 * ppm;
  const fetlockY = -0.07 * ppm;
  drawTaperedSegment(ctx, x, topY, x, kneeY, 0.095 * ppm, 0.056 * ppm, legColor);
  drawTaperedSegment(ctx, x, kneeY, x, fetlockY, 0.05 * ppm, 0.038 * ppm, pointsColor);
  drawTaperedSegment(ctx, x, fetlockY, x - 0.02 * ppm, -0.015 * ppm, 0.038 * ppm, 0.032 * ppm, pointsColor);

  ctx.fillStyle = '#18120E';
  ctx.beginPath();
  ctx.moveTo(x - 0.075 * ppm, 0.02 * ppm);
  ctx.lineTo(x - 0.055 * ppm, -0.04 * ppm);
  ctx.lineTo(x + 0.03 * ppm, -0.035 * ppm);
  ctx.lineTo(x + 0.05 * ppm, 0.02 * ppm);
  ctx.closePath();
  ctx.fill();
}

function drawBondingRider(
  ctx: CanvasRenderingContext2D,
  riderX: number,
  horseX: number,
  originY: number,
  ppm: number,
  s: BondingRenderState
): void {
  const mp = s.mountProgress;
  const drawX = mp > 0 ? riderX + (horseX - 0.04 * ppm - riderX) * mp : riderX;
  const mountLift = mp > 0 ? Math.sin(mp * Math.PI * 0.65) * 0.92 * ppm : 0;
  const walkBob = s.step === 'APPROACH' ? Math.abs(Math.sin(s.riderWalkPhase)) * 0.04 * ppm : 0;

  const footY = originY - mountLift - walkBob;

  ctx.save();
  ctx.translate(drawX, footY);

  const stride = s.step === 'APPROACH' ? Math.sin(s.riderWalkPhase) * 0.28 : 0;

  const drawRiderLeg = (ang: number, bootColor: string) => {
    ctx.save();
    ctx.translate(0, -0.68 * ppm);
    ctx.rotate(ang);
    drawTaperedSegment(ctx, 0, 0, 0, 0.36 * ppm, 0.072 * ppm, 0.052 * ppm, '#EBE3D2');
    drawTaperedSegment(ctx, 0, 0.36 * ppm, 0, 0.66 * ppm, 0.052 * ppm, 0.04 * ppm, bootColor);
    ctx.restore();
  };

  if (mp > 0.65) {
    drawTaperedSegment(ctx, 0, -0.58 * ppm, -0.18 * ppm, -0.34 * ppm, 0.07 * ppm, 0.05 * ppm, '#EBE3D2');
    drawTaperedSegment(ctx, -0.18 * ppm, -0.34 * ppm, -0.12 * ppm, -0.08 * ppm, 0.05 * ppm, 0.038 * ppm, '#16110E');
  } else {
    drawRiderLeg(-stride, '#120E0B');
    drawRiderLeg(stride, '#201814');
  }

  // Tailored forest green riding jacket
  const jGrad = ctx.createLinearGradient(-0.15 * ppm, -1.2 * ppm, 0.15 * ppm, -0.65 * ppm);
  jGrad.addColorStop(0, '#26533A');
  jGrad.addColorStop(1, '#122E1F');
  ctx.fillStyle = jGrad;
  const torsoY = mp > 0.65 ? -1.04 * ppm : -1.16 * ppm;
  ctx.beginPath();
  ctx.ellipse(0, torsoY + 0.24 * ppm, 0.155 * ppm, 0.275 * ppm, 0, 0, Math.PI * 2);
  ctx.fill();

  // Arm & glove
  let handX = 0.16 * ppm;
  let handY = torsoY + 0.28 * ppm;
  if (s.step === 'PET') {
    const strokeWave = Math.sin(s.time * 6) * 0.05 * ppm;
    handX = 0.34 * ppm;
    handY = torsoY - 0.02 * ppm + strokeWave;
  } else if (s.step === 'FEED') {
    handX = 0.36 * ppm;
    handY = torsoY + 0.04 * ppm;
  } else if (mp > 0.65) {
    handX = -0.22 * ppm;
    handY = torsoY + 0.16 * ppm;
  }
  drawTaperedSegment(ctx, 0.06 * ppm, torsoY + 0.1 * ppm, handX, handY, 0.05 * ppm, 0.038 * ppm, '#1B4332');
  ctx.fillStyle = '#18110E';
  ctx.beginPath();
  ctx.arc(handX, handY, 0.038 * ppm, 0, Math.PI * 2);
  ctx.fill();

  // Head & sculpted equestrian helmet
  const headY = torsoY - 0.14 * ppm;
  ctx.fillStyle = '#E8BE9E';
  ctx.beginPath();
  ctx.arc(0, headY, 0.115 * ppm, 0, Math.PI * 2);
  ctx.fill();

  const hGrad = ctx.createRadialGradient(-0.04 * ppm, headY - 0.08 * ppm, 0.02 * ppm, 0, headY, 0.14 * ppm);
  hGrad.addColorStop(0, '#334155');
  hGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.arc(0, headY - 0.025 * ppm, 0.132 * ppm, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  ctx.fillRect(0.04 * ppm, headY - 0.04 * ppm, 0.14 * ppm, 0.04 * ppm);

  ctx.restore();
}

function drawTreat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  type: TreatType
): void {
  ctx.save();
  ctx.translate(x, y);
  if (type === 'CARROT') {
    ctx.rotate(-0.45);
    const cGrad = ctx.createLinearGradient(0, -size * 0.25, 0, size * 0.25);
    cGrad.addColorStop(0, '#FB923C');
    cGrad.addColorStop(1, '#C2410C');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.moveTo(-size * 0.9, -size * 0.28);
    ctx.lineTo(size * 0.9, 0);
    ctx.lineTo(-size * 0.9, size * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = Math.max(2, size * 0.16);
    ctx.beginPath();
    ctx.moveTo(-size * 0.9, 0);
    ctx.lineTo(-size * 1.3, -size * 0.22);
    ctx.moveTo(-size * 0.9, 0);
    ctx.lineTo(-size * 1.35, size * 0.14);
    ctx.stroke();
  } else {
    const aGrad = ctx.createRadialGradient(-size * 0.18, -size * 0.2, size * 0.08, 0, 0, size * 0.6);
    aGrad.addColorStop(0, '#F87171');
    aGrad.addColorStop(0.55, '#DC2626');
    aGrad.addColorStop(1, '#7F1D1D');
    ctx.fillStyle = aGrad;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath();
    ctx.arc(-size * 0.18, -size * 0.18, size * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5C3A21';
    ctx.lineWidth = Math.max(2, size * 0.12);
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.48);
    ctx.lineTo(size * 0.08, -size * 0.78);
    ctx.stroke();
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.ellipse(size * 0.22, -size * 0.66, size * 0.2, size * 0.1, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.35);
  ctx.bezierCurveTo(x - size, y - size * 0.3, x - size * 0.55, y - size, x, y - size * 0.4);
  ctx.bezierCurveTo(x + size * 0.55, y - size, x + size, y - size * 0.3, x, y + size * 0.35);
  ctx.fill();
}
