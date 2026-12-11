import React, { useEffect, useMemo, useState } from 'react';
import {
  BOSS_RUSH_MODIFIERS,
  BOSS_RUSH_STAGES,
  formatSplitMs,
  getBossRushMedal,
  type BossRushModifier,
} from '../game/bossRush';
import {
  fetchDailyTrialStats,
  type DailyTrialLeaderboardResponse,
} from '../game/communityClient';
import { getDailyTrialDefinition } from '../game/dailyTrial';
import type { ChapterReplayData } from '../game/replay';

export interface BossRushSummary {
  totalMs: number;
  splitsMs: number[];
  modifier: BossRushModifier;
  isNewBest: boolean;
}

interface BossRushModalProps {
  bestBossRushMs?: number;
  dailyTrialBests?: Record<string, { timeMs: number; deaths: number }>;
  initialTab?: 'boss_rush' | 'daily';
  lastRushSummary?: BossRushSummary | null;
  onStartBossRush: (modifier: BossRushModifier) => void;
  onStartDailyTrial: (ghostReplay: ChapterReplayData | null) => void;
  onClose: () => void;
}

export const BossRushModal: React.FC<BossRushModalProps> = ({
  bestBossRushMs,
  dailyTrialBests,
  initialTab = 'boss_rush',
  lastRushSummary = null,
  onStartBossRush,
  onStartDailyTrial,
  onClose,
}) => {
  const [tab, setTab] = useState<'boss_rush' | 'daily'>(initialTab);
  const [modifier, setModifier] = useState<BossRushModifier>(
    lastRushSummary?.modifier ?? 'none',
  );
  const dailyDef = useMemo(() => getDailyTrialDefinition(), []);
  const [dailyStats, setDailyStats] =
    useState<DailyTrialLeaderboardResponse | null>(null);
  const [loadingDaily, setLoadingDaily] = useState(false);

  useEffect(() => {
    if (tab !== 'daily') return;
    let cancelled = false;
    setLoadingDaily(true);
    fetchDailyTrialStats(dailyDef.dateKey)
      .then((res) => {
        if (!cancelled) {
          setDailyStats(res);
          setLoadingDaily(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingDaily(false);
      });
    return () => {
      cancelled = true;
    };
  }, [tab, dailyDef.dateKey]);

  const pbMedal =
    typeof bestBossRushMs === 'number' && bestBossRushMs > 0
      ? getBossRushMedal(bestBossRushMs)
      : null;
  const summaryMedal = lastRushSummary
    ? getBossRushMedal(lastRushSummary.totalMs)
    : null;
  const localDailyPb = dailyTrialBests?.[dailyDef.dateKey];

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/80 p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-2xl bg-[#0D1321] border border-white/15 p-4 sm:p-6 shadow-2xl my-auto">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-amber-300/85">
              Endgame Gauntlets & Seeded Trials
            </p>
            <h2 className="font-display text-2xl font-semibold text-white mt-0.5">
              Omega Boss Rush & Daily Remix
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-white/5 border border-white/10">
              <button
                type="button"
                onClick={() => setTab('boss_rush')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === 'boss_rush'
                    ? 'bg-amber-400 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Omega Boss Rush
              </button>
              <button
                type="button"
                onClick={() => setTab('daily')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === 'daily'
                    ? 'bg-sky-400 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Daily Seeded Remix
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

        {tab === 'boss_rush' ? (
          <div className="mt-4 space-y-4">
            {lastRushSummary && summaryMedal && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-400/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-amber-300 font-semibold">
                      Gauntlet Complete{' '}
                      {lastRushSummary.isNewBest ? '· New Personal Best!' : ''}
                    </div>
                    <div className="text-lg font-bold text-white mt-0.5 flex items-center gap-2">
                      <span className="font-mono tabular-nums">
                        {formatSplitMs(lastRushSummary.totalMs)}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-md border border-white/20 text-xs"
                        style={{ color: summaryMedal.color }}
                      >
                        {summaryMedal.label}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
                    {lastRushSummary.splitsMs.map((ms, idx) => (
                      <div
                        key={idx}
                        className="px-2.5 py-1.5 rounded-lg bg-black/30 border border-white/10"
                      >
                        <div className="text-[10px] text-slate-400">
                          Boss {idx + 1}
                        </div>
                        <div className="text-white font-semibold">
                          {formatSplitMs(ms)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Personal Best & Rules */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3">
              <div>
                <div className="text-xs font-semibold text-white">
                  Consecutive 4-Warden Speedrun Gauntlet
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Defeat all 4 Dimensional Wardens back-to-back with live split pacing.
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[11px] text-slate-400">Personal Best</div>
                {pbMedal && typeof bestBossRushMs === 'number' ? (
                  <div className="font-mono tabular-nums text-sm font-semibold text-amber-300">
                    {formatSplitMs(bestBossRushMs)} · {pbMedal.label}
                  </div>
                ) : (
                  <div className="text-xs text-slate-500">Not Cleared Yet</div>
                )}
              </div>
            </div>

            {/* 4 Boss Chambers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BOSS_RUSH_STAGES.map((stage) => (
                <div
                  key={stage.chapterIndex}
                  className="rounded-xl bg-white/[0.03] border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">
                      <span className="font-mono tabular-nums text-amber-300 mr-1.5">
                        0{stage.order}
                      </span>
                      {stage.name}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {stage.title}
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums text-xs text-sky-300 shrink-0">
                    Par {formatSplitMs(stage.parSplitMs)}
                  </div>
                </div>
              ))}
            </div>

            {/* Modifiers */}
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 mb-2">
                Select Gauntlet Modifier
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BOSS_RUSH_MODIFIERS.map((mod) => {
                  const active = modifier === mod.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setModifier(mod.id)}
                      className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500/15 border-amber-400 text-white'
                          : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{mod.label}</span>
                        <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-mono text-amber-200">
                          {mod.tag}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                        {mod.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => onStartBossRush(modifier)}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Omega Gauntlet
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl bg-sky-500/10 border border-sky-400/35 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] uppercase tracking-[0.18em] text-sky-300 font-semibold">
                  Seed {dailyDef.dateKey} · {dailyDef.modifierLabel}
                </div>
                <h3 className="text-lg font-semibold text-white mt-0.5">
                  {dailyDef.title}
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Par Time:{' '}
                  <span className="font-mono tabular-nums text-sky-200">
                    {formatSplitMs(dailyDef.parTimeMs)}
                  </span>
                  {localDailyPb && (
                    <>
                      {' · '}Your Best:{' '}
                      <span className="font-mono tabular-nums text-amber-300 font-semibold">
                        {formatSplitMs(localDailyPb.timeMs)}
                      </span>{' '}
                      ({localDailyPb.deaths} falls)
                    </>
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {dailyStats?.bestEntry?.replay && (
                  <button
                    type="button"
                    onClick={() =>
                      onStartDailyTrial(dailyStats.bestEntry?.replay ?? null)
                    }
                    className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-300/50 text-xs font-semibold text-cyan-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Race Global #1 Ghost
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onStartDailyTrial(null)}
                  className="px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Play Daily Remix
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-white">
                  Today’s Global Standings
                </span>
                <span className="text-[11px] text-slate-400">
                  Live Server Leaderboard
                </span>
              </div>
              {loadingDaily ? (
                <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-white/10 rounded-xl">
                  Loading today’s daily times…
                </div>
              ) : !dailyStats || dailyStats.entries.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-white/10 rounded-xl">
                  No global clears recorded yet for {dailyDef.dateKey}. Claim #1!
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-white/10">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-white/5 text-slate-400 border-b border-white/10">
                        <th className="py-2 px-3">Rank</th>
                        <th className="py-2 px-3">Traveler</th>
                        <th className="py-2 px-3">Time</th>
                        <th className="py-2 px-3">Falls</th>
                        <th className="py-2 px-3 text-right">Ghost</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {dailyStats.entries.map((entry, idx) => (
                        <tr key={entry.id}>
                          <td className="py-2 px-3 font-mono tabular-nums text-amber-300 font-semibold">
                            #{idx + 1}
                          </td>
                          <td className="py-2 px-3 text-white font-medium">
                            {entry.playerName}
                          </td>
                          <td className="py-2 px-3 font-mono tabular-nums text-sky-200 font-semibold">
                            {formatSplitMs(entry.durationMs)}
                          </td>
                          <td className="py-2 px-3 font-mono tabular-nums text-slate-300">
                            {entry.deaths}
                          </td>
                          <td className="py-2 px-3 text-right">
                            {entry.replay ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onStartDailyTrial(entry.replay ?? null)
                                }
                                className="px-2.5 py-1 rounded-md bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-[11px] text-cyan-200 whitespace-nowrap cursor-pointer"
                              >
                                Race Ghost
                              </button>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
