import type { CustomLevelDraft, WorkshopLevelRecord } from './customLevels';
import { trimReplayBuffer, type ChapterReplayData } from './replay';

export interface GlobalLeaderboardEntry {
  id: string;
  stageKey: string;
  playerName: string;
  durationMs: number;
  deaths: number;
  score: number;
  recordedAt: number;
  hasReplay: boolean;
  replay?: ChapterReplayData | null;
}

export interface DailyTrialLeaderboardResponse {
  dateKey: string;
  stageKey: string;
  entries: GlobalLeaderboardEntry[];
  bestEntry: GlobalLeaderboardEntry | null;
}

export async function fetchWorkshopLevels(): Promise<WorkshopLevelRecord[]> {
  try {
    const res = await fetch('/api/workshop/levels', { cache: 'no-store' });
    if (!res.ok) return [];
    const data = (await res.json()) as { levels?: WorkshopLevelRecord[] };
    return Array.isArray(data.levels) ? data.levels : [];
  } catch {
    return [];
  }
}

export async function publishWorkshopLevel(
  draft: CustomLevelDraft,
): Promise<{ ok: boolean; level?: WorkshopLevelRecord; error?: string }> {
  try {
    const res = await fetch('/api/workshop/levels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ draft }),
    });
    const data = (await res.json()) as {
      level?: WorkshopLevelRecord;
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, error: data.error || 'Could not publish blueprint.' };
    }
    return { ok: true, level: data.level };
  } catch {
    return { ok: false, error: 'Network error publishing blueprint.' };
  }
}

export async function likeWorkshopLevel(
  levelId: string,
): Promise<{ ok: boolean; likes?: number }> {
  try {
    const res = await fetch(`/api/workshop/levels/${encodeURIComponent(levelId)}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    if (!res.ok) return { ok: false };
    const data = (await res.json()) as { likes?: number };
    return { ok: true, likes: data.likes };
  } catch {
    return { ok: false };
  }
}

export async function fetchGlobalLeaderboard(
  stageKey: string,
): Promise<GlobalLeaderboardEntry[]> {
  try {
    const res = await fetch(
      `/api/leaderboard/global?stageKey=${encodeURIComponent(stageKey)}`,
      { cache: 'no-store' },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { entries?: GlobalLeaderboardEntry[] };
    return Array.isArray(data.entries) ? data.entries : [];
  } catch {
    return [];
  }
}

export async function submitGlobalRun(payload: {
  stageKey: string;
  playerName: string;
  durationMs: number;
  deaths: number;
  score: number;
  replay?: ChapterReplayData | null;
}): Promise<{ ok: boolean; entries?: GlobalLeaderboardEntry[]; error?: string }> {
  try {
    const trimmedReplay =
      payload.replay && payload.replay.frames.length > 0
        ? {
            ...payload.replay,
            frames: trimReplayBuffer(payload.replay.frames, 650),
            events: payload.replay.events.slice(0, 150),
          }
        : null;
    const res = await fetch('/api/leaderboard/global', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stageKey: payload.stageKey,
        playerName: payload.playerName,
        durationMs: payload.durationMs,
        deaths: payload.deaths,
        score: payload.score,
        replay: trimmedReplay,
      }),
    });
    const data = (await res.json()) as {
      entries?: GlobalLeaderboardEntry[];
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, error: data.error || 'Could not submit run.' };
    }
    return { ok: true, entries: data.entries };
  } catch {
    return { ok: false, error: 'Network error submitting run.' };
  }
}

export async function fetchDailyTrialStats(
  dateKey?: string,
): Promise<DailyTrialLeaderboardResponse | null> {
  try {
    const query = dateKey ? `?dateKey=${encodeURIComponent(dateKey)}` : '';
    const res = await fetch(`/api/daily-trial${query}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as DailyTrialLeaderboardResponse;
  } catch {
    return null;
  }
}

export async function submitDailyTrialRun(payload: {
  dateKey: string;
  playerName: string;
  durationMs: number;
  deaths: number;
  score: number;
  replay?: ChapterReplayData | null;
}): Promise<{ ok: boolean; entries?: GlobalLeaderboardEntry[]; error?: string }> {
  try {
    const trimmedReplay =
      payload.replay && payload.replay.frames.length > 0
        ? {
            ...payload.replay,
            frames: trimReplayBuffer(payload.replay.frames, 650),
            events: payload.replay.events.slice(0, 150),
          }
        : null;
    const res = await fetch('/api/daily-trial/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dateKey: payload.dateKey,
        playerName: payload.playerName,
        durationMs: payload.durationMs,
        deaths: payload.deaths,
        score: payload.score,
        replay: trimmedReplay,
      }),
    });
    const data = (await res.json()) as {
      entries?: GlobalLeaderboardEntry[];
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, error: data.error || 'Could not submit daily run.' };
    }
    return { ok: true, entries: data.entries };
  } catch {
    return { ok: false, error: 'Network error submitting daily run.' };
  }
}
