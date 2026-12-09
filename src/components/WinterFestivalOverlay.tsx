import React, { useEffect, useRef } from 'react';

interface SnowflakeParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  isCrystal: boolean;
  rotation: number;
  rotSpeed: number;
  tint: string;
}

interface FairyLightNode {
  u: number; // 0..1 across width
  sag: number; // px vertical curve depth
  color: string;
  rgb: string;
  phase: number;
  speed: number;
}

const LIGHT_PALETTE: ReadonlyArray<{ color: string; rgb: string }> = [
  { color: '#FDE68A', rgb: '253, 230, 138' }, // Warm champagne gold
  { color: '#67E8F9', rgb: '103, 232, 249' }, // Ice cyan
  { color: '#FDA4AF', rgb: '253, 164, 175' }, // Cranberry rose
  { color: '#6EE7B7', rgb: '110, 231, 183' }, // Pine emerald
];

const FLAKE_TINTS = [
  'rgba(248, 250, 252, 1)',
  'rgba(224, 242, 254, 1)',
  'rgba(241, 245, 249, 1)',
];

function createSnowflake(w: number, h: number, randomY: boolean): SnowflakeParticle {
  const depth = Math.random(); // 0 = far/small, 1 = near/larger
  const isCrystal = depth > 0.76;
  return {
    x: Math.random() * w,
    y: randomY ? Math.random() * h : -12 - Math.random() * 48,
    radius: isCrystal ? 3.2 + Math.random() * 2.3 : 1.1 + depth * 1.9,
    speedY: 18 + depth * 36,
    driftX: (Math.random() - 0.42) * 10,
    swayAmp: 8 + Math.random() * 16,
    swayFreq: 0.45 + Math.random() * 0.85,
    phase: Math.random() * Math.PI * 2,
    alpha: isCrystal ? 0.48 + Math.random() * 0.34 : 0.25 + depth * 0.5,
    isCrystal,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.55,
    tint: FLAKE_TINTS[Math.floor(Math.random() * FLAKE_TINTS.length)],
  };
}

function buildFairyLights(count: number): FairyLightNode[] {
  const nodes: FairyLightNode[] = [];
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    // Gentle double-swag festoon curve across top edge
    const swag = Math.abs(Math.sin(u * Math.PI * 2));
    const entry = LIGHT_PALETTE[i % LIGHT_PALETTE.length];
    nodes.push({
      u,
      sag: 10 + swag * 18,
      color: entry.color,
      rgb: entry.rgb,
      phase: i * 0.72,
      speed: 1.35 + (i % 3) * 0.35,
    });
  }
  return nodes;
}

export const WinterFestivalOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    );

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let flakes: SnowflakeParticle[] = [];
    let fairyLights: FairyLightNode[] = [];

    const initScene = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);

      const targetCount = Math.max(
        34,
        Math.min(72, Math.round((viewW * viewH) / 21000)),
      );
      flakes = Array.from({ length: targetCount }, () =>
        createSnowflake(viewW, viewH, true),
      );
      const lightCount = Math.max(10, Math.min(20, Math.round(viewW / 95)));
      fairyLights = buildFairyLights(lightCount);
    };

    initScene();
    window.addEventListener('resize', initScene);

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = prefersReducedMotion ? 0 : (now - startTime) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, viewW, viewH);

      // 1. Subtle holiday-themed ambient lighting washes (pine emerald, cranberry rose, warm gold)
      const pulseA = prefersReducedMotion ? 0 : Math.sin(t * 0.45) * 0.014;
      const pulseB = prefersReducedMotion ? 0 : Math.cos(t * 0.38) * 0.012;

      const emeraldWash = ctx.createRadialGradient(
        viewW * 0.16,
        viewH * 0.12,
        10,
        viewW * 0.16,
        viewH * 0.12,
        Math.max(viewW, viewH) * 0.48,
      );
      emeraldWash.addColorStop(0, `rgba(16, 185, 129, ${(0.085 + pulseA).toFixed(3)})`);
      emeraldWash.addColorStop(0.55, 'rgba(16, 185, 129, 0.025)');
      emeraldWash.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = emeraldWash;
      ctx.fillRect(0, 0, viewW, viewH);

      const cranberryWash = ctx.createRadialGradient(
        viewW * 0.84,
        viewH * 0.16,
        10,
        viewW * 0.84,
        viewH * 0.16,
        Math.max(viewW, viewH) * 0.44,
      );
      cranberryWash.addColorStop(0, `rgba(244, 63, 94, ${(0.075 + pulseB).toFixed(3)})`);
      cranberryWash.addColorStop(0.55, 'rgba(244, 63, 94, 0.02)');
      cranberryWash.addColorStop(1, 'rgba(244, 63, 94, 0)');
      ctx.fillStyle = cranberryWash;
      ctx.fillRect(0, 0, viewW, viewH);

      const hearthHorizonGlow = ctx.createRadialGradient(
        viewW * 0.5,
        viewH * 0.74,
        16,
        viewW * 0.5,
        viewH * 0.74,
        Math.max(viewW * 0.48, 280),
      );
      hearthHorizonGlow.addColorStop(0, `rgba(251, 191, 36, ${(0.075 - pulseA * 0.5).toFixed(3)})`);
      hearthHorizonGlow.addColorStop(0.6, 'rgba(103, 232, 249, 0.02)');
      hearthHorizonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = hearthHorizonGlow;
      ctx.fillRect(0, 0, viewW, viewH);

      // 2. Subtle overhead Winter Festival garland filament & soft pinpoint lights
      if (fairyLights.length >= 2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < fairyLights.length; i++) {
          const n = fairyLights[i];
          const nx = n.u * viewW;
          const ny = n.sag;
          if (i === 0) {
            ctx.moveTo(0, 6);
            ctx.quadraticCurveTo(nx * 0.5, (6 + ny) * 0.5 + 3, nx, ny);
          } else {
            const prev = fairyLights[i - 1];
            const px = prev.u * viewW;
            const py = prev.sag;
            ctx.quadraticCurveTo((px + nx) * 0.5, Math.max(py, ny) + 4, nx, ny);
          }
          if (i === fairyLights.length - 1) {
            ctx.quadraticCurveTo((nx + viewW) * 0.5, (ny + 6) * 0.5 + 3, viewW, 6);
          }
        }
        ctx.stroke();

        for (const n of fairyLights) {
          const nx = n.u * viewW;
          const ny = n.sag;
          const twinkle = prefersReducedMotion
            ? 0.78
            : 0.55 + Math.sin(t * n.speed + n.phase) * 0.45;

          const halo = ctx.createRadialGradient(nx, ny, 1, nx, ny, 22 + twinkle * 10);
          halo.addColorStop(0, `rgba(${n.rgb}, ${(0.34 * twinkle).toFixed(3)})`);
          halo.addColorStop(0.5, `rgba(${n.rgb}, ${(0.1 * twinkle).toFixed(3)})`);
          halo.addColorStop(1, `rgba(${n.rgb}, 0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(nx, ny, 22 + twinkle * 10, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = n.color;
          ctx.globalAlpha = 0.58 + twinkle * 0.38;
          ctx.beginPath();
          ctx.arc(nx, ny, 2.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      }

      // 3. Falling snowflake particles (soft frost motes + 6-pointed geometric crystals)
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (!prefersReducedMotion) {
          f.y += f.speedY * dt;
          f.x += (f.driftX + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp) * dt;
          f.rotation += f.rotSpeed * dt;

          if (f.y > viewH + 16) {
            flakes[i] = createSnowflake(viewW, viewH, false);
            continue;
          }
          if (f.x < -16) f.x = viewW + 14;
          else if (f.x > viewW + 16) f.x = -14;
        }

        const edgeFade = Math.min(1, Math.min(f.y / 36, (viewH - f.y) / 48));
        const alpha = Math.max(0.08, f.alpha * (f.y < 0 ? 0.5 : edgeFade));

        ctx.save();
        ctx.globalAlpha = alpha;
        if (f.isCrystal) {
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rotation);
          ctx.strokeStyle = f.tint;
          ctx.lineWidth = 1;
          ctx.lineCap = 'round';
          const r = f.radius;
          ctx.beginPath();
          for (let arm = 0; arm < 3; arm++) {
            const ang = (arm * Math.PI) / 3;
            const dx = Math.cos(ang) * r;
            const dy = Math.sin(ang) * r;
            ctx.moveTo(-dx, -dy);
            ctx.lineTo(dx, dy);
          }
          ctx.stroke();

          ctx.fillStyle = '#E0F2FE';
          ctx.beginPath();
          ctx.arc(0, 0, 1.05, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = f.tint;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore();

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', initScene);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] w-full h-full pointer-events-none"
    />
  );
};
