import { soundEngine } from './audio';
import {
  getBondingTransform,
  renderBondingScene,
  type BondingParticle,
} from './bondingRenderer';
import type {
  BondingHudSnapshot,
  BondingStep,
  FloatingCue,
  GamePhase,
  RunSummary,
  TreatType,
} from './types';

interface BondingEngineCallbacks {
  onHudUpdate: (hud: BondingHudSnapshot) => void;
  onRunEnd: (summary: RunSummary) => void;
  onPauseToggle: () => void;
}

const PARTICLE_POOL_SIZE = 48;

export class BondingEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: BondingEngineCallbacks;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private simTime = 0;
  private hudSyncTimer = 0;

  private phase: GamePhase = 'TITLE';
  private step: BondingStep = 'APPROACH';

  // Simulation state
  private riderX = -2.6;
  private riderWalkPhase = 0;
  private horseX = 1.45;
  private trust = 35;
  private calmness = 100;
  private stepProgress = 0;
  private score = 0;

  private selectedTreat: TreatType = 'CARROT';
  private treatsGiven = 0;
  private readonly treatsNeeded = 3;
  private treatPos = { x: -0.6, y: -0.95, visible: false };
  private isDraggingTreat = false;

  private mountProgress = 0;
  private celebrationTimer = 0;

  // Horse expression animation
  private blinkTimer = 0;
  private blinkAmount = 0;
  private chewTimer = 0;
  private headNod = 0;
  private earAngle = 0.14;
  private petHighlightAlpha = 1;

  // Camera framing
  private cameraZoom = 1;
  private cameraOffsetX = -0.3;
  private cameraOffsetY = 0;

  // Inputs
  private heldKeys = new Set<string>();
  private virtualActionHeld = false;
  private pointerDown = false;
  private lastPointerPx = { x: 0, y: 0 };
  private petStrokeAccum = 0;
  private stepSoundAccum = 0;
  private rushDetectorCount = 0;
  private rushDecayTimer = 0;

  private particles: BondingParticle[] = [];
  private floatingCues: FloatingCue[] = [];
  private cueSeq = 1;

  private dpr = 1;
  private viewW = 1280;
  private viewH = 720;
  private resizeObserver: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement, callbacks: BondingEngineCallbacks) {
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
        size: 6,
        life: 0,
        maxLife: 1,
        color: '#D4AF5A',
        kind: 'SPARK',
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
      this.virtualActionHeld = false;
      this.pointerDown = false;
      this.isDraggingTreat = false;
    }
  }

  public setSelectedTreat(treat: TreatType): void {
    this.selectedTreat = treat;
    this.emitHud();
  }

  public setVirtualActionHeld(pressed: boolean): void {
    soundEngine.unlock();
    this.virtualActionHeld = pressed;
  }

  public triggerQuickAction(): void {
    soundEngine.unlock();
    if (this.phase !== 'PLAYING') return;

    if (this.step === 'APPROACH') {
      this.handleApproachTap();
    } else if (this.step === 'PET') {
      this.applyPetStroke(18);
    } else if (this.step === 'FEED') {
      this.deliverTreat();
    } else if (this.step === 'MOUNT') {
      this.advanceMount(0.28);
    }
  }

  public startRun(): void {
    soundEngine.unlock();
    this.phase = 'PLAYING';
    this.step = 'APPROACH';

    this.riderX = -2.55;
    this.riderWalkPhase = 0;
    this.horseX = 1.45;
    this.trust = 35;
    this.calmness = 100;
    this.stepProgress = 0;
    this.score = 0;
    this.treatsGiven = 0;
    this.selectedTreat = 'CARROT';
    this.treatPos = { x: -0.45, y: -0.95, visible: false };
    this.isDraggingTreat = false;

    this.mountProgress = 0;
    this.celebrationTimer = 0;
    this.blinkTimer = 0;
    this.blinkAmount = 0;
    this.chewTimer = 0;
    this.headNod = 0;
    this.earAngle = 0.14;
    this.petHighlightAlpha = 1;

    this.cameraZoom = 1;
    this.cameraOffsetX = -0.35;
    this.cameraOffsetY = 0;

    this.heldKeys.clear();
    this.virtualActionHeld = false;
    this.pointerDown = false;
    this.petStrokeAccum = 0;
    this.rushDetectorCount = 0;
    this.floatingCues = [];
    for (const p of this.particles) p.active = false;

    this.pushCue('1. Mendekati Kuda', 'Berjalan perlahan agar kuda tenang', 'info');
    this.emitHud();
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);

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

    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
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
    this.virtualActionHeld = false;
    this.pointerDown = false;
    this.isDraggingTreat = false;
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) this.handleBlur();
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.code === 'Escape' && (this.phase === 'PLAYING' || this.phase === 'PAUSED')) {
      e.preventDefault();
      this.callbacks.onPauseToggle();
      return;
    }
    if (this.phase !== 'PLAYING') return;

    if (
      e.code === 'Space' ||
      e.code === 'ArrowRight' ||
      e.code === 'ArrowUp'
    ) {
      e.preventDefault();
    }
    soundEngine.unlock();

    if (!e.repeat && (e.code === 'Space' || e.code === 'Enter')) {
      this.triggerQuickAction();
    }
    this.heldKeys.add(e.code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.heldKeys.delete(e.code);
  };

  private screenToWorld(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const { ppm, originX, originY } = getBondingTransform(
      this.viewW,
      this.viewH,
      this.cameraZoom,
      this.cameraOffsetX,
      this.cameraOffsetY
    );
    return {
      x: (sx - originX) / ppm,
      y: (sy - originY) / ppm,
    };
  }

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.phase !== 'PLAYING') return;
    soundEngine.unlock();
    this.pointerDown = true;
    this.lastPointerPx = { x: e.clientX, y: e.clientY };

    const wp = this.screenToWorld(e.clientX, e.clientY);

    if (this.step === 'FEED') {
      const muzzleX = this.horseX - 1.38;
      const muzzleY = -1.2;
      if (Math.hypot(wp.x - muzzleX, wp.y - muzzleY) < 0.72) {
        this.deliverTreat();
        return;
      }
      this.isDraggingTreat = true;
      this.treatPos.x = wp.x;
      this.treatPos.y = wp.y;
    } else if (this.step === 'MOUNT') {
      const saddleX = this.horseX - 0.05;
      const saddleY = -1.1;
      if (Math.hypot(wp.x - saddleX, wp.y - saddleY) < 0.9) {
        this.advanceMount(0.32);
      }
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.phase !== 'PLAYING' || !this.pointerDown) return;

    const dx = e.clientX - this.lastPointerPx.x;
    const dy = e.clientY - this.lastPointerPx.y;
    const distPx = Math.hypot(dx, dy);
    this.lastPointerPx = { x: e.clientX, y: e.clientY };

    const wp = this.screenToWorld(e.clientX, e.clientY);

    if (this.step === 'PET') {
      const faceX = this.horseX - 1.02;
      const faceY = -1.42;
      if (Math.hypot(wp.x - faceX, wp.y - faceY) < 0.78 && distPx > 1.5) {
        this.applyPetStroke(Math.min(18, distPx * 0.42));
      }
    } else if (this.step === 'FEED' && this.isDraggingTreat) {
      this.treatPos.x = wp.x;
      this.treatPos.y = wp.y;
      const muzzleX = this.horseX - 1.38;
      const muzzleY = -1.2;
      if (Math.hypot(wp.x - muzzleX, wp.y - muzzleY) < 0.5) {
        this.isDraggingTreat = false;
        this.deliverTreat();
      }
    }
  };

  private handlePointerUp = (): void => {
    this.pointerDown = false;
    this.isDraggingTreat = false;
    if (this.step === 'FEED') {
      this.treatPos.x = this.riderX + 0.52;
      this.treatPos.y = -0.96;
    }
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
      this.cameraZoom = 1;
      this.cameraOffsetX = 0.25;
      this.cameraOffsetY = 0;
      this.horseX = 0.45;
      this.headNod = Math.sin(this.simTime * 1.3) * 0.05;
      this.earAngle = Math.sin(this.simTime * 0.8) * 0.08;
      this.blinkTimer += dt;
      if (this.blinkTimer > 3.2) {
        this.blinkTimer = 0;
      }
      this.blinkAmount = this.blinkTimer < 0.16 ? 1 : 0;
      return;
    }

    if (this.phase !== 'PLAYING') return;

    // Smooth camera framing per step
    const targetZoom =
      this.step === 'PET' || this.step === 'FEED' ? 1.36 : 1.0;
    const targetCamX =
      this.step === 'PET' || this.step === 'FEED' ? 0.55 : -0.3;
    const targetCamY =
      this.step === 'PET' || this.step === 'FEED' ? -0.42 : 0;

    this.cameraZoom += (targetZoom - this.cameraZoom) * Math.min(1, 4.5 * dt);
    this.cameraOffsetX += (targetCamX - this.cameraOffsetX) * Math.min(1, 4.5 * dt);
    this.cameraOffsetY += (targetCamY - this.cameraOffsetY) * Math.min(1, 4.5 * dt);

    // Horse subtle blink & chew animation
    this.blinkTimer += dt;
    if (this.blinkTimer > 3.5) this.blinkTimer = 0;
    this.blinkAmount = this.blinkTimer < 0.16 ? 1 : 0;

    if (this.chewTimer > 0) {
      this.chewTimer = Math.max(0, this.chewTimer - dt);
      this.headNod = Math.sin(this.simTime * 8) * 0.08;
    } else {
      const targetNod = this.step === 'PET' ? -0.08 : 0;
      this.headNod += (targetNod - this.headNod) * Math.min(1, 4 * dt);
    }

    const targetEar =
      this.calmness < 60 ? 0.25 : this.trust >= 70 ? -0.14 : 0.06;
    this.earAngle += (targetEar - this.earAngle) * Math.min(1, 5 * dt);

    this.calmness = Math.min(100, this.calmness + 12 * dt);
    this.rushDecayTimer = Math.max(0, this.rushDecayTimer - dt);
    if (this.rushDecayTimer === 0) this.rushDetectorCount = 0;

    // Step-specific updates
    if (this.step === 'APPROACH') {
      this.updateApproach(dt);
    } else if (this.step === 'PET') {
      if (this.heldKeys.has('Space') || this.virtualActionHeld) {
        this.applyPetStroke(38 * dt);
      }
    } else if (this.step === 'MOUNT') {
      if (this.celebrationTimer > 0) {
        this.celebrationTimer -= dt;
        if (this.celebrationTimer <= 0) {
          this.finishBonding();
          return;
        }
      } else if (
        this.heldKeys.has('Space') ||
        this.heldKeys.has('ArrowUp') ||
        this.heldKeys.has('KeyW') ||
        this.virtualActionHeld
      ) {
        this.advanceMount(0.55 * dt);
      }
    }

    this.updateParticles(dt);
    this.updateFloatingCues(dt);

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.065) {
      this.hudSyncTimer = 0;
      this.emitHud();
    }
  }

  private handleApproachTap(): void {
    this.rushDetectorCount++;
    this.rushDecayTimer = 0.65;
    if (this.rushDetectorCount > 5) {
      this.calmness = Math.max(20, this.calmness - 18);
      this.riderX = Math.max(-2.55, this.riderX - 0.14);
      soundEngine.playStartle();
      this.pushCue('Terlalu Tergesa!', 'Dekati dengan langkah tenang', 'warn');
      this.rushDetectorCount = 2;
    } else {
      this.advanceApproachStep(0.18);
    }
  }

  private updateApproach(dt: number): void {
    const walking =
      this.heldKeys.has('ArrowRight') ||
      this.heldKeys.has('KeyD') ||
      this.virtualActionHeld;

    const rushing = this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight');

    if (rushing && walking) {
      this.calmness = Math.max(20, this.calmness - 32 * dt);
      this.pushCue('Jangan Berlari!', 'Jalan perlahan agar kuda tidak kaget', 'warn');
      soundEngine.playStartle();
      return;
    }

    if (walking) {
      this.advanceApproachStep(0.62 * dt);
    }
  }

  private advanceApproachStep(deltaMeters: number): void {
    const startX = -2.55;
    const targetX = -0.1;
    this.riderX = Math.min(targetX, this.riderX + deltaMeters);
    this.riderWalkPhase += deltaMeters * 8.5;

    this.stepSoundAccum += deltaMeters;
    if (this.stepSoundAccum >= 0.28) {
      this.stepSoundAccum = 0;
      soundEngine.playGentleStep();
    }

    this.stepProgress = Math.min(
      100,
      ((this.riderX - startX) / (targetX - startX)) * 100
    );
    this.trust = Math.min(100, this.trust + deltaMeters * 6.5);
    this.score += deltaMeters * 35;

    if (this.riderX >= targetX - 0.02) {
      this.step = 'PET';
      this.stepProgress = 0;
      this.score += 120;
      soundEngine.playPerfect();
      this.spawnHeartBurst(this.horseX - 1.0, -1.55, 5);
      this.pushCue('2. Mengusap Wajah Kuda', 'Usap dahi & pipi kuda dengan lembut', 'good');
      this.emitHud();
    }
  }

  private applyPetStroke(amount: number): void {
    if (this.step !== 'PET') return;
    this.stepProgress = Math.min(100, this.stepProgress + amount);
    this.trust = Math.min(100, this.trust + amount * 0.22);
    this.score += amount * 2.2;
    this.blinkAmount = 1;

    this.petStrokeAccum += amount;
    if (this.petStrokeAccum >= 14) {
      this.petStrokeAccum = 0;
      soundEngine.playPetStroke();
      this.spawnHeartBurst(this.horseX - 1.02, -1.48, 2);
    }

    if (this.stepProgress >= 100) {
      this.step = 'FEED';
      this.stepProgress = 0;
      this.treatsGiven = 0;
      this.treatPos = { x: this.riderX + 0.52, y: -0.96, visible: true };
      this.score += 150;
      soundEngine.playPerfect();
      this.spawnHeartBurst(this.horseX - 1.1, -1.5, 6);
      this.pushCue('3. Memberi Makan Kuda', 'Berikan wortel atau apel ke mulut kuda', 'good');
      this.emitHud();
    }
  }

  private deliverTreat(): void {
    if (this.step !== 'FEED') return;

    this.treatsGiven++;
    this.chewTimer = 1.0;
    this.trust = Math.min(100, this.trust + 9);
    this.score += 130;
    this.stepProgress = Math.min(100, (this.treatsGiven / this.treatsNeeded) * 100);

    soundEngine.playMunch();
    this.spawnHeartBurst(this.horseX - 1.35, -1.25, 4);
    this.spawnCrumbs(
      this.horseX - 1.38,
      -1.15,
      this.selectedTreat === 'CARROT' ? '#EA580C' : '#DC2626'
    );

    if (this.treatsGiven >= this.treatsNeeded) {
      this.treatPos.visible = false;
      this.step = 'MOUNT';
      this.stepProgress = 0;
      this.score += 160;
      soundEngine.playPerfect();
      this.pushCue('4. Naik ke Kuda', 'Tekan & tahan Naik ke Pelana dengan tenang', 'good');
    } else {
      this.treatPos = { x: this.riderX + 0.52, y: -0.96, visible: true };
      this.pushCue(
        this.selectedTreat === 'CARROT' ? 'Nyam! Wortel Segar' : 'Nyam! Apel Manis',
        `${this.treatsGiven}/${this.treatsNeeded} makanan`,
        'info'
      );
    }
    this.emitHud();
  }

  private advanceMount(delta: number): void {
    if (this.step !== 'MOUNT' || this.celebrationTimer > 0) return;

    this.mountProgress = Math.min(1, this.mountProgress + delta);
    this.stepProgress = Math.round(this.mountProgress * 100);
    this.trust = Math.min(100, this.trust + delta * 12);
    this.score += delta * 150;

    if (this.mountProgress >= 1) {
      this.celebrationTimer = 0.95;
      this.headNod = -0.14;
      soundEngine.playVictory();
      this.spawnHeartBurst(this.horseX - 0.15, -1.6, 8);
      this.pushCue('Berhasil Naik ke Pelana!', 'Kuda percaya penuh padamu', 'good');
      this.emitHud();
    }
  }

  private finishBonding(): void {
    this.phase = 'VICTORY';
    const finalTrust = Math.round(this.trust);
    const stars = finalTrust >= 88 ? 3 : finalTrust >= 70 ? 2 : 1;
    const finalScore = Math.round(this.score + finalTrust * 4);

    this.callbacks.onRunEnd({
      mode: 'BONDING',
      levelId: 'bonding-dasar',
      levelTitle: 'Bonding & Kepercayaan Kuda',
      score: finalScore,
      stars,
      harmony: finalTrust,
      maxCombo: this.treatsGiven,
      perfectJumps: 4,
      obstaclesCleared: 4,
      totalObstacles: 4,
      faults: 0,
      maxFaults: 3,
      victory: true,
      isNewBest: false,
    });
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
      x: 0.25,
      y: -1.85,
      life: 1.5,
      maxLife: 1.5,
    });
    if (this.floatingCues.length > 3) this.floatingCues.shift();
  }

  private spawnHeartBurst(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const slot = this.particles.find((p) => !p.active);
      if (!slot) return;
      slot.active = true;
      slot.x = x + (Math.random() - 0.5) * 0.45;
      slot.y = y + (Math.random() - 0.5) * 0.25;
      slot.vx = (Math.random() - 0.5) * 0.5;
      slot.vy = -0.55 - Math.random() * 0.55;
      slot.size = 7 + Math.random() * 4;
      slot.maxLife = 0.95;
      slot.life = 0.95;
      slot.color = i % 2 === 0 ? '#D4AF5A' : '#FB7185';
      slot.kind = 'HEART';
    }
  }

  private spawnCrumbs(x: number, y: number, color: string): void {
    for (let i = 0; i < 6; i++) {
      const slot = this.particles.find((p) => !p.active);
      if (!slot) return;
      slot.active = true;
      slot.x = x;
      slot.y = y;
      slot.vx = (Math.random() - 0.5) * 1.2;
      slot.vy = (Math.random() - 0.8) * 1.1;
      slot.size = 3.5;
      slot.maxLife = 0.45;
      slot.life = 0.45;
      slot.color = color;
      slot.kind = 'CRUMB';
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
      if (p.kind === 'CRUMB') p.vy += 2.6 * dt;
    }
  }

  private updateFloatingCues(dt: number): void {
    for (let i = this.floatingCues.length - 1; i >= 0; i--) {
      const c = this.floatingCues[i];
      c.life -= dt;
      if (c.life <= 0) this.floatingCues.splice(i, 1);
    }
  }

  private emitHud(): void {
    const stepIndex =
      this.step === 'APPROACH'
        ? 1
        : this.step === 'PET'
          ? 2
          : this.step === 'FEED'
            ? 3
            : 4;

    const instruction =
      this.step === 'APPROACH'
        ? 'Tahan Langkah Pelan (→) untuk mendekati bahu kuda dengan tenang.'
        : this.step === 'PET'
          ? 'Usap wajah & dahi kuda langsung di layar (atau tahan Usap Lembut).'
          : this.step === 'FEED'
            ? 'Pilih Wortel/Apel lalu geser ke mulut kuda atau ketuk Suapi Kuda.'
            : 'Tahan tombol Naik ke Pelana (Spasi) untuk menaiki kuda dengan halus.';

    const horseMood: BondingHudSnapshot['horseMood'] =
      this.calmness < 65
        ? 'WARY'
        : this.trust >= 78
          ? 'HAPPY'
          : this.trust >= 52
            ? 'RELAXED'
            : 'CURIOUS';

    this.callbacks.onHudUpdate({
      step: this.step,
      stepIndex,
      trust: Math.round(this.trust),
      calmness: Math.round(this.calmness),
      stepProgress: Math.round(this.stepProgress),
      horseMood,
      selectedTreat: this.selectedTreat,
      treatsGiven: this.treatsGiven,
      treatsNeeded: this.treatsNeeded,
      score: Math.round(this.score),
      instruction,
    });
  }

  private render(): void {
    renderBondingScene(this.ctx, {
      width: this.viewW,
      height: this.viewH,
      time: this.simTime,
      step: this.step,
      riderX: this.riderX,
      riderWalkPhase: this.riderWalkPhase,
      horseX: this.horseX,
      horseMood:
        this.calmness < 65
          ? 'WARY'
          : this.trust >= 78
            ? 'HAPPY'
            : this.trust >= 52
              ? 'RELAXED'
              : 'CURIOUS',
      blinkAmount: this.blinkAmount,
      chewTimer: this.chewTimer,
      headNod: this.headNod,
      earAngle: this.earAngle,
      petHighlightAlpha: this.petHighlightAlpha,
      treatPos: { ...this.treatPos, type: this.selectedTreat },
      mountProgress: this.mountProgress,
      cameraZoom: this.cameraZoom,
      cameraOffsetX: this.cameraOffsetX,
      cameraOffsetY: this.cameraOffsetY,
      particles: this.particles,
      floatingCues: this.floatingCues,
      isTitleDemo: this.phase === 'TITLE',
    });
  }
}
