import type { GameDifficulty } from './types';

export const REPLAY_DB_NAME = 'dot_beyond_plane_replays_v1';
export const REPLAY_STORE_NAME = 'replays';
export const MAX_REPLAY_FRAMES = 12000;

export const REPLAY_FLAG_FACING_RIGHT = 1;
export const REPLAY_FLAG_PLANE_B = 2;
export const REPLAY_FLAG_GROUNDED = 4;
export const REPLAY_FLAG_DEAD = 8;
export const REPLAY_FLAG_BLINK = 16;
export const REPLAY_FLAG_SHIELD = 32;
export const REPLAY_FLAG_SPEED = 64;
export const REPLAY_FLAG_INVINCIBLE = 128;
export const REPLAY_FLAG_FEATHER = 256;
export const REPLAY_FLAG_TIME_DILATION = 512;
export const REPLAY_FLAG_BEACON = 1024;
export const REPLAY_FLAG_MAGNET = 2048;

export type ReplayFrameTuple = [
  tMs: number,
  x: number,
  y: number,
  vx: number,
  vy: number,
  squashX100: number,
  squashY100: number,
  flags: number,
];

export type ReplayEvent =
  | { t: number; type: 'collect'; id: string }
  | { t: number; type: 'switch'; id: string }
  | { t: number; type: 'checkpoint'; id: string }
  | { t: number; type: 'phase'; planeB: boolean }
  | { t: number; type: 'jump'; x: number; y: number }
  | { t: number; type: 'double_jump'; x: number; y: number }
  | { t: number; type: 'death'; x: number; y: number }
  | {
      t: number;
      type: 'warp';
      fromX: number;
      fromY: number;
      toX: number;
      toY: number;
    }
  | { t: number; type: 'gravity'; quad: 0 | 1 | 2 | 3 };

export interface ChapterReplayDraft {
  version: 1;
  chapterIndex: number;
  durationSeconds: number;
  deaths: number;
  score: number;
  difficulty: GameDifficulty;
  equippedDotSkin: string | null;
  equippedBgSkin: string | null;
  initiallyCollectedIds: string[];
  frames: ReplayFrameTuple[];
  events: ReplayEvent[];
}

export interface ChapterReplayData extends ChapterReplayDraft {
  entryId: string;
  recordedAt: number;
  playerName?: string;
}

export interface SampledReplayFrame {
  tMs: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  squashX: number;
  squashY: number;
  facing: 1 | -1;
  isPlaneB: boolean;
  grounded: boolean;
  dead: boolean;
  blink: boolean;
  shield: boolean;
  speed: boolean;
  invincible: boolean;
  feather: boolean;
  timeDilation: boolean;
  beacon: boolean;
  magnet: boolean;
}

// In-memory fallback cache if IndexedDB is unavailable in restricted contexts
const memoryReplayCache = new Map<string, ChapterReplayData>();

export function encodeReplayFlags(state: {
  facing: number;
  isPlaneB: boolean;
  grounded: boolean;
  dead: boolean;
  blink: boolean;
  shield: boolean;
  speed: boolean;
  invincible: boolean;
  feather: boolean;
  timeDilation: boolean;
  beacon: boolean;
  magnet: boolean;
}): number {
  let flags = 0;
  if (state.facing >= 0) flags |= REPLAY_FLAG_FACING_RIGHT;
  if (state.isPlaneB) flags |= REPLAY_FLAG_PLANE_B;
  if (state.grounded) flags |= REPLAY_FLAG_GROUNDED;
  if (state.dead) flags |= REPLAY_FLAG_DEAD;
  if (state.blink) flags |= REPLAY_FLAG_BLINK;
  if (state.shield) flags |= REPLAY_FLAG_SHIELD;
  if (state.speed) flags |= REPLAY_FLAG_SPEED;
  if (state.invincible) flags |= REPLAY_FLAG_INVINCIBLE;
  if (state.feather) flags |= REPLAY_FLAG_FEATHER;
  if (state.timeDilation) flags |= REPLAY_FLAG_TIME_DILATION;
  if (state.beacon) flags |= REPLAY_FLAG_BEACON;
  if (state.magnet) flags |= REPLAY_FLAG_MAGNET;
  return flags;
}

export function trimReplayBuffer(
  frames: ReplayFrameTuple[],
  maxFrames = MAX_REPLAY_FRAMES,
): ReplayFrameTuple[] {
  if (frames.length <= maxFrames) return frames;
  const result: ReplayFrameTuple[] = [];
  const step = (frames.length - 1) / (maxFrames - 1);
  for (let i = 0; i < maxFrames - 1; i++) {
    result.push(frames[Math.floor(i * step)]);
  }
  result.push(frames[frames.length - 1]);
  return result;
}

function decodeTuple(tuple: ReplayFrameTuple, tMsOverride?: number): SampledReplayFrame {
  const flags = tuple[7];
  return {
    tMs: tMsOverride ?? tuple[0],
    x: tuple[1],
    y: tuple[2],
    vx: tuple[3],
    vy: tuple[4],
    squashX: tuple[5] / 100,
    squashY: tuple[6] / 100,
    facing: (flags & REPLAY_FLAG_FACING_RIGHT) !== 0 ? 1 : -1,
    isPlaneB: (flags & REPLAY_FLAG_PLANE_B) !== 0,
    grounded: (flags & REPLAY_FLAG_GROUNDED) !== 0,
    dead: (flags & REPLAY_FLAG_DEAD) !== 0,
    blink: (flags & REPLAY_FLAG_BLINK) !== 0,
    shield: (flags & REPLAY_FLAG_SHIELD) !== 0,
    speed: (flags & REPLAY_FLAG_SPEED) !== 0,
    invincible: (flags & REPLAY_FLAG_INVINCIBLE) !== 0,
    feather: (flags & REPLAY_FLAG_FEATHER) !== 0,
    timeDilation: (flags & REPLAY_FLAG_TIME_DILATION) !== 0,
    beacon: (flags & REPLAY_FLAG_BEACON) !== 0,
    magnet: (flags & REPLAY_FLAG_MAGNET) !== 0,
  };
}

export function sampleReplayFrame(
  frames: readonly ReplayFrameTuple[],
  tMs: number,
): SampledReplayFrame | null {
  if (frames.length === 0) return null;
  if (tMs <= frames[0][0] || frames.length === 1) {
    return decodeTuple(frames[0], tMs);
  }
  const last = frames[frames.length - 1];
  if (tMs >= last[0]) {
    return decodeTuple(last, tMs);
  }

  // Binary search for largest index lo such that frames[lo][0] <= tMs
  let lo = 0;
  let hi = frames.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (frames[mid][0] <= tMs) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const a = frames[lo];
  const b = frames[hi];
  const span = b[0] - a[0];
  if (span <= 0) return decodeTuple(a, tMs);

  // Snap instantaneously across teleports, Ink-Warps, and checkpoint respawns
  const distSq = (b[1] - a[1]) * (b[1] - a[1]) + (b[2] - a[2]) * (b[2] - a[2]);
  if (distSq > 140 * 140) {
    return decodeTuple(tMs - a[0] < b[0] - tMs ? a : b, tMs);
  }

  const alpha = Math.max(0, Math.min(1, (tMs - a[0]) / span));
  const flags = alpha < 0.5 ? a[7] : b[7];
  return {
    tMs,
    x: a[1] + (b[1] - a[1]) * alpha,
    y: a[2] + (b[2] - a[2]) * alpha,
    vx: a[3] + (b[3] - a[3]) * alpha,
    vy: a[4] + (b[4] - a[4]) * alpha,
    squashX: (a[5] + (b[5] - a[5]) * alpha) / 100,
    squashY: (a[6] + (b[6] - a[6]) * alpha) / 100,
    facing: (flags & REPLAY_FLAG_FACING_RIGHT) !== 0 ? 1 : -1,
    isPlaneB: (flags & REPLAY_FLAG_PLANE_B) !== 0,
    grounded: (flags & REPLAY_FLAG_GROUNDED) !== 0,
    dead: (flags & REPLAY_FLAG_DEAD) !== 0,
    blink: (flags & REPLAY_FLAG_BLINK) !== 0,
    shield: (flags & REPLAY_FLAG_SHIELD) !== 0,
    speed: (flags & REPLAY_FLAG_SPEED) !== 0,
    invincible: (flags & REPLAY_FLAG_INVINCIBLE) !== 0,
    feather: (flags & REPLAY_FLAG_FEATHER) !== 0,
    timeDilation: (flags & REPLAY_FLAG_TIME_DILATION) !== 0,
    beacon: (flags & REPLAY_FLAG_BEACON) !== 0,
    magnet: (flags & REPLAY_FLAG_MAGNET) !== 0,
  };
}

function openReplayDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(REPLAY_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(REPLAY_STORE_NAME)) {
          db.createObjectStore(REPLAY_STORE_NAME, { keyPath: 'entryId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

const MAX_REPLAY_EVENTS = 4000;

function isValidReplayFrame(f: unknown): f is ReplayFrameTuple {
  return (
    Array.isArray(f) &&
    f.length === 8 &&
    f.every((n) => typeof n === 'number' && Number.isFinite(n))
  );
}

function isValidReplayData(val: unknown): val is ChapterReplayData {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const r = val as Partial<ChapterReplayData>;
  if (
    r.version !== 1 ||
    typeof r.entryId !== 'string' ||
    !/^[a-zA-Z0-9_-]{1,64}$/.test(r.entryId) ||
    typeof r.chapterIndex !== 'number' ||
    !Number.isInteger(r.chapterIndex) ||
    r.chapterIndex < -1 ||
    r.chapterIndex > 200 ||
    typeof r.durationSeconds !== 'number' ||
    !Number.isFinite(r.durationSeconds) ||
    r.durationSeconds < 0 ||
    r.durationSeconds > 86400 ||
    !Array.isArray(r.frames) ||
    r.frames.length === 0 ||
    r.frames.length > MAX_REPLAY_FRAMES ||
    !Array.isArray(r.events) ||
    r.events.length > MAX_REPLAY_EVENTS
  ) {
    return false;
  }
  return r.frames.every(isValidReplayFrame);
}

export async function saveReplay(replay: ChapterReplayData): Promise<boolean> {
  if (!isValidReplayData(replay)) return false;
  memoryReplayCache.set(replay.entryId, replay);

  const db = await openReplayDb();
  if (!db) return true;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(REPLAY_STORE_NAME, 'readwrite');
      const store = tx.objectStore(REPLAY_STORE_NAME);
      store.put(replay);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(true);
      };
    } catch {
      db.close();
      resolve(true);
    }
  });
}

export async function loadReplay(
  entryId: string,
): Promise<ChapterReplayData | null> {
  const cached = memoryReplayCache.get(entryId);
  if (cached) return cached;

  const db = await openReplayDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(REPLAY_STORE_NAME, 'readonly');
      const store = tx.objectStore(REPLAY_STORE_NAME);
      const req = store.get(entryId);
      req.onsuccess = () => {
        const res = req.result;
        db.close();
        if (isValidReplayData(res)) {
          memoryReplayCache.set(entryId, res);
          resolve(res);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function listStoredReplayIds(): Promise<Set<string>> {
  const ids = new Set<string>(memoryReplayCache.keys());
  const db = await openReplayDb();
  if (!db) return ids;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(REPLAY_STORE_NAME, 'readonly');
      const store = tx.objectStore(REPLAY_STORE_NAME);
      const req = store.getAllKeys();
      req.onsuccess = () => {
        for (const k of req.result) {
          if (typeof k === 'string') ids.add(k);
        }
        db.close();
        resolve(ids);
      };
      req.onerror = () => {
        db.close();
        resolve(ids);
      };
    } catch {
      db.close();
      resolve(ids);
    }
  });
}

export async function deleteReplays(entryIds: readonly string[]): Promise<void> {
  if (entryIds.length === 0) return;
  for (const id of entryIds) {
    memoryReplayCache.delete(id);
  }
  const db = await openReplayDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(REPLAY_STORE_NAME, 'readwrite');
      const store = tx.objectStore(REPLAY_STORE_NAME);
      for (const id of entryIds) {
        store.delete(id);
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
