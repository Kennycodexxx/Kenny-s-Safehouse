import {
  getDailyQuestsForDate,
  LOGIN_STREAK_BONUS_LUMENS,
  LOGIN_STREAK_MILESTONE_DAYS,
  syncDailyLoginAndRollover,
} from './dailyQuests.ts';
import { CHAPTERS } from './levels.ts';
import {
  MAX_POWERUP_CHARGES_PER_KIND,
  parseEquippedStartingPowerUp,
  parsePowerUpInventory,
  SHOP_POWERUPS,
  type ShopPowerUpDef,
} from './powerUps.ts';
import {
  isSkinUnlockedForSale,
  SHOP_SKINS,
  type ShopSkinDef,
} from './skins.ts';
import {
  MAX_STAGE_INDEX,
  type ChapterCheckpointSave,
  type CollectibleKind,
  type DailyQuestState,
  type GameDifficulty,
  type JourneyProgress,
  type PowerUpKind,
} from './types.ts';

export interface CanonicalCollectibleEntry {
  chapterIndex: number;
  id: string;
  kind: CollectibleKind;
  points: number;
}

export const LUMEN_CRYSTAL_REWARD = 100;

export const CANONICAL_LUMEN_IDS = new Set<string>();
export const CANONICAL_COLLECTIBLE_BY_ID = new Map<
  string,
  CanonicalCollectibleEntry
>();
export const CANONICAL_COLLECTIBLE_BY_STAGE_KEY = new Map<
  string,
  CanonicalCollectibleEntry
>();

for (const chapter of CHAPTERS) {
  for (const item of chapter.collectibles) {
    const canonicalPoints =
      item.kind === 'lumen' ? LUMEN_CRYSTAL_REWARD : Math.max(0, item.points);
    const entry: CanonicalCollectibleEntry = {
      chapterIndex: chapter.index,
      id: item.id,
      kind: item.kind,
      points: canonicalPoints,
    };
    if (item.kind === 'lumen') {
      CANONICAL_LUMEN_IDS.add(item.id);
    }
    if (!CANONICAL_COLLECTIBLE_BY_ID.has(item.id)) {
      CANONICAL_COLLECTIBLE_BY_ID.set(item.id, entry);
    }
    CANONICAL_COLLECTIBLE_BY_STAGE_KEY.set(
      `${chapter.index}:${item.id}`,
      entry,
    );
  }
}

export const CANONICAL_SKIN_MAP = new Map<string, ShopSkinDef>(
  SHOP_SKINS.map((skin) => [skin.id, skin]),
);

export const CANONICAL_POWERUP_MAP = new Map<PowerUpKind, ShopPowerUpDef>(
  SHOP_POWERUPS.map((pu) => [pu.id, pu]),
);

export const MAX_PLAUSIBLE_STAGE_SCORE = 50000;
export const MAX_PLAUSIBLE_TOTAL_SCORE = 5000000;
export const MAX_PLAUSIBLE_DEATHS = 1000000;

export function lookupCanonicalCollectible(
  chapterIndex: number,
  collectibleId: string,
): CanonicalCollectibleEntry | undefined {
  if (!Number.isInteger(chapterIndex) || typeof collectibleId !== 'string') {
    return undefined;
  }
  return CANONICAL_COLLECTIBLE_BY_STAGE_KEY.get(
    `${chapterIndex}:${collectibleId}`,
  );
}

export function countVerifiedLumens(
  collectedIds: Record<string, boolean>,
): number {
  let count = 0;
  for (const id of Object.keys(collectedIds)) {
    if (collectedIds[id] === true && CANONICAL_LUMEN_IDS.has(id)) {
      count += 1;
    }
  }
  return count;
}

export function isAct3TrulyCompleted(
  completedChapterIds?: readonly number[],
): boolean {
  return Boolean(completedChapterIds?.includes(47));
}

function sanitizeDifficulty(val: unknown): GameDifficulty {
  if (val === 'easy' || val === 'normal' || val === 'hard') return val;
  return 'normal';
}

function sanitizeIntArray(
  val: unknown,
  min: number,
  max: number,
): { list: number[]; modified: boolean } {
  if (!Array.isArray(val)) return { list: [], modified: val !== undefined };
  const seen = new Set<number>();
  let modified = false;
  for (const item of val) {
    if (
      typeof item === 'number' &&
      Number.isInteger(item) &&
      item >= min &&
      item <= max
    ) {
      if (seen.has(item)) modified = true;
      seen.add(item);
    } else {
      modified = true;
    }
  }
  return { list: Array.from(seen).sort((a, b) => a - b), modified };
}

function isSafeObjectKey(key: string): boolean {
  return key !== '__proto__' && key !== 'constructor' && key !== 'prototype';
}

function sanitizeCollectedIds(raw: unknown): {
  collectedIds: Record<string, boolean>;
  strippedFake: boolean;
} {
  const clean: Record<string, boolean> = {};
  let strippedFake = false;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { collectedIds: clean, strippedFake: raw !== undefined };
  }
  for (const [id, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!isSafeObjectKey(id)) {
      strippedFake = true;
      continue;
    }
    if (val === true && CANONICAL_COLLECTIBLE_BY_ID.has(id)) {
      clean[id] = true;
    } else if (val !== false && val !== undefined) {
      strippedFake = true;
    }
  }
  return { collectedIds: clean, strippedFake };
}

function sanitizeCheckpoints(
  raw: unknown,
): Record<number, ChapterCheckpointSave> {
  const clean: Record<number, ChapterCheckpointSave> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    const idx = Number(key);
    if (
      !Number.isInteger(idx) ||
      idx < 0 ||
      idx > MAX_STAGE_INDEX ||
      !val ||
      typeof val !== 'object'
    ) {
      continue;
    }
    const ch = CHAPTERS.find((c) => c.index === idx);
    if (!ch) continue;
    const obj = val as Partial<ChapterCheckpointSave>;
    if (typeof obj.checkpointId !== 'string') continue;
    const validCp = ch.checkpoints.some((cp) => cp.id === obj.checkpointId);
    if (!validCp) continue;
    const validSwitchIds = new Set(ch.switches.map((s) => s.id));
    const switches = Array.isArray(obj.activatedSwitchIds)
      ? Array.from(
          new Set(
            obj.activatedSwitchIds.filter(
              (id): id is string =>
                typeof id === 'string' && validSwitchIds.has(id),
            ),
          ),
        )
      : [];
    clean[idx] = {
      checkpointId: obj.checkpointId,
      activatedSwitchIds: switches,
    };
  }
  return clean;
}

function sanitizeAchievements(raw: unknown): Record<string, number> {
  const clean: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (
      isSafeObjectKey(k) &&
      typeof k === 'string' &&
      k.length > 0 &&
      k.length <= 64 &&
      typeof v === 'number' &&
      Number.isFinite(v) &&
      v > 0
    ) {
      clean[k] = Math.floor(v);
    }
  }
  return clean;
}

function auditDailyQuestState(
  raw: DailyQuestState | undefined,
  todayDateKey: string,
): {
  nextState: DailyQuestState;
  streakBonusLumens: number;
  rewardedStreakMilestone: number | null;
  verifiedQuestEarnings: number;
  verifiedStreakEarnings: number;
  tampered: boolean;
} {
  let tampered = false;
  const rawLoginStreak =
    raw && typeof raw.loginStreak === 'number' && Number.isFinite(raw.loginStreak)
      ? Math.floor(raw.loginStreak)
      : undefined;
  const rawHistoryObj =
    raw?.historyByDate && typeof raw.historyByDate === 'object' && !Array.isArray(raw.historyByDate)
      ? raw.historyByDate
      : undefined;
  if (rawHistoryObj) {
    for (const dk of Object.keys(rawHistoryObj)) {
      if (!isSafeObjectKey(dk) || !/^\d{4}-\d{2}-\d{2}$/.test(dk) || dk > todayDateKey) {
        tampered = true;
      }
    }
  }
  const sync = syncDailyLoginAndRollover(raw, todayDateKey);
  const st = sync.nextState;

  // Validate claimed & progress strictly against deterministic quests scheduled per date
  const todayQuests = getDailyQuestsForDate(st.dateKey);
  const todayQuestMap = new Map(todayQuests.map((q) => [q.id, q]));

  const cleanProgress: Record<string, number> = {};
  for (const [qId, val] of Object.entries(st.progressByQuestId ?? {})) {
    const def = isSafeObjectKey(qId) ? todayQuestMap.get(qId) : undefined;
    if (!def || typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
      tampered = true;
      continue;
    }
    const clamped = Math.min(def.target, Math.floor(val));
    if (clamped !== val) tampered = true;
    cleanProgress[qId] = clamped;
  }

  const cleanClaimed: string[] = [];
  for (const qId of st.claimedQuestIds ?? []) {
    const def = todayQuestMap.get(qId);
    if (!def) {
      tampered = true;
      continue;
    }
    // Keep claimed consistent with progress target
    cleanProgress[qId] = def.target;
    if (!cleanClaimed.includes(qId)) {
      cleanClaimed.push(qId);
    }
  }

  const cleanHistory: Record<string, string[]> = {};
  let verifiedQuestEarnings = 0;
  for (const [dk, ids] of Object.entries(st.historyByDate ?? {})) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dk) || dk > todayDateKey) {
      tampered = true;
      continue;
    }
    const dayQuests = getDailyQuestsForDate(dk);
    const dayQuestMap = new Map(dayQuests.map((q) => [q.id, q]));
    const validIds: string[] = [];
    for (const qId of ids) {
      const def = dayQuestMap.get(qId);
      if (def && !validIds.includes(qId)) {
        validIds.push(qId);
        verifiedQuestEarnings += def.rewardLumens;
      } else {
        tampered = true;
      }
    }
    if (validIds.length > 0) {
      cleanHistory[dk] = validIds;
    }
  }

  // Ensure today's claimed quests aren't double-counted if also in history
  for (const qId of cleanClaimed) {
    const dayList = cleanHistory[st.dateKey] ?? [];
    if (!dayList.includes(qId)) {
      cleanHistory[st.dateKey] = [...dayList, qId];
      const def = todayQuestMap.get(qId);
      if (def) verifiedQuestEarnings += def.rewardLumens;
    }
  }

  // Bound loginStreak strictly by unique verified loginDates
  const loginDateCount = Math.max(1, st.loginDates?.length ?? 1);
  const clampedStreak = Math.min(st.loginStreak ?? 1, loginDateCount);
  if (
    (st.loginStreak ?? 1) > loginDateCount ||
    (rawLoginStreak !== undefined && rawLoginStreak > loginDateCount)
  ) {
    tampered = true;
  }
  const milestonesEarned = Math.floor(
    clampedStreak / LOGIN_STREAK_MILESTONE_DAYS,
  );
  const verifiedStreakEarnings = milestonesEarned * LOGIN_STREAK_BONUS_LUMENS;

  return {
    nextState: {
      ...st,
      progressByQuestId: cleanProgress,
      claimedQuestIds: cleanClaimed,
      historyByDate: cleanHistory,
      loginStreak: clampedStreak,
      lastRewardedStreak: Math.min(st.lastRewardedStreak ?? 0, clampedStreak),
    },
    streakBonusLumens: sync.streakBonusLumens,
    rewardedStreakMilestone: sync.rewardedStreakMilestone,
    verifiedQuestEarnings,
    verifiedStreakEarnings,
    tampered,
  };
}

export interface AuditedProgressResult {
  progress: JourneyProgress;
  verifiedMaxBalance: number;
  streakBonusLumens: number;
  rewardedStreakMilestone: number | null;
  tamperDetected: boolean;
}

export function sanitizeAndAuditProgress(
  raw: unknown,
  todayDateKey: string,
  options: { applyStreakBonus?: boolean } = {},
): AuditedProgressResult {
  const applyStreakBonus = options.applyStreakBonus ?? true;
  const parsed =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Partial<JourneyProgress>)
      : {};

  let tamperDetected = false;

  const { collectedIds, strippedFake } = sanitizeCollectedIds(
    parsed.collectedIds,
  );
  if (strippedFake) tamperDetected = true;

  const completedRes = sanitizeIntArray(
    parsed.completedChapterIds,
    0,
    MAX_STAGE_INDEX,
  );
  if (completedRes.modified) tamperDetected = true;
  const completedSet = new Set(completedRes.list);

  const perfectRaw = sanitizeIntArray(
    parsed.perfectChapterIds,
    0,
    MAX_STAGE_INDEX,
  );
  const perfectChapterIds = perfectRaw.list.filter((idx) =>
    completedSet.has(idx),
  );
  if (perfectRaw.modified || perfectChapterIds.length !== perfectRaw.list.length) {
    tamperDetected = true;
  }

  const act3Completed = isAct3TrulyCompleted(completedRes.list);

  // Validate owned skins against canonical catalog AND real Act III completion
  const ownedSkins: string[] = [];
  if (Array.isArray(parsed.ownedSkins)) {
    const seenSkins = new Set<string>();
    for (const skinId of parsed.ownedSkins) {
      if (typeof skinId !== 'string') {
        tamperDetected = true;
        continue;
      }
      const def = CANONICAL_SKIN_MAP.get(skinId);
      if (!def) {
        tamperDetected = true;
        continue;
      }
      if (!isSkinUnlockedForSale(def, act3Completed)) {
        tamperDetected = true;
        continue;
      }
      if (!seenSkins.has(skinId)) {
        seenSkins.add(skinId);
        ownedSkins.push(skinId);
      }
    }
  }

  const ownedSet = new Set(ownedSkins);
  const equippedDotSkin =
    typeof parsed.equippedDotSkin === 'string' &&
    ownedSet.has(parsed.equippedDotSkin) &&
    CANONICAL_SKIN_MAP.get(parsed.equippedDotSkin)?.category === 'dot'
      ? parsed.equippedDotSkin
      : null;
  const equippedBgSkin =
    typeof parsed.equippedBgSkin === 'string' &&
    ownedSet.has(parsed.equippedBgSkin) &&
    CANONICAL_SKIN_MAP.get(parsed.equippedBgSkin)?.category === 'background'
      ? parsed.equippedBgSkin
      : null;

  const powerUpInventory = parsePowerUpInventory(parsed.powerUpInventory);
  const equippedStartingPowerUp = parseEquippedStartingPowerUp(
    parsed.equippedStartingPowerUp,
  );
  const safeStartingPowerUp =
    equippedStartingPowerUp &&
    (powerUpInventory[equippedStartingPowerUp] ?? 0) > 0
      ? equippedStartingPowerUp
      : null;

  const questAudit = auditDailyQuestState(parsed.dailyQuests, todayDateKey);
  if (questAudit.tampered) tamperDetected = true;

  const validLumenEarnings =
    countVerifiedLumens(collectedIds) * LUMEN_CRYSTAL_REWARD;
  const verifiedGrossEarnings =
    validLumenEarnings +
    questAudit.verifiedQuestEarnings +
    questAudit.verifiedStreakEarnings;

  // Ensure kept skins fit within verified gross earnings (prevents injecting unpaid skins in localStorage)
  const verifiedOwnedSkins: string[] = [];
  let verifiedSpentOnSkins = 0;
  for (const skinId of ownedSkins) {
    const def = CANONICAL_SKIN_MAP.get(skinId);
    if (!def) continue;
    if (verifiedSpentOnSkins + def.priceLumens <= verifiedGrossEarnings) {
      verifiedOwnedSkins.push(skinId);
      verifiedSpentOnSkins += def.priceLumens;
    } else {
      tamperDetected = true;
    }
  }

  const verifiedOwnedSet = new Set(verifiedOwnedSkins);
  const safeEquippedDotSkin =
    equippedDotSkin && verifiedOwnedSet.has(equippedDotSkin)
      ? equippedDotSkin
      : null;
  const safeEquippedBgSkin =
    equippedBgSkin && verifiedOwnedSet.has(equippedBgSkin)
      ? equippedBgSkin
      : null;

  // Ensure kept power-up charges also fit within remaining verified earnings budget
  const remainingAfterSkins = Math.max(
    0,
    verifiedGrossEarnings - verifiedSpentOnSkins,
  );
  const verifiedPowerUps: Partial<Record<PowerUpKind, number>> = {};
  let verifiedSpentOnPowerUps = 0;
  for (const pu of SHOP_POWERUPS) {
    const rawQty = powerUpInventory[pu.id] ?? 0;
    if (rawQty <= 0) continue;
    const budgetLeft = Math.max(
      0,
      remainingAfterSkins - verifiedSpentOnPowerUps,
    );
    const maxAffordable = Math.floor(budgetLeft / pu.priceLumens);
    const allowedQty = Math.min(rawQty, maxAffordable);
    if (allowedQty < rawQty) {
      tamperDetected = true;
    }
    if (allowedQty > 0) {
      verifiedPowerUps[pu.id] = allowedQty;
      verifiedSpentOnPowerUps += allowedQty * pu.priceLumens;
    }
  }

  const finalSafeStartingPowerUp =
    safeStartingPowerUp && (verifiedPowerUps[safeStartingPowerUp] ?? 0) > 0
      ? safeStartingPowerUp
      : null;

  const verifiedMaxBalance = Math.max(
    0,
    verifiedGrossEarnings - verifiedSpentOnSkins - verifiedSpentOnPowerUps,
  );

  const hasExplicitBalance =
    typeof parsed.lumenBalance === 'number' &&
    Number.isFinite(parsed.lumenBalance);
  const rawBalance = hasExplicitBalance
    ? Math.max(0, Math.floor(parsed.lumenBalance!))
    : Math.max(0, validLumenEarnings - verifiedSpentOnSkins - verifiedSpentOnPowerUps);

  if (hasExplicitBalance && parsed.lumenBalance! < 0) {
    tamperDetected = true;
  }
  if (hasExplicitBalance && rawBalance > verifiedMaxBalance) {
    tamperDetected = true;
  }

  const boundedBaseBalance = Math.min(rawBalance, verifiedMaxBalance);
  const finalBalance =
    boundedBaseBalance +
    (applyStreakBonus ? questAudit.streakBonusLumens : 0);

  const clampNum = (v: unknown, min: number, max: number, int = false) => {
    if (typeof v !== 'number' || !Number.isFinite(v)) return min;
    const clamped = Math.max(min, Math.min(max, v));
    return int ? Math.floor(clamped) : clamped;
  };

  const safeShards = Array.isArray(parsed.sanctuaryShards)
    ? Array.from(
        new Set(
          parsed.sanctuaryShards.filter(
            (s): s is string =>
              typeof s === 'string' &&
              (s === 'shard_1' || s === 'shard_2' || s === 'shard_3'),
          ),
        ),
      ).slice(0, 3)
    : [];

  const safeDailyBests: Record<string, { timeMs: number; deaths: number }> = {};
  if (
    parsed.dailyTrialBests &&
    typeof parsed.dailyTrialBests === 'object' &&
    !Array.isArray(parsed.dailyTrialBests)
  ) {
    for (const [dk, entry] of Object.entries(parsed.dailyTrialBests)) {
      if (
        isSafeObjectKey(dk) &&
        /^\d{4}-\d{2}-\d{2}$/.test(dk) &&
        entry &&
        typeof entry === 'object' &&
        typeof entry.timeMs === 'number' &&
        Number.isFinite(entry.timeMs) &&
        entry.timeMs > 0 &&
        typeof entry.deaths === 'number' &&
        Number.isFinite(entry.deaths) &&
        entry.deaths >= 0
      ) {
        safeDailyBests[dk] = {
          timeMs: Math.min(3600000, Math.round(entry.timeMs)),
          deaths: Math.min(10000, Math.floor(entry.deaths)),
        };
      }
    }
  }

  const safeBossRushBestMs =
    typeof parsed.bossRushBestMs === 'number' &&
    Number.isFinite(parsed.bossRushBestMs) &&
    parsed.bossRushBestMs > 0
      ? Math.min(3600000, Math.round(parsed.bossRushBestMs))
      : undefined;

  const progress: JourneyProgress = {
    highestUnlockedChapter: clampNum(
      parsed.highestUnlockedChapter,
      0,
      MAX_STAGE_INDEX,
      true,
    ),
    collectedIds,
    chapterCheckpoints: sanitizeCheckpoints(parsed.chapterCheckpoints),
    score: clampNum(parsed.score, 0, MAX_PLAUSIBLE_TOTAL_SCORE, true),
    deaths: clampNum(parsed.deaths, 0, MAX_PLAUSIBLE_DEATHS, true),
    elapsedSeconds: clampNum(parsed.elapsedSeconds, 0, 10000000, false),
    chapterElapsedSeconds: clampNum(
      parsed.chapterElapsedSeconds,
      0,
      1000000,
      false,
    ),
    chapterDeaths: clampNum(parsed.chapterDeaths, 0, 100000, true),
    chapterScore: clampNum(
      parsed.chapterScore,
      0,
      MAX_PLAUSIBLE_STAGE_SCORE,
      true,
    ),
    introSeen: Boolean(parsed.introSeen),
    difficulty: sanitizeDifficulty(parsed.difficulty),
    achievements: sanitizeAchievements(parsed.achievements),
    perfectChapterIds,
    completedChapterIds: completedRes.list,
    inkBlobsDefeated: clampNum(parsed.inkBlobsDefeated, 0, 1000000, true),
    lumenBalance: finalBalance,
    ownedSkins: verifiedOwnedSkins,
    equippedDotSkin: safeEquippedDotSkin,
    equippedBgSkin: safeEquippedBgSkin,
    randomizeSkinsOnStart: Boolean(parsed.randomizeSkinsOnStart),
    powerUpInventory: verifiedPowerUps,
    equippedStartingPowerUp: finalSafeStartingPowerUp,
    dailyQuests: questAudit.nextState,
    ...(safeBossRushBestMs !== undefined ? { bossRushBestMs: safeBossRushBestMs } : {}),
    ...(safeShards.length > 0 ? { sanctuaryShards: safeShards } : {}),
    ...(Object.keys(safeDailyBests).length > 0 ? { dailyTrialBests: safeDailyBests } : {}),
  };

  return {
    progress,
    verifiedMaxBalance:
      verifiedMaxBalance +
      (applyStreakBonus ? questAudit.streakBonusLumens : 0),
    streakBonusLumens: questAudit.streakBonusLumens,
    rewardedStreakMilestone: questAudit.rewardedStreakMilestone,
    tamperDetected,
  };
}

/**
 * Deterministic canonical projection of economy-critical fields used for HMAC integrity sealing.
 */
export function buildEconomySealPayload(progress: JourneyProgress): string {
  const sortedCollected = Object.keys(progress.collectedIds ?? {})
    .filter((id) => progress.collectedIds[id] === true)
    .sort();
  const sortedSkins = [...(progress.ownedSkins ?? [])].sort();
  const sortedCompleted = [...(progress.completedChapterIds ?? [])].sort(
    (a, b) => a - b,
  );
  const powerUps: Record<string, number> = {};
  for (const pu of SHOP_POWERUPS) {
    const qty = progress.powerUpInventory?.[pu.id] ?? 0;
    if (qty > 0) {
      powerUps[pu.id] = Math.min(MAX_POWERUP_CHARGES_PER_KIND, Math.floor(qty));
    }
  }
  const dq = progress.dailyQuests;
  const sortedHistory: Record<string, string[]> = {};
  if (dq?.historyByDate) {
    for (const dk of Object.keys(dq.historyByDate).sort()) {
      sortedHistory[dk] = [...dq.historyByDate[dk]].sort();
    }
  }

  return JSON.stringify({
    v: 2,
    lumenBalance: Math.max(0, Math.floor(progress.lumenBalance ?? 0)),
    collectedLumens: sortedCollected.filter((id) =>
      CANONICAL_LUMEN_IDS.has(id),
    ),
    ownedSkins: sortedSkins,
    completedChapterIds: sortedCompleted,
    powerUpInventory: powerUps,
    dqDateKey: dq?.dateKey ?? '',
    dqClaimed: [...(dq?.claimedQuestIds ?? [])].sort(),
    dqStreak: dq?.loginStreak ?? 0,
    dqLastStreakDate: dq?.lastStreakRewardDateKey ?? '',
    dqHistory: sortedHistory,
  });
}
