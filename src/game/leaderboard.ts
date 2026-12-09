import {
  MAX_STAGE_INDEX,
  type ChapterLeaderboardEntry,
  type ChapterLeaderboardMap,
} from './types';

export const LEADERBOARD_STORAGE_KEY = 'dot_beyond_plane_leaderboard_v1';
export const MAX_LEADERBOARD_ENTRIES = 5;
const MAX_LEADERBOARD_SCORE = 50000;
const MAX_LEADERBOARD_DEATHS = 10000;
const MIN_LEADERBOARD_TIME_SECONDS = 1.0;
const MAX_LEADERBOARD_TIME_SECONDS = 86400;

function sortEntries(entries: ChapterLeaderboardEntry[]): ChapterLeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (Math.abs(a.timeSeconds - b.timeSeconds) > 0.001) {
      return a.timeSeconds - b.timeSeconds;
    }
    if (a.deaths !== b.deaths) {
      return a.deaths - b.deaths;
    }
    return a.recordedAt - b.recordedAt;
  });
}

export function loadLeaderboard(): ChapterLeaderboardMap {
  try {
    const raw = window.localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const clean: ChapterLeaderboardMap = {};
    const maxAllowedTimestamp = Date.now() + 60_000;
    for (const [key, value] of Object.entries(parsed)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        continue;
      }
      const idx = Number(key);
      if (
        !Number.isInteger(idx) ||
        idx < 0 ||
        idx > MAX_STAGE_INDEX ||
        !Array.isArray(value)
      ) {
        continue;
      }
      const valid = value
        .slice(0, 50)
        .filter((item): item is ChapterLeaderboardEntry => {
          if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
          const e = item as Partial<ChapterLeaderboardEntry>;
          return (
            typeof e.id === 'string' &&
            e.id.length > 0 &&
            e.id.length <= 64 &&
            /^[a-zA-Z0-9_-]+$/.test(e.id) &&
            typeof e.timeSeconds === 'number' &&
            Number.isFinite(e.timeSeconds) &&
            e.timeSeconds >= MIN_LEADERBOARD_TIME_SECONDS &&
            e.timeSeconds <= MAX_LEADERBOARD_TIME_SECONDS &&
            typeof e.score === 'number' &&
            Number.isFinite(e.score) &&
            e.score >= 0 &&
            e.score <= MAX_LEADERBOARD_SCORE &&
            typeof e.deaths === 'number' &&
            Number.isFinite(e.deaths) &&
            e.deaths >= 0 &&
            e.deaths <= MAX_LEADERBOARD_DEATHS &&
            typeof e.recordedAt === 'number' &&
            Number.isFinite(e.recordedAt) &&
            e.recordedAt > 0 &&
            e.recordedAt <= maxAllowedTimestamp
          );
        })
        .map((e) => ({
          id: e.id,
          timeSeconds: Number(e.timeSeconds.toFixed(2)),
          score: Math.floor(e.score),
          deaths: Math.floor(e.deaths),
          recordedAt: Math.floor(e.recordedAt),
        }));

      if (valid.length > 0) {
        clean[idx] = sortEntries(valid).slice(0, MAX_LEADERBOARD_ENTRIES);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveLeaderboard(map: ChapterLeaderboardMap): void {
  try {
    window.localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota or privacy-mode errors
  }
}

export function recordChapterCompletion(
  map: ChapterLeaderboardMap,
  chapterIndex: number,
  run: { timeSeconds: number; score: number; deaths: number },
): {
  nextMap: ChapterLeaderboardMap;
  entry: ChapterLeaderboardEntry;
  rank: number | null;
  isNewBest: boolean;
  evictedEntryIds: string[];
} {
  const safeTime = Math.min(
    MAX_LEADERBOARD_TIME_SECONDS,
    Math.max(MIN_LEADERBOARD_TIME_SECONDS, Number(run.timeSeconds.toFixed(2))),
  );
  const entry: ChapterLeaderboardEntry = {
    id: `${chapterIndex}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timeSeconds: safeTime,
    score: Math.min(MAX_LEADERBOARD_SCORE, Math.max(0, Math.round(run.score))),
    deaths: Math.min(MAX_LEADERBOARD_DEATHS, Math.max(0, Math.round(run.deaths))),
    recordedAt: Date.now(),
  };

  const existing = map[chapterIndex] || [];
  const combined = sortEntries([...existing, entry]);
  const sorted = combined.slice(0, MAX_LEADERBOARD_ENTRIES);
  const keptIds = new Set(sorted.map((item) => item.id));
  const evictedEntryIds = existing
    .filter((item) => !keptIds.has(item.id))
    .map((item) => item.id);
  const rankIdx = sorted.findIndex((item) => item.id === entry.id);
  const rank = rankIdx >= 0 ? rankIdx + 1 : null;

  const nextMap: ChapterLeaderboardMap = {
    ...map,
    [chapterIndex]: sorted,
  };
  saveLeaderboard(nextMap);

  return {
    nextMap,
    entry,
    rank,
    isNewBest: rank === 1,
    evictedEntryIds,
  };
}

export function clearChapterRecords(
  map: ChapterLeaderboardMap,
  chapterIndex: number,
): ChapterLeaderboardMap {
  const nextMap = { ...map };
  delete nextMap[chapterIndex];
  saveLeaderboard(nextMap);
  return nextMap;
}

export function formatRunTime(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const mins = Math.floor(clamped / 60)
    .toString()
    .padStart(2, '0');
  const secs = Math.floor(clamped % 60)
    .toString()
    .padStart(2, '0');
  const centis = Math.floor((clamped % 1) * 100)
    .toString()
    .padStart(2, '0');
  return `${mins}:${secs}.${centis}`;
}
