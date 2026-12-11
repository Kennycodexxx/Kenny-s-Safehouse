import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { resolveAmbientTrack, soundEngine } from './audio/soundEngine';
import { AchievementBadgeIcon } from './components/AchievementBadge';
import { BossRushModal, type BossRushSummary } from './components/BossRushModal';
import { ChapterOverlay, type AtlasTab } from './components/ChapterOverlay';
import { ControlsManagerModal } from './components/ControlsManagerModal';
import { DailyQuestsModal } from './components/DailyQuestsModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { LevelEditorModal } from './components/LevelEditorModal';
import {
  getPhotoViewportFilterCss,
  PhotoFilterDefs,
} from './components/PhotoFilterDefs';
import { PhotoModeOverlay } from './components/PhotoModeOverlay';
import { ShopModal } from './components/ShopModal';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import {
  getActiveControlProfile,
  loadControlsStore,
  saveControlsStore,
  type ControlsStoreState,
} from './game/controlsConfig';
import {
  BOSS_RUSH_CHAPTER_INDICES,
  formatSplitMs,
  type BossRushModifier,
} from './game/bossRush';
import {
  Canvas2DGame,
  type PendingPowerUpTrigger,
} from './game/Canvas2DGame';
import { submitDailyTrialRun, submitGlobalRun } from './game/communityClient';
import {
  customDraftToChapterDef,
  type CustomLevelDraft,
} from './game/customLevels';
import { getDailyTrialDefinition } from './game/dailyTrial';
import { DimensionalTransition } from './game/DimensionalTransition';
import { useTranslation } from './game/i18n';
import { IntroCutscene } from './game/IntroCutscene';
import { MonarchFinaleCutscene } from './game/MonarchFinaleCutscene';
import {
  evaluateUnlockedAchievements,
  getAchievementById,
  type AchievementEvalContext,
  type AchievementId,
} from './game/achievements';
import {
  applyDailyQuestEvent,
  getDailyQuestsForDate,
  getTodayDateKey,
  LOGIN_STREAK_BONUS_LUMENS,
  normalizeDailyQuestState,
  syncDailyLoginAndRollover,
  type DailyQuestDef,
  type DailyQuestEvent,
} from './game/dailyQuests';
import {
  hasExternalStorageTamper,
  initEconomySession,
  persistSealedProgress,
  PROGRESS_STORAGE_KEY,
  serverBuyPowerUp,
  serverBuySkin,
  serverCollectItem,
  serverCompleteStage,
  serverConsumePowerUp,
  serverEquipSkin,
  serverQuestEvent,
  serverRandomizeSkins,
  serverSyncMeta,
} from './game/economyClient';
import {
  countVerifiedLumens,
  isAct3TrulyCompleted,
  lookupCanonicalCollectible,
  sanitizeAndAuditProgress,
} from './game/economySecurity';
import {
  clearChapterRecords,
  formatRunTime,
  loadLeaderboard,
  recordChapterCompletion,
} from './game/leaderboard';
import { CHAPTERS, formatStageShortLabel } from './game/levels';
import {
  addPowerUpCharge,
  consumePowerUpCharge,
  EMPTY_ACTIVE_POWERUPS,
  getPowerUpInventoryCount,
  getShopPowerUpById,
} from './game/powerUps';
import {
  deleteReplays,
  listStoredReplayIds,
  loadReplay,
  saveReplay,
  type ChapterReplayData,
  type ChapterReplayDraft,
} from './game/replay';
import {
  captureViewportPhoto,
  DEFAULT_PHOTO_SETTINGS,
  type CapturedPhoto,
  type PhotoSettings,
} from './game/photoMode';
import {
  getShopSkinById,
  isSkinUnlockedForSale,
  pickRandomOwnedSkins,
  resolveThemeWithSkins,
  type SkinCategory,
} from './game/skins';
import { Sanctuary3D } from './game/Sanctuary3D';
import {
  MAX_STAGE_INDEX,
  SANCTUARY_STAGE_INDEX,
  type ActivePowerUpState,
  type ChapterDef,
  type ChapterLeaderboardEntry,
  type ChapterLeaderboardMap,
  type CollectibleKind,
  type GameDifficulty,
  type GameScreen,
  type JourneyProgress,
  type LevelProgressState,
  type PowerUpKind,
} from './game/types';

const MUTE_STORAGE_KEY = 'dot_beyond_plane_muted_v1';

const DEFAULT_PROGRESS: JourneyProgress = {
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
  sanctuaryShards: [],
  dailyTrialBests: {},
};

function mergeExpansionFields(
  prev: JourneyProgress,
  next: JourneyProgress,
): JourneyProgress {
  const shardSet = new Set([
    ...(prev.sanctuaryShards ?? []),
    ...(next.sanctuaryShards ?? []),
  ]);
  const prevBest = prev.bossRushBestMs;
  const nextBest = next.bossRushBestMs;
  const bossRushBestMs =
    typeof prevBest === 'number' && typeof nextBest === 'number'
      ? Math.min(prevBest, nextBest)
      : (prevBest ?? nextBest);
  const dailyTrialBests = {
    ...(next.dailyTrialBests ?? {}),
    ...(prev.dailyTrialBests ?? {}),
  };
  if (prev.dailyTrialBests && next.dailyTrialBests) {
    for (const [dk, entry] of Object.entries(next.dailyTrialBests)) {
      const existing = dailyTrialBests[dk];
      if (!existing || entry.timeMs < existing.timeMs) {
        dailyTrialBests[dk] = entry;
      }
    }
  }
  return {
    ...next,
    achievements: {
      ...(prev.achievements ?? {}),
      ...(next.achievements ?? {}),
    },
    ...(typeof bossRushBestMs === 'number' ? { bossRushBestMs } : {}),
    ...(shardSet.size > 0 ? { sanctuaryShards: Array.from(shardSet) } : {}),
    ...(Object.keys(dailyTrialBests).length > 0 ? { dailyTrialBests } : {}),
  };
}

function applyQuestEventToProgress(
  prev: JourneyProgress,
  event: DailyQuestEvent,
): JourneyProgress {
  const today = getTodayDateKey();
  const res = applyDailyQuestEvent(prev.dailyQuests, event, today);
  return {
    ...prev,
    dailyQuests: res.nextState,
    lumenBalance: (prev.lumenBalance ?? 0) + res.bonusLumensEarned,
  };
}

interface LoadedProgressResult {
  progress: JourneyProgress;
  initialStreakMilestone: number | null;
  initialTamperDetected: boolean;
}

function loadProgress(): LoadedProgressResult {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      return {
        progress: DEFAULT_PROGRESS,
        initialStreakMilestone: null,
        initialTamperDetected: false,
      };
    }
    const parsed = JSON.parse(raw) as unknown;
    const audited = sanitizeAndAuditProgress(parsed, getTodayDateKey(), {
      applyStreakBonus: true,
    });
    const base: JourneyProgress = { ...audited.progress };
    if (base.randomizeSkinsOnStart && (base.ownedSkins?.length ?? 0) > 0) {
      const picked = pickRandomOwnedSkins(
        base.ownedSkins ?? [],
        base.equippedDotSkin,
        base.equippedBgSkin,
      );
      base.equippedDotSkin = picked.dotSkinId;
      base.equippedBgSkin = picked.bgSkinId;
    }
    // Backfill any milestone badges already earned in valid saves
    const retro = evaluateUnlockedAchievements(base);
    if (retro.length > 0) {
      const now = Date.now();
      const nextMap = { ...(base.achievements ?? {}) };
      for (const id of retro) {
        nextMap[id] = now;
      }
      base.achievements = nextMap;
    }
    return {
      progress: base,
      initialStreakMilestone: audited.rewardedStreakMilestone,
      initialTamperDetected: audited.tamperDetected,
    };
  } catch {
    return {
      progress: DEFAULT_PROGRESS,
      initialStreakMilestone: null,
      initialTamperDetected: false,
    };
  }
}

export default function App() {
  const { t } = useTranslation();
  const [initialLoad] = useState<LoadedProgressResult>(() => loadProgress());
  const [progress, setProgress] = useState<JourneyProgress>(
    () => initialLoad.progress,
  );
  const [leaderboard, setLeaderboard] = useState<ChapterLeaderboardMap>(() =>
    loadLeaderboard(),
  );
  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const [chapterIndex, setChapterIndex] = useState<number>(0);
  const [paused, setPaused] = useState(false);
  const [photoMode, setPhotoMode] = useState(false);
  const [photoSettings, setPhotoSettings] = useState<PhotoSettings>(
    DEFAULT_PHOTO_SETTINGS,
  );
  const [capturedPhotos, setCapturedPhotos] = useState<CapturedPhoto[]>([]);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [photoResetNonce, setPhotoResetNonce] = useState(0);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const capturePrepRef = useRef<(() => void) | null>(null);
  const shutterTimerRef = useRef<number | null>(null);
  const handleRegisterCapturePrep = useCallback((fn: (() => void) | null) => {
    capturePrepRef.current = fn;
  }, []);
  const handlePhotoZoomChange = useCallback((nextZoom: number) => {
    const clamped = Math.max(1, Math.min(2, Number(nextZoom.toFixed(2))));
    setPhotoSettings((prev) =>
      Math.abs(prev.zoom - clamped) < 0.005 ? prev : { ...prev, zoom: clamped },
    );
  }, []);
  const [showChapters, setShowChapters] = useState(false);
  const [chaptersInitialTab, setChaptersInitialTab] = useState<
    AtlasTab | undefined
  >(undefined);
  const [showShop, setShowShop] = useState(false);
  const [showQuests, setShowQuests] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [controlsStore, setControlsStore] = useState<ControlsStoreState>(() =>
    loadControlsStore(),
  );
  const activeControlProfile = useMemo(
    () => getActiveControlProfile(controlsStore),
    [controlsStore],
  );
  const handleChangeControlsStore = useCallback(
    (next: ControlsStoreState) => {
      setControlsStore(next);
      saveControlsStore(next);
    },
    [],
  );
  const [questToastQueue, setQuestToastQueue] = useState<DailyQuestDef[]>([]);
  const [tamperAlert, setTamperAlert] = useState<boolean>(
    () => initialLoad.initialTamperDetected,
  );
  const [streakToast, setStreakToast] = useState<{
    streakDays: number;
    bonusLumens: number;
  } | null>(() =>
    initialLoad.initialStreakMilestone !== null
      ? {
          streakDays: initialLoad.initialStreakMilestone,
          bonusLumens: LOGIN_STREAK_BONUS_LUMENS,
        }
      : null,
  );
  const [previewSkins, setPreviewSkins] = useState<{
    dot: string | null;
    background: string | null;
  }>({ dot: null, background: null });
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboardInitialIdx, setLeaderboardInitialIdx] = useState(0);
  const [lastRecordedEntryId, setLastRecordedEntryId] = useState<string | null>(
    null,
  );
  const [availableReplayIds, setAvailableReplayIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [activeReplay, setActiveReplay] = useState<{
    data: ChapterReplayData;
    rank: number | null;
  } | null>(null);
  const returnLeaderboardChapterRef = useRef<number | null>(null);
  const [recordBanner, setRecordBanner] = useState<{
    chapterLabel: string;
    timeSeconds: number;
    rank: number | null;
    isNewBest: boolean;
    chapterIndex: number;
    entryId: string;
  } | null>(null);
  const [showComplete, setShowComplete] = useState(false);
  const [completeVariant, setCompleteVariant] = useState<
    | 'creator'
    | 'monarch'
    | 'ascension'
    | 'sovereign_crown'
    | 'unwritten_margin'
    | 'fifth_axis'
    | 'folded_canvas'
  >('creator');
  const [showWorkshop, setShowWorkshop] = useState(false);
  const [showBossRush, setShowBossRush] = useState(false);
  const [bossRushInitialTab, setBossRushInitialTab] = useState<'boss_rush' | 'daily'>('boss_rush');
  const [lastBossRushSummary, setLastBossRushSummary] = useState<BossRushSummary | null>(null);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [playMode, setPlayMode] = useState<
    'campaign' | 'custom_test' | 'workshop' | 'daily_trial' | 'boss_rush'
  >('campaign');
  const [activeCustomChapter, setActiveCustomChapter] = useState<ChapterDef | null>(null);
  const [activeCustomMeta, setActiveCustomMeta] = useState<{
    source: 'custom_test' | 'workshop' | 'daily_trial';
    dateKey?: string;
    stageKey?: string;
    draftId?: string;
  } | null>(null);
  const [bossRushState, setBossRushState] = useState<{
    stagePos: number;
    modifier: BossRushModifier;
    startTotalMs: number;
    chapterStartMs: number;
    splitsMs: number[];
  } | null>(null);
  const [ghostReplay, setGhostReplay] = useState<ChapterReplayData | null>(null);
  const [showGhost, setShowGhost] = useState(true);
  const [specialBanner, setSpecialBanner] = useState<{
    title: string;
    subtitle: string;
  } | null>(null);
  const [achievementQueue, setAchievementQueue] = useState<AchievementId[]>([]);
  const [recentCompleteAchievements, setRecentCompleteAchievements] = useState<
    AchievementId[]
  >([]);
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [hintActive, setHintActive] = useState(false);
  const [chapterResetNonce, setChapterResetNonce] = useState(0);
  const [powerUps, setPowerUps] = useState<ActivePowerUpState>(() => ({
    ...EMPTY_ACTIVE_POWERUPS,
  }));
  const [pendingPowerUpTrigger, setPendingPowerUpTrigger] =
    useState<PendingPowerUpTrigger | null>(null);
  const powerUpTriggerNonceRef = useRef(0);
  const [levelProgress, setLevelProgress] = useState<LevelProgressState>({
    travelRatio: 0,
    completedObjectives: 0,
    totalObjectives: 0,
    markers: [],
  });

  const progressRef = useRef(progress);
  progressRef.current = progress;
  const pendingServerOpsRef = useRef(0);
  const unsyncedElapsedRef = useRef(0);
  const chapter5RecordedRef = useRef(false);
  const outroReturnTargetRef = useRef<'complete' | 'title' | 'resume'>('complete');
  const prevClaimedQuestsRef = useRef<{
    dateKey: string;
    claimed: Set<string>;
  }>({
    dateKey: progress.dailyQuests?.dateKey ?? getTodayDateKey(),
    claimed: new Set(progress.dailyQuests?.claimedQuestIds ?? []),
  });
  const prevStreakRewardRef = useRef<{
    dateKey?: string;
    milestone: number;
  }>({
    dateKey: progress.dailyQuests?.lastStreakRewardDateKey,
    milestone: progress.dailyQuests?.lastRewardedStreak ?? 0,
  });

  const enqueueAchievements = useCallback((ids: AchievementId[]) => {
    if (ids.length === 0) return;
    soundEngine.playAchievementUnlock();
    setAchievementQueue((prev) => {
      const seen = new Set(prev);
      const additions = ids.filter((id) => !seen.has(id));
      return additions.length > 0 ? [...prev, ...additions] : prev;
    });
  }, []);

  const commitEvaluatedAchievements = useCallback(
    (
      nextProgress: JourneyProgress,
      ctx: AchievementEvalContext = {},
    ): { updated: JourneyProgress; unlocked: AchievementId[] } => {
      const unlocked = evaluateUnlockedAchievements(nextProgress, ctx);
      if (unlocked.length === 0) {
        return { updated: nextProgress, unlocked: [] };
      }
      const now = Date.now();
      const nextMap = { ...(nextProgress.achievements ?? {}) };
      for (const id of unlocked) {
        nextMap[id] = now;
      }
      return {
        updated: { ...nextProgress, achievements: nextMap },
        unlocked,
      };
    },
    [],
  );

  const syncWithServer = useCallback(
    (run: () => Promise<JourneyProgress | null>) => {
      pendingServerOpsRef.current += 1;
      run()
        .then((serverProgress) => {
          if (!serverProgress) return;
          if (pendingServerOpsRef.current <= 1) {
            setProgress((prev) => mergeExpansionFields(prev, serverProgress));
          }
        })
        .finally(() => {
          pendingServerOpsRef.current = Math.max(
            0,
            pendingServerOpsRef.current - 1,
          );
        });
    },
    [],
  );

  const flushElapsedTime = useCallback(() => {
    const delta = unsyncedElapsedRef.current;
    if (delta <= 0.05) return;
    unsyncedElapsedRef.current = 0;
    syncWithServer(() =>
      serverSyncMeta({ elapsedDelta: delta }, () => progressRef.current),
    );
  }, [syncWithServer]);

  // Establish authoritative server economy session on boot
  useEffect(() => {
    let cancelled = false;
    pendingServerOpsRef.current += 1;
    initEconomySession(progressRef.current)
      .then((res) => {
        if (cancelled || !res) return;
        if (res.tamperDetected) {
          setTamperAlert(true);
        }
        if (
          res.rewardedStreakMilestone !== null &&
          res.streakBonusLumens > 0
        ) {
          setStreakToast((prev) =>
            prev ?? {
              streakDays: res.rewardedStreakMilestone!,
              bonusLumens: res.streakBonusLumens,
            },
          );
        }
        if (pendingServerOpsRef.current <= 1) {
          setProgress((prev) => mergeExpansionFields(prev, res.progress));
        }
      })
      .finally(() => {
        pendingServerOpsRef.current = Math.max(
          0,
          pendingServerOpsRef.current - 1,
        );
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Guard against manual localStorage edits while the game is open
  useEffect(() => {
    const inspectExternalModification = () => {
      if (!hasExternalStorageTamper()) return;
      try {
        const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
        const candidate = raw ? (JSON.parse(raw) as unknown) : {};
        pendingServerOpsRef.current += 1;
        initEconomySession(candidate as JourneyProgress)
          .then((res) => {
            if (!res) return;
            if (res.tamperDetected) {
              setTamperAlert(true);
            }
            if (pendingServerOpsRef.current <= 1) {
              setProgress((prev) => mergeExpansionFields(prev, res.progress));
            }
          })
          .finally(() => {
            pendingServerOpsRef.current = Math.max(
              0,
              pendingServerOpsRef.current - 1,
            );
          });
      } catch {
        setTamperAlert(true);
        persistSealedProgress(progressRef.current);
      }
    };
    window.addEventListener('storage', inspectExternalModification);
    window.addEventListener('focus', inspectExternalModification);
    return () => {
      window.removeEventListener('storage', inspectExternalModification);
      window.removeEventListener('focus', inspectExternalModification);
    };
  }, []);

  useEffect(() => {
    persistSealedProgress(progress);
  }, [progress]);

  useEffect(() => {
    let cancelled = false;
    listStoredReplayIds().then((ids) => {
      if (!cancelled) {
        setAvailableReplayIds(ids);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Evaluate reactive milestones whenever deaths, Lumens, or Ink-Blobs defeated change
  useEffect(() => {
    const unlocked = evaluateUnlockedAchievements(progress);
    if (unlocked.length === 0) return;
    const now = Date.now();
    setProgress((prev) => {
      const nextMap = { ...(prev.achievements ?? {}) };
      let changed = false;
      for (const id of unlocked) {
        if (!nextMap[id]) {
          nextMap[id] = now;
          changed = true;
        }
      }
      return changed ? { ...prev, achievements: nextMap } : prev;
    });
    enqueueAchievements(unlocked);
  }, [progress, enqueueAchievements]);

  useEffect(() => {
    if (achievementQueue.length === 0) return;
    const t = window.setTimeout(() => {
      setAchievementQueue((prev) => prev.slice(1));
    }, 4200);
    return () => window.clearTimeout(t);
  }, [achievementQueue]);

  useEffect(() => {
    if (!recordBanner) return;
    const t = window.setTimeout(() => setRecordBanner(null), 4600);
    return () => window.clearTimeout(t);
  }, [recordBanner]);

  // Detect newly completed Daily Quests for toast & audio cue
  useEffect(() => {
    const dq = progress.dailyQuests;
    if (!dq) return;
    const prev = prevClaimedQuestsRef.current;
    if (prev.dateKey !== dq.dateKey) {
      prevClaimedQuestsRef.current = {
        dateKey: dq.dateKey,
        claimed: new Set(dq.claimedQuestIds),
      };
      return;
    }
    const newlyIds = dq.claimedQuestIds.filter((id) => !prev.claimed.has(id));
    if (newlyIds.length === 0) return;
    for (const id of newlyIds) {
      prev.claimed.add(id);
    }
    const todayQuests = getDailyQuestsForDate(dq.dateKey);
    const defs = newlyIds
      .map((id) => todayQuests.find((q) => q.id === id))
      .filter((q): q is DailyQuestDef => Boolean(q));
    if (defs.length > 0) {
      soundEngine.playQuestComplete();
      setQuestToastQueue((q) => {
        const seen = new Set(q.map((item) => item.id));
        const additions = defs.filter((item) => !seen.has(item.id));
        return additions.length > 0 ? [...q, ...additions] : q;
      });
    }
  }, [progress.dailyQuests]);

  useEffect(() => {
    if (questToastQueue.length === 0) return;
    const t = window.setTimeout(() => {
      setQuestToastQueue((prev) => prev.slice(1));
    }, 4500);
    return () => window.clearTimeout(t);
  }, [questToastQueue]);

  useEffect(() => {
    if (!streakToast) return;
    const t = window.setTimeout(() => setStreakToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [streakToast]);

  // Detect live 5-day login streak milestone rewards (e.g. midnight rollover)
  useEffect(() => {
    const dq = progress.dailyQuests;
    if (!dq) return;
    const rewardDate = dq.lastStreakRewardDateKey;
    const milestone = dq.lastRewardedStreak ?? 0;
    const prev = prevStreakRewardRef.current;
    if (
      rewardDate &&
      milestone >= 5 &&
      (rewardDate !== prev.dateKey || milestone > prev.milestone)
    ) {
      prevStreakRewardRef.current = { dateKey: rewardDate, milestone };
      soundEngine.playQuestComplete();
      setStreakToast({
        streakDays: milestone,
        bonusLumens: LOGIN_STREAK_BONUS_LUMENS,
      });
    }
  }, [progress.dailyQuests]);

  // Automatically rotate daily quests & login streak if local calendar day changes while open
  useEffect(() => {
    const id = window.setInterval(() => {
      const today = getTodayDateKey();
      const cur = progressRef.current;
      if (
        cur.dailyQuests?.dateKey === today &&
        cur.dailyQuests?.lastLoginDateKey === today
      ) {
        return;
      }
      setProgress((prev) => {
        if (
          prev.dailyQuests?.dateKey === today &&
          prev.dailyQuests?.lastLoginDateKey === today
        ) {
          return prev;
        }
        const sync = syncDailyLoginAndRollover(prev.dailyQuests, today);
        return {
          ...prev,
          dailyQuests: sync.nextState,
          lumenBalance: (prev.lumenBalance ?? 0) + sync.streakBonusLumens,
        };
      });
      syncWithServer(() =>
        serverQuestEvent('daily_rollover', () => progressRef.current),
      );
    }, 30000);
    return () => window.clearInterval(id);
  }, [syncWithServer]);

  // Track Chapter V (3D Sanctuary) completion time
  useEffect(() => {
    if (
      screen !== 'PLAYING_3D' ||
      paused ||
      photoMode ||
      showChapters ||
      showLeaderboard ||
      showShop ||
      showQuests ||
      showControls ||
      showWorkshop ||
      showBossRush ||
      showGalleryModal ||
      showComplete ||
      chapter5RecordedRef.current
    ) {
      return;
    }
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      unsyncedElapsedRef.current += dt;
      setProgress((prev) => ({
        ...prev,
        elapsedSeconds: prev.elapsedSeconds + dt,
        chapterElapsedSeconds: prev.chapterElapsedSeconds + dt,
      }));
      if (unsyncedElapsedRef.current >= 5) {
        flushElapsedTime();
      }
    }, 100);
    return () => {
      window.clearInterval(id);
      flushElapsedTime();
    };
  }, [
    screen,
    paused,
    photoMode,
    showChapters,
    showLeaderboard,
    showShop,
    showQuests,
    showControls,
    showWorkshop,
    showBossRush,
    showGalleryModal,
    showComplete,
    flushElapsedTime,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (activeReplay) {
          return;
        }
        if (photoMode) {
          setPhotoMode(false);
          return;
        }
        if (showGalleryModal) {
          setShowGalleryModal(false);
          return;
        }
        if (showWorkshop) {
          setShowWorkshop(false);
          return;
        }
        if (showBossRush) {
          setShowBossRush(false);
          return;
        }
        if (showQuests) {
          setShowQuests(false);
          if (screen === 'PLAYING_2D') setPaused(false);
          return;
        }
        if (showShop) {
          setPreviewSkins({ dot: null, background: null });
          setShowShop(false);
          if (screen === 'PLAYING_2D') setPaused(false);
          return;
        }
        if (screen === 'PLAYING_2D' || screen === 'PLAYING_3D') {
          if (showLeaderboard) {
            setShowLeaderboard(false);
            setPaused(false);
            return;
          }
          setPaused((p) => !p);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeReplay,
    photoMode,
    screen,
    showBossRush,
    showGalleryModal,
    showLeaderboard,
    showQuests,
    showShop,
    showWorkshop,
  ]);

  const lumensCount = useMemo(() => {
    return countVerifiedLumens(progress.collectedIds);
  }, [progress.collectedIds]);

  useEffect(() => {
    soundEngine.setMuted(muted);
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? '1' : '0');
    } catch {
      // ignore storage failure
    }
  }, [muted]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  const hintAvailable = screen === 'PLAYING_2D' && progress.chapterDeaths >= 3;

  useEffect(() => {
    if (!hintAvailable && hintActive) {
      setHintActive(false);
    }
  }, [hintAvailable, hintActive]);

  const handleToggleHint = useCallback(() => {
    if (!hintAvailable) return;
    setHintActive((prev) => {
      const next = !prev;
      soundEngine.unlock();
      soundEngine.playHintToggle(next);
      return next;
    });
  }, [hintAvailable]);

  const handleSelectDifficulty = useCallback(
    (difficulty: GameDifficulty) => {
      setProgress((prev) => ({
        ...prev,
        difficulty,
      }));
      syncWithServer(() =>
        serverSyncMeta({ difficulty }, () => progressRef.current),
      );
    },
    [syncWithServer],
  );

  const handleStartNew = useCallback(() => {
    soundEngine.unlock();
    chapter5RecordedRef.current = false;
    unsyncedElapsedRef.current = 0;
    setProgress((prev) => {
      const owned = prev.ownedSkins ?? [];
      const randomizeOnStart = Boolean(prev.randomizeSkinsOnStart);
      const picked =
        randomizeOnStart && owned.length > 0
          ? pickRandomOwnedSkins(owned, prev.equippedDotSkin, prev.equippedBgSkin)
          : null;
      return {
        ...DEFAULT_PROGRESS,
        difficulty: prev.difficulty ?? 'normal',
        achievements: prev.achievements ?? {},
        lumenBalance: prev.lumenBalance ?? 0,
        ownedSkins: owned,
        equippedDotSkin: picked ? picked.dotSkinId : (prev.equippedDotSkin ?? null),
        equippedBgSkin: picked ? picked.bgSkinId : (prev.equippedBgSkin ?? null),
        randomizeSkinsOnStart: randomizeOnStart,
        powerUpInventory: prev.powerUpInventory ?? {},
        equippedStartingPowerUp: prev.equippedStartingPowerUp ?? null,
        dailyQuests: normalizeDailyQuestState(
          prev.dailyQuests,
          getTodayDateKey(),
        ),
      };
    });
    syncWithServer(() =>
      serverSyncMeta({ resetJourney: true }, () => progressRef.current),
    );
    setRecentCompleteAchievements([]);
    setPlayMode('campaign');
    setActiveCustomChapter(null);
    setActiveCustomMeta(null);
    setBossRushState(null);
    setGhostReplay(null);
    setSpecialBanner(null);
    setChapterIndex(0);
    setPhotoMode(false);
    setPaused(false);
    setShowComplete(false);
    setShowShop(false);
    setShowQuests(false);
    setShowLeaderboard(false);
    setRecordBanner(null);
    setScreen('INTRO');
  }, [syncWithServer]);

  const handleFinishIntro = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      introSeen: true,
    }));
    syncWithServer(() =>
      serverSyncMeta({ introSeen: true }, () => progressRef.current),
    );
    setPlayMode('campaign');
    setActiveCustomChapter(null);
    setActiveCustomMeta(null);
    setBossRushState(null);
    setChapterIndex(0);
    setPaused(false);
    setChapterResetNonce((n) => n + 1);
    setScreen('PLAYING_2D');
  }, [syncWithServer]);

  const handleWatchIntro = useCallback(() => {
    soundEngine.unlock();
    setShowChapters(false);
    setShowLeaderboard(false);
    setShowComplete(false);
    setPaused(false);
    setScreen('INTRO');
  }, []);

  const handleWatchMonarchFinale = useCallback(() => {
    soundEngine.unlock();
    if (showComplete) {
      outroReturnTargetRef.current = 'complete';
    } else if (screen === 'TITLE') {
      outroReturnTargetRef.current = 'title';
    } else {
      outroReturnTargetRef.current = 'resume';
    }
    setShowChapters(false);
    setShowLeaderboard(false);
    setShowComplete(false);
    setPaused(false);
    setScreen('OUTRO_4D');
  }, [screen, showComplete]);

  const handleFinishOutro4D = useCallback(() => {
    if (outroReturnTargetRef.current === 'title') {
      setScreen('TITLE');
      setShowChapters(true);
      return;
    }
    if (outroReturnTargetRef.current === 'resume') {
      setScreen(
        chapterIndex === SANCTUARY_STAGE_INDEX ? 'PLAYING_3D' : 'PLAYING_2D',
      );
      return;
    }
    setChapterIndex(47);
    setScreen('PLAYING_2D');
    setCompleteVariant('ascension');
    setShowComplete(true);
  }, [chapterIndex]);

  const handleContinue = useCallback(() => {
    soundEngine.unlock();
    const target = progress.highestUnlockedChapter;
    chapter5RecordedRef.current = false;
    setPlayMode('campaign');
    setActiveCustomChapter(null);
    setActiveCustomMeta(null);
    setBossRushState(null);
    setSpecialBanner(null);
    const shouldRandomize =
      Boolean(progressRef.current.randomizeSkinsOnStart) &&
      (progressRef.current.ownedSkins?.length ?? 0) > 0;
    setProgress((prev) => {
      const owned = prev.ownedSkins ?? [];
      if (!prev.randomizeSkinsOnStart || owned.length === 0) return prev;
      const picked = pickRandomOwnedSkins(
        owned,
        prev.equippedDotSkin,
        prev.equippedBgSkin,
      );
      return {
        ...prev,
        equippedDotSkin: picked.dotSkinId,
        equippedBgSkin: picked.bgSkinId,
      };
    });
    if (shouldRandomize) {
      syncWithServer(() => serverRandomizeSkins(() => progressRef.current));
    }
    setChapterIndex(target);
    setPaused(false);
    setShowComplete(false);
    setShowLeaderboard(false);
    if (target === SANCTUARY_STAGE_INDEX) {
      setScreen('PLAYING_3D');
    } else {
      setScreen('PLAYING_2D');
    }
  }, [progress.highestUnlockedChapter, syncWithServer]);

  const handleSelectChapter = useCallback(
    (idx: number, opts?: { preserveGhost?: boolean }) => {
      soundEngine.unlock();
      flushElapsedTime();
      chapter5RecordedRef.current = false;
      setPlayMode('campaign');
      setActiveCustomChapter(null);
      setActiveCustomMeta(null);
      setBossRushState(null);
      setSpecialBanner(null);
      if (!opts?.preserveGhost) {
        setGhostReplay(null);
        const topEntry = leaderboard[idx]?.[0];
        if (topEntry && availableReplayIds.has(topEntry.id)) {
          void loadReplay(topEntry.id).then((rep) => {
            if (rep) {
              setGhostReplay(rep);
              setShowGhost(true);
            }
          });
        }
      }
      setShowChapters(false);
      setShowLeaderboard(false);
      setShowComplete(false);
      setPhotoMode(false);
      setPaused(false);
      setRecordBanner(null);
      const shouldRandomize =
        Boolean(progressRef.current.randomizeSkinsOnStart) &&
        (progressRef.current.ownedSkins?.length ?? 0) > 0;
      setProgress((prev) => {
        const owned = prev.ownedSkins ?? [];
        const picked =
          prev.randomizeSkinsOnStart && owned.length > 0
            ? pickRandomOwnedSkins(
                owned,
                prev.equippedDotSkin,
                prev.equippedBgSkin,
              )
            : null;
        return {
          ...prev,
          chapterElapsedSeconds: 0,
          chapterDeaths: 0,
          chapterScore: 0,
          equippedDotSkin: picked ? picked.dotSkinId : (prev.equippedDotSkin ?? null),
          equippedBgSkin: picked ? picked.bgSkinId : (prev.equippedBgSkin ?? null),
        };
      });
      if (shouldRandomize) {
        syncWithServer(() => serverRandomizeSkins(() => progressRef.current));
      }
      setChapterIndex(idx);
      if (idx === SANCTUARY_STAGE_INDEX) {
        setScreen('TRANSITION_3D');
      } else {
        setChapterResetNonce((n) => n + 1);
        setScreen('PLAYING_2D');
      }
    },
    [availableReplayIds, flushElapsedTime, leaderboard, syncWithServer],
  );

  const handleCollectItem = useCallback(
    (id: string, _kind: CollectibleKind, _points: number) => {
      if (playMode !== 'campaign') return;
      const canonical = lookupCanonicalCollectible(chapterIndex, id);
      if (!canonical) return;
      const questEvent: DailyQuestEvent =
        canonical.kind === 'lumen'
          ? { type: 'lumen_collected' }
          : canonical.kind === 'prism'
            ? { type: 'prism_collected' }
            : { type: 'coin_collected' };
      const alreadyOwned = Boolean(progressRef.current.collectedIds[canonical.id]);
      if (alreadyOwned) return;
      setProgress((prev) => {
        if (prev.collectedIds[canonical.id]) return prev;
        const lumenGain = canonical.kind === 'lumen' ? canonical.points : 0;
        const updated: JourneyProgress = {
          ...prev,
          collectedIds: { ...prev.collectedIds, [canonical.id]: true },
          score: prev.score + canonical.points,
          chapterScore: prev.chapterScore + canonical.points,
          lumenBalance: (prev.lumenBalance ?? 0) + lumenGain,
        };
        return applyQuestEventToProgress(updated, questEvent);
      });
      syncWithServer(() =>
        serverCollectItem(chapterIndex, canonical.id, () => progressRef.current),
      );
    },
    [chapterIndex, playMode, syncWithServer],
  );

  const handleDoubleJump = useCallback(() => {
    setProgress((prev) =>
      applyQuestEventToProgress(prev, { type: 'double_jump' }),
    );
    syncWithServer(() =>
      serverQuestEvent('double_jump', () => progressRef.current),
    );
  }, [syncWithServer]);

  const handlePowerUpCollect = useCallback(() => {
    setProgress((prev) =>
      applyQuestEventToProgress(prev, { type: 'power_up_collected' }),
    );
    syncWithServer(() =>
      serverQuestEvent('power_up_collected', () => progressRef.current),
    );
  }, [syncWithServer]);

  const handleOpenQuests = useCallback(() => {
    soundEngine.unlock();
    if (screen === 'PLAYING_2D' || screen === 'PLAYING_3D') {
      setPaused(true);
    }
    const today = getTodayDateKey();
    const cur = progressRef.current;
    const needsRollover =
      cur.dailyQuests?.dateKey !== today ||
      cur.dailyQuests?.lastLoginDateKey !== today;
    if (needsRollover) {
      setProgress((prev) => {
        if (
          prev.dailyQuests?.dateKey === today &&
          prev.dailyQuests?.lastLoginDateKey === today
        ) {
          return prev;
        }
        const sync = syncDailyLoginAndRollover(prev.dailyQuests, today);
        return {
          ...prev,
          dailyQuests: sync.nextState,
          lumenBalance: (prev.lumenBalance ?? 0) + sync.streakBonusLumens,
        };
      });
      syncWithServer(() =>
        serverQuestEvent('daily_rollover', () => progressRef.current),
      );
    }
    setShowChapters(false);
    setShowLeaderboard(false);
    setShowShop(false);
    setShowQuests(true);
  }, [screen, syncWithServer]);

  const handleOpenShop = useCallback(() => {
    soundEngine.unlock();
    if (screen === 'PLAYING_2D' || screen === 'PLAYING_3D') {
      setPaused(true);
    }
    setShowChapters(false);
    setShowLeaderboard(false);
    setShowQuests(false);
    setShowShop(true);
  }, [screen]);

  const handleBuySkin = useCallback(
    (skinId: string) => {
      const skin = getShopSkinById(skinId);
      if (!skin) return;
      soundEngine.unlock();
      const cur = progressRef.current;
      const act3Done = isAct3TrulyCompleted(cur.completedChapterIds);
      const owned = cur.ownedSkins ?? [];
      const balance = cur.lumenBalance ?? 0;
      if (
        !isSkinUnlockedForSale(skin, act3Done) ||
        owned.includes(skinId) ||
        balance < skin.priceLumens
      ) {
        return;
      }
      soundEngine.playShopPurchase();
      setProgress((prev) => {
        const prevAct3Done = isAct3TrulyCompleted(prev.completedChapterIds);
        if (!isSkinUnlockedForSale(skin, prevAct3Done)) {
          return prev;
        }
        const prevOwned = prev.ownedSkins ?? [];
        const prevBalance = prev.lumenBalance ?? 0;
        if (prevOwned.includes(skinId) || prevBalance < skin.priceLumens) {
          return prev;
        }
        return {
          ...prev,
          lumenBalance: prevBalance - skin.priceLumens,
          ownedSkins: [...prevOwned, skinId],
          equippedDotSkin:
            skin.category === 'dot' ? skinId : (prev.equippedDotSkin ?? null),
          equippedBgSkin:
            skin.category === 'background'
              ? skinId
              : (prev.equippedBgSkin ?? null),
        };
      });
      syncWithServer(() => serverBuySkin(skinId, () => progressRef.current));
    },
    [syncWithServer],
  );

  const handlePreviewSkinChange = useCallback(
    (previewDotSkin: string | null, previewBgSkin: string | null) => {
      setPreviewSkins({ dot: previewDotSkin, background: previewBgSkin });
    },
    [],
  );

  const handleEquipSkin = useCallback(
    (category: SkinCategory, skinId: string | null) => {
      soundEngine.unlock();
      if (
        skinId !== null &&
        !(progressRef.current.ownedSkins ?? []).includes(skinId)
      ) {
        return;
      }
      soundEngine.playShopEquip();
      setProgress((prev) => {
        if (skinId !== null && !(prev.ownedSkins ?? []).includes(skinId)) {
          return prev;
        }
        return {
          ...prev,
          equippedDotSkin:
            category === 'dot' ? skinId : (prev.equippedDotSkin ?? null),
          equippedBgSkin:
            category === 'background' ? skinId : (prev.equippedBgSkin ?? null),
        };
      });
      syncWithServer(() =>
        serverEquipSkin(category, skinId, () => progressRef.current),
      );
    },
    [syncWithServer],
  );

  const handleRandomizeSkins = useCallback(() => {
    soundEngine.unlock();
    const curOwned = progressRef.current.ownedSkins ?? [];
    if (curOwned.length === 0) return;
    soundEngine.playShopEquip();
    setProgress((prev) => {
      const owned = prev.ownedSkins ?? [];
      if (owned.length === 0) return prev;
      const picked = pickRandomOwnedSkins(
        owned,
        prev.equippedDotSkin,
        prev.equippedBgSkin,
      );
      return {
        ...prev,
        equippedDotSkin: picked.dotSkinId,
        equippedBgSkin: picked.bgSkinId,
      };
    });
    syncWithServer(() => serverRandomizeSkins(() => progressRef.current));
  }, [syncWithServer]);

  const handleToggleRandomizeOnStart = useCallback(
    (enabled: boolean) => {
      soundEngine.unlock();
      soundEngine.playShopEquip();
      setProgress((prev) => ({
        ...prev,
        randomizeSkinsOnStart: enabled,
      }));
      syncWithServer(() =>
        serverSyncMeta(
          { randomizeSkinsOnStart: enabled },
          () => progressRef.current,
        ),
      );
    },
    [syncWithServer],
  );

  const handleBuyPowerUp = useCallback(
    (kind: PowerUpKind) => {
      const def = getShopPowerUpById(kind);
      if (!def) return;
      soundEngine.unlock();
      if ((progressRef.current.lumenBalance ?? 0) < def.priceLumens) return;
      soundEngine.playShopPurchase();
      setProgress((prev) => {
        const balance = prev.lumenBalance ?? 0;
        if (balance < def.priceLumens) return prev;
        return {
          ...prev,
          lumenBalance: balance - def.priceLumens,
          powerUpInventory: addPowerUpCharge(prev.powerUpInventory, kind, 1),
        };
      });
      syncWithServer(() => serverBuyPowerUp(kind, () => progressRef.current));
    },
    [syncWithServer],
  );

  const handleEquipStartingPowerUp = useCallback(
    (kind: PowerUpKind | null) => {
      soundEngine.unlock();
      if (
        kind !== null &&
        getPowerUpInventoryCount(progressRef.current.powerUpInventory, kind) <= 0
      ) {
        return;
      }
      soundEngine.playShopEquip();
      setProgress((prev) => {
        if (
          kind !== null &&
          getPowerUpInventoryCount(prev.powerUpInventory, kind) <= 0
        ) {
          return prev;
        }
        return {
          ...prev,
          equippedStartingPowerUp: kind,
        };
      });
      syncWithServer(() =>
        serverSyncMeta(
          { equippedStartingPowerUp: kind },
          () => progressRef.current,
        ),
      );
    },
    [syncWithServer],
  );

  const handleActivateInventoryPowerUp = useCallback(
    (kind: PowerUpKind) => {
      const def = getShopPowerUpById(kind);
      if (!def) return;
      if (getPowerUpInventoryCount(progressRef.current.powerUpInventory, kind) <= 0) {
        return;
      }
      soundEngine.unlock();
      soundEngine.playPowerUp(kind);
      powerUpTriggerNonceRef.current += 1;
      const nonce = powerUpTriggerNonceRef.current;
      setPendingPowerUpTrigger({
        kind,
        duration: def.durationSeconds,
        nonce,
      });
      setProgress((prev) => {
        const { consumed, nextInventory } = consumePowerUpCharge(
          prev.powerUpInventory,
          kind,
        );
        if (!consumed) return prev;
        const updated: JourneyProgress = {
          ...prev,
          powerUpInventory: nextInventory,
          equippedStartingPowerUp:
            prev.equippedStartingPowerUp === kind &&
            getPowerUpInventoryCount(nextInventory, kind) <= 0
              ? null
              : prev.equippedStartingPowerUp,
        };
        return applyQuestEventToProgress(updated, { type: 'power_up_collected' });
      });
      syncWithServer(() =>
        serverConsumePowerUp(kind, () => progressRef.current),
      );
    },
    [syncWithServer],
  );

  useEffect(() => {
    if (screen !== 'PLAYING_2D') return;
    const armed = progressRef.current.equippedStartingPowerUp;
    if (!armed) return;
    if (getPowerUpInventoryCount(progressRef.current.powerUpInventory, armed) <= 0) {
      return;
    }
    handleActivateInventoryPowerUp(armed);
  }, [screen, chapterIndex, chapterResetNonce, handleActivateInventoryPowerUp]);

  const handleDeath = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      deaths: prev.deaths + 1,
      chapterDeaths: prev.chapterDeaths + 1,
    }));
    syncWithServer(() =>
      serverSyncMeta({ deathsDelta: 1 }, () => progressRef.current),
    );
  }, [syncWithServer]);

  const handleEnemyDefeated = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      inkBlobsDefeated: (prev.inkBlobsDefeated ?? 0) + 1,
    }));
    syncWithServer(() =>
      serverSyncMeta({ enemyDefeatedDelta: 1 }, () => progressRef.current),
    );
  }, [syncWithServer]);

  const handleElapsedTick = useCallback(
    (dt: number) => {
      unsyncedElapsedRef.current += dt;
      setProgress((prev) => ({
        ...prev,
        elapsedSeconds: prev.elapsedSeconds + dt,
        chapterElapsedSeconds: prev.chapterElapsedSeconds + dt,
      }));
      if (unsyncedElapsedRef.current >= 5) {
        flushElapsedTime();
      }
    },
    [flushElapsedTime],
  );

  const handleActivateCheckpoint = useCallback(
    (checkpointId: string, activatedSwitchIds: string[]) => {
      const isNewCheckpoint =
        progressRef.current.chapterCheckpoints[chapterIndex]?.checkpointId !==
        checkpointId;
      setProgress((prev) => {
        const isNew =
          prev.chapterCheckpoints[chapterIndex]?.checkpointId !== checkpointId;
        const updated: JourneyProgress = {
          ...prev,
          chapterCheckpoints: {
            ...prev.chapterCheckpoints,
            [chapterIndex]: { checkpointId, activatedSwitchIds },
          },
        };
        return isNew
          ? applyQuestEventToProgress(updated, {
              type: 'checkpoint_activated',
            })
          : updated;
      });
      syncWithServer(() =>
        serverSyncMeta(
          {
            checkpoint: {
              chapterIndex,
              checkpointId,
              activatedSwitchIds,
            },
          },
          () => progressRef.current,
        ),
      );
      if (isNewCheckpoint) {
        syncWithServer(() =>
          serverQuestEvent('checkpoint_activated', () => progressRef.current),
        );
      }
    },
    [chapterIndex, syncWithServer],
  );

  const handleRestartCurrentChapter = useCallback(() => {
    unsyncedElapsedRef.current = 0;
    setProgress((prev) => {
      const nextCheckpoints = { ...prev.chapterCheckpoints };
      delete nextCheckpoints[chapterIndex];
      return {
        ...prev,
        chapterCheckpoints: nextCheckpoints,
        chapterElapsedSeconds: 0,
        chapterDeaths: 0,
        chapterScore: 0,
      };
    });
    syncWithServer(() =>
      serverSyncMeta(
        { resetChapterIndex: chapterIndex },
        () => progressRef.current,
      ),
    );
    setChapterResetNonce((n) => n + 1);
    setPaused(false);
  }, [chapterIndex, syncWithServer]);

  const handlePlayCustomDraft = useCallback(
    (draft: CustomLevelDraft, source: 'custom_test' | 'workshop') => {
      soundEngine.unlock();
      const chapterDef = customDraftToChapterDef(draft, 9001);
      setPlayMode(source);
      setActiveCustomChapter(chapterDef);
      setActiveCustomMeta({
        source,
        stageKey: `workshop:${draft.id}`,
        draftId: draft.id,
      });
      setBossRushState(null);
      setGhostReplay(null);
      setShowGhost(false);
      setSpecialBanner(null);
      setShowWorkshop(false);
      setShowBossRush(false);
      setPaused(false);
      setProgress((prev) => ({
        ...prev,
        chapterElapsedSeconds: 0,
        chapterDeaths: 0,
        chapterScore: 0,
      }));
      setChapterResetNonce((n) => n + 1);
      setScreen('PLAYING_2D');
    },
    [],
  );

  const handleStartBossRush = useCallback((modifier: BossRushModifier) => {
    soundEngine.unlock();
    const now = Date.now();
    setPlayMode('boss_rush');
    setActiveCustomChapter(null);
    setActiveCustomMeta(null);
    setBossRushState({
      stagePos: 0,
      modifier,
      startTotalMs: now,
      chapterStartMs: now,
      splitsMs: [],
    });
    setGhostReplay(null);
    setShowGhost(false);
    setSpecialBanner(null);
    setShowBossRush(false);
    setShowWorkshop(false);
    setPaused(false);
    setChapterIndex(BOSS_RUSH_CHAPTER_INDICES[0]);
    setProgress((prev) => ({
      ...prev,
      chapterElapsedSeconds: 0,
      chapterDeaths: 0,
      chapterScore: 0,
    }));
    setChapterResetNonce((n) => n + 1);
    setScreen('PLAYING_2D');
  }, []);

  const handleStartDailyTrial = useCallback(
    (explicitGhost: ChapterReplayData | null) => {
      soundEngine.unlock();
      const daily = getDailyTrialDefinition();
      setPlayMode('daily_trial');
      setActiveCustomChapter(daily.chapter);
      setActiveCustomMeta({
        source: 'daily_trial',
        dateKey: daily.dateKey,
        stageKey: daily.stageKey,
      });
      setBossRushState(null);
      setGhostReplay(explicitGhost);
      setShowGhost(Boolean(explicitGhost));
      setSpecialBanner(null);
      setShowBossRush(false);
      setShowWorkshop(false);
      setPaused(false);
      setProgress((prev) => ({
        ...prev,
        chapterElapsedSeconds: 0,
        chapterDeaths: 0,
        chapterScore: 0,
      }));
      setChapterResetNonce((n) => n + 1);
      setScreen('PLAYING_2D');
    },
    [],
  );

  const handleRaceGhost = useCallback(
    (targetIdx: number, replay: ChapterReplayData) => {
      setGhostReplay(replay);
      setShowGhost(true);
      handleSelectChapter(targetIdx, { preserveGhost: true });
    },
    [handleSelectChapter],
  );

  const handleRaceLocalEntry = useCallback(
    async (targetIdx: number, entry: ChapterLeaderboardEntry) => {
      const rep = await loadReplay(entry.id);
      if (!rep) return;
      setGhostReplay(rep);
      setShowGhost(true);
      handleSelectChapter(targetIdx, { preserveGhost: true });
    },
    [handleSelectChapter],
  );

  const handleCollectSanctuaryShard = useCallback(
    (shardId: string) => {
      soundEngine.unlock();
      soundEngine.playAchievementUnlock();
      setProgress((prev) => {
        const existing = prev.sanctuaryShards ?? [];
        if (existing.includes(shardId)) return prev;
        const nextShards = [...existing, shardId];
        const updated: JourneyProgress = {
          ...prev,
          sanctuaryShards: nextShards,
        };
        const { updated: withAch, unlocked } = commitEvaluatedAchievements(updated);
        if (unlocked.length > 0) {
          enqueueAchievements(unlocked);
        }
        return withAch;
      });
    },
    [commitEvaluatedAchievements, enqueueAchievements],
  );

  const handleComplete2DChapter = useCallback(
    (replayDraft?: ChapterReplayDraft) => {
      flushElapsedTime();
      const snap = progressRef.current;

      // Custom Workshop / Editor Test Play
      if (playMode === 'custom_test' || playMode === 'workshop') {
        const durationMs = Math.max(
          100,
          Math.round(snap.chapterElapsedSeconds * 1000),
        );
        const title = activeCustomChapter?.title ?? 'Custom Blueprint';
        setSpecialBanner({
          title:
            playMode === 'workshop'
              ? `Workshop Clear · ${title}`
              : `Test Clear · ${title}`,
          subtitle: `${formatSplitMs(durationMs)} · ${snap.chapterDeaths} falls`,
        });
        if (playMode === 'workshop' && activeCustomMeta?.stageKey) {
          const uploadReplay: ChapterReplayData | null =
            replayDraft && replayDraft.frames.length > 0
              ? {
                  ...replayDraft,
                  entryId: `ws_${Date.now().toString(36)}`,
                  recordedAt: Date.now(),
                }
              : null;
          void submitGlobalRun({
            stageKey: activeCustomMeta.stageKey,
            playerName: 'Traveler',
            durationMs,
            deaths: snap.chapterDeaths,
            score: snap.chapterScore,
            replay: uploadReplay,
          });
        }
        setPlayMode('campaign');
        setActiveCustomChapter(null);
        setActiveCustomMeta(null);
        setPaused(false);
        setShowWorkshop(true);
        setScreen('TITLE');
        return;
      }

      // Daily Seeded Remix
      if (playMode === 'daily_trial' && activeCustomMeta?.dateKey) {
        const dateKey = activeCustomMeta.dateKey;
        const durationMs = Math.max(
          100,
          Math.round(snap.chapterElapsedSeconds * 1000),
        );
        const existingBest = snap.dailyTrialBests?.[dateKey];
        const isNewDailyBest = !existingBest || durationMs < existingBest.timeMs;
        if (isNewDailyBest) {
          setProgress((prev) => ({
            ...prev,
            dailyTrialBests: {
              ...(prev.dailyTrialBests ?? {}),
              [dateKey]: { timeMs: durationMs, deaths: snap.chapterDeaths },
            },
          }));
        }
        const uploadReplay: ChapterReplayData | null =
          replayDraft && replayDraft.frames.length > 0
            ? {
                ...replayDraft,
                entryId: `dt_${Date.now().toString(36)}`,
                recordedAt: Date.now(),
              }
            : null;
        void submitDailyTrialRun({
          dateKey,
          playerName: 'Traveler',
          durationMs,
          deaths: snap.chapterDeaths,
          score: snap.chapterScore,
          replay: uploadReplay,
        });
        setSpecialBanner({
          title: isNewDailyBest
            ? `Daily Remix New Best · ${dateKey}`
            : `Daily Remix Clear · ${dateKey}`,
          subtitle: `${formatSplitMs(durationMs)} · ${snap.chapterDeaths} falls`,
        });
        setPlayMode('campaign');
        setActiveCustomChapter(null);
        setActiveCustomMeta(null);
        setBossRushInitialTab('daily');
        setShowBossRush(true);
        setPaused(false);
        setScreen('TITLE');
        return;
      }

      // Omega Boss Rush Gauntlet
      if (playMode === 'boss_rush' && bossRushState) {
        const now = Date.now();
        const splitMs = Math.max(100, now - bossRushState.chapterStartMs);
        const nextSplits = [...bossRushState.splitsMs, splitMs];
        if (bossRushState.stagePos < BOSS_RUSH_CHAPTER_INDICES.length - 1) {
          const nextPos = bossRushState.stagePos + 1;
          setBossRushState({
            ...bossRushState,
            stagePos: nextPos,
            chapterStartMs: now,
            splitsMs: nextSplits,
          });
          setChapterIndex(BOSS_RUSH_CHAPTER_INDICES[nextPos]);
          setProgress((prev) => ({
            ...prev,
            chapterElapsedSeconds: 0,
            chapterDeaths: 0,
            chapterScore: 0,
          }));
          setChapterResetNonce((n) => n + 1);
          return;
        }
        const totalMs = Math.max(400, now - bossRushState.startTotalMs);
        const prevBest = snap.bossRushBestMs;
        const isNewBest = typeof prevBest !== 'number' || totalMs < prevBest;
        setProgress((prev) => {
          const updated: JourneyProgress = {
            ...prev,
            bossRushBestMs:
              typeof prev.bossRushBestMs === 'number'
                ? Math.min(prev.bossRushBestMs, totalMs)
                : totalMs,
            chapterElapsedSeconds: 0,
            chapterDeaths: 0,
            chapterScore: 0,
          };
          const { updated: withAch, unlocked } = commitEvaluatedAchievements(
            updated,
            { completedBossRush: true },
          );
          if (unlocked.length > 0) {
            enqueueAchievements(unlocked);
          }
          return withAch;
        });
        void submitGlobalRun({
          stageKey: `boss_rush:${bossRushState.modifier}`,
          playerName: 'Traveler',
          durationMs: totalMs,
          deaths: snap.chapterDeaths,
          score: snap.chapterScore,
        });
        setLastBossRushSummary({
          totalMs,
          splitsMs: nextSplits,
          modifier: bossRushState.modifier,
          isNewBest,
        });
        setPlayMode('campaign');
        setBossRushState(null);
        setBossRushInitialTab('boss_rush');
        setShowBossRush(true);
        setPaused(false);
        setScreen('TITLE');
        return;
      }

      const completedIdx = chapterIndex;
      const completedDef =
        CHAPTERS.find((c) => c.index === completedIdx) || CHAPTERS[0];
      const isPerfect = snap.chapterDeaths === 0;
      const isHard = (snap.difficulty ?? 'normal') === 'hard';

      const result = recordChapterCompletion(leaderboard, completedIdx, {
        timeSeconds: snap.chapterElapsedSeconds,
        score: snap.chapterScore,
        deaths: snap.chapterDeaths,
      });
      setLeaderboard(result.nextMap);
      setLastRecordedEntryId(result.entry.id);
      setRecordBanner({
        chapterLabel: formatStageShortLabel(completedDef),
        timeSeconds: result.entry.timeSeconds,
        rank: result.rank,
        isNewBest: result.isNewBest,
        chapterIndex: completedIdx,
        entryId: result.entry.id,
      });

      if (result.evictedEntryIds.length > 0) {
        void deleteReplays(result.evictedEntryIds);
        setAvailableReplayIds((prev) => {
          const next = new Set(prev);
          for (const id of result.evictedEntryIds) {
            next.delete(id);
          }
          return next;
        });
      }

      let fullReplayForUpload: ChapterReplayData | null = null;
      if (replayDraft && replayDraft.frames.length > 0) {
        fullReplayForUpload = {
          ...replayDraft,
          entryId: result.entry.id,
          recordedAt: result.entry.recordedAt,
        };
      }

      if (fullReplayForUpload && result.rank !== null) {
        void saveReplay(fullReplayForUpload).then((saved) => {
          if (saved) {
            setAvailableReplayIds((prev) => {
              const next = new Set(prev);
              next.add(result.entry.id);
              return next;
            });
          }
        });
      }

      // Non-blocking Global Leaderboard upload
      void submitGlobalRun({
        stageKey: `stage_${completedIdx}`,
        playerName: 'Traveler',
        durationMs: Math.max(100, Math.round(result.entry.timeSeconds * 1000)),
        deaths: snap.chapterDeaths,
        score: snap.chapterScore,
        replay: fullReplayForUpload,
      });

    const appendUnique = (arr: number[] | undefined, val: number) =>
      arr && arr.includes(val) ? arr : [...(arr ?? []), val];

    const evalSnapshot: JourneyProgress = {
      ...snap,
      completedChapterIds: appendUnique(snap.completedChapterIds, completedIdx),
      perfectChapterIds: isPerfect
        ? appendUnique(snap.perfectChapterIds, completedIdx)
        : snap.perfectChapterIds ?? [],
    };
    const { unlocked: completionUnlocked } = commitEvaluatedAchievements(
      evalSnapshot,
      { clearedHardChapter: isHard },
    );
    if (completionUnlocked.length > 0) {
      enqueueAchievements(completionUnlocked);
    }

    const clearQuestEvent: DailyQuestEvent = {
      type: 'chapter_cleared',
      deaths: snap.chapterDeaths,
      timeSeconds: snap.chapterElapsedSeconds,
    };

    if (completedIdx === 27) {
      // Completed Act II Level 15 (Encounter with the 4D Monarch) -> unlock Act III Trial 1 (index 28)
      setProgress((prev) => {
        const nextCheckpoints = { ...prev.chapterCheckpoints };
        delete nextCheckpoints[completedIdx];
        const nextState: JourneyProgress = {
          ...prev,
          chapterCheckpoints: nextCheckpoints,
          highestUnlockedChapter: Math.max(prev.highestUnlockedChapter, 28),
          completedChapterIds: appendUnique(
            prev.completedChapterIds,
            completedIdx,
          ),
          perfectChapterIds: isPerfect
            ? appendUnique(prev.perfectChapterIds, completedIdx)
            : prev.perfectChapterIds ?? [],
          chapterElapsedSeconds: 0,
          chapterDeaths: 0,
          chapterScore: 0,
        };
        const withAch = commitEvaluatedAchievements(nextState, {
          clearedHardChapter: isHard,
        }).updated;
        return applyQuestEventToProgress(withAch, clearQuestEvent);
      });
      syncWithServer(() =>
        serverCompleteStage(
          completedIdx,
          snap.chapterDeaths,
          snap.chapterElapsedSeconds,
          () => progressRef.current,
        ),
      );
      setRecentCompleteAchievements(completionUnlocked);
      setCompleteVariant('monarch');
      setShowComplete(true);
      return;
    }

    if (completedIdx === 47) {
      // Completed Act III Trial 20 -> trigger the 4D Monarch Act III Finale Cutscene & unlock Act IV Domain 1 (index 48)
      setProgress((prev) => {
        const nextCheckpoints = { ...prev.chapterCheckpoints };
        delete nextCheckpoints[completedIdx];
        const nextState: JourneyProgress = {
          ...prev,
          chapterCheckpoints: nextCheckpoints,
          highestUnlockedChapter: Math.max(prev.highestUnlockedChapter, 48),
          completedChapterIds: appendUnique(
            prev.completedChapterIds,
            completedIdx,
          ),
          perfectChapterIds: isPerfect
            ? appendUnique(prev.perfectChapterIds, completedIdx)
            : prev.perfectChapterIds ?? [],
          chapterElapsedSeconds: 0,
          chapterDeaths: 0,
          chapterScore: 0,
        };
        const withAch = commitEvaluatedAchievements(nextState, {
          clearedHardChapter: isHard,
        }).updated;
        return applyQuestEventToProgress(withAch, clearQuestEvent);
      });
      syncWithServer(() =>
        serverCompleteStage(
          completedIdx,
          snap.chapterDeaths,
          snap.chapterElapsedSeconds,
          () => progressRef.current,
        ),
      );
      setRecentCompleteAchievements(completionUnlocked);
      setCompleteVariant('ascension');
      outroReturnTargetRef.current = 'complete';
      setPaused(false);
      setShowComplete(false);
      setScreen('OUTRO_4D');
      return;
    }

    if (completedIdx === 72) {
      // Completed Act IV Domain 25 -> unlock Act V Anomaly 1 (index 73)
      setProgress((prev) => {
        const nextCheckpoints = { ...prev.chapterCheckpoints };
        delete nextCheckpoints[completedIdx];
        const nextState: JourneyProgress = {
          ...prev,
          chapterCheckpoints: nextCheckpoints,
          highestUnlockedChapter: Math.max(prev.highestUnlockedChapter, 73),
          completedChapterIds: appendUnique(
            prev.completedChapterIds,
            completedIdx,
          ),
          perfectChapterIds: isPerfect
            ? appendUnique(prev.perfectChapterIds, completedIdx)
            : prev.perfectChapterIds ?? [],
          chapterElapsedSeconds: 0,
          chapterDeaths: 0,
          chapterScore: 0,
        };
        const withAch = commitEvaluatedAchievements(nextState, {
          clearedHardChapter: isHard,
        }).updated;
        return applyQuestEventToProgress(withAch, clearQuestEvent);
      });
      syncWithServer(() =>
        serverCompleteStage(
          completedIdx,
          snap.chapterDeaths,
          snap.chapterElapsedSeconds,
          () => progressRef.current,
        ),
      );
      setRecentCompleteAchievements(completionUnlocked);
      setCompleteVariant('sovereign_crown');
      setPaused(false);
      setShowComplete(true);
      return;
    }

    if (completedIdx === 84) {
      // Completed Act V Anomaly 12 (Arch-Draftsman Null) -> unlock Act VI Singularity 1 (index 85)
      setProgress((prev) => {
        const nextCheckpoints = { ...prev.chapterCheckpoints };
        delete nextCheckpoints[completedIdx];
        const nextState: JourneyProgress = {
          ...prev,
          chapterCheckpoints: nextCheckpoints,
          highestUnlockedChapter: Math.max(prev.highestUnlockedChapter, 85),
          completedChapterIds: appendUnique(
            prev.completedChapterIds,
            completedIdx,
          ),
          perfectChapterIds: isPerfect
            ? appendUnique(prev.perfectChapterIds, completedIdx)
            : prev.perfectChapterIds ?? [],
          chapterElapsedSeconds: 0,
          chapterDeaths: 0,
          chapterScore: 0,
        };
        const withAch = commitEvaluatedAchievements(nextState, {
          clearedHardChapter: isHard,
        }).updated;
        return applyQuestEventToProgress(withAch, clearQuestEvent);
      });
      syncWithServer(() =>
        serverCompleteStage(
          completedIdx,
          snap.chapterDeaths,
          snap.chapterElapsedSeconds,
          () => progressRef.current,
        ),
      );
      setRecentCompleteAchievements(completionUnlocked);
      setCompleteVariant('unwritten_margin');
      setPaused(false);
      setShowComplete(true);
      return;
    }

    if (completedIdx === 96) {
      // Completed Act VI Singularity 12 (The Omega Polytope) -> unlock Act VII Fold 1 (index 97)
      setProgress((prev) => {
        const nextCheckpoints = { ...prev.chapterCheckpoints };
        delete nextCheckpoints[completedIdx];
        const nextState: JourneyProgress = {
          ...prev,
          chapterCheckpoints: nextCheckpoints,
          highestUnlockedChapter: Math.max(prev.highestUnlockedChapter, 97),
          completedChapterIds: appendUnique(
            prev.completedChapterIds,
            completedIdx,
          ),
          perfectChapterIds: isPerfect
            ? appendUnique(prev.perfectChapterIds, completedIdx)
            : prev.perfectChapterIds ?? [],
          chapterElapsedSeconds: 0,
          chapterDeaths: 0,
          chapterScore: 0,
        };
        const withAch = commitEvaluatedAchievements(nextState, {
          clearedHardChapter: isHard,
        }).updated;
        return applyQuestEventToProgress(withAch, clearQuestEvent);
      });
      syncWithServer(() =>
        serverCompleteStage(
          completedIdx,
          snap.chapterDeaths,
          snap.chapterElapsedSeconds,
          () => progressRef.current,
        ),
      );
      setRecentCompleteAchievements(completionUnlocked);
      setCompleteVariant('fifth_axis');
      setPaused(false);
      setShowComplete(true);
      return;
    }

    if (completedIdx === MAX_STAGE_INDEX) {
      // Completed Act VII Fold 8 -> Grand Apotheosis Across The Folded Canvas
      setProgress((prev) => {
        const nextCheckpoints = { ...prev.chapterCheckpoints };
        delete nextCheckpoints[completedIdx];
        const nextState: JourneyProgress = {
          ...prev,
          chapterCheckpoints: nextCheckpoints,
          highestUnlockedChapter: MAX_STAGE_INDEX,
          completedChapterIds: appendUnique(
            prev.completedChapterIds,
            completedIdx,
          ),
          perfectChapterIds: isPerfect
            ? appendUnique(prev.perfectChapterIds, completedIdx)
            : prev.perfectChapterIds ?? [],
          chapterElapsedSeconds: 0,
          chapterDeaths: 0,
          chapterScore: 0,
        };
        const withAch = commitEvaluatedAchievements(nextState, {
          clearedHardChapter: isHard,
        }).updated;
        return applyQuestEventToProgress(withAch, clearQuestEvent);
      });
      syncWithServer(() =>
        serverCompleteStage(
          completedIdx,
          snap.chapterDeaths,
          snap.chapterElapsedSeconds,
          () => progressRef.current,
        ),
      );
      setRecentCompleteAchievements(completionUnlocked);
      setCompleteVariant('folded_canvas');
      setPaused(false);
      setShowComplete(true);
      return;
    }

    const nextIdx = completedIdx + 1;
    setProgress((prev) => {
      const nextCheckpoints = { ...prev.chapterCheckpoints };
      delete nextCheckpoints[completedIdx];
      const nextState: JourneyProgress = {
        ...prev,
        chapterCheckpoints: nextCheckpoints,
        highestUnlockedChapter: Math.max(prev.highestUnlockedChapter, nextIdx),
        completedChapterIds: appendUnique(
          prev.completedChapterIds,
          completedIdx,
        ),
        perfectChapterIds: isPerfect
          ? appendUnique(prev.perfectChapterIds, completedIdx)
          : prev.perfectChapterIds ?? [],
        chapterElapsedSeconds: 0,
        chapterDeaths: 0,
        chapterScore: 0,
      };
      const withAch = commitEvaluatedAchievements(nextState, {
        clearedHardChapter: isHard,
      }).updated;
      return applyQuestEventToProgress(withAch, clearQuestEvent);
    });
    syncWithServer(() =>
      serverCompleteStage(
        completedIdx,
        snap.chapterDeaths,
        snap.chapterElapsedSeconds,
        () => progressRef.current,
      ),
    );
    // Load Ghost PB replay for the next campaign stage automatically if available
    setGhostReplay(null);
    const nextTop = leaderboard[nextIdx]?.[0];
    if (nextTop && availableReplayIds.has(nextTop.id)) {
      void loadReplay(nextTop.id).then((rep) => {
        if (rep) {
          setGhostReplay(rep);
          setShowGhost(true);
        }
      });
    }
    setChapterIndex(nextIdx);
    if (nextIdx === SANCTUARY_STAGE_INDEX) {
      chapter5RecordedRef.current = false;
      setScreen('TRANSITION_3D');
    } else {
      setScreen('PLAYING_2D');
    }
  }, [
    activeCustomChapter,
    activeCustomMeta,
    availableReplayIds,
    bossRushState,
    chapterIndex,
    leaderboard,
    playMode,
    commitEvaluatedAchievements,
    enqueueAchievements,
    flushElapsedTime,
    syncWithServer,
  ]);

  const handleComplete3DChapter = useCallback(() => {
    flushElapsedTime();
    const snap = progressRef.current;
    if (!chapter5RecordedRef.current) {
      chapter5RecordedRef.current = true;
      const result = recordChapterCompletion(leaderboard, SANCTUARY_STAGE_INDEX, {
        timeSeconds: snap.chapterElapsedSeconds,
        score: snap.score,
        deaths: snap.deaths,
      });
      setLeaderboard(result.nextMap);
      setLastRecordedEntryId(result.entry.id);
    }

    const existingCompleted = snap.completedChapterIds ?? [];
    const nextCompleted = existingCompleted.includes(SANCTUARY_STAGE_INDEX)
      ? existingCompleted
      : [...existingCompleted, SANCTUARY_STAGE_INDEX];
    const { unlocked: sanctuaryUnlocked } = commitEvaluatedAchievements({
      ...snap,
      completedChapterIds: nextCompleted,
    });
    if (sanctuaryUnlocked.length > 0) {
      enqueueAchievements(sanctuaryUnlocked);
    }

    setProgress((prev) => {
      const prevCompleted = prev.completedChapterIds ?? [];
      const updatedCompleted = prevCompleted.includes(SANCTUARY_STAGE_INDEX)
        ? prevCompleted
        : [...prevCompleted, SANCTUARY_STAGE_INDEX];
      const nextState: JourneyProgress = {
        ...prev,
        completedChapterIds: updatedCompleted,
        highestUnlockedChapter: Math.max(
          prev.highestUnlockedChapter,
          SANCTUARY_STAGE_INDEX + 1,
        ),
      };
      return commitEvaluatedAchievements(nextState).updated;
    });
    syncWithServer(() =>
      serverCompleteStage(
        SANCTUARY_STAGE_INDEX,
        snap.deaths,
        snap.chapterElapsedSeconds,
        () => progressRef.current,
      ),
    );
    setRecentCompleteAchievements(sanctuaryUnlocked);
    setCompleteVariant('creator');
    setShowComplete(true);
  }, [
    leaderboard,
    commitEvaluatedAchievements,
    enqueueAchievements,
    flushElapsedTime,
    syncWithServer,
  ]);

  const handleClearChapterLeaderboard = useCallback(
    (idx: number) => {
      const removedIds = (leaderboard[idx] || []).map((e) => e.id);
      if (removedIds.length > 0) {
        void deleteReplays(removedIds);
        setAvailableReplayIds((prev) => {
          const next = new Set(prev);
          for (const id of removedIds) {
            next.delete(id);
          }
          return next;
        });
      }
      setLeaderboard((prev) => clearChapterRecords(prev, idx));
      setLastRecordedEntryId(null);
    },
    [leaderboard],
  );

  const handleWatchReplay = useCallback(
    async (idx: number, entry: ChapterLeaderboardEntry) => {
      const replay = await loadReplay(entry.id);
      if (!replay) return;
      soundEngine.unlock();
      const rankIdx = (leaderboard[idx] || []).findIndex(
        (e) => e.id === entry.id,
      );
      returnLeaderboardChapterRef.current = idx;
      setShowLeaderboard(false);
      setActiveReplay({
        data: replay,
        rank: rankIdx >= 0 ? rankIdx + 1 : null,
      });
    },
    [leaderboard],
  );

  const handleCloseReplay = useCallback(() => {
    const returnIdx = returnLeaderboardChapterRef.current;
    returnLeaderboardChapterRef.current = null;
    setActiveReplay(null);
    if (returnIdx !== null) {
      setLeaderboardInitialIdx(returnIdx);
      setShowLeaderboard(true);
    }
  }, []);

  const handleOpenLeaderboard = useCallback(
    (idx?: number) => {
      setLeaderboardInitialIdx(
        typeof idx === 'number'
          ? Math.max(0, Math.min(MAX_STAGE_INDEX, idx))
          : Math.max(0, Math.min(MAX_STAGE_INDEX, chapterIndex)),
      );
      if (screen === 'PLAYING_2D') {
        setPaused(true);
      }
      setShowChapters(false);
      setShowLeaderboard(true);
    },
    [chapterIndex, screen],
  );

  const handleUnlockAll = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      highestUnlockedChapter: MAX_STAGE_INDEX,
    }));
    syncWithServer(() =>
      serverSyncMeta(
        { highestUnlockedChapter: MAX_STAGE_INDEX },
        () => progressRef.current,
      ),
    );
  }, [syncWithServer]);

  const activeChapter =
    (playMode === 'custom_test' ||
      playMode === 'workshop' ||
      playMode === 'daily_trial') &&
    activeCustomChapter
      ? activeCustomChapter
      : CHAPTERS.find((c) => c.index === chapterIndex) || CHAPTERS[0];
  const chapterLabel =
    screen === 'PLAYING_3D' || screen === 'TRANSITION_3D'
      ? '3D Sanctuary of the Creator'
      : playMode === 'boss_rush' && bossRushState
        ? `Boss Rush ${bossRushState.stagePos + 1}/4 · ${activeChapter.title}`
        : playMode !== 'campaign' && activeCustomChapter
          ? `${activeCustomChapter.roman} · ${activeCustomChapter.title}`
          : `${formatStageShortLabel(activeChapter)} · ${activeChapter.title}`;

  const speedrunBestMs = useMemo(() => {
    if (playMode === 'campaign') {
      const top = leaderboard[chapterIndex]?.[0];
      return top ? Math.round(top.timeSeconds * 1000) : null;
    }
    if (playMode === 'daily_trial' && activeCustomMeta?.dateKey) {
      return progress.dailyTrialBests?.[activeCustomMeta.dateKey]?.timeMs ?? null;
    }
    return null;
  }, [
    activeCustomMeta?.dateKey,
    chapterIndex,
    leaderboard,
    playMode,
    progress.dailyTrialBests,
  ]);

  const highestDef = CHAPTERS.find(
    (c) => c.index === progress.highestUnlockedChapter,
  );
  const highestLabel =
    progress.highestUnlockedChapter === SANCTUARY_STAGE_INDEX
      ? '3D Sanctuary'
      : highestDef
        ? formatStageShortLabel(highestDef)
        : 'Act I · Level 1/12';

  const activeDotSkin = previewSkins.dot ?? progress.equippedDotSkin ?? null;
  const activeBgSkin = previewSkins.background ?? progress.equippedBgSkin ?? null;

  const effectiveTheme = useMemo(
    () =>
      resolveThemeWithSkins(
        activeChapter.theme,
        activeDotSkin,
        activeBgSkin,
      ),
    [activeChapter.theme, activeDotSkin, activeBgSkin],
  );

  useEffect(() => {
    const handleFirstGesture = () => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('touchend', handleFirstGesture, { passive: true });
    window.addEventListener('click', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('touchend', handleFirstGesture);
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  const replayChapterDef = useMemo(() => {
    if (!activeReplay) return null;
    return (
      CHAPTERS.find((c) => c.index === activeReplay.data.chapterIndex) ||
      CHAPTERS[0]
    );
  }, [activeReplay]);

  const replayEffectiveTheme = useMemo(() => {
    if (!replayChapterDef || !activeReplay) return null;
    return resolveThemeWithSkins(
      replayChapterDef.theme,
      activeReplay.data.equippedDotSkin,
      activeReplay.data.equippedBgSkin,
    );
  }, [replayChapterDef, activeReplay]);

  useEffect(() => {
    const targetChapter = replayChapterDef ?? activeChapter;
    const targetTheme = replayEffectiveTheme ?? effectiveTheme;
    const targetScreen = replayChapterDef ? 'PLAYING_2D' : screen;
    const trackId = resolveAmbientTrack({
      screen: targetScreen,
      act: targetChapter.act,
      visualArchetype: targetChapter.visualArchetype,
      stageIndex: targetChapter.index,
      theme: targetTheme,
    });
    const stageIntensity =
      targetChapter.stageTotal > 1
        ? (targetChapter.stageNumber - 1) / (targetChapter.stageTotal - 1)
        : 0.5;
    soundEngine.setAmbientTrack(trackId, targetTheme, stageIntensity);
  }, [
    screen,
    activeChapter,
    effectiveTheme,
    replayChapterDef,
    replayEffectiveTheme,
    muted,
  ]);

  useEffect(() => {
    const shouldDuck =
      !activeReplay &&
      (paused ||
        showChapters ||
        showLeaderboard ||
        showShop ||
        showQuests ||
        showWorkshop ||
        showBossRush ||
        showGalleryModal ||
        showComplete);
    soundEngine.setAmbientDucked(shouldDuck);
  }, [
    activeReplay,
    paused,
    showBossRush,
    showChapters,
    showComplete,
    showGalleryModal,
    showLeaderboard,
    showQuests,
    showShop,
    showWorkshop,
  ]);

  const isLightHud =
    screen === 'PLAYING_2D' && effectiveTheme.isLightBg;

  const currentSave = progress.chapterCheckpoints[chapterIndex];
  const currentCpIdx = currentSave
    ? activeChapter.checkpoints.findIndex(
        (c) => c.id === currentSave.checkpointId,
      )
    : -1;
  const checkpointLabel =
    screen === 'PLAYING_2D' && activeChapter.checkpoints.length > 0
      ? `Milestone ${currentCpIdx + 1}/${activeChapter.checkpoints.length}`
      : undefined;

  const normalizedDailyQuests = useMemo(
    () => normalizeDailyQuestState(progress.dailyQuests, getTodayDateKey()),
    [progress.dailyQuests],
  );
  const dailyQuestsCompleted = normalizedDailyQuests.claimedQuestIds.length;

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#06111F]">
      {screen === 'TITLE' && (
        <TitleScreen
          hasProgress={
            progress.highestUnlockedChapter > 0 ||
            progress.score > 0 ||
            Boolean(progress.introSeen) ||
            Object.keys(progress.chapterCheckpoints).length > 0
          }
          highestChapterLabel={highestLabel}
          lumenBalance={progress.lumenBalance ?? 0}
          dailyQuestsCompleted={dailyQuestsCompleted}
          difficulty={progress.difficulty ?? 'normal'}
          controlProfile={activeControlProfile}
          equippedDotSkin={progress.equippedDotSkin ?? null}
          equippedBgSkin={progress.equippedBgSkin ?? null}
          muted={muted}
          onToggleMute={handleToggleMute}
          onSelectDifficulty={handleSelectDifficulty}
          onStartNew={handleStartNew}
          onContinue={handleContinue}
          onWatchIntro={handleWatchIntro}
          onOpenQuests={handleOpenQuests}
          onOpenShop={handleOpenShop}
          onOpenChapters={() => {
            setChaptersInitialTab(undefined);
            setShowChapters(true);
          }}
          onOpenLeaderboard={() => handleOpenLeaderboard(0)}
          onOpenControls={() => setShowControls(true)}
          onOpenWorkshop={() => {
            soundEngine.unlock();
            setSpecialBanner(null);
            setShowWorkshop(true);
          }}
          onOpenBossRush={() => {
            soundEngine.unlock();
            setSpecialBanner(null);
            setBossRushInitialTab('boss_rush');
            setShowBossRush(true);
          }}
        />
      )}

      {screen === 'INTRO' && <IntroCutscene onComplete={handleFinishIntro} />}

      {screen === 'OUTRO_4D' && (
        <MonarchFinaleCutscene onComplete={handleFinishOutro4D} />
      )}

      {!activeReplay &&
        !photoMode &&
        screen !== 'TITLE' &&
        screen !== 'INTRO' &&
        screen !== 'OUTRO_4D' && (
        <TopHud
          chapterLabel={chapterLabel}
          elapsedSeconds={progress.elapsedSeconds}
          chapterElapsedSeconds={progress.chapterElapsedSeconds}
          powerUps={powerUps}
          levelProgress={levelProgress}
          isLightBg={isLightHud}
          muted={muted}
          paused={paused}
          showPauseBtn={screen === 'PLAYING_2D' || screen === 'PLAYING_3D'}
          hintAvailable={hintAvailable}
          hintActive={hintActive}
          onToggleHint={handleToggleHint}
          onToggleMute={handleToggleMute}
          onTogglePause={() => setPaused((p) => !p)}
        />
      )}

      {!activeReplay &&
        !photoMode &&
        recordBanner &&
        screen !== 'TITLE' &&
        screen !== 'INTRO' &&
        screen !== 'OUTRO_4D' && (
        <div className="fixed top-[max(3.6rem,calc(env(safe-area-inset-top)+3.15rem))] sm:top-16 left-1/2 -translate-x-1/2 z-30 w-fit max-w-[calc(100vw-1rem)] flex items-center gap-2 sm:gap-3 px-2.5 sm:px-4 py-1 sm:py-2 rounded-lg sm:rounded-xl bg-[#0D1321]/95 border border-amber-400/40 text-[11px] sm:text-xs text-slate-100 shadow-xl whitespace-nowrap">
          <span className="font-medium text-amber-300 truncate min-w-0">
            <span className="sm:hidden">
              {recordBanner.isNewBest
                ? t.toasts.newBest
                : recordBanner.rank
                  ? `#${recordBanner.rank}`
                  : t.toasts.stageClear}
            </span>
            <span className="hidden sm:inline">
              {recordBanner.isNewBest
                ? `${t.toasts.newBest} · ${recordBanner.chapterLabel}`
                : recordBanner.rank
                  ? `${recordBanner.chapterLabel} #${recordBanner.rank}`
                  : `${recordBanner.chapterLabel} ${t.toasts.stageClear}`}
            </span>
          </span>
          <span aria-hidden="true" className="text-slate-500">
            ·
          </span>
          <span className="font-mono tabular-nums font-semibold shrink-0">
            {formatRunTime(recordBanner.timeSeconds)}
          </span>
          <button
            type="button"
            onClick={() => {
              setLastRecordedEntryId(recordBanner.entryId);
              handleOpenLeaderboard(recordBanner.chapterIndex);
              setRecordBanner(null);
            }}
            className="text-amber-300 hover:text-amber-200 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.toasts.leaderboardBtn}
          </button>
          <button
            type="button"
            onClick={() => setRecordBanner(null)}
            aria-label={t.toasts.dismiss}
            className="ml-0.5 px-1 text-slate-400 hover:text-white leading-none shrink-0 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {!photoMode && achievementQueue.length > 0 &&
        (() => {
          const activeBadge = getAchievementById(achievementQueue[0]);
          if (!activeBadge) return null;
          return (
            <div
              role="status"
              aria-live="polite"
              className={`fixed left-1/2 -translate-x-1/2 z-30 w-fit max-w-[calc(100vw-1rem)] flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl bg-[#0D1321]/95 border border-amber-400/45 text-[11px] sm:text-xs text-slate-100 shadow-2xl ${
                recordBanner
                  ? 'top-[max(6rem,calc(env(safe-area-inset-top)+5.5rem))] sm:top-28'
                  : 'top-[max(3.6rem,calc(env(safe-area-inset-top)+3.15rem))] sm:top-16'
              }`}
            >
              <AchievementBadgeIcon
                id={activeBadge.id}
                tier={activeBadge.tier}
                unlocked
                size="sm"
              />
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-[0.16em] text-amber-300 font-medium">
                  {t.toasts.milestoneBadgeUnlocked}
                </div>
                <div className="text-xs font-semibold text-white truncate">
                  {activeBadge.title}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAchievementQueue((prev) => prev.slice(1));
                  if (screen === 'PLAYING_2D') setPaused(true);
                  setChaptersInitialTab('badges');
                  setShowChapters(true);
                }}
                className="ml-1 text-amber-300 hover:text-amber-200 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.toasts.viewBadges}
              </button>
            </div>
          );
        })()}

      {!photoMode && questToastQueue.length > 0 &&
        (() => {
          const completedQuest = questToastQueue[0];
          const topOffsetClass =
            recordBanner && achievementQueue.length > 0
              ? 'top-[max(9rem,calc(env(safe-area-inset-top)+8.5rem))] sm:top-40'
              : recordBanner || achievementQueue.length > 0
                ? 'top-[max(6rem,calc(env(safe-area-inset-top)+5.5rem))] sm:top-28'
                : 'top-[max(3.6rem,calc(env(safe-area-inset-top)+3.15rem))] sm:top-16';
          return (
            <div
              role="status"
              aria-live="polite"
              className={`fixed left-1/2 -translate-x-1/2 z-30 w-fit max-w-[calc(100vw-1rem)] flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl bg-[#0D1321]/95 border border-emerald-400/50 text-[11px] sm:text-xs text-slate-100 shadow-2xl ${topOffsetClass}`}
            >
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-[0.16em] text-emerald-300 font-medium">
                  {t.toasts.dailyQuestComplete}
                </div>
                <div className="text-xs font-semibold text-white truncate">
                  {completedQuest.title} ·{' '}
                  <span className="font-mono tabular-nums text-amber-300">
                    +{completedQuest.rewardLumens} {t.common.lumens}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuestToastQueue((prev) => prev.slice(1));
                  handleOpenQuests();
                }}
                className="ml-1 text-emerald-300 hover:text-emerald-200 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.toasts.viewQuests}
              </button>
            </div>
          );
        })()}

      {!photoMode && streakToast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 z-40 w-fit max-w-[calc(100vw-1rem)] flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl bg-[#0D1321]/95 border border-amber-400/55 text-[11px] sm:text-xs text-slate-100 shadow-2xl ${
            screen === 'TITLE'
              ? 'top-[max(1.25rem,env(safe-area-inset-top))]'
              : recordBanner || achievementQueue.length > 0 || questToastQueue.length > 0
                ? 'top-[max(6rem,calc(env(safe-area-inset-top)+5.5rem))] sm:top-28'
                : 'top-[max(3.6rem,calc(env(safe-area-inset-top)+3.15rem))] sm:top-16'
          }`}
        >
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-[0.16em] text-amber-300 font-medium">
              {t.toasts.loginStreakMilestone}
            </div>
            <div className="text-xs font-semibold text-white truncate">
              <span className="font-mono tabular-nums">
                {streakToast.streakDays}
              </span>{' '}
              {t.toasts.consecutiveDays} ·{' '}
              <span className="font-mono tabular-nums text-amber-300">
                +{streakToast.bonusLumens} {t.common.lumens}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setStreakToast(null);
              handleOpenQuests();
            }}
            className="ml-1 text-amber-300 hover:text-amber-200 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.toasts.viewQuests}
          </button>
        </div>
      )}

      {tamperAlert && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-fit max-w-[calc(100vw-1.5rem)] flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#1A0E16]/95 border border-rose-400/50 text-xs text-rose-100 shadow-2xl"
        >
          <div className="min-w-0">
            <span className="font-semibold text-rose-300">{t.toasts.progressGuard}</span>{' '}
            {t.toasts.tamperMessage}
          </div>
          <button
            type="button"
            onClick={() => setTamperAlert(false)}
            className="text-rose-200 hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.toasts.dismiss}
          </button>
        </div>
      )}

      {photoMode && (
        <PhotoFilterDefs intensity={photoSettings.intensity} />
      )}

      {(screen === 'PLAYING_2D' || screen === 'PLAYING_3D') && (
        <div
          ref={viewportRef}
          className="fixed inset-0 bg-[#080C15] overflow-hidden"
          style={{
            filter: photoMode
              ? getPhotoViewportFilterCss(
                  photoSettings.filter,
                  photoSettings.intensity,
                )
              : undefined,
            transform:
              photoMode &&
              screen === 'PLAYING_2D' &&
              photoSettings.zoom > 1.001
                ? `scale(${photoSettings.zoom})`
                : undefined,
            transformOrigin: 'center center',
          }}
        >
          {screen === 'PLAYING_2D' && (
            <Canvas2DGame
              chapter={activeChapter}
              paused={
                Boolean(activeReplay) ||
                paused ||
                photoMode ||
                showChapters ||
                showLeaderboard ||
                showShop ||
                showQuests ||
                showControls ||
                showWorkshop ||
                showBossRush ||
                showComplete
              }
              photoMode={photoMode}
              onRegisterCapturePrep={handleRegisterCapturePrep}
              difficulty={progress.difficulty ?? 'normal'}
              collectedIds={playMode === 'campaign' ? progress.collectedIds : {}}
              totalLumensCount={lumensCount}
              equippedDotSkin={activeDotSkin}
              equippedBgSkin={activeBgSkin}
              savedCheckpoint={playMode === 'campaign' ? currentSave : undefined}
              resetNonce={chapterResetNonce}
              hintAvailable={hintAvailable}
              hintActive={hintActive}
              powerUpInventory={progress.powerUpInventory}
              pendingPowerUpTrigger={pendingPowerUpTrigger}
              controlProfile={activeControlProfile}
              ghostReplay={ghostReplay}
              showGhost={showGhost}
              bossRushModifier={bossRushState?.modifier ?? 'none'}
              speedrunBestMs={speedrunBestMs}
              onActivateInventoryPowerUp={handleActivateInventoryPowerUp}
              onToggleHint={handleToggleHint}
              onCollectItem={handleCollectItem}
              onActivateCheckpoint={handleActivateCheckpoint}
              onPowerUpChange={setPowerUps}
              onProgressChange={setLevelProgress}
              onDoubleJump={handleDoubleJump}
              onPowerUpCollect={handlePowerUpCollect}
              onEnemyDefeated={handleEnemyDefeated}
              onDeath={handleDeath}
              onCompleteChapter={handleComplete2DChapter}
              onElapsedTick={handleElapsedTick}
            />
          )}

          {screen === 'PLAYING_3D' && (
            <Sanctuary3D
              lumensCount={lumensCount}
              deaths={progress.deaths}
              elapsedSeconds={progress.elapsedSeconds}
              muted={muted}
              paused={
                paused ||
                showChapters ||
                showLeaderboard ||
                showShop ||
                showQuests ||
                showControls ||
                showWorkshop ||
                showBossRush ||
                showGalleryModal ||
                showComplete
              }
              photoMode={photoMode}
              photoZoom={photoSettings.zoom}
              photoResetNonce={photoResetNonce}
              equippedDotSkin={activeDotSkin}
              equippedBgSkin={activeBgSkin}
              controlProfile={activeControlProfile}
              capturedPhotos={capturedPhotos}
              collectedShards={progress.sanctuaryShards ?? []}
              onCollectShard={handleCollectSanctuaryShard}
              onOpenPhotoGallery={() => setShowGalleryModal(true)}
              onToggleMute={handleToggleMute}
              onOpenChapters={() => {
                setChaptersInitialTab(undefined);
                setShowChapters(true);
              }}
              onOpenControls={() => setShowControls(true)}
              onJourneyComplete={handleComplete3DChapter}
              onProgressChange={setLevelProgress}
              onRegisterCapturePrep={handleRegisterCapturePrep}
              onPhotoZoomChange={handlePhotoZoomChange}
            />
          )}
        </div>
      )}

      {screen === 'TRANSITION_3D' && (
        <DimensionalTransition
          onFinish={() => {
            setChapterIndex(SANCTUARY_STAGE_INDEX);
            setScreen('PLAYING_3D');
          }}
        />
      )}

      {photoMode &&
        (screen === 'PLAYING_2D' || screen === 'PLAYING_3D') && (
          <PhotoModeOverlay
            stageLabel={
              screen === 'PLAYING_3D'
                ? t.chaptersOverlay.sanctuaryTitle
                : `${formatStageShortLabel(activeChapter)} · ${activeChapter.title}`
            }
            is3D={screen === 'PLAYING_3D'}
            settings={photoSettings}
            capturedPhotos={capturedPhotos}
            shutterFlashActive={shutterFlash}
            onChangeSettings={setPhotoSettings}
            onResetCamera={() => {
              setPhotoResetNonce((n) => n + 1);
              setPhotoSettings((prev) => ({ ...prev, zoom: 1 }));
            }}
            onCapture={() => {
              if (!viewportRef.current) return;
              const stageTitle =
                screen === 'PLAYING_3D'
                  ? t.chaptersOverlay.sanctuaryTitle
                  : `${formatStageShortLabel(activeChapter)} · ${activeChapter.title}`;
              const shot = captureViewportPhoto({
                viewportEl: viewportRef.current,
                stageLabel: stageTitle,
                settings:
                  screen === 'PLAYING_3D'
                    ? { ...photoSettings, zoom: 1 }
                    : photoSettings,
                prepareRender: capturePrepRef.current,
              });
              if (!shot) return;
              soundEngine.unlock();
              soundEngine.playPhotoShutter();
              setShutterFlash(true);
              if (shutterTimerRef.current !== null) {
                window.clearTimeout(shutterTimerRef.current);
              }
              shutterTimerRef.current = window.setTimeout(() => {
                setShutterFlash(false);
              }, 180);
              setCapturedPhotos((prev) => [shot, ...prev].slice(0, 6));
            }}
            onDeletePhoto={(id) =>
              setCapturedPhotos((prev) => prev.filter((p) => p.id !== id))
            }
            onExit={() => setPhotoMode(false)}
          />
        )}

      {paused &&
        !photoMode &&
        !showChapters &&
        !showLeaderboard &&
        !showShop &&
        !showQuests &&
        !showControls &&
        (screen === 'PLAYING_2D' || screen === 'PLAYING_3D') && (
          <ChapterOverlay
            mode="pause"
            highestUnlocked={progress.highestUnlockedChapter}
            currentChapterIndex={chapterIndex}
            score={progress.score}
            lumensCount={lumensCount}
            deaths={progress.deaths}
            elapsedSeconds={progress.elapsedSeconds}
            chapterElapsedSeconds={progress.chapterElapsedSeconds}
            checkpointLabel={checkpointLabel}
            dailyQuestsCompleted={dailyQuestsCompleted}
            leaderboard={leaderboard}
            progress={progress}
            onSelectChapter={handleSelectChapter}
            onUnlockAll={handleUnlockAll}
            onResume={() => {
              setPhotoMode(false);
              setPaused(false);
            }}
            onOpenPhotoMode={() => {
              soundEngine.unlock();
              setPhotoSettings((prev) => ({
                ...prev,
                zoom: 1,
                hideUi: false,
              }));
              setPhotoMode(true);
            }}
            onRestartChapter={
              screen === 'PLAYING_2D' ? handleRestartCurrentChapter : undefined
            }
            onOpenQuests={handleOpenQuests}
            onOpenShop={handleOpenShop}
            onOpenChapters={() => {
              setChaptersInitialTab(undefined);
              setShowChapters(true);
            }}
            onOpenControls={() => setShowControls(true)}
            onOpenLeaderboard={() => handleOpenLeaderboard()}
            onReturnTitle={() => {
              setPhotoMode(false);
              setPaused(false);
              setScreen('TITLE');
            }}
            onRestartJourney={handleStartNew}
            onClose={() => {
              setPhotoMode(false);
              setPaused(false);
            }}
          />
        )}

      {showChapters && (
        <ChapterOverlay
          mode="chapters"
          initialTab={chaptersInitialTab}
          highestUnlocked={progress.highestUnlockedChapter}
          currentChapterIndex={chapterIndex}
          score={progress.score}
          lumensCount={lumensCount}
          deaths={progress.deaths}
          elapsedSeconds={progress.elapsedSeconds}
          leaderboard={leaderboard}
          progress={progress}
          onSelectChapter={handleSelectChapter}
          onUnlockAll={handleUnlockAll}
          onWatchIntro={handleWatchIntro}
          onWatchMonarchFinale={handleWatchMonarchFinale}
          onResume={() => {
            setShowChapters(false);
            setPaused(false);
          }}
          onOpenLeaderboard={() => handleOpenLeaderboard()}
          onReturnTitle={() => {
            setShowChapters(false);
            setPaused(false);
            setScreen('TITLE');
          }}
          onRestartJourney={handleStartNew}
          onClose={() => {
            setShowChapters(false);
            setPaused(false);
          }}
        />
      )}

      {showComplete && !showLeaderboard && (
        <ChapterOverlay
          mode="complete"
          completeVariant={completeVariant}
          highestUnlocked={progress.highestUnlockedChapter}
          currentChapterIndex={chapterIndex}
          score={progress.score}
          lumensCount={lumensCount}
          deaths={progress.deaths}
          elapsedSeconds={progress.elapsedSeconds}
          leaderboard={leaderboard}
          progress={progress}
          recentAchievementIds={recentCompleteAchievements}
          onSelectChapter={handleSelectChapter}
          onUnlockAll={handleUnlockAll}
          onWatchMonarchFinale={handleWatchMonarchFinale}
          onResume={() => setShowComplete(false)}
          onOpenLeaderboard={() =>
            handleOpenLeaderboard(
              completeVariant === 'folded_canvas'
                ? MAX_STAGE_INDEX
                : completeVariant === 'fifth_axis'
                  ? 96
                  : completeVariant === 'unwritten_margin'
                    ? 84
                    : completeVariant === 'sovereign_crown'
                      ? 72
                      : completeVariant === 'ascension'
                        ? 47
                        : completeVariant === 'monarch'
                          ? 27
                          : SANCTUARY_STAGE_INDEX,
            )
          }
          onReturnTitle={() => {
            setShowComplete(false);
            setScreen('TITLE');
          }}
          onRestartJourney={() => {
            setShowComplete(false);
            handleStartNew();
          }}
          onClose={() => setShowComplete(false)}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal
          leaderboard={leaderboard}
          initialChapterIndex={leaderboardInitialIdx}
          highestUnlocked={progress.highestUnlockedChapter}
          highlightEntryId={lastRecordedEntryId}
          availableReplayIds={availableReplayIds}
          onWatchReplay={handleWatchReplay}
          onRaceGhost={handleRaceGhost}
          onRaceLocalEntry={handleRaceLocalEntry}
          onSelectChapter={(idx) => handleSelectChapter(idx)}
          onClearChapter={handleClearChapterLeaderboard}
          onClose={() => {
            setShowLeaderboard(false);
            setPaused(false);
          }}
        />
      )}

      {activeReplay && replayChapterDef && (
        <div className="fixed inset-0 z-40 bg-[#080C15]">
          <Canvas2DGame
            chapter={replayChapterDef}
            paused={false}
            difficulty={activeReplay.data.difficulty}
            collectedIds={{}}
            totalLumensCount={lumensCount}
            equippedDotSkin={activeReplay.data.equippedDotSkin}
            equippedBgSkin={activeReplay.data.equippedBgSkin}
            replayData={activeReplay.data}
            replayRank={activeReplay.rank}
            onCloseReplay={handleCloseReplay}
            onCollectItem={() => {}}
            onActivateCheckpoint={() => {}}
            onPowerUpChange={() => {}}
            onDeath={() => {}}
            onCompleteChapter={() => {}}
            onElapsedTick={() => {}}
          />
        </div>
      )}

      {showQuests && (
        <DailyQuestsModal
          questState={normalizedDailyQuests}
          lumenBalance={progress.lumenBalance ?? 0}
          onOpenShop={handleOpenShop}
          onClose={() => {
            setShowQuests(false);
            if (screen === 'PLAYING_2D') setPaused(false);
          }}
        />
      )}

      {showShop && (
        <ShopModal
          lumenBalance={progress.lumenBalance ?? 0}
          ownedSkins={progress.ownedSkins ?? []}
          equippedDotSkin={progress.equippedDotSkin ?? null}
          equippedBgSkin={progress.equippedBgSkin ?? null}
          randomizeOnStart={Boolean(progress.randomizeSkinsOnStart)}
          act3Completed={isAct3TrulyCompleted(progress.completedChapterIds)}
          powerUpInventory={progress.powerUpInventory}
          equippedStartingPowerUp={progress.equippedStartingPowerUp ?? null}
          canActivatePowerUpNow={screen === 'PLAYING_2D'}
          onBuySkin={handleBuySkin}
          onEquipSkin={handleEquipSkin}
          onRandomizeSkins={handleRandomizeSkins}
          onToggleRandomizeOnStart={handleToggleRandomizeOnStart}
          onBuyPowerUp={handleBuyPowerUp}
          onEquipStartingPowerUp={handleEquipStartingPowerUp}
          onActivatePowerUpNow={(kind) => {
            handleActivateInventoryPowerUp(kind);
            if (screen === 'PLAYING_2D') setPaused(false);
          }}
          onPreviewSkinChange={handlePreviewSkinChange}
          onClose={() => {
            setPreviewSkins({ dot: null, background: null });
            setShowShop(false);
            if (screen === 'PLAYING_2D') setPaused(false);
          }}
        />
      )}

      {showControls && (
        <ControlsManagerModal
          store={controlsStore}
          onChangeStore={handleChangeControlsStore}
          onClose={() => {
            setShowControls(false);
            if (screen === 'PLAYING_2D') setPaused(false);
          }}
        />
      )}

      {showWorkshop && (
        <LevelEditorModal
          onPlayDraft={handlePlayCustomDraft}
          onClose={() => setShowWorkshop(false)}
        />
      )}

      {showBossRush && (
        <BossRushModal
          bestBossRushMs={progress.bossRushBestMs}
          dailyTrialBests={progress.dailyTrialBests}
          initialTab={bossRushInitialTab}
          lastRushSummary={lastBossRushSummary}
          onStartBossRush={handleStartBossRush}
          onStartDailyTrial={handleStartDailyTrial}
          onClose={() => setShowBossRush(false)}
        />
      )}

      {specialBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] w-fit max-w-[calc(100vw-1.5rem)] flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#0D1321]/95 border border-sky-400/50 text-xs text-slate-100 shadow-2xl"
        >
          <div>
            <div className="font-semibold text-sky-300">{specialBanner.title}</div>
            <div className="text-[11px] font-mono tabular-nums text-slate-300">
              {specialBanner.subtitle}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSpecialBanner(null)}
            className="text-slate-400 hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {showGalleryModal && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/80 p-3 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl bg-[#0D1321] border border-white/15 p-4 sm:p-6 shadow-2xl my-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-amber-300/80">
                  3D Sanctuary West Pavilion
                </p>
                <h2 className="font-display text-2xl font-semibold text-white mt-0.5">
                  Photo Mode Gallery
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGalleryModal(false)}
                className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Close
              </button>
            </div>
            {capturedPhotos.length === 0 ? (
              <div className="mt-4 py-12 text-center border border-dashed border-white/15 rounded-xl text-xs text-slate-400">
                No Photo Mode captures yet. Open Pause → Photo Mode and snap scenic shots to hang them on the Sanctuary easels!
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
                {capturedPhotos.map((shot) => (
                  <div
                    key={shot.id}
                    className="rounded-xl bg-white/[0.04] border border-white/15 overflow-hidden"
                  >
                    <img
                      src={shot.dataUrl}
                      alt={shot.stageLabel}
                      className="w-full h-40 object-cover"
                    />
                    <div className="px-3 py-2 flex items-center justify-between gap-2 text-xs">
                      <span className="text-white font-medium truncate">
                        {shot.stageLabel}
                      </span>
                      <span className="text-slate-400 text-[11px] shrink-0">
                        {shot.filter}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
