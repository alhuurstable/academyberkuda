import { soundEngine } from './audio';
import { buildDroneTrack, DRONE_LEVELS, type SampledTrack } from './droneLevels';
import { renderDroneScene } from './droneRenderer';
import { GAIT_SPECS } from './gaitKinematics';
import {
  computeGaitPercentages,
  GAIT_INFO,
  GAIT_ORDER,
  getGaitProgressPct,
  getTotalSpeedPct,
  speedToGait,
} from './levels';
import { renderRiderScene } from './riderRenderer';
import type {
  DroneHudSnapshot,
  DroneLevelConfig,
  DroneVirtualInputs,
  FloatingCue,
  Gait,
  GamePhase,
  Particle,
  RunSummary,
} from './types';

interface DroneEngineCallbacks {
  onHudUpdate: (hud: DroneHudSnapshot) => void;
  onRunEnd: (summary: RunSummary) => void;
  onPauseToggle: () => void;
}

const PARTICLE_POOL_SIZE = 64;

export class DroneEquestrianEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: DroneEngineCallbacks;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private simTime = 0;
  private hudSyncTimer = 0;

  private phase: GamePhase = 'PLAYING';
  private viewMode: 'DRONE' | 'RIDER' = 'DRONE';
  private level: DroneLevelConfig = DRONE_LEVELS[0];
  private track: SampledTrack = buildDroneTrack(DRONE_LEVELS[0]);

  // Horse physics state
  private horseX = 0;
  private horseY = 0;
  private heading = -Math.PI / 2; // pointing upward (-Y)
  private angularVel = 0; // rad/s with smooth damping
  private speedMs = 7.2;
  private targetSpeedMs = 7.2;
  private lastGait: Gait = 'TROT';
  private steerInput = 0; // -1..1 smoothed
  private tiltSteer = 0; // -1..1 from phone accelerometer/gyro
  private stridePhase = 0;
  private lastHoofStep = 0;
  private offTrackTimer = 0;
  private hitFlash = 0;
  private hitstopTimer = 0;
  private cameraShake = 0;

  // Smooth gimbal camera state
  private camX = 0;
  private camY = 0;
  private camHeading = -Math.PI / 2;

  // Gait distribution tracking (seconds)
  private gaitTimes: Record<Gait, number> = {
    WALK: 0,
    TROT: 0,
    CANTER: 0,
    GALLOP: 0,
  };

  // Gameplay score
  private score = 0;
  private harmony = 100;
  private combo = 0;
  private maxCombo = 0;
  private faults = 0;
  private gatesCleared = 0;

  private hoofPrints: { x: number; y: number; heading: number; alpha: number }[] = [];
  private particles: Particle[] = [];
  private floatingCues: FloatingCue[] = [];
  private cueSeq = 1;

  // Inputs
  private heldKeys = new Set<string>();
  private virtual: DroneVirtualInputs = {
    pullLeft: false,
    pullRight: false,
    accelerate: false,
    brake: false,
  };

  private dpr = 1;
  private viewW = 1280;
  private viewH = 720;
  private resizeObserver: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement, callbacks: DroneEngineCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D canvas context');
    this.ctx = ctx;
    this.callbacks = callbacks;

    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 3,
        life: 0,
        maxLife: 1,
        color: '#8D6E63',
        kind: 'DUST',
      });
    }

    this.resize();
    this.bindEvents();
    this.startLoop();
  }

  public setPhase(phase: GamePhase): void {
    this.phase = phase;
    if (phase !== 'PLAYING') {
      this.heldKeys.clear();
      this.resetVirtualInputs();
    }
  }

  public setViewMode(viewMode: 'DRONE' | 'RIDER'): void {
    this.viewMode = viewMode;
  }

  public setVirtualInput(key: keyof DroneVirtualInputs, pressed: boolean): void {
    const wasPressed = this.virtual[key];
    this.virtual[key] = pressed;
    soundEngine.unlock();
    if (pressed && !wasPressed && this.phase === 'PLAYING') {
      if (key === 'accelerate') this.stepGait(1);
      else if (key === 'brake') this.stepGait(-1);
    }
  }

  public stepGait(delta: 1 | -1): void {
    soundEngine.unlock();
    if (this.phase !== 'PLAYING') return;
    const currentGait = speedToGait(this.targetSpeedMs);
    const idx = GAIT_ORDER.indexOf(currentGait);
    const nextIdx = Math.max(0, Math.min(GAIT_ORDER.length - 1, idx + delta));
    const nextGait = GAIT_ORDER[nextIdx];
    this.targetSpeedMs = GAIT_INFO[nextGait].idealSpeed;
    if (nextIdx !== idx) {
      soundEngine.playCueTick();
      this.pushCue(
        `${GAIT_INFO[nextGait].shortLabel} (${delta > 0 ? 'Naik' : 'Turun'})`,
        GAIT_INFO[nextGait].kmhRange,
        'info'
      );
      this.emitHud();
    }
  }

  public setTargetGait(gait: Gait): void {
    soundEngine.unlock();
    if (this.phase !== 'PLAYING') return;
    const prev = speedToGait(this.targetSpeedMs);
    this.targetSpeedMs = GAIT_INFO[gait].idealSpeed;
    if (prev !== gait) {
      soundEngine.playCueTick();
      this.pushCue(`Target: ${GAIT_INFO[gait].shortLabel}`, GAIT_INFO[gait].kmhRange, 'info');
      this.emitHud();
    }
  }

  public setTiltSteer(normalized: number): void {
    this.tiltSteer = Math.max(-1, Math.min(1, normalized));
  }

  public startRun(levelId: DroneLevelConfig['id']): void {
    soundEngine.unlock();
    const found = DRONE_LEVELS.find((l) => l.id === levelId) ?? DRONE_LEVELS[0];
    this.level = found;
    this.track = buildDroneTrack(found);
    this.phase = 'PLAYING';

    this.horseX = 0;
    this.horseY = 0;
    this.heading = -Math.PI / 2;
    this.angularVel = 0;
    this.camX = 0;
    this.camY = -2;
    this.camHeading = -Math.PI / 2;
    this.speedMs = found.defaultSpeedMs;
    this.targetSpeedMs = found.defaultSpeedMs;
    this.lastGait = speedToGait(found.defaultSpeedMs);
    this.gaitTimes = { WALK: 0, TROT: 0, CANTER: 0, GALLOP: 0 };
    this.steerInput = 0;
    this.stridePhase = 0;
    this.lastHoofStep = 0;
    this.offTrackTimer = 0;
    this.hitFlash = 0;
    this.hitstopTimer = 0;
    this.cameraShake = 0;

    this.score = 0;
    this.harmony = 100;
    this.combo = 0;
    this.maxCombo = 0;
    this.faults = 0;
    this.gatesCleared = 0;

    this.hoofPrints = [];
    this.floatingCues = [];
    for (const p of this.particles) p.active = false;

    this.pushCue('Tarik Kiri / Kanan!', found.subtitle, 'info');
    this.emitHud();
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    if (typeof ResizeObserver !== 'undefined') {
      const target = this.canvas.parentElement ?? this.canvas;
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(target);
    }
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
  }

  private handleResize = (): void => {
    this.resize();
  };

  private resize(): void {
    const parent = this.canvas.parentElement;
    const rawW = parent ? parent.clientWidth : 0;
    const rawH = parent ? parent.clientHeight : 0;
    const w = rawW > 0 ? rawW : window.innerWidth;
    const h = rawH > 0 ? rawH : window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = w;
    this.viewH = h;
    this.canvas.width = Math.floor(w * this.dpr);
    this.canvas.height = Math.floor(h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private handleBlur = (): void => {
    this.heldKeys.clear();
    this.resetVirtualInputs();
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.heldKeys.clear();
      this.resetVirtualInputs();
    }
  };

  private resetVirtualInputs(): void {
    this.virtual.pullLeft = false;
    this.virtual.pullRight = false;
    this.virtual.accelerate = false;
    this.virtual.brake = false;
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.code === 'Escape' && (this.phase === 'PLAYING' || this.phase === 'PAUSED')) {
      e.preventDefault();
      this.callbacks.onPauseToggle();
      return;
    }
    if (this.phase !== 'PLAYING') return;

    if (
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight' ||
      e.code === 'Space'
    ) {
      e.preventDefault();
    }
    soundEngine.unlock();
    if (!e.repeat) {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.stepGait(1);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.stepGait(-1);
      }
    }
    this.heldKeys.add(e.code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.heldKeys.delete(e.code);
  };

  private startLoop(): void {
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private update(dt: number): void {
    this.simTime += dt;

    if (this.phase === 'TITLE') {
      // Gentle top-down slalom demo along track for Title Screen
      const demoLoopDist = (this.simTime * 5.8) % Math.max(1, this.track.totalLength - 18);
      let idx = 0;
      for (let i = 0; i < this.track.cumLengths.length; i++) {
        if (this.track.cumLengths[i] >= demoLoopDist) {
          idx = i;
          break;
        }
      }
      const pt = this.track.points[idx];
      const nextPt = this.track.points[Math.min(this.track.points.length - 1, idx + 3)];
      const targetHeading = Math.atan2(nextPt.y - pt.y, nextPt.x - pt.x);
      let diff = targetHeading - this.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.steerInput = Math.max(-1, Math.min(1, diff * 1.4));
      this.heading = targetHeading;
      this.camHeading += Math.atan2(Math.sin(targetHeading - this.camHeading), Math.cos(targetHeading - this.camHeading)) * Math.min(1, 3.5 * dt);
      this.horseX = pt.x;
      this.horseY = pt.y;
      this.camX += (this.horseX - this.camX) * Math.min(1, 4 * dt);
      this.camY += (this.horseY - this.camY) * Math.min(1, 4 * dt);
      this.stridePhase += 7.5 * dt;
      return;
    }

    if (this.phase !== 'PLAYING') return;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.cameraShake = Math.max(0, this.cameraShake - 28 * dt);
      return;
    }

    // 1. Combine Keyboard, Virtual Rein Buttons, and Phone Tilt
    const leftKey =
      this.heldKeys.has('ArrowLeft') ||
      this.heldKeys.has('KeyA') ||
      this.virtual.pullLeft;
    const rightKey =
      this.heldKeys.has('ArrowRight') ||
      this.heldKeys.has('KeyD') ||
      this.virtual.pullRight;

    let rawSteer = this.tiltSteer;
    if (leftKey && !rightKey) rawSteer = -1;
    else if (rightKey && !leftKey) rawSteer = 1;
    else if (leftKey && rightKey) rawSteer = 0;

    // Gentle continuous ramp when holding key/button after the initial gait step
    const steerBlend = rawSteer === 0 ? 6.2 : 4.2;
    this.steerInput += (rawSteer - this.steerInput) * Math.min(1, steerBlend * dt);

    // Optional fine continuous pace adjust while holding Up/Down
    const accel =
      this.heldKeys.has('ArrowUp') ||
      this.heldKeys.has('KeyW') ||
      this.virtual.accelerate;
    const brake =
      this.heldKeys.has('ArrowDown') ||
      this.heldKeys.has('KeyS') ||
      this.virtual.brake;

    const minSpeed = GAIT_INFO.WALK.minSpeed;
    const maxSpeed = GAIT_INFO.GALLOP.maxSpeed;
    if (accel) {
      this.targetSpeedMs = Math.min(maxSpeed, this.targetSpeedMs + 2.4 * dt);
    } else if (brake) {
      this.targetSpeedMs = Math.max(minSpeed, this.targetSpeedMs - 3.0 * dt);
    }

    // Smooth equine inertia toward targetSpeedMs
    const speedLerp = this.targetSpeedMs > this.speedMs ? 2.8 : 3.6;
    this.speedMs += (this.targetSpeedMs - this.speedMs) * Math.min(1, speedLerp * dt);

    // Track gait transitions & time distribution
    const currentGait = speedToGait(this.speedMs);
    this.gaitTimes[currentGait] += dt;
    if (currentGait !== this.lastGait) {
      this.lastGait = currentGait;
      this.emitHud();
    }

    // 2. Track distance check (onTrack vs rough grass)
    const nearest = this.findNearestTrackPoint();
    const onTrack = nearest.dist <= this.level.trackHalfWidth;

    const effectiveSpeed = onTrack ? this.speedMs : Math.max(3.6, this.speedMs * 0.72);

    // Silky-smooth angular-velocity steering with speed-sensitive arc radius
    const speedNorm = Math.max(
      0,
      Math.min(1, (this.speedMs - minSpeed) / (maxSpeed - minSpeed))
    );
    const maxTurnRate = 0.96 - speedNorm * 0.22; // slightly wider graceful arc at Gallop
    const curvedSteer =
      Math.sign(this.steerInput) * Math.pow(Math.abs(this.steerInput), 1.35);
    let targetAngVel = curvedSteer * maxTurnRate;

    // Soft course-alignment spring near outer turn angle (prevents hard snap!)
    const trackAngle = this.getTrackAngleAt(nearest.index);
    let angleDiff = this.heading - trackAngle;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

    const softLimit = 1.25;
    if (Math.abs(angleDiff) > softLimit) {
      const overshoot = Math.abs(angleDiff) - softLimit;
      const pullBack = -Math.sign(angleDiff) * Math.min(1.2, overshoot * 2.2);
      targetAngVel += pullBack;
    }

    const angDamp = rawSteer === 0 ? 6.0 : 4.8;
    this.angularVel += (targetAngVel - this.angularVel) * Math.min(1, angDamp * dt);
    this.heading += this.angularVel * dt;

    // Move horse
    this.horseX += Math.cos(this.heading) * effectiveSpeed * dt;
    this.horseY += Math.sin(this.heading) * effectiveSpeed * dt;

    // Soft outer pasture boundary so horse cannot wander infinitely off-screen
    const maxLateral = this.level.trackHalfWidth + 6.5;
    if (nearest.dist > maxLateral) {
      const pt = this.track.points[nearest.index];
      const dx = this.horseX - pt.x;
      const dy = this.horseY - pt.y;
      const scale = maxLateral / Math.max(0.001, nearest.dist);
      this.horseX = pt.x + dx * scale;
      this.horseY = pt.y + dy * scale;
    }

    // Smooth gimbal camera follow with gentle forward lookahead
    const lookAhead = this.viewMode === 'DRONE' ? Math.min(4.0, effectiveSpeed * 0.34) : 0;
    const goalCamX = this.horseX + Math.cos(this.heading) * lookAhead;
    const goalCamY = this.horseY + Math.sin(this.heading) * lookAhead;
    this.camX += (goalCamX - this.camX) * Math.min(1, 5.4 * dt);
    this.camY += (goalCamY - this.camY) * Math.min(1, 5.4 * dt);

    let camHeadDiff = this.heading - this.camHeading;
    while (camHeadDiff > Math.PI) camHeadDiff -= Math.PI * 2;
    while (camHeadDiff < -Math.PI) camHeadDiff += Math.PI * 2;
    this.camHeading += camHeadDiff * Math.min(1, 6.2 * dt);

    // 3. Harmony & off-track feedback
    if (onTrack) {
      this.offTrackTimer = 0;
      this.harmony = Math.min(100, this.harmony + 5.5 * dt);
      this.score += (12 + this.combo * 1.5) * dt;
    } else {
      this.offTrackTimer += dt;
      this.harmony = Math.max(10, this.harmony - 11 * dt);
      if (this.offTrackTimer > 1.1) {
        this.offTrackTimer = 0;
        this.pushCue('Kembali ke Jalur!', 'Tarik kekang ke lintasan', 'warn');
      }
    }

    // 4. Stride, hoofprints, and beat-accurate audio (4 / 2 / 3 / 4 beats)
    const gait = speedToGait(effectiveSpeed);
    const prevCycle = (this.stridePhase / (Math.PI * 2)) % 1;
    const strideFreq =
      gait === 'WALK'
        ? 4.4 + effectiveSpeed * 0.25
        : gait === 'TROT'
          ? 6.0 + effectiveSpeed * 0.26
          : gait === 'CANTER'
            ? 6.1 + effectiveSpeed * 0.22
            : 7.4 + effectiveSpeed * 0.22;
    this.stridePhase += strideFreq * dt;
    const currCycle = (this.stridePhase / (Math.PI * 2)) % 1;

    const beats = GAIT_SPECS[gait].beatMoments;
    for (let i = 0; i < beats.length; i++) {
      const bp = beats[i].phase;
      const crossed =
        currCycle >= prevCycle
          ? prevCycle < bp && currCycle >= bp
          : bp > prevCycle || bp <= currCycle;
      if (crossed) {
        this.lastHoofStep++;
        soundEngine.playHoofbeat(gait, beats[i].accent);

        const sideOffset = this.lastHoofStep % 2 === 0 ? -0.32 : 0.32;
        const px = this.horseX - Math.sin(this.heading) * sideOffset;
        const py = this.horseY + Math.cos(this.heading) * sideOffset;
        this.hoofPrints.push({ x: px, y: py, heading: this.heading, alpha: 1 });
        if (this.hoofPrints.length > 32) this.hoofPrints.shift();

        if (Math.abs(this.steerInput) > 0.45 || !onTrack) {
          this.spawnDust(px, py, onTrack ? '#9E825E' : '#3A6B46');
        }
        break;
      }
    }

    for (const hp of this.hoofPrints) {
      hp.alpha = Math.max(0, hp.alpha - 0.32 * dt);
    }

    // 5. Gate & Cone evaluation
    this.checkGates();
    this.checkCones();

    // 6. Decay visual effects
    this.hitFlash = Math.max(0, this.hitFlash - 3.2 * dt);
    this.cameraShake = Math.max(0, this.cameraShake - 26 * dt);
    this.updateParticles(dt);
    this.updateFloatingCues(dt);

    // 7. End conditions
    if (this.faults >= this.level.maxFaults) {
      this.finishRun(false);
      return;
    }

    const endPt = this.track.points[this.track.points.length - 1];
    const distToFinish = Math.hypot(this.horseX - endPt.x, this.horseY - endPt.y);
    if (
      distToFinish <= this.level.trackHalfWidth + 1.2 ||
      this.horseY <= endPt.y - 1.5
    ) {
      this.finishRun(true);
      return;
    }

    // 8. Throttled HUD sync
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.065) {
      this.hudSyncTimer = 0;
      this.emitHud(nearest.index, onTrack);
    }
  }

  private checkGates(): void {
    const nextGate = this.track.gates.find((g) => g.state === 'UPCOMING');
    if (!nextGate) return;

    const dx = this.horseX - nextGate.x;
    const dy = this.horseY - nextGate.y;
    const dirX = Math.cos(nextGate.angle);
    const dirY = Math.sin(nextGate.angle);
    const perpX = -dirY;
    const perpY = dirX;

    const along = dx * dirX + dy * dirY;
    const lateral = Math.abs(dx * perpX + dy * perpY);

    // Passed plane of the gate
    if (along >= -0.35 && along <= 3.5) {
      if (lateral <= nextGate.width * 0.56) {
        nextGate.state = 'CLEARED';
        this.gatesCleared++;
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);

        const centered = lateral <= nextGate.width * 0.28;
        const pts = (centered ? 150 : 105) + this.combo * 15;
        this.score += pts;
        this.harmony = Math.min(100, this.harmony + (centered ? 8 : 4));
        soundEngine.playPerfect();
        this.spawnGateSparks(nextGate.x, nextGate.y);
        this.pushCue(
          centered ? `Gerbang ${nextGate.id} Sempurna!` : `Gerbang ${nextGate.id}`,
          `+${pts} · Kombo ${this.combo}x`,
          'good'
        );
        this.emitHud();
      } else if (along > 1.8) {
        nextGate.state = 'MISSED';
        this.faults++;
        this.combo = 0;
        this.harmony = Math.max(0, this.harmony - 20);
        this.hitFlash = 0.8;
        this.cameraShake = 6;
        soundEngine.playRailHit();
        this.pushCue(`Gerbang ${nextGate.id} Terlewat`, 'Arahkan kekang lebih awal', 'warn');
        this.emitHud();
      }
    }
  }

  private checkCones(): void {
    for (const cone of this.track.cones) {
      if (cone.hit) continue;
      const dist = Math.hypot(this.horseX - cone.x, this.horseY - cone.y);
      if (dist <= cone.radius + 0.72) {
        cone.hit = true;
        this.faults++;
        this.combo = 0;
        this.harmony = Math.max(0, this.harmony - 20);
        this.speedMs = Math.max(4.5, this.speedMs * 0.72);
        this.targetSpeedMs = this.speedMs;
        this.hitFlash = 1;
        this.hitstopTimer = 0.05;
        this.cameraShake = 8;
        soundEngine.playRailHit();
        this.spawnDust(cone.x, cone.y, '#EA580C');
        this.pushCue('Menyenggol Kerucut!', 'Jaga jarak di tikungan', 'warn');
        this.emitHud();
      }
    }
  }

  private finishRun(victory: boolean): void {
    this.phase = victory ? 'VICTORY' : 'GAME_OVER';
    this.heldKeys.clear();
    this.resetVirtualInputs();

    if (victory) soundEngine.playVictory();
    else soundEngine.playGameOver();

    const totalGates = this.track.gates.length;
    let stars = 0;
    if (victory) {
      if (this.faults === 0 && this.harmony >= 78) stars = 3;
      else if (this.faults <= 1) stars = 2;
      else stars = 1;
    }

    const finalScore = Math.round(
      this.score + (victory ? this.harmony * 5 + (this.level.maxFaults - this.faults) * 140 : 0)
    );

    const gaitBreakdown = computeGaitPercentages(this.gaitTimes);
    this.emitHud();
    this.callbacks.onRunEnd({
      mode: this.viewMode,
      levelId: this.level.id,
      levelTitle: this.level.title,
      score: finalScore,
      stars,
      harmony: Math.round(this.harmony),
      maxCombo: this.maxCombo,
      perfectJumps: this.gatesCleared,
      obstaclesCleared: this.gatesCleared,
      totalObstacles: totalGates,
      faults: this.faults,
      maxFaults: this.level.maxFaults,
      victory,
      isNewBest: false,
      gaitBreakdown,
    });
  }

  private findNearestTrackPoint(): { index: number; dist: number } {
    let bestIdx = 0;
    let bestDistSq = Infinity;
    for (let i = 0; i < this.track.points.length; i++) {
      const p = this.track.points[i];
      const dx = this.horseX - p.x;
      const dy = this.horseY - p.y;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = i;
      }
    }
    return { index: bestIdx, dist: Math.sqrt(bestDistSq) };
  }

  private getTrackAngleAt(idx: number): number {
    const a = this.track.points[Math.max(0, idx - 1)];
    const b = this.track.points[Math.min(this.track.points.length - 1, idx + 2)];
    return Math.atan2(b.y - a.y, b.x - a.x);
  }

  private pushCue(
    text: string,
    subtext: string | undefined,
    tone: FloatingCue['tone']
  ): void {
    this.floatingCues.push({
      id: this.cueSeq++,
      text,
      subtext,
      tone,
      x: this.horseX,
      y: this.horseY,
      life: 1.25,
      maxLife: 1.25,
    });
    if (this.floatingCues.length > 4) this.floatingCues.shift();
  }

  private spawnDust(x: number, y: number, color: string): void {
    for (let i = 0; i < 4; i++) {
      const slot = this.particles.find((p) => !p.active);
      if (!slot) return;
      slot.active = true;
      slot.x = x + (Math.random() - 0.5) * 0.4;
      slot.y = y + (Math.random() - 0.5) * 0.4;
      slot.vx = (Math.random() - 0.5) * 2.2;
      slot.vy = (Math.random() - 0.5) * 2.2;
      slot.size = 2.5 + Math.random() * 2;
      slot.maxLife = 0.35;
      slot.life = 0.35;
      slot.color = color;
      slot.kind = 'DUST';
    }
  }

  private spawnGateSparks(x: number, y: number): void {
    for (let i = 0; i < 10; i++) {
      const slot = this.particles.find((p) => !p.active);
      if (!slot) return;
      const ang = (Math.PI * 2 * i) / 10;
      slot.active = true;
      slot.x = x;
      slot.y = y;
      slot.vx = Math.cos(ang) * 4.5;
      slot.vy = Math.sin(ang) * 4.5;
      slot.size = 3;
      slot.maxLife = 0.42;
      slot.life = 0.42;
      slot.color = '#FBBF24';
      slot.kind = 'SPARK';
    }
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  private updateFloatingCues(dt: number): void {
    for (let i = this.floatingCues.length - 1; i >= 0; i--) {
      const c = this.floatingCues[i];
      c.life -= dt;
      if (c.life <= 0) this.floatingCues.splice(i, 1);
    }
  }

  private emitHud(nearestIdx?: number, onTrack = true): void {
    const idx = nearestIdx ?? this.findNearestTrackPoint().index;
    const progressPct = Math.min(
      100,
      Math.round(
        (this.track.cumLengths[idx] / Math.max(1, this.track.totalLength)) * 100
      )
    );

    const nextGate = this.track.gates.find((g) => g.state === 'UPCOMING');
    let nextTurn: DroneHudSnapshot['nextTurn'] = 'STRAIGHT';
    let nextGateDist = 0;
    if (nextGate) {
      nextGateDist = Math.round(
        Math.hypot(nextGate.x - this.horseX, nextGate.y - this.horseY)
      );
      const angleToGate = Math.atan2(
        nextGate.y - this.horseY,
        nextGate.x - this.horseX
      );
      let diff = angleToGate - this.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      if (diff < -0.14) nextTurn = 'LEFT';
      else if (diff > 0.14) nextTurn = 'RIGHT';
      else nextTurn = nextGate.turnHint;
    }

    this.callbacks.onHudUpdate({
      gatesCleared: this.gatesCleared,
      totalGates: this.track.gates.length,
      progressPct,
      speedKmh: Math.round(this.speedMs * 3.6),
      speedPct: getTotalSpeedPct(this.speedMs),
      gaitLevelPct: getGaitProgressPct(this.speedMs),
      gait: speedToGait(this.speedMs),
      gaitBreakdown: computeGaitPercentages(this.gaitTimes),
      steerInput: this.steerInput,
      onTrack,
      nextTurn,
      nextGateDist,
      score: Math.round(this.score),
      harmony: Math.round(this.harmony),
      combo: this.combo,
      maxCombo: this.maxCombo,
      faults: this.faults,
      maxFaults: this.level.maxFaults,
    });
  }

  private render(): void {
    const shakeX =
      this.cameraShake > 0.1
        ? (Math.random() - 0.5) * this.cameraShake * 2
        : 0;
    const shakeY =
      this.cameraShake > 0.1
        ? (Math.random() - 0.5) * this.cameraShake * 2
        : 0;

    const renderData = {
      width: this.viewW,
      height: this.viewH,
      time: this.simTime,
      cameraX: this.viewMode === 'DRONE' ? this.camX : this.horseX,
      cameraY: this.viewMode === 'DRONE' ? this.camY : this.horseY,
      cameraShakeX: shakeX,
      cameraShakeY: shakeY,
      horseX: this.horseX,
      horseY: this.horseY,
      heading: this.viewMode === 'RIDER' ? this.camHeading : this.heading,
      steerInput: this.steerInput,
      speedMs: this.speedMs,
      gait: speedToGait(this.speedMs),
      stridePhase: this.stridePhase,
      hitFlash: this.hitFlash,
      trackHalfWidth: this.level.trackHalfWidth,
      track: this.track,
      hoofPrints: this.hoofPrints,
      particles: this.particles,
      floatingCues: this.floatingCues,
    };

    if (this.viewMode === 'RIDER') {
      renderRiderScene(this.ctx, renderData);
    } else {
      renderDroneScene(this.ctx, renderData);
    }
  }
}
