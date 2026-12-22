// Shared cached procedural textures, atmospheric lighting helpers, and anatomical drawing utilities
// Designed for silky 60fps Canvas 2D rendering without per-frame allocations.

interface CachedTextures {
  sandPattern: CanvasPattern | null;
  grassPattern: CanvasPattern | null;
  woodPattern: CanvasPattern | null;
}

const textureCache = new WeakMap<CanvasRenderingContext2D, CachedTextures>();

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function getProceduralTextures(ctx: CanvasRenderingContext2D): CachedTextures {
  const existing = textureCache.get(ctx);
  if (existing) return existing;

  // 1. All-weather equestrian sand/footing grain tile (128x128)
  const sandCanvas = document.createElement('canvas');
  sandCanvas.width = 128;
  sandCanvas.height = 128;
  const sctx = sandCanvas.getContext('2d');
  if (sctx) {
    sctx.clearRect(0, 0, 128, 128);
    for (let i = 0; i < 420; i++) {
      const x = pseudoRand(i * 3.1) * 128;
      const y = pseudoRand(i * 7.7) * 128;
      const r = 0.6 + pseudoRand(i * 11.3) * 1.4;
      const tone = pseudoRand(i * 5.9);
      if (tone > 0.62) {
        sctx.fillStyle = 'rgba(246, 224, 184, 0.22)';
      } else if (tone > 0.3) {
        sctx.fillStyle = 'rgba(58, 38, 22, 0.16)';
      } else {
        sctx.fillStyle = 'rgba(130, 96, 62, 0.18)';
      }
      sctx.beginPath();
      sctx.arc(x, y, r, 0, Math.PI * 2);
      sctx.fill();
    }
  }

  // 2. Natural meadow turf grain tile (128x128)
  const grassCanvas = document.createElement('canvas');
  grassCanvas.width = 128;
  grassCanvas.height = 128;
  const gctx = grassCanvas.getContext('2d');
  if (gctx) {
    gctx.clearRect(0, 0, 128, 128);
    for (let i = 0; i < 280; i++) {
      const x = pseudoRand(i * 4.3 + 91) * 128;
      const y = pseudoRand(i * 6.9 + 33) * 128;
      const h = 2.5 + pseudoRand(i * 9.1) * 5;
      const lean = (pseudoRand(i * 2.7) - 0.5) * 3;
      gctx.strokeStyle =
        pseudoRand(i * 8.2) > 0.5
          ? 'rgba(116, 178, 108, 0.15)'
          : 'rgba(10, 32, 18, 0.18)';
      gctx.lineWidth = 1;
      gctx.beginPath();
      gctx.moveTo(x, y);
      gctx.lineTo(x + lean, y - h);
      gctx.stroke();
    }
  }

  // 3. Subtle woodgrain tile (96x32)
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 96;
  woodCanvas.height = 32;
  const wctx = woodCanvas.getContext('2d');
  if (wctx) {
    wctx.clearRect(0, 0, 96, 32);
    for (let y = 0; y < 32; y += 3) {
      wctx.strokeStyle =
        y % 6 === 0 ? 'rgba(32, 18, 10, 0.16)' : 'rgba(255, 224, 186, 0.08)';
      wctx.lineWidth = 1;
      wctx.beginPath();
      wctx.moveTo(0, y);
      wctx.bezierCurveTo(
        32,
        y + (pseudoRand(y) - 0.5) * 2.4,
        64,
        y + (pseudoRand(y + 17) - 0.5) * 2.4,
        96,
        y
      );
      wctx.stroke();
    }
  }

  const created: CachedTextures = {
    sandPattern: ctx.createPattern(sandCanvas, 'repeat'),
    grassPattern: ctx.createPattern(grassCanvas, 'repeat'),
    woodPattern: ctx.createPattern(woodCanvas, 'repeat'),
  };
  textureCache.set(ctx, created);
  return created;
}

/**
 * Draw a soft, multi-lobe volumetric morning cloud with warm sunlit underside.
 */
export function drawVolumetricCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  alpha = 0.62
): void {
  ctx.save();
  ctx.translate(x, y);

  // Main upper bright body
  const topGrad = ctx.createLinearGradient(0, -height * 0.7, 0, height * 0.5);
  topGrad.addColorStop(0, `rgba(255, 252, 245, ${alpha})`);
  topGrad.addColorStop(0.65, `rgba(246, 236, 220, ${alpha * 0.78})`);
  topGrad.addColorStop(1, `rgba(218, 198, 174, 0)`);

  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, width * 0.52, height * 0.5, 0, 0, Math.PI * 2);
  ctx.ellipse(-width * 0.28, height * 0.08, width * 0.3, height * 0.38, 0, 0, Math.PI * 2);
  ctx.ellipse(width * 0.27, height * 0.1, width * 0.28, height * 0.34, 0, 0, Math.PI * 2);
  ctx.ellipse(-width * 0.08, -height * 0.18, width * 0.24, height * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm rim glow along sunlit underside
  ctx.fillStyle = `rgba(255, 228, 184, ${alpha * 0.28})`;
  ctx.beginPath();
  ctx.ellipse(width * 0.08, height * 0.14, width * 0.4, height * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draw subtle diagonal golden-hour sunbeams across the horizon.
 */
export function drawSunShafts(
  ctx: CanvasRenderingContext2D,
  sunX: number,
  sunY: number,
  groundY: number,
  time: number
): void {
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const spread = (i - 1.5) * 145 + Math.sin(time * 0.35 + i * 1.4) * 18;
    const beamW = 55 + (i % 2) * 32;
    const grad = ctx.createLinearGradient(sunX, sunY, sunX + spread - 120, groundY);
    grad.addColorStop(0, 'rgba(255, 238, 196, 0.12)');
    grad.addColorStop(0.55, 'rgba(255, 226, 168, 0.045)');
    grad.addColorStop(1, 'rgba(255, 226, 168, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(sunX - 10, sunY);
    ctx.lineTo(sunX + 18, sunY);
    ctx.lineTo(sunX + spread - 120 + beamW, groundY);
    ctx.lineTo(sunX + spread - 120 - beamW, groundY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draw a tapered anatomical segment (quadrilateral with rounded caps) between two points.
 * Much closer to real equine muscle & bone anatomy than uniform lineWidth strokes.
 */
export function drawTaperedSegment(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r0: number,
  r1: number,
  fill: string | CanvasGradient
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 0.001) return;
  const nx = -dy / len;
  const ny = dx / len;
  const ang = Math.atan2(dy, dx);

  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x0 + nx * r0, y0 + ny * r0);
  ctx.lineTo(x1 + nx * r1, y1 + ny * r1);
  ctx.arc(x1, y1, r1, ang + Math.PI * 0.5, ang - Math.PI * 0.5, true);
  ctx.lineTo(x0 - nx * r0, y0 - ny * r0);
  ctx.arc(x0, y0, r0, ang - Math.PI * 0.5, ang + Math.PI * 0.5, true);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draw subtle cinematic edge vignette matching Academy Berkuda's dark-editorial landing page.
 */
export function drawAtmosphericVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  strength = 0.28
): void {
  ctx.save();
  const maxR = Math.hypot(width, height) * 0.62;
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.46,
    maxR * 0.42,
    width * 0.5,
    height * 0.5,
    maxR
  );
  vig.addColorStop(0, 'rgba(6, 12, 9, 0)');
  vig.addColorStop(1, `rgba(6, 12, 9, ${strength})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

/**
 * Draw a conifer pine silhouette with layered branches for mountain ridges & paddock borders.
 */
export function drawPineTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  height: number,
  baseColor: string,
  highlightColor?: string
): void {
  const halfW = height * 0.26;
  ctx.fillStyle = baseColor;
  ctx.beginPath();
  ctx.moveTo(x, baseY - height);
  ctx.lineTo(x + halfW * 0.62, baseY - height * 0.58);
  ctx.lineTo(x + halfW * 0.3, baseY - height * 0.6);
  ctx.lineTo(x + halfW * 0.85, baseY - height * 0.32);
  ctx.lineTo(x + halfW * 0.45, baseY - height * 0.34);
  ctx.lineTo(x + halfW, baseY - height * 0.08);
  ctx.lineTo(x - halfW, baseY - height * 0.08);
  ctx.lineTo(x - halfW * 0.45, baseY - height * 0.34);
  ctx.lineTo(x - halfW * 0.85, baseY - height * 0.32);
  ctx.lineTo(x - halfW * 0.3, baseY - height * 0.6);
  ctx.lineTo(x - halfW * 0.62, baseY - height * 0.58);
  ctx.closePath();
  ctx.fill();

  if (highlightColor) {
    ctx.fillStyle = highlightColor;
    ctx.beginPath();
    ctx.moveTo(x, baseY - height);
    ctx.lineTo(x + halfW * 0.62, baseY - height * 0.58);
    ctx.lineTo(x + halfW * 0.3, baseY - height * 0.6);
    ctx.lineTo(x + halfW * 0.85, baseY - height * 0.32);
    ctx.lineTo(x + halfW * 0.1, baseY - height * 0.32);
    ctx.lineTo(x, baseY - height * 0.08);
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * Draw a natural oak / broadleaf tree with shadowed underside and sunlit crown.
 */
export function drawOakTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  darkColor: string,
  midColor: string,
  sunColor: string
): void {
  // Trunk
  ctx.fillStyle = '#332218';
  ctx.fillRect(x - 3.5 * scale, baseY - 26 * scale, 7 * scale, 28 * scale);

  // Underside shadow canopy
  ctx.fillStyle = darkColor;
  ctx.beginPath();
  ctx.ellipse(x, baseY - 28 * scale, 22 * scale, 15 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 13 * scale, baseY - 24 * scale, 13 * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 14 * scale, baseY - 24 * scale, 13 * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mid canopy volume
  ctx.fillStyle = midColor;
  ctx.beginPath();
  ctx.ellipse(x + 1 * scale, baseY - 33 * scale, 18 * scale, 13 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 10 * scale, baseY - 29 * scale, 11 * scale, 9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden morning sunlit rim on top-right crown
  ctx.fillStyle = sunColor;
  ctx.beginPath();
  ctx.ellipse(x + 7 * scale, baseY - 37 * scale, 12 * scale, 7 * scale, -0.2, 0, Math.PI * 2);
  ctx.fill();
}
