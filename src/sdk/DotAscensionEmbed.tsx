import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Canvas2DGame, type PendingPowerUpTrigger } from '../game/Canvas2DGame';
import { formatRunTime } from '../game/leaderboard';
import { CHAPTERS, TOTAL_LUMENS, formatStageShortLabel } from '../game/levels';
import { Sanctuary3D } from '../game/Sanctuary3D';
import { resolveThemeWithSkins } from '../game/skins';
import {
  EMPTY_ACTIVE_POWERUPS,
  SHOP_POWERUPS,
} from '../game/powerUps';
import {
  SANCTUARY_STAGE_INDEX,
  type ActivePowerUpState,
  type ChapterCheckpointSave,
  type ChapterDef,
  type CollectibleKind,
  type GameDifficulty,
  type LevelProgressState,
} from '../game/types';
import { defineCustomLevel } from './levelSchema';
import type {
  CustomLevelInput,
  DotAscensionEventMap,
  DotAscensionEventName,
  DotAscensionSDKOptions,
  DotAscensionState,
} from './types';

export interface DotAscensionEmbedProps extends DotAscensionSDKOptions {
  className?: string;
  style?: React.CSSProperties;
  onEvent?: <K extends DotAscensionEventName>(
    event: K,
    payload: DotAscensionEventMap[K],
  ) => void;
  onReady?: (payload: DotAscensionEventMap['ready']) => void;
  onStageLoaded?: (payload: DotAscensionEventMap['stageLoaded']) => void;
  onCollect?: (payload: DotAscensionEventMap['collect']) => void;
  onCheckpoint?: (payload: DotAscensionEventMap['checkpoint']) => void;
  onDoubleJump?: (payload: DotAscensionEventMap['doubleJump']) => void;
  onPowerUpChange?: (payload: DotAscensionEventMap['powerUpChange']) => void;
  onEnemyDefeated?: (payload: DotAscensionEventMap['enemyDefeated']) => void;
  onDeath?: (payload: DotAscensionEventMap['death']) => void;
  onStageComplete?: (payload: DotAscensionEventMap['stageComplete']) => void;
  onProgress?: (payload: DotAscensionEventMap['progress']) => void;
  onStateChange?: (payload: DotAscensionState) => void;
  /** Internal trigger used by imperative DotAscensionSDK for restart/power-ups */
  _restartNonce?: number;
  _pendingPowerUp?: PendingPowerUpTrigger | null;
}

function isFullChapterDef(
  val: ChapterDef | CustomLevelInput,
): val is ChapterDef {
  return (
    typeof (val as ChapterDef).worldWidth === 'number' &&
    Array.isArray((val as ChapterDef).switches) &&
    typeof (val as ChapterDef).theme === 'object' &&
    Boolean((val as ChapterDef).abilities)
  );
}

export const DotAscensionEmbed: React.FC<DotAscensionEmbedProps> = ({
  chapterIndex = 0,
  customLevel = null,
  difficulty = 'normal',
  dotSkinId = null,
  bgSkinId = null,
  themeOverrides = null,
  controlProfile,
  paused = false,
  showHud = true,
  hintActive: hintActiveProp,
  muted: mutedProp,
  replayData = null,
  className = '',
  style,
  _restartNonce = 0,
  _pendingPowerUp = null,
  onEvent,
  onReady,
  onStageLoaded,
  onCollect,
  onCheckpoint,
  onDoubleJump,
  onPowerUpChange,
  onEnemyDefeated,
  onDeath,
  onStageComplete,
  onProgress,
  onStateChange,
}) => {
  const [collectedIds, setCollectedIds] = useState<Record<string, boolean>>({});
  const [score, setScore] = useState(0);
  const [deaths, setDeaths] = useState(0);
  const [lumensCollected, setLumensCollected] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [localResetNonce, setLocalResetNonce] = useState(0);
  const [savedCheckpoint, setSavedCheckpoint] = useState<
    ChapterCheckpointSave | undefined
  >(undefined);
  const [localHintActive, setLocalHintActive] = useState(false);
  const [activePowerUps, setActivePowerUps] = useState<ActivePowerUpState>(
    EMPTY_ACTIVE_POWERUPS,
  );
  const [progressState, setProgressState] = useState<LevelProgressState | null>(
    null,
  );
  const [localMuted, setLocalMuted] = useState(() => soundEngine.isMuted());

  const resolvedChapter = useMemo<ChapterDef>(() => {
    let base: ChapterDef;
    if (customLevel) {
      base = isFullChapterDef(customLevel)
        ? customLevel
        : defineCustomLevel(customLevel);
    } else {
      const found = CHAPTERS.find((c) => c.index === chapterIndex) ?? CHAPTERS[0];
      base = found;
    }
    if (!themeOverrides) return base;
    return {
      ...base,
      theme: {
        ...base.theme,
        ...themeOverrides,
      },
    };
  }, [chapterIndex, customLevel, themeOverrides]);

  const is3DSanctuary =
    !customLevel && chapterIndex === SANCTUARY_STAGE_INDEX && !replayData;

  const effectiveHintActive =
    hintActiveProp !== undefined ? hintActiveProp : localHintActive;
  const effectiveMuted = mutedProp !== undefined ? mutedProp : localMuted;

  useEffect(() => {
    if (mutedProp !== undefined) {
      soundEngine.setMuted(mutedProp);
      setLocalMuted(mutedProp);
    }
  }, [mutedProp]);

  const emit = useCallback(
    <K extends DotAscensionEventName>(
      name: K,
      payload: DotAscensionEventMap[K],
    ) => {
      onEvent?.(name, payload);
      switch (name) {
        case 'ready':
          onReady?.(payload as DotAscensionEventMap['ready']);
          break;
        case 'stageLoaded':
          onStageLoaded?.(payload as DotAscensionEventMap['stageLoaded']);
          break;
        case 'collect':
          onCollect?.(payload as DotAscensionEventMap['collect']);
          break;
        case 'checkpoint':
          onCheckpoint?.(payload as DotAscensionEventMap['checkpoint']);
          break;
        case 'doubleJump':
          onDoubleJump?.(payload as DotAscensionEventMap['doubleJump']);
          break;
        case 'powerUpChange':
          onPowerUpChange?.(payload as DotAscensionEventMap['powerUpChange']);
          break;
        case 'enemyDefeated':
          onEnemyDefeated?.(payload as DotAscensionEventMap['enemyDefeated']);
          break;
        case 'death':
          onDeath?.(payload as DotAscensionEventMap['death']);
          break;
        case 'stageComplete':
          onStageComplete?.(payload as DotAscensionEventMap['stageComplete']);
          break;
        case 'progress':
          onProgress?.(payload as DotAscensionEventMap['progress']);
          break;
        case 'stateChange':
          onStateChange?.(payload as DotAscensionState);
          break;
        default:
          break;
      }
    },
    [
      onEvent,
      onReady,
      onStageLoaded,
      onCollect,
      onCheckpoint,
      onDoubleJump,
      onPowerUpChange,
      onEnemyDefeated,
      onDeath,
      onStageComplete,
      onProgress,
      onStateChange,
    ],
  );

  const snapshotState: DotAscensionState = useMemo(
    () => ({
      mounted: true,
      paused,
      chapterIndex: resolvedChapter.index,
      chapterTitle: resolvedChapter.title,
      act: resolvedChapter.act,
      difficulty: difficulty as GameDifficulty,
      score,
      deaths,
      lumensCollected,
      elapsedSeconds,
      dotSkinId,
      bgSkinId,
      activePowerUps,
      progress: progressState,
      lastCheckpointId: savedCheckpoint?.checkpointId ?? null,
      is3DSanctuary,
    }),
    [
      paused,
      resolvedChapter.index,
      resolvedChapter.title,
      resolvedChapter.act,
      difficulty,
      score,
      deaths,
      lumensCollected,
      elapsedSeconds,
      dotSkinId,
      bgSkinId,
      activePowerUps,
      progressState,
      savedCheckpoint?.checkpointId,
      is3DSanctuary,
    ],
  );

  const readyFiredRef = useRef(false);
  useEffect(() => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      emit('ready', { version: '1.0.0', state: snapshotState });
    }
  }, [emit, snapshotState]);

  useEffect(() => {
    emit('stateChange', snapshotState);
  }, [emit, snapshotState]);

  // Reset per-stage transient state when switching stages
  const stageSignature = `${resolvedChapter.index}:${resolvedChapter.title}`;
  useEffect(() => {
    setSavedCheckpoint(undefined);
    setElapsedSeconds(0);
    setDeaths(0);
    setLocalHintActive(false);
    emit('stageLoaded', {
      chapterIndex: resolvedChapter.index,
      chapter: resolvedChapter,
    });
  }, [stageSignature, emit, resolvedChapter]);

  const handleCollectItem = useCallback(
    (id: string, kind: CollectibleKind, points: number) => {
      setCollectedIds((prev) => {
        if (prev[id]) return prev;
        const next = { ...prev, [id]: true };
        const nextScore = score + points;
        const nextLumens = kind === 'lumen' ? lumensCollected + 1 : lumensCollected;
        setScore(nextScore);
        if (kind === 'lumen') setLumensCollected(nextLumens);
        emit('collect', {
          id,
          kind,
          points,
          score: nextScore,
          lumensCollected: nextLumens,
        });
        return next;
      });
    },
    [score, lumensCollected, emit],
  );

  const handleActivateCheckpoint = useCallback(
    (checkpointId: string, activatedSwitchIds: string[]) => {
      setSavedCheckpoint({ checkpointId, activatedSwitchIds });
      emit('checkpoint', { checkpointId, activatedSwitchIds });
    },
    [emit],
  );

  const handlePowerUpChange = useCallback(
    (next: ActivePowerUpState) => {
      setActivePowerUps(next);
      emit('powerUpChange', next);
    },
    [emit],
  );

  const handleProgressChange = useCallback(
    (next: LevelProgressState) => {
      setProgressState(next);
      emit('progress', next);
    },
    [emit],
  );

  const handleDeath = useCallback(() => {
    setDeaths((d) => {
      const next = d + 1;
      emit('death', { chapterIndex: resolvedChapter.index, deaths: next });
      return next;
    });
  }, [emit, resolvedChapter.index]);

  const handleElapsedTick = useCallback((dt: number) => {
    setElapsedSeconds((t) => t + dt);
  }, []);

  const handleRestartStage = useCallback(() => {
    setSavedCheckpoint(undefined);
    setElapsedSeconds(0);
    setDeaths(0);
    setLocalResetNonce((n) => n + 1);
  }, []);

  const resolvedTheme = useMemo(
    () => resolveThemeWithSkins(resolvedChapter.theme, dotSkinId, bgSkinId),
    [resolvedChapter.theme, dotSkinId, bgSkinId],
  );

  const combinedResetNonce = _restartNonce + localResetNonce;
  const stageBadge =
    resolvedChapter.index >= 0
      ? formatStageShortLabel(resolvedChapter)
      : 'SDK Stage';

  const activePowerUpList = useMemo(
    () =>
      SHOP_POWERUPS.map((pu) => {
        const rem =
          pu.id === 'speed'
            ? activePowerUps.speedRemaining
            : pu.id === 'invincible'
              ? activePowerUps.invincibleRemaining
              : pu.id === 'magnet'
                ? activePowerUps.magnetRemaining
                : pu.id === 'beacon'
                  ? activePowerUps.beaconRemaining
                  : pu.id === 'feather'
                    ? activePowerUps.featherRemaining
                    : pu.id === 'shield'
                      ? activePowerUps.shieldRemaining
                      : pu.id === 'time_dilation'
                        ? activePowerUps.timeDilationRemaining
                        : 0;
        return { def: pu, remaining: rem };
      }).filter((item) => item.remaining > 0),
    [activePowerUps],
  );

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#080C15] ${className}`}
      style={style}
    >
      {is3DSanctuary ? (
        <Sanctuary3D
          lumensCount={lumensCollected}
          deaths={deaths}
          elapsedSeconds={elapsedSeconds}
          muted={effectiveMuted}
          equippedDotSkin={dotSkinId}
          equippedBgSkin={bgSkinId}
          controlProfile={controlProfile}
          onToggleMute={() => {
            const next = !effectiveMuted;
            soundEngine.setMuted(next);
            setLocalMuted(next);
          }}
          onOpenChapters={() => {}}
          onJourneyComplete={() =>
            emit('stageComplete', {
              chapterIndex: resolvedChapter.index,
              score,
              deaths,
              elapsedSeconds,
            })
          }
          onProgressChange={handleProgressChange}
        />
      ) : (
        <Canvas2DGame
          chapter={resolvedChapter}
          paused={paused}
          difficulty={difficulty}
          collectedIds={collectedIds}
          totalLumensCount={lumensCollected}
          equippedDotSkin={dotSkinId}
          equippedBgSkin={bgSkinId}
          savedCheckpoint={savedCheckpoint}
          resetNonce={combinedResetNonce}
          hintAvailable={!is3DSanctuary}
          hintActive={effectiveHintActive}
          pendingPowerUpTrigger={_pendingPowerUp}
          controlProfile={controlProfile}
          replayData={replayData}
          embedded={true}
          onToggleHint={() => setLocalHintActive((h) => !h)}
          onCollectItem={handleCollectItem}
          onActivateCheckpoint={handleActivateCheckpoint}
          onPowerUpChange={handlePowerUpChange}
          onProgressChange={handleProgressChange}
          onDoubleJump={() =>
            emit('doubleJump', { chapterIndex: resolvedChapter.index })
          }
          onPowerUpCollect={() =>
            emit('powerUpCollect', { chapterIndex: resolvedChapter.index })
          }
          onEnemyDefeated={() =>
            emit('enemyDefeated', { chapterIndex: resolvedChapter.index })
          }
          onDeath={handleDeath}
          onCompleteChapter={(replayDraft) =>
            emit('stageComplete', {
              chapterIndex: resolvedChapter.index,
              score,
              deaths,
              elapsedSeconds,
              replayDraft,
            })
          }
          onElapsedTick={handleElapsedTick}
        />
      )}

      {/* Compact SDK HUD Strip (scoped inside the embedded container) */}
      {showHud && !is3DSanctuary && (
        <div
          className={`pointer-events-none absolute top-2.5 inset-x-3 z-20 flex items-center justify-between gap-2 text-xs ${
            resolvedTheme.isLightBg ? 'text-slate-900' : 'text-slate-100'
          }`}
        >
          <div
            className={`pointer-events-auto flex items-center gap-2.5 px-3 py-1.5 rounded-lg border backdrop-blur-md ${
              resolvedTheme.isLightBg
                ? 'bg-[#F8F4EA]/90 border-slate-900/15'
                : 'bg-[#090F1D]/85 border-white/15'
            }`}
          >
            <span className="font-semibold whitespace-nowrap">{stageBadge}</span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span className="truncate max-w-[140px] sm:max-w-[220px] opacity-85">
              {resolvedChapter.title}
            </span>
          </div>

          <div
            className={`pointer-events-auto flex items-center gap-3 px-3 py-1.5 rounded-lg border font-mono tabular-nums backdrop-blur-md ${
              resolvedTheme.isLightBg
                ? 'bg-[#F8F4EA]/90 border-slate-900/15'
                : 'bg-[#090F1D]/85 border-white/15'
            }`}
          >
            <span>
              Lumens {lumensCollected}/{TOTAL_LUMENS}
            </span>
            <span>Score {score}</span>
            <span className="hidden sm:inline">Deaths {deaths}</span>
            <span className="hidden sm:inline">
              {formatRunTime(elapsedSeconds)}
            </span>
            <button
              type="button"
              onClick={handleRestartStage}
              className="font-sans text-[11px] font-medium px-2 py-0.5 rounded border border-current/25 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              Restart
            </button>
            <button
              type="button"
              onClick={() => setLocalHintActive((h) => !h)}
              aria-pressed={effectiveHintActive}
              className={`font-sans text-[11px] font-medium px-2 py-0.5 rounded border transition-colors cursor-pointer whitespace-nowrap ${
                effectiveHintActive
                  ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                  : 'border-current/25 hover:bg-white/10'
              }`}
            >
              Hint
            </button>
          </div>
        </div>
      )}

      {showHud && activePowerUpList.length > 0 && !is3DSanctuary && (
        <div className="pointer-events-none absolute top-12 left-3 z-20 flex flex-wrap gap-1.5">
          {activePowerUpList.map(({ def, remaining }) => (
            <span
              key={def.id}
              className="px-2 py-1 rounded bg-[#090F1D]/85 border border-white/15 font-mono tabular-nums text-[11px] text-slate-100"
            >
              {def.shortLabel} {remaining.toFixed(1)}s
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
