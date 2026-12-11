import React, { useEffect, useMemo, useState } from 'react';
import {
  fetchGlobalLeaderboard,
  type GlobalLeaderboardEntry,
} from '../game/communityClient';
import { useTranslation } from '../game/i18n';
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
} from '../game/levels';
import type { ChapterReplayData } from '../game/replay';
import {
  MAX_STAGE_INDEX,
  SANCTUARY_STAGE_INDEX,
  type ChapterLeaderboardEntry,
  type ChapterLeaderboardMap,
} from '../game/types';

interface LeaderboardModalProps {
  leaderboard: ChapterLeaderboardMap;
  initialChapterIndex: number;
  highestUnlocked: number;
  highlightEntryId?: string | null;
  availableReplayIds?: Set<string>;
  onWatchReplay?: (chapterIndex: number, entry: ChapterLeaderboardEntry) => void;
  onRaceGhost?: (chapterIndex: number, replay: ChapterReplayData) => void;
  onRaceLocalEntry?: (chapterIndex: number, entry: ChapterLeaderboardEntry) => void;
  onSelectChapter: (index: number) => void;
  onClearChapter: (index: number) => void;
  onClose: () => void;
}

type ActFilter =
  | 'act1'
  | 'sanctuary'
  | 'act2'
  | 'act3'
  | 'act4'
  | 'act5'
  | 'act6'
  | 'act7';

function getActForIndex(idx: number): ActFilter {
  if (idx === SANCTUARY_STAGE_INDEX) return 'sanctuary';
  if (idx >= 97) return 'act7';
  if (idx >= 85) return 'act6';
  if (idx >= 73) return 'act5';
  if (idx >= 48) return 'act4';
  if (idx >= 28) return 'act3';
  if (idx >= 13) return 'act2';
  return 'act1';
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  leaderboard,
  initialChapterIndex,
  highestUnlocked,
  highlightEntryId = null,
  availableReplayIds,
  onWatchReplay,
  onRaceGhost,
  onRaceLocalEntry,
  onSelectChapter,
  onClearChapter,
  onClose,
}) => {
  const { t, languageInfo } = useTranslation();
  const clampedInitial = Math.max(0, Math.min(MAX_STAGE_INDEX, initialChapterIndex));
  const [selectedIdx, setSelectedIdx] = useState(clampedInitial);
  const [actFilter, setActFilter] = useState<ActFilter>(() =>
    getActForIndex(clampedInitial),
  );
  const [scope, setScope] = useState<'local' | 'global'>('local');
  const [globalEntries, setGlobalEntries] = useState<GlobalLeaderboardEntry[]>([]);
  const [globalLoading, setGlobalLoading] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (scope !== 'global') return;
    let cancelled = false;
    setGlobalLoading(true);
    fetchGlobalLeaderboard(`stage_${selectedIdx}`)
      .then((rows) => {
        if (!cancelled) {
          setGlobalEntries(rows);
          setGlobalLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setGlobalLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [scope, selectedIdx]);

  const stageList = useMemo(() => {
    if (actFilter === 'act1') return ACT1_CHAPTERS;
    if (actFilter === 'act2') return ACT2_CHAPTERS;
    if (actFilter === 'act3') return ACT3_CHAPTERS;
    if (actFilter === 'act4') return ACT4_CHAPTERS;
    if (actFilter === 'act5') return ACT5_CHAPTERS;
    if (actFilter === 'act6') return ACT6_CHAPTERS;
    if (actFilter === 'act7') return ACT7_CHAPTERS;
    return [];
  }, [actFilter]);

  const activeChapter = CHAPTERS.find((c) => c.index === selectedIdx);
  const activeTitle =
    selectedIdx === SANCTUARY_STAGE_INDEX
      ? t.leaderboard.sanctuaryLabel
      : activeChapter
        ? `${formatStageShortLabel(activeChapter)} · ${activeChapter.title}`
        : 'Act I · Level 1/12';
  const activeSubtitle =
    selectedIdx === SANCTUARY_STAGE_INDEX
      ? t.chaptersOverlay.sanctuaryCardDesc
      : activeChapter
        ? `${activeChapter.subtitle} · 2D`
        : '';
  const activeShortLabel =
    selectedIdx === SANCTUARY_STAGE_INDEX
      ? t.chaptersOverlay.tabSanctuary
      : activeChapter
        ? `${t.chaptersOverlay.unitLabels[activeChapter.stageKind]} ${activeChapter.stageNumber}`
        : '';

  const entries = leaderboard[selectedIdx] || [];
  const isUnlocked = selectedIdx <= highestUnlocked;

  const formatDate = (ts: number) => {
    try {
      return new Date(ts).toLocaleDateString(languageInfo.bcp47, {
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  const handleSwitchAct = (nextAct: ActFilter) => {
    setActFilter(nextAct);
    setConfirmClear(false);
    if (nextAct === 'sanctuary') {
      setSelectedIdx(SANCTUARY_STAGE_INDEX);
    } else if (nextAct === 'act1') {
      setSelectedIdx(0);
    } else if (nextAct === 'act2') {
      setSelectedIdx(13);
    } else if (nextAct === 'act3') {
      setSelectedIdx(28);
    } else if (nextAct === 'act4') {
      setSelectedIdx(48);
    } else if (nextAct === 'act5') {
      setSelectedIdx(73);
    } else if (nextAct === 'act6') {
      setSelectedIdx(85);
    } else {
      setSelectedIdx(97);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/75 p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-2xl bg-[#0D1321] border border-white/15 p-4 sm:p-6 shadow-2xl my-auto">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-amber-300/80">
              {t.leaderboard.speedrunRecords}
            </p>
            <h2 className="font-display text-2xl font-semibold text-white mt-0.5">
              {t.leaderboard.stageLeaderboard}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-white/5 border border-white/10">
              <button
                type="button"
                onClick={() => setScope('local')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  scope === 'local'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.leaderboard.localTab}
              </button>
              <button
                type="button"
                onClick={() => setScope('global')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  scope === 'global'
                    ? 'bg-cyan-400 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.leaderboard.globalTab}
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.common.close}
            </button>
          </div>
        </div>

        {/* Act Filter Tabs */}
        <div
          className="mt-4 flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10 overflow-x-auto"
          role="tablist"
          aria-label="Act leaderboard filter"
        >
          {(
            [
              { id: 'act1', label: `${t.chaptersOverlay.sagaActs.act_1.actNumber} · 12 ${t.chaptersOverlay.sagaActs.act_1.unitLabel}` },
              { id: 'sanctuary', label: t.chaptersOverlay.tabSanctuary },
              { id: 'act2', label: `${t.chaptersOverlay.sagaActs.act_2.actNumber} · 15 ${t.chaptersOverlay.sagaActs.act_2.unitLabel}` },
              { id: 'act3', label: `${t.chaptersOverlay.sagaActs.act_3.actNumber} · 20 ${t.chaptersOverlay.sagaActs.act_3.unitLabel}` },
              { id: 'act4', label: `${t.chaptersOverlay.sagaActs.act_4.actNumber} · 25 ${t.chaptersOverlay.sagaActs.act_4.unitLabel}` },
              { id: 'act5', label: `${t.chaptersOverlay.sagaActs.act_5.actNumber} · 12 ${t.chaptersOverlay.sagaActs.act_5.unitLabel}` },
              { id: 'act6', label: `${t.chaptersOverlay.sagaActs.act_6.actNumber} · 12 ${t.chaptersOverlay.sagaActs.act_6.unitLabel}` },
              { id: 'act7', label: `${t.chaptersOverlay.sagaActs.act_7.actNumber} · 8 ${t.chaptersOverlay.sagaActs.act_7.unitLabel}` },
            ] as const
          ).map((tab) => {
            const active = actFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSwitchAct(tab.id)}
                className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

        {/* Stage Grid Selector inside Active Act */}
        {stageList.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {stageList.map((ch) => {
              const active = ch.index === selectedIdx;
              const count = (leaderboard[ch.index] || []).length;
              const prefix =
                ch.stageKind === 'level'
                  ? 'Lv'
                  : ch.stageKind === 'trial'
                    ? 'T'
                    : ch.stageKind === 'domain'
                      ? 'D'
                      : ch.stageKind === 'anomaly'
                        ? 'A'
                        : ch.stageKind === 'singularity'
                          ? 'S'
                          : 'F';
              return (
                <button
                  key={ch.index}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(ch.index);
                    setConfirmClear(false);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold'
                      : count > 0
                        ? 'bg-white/[0.06] border-white/15 text-slate-200 hover:bg-white/10'
                        : 'bg-white/[0.02] border-white/10 text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {prefix} {ch.stageNumber}
                  {count > 0 ? ` (${count})` : ''}
                </button>
              );
            })}
          </div>
        )}

        {/* Selected Stage Summary + Replay Action */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <h3 className="text-base font-semibold text-white">
              {activeTitle}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">{activeSubtitle}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {scope === 'local' &&
              selectedIdx !== SANCTUARY_STAGE_INDEX &&
              entries[0] &&
              availableReplayIds?.has(entries[0].id) &&
              onWatchReplay && (
                <button
                  type="button"
                  onClick={() => onWatchReplay(selectedIdx, entries[0])}
                  className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-amber-400/40 text-xs font-semibold text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.leaderboard.watchTopReplay}
                </button>
              )}
            <button
              type="button"
              disabled={!isUnlocked}
              onClick={() => onSelectChapter(selectedIdx)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isUnlocked
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                  : 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
              }`}
            >
              {isUnlocked
                ? `${t.leaderboard.playStagePrefix} ${activeShortLabel}`
                : t.common.locked}
            </button>
          </div>
        </div>

        {/* Table Body */}
        <div className="mt-4">
          {scope === 'global' ? (
            globalLoading ? (
              <div className="py-10 text-center border border-dashed border-white/10 rounded-xl text-xs text-slate-400">
                Loading global records…
              </div>
            ) : globalEntries.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-white/10 rounded-xl">
                <p className="text-sm text-slate-300">
                  No global server times recorded for this stage yet.
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Complete the stage to upload your time and Ghost Dot run!
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-xs text-slate-400 border-b border-white/10">
                      <th className="py-2 pr-3 font-medium">{t.leaderboard.rank}</th>
                      <th className="py-2 px-3 font-medium">Traveler</th>
                      <th className="py-2 px-3 font-medium">{t.leaderboard.time}</th>
                      <th className="py-2 px-3 font-medium">{t.leaderboard.falls}</th>
                      <th className="py-2 px-3 font-medium">{t.leaderboard.tokens}</th>
                      <th className="py-2 pl-3 font-medium text-right">Ghost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-sm">
                    {globalEntries.map((entry, idx) => {
                      const isTop = idx === 0;
                      return (
                        <tr key={entry.id} className={isTop ? 'bg-white/[0.03]' : ''}>
                          <td
                            className={`py-2.5 pr-3 font-mono tabular-nums font-semibold ${
                              isTop ? 'text-cyan-300' : 'text-slate-300'
                            }`}
                          >
                            #{idx + 1}
                          </td>
                          <td className="py-2.5 px-3 text-white font-medium">
                            {entry.playerName}
                          </td>
                          <td
                            className={`py-2.5 px-3 font-mono tabular-nums font-semibold ${
                              isTop ? 'text-cyan-300' : 'text-white'
                            }`}
                          >
                            {formatRunTime(entry.durationMs / 1000)}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300">
                            {entry.deaths}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300">
                            {entry.score}
                          </td>
                          <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                            {selectedIdx !== SANCTUARY_STAGE_INDEX &&
                            entry.replay &&
                            onRaceGhost &&
                            isUnlocked ? (
                              <button
                                type="button"
                                onClick={() => onRaceGhost(selectedIdx, entry.replay!)}
                                className="px-2.5 py-1 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-xs font-medium text-cyan-200 transition-colors cursor-pointer"
                              >
                                {t.leaderboard.raceGhost}
                              </button>
                            ) : (
                              <span className="text-xs text-slate-600">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : entries.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-white/10 rounded-xl">
              <p className="text-sm text-slate-300">
                {t.leaderboard.noTimesYet}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {t.leaderboard.noTimesSub}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-xs text-slate-400 border-b border-white/10">
                    <th className="py-2 pr-3 font-medium">{t.leaderboard.rank}</th>
                    <th className="py-2 px-3 font-medium">{t.leaderboard.time}</th>
                    <th className="py-2 px-3 font-medium">{t.leaderboard.falls}</th>
                    <th className="py-2 px-3 font-medium">{t.leaderboard.tokens}</th>
                    <th className="py-2 px-3 font-medium text-right">{t.leaderboard.date}</th>
                    <th className="py-2 pl-3 font-medium text-right">{t.leaderboard.replay}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-sm">
                  {entries.map((entry, idx) => {
                    const isTop = idx === 0;
                    const isHighlighted = highlightEntryId === entry.id;
                    const hasReplay =
                      selectedIdx !== SANCTUARY_STAGE_INDEX &&
                      Boolean(availableReplayIds?.has(entry.id));
                    return (
                      <tr
                        key={entry.id}
                        className={
                          isHighlighted
                            ? 'bg-amber-500/15'
                            : isTop
                              ? 'bg-white/[0.03]'
                              : ''
                        }
                      >
                        <td
                          className={`py-2.5 pr-3 font-mono tabular-nums font-semibold ${
                            isTop ? 'text-amber-300' : 'text-slate-300'
                          }`}
                        >
                          #{idx + 1}
                        </td>
                        <td
                          className={`py-2.5 px-3 font-mono tabular-nums font-semibold ${
                            isTop ? 'text-amber-300' : 'text-white'
                          }`}
                        >
                          {formatRunTime(entry.timeSeconds)}
                          {isHighlighted && (
                            <span className="ml-2 text-xs font-sans font-normal text-amber-200">
                              {t.common.newTag}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300">
                          {entry.deaths}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300">
                          {entry.score}
                        </td>
                        <td className="py-2.5 px-3 text-right text-xs text-slate-400 whitespace-nowrap">
                          {formatDate(entry.recordedAt)}
                        </td>
                        <td className="py-2.5 pl-3 text-right whitespace-nowrap space-x-1.5">
                          {hasReplay && onWatchReplay && (
                            <button
                              type="button"
                              onClick={() => onWatchReplay(selectedIdx, entry)}
                              className="px-2.5 py-1 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-xs font-medium text-amber-200 transition-colors cursor-pointer"
                            >
                              {t.leaderboard.watch}
                            </button>
                          )}
                          {hasReplay && onRaceLocalEntry && isUnlocked && (
                            <button
                              type="button"
                              onClick={() => onRaceLocalEntry(selectedIdx, entry)}
                              className="px-2.5 py-1 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-xs font-medium text-cyan-200 transition-colors cursor-pointer"
                            >
                              {t.leaderboard.raceGhost}
                            </button>
                          )}
                          {!hasReplay && <span className="text-xs text-slate-600">—</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
          <span className="text-xs text-slate-400">
            {scope === 'global'
              ? 'Top 10 global clears per stage with live Ghost Dot recordings'
              : t.leaderboard.footerNote}
          </span>
          {scope === 'local' &&
            entries.length > 0 &&
            (confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearChapter(selectedIdx);
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-xs text-rose-200 hover:bg-rose-500/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.leaderboard.confirmClear}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="text-xs text-slate-400 hover:text-rose-300 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.leaderboard.clearTimes} ({activeShortLabel})
              </button>
            ))}
        </div>
      </div>
    </div>
  );
};
