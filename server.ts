import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  encodeLevelShareCode,
  sanitizeCustomDraft,
  STARTER_WORKSHOP_DRAFTS,
  type WorkshopLevelRecord,
} from './src/game/customLevels.ts';
import { isValidDateKey } from './src/game/dailyTrial.ts';
import type { ChapterReplayData, ReplayFrameTuple } from './src/game/replay.ts';
import {
  applyDailyQuestEvent,
  getTodayDateKey,
  normalizeDailyQuestState,
  syncDailyLoginAndRollover,
  type DailyQuestEvent,
} from './src/game/dailyQuests.ts';
import { evaluateUnlockedAchievements } from './src/game/achievements.ts';
import { CHAPTERS } from './src/game/levels.ts';
import {
  buildEconomySealPayload,
  CANONICAL_POWERUP_MAP,
  CANONICAL_SKIN_MAP,
  isAct3TrulyCompleted,
  lookupCanonicalCollectible,
  MAX_PLAUSIBLE_DEATHS,
  MAX_PLAUSIBLE_STAGE_SCORE,
  MAX_PLAUSIBLE_TOTAL_SCORE,
  sanitizeAndAuditProgress,
} from './src/game/economySecurity.ts';
import {
  addPowerUpCharge,
  consumePowerUpCharge,
  getPowerUpInventoryCount,
  isValidPowerUpKind,
  MAX_POWERUP_CHARGES_PER_KIND,
} from './src/game/powerUps.ts';
import {
  isSkinUnlockedForSale,
  pickRandomOwnedSkins,
} from './src/game/skins.ts';
import {
  MAX_STAGE_INDEX,
  SANCTUARY_STAGE_INDEX,
  type JourneyProgress,
} from './src/game/types.ts';

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral fallback avoids writing secret keys to local files if env var is unset
const SIGNING_SECRET =
  process.env.ECONOMY_HMAC_SECRET || crypto.randomBytes(32).toString('hex');
const BOOT_EPOCH = crypto.randomBytes(8).toString('hex');

interface QuestBucketState {
  tokens: number;
  updatedAt: number;
}

interface ServerSession {
  token: string;
  progress: JourneyProgress;
  lastActiveAt: number;
  windowStartAt: number;
  windowEvents: number;
  questBuckets: {
    double_jump: QuestBucketState;
    checkpoint_activated: QuestBucketState;
    power_up_collected: QuestBucketState;
  };
}

interface IpRateWindow {
  windowStartAt: number;
  count: number;
}

const MAX_SESSIONS = 2000;
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 10_000;
const MAX_EVENTS_PER_WINDOW = 140;
const BOOTSTRAP_WINDOW_MS = 60_000;
const MAX_BOOTSTRAPS_PER_IP = 45;
const MAX_TRACKED_IPS = 4000;
const sessions = new Map<string, ServerSession>();
const bootstrapIpWindows = new Map<string, IpRateWindow>();
const communityIpWindows = new Map<string, IpRateWindow>();
const COMMUNITY_MUTATION_WINDOW_MS = 60_000;
const MAX_COMMUNITY_MUTATIONS_PER_IP = 30;
const MAX_COMMUNITY_WORKSHOP_LEVELS = 100;
const MAX_GLOBAL_LEADERBOARD_PER_STAGE = 10;
const COMMUNITY_STORE_PATH = path.join(
  os.tmpdir(),
  'dot_ascension_community_v1.json',
);

interface ServerGlobalRunEntry {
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

interface CommunityStoreState {
  version: 1;
  workshopLevels: WorkshopLevelRecord[];
  leaderboards: Record<string, ServerGlobalRunEntry[]>;
}

function isSafeCommunityKey(key: string): boolean {
  return key !== '__proto__' && key !== 'constructor' && key !== 'prototype';
}

function sanitizePlayerName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Traveler';
  const cleaned = raw
    .replace(/[<>\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 24);
  return cleaned.length > 0 ? cleaned : 'Traveler';
}

function isValidCommunityStageKey(raw: unknown): raw is string {
  return (
    typeof raw === 'string' &&
    isSafeCommunityKey(raw) &&
    /^(stage_(10[0-4]|[1-9]?[0-9])|daily:\d{4}-\d{2}-\d{2}|workshop:[a-zA-Z0-9_-]{3,48}|boss_rush:(none|glass_ink|hyper_pace|folded_arena))$/.test(
      raw,
    )
  );
}

function sanitizeCommunityReplay(
  raw: unknown,
  stageIndexFallback = 0,
): ChapterReplayData | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.frames) || r.frames.length < 2 || r.frames.length > 900) {
    return null;
  }
  const cleanFrames: ReplayFrameTuple[] = [];
  for (const frame of r.frames) {
    if (!Array.isArray(frame) || frame.length !== 8) return null;
    if (
      !frame.every(
        (n) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= 5000000,
      )
    ) {
      return null;
    }
    cleanFrames.push([
      Math.max(0, Math.round(frame[0])),
      Number(frame[1].toFixed(1)),
      Number(frame[2].toFixed(1)),
      Number(frame[3].toFixed(1)),
      Number(frame[4].toFixed(1)),
      Math.max(30, Math.min(250, Math.round(frame[5]))),
      Math.max(30, Math.min(250, Math.round(frame[6]))),
      Math.round(frame[7]) | 0,
    ]);
  }
  const durationSeconds =
    typeof r.durationSeconds === 'number' &&
    Number.isFinite(r.durationSeconds) &&
    r.durationSeconds > 0
      ? Math.min(3600, Number(r.durationSeconds.toFixed(2)))
      : Math.max(1, Number((cleanFrames[cleanFrames.length - 1][0] / 1000).toFixed(2)));
  const deaths =
    typeof r.deaths === 'number' && Number.isFinite(r.deaths) && r.deaths >= 0
      ? Math.min(10000, Math.floor(r.deaths))
      : 0;
  const score =
    typeof r.score === 'number' && Number.isFinite(r.score) && r.score >= 0
      ? Math.min(MAX_PLAUSIBLE_STAGE_SCORE, Math.floor(r.score))
      : 0;
  return {
    version: 1,
    entryId:
      typeof r.entryId === 'string' && /^[a-zA-Z0-9_-]{3,48}$/.test(r.entryId)
        ? r.entryId
        : `ghost_${Date.now().toString(36)}`,
    recordedAt:
      typeof r.recordedAt === 'number' && Number.isFinite(r.recordedAt) && r.recordedAt > 0
        ? Math.floor(r.recordedAt)
        : Date.now(),
    chapterIndex:
      typeof r.chapterIndex === 'number' && Number.isInteger(r.chapterIndex)
        ? Math.max(0, Math.min(9999, r.chapterIndex))
        : stageIndexFallback,
    durationSeconds,
    deaths,
    score,
    difficulty:
      r.difficulty === 'easy' || r.difficulty === 'hard' ? r.difficulty : 'normal',
    equippedDotSkin: null,
    equippedBgSkin: null,
    initiallyCollectedIds: [],
    frames: cleanFrames,
    events: [],
  };
}

function buildStarterCommunityStore(): CommunityStoreState {
  const workshopLevels: WorkshopLevelRecord[] = STARTER_WORKSHOP_DRAFTS.map(
    (draft, idx) => ({
      id: draft.id,
      shareCode: encodeLevelShareCode(draft),
      draft,
      plays: 42 - idx * 9,
      likes: 18 - idx * 4,
      createdAt: draft.updatedAt,
      isStarter: true,
    }),
  );

  // Seed a clean starter Ghost Replay for Stage 1 (stage_0) so Ghost Racing works immediately
  const stage0Frames: ReplayFrameTuple[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i * 420;
    const progress = i / 40;
    const x = Math.round(110 + progress * 2250);
    const y = Math.round(520 - Math.sin(progress * Math.PI * 5) * 65 - progress * 45);
    stage0Frames.push([t, x, y, 220, 0, 100, 100, 5]);
  }
  const stage0Ghost: ChapterReplayData = {
    version: 1,
    entryId: 'starter_ghost_stage0',
    recordedAt: 1760000000000,
    chapterIndex: 0,
    durationSeconds: 16.8,
    deaths: 0,
    score: 525,
    difficulty: 'normal',
    equippedDotSkin: null,
    equippedBgSkin: null,
    initiallyCollectedIds: [],
    frames: stage0Frames,
    events: [],
  };

  const leaderboards: Record<string, ServerGlobalRunEntry[]> = Object.create(null);
  leaderboards['stage_0'] = [
    {
      id: 'seed_s0_1',
      stageKey: 'stage_0',
      playerName: 'Line (Archivist)',
      durationMs: 16800,
      deaths: 0,
      score: 525,
      recordedAt: 1760000000000,
      hasReplay: true,
      replay: stage0Ghost,
    },
    {
      id: 'seed_s0_2',
      stageKey: 'stage_0',
      playerName: 'Vex',
      durationMs: 21450,
      deaths: 0,
      score: 450,
      recordedAt: 1760000100000,
      hasReplay: false,
      replay: null,
    },
  ];
  leaderboards['stage_97'] = [
    {
      id: 'seed_s97_1',
      stageKey: 'stage_97',
      playerName: 'Vellum',
      durationMs: 24900,
      deaths: 0,
      score: 625,
      recordedAt: 1760000200000,
      hasReplay: false,
      replay: null,
    },
  ];

  return {
    version: 1,
    workshopLevels,
    leaderboards,
  };
}

function loadCommunityStore(): CommunityStoreState {
  const starter = buildStarterCommunityStore();
  try {
    if (!fs.existsSync(COMMUNITY_STORE_PATH)) {
      persistCommunityStore(starter);
      return starter;
    }
    const raw = fs.readFileSync(COMMUNITY_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CommunityStoreState>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return starter;
    }

    const workshopLevels: WorkshopLevelRecord[] = [];
    const seenIds = new Set<string>();
    if (Array.isArray(parsed.workshopLevels)) {
      for (const item of parsed.workshopLevels.slice(0, MAX_COMMUNITY_WORKSHOP_LEVELS)) {
        if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
        const cleanDraft = sanitizeCustomDraft((item as WorkshopLevelRecord).draft);
        if (!cleanDraft || seenIds.has(cleanDraft.id)) continue;
        seenIds.add(cleanDraft.id);
        workshopLevels.push({
          id: cleanDraft.id,
          shareCode: encodeLevelShareCode(cleanDraft),
          draft: cleanDraft,
          plays:
            typeof (item as WorkshopLevelRecord).plays === 'number'
              ? Math.max(0, Math.min(1000000, Math.floor((item as WorkshopLevelRecord).plays)))
              : 0,
          likes:
            typeof (item as WorkshopLevelRecord).likes === 'number'
              ? Math.max(0, Math.min(1000000, Math.floor((item as WorkshopLevelRecord).likes)))
              : 0,
          createdAt:
            typeof (item as WorkshopLevelRecord).createdAt === 'number'
              ? Math.floor((item as WorkshopLevelRecord).createdAt)
              : cleanDraft.updatedAt,
          isStarter: Boolean((item as WorkshopLevelRecord).isStarter),
        });
      }
    }
    for (const s of starter.workshopLevels) {
      if (!seenIds.has(s.id)) {
        workshopLevels.push(s);
        seenIds.add(s.id);
      }
    }

    const leaderboards: Record<string, ServerGlobalRunEntry[]> = Object.create(null);
    if (
      parsed.leaderboards &&
      typeof parsed.leaderboards === 'object' &&
      !Array.isArray(parsed.leaderboards)
    ) {
      for (const [k, arr] of Object.entries(parsed.leaderboards)) {
        if (!isValidCommunityStageKey(k) || !Array.isArray(arr)) continue;
        const cleanEntries: ServerGlobalRunEntry[] = [];
        for (const e of arr.slice(0, MAX_GLOBAL_LEADERBOARD_PER_STAGE)) {
          if (!e || typeof e !== 'object' || Array.isArray(e)) continue;
          const rec = e as Partial<ServerGlobalRunEntry>;
          if (
            typeof rec.id !== 'string' ||
            !/^[a-zA-Z0-9_-]{3,48}$/.test(rec.id) ||
            typeof rec.durationMs !== 'number' ||
            !Number.isFinite(rec.durationMs) ||
            rec.durationMs < 800 ||
            rec.durationMs > 3600000
          ) {
            continue;
          }
          const cleanReplay = rec.replay ? sanitizeCommunityReplay(rec.replay) : null;
          cleanEntries.push({
            id: rec.id,
            stageKey: k,
            playerName: sanitizePlayerName(rec.playerName),
            durationMs: Math.round(rec.durationMs),
            deaths:
              typeof rec.deaths === 'number' && Number.isFinite(rec.deaths)
                ? Math.max(0, Math.min(10000, Math.floor(rec.deaths)))
                : 0,
            score:
              typeof rec.score === 'number' && Number.isFinite(rec.score)
                ? Math.max(0, Math.min(MAX_PLAUSIBLE_STAGE_SCORE, Math.floor(rec.score)))
                : 0,
            recordedAt:
              typeof rec.recordedAt === 'number' && Number.isFinite(rec.recordedAt)
                ? Math.floor(rec.recordedAt)
                : Date.now(),
            hasReplay: Boolean(cleanReplay),
            replay: cleanReplay,
          });
        }
        if (cleanEntries.length > 0) {
          leaderboards[k] = cleanEntries;
        }
      }
    }
    for (const [k, seedEntries] of Object.entries(starter.leaderboards)) {
      if (!leaderboards[k] || leaderboards[k].length === 0) {
        leaderboards[k] = seedEntries;
      }
    }

    return {
      version: 1,
      workshopLevels,
      leaderboards,
    };
  } catch {
    return starter;
  }
}

function persistCommunityStore(store: CommunityStoreState): void {
  try {
    const tmpPath = `${COMMUNITY_STORE_PATH}.tmp.${process.pid}.${Date.now()}`;
    fs.writeFileSync(tmpPath, JSON.stringify(store), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpPath, COMMUNITY_STORE_PATH);
  } catch {
    // Non-fatal if tmpdir is read-only
  }
}

function checkCommunityMutationRateLimit(req: Request): boolean {
  const now = Date.now();
  const ip = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
  if (communityIpWindows.size >= MAX_TRACKED_IPS) {
    for (const [k, entry] of communityIpWindows.entries()) {
      if (now - entry.windowStartAt > COMMUNITY_MUTATION_WINDOW_MS) {
        communityIpWindows.delete(k);
      }
    }
  }
  let entry = communityIpWindows.get(ip);
  if (!entry || now - entry.windowStartAt > COMMUNITY_MUTATION_WINDOW_MS) {
    entry = { windowStartAt: now, count: 0 };
    communityIpWindows.set(ip, entry);
  }
  entry.count += 1;
  return entry.count <= MAX_COMMUNITY_MUTATIONS_PER_IP;
}

function sortGlobalRuns(entries: ServerGlobalRunEntry[]): ServerGlobalRunEntry[] {
  return [...entries].sort((a, b) => {
    if (a.durationMs !== b.durationMs) return a.durationMs - b.durationMs;
    if (a.deaths !== b.deaths) return a.deaths - b.deaths;
    return a.recordedAt - b.recordedAt;
  });
}

const communityStore = loadCommunityStore();

function signEconomyState(progress: JourneyProgress): string {
  const payload = buildEconomySealPayload(progress);
  return crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payload)
    .digest('hex');
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (!/^[0-9a-f]{64}$/i.test(a) || !/^[0-9a-f]{64}$/i.test(b)) return false;
  const bufA = Buffer.from(a.toLowerCase(), 'hex');
  const bufB = Buffer.from(b.toLowerCase(), 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function pruneExpiredSessions(now: number): void {
  for (const [k, s] of sessions.entries()) {
    if (now - s.lastActiveAt > SESSION_TTL_MS) {
      sessions.delete(k);
    }
  }
}

function createSessionRecord(progress: JourneyProgress): ServerSession {
  const now = Date.now();
  pruneExpiredSessions(now);
  if (sessions.size >= MAX_SESSIONS) {
    let oldestKey: string | null = null;
    let oldestTime = Infinity;
    for (const [k, s] of sessions.entries()) {
      if (s.lastActiveAt < oldestTime) {
        oldestTime = s.lastActiveAt;
        oldestKey = k;
      }
    }
    if (oldestKey) sessions.delete(oldestKey);
  }
  const token = crypto.randomBytes(32).toString('hex');
  const record: ServerSession = {
    token,
    progress,
    lastActiveAt: now,
    windowStartAt: now,
    windowEvents: 0,
    questBuckets: {
      double_jump: { tokens: 12, updatedAt: now },
      checkpoint_activated: { tokens: 5, updatedAt: now },
      power_up_collected: { tokens: 5, updatedAt: now },
    },
  };
  sessions.set(token, record);
  return record;
}

function consumeQuestBucket(
  session: ServerSession,
  kind: 'double_jump' | 'checkpoint_activated' | 'power_up_collected',
): boolean {
  const now = Date.now();
  const bucket = session.questBuckets[kind];
  const capacity = kind === 'double_jump' ? 12 : 5;
  const refillPerSec = kind === 'double_jump' ? 3 : 0.5;
  const elapsedSec = Math.max(0, (now - bucket.updatedAt) / 1000);
  bucket.tokens = Math.min(capacity, bucket.tokens + elapsedSec * refillPerSec);
  bucket.updatedAt = now;
  if (bucket.tokens < 1) {
    return false;
  }
  bucket.tokens -= 1;
  return true;
}

function checkSessionBootstrapRateLimit(req: Request): boolean {
  const now = Date.now();
  const ip = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
  if (bootstrapIpWindows.size >= MAX_TRACKED_IPS) {
    for (const [k, entry] of bootstrapIpWindows.entries()) {
      if (now - entry.windowStartAt > BOOTSTRAP_WINDOW_MS) {
        bootstrapIpWindows.delete(k);
      }
    }
    if (bootstrapIpWindows.size >= MAX_TRACKED_IPS) {
      const firstKey = bootstrapIpWindows.keys().next().value;
      if (firstKey) bootstrapIpWindows.delete(firstKey);
    }
  }
  let entry = bootstrapIpWindows.get(ip);
  if (!entry || now - entry.windowStartAt > BOOTSTRAP_WINDOW_MS) {
    entry = { windowStartAt: now, count: 0 };
    bootstrapIpWindows.set(ip, entry);
  }
  entry.count += 1;
  return entry.count <= MAX_BOOTSTRAPS_PER_IP;
}

function getExpectedHost(req: Request): string {
  const rawForwarded = req.get('x-forwarded-host');
  return (
    rawForwarded ? rawForwarded.split(',')[0].trim() : req.get('host') || ''
  ).toLowerCase();
}

function verifySameOriginOnMutation(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (req.method !== 'POST' && req.method !== 'PUT' && req.method !== 'PATCH' && req.method !== 'DELETE') {
    next();
    return;
  }
  const fetchSite = req.get('sec-fetch-site')?.toLowerCase();
  if (fetchSite === 'cross-site') {
    res.status(403).json({ error: 'Cross-site mutation blocked.' });
    return;
  }
  const expectedHost = getExpectedHost(req);
  const originHeader = req.get('origin');
  if (originHeader) {
    try {
      const originHost = new URL(originHeader).host.toLowerCase();
      if (expectedHost && originHost !== expectedHost) {
        res.status(403).json({ error: 'Cross-origin mutation blocked.' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
  } else {
    const refererHeader = req.get('referer');
    if (refererHeader) {
      try {
        const refererHost = new URL(refererHeader).host.toLowerCase();
        if (expectedHost && refererHost !== expectedHost) {
          res.status(403).json({ error: 'Cross-origin referer blocked.' });
          return;
        }
      } catch {
        res.status(403).json({ error: 'Invalid request referer.' });
        return;
      }
    }
  }
  next();
}

function requireEconomySession(
  req: Request & { economySession?: ServerSession },
  res: Response,
  next: NextFunction,
): void {
  const auth = req.get('authorization');
  if (!auth || !auth.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing economy session token.' });
    return;
  }
  const token = auth.slice('Bearer '.length).trim();
  if (!/^[0-9a-f]{64}$/i.test(token)) {
    res.status(401).json({ error: 'Invalid economy session token.' });
    return;
  }
  const session = sessions.get(token);
  const now = Date.now();
  if (!session || now - session.lastActiveAt > SESSION_TTL_MS) {
    if (session) sessions.delete(token);
    res.status(401).json({ error: 'Invalid or expired economy session.' });
    return;
  }

  if (now - session.windowStartAt > RATE_WINDOW_MS) {
    session.windowStartAt = now;
    session.windowEvents = 0;
  }
  session.windowEvents += 1;
  if (session.windowEvents > MAX_EVENTS_PER_WINDOW) {
    res.status(429).json({ error: 'Too many economy updates. Please slow down.' });
    return;
  }
  session.lastActiveAt = now;
  req.economySession = session;
  next();
}

function applyServerAchievements(
  progress: JourneyProgress,
  clearedHardChapter = false,
): JourneyProgress {
  const unlocked = evaluateUnlockedAchievements(progress, {
    clearedHardChapter,
  });
  if (unlocked.length === 0) return progress;
  const now = Date.now();
  const nextMap = { ...(progress.achievements ?? {}) };
  for (const id of unlocked) {
    if (!nextMap[id]) {
      nextMap[id] = now;
    }
  }
  return { ...progress, achievements: nextMap };
}

function applyServerQuestEvent(
  progress: JourneyProgress,
  event: DailyQuestEvent,
): { nextProgress: JourneyProgress; bonusLumensEarned: number } {
  const today = getTodayDateKey();
  const res = applyDailyQuestEvent(progress.dailyQuests, event, today);
  return {
    nextProgress: {
      ...progress,
      dailyQuests: res.nextState,
      lumenBalance: (progress.lumenBalance ?? 0) + res.bonusLumensEarned,
    },
    bonusLumensEarned: res.bonusLumensEarned,
  };
}

function defaultProgress(): JourneyProgress {
  return {
    highestUnlockedChapter: 0,
    collectedIds: {},
    chapterCheckpoints: {},
    score: 0,
    deaths: 0,
    elapsedSeconds: 0,
    chapterElapsedSeconds: 0,
    chapterDeaths: 0,
    chapterScore: 0,
    introSeen: false,
    difficulty: 'normal',
    achievements: {},
    perfectChapterIds: [],
    completedChapterIds: [],
    inkBlobsDefeated: 0,
    lumenBalance: 0,
    ownedSkins: [],
    equippedDotSkin: null,
    equippedBgSkin: null,
    randomizeSkinsOnStart: false,
    powerUpInventory: {},
    equippedStartingPowerUp: null,
    dailyQuests: normalizeDailyQuestState(undefined, getTodayDateKey()),
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  const cspDirectives = [
    "default-src 'self'",
    IS_PROD ? "script-src 'self'" : "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    IS_PROD ? "connect-src 'self'" : "connect-src 'self' ws: wss:",
    "worker-src 'self' blob:",
    "media-src 'self' blob: data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-XSS-Protection', '0');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    );
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', cspDirectives);
    next();
  });

  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    next();
  });
  app.use('/api', express.json({ limit: '192kb' }));
  app.use('/api', verifySameOriginOnMutation);

  app.post('/api/economy/session', (req, res) => {
    if (!checkSessionBootstrapRateLimit(req)) {
      res.status(429).json({ error: 'Too many session initializations. Please wait.' });
      return;
    }
    const body =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? req.body
        : {};
    const snapshot = (body as { snapshot?: unknown }).snapshot;
    const integritySeal = (body as { integritySeal?: unknown }).integritySeal;
    const clientEpoch = (body as { sealEpoch?: unknown }).sealEpoch;
    const today = getTodayDateKey();

    if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) {
      const fresh = defaultProgress();
      const session = createSessionRecord(fresh);
      res.json({
        sessionToken: session.token,
        sealEpoch: BOOT_EPOCH,
        integritySeal: signEconomyState(session.progress),
        progress: session.progress,
        tamperDetected: false,
        streakBonusLumens: 0,
        rewardedStreakMilestone: null,
      });
      return;
    }

    // Check raw HMAC BEFORE mutation if snapshot belongs to current boot epoch
    let rawSealTampered = false;
    if (
      typeof clientEpoch === 'string' &&
      clientEpoch === BOOT_EPOCH &&
      typeof integritySeal === 'string'
    ) {
      const rawExpectedSeal = signEconomyState(snapshot as JourneyProgress);
      if (!timingSafeHexEqual(rawExpectedSeal, integritySeal)) {
        rawSealTampered = true;
      }
    }

    const audited = sanitizeAndAuditProgress(snapshot, today, {
      applyStreakBonus: true,
    });

    const tamperDetected = rawSealTampered || audited.tamperDetected;
    const finalProgress = audited.progress;
    const session = createSessionRecord(finalProgress);

    res.json({
      sessionToken: session.token,
      sealEpoch: BOOT_EPOCH,
      integritySeal: signEconomyState(session.progress),
      progress: session.progress,
      tamperDetected,
      streakBonusLumens: audited.streakBonusLumens,
      rewardedStreakMilestone: audited.rewardedStreakMilestone,
    });
  });

  app.post(
    '/api/economy/collect',
    requireEconomySession,
    (req: Request & { economySession?: ServerSession }, res) => {
      const session = req.economySession!;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const chapterIndex = (body as { chapterIndex?: unknown }).chapterIndex;
      const collectibleId = (body as { collectibleId?: unknown }).collectibleId;

      if (
        typeof chapterIndex !== 'number' ||
        !Number.isInteger(chapterIndex) ||
        typeof collectibleId !== 'string'
      ) {
        res.status(400).json({ error: 'Invalid collectible payload.' });
        return;
      }

      const canonical = lookupCanonicalCollectible(chapterIndex, collectibleId);
      if (!canonical) {
        res.status(400).json({ error: 'Unknown stage collectible.' });
        return;
      }

      if (session.progress.collectedIds[canonical.id]) {
        res.json({
          alreadyCollected: true,
          pointsAwarded: 0,
          lumenGain: 0,
          progress: session.progress,
          integritySeal: signEconomyState(session.progress),
          sealEpoch: BOOT_EPOCH,
        });
        return;
      }

      const lumenGain = canonical.kind === 'lumen' ? canonical.points : 0;
      const updated: JourneyProgress = {
        ...session.progress,
        collectedIds: {
          ...session.progress.collectedIds,
          [canonical.id]: true,
        },
        score: Math.min(
          MAX_PLAUSIBLE_TOTAL_SCORE,
          session.progress.score + canonical.points,
        ),
        chapterScore: Math.min(
          MAX_PLAUSIBLE_STAGE_SCORE,
          session.progress.chapterScore + canonical.points,
        ),
        lumenBalance: (session.progress.lumenBalance ?? 0) + lumenGain,
      };

      const questEvent: DailyQuestEvent =
        canonical.kind === 'lumen'
          ? { type: 'lumen_collected' }
          : canonical.kind === 'prism'
            ? { type: 'prism_collected' }
            : { type: 'coin_collected' };
      const { nextProgress } = applyServerQuestEvent(updated, questEvent);
      session.progress = applyServerAchievements(nextProgress);

      res.json({
        alreadyCollected: false,
        pointsAwarded: canonical.points,
        lumenGain,
        progress: session.progress,
        integritySeal: signEconomyState(session.progress),
        sealEpoch: BOOT_EPOCH,
      });
    },
  );

  app.post(
    '/api/economy/quest-event',
    requireEconomySession,
    (req: Request & { economySession?: ServerSession }, res) => {
      const session = req.economySession!;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const type = (body as { type?: unknown }).type;

      let event: DailyQuestEvent | null = null;
      if (type === 'double_jump') {
        if (!consumeQuestBucket(session, 'double_jump')) {
          res.status(429).json({ error: 'Quest event rate limit reached.' });
          return;
        }
        event = { type: 'double_jump' };
      } else if (type === 'power_up_collected') {
        if (!consumeQuestBucket(session, 'power_up_collected')) {
          res.status(429).json({ error: 'Quest event rate limit reached.' });
          return;
        }
        event = { type: 'power_up_collected' };
      } else if (type === 'checkpoint_activated') {
        if (!consumeQuestBucket(session, 'checkpoint_activated')) {
          res.status(429).json({ error: 'Quest event rate limit reached.' });
          return;
        }
        event = { type: 'checkpoint_activated' };
      } else if (type === 'daily_rollover') {
        const today = getTodayDateKey();
        const sync = syncDailyLoginAndRollover(
          session.progress.dailyQuests,
          today,
        );
        session.progress = {
          ...session.progress,
          dailyQuests: sync.nextState,
          lumenBalance:
            (session.progress.lumenBalance ?? 0) + sync.streakBonusLumens,
        };
        res.json({
          progress: session.progress,
          bonusLumensEarned: sync.streakBonusLumens,
          integritySeal: signEconomyState(session.progress),
          sealEpoch: BOOT_EPOCH,
        });
        return;
      }

      if (!event) {
        res.status(400).json({ error: 'Unsupported quest event.' });
        return;
      }

      const { nextProgress, bonusLumensEarned } = applyServerQuestEvent(
        session.progress,
        event,
      );
      session.progress = nextProgress;

      res.json({
        progress: session.progress,
        bonusLumensEarned,
        integritySeal: signEconomyState(session.progress),
        sealEpoch: BOOT_EPOCH,
      });
    },
  );

  app.post(
    '/api/economy/complete-stage',
    requireEconomySession,
    (req: Request & { economySession?: ServerSession }, res) => {
      const session = req.economySession!;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const chapterIndex = (body as { chapterIndex?: unknown }).chapterIndex;
      const chapterDeaths = (body as { chapterDeaths?: unknown }).chapterDeaths;
      const chapterElapsedSeconds = (body as { chapterElapsedSeconds?: unknown })
        .chapterElapsedSeconds;

      if (
        typeof chapterIndex !== 'number' ||
        !Number.isInteger(chapterIndex) ||
        chapterIndex < 0 ||
        chapterIndex > MAX_STAGE_INDEX
      ) {
        res.status(400).json({ error: 'Invalid chapter index.' });
        return;
      }

      const safeDeaths =
        typeof chapterDeaths === 'number' &&
        Number.isFinite(chapterDeaths) &&
        chapterDeaths >= 0
          ? Math.floor(chapterDeaths)
          : session.progress.chapterDeaths;
      const safeElapsed =
        typeof chapterElapsedSeconds === 'number' &&
        Number.isFinite(chapterElapsedSeconds) &&
        chapterElapsedSeconds >= 1
          ? chapterElapsedSeconds
          : Math.max(1, session.progress.chapterElapsedSeconds);

      const prevCompleted = session.progress.completedChapterIds ?? [];
      const nextCompleted = prevCompleted.includes(chapterIndex)
        ? prevCompleted
        : [...prevCompleted, chapterIndex];

      const isPerfect = safeDeaths === 0;
      const prevPerfect = session.progress.perfectChapterIds ?? [];
      const nextPerfect =
        isPerfect && !prevPerfect.includes(chapterIndex)
          ? [...prevPerfect, chapterIndex]
          : prevPerfect;

      const nextUnlocked =
        chapterIndex === SANCTUARY_STAGE_INDEX
          ? Math.max(
              session.progress.highestUnlockedChapter,
              SANCTUARY_STAGE_INDEX + 1,
            )
          : chapterIndex === MAX_STAGE_INDEX
            ? MAX_STAGE_INDEX
            : Math.max(session.progress.highestUnlockedChapter, chapterIndex + 1);

      const nextCheckpoints = { ...session.progress.chapterCheckpoints };
      delete nextCheckpoints[chapterIndex];

      const baseUpdated: JourneyProgress = {
        ...session.progress,
        chapterCheckpoints: nextCheckpoints,
        highestUnlockedChapter: nextUnlocked,
        completedChapterIds: nextCompleted,
        perfectChapterIds: nextPerfect,
        chapterElapsedSeconds:
          chapterIndex === SANCTUARY_STAGE_INDEX
            ? session.progress.chapterElapsedSeconds
            : 0,
        chapterDeaths:
          chapterIndex === SANCTUARY_STAGE_INDEX
            ? session.progress.chapterDeaths
            : 0,
        chapterScore:
          chapterIndex === SANCTUARY_STAGE_INDEX
            ? session.progress.chapterScore
            : 0,
      };

      if (chapterIndex === SANCTUARY_STAGE_INDEX) {
        session.progress = applyServerAchievements(baseUpdated);
        res.json({
          progress: session.progress,
          bonusLumensEarned: 0,
          integritySeal: signEconomyState(session.progress),
          sealEpoch: BOOT_EPOCH,
        });
        return;
      }

      const { nextProgress, bonusLumensEarned } = applyServerQuestEvent(
        baseUpdated,
        {
          type: 'chapter_cleared',
          deaths: safeDeaths,
          timeSeconds: safeElapsed,
        },
      );
      const isHard = (session.progress.difficulty ?? 'normal') === 'hard';
      session.progress = applyServerAchievements(nextProgress, isHard);

      res.json({
        progress: session.progress,
        bonusLumensEarned,
        integritySeal: signEconomyState(session.progress),
        sealEpoch: BOOT_EPOCH,
      });
    },
  );

  app.post(
    '/api/economy/buy-skin',
    requireEconomySession,
    (req: Request & { economySession?: ServerSession }, res) => {
      const session = req.economySession!;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const skinId = (body as { skinId?: unknown }).skinId;

      if (typeof skinId !== 'string') {
        res.status(400).json({ error: 'Invalid skin ID.' });
        return;
      }
      const def = CANONICAL_SKIN_MAP.get(skinId);
      if (!def) {
        res.status(404).json({ error: 'Skin not found.' });
        return;
      }

      const act3Completed = isAct3TrulyCompleted(
        session.progress.completedChapterIds,
      );
      if (!isSkinUnlockedForSale(def, act3Completed)) {
        res.status(403).json({
          error: 'Complete Act III Trial 20 to unlock Sovereign skins.',
        });
        return;
      }

      const owned = session.progress.ownedSkins ?? [];
      if (owned.includes(skinId)) {
        res.status(409).json({ error: 'Skin already owned.' });
        return;
      }

      const balance = session.progress.lumenBalance ?? 0;
      if (balance < def.priceLumens) {
        res.status(400).json({ error: 'Insufficient Lumens.' });
        return;
      }

      session.progress = {
        ...session.progress,
        lumenBalance: balance - def.priceLumens,
        ownedSkins: [...owned, skinId],
        equippedDotSkin:
          def.category === 'dot'
            ? skinId
            : (session.progress.equippedDotSkin ?? null),
        equippedBgSkin:
          def.category === 'background'
            ? skinId
            : (session.progress.equippedBgSkin ?? null),
      };

      res.json({
        progress: session.progress,
        integritySeal: signEconomyState(session.progress),
        sealEpoch: BOOT_EPOCH,
      });
    },
  );

  app.post(
    '/api/economy/equip-skin',
    requireEconomySession,
    (req: Request & { economySession?: ServerSession }, res) => {
      const session = req.economySession!;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const action = (body as { action?: unknown }).action;

      if (action === 'randomize') {
        const owned = session.progress.ownedSkins ?? [];
        if (owned.length === 0) {
          res.json({
            progress: session.progress,
            integritySeal: signEconomyState(session.progress),
            sealEpoch: BOOT_EPOCH,
          });
          return;
        }
        const picked = pickRandomOwnedSkins(
          owned,
          session.progress.equippedDotSkin,
          session.progress.equippedBgSkin,
        );
        session.progress = {
          ...session.progress,
          equippedDotSkin: picked.dotSkinId,
          equippedBgSkin: picked.bgSkinId,
        };
        res.json({
          progress: session.progress,
          integritySeal: signEconomyState(session.progress),
          sealEpoch: BOOT_EPOCH,
        });
        return;
      }

      const category = (body as { category?: unknown }).category;
      const skinId = (body as { skinId?: unknown }).skinId;
      if (category !== 'dot' && category !== 'background') {
        res.status(400).json({ error: 'Invalid skin category.' });
        return;
      }
      if (skinId !== null) {
        if (typeof skinId !== 'string') {
          res.status(400).json({ error: 'Invalid skin ID.' });
          return;
        }
        const def = CANONICAL_SKIN_MAP.get(skinId);
        if (
          !def ||
          def.category !== category ||
          !(session.progress.ownedSkins ?? []).includes(skinId)
        ) {
          res.status(403).json({ error: 'Skin not owned.' });
          return;
        }
      }

      session.progress = {
        ...session.progress,
        equippedDotSkin:
          category === 'dot'
            ? skinId
            : (session.progress.equippedDotSkin ?? null),
        equippedBgSkin:
          category === 'background'
            ? skinId
            : (session.progress.equippedBgSkin ?? null),
      };

      res.json({
        progress: session.progress,
        integritySeal: signEconomyState(session.progress),
        sealEpoch: BOOT_EPOCH,
      });
    },
  );

  app.post(
    '/api/economy/buy-powerup',
    requireEconomySession,
    (req: Request & { economySession?: ServerSession }, res) => {
      const session = req.economySession!;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const kind = (body as { kind?: unknown }).kind;

      if (!isValidPowerUpKind(kind)) {
        res.status(400).json({ error: 'Invalid power-up kind.' });
        return;
      }
      const def = CANONICAL_POWERUP_MAP.get(kind);
      if (!def) {
        res.status(404).json({ error: 'Power-up not found.' });
        return;
      }

      const currentQty = getPowerUpInventoryCount(
        session.progress.powerUpInventory,
        kind,
      );
      if (currentQty >= MAX_POWERUP_CHARGES_PER_KIND) {
        res.status(400).json({ error: 'Power-up charge limit reached.' });
        return;
      }

      const balance = session.progress.lumenBalance ?? 0;
      if (balance < def.priceLumens) {
        res.status(400).json({ error: 'Insufficient Lumens.' });
        return;
      }

      session.progress = {
        ...session.progress,
        lumenBalance: balance - def.priceLumens,
        powerUpInventory: addPowerUpCharge(
          session.progress.powerUpInventory,
          kind,
          1,
        ),
      };

      res.json({
        progress: session.progress,
        integritySeal: signEconomyState(session.progress),
        sealEpoch: BOOT_EPOCH,
      });
    },
  );

  app.post(
    '/api/economy/consume-powerup',
    requireEconomySession,
    (req: Request & { economySession?: ServerSession }, res) => {
      const session = req.economySession!;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const kind = (body as { kind?: unknown }).kind;

      if (!isValidPowerUpKind(kind)) {
        res.status(400).json({ error: 'Invalid power-up kind.' });
        return;
      }

      const { consumed, nextInventory } = consumePowerUpCharge(
        session.progress.powerUpInventory,
        kind,
      );
      if (!consumed) {
        res.status(400).json({ error: 'No charges remaining.' });
        return;
      }

      const updated: JourneyProgress = {
        ...session.progress,
        powerUpInventory: nextInventory,
        equippedStartingPowerUp:
          session.progress.equippedStartingPowerUp === kind &&
          getPowerUpInventoryCount(nextInventory, kind) <= 0
            ? null
            : session.progress.equippedStartingPowerUp,
      };
      const { nextProgress } = applyServerQuestEvent(updated, {
        type: 'power_up_collected',
      });
      session.progress = nextProgress;

      res.json({
        progress: session.progress,
        integritySeal: signEconomyState(session.progress),
        sealEpoch: BOOT_EPOCH,
      });
    },
  );

  app.post(
    '/api/economy/sync-meta',
    requireEconomySession,
    (req: Request & { economySession?: ServerSession }, res) => {
      const session = req.economySession!;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const patch = body as Record<string, unknown>;

      // Never allows modifying lumenBalance, ownedSkins, powerUpInventory, collectedIds, or completedChapterIds
      const prev = session.progress;
      const next: JourneyProgress = { ...prev };

      if (patch.resetJourney === true) {
        next.highestUnlockedChapter = 0;
        next.collectedIds = {};
        next.chapterCheckpoints = {};
        next.score = 0;
        next.deaths = 0;
        next.elapsedSeconds = 0;
        next.chapterElapsedSeconds = 0;
        next.chapterDeaths = 0;
        next.chapterScore = 0;
        next.perfectChapterIds = [];
        next.completedChapterIds = [];
        next.inkBlobsDefeated = 0;
      } else {
        if (
          patch.difficulty === 'easy' ||
          patch.difficulty === 'normal' ||
          patch.difficulty === 'hard'
        ) {
          next.difficulty = patch.difficulty;
        }
        if (typeof patch.introSeen === 'boolean') {
          next.introSeen = patch.introSeen;
        }
        if (typeof patch.randomizeSkinsOnStart === 'boolean') {
          next.randomizeSkinsOnStart = patch.randomizeSkinsOnStart;
        }
        if (
          typeof patch.highestUnlockedChapter === 'number' &&
          Number.isInteger(patch.highestUnlockedChapter)
        ) {
          next.highestUnlockedChapter = Math.max(
            prev.highestUnlockedChapter,
            Math.min(MAX_STAGE_INDEX, patch.highestUnlockedChapter),
          );
        }
        if (typeof patch.deathsDelta === 'number' && Number.isFinite(patch.deathsDelta) && patch.deathsDelta > 0) {
          const d = Math.min(10, Math.floor(patch.deathsDelta));
          next.deaths = Math.min(MAX_PLAUSIBLE_DEATHS, prev.deaths + d);
          next.chapterDeaths = Math.min(100000, prev.chapterDeaths + d);
        }
        if (typeof patch.enemyDefeatedDelta === 'number' && Number.isFinite(patch.enemyDefeatedDelta) && patch.enemyDefeatedDelta > 0) {
          next.inkBlobsDefeated = Math.min(
            1000000,
            (prev.inkBlobsDefeated ?? 0) + Math.min(5, Math.floor(patch.enemyDefeatedDelta)),
          );
        }
        if (typeof patch.elapsedDelta === 'number' && Number.isFinite(patch.elapsedDelta) && patch.elapsedDelta > 0) {
          const dt = Math.min(10.0, patch.elapsedDelta);
          next.elapsedSeconds = prev.elapsedSeconds + dt;
          next.chapterElapsedSeconds = prev.chapterElapsedSeconds + dt;
        }
        if (
          typeof patch.resetChapterIndex === 'number' &&
          Number.isInteger(patch.resetChapterIndex) &&
          patch.resetChapterIndex >= 0 &&
          patch.resetChapterIndex <= MAX_STAGE_INDEX
        ) {
          const nextCheckpoints = { ...next.chapterCheckpoints };
          delete nextCheckpoints[patch.resetChapterIndex];
          next.chapterCheckpoints = nextCheckpoints;
          next.chapterElapsedSeconds = 0;
          next.chapterDeaths = 0;
          next.chapterScore = 0;
        }
        if (
          patch.checkpoint &&
          typeof patch.checkpoint === 'object' &&
          !Array.isArray(patch.checkpoint)
        ) {
          const cp = patch.checkpoint as {
            chapterIndex?: unknown;
            checkpointId?: unknown;
            activatedSwitchIds?: unknown;
          };
          if (
            typeof cp.chapterIndex === 'number' &&
            Number.isInteger(cp.chapterIndex) &&
            typeof cp.checkpointId === 'string'
          ) {
            const chapterDef = CHAPTERS.find((c) => c.index === cp.chapterIndex);
            const cpValid = Boolean(
              chapterDef?.checkpoints.some((c) => c.id === cp.checkpointId),
            );
            if (chapterDef && cpValid) {
              const validSwitches = new Set(chapterDef.switches.map((s) => s.id));
              const switchIds = Array.isArray(cp.activatedSwitchIds)
                ? cp.activatedSwitchIds.filter(
                    (id): id is string =>
                      typeof id === 'string' && validSwitches.has(id),
                  )
                : [];
              next.chapterCheckpoints = {
                ...next.chapterCheckpoints,
                [cp.chapterIndex]: {
                  checkpointId: cp.checkpointId,
                  activatedSwitchIds: switchIds,
                },
              };
            }
          }
        }
        if (
          patch.equippedStartingPowerUp === null ||
          (isValidPowerUpKind(patch.equippedStartingPowerUp) &&
            getPowerUpInventoryCount(
              prev.powerUpInventory,
              patch.equippedStartingPowerUp,
            ) > 0)
        ) {
          next.equippedStartingPowerUp = patch.equippedStartingPowerUp;
        }
      }

      session.progress = applyServerAchievements(next);
      res.json({
        progress: session.progress,
        integritySeal: signEconomyState(session.progress),
        sealEpoch: BOOT_EPOCH,
      });
    },
  );

  // --- Community Workshop, Global Leaderboards, Ghost Racing & Daily Trial Routes ---

  app.get('/api/workshop/levels', (_req, res) => {
    const sorted = [...communityStore.workshopLevels].sort((a, b) => {
      if (b.likes !== a.likes) return b.likes - a.likes;
      return b.createdAt - a.createdAt;
    });
    res.json({ levels: sorted });
  });

  app.post('/api/workshop/levels', (req, res) => {
    if (!checkCommunityMutationRateLimit(req)) {
      res.status(429).json({ error: 'Too many Workshop submissions. Please wait a moment.' });
      return;
    }
    const body =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? (req.body as { draft?: unknown })
        : {};
    const cleanDraft = sanitizeCustomDraft(body.draft);
    if (!cleanDraft || cleanDraft.items.length < 1) {
      res.status(400).json({ error: 'Blueprint must include at least one placed element.' });
      return;
    }
    const publishedId = `ws_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
    const storedDraft = { ...cleanDraft, id: publishedId, updatedAt: Date.now() };
    const record: WorkshopLevelRecord = {
      id: publishedId,
      shareCode: encodeLevelShareCode(storedDraft),
      draft: storedDraft,
      plays: 0,
      likes: 0,
      createdAt: Date.now(),
      isStarter: false,
    };

    const userLevels = communityStore.workshopLevels.filter((l) => !l.isStarter);
    const starterLevels = communityStore.workshopLevels.filter((l) => l.isStarter);
    const cappedUsers = [record, ...userLevels].slice(
      0,
      Math.max(1, MAX_COMMUNITY_WORKSHOP_LEVELS - starterLevels.length),
    );
    communityStore.workshopLevels = [...cappedUsers, ...starterLevels];
    persistCommunityStore(communityStore);

    res.status(201).json({ level: record });
  });

  app.post('/api/workshop/levels/:id/like', (req, res) => {
    if (!checkCommunityMutationRateLimit(req)) {
      res.status(429).json({ error: 'Rate limit exceeded.' });
      return;
    }
    const levelId = req.params.id;
    if (!/^[a-zA-Z0-9_-]{3,48}$/.test(levelId)) {
      res.status(400).json({ error: 'Invalid blueprint ID.' });
      return;
    }
    const found = communityStore.workshopLevels.find((l) => l.id === levelId);
    if (!found) {
      res.status(404).json({ error: 'Blueprint not found.' });
      return;
    }
    found.likes = Math.min(1_000_000, found.likes + 1);
    persistCommunityStore(communityStore);
    res.json({ id: found.id, likes: found.likes });
  });

  app.get('/api/leaderboard/global', (req, res) => {
    const stageKey = req.query.stageKey;
    if (!isValidCommunityStageKey(stageKey)) {
      res.status(400).json({ error: 'Invalid stageKey parameter.' });
      return;
    }
    const entries = communityStore.leaderboards[stageKey] ?? [];
    res.json({ stageKey, entries });
  });

  app.post('/api/leaderboard/global', (req, res) => {
    if (!checkCommunityMutationRateLimit(req)) {
      res.status(429).json({ error: 'Too many leaderboard submissions. Please wait.' });
      return;
    }
    const body =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? (req.body as Record<string, unknown>)
        : {};
    if (!isValidCommunityStageKey(body.stageKey)) {
      res.status(400).json({ error: 'Invalid stageKey.' });
      return;
    }
    if (
      typeof body.durationMs !== 'number' ||
      !Number.isFinite(body.durationMs) ||
      body.durationMs < 800 ||
      body.durationMs > 3_600_000
    ) {
      res.status(400).json({ error: 'Invalid run duration.' });
      return;
    }

    const cleanReplay = body.replay ? sanitizeCommunityReplay(body.replay) : null;
    const entry: ServerGlobalRunEntry = {
      id: `run_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`,
      stageKey: body.stageKey,
      playerName: sanitizePlayerName(body.playerName),
      durationMs: Math.round(body.durationMs),
      deaths:
        typeof body.deaths === 'number' && Number.isFinite(body.deaths) && body.deaths >= 0
          ? Math.min(10000, Math.floor(body.deaths))
          : 0,
      score:
        typeof body.score === 'number' && Number.isFinite(body.score) && body.score >= 0
          ? Math.min(MAX_PLAUSIBLE_STAGE_SCORE, Math.floor(body.score))
          : 0,
      recordedAt: Date.now(),
      hasReplay: Boolean(cleanReplay),
      replay: cleanReplay,
    };

    const existing = communityStore.leaderboards[body.stageKey] ?? [];
    const next = sortGlobalRuns([...existing, entry]).slice(
      0,
      MAX_GLOBAL_LEADERBOARD_PER_STAGE,
    );
    communityStore.leaderboards[body.stageKey] = next;
    persistCommunityStore(communityStore);

    res.status(201).json({ stageKey: body.stageKey, entries: next });
  });

  app.get('/api/daily-trial', (req, res) => {
    const requestedDate = req.query.dateKey;
    const dateKey = isValidDateKey(requestedDate) ? requestedDate : getTodayDateKey();
    const stageKey = `daily:${dateKey}`;
    const entries = communityStore.leaderboards[stageKey] ?? [];
    res.json({
      dateKey,
      stageKey,
      entries,
      bestEntry: entries[0] ?? null,
    });
  });

  app.post('/api/daily-trial/submit', (req, res) => {
    if (!checkCommunityMutationRateLimit(req)) {
      res.status(429).json({ error: 'Too many daily trial submissions. Please wait.' });
      return;
    }
    const body =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? (req.body as Record<string, unknown>)
        : {};
    const dateKey = isValidDateKey(body.dateKey) ? body.dateKey : getTodayDateKey();
    if (
      typeof body.durationMs !== 'number' ||
      !Number.isFinite(body.durationMs) ||
      body.durationMs < 800 ||
      body.durationMs > 3_600_000
    ) {
      res.status(400).json({ error: 'Invalid daily trial duration.' });
      return;
    }

    const stageKey = `daily:${dateKey}`;
    const cleanReplay = body.replay ? sanitizeCommunityReplay(body.replay, 9500) : null;
    const entry: ServerGlobalRunEntry = {
      id: `daily_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`,
      stageKey,
      playerName: sanitizePlayerName(body.playerName),
      durationMs: Math.round(body.durationMs),
      deaths:
        typeof body.deaths === 'number' && Number.isFinite(body.deaths) && body.deaths >= 0
          ? Math.min(10000, Math.floor(body.deaths))
          : 0,
      score:
        typeof body.score === 'number' && Number.isFinite(body.score) && body.score >= 0
          ? Math.min(MAX_PLAUSIBLE_STAGE_SCORE, Math.floor(body.score))
          : 0,
      recordedAt: Date.now(),
      hasReplay: Boolean(cleanReplay),
      replay: cleanReplay,
    };

    const existing = communityStore.leaderboards[stageKey] ?? [];
    const next = sortGlobalRuns([...existing, entry]).slice(
      0,
      MAX_GLOBAL_LEADERBOARD_PER_STAGE,
    );
    communityStore.leaderboards[stageKey] = next;
    persistCommunityStore(communityStore);

    res.status(201).json({ dateKey, stageKey, entries: next });
  });

  // Explicit JSON body & payload-size error handler (prevents stack trace leaks)
  app.use(
    '/api',
    (
      err: { status?: number; type?: string },
      _req: Request,
      res: Response,
      next: NextFunction,
    ) => {
      if (err?.type === 'entity.too.large' || err?.status === 413) {
        res.status(413).json({ error: 'Request payload too large.' });
        return;
      }
      if (err instanceof SyntaxError || err?.type === 'entity.parse.failed') {
        res.status(400).json({ error: 'Malformed JSON payload.' });
        return;
      }
      if (err) {
        res.status(500).json({ error: 'Internal server error.' });
        return;
      }
      next();
    },
  );

  // Unknown API route fallback returns JSON 404 (never falls through to SPA HTML)
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  const httpServer = http.createServer(app);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
