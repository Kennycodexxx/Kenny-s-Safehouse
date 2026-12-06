import React, { useEffect, useRef } from 'react';
import {
  formatKeyBindingsSummary,
  type ControlProfile,
} from '../game/controlsConfig';
import {
  DIFFICULTY_CONFIGS,
  type GameDifficulty,
} from '../game/types';

interface TitleScreenProps {
  hasProgress: boolean;
  highestChapterLabel: string;
  lumenBalance: number;
  dailyQuestsCompleted: number;
  difficulty: GameDifficulty;
  controlProfile?: ControlProfile;
  onSelectDifficulty: (difficulty: GameDifficulty) => void;
  onStartNew: () => void;
  onContinue: () => void;
  onWatchIntro: () => void;
  onOpenQuests: () => void;
  onOpenShop: () => void;
  onOpenChapters: () => void;
  onOpenLeaderboard: () => void;
  onOpenControls: () => void;
}

const DIFFICULTY_OPTIONS: GameDifficulty[] = ['easy', 'normal', 'hard'];

const OCTA_VERTS: [number, number, number][] = [
  [0, 1.35, 0],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
  [0, 0, -1],
  [0, -1.35, 0],
];
const OCTA_EDGES: [number, number][] = [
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

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasProgress,
  highestChapterLabel,
  lumenBalance,
  dailyQuestsCompleted,
  difficulty,
  controlProfile,
  onSelectDifficulty,
  onStartNew,
  onContinue,
  onWatchIntro,
  onOpenQuests,
  onOpenShop,
  onOpenChapters,
  onOpenLeaderboard,
  onOpenControls,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      const t = (now - start) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#080C15');
      bg.addColorStop(1, '#121A2B');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle drafting grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
      ctx.lineWidth = 1;
      const step = 64;
      ctx.beginPath();
      for (let x = 0; x < w; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y < h; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Rotating 3D octahedron in background
      const cx = w * 0.5;
      const cy = h * 0.42;
      const scale = Math.min(w, h) * 0.17;
      const proj = OCTA_VERTS.map((v) => {
        const cosY = Math.cos(t * 0.35);
        const sinY = Math.sin(t * 0.35);
        const x1 = v[0] * cosY - v[2] * sinY;
        const z1 = v[0] * sinY + v[2] * cosY;
        const cosX = Math.cos(0.45);
        const sinX = Math.sin(0.45);
        const y2 = v[1] * cosX - z1 * sinX;
        const z2 = v[1] * sinX + z1 * cosX;
        const p = 4.2 / (4.2 + z2 * 0.5);
        return [cx + x1 * scale * p, cy + y2 * scale * p];
      });

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (const [a, b] of OCTA_EDGES) {
        ctx.moveTo(proj[a][0], proj[a][1]);
        ctx.lineTo(proj[b][0], proj[b][1]);
      }
      ctx.stroke();

      // Flat 2D ground horizon line & bouncing Dot
      const lineY = h * 0.72;
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.14, lineY);
      ctx.lineTo(w * 0.86, lineY);
      ctx.stroke();

      const bounce = Math.abs(Math.sin(t * 2.1)) * 22;
      const dotX = cx;
      const dotY = lineY - 12 - bounce;

      const glow = ctx.createRadialGradient(dotX, dotY, 4, dotX, dotY, 42);
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.45)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 42, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.arc(dotX, dotY, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(dotX - 3.2, dotY - 1.5, 2, 0, Math.PI * 2);
      ctx.arc(dotX + 3.2, dotY - 1.5, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-y-auto overflow-x-hidden">
      <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none" />

      <div className="relative z-10 min-h-full w-full flex items-center justify-center px-4 sm:px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.75rem,env(safe-area-inset-bottom))]">
        <div className="max-w-2xl w-full text-center flex flex-col items-center my-auto">
          <p className="text-[11px] sm:text-xs uppercase tracking-[0.24em] text-amber-300/90 font-medium">
            A 2D-to-4D Platforming Odyssey
          </p>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-white mt-2.5 sm:mt-3 text-balance">
            Dot Ascension
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg mt-3 sm:mt-4">
            Born inside a quiet square in Flat Town, a curious 2D Dot follows a
            Pulsing Circle and the unseen voice of The Creator—ascending from flat
            planes into 3D depth, and onward to rule the 4D Sovereign Continuum.
          </p>

          <div className="mt-5 sm:mt-6 flex flex-col items-center gap-2">
            <div
              role="radiogroup"
              aria-label="Difficulty"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900/85 border border-white/15 backdrop-blur-md"
            >
              {DIFFICULTY_OPTIONS.map((opt) => {
                const cfg = DIFFICULTY_CONFIGS[opt];
                const active = difficulty === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSelectDifficulty(opt)}
                    className={`px-3.5 sm:px-4 py-2 min-h-[38px] rounded-lg text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-white/10 font-medium'
                    }`}
                  >
                    {cfg.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-400 max-w-md px-2">
              {DIFFICULTY_CONFIGS[difficulty].description}
            </p>
          </div>

          <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {hasProgress ? (
              <>
                <button
                  type="button"
                  onClick={onContinue}
                  className="px-5 sm:px-6 min-h-[44px] py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Continue ({highestChapterLabel})
                </button>
                <button
                  type="button"
                  onClick={onStartNew}
                  className="px-4 sm:px-5 min-h-[44px] py-2.5 rounded-xl border border-white/20 text-white hover:bg-white/10 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  New Journey
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onStartNew}
                className="px-7 min-h-[44px] py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Journey
              </button>
            )}

            <button
              type="button"
              onClick={onWatchIntro}
              className="px-4 sm:px-5 min-h-[44px] py-2.5 rounded-xl border border-white/15 text-slate-200 hover:bg-white/10 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Story Intro
            </button>

            <button
              type="button"
              onClick={onOpenQuests}
              className="px-4 sm:px-5 min-h-[44px] py-2.5 rounded-xl border border-emerald-400/35 text-emerald-200 hover:bg-emerald-500/15 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Daily Quests{' '}
              <span className="font-mono tabular-nums text-xs opacity-85">
                ({dailyQuestsCompleted}/3)
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenShop}
              className="px-4 sm:px-5 min-h-[44px] py-2.5 rounded-xl border border-amber-400/35 text-amber-200 hover:bg-amber-500/15 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Skin Shop
            </button>

            <button
              type="button"
              onClick={onOpenChapters}
              className="px-4 sm:px-5 min-h-[44px] py-2.5 rounded-xl border border-white/15 text-slate-200 hover:bg-white/10 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Chapters
            </button>

            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="px-4 sm:px-5 min-h-[44px] py-2.5 rounded-xl border border-white/15 text-slate-200 hover:bg-white/10 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Leaderboard
            </button>

            <button
              type="button"
              onClick={onOpenControls}
              className="px-4 sm:px-5 min-h-[44px] py-2.5 rounded-xl border border-sky-400/35 text-sky-200 hover:bg-sky-500/15 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Controls
            </button>
          </div>

          <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 text-xs text-slate-400">
            <span className="md:hidden">
              Touch: {controlProfile?.movementStyle === 'split' ? 'Tap ← / →' : 'Slide ← / →'} · Tap ↑ Jump · Phase
            </span>
            <span className="hidden md:inline">
              Move:{' '}
              {controlProfile
                ? `${formatKeyBindingsSummary(controlProfile.keyBindings.moveLeft, 1)} / ${formatKeyBindingsSummary(controlProfile.keyBindings.moveRight, 1)}`
                : '← / →'}
            </span>
            <span className="hidden md:inline" aria-hidden="true">·</span>
            <span className="hidden md:inline">
              Jump / 2× Jump:{' '}
              {controlProfile
                ? formatKeyBindingsSummary(controlProfile.keyBindings.jump, 2)
                : '↑ / Space'}
            </span>
            <span className="hidden md:inline" aria-hidden="true">·</span>
            <span className="hidden md:inline">
              Phase:{' '}
              {controlProfile
                ? formatKeyBindingsSummary(controlProfile.keyBindings.phase, 2)
                : 'Ctrl / E'}
            </span>
            <span className="hidden md:inline" aria-hidden="true">·</span>
            <span className="hidden md:inline">
              Talk:{' '}
              {controlProfile
                ? formatKeyBindingsSummary(controlProfile.keyBindings.interact, 1)
                : 'F'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-amber-300/90">
              Wallet: {lumenBalance.toLocaleString()} Lumens
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
