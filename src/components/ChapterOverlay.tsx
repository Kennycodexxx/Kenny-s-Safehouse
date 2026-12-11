import React, { useEffect, useRef, useState } from 'react';
import {
  ACHIEVEMENTS,
  getAchievementProgressValue,
  type AchievementId,
  type AchievementTier,
} from '../game/achievements';
import { formatRunTime } from '../game/leaderboard';
import {
  ACT1_CHAPTERS,
  ACT2_CHAPTERS,
  ACT3_CHAPTERS,
  ACT4_CHAPTERS,
  ACT5_CHAPTERS,
  ACT6_CHAPTERS,
  ACT7_CHAPTERS,
  CHAPTERS,
  formatStageShortLabel,
  TOTAL_LUMENS,
} from '../game/levels';
import { SAGA_ACTS } from '../game/story';
import { useTranslation } from '../game/i18n';
import {
  MAX_STAGE_INDEX,
  SANCTUARY_STAGE_INDEX,
  type ChapterDef,
  type ChapterLeaderboardMap,
  type JourneyProgress,
} from '../game/types';
import { AchievementBadgeIcon } from './AchievementBadge';
import { LanguageSelector } from './LanguageSelector';

interface ChapterOverlayProps {
  mode: 'chapters' | 'pause' | 'complete';
  completeVariant?:
    | 'creator'
    | 'monarch'
    | 'ascension'
    | 'sovereign_crown'
    | 'unwritten_margin'
    | 'fifth_axis'
    | 'folded_canvas';
  initialTab?: AtlasTab;
  highestUnlocked: number;
  currentChapterIndex: number;
  score: number;
  lumensCount: number;
  deaths: number;
  elapsedSeconds: number;
  chapterElapsedSeconds?: number;
  checkpointLabel?: string;
  dailyQuestsCompleted?: number;
  leaderboard: ChapterLeaderboardMap;
  progress: JourneyProgress;
  recentAchievementIds?: AchievementId[];
  onSelectChapter: (index: number) => void;
  onUnlockAll: () => void;
  onResume: () => void;
  onRestartChapter?: () => void;
  onWatchIntro?: () => void;
  onWatchMonarchFinale?: () => void;
  onOpenQuests?: () => void;
  onOpenShop?: () => void;
  onOpenChapters?: () => void;
  onOpenControls?: () => void;
  onOpenPhotoMode?: () => void;
  onOpenLeaderboard: () => void;
  onReturnTitle: () => void;
  onRestartJourney: () => void;
  onClose: () => void;
}

export type AtlasTab =
  | 'act1'
  | 'sanctuary'
  | 'act2'
  | 'act3'
  | 'act4'
  | 'act5'
  | 'act6'
  | 'act7'
  | 'badges';

const TIER_LABEL: Record<AchievementTier, string> = {
  bronze: 'Bronze',
  silver: 'Silver',
  gold: 'Gold',
  prismatic: 'Prismatic',
};

const TIER_CARD_ACCENT: Record<AchievementTier, string> = {
  bronze: 'bg-amber-500/10 border-amber-500/30',
  silver: 'bg-sky-500/10 border-sky-400/35',
  gold: 'bg-amber-400/15 border-amber-300/45',
  prismatic: 'bg-fuchsia-500/15 border-fuchsia-400/45',
};

function getTabForStage(stageIndex: number): AtlasTab {
  if (stageIndex === SANCTUARY_STAGE_INDEX) return 'sanctuary';
  if (stageIndex >= 97) return 'act7';
  if (stageIndex >= 85) return 'act6';
  if (stageIndex >= 73) return 'act5';
  if (stageIndex >= 48) return 'act4';
  if (stageIndex >= 28) return 'act3';
  if (stageIndex >= 13) return 'act2';
  return 'act1';
}

type CompleteVariant = NonNullable<ChapterOverlayProps['completeVariant']>;

interface ExplosionParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  spin: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'diamond' | 'orb' | 'spark' | 'star';
  gravity: number;
  drag: number;
  twinklePhase: number;
  twinkleSpeed: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
}

const EXPLOSION_PALETTES: Record<CompleteVariant, string[]> = {
  creator: ['#FBBF24', '#F59E0B', '#FEF08A', '#38BDF8', '#FFFFFF'],
  monarch: ['#E879F9', '#A855F7', '#FBBF24', '#38BDF8', '#F5D0FE'],
  ascension: ['#22D3EE', '#E879F9', '#FBBF24', '#F472B6', '#E0F2FE'],
  sovereign_crown: ['#34D399', '#FBBF24', '#22D3EE', '#E879F9', '#FFFFFF'],
  unwritten_margin: ['#FB7185', '#F8FAFC', '#F43F5E', '#38BDF8', '#FBBF24'],
  fifth_axis: ['#FDE047', '#C084FC', '#22D3EE', '#FFFFFF', '#FB7185'],
  folded_canvas: ['#38BDF8', '#FBBF24', '#F8FAFC', '#34D399', '#E879F9'],
};

const ChapterCompleteExplosion: React.FC<{ variant: CompleteVariant }> = ({
  variant,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const palette = EXPLOSION_PALETTES[variant];
    const particles: ExplosionParticle[] = [];
    const rings: ShockwaveRing[] = [];
    const shapes: ExplosionParticle['shape'][] = [
      'diamond',
      'orb',
      'spark',
      'star',
    ];
    const isGrand =
      variant === 'ascension' ||
      variant === 'sovereign_crown' ||
      variant === 'unwritten_margin' ||
      variant === 'fifth_axis' ||
      variant === 'folded_canvas';

    const spawnBurst = (
      cx: number,
      cy: number,
      count: number,
      speedMin: number,
      speedMax: number,
      upwardBias = 0,
      includeRing = true,
    ) => {
      if (includeRing) {
        rings.push({
          x: cx,
          y: cy,
          radius: 8,
          maxRadius: Math.min(width, height) * (isGrand ? 0.42 : 0.34),
          life: 0,
          maxLife: 0.78,
          color: palette[0],
          lineWidth: 2.8,
        });
      }
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.32;
        const speed = speedMin + Math.random() * (speedMax - speedMin);
        const shape = shapes[Math.floor(Math.random() * shapes.length)];
        particles.push({
          x: cx + (Math.random() - 0.5) * 14,
          y: cy + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - upwardBias,
          size:
            shape === 'spark'
              ? 4.5 + Math.random() * 5.5
              : 2.5 + Math.random() * 4.2,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 8,
          life: 0,
          maxLife: 1.35 + Math.random() * 1.45,
          color: palette[Math.floor(Math.random() * palette.length)],
          shape,
          gravity: 190 + Math.random() * 140,
          drag: 0.968 + Math.random() * 0.018,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 6 + Math.random() * 8,
        });
      }
    };

    // Initial triumphant central burst around the completion crest
    const centerX = width * 0.5;
    const centerY = height * 0.32;
    spawnBurst(centerX, centerY, isGrand ? 84 : 68, 150, 560, 75, true);

    // Scheduled secondary celebratory volleys
    const timers: number[] = [];
    timers.push(
      window.setTimeout(() => {
        spawnBurst(width * 0.24, height * 0.42, 38, 140, 440, 180, true);
        spawnBurst(width * 0.76, height * 0.42, 38, 140, 440, 180, true);
      }, 220),
    );
    timers.push(
      window.setTimeout(() => {
        spawnBurst(
          width * 0.5,
          height * 0.22,
          isGrand ? 54 : 36,
          110,
          390,
          120,
          isGrand,
        );
      }, 480),
    );
    if (
      variant === 'sovereign_crown' ||
      variant === 'unwritten_margin' ||
      variant === 'fifth_axis' ||
      variant === 'folded_canvas'
    ) {
      timers.push(
        window.setTimeout(() => {
          spawnBurst(width * 0.34, height * 0.28, 30, 120, 360, 140, false);
          spawnBurst(width * 0.66, height * 0.28, 30, 120, 360, 140, false);
        }, 760),
      );
    }

    let rafId = 0;
    let lastTime = performance.now();
    let allScheduledFired = false;
    const finishScheduleTimer = window.setTimeout(() => {
      allScheduledFired = true;
    }, 820);
    timers.push(finishScheduleTimer);

    const drawDiamond = (p: ExplosionParticle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.65, 0);
      ctx.lineTo(0, p.size);
      ctx.lineTo(-p.size * 0.65, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawStar = (p: ExplosionParticle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      const outer = p.size * 1.15;
      const inner = p.size * 0.34;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const b = a + Math.PI / 4;
        if (i === 0) {
          ctx.moveTo(Math.cos(a) * outer, Math.sin(a) * outer);
        } else {
          ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
        }
        ctx.lineTo(Math.cos(b) * inner, Math.sin(b) * inner);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.life += dt;
        const t = r.life / r.maxLife;
        if (t >= 1) {
          rings.splice(i, 1);
          continue;
        }
        const eased = 1 - Math.pow(1 - t, 3);
        const radius = r.radius + (r.maxRadius - r.radius) * eased;
        const alpha = (1 - t) * 0.45;
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = Math.max(0.5, r.lineWidth * (1 - t * 0.7));
        ctx.stroke();
      }

      const dragStep = dt * 60;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const factor = Math.pow(p.drag, dragStep);
        p.vx *= factor;
        p.vy = p.vy * factor + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.spin * dt;

        const progress = p.life / p.maxLife;
        const fadeIn = Math.min(1, p.life / 0.08);
        const fadeOut = Math.pow(1 - progress, 1.4);
        const twinkle =
          0.72 + 0.28 * Math.sin(p.life * p.twinkleSpeed + p.twinklePhase);
        const alpha = Math.max(0, Math.min(1, fadeIn * fadeOut * twinkle * 0.9));

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;

        if (p.shape === 'orb') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'spark') {
          const speed = Math.hypot(p.vx, p.vy) || 1;
          const tailLen = Math.min(20, Math.max(5, speed * 0.032));
          const nx = p.vx / speed;
          const ny = p.vy / speed;
          ctx.lineWidth = Math.max(1.2, p.size * 0.28);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - nx * tailLen, p.y - ny * tailLen);
          ctx.stroke();
        } else if (p.shape === 'star') {
          drawStar(p);
        } else {
          drawDiamond(p);
        }
      }

      ctx.restore();

      if (!allScheduledFired || particles.length > 0 || rings.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      for (const timerId of timers) {
        window.clearTimeout(timerId);
      }
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none"
    />
  );
};

export const ChapterOverlay: React.FC<ChapterOverlayProps> = ({
  mode,
  completeVariant = 'creator',
  initialTab,
  highestUnlocked,
  currentChapterIndex,
  score,
  lumensCount,
  deaths,
  elapsedSeconds,
  chapterElapsedSeconds = 0,
  checkpointLabel,
  dailyQuestsCompleted = 0,
  leaderboard,
  progress,
  recentAchievementIds = [],
  onSelectChapter,
  onUnlockAll,
  onResume,
  onRestartChapter,
  onWatchIntro,
  onWatchMonarchFinale,
  onOpenQuests,
  onOpenShop,
  onOpenChapters,
  onOpenControls,
  onOpenPhotoMode,
  onOpenLeaderboard,
  onReturnTitle,
  onRestartJourney,
  onClose,
}) => {
  const { t, languageInfo } = useTranslation();
  const [activeTab, setActiveTab] = useState<AtlasTab>(
    () => initialTab ?? getTabForStage(currentChapterIndex),
  );

  useEffect(() => {
    setActiveTab(initialTab ?? getTabForStage(currentChapterIndex));
  }, [currentChapterIndex, initialTab]);

  const mins = Math.floor(elapsedSeconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = Math.floor(elapsedSeconds % 60)
    .toString()
    .padStart(2, '0');

  const currentChapterDef = CHAPTERS.find((c) => c.index === currentChapterIndex);
  const unlockedMap = progress.achievements ?? {};
  const unlockedAchievements = ACHIEVEMENTS.filter((a) =>
    Boolean(unlockedMap[a.id]),
  );
  const perfectSet = new Set(progress.perfectChapterIds ?? []);

  if (mode === 'pause') {
    const runMins = Math.floor(chapterElapsedSeconds / 60)
      .toString()
      .padStart(2, '0');
    const runSecs = Math.floor(chapterElapsedSeconds % 60)
      .toString()
      .padStart(2, '0');
    const pauseTitle =
      currentChapterIndex === SANCTUARY_STAGE_INDEX
        ? t.chaptersOverlay.sanctuaryTitle
        : currentChapterDef
          ? `${formatStageShortLabel(currentChapterDef)} · ${currentChapterDef.title}`
          : t.common.appTitle;
    const pauseUnitLabel =
      t.chaptersOverlay.unitLabels[currentChapterDef?.stageKind ?? 'level'];
    return (
      <div className="fixed inset-0 z-40 flex items-start sm:items-center justify-center bg-black/75 p-3 sm:p-4 overflow-y-auto">
        <div className="w-full max-w-md rounded-2xl bg-[#0D1321] border border-white/15 p-4 sm:p-6 text-center shadow-2xl my-auto">
          <p className="text-xs uppercase tracking-[0.2em] text-amber-300/80">
            {t.chaptersOverlay.journeyPaused}
          </p>
          <h2 className="font-display text-2xl font-semibold text-white mt-1">
            {pauseTitle}
          </h2>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-300 font-mono tabular-nums">
            <span>
              {t.common.tokens} {score.toLocaleString(languageInfo.bcp47)}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t.common.lumens} {lumensCount}/{TOTAL_LUMENS}
            </span>
            {checkpointLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{checkpointLabel}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>
              {t.common.run} {runMins}:{runSecs}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t.common.total} {mins}:{secs}
            </span>
          </div>

          <div className="mt-4 rounded-xl bg-white/[0.03] border border-white/10 px-3.5 py-2.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="uppercase tracking-[0.14em] text-slate-300 font-medium">
                {t.chaptersOverlay.milestoneBadges}
              </span>
              <span className="font-mono tabular-nums text-amber-300">
                {unlockedAchievements.length}/{ACHIEVEMENTS.length}
              </span>
            </div>
            {unlockedAchievements.length > 0 ? (
              <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                {unlockedAchievements.map((ach) => (
                  <div
                    key={ach.id}
                    title={`${ach.title}: ${ach.description}`}
                    className="inline-flex items-center gap-1.5 pr-2 py-0.5 pl-0.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-slate-200"
                  >
                    <AchievementBadgeIcon
                      id={ach.id}
                      tier={ach.tier}
                      unlocked
                      size="sm"
                    />
                    <span className="truncate max-w-[125px]">{ach.title}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-1.5 text-[11px] text-slate-500">
                {t.chaptersOverlay.noBadgesYet}
              </p>
            )}
          </div>

          <div className="mt-3.5">
            <LanguageSelector variant="modal" />
          </div>

          <div className="mt-4 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              {t.chaptersOverlay.resumeJourney}
            </button>
            {onOpenPhotoMode && (
              <button
                type="button"
                onClick={onOpenPhotoMode}
                className="w-full py-2.5 px-3 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4 shrink-0"
                  aria-hidden="true"
                >
                  <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
                <span>{t.photoMode.pauseBtn}</span>
              </button>
            )}
            {onRestartChapter && (
              <button
                type="button"
                onClick={onRestartChapter}
                className="w-full py-2.5 rounded-xl border border-white/15 text-slate-200 hover:bg-white/10 font-medium text-sm transition-colors cursor-pointer"
              >
                ↺ {pauseUnitLabel} · {t.chaptersOverlay.restartFromStart}
              </button>
            )}

            <div className="grid grid-cols-2 gap-2">
              {onOpenQuests && (
                <button
                  type="button"
                  onClick={onOpenQuests}
                  className="py-2.5 px-3 rounded-xl border border-emerald-400/35 text-emerald-200 hover:bg-emerald-500/15 font-medium text-xs transition-colors cursor-pointer"
                >
                  {t.chaptersOverlay.questsShort} ({dailyQuestsCompleted}/3)
                </button>
              )}
              {onOpenShop && (
                <button
                  type="button"
                  onClick={onOpenShop}
                  className="py-2.5 px-3 rounded-xl border border-amber-400/35 text-amber-200 hover:bg-amber-500/15 font-medium text-xs transition-colors cursor-pointer"
                >
                  {t.chaptersOverlay.lumensShop}
                </button>
              )}
              {onOpenChapters && (
                <button
                  type="button"
                  onClick={onOpenChapters}
                  className="py-2.5 px-3 rounded-xl border border-white/15 text-slate-200 hover:bg-white/10 font-medium text-xs transition-colors cursor-pointer"
                >
                  {t.titleScreen.chapters}
                </button>
              )}
              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="py-2.5 px-3 rounded-xl border border-white/15 text-slate-200 hover:bg-white/10 font-medium text-xs transition-colors cursor-pointer"
              >
                {t.titleScreen.leaderboard}
              </button>
            </div>

            {onOpenControls && (
              <button
                type="button"
                onClick={onOpenControls}
                className="w-full py-2.5 rounded-xl border border-sky-400/35 text-sky-200 hover:bg-sky-500/15 font-medium text-sm transition-colors cursor-pointer"
              >
                {t.chaptersOverlay.editControlsAndKeys}
              </button>
            )}

            <button
              type="button"
              onClick={onReturnTitle}
              className="w-full py-2.5 rounded-xl border border-white/15 text-slate-200 hover:bg-white/10 font-medium text-sm transition-colors cursor-pointer"
            >
              {t.chaptersOverlay.returnToTitle}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'complete') {
    const isMonarch = completeVariant === 'monarch';
    const isAscension = completeVariant === 'ascension';
    const isSovereignCrown = completeVariant === 'sovereign_crown';
    const isUnwrittenMargin = completeVariant === 'unwritten_margin';
    const isFifthAxis = completeVariant === 'fifth_axis';
    const isFoldedCanvas = completeVariant === 'folded_canvas';
    const recentSet = new Set(recentAchievementIds);
    const featuredBadges =
      recentAchievementIds.length > 0
        ? unlockedAchievements.filter((a) => recentSet.has(a.id))
        : unlockedAchievements.slice(0, 6);
    const banner = t.chaptersOverlay.completeBanners[completeVariant];

    return (
      <div className="fixed inset-0 z-40 flex items-start sm:items-center justify-center bg-black/75 p-3 sm:p-4 overflow-y-auto">
        <ChapterCompleteExplosion variant={completeVariant} />
        <div className="relative z-10 w-full max-w-3xl rounded-2xl bg-[#0D1321] border border-amber-400/30 p-4 sm:p-7 text-center shadow-2xl my-auto">
          <p className="text-xs uppercase tracking-[0.22em] text-amber-300">
            {banner.eyebrow}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-2">
            {banner.title}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mt-3 max-w-2xl mx-auto">
            {banner.body}
          </p>

          {/* 7-Act Saga Roadmap */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-left">
            {SAGA_ACTS.map((act, idx) => {
              const highlighted =
                (!isMonarch &&
                  !isAscension &&
                  !isSovereignCrown &&
                  !isUnwrittenMargin &&
                  !isFifthAxis &&
                  !isFoldedCanvas &&
                  idx === 1) ||
                (isMonarch && idx === 2) ||
                (isAscension && idx === 3) ||
                (isSovereignCrown && idx === 4) ||
                (isUnwrittenMargin && idx === 5) ||
                ((isFifthAxis || isFoldedCanvas) && idx === 6);
              const localizedAct = t.chaptersOverlay.sagaActs[act.id] ?? act;
              return (
                <div
                  key={act.id}
                  className={`rounded-xl border p-3 ${
                    highlighted
                      ? 'bg-fuchsia-500/10 border-fuchsia-400/40'
                      : 'bg-white/[0.03] border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className={highlighted ? 'text-fuchsia-300' : 'text-amber-300'}>
                      {localizedAct.actNumber}
                    </span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {act.levelCount} {localizedAct.unitLabel}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-white mt-1">
                    {localizedAct.title}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                    {localizedAct.milestone}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 py-3.5 border-y border-white/10">
            <div>
              <div className="text-xs text-slate-400">
                {t.chaptersOverlay.enlightenmentTokens}
              </div>
              <div className="font-mono tabular-nums text-xl font-semibold text-white mt-0.5">
                {score.toLocaleString(languageInfo.bcp47)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">{t.common.lumens}</div>
              <div className="font-mono tabular-nums text-xl font-semibold text-amber-300 mt-0.5">
                {lumensCount}/{TOTAL_LUMENS}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">
                {t.chaptersOverlay.timeAndFalls}
              </div>
              <div className="font-mono tabular-nums text-xl font-semibold text-white mt-0.5">
                {mins}:{secs} · {deaths}
              </div>
            </div>
          </div>

          {featuredBadges.length > 0 && (
            <div className="mt-4 rounded-xl bg-white/[0.03] border border-white/10 px-4 py-3 text-left">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.16em] text-amber-300/90 font-medium">
                  {recentAchievementIds.length > 0
                    ? t.chaptersOverlay.newMilestonesUnlocked
                    : t.chaptersOverlay.earnedMilestoneBadges}
                </span>
                <span className="font-mono tabular-nums text-slate-400">
                  {unlockedAchievements.length}/{ACHIEVEMENTS.length}{' '}
                  {t.chaptersOverlay.totalCountSuffix}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {featuredBadges.map((ach) => (
                  <div
                    key={ach.id}
                    className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border ${TIER_CARD_ACCENT[ach.tier]}`}
                  >
                    <AchievementBadgeIcon
                      id={ach.id}
                      tier={ach.tier}
                      unlocked
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white leading-tight">
                        {ach.title}
                      </div>
                      <div className="text-[10px] text-slate-300 leading-tight">
                        {TIER_LABEL[ach.tier]}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {!isMonarch &&
              !isAscension &&
              !isSovereignCrown &&
              !isUnwrittenMargin &&
              !isFifthAxis &&
              !isFoldedCanvas && (
                <button
                  type="button"
                  onClick={() => onSelectChapter(13)}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {banner.primaryBtn}
                </button>
              )}
            {isMonarch && (
              <button
                type="button"
                onClick={() => onSelectChapter(28)}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {banner.primaryBtn}
              </button>
            )}
            {isAscension && (
              <>
                <button
                  type="button"
                  onClick={() => onSelectChapter(48)}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {banner.primaryBtn}
                </button>
                {onWatchMonarchFinale && (
                  <button
                    type="button"
                    onClick={onWatchMonarchFinale}
                    className="px-5 py-2.5 rounded-xl border border-fuchsia-400/45 text-fuchsia-200 hover:bg-fuchsia-500/15 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.chaptersOverlay.rewatchFinale}
                  </button>
                )}
              </>
            )}
            {isSovereignCrown && (
              <>
                <button
                  type="button"
                  onClick={() => onSelectChapter(73)}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {banner.primaryBtn}
                </button>
                {onWatchMonarchFinale && (
                  <button
                    type="button"
                    onClick={onWatchMonarchFinale}
                    className="px-5 py-2.5 rounded-xl border border-fuchsia-400/45 text-fuchsia-200 hover:bg-fuchsia-500/15 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.chaptersOverlay.rewatchFinale}
                  </button>
                )}
              </>
            )}
            {isUnwrittenMargin && (
              <button
                type="button"
                onClick={() => onSelectChapter(85)}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {banner.primaryBtn}
              </button>
            )}
            {isFifthAxis && (
              <>
                <button
                  type="button"
                  onClick={() => onSelectChapter(97)}
                  className="px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {banner.primaryBtn}
                </button>
                {onWatchMonarchFinale && (
                  <button
                    type="button"
                    onClick={onWatchMonarchFinale}
                    className="px-5 py-2.5 rounded-xl border border-fuchsia-400/45 text-fuchsia-200 hover:bg-fuchsia-500/15 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.chaptersOverlay.rewatchFinale}
                  </button>
                )}
              </>
            )}
            {isFoldedCanvas && (
              <>
                <button
                  type="button"
                  onClick={() => onSelectChapter(SANCTUARY_STAGE_INDEX)}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {banner.primaryBtn}
                </button>
                {onWatchMonarchFinale && (
                  <button
                    type="button"
                    onClick={onWatchMonarchFinale}
                    className="px-5 py-2.5 rounded-xl border border-fuchsia-400/45 text-fuchsia-200 hover:bg-fuchsia-500/15 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.chaptersOverlay.rewatchFinale}
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              onClick={onResume}
              className="px-5 py-2.5 rounded-xl border border-white/15 text-slate-200 hover:bg-white/10 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAscension ||
              isMonarch ||
              isSovereignCrown ||
              isUnwrittenMargin ||
              isFifthAxis ||
              isFoldedCanvas
                ? t.chaptersOverlay.continueExploring
                : t.chaptersOverlay.stayInSanctuary}
            </button>
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="px-5 py-2.5 rounded-xl border border-white/15 text-slate-200 hover:bg-white/10 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.titleScreen.leaderboard}
            </button>
            <button
              type="button"
              onClick={onRestartJourney}
              className="px-5 py-2.5 rounded-xl border border-white/15 text-slate-200 hover:bg-white/10 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.chaptersOverlay.playAgain}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const bestSanctuary = leaderboard[SANCTUARY_STAGE_INDEX]?.[0];

  const renderStageList = (stages: ChapterDef[]) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[320px] overflow-y-auto pr-1">
      {stages.map((ch) => {
        const unlocked = ch.index <= highestUnlocked;
        const active = ch.index === currentChapterIndex;
        const best = leaderboard[ch.index]?.[0];
        const isPerfect = perfectSet.has(ch.index);
        const unitLabel = t.chaptersOverlay.unitLabels[ch.stageKind];
        const isAct3 = ch.act === 3;
        const isAct4 = ch.act === 4;
        const isAct5 = ch.act === 5;
        const isAct6 = ch.act === 6;
        const isAct7 = ch.act === 7;
        return (
          <button
            key={ch.index}
            type="button"
            disabled={!unlocked}
            onClick={() => onSelectChapter(ch.index)}
            className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
              unlocked
                ? active
                  ? isAct7
                    ? 'bg-sky-500/20 border-sky-300/60 text-white cursor-pointer'
                    : isAct6
                      ? 'bg-violet-500/20 border-violet-300/60 text-white cursor-pointer'
                      : isAct5
                        ? 'bg-rose-500/15 border-rose-400/55 text-white cursor-pointer'
                        : isAct4
                          ? 'bg-emerald-500/15 border-emerald-400/50 text-white cursor-pointer'
                          : isAct3
                            ? 'bg-cyan-500/15 border-cyan-400/50 text-white cursor-pointer'
                            : ch.act === 2
                              ? 'bg-fuchsia-500/15 border-fuchsia-400/50 text-white cursor-pointer'
                              : 'bg-amber-500/15 border-amber-400/50 text-white cursor-pointer'
                  : 'bg-white/5 border-white/10 text-slate-100 hover:bg-white/10 cursor-pointer'
                : 'bg-white/[0.02] border-white/5 text-slate-500 cursor-not-allowed'
            }`}
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                <span className="font-mono tabular-nums text-amber-300/90 mr-1.5">
                  {unitLabel} {ch.stageNumber}
                </span>
                {ch.title.replace(/^[^:]+:\s*/, '')}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate flex items-center gap-1.5">
                <span>{ch.difficultyTier}</span>
                {best && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-amber-300/90">
                      {t.common.best} {formatRunTime(best.timeSeconds)}
                    </span>
                  </>
                )}
                {isPerfect && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-300 font-medium">
                      {t.chaptersOverlay.perfect}
                    </span>
                  </>
                )}
              </div>
            </div>
            <span className="text-[11px] font-medium whitespace-nowrap shrink-0">
              {unlocked
                ? active
                  ? t.common.current
                  : t.common.play
                : t.common.locked}
            </span>
          </button>
        );
      })}
    </div>
  );

  const renderBadgesPanel = () => {
    const unlockedCount = unlockedAchievements.length;
    const totalCount = ACHIEVEMENTS.length;
    const pct = Math.round((unlockedCount / totalCount) * 100);

    return (
      <div className="space-y-3">
        <div className="rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-white">
                {t.chaptersOverlay.milestoneBadges}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {t.chaptersOverlay.badgesSubtitle}
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono tabular-nums text-sm font-semibold text-amber-300">
                {unlockedCount}/{totalCount}
              </div>
              <div className="font-mono tabular-nums text-[10px] text-slate-400">
                {pct}% {t.chaptersOverlay.completePct}
              </div>
            </div>
          </div>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-sky-400 to-fuchsia-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[260px] overflow-y-auto pr-1">
          {ACHIEVEMENTS.map((ach) => {
            const unlockedAt = unlockedMap[ach.id];
            const unlocked = Boolean(unlockedAt);
            const prog = getAchievementProgressValue(ach, progress);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-3 flex items-start gap-3 transition-colors ${
                  unlocked
                    ? TIER_CARD_ACCENT[ach.tier]
                    : 'bg-white/[0.02] border-white/10 opacity-75'
                }`}
              >
                <AchievementBadgeIcon
                  id={ach.id}
                  tier={ach.tier}
                  unlocked={unlocked}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold truncate ${
                        unlocked ? 'text-white' : 'text-slate-300'
                      }`}
                    >
                      {ach.title}
                    </span>
                    <span
                      className={`text-[10px] font-medium uppercase tracking-wider shrink-0 ${
                        unlocked ? 'text-amber-300' : 'text-slate-500'
                      }`}
                    >
                      {unlocked ? t.chaptersOverlay.earned : TIER_LABEL[ach.tier]}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
                    {ach.description}
                  </p>
                  {prog && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-400 mb-1">
                        <span>{ach.progressUnit ?? 'Progress'}</span>
                        <span>
                          {prog.current}/{prog.target}
                        </span>
                      </div>
                      <div className="h-1 w-full rounded-full bg-black/40 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            unlocked ? 'bg-amber-300' : 'bg-slate-500'
                          }`}
                          style={{
                            width: `${Math.round((prog.current / prog.target) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const actTabPrefix = t.chaptersOverlay.actTabPrefix;

  return (
    <div className="fixed inset-0 z-40 flex items-start sm:items-center justify-center bg-black/75 p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-[#0D1321] border border-white/15 p-4 sm:p-6 shadow-2xl my-auto">
        <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-amber-300/80">
              {t.chaptersOverlay.journeyAtlasKicker}
            </p>
            <h2 className="font-display text-2xl font-semibold text-white mt-0.5">
              {activeTab === 'badges'
                ? t.chaptersOverlay.milestoneBadges
                : t.chaptersOverlay.selectStage}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onWatchMonarchFinale &&
              ((progress.completedChapterIds ?? []).includes(47) ||
                (progress.completedChapterIds ?? []).includes(MAX_STAGE_INDEX)) && (
                <button
                  type="button"
                  onClick={onWatchMonarchFinale}
                  className="px-3 py-1.5 rounded-lg border border-fuchsia-400/40 text-xs text-fuchsia-200 hover:bg-fuchsia-500/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.chaptersOverlay.replay4DFinale}
                </button>
              )}
            {onWatchIntro && (
              <button
                type="button"
                onClick={onWatchIntro}
                className="px-3 py-1.5 rounded-lg border border-amber-400/35 text-xs text-amber-200 hover:bg-amber-500/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.chaptersOverlay.replayIntro}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.common.close}
            </button>
          </div>
        </div>

        {/* Unlocked Badge Strip (quick glance even while browsing stage tabs) */}
        {unlockedAchievements.length > 0 && activeTab !== 'badges' && (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {unlockedAchievements.slice(0, 6).map((ach) => (
                <div
                  key={ach.id}
                  title={`${ach.title} — ${ach.description}`}
                  className="inline-flex items-center gap-1.5 pr-2 py-0.5 pl-0.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-slate-200 shrink-0"
                >
                  <AchievementBadgeIcon
                    id={ach.id}
                    tier={ach.tier}
                    unlocked
                    size="sm"
                  />
                  <span>{ach.title}</span>
                </div>
              ))}
              {unlockedAchievements.length > 6 && (
                <span className="text-[11px] text-slate-400 font-mono tabular-nums px-1 shrink-0">
                  +{unlockedAchievements.length - 6}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('badges')}
              className="text-[11px] font-medium text-amber-300 hover:text-amber-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.chaptersOverlay.allBadges} ({unlockedAchievements.length}/{ACHIEVEMENTS.length})
            </button>
          </div>
        )}

        {/* Act / Realm / Badges Tabs */}
        <div
          className="mt-4 flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10 overflow-x-auto"
          role="tablist"
          aria-label="Atlas selector"
        >
          {(
            [
              { id: 'act1', label: `${actTabPrefix} I · 12` },
              { id: 'sanctuary', label: t.chaptersOverlay.tabSanctuary },
              { id: 'act2', label: `${actTabPrefix} II · 15` },
              { id: 'act3', label: `${actTabPrefix} III · 20` },
              { id: 'act4', label: `${actTabPrefix} IV · 25` },
              { id: 'act5', label: `${actTabPrefix} V · 12` },
              { id: 'act6', label: `${actTabPrefix} VI · 12` },
              { id: 'act7', label: `${actTabPrefix} VII · 8` },
              {
                id: 'badges',
                label: `${t.chaptersOverlay.tabBadges} (${unlockedAchievements.length}/${ACHIEVEMENTS.length})`,
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Stage Grid / Card / Badges */}
        <div className="mt-4">
          {activeTab === 'act1' && renderStageList(ACT1_CHAPTERS)}

          {activeTab === 'sanctuary' && (
            <button
              type="button"
              disabled={highestUnlocked < SANCTUARY_STAGE_INDEX}
              onClick={() => onSelectChapter(SANCTUARY_STAGE_INDEX)}
              className={`w-full flex items-center justify-between gap-4 px-4 py-4 rounded-xl border text-left transition-colors ${
                highestUnlocked >= SANCTUARY_STAGE_INDEX
                  ? currentChapterIndex === SANCTUARY_STAGE_INDEX
                    ? 'bg-amber-500/15 border-amber-400/50 text-white cursor-pointer'
                    : 'bg-white/5 border-white/10 text-slate-100 hover:bg-white/10 cursor-pointer'
                  : 'bg-white/[0.02] border-white/5 text-slate-500 cursor-not-allowed'
              }`}
            >
              <div>
                <div className="text-sm font-semibold">
                  {t.chaptersOverlay.sanctuaryCardTitle}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {t.chaptersOverlay.sanctuaryCardDesc}
                  {bestSanctuary && (
                    <>
                      {' · '}
                      <span className="font-mono tabular-nums text-amber-300/90">
                        {t.common.best} {formatRunTime(bestSanctuary.timeSeconds)}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <span className="text-xs font-medium whitespace-nowrap shrink-0">
                {highestUnlocked >= SANCTUARY_STAGE_INDEX
                  ? currentChapterIndex === SANCTUARY_STAGE_INDEX
                    ? t.common.current
                    : t.chaptersOverlay.enter3D
                  : t.common.locked}
              </span>
            </button>
          )}

          {activeTab === 'act2' && renderStageList(ACT2_CHAPTERS)}

          {activeTab === 'act3' && renderStageList(ACT3_CHAPTERS)}

          {activeTab === 'act4' && renderStageList(ACT4_CHAPTERS)}

          {activeTab === 'act5' && renderStageList(ACT5_CHAPTERS)}

          {activeTab === 'act6' && renderStageList(ACT6_CHAPTERS)}

          {activeTab === 'act7' && renderStageList(ACT7_CHAPTERS)}

          {activeTab === 'badges' && renderBadgesPanel()}
        </div>

        <div className="mt-4">
          <LanguageSelector variant="modal" />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
          {highestUnlocked < MAX_STAGE_INDEX ? (
            <button
              type="button"
              onClick={onUnlockAll}
              className="text-xs text-amber-300/90 hover:text-amber-200 underline underline-offset-4 cursor-pointer"
            >
              {t.chaptersOverlay.unlockAll}
            </button>
          ) : (
            <span className="text-xs text-slate-400">
              {t.chaptersOverlay.allStagesUnlocked}
            </span>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="px-3 py-1.5 rounded-lg border border-amber-400/35 text-xs text-amber-200 hover:bg-amber-500/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.titleScreen.leaderboard}
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.chaptersOverlay.titleScreen}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
