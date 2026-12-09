import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { useTranslation } from './i18n';
import { INTRO_BEATS } from './story';

interface IntroCutsceneProps {
  onComplete: () => void;
}

const CREATOR_VERTS: [number, number, number][] = [
  [0, 0, 1.45],
  [1.08, 0, 0.08],
  [0, 1.08, 0.08],
  [-1.08, 0, 0.08],
  [0, -1.08, 0.08],
  [0, 0, -1.45],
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

// Top-down Flat Town district blocks around Dot's Home Square (in local sheet units centered at 0,0)
const TOWN_BLOCKS: Array<{
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'courtyard' | 'block' | 'triangle' | 'plaza';
}> = [
  { x: -340, y: -210, w: 120, h: 86, kind: 'block' },
  { x: -330, y: 120, w: 130, h: 92, kind: 'courtyard' },
  { x: -170, y: -230, w: 110, h: 72, kind: 'plaza' },
  { x: 185, y: -215, w: 135, h: 88, kind: 'block' },
  { x: 205, y: 125, w: 125, h: 84, kind: 'courtyard' },
  { x: -165, y: 145, w: 108, h: 76, kind: 'triangle' },
  { x: 38, y: -215, w: 96, h: 72, kind: 'triangle' },
  { x: 42, y: 150, w: 100, h: 70, kind: 'plaza' },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export const IntroCutscene: React.FC<IntroCutsceneProps> = ({ onComplete }) => {
  const { t } = useTranslation();
  const [beatIdx, setBeatIdx] = useState(0);
  const beatIdxRef = useRef(0);
  beatIdxRef.current = beatIdx;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const beatStartRef = useRef<number>(performance.now());

  const currentBeat = INTRO_BEATS[beatIdx];
  const localizedBeat = t.cutscenes.introBeats[currentBeat.id];
  const isFinalBeat = beatIdx >= INTRO_BEATS.length - 1;

  const handleAdvance = useCallback(() => {
    soundEngine.unlock();
    if (beatIdxRef.current + 1 < INTRO_BEATS.length) {
      const nextIdx = beatIdxRef.current + 1;
      const nextScene = INTRO_BEATS[nextIdx].scene;
      if (nextScene === 'glimpse_3d') {
        soundEngine.playAscensionChord();
      } else if (nextScene === 'circle_chases') {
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

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const startTime = performance.now();
    let lastFrameTime = startTime;

    // Smoothed overhead camera state in Flat Town sheet coordinates
    let camX = -85;
    let camY = 0;
    let camZoom = 1.12;

    // Overhead ink trail footprints left by Dot during panic & sheet exploration
    const footprints: Array<{ x: number; y: number; bornAt: number; size: number }> = [];
    let lastFootprintAt = 0;
    let prevScene = INTRO_BEATS[0].scene;

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;
      const t = (now - startTime) / 1000;
      const sceneAge = Math.max(0, (now - beatStartRef.current) / 1000);
      const beat = INTRO_BEATS[beatIdxRef.current];
      const scene = beat.scene;

      if (scene !== prevScene) {
        if (scene === 'home_voice' || scene === 'glimpse_3d') {
          footprints.length = 0;
        }
        prevScene = scene;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const stageCenterY = h < 640 ? h * 0.38 : h * 0.42;
      const responsiveScale = Math.max(0.62, Math.min(1.18, Math.min(w / 820, h / 620)));

      ctx.save();
      ctx.scale(dpr, dpr);

      if (scene === 'glimpse_3d') {
        // === OVERHEAD ZENITH 3D PLUNGE: Looking straight down into the 3rd Dimension ===
        const bg = ctx.createRadialGradient(w * 0.5, stageCenterY, 20, w * 0.5, stageCenterY, Math.max(w, h) * 0.72);
        bg.addColorStop(0, '#131D38');
        bg.addColorStop(0.55, '#090F1E');
        bg.addColorStop(1, '#04070E');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const cx = w * 0.5;
        const cy = stageCenterY;
        const baseR = Math.min(w, h) * 0.34;

        // Top-down concentric depth strata & vertical drop lines converging straight downward along Z
        ctx.save();
        for (let ring = 1; ring <= 6; ring++) {
          const depthProgress = ring / 6;
          const r = baseR * (0.22 + depthProgress * 1.15);
          ctx.strokeStyle = `rgba(56, 189, 248, ${(0.22 - depthProgress * 0.14).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let i = 0; i < 12; i++) {
          const ang = (i / 12) * Math.PI * 2 + (prefersReducedMotion ? 0 : t * 0.06);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.10)';
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * baseR * 0.18, cy + Math.sin(ang) * baseR * 0.18);
          ctx.lineTo(cx + Math.cos(ang) * baseR * 1.65, cy + Math.sin(ang) * baseR * 1.65);
          ctx.stroke();
        }

        // Distant miniature Flat Town parchment sheet far below on the Z floor
        const sheetSize = baseR * 0.52;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(prefersReducedMotion ? 0.15 : t * 0.08);
        ctx.fillStyle = 'rgba(246, 242, 233, 0.09)';
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
        ctx.lineWidth = 1;
        ctx.fillRect(-sheetSize * 0.7, -sheetSize * 0.5, sheetSize * 1.4, sheetSize);
        ctx.strokeRect(-sheetSize * 0.7, -sheetSize * 0.5, sheetSize * 1.4, sheetSize);
        ctx.strokeRect(-sheetSize * 0.38, -sheetSize * 0.2, sheetSize * 0.4, sheetSize * 0.4);
        ctx.restore();

        // The Creator viewed from overhead zenith looking down onto its spinning 3D polyhedron & astrolabe rings
        const scale = Math.min(w, h) * 0.17;
        const rotZ = prefersReducedMotion ? 0.45 : t * 0.62;
        const tiltX = prefersReducedMotion ? 0.35 : 0.38 + Math.sin(t * 0.7) * 0.14;
        const tiltY = prefersReducedMotion ? 0.2 : Math.cos(t * 0.55) * 0.16;

        const proj = CREATOR_VERTS.map((v) => {
          // Rotate in overhead X-Y plane then slight oblique zenith tilt
          const cosZ = Math.cos(rotZ);
          const sinZ = Math.sin(rotZ);
          const x1 = v[0] * cosZ - v[1] * sinZ;
          const y1 = v[0] * sinZ + v[1] * cosZ;
          const z1 = v[2];

          const cosX = Math.cos(tiltX);
          const sinX = Math.sin(tiltX);
          const y2 = y1 * cosX - z1 * sinX;
          const z2 = y1 * sinX + z1 * cosX;

          const cosY = Math.cos(tiltY);
          const sinY = Math.sin(tiltY);
          const x3 = x1 * cosY + z2 * sinY;
          const z3 = -x1 * sinY + z2 * cosY;

          const p = 3.8 / (3.8 - z3 * 0.55);
          return [cx + x3 * scale * p, cy + y2 * scale * p];
        });

        const creatorGlow = ctx.createRadialGradient(cx, cy, 8, cx, cy, scale * 1.65);
        creatorGlow.addColorStop(0, 'rgba(251, 191, 36, 0.38)');
        creatorGlow.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
        creatorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = creatorGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, scale * 1.65, 0, Math.PI * 2);
        ctx.fill();

        // Outer overhead astrolabe rings circling The Creator
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(prefersReducedMotion ? 0.2 : t * 0.35);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, scale * 1.32, scale * 0.92, 0.3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.rotate(prefersReducedMotion ? -0.4 : -t * 0.72);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
        ctx.beginPath();
        ctx.ellipse(0, 0, scale * 1.05, scale * 1.24, -0.45, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Creator Wireframe Octahedron
        ctx.strokeStyle = '#FBBF24';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        for (const [a, b] of CREATOR_EDGES) {
          ctx.moveTo(proj[a][0], proj[a][1]);
          ctx.lineTo(proj[b][0], proj[b][1]);
        }
        ctx.stroke();

        // Tiny amazed Dot hovering in overhead orbit around The Creator
        const orbitA = prefersReducedMotion ? 2.4 : 2.3 + Math.sin(t * 0.9) * 0.22;
        const dotDist = Math.min(w * 0.22, scale * 1.55);
        const dotX = cx + Math.cos(orbitA) * dotDist;
        const dotY = cy + Math.sin(orbitA) * dotDist * 0.72;

        // Soft glowing drop tether down toward the Creator's plane
        ctx.strokeStyle = 'rgba(255, 251, 235, 0.22)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(dotX, dotY);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#FFFBEB';
        ctx.beginPath();
        ctx.arc(dotX, dotY, 10.5, 0, Math.PI * 2);
        ctx.fill();

        const lookAngle = Math.atan2(cy - dotY, cx - dotX);
        const ex = Math.cos(lookAngle) * 2.5;
        const ey = Math.sin(lookAngle) * 2.5;
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(dotX + ex - ey * 0.95, dotY + ey + ex * 0.95, 2, 0, Math.PI * 2);
        ctx.arc(dotX + ex + ey * 0.95, dotY + ey - ex * 0.95, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // === TOP-DOWN OVERHEAD FLAT TOWN CAMERA ===
        // Determine overhead camera target and zoom for each story beat
        const homeX = -95;
        const homeY = 0;
        const boxSize = 152;
        const circleRestX = 148;
        const circleRestY = 0;

        let targetCamX = homeX;
        let targetCamY = homeY;
        let targetZoom = 1.15;

        if (scene === 'home_voice') {
          targetCamX = homeX + 18;
          targetCamY = 0;
          targetZoom = 1.16;
        } else if (scene === 'circle_appears') {
          targetCamX = 20;
          targetCamY = 0;
          targetZoom = 1.02;
        } else if (scene === 'circle_chases') {
          targetCamX = 12;
          targetCamY = 0;
          targetZoom = 1.06;
        } else if (scene === 'return_flat_town') {
          targetCamX = 18;
          targetCamY = 0;
          targetZoom = 0.94;
        } else if (scene === 'leap_into_circle') {
          const p = prefersReducedMotion ? 0.5 : easeInOutCubic(sceneAge / 1.15);
          targetCamX = lerp(45, circleRestX, p);
          targetCamY = 0;
          targetZoom = lerp(1.0, 1.38, p);
        }

        const camEase = prefersReducedMotion ? 1 : 1 - Math.exp(-4.2 * dt);
        camX = lerp(camX, targetCamX, camEase);
        camY = lerp(camY, targetCamY, camEase);
        camZoom = lerp(camZoom, targetZoom, camEase);

        // Flat Town Parchment Paper Surface
        const bg = ctx.createRadialGradient(w * 0.5, stageCenterY, 40, w * 0.5, stageCenterY, Math.max(w, h) * 0.78);
        bg.addColorStop(0, '#F7F3EA');
        bg.addColorStop(1, '#E6DEC9');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.translate(w * 0.5, stageCenterY);
        ctx.scale(camZoom * responsiveScale, camZoom * responsiveScale);
        ctx.translate(-camX, -camY);

        // Architectural Sheet Margin & Outer Drafting Bounds
        const sheetW = 860;
        const sheetH = 540;
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-sheetW * 0.5, -sheetH * 0.5, sheetW, sheetH);

        // Overhead Blueprint Grid
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.068)';
        ctx.lineWidth = 1;
        const step = 48;
        ctx.beginPath();
        for (let gx = -sheetW * 0.5; gx <= sheetW * 0.5; gx += step) {
          ctx.moveTo(gx, -sheetH * 0.5);
          ctx.lineTo(gx, sheetH * 0.5);
        }
        for (let gy = -sheetH * 0.5; gy <= sheetH * 0.5; gy += step) {
          ctx.moveTo(-sheetW * 0.5, gy);
          ctx.lineTo(sheetW * 0.5, gy);
        }
        ctx.stroke();

        // Overhead walkways connecting Home Square to East Plaza & districts
        ctx.fillStyle = 'rgba(15, 23, 42, 0.045)';
        ctx.fillRect(homeX + boxSize * 0.5, -34, 240, 68);
        ctx.fillRect(-sheetW * 0.44, -18, 175, 36);
        ctx.fillRect(homeX - 18, -sheetH * 0.42, 36, sheetH * 0.84);

        // Top-down surrounding Flat Town structures & courtyards
        TOWN_BLOCKS.forEach((blk) => {
          ctx.save();
          // Subtle paper-ink elevation shadow (top-down directional offset)
          ctx.fillStyle = 'rgba(15, 23, 42, 0.07)';
          if (blk.kind === 'triangle') {
            ctx.beginPath();
            ctx.moveTo(blk.x + blk.w * 0.5 + 5, blk.y + 5);
            ctx.lineTo(blk.x + blk.w + 5, blk.y + blk.h + 5);
            ctx.lineTo(blk.x + 5, blk.y + blk.h + 5);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
            ctx.strokeStyle = 'rgba(30, 41, 59, 0.34)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(blk.x + blk.w * 0.5, blk.y);
            ctx.lineTo(blk.x + blk.w, blk.y + blk.h);
            ctx.lineTo(blk.x, blk.y + blk.h);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillRect(blk.x + 5, blk.y + 5, blk.w, blk.h);
            ctx.fillStyle =
              blk.kind === 'courtyard'
                ? 'rgba(255, 255, 255, 0.25)'
                : 'rgba(15, 23, 42, 0.06)';
            ctx.strokeStyle = 'rgba(30, 41, 59, 0.32)';
            ctx.lineWidth = 1.6;
            ctx.fillRect(blk.x, blk.y, blk.w, blk.h);
            ctx.strokeRect(blk.x, blk.y, blk.w, blk.h);
            if (blk.kind === 'plaza') {
              ctx.strokeStyle = 'rgba(30, 41, 59, 0.16)';
              ctx.beginPath();
              ctx.arc(blk.x + blk.w * 0.5, blk.y + blk.h * 0.5, 16, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
          ctx.restore();
        });

        // === DOT'S HOME SQUARE (Top-Down Architectural Plan with East Doorway) ===
        const boxLeft = homeX - boxSize * 0.5;
        const boxRight = homeX + boxSize * 0.5;
        const boxTop = homeY - boxSize * 0.5;
        const boxBottom = homeY + boxSize * 0.5;
        const doorHalf = 28;

        // Soft floor fill & subtle wall shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
        ctx.fillRect(boxLeft + 6, boxTop + 6, boxSize, boxSize);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.fillRect(boxLeft, boxTop, boxSize, boxSize);

        // Inked walls with open doorway on the right (east) corridor
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 3;
        ctx.lineCap = 'square';
        ctx.beginPath();
        // Top, Left, Bottom walls
        ctx.moveTo(boxRight, boxTop);
        ctx.lineTo(boxLeft, boxTop);
        ctx.lineTo(boxLeft, boxBottom);
        ctx.lineTo(boxRight, boxBottom);
        // East wall upper & lower segments leaving open threshold
        ctx.moveTo(boxRight, boxTop);
        ctx.lineTo(boxRight, homeY - doorHalf);
        ctx.moveTo(boxRight, homeY + doorHalf);
        ctx.lineTo(boxRight, boxBottom);
        ctx.stroke();

        // Inner architectural floor ticks
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.14)';
        ctx.lineWidth = 1;
        ctx.strokeRect(boxLeft + 10, boxTop + 10, boxSize - 20, boxSize - 20);

        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(30, 41, 59, 0.56)';
        ctx.textAlign = 'left';
        ctx.fillText('HOME · FLAT TOWN', boxLeft + 12, boxTop + 22);

        // Compass crosshair marker on East Plaza
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(circleRestX, circleRestY, 38, 0, Math.PI * 2);
        ctx.stroke();

        // Overhead Acoustic Voice Ripples from "nowhere at all" in home_voice
        if (scene === 'home_voice' && beat.speaker === 'The Creator') {
          for (let r = 0; r < 4; r++) {
            const p = (t * 0.65 + r * 0.25) % 1;
            ctx.strokeStyle = `rgba(217, 119, 6, ${(1 - p) * 0.45})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(homeX, homeY, 16 + p * 115, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // === PULSING CIRCLE (Overhead Planar Aperture) ===
        let circleX = circleRestX;
        let circleY = circleRestY;
        const showCircle = scene !== 'home_voice';

        if (scene === 'circle_chases') {
          const rush = prefersReducedMotion ? 0.85 : easeInOutCubic(sceneAge / 1.45);
          circleX = lerp(circleRestX, homeX + 22, rush);
          circleY = lerp(circleRestY, homeY, rush);
        } else if (scene === 'return_flat_town' || scene === 'leap_into_circle') {
          circleX = circleRestX;
          circleY = circleRestY;
        }

        if (showCircle) {
          const pulse = prefersReducedMotion ? 0 : Math.sin(t * 4.2) * 5;
          const halo = ctx.createRadialGradient(
            circleX,
            circleY,
            4,
            circleX,
            circleY,
            64 + pulse,
          );
          halo.addColorStop(0, 'rgba(217, 119, 6, 0.45)');
          halo.addColorStop(0.55, 'rgba(2, 132, 199, 0.18)');
          halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(circleX, circleY, 64 + pulse, 0, Math.PI * 2);
          ctx.fill();

          // Rotating outer cardinal ticks seen from top-down
          ctx.save();
          ctx.translate(circleX, circleY);
          ctx.rotate(prefersReducedMotion ? 0.3 : t * 1.15);
          ctx.strokeStyle = 'rgba(217, 119, 6, 0.72)';
          ctx.lineWidth = 1.4;
          for (let k = 0; k < 4; k++) {
            const a = (k * Math.PI) / 2;
            const rIn = 27 + pulse * 0.45;
            const rOut = 35 + pulse * 0.55;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
            ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
            ctx.stroke();
          }
          ctx.restore();

          ctx.strokeStyle = '#D97706';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(circleX, circleY, 24 + pulse * 0.55, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#0284C7';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(circleX, circleY, 15 - pulse * 0.35, 0, Math.PI * 2);
          ctx.stroke();

          // Expanding shockwave ripple when Dot leaps into the Circle
          if (scene === 'leap_into_circle') {
            const p = prefersReducedMotion ? 0.5 : clamp01(sceneAge / 1.15);
            if (p > 0.45) {
              const rp = (p - 0.45) / 0.55;
              ctx.strokeStyle = `rgba(217, 119, 6, ${((1 - rp) * 0.65).toFixed(3)})`;
              ctx.lineWidth = 2.5 * (1 - rp * 0.6);
              ctx.beginPath();
              ctx.arc(circleX, circleY, 24 + rp * 95, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        }

        // === DOT OVERHEAD MOTION & PATHING ===
        let dotX = homeX;
        let dotY = homeY;
        let dotScale = 1;
        let dotAlpha = 1;
        let lookAngle = 0;
        let shadowOffset = 3;

        if (scene === 'home_voice') {
          const idleAngle = prefersReducedMotion ? 0 : t * 1.4;
          dotX = homeX + Math.cos(idleAngle * 0.6) * 6;
          dotY = homeY + Math.sin(idleAngle * 0.8) * 5;
          lookAngle = beat.speaker === 'Dot' ? Math.sin(t * 2.5) * 0.8 : 0.25;
        } else if (scene === 'circle_appears') {
          const drift = prefersReducedMotion ? 1 : clamp01(sceneAge / 0.9);
          dotX = lerp(homeX, homeX + 46, easeInOutCubic(drift));
          dotY = Math.sin(t * 1.6) * 4;
          lookAngle = Math.atan2(circleY - dotY, circleX - dotX);
        } else if (scene === 'circle_chases') {
          if (sceneAge < 1.28 && !prefersReducedMotion) {
            // Top-down frantic zigzag inside Home Square toward the east exit!
            const phase = sceneAge * 10.5;
            dotX = homeX + Math.sin(phase) * 44 + sceneAge * 26;
            dotY = Math.cos(phase * 1.35) * 38;
            lookAngle = Math.atan2(-Math.sin(phase * 1.35), Math.cos(phase));
            if (t - lastFootprintAt > 0.055) {
              lastFootprintAt = t;
              footprints.push({ x: dotX, y: dotY, bornAt: t, size: 4.5 });
            }
          } else {
            dotX = circleX;
            dotY = circleY;
            dotAlpha = 0.52;
            dotScale = 0.72;
            lookAngle = 0;
          }
        } else if (scene === 'return_flat_town') {
          // Exploring the outer edges of the Flat Town sheet before settling near the Circle
          if (prefersReducedMotion) {
            dotX = 78;
            dotY = 12;
            lookAngle = Math.atan2(circleY - dotY, circleX - dotX);
          } else {
            const wanderT = clamp01(sceneAge / 2.2);
            const pathAng = lerp(-Math.PI * 0.85, 0.08, easeInOutCubic(wanderT));
            const rx = 148;
            const ry = 108;
            const px = homeX + 95 + Math.cos(pathAng) * rx;
            const py = Math.sin(pathAng) * ry;
            dotX = lerp(px, 76, Math.max(0, (wanderT - 0.65) / 0.35));
            dotY = lerp(py, 6, Math.max(0, (wanderT - 0.65) / 0.35));
            lookAngle = Math.atan2(circleY - dotY, circleX - dotX);
            if (wanderT < 0.96 && t - lastFootprintAt > 0.075) {
              lastFootprintAt = t;
              footprints.push({ x: dotX, y: dotY, bornAt: t, size: 4 });
            }
          }
        } else if (scene === 'leap_into_circle') {
          const p = prefersReducedMotion ? 0.55 : clamp01(sceneAge / 1.12);
          const startX = 76;
          const startY = 6;
          const ep = easeInOutCubic(p);
          dotX = lerp(startX, circleX, ep);
          dotY = lerp(startY, circleY, ep);
          // From overhead camera, hopping into the Circle lifts Dot slightly closer to camera then plunges into center!
          const hopHeight = Math.sin(p * Math.PI);
          dotScale = (1 + hopHeight * 0.34) * (p > 0.72 ? 1 - (p - 0.72) / 0.28 * 0.82 : 1);
          shadowOffset = 3 + hopHeight * 14;
          dotAlpha = p > 0.82 ? 1 - (p - 0.82) / 0.18 : 1;
          lookAngle = Math.atan2(circleY - startY, circleX - startX);
        }

        // Draw lingering top-down ink trail footprints on the parchment
        for (let i = footprints.length - 1; i >= 0; i--) {
          const fp = footprints[i];
          const age = t - fp.bornAt;
          if (age > 1.8) {
            footprints.splice(i, 1);
            continue;
          }
          const fa = (1 - age / 1.8) * 0.26;
          ctx.fillStyle = `rgba(15, 23, 42, ${fa.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(fp.x, fp.y, fp.size * (1 - age / 3.2), 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw Dot from overhead with ground shadow + directional top-down eyes
        if (dotAlpha > 0.01) {
          // Ground contact shadow (separates smoothly when Dot hops toward overhead camera)
          ctx.fillStyle = `rgba(15, 23, 42, ${(0.18 * dotAlpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(
            dotX + shadowOffset * 0.7,
            dotY + shadowOffset,
            11 * Math.max(0.55, 1 - (shadowOffset - 3) * 0.025),
            9.5 * Math.max(0.55, 1 - (shadowOffset - 3) * 0.025),
            0,
            0,
            Math.PI * 2,
          );
          ctx.fill();

          ctx.save();
          ctx.globalAlpha = dotAlpha;
          ctx.translate(dotX, dotY);
          ctx.scale(dotScale, dotScale);

          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();

          // Overhead rim highlight
          ctx.strokeStyle = 'rgba(248, 250, 252, 0.28)';
          ctx.lineWidth = 1.1;
          ctx.stroke();

          // Top-down eyes rotated toward lookAngle
          const lx = Math.cos(lookAngle);
          const ly = Math.sin(lookAngle);
          const px = -ly;
          const py = lx;
          ctx.fillStyle = '#F8FAFC';
          ctx.beginPath();
          ctx.arc(lx * 4.2 + px * 3.1, ly * 4.2 + py * 3.1, 2.05, 0, Math.PI * 2);
          ctx.arc(lx * 4.2 - px * 3.1, ly * 4.2 - py * 3.1, 2.05, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.restore();
      }

      ctx.restore();
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden select-none bg-[#080C15]">
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Header Pill-free Controls */}
      <div className="fixed top-[max(0.85rem,env(safe-area-inset-top))] inset-x-3 sm:inset-x-5 z-20 flex items-center justify-between gap-3">
        <div className="px-3 sm:px-3.5 py-1.5 rounded-lg bg-[#0D1321]/85 border border-white/15 text-[11px] sm:text-xs font-medium text-amber-300 truncate min-w-0">
          {t.cutscenes.prologue} · {localizedBeat?.stageNote || currentBeat.stageNote || 'Flat Town'}
        </div>
        <button
          type="button"
          onClick={onComplete}
          className="px-3 sm:px-3.5 py-1.5 rounded-lg bg-[#0D1321]/85 hover:bg-slate-900 border border-white/15 text-[11px] sm:text-xs font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="sm:hidden">{t.cutscenes.skip}</span>
          <span className="hidden sm:inline">{t.cutscenes.skipIntro}</span>
        </button>
      </div>

      {/* Story Dialogue Card */}
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-6 left-1/2 -translate-x-1/2 z-20 w-[min(680px,92vw)] rounded-2xl bg-[#0D1321]/95 border border-amber-400/30 p-4 sm:p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 text-xs mb-2">
          <span
            className={`font-semibold tracking-wide ${
              currentBeat.speaker === 'The Creator'
                ? 'text-amber-300'
                : currentBeat.speaker === 'Dot'
                  ? 'text-sky-300'
                  : 'text-slate-400 uppercase tracking-[0.16em]'
            }`}
          >
            {localizedBeat?.speaker ?? currentBeat.speaker}
          </span>
          <span className="font-mono tabular-nums text-slate-400">
            {beatIdx + 1} / {INTRO_BEATS.length}
          </span>
        </div>

        <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.25rem]">
          {localizedBeat?.line ?? currentBeat.line}
        </p>

        <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] sm:text-xs text-slate-400">
            <span className="sm:hidden">{t.cutscenes.tapToAdvance}</span>
            <span className="hidden sm:inline">{t.cutscenes.pressToContinue}</span>
          </span>
          <button
            type="button"
            onClick={handleAdvance}
            className="px-4 sm:px-5 py-2 min-h-[40px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFinalBeat ? t.cutscenes.hopIntoCircle : t.common.continueLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
