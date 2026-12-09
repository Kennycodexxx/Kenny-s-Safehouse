import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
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
  app.use('/api', express.json({ limit: '64kb' }));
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
