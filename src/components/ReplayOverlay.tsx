import React, { useMemo } from 'react';
import { useTranslation } from '../game/i18n';
import { formatRunTime } from '../game/leaderboard';
import { CHAPTERS, formatStageShortLabel } from '../game/levels';
import type { ChapterReplayData } from '../game/replay';

export type ReplayPlaybackSpeed = 0.5 | 1 | 2 | 4;

interface ReplayOverlayProps {
  replay: ChapterReplayData;
  rank: number | null;
  currentTimeMs: number;
  durationMs: number;
  isPlaying: boolean;
  speed: ReplayPlaybackSpeed;
  isLightBg: boolean;
  onTogglePlay: () => void;
  onSeek: (timeMs: number) => void;
  onSkip: (deltaMs: number) => void;
  onRestart: () => void;
  onChangeSpeed: (speed: ReplayPlaybackSpeed) => void;
  onClose: () => void;
}

const SPEED_OPTIONS: readonly ReplayPlaybackSpeed[] = [0.5, 1, 2, 4];

export const ReplayOverlay: React.FC<ReplayOverlayProps> = ({
  replay,
  rank,
  currentTimeMs,
  durationMs,
  isPlaying,
  speed,
  isLightBg,
  onTogglePlay,
  onSeek,
  onSkip,
  onRestart,
  onChangeSpeed,
  onClose,
}) => {
  const { t } = useTranslation();
  const chapter = useMemo(
    () => CHAPTERS.find((c) => c.index === replay.chapterIndex) || CHAPTERS[0],
    [replay.chapterIndex],
  );

  const collectibleKindMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of chapter.collectibles) {
      map.set(c.id, c.kind);
    }
    return map;
  }, [chapter]);

  const timelineMarkers = useMemo(() => {
    if (durationMs <= 0) return [];
    const list: Array<{
      key: string;
      pct: number;
      colorClass: string;
      label: string;
    }> = [];
    for (let i = 0; i < replay.events.length; i++) {
      const ev = replay.events[i];
      const pct = Math.max(0, Math.min(100, (ev.t / durationMs) * 100));
      if (ev.type === 'death') {
        list.push({
          key: `d_${i}`,
          pct,
          colorClass: 'bg-rose-400',
          label: 'Fall',
        });
      } else if (ev.type === 'checkpoint') {
        list.push({
          key: `cp_${i}`,
          pct,
          colorClass: 'bg-emerald-400',
          label: 'Checkpoint',
        });
      } else if (
        ev.type === 'collect' &&
        collectibleKindMap.get(ev.id) === 'lumen'
      ) {
        list.push({
          key: `l_${i}`,
          pct,
          colorClass: 'bg-amber-300',
          label: 'Lumen',
        });
      }
    }
    return list;
  }, [replay.events, durationMs, collectibleKindMap]);

  const progressPct =
    durationMs > 0 ? Math.max(0, Math.min(100, (currentTimeMs / durationMs) * 100)) : 0;
  const stageLabel = `${formatStageShortLabel(chapter)} · ${chapter.title}`;
  const isFinished = durationMs > 0 && currentTimeMs >= durationMs - 20;

  return (
    <>
      {/* Top Replay Theater Header */}
      <div className="pointer-events-none fixed top-[max(0.75rem,env(safe-area-inset-top))] inset-x-3 sm:inset-x-4 z-30 flex items-center justify-between gap-2">
        <div
          className={`pointer-events-auto flex flex-wrap items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 rounded-xl border shadow-xl backdrop-blur-md ${
            isLightBg
              ? 'bg-slate-950/90 border-slate-900/30 text-white'
              : 'bg-[#0D1321]/90 border-white/15 text-white'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300">
            <span
              className={`w-2 h-2 rounded-full ${
                isPlaying ? 'bg-rose-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            {t.replayOverlay.replayLabel}
          </span>
          {rank !== null && (
            <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/35 text-[11px] font-mono tabular-nums font-semibold text-amber-200">
              {t.replayOverlay.rankPrefix}{rank}
            </span>
          )}
          <span className="text-xs sm:text-sm font-medium text-slate-100 truncate max-w-[44vw] sm:max-w-none">
            {stageLabel}
          </span>
          <span className="hidden md:inline-flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
            <span>·</span>
            <span className="capitalize font-sans">
              {t.titleScreen.difficulties[replay.difficulty]?.label ?? replay.difficulty}
            </span>
            <span>·</span>
            <span>{replay.deaths} {t.replayOverlay.fallsUnit}</span>
            <span>·</span>
            <span>{replay.score} {t.replayOverlay.ptsUnit}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="pointer-events-auto px-3.5 py-2 rounded-xl bg-[#0D1321]/92 hover:bg-[#162036] border border-white/15 text-xs font-semibold text-slate-100 shadow-xl backdrop-blur-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.replayOverlay.backToLeaderboard}
        </button>
      </div>

      {/* Bottom Playback Scrubber & Transport Controls */}
      <div className="fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-30 w-[min(780px,calc(100vw-1.5rem))] rounded-2xl bg-[#0D1321]/92 border border-white/15 px-3.5 sm:px-5 py-3 shadow-2xl backdrop-blur-md">
        {/* Scrubber Track with Event Markers */}
        <div className="relative h-6 flex items-center">
          <div className="absolute inset-x-0 h-1.5 rounded-full bg-white/10 overflow-hidden pointer-events-none">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-amber-300 to-sky-400"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {timelineMarkers.map((m) => (
            <span
              key={m.key}
              title={m.label}
              aria-hidden="true"
              className={`pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-1.5 h-3 rounded-full ${m.colorClass} opacity-85`}
              style={{ left: `${m.pct}%` }}
            />
          ))}

          <input
            type="range"
            aria-label="Replay timeline scrubber"
            min={0}
            max={Math.max(1, durationMs)}
            value={Math.min(durationMs, Math.max(0, Math.round(currentTimeMs)))}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="relative z-10 w-full h-6 opacity-0 cursor-pointer"
          />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-amber-400 shadow-md"
            style={{ left: `${progressPct}%` }}
          />
        </div>

        {/* Transport & Speed Controls */}
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFinished ? t.replayOverlay.replayBtn : isPlaying ? t.replayOverlay.pause : t.replayOverlay.play}
            </button>
            <button
              type="button"
              onClick={() => onSkip(-5000)}
              title="Back 5 seconds (Left Arrow)"
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              -5s
            </button>
            <button
              type="button"
              onClick={() => onSkip(5000)}
              title="Forward 5 seconds (Right Arrow)"
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              +5s
            </button>
            <button
              type="button"
              onClick={onRestart}
              title="Restart replay (R)"
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ↺
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              role="group"
              aria-label="Replay playback speed"
              className="flex items-center gap-1 p-0.5 rounded-lg bg-white/5 border border-white/10"
            >
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChangeSpeed(opt)}
                  className={`px-2 py-1 rounded-md text-[11px] font-mono tabular-nums font-semibold transition-colors cursor-pointer ${
                    speed === opt
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {opt}×
                </button>
              ))}
            </div>

            <span className="font-mono tabular-nums text-xs text-slate-200 whitespace-nowrap">
              {formatRunTime(currentTimeMs / 1000)}{' '}
              <span className="text-slate-500">/</span>{' '}
              <span className="text-slate-400">
                {formatRunTime(durationMs / 1000)}
              </span>
            </span>
          </div>
        </div>
      </div>
    </>
  );
};
