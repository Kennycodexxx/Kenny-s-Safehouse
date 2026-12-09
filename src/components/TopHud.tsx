import React from 'react';
import {
  Lightbulb,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useTranslation } from '../game/i18n';
import type { ActivePowerUpState, LevelProgressState } from '../game/types';

interface TopHudProps {
  chapterLabel: string;
  checkpointLabel?: string;
  score?: number;
  lumensCount?: number;
  totalLumens?: number;
  elapsedSeconds: number;
  chapterElapsedSeconds: number;
  powerUps: ActivePowerUpState;
  levelProgress?: LevelProgressState;
  isLightBg: boolean;
  muted: boolean;
  paused: boolean;
  showPauseBtn: boolean;
  hintAvailable?: boolean;
  hintActive?: boolean;
  onToggleHint?: () => void;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onOpenQuests?: () => void;
  onOpenShop?: () => void;
  onOpenChapters?: () => void;
  onOpenLeaderboard?: () => void;
  dailyQuestsCompleted?: number;
}

export const TopHud: React.FC<TopHudProps> = ({
  chapterLabel,
  elapsedSeconds: _elapsedSeconds,
  chapterElapsedSeconds,
  powerUps,
  levelProgress,
  isLightBg,
  muted,
  paused,
  showPauseBtn,
  hintAvailable = false,
  hintActive = false,
  onToggleHint,
  onToggleMute,
  onTogglePause,
}) => {
  const { t } = useTranslation();
  const runMins = Math.floor(chapterElapsedSeconds / 60)
    .toString()
    .padStart(2, '0');
  const runSecs = Math.floor(chapterElapsedSeconds % 60)
    .toString()
    .padStart(2, '0');

  const ratio = Math.max(0, Math.min(1, levelProgress?.travelRatio ?? 0));
  const markers = levelProgress?.markers ?? [];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-30 flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-5 pt-[max(0.6rem,env(safe-area-inset-top))] pb-2.5 border-b backdrop-blur-xl backdrop-saturate-150 transition-colors ${
        isLightBg
          ? 'bg-[#F6F2E9]/82 border-sky-900/12 text-slate-900'
          : 'bg-[#071322]/74 border-sky-100/15 text-slate-100 shadow-[inset_0_-1px_0_rgba(186,230,253,0.08)]'
      }`}
    >
      {/* Zone 1: Single-line Brand Title */}
      <div className="font-display text-sm sm:text-base md:text-lg font-semibold tracking-tight whitespace-nowrap shrink-0">
        {t.common.appTitle}
      </div>

      {/* Zone 2: Focused Live Run Status (Stage, Run Timer, Active Power-Ups) */}
      <div
        className={`flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-medium whitespace-nowrap min-w-0 ${
          isLightBg ? 'text-slate-700' : 'text-slate-300'
        }`}
      >
        <span className="hidden md:inline truncate max-w-[260px]">
          {chapterLabel}
        </span>

        <span className="hidden md:inline" aria-hidden="true">
          ·
        </span>
        <span className="font-mono tabular-nums">
          {runMins}:{runSecs}
        </span>

        {powerUps.speedRemaining > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-emerald-500 font-semibold">
              <span className="sm:hidden">{t.hud.powerUps.speed.short}</span>
              <span className="hidden sm:inline">{t.hud.powerUps.speed.name}</span>{' '}
              {powerUps.speedRemaining.toFixed(1)}s
            </span>
          </>
        )}
        {powerUps.invincibleRemaining > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-sky-400 font-semibold">
              <span className="sm:hidden">{t.hud.powerUps.invincible.short}</span>
              <span className="hidden sm:inline">{t.hud.powerUps.invincible.name}</span>{' '}
              {powerUps.invincibleRemaining.toFixed(1)}s
            </span>
          </>
        )}
        {powerUps.magnetRemaining > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-amber-400 font-semibold">
              <span className="sm:hidden">{t.hud.powerUps.magnet.short}</span>
              <span className="hidden sm:inline">{t.hud.powerUps.magnet.name}</span>{' '}
              {powerUps.magnetRemaining.toFixed(1)}s
            </span>
          </>
        )}
        {powerUps.beaconRemaining > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-yellow-300 font-semibold">
              <span className="sm:hidden">{t.hud.powerUps.beacon.short}</span>
              <span className="hidden sm:inline">{t.hud.powerUps.beacon.name}</span>{' '}
              {powerUps.beaconRemaining.toFixed(1)}s
            </span>
          </>
        )}
        {powerUps.featherRemaining > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-violet-400 font-semibold">
              <span className="sm:hidden">{t.hud.powerUps.feather.short}</span>
              <span className="hidden sm:inline">{t.hud.powerUps.feather.name}</span>{' '}
              {powerUps.featherRemaining.toFixed(1)}s
            </span>
          </>
        )}
        {powerUps.shieldRemaining > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-cyan-400 font-semibold">
              <span className="sm:hidden">{t.hud.powerUps.shield.short}</span>
              <span className="hidden sm:inline">{t.hud.powerUps.shield.name}</span>{' '}
              {powerUps.shieldRemaining.toFixed(1)}s
            </span>
          </>
        )}
        {powerUps.timeDilationRemaining > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-indigo-400 font-semibold">
              <span className="sm:hidden">{t.hud.powerUps.time_dilation.short}</span>
              <span className="hidden sm:inline">{t.hud.powerUps.time_dilation.name}</span>{' '}
              {powerUps.timeDilationRemaining.toFixed(1)}s
            </span>
          </>
        )}
      </div>

      {/* Zone 3: Essential Gameplay Controls Only (Quests, Shop, Chapters, Leaderboard live in Pause Menu) */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {hintAvailable && onToggleHint && (
          <button
            type="button"
            onClick={onToggleHint}
            aria-pressed={hintActive}
            title={t.hud.hintTooltip}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              hintActive
                ? isLightBg
                  ? 'bg-amber-600 border-amber-700 text-white'
                  : 'bg-sky-400/20 border-sky-400/60 text-sky-200'
                : isLightBg
                  ? 'border-amber-600/45 text-amber-800 hover:bg-amber-600/10'
                  : 'border-amber-400/45 text-amber-200 hover:bg-amber-400/10'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>{t.common.hint}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? t.common.unmuteAudio : t.common.muteAudio}
          className={`min-w-[36px] min-h-[36px] p-2 rounded-lg border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
            isLightBg
              ? 'border-slate-900/15 text-slate-800 hover:bg-slate-900/5'
              : 'border-white/15 text-slate-200 hover:bg-white/10'
          }`}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        {showPauseBtn && (
          <button
            type="button"
            onClick={onTogglePause}
            className="px-3 min-h-[36px] text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {paused ? t.common.resume : t.common.pause}
          </button>
        )}
      </div>

      {/* Full-Width Bottom Progress Rail (Visible on All Viewports including Mobile) */}
      {levelProgress && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[3px] ${
            isLightBg ? 'bg-slate-900/10' : 'bg-white/10'
          }`}
        >
          <div
            className={`h-full w-full origin-left transition-transform duration-150 ${
              isLightBg ? 'bg-amber-600' : 'bg-amber-400'
            }`}
            style={{ transform: `scaleX(${ratio})` }}
          />
          {markers.map((m) => (
            <span
              key={`rail_${m.id}`}
              className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${
                m.completed
                  ? 'bg-emerald-400'
                  : isLightBg
                    ? 'bg-slate-900/35'
                    : 'bg-white/35'
              }`}
              style={{ left: `${Math.max(1, Math.min(99.5, m.ratio * 100))}%` }}
            />
          ))}
        </div>
      )}
    </header>
  );
};
