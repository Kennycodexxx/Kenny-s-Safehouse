import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  createDistortion4DController,
  type Distortion4DController,
} from './distortion4DShader';
import { useTranslation } from './i18n';
import { MONARCH_FINALE_BEATS } from './story';

interface MonarchFinaleCutsceneProps {
  onComplete: () => void;
}

type Vec4 = [number, number, number, number];
type Vec3 = [number, number, number];

// 4D Tesseract (16 vertices, 32 edges)
const TESSERACT_VERTS: Vec4[] = (() => {
  const verts: Vec4[] = [];
  for (let i = 0; i < 16; i++) {
    verts.push([
      i & 1 ? 1 : -1,
      i & 2 ? 1 : -1,
      i & 4 ? 1 : -1,
      i & 8 ? 1 : -1,
    ]);
  }
  return verts;
})();

const TESSERACT_EDGES: [number, number][] = (() => {
  const edges: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    for (let bit = 0; bit < 4; bit++) {
      const j = i ^ (1 << bit);
      if (i < j) edges.push([i, j]);
    }
  }
  return edges;
})();

// 4D 16-Cell Orthoplex (8 vertices, 24 edges) — Monarch's inner sovereign crown
const ORTHOPLEX_VERTS: Vec4[] = [
  [1.35, 0, 0, 0],
  [-1.35, 0, 0, 0],
  [0, 1.35, 0, 0],
  [0, -1.35, 0, 0],
  [0, 0, 1.35, 0],
  [0, 0, -1.35, 0],
  [0, 0, 0, 1.35],
  [0, 0, 0, -1.35],
];

const ORTHOPLEX_EDGES: [number, number][] = (() => {
  const edges: [number, number][] = [];
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) {
      // Connect all pairs except opposite poles (0-1, 2-3, 4-5, 6-7)
      if ((i ^ 1) !== j) edges.push([i, j]);
    }
  }
  return edges;
})();

// 3D Octahedron — Distant Echo of The Creator
const CREATOR_VERTS: Vec3[] = [
  [0, 1.3, 0],
  [1.0, 0, 0],
  [0, 0, 1.0],
  [-1.0, 0, 0],
  [0, 0, -1.0],
  [0, -1.3, 0],
];

const CREATOR_EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [5, 1],
  [5, 2],
  [5, 3],
  [5, 4],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 1],
];

function project4Dto2D(
  v: Vec4,
  cx: number,
  cy: number,
  scale: number,
  rotXW: number,
  rotYW: number,
  rotXZ: number,
): [number, number, number] {
  // X-W rotation
  const cosXW = Math.cos(rotXW);
  const sinXW = Math.sin(rotXW);
  const x1 = v[0] * cosXW - v[3] * sinXW;
  const w1 = v[0] * sinXW + v[3] * cosXW;

  // Y-W rotation
  const cosYW = Math.cos(rotYW);
  const sinYW = Math.sin(rotYW);
  const y2 = v[1] * cosYW - w1 * sinYW;
  const w2 = v[1] * sinYW + w1 * cosYW;

  // X-Z rotation
  const cosXZ = Math.cos(rotXZ);
  const sinXZ = Math.sin(rotXZ);
  const x3 = x1 * cosXZ - v[2] * sinXZ;
  const z3 = x1 * sinXZ + v[2] * cosXZ;

  // 4D -> 3D stereographic-like perspective
  const wDist = 3.2;
  const p4 = wDist / Math.max(0.8, wDist - w2);
  const x3d = x3 * p4;
  const y3d = y2 * p4;
  const z3d = z3 * p4;

  // 3D -> 2D perspective
  const zDist = 4.6;
  const p3 = zDist / Math.max(1.2, zDist - z3d * 0.65);

  return [cx + x3d * scale * p3, cy + y3d * scale * p3, w2];
}

export const MonarchFinaleCutscene: React.FC<MonarchFinaleCutsceneProps> = ({
  onComplete,
}) => {
  const { t } = useTranslation();
  const [beatIdx, setBeatIdx] = useState(0);
  const beatIdxRef = useRef(0);
  beatIdxRef.current = beatIdx;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const beatStartRef = useRef<number>(performance.now());
  const wAngleOffsetRef = useRef(0);
  const yAngleOffsetRef = useRef(0);
  const dragStateRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const currentBeat = MONARCH_FINALE_BEATS[beatIdx];
  const localizedBeat = t.cutscenes.finaleBeats[currentBeat.id];
  const isFinalBeat = beatIdx >= MONARCH_FINALE_BEATS.length - 1;

  const handleAdvance = useCallback(() => {
    soundEngine.unlock();
    if (beatIdxRef.current + 1 < MONARCH_FINALE_BEATS.length) {
      const nextIdx = beatIdxRef.current + 1;
      const nextScene = MONARCH_FINALE_BEATS[nextIdx].scene;
      if (nextScene === 'sovereign_crowning' || nextScene === 'omni_axis_return') {
        soundEngine.playAscensionChord();
      } else if (nextScene === 'fourth_axis_unfolding') {
        soundEngine.playPowerUp('void_blink');
      } else if (nextScene === 'creator_echo') {
        soundEngine.playPhaseShift(true);
      } else {
        soundEngine.playDialogueBlip();
      }
      beatStartRef.current = performance.now();
      setBeatIdx(nextIdx);
    } else {
      soundEngine.playAscensionChord();
      onComplete();
    }
  }, [onComplete]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') {
        e.preventDefault();
        handleAdvance();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAdvance, onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const glCanvas = glCanvasRef.current;
    const distortion4D: Distortion4DController | null = glCanvas
      ? createDistortion4DController(glCanvas)
      : null;
    if (glCanvas) {
      glCanvas.style.opacity = distortion4D?.active ? '1' : '0';
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      distortion4D?.resize(window.innerWidth, window.innerHeight, dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const startTime = performance.now();
    let lastNow = startTime;
    let distortionMix = 0.25;

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const t = (now - startTime) / 1000;
      const sceneAge = Math.max(0, (now - beatStartRef.current) / 1000);
      const beat = MONARCH_FINALE_BEATS[beatIdxRef.current];
      const scene = beat.scene;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);

      // Deep 4D Sovereign Hyperplane atmosphere
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#070514');
      bg.addColorStop(0.55, '#120A26');
      bg.addColorStop(1, '#090B1A');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle 4D radial halo
      const monarchX = w * 0.5;
      const monarchY = h * 0.34;
      const baseScale = Math.min(w, h) * 0.145;
      const aura = ctx.createRadialGradient(
        monarchX,
        monarchY,
        10,
        monarchX,
        monarchY,
        baseScale * 2.7,
      );
      aura.addColorStop(0, 'rgba(232, 121, 249, 0.28)');
      aura.addColorStop(0.48, 'rgba(56, 189, 248, 0.11)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(monarchX, monarchY, baseScale * 2.7, 0, Math.PI * 2);
      ctx.fill();

      // Hyperplane perspective floor grid
      const horizonY = h * 0.52;
      ctx.strokeStyle =
        scene === 'fourth_axis_unfolding' || scene === 'omni_axis_return'
          ? 'rgba(232, 121, 249, 0.2)'
          : 'rgba(167, 139, 250, 0.14)';
      ctx.lineWidth = 1;
      for (let i = -8; i <= 8; i++) {
        const sway = prefersReducedMotion ? 0 : Math.sin(t * 0.4 + i * 0.3) * 10;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + i * 24, horizonY);
        ctx.lineTo(w * 0.5 + i * 195 + sway, h);
        ctx.stroke();
      }
      for (let row = 1; row <= 6; row++) {
        const y = horizonY + Math.pow(row / 6, 1.75) * (h - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // In creator_echo or omni_axis_return, render The Creator's distant 3D octahedron echo
      if (scene === 'creator_echo' || scene === 'omni_axis_return') {
        const echoX = scene === 'omni_axis_return' ? w * 0.22 : w * 0.24;
        const echoY = h * 0.44;
        const echoScale = Math.min(w, h) * 0.08;
        const rotY = prefersReducedMotion ? 0.5 : t * 0.55;
        const rotX = 0.28;
        const proj3 = CREATOR_VERTS.map((v) => {
          const cosY = Math.cos(rotY);
          const sinY = Math.sin(rotY);
          const x1 = v[0] * cosY - v[2] * sinY;
          const z1 = v[0] * sinY + v[2] * cosY;
          const cosX = Math.cos(rotX);
          const sinX = Math.sin(rotX);
          const y2 = v[1] * cosX - z1 * sinX;
          const z2 = v[1] * sinX + z1 * cosX;
          const p = 3.5 / (3.5 + z2 * 0.5);
          return [echoX + x1 * echoScale * p, echoY + y2 * echoScale * p];
        });

        const creatorGlow = ctx.createRadialGradient(
          echoX,
          echoY,
          4,
          echoX,
          echoY,
          echoScale * 1.7,
        );
        creatorGlow.addColorStop(0, 'rgba(251, 191, 36, 0.26)');
        creatorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = creatorGlow;
        ctx.beginPath();
        ctx.arc(echoX, echoY, echoScale * 1.7, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle =
          scene === 'creator_echo'
            ? 'rgba(251, 191, 36, 0.85)'
            : 'rgba(251, 191, 36, 0.5)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (const [a, b] of CREATOR_EDGES) {
          ctx.moveTo(proj3[a][0], proj3[a][1]);
          ctx.lineTo(proj3[b][0], proj3[b][1]);
        }
        ctx.stroke();

        // Faint parchment square beneath The Creator in omni_axis_return (Flat Town origin)
        if (scene === 'omni_axis_return') {
          ctx.strokeStyle = 'rgba(246, 242, 233, 0.45)';
          ctx.lineWidth = 1.4;
          ctx.strokeRect(echoX - 18, h * 0.58 - 18, 36, 36);
        }
      }

      // Compute 4D rotation angles (auto-orbit + interactive W-drag offset)
      const speedMul =
        scene === 'fourth_axis_unfolding' ? 0.85 : scene === 'hyper_threshold' ? 0.4 : 0.55;
      const rotXW =
        (prefersReducedMotion ? 0.42 : t * speedMul) + wAngleOffsetRef.current;
      const rotYW =
        (prefersReducedMotion ? 0.3 : t * speedMul * 0.72) + yAngleOffsetRef.current;
      const rotXZ = prefersReducedMotion ? 0.45 : t * 0.35;

      // Subtle Sovereign bow in omni_axis_return
      const monarchTiltY =
        scene === 'omni_axis_return'
          ? monarchY + Math.min(18, sceneAge * 14)
          : monarchY + (prefersReducedMotion ? 0 : Math.sin(t * 1.4) * 5);
      const tesseractScale =
        scene === 'fourth_axis_unfolding'
          ? baseScale * (1.08 + (prefersReducedMotion ? 0 : Math.sin(t * 2.2) * 0.06))
          : baseScale;

      // Project outer 4D Tesseract (The Monarch's Sovereign Lattice)
      const tessProj = TESSERACT_VERTS.map((v) =>
        project4Dto2D(v, monarchX, monarchTiltY, tesseractScale, rotXW, rotYW, rotXZ),
      );

      for (const [a, b] of TESSERACT_EDGES) {
        const pa = tessProj[a];
        const pb = tessProj[b];
        const avgW = (pa[2] + pb[2]) * 0.5;
        const wAlpha = Math.max(0.22, Math.min(0.95, 0.55 + avgW * 0.28));
        ctx.strokeStyle =
          avgW >= 0
            ? `rgba(232, 121, 249, ${wAlpha})`
            : `rgba(56, 189, 248, ${wAlpha * 0.85})`;
        ctx.lineWidth = avgW >= 0 ? 2 : 1.35;
        ctx.beginPath();
        ctx.moveTo(pa[0], pa[1]);
        ctx.lineTo(pb[0], pb[1]);
        ctx.stroke();
      }

      // Inner 4D 16-Cell Orthoplex Crown (visible from monarch_manifest onward)
      if (scene !== 'hyper_threshold') {
        const crownProj = ORTHOPLEX_VERTS.map((v) =>
          project4Dto2D(
            v,
            monarchX,
            monarchTiltY,
            tesseractScale * 0.52,
            -rotXW * 1.15,
            rotYW * 0.9,
            rotXZ * 1.25,
          ),
        );
        ctx.strokeStyle =
          scene === 'sovereign_crowning'
            ? 'rgba(251, 191, 36, 0.92)'
            : 'rgba(240, 171, 252, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (const [a, b] of ORTHOPLEX_EDGES) {
          ctx.moveTo(crownProj[a][0], crownProj[a][1]);
          ctx.lineTo(crownProj[b][0], crownProj[b][1]);
        }
        ctx.stroke();
      }

      // Dot standing on the Hyperplane Horizon facing the 4D Monarch
      const dotX =
        scene === 'omni_axis_return'
          ? w * 0.5
          : w * 0.5 - Math.min(175, w * 0.16);
      const dotY =
        h * 0.57 + (prefersReducedMotion ? 0 : Math.sin(t * 2.4) * 4);

      // Bestowal energy ribbon & Hyper-Ring in sovereign_crowning / omni_axis_return
      if (scene === 'sovereign_crowning' || scene === 'omni_axis_return') {
        const ringProgress =
          scene === 'omni_axis_return'
            ? 1
            : prefersReducedMotion
              ? 1
              : Math.min(1, sceneAge / 1.25);

        if (scene === 'sovereign_crowning' && ringProgress < 1) {
          ctx.strokeStyle = `rgba(240, 171, 252, ${(1 - ringProgress) * 0.75})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(monarchX, monarchTiltY);
          ctx.quadraticCurveTo(
            (monarchX + dotX) * 0.5,
            monarchTiltY + 30,
            dotX,
            dotY,
          );
          ctx.stroke();
        }

        // Twin intersecting 4D Hyper-Rings around Dot (thicker + luminous sheen)
        const rx = 20.5 + (1 - ringProgress) * 26;
        const ry = 7.2 + (1 - ringProgress) * 8;
        const rotA = prefersReducedMotion ? 0.25 : t * 1.1;
        const rotB = prefersReducedMotion ? -0.4 : -t * 0.9;
        ctx.save();
        ctx.translate(dotX, dotY);

        ctx.strokeStyle = 'rgba(232, 121, 249, 0.35)';
        ctx.lineWidth = 5.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, rotA, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(232, 121, 249, 0.96)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, rotA, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, rotA, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
        ctx.lineWidth = 4.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.86, ry * 0.86, rotB, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.92)';
        ctx.lineWidth = 2.25;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.86, ry * 0.86, rotB, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.86, ry * 0.86, rotB, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Dot avatar
      const dotGlow = ctx.createRadialGradient(dotX, dotY, 2, dotX, dotY, 28);
      dotGlow.addColorStop(0, 'rgba(251, 191, 36, 0.4)');
      dotGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = dotGlow;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.arc(dotX, dotY, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      const lookX = scene === 'omni_axis_return' ? 0 : 2.5;
      ctx.beginPath();
      ctx.arc(dotX + lookX - 3, dotY - 2, 2, 0, Math.PI * 2);
      ctx.arc(dotX + lookX + 3, dotY - 2, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      const targetDistortion =
        scene === 'fourth_axis_unfolding'
          ? 1.0
          : scene === 'sovereign_crowning'
            ? 0.88
            : scene === 'monarch_manifest'
              ? 0.85
              : scene === 'creator_echo'
                ? 0.68
                : scene === 'omni_axis_return'
                  ? 0.48
                  : 0.26;
      distortionMix +=
        (targetDistortion - distortionMix) * Math.min(1, dt * 3.4);

      if (glCanvas && distortion4D?.active) {
        const rendered = distortion4D.render({
          sceneCanvas: canvas,
          timeSec: t,
          dotUvX: dotX / w,
          dotUvY: 1 - dotY / h,
          monarchUvX: monarchX / w,
          monarchUvY: 1 - monarchTiltY / h,
          strength: distortionMix,
          wAngle: rotXW,
          reducedMotion: prefersReducedMotion,
        });
        glCanvas.style.opacity = rendered ? '1' : '0';
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      distortion4D?.dispose();
    };
  }, []);

  const speakerColorClass =
    currentBeat.speaker === 'The 4D Monarch'
      ? 'text-fuchsia-300'
      : currentBeat.speaker === 'The Creator'
        ? 'text-amber-300'
        : currentBeat.speaker === 'Dot'
          ? 'text-sky-300'
          : 'text-slate-400 uppercase tracking-[0.16em]';

  return (
    <div className="relative w-full h-full overflow-hidden select-none bg-[#070514]">
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          dragStateRef.current = {
            active: true,
            lastX: e.clientX,
            lastY: e.clientY,
          };
        }}
        onPointerMove={(e) => {
          if (!dragStateRef.current.active) return;
          const dx = e.clientX - dragStateRef.current.lastX;
          const dy = e.clientY - dragStateRef.current.lastY;
          dragStateRef.current.lastX = e.clientX;
          dragStateRef.current.lastY = e.clientY;
          wAngleOffsetRef.current += dx * 0.008;
          yAngleOffsetRef.current += dy * 0.008;
        }}
        onPointerUp={() => {
          dragStateRef.current.active = false;
        }}
        onPointerCancel={() => {
          dragStateRef.current.active = false;
        }}
        className="block w-full h-full cursor-grab active:cursor-grabbing touch-none"
      />
      <canvas
        ref={glCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block w-full h-full opacity-0"
      />

      {/* Top Controls */}
      <div className="fixed top-[max(0.85rem,env(safe-area-inset-top))] inset-x-3 sm:inset-x-6 z-20 flex items-center justify-between gap-3">
        <div className="px-3 sm:px-3.5 py-1.5 rounded-lg bg-[#0D1321]/85 border border-fuchsia-400/25 text-[11px] sm:text-xs font-medium text-fuchsia-200 truncate min-w-0">
          {t.cutscenes.epilogue} · {localizedBeat?.stageNote || currentBeat.stageNote || 'Sovereign Hyperplane'}
        </div>
        <button
          type="button"
          onClick={onComplete}
          className="px-3 sm:px-3.5 py-1.5 rounded-lg bg-[#0D1321]/85 hover:bg-slate-900 border border-white/15 text-[11px] sm:text-xs font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="sm:hidden">{t.cutscenes.skip}</span>
          <span className="hidden sm:inline">{t.cutscenes.skipEpilogue}</span>
        </button>
      </div>

      {/* Story Dialogue Card */}
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-6 left-1/2 -translate-x-1/2 z-20 w-[min(680px,92vw)] rounded-2xl bg-[#0D1321]/95 border border-fuchsia-400/35 p-4 sm:p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 text-xs mb-2">
          <span className={`font-semibold tracking-wide ${speakerColorClass}`}>
            {localizedBeat?.speaker ?? currentBeat.speaker}
          </span>
          <span className="font-mono tabular-nums text-slate-400">
            {beatIdx + 1} / {MONARCH_FINALE_BEATS.length}
          </span>
        </div>

        <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.25rem]">
          {localizedBeat?.line ?? currentBeat.line}
        </p>

        <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] sm:text-xs text-slate-400">
            <span className="sm:hidden">{t.cutscenes.dragSkyMobile}</span>
            <span className="hidden sm:inline">
              {t.cutscenes.dragSkyDesktop}
            </span>
          </span>
          <button
            type="button"
            onClick={handleAdvance}
            className="px-4 sm:px-5 py-2 min-h-[40px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFinalBeat ? t.cutscenes.ascendAsSovereign : t.common.continueLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
