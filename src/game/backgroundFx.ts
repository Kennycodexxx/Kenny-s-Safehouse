import type { PremiumBgEffectDef } from './skins';

export interface BgLandingRing {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  maxRadius: number;
  color: string;
  glowRgba: string;
  style: PremiumBgEffectDef['style'];
  rot: number;
  lineWidth: number;
}

export interface BgLandingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  glowRgba: string;
  rot: number;
  vRot: number;
  shape: 'streak' | 'star' | 'petal' | 'shard' | 'snowflake';
  gravity: number;
}

export interface BgLandingState {
  rings: BgLandingRing[];
  particles: BgLandingParticle[];
}

const MAX_RINGS = 24;
const MAX_PARTICLES = 160;

export function createBgLandingState(): BgLandingState {
  return {
    rings: [],
    particles: [],
  };
}

export function clearBgLandingState(state: BgLandingState): void {
  state.rings.length = 0;
  state.particles.length = 0;
}

export function spawnBgLandingEffect(
  state: BgLandingState,
  x: number,
  y: number,
  fx: PremiumBgEffectDef,
  intensity = 0.7,
  prefersReducedMotion = false,
  compact = false,
): void {
  const clamped = Math.max(0.25, Math.min(1.25, intensity));
  const scale = compact ? 0.48 : 1.0;

  if (prefersReducedMotion) {
    state.rings.push({
      x,
      y,
      life: 0,
      maxLife: 0.35,
      maxRadius: (36 + clamped * 18) * scale,
      color: fx.landingRingColor,
      glowRgba: fx.landingGlowRgba,
      style: fx.style,
      rot: 0,
      lineWidth: compact ? 1.5 : 2.2,
    });
    if (state.rings.length > MAX_RINGS) {
      state.rings.splice(0, state.rings.length - MAX_RINGS);
    }
    return;
  }

  // Primary expanding shockwave / glyph ring
  const ringCount = fx.style === 'prismatic_storm' ? 3 : 2;
  for (let r = 0; r < ringCount; r++) {
    const color = fx.landingColors[r % fx.landingColors.length] ?? fx.landingRingColor;
    state.rings.push({
      x,
      y,
      life: -r * 0.045,
      maxLife: 0.44 + r * 0.1 + clamped * 0.12,
      maxRadius: (48 + r * 20 + clamped * 34) * scale,
      color,
      glowRgba: fx.landingGlowRgba,
      style: fx.style,
      rot: r * 0.45,
      lineWidth: (compact ? 1.8 : 2.5) - r * 0.45,
    });
  }
  if (state.rings.length > MAX_RINGS) {
    state.rings.splice(0, state.rings.length - MAX_RINGS);
  }

  // Style-bespoke burst particles
  const baseCount = compact
    ? 8
    : Math.round(11 + clamped * 10);

  for (let i = 0; i < baseCount; i++) {
    const color =
      fx.landingColors[i % fx.landingColors.length] ?? fx.landingRingColor;
    const spreadRatio = (i / Math.max(1, baseCount - 1)) * 2 - 1; // -1..1

    if (fx.style === 'aurora') {
      // Ascending vertical aurora light ribbons + frost diamond motes
      const isStreak = i % 3 === 0;
      state.particles.push({
        x: x + spreadRatio * (compact ? 18 : 34) + (Math.random() - 0.5) * 8,
        y: y - Math.random() * 4,
        vx: spreadRatio * (compact ? 22 : 48) + (Math.random() - 0.5) * 18,
        vy: -(compact ? 36 : 75) - Math.random() * (compact ? 34 : 95) * clamped,
        life: 0,
        maxLife: (isStreak ? 0.56 : 0.65) + Math.random() * 0.25,
        size: (isStreak ? 9 : 4.2 + Math.random() * 2.8) * scale,
        color,
        glowRgba: fx.landingGlowRgba,
        rot: (Math.random() - 0.5) * 0.2,
        vRot: 0,
        shape: isStreak ? 'streak' : 'star',
        gravity: isStreak ? -18 : 45,
      });
    } else if (fx.style === 'celestial_orrery') {
      // Crisp 4-point star shards spraying cleanly in a radiant fan
      const angle = -Math.PI * 0.5 + spreadRatio * 1.15 + (Math.random() - 0.5) * 0.16;
      const speed = ((compact ? 42 : 95) + Math.random() * (compact ? 44 : 110)) * clamped;
      state.particles.push({
        x: x + spreadRatio * 8,
        y: y - 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.32,
        size: (4.4 + Math.random() * 2.8) * scale,
        color,
        glowRgba: fx.landingGlowRgba,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 5.2,
        shape: 'star',
        gravity: 155 * scale,
      });
    } else if (fx.style === 'lotus_nebula') {
      // Glowing blossom petals fluttering upward & swirling gently outward
      const angle = -Math.PI * 0.5 + spreadRatio * 1.25 + (Math.random() - 0.5) * 0.2;
      const speed = ((compact ? 32 : 70) + Math.random() * (compact ? 34 : 85)) * clamped;
      state.particles.push({
        x: x + spreadRatio * (compact ? 12 : 22),
        y: y - 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.68 + Math.random() * 0.38,
        size: (4.6 + Math.random() * 2.8) * scale,
        color,
        glowRgba: fx.landingGlowRgba,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 6.5,
        shape: 'petal',
        gravity: 65 * scale,
      });
    } else if (fx.style === 'winter_festival') {
      // Crystalline snowflakes & warm festive star-sparks billowing cleanly from landing
      const isFlake = i % 2 === 0;
      const angle = -Math.PI * 0.5 + spreadRatio * 1.25 + (Math.random() - 0.5) * 0.2;
      const speed = ((compact ? 34 : 74) + Math.random() * (compact ? 38 : 92)) * clamped;
      state.particles.push({
        x: x + spreadRatio * (compact ? 12 : 24),
        y: y - 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.35,
        size: (isFlake ? 5.2 + Math.random() * 2.4 : 4.0 + Math.random() * 2.2) * scale,
        color,
        glowRgba: fx.landingGlowRgba,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 4.5,
        shape: isFlake ? 'snowflake' : 'star',
        gravity: (isFlake ? 52 : 120) * scale,
      });
    } else {
      // 'prismatic_storm': high-energy chromatic prism diamond shards
      const angle = -Math.PI * 0.5 + spreadRatio * 1.32;
      const speed = ((compact ? 52 : 120) + Math.random() * (compact ? 50 : 130)) * clamped;
      state.particles.push({
        x: x + spreadRatio * 6,
        y: y - 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.28,
        size: (4.8 + Math.random() * 2.6) * scale,
        color,
        glowRgba: fx.landingGlowRgba,
        rot: angle + Math.PI * 0.5,
        vRot: (Math.random() - 0.5) * 8.0,
        shape: 'shard',
        gravity: 190 * scale,
      });
    }
  }

  if (state.particles.length > MAX_PARTICLES) {
    state.particles.splice(0, state.particles.length - MAX_PARTICLES);
  }
}

export function updateBgLandingEffects(
  state: BgLandingState,
  dt: number,
): void {
  for (let i = state.rings.length - 1; i >= 0; i--) {
    const r = state.rings[i];
    r.life += dt;
    if (r.life >= r.maxLife) {
      state.rings.splice(i, 1);
    }
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life += dt;
    if (p.life >= p.maxLife) {
      state.particles.splice(i, 1);
      continue;
    }
    p.vy += p.gravity * dt;
    p.vx *= Math.exp(-1.6 * dt);
    if (p.shape === 'petal' || p.shape === 'snowflake') {
      p.vx += Math.sin(p.life * 9.5 + p.rot) * 14 * dt;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vRot * dt;
  }
}

export function renderBgLandingEffects(
  ctx: CanvasRenderingContext2D,
  state: BgLandingState,
): void {
  if (state.rings.length === 0 && state.particles.length === 0) return;

  // Expanding surface shockwaves & glyphs
  for (const r of state.rings) {
    if (r.life < 0) continue;
    const t = Math.min(1, r.life / r.maxLife);
    const easeOut = 1 - Math.pow(1 - t, 3);
    const fade = Math.max(0, 1 - t);
    const rx = Math.max(4, r.maxRadius * easeOut);
    const ry = rx * 0.28;

    ctx.save();
    ctx.translate(r.x, r.y);

    // Subtle surface glow flash right at the contact point
    if (t < 0.55) {
      const flashAlpha = (1 - t / 0.55) * 0.42;
      const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, rx * 0.85);
      glow.addColorStop(0, r.glowRgba);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = flashAlpha;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.9, ry * 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = fade * 0.92;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = Math.max(0.8, r.lineWidth * (1 - t * 0.45));
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Style-specific geometric crest on landing ring
    if (r.style === 'celestial_orrery') {
      ctx.globalAlpha = fade * 0.72;
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const ang = r.rot + (k * Math.PI) / 2;
        const px = Math.cos(ang) * rx;
        const py = Math.sin(ang) * ry;
        ctx.moveTo(px * 0.55, py * 0.55);
        ctx.lineTo(px * 1.12, py * 1.12);
      }
      ctx.stroke();
    } else if (r.style === 'aurora') {
      // Soft vertical borealis shimmer column rising from landing point
      const beamH = rx * 0.95;
      const beamGrad = ctx.createLinearGradient(0, 0, 0, -beamH);
      beamGrad.addColorStop(0, r.glowRgba);
      beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = fade * 0.48;
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.55, 0);
      ctx.lineTo(-rx * 0.28, -beamH);
      ctx.lineTo(rx * 0.28, -beamH);
      ctx.lineTo(rx * 0.55, 0);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  // Foreground particles (petals, stars, prism shards, aurora streaks)
  for (const p of state.particles) {
    const t = Math.min(1, p.life / p.maxLife);
    const fade = Math.sin(t * Math.PI * 0.5 + Math.PI * 0.5); // smooth 1 -> 0
    const alpha = Math.max(0, fade * 0.94);
    if (alpha <= 0.02) continue;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);

    // Outer luminance halo
    ctx.globalAlpha = alpha * 0.3;
    ctx.fillStyle = p.glowRgba;
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 1.75, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;

    if (p.shape === 'streak') {
      const w = Math.max(1.2, p.size * 0.22);
      const h = p.size * (1.5 - t * 0.5);
      const grad = ctx.createLinearGradient(0, h, 0, -h);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.5, p.color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(-w * 0.5, -h, w, h * 2);
    } else if (p.shape === 'petal') {
      const s = p.size * (0.95 - t * 0.28);
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.85, -s * 0.35, s * 0.72, s * 0.65, 0, s);
      ctx.bezierCurveTo(-s * 0.72, s * 0.65, -s * 0.85, -s * 0.35, 0, -s);
      ctx.fill();
    } else if (p.shape === 'star') {
      const outer = p.size * (1.15 - t * 0.4);
      const inner = outer * 0.34;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const rad = k % 2 === 0 ? outer : inner;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (p.shape === 'snowflake') {
      const r = p.size * (1.05 - t * 0.25);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = Math.max(1.0, r * 0.22);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let arm = 0; arm < 3; arm++) {
        const ang = (arm * Math.PI) / 3;
        const dx = Math.cos(ang) * r;
        const dy = Math.sin(ang) * r;
        ctx.moveTo(-dx, -dy);
        ctx.lineTo(dx, dy);
      }
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1, r * 0.22), 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 'shard'
      const w = p.size * 0.56 * (1 - t * 0.25);
      const h = p.size * 1.25 * (1 - t * 0.25);
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.lineTo(w, 0);
      ctx.lineTo(0, h);
      ctx.lineTo(-w, 0);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }
}

export function renderPremiumBgAtmosphere(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  simTime: number,
  camX: number,
  camY: number,
  fx: PremiumBgEffectDef,
  prefersReducedMotion = false,
  compact = false,
): void {
  const t = prefersReducedMotion ? 0 : simTime;
  const [c0, c1, c2] = fx.ambientColors;

  ctx.save();

  if (fx.style === 'aurora') {
    // Multi-layered flowing aurora curtains across upper sky
    const bands = compact ? 2 : 3;
    for (let b = 0; b < bands; b++) {
      const baseTop = height * (0.08 + b * 0.1);
      const bandH = height * (compact ? 0.36 : 0.28 + b * 0.05);
      const grad = ctx.createLinearGradient(0, baseTop, 0, baseTop + bandH + 40);
      const col = b === 0 ? c0 : b === 1 ? c1 : c2;
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.35, `${col}${compact ? '36' : '2A'}`);
      grad.addColorStop(0.75, `${c1}14`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      const segs = compact ? 10 : 18;
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const x = u * width;
        const wave =
          Math.sin(u * 5.2 + t * (0.55 + b * 0.18) - camX * 0.0005 + b * 1.9) *
            (compact ? 8 : 22) +
          Math.cos(u * 9.0 - t * 0.35 + b) * (compact ? 4 : 11);
        const y = baseTop + wave;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let s = segs; s >= 0; s--) {
        const u = s / segs;
        const x = u * width;
        const wave =
          Math.sin(u * 4.4 + t * (0.48 + b * 0.15) - camX * 0.0005 + b * 2.5) *
          (compact ? 9 : 26);
        ctx.lineTo(x, baseTop + bandH + wave);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Drifting frost stars
    const starCount = compact ? 10 : 28;
    for (let i = 0; i < starCount; i++) {
      const seedX = ((i * 197.3 + 41) % 997) / 997;
      const seedY = ((i * 313.7 + 89) % 991) / 991;
      const px = ((seedX * width - camX * 0.05 + t * (4 + (i % 4))) % width + width) % width;
      const py = ((seedY * height * 0.72 - camY * 0.02) % height + height) % height;
      const twinkle = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7));
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = i % 3 === 0 ? c0 : c1;
      ctx.beginPath();
      ctx.arc(px, py, compact ? 1.1 : 1.5 + (i % 2) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fx.style === 'celestial_orrery') {
    // Rotating astrolabe rings + celestial star map
    const cx = width * 0.74 - ((camX * 0.03) % (width * 0.25));
    const cy = height * 0.32 - ((camY * 0.02) % (height * 0.15));
    const baseR = Math.min(width, height) * (compact ? 0.38 : 0.28);

    ctx.save();
    ctx.translate(cx, cy);

    // Warm starlight halo behind the orrery core
    const orbGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, baseR * 1.25);
    orbGlow.addColorStop(0, `${c0}24`);
    orbGlow.addColorStop(0.5, `${c1}12`);
    orbGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = orbGlow;
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 1.25, 0, Math.PI * 2);
    ctx.fill();

    // 3 concentric rotating astrolabe rings
    for (let r = 0; r < 3; r++) {
      const rad = baseR * (0.52 + r * 0.32);
      const dir = r % 2 === 0 ? 1 : -1;
      ctx.save();
      ctx.rotate(t * (0.12 + r * 0.05) * dir);
      ctx.globalAlpha = 0.26 - r * 0.05;
      ctx.strokeStyle = r === 1 ? c1 : c0;
      ctx.lineWidth = compact ? 1 : 1.35;
      if (r === 2) ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Orbiting planetary bead
      const nodeX = rad;
      const nodeY = 0;
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = r === 1 ? c1 : c0;
      ctx.beginPath();
      ctx.arc(nodeX, nodeY, compact ? 2 : 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Subtle constellation lines & twinkling stars
    const stars = compact ? 12 : 32;
    for (let i = 0; i < stars; i++) {
      const px = (((i * 223 + 37) % 997) / 997) * width;
      const py = (((i * 389 + 73) % 991) / 991) * height * 0.85;
      const tw = 0.3 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.5 + i * 2.1));
      ctx.globalAlpha = tw;
      ctx.fillStyle = i % 4 === 0 ? c0 : c2;
      ctx.beginPath();
      ctx.arc(px, py, compact ? 1.0 : 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fx.style === 'lotus_nebula') {
    // Glowing silver-rose eclipse moon + drifting blossom petals
    const moonX = width * 0.78 - ((camX * 0.025) % (width * 0.16));
    const moonY = height * 0.28 - ((camY * 0.02) % (height * 0.12));
    const moonR = Math.min(width, height) * (compact ? 0.22 : 0.11);

    const halo = ctx.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, moonR * 3.1);
    halo.addColorStop(0, `${c0}33`);
    halo.addColorStop(0.45, `${c1}18`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 3.1, 0, Math.PI * 2);
    ctx.fill();

    // Moon disc + eclipse shadow crescent
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.92;
    ctx.fillStyle = '#0F0618';
    ctx.beginPath();
    ctx.arc(moonX - moonR * 0.24, moonY - moonR * 0.1, moonR * 0.88, 0, Math.PI * 2);
    ctx.fill();

    // Rim corona arc
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = c2;
    ctx.lineWidth = compact ? 1.1 : 1.8;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 1.18, -Math.PI * 0.3, Math.PI * 0.55);
    ctx.stroke();

    // Gently drifting blossom petals across the sky
    const petalCount = compact ? 9 : 22;
    for (let i = 0; i < petalCount; i++) {
      const speedX = 14 + (i % 5) * 4;
      const speedY = 9 + (i % 4) * 3.5;
      const seedX = ((i * 211.7) % 1000) / 1000;
      const seedY = ((i * 409.3) % 1000) / 1000;
      const px =
        ((seedX * width + t * speedX - camX * 0.06 + Math.sin(t * 1.4 + i) * 14) %
          width +
          width) %
        width;
      const py =
        ((seedY * height + t * speedY - camY * 0.03) % height + height) % height;
      const rot = t * (0.9 + (i % 3) * 0.4) + i * 1.3;
      const s = compact ? 2.4 : 3.4 + (i % 3) * 0.9;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.globalAlpha = 0.48 + (i % 3) * 0.14;
      ctx.fillStyle = i % 3 === 0 ? c1 : c0;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (fx.style === 'prismatic_storm') {
    // 'prismatic_storm': Diagonal volumetric light shafts + floating prism diamonds
    const beamCount = compact ? 3 : 5;
    for (let b = 0; b < beamCount; b++) {
      const col = b % 3 === 0 ? c0 : b % 3 === 1 ? c1 : c2;
      const anchorX =
        ((width * (0.14 + b * 0.22) - camX * 0.04 + Math.sin(t * 0.35 + b) * 18) %
          (width * 1.15));
      const beamW = compact ? 26 : 64 + (b % 2) * 28;
      const skew = height * 0.38;
      const grad = ctx.createLinearGradient(anchorX, 0, anchorX + skew, height);
      grad.addColorStop(0, `${col}26`);
      grad.addColorStop(0.55, `${col}12`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(anchorX, 0);
      ctx.lineTo(anchorX + beamW, 0);
      ctx.lineTo(anchorX + beamW + skew, height);
      ctx.lineTo(anchorX + skew, height);
      ctx.closePath();
      ctx.fill();
    }

    // Floating chromatic prism shards
    const shardCount = compact ? 8 : 20;
    for (let i = 0; i < shardCount; i++) {
      const px =
        ((((i * 263 + 53) % 997) / 997) * width - camX * 0.05 + width) % width;
      const baseY = (((i * 347 + 91) % 991) / 991) * height * 0.82;
      const py = baseY + Math.sin(t * 1.4 + i * 1.1) * (compact ? 4 : 10);
      const col = i % 3 === 0 ? c0 : i % 3 === 1 ? c1 : c2;
      const s = compact ? 2.8 : 4.6 + (i % 3) * 1.4;
      const shimmer = 0.28 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.8 + i * 1.9));

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 0.35 + i * 0.8);
      ctx.globalAlpha = shimmer;
      ctx.strokeStyle = col;
      ctx.lineWidth = compact ? 0.9 : 1.2;
      ctx.fillStyle = `${col}22`;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.62, 0);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.62, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (fx.style === 'winter_festival') {
    // Soft evergreen, cranberry, and hearth-gold holiday washes + overhead garland lights + falling snow
    const glowLeft = ctx.createRadialGradient(
      width * 0.16,
      height * 0.14,
      8,
      width * 0.16,
      height * 0.14,
      Math.max(width, height) * 0.45,
    );
    glowLeft.addColorStop(0, 'rgba(16, 185, 129, 0.12)');
    glowLeft.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = glowLeft;
    ctx.fillRect(0, 0, width, height);

    const glowRight = ctx.createRadialGradient(
      width * 0.84,
      height * 0.18,
      8,
      width * 0.84,
      height * 0.18,
      Math.max(width, height) * 0.42,
    );
    glowRight.addColorStop(0, 'rgba(244, 63, 94, 0.10)');
    glowRight.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = glowRight;
    ctx.fillRect(0, 0, width, height);

    // Twinkling overhead Winter Festival string lights
    const bulbCount = compact ? 7 : 16;
    const bulbPalette = ['#FDE047', '#67E8F9', '#FB7185', '#34D399'];
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = compact ? 0.8 : 1;
    ctx.beginPath();
    for (let i = 0; i < bulbCount; i++) {
      const u = (i + 0.5) / bulbCount;
      const bx = u * width;
      const by = (compact ? 7 : 12) + Math.abs(Math.sin(u * Math.PI * 2)) * (compact ? 8 : 18);
      if (i === 0) ctx.moveTo(0, compact ? 4 : 6);
      ctx.lineTo(bx, by);
      if (i === bulbCount - 1) ctx.lineTo(width, compact ? 4 : 6);
    }
    ctx.stroke();

    for (let i = 0; i < bulbCount; i++) {
      const u = (i + 0.5) / bulbCount;
      const bx = u * width;
      const by = (compact ? 7 : 12) + Math.abs(Math.sin(u * Math.PI * 2)) * (compact ? 8 : 18);
      const col = bulbPalette[i % bulbPalette.length];
      const tw = 0.52 + 0.48 * Math.sin(t * (1.4 + (i % 3) * 0.35) + i * 0.75);
      const bulbHalo = ctx.createRadialGradient(bx, by, 0.5, bx, by, (compact ? 9 : 20) * (0.7 + tw * 0.3));
      bulbHalo.addColorStop(0, `${col}55`);
      bulbHalo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bulbHalo;
      ctx.beginPath();
      ctx.arc(bx, by, compact ? 9 : 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.55 + tw * 0.42;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, compact ? 1.6 : 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Falling snowflake motes and 6-pointed frost crystals
    const flakeCount = compact ? 16 : 42;
    for (let i = 0; i < flakeCount; i++) {
      const seedX = ((i * 193.7 + 29) % 997) / 997;
      const seedY = ((i * 359.3 + 71) % 991) / 991;
      const fallSpeed = 18 + (i % 5) * 6;
      const sway = Math.sin(t * (0.7 + (i % 3) * 0.25) + i * 1.4) * (compact ? 6 : 14);
      const px = ((seedX * width - camX * 0.05 + sway) % width + width) % width;
      const py = ((seedY * height + t * fallSpeed - camY * 0.025) % height + height) % height;
      const isCrystal = i % 4 === 0;
      const r = compact ? (isCrystal ? 2.6 : 1.3) : isCrystal ? 4.2 : 1.5 + (i % 3) * 0.6;

      ctx.save();
      ctx.globalAlpha = isCrystal ? 0.68 : 0.45 + (i % 3) * 0.14;
      if (isCrystal) {
        ctx.translate(px, py);
        ctx.rotate(t * 0.45 + i);
        ctx.strokeStyle = i % 8 === 0 ? c0 : '#F8FAFC';
        ctx.lineWidth = compact ? 0.85 : 1.05;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let arm = 0; arm < 3; arm++) {
          const ang = (arm * Math.PI) / 3;
          const dx = Math.cos(ang) * r;
          const dy = Math.sin(ang) * r;
          ctx.moveTo(-dx, -dy);
          ctx.lineTo(dx, dy);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = i % 2 === 0 ? '#F8FAFC' : c0;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}
