import { computeGaitPose, type LegKinematics } from './gaitKinematics';
import type {
  FloatingCue,
  Gait,
  ObstacleInstance,
  Particle,
} from './types';
import {
  drawAtmosphericVignette,
  drawOakTree,
  drawPineTree,
  drawSunShafts,
  drawTaperedSegment,
  drawVolumetricCloud,
  getProceduralTextures,
} from './visualAssets';

export interface RenderState {
  width: number;
  height: number;
  time: number;
  cameraX: number; // meters
  cameraShakeX: number;
  cameraShakeY: number;
  horseX: number; // meters
  horseY: number; // px above ground (>= 0)
  horseVy: number;
  speedMs: number;
  gait: Gait;
  stridePhase: number; // radians
  lean: number; // -1..1
  squashX: number;
  squashY: number;
  hitFlash: number; // 0..1
  isGrounded: boolean;
  jumpProgress?: number; // 0..1 normalized jump arc
  totalDistance: number;
  obstacles: ObstacleInstance[];
  particles: Particle[];
  floatingCues: FloatingCue[];
  isTitleDemo: boolean;
}

const PPM = 44; // pixels per meter

export function renderEquestrianScene(
  ctx: CanvasRenderingContext2D,
  s: RenderState
): void {
  const { width, height, cameraX } = s;
  if (width <= 0 || height <= 0) return;
  const groundY = Math.round(height * 0.74);
  const horseScreenX = Math.max(115, Math.min(width * 0.27, 340));
  const textures = getProceduralTextures(ctx);

  ctx.save();
  ctx.translate(s.cameraShakeX, s.cameraShakeY);

  // 1. Atmospheric golden-hour sky gradient (matches Academy Berkuda landing photography)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  skyGrad.addColorStop(0, '#2B4249');
  skyGrad.addColorStop(0.28, '#587071');
  skyGrad.addColorStop(0.6, '#A6A28B');
  skyGrad.addColorStop(0.84, '#E0B982');
  skyGrad.addColorStop(1, '#F1CE97');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-16, -16, width + 32, groundY + 20);

  // Warm low morning sun & volumetric glow
  const sunX = width * 0.76;
  const sunY = groundY * 0.34;
  const sunHalo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 240);
  sunHalo.addColorStop(0, 'rgba(255, 250, 232, 0.96)');
  sunHalo.addColorStop(0.18, 'rgba(255, 224, 162, 0.52)');
  sunHalo.addColorStop(0.5, 'rgba(229, 174, 108, 0.16)');
  sunHalo.addColorStop(1, 'rgba(229, 174, 108, 0)');
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 240, 0, Math.PI * 2);
  ctx.fill();

  // Subtle diagonal sun shafts
  drawSunShafts(ctx, sunX, sunY, groundY, s.time);

  // 2. Volumetric drifting morning clouds
  drawClouds(ctx, width, groundY, cameraX, s.time);

  // 3. Far misty mountain silhouette (parallax 0.06)
  drawMountainRidge(ctx, width, groundY, cameraX * 0.06 * PPM);

  // 4. Midground pine forest ridge (parallax 0.16)
  drawPineRidge(ctx, width, groundY, cameraX * 0.16 * PPM);

  // 5. Rolling sunlit meadow hills + oak trees (parallax 0.28)
  drawRollingHills(ctx, width, groundY, cameraX * 0.28 * PPM);

  // Atmospheric mist band separating background from active arena
  const mistGrad = ctx.createLinearGradient(0, groundY - 78, 0, groundY);
  mistGrad.addColorStop(0, 'rgba(232, 206, 168, 0)');
  mistGrad.addColorStop(1, 'rgba(224, 198, 158, 0.28)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(-16, groundY - 78, width + 32, 78);

  // 6. Detailed wooden post-and-rail fence (parallax 0.65)
  drawArenaFence(ctx, width, groundY, cameraX * 0.65 * PPM, textures.woodPattern);

  // 7. Textured turf ground & all-weather sand footing track (1:1 world space)
  drawTurfGround(ctx, width, height, groundY, cameraX * PPM, textures);

  // 8. Finish gate
  const finishScreenX = horseScreenX + (s.totalDistance - s.horseX) * PPM;
  if (!s.isTitleDemo && finishScreenX > -120 && finishScreenX < width + 180) {
    drawFinishGate(ctx, finishScreenX, groundY);
  }

  // 9. Obstacles & Takeoff Zones
  for (const obs of s.obstacles) {
    const obsScreenX = horseScreenX + (obs.x - s.horseX) * PPM;
    if (obsScreenX < -240 || obsScreenX > width + 240) continue;

    if (obs.type === 'WATER') {
      drawWaterCrossing(ctx, obsScreenX, groundY, obs, s.time);
    } else {
      drawTakeoffMarker(ctx, obsScreenX, groundY, obs, s.horseX);
      drawJumpObstacle(ctx, obsScreenX, groundY, obs);
    }
  }

  // 10. Ground contact shadow beneath horse (soft radial ellipse)
  const strideAirLift =
    s.isGrounded && (s.gait === 'GALLOP' || s.gait === 'CANTER' || s.gait === 'TROT')
      ? Math.max(0, -Math.sin(s.stridePhase)) * (s.gait === 'GALLOP' ? 12 : 5)
      : 0;
  const jumpScale = Math.max(0.42, 1 - (s.horseY + strideAirLift) / 185);
  const shadowGrad = ctx.createRadialGradient(
    horseScreenX,
    groundY + 7,
    6,
    horseScreenX,
    groundY + 7,
    64 * jumpScale
  );
  shadowGrad.addColorStop(0, `rgba(10, 18, 12, ${0.42 * jumpScale})`);
  shadowGrad.addColorStop(0.6, `rgba(10, 18, 12, ${0.22 * jumpScale})`);
  shadowGrad.addColorStop(1, 'rgba(10, 18, 12, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(horseScreenX, groundY + 7, 64 * jumpScale, 12 * jumpScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // 11. Realistic Articulated Horse & Rider
  drawHorseAndRider(ctx, horseScreenX, groundY - s.horseY, s);

  // 12. Soft Dust / Water Splash Particles
  for (const p of s.particles) {
    if (!p.active) continue;
    const px = horseScreenX + (p.x - s.horseX) * PPM;
    const py = groundY - p.y;
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha * 0.85;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(px, py, p.size * (1.2 - alpha * 0.25), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 13. Foreground fast-scrolling grass blades for immersive depth
  drawForegroundGrass(ctx, width, height, cameraX * 1.18 * PPM);

  // 14. Subtle editorial vignette matching Academy Berkuda aesthetic
  drawAtmosphericVignette(ctx, width, height, 0.24);

  // 15. World-Space Floating Coaching Cues
  if (!s.isTitleDemo) {
    drawFloatingCues(ctx, horseScreenX, groundY, s.horseX, s.floatingCues);
  }

  ctx.restore();
}

function drawClouds(
  ctx: CanvasRenderingContext2D,
  width: number,
  groundY: number,
  cameraX: number,
  time: number
): void {
  const span = width + 480;
  for (let i = 0; i < 5; i++) {
    const base = i * 330 - cameraX * 2.0 - time * (3.2 + (i % 2) * 1.8);
    const x = ((base % span) + span) % span - 240;
    const y = groundY * (0.14 + (i % 3) * 0.09);
    const w = 130 + (i % 3) * 44;
    const h = 34 + (i % 2) * 12;
    drawVolumetricCloud(ctx, x, y, w, h, 0.56 - (i % 3) * 0.07);
  }
}

function drawMountainRidge(
  ctx: CanvasRenderingContext2D,
  width: number,
  groundY: number,
  scrollPx: number
): void {
  const grad = ctx.createLinearGradient(0, groundY - 140, 0, groundY);
  grad.addColorStop(0, '#5A6D6C');
  grad.addColorStop(0.65, '#728076');
  grad.addColorStop(1, '#9E9D87');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-20, groundY);
  const step = 120;
  for (let x = -step; x <= width + step; x += step) {
    const worldIdx = Math.floor((x + scrollPx) / step);
    const h = 64 + Math.sin(worldIdx * 1.37) * 32 + Math.cos(worldIdx * 0.61) * 20;
    const drawX = x - (scrollPx % step);
    ctx.lineTo(drawX, groundY - 56 - h);
  }
  ctx.lineTo(width + 40, groundY);
  ctx.closePath();
  ctx.fill();
}

function drawPineRidge(
  ctx: CanvasRenderingContext2D,
  width: number,
  groundY: number,
  scrollPx: number
): void {
  const grad = ctx.createLinearGradient(0, groundY - 95, 0, groundY);
  grad.addColorStop(0, '#343434');
  grad.addColorStop(1, '#414141');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-20, groundY);
  for (let x = -20; x <= width + 40; x += 36) {
    const wx = x + scrollPx;
    const hill = Math.sin(wx * 0.0038) * 18 + Math.cos(wx * 0.0078) * 11 + 58;
    ctx.lineTo(x, groundY - hill);
  }
  ctx.lineTo(width + 40, groundY);
  ctx.closePath();
  ctx.fill();

  const spacing = 54;
  const firstIdx = Math.floor((scrollPx - 80) / spacing);
  const lastIdx = Math.ceil((scrollPx + width + 80) / spacing);
  for (let idx = firstIdx; idx <= lastIdx; idx++) {
    const hHash = Math.abs(Math.sin(idx * 27.3) * 43758.5) % 1;
    if (hHash < 0.25) continue;
    const wx = idx * spacing + hHash * 22;
    const sx = wx - scrollPx;
    const ridgeY = groundY - (Math.sin(wx * 0.0038) * 18 + Math.cos(wx * 0.0078) * 11 + 54);
    const treeH = 30 + hHash * 24;
    drawPineTree(ctx, sx, ridgeY + 6, treeH, '#292929', '#404040');
  }
}

function drawRollingHills(
  ctx: CanvasRenderingContext2D,
  width: number,
  groundY: number,
  scrollPx: number
): void {
  const grad = ctx.createLinearGradient(0, groundY - 58, 0, groundY);
  grad.addColorStop(0, '#4A4A4A');
  grad.addColorStop(1, '#2E2E2E');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-20, groundY);
  for (let x = -20; x <= width + 40; x += 44) {
    const wx = x + scrollPx;
    const hill = Math.sin(wx * 0.0046) * 20 + Math.cos(wx * 0.009) * 9 + 34;
    ctx.lineTo(x, groundY - hill);
  }
  ctx.lineTo(width + 40, groundY);
  ctx.closePath();
  ctx.fill();

  // Scattered realistic oak trees along the sunlit ridge
  const treeSpacing = 240;
  const firstIdx = Math.floor((scrollPx - 140) / treeSpacing);
  const lastIdx = Math.ceil((scrollPx + width + 140) / treeSpacing);
  for (let idx = firstIdx; idx <= lastIdx; idx++) {
    const hash = Math.abs(Math.sin(idx * 12.9898) * 43758.5453) % 1;
    if (hash < 0.28) continue;
    const wx = idx * treeSpacing + hash * 85;
    const sx = wx - scrollPx;
    const ridgeY = groundY - (Math.sin(wx * 0.0046) * 20 + Math.cos(wx * 0.009) * 9 + 29);
    drawOakTree(
      ctx,
      sx,
      ridgeY,
      0.85 + hash * 0.55,
      '#232323',
      '#353535',
      '#5A7E4A'
    );
  }
}

function drawArenaFence(
  ctx: CanvasRenderingContext2D,
  width: number,
  groundY: number,
  scrollPx: number,
  woodPattern: CanvasPattern | null
): void {
  const railTopY = groundY - 37;
  const railMidY = groundY - 21;

  // Ground cast shadows beneath fence
  ctx.fillStyle = 'rgba(10, 22, 14, 0.22)';
  ctx.fillRect(-10, groundY - 2, width + 20, 6);

  // Rails with timber gradient and sunlit top edge
  const railGrad = ctx.createLinearGradient(0, railTopY, 0, railTopY + 6);
  railGrad.addColorStop(0, '#F0E6D2');
  railGrad.addColorStop(0.35, '#D2C2A6');
  railGrad.addColorStop(1, '#9E8C72');
  ctx.fillStyle = railGrad;
  ctx.fillRect(-10, railTopY, width + 20, 6);

  const midGrad = ctx.createLinearGradient(0, railMidY, 0, railMidY + 5);
  midGrad.addColorStop(0, '#E8DCC6');
  midGrad.addColorStop(0.4, '#C8B79B');
  midGrad.addColorStop(1, '#958268');
  ctx.fillStyle = midGrad;
  ctx.fillRect(-10, railMidY, width + 20, 5);

  if (woodPattern) {
    ctx.save();
    ctx.translate(-(scrollPx % 96), 0);
    ctx.fillStyle = woodPattern;
    ctx.fillRect(-96, railTopY, width + 220, 6);
    ctx.fillRect(-96, railMidY, width + 220, 5);
    ctx.restore();
  }

  // Fence posts with angled sunlit faces and cast shadow
  const spacing = 112;
  const firstIdx = Math.floor((scrollPx - 40) / spacing);
  const lastIdx = Math.ceil((scrollPx + width + 40) / spacing);
  for (let idx = firstIdx; idx <= lastIdx; idx++) {
    const px = idx * spacing - scrollPx;
    // Diagonal shadow behind post
    ctx.fillStyle = 'rgba(10, 22, 14, 0.16)';
    ctx.beginPath();
    ctx.moveTo(px - 4, groundY);
    ctx.lineTo(px + 5, groundY);
    ctx.lineTo(px - 18, groundY + 14);
    ctx.lineTo(px - 26, groundY + 14);
    ctx.closePath();
    ctx.fill();

    // Post body
    ctx.fillStyle = '#CFC0A6';
    ctx.fillRect(px - 4.5, groundY - 45, 9, 46);
    // Shaded side
    ctx.fillStyle = '#9D8C72';
    ctx.fillRect(px - 4.5, groundY - 45, 3, 46);
    // Sunlit bevel
    ctx.fillStyle = '#F2E9D7';
    ctx.fillRect(px + 2.5, groundY - 45, 2, 46);
    // Cap
    ctx.fillStyle = '#E6DAC4';
    ctx.fillRect(px - 5.5, groundY - 47, 11, 3);
  }
}

function drawTurfGround(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundY: number,
  scrollPx: number,
  textures: ReturnType<typeof getProceduralTextures>
): void {
  // Rich deep meadow base
  const turfGrad = ctx.createLinearGradient(0, groundY, 0, height);
  turfGrad.addColorStop(0, '#353535');
  turfGrad.addColorStop(0.28, '#252525');
  turfGrad.addColorStop(1, '#0F0F0F');
  ctx.fillStyle = turfGrad;
  ctx.fillRect(-16, groundY, width + 32, height - groundY + 20);

  // World-space mowed turf bands
  const bandW = 68;
  const firstBand = Math.floor((scrollPx - bandW) / bandW);
  const lastBand = Math.ceil((scrollPx + width + bandW) / bandW);
  for (let i = firstBand; i <= lastBand; i++) {
    if (i % 2 === 0) continue;
    const bx = i * bandW - scrollPx;
    ctx.fillStyle = 'rgba(255, 238, 198, 0.04)';
    ctx.fillRect(bx, groundY, bandW, 38);
  }

  // Sunlit grass lip right behind the dirt lane
  ctx.fillStyle = '#537E4B';
  ctx.fillRect(-16, groundY - 2, width + 32, 5);

  // All-weather sand / dirt footing strip where hooves strike
  const sandGrad = ctx.createLinearGradient(0, groundY + 3, 0, groundY + 24);
  sandGrad.addColorStop(0, '#8E6D49');
  sandGrad.addColorStop(0.55, '#6B4F32');
  sandGrad.addColorStop(1, '#443220');
  ctx.fillStyle = sandGrad;
  ctx.fillRect(-16, groundY + 3, width + 32, 21);

  if (textures.sandPattern) {
    ctx.save();
    ctx.translate(-(scrollPx % 128), groundY + 3);
    ctx.fillStyle = textures.sandPattern;
    ctx.fillRect(-128, 0, width + 280, 21);
    ctx.restore();
  }

  if (textures.grassPattern) {
    ctx.save();
    ctx.translate(-(scrollPx % 128), groundY + 24);
    ctx.fillStyle = textures.grassPattern;
    ctx.fillRect(-128, 0, width + 280, height - groundY);
    ctx.restore();
  }

  // Soft foreground grass edge transition along bottom of sand lane
  ctx.fillStyle = 'rgba(20, 48, 28, 0.55)';
  ctx.fillRect(-16, groundY + 22, width + 32, 5);
}

function drawForegroundGrass(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scrollPx: number
): void {
  const spacing = 46;
  const firstIdx = Math.floor((scrollPx - 40) / spacing);
  const lastIdx = Math.ceil((scrollPx + width + 40) / spacing);
  ctx.fillStyle = 'rgba(7, 16, 10, 0.72)';
  for (let idx = firstIdx; idx <= lastIdx; idx++) {
    const hHash = Math.abs(Math.sin(idx * 91.7) * 43758.5) % 1;
    if (hHash < 0.35) continue;
    const x = idx * spacing - scrollPx + hHash * 14;
    const bh = 14 + hHash * 22;
    ctx.beginPath();
    ctx.moveTo(x - 6, height + 6);
    ctx.quadraticCurveTo(x - 2, height - bh * 0.6, x + (hHash - 0.5) * 14, height - bh);
    ctx.quadraticCurveTo(x + 4, height - bh * 0.5, x + 6, height + 6);
    ctx.closePath();
    ctx.fill();
  }
}

function drawFinishGate(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  groundY: number
): void {
  // Ground shadow
  ctx.fillStyle = 'rgba(8, 16, 10, 0.32)';
  ctx.beginPath();
  ctx.ellipse(screenX - 10, groundY + 8, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cylindrical painted pillar
  const pGrad = ctx.createLinearGradient(screenX - 7, 0, screenX + 7, 0);
  pGrad.addColorStop(0, '#B9AF9C');
  pGrad.addColorStop(0.55, '#FAF6EE');
  pGrad.addColorStop(1, '#CFC5B3');
  ctx.fillStyle = pGrad;
  ctx.fillRect(screenX - 7, groundY - 124, 14, 128);

  // Brass finial sphere
  const finial = ctx.createRadialGradient(
    screenX + 2,
    groundY - 129,
    2,
    screenX,
    groundY - 127,
    9
  );
  finial.addColorStop(0, '#FDE68A');
  finial.addColorStop(0.6, '#B8892A');
  finial.addColorStop(1, '#78350F');
  ctx.fillStyle = finial;
  ctx.beginPath();
  ctx.arc(screenX, groundY - 127, 9, 0, Math.PI * 2);
  ctx.fill();

  // Prestigious club banner
  ctx.fillStyle = '#141414';
  ctx.fillRect(screenX + 7, groundY - 118, 78, 30);
  ctx.fillStyle = '#B8892A';
  ctx.fillRect(screenX + 7, groundY - 118, 7, 30);
  ctx.strokeStyle = 'rgba(245, 198, 114, 0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(screenX + 7.5, groundY - 117.5, 77, 29);
  ctx.fillStyle = '#FAF6EE';
  ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('FINIS', screenX + 24, groundY - 99);
}

function drawTakeoffMarker(
  ctx: CanvasRenderingContext2D,
  obsScreenX: number,
  groundY: number,
  obs: ObstacleInstance,
  horseX: number
): void {
  const startX = obsScreenX - obs.takeoffStart * PPM;
  const endX = obsScreenX - obs.takeoffEnd * PPM;
  const zoneW = endX - startX;

  const dist = obs.x - horseX;
  const inZone =
    obs.state === 'UPCOMING' &&
    dist <= obs.takeoffStart &&
    dist >= obs.takeoffEnd;

  ctx.save();
  const zGrad = ctx.createLinearGradient(startX, groundY + 3, startX, groundY + 23);
  if (inZone) {
    zGrad.addColorStop(0, 'rgba(245, 158, 11, 0.5)');
    zGrad.addColorStop(1, 'rgba(217, 119, 6, 0.2)');
  } else {
    zGrad.addColorStop(0, 'rgba(248, 244, 232, 0.2)');
    zGrad.addColorStop(1, 'rgba(248, 244, 232, 0.06)');
  }
  ctx.fillStyle = zGrad;
  ctx.fillRect(startX, groundY + 3, zoneW, 20);

  ctx.fillStyle = inZone ? '#FBBF24' : 'rgba(250, 246, 236, 0.5)';
  ctx.fillRect(startX, groundY + 3, 3, 21);
  ctx.fillRect(endX - 3, groundY + 3, 3, 21);
  ctx.restore();
}

function drawWaterCrossing(
  ctx: CanvasRenderingContext2D,
  obsScreenX: number,
  groundY: number,
  obs: ObstacleInstance,
  time: number
): void {
  const halfW = (obs.width * PPM) / 2;
  const left = obsScreenX - halfW;
  const w = obs.width * PPM;

  // Damp stone/mud shoreline borders
  ctx.fillStyle = '#3F2B1A';
  ctx.fillRect(left - 8, groundY + 2, w + 16, 22);
  ctx.fillStyle = '#6E5A44';
  for (let sx = left - 6; sx < left + w + 6; sx += 18) {
    ctx.beginPath();
    ctx.ellipse(sx + 6, groundY + 4, 7, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Reflective water surface catching golden sky
  const waterGrad = ctx.createLinearGradient(left, groundY + 4, left, groundY + 22);
  waterGrad.addColorStop(0, '#6A94A3');
  waterGrad.addColorStop(0.35, '#3E6F83');
  waterGrad.addColorStop(1, '#1E4352');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(left + 2, groundY + 4, w - 4, 18);

  // Subtle golden sky shimmer
  const shimmer = ctx.createLinearGradient(left, groundY + 4, left + w, groundY + 4);
  shimmer.addColorStop(0, 'rgba(255, 228, 178, 0)');
  shimmer.addColorStop(0.55, 'rgba(255, 228, 178, 0.34)');
  shimmer.addColorStop(1, 'rgba(255, 228, 178, 0)');
  ctx.fillStyle = shimmer;
  ctx.fillRect(left + 2, groundY + 4, w - 4, 8);

  // Animated specular ripples
  ctx.strokeStyle = 'rgba(255, 248, 232, 0.48)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let rx = left + 14; rx < left + w - 16; rx += 32) {
    const shift = Math.sin(time * 4 + rx * 0.08) * 4;
    ctx.moveTo(rx + shift, groundY + 9);
    ctx.lineTo(rx + 14 + shift, groundY + 9);
  }
  ctx.stroke();
}

function drawJumpObstacle(
  ctx: CanvasRenderingContext2D,
  obsScreenX: number,
  groundY: number,
  obs: ObstacleInstance
): void {
  const h = obs.height;
  const knocked = obs.state === 'HIT';
  const fallAngle = knocked ? Math.min(1, obs.hitFallProgress) * 1.15 : 0;
  const fallDrop = knocked ? Math.min(1, obs.hitFallProgress) * (h * 0.72) : 0;

  ctx.save();
  // Soft ground cast shadow
  ctx.fillStyle = 'rgba(10, 18, 12, 0.28)';
  ctx.beginPath();
  ctx.ellipse(obsScreenX - 6, groundY + 12, obs.type === 'OXER' ? 38 : 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (obs.type === 'CAVALETTI') {
    // Timber X-standards
    drawTaperedSegment(ctx, obsScreenX - 13, groundY + 10, obsScreenX + 13, groundY - h - 4, 3.2, 3, '#4E2F1A');
    drawTaperedSegment(ctx, obsScreenX + 13, groundY + 10, obsScreenX - 13, groundY - h - 4, 3.2, 3, '#724626');

    ctx.save();
    ctx.translate(obsScreenX, groundY - h + fallDrop);
    ctx.rotate(fallAngle);
    drawCylindricalPole(ctx, 0, 0, 34, 10, '#A87B1F', '#F5F5F7');
    ctx.restore();
  } else if (obs.type === 'VERTICAL') {
    // Sculpted white timber jump wing
    const stGrad = ctx.createLinearGradient(obsScreenX - 6, 0, obsScreenX + 6, 0);
    stGrad.addColorStop(0, '#B9B09F');
    stGrad.addColorStop(0.5, '#FAF6EE');
    stGrad.addColorStop(1, '#CFC5B3');
    ctx.fillStyle = stGrad;
    ctx.fillRect(obsScreenX - 6, groundY - h - 20, 12, h + 30);

    // Brass pole cap & cup brackets
    ctx.fillStyle = '#A87B1F';
    ctx.fillRect(obsScreenX - 8, groundY - h - 24, 16, 6);
    ctx.fillStyle = '#475569';
    ctx.fillRect(obsScreenX - 9, groundY - h + 3, 18, 4);
    ctx.fillRect(obsScreenX - 9, groundY - h * 0.46 + 3, 18, 4);

    // Lower rail (fixed)
    drawCylindricalPole(ctx, obsScreenX, groundY - h * 0.46, 26, 10, '#881B1B', '#EFEFF1');

    // Top rail (can be knocked down)
    ctx.save();
    ctx.translate(obsScreenX, groundY - h + fallDrop);
    ctx.rotate(fallAngle);
    drawCylindricalPole(ctx, 0, 0, 26, 11, '#881B1B', '#EFEFF1');
    ctx.restore();
  } else if (obs.type === 'OXER') {
    const spread = obs.width * PPM * 0.42;
    // Hedgerow brush box base
    ctx.fillStyle = '#232323';
    ctx.fillRect(obsScreenX - spread * 0.78, groundY - 26, spread * 1.56, 36);
    ctx.fillStyle = '#3B281B';
    ctx.fillRect(obsScreenX - spread * 0.78, groundY - 10, spread * 1.56, 20);
    for (let bx = -spread * 0.7; bx <= spread * 0.7; bx += 10) {
      ctx.fillStyle = bx % 20 === 0 ? '#323232' : '#3F3F3F';
      ctx.beginPath();
      ctx.arc(obsScreenX + bx, groundY - 26, 8.5, Math.PI, 0);
      ctx.fill();
    }

    // Front & back standards
    ctx.fillStyle = '#E2E2E4';
    ctx.fillRect(obsScreenX - spread - 4.5, groundY - h - 14, 9, h + 24);
    ctx.fillRect(obsScreenX + spread - 4.5, groundY - h - 18, 9, h + 28);

    // Front rail
    drawCylindricalPole(ctx, obsScreenX - spread, groundY - h + 6, 22, 10, '#18406E', '#EFEFF1');

    // Back top rail (knocks if hit)
    ctx.save();
    ctx.translate(obsScreenX + spread, groundY - h - 2 + fallDrop);
    ctx.rotate(fallAngle);
    drawCylindricalPole(ctx, 0, 0, 22, 11, '#881B1B', '#EFEFF1');
    ctx.restore();
  }
  ctx.restore();
}

function drawCylindricalPole(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  colorA: string,
  colorB: string
): void {
  const half = width / 2;
  ctx.fillStyle = colorA;
  ctx.fillRect(x - half, y - height / 2, width, height);
  ctx.fillStyle = colorB;
  ctx.fillRect(x - half * 0.45, y - height / 2, width * 0.45, height);

  // Cylindrical specular sheen & underside shadow
  const cyl = ctx.createLinearGradient(0, y - height / 2, 0, y + height / 2);
  cyl.addColorStop(0, 'rgba(255, 252, 240, 0.36)');
  cyl.addColorStop(0.35, 'rgba(255, 252, 240, 0)');
  cyl.addColorStop(1, 'rgba(10, 10, 10, 0.42)');
  ctx.fillStyle = cyl;
  ctx.fillRect(x - half, y - height / 2, width, height);
}

function drawHorseAndRider(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: RenderState
): void {
  const { gait, stridePhase, horseVy, isGrounded, lean, squashX, squashY, hitFlash } = s;
  const pose = computeGaitPose(gait, stridePhase, isGrounded, horseVy, s.jumpProgress);

  ctx.save();
  ctx.translate(cx, cy + pose.bodyBob);
  ctx.scale(squashX * pose.stretchX, squashY);
  ctx.rotate(pose.pitch);

  // Rich mahogany dark-bay coat palette
  const coatDark = hitFlash > 0.2 ? '#9E3220' : '#32170A';
  const coatMid = hitFlash > 0.2 ? '#C95438' : '#5F2B13';
  const coatRich = hitFlash > 0.2 ? '#E27456' : '#7E3C1C';
  const coatSheen = hitFlash > 0.2 ? '#F6A586' : '#B46939';
  const pointsColor = '#180E0A';

  // 1. Far legs (darkened for atmospheric volume)
  drawAnatomicalHorseLeg(ctx, pose.backFar, false, coatDark, '#120A07', true);
  drawAnatomicalHorseLeg(ctx, pose.frontFar, true, coatDark, '#120A07', true);

  // 2. Multi-strand flowing tail (streams flatter and faster at high speed)
  const tailSpeed = gait === 'GALLOP' ? 15 : gait === 'CANTER' ? 10 : 6;
  const tailWave = Math.sin(s.time * tailSpeed + stridePhase) * (gait === 'GALLOP' ? 0.14 : 0.18);
  const tailLift =
    gait === 'GALLOP' ? -0.92 : gait === 'CANTER' ? -0.68 : gait === 'TROT' ? -0.45 : -0.2;
  ctx.save();
  ctx.translate(-39, -49 + pose.spineFlex * 1.4);
  ctx.rotate(tailLift + tailWave);
  const tailLen = gait === 'GALLOP' ? 46 : 38;
  ctx.fillStyle = pointsColor;
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.quadraticCurveTo(-tailLen * 0.45, 2, -tailLen, 19);
  ctx.quadraticCurveTo(-tailLen * 0.72, 26, -tailLen * 0.32, 16);
  ctx.quadraticCurveTo(-10, 10, 0, 4);
  ctx.closePath();
  ctx.fill();
  // Soft inner strands
  ctx.strokeStyle = '#382218';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.quadraticCurveTo(-tailLen * 0.5, 6, -tailLen * 0.9, 21);
  ctx.moveTo(-1, 2);
  ctx.quadraticCurveTo(-tailLen * 0.38, 10, -tailLen * 0.72, 23);
  ctx.stroke();
  ctx.restore();

  // 3. Muscular Barrel / Torso with rich sunlit gradient shading
  const archOffset = pose.spineFlex * 5.2;
  const bodyGrad = ctx.createLinearGradient(0, -64 - archOffset, 0, -26);
  bodyGrad.addColorStop(0, coatSheen);
  bodyGrad.addColorStop(0.28, coatRich);
  bodyGrad.addColorStop(0.7, coatMid);
  bodyGrad.addColorStop(1, coatDark);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-40, -47);
  ctx.quadraticCurveTo(-36, -64, -17, -60 - archOffset); // croup & loin
  ctx.quadraticCurveTo(4, -56 - archOffset * 1.25, 22, -62); // mid back -> withers
  ctx.quadraticCurveTo(40, -59, 42, -44); // chest curve
  ctx.quadraticCurveTo(40, -29, 20, -29); // elbow & girth
  ctx.quadraticCurveTo(-2, -26 + archOffset * 0.45, -24, -30); // flank
  ctx.quadraticCurveTo(-41, -32, -40, -47); // rounded haunch
  ctx.closePath();
  ctx.fill();

  // Sculpted shoulder & hindquarters muscle highlights
  const croupGrad = ctx.createRadialGradient(-26, -50, 2, -24, -46, 17);
  croupGrad.addColorStop(0, 'rgba(202, 128, 76, 0.42)');
  croupGrad.addColorStop(1, 'rgba(95, 43, 19, 0)');
  ctx.fillStyle = croupGrad;
  ctx.beginPath();
  ctx.ellipse(-25, -45, 17, 15, 0.12, 0, Math.PI * 2);
  ctx.fill();

  const shoulderGrad = ctx.createRadialGradient(25, -51, 2, 24, -45, 16);
  shoulderGrad.addColorStop(0, 'rgba(202, 128, 76, 0.42)');
  shoulderGrad.addColorStop(1, 'rgba(95, 43, 19, 0)');
  ctx.fillStyle = shoulderGrad;
  ctx.beginPath();
  ctx.ellipse(25, -45, 15, 15, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Subtle rib & girth muscle contour shadow
  ctx.strokeStyle = 'rgba(28, 12, 6, 0.25)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(15, -52);
  ctx.quadraticCurveTo(18, -40, 12, -31);
  ctx.stroke();

  // Leather Girth strap wrapping around belly behind elbow
  ctx.strokeStyle = '#22130C';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(6, -56 - archOffset * 0.7);
  ctx.quadraticCurveTo(9, -40, 6, -28);
  ctx.stroke();

  // 4. Muscular Arched Neck & Sculpted Head
  ctx.save();
  ctx.translate(29, -52);
  ctx.rotate(pose.neckPitch + pose.headNod * 0.65);

  const neckGrad = ctx.createLinearGradient(-4, -22, 22, 12);
  neckGrad.addColorStop(0, coatSheen);
  neckGrad.addColorStop(0.35, coatRich);
  neckGrad.addColorStop(1, coatDark);
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.moveTo(-10, 14);
  ctx.quadraticCurveTo(-7, -13, 14, -30);
  ctx.lineTo(27, -23);
  ctx.quadraticCurveTo(19, -2, 10, 16);
  ctx.closePath();
  ctx.fill();

  // Layered flowing mane
  ctx.fillStyle = pointsColor;
  const maneFreq = gait === 'GALLOP' ? 16 : 9;
  for (let m = 0; m < 7; m++) {
    const t = m / 6;
    const mx = -7 + t * 22;
    const my = 4 - t * 29;
    const wave = Math.sin(s.time * maneFreq + m * 0.85) * (gait === 'GALLOP' ? 3.8 : 2.1);
    ctx.beginPath();
    ctx.ellipse(
      mx - 4 - (gait === 'GALLOP' ? 3.5 : 0),
      my + wave,
      gait === 'GALLOP' ? 8.8 : 6.2,
      2.9,
      gait === 'GALLOP' ? -0.35 : -0.62,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Head & sculpted muzzle
  ctx.translate(22, -26);
  ctx.rotate(0.42 + pose.headNod * 0.55 - Math.max(0, pose.neckPitch) * 0.45);
  const headGrad = ctx.createLinearGradient(-6, -8, 18, 9);
  headGrad.addColorStop(0, coatRich);
  headGrad.addColorStop(0.55, coatMid);
  headGrad.addColorStop(1, coatDark);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(-8, -7);
  ctx.quadraticCurveTo(8, -6, 22, -2.5);
  ctx.quadraticCurveTo(25, 1.5, 23, 5.5);
  ctx.quadraticCurveTo(12, 8.5, 5, 9.5);
  ctx.quadraticCurveTo(-5, 9.5, -9, 5);
  ctx.closePath();
  ctx.fill();

  // Velvety dark muzzle tip
  ctx.fillStyle = '#1E1410';
  ctx.beginPath();
  ctx.ellipse(21.5, 2, 4, 3.8, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // White forehead blaze
  ctx.fillStyle = '#F5EEE1';
  ctx.beginPath();
  ctx.moveTo(2, -5.5);
  ctx.lineTo(17, -2);
  ctx.lineTo(16, 0.8);
  ctx.lineTo(1, -2.5);
  ctx.closePath();
  ctx.fill();

  // Alert sculpted ears (pair with inner ear shadow)
  ctx.fillStyle = coatDark;
  ctx.beginPath();
  ctx.moveTo(-7, -6);
  ctx.lineTo(-4, -15);
  ctx.lineTo(1, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = coatRich;
  ctx.beginPath();
  ctx.moveTo(-4.5, -6);
  ctx.lineTo(-1, -16.5);
  ctx.lineTo(3.5, -6);
  ctx.closePath();
  ctx.fill();

  // Glossy dark eye with crisp morning highlight
  ctx.fillStyle = '#120C0A';
  ctx.beginPath();
  ctx.arc(4, -1, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 248, 232, 0.85)';
  ctx.beginPath();
  ctx.arc(4.7, -1.7, 0.75, 0, Math.PI * 2);
  ctx.fill();

  // Stitched leather bridle, browband, noseband & brass bit ring
  ctx.strokeStyle = '#20110A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-4, -5);
  ctx.lineTo(0, 7.5);
  ctx.moveTo(15, -2.5);
  ctx.lineTo(14.5, 6.8);
  ctx.moveTo(-2, 4);
  ctx.lineTo(15, 3);
  ctx.stroke();

  ctx.strokeStyle = '#D99B26';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(14.5, 5.2, 2.2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  // 5. Cream Dressage Saddle Pad with gold trim + sculpted English saddle
  ctx.fillStyle = '#F5F5F7';
  fillRoundedRectPath(ctx, -17, -63 - archOffset * 0.85, 30, 14, 4);
  ctx.fill();
  ctx.strokeStyle = '#A87B1F';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const saddleGrad = ctx.createLinearGradient(-15, -67, 12, -55);
  saddleGrad.addColorStop(0, '#592E16');
  saddleGrad.addColorStop(1, '#261208');
  ctx.fillStyle = saddleGrad;
  ctx.beginPath();
  ctx.ellipse(-2, -60 - archOffset * 0.85, 14, 5.8, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // 6. Near legs (tapered anatomical muscles with specular sheen)
  drawAnatomicalHorseLeg(ctx, pose.backNear, false, coatRich, pointsColor, false);
  drawAnatomicalHorseLeg(ctx, pose.frontNear, true, coatRich, pointsColor, false);

  // 7. Articulated Rider with leather boot, brass stirrup & catenary reins
  drawRider(
    ctx,
    lean,
    pose.riderBaseLean,
    pose.riderPostOffset - archOffset * 0.85,
    hitFlash
  );

  ctx.restore();
}

function drawAnatomicalHorseLeg(
  ctx: CanvasRenderingContext2D,
  leg: LegKinematics,
  isFore: boolean,
  upperColor: string,
  pointsColor: string,
  isFar: boolean
): void {
  const { hip, knee, fetlock, hoof, hoofAngle } = leg;

  ctx.save();
  // Muscular upper forearm / gaskin tapered shape
  drawTaperedSegment(
    ctx,
    hip.x,
    hip.y,
    knee.x,
    knee.y,
    isFore ? 6.0 : 7.8,
    isFore ? 3.5 : 4.2,
    upperColor
  );

  // Subtle rim light on near upper leg
  if (!isFar) {
    ctx.strokeStyle = 'rgba(222, 152, 96, 0.32)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hip.x + 3, hip.y + 1);
    ctx.lineTo(knee.x + 2, knee.y - 1);
    ctx.stroke();
  }

  // Lower cannon bone tapering smoothly toward fetlock
  drawTaperedSegment(ctx, knee.x, knee.y, fetlock.x, fetlock.y, 2.9, 2.1, pointsColor);

  // Pastern segment
  drawTaperedSegment(ctx, fetlock.x, fetlock.y, hoof.x, hoof.y - 1.5, 2.1, 1.8, pointsColor);

  // Sculpted dark hoof with subtle horn sheen
  ctx.save();
  ctx.translate(hoof.x, hoof.y);
  ctx.rotate(hoofAngle);
  ctx.fillStyle = isFar ? '#100C0A' : '#1E1612';
  ctx.beginPath();
  ctx.moveTo(-3.4, 1.6);
  ctx.lineTo(-2.3, -3.2);
  ctx.lineTo(2.4, -2.7);
  ctx.lineTo(4.6, 1.6);
  ctx.closePath();
  ctx.fill();
  if (!isFar) {
    ctx.fillStyle = 'rgba(235, 210, 175, 0.25)';
    ctx.fillRect(-1.5, 0.4, 4.5, 1.1);
  }
  ctx.restore();

  ctx.restore();
}

function drawRider(
  ctx: CanvasRenderingContext2D,
  lean: number,
  riderBaseLean: number,
  riderPostOffset: number,
  hitFlash: number
): void {
  ctx.save();
  ctx.translate(-2, -62 + riderPostOffset);

  // Cream breeches thigh
  drawTaperedSegment(ctx, 0, 0, 10, 12, 4.4, 3.2, '#EBE3D2');

  // Stirrup leather strap hanging from saddle
  ctx.strokeStyle = '#2A160B';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(4, 2);
  ctx.lineTo(4, 25);
  ctx.stroke();

  // Tall polished black leather boot
  drawTaperedSegment(ctx, 10, 12, 4, 26, 3.1, 2.4, '#16110E');
  ctx.fillStyle = '#16110E';
  ctx.beginPath();
  ctx.ellipse(6.5, 26.5, 5.2, 2.1, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Steel stirrup iron
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(2, 25.5);
  ctx.lineTo(7, 25.5);
  ctx.stroke();

  const torsoAngle = riderBaseLean + lean * 0.4;
  ctx.save();
  ctx.rotate(torsoAngle);

  // Tailored dark forest-green show jacket matching Academy Berkuda identity
  const jacketColor = hitFlash > 0.2 ? '#8F2418' : '#1C1C1C';
  const jacketHighlight = hitFlash > 0.2 ? '#C2412E' : '#333333';
  const jGrad = ctx.createLinearGradient(-6, -24, 8, 2);
  jGrad.addColorStop(0, jacketHighlight);
  jGrad.addColorStop(1, jacketColor);
  ctx.fillStyle = jGrad;
  fillRoundedRectPath(ctx, -6, -24, 13, 25, 5);
  ctx.fill();

  // Crisp white riding collar accent
  ctx.fillStyle = '#F5F5F7';
  ctx.beginPath();
  ctx.moveTo(1, -24);
  ctx.lineTo(6, -24);
  ctx.lineTo(4.5, -19);
  ctx.closePath();
  ctx.fill();

  // Arm holding reins with leather glove
  drawTaperedSegment(ctx, 2, -19, 13, -9, 2.8, 2.2, jacketColor);
  drawTaperedSegment(ctx, 13, -9, 22, -10, 2.2, 1.9, jacketHighlight);
  ctx.fillStyle = '#1E1510';
  ctx.beginPath();
  ctx.arc(22.5, -10, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Smooth catenary leather rein toward horse bit
  ctx.strokeStyle = '#24140B';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(22.5, -10);
  ctx.quadraticCurveTo(33, -6, 44, -10);
  ctx.stroke();

  // Rider Head & sculpted helmet
  ctx.fillStyle = '#E8BE9E';
  ctx.beginPath();
  ctx.arc(2, -30, 5.6, 0, Math.PI * 2);
  ctx.fill();

  const helmGrad = ctx.createRadialGradient(0, -34, 1, 1.5, -31.5, 8);
  helmGrad.addColorStop(0, '#334155');
  helmGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = helmGrad;
  ctx.beginPath();
  ctx.arc(1.5, -31.5, 6.8, Math.PI * 0.92, Math.PI * 2.08);
  ctx.fill();
  ctx.fillRect(4, -32.6, 7.2, 2.2);

  // Helmet chin strap
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, -29);
  ctx.lineTo(2, -25);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawFloatingCues(
  ctx: CanvasRenderingContext2D,
  horseScreenX: number,
  groundY: number,
  horseX: number,
  cues: FloatingCue[]
): void {
  ctx.save();
  ctx.textAlign = 'center';
  for (const c of cues) {
    const t = 1 - c.life / c.maxLife;
    const alpha = c.life < 0.35 ? c.life / 0.35 : 1;
    const sx = horseScreenX + (c.x - horseX) * PPM;
    const sy = groundY - c.y - t * 34;

    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';

    const color =
      c.tone === 'good'
        ? '#ECFDF5'
        : c.tone === 'warn'
          ? '#FEF2F2'
          : '#FFFBEB';

    ctx.fillStyle = 'rgba(7, 14, 10, 0.8)';
    ctx.fillText(c.text, sx + 1, sy + 1.5);
    ctx.fillStyle = color;
    ctx.fillText(c.text, sx, sy);

    if (c.subtext) {
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = 'rgba(7, 14, 10, 0.78)';
      ctx.fillText(c.subtext, sx + 1, sy + 18.5);
      ctx.fillStyle =
        c.tone === 'good'
          ? '#6EE7B7'
          : c.tone === 'warn'
            ? '#FCA5A5'
            : '#E6C97A';
      ctx.fillText(c.subtext, sx, sy + 17);
    }
  }
  ctx.restore();
}

function fillRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
