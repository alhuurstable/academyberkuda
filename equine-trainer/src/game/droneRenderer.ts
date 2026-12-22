import type { SampledTrack } from './droneLevels';
import { computeGaitPose } from './gaitKinematics';
import type {
  DroneCone,
  DroneGate,
  FloatingCue,
  Gait,
  Particle,
  Vec2,
} from './types';
import {
  drawAtmosphericVignette,
  drawTaperedSegment,
  getProceduralTextures,
} from './visualAssets';

export interface DroneRenderState {
  width: number;
  height: number;
  time: number;
  cameraX: number; // world meters
  cameraY: number; // world meters
  cameraShakeX: number;
  cameraShakeY: number;
  horseX: number; // meters
  horseY: number; // meters
  heading: number; // radians (0 = +X, -PI/2 = up/-Y)
  steerInput: number; // -1..1
  speedMs: number;
  gait: Gait;
  stridePhase: number;
  hitFlash: number;
  trackHalfWidth: number;
  track: SampledTrack;
  hoofPrints: { x: number; y: number; heading: number; alpha: number }[];
  particles: Particle[];
  floatingCues: FloatingCue[];
}

const PPM = 22; // pixels per meter in drone view (gives generous lookahead)

export function renderDroneScene(
  ctx: CanvasRenderingContext2D,
  s: DroneRenderState
): void {
  const { width, height } = s;
  if (width <= 0 || height <= 0) return;

  const scale = width < 500 ? 0.82 : 1;
  const ppm = PPM * scale;
  const textures = getProceduralTextures(ctx);

  const worldToScreen = (wx: number, wy: number): Vec2 => ({
    x: width * 0.5 + (wx - s.cameraX) * ppm,
    y: height * 0.62 + (wy - s.cameraY) * ppm,
  });

  ctx.save();
  ctx.translate(s.cameraShakeX, s.cameraShakeY);

  // 1. Rich estate pasture grass background (warm muted emerald tone)
  ctx.fillStyle = '#1E432C';
  ctx.fillRect(-20, -20, width + 40, height + 40);

  // Alternating estate mowing lanes
  const stripeSpacing = 9 * ppm;
  const offsetY =
    ((-s.cameraY * ppm) % (stripeSpacing * 2) + stripeSpacing * 2) %
    (stripeSpacing * 2);
  ctx.fillStyle = 'rgba(255, 238, 196, 0.036)';
  for (
    let sy = offsetY - stripeSpacing * 2;
    sy < height + stripeSpacing;
    sy += stripeSpacing * 2
  ) {
    ctx.fillRect(-20, sy, width + 40, stripeSpacing);
  }

  // Procedural grass texture locked in world space
  if (textures.grassPattern) {
    ctx.save();
    ctx.translate(
      ((-s.cameraX * ppm) % 128 + 128) % 128 - 128,
      ((-s.cameraY * ppm) % 128 + 128) % 128 - 128
    );
    ctx.fillStyle = textures.grassPattern;
    ctx.fillRect(-128, -128, width + 300, height + 300);
    ctx.restore();
  }

  // 2. Winding Bridle Path (All-weather sand & grass shoulders)
  drawBridlePath(
    ctx,
    s.track.points,
    s.trackHalfWidth,
    ppm,
    worldToScreen,
    s.cameraX,
    s.cameraY,
    textures.sandPattern
  );

  // 3. Finish Zone at final waypoint
  const endPt = s.track.points[s.track.points.length - 1];
  const prevEnd = s.track.points[Math.max(0, s.track.points.length - 4)];
  const endAngle = Math.atan2(endPt.y - prevEnd.y, endPt.x - prevEnd.x);
  drawFinishLine(ctx, worldToScreen(endPt.x, endPt.y), endAngle, s.trackHalfWidth * ppm);

  // 4. Deepening Hoofprints trail
  for (const hp of s.hoofPrints) {
    const p = worldToScreen(hp.x, hp.y);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(hp.heading);
    ctx.fillStyle = `rgba(48, 32, 18, ${hp.alpha * 0.42})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.4 * scale, 1.9 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5. Slalom Gates
  const nextGate = s.track.gates.find((g) => g.state === 'UPCOMING');
  for (const gate of s.track.gates) {
    const sp = worldToScreen(gate.x, gate.y);
    if (sp.y < -120 || sp.y > height + 120 || sp.x < -140 || sp.x > width + 140) {
      continue;
    }
    drawSlalomGate(ctx, sp, gate, gate.id === nextGate?.id, ppm, s.time);
  }

  // 6. Training Cones / Barrels
  for (const cone of s.track.cones) {
    const sp = worldToScreen(cone.x, cone.y);
    if (sp.y < -80 || sp.y > height + 80) continue;
    drawCone(ctx, sp, cone, ppm);
  }

  // 7. Layered Top-Down Estate Trees casting realistic golden-hour shadows
  drawOuterTrees(ctx, s.track.points, s.trackHalfWidth, ppm, worldToScreen, width, height);

  // 8. Realistic Top-Down Horse & Rider
  const horsePos = worldToScreen(s.horseX, s.horseY);
  drawTopDownHorseAndRider(ctx, horsePos.x, horsePos.y, s, scale);

  // 9. Soft Dust Particles
  for (const p of s.particles) {
    if (!p.active) continue;
    const sp = worldToScreen(p.x, p.y);
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife) * 0.85;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, p.size * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 10. Drifting ambient cloud shadow across the estate
  drawCloudShadows(ctx, width, height, s.time, s.cameraX, s.cameraY, ppm);

  // 11. Subtle golden-hour vignette
  drawAtmosphericVignette(ctx, width, height, 0.28);

  // 12. Floating Coaching Cues
  ctx.textAlign = 'center';
  for (const c of s.floatingCues) {
    const sp = worldToScreen(c.x, c.y);
    const t = 1 - c.life / c.maxLife;
    const alpha = c.life < 0.35 ? c.life / 0.35 : 1;
    const drawY = sp.y - 36 - t * 28;
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(7, 14, 10, 0.84)';
    ctx.fillText(c.text, sp.x + 1, drawY + 1.5);
    ctx.fillStyle =
      c.tone === 'good' ? '#6EE7B7' : c.tone === 'warn' ? '#FCA5A5' : '#FCD34D';
    ctx.fillText(c.text, sp.x, drawY);
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}

function drawCloudShadows(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  camX: number,
  camY: number,
  ppm: number
): void {
  ctx.save();
  for (let i = 0; i < 2; i++) {
    const spanX = width + 520;
    const spanY = height + 520;
    const cx =
      (((i * 460 + time * 14 - camX * ppm * 0.15) % spanX) + spanX) % spanX - 260;
    const cy =
      (((i * 340 + time * 6 - camY * ppm * 0.15) % spanY) + spanY) % spanY - 260;
    const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 240);
    g.addColorStop(0, 'rgba(6, 16, 10, 0.14)');
    g.addColorStop(1, 'rgba(6, 16, 10, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 260, 170, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBridlePath(
  ctx: CanvasRenderingContext2D,
  points: Vec2[],
  halfW: number,
  ppm: number,
  toScreen: (x: number, y: number) => Vec2,
  camX: number,
  camY: number,
  sandPattern: CanvasPattern | null
): void {
  if (points.length < 2) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const trace = () => {
    ctx.beginPath();
    points.forEach((pt, idx) => {
      const sp = toScreen(pt.x, pt.y);
      if (idx === 0) ctx.moveTo(sp.x, sp.y);
      else ctx.lineTo(sp.x, sp.y);
    });
  };

  // Soft outer grass wear / border shoulder
  trace();
  ctx.strokeStyle = '#335D3E';
  ctx.lineWidth = (halfW * 2 + 1.8) * ppm;
  ctx.stroke();

  // Sand shoulder edge shadow
  trace();
  ctx.strokeStyle = '#7C6242';
  ctx.lineWidth = (halfW * 2 + 0.35) * ppm;
  ctx.stroke();

  // Main all-weather sand arena track
  trace();
  ctx.strokeStyle = '#B8986B';
  ctx.lineWidth = halfW * 2 * ppm;
  ctx.stroke();

  // Procedural sand speckle grain locked to world coordinates inside track
  if (sandPattern) {
    const ox = ((-camX * ppm) % 128 + 128) % 128;
    const oy = ((-camY * ppm) % 128 + 128) % 128;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.beginPath();
    points.forEach((pt, idx) => {
      const sp = toScreen(pt.x, pt.y);
      if (idx === 0) ctx.moveTo(sp.x - ox, sp.y - oy);
      else ctx.lineTo(sp.x - ox, sp.y - oy);
    });
    ctx.strokeStyle = sandPattern;
    ctx.lineWidth = halfW * 1.9 * ppm;
    ctx.stroke();
    ctx.restore();
  }

  // Worn darker central hoof-path groove
  trace();
  ctx.strokeStyle = '#9C7C52';
  ctx.lineWidth = halfW * 0.85 * ppm;
  ctx.stroke();

  // Subtle white centerline markers
  trace();
  ctx.setLineDash([12, 18]);
  ctx.strokeStyle = 'rgba(250, 246, 236, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

function drawSlalomGate(
  ctx: CanvasRenderingContext2D,
  sp: Vec2,
  gate: DroneGate,
  isNext: boolean,
  ppm: number,
  time: number
): void {
  const perpX = -Math.sin(gate.angle);
  const perpY = Math.cos(gate.angle);
  const halfSpan = gate.width * 0.5 * ppm;

  const leftX = sp.x + perpX * halfSpan;
  const leftY = sp.y + perpY * halfSpan;
  const rightX = sp.x - perpX * halfSpan;
  const rightY = sp.y - perpY * halfSpan;

  ctx.save();

  ctx.strokeStyle =
    gate.state === 'CLEARED'
      ? 'rgba(16, 185, 129, 0.42)'
      : isNext
        ? `rgba(245, 158, 11, ${0.46 + Math.sin(time * 6) * 0.14})`
        : 'rgba(250, 246, 236, 0.22)';
  ctx.lineWidth = isNext ? 8 : 5;
  ctx.beginPath();
  ctx.moveTo(leftX, leftY);
  ctx.lineTo(rightX, rightY);
  ctx.stroke();

  const postColor =
    gate.state === 'CLEARED'
      ? '#10B981'
      : isNext
        ? '#F59E0B'
        : '#991B1B';

  [
    { x: leftX, y: leftY },
    { x: rightX, y: rightY },
  ].forEach((post) => {
    // Angled directional shadow
    ctx.fillStyle = 'rgba(8, 16, 10, 0.36)';
    ctx.beginPath();
    ctx.ellipse(post.x + 6, post.y + 7, 8, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F5EFE2';
    ctx.beginPath();
    ctx.arc(post.x, post.y, 7.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = postColor;
    ctx.beginPath();
    ctx.arc(post.x, post.y, 4.6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

function drawCone(
  ctx: CanvasRenderingContext2D,
  sp: Vec2,
  cone: DroneCone,
  ppm: number
): void {
  const r = Math.max(7.5, cone.radius * ppm);
  ctx.save();
  ctx.fillStyle = 'rgba(8, 16, 10, 0.34)';
  ctx.beginPath();
  ctx.ellipse(sp.x + 5, sp.y + 6, r * 1.05, r * 0.85, 0.4, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(sp.x - r * 0.3, sp.y - r * 0.3, 1, sp.x, sp.y, r);
  grad.addColorStop(0, cone.hit ? '#991B1B' : '#FB923C');
  grad.addColorStop(1, cone.hit ? '#450A0A' : '#9A3412');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F5EFE2';
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, r * 0.46, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFinishLine(
  ctx: CanvasRenderingContext2D,
  sp: Vec2,
  angle: number,
  halfW: number
): void {
  ctx.save();
  ctx.translate(sp.x, sp.y);
  ctx.rotate(angle + Math.PI / 2);

  const squares = 8;
  const sqW = (halfW * 2) / squares;
  for (let i = 0; i < squares; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#F5EFE2' : '#0E2318';
    ctx.fillRect(-halfW + i * sqW, -6, sqW, 6);
    ctx.fillStyle = i % 2 === 0 ? '#0E2318' : '#F5EFE2';
    ctx.fillRect(-halfW + i * sqW, 0, sqW, 6);
  }
  ctx.restore();
}

function drawOuterTrees(
  ctx: CanvasRenderingContext2D,
  points: Vec2[],
  halfW: number,
  ppm: number,
  toScreen: (x: number, y: number) => Vec2,
  viewW: number,
  viewH: number
): void {
  for (let i = 4; i < points.length - 4; i += 8) {
    const pt = points[i];
    const next = points[Math.min(points.length - 1, i + 2)];
    const ang = Math.atan2(next.y - pt.y, next.x - pt.x);
    const side = i % 2 === 0 ? 1 : -1;
    const dist = halfW + 4.8 + (i % 3) * 1.8;
    const tx = pt.x - Math.sin(ang) * dist * side;
    const ty = pt.y + Math.cos(ang) * dist * side;
    const sp = toScreen(tx, ty);
    if (sp.x < -80 || sp.x > viewW + 80 || sp.y < -80 || sp.y > viewH + 80) {
      continue;
    }

    const radius = (1.45 + (i % 2) * 0.48) * ppm;

    // Directional golden-hour cast shadow
    const shGrad = ctx.createRadialGradient(
      sp.x + 12,
      sp.y + 14,
      radius * 0.2,
      sp.x + 12,
      sp.y + 14,
      radius * 1.15
    );
    shGrad.addColorStop(0, 'rgba(6, 14, 9, 0.42)');
    shGrad.addColorStop(1, 'rgba(6, 14, 9, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.arc(sp.x + 12, sp.y + 14, radius * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Layered radial tree canopy
    const tGrad = ctx.createRadialGradient(
      sp.x - radius * 0.3,
      sp.y - radius * 0.3,
      radius * 0.1,
      sp.x,
      sp.y,
      radius
    );
    tGrad.addColorStop(0, '#4E7B44');
    tGrad.addColorStop(0.55, '#254F32');
    tGrad.addColorStop(1, '#102719');
    ctx.fillStyle = tGrad;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Organic leaf lobes
    ctx.fillStyle = 'rgba(84, 126, 68, 0.36)';
    ctx.beginPath();
    ctx.arc(sp.x - radius * 0.26, sp.y - radius * 0.22, radius * 0.5, 0, Math.PI * 2);
    ctx.arc(sp.x + radius * 0.18, sp.y - radius * 0.32, radius * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTopDownHorseAndRider(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: DroneRenderState,
  scale: number
): void {
  const { heading, steerInput, stridePhase, hitFlash, time } = s;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(heading); // +X is forward

  // Soft golden-hour offset ground shadow
  const shGrad = ctx.createRadialGradient(6, 9, 4, 6, 9, 34);
  shGrad.addColorStop(0, 'rgba(6, 16, 10, 0.44)');
  shGrad.addColorStop(1, 'rgba(6, 16, 10, 0)');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(6, 9, 34, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  const coatDark = hitFlash > 0.2 ? '#9E3220' : '#32170A';
  const coatRich = hitFlash > 0.2 ? '#E27456' : '#7E3C1C';
  const coatSheen = hitFlash > 0.2 ? '#F6A586' : '#B46939';
  const darkPoints = '#180E0A';

  // Real Muybridge stride kinematics projected top-down
  const pose = computeGaitPose(s.gait, stridePhase, true, 0);
  const reachAmp =
    s.gait === 'WALK' ? 5.2 : s.gait === 'TROT' ? 8.2 : s.gait === 'CANTER' ? 10.6 : 13;

  const drawHoof = (hx: number, hy: number, lift: number) => {
    const r = 3.2 + lift * 0.85;
    ctx.fillStyle = lift > 0.35 ? 'rgba(24, 14, 10, 0.82)' : darkPoints;
    ctx.beginPath();
    ctx.ellipse(hx, hy, r * 1.15, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  drawHoof(15 + pose.frontFar.normX * reachAmp, -11.4, pose.frontFar.normLift);
  drawHoof(15 + pose.frontNear.normX * reachAmp, 11.4, pose.frontNear.normLift);
  drawHoof(-16 + pose.backFar.normX * reachAmp, -10.8, pose.backFar.normLift);
  drawHoof(-16 + pose.backNear.normX * reachAmp, 10.8, pose.backNear.normLift);

  // Flowing multi-strand tail
  const tailFreq = s.gait === 'GALLOP' ? 14 : s.gait === 'CANTER' ? 10 : 7;
  const tailSway = Math.sin(time * tailFreq + stridePhase) * 0.2 - steerInput * 0.24;
  ctx.save();
  ctx.translate(-25 * pose.stretchX, 0);
  ctx.rotate(tailSway);
  ctx.fillStyle = darkPoints;
  ctx.beginPath();
  ctx.moveTo(0, -3.5);
  ctx.quadraticCurveTo(-15, -5.5, -26 - (s.gait === 'GALLOP' ? 5 : 0), 0);
  ctx.quadraticCurveTo(-15, 5.5, 0, 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Barrel with radial coat sheen gradient
  const bGrad = ctx.createRadialGradient(-2, -3, 2, -2, 0, 26 * pose.stretchX);
  bGrad.addColorStop(0, coatSheen);
  bGrad.addColorStop(0.5, coatRich);
  bGrad.addColorStop(1, coatDark);
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.ellipse(-2, 0, 26 * pose.stretchX, 11.8 / Math.sqrt(pose.stretchX), 0, 0, Math.PI * 2);
  ctx.fill();

  // Articulated Neck & Head bending naturally into rein pull
  const headFlex = steerInput * 0.52;
  ctx.save();
  ctx.translate(18, 0);
  ctx.rotate(headFlex);

  const nGrad = ctx.createLinearGradient(0, -6, 0, 6);
  nGrad.addColorStop(0, coatSheen);
  nGrad.addColorStop(0.5, coatRich);
  nGrad.addColorStop(1, coatDark);
  ctx.fillStyle = nGrad;
  ctx.beginPath();
  ctx.ellipse(8, 0, 12.5, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = darkPoints;
  ctx.fillRect(-1, -1.7, 16, 3.4);

  ctx.fillStyle = nGrad;
  ctx.beginPath();
  ctx.ellipse(20, 0, 9.8, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // White forehead blaze
  ctx.fillStyle = '#F5EEE1';
  ctx.fillRect(16, -1.3, 10.5, 2.6);

  // Ears
  ctx.fillStyle = coatRich;
  ctx.beginPath();
  ctx.ellipse(15, -5.2, 3.5, 1.8, -0.4, 0, Math.PI * 2);
  ctx.ellipse(15, 5.2, 3.5, 1.8, 0.4, 0, Math.PI * 2);
  ctx.fill();

  const cosF = Math.cos(headFlex);
  const sinF = Math.sin(headFlex);
  const localLeftBitX = 18 + 24 * cosF - -4.5 * sinF;
  const localLeftBitY = 24 * sinF + -4.5 * cosF;
  const localRightBitX = 18 + 24 * cosF - 4.5 * sinF;
  const localRightBitY = 24 * sinF + 4.5 * cosF;
  ctx.restore();

  // Cream Saddle Pad with gold trim + dark leather saddle
  ctx.fillStyle = '#F5EFE2';
  ctx.fillRect(-11, -9.8, 19, 19.6);
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-11, -9.8, 19, 19.6);
  ctx.fillStyle = '#3B1D0D';
  ctx.beginPath();
  ctx.ellipse(-2, 0, 8.8, 7.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Reins
  const leftHandX = 11 - Math.max(0, -steerInput) * 6.5;
  const leftHandY = -6.5;
  const rightHandX = 11 - Math.max(0, steerInput) * 6.5;
  const rightHandY = 6.5;

  ctx.strokeStyle = steerInput < -0.15 ? '#FBBF24' : '#24140B';
  ctx.lineWidth = steerInput < -0.15 ? 2.4 : 1.7;
  ctx.beginPath();
  ctx.moveTo(leftHandX, leftHandY);
  ctx.quadraticCurveTo(16, -6.5, localLeftBitX, localLeftBitY);
  ctx.stroke();

  ctx.strokeStyle = steerInput > 0.15 ? '#FBBF24' : '#24140B';
  ctx.lineWidth = steerInput > 0.15 ? 2.4 : 1.7;
  ctx.beginPath();
  ctx.moveTo(rightHandX, rightHandY);
  ctx.quadraticCurveTo(16, 6.5, localRightBitX, localRightBitY);
  ctx.stroke();

  // Rider Legs/Boots
  ctx.fillStyle = '#18120E';
  ctx.beginPath();
  ctx.ellipse(0, -10.2, 4.6, 2.5, 0.2, 0, Math.PI * 2);
  ctx.ellipse(0, 10.2, 4.6, 2.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Rider Arms
  const jacket = hitFlash > 0.2 ? '#8F2418' : '#133122';
  drawTaperedSegment(ctx, -1, -7.8, leftHandX, leftHandY, 2.4, 1.8, jacket);
  drawTaperedSegment(ctx, -1, 7.8, rightHandX, rightHandY, 2.4, 1.8, jacket);

  // Rider Shoulders & Helmet
  ctx.save();
  ctx.rotate(steerInput * 0.16);
  ctx.fillStyle = jacket;
  ctx.beginPath();
  ctx.ellipse(-2, 0, 6.4, 10.4, 0, 0, Math.PI * 2);
  ctx.fill();

  const hGrad = ctx.createRadialGradient(-1, -2, 1, 0, 0, 6.8);
  hGrad.addColorStop(0, '#334155');
  hGrad.addColorStop(1, '#0B121E');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 6.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#070C14';
  ctx.beginPath();
  ctx.ellipse(5.6, 0, 2.8, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}
