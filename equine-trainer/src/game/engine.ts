import { soundEngine } from './audio';
import { GAIT_SPECS } from './gaitKinematics';
import {
  computeGaitPercentages,
  GAIT_INFO,
  GAIT_ORDER,
  getGaitProgressPct,
  getTotalSpeedPct,
  LEVELS,
  OBSTACLE_META,
  speedToGait,
} from './levels';
import { renderEquestrianScene } from './renderer';
import type {
  FloatingCue,
  Gait,
  GamePhase,
  HudSnapshot,
  LevelConfig,
  ObstacleInstance,
  Particle,
  Posture,
  RunSummary,
  VirtualInputs,
} from './types';

interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onRunEnd: (summary: RunSummary) => void;
  onPauseToggle: () => void;
}

const PARTICLE_POOL_SIZE = 72;

export class EquestrianEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private simTime = 0;
  private hudSyncTimer = 0;

  private phase: GamePhase = 'TITLE';
  private level: LevelConfig = LEVELS[0];

  // Simulation state
  private horseX = 0; // meters
  private horseY = 0; // px above ground
  private horseVy = 0; // px/s
  private speedMs = 5.6; // m/s
  private targetSpeedMs = 5.6;
  private gaitTimes: Record<Gait, number> = {
    WALK: 0,
    TROT: 0,
    CANTER: 0,
    GALLOP: 0,
  };
  private lean = 0; // -1..1
  private stridePhase = 0;
  private lastHoofStep = 0;
  private jumpElapsed = 0;
  private jumpDuration = 0.68;

  private squashX = 1;
  private squashY = 1;
  private hitFlash = 0;
  private hitstopTimer = 0;
  private cameraShake = 0;

  // Gameplay scoring
  private score = 0;
  private harmony = 100;
  private combo = 0;
  private maxCombo = 0;
  private faults = 0;
  private perfectJumps = 0;
  private obstaclesCleared = 0;
  private lastTargetGait: Gait = 'TROT';

  private obstacles: ObstacleInstance[] = [];
  private particles: Particle[] = [];
  private floatingCues: FloatingCue[] = [];
  private cueSeq = 1;

  // Input state
  private heldKeys = new Set<string>();
  private virtual: VirtualInputs = {
    accelerate: false,
    brake: false,
    leanBack: false,
    leanForward: false,
  };
  private jumpBufferTimer = 0;
  private coyoteTimer = 0;

  private dpr = 1;
  private viewW = 1280;
  private viewH = 720;
  private resizeObserver: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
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

  public setVirtualInput(key: keyof VirtualInputs, pressed: boolean): void {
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
      this.pushCue(
        `Transisi: ${GAIT_INFO[gait].shortLabel}`,
        GAIT_INFO[gait].kmhRange,
        'info'
      );
      this.emitHud();
    }
  }

  public triggerJump(): void {
    soundEngine.unlock();
    if (this.phase === 'PLAYING') {
      this.jumpBufferTimer = 0.14;
    }
  }

  public startRun(levelId: LevelConfig['id']): void {
    soundEngine.unlock();
    const found = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
    this.level = found;
    this.phase = 'PLAYING';

    this.horseX = 0;
    this.horseY = 0;
    this.horseVy = 0;
    this.speedMs = GAIT_INFO[found.initialGait].idealSpeed;
    this.targetSpeedMs = this.speedMs;
    this.gaitTimes = { WALK: 0, TROT: 0, CANTER: 0, GALLOP: 0 };
    this.lean = 0;
    this.stridePhase = 0;
    this.lastHoofStep = 0;
    this.jumpElapsed = 0;
    this.jumpDuration = 0.68;
    this.squashX = 1;
    this.squashY = 1;
    this.hitFlash = 0;
    this.hitstopTimer = 0;
    this.cameraShake = 0;

    this.score = 0;
    this.harmony = 100;
    this.combo = 0;
    this.maxCombo = 0;
    this.faults = 0;
    this.perfectJumps = 0;
    this.obstaclesCleared = 0;
    this.lastTargetGait = this.getTargetGaitAt(0);

    this.jumpBufferTimer = 0;
    this.coyoteTimer = 0;
    this.floatingCues = [];
    for (const p of this.particles) p.active = false;

    this.obstacles = found.obstacles.map((o, idx) => ({
      ...o,
      id: idx + 1,
      state: 'UPCOMING',
      hitFallProgress: 0,
      perfectBonus: false,
    }));

    this.pushCue('Latihan Dimulai!', found.segments[0]?.label, 'info');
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
    this.virtual.accelerate = false;
    this.virtual.brake = false;
    this.virtual.leanBack = false;
    this.virtual.leanForward = false;
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.code === 'Escape' && (this.phase === 'PLAYING' || this.phase === 'PAUSED')) {
      e.preventDefault();
      this.callbacks.onPauseToggle();
      return;
    }

    if (this.phase !== 'PLAYING') return;

    if (
      e.code === 'Space' ||
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    soundEngine.unlock();

    if (!e.repeat) {
      if (e.code === 'Space') {
        this.jumpBufferTimer = 0.14;
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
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
      // Gentle live meadow trot on title screen (crisp readable 2-beat diagonal trot)
      this.horseX += 6.4 * dt;
      this.stridePhase += 7.8 * dt;
      this.lean = Math.sin(this.simTime * 1.4) * 0.08;
      this.updateParticles(dt);
      return;
    }

    if (this.phase !== 'PLAYING') {
      return;
    }

    // Hitstop freeze for tactile collision weight
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.cameraShake = Math.max(0, this.cameraShake - 28 * dt);
      return;
    }

    // 1. Continuous held inputs
    const accel =
      this.heldKeys.has('ArrowUp') ||
      this.heldKeys.has('KeyW') ||
      this.virtual.accelerate;
    const brake =
      this.heldKeys.has('ArrowDown') ||
      this.heldKeys.has('KeyS') ||
      this.virtual.brake;
    const leanFwd =
      this.heldKeys.has('ArrowRight') ||
      this.heldKeys.has('KeyD') ||
      this.virtual.leanForward;
    const leanBack =
      this.heldKeys.has('ArrowLeft') ||
      this.heldKeys.has('KeyA') ||
      this.virtual.leanBack;

    const minSpeed = GAIT_INFO.WALK.minSpeed;
    const maxSpeed = GAIT_INFO.GALLOP.maxSpeed;

    if (accel) {
      this.targetSpeedMs = Math.min(maxSpeed, this.targetSpeedMs + 2.6 * dt);
    } else if (brake) {
      this.targetSpeedMs = Math.max(minSpeed, this.targetSpeedMs - 3.2 * dt);
    }

    // Smooth gradual acceleration/deceleration across gait stages
    const lerpRate = this.targetSpeedMs > this.speedMs ? 2.9 : 3.8;
    this.speedMs += (this.targetSpeedMs - this.speedMs) * Math.min(1, lerpRate * dt);

    // Rider lean physics
    if (leanFwd && !leanBack) {
      this.lean = Math.min(1, this.lean + 4.8 * dt);
    } else if (leanBack && !leanFwd) {
      this.lean = Math.max(-1, this.lean - 4.8 * dt);
    } else {
      // Gentle return toward balanced seat
      this.lean *= Math.max(0, 1 - 3.6 * dt);
      if (Math.abs(this.lean) < 0.02) this.lean = 0;
    }

    const currentGait = speedToGait(this.speedMs);
    this.gaitTimes[currentGait] += dt;
    const targetGait = this.getTargetGaitAt(this.horseX);

    if (targetGait !== this.lastTargetGait) {
      this.lastTargetGait = targetGait;
      const seg = this.level.segments.find(
        (s) => this.horseX >= s.start && this.horseX < s.end
      );
      if (seg) {
        this.pushCue(
          `Target: ${GAIT_INFO[seg.targetGait].shortLabel}`,
          seg.label,
          'info'
        );
        soundEngine.playCueTick();
      }
    }

    // 2. Harmony & Rhythm scoring
    const gaitMatched = currentGait === targetGait;
    if (gaitMatched) {
      this.harmony = Math.min(100, this.harmony + 7.5 * dt);
      this.score += (16 + this.combo * 2) * dt;
    } else {
      this.harmony = Math.max(15, this.harmony - 4.5 * dt);
    }

    // 3. Jump physics + Input Buffering + Coyote Time
    const isGrounded = this.horseY <= 0.1;
    if (isGrounded) {
      this.coyoteTimer = 0.09;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
      if (isGrounded || this.coyoteTimer > 0) {
        this.executeJump();
        this.jumpBufferTimer = 0;
        this.coyoteTimer = 0;
      }
    }

    if (this.horseY > 0 || this.horseVy > 0) {
      const gravity = 1420;
      this.jumpElapsed += dt;
      this.horseVy -= gravity * dt;
      this.horseY += this.horseVy * dt;
      if (this.horseY <= 0) {
        this.horseY = 0;
        this.horseVy = 0;
        this.jumpElapsed = 0;
        this.squashX = 1.07;
        this.squashY = 0.93;
        soundEngine.playLand();
        this.spawnDustBurst(this.horseX, 6, '#7C6248');
      }
    }

    // 4. Advance horse along track & animate stride at natural readable cadence
    this.horseX += this.speedMs * dt;
    const prevCycle = (this.stridePhase / (Math.PI * 2)) % 1;
    const strideFreq =
      currentGait === 'WALK'
        ? 4.4 + this.speedMs * 0.25   // ~0.83–0.92 strides/s (calm 4-beat)
        : currentGait === 'TROT'
          ? 6.0 + this.speedMs * 0.26 // ~1.20–1.34 strides/s (crisp 2-beat)
          : currentGait === 'CANTER'
            ? 6.1 + this.speedMs * 0.22 // ~1.30–1.43 strides/s (clear 3-beat rock)
            : 7.4 + this.speedMs * 0.22; // ~1.62–1.76 strides/s (readable 4-beat gallop)
    this.stridePhase += strideFreq * dt;
    const currCycle = (this.stridePhase / (Math.PI * 2)) % 1;

    // Synchronized hoofbeats matching exact Muybridge footfall moments (4 / 2 / 3 / 4 beats)
    if (this.horseY <= 0.1) {
      const beats = GAIT_SPECS[currentGait].beatMoments;
      for (let i = 0; i < beats.length; i++) {
        const bp = beats[i].phase;
        const crossed =
          currCycle >= prevCycle
            ? prevCycle < bp && currCycle >= bp
            : bp > prevCycle || bp <= currCycle;
        if (crossed) {
          this.lastHoofStep++;
          const inWater = this.isInsideWater(this.horseX);
          if (inWater) {
            soundEngine.playSplash();
            this.spawnSplashBurst(this.horseX, 4);
          } else {
            soundEngine.playHoofbeat(currentGait, beats[i].accent);
            if (currentGait === 'CANTER' || currentGait === 'GALLOP') {
              this.spawnTurfKick(this.horseX - 0.6);
            }
          }
          break;
        }
      }
    }

    // 5. Decay squash-and-stretch, hitFlash, cameraShake
    this.squashX += (1 - this.squashX) * Math.min(1, 14 * dt);
    this.squashY += (1 - this.squashY) * Math.min(1, 14 * dt);
    this.hitFlash = Math.max(0, this.hitFlash - 3.2 * dt);
    this.cameraShake = Math.max(0, this.cameraShake - 26 * dt);

    // 6. Obstacle checks
    this.updateObstacles(dt, currentGait);

    // 7. Particles & Floating Cues
    this.updateParticles(dt);
    this.updateFloatingCues(dt);

    // 8. Check Finish / Game Over
    if (this.faults >= this.level.maxFaults) {
      this.finishRun(false);
      return;
    }

    if (this.horseX >= this.level.totalDistance) {
      this.finishRun(true);
      return;
    }

    // 9. Throttled HUD sync (~15Hz)
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.065) {
      this.hudSyncTimer = 0;
      this.emitHud();
    }
  }

  private executeJump(): void {
    // Jump impulse scales smoothly with speed + forward lean posture
    const speedFactor = Math.min(1.18, Math.max(0.86, this.speedMs / 9.5));
    const leanBonus = this.lean > 0.25 ? 1.07 : 1.0;
    const gravity = 1420;
    this.horseVy = 505 * speedFactor * leanBonus;
    this.jumpElapsed = 0;
    this.jumpDuration = Math.max(0.45, (2 * this.horseVy) / gravity);
    this.horseY = 1;
    this.squashX = 0.95;
    this.squashY = 1.06;
    soundEngine.playJump();
    this.spawnDustBurst(this.horseX - 0.4, 7, '#8E7358');

    // Evaluate takeoff timing against upcoming obstacle
    const upcoming = this.obstacles.find(
      (o) =>
        o.state === 'UPCOMING' &&
        o.type !== 'WATER' &&
        o.x - this.horseX <= o.takeoffStart + 1.2 &&
        o.x - this.horseX >= 0
    );

    if (upcoming) {
      const dist = upcoming.x - this.horseX;
      if (dist <= upcoming.takeoffStart && dist >= upcoming.takeoffEnd) {
        upcoming.perfectBonus = true;
      }
    }
  }

  private updateObstacles(dt: number, gait: Gait): void {
    for (const obs of this.obstacles) {
      if (obs.state === 'HIT' && obs.hitFallProgress < 1) {
        obs.hitFallProgress = Math.min(1, obs.hitFallProgress + 4.5 * dt);
      }

      if (obs.state !== 'UPCOMING') continue;

      if (obs.type === 'WATER') {
        const startX = obs.x - obs.width * 0.5;
        const endX = obs.x + obs.width * 0.5;
        if (this.horseX >= endX) {
          // Evaluated upon exiting water crossing
          if (gait === 'WALK' || gait === 'TROT' || this.horseY > 22) {
            obs.state = 'CLEARED';
            this.obstaclesCleared++;
            this.combo++;
            this.maxCombo = Math.max(this.maxCombo, this.combo);
            const pts = 110 + this.combo * 15;
            this.score += pts;
            this.harmony = Math.min(100, this.harmony + 8);
            soundEngine.playPerfect();
            this.pushCue('Kendali Halus!', `+${pts} · Kekang Tepat`, 'good');
          } else {
            this.registerFault(obs, 'Terlalu Cepat di Air!', 'Tahan kekang (↓)');
          }
          this.emitHud();
        } else if (this.horseX >= startX && gait === 'GALLOP' && this.horseY < 10) {
          this.spawnSplashBurst(this.horseX, 2);
        }
        continue;
      }

      // Jump obstacles (CAVALETTI, VERTICAL, OXER)
      const halfHit = obs.type === 'OXER' ? 1.2 : 0.65;
      const inObstacleBox =
        this.horseX >= obs.x - halfHit && this.horseX <= obs.x + halfHit;

      if (inObstacleBox) {
        if (obs.type === 'CAVALETTI') {
          // Cavaletti can be cleared by trotting calmly OR jumping
          const safeHeight = this.horseY >= 14;
          const safeTrot = gait === 'TROT' || gait === 'WALK';
          if (safeHeight || safeTrot) {
            this.clearObstacle(obs, safeHeight && obs.perfectBonus);
          } else {
            this.registerFault(obs, 'Tersandung Cavaletti', 'Gunakan Derap atau Spasi');
          }
        } else if (obs.type === 'VERTICAL') {
          if (this.horseY >= obs.height * 0.62) {
            this.clearObstacle(obs, obs.perfectBonus);
          } else {
            this.registerFault(obs, 'Menyenggol Palang!', 'Tekan Spasi di Zona Tolak');
          }
        } else if (obs.type === 'OXER') {
          const clearedHeight = this.horseY >= obs.height * 0.65;
          const enoughMomentum = gait === 'CANTER' || gait === 'GALLOP' || this.lean > 0.25;
          if (clearedHeight && enoughMomentum) {
            const isPerfect = obs.perfectBonus && this.lean >= 0.3;
            this.clearObstacle(obs, isPerfect);
          } else if (!clearedHeight) {
            this.registerFault(obs, 'Palang Oxer Terjatuh!', 'Spasi + Condong (→)');
          } else {
            this.registerFault(obs, 'Kurang Dorongan!', 'Naikkan ke Congklang + →');
          }
        }
      } else if (this.horseX > obs.x + halfHit + 0.3) {
        // Passed safely in air
        this.clearObstacle(obs, obs.perfectBonus);
      }
    }
  }

  private clearObstacle(obs: ObstacleInstance, isPerfect: boolean): void {
    obs.state = 'CLEARED';
    this.obstaclesCleared++;
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);

    if (isPerfect) {
      this.perfectJumps++;
      const pts = 160 + this.combo * 20;
      this.score += pts;
      this.harmony = Math.min(100, this.harmony + 10);
      soundEngine.playPerfect();
      this.spawnSparkBurst(this.horseX, this.horseY + 25);
      this.pushCue(
        'Lompatan Sempurna!',
        `+${pts} · Kombo ${this.combo}x`,
        'good'
      );
    } else {
      const pts = 95 + this.combo * 10;
      this.score += pts;
      this.harmony = Math.min(100, this.harmony + 4);
      soundEngine.playCueTick();
      this.pushCue('Berhasil Melewati', `+${pts}`, 'info');
    }

    this.emitHud();
  }

  private registerFault(obs: ObstacleInstance, title: string, advice: string): void {
    obs.state = 'HIT';
    this.faults++;
    this.combo = 0;
    this.harmony = Math.max(0, this.harmony - 22);
    this.speedMs = Math.max(GAIT_INFO.WALK.minSpeed, this.speedMs * 0.65);
    this.targetSpeedMs = this.speedMs;

    this.hitFlash = 1;
    this.hitstopTimer = 0.055;
    this.cameraShake = 9;
    soundEngine.playRailHit();
    this.spawnDustBurst(this.horseX, 10, '#C2410C');
    this.pushCue(title, advice, 'warn');
    this.emitHud();
  }

  private finishRun(victory: boolean): void {
    this.phase = victory ? 'VICTORY' : 'GAME_OVER';
    this.heldKeys.clear();
    this.resetVirtualInputs();

    if (victory) {
      soundEngine.playVictory();
    } else {
      soundEngine.playGameOver();
    }

    const totalObs = this.obstacles.length;
    let stars = 0;
    if (victory) {
      if (this.faults === 0 && this.harmony >= 78) stars = 3;
      else if (this.faults <= 1) stars = 2;
      else stars = 1;
    }

    const finalScore = Math.round(
      this.score + (victory ? this.harmony * 5 + (this.level.maxFaults - this.faults) * 150 : 0)
    );

    const gaitBreakdown = computeGaitPercentages(this.gaitTimes);
    this.emitHud();
    this.callbacks.onRunEnd({
      mode: 'SIDE',
      levelId: this.level.id,
      levelTitle: this.level.title,
      score: finalScore,
      stars,
      harmony: Math.round(this.harmony),
      maxCombo: this.maxCombo,
      perfectJumps: this.perfectJumps,
      obstaclesCleared: this.obstaclesCleared,
      totalObstacles: totalObs,
      faults: this.faults,
      maxFaults: this.level.maxFaults,
      victory,
      isNewBest: false,
      gaitBreakdown,
    });
  }

  private getTargetGaitAt(x: number): Gait {
    const seg = this.level.segments.find((s) => x >= s.start && x < s.end);
    return seg ? seg.targetGait : this.level.segments[this.level.segments.length - 1].targetGait;
  }

  private isInsideWater(x: number): boolean {
    return this.obstacles.some(
      (o) =>
        o.type === 'WATER' &&
        x >= o.x - o.width * 0.5 &&
        x <= o.x + o.width * 0.5
    );
  }

  private getPosture(): Posture {
    if (this.lean >= 0.3) return 'TWO_POINT';
    if (this.lean <= -0.3) return 'UPRIGHT';
    return 'BALANCED';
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
      x: this.horseX + 0.5,
      y: this.horseY + 95,
      life: 1.35,
      maxLife: 1.35,
    });
    if (this.floatingCues.length > 4) {
      this.floatingCues.shift();
    }
  }

  private spawnDustBurst(x: number, count: number, color: string): void {
    for (let i = 0; i < count; i++) {
      this.spawnParticle({
        x: x + (Math.random() - 0.5) * 0.6,
        y: 2 + Math.random() * 8,
        vx: -2 - Math.random() * 3.5,
        vy: 18 + Math.random() * 48,
        size: 2.5 + Math.random() * 3.5,
        maxLife: 0.35 + Math.random() * 0.25,
        color,
        kind: 'DUST',
      });
    }
  }

  private spawnTurfKick(x: number): void {
    this.spawnParticle({
      x,
      y: 2,
      vx: -3 - Math.random() * 2,
      vy: 26 + Math.random() * 25,
      size: 2.5,
      maxLife: 0.32,
      color: '#3B6E47',
      kind: 'TURF',
    });
  }

  private spawnSplashBurst(x: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.spawnParticle({
        x: x + (Math.random() - 0.5) * 0.5,
        y: 4,
        vx: (Math.random() - 0.65) * 4,
        vy: 40 + Math.random() * 55,
        size: 2.2 + Math.random() * 2.5,
        maxLife: 0.38,
        color: '#BFDBFE',
        kind: 'SPLASH',
      });
    }
  }

  private spawnSparkBurst(x: number, y: number): void {
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10;
      this.spawnParticle({
        x,
        y,
        vx: Math.cos(ang) * 3.2,
        vy: Math.sin(ang) * 65 + 20,
        size: 3,
        maxLife: 0.45,
        color: '#FBBF24',
        kind: 'SPARK',
      });
    }
  }

  private spawnParticle(cfg: Omit<Particle, 'active' | 'life'>): void {
    const slot = this.particles.find((p) => !p.active);
    if (!slot) return;
    slot.active = true;
    slot.x = cfg.x;
    slot.y = cfg.y;
    slot.vx = cfg.vx;
    slot.vy = cfg.vy;
    slot.size = cfg.size;
    slot.maxLife = cfg.maxLife;
    slot.life = cfg.maxLife;
    slot.color = cfg.color;
    slot.kind = cfg.kind;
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
      p.vy -= 180 * dt;
      if (p.y < 0) p.y = 0;
    }
  }

  private updateFloatingCues(dt: number): void {
    for (let i = this.floatingCues.length - 1; i >= 0; i--) {
      const c = this.floatingCues[i];
      c.life -= dt;
      if (c.life <= 0) {
        this.floatingCues.splice(i, 1);
      }
    }
  }

  private emitHud(): void {
    const gait = speedToGait(this.speedMs);
    const targetGait = this.getTargetGaitAt(this.horseX);

    const nextObs = this.obstacles.find(
      (o) => o.state === 'UPCOMING' && o.x + o.width * 0.5 >= this.horseX
    );

    let nextObstacle: HudSnapshot['nextObstacle'] = null;
    if (nextObs) {
      const distAway = Math.max(0, nextObs.x - this.horseX);
      const meta = OBSTACLE_META[nextObs.type];
      const inTakeoffZone =
        nextObs.type !== 'WATER' &&
        distAway <= nextObs.takeoffStart &&
        distAway >= nextObs.takeoffEnd;
      if (distAway <= 28) {
        nextObstacle = {
          type: nextObs.type,
          distanceAway: Math.round(distAway),
          label: meta.label,
          hint: meta.hint,
          inTakeoffZone,
        };
      }
    }

    this.callbacks.onHudUpdate({
      distance: Math.min(this.level.totalDistance, Math.round(this.horseX)),
      totalDistance: this.level.totalDistance,
      speedKmh: Math.round(this.speedMs * 3.6),
      speedPct: getTotalSpeedPct(this.speedMs),
      gaitLevelPct: getGaitProgressPct(this.speedMs),
      gait,
      targetGait,
      gaitMatched: gait === targetGait,
      gaitBreakdown: computeGaitPercentages(this.gaitTimes),
      lean: this.lean,
      posture: this.getPosture(),
      score: Math.round(this.score),
      harmony: Math.round(this.harmony),
      combo: this.combo,
      maxCombo: this.maxCombo,
      faults: this.faults,
      maxFaults: this.level.maxFaults,
      perfectJumps: this.perfectJumps,
      obstaclesCleared: this.obstaclesCleared,
      totalObstacles: this.obstacles.length,
      nextObstacle,
    });
  }

  private render(): void {
    const shakeX =
      this.cameraShake > 0.1
        ? (Math.random() - 0.5) * this.cameraShake * 2
        : 0;
    const shakeY =
      this.cameraShake > 0.1
        ? (Math.random() - 0.5) * this.cameraShake * 1.4
        : 0;

    renderEquestrianScene(this.ctx, {
      width: this.viewW,
      height: this.viewH,
      time: this.simTime,
      cameraX: this.horseX,
      cameraShakeX: shakeX,
      cameraShakeY: shakeY,
      horseX: this.horseX,
      horseY: this.horseY,
      horseVy: this.horseVy,
      speedMs: this.phase === 'TITLE' ? 6.4 : this.speedMs,
      gait: this.phase === 'TITLE' ? 'TROT' : speedToGait(this.speedMs),
      stridePhase: this.stridePhase,
      lean: this.lean,
      squashX: this.squashX,
      squashY: this.squashY,
      hitFlash: this.hitFlash,
      isGrounded: this.horseY <= 0.1,
      jumpProgress: Math.min(1, Math.max(0, this.jumpElapsed / Math.max(0.01, this.jumpDuration))),
      totalDistance: this.level.totalDistance,
      obstacles: this.phase === 'TITLE' ? [] : this.obstacles,
      particles: this.particles,
      floatingCues: this.floatingCues,
      isTitleDemo: this.phase === 'TITLE',
    });
  }
}
