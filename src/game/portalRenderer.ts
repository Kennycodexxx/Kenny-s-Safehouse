import type { ChapterTheme } from './types';

export interface PortalRenderParams {
  ctx: CanvasRenderingContext2D;
  portalX: number;
  portalY: number;
  dotX: number;
  dotY: number;
  simTime: number;
  act: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  isGreatAperture: boolean;
  theme: ChapterTheme;
  proximity: number;
  captureProgress: number;
  prefersReducedMotion: boolean;
  lockedSealsRemaining?: number;
  lockedSealsTotal?: number;
}

export function computePortalProximity(
  dotX: number,
  dotY: number,
  portalX: number,
  portalY: number,
  maxRange = 240,
): number {
  const dist = Math.hypot(dotX - portalX, dotY - portalY);
  if (dist >= maxRange) return 0;
  const linear = 1 - dist / maxRange;
  return linear * linear * (3 - 2 * linear);
}

// === STATIC 4D POLYTOPE TOPOLOGY (ZERO PER-FRAME ALLOCATION) ===
type Vec4 = readonly [number, number, number, number];
type EdgePair = readonly [number, number];

// 4D 16-Cell Orthoplex (8 vertices, 24 edges — dual of the Tesseract)
const ORTHOPLEX_VERTS: Vec4[] = [
  [1, 0, 0, 0],
  [-1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, -1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, -1, 0],
  [0, 0, 0, 1],
  [0, 0, 0, -1],
];

const ORTHOPLEX_EDGES: EdgePair[] = (() => {
  const edges: EdgePair[] = [];
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) {
      // Connect all pairs except opposite poles (0-1, 2-3, 4-5, 6-7)
      if ((i ^ 1) !== j) {
        edges.push([i, j]);
      }
    }
  }
  return edges;
})();

interface Projected4DPoint {
  x: number;
  y: number;
  depth: number;
}

function project4DVertex(
  v: Vec4,
  scale: number,
  aXW: number,
  aYZ: number,
  aXZ: number,
  aZW: number,
): Projected4DPoint {
  let x = v[0];
  let y = v[1];
  let z = v[2];
  let w = v[3];

  // Rotate XW
  const cXW = Math.cos(aXW);
  const sXW = Math.sin(aXW);
  const nx1 = x * cXW - w * sXW;
  const nw1 = x * sXW + w * cXW;
  x = nx1;
  w = nw1;

  // Rotate YZ
  const cYZ = Math.cos(aYZ);
  const sYZ = Math.sin(aYZ);
  const ny1 = y * cYZ - z * sYZ;
  const nz1 = y * sYZ + z * cYZ;
  y = ny1;
  z = nz1;

  // Rotate XZ
  const cXZ = Math.cos(aXZ);
  const sXZ = Math.sin(aXZ);
  const nx2 = x * cXZ - z * sXZ;
  const nz2 = x * sXZ + z * cXZ;
  x = nx2;
  z = nz2;

  // Rotate ZW
  const cZW = Math.cos(aZW);
  const sZW = Math.sin(aZW);
  const nz3 = z * cZW - w * sZW;
  const nw3 = z * sZW + w * cZW;
  z = nz3;
  w = nw3;

  const wDist = 2.65;
  const p4 = wDist / Math.max(0.65, wDist - w);
  const x3 = x * p4;
  const y3 = y * p4;
  const z3 = z * p4;

  const zDist = 3.2;
  const p3 = zDist / Math.max(0.7, zDist - z3);

  return {
    x: x3 * p3 * scale,
    y: y3 * p3 * scale,
    depth: (w + z) * 0.25, // Roughly -0.7..+0.7 for depth shading
  };
}

function drawProjected4DPolytope(
  ctx: CanvasRenderingContext2D,
  verts: readonly Vec4[],
  edges: readonly EdgePair[],
  scale: number,
  aXW: number,
  aYZ: number,
  aXZ: number,
  aZW: number,
  frontColor: string,
  backColor: string,
  nodeColor: string,
  baseAlpha: number,
  lineWidth: number,
  drawNodes: boolean,
): void {
  const projected = verts.map((v) =>
    project4DVertex(v, scale, aXW, aYZ, aXZ, aZW),
  );

  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < edges.length; i++) {
    const [ia, ib] = edges[i];
    const a = projected[ia];
    const b = projected[ib];
    const avgDepth = (a.depth + b.depth) * 0.5;
    const depthFactor = Math.max(0.28, Math.min(1, 0.65 + avgDepth * 0.45));
    ctx.globalAlpha = baseAlpha * depthFactor;
    ctx.strokeStyle = avgDepth >= 0 ? frontColor : backColor;
    ctx.lineWidth = lineWidth * (0.72 + depthFactor * 0.45);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  if (drawNodes) {
    for (let i = 0; i < projected.length; i++) {
      const p = projected[i];
      const depthFactor = Math.max(0.35, Math.min(1, 0.7 + p.depth * 0.4));
      ctx.globalAlpha = baseAlpha * depthFactor;
      ctx.fillStyle = nodeColor;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.15 + depthFactor * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawDiamondGlyph(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.lineTo(radius * 0.62, 0);
  ctx.lineTo(0, radius);
  ctx.lineTo(-radius * 0.62, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderAdvancedSovereignPortal({
  ctx,
  portalX,
  portalY,
  dotX,
  dotY,
  simTime,
  act,
  isGreatAperture,
  theme,
  proximity,
  captureProgress,
  prefersReducedMotion,
  lockedSealsRemaining = 0,
  lockedSealsTotal = 0,
}: PortalRenderParams): void {
  const isAct4 = act === 4;
  const isAct5 = act === 5;
  const isAct6 = act === 6;
  const isAct7 = act === 7;
  const isHigherOrder = act >= 4;
  const isLocked = lockedSealsRemaining > 0;
  const animTime = prefersReducedMotion ? 0 : Math.max(0, simTime);
  const energy = Math.max(
    0,
    Math.min(1.8, (isLocked ? 0.15 : proximity * 0.95) + captureProgress * 1.45),
  );
  const pulse = prefersReducedMotion
    ? 0
    : Math.sin(animTime * (3.6 + energy * 2.8)) * 0.045;

  const baseRadius = Math.max(
    12,
    (isGreatAperture ? 44 : isHigherOrder ? 39 : 36) *
      (1 + Math.max(0, proximity) * 0.14 + pulse),
  );
  const spinRate = isLocked ? 0.45 : 1 + proximity * 1.25 + captureProgress * 3.8;

  // Curated chromatic architecture per Sovereign Act
  const primaryColor = isGreatAperture
    ? '#FDE68A'
    : isAct7
      ? '#38BDF8'
      : isAct6
        ? '#C084FC'
        : isAct5
          ? '#F43F5E'
          : isAct4
            ? '#67E8F9'
            : '#FBBF24';
  const secondaryColor = isGreatAperture
    ? '#F59E0B'
    : isAct7
      ? '#F59E0B'
      : isAct6
        ? '#22D3EE'
        : isAct5
          ? '#0F172A'
          : isAct4
            ? '#34D399'
            : '#C084FC';
  const tertiaryColor = isGreatAperture
    ? '#E879F9'
    : isAct7
      ? '#34D399'
      : isAct6
        ? '#FDE047'
        : isAct5
          ? '#FB7185'
          : isAct4
            ? '#E879F9'
            : '#38BDF8';
  const crownGold = isAct7 ? '#FBBF24' : isAct6 ? '#FDE047' : isAct5 ? '#FDA4AF' : isAct4 ? '#FDE047' : '#FEF08A';
  const coreVoid = isAct5 ? '#0F172A' : isAct4 || isAct6 || isAct7 ? '#030712' : '#05030D';

  // 1. Resonant Plaza Ground Pool + Concentric Harmonic Floor Ripples
  ctx.save();
  const floorY = portalY + (isGreatAperture ? 50 : isHigherOrder ? 44 : 40);
  const floorW = Math.max(4, baseRadius * (1.95 + energy * 0.42));
  const floorGrad = ctx.createRadialGradient(
    portalX,
    floorY,
    2,
    portalX,
    floorY,
    floorW,
  );
  floorGrad.addColorStop(
    0,
    isAct7
      ? 'rgba(56, 189, 248, 0.48)'
      : isAct6
        ? 'rgba(192, 132, 252, 0.48)'
        : isAct5
          ? 'rgba(244, 63, 94, 0.4)'
          : isAct4
            ? 'rgba(103, 232, 249, 0.46)'
            : isGreatAperture
              ? 'rgba(251, 191, 36, 0.48)'
              : 'rgba(192, 132, 252, 0.42)',
  );
  floorGrad.addColorStop(
    0.55,
    isAct7
      ? 'rgba(245, 158, 11, 0.18)'
      : isAct6
        ? 'rgba(34, 211, 238, 0.18)'
        : isAct5
          ? 'rgba(15, 23, 42, 0.18)'
          : isAct4
            ? 'rgba(52, 211, 153, 0.16)'
            : 'rgba(245, 158, 11, 0.16)',
  );
  floorGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.55 + energy * 0.3;
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.ellipse(portalX, floorY, Math.max(0.01, floorW), 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Floor harmonic standing waves
  for (let r = 0; r < 2; r++) {
    const rawPhase = animTime * 0.65 + r * 0.5;
    const wavePhase = prefersReducedMotion
      ? 0.4 + r * 0.3
      : ((rawPhase % 1) + 1) % 1;
    const rx = Math.max(0.5, floorW * (0.38 + wavePhase * 0.62));
    const ry = Math.max(0.5, 4 + wavePhase * 7);
    ctx.globalAlpha = Math.max(0, (1 - wavePhase) * (0.35 + energy * 0.25));
    ctx.strokeStyle = r === 0 ? primaryColor : tertiaryColor;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.ellipse(portalX, floorY, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Volumetric Multi-Chromatic Continuum Halo
  const haloRadius = baseRadius * (2.9 + energy * 0.65);
  const outerGlow = ctx.createRadialGradient(
    portalX,
    portalY,
    baseRadius * 0.2,
    portalX,
    portalY,
    haloRadius,
  );
  outerGlow.addColorStop(
    0,
    isGreatAperture
      ? 'rgba(253, 230, 138, 0.85)'
      : isAct4
        ? 'rgba(103, 232, 249, 0.72)'
        : 'rgba(251, 191, 36, 0.68)',
  );
  outerGlow.addColorStop(
    0.34,
    isAct4 ? 'rgba(52, 211, 153, 0.28)' : 'rgba(192, 132, 252, 0.26)',
  );
  outerGlow.addColorStop(
    0.66,
    isAct4 ? 'rgba(232, 121, 249, 0.14)' : 'rgba(56, 189, 248, 0.13)',
  );
  outerGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = outerGlow;
  ctx.beginPath();
  ctx.arc(portalX, portalY, haloRadius, 0, Math.PI * 2);
  ctx.fill();

  // 3. Dimensional Proximity Tethers + Micro-Arc Lightning toward Dot
  if (!prefersReducedMotion && proximity > 0.12 && captureProgress <= 0.01) {
    const dx = dotX - portalX;
    const dy = dotY - portalY;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const dirX = dx / dist;
    const dirY = dy / dist;
    const perpX = -dirY;
    const perpY = dirX;
    const tetherAlpha = Math.min(0.82, (proximity - 0.12) * 0.95);
    const tetherCount = isAct4 ? 5 : 4;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let tIdx = 0; tIdx < tetherCount; tIdx++) {
      const sign = tIdx % 2 === 0 ? 1 : -1;
      const spread = 6 + (tIdx >> 1) * 7;
      const wave =
        Math.sin(animTime * (4.8 + tIdx * 1.15) + tIdx * 1.7) *
        (10 + proximity * 16) *
        sign;
      const startX =
        portalX + dirX * (baseRadius * 0.85) + perpX * (sign * spread);
      const startY =
        portalY + dirY * (baseRadius * 0.85) + perpY * (sign * spread);
      const endX = portalX + dirX * Math.max(12, dist - 10);
      const endY = portalY + dirY * Math.max(12, dist - 10);
      const ctrlX = (startX + endX) * 0.5 + perpX * wave;
      const ctrlY = (startY + endY) * 0.5 + perpY * wave;

      const grad = ctx.createLinearGradient(startX, startY, endX, endY);
      grad.addColorStop(
        0,
        tIdx % 3 === 0
          ? primaryColor
          : tIdx % 3 === 1
            ? secondaryColor
            : tertiaryColor,
      );
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = tetherAlpha * (0.62 - tIdx * 0.08);
      ctx.strokeStyle = grad;
      ctx.lineWidth = tIdx === 0 ? 1.8 : 1.25;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
      ctx.stroke();
    }

    // Precision jagged plasma micro-arc when Dot enters close resonance
    if (proximity > 0.42) {
      const arcStrength = Math.min(1, (proximity - 0.42) / 0.58);
      const segs = 7;
      ctx.globalAlpha = arcStrength * 0.72;
      ctx.strokeStyle = crownGold;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let s = 0; s <= segs; s++) {
        const frac = s / segs;
        const along = baseRadius * 0.8 + (dist - baseRadius * 0.8 - 8) * frac;
        const jitter =
          s === 0 || s === segs
            ? 0
            : Math.sin(animTime * 28 + s * 4.3) * (6 * (1 - Math.abs(frac - 0.5)));
        const px = portalX + dirX * along + perpX * jitter;
        const py = portalY + dirY * along + perpY * jitter;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(portalX, portalY);

  // 4. Capture Sequence Shockwaves & Radial Starburst Rays
  if (captureProgress > 0 && !prefersReducedMotion) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) {
      const st = Math.max(0, Math.min(1, captureProgress * 1.35 - s * 0.18));
      if (st <= 0 || st >= 1) continue;
      const ringR = baseRadius * (0.85 + st * 2.9);
      ctx.globalAlpha = (1 - st) * 0.85;
      ctx.strokeStyle =
        s === 0 ? primaryColor : s === 1 ? crownGold : tertiaryColor;
      ctx.lineWidth = 3.0 * (1 - st * 0.65);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
    }

    const rayBurst = Math.sin(captureProgress * Math.PI);
    if (rayBurst > 0.02) {
      const rayCount = isAct4 ? 16 : 12;
      for (let i = 0; i < rayCount; i++) {
        const ang = (i / rayCount) * Math.PI * 2 + animTime * 2.4;
        const rIn = baseRadius * 0.3;
        const rOut = baseRadius * (1.5 + rayBurst * 1.6);
        ctx.globalAlpha = rayBurst * 0.52;
        ctx.strokeStyle = i % 2 === 0 ? primaryColor : crownGold;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * rIn, Math.sin(ang) * rIn);
        ctx.lineTo(Math.cos(ang) * rOut, Math.sin(ang) * rOut);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 5. Outer Precision Astrolabe Stargate Dial + Locking Vernier Pointers
  const dialR = baseRadius * 1.44;
  ctx.save();
  ctx.rotate(animTime * 0.22 * spinRate);
  ctx.globalAlpha = 0.34 + energy * 0.22;
  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.arc(0, 0, dialR, 0, Math.PI * 2);
  ctx.stroke();

  const tickCount = isAct4 ? 36 : 24;
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2;
    const isMajor = i % 3 === 0;
    const innerTick = dialR - (isMajor ? 6.5 : 3.2);
    const outerTick = dialR + (isMajor ? 2.5 : 0.8);
    ctx.globalAlpha = (isMajor ? 0.68 : 0.32) + energy * 0.16;
    ctx.strokeStyle = isMajor ? crownGold : secondaryColor;
    ctx.lineWidth = isMajor ? 1.45 : 0.9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * innerTick, Math.sin(a) * innerTick);
    ctx.lineTo(Math.cos(a) * outerTick, Math.sin(a) * outerTick);
    ctx.stroke();
  }

  // 4 Cardinal Astrolabe Vernier Pointers (slide inward as Dot approaches)
  const lockSlide = proximity * 4.5 + captureProgress * 8;
  for (let q = 0; q < 4; q++) {
    const qa = (q * Math.PI) / 2;
    const px = Math.cos(qa) * (dialR + 4 - lockSlide);
    const py = Math.sin(qa) * (dialR + 4 - lockSlide);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = q % 2 === 0 ? crownGold : primaryColor;
    drawDiamondGlyph(ctx, px, py, 3.6, qa);
  }
  ctx.restore();

  // 6. Act IV / V / VI / Great Aperture 4D 16-Cell Orthoplex Crystal Core
  if (isHigherOrder || isGreatAperture) {
    const tRot = animTime * 0.58 * spinRate;
    drawProjected4DPolytope(
      ctx,
      ORTHOPLEX_VERTS,
      ORTHOPLEX_EDGES,
      baseRadius * 1.18,
      -tRot * 0.88 + Math.PI * 0.25,
      tRot * 0.62,
      -tRot * 0.5,
      tRot * 0.95,
      crownGold,
      secondaryColor,
      '#FFFFFF',
      0.66 + energy * 0.22,
      1.35,
      true,
    );
  }

  // 7. Segmented Counter-Rotating Gyroscopic Energy Chambers
  const gyroSpecs = isAct4
    ? [
        { rx: 1.18, ry: 0.44, speed: 1.35, offset: 0.2, color: primaryColor, dash: [14, 7] },
        { rx: 1.08, ry: 0.52, speed: -1.7, offset: 1.15, color: tertiaryColor, dash: [10, 6] },
        { rx: 0.96, ry: 0.66, speed: 2.05, offset: 2.1, color: secondaryColor, dash: [] },
        { rx: 0.86, ry: 0.38, speed: -2.4, offset: 0.75, color: crownGold, dash: [7, 5] },
      ]
    : [
        { rx: 1.12, ry: 0.46, speed: 1.25, offset: 0.15, color: primaryColor, dash: [12, 7] },
        { rx: 1.0, ry: 0.58, speed: -1.6, offset: 1.2, color: secondaryColor, dash: [] },
        { rx: 0.88, ry: 0.4, speed: 1.95, offset: 2.25, color: tertiaryColor, dash: [8, 5] },
      ];

  for (let g = 0; g < gyroSpecs.length; g++) {
    const spec = gyroSpecs[g];
    ctx.save();
    ctx.rotate(animTime * spec.speed * spinRate * 0.55 + spec.offset);
    ctx.scale(1, spec.ry);
    ctx.strokeStyle = spec.color;
    ctx.globalAlpha = 0.78 + energy * 0.14;
    ctx.lineWidth = g === 0 ? 2.1 : 1.65;
    if (spec.dash.length > 0) {
      ctx.setLineDash(spec.dash);
    }
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius * spec.rx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Bright orbital bead riding each gyroscopic track
    const beadAngle = animTime * spec.speed * 1.4 + g * 1.6;
    const bx = Math.cos(beadAngle) * baseRadius * spec.rx;
    const by = Math.sin(beadAngle) * baseRadius * spec.rx;
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 8. Dark Event Horizon + Chromatic Plasma Rim
  const horizonR = baseRadius * (0.68 + captureProgress * 0.16);
  const horizonGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, horizonR);
  horizonGrad.addColorStop(0, coreVoid);
  horizonGrad.addColorStop(0.62, coreVoid);
  horizonGrad.addColorStop(
    0.86,
    isAct4 ? 'rgba(52, 211, 153, 0.74)' : 'rgba(192, 132, 252, 0.68)',
  );
  horizonGrad.addColorStop(
    0.95,
    isAct4 ? 'rgba(103, 232, 249, 0.85)' : 'rgba(251, 191, 36, 0.82)',
  );
  horizonGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = horizonGrad;
  ctx.beginPath();
  ctx.arc(0, 0, horizonR, 0, Math.PI * 2);
  ctx.fill();

  // 9. Articulated Geometric Iris / Aperture Blades around the Event Horizon
  const bladeCount = isAct4 ? 8 : 6;
  const irisOpen = 0.35 + proximity * 0.38 + captureProgress * 0.45;
  ctx.save();
  ctx.rotate(-animTime * 0.42 * spinRate);
  for (let b = 0; b < bladeCount; b++) {
    const ba = (b / bladeCount) * Math.PI * 2;
    ctx.save();
    ctx.rotate(ba);
    ctx.globalAlpha = 0.62 + energy * 0.2;
    ctx.strokeStyle = b % 2 === 0 ? crownGold : primaryColor;
    ctx.lineWidth = 1.3;
    const rOuter = horizonR * 0.92;
    const rInner = horizonR * (0.42 + irisOpen * 0.26);
    const sweep = 0.28 + irisOpen * 0.15;
    ctx.beginPath();
    ctx.moveTo(rOuter, 0);
    ctx.lineTo(Math.cos(sweep) * rInner, Math.sin(sweep) * rInner);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // 10. Dual-Layer Swirling Accretion Vortex (Additive Light + Crisp Ink Filaments)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const armCount = isAct4 ? 6 : 5;
  for (let a = 0; a < armCount; a++) {
    const armPhase = (a / armCount) * Math.PI * 2 + animTime * 2.05 * spinRate;
    ctx.save();
    ctx.rotate(armPhase);
    ctx.scale(1, 0.78);
    ctx.strokeStyle =
      a % 3 === 0 ? primaryColor : a % 3 === 1 ? secondaryColor : tertiaryColor;
    ctx.globalAlpha = 0.68 + energy * 0.22;
    ctx.lineWidth = isGreatAperture ? 2.5 : isAct4 ? 2.2 : 1.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const steps = 18;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const r = baseRadius * (0.98 - t * 0.72);
      const theta = t * Math.PI * 1.28;
      const x = Math.cos(theta) * r;
      const y = Math.sin(theta) * r;
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // 11. Orbiting Sovereign Crystal Prism Satellites + Energy Links
  const satCount = isAct4 ? 6 : 4;
  const satOrbitR = baseRadius * (1.52 + (isGreatAperture ? 0.08 : 0));
  ctx.save();
  for (let s = 0; s < satCount; s++) {
    const satAng =
      (s / satCount) * Math.PI * 2 + animTime * (isAct4 ? 0.68 : 0.54) * spinRate;
    const bob = prefersReducedMotion
      ? 0
      : Math.sin(animTime * 2.8 + s * 1.4) * 3.5;
    const sx = Math.cos(satAng) * (satOrbitR + bob);
    const sy = Math.sin(satAng) * (satOrbitR + bob) * 0.88;

    // Subtle energy link back to horizon edge
    ctx.globalAlpha = 0.24 + energy * 0.22;
    ctx.strokeStyle = s % 2 === 0 ? primaryColor : tertiaryColor;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(Math.cos(satAng) * horizonR * 0.85, Math.sin(satAng) * horizonR * 0.85);
    ctx.lineTo(sx, sy);
    ctx.stroke();

    // Glowing prism satellite diamond
    ctx.globalAlpha = 0.94;
    ctx.fillStyle = s % 2 === 0 ? crownGold : primaryColor;
    drawDiamondGlyph(ctx, sx, sy, isAct4 ? 4.4 : 3.8, satAng + Math.PI * 0.5);

    ctx.globalAlpha = 0.42;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(sx, sy, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 12. High-Density Inward-Spiraling Dimensional Motes
  const moteCount = isAct4 ? 22 : 16;
  for (let m = 0; m < moteCount; m++) {
    const rawCycle =
      animTime * (0.55 + proximity * 0.5 + captureProgress * 1.05) +
      m / moteCount;
    const cycle = prefersReducedMotion
      ? (m / moteCount) % 1
      : ((rawCycle % 1) + 1) % 1;
    const radial = baseRadius * (1.56 * (1 - cycle) + 0.1);
    const theta = m * 2.17 + cycle * Math.PI * 3.2 + animTime * 0.95;
    const mx = Math.cos(theta) * radial;
    const my = Math.sin(theta) * radial * 0.85;
    const moteAlpha = Math.sin(cycle * Math.PI) * (0.72 + energy * 0.24);
    if (moteAlpha <= 0.02) continue;

    ctx.fillStyle =
      m % 3 === 0
        ? '#FFFFFF'
        : m % 3 === 1
          ? primaryColor
          : tertiaryColor;
    ctx.globalAlpha = Math.min(1, moteAlpha);
    ctx.beginPath();
    ctx.arc(mx, my, 1.2 + (1 - cycle) * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 13. Central Singularity Star Core + Capture Bloom
  const captureFlash =
    captureProgress > 0 ? Math.sin(captureProgress * Math.PI) * 14 : 0;
  const centerR = (isGreatAperture ? 10 : isAct4 ? 8.2 : 7.0) + captureFlash;
  const centerGrad = ctx.createRadialGradient(0, 0, 0.5, 0, 0, centerR * 2.1);
  centerGrad.addColorStop(0, '#FFFFFF');
  centerGrad.addColorStop(0.38, isGreatAperture ? '#FEF3C7' : primaryColor);
  centerGrad.addColorStop(0.7, isAct4 ? secondaryColor : tertiaryColor);
  centerGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = centerGrad;
  ctx.beginPath();
  ctx.arc(0, 0, centerR * 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Crisp 4-point star flare inside the singularity core
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.rotate(animTime * 0.75);
  ctx.fillStyle = '#FFFFFF';
  ctx.globalAlpha = 0.75 + energy * 0.2;
  const flareLen = centerR * (1.25 + captureProgress * 0.9);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const b = a + Math.PI / 4;
    if (i === 0) ctx.moveTo(Math.cos(a) * flareLen, Math.sin(a) * flareLen);
    else ctx.lineTo(Math.cos(a) * flareLen, Math.sin(a) * flareLen);
    ctx.lineTo(Math.cos(b) * (flareLen * 0.16), Math.sin(b) * (flareLen * 0.16));
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 14. Seal-Locked Containment Cage when portalLockedBySeals awaits Seal Pylons
  if (isLocked) {
    ctx.save();
    ctx.rotate(-animTime * 0.35);
    const cageR = baseRadius * 1.32;
    ctx.strokeStyle = '#F43F5E';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 5]);
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, cageR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const sides = Math.max(4, lockedSealsTotal || 4);
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      const sx = Math.cos(a) * cageR;
      const sy = Math.sin(a) * cageR;
      ctx.fillStyle = i < lockedSealsRemaining ? '#F43F5E' : '#34D399';
      ctx.beginPath();
      ctx.arc(sx, sy, i < lockedSealsRemaining ? 4.2 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FECDD3';
    ctx.fillText(`SEALED (${lockedSealsRemaining})`, 0, -baseRadius * 1.56);
    ctx.restore();
  }

  // Preserve theme reference cleanly if subtle accent needed
  void theme;

  ctx.restore();
}

export function renderStagePortal(params: PortalRenderParams): void {
  const {
    ctx,
    portalX,
    portalY,
    dotX,
    dotY,
    simTime,
    act,
    isGreatAperture,
    theme,
    proximity,
    captureProgress,
    prefersReducedMotion,
  } = params;
  const animTime = prefersReducedMotion ? 0 : Math.max(0, simTime);

  // Act I retains the clean flat-plane portal silhouette
  if (act < 2) {
    const radius = isGreatAperture ? 34 : 26;
    const glow = ctx.createRadialGradient(
      portalX,
      portalY,
      4,
      portalX,
      portalY,
      radius * 2.1,
    );
    glow.addColorStop(
      0,
      isGreatAperture ? 'rgba(251, 191, 36, 0.8)' : theme.dotGlow,
    );
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(portalX, portalY, radius * 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(portalX, portalY);
    for (let r = 0; r < (isGreatAperture ? 3 : 2); r++) {
      ctx.save();
      ctx.rotate(animTime * (r % 2 === 0 ? 1.1 : -1.5) + r);
      ctx.scale(1, 0.55 + r * 0.16);
      ctx.strokeStyle = isGreatAperture ? '#FDE68A' : theme.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1, radius - r * 5), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = isGreatAperture ? '#FFFBEB' : theme.accent;
    ctx.beginPath();
    ctx.arc(0, 0, isGreatAperture ? 10 : 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Act III & Act IV use the advanced Astrolabe Continuum Portal
  if (act >= 3) {
    renderAdvancedSovereignPortal(params);
    return;
  }

  // === ACT II HIGHER-DIMENSIONAL INK APERTURE ===
  const energy = Math.max(
    0,
    Math.min(1.5, proximity * 0.85 + captureProgress * 1.25),
  );
  const pulse = prefersReducedMotion
    ? 0
    : Math.sin(animTime * (3.2 + energy * 2.4)) * 0.05;
  const baseRadius = Math.max(
    10,
    (isGreatAperture ? 38 : 30) * (1 + Math.max(0, proximity) * 0.12 + pulse),
  );
  const spinRate = 1 + proximity * 1.1 + captureProgress * 3.4;

  const primaryStroke = isGreatAperture ? '#FDE68A' : theme.accent;
  const secondaryStroke = isGreatAperture ? '#FBBF24' : '#38BDF8';
  const coreVoid = '#060A16';

  // 1. Soft elliptical light cast onto the Final Portal Plaza beneath the portal
  ctx.save();
  const floorY = portalY + (isGreatAperture ? 42 : 35);
  const floorW = Math.max(4, baseRadius * (1.65 + energy * 0.35));
  const floorGrad = ctx.createRadialGradient(
    portalX,
    floorY,
    2,
    portalX,
    floorY,
    floorW,
  );
  floorGrad.addColorStop(
    0,
    isGreatAperture ? 'rgba(251, 191, 36, 0.36)' : theme.dotGlow,
  );
  floorGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.42 + energy * 0.28;
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.ellipse(portalX, floorY, floorW, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Atmospheric volumetric halo
  const haloRadius = baseRadius * (2.55 + energy * 0.6);
  const outerGlow = ctx.createRadialGradient(
    portalX,
    portalY,
    baseRadius * 0.25,
    portalX,
    portalY,
    haloRadius,
  );
  outerGlow.addColorStop(
    0,
    isGreatAperture ? 'rgba(253, 230, 138, 0.78)' : theme.dotGlow,
  );
  outerGlow.addColorStop(
    0.42,
    isGreatAperture
      ? 'rgba(245, 158, 11, 0.28)'
      : 'rgba(56, 189, 248, 0.16)',
  );
  outerGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = outerGlow;
  ctx.beginPath();
  ctx.arc(portalX, portalY, haloRadius, 0, Math.PI * 2);
  ctx.fill();

  // 3. Dimensional proximity tether filaments reaching softly toward Dot
  if (!prefersReducedMotion && proximity > 0.18 && captureProgress <= 0.01) {
    const dx = dotX - portalX;
    const dy = dotY - portalY;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const dirX = dx / dist;
    const dirY = dy / dist;
    const perpX = -dirY;
    const perpY = dirX;
    const tetherAlpha = Math.min(0.65, (proximity - 0.18) * 0.85);

    ctx.save();
    for (let tIdx = 0; tIdx < 2; tIdx++) {
      const sign = tIdx % 2 === 0 ? 1 : -1;
      const wave =
        Math.sin(animTime * (4.2 + tIdx * 1.1) + tIdx * 1.9) *
        (10 + proximity * 14) *
        sign;
      const startX = portalX + dirX * (baseRadius * 0.72) + perpX * (sign * 8);
      const startY = portalY + dirY * (baseRadius * 0.72) + perpY * (sign * 8);
      const endX = portalX + dirX * (dist - 12);
      const endY = portalY + dirY * (dist - 12);
      const ctrlX = (startX + endX) * 0.5 + perpX * wave;
      const ctrlY = (startY + endY) * 0.5 + perpY * wave;

      const grad = ctx.createLinearGradient(startX, startY, endX, endY);
      grad.addColorStop(0, tIdx === 0 ? primaryStroke : secondaryStroke);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = tetherAlpha * (0.55 - tIdx * 0.12);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(portalX, portalY);

  // 4. Expanding aperture shockwave rings during capture
  if (captureProgress > 0 && !prefersReducedMotion) {
    for (let s = 0; s < 2; s++) {
      const st = Math.max(0, Math.min(1, captureProgress * 1.25 - s * 0.22));
      if (st <= 0 || st >= 1) continue;
      const ringR = baseRadius * (0.9 + st * 2.5);
      ctx.save();
      ctx.globalAlpha = (1 - st) * 0.8;
      ctx.strokeStyle = s === 0 ? primaryStroke : secondaryStroke;
      ctx.lineWidth = 2.6 * (1 - st * 0.6);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 5. Dark-lit event horizon core + luminous accretion rim
  const horizonR = baseRadius * (0.64 + captureProgress * 0.14);
  const horizonGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, horizonR);
  horizonGrad.addColorStop(0, coreVoid);
  horizonGrad.addColorStop(0.68, coreVoid);
  horizonGrad.addColorStop(
    0.9,
    isGreatAperture ? 'rgba(245, 158, 11, 0.75)' : 'rgba(56, 189, 248, 0.52)',
  );
  horizonGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = horizonGrad;
  ctx.beginPath();
  ctx.arc(0, 0, horizonR, 0, Math.PI * 2);
  ctx.fill();

  // 7. Swirling spiral ink & light accretion ribbons around the horizon
  const armCount = 3;
  for (let a = 0; a < armCount; a++) {
    const armPhase = (a / armCount) * Math.PI * 2 + animTime * 1.85 * spinRate;
    ctx.save();
    ctx.rotate(armPhase);
    ctx.scale(1, 0.74);
    ctx.strokeStyle = a % 2 === 0 ? primaryStroke : secondaryStroke;
    ctx.globalAlpha = 0.72 + energy * 0.2;
    ctx.lineWidth = isGreatAperture ? 2.4 : 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const steps = 16;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const r = baseRadius * (0.98 - t * 0.68);
      const theta = t * Math.PI * 1.15;
      const x = Math.cos(theta) * r;
      const y = Math.sin(theta) * r;
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // 8. Gyroscopic orbital rings
  const ringCount = isGreatAperture ? 3 : 2;
  for (let r = 0; r < ringCount; r++) {
    ctx.save();
    ctx.rotate(animTime * (r % 2 === 0 ? 1.25 : -1.65) * spinRate + r * 0.9);
    ctx.scale(1, 0.46 + r * 0.16);
    ctx.strokeStyle = r === 0 ? primaryStroke : secondaryStroke;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius - r * 4.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 9. Deterministic inward-spiraling dimensional motes
  const moteCount = 9;
  for (let m = 0; m < moteCount; m++) {
    const rawCycle =
      animTime * (0.48 + proximity * 0.45 + captureProgress * 0.9) +
      m / moteCount;
    const cycle = prefersReducedMotion
      ? (m / moteCount) % 1
      : ((rawCycle % 1) + 1) % 1;
    const radial = baseRadius * (1.42 * (1 - cycle) + 0.12);
    const theta = m * 2.17 + cycle * Math.PI * 2.8 + animTime * 0.8;
    const mx = Math.cos(theta) * radial;
    const my = Math.sin(theta) * radial * 0.84;
    const moteAlpha = Math.sin(cycle * Math.PI) * (0.65 + energy * 0.25);
    if (moteAlpha <= 0.02) continue;

    ctx.fillStyle = m % 2 === 0 ? '#FFFBEB' : secondaryStroke;
    ctx.globalAlpha = Math.min(1, moteAlpha);
    ctx.beginPath();
    ctx.arc(mx, my, 1.3 + (1 - cycle) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 10. Crisp singularity spark + entry flash bloom
  const captureFlash =
    captureProgress > 0 ? Math.sin(captureProgress * Math.PI) * 11 : 0;
  const centerR = (isGreatAperture ? 8.5 : 6.2) + captureFlash;
  const centerGrad = ctx.createRadialGradient(0, 0, 0.5, 0, 0, centerR * 1.9);
  centerGrad.addColorStop(0, '#FFFFFF');
  centerGrad.addColorStop(0.45, isGreatAperture ? '#FEF3C7' : primaryStroke);
  centerGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = centerGrad;
  ctx.beginPath();
  ctx.arc(0, 0, centerR * 1.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
