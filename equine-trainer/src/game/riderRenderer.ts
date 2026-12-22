import type { DroneRenderState } from './droneRenderer';
import { computeGaitPose } from './gaitKinematics';
import type { DroneCone, DroneGate, Vec2 } from './types';
import {
  drawAtmosphericVignette,
  drawPineTree,
  drawVolumetricCloud,
} from './visualAssets';

interface LocalPt {
  z: number;
  x: number;
}

interface DrawableItem {
  z: number;
  draw: () => void;
}

export function renderRiderScene(
  ctx: CanvasRenderingContext2D,
  s: DroneRenderState
): void {
  const { width, height, heading, steerInput, stridePhase, hitFlash, time } = s;
  if (width <= 0 || height <= 0) return;

  const horizonY = Math.round(height * 0.41);
  const camHeight = 1.85;
  const focal = Math.min(width, height) * 0.88;
  const nearZ = 0.75;
  const farZ = 78;

  const gaitPose = computeGaitPose(s.gait, stridePhase, true, 0);
  const bob =
    s.gait === 'WALK'
      ? -gaitPose.bodyBob * 1.4
      : s.gait === 'TROT'
        ? -gaitPose.bodyBob * 1.55
        : s.gait === 'CANTER'
          ? -gaitPose.bodyBob * 1.45
          : -gaitPose.bodyBob * 1.35;
  const camTilt = steerInput * -0.028 + gaitPose.lateralSway * 0.0022;

  const fwdX = Math.cos(heading);
  const fwdY = Math.sin(heading);
  const rightX = -fwdY;
  const rightY = fwdX;

  const toLocal = (wx: number, wy: number): LocalPt => {
    const dx = wx - s.horseX;
    const dy = wy - s.horseY;
    return {
      z: dx * fwdX + dy * fwdY,
      x: dx * rightX + dy * rightY,
    };
  };

  const project = (xLat: number, z: number, elevMeters = 0): Vec2 => {
    const sc = focal / z;
    return {
      x: width * 0.5 + xLat * sc,
      y: horizonY + bob * 0.35 + (camHeight - elevMeters) * sc,
    };
  };

  ctx.save();
  ctx.translate(s.cameraShakeX, s.cameraShakeY);

  ctx.translate(width * 0.5, horizonY);
  ctx.rotate(camTilt);
  ctx.translate(-width * 0.5, -horizonY);

  // 1. Golden-hour atmospheric sky matching Academy Berkuda landing imagery
  const skyGrad = ctx.createLinearGradient(0, -30, 0, horizonY + 12);
  skyGrad.addColorStop(0, '#2B4249');
  skyGrad.addColorStop(0.35, '#647C7A');
  skyGrad.addColorStop(0.7, '#B5AB90');
  skyGrad.addColorStop(1, '#F1CE97');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-40, -40, width + 80, horizonY + 60);

  const yawOffset = (-heading - Math.PI / 2) * 380;

  // Low morning sun & volumetric halo
  const sunX = wrapX(width * 0.72 + yawOffset * 0.35, width, 260);
  const sunY = horizonY * 0.48;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 175);
  sunGlow.addColorStop(0, 'rgba(255, 250, 232, 0.96)');
  sunGlow.addColorStop(0.24, 'rgba(255, 224, 162, 0.48)');
  sunGlow.addColorStop(1, 'rgba(229, 174, 108, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 175, 0, Math.PI * 2);
  ctx.fill();

  // Volumetric morning clouds
  for (let i = 0; i < 4; i++) {
    const cx = wrapX(i * 350 + yawOffset * 0.45 - time * 4, width, 280);
    const cy = horizonY * (0.24 + (i % 2) * 0.16);
    drawVolumetricCloud(ctx, cx, cy, 130 + (i % 2) * 40, 30, 0.54);
  }

  // Far misty mountains & pine forest hills
  drawRiderMountains(ctx, width, horizonY, yawOffset * 0.65);
  drawRiderHills(ctx, width, horizonY, yawOffset);

  // 2. Estate pasture ground plane
  const turfGrad = ctx.createLinearGradient(0, horizonY, 0, height + 40);
  turfGrad.addColorStop(0, '#464646');
  turfGrad.addColorStop(0.24, '#2E2E2E');
  turfGrad.addColorStop(1, '#141414');
  ctx.fillStyle = turfGrad;
  ctx.fillRect(-40, horizonY, width + 80, height - horizonY + 60);

  // Mowed perspective turf stripes rushing past rider
  const stripeSpan = 6;
  const phaseDist =
    ((Math.hypot(s.horseX, s.horseY) % (stripeSpan * 2)) + stripeSpan * 2) %
    (stripeSpan * 2);
  ctx.fillStyle = 'rgba(255, 238, 198, 0.036)';
  for (let z = 2; z < farZ; z += stripeSpan * 2) {
    const zNear = Math.max(nearZ, z - phaseDist);
    const zFarSeg = Math.max(nearZ, z + stripeSpan - phaseDist);
    if (zFarSeg <= zNear) continue;
    const y1 = project(0, zNear).y;
    const y2 = project(0, zFarSeg).y;
    ctx.fillRect(-40, y2, width + 80, y1 - y2);
  }

  // 3. Perspective Bridle Path (back-to-front segments)
  drawPerspectiveTrack(
    ctx,
    s.track.points,
    s.trackHalfWidth,
    nearZ,
    farZ,
    toLocal,
    project
  );

  // Warm horizon mist band fading distant track smoothly
  const mist = ctx.createLinearGradient(0, horizonY - 6, 0, horizonY + 46);
  mist.addColorStop(0, 'rgba(232, 204, 162, 0.42)');
  mist.addColorStop(1, 'rgba(232, 204, 162, 0)');
  ctx.fillStyle = mist;
  ctx.fillRect(-40, horizonY - 6, width + 80, 52);

  // 4. Collect 3D-projected props (trees, fence posts, gates, cones, finish, particles)
  const items: DrawableItem[] = [];

  // Roadside pine trees & wooden fence posts for genuine speed sensation
  for (let i = 3; i < s.track.points.length - 3; i += 4) {
    const pt = s.track.points[i];
    const next = s.track.points[Math.min(s.track.points.length - 1, i + 1)];
    const ang = Math.atan2(next.y - pt.y, next.x - pt.x);
    const perpX = -Math.sin(ang);
    const perpY = Math.cos(ang);

    // Fence posts flanking both shoulders
    for (const side of [-1, 1]) {
      const fLoc = toLocal(
        pt.x + perpX * (s.trackHalfWidth + 0.72) * side,
        pt.y + perpY * (s.trackHalfWidth + 0.72) * side
      );
      if (fLoc.z >= nearZ && fLoc.z <= farZ) {
        items.push({
          z: fLoc.z,
          draw: () => {
            const base = project(fLoc.x, fLoc.z, 0);
            const top = project(fLoc.x, fLoc.z, 1.1);
            const w = Math.max(2, (0.14 * focal) / fLoc.z);
            const alpha = Math.max(0.25, 1 - fLoc.z / (farZ * 1.1));
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#E0D4BE';
            ctx.fillRect(base.x - w * 0.5, top.y, w, base.y - top.y);
            ctx.fillStyle = '#9D8C72';
            ctx.fillRect(base.x - w * 0.5, top.y, w * 0.35, base.y - top.y);
            ctx.restore();
          },
        });
      }
    }

    // Estate pine trees along outer ridge every 8 segments
    if (i % 8 === 0) {
      const side = (i / 8) % 2 === 0 ? 1 : -1;
      const dist = s.trackHalfWidth + 4.4 + (i % 3) * 1.6;
      const tLoc = toLocal(pt.x + perpX * dist * side, pt.y + perpY * dist * side);
      if (tLoc.z >= nearZ + 1.2 && tLoc.z <= farZ) {
        items.push({
          z: tLoc.z,
          draw: () => {
            const base = project(tLoc.x, tLoc.z, 0);
            const top = project(tLoc.x, tLoc.z, 5.2 + (i % 3) * 1.4);
            const h = Math.max(12, base.y - top.y);
            ctx.save();
            ctx.globalAlpha = Math.max(0.32, 1 - tLoc.z / (farZ * 1.15));
            drawPineTree(ctx, base.x, base.y, h, '#1E1E1E', '#353535');
            ctx.restore();
          },
        });
      }
    }
  }

  const nextGate = s.track.gates.find((g) => g.state === 'UPCOMING');
  for (const gate of s.track.gates) {
    const loc = toLocal(gate.x, gate.y);
    if (loc.z < nearZ || loc.z > farZ) continue;
    items.push({
      z: loc.z,
      draw: () =>
        drawPerspectiveGate(
          ctx,
          gate,
          gate.id === nextGate?.id,
          toLocal,
          project,
          nearZ,
          time
        ),
    });
  }

  for (const cone of s.track.cones) {
    const loc = toLocal(cone.x, cone.y);
    if (loc.z < nearZ || loc.z > farZ) continue;
    items.push({
      z: loc.z,
      draw: () => drawPerspectiveCone(ctx, cone, loc, project, focal),
    });
  }

  const endPt = s.track.points[s.track.points.length - 1];
  const prevEnd = s.track.points[Math.max(0, s.track.points.length - 4)];
  const endLoc = toLocal(endPt.x, endPt.y);
  if (endLoc.z >= nearZ && endLoc.z <= farZ + 8) {
    const endAngle = Math.atan2(endPt.y - prevEnd.y, endPt.x - prevEnd.x);
    items.push({
      z: endLoc.z,
      draw: () =>
        drawPerspectiveFinish(
          ctx,
          endPt,
          endAngle,
          s.trackHalfWidth,
          toLocal,
          project,
          nearZ
        ),
    });
  }

  for (const p of s.particles) {
    if (!p.active) continue;
    const loc = toLocal(p.x, p.y);
    if (loc.z < nearZ || loc.z > farZ) continue;
    items.push({
      z: loc.z,
      draw: () => {
        const sp = project(loc.x, loc.z, 0.15);
        const rad = Math.max(1.5, (p.size * 0.04 * focal) / loc.z);
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife) * 0.85;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      },
    });
  }

  items.sort((a, b) => b.z - a.z);
  for (const item of items) {
    item.draw();
  }

  // 5. Realistic First-Person Horse Neck, Head, Bridle, Gloved Hands & Reins
  drawFirstPersonHorse(
    ctx,
    width,
    height,
    steerInput,
    hitFlash,
    bob,
    gaitPose.lateralSway,
    gaitPose.neckPitch,
    gaitPose.headNod,
    s.gait === 'GALLOP',
    time
  );

  // Subtle vignette
  drawAtmosphericVignette(ctx, width, height, 0.28);

  // 6. Floating Coaching Cues
  drawRiderFloatingCues(ctx, width, height, s.floatingCues);

  ctx.restore();
}

function wrapX(x: number, width: number, pad: number): number {
  const span = width + pad * 2;
  return (((x % span) + span) % span) - pad;
}

function drawRiderMountains(
  ctx: CanvasRenderingContext2D,
  width: number,
  horizonY: number,
  scrollPx: number
): void {
  const grad = ctx.createLinearGradient(0, horizonY - 82, 0, horizonY);
  grad.addColorStop(0, '#5A6D6C');
  grad.addColorStop(1, '#9E9D87');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-40, horizonY + 4);
  const step = 128;
  for (let x = -step; x <= width + step * 2; x += step) {
    const worldIdx = Math.floor((x - scrollPx) / step);
    const h = 40 + Math.sin(worldIdx * 1.41) * 22 + Math.cos(worldIdx * 0.72) * 14;
    const drawX = x + (scrollPx % step);
    ctx.lineTo(drawX, horizonY - 22 - h);
  }
  ctx.lineTo(width + 60, horizonY + 4);
  ctx.closePath();
  ctx.fill();
}

function drawRiderHills(
  ctx: CanvasRenderingContext2D,
  width: number,
  horizonY: number,
  scrollPx: number
): void {
  const grad = ctx.createLinearGradient(0, horizonY - 38, 0, horizonY);
  grad.addColorStop(0, '#343434');
  grad.addColorStop(1, '#494949');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-40, horizonY + 4);
  for (let x = -40; x <= width + 60; x += 40) {
    const wx = x - scrollPx;
    const hill = Math.sin(wx * 0.0055) * 14 + Math.cos(wx * 0.011) * 8 + 18;
    ctx.lineTo(x, horizonY - hill);
  }
  ctx.lineTo(width + 60, horizonY + 4);
  ctx.closePath();
  ctx.fill();
}

function drawPerspectiveTrack(
  ctx: CanvasRenderingContext2D,
  points: Vec2[],
  halfW: number,
  nearZ: number,
  farZ: number,
  toLocal: (wx: number, wy: number) => LocalPt,
  project: (xLat: number, z: number, elev?: number) => Vec2
): void {
  interface SegQuad {
    midZ: number;
    l0: Vec2;
    r0: Vec2;
    r1: Vec2;
    l1: Vec2;
    sL0: Vec2;
    sR0: Vec2;
    sR1: Vec2;
    sL1: Vec2;
    c0: Vec2;
    c1: Vec2;
    striped: boolean;
  }

  const quads: SegQuad[] = [];

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    let a = toLocal(p0.x, p0.y);
    let b = toLocal(p1.x, p1.y);

    if (a.z < nearZ && b.z < nearZ) continue;
    if (a.z > farZ && b.z > farZ) continue;

    if (a.z < nearZ) {
      const t = (nearZ - a.z) / Math.max(0.001, b.z - a.z);
      a = { z: nearZ, x: a.x + (b.x - a.x) * t };
    } else if (b.z < nearZ) {
      const t = (nearZ - b.z) / Math.max(0.001, a.z - b.z);
      b = { z: nearZ, x: b.x + (a.x - b.x) * t };
    }

    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 0.05) continue;

    const perpX = dz / segLen;
    const perpZ = -dx / segLen;

    const projectEdge = (pt: LocalPt, offset: number): Vec2 => {
      const ez = Math.max(nearZ, pt.z + perpZ * offset);
      const ex = pt.x + perpX * offset;
      return project(ex, ez);
    };

    quads.push({
      midZ: (a.z + b.z) * 0.5,
      l0: projectEdge(a, -halfW),
      r0: projectEdge(a, halfW),
      r1: projectEdge(b, halfW),
      l1: projectEdge(b, -halfW),
      sL0: projectEdge(a, -(halfW + 0.7)),
      sR0: projectEdge(a, halfW + 0.7),
      sR1: projectEdge(b, halfW + 0.7),
      sL1: projectEdge(b, -(halfW + 0.7)),
      c0: project(a.x, a.z),
      c1: project(b.x, b.z),
      striped: i % 2 === 0,
    });
  }

  quads.sort((q1, q2) => q2.midZ - q1.midZ);

  for (const q of quads) {
    ctx.fillStyle = q.striped ? '#3D3D3D' : '#353535';
    ctx.beginPath();
    ctx.moveTo(q.sL0.x, q.sL0.y);
    ctx.lineTo(q.sR0.x, q.sR0.y);
    ctx.lineTo(q.sR1.x, q.sR1.y);
    ctx.lineTo(q.sL1.x, q.sL1.y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = q.striped ? '#BA9A6E' : '#A6865B';
    ctx.beginPath();
    ctx.moveTo(q.l0.x, q.l0.y);
    ctx.lineTo(q.r0.x, q.r0.y);
    ctx.lineTo(q.r1.x, q.r1.y);
    ctx.lineTo(q.l1.x, q.l1.y);
    ctx.closePath();
    ctx.fill();

    if (q.striped) {
      ctx.strokeStyle = 'rgba(250, 246, 236, 0.34)';
      ctx.lineWidth = Math.max(1.2, 4.5 / Math.max(1, q.midZ * 0.14));
      ctx.beginPath();
      ctx.moveTo(q.c0.x, q.c0.y);
      ctx.lineTo(q.c1.x, q.c1.y);
      ctx.stroke();
    }
  }
}

function drawPerspectiveGate(
  ctx: CanvasRenderingContext2D,
  gate: DroneGate,
  isNext: boolean,
  toLocal: (wx: number, wy: number) => LocalPt,
  project: (xLat: number, z: number, elev?: number) => Vec2,
  nearZ: number,
  time: number
): void {
  const perpX = -Math.sin(gate.angle);
  const perpY = Math.cos(gate.angle);
  const half = gate.width * 0.5;

  const leftLoc = toLocal(gate.x + perpX * half, gate.y + perpY * half);
  const rightLoc = toLocal(gate.x - perpX * half, gate.y - perpY * half);

  if (leftLoc.z < nearZ || rightLoc.z < nearZ) return;

  const lBase = project(leftLoc.x, leftLoc.z, 0);
  const lTop = project(leftLoc.x, leftLoc.z, 1.9);
  const rBase = project(rightLoc.x, rightLoc.z, 0);
  const rTop = project(rightLoc.x, rightLoc.z, 1.9);

  const postColor =
    gate.state === 'CLEARED'
      ? '#10B981'
      : isNext
        ? '#D4AF5A'
        : '#991B1B';

  ctx.save();
  ctx.strokeStyle =
    gate.state === 'CLEARED'
      ? 'rgba(16, 185, 129, 0.55)'
      : isNext
        ? `rgba(245, 158, 11, ${0.58 + Math.sin(time * 6) * 0.2})`
        : 'rgba(250, 246, 236, 0.35)';
  ctx.lineWidth = Math.max(2, 120 / Math.max(4, leftLoc.z));
  ctx.beginPath();
  ctx.moveTo(lBase.x, lBase.y);
  ctx.lineTo(rBase.x, rBase.y);
  ctx.stroke();

  const drawPost = (base: Vec2, top: Vec2, flipFlag: number) => {
    const postH = Math.max(8, base.y - top.y);
    const poleW = Math.max(2.2, postH * 0.085);
    ctx.strokeStyle = '#F5F5F7';
    ctx.lineWidth = poleW;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(top.x, top.y);
    ctx.stroke();

    const flutter = Math.sin(time * 7 + base.x * 0.05) * postH * 0.035;
    const flagW = postH * 0.44 * flipFlag;
    const flagH = postH * 0.27;
    ctx.fillStyle = postColor;
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.quadraticCurveTo(
      top.x + flagW * 0.5,
      top.y + flagH * 0.22 + flutter,
      top.x + flagW,
      top.y + flagH * 0.48 - flutter
    );
    ctx.lineTo(top.x, top.y + flagH);
    ctx.closePath();
    ctx.fill();
  };

  drawPost(lBase, lTop, 1);
  drawPost(rBase, rTop, -1);

  ctx.restore();
}

function drawPerspectiveCone(
  ctx: CanvasRenderingContext2D,
  cone: DroneCone,
  loc: LocalPt,
  project: (xLat: number, z: number, elev?: number) => Vec2,
  focal: number
): void {
  const base = project(loc.x, loc.z, 0);
  const top = project(loc.x, loc.z, 0.88);
  const h = Math.max(6, base.y - top.y);
  const w = Math.max(4, (cone.radius * focal) / loc.z);

  ctx.save();
  ctx.fillStyle = 'rgba(8, 16, 10, 0.34)';
  ctx.beginPath();
  ctx.ellipse(base.x + 2, base.y + 1, w * 0.95, w * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();

  const cGrad = ctx.createLinearGradient(base.x - w * 0.7, 0, base.x + w * 0.7, 0);
  cGrad.addColorStop(0, cone.hit ? '#5C1111' : '#9A3412');
  cGrad.addColorStop(0.45, cone.hit ? '#991B1B' : '#EA580C');
  cGrad.addColorStop(1, cone.hit ? '#450A0A' : '#7C2D12');
  ctx.fillStyle = cGrad;
  ctx.beginPath();
  ctx.moveTo(base.x - w * 0.7, base.y);
  ctx.lineTo(top.x - w * 0.16, top.y);
  ctx.lineTo(top.x + w * 0.16, top.y);
  ctx.lineTo(base.x + w * 0.7, base.y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#F5F5F7';
  ctx.beginPath();
  ctx.moveTo(base.x - w * 0.43, base.y - h * 0.36);
  ctx.lineTo(base.x - w * 0.28, base.y - h * 0.62);
  ctx.lineTo(base.x + w * 0.28, base.y - h * 0.62);
  ctx.lineTo(base.x + w * 0.43, base.y - h * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPerspectiveFinish(
  ctx: CanvasRenderingContext2D,
  endPt: Vec2,
  endAngle: number,
  halfW: number,
  toLocal: (wx: number, wy: number) => LocalPt,
  project: (xLat: number, z: number, elev?: number) => Vec2,
  nearZ: number
): void {
  const perpX = -Math.sin(endAngle);
  const perpY = Math.cos(endAngle);
  const lLoc = toLocal(endPt.x + perpX * halfW, endPt.y + perpY * halfW);
  const rLoc = toLocal(endPt.x - perpX * halfW, endPt.y - perpY * halfW);
  if (lLoc.z < nearZ || rLoc.z < nearZ) return;

  const lBase = project(lLoc.x, lLoc.z, 0);
  const lTop = project(lLoc.x, lLoc.z, 3.2);
  const rBase = project(rLoc.x, rLoc.z, 0);
  const rTop = project(rLoc.x, rLoc.z, 3.2);

  ctx.save();
  const bannerDrop = (lBase.y - lTop.y) * 0.25;
  ctx.fillStyle = '#131313';
  ctx.beginPath();
  ctx.moveTo(lTop.x, lTop.y);
  ctx.lineTo(rTop.x, rTop.y);
  ctx.lineTo(rTop.x, rTop.y + bannerDrop);
  ctx.lineTo(lTop.x, lTop.y + bannerDrop);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(245, 198, 114, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.strokeStyle = '#F5F5F7';
  ctx.lineWidth = Math.max(3, (lBase.y - lTop.y) * 0.06);
  ctx.beginPath();
  ctx.moveTo(lBase.x, lBase.y);
  ctx.lineTo(lTop.x, lTop.y);
  ctx.moveTo(rBase.x, rBase.y);
  ctx.lineTo(rTop.x, rTop.y);
  ctx.stroke();

  const midX = (lTop.x + rTop.x) * 0.5;
  const midY = (lTop.y + rTop.y) * 0.5 + bannerDrop * 0.68;
  const fontSize = Math.max(9, Math.round(bannerDrop * 0.6));
  ctx.fillStyle = '#FBBF24';
  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('FINIS', midX, midY);
  ctx.restore();
}

function drawFirstPersonHorse(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  steerInput: number,
  hitFlash: number,
  bob: number,
  swayX: number,
  neckPitch: number,
  headNod: number,
  isGallop: boolean,
  time: number
): void {
  const scale = Math.min(1.18, Math.max(0.74, Math.min(width, height) / 600));
  const headShiftX = steerInput * 44 * scale;
  const headAngle = steerInput * 0.24;
  const neckDropY = neckPitch * 54 + headNod * 28;

  const baseX = width * 0.5 + swayX * 1.4;
  const baseY = height + 14 + bob * 1.25 + neckDropY * 0.45;

  const coatDark = hitFlash > 0.2 ? '#9E3220' : '#32170A';
  const coatMid = hitFlash > 0.2 ? '#C95438' : '#5F2B13';
  const coatRich = hitFlash > 0.2 ? '#E27456' : '#7E3C1C';
  const coatSheen = hitFlash > 0.2 ? '#F6A586' : '#B46939';
  const maneColor = '#180E0A';

  ctx.save();
  ctx.translate(baseX, baseY);
  ctx.scale(scale, scale);

  // Subtle pommel & cream saddle pad rim at bottom
  ctx.fillStyle = '#F5F5F7';
  ctx.beginPath();
  ctx.ellipse(0, -10, 128, 36, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Horse shoulders / withers with rich coat gradient
  const sGrad = ctx.createRadialGradient(0, -34, 16, 0, -18, 125);
  sGrad.addColorStop(0, coatRich);
  sGrad.addColorStop(0.65, coatMid);
  sGrad.addColorStop(1, coatDark);
  ctx.fillStyle = sGrad;
  ctx.beginPath();
  ctx.ellipse(0, -18, 122, 42, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Muscular rising Neck
  ctx.save();
  ctx.translate(headShiftX * 0.35, -35);

  const nGrad = ctx.createLinearGradient(-56, -60, 56, -20);
  nGrad.addColorStop(0, coatDark);
  nGrad.addColorStop(0.45, coatRich);
  nGrad.addColorStop(0.68, coatSheen);
  nGrad.addColorStop(1, coatDark);
  ctx.fillStyle = nGrad;
  ctx.beginPath();
  ctx.moveTo(-66, 30);
  ctx.quadraticCurveTo(-50, -68, -28 + headShiftX * 0.55, -124);
  ctx.lineTo(28 + headShiftX * 0.55, -124);
  ctx.quadraticCurveTo(50, -68, 66, 30);
  ctx.closePath();
  ctx.fill();

  // Flowing multi-layered mane strands down crest
  const maneFreq = isGallop ? 16 : 9;
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const mx =
      headShiftX * 0.5 * (1 - t) +
      Math.sin(time * maneFreq + i * 0.85) * (isGallop ? 6 : 3.2);
    const my = -114 + t * 94;
    ctx.fillStyle = i % 2 === 0 ? maneColor : '#2B1912';
    ctx.beginPath();
    ctx.ellipse(mx + (i % 2 === 0 ? -6 : 6), my, 13, 7.5, steerInput * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head & sculpted alert ears turning with rein pull
  ctx.translate(headShiftX * 0.65, -124);
  ctx.rotate(headAngle);

  const pollGrad = ctx.createRadialGradient(-4, -8, 4, 0, 0, 32);
  pollGrad.addColorStop(0, coatSheen);
  pollGrad.addColorStop(0.55, coatRich);
  pollGrad.addColorStop(1, coatDark);
  ctx.fillStyle = pollGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  const earTwitchL = Math.sin(time * 3.1) * 0.04;
  const earTwitchR = Math.cos(time * 2.7) * 0.04;

  const drawEar = (side: number, twitch: number) => {
    ctx.save();
    ctx.translate(side * 19, -15);
    ctx.rotate(side * 0.22 + twitch);
    ctx.fillStyle = coatRich;
    ctx.beginPath();
    ctx.moveTo(-8.5, 8);
    ctx.quadraticCurveTo(-2.5, -26, 2, -33);
    ctx.quadraticCurveTo(8.5, -14, 9.5, 8);
    ctx.closePath();
    ctx.fill();

    // Inner velvety dark ear shadow
    ctx.fillStyle = '#2B160D';
    ctx.beginPath();
    ctx.ellipse(0, -9, 3.6, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawEar(-1, earTwitchL);
  drawEar(1, earTwitchR);

  // White forehead blaze
  ctx.fillStyle = '#F5EEE1';
  ctx.beginPath();
  ctx.moveTo(-5.5, -14);
  ctx.lineTo(5.5, -14);
  ctx.lineTo(3.2, 12);
  ctx.lineTo(-3.2, 12);
  ctx.closePath();
  ctx.fill();

  // Flowing forelock tuft between ears
  ctx.fillStyle = maneColor;
  ctx.beginPath();
  ctx.moveTo(-9, -18);
  ctx.quadraticCurveTo(0, -32, 9, -18);
  ctx.quadraticCurveTo(2, -4, -2, -2);
  ctx.closePath();
  ctx.fill();

  // Stitched leather bridle browband & brass buckles
  ctx.strokeStyle = '#20110A';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(-27, -6);
  ctx.quadraticCurveTo(0, 4.5, 27, -6);
  ctx.stroke();

  // Fine gold/brass browband piping
  ctx.strokeStyle = 'rgba(217, 155, 38, 0.72)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-24, -5);
  ctx.quadraticCurveTo(0, 4.5, 24, -5);
  ctx.stroke();

  // Silver/steel bit rings
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.arc(-27, 8, 4.2, 0, Math.PI * 2);
  ctx.arc(27, 8, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(-27, 8, 2, 0, Math.PI * 2);
  ctx.arc(27, 8, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Catenary leather reins + gloved hands gripping at frame bottom
  const cosH = Math.cos(headAngle);
  const sinH = Math.sin(headAngle);
  const bitAnchorCenterX = headShiftX;
  const bitAnchorCenterY = -159;

  const worldLeftBitX = bitAnchorCenterX + (-27 * cosH - 8 * sinH);
  const worldLeftBitY = bitAnchorCenterY + (-27 * sinH + 8 * cosH);
  const worldRightBitX = bitAnchorCenterX + (27 * cosH - 8 * sinH);
  const worldRightBitY = bitAnchorCenterY + (27 * sinH + 8 * cosH);

  const leftPullOffset = Math.max(0, -steerInput) * 18;
  const rightPullOffset = Math.max(0, steerInput) * 18;

  // Left Rein
  ctx.strokeStyle = steerInput < -0.15 ? '#D4AF5A' : '#26140A';
  ctx.lineWidth = steerInput < -0.15 ? 5 : 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-104, 10 + leftPullOffset);
  ctx.quadraticCurveTo(-76, -56 + leftPullOffset * 0.4, worldLeftBitX, worldLeftBitY);
  ctx.stroke();

  // Right Rein
  ctx.strokeStyle = steerInput > 0.15 ? '#D4AF5A' : '#26140A';
  ctx.lineWidth = steerInput > 0.15 ? 5 : 4;
  ctx.beginPath();
  ctx.moveTo(104, 10 + rightPullOffset);
  ctx.quadraticCurveTo(76, -56 + rightPullOffset * 0.4, worldRightBitX, worldRightBitY);
  ctx.stroke();

  // Gloved equestrian hands subtly anchoring the bottom edges of reins
  const drawGlove = (gx: number, gy: number, side: number) => {
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(side * -0.25);
    ctx.fillStyle = '#18110E';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // Forest green cuff of show jacket
    ctx.fillStyle = '#1C1C1C';
    ctx.fillRect(-10, 6, 20, 22);
    ctx.restore();
  };
  drawGlove(-104, 6 + leftPullOffset, -1);
  drawGlove(104, 6 + rightPullOffset, 1);

  ctx.restore();
}

function drawRiderFloatingCues(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cues: DroneRenderState['floatingCues']
): void {
  if (cues.length === 0) return;
  ctx.save();
  ctx.textAlign = 'center';
  const latest = cues[cues.length - 1];
  const t = 1 - latest.life / latest.maxLife;
  const alpha = latest.life < 0.35 ? latest.life / 0.35 : 1;
  const sy = height * 0.34 - t * 22;

  ctx.globalAlpha = Math.max(0, alpha);
  ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = 'rgba(7, 14, 10, 0.84)';
  ctx.fillText(latest.text, width * 0.5 + 1, sy + 1.5);
  ctx.fillStyle =
    latest.tone === 'good'
      ? '#6EE7B7'
      : latest.tone === 'warn'
        ? '#FCA5A5'
        : '#E6C97A';
  ctx.fillText(latest.text, width * 0.5, sy);

  if (latest.subtext) {
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(7, 14, 10, 0.8)';
    ctx.fillText(latest.subtext, width * 0.5 + 1, sy + 18.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(latest.subtext, width * 0.5, sy + 17);
  }
  ctx.restore();
}
