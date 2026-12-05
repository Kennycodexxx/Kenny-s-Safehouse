import type {
  ActivePowerUpState,
  GameDifficulty,
  JourneyProgress,
  PowerUpKind,
} from './types';
import type { SkinCategory } from './skins';

export const PROGRESS_STORAGE_KEY = 'dot_beyond_plane_progress_v1';
export const SEAL_STORAGE_KEY = 'dot_beyond_plane_seal_v2';

export interface EconomySealRecord {
  integritySeal: string;
  sealEpoch: string;
}

export interface EconomySessionInitResult {
  progress: JourneyProgress;
  tamperDetected: boolean;
  streakBonusLumens: number;
  rewardedStreakMilestone: number | null;
}

// Session Bearer token lives ONLY in JS memory (never written to localStorage/sessionStorage)
let memorySessionToken: string | null = null;
let lastKnownSeal: EconomySealRecord | null = null;
let lastPersistedProgressJson: string | null = null;
let lastPersistedSealJson: string | null = null;
let mutationQueue: Promise<unknown> = Promise.resolve();

export function readStoredSeal(): EconomySealRecord | null {
  if (lastKnownSeal) return lastKnownSeal;
  try {
    const raw = window.localStorage.getItem(SEAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<EconomySealRecord>;
    if (
      typeof parsed.integritySeal === 'string' &&
      typeof parsed.sealEpoch === 'string' &&
      /^[0-9a-f]{64}$/i.test(parsed.integritySeal)
    ) {
      return {
        integritySeal: parsed.integritySeal,
        sealEpoch: parsed.sealEpoch,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function persistSealedProgress(
  progress: JourneyProgress,
  seal?: EconomySealRecord,
): void {
  try {
    const serializedProgress = JSON.stringify(progress);
    lastPersistedProgressJson = serializedProgress;
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, serializedProgress);
    if (seal) {
      lastKnownSeal = seal;
      const serializedSeal = JSON.stringify(seal);
      lastPersistedSealJson = serializedSeal;
      window.localStorage.setItem(SEAL_STORAGE_KEY, serializedSeal);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function hasExternalStorageTamper(): boolean {
  try {
    if (lastPersistedProgressJson !== null) {
      const currentProgress = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (currentProgress !== lastPersistedProgressJson) {
        return true;
      }
    }
    if (lastPersistedSealJson !== null) {
      const currentSeal = window.localStorage.getItem(SEAL_STORAGE_KEY);
      if (currentSeal !== lastPersistedSealJson) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const next = mutationQueue.then(task, task);
  mutationQueue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

async function postJson<T>(
  url: string,
  body: unknown,
  requireAuth = true,
): Promise<{ status: number; data: T | null }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (requireAuth && memorySessionToken) {
    headers.Authorization = `Bearer ${memorySessionToken}`;
  }
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  let data: T | null = null;
  try {
    data = (await res.json()) as T;
  } catch {
    data = null;
  }
  return { status: res.status, data };
}

interface SessionResponse {
  sessionToken: string;
  sealEpoch: string;
  integritySeal: string;
  progress: JourneyProgress;
  tamperDetected: boolean;
  streakBonusLumens: number;
  rewardedStreakMilestone: number | null;
}

interface LedgerResponse {
  progress: JourneyProgress;
  integritySeal: string;
  sealEpoch: string;
  bonusLumensEarned?: number;
}

export function initEconomySession(
  initialProgress: JourneyProgress,
): Promise<EconomySessionInitResult | null> {
  return enqueue(async () => {
    try {
      const storedSeal = readStoredSeal();
      const { status, data } = await postJson<SessionResponse>(
        '/api/economy/session',
        {
          snapshot: initialProgress,
          integritySeal: storedSeal?.integritySeal,
          sealEpoch: storedSeal?.sealEpoch,
        },
        false,
      );
      if (status !== 200 || !data?.sessionToken || !data.progress) {
        return null;
      }
      memorySessionToken = data.sessionToken;
      const seal: EconomySealRecord = {
        integritySeal: data.integritySeal,
        sealEpoch: data.sealEpoch,
      };
      persistSealedProgress(data.progress, seal);
      return {
        progress: data.progress,
        tamperDetected: Boolean(data.tamperDetected),
        streakBonusLumens: data.streakBonusLumens ?? 0,
        rewardedStreakMilestone: data.rewardedStreakMilestone ?? null,
      };
    } catch {
      return null;
    }
  });
}

async function callAuthedMutation(
  url: string,
  body: unknown,
  fallbackSnapshot: () => JourneyProgress,
): Promise<JourneyProgress | null> {
  return enqueue(async () => {
    try {
      if (!memorySessionToken) {
        const storedSeal = readStoredSeal();
        const boot = await postJson<SessionResponse>(
          '/api/economy/session',
          {
            snapshot: fallbackSnapshot(),
            integritySeal: storedSeal?.integritySeal,
            sealEpoch: storedSeal?.sealEpoch,
          },
          false,
        );
        if (boot.status === 200 && boot.data?.sessionToken) {
          memorySessionToken = boot.data.sessionToken;
        }
      }
      if (!memorySessionToken) return null;

      let res = await postJson<LedgerResponse>(url, body, true);
      if (res.status === 401) {
        // Server restarted; re-establish session transparently using verified client state
        const storedSeal = readStoredSeal();
        const boot = await postJson<SessionResponse>(
          '/api/economy/session',
          {
            snapshot: fallbackSnapshot(),
            integritySeal: storedSeal?.integritySeal,
            sealEpoch: storedSeal?.sealEpoch,
          },
          false,
        );
        if (boot.status === 200 && boot.data?.sessionToken) {
          memorySessionToken = boot.data.sessionToken;
          res = await postJson<LedgerResponse>(url, body, true);
        }
      }

      if (res.status === 200 && res.data?.progress) {
        persistSealedProgress(res.data.progress, {
          integritySeal: res.data.integritySeal,
          sealEpoch: res.data.sealEpoch,
        });
        return res.data.progress;
      }
      return null;
    } catch {
      return null;
    }
  });
}

export function serverCollectItem(
  chapterIndex: number,
  collectibleId: string,
  fallbackSnapshot: () => JourneyProgress,
): Promise<JourneyProgress | null> {
  return callAuthedMutation(
    '/api/economy/collect',
    { chapterIndex, collectibleId },
    fallbackSnapshot,
  );
}

export function serverQuestEvent(
  type:
    | 'double_jump'
    | 'checkpoint_activated'
    | 'power_up_collected'
    | 'daily_rollover',
  fallbackSnapshot: () => JourneyProgress,
): Promise<JourneyProgress | null> {
  return callAuthedMutation(
    '/api/economy/quest-event',
    { type },
    fallbackSnapshot,
  );
}

export function serverCompleteStage(
  chapterIndex: number,
  chapterDeaths: number,
  chapterElapsedSeconds: number,
  fallbackSnapshot: () => JourneyProgress,
): Promise<JourneyProgress | null> {
  return callAuthedMutation(
    '/api/economy/complete-stage',
    { chapterIndex, chapterDeaths, chapterElapsedSeconds },
    fallbackSnapshot,
  );
}

export function serverBuySkin(
  skinId: string,
  fallbackSnapshot: () => JourneyProgress,
): Promise<JourneyProgress | null> {
  return callAuthedMutation(
    '/api/economy/buy-skin',
    { skinId },
    fallbackSnapshot,
  );
}

export function serverEquipSkin(
  category: SkinCategory,
  skinId: string | null,
  fallbackSnapshot: () => JourneyProgress,
): Promise<JourneyProgress | null> {
  return callAuthedMutation(
    '/api/economy/equip-skin',
    { category, skinId },
    fallbackSnapshot,
  );
}

export function serverRandomizeSkins(
  fallbackSnapshot: () => JourneyProgress,
): Promise<JourneyProgress | null> {
  return callAuthedMutation(
    '/api/economy/equip-skin',
    { action: 'randomize' },
    fallbackSnapshot,
  );
}

export function serverBuyPowerUp(
  kind: PowerUpKind,
  fallbackSnapshot: () => JourneyProgress,
): Promise<JourneyProgress | null> {
  return callAuthedMutation(
    '/api/economy/buy-powerup',
    { kind },
    fallbackSnapshot,
  );
}

export function serverConsumePowerUp(
  kind: PowerUpKind,
  fallbackSnapshot: () => JourneyProgress,
): Promise<JourneyProgress | null> {
  return callAuthedMutation(
    '/api/economy/consume-powerup',
    { kind },
    fallbackSnapshot,
  );
}

export function serverSyncMeta(
  patch: {
    difficulty?: GameDifficulty;
    introSeen?: boolean;
    randomizeSkinsOnStart?: boolean;
    highestUnlockedChapter?: number;
    deathsDelta?: number;
    enemyDefeatedDelta?: number;
    elapsedDelta?: number;
    equippedStartingPowerUp?: PowerUpKind | null;
    resetJourney?: boolean;
    resetChapterIndex?: number;
    checkpoint?: {
      chapterIndex: number;
      checkpointId: string;
      activatedSwitchIds: string[];
    };
  },
  fallbackSnapshot: () => JourneyProgress,
): Promise<JourneyProgress | null> {
  return callAuthedMutation('/api/economy/sync-meta', patch, fallbackSnapshot);
}

export type { ActivePowerUpState };
