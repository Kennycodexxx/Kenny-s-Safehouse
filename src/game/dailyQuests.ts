import type { DailyQuestState } from './types';

export type DailyQuestKind =
  | 'collect_lumens'
  | 'collect_coins'
  | 'collect_prisms'
  | 'clear_levels'
  | 'perfect_clear'
  | 'swift_clear'
  | 'double_jumps'
  | 'checkpoints'
  | 'power_ups';

export interface DailyQuestDef {
  id: string;
  kind: DailyQuestKind;
  title: string;
  description: string;
  target: number;
  rewardLumens: number;
  unitLabel: string;
}

export type DailyQuestEvent =
  | { type: 'lumen_collected' }
  | { type: 'coin_collected' }
  | { type: 'prism_collected' }
  | { type: 'chapter_cleared'; deaths: number; timeSeconds: number }
  | { type: 'double_jump' }
  | { type: 'checkpoint_activated' }
  | { type: 'power_up_collected' };

const DAILY_QUEST_POOL: DailyQuestDef[] = [
  {
    id: 'dq_light_seeker',
    kind: 'collect_lumens',
    title: 'Light Seeker',
    description: 'Collect 3 Lumen crystals in 2D levels to push back the fog.',
    target: 3,
    rewardLumens: 150,
    unitLabel: 'Lumens',
  },
  {
    id: 'dq_ink_collector',
    kind: 'collect_coins',
    title: 'Ink Gatherer',
    description: 'Collect 12 golden ink coins across any 2D stages.',
    target: 12,
    rewardLumens: 150,
    unitLabel: 'Coins',
  },
  {
    id: 'dq_prism_refract',
    kind: 'collect_prisms',
    title: 'Prism Refractor',
    description: 'Gather 4 sky-blue refraction prisms during your run.',
    target: 4,
    rewardLumens: 150,
    unitLabel: 'Prisms',
  },
  {
    id: 'dq_plane_walker',
    kind: 'clear_levels',
    title: 'Plane Walker',
    description: 'Reach the Ink-Portal and complete 2 2D stages.',
    target: 2,
    rewardLumens: 200,
    unitLabel: 'Stages',
  },
  {
    id: 'dq_unbroken_line',
    kind: 'perfect_clear',
    title: 'Unbroken Trajectory',
    description: 'Complete any 2D stage with zero deaths.',
    target: 1,
    rewardLumens: 200,
    unitLabel: 'Clear',
  },
  {
    id: 'dq_swift_arc',
    kind: 'swift_clear',
    title: 'Swift Aperture',
    description: 'Clear any 2D stage in 45 seconds or less.',
    target: 1,
    rewardLumens: 200,
    unitLabel: 'Clear',
  },
  {
    id: 'dq_skybound_double',
    kind: 'double_jumps',
    title: 'Skybound Ascent',
    description: 'Perform 15 mid-air double jumps across spacey terrain.',
    target: 15,
    rewardLumens: 150,
    unitLabel: 'Jumps',
  },
  {
    id: 'dq_anchor_milestones',
    kind: 'checkpoints',
    title: 'Anchor Waypoints',
    description: 'Activate 3 milestone checkpoints along your path.',
    target: 3,
    rewardLumens: 150,
    unitLabel: 'Checkpoints',
  },
  {
    id: 'dq_ward_surge',
    kind: 'power_ups',
    title: 'Resonance Conduit',
    description: 'Pick up 2 Velocity Surge or Aegis Ward orbs.',
    target: 2,
    rewardLumens: 150,
    unitLabel: 'Orbs',
  },
];

// Three distinct thematic buckets so every day's 3 quests offer varied objectives
const BUCKET_COLLECTION: DailyQuestKind[] = [
  'collect_lumens',
  'collect_coins',
  'collect_prisms',
];
const BUCKET_MASTERY: DailyQuestKind[] = [
  'clear_levels',
  'perfect_clear',
  'swift_clear',
];
const BUCKET_ACTION: DailyQuestKind[] = [
  'double_jumps',
  'checkpoints',
  'power_ups',
];

const HISTORY_RETENTION_DAYS = 30;
export const LOGIN_STREAK_MILESTONE_DAYS = 5;
export const LOGIN_STREAK_BONUS_LUMENS = 500;

export function getTodayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return new Date();
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  return new Date(y, m, d);
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const base = parseDateKey(dateKey);
  base.setDate(base.getDate() + deltaDays);
  return getTodayDateKey(base);
}

function hashDateKey(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailyQuestsForDate(
  dateKey: string = getTodayDateKey(),
): DailyQuestDef[] {
  const seed = hashDateKey(dateKey);
  const pickFrom = (kinds: DailyQuestKind[], offset: number): DailyQuestDef => {
    const idx = Math.floor(((seed >>> offset) + offset * 7) % kinds.length);
    const kind = kinds[idx];
    return (
      DAILY_QUEST_POOL.find((q) => q.kind === kind) ?? DAILY_QUEST_POOL[0]
    );
  };

  return [
    pickFrom(BUCKET_COLLECTION, 0),
    pickFrom(BUCKET_MASTERY, 5),
    pickFrom(BUCKET_ACTION, 11),
  ];
}

function isSafeObjectKey(key: string): boolean {
  return key !== '__proto__' && key !== 'constructor' && key !== 'prototype';
}

function sanitizeHistoryMap(
  raw: Record<string, string[]> | undefined,
  referenceDateKey: string,
): Record<string, string[]> {
  const oldestAllowed = shiftDateKey(
    referenceDateKey,
    -(HISTORY_RETENTION_DAYS - 1),
  );
  const result: Record<string, string[]> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return result;

  for (const [key, list] of Object.entries(raw)) {
    if (!isSafeObjectKey(key)) continue;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;
    if (key < oldestAllowed || key > referenceDateKey) continue;
    if (!Array.isArray(list)) continue;
    const unique = Array.from(
      new Set(
        list.filter(
          (id): id is string =>
            typeof id === 'string' && id.length > 0 && id.length <= 64,
        ),
      ),
    ).slice(0, 10);
    if (unique.length > 0) {
      result[key] = unique;
    }
  }
  return result;
}

function sanitizeLoginDates(
  raw: string[] | undefined,
  referenceDateKey: string,
): string[] {
  const oldestAllowed = shiftDateKey(
    referenceDateKey,
    -(HISTORY_RETENTION_DAYS - 1),
  );
  if (!Array.isArray(raw)) return [];
  const valid = new Set<string>();
  for (const dk of raw) {
    if (
      typeof dk === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(dk) &&
      dk >= oldestAllowed &&
      dk <= referenceDateKey
    ) {
      valid.add(dk);
    }
  }
  return Array.from(valid).sort();
}

export interface DailyLoginSyncResult {
  nextState: DailyQuestState;
  streakBonusLumens: number;
  rewardedStreakMilestone: number | null;
}

export function syncDailyLoginAndRollover(
  state: DailyQuestState | undefined,
  dateKey: string = getTodayDateKey(),
): DailyLoginSyncResult {
  const oldestAllowed = shiftDateKey(
    dateKey,
    -(HISTORY_RETENTION_DAYS - 1),
  );
  const history = sanitizeHistoryMap(state?.historyByDate, dateKey);
  const loginDateSet = new Set(sanitizeLoginDates(state?.loginDates, dateKey));
  for (const dk of Object.keys(history)) {
    loginDateSet.add(dk);
  }

  // Preserve claimed quests from the previous active day before rolling over
  if (
    state?.dateKey &&
    /^\d{4}-\d{2}-\d{2}$/.test(state.dateKey) &&
    state.dateKey <= dateKey &&
    Array.isArray(state.claimedQuestIds)
  ) {
    const prevClaimed = Array.from(
      new Set(
        state.claimedQuestIds.filter(
          (id): id is string =>
            typeof id === 'string' && id.length > 0 && id.length <= 64,
        ),
      ),
    ).slice(0, 10);
    if (prevClaimed.length > 0) {
      const merged = Array.from(
        new Set([...(history[state.dateKey] ?? []), ...prevClaimed]),
      ).slice(0, 10);
      if (state.dateKey >= oldestAllowed) {
        history[state.dateKey] = merged;
      }
    }
  }

  const prevStreak =
    typeof state?.loginStreak === 'number' &&
    Number.isFinite(state.loginStreak) &&
    state.loginStreak >= 1
      ? Math.min(HISTORY_RETENTION_DAYS, Math.floor(state.loginStreak))
      : 0;
  const prevLastLogin =
    typeof state?.lastLoginDateKey === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(state.lastLoginDateKey) &&
    state.lastLoginDateKey <= dateKey
      ? state.lastLoginDateKey
      : typeof state?.dateKey === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(state.dateKey) &&
          state.dateKey <= dateKey
        ? state.dateKey
        : undefined;
  let lastRewardedStreak =
    typeof state?.lastRewardedStreak === 'number' &&
    Number.isFinite(state.lastRewardedStreak) &&
    state.lastRewardedStreak >= 0
      ? Math.min(HISTORY_RETENTION_DAYS, Math.floor(state.lastRewardedStreak))
      : 0;
  let lastStreakRewardDateKey =
    typeof state?.lastStreakRewardDateKey === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(state.lastStreakRewardDateKey) &&
    state.lastStreakRewardDateKey <= dateKey
      ? state.lastStreakRewardDateKey
      : undefined;

  const yesterdayKey = shiftDateKey(dateKey, -1);
  let nextStreak = prevStreak > 0 ? prevStreak : 1;
  let nextLastLogin = dateKey;
  let streakBonusLumens = 0;
  let rewardedStreakMilestone: number | null = null;

  if (!prevLastLogin) {
    nextStreak = 1;
    nextLastLogin = dateKey;
  } else if (prevLastLogin === dateKey) {
    nextStreak = prevStreak > 0 ? prevStreak : 1;
    nextLastLogin = dateKey;
  } else if (prevLastLogin === yesterdayKey) {
    nextStreak = Math.min(
      HISTORY_RETENTION_DAYS,
      (prevStreak > 0 ? prevStreak : 1) + 1,
    );
    nextLastLogin = dateKey;
  } else {
    // Streak broken after missing one or more calendar days
    nextStreak = 1;
    nextLastLogin = dateKey;
    lastRewardedStreak = 0;
  }

  // Ground loginDateSet strictly in verified date keys (never fabricate past dates from loginStreak)
  if (nextLastLogin <= dateKey && nextLastLogin >= oldestAllowed) {
    loginDateSet.add(nextLastLogin);
  }
  if (prevLastLogin && prevLastLogin <= dateKey && prevLastLogin >= oldestAllowed) {
    loginDateSet.add(prevLastLogin);
  }
  const loginDates = Array.from(loginDateSet)
    .filter((dk) => dk >= oldestAllowed && dk <= dateKey)
    .sort();

  // Bound streak strictly to actual recorded login dates
  nextStreak = Math.min(nextStreak, Math.max(1, loginDates.length));
  lastRewardedStreak = Math.min(lastRewardedStreak, nextStreak);

  if (
    nextLastLogin === dateKey &&
    nextStreak >= LOGIN_STREAK_MILESTONE_DAYS &&
    nextStreak % LOGIN_STREAK_MILESTONE_DAYS === 0 &&
    lastRewardedStreak < nextStreak &&
    lastStreakRewardDateKey !== dateKey
  ) {
    streakBonusLumens = LOGIN_STREAK_BONUS_LUMENS;
    rewardedStreakMilestone = nextStreak;
    lastRewardedStreak = nextStreak;
    lastStreakRewardDateKey = dateKey;
  }

  const isSameQuestDay = Boolean(state && state.dateKey === dateKey);
  const claimed = isSameQuestDay && Array.isArray(state?.claimedQuestIds)
    ? Array.from(
        new Set(
          state.claimedQuestIds.filter(
            (id): id is string =>
              typeof id === 'string' && id.length > 0 && id.length <= 64,
          ),
        ),
      ).slice(0, 10)
    : [];
  if (claimed.length > 0) {
    history[dateKey] = Array.from(
      new Set([...(history[dateKey] ?? []), ...claimed]),
    ).slice(0, 10);
  }

  const sanitizedProgress: Record<string, number> = {};
  if (
    isSameQuestDay &&
    state?.progressByQuestId &&
    typeof state.progressByQuestId === 'object' &&
    !Array.isArray(state.progressByQuestId)
  ) {
    for (const [qId, val] of Object.entries(state.progressByQuestId)) {
      if (
        isSafeObjectKey(qId) &&
        typeof val === 'number' &&
        Number.isFinite(val) &&
        val >= 0
      ) {
        sanitizedProgress[qId] = Math.floor(val);
      }
    }
  }

  return {
    nextState: {
      dateKey,
      progressByQuestId: sanitizedProgress,
      claimedQuestIds: claimed,
      historyByDate: history,
      loginDates,
      loginStreak: nextStreak,
      lastLoginDateKey: nextLastLogin,
      lastRewardedStreak,
      lastStreakRewardDateKey,
    },
    streakBonusLumens,
    rewardedStreakMilestone,
  };
}

export function normalizeDailyQuestState(
  state: DailyQuestState | undefined,
  dateKey: string = getTodayDateKey(),
): DailyQuestState {
  return syncDailyLoginAndRollover(state, dateKey).nextState;
}

export function applyDailyQuestEvent(
  currentState: DailyQuestState | undefined,
  event: DailyQuestEvent,
  dateKey: string = getTodayDateKey(),
): {
  nextState: DailyQuestState;
  newlyCompleted: DailyQuestDef[];
  bonusLumensEarned: number;
  streakBonusLumens: number;
  rewardedStreakMilestone: number | null;
} {
  const loginSync = syncDailyLoginAndRollover(currentState, dateKey);
  const base = loginSync.nextState;
  const todayQuests = getDailyQuestsForDate(dateKey);
  const nextProgress = { ...base.progressByQuestId };
  const nextClaimed = new Set(base.claimedQuestIds);
  const newlyCompleted: DailyQuestDef[] = [];
  let bonusLumensEarned = loginSync.streakBonusLumens;

  for (const quest of todayQuests) {
    let delta = 0;
    if (quest.kind === 'collect_lumens' && event.type === 'lumen_collected') {
      delta = 1;
    } else if (
      quest.kind === 'collect_coins' &&
      event.type === 'coin_collected'
    ) {
      delta = 1;
    } else if (
      quest.kind === 'collect_prisms' &&
      event.type === 'prism_collected'
    ) {
      delta = 1;
    } else if (
      quest.kind === 'clear_levels' &&
      event.type === 'chapter_cleared'
    ) {
      delta = 1;
    } else if (
      quest.kind === 'perfect_clear' &&
      event.type === 'chapter_cleared' &&
      event.deaths === 0
    ) {
      delta = 1;
    } else if (
      quest.kind === 'swift_clear' &&
      event.type === 'chapter_cleared' &&
      event.timeSeconds <= 45
    ) {
      delta = 1;
    } else if (
      quest.kind === 'double_jumps' &&
      event.type === 'double_jump'
    ) {
      delta = 1;
    } else if (
      quest.kind === 'checkpoints' &&
      event.type === 'checkpoint_activated'
    ) {
      delta = 1;
    } else if (
      quest.kind === 'power_ups' &&
      event.type === 'power_up_collected'
    ) {
      delta = 1;
    }

    if (delta > 0) {
      const prevVal = nextProgress[quest.id] ?? 0;
      const clampedVal = Math.min(quest.target, prevVal + delta);
      nextProgress[quest.id] = clampedVal;

      if (clampedVal >= quest.target && !nextClaimed.has(quest.id)) {
        nextClaimed.add(quest.id);
        newlyCompleted.push(quest);
        bonusLumensEarned += quest.rewardLumens;
      }
    }
  }

  const claimedArr = Array.from(nextClaimed);
  const nextHistory = { ...(base.historyByDate ?? {}) };
  if (claimedArr.length > 0) {
    nextHistory[dateKey] = claimedArr;
  }

  return {
    nextState: {
      ...base,
      dateKey,
      progressByQuestId: nextProgress,
      claimedQuestIds: claimedArr,
      historyByDate: nextHistory,
    },
    newlyCompleted,
    bonusLumensEarned,
    streakBonusLumens: loginSync.streakBonusLumens,
    rewardedStreakMilestone: loginSync.rewardedStreakMilestone,
  };
}

export interface DailyQuestHistoryDay {
  dateKey: string;
  weekdayShort: string;
  monthDayLabel: string;
  dayNumber: string;
  isToday: boolean;
  quests: Array<{
    quest: DailyQuestDef;
    completed: boolean;
  }>;
  completedCount: number;
  totalCount: number;
  lumensEarned: number;
}

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function getPastDaysQuestHistory(
  state: DailyQuestState,
  days = 7,
  referenceDateKey: string = state.dateKey,
): DailyQuestHistoryDay[] {
  const result: DailyQuestHistoryDay[] = [];
  const historyMap = state.historyByDate ?? {};

  for (let offset = -(days - 1); offset <= 0; offset++) {
    const dk = shiftDateKey(referenceDateKey, offset);
    const dt = parseDateKey(dk);
    const questsForDay = getDailyQuestsForDate(dk);
    const completedIds = new Set<string>(historyMap[dk] ?? []);
    if (dk === state.dateKey) {
      for (const id of state.claimedQuestIds ?? []) {
        completedIds.add(id);
      }
    }

    const entries = questsForDay.map((quest) => ({
      quest,
      completed: completedIds.has(quest.id),
    }));
    const completedCount = entries.filter((e) => e.completed).length;
    const lumensEarned = entries.reduce(
      (sum, e) => (e.completed ? sum + e.quest.rewardLumens : sum),
      0,
    );

    result.push({
      dateKey: dk,
      weekdayShort: WEEKDAY_SHORT[dt.getDay()],
      monthDayLabel: `${MONTH_SHORT[dt.getMonth()]} ${dt.getDate()}`,
      dayNumber: String(dt.getDate()),
      isToday: offset === 0,
      quests: entries,
      completedCount,
      totalCount: entries.length,
      lumensEarned,
    });
  }

  return result;
}

export interface DailyQuestActivityPoint {
  dateKey: string;
  weekdayShort: string;
  monthDayLabel: string;
  isToday: boolean;
  loggedIn: boolean;
  completedCount: number;
  totalCount: number;
}

export function getPastDaysActivitySummary(
  state: DailyQuestState,
  days = 30,
  referenceDateKey: string = state.dateKey,
): DailyQuestActivityPoint[] {
  const historyMap = state.historyByDate ?? {};
  const loginSet = new Set<string>(state.loginDates ?? []);
  if (state.lastLoginDateKey) {
    loginSet.add(state.lastLoginDateKey);
  }
  loginSet.add(state.dateKey);

  const result: DailyQuestActivityPoint[] = [];
  for (let offset = -(days - 1); offset <= 0; offset++) {
    const dk = shiftDateKey(referenceDateKey, offset);
    const dt = parseDateKey(dk);
    const questsForDay = getDailyQuestsForDate(dk);
    const completedIds = new Set<string>(historyMap[dk] ?? []);
    if (dk === state.dateKey) {
      for (const id of state.claimedQuestIds ?? []) {
        completedIds.add(id);
      }
    }

    const completedCount = questsForDay.filter((q) =>
      completedIds.has(q.id),
    ).length;
    const loggedIn = loginSet.has(dk) || completedCount > 0;

    result.push({
      dateKey: dk,
      weekdayShort: WEEKDAY_SHORT[dt.getDay()],
      monthDayLabel: `${MONTH_SHORT[dt.getMonth()]} ${dt.getDate()}`,
      isToday: offset === 0,
      loggedIn,
      completedCount,
      totalCount: questsForDay.length,
    });
  }
  return result;
}

export interface DailyResetCountdown {
  remainingMs: number;
  totalDayMs: number;
  hours: number;
  minutes: number;
  seconds: number;
  formattedClock: string;
  formattedCompact: string;
  remainingFraction: number;
  elapsedFraction: number;
  isUrgent: boolean;
  isImminent: boolean;
}

export function getDailyResetCountdown(
  now: Date = new Date(),
): DailyResetCountdown {
  const startOfDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0,
  );
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0,
  );
  const totalDayMs = Math.max(1, nextMidnight.getTime() - startOfDay.getTime());
  const remainingMs = Math.max(0, nextMidnight.getTime() - now.getTime());
  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  const remainingFraction = Math.min(1, Math.max(0, remainingMs / totalDayMs));
  const elapsedFraction = 1 - remainingFraction;

  return {
    remainingMs,
    totalDayMs,
    hours,
    minutes,
    seconds,
    formattedClock: `${hh}:${mm}:${ss}`,
    formattedCompact: `${hours}h ${mm}m`,
    remainingFraction,
    elapsedFraction,
    isUrgent: remainingMs > 0 && remainingMs < 60 * 60 * 1000,
    isImminent: remainingMs > 0 && remainingMs < 5 * 60 * 1000,
  };
}

export function getTimeUntilDailyReset(now: Date = new Date()): string {
  return getDailyResetCountdown(now).formattedCompact;
}
