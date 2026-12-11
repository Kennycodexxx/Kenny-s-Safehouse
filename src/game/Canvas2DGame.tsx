import React, { useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { ControlIconGlyph } from '../components/ControlIconGlyph';
import { LevelTitleCard } from '../components/LevelTitleCard';
import {
  ReplayOverlay,
  type ReplayPlaybackSpeed,
} from '../components/ReplayOverlay';
import {
  computeAnchoredStyle,
  createDefaultControlsStore,
  formatKeyBindingsSummary,
  getActiveControlProfile,
  getControlAccentClasses,
  getControlShapeClass,
  type ControlProfile,
} from './controlsConfig';
import { InkBlob } from './InkBlob';
import { useTranslation } from './i18n';
import {
  createDistortion4DController,
  type Distortion4DController,
} from './distortion4DShader';
import {
  computeActShiftedGradient,
  createInkShaderBackground,
  type InkShaderBackgroundController,
} from './inkShaderBackground';
import { computePortalProximity, renderStagePortal } from './portalRenderer';
import { computeContextualHintPlan, renderContextualHint } from './hintGuide';
import {
  clearBgLandingState,
  createBgLandingState,
  renderBgLandingEffects,
  renderPremiumBgAtmosphere,
  spawnBgLandingEffect,
  updateBgLandingEffects,
} from './backgroundFx';
import {
  EMPTY_ACTIVE_POWERUPS,
  getPowerUpInventoryCount,
  getShopPowerUpById,
  SHOP_POWERUPS,
  TIME_DILATION_SLOW_FACTOR,
  VOID_BLINK_DISTANCE_PX,
} from './powerUps';
import {
  encodeReplayFlags,
  sampleReplayFrame,
  trimReplayBuffer,
  type ChapterReplayData,
  type ChapterReplayDraft,
  type ReplayEvent,
  type ReplayFrameTuple,
} from './replay';
import {
  getShopSkinById,
  getSovereignAuraPalette,
  isAscendedSovereignSkin,
  isDarkCoreSovereignSkin,
  resolveThemeWithSkins,
} from './skins';
import { renderSovereignRings2D } from './sovereignRings';
import {
  getDifficultyConfig,
  getGravityBasis,
  type ActivePowerUpState,
  type ChapterCheckpointSave,
  type ChapterDef,
  type CollectibleKind,
  type FoldCreaseDef,
  type GameDifficulty,
  type GravityQuad,
  type LevelObjectiveMarker,
  type LevelProgressState,
  type NpcDef,
  type PlatformDef,
  type PowerUpKind,
} from './types';

export type BossRushModifier =
  | 'none'
  | 'glass_ink'
  | 'hyper_pace'
  | 'folded_arena';

export interface PendingPowerUpTrigger {
  kind: PowerUpKind;
  duration: number;
  nonce: number;
}

interface Canvas2DGameProps {
  chapter: ChapterDef;
  paused: boolean;
  difficulty?: GameDifficulty;
  collectedIds: Record<string, boolean>;
  totalLumensCount?: number;
  equippedDotSkin?: string | null;
  equippedBgSkin?: string | null;
  savedCheckpoint?: ChapterCheckpointSave;
  resetNonce?: number;
  hintAvailable?: boolean;
  hintActive?: boolean;
  powerUpInventory?: Partial<Record<PowerUpKind, number>>;
  pendingPowerUpTrigger?: PendingPowerUpTrigger | null;
  controlProfile?: ControlProfile;
  replayData?: ChapterReplayData | null;
  replayRank?: number | null;
  ghostReplay?: ChapterReplayData | null;
  showGhost?: boolean;
  bossRushModifier?: BossRushModifier;
  speedrunBestMs?: number | null;
  embedded?: boolean;
  photoMode?: boolean;
  onRegisterCapturePrep?: (fn: (() => void) | null) => void;
  onCloseReplay?: () => void;
  onActivateInventoryPowerUp?: (kind: PowerUpKind) => void;
  onToggleHint?: () => void;
  onCollectItem: (id: string, kind: CollectibleKind, points: number) => void;
  onActivateCheckpoint: (
    checkpointId: string,
    activatedSwitchIds: string[],
  ) => void;
  onPowerUpChange: (state: ActivePowerUpState) => void;
  onProgressChange?: (state: LevelProgressState) => void;
  onDoubleJump?: () => void;
  onPowerUpCollect?: () => void;
  onEnemyDefeated?: () => void;
  onDeath: () => void;
  onCompleteChapter: (replayDraft?: ChapterReplayDraft) => void;
  onElapsedTick: (dt: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface DotSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  kind: 'ink' | 'light';
  color: string;
  glowColor: string;
  gravity: number;
  rot: number;
  rotSpeed: number;
}

interface InkTrailNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  baseRadius: number;
  squashX: number;
  squashY: number;
  angle: number;
  angVel: number;
  strokeId: number;
  kind: 'jump' | 'double_jump' | 'spring' | 'speed';
  inkColor: string;
  rimColor: string;
  isEcho: boolean;
  wobbleSeed: number;
  curlSign: number;
  dragScale: number;
}

interface MoveSmearNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  strokeId: number;
  inkColor: string;
  bleedColor: string;
  grounded: boolean;
}

interface TrailEnvPhysics {
  gravity: number;
  drag: number;
  curlStrength: number;
  swirlFreq: number;
  windX: number;
  diffusionRate: number;
  spinRate: number;
  curlBias: number;
  lifeScale: number;
}

function getChapterTrailPhysics(
  chapterIndex: number,
  isPlaneB: boolean,
): TrailEnvPhysics {
  if (chapterIndex === 0) {
    // Chapter I (Flat Town): Wet sumi-e ink sags gently under gravity and blooms on parchment
    return {
      gravity: 135,
      drag: 4.1,
      curlStrength: 24,
      swirlFreq: 2.6,
      windX: 8,
      diffusionRate: 10.5,
      spinRate: 1.4,
      curlBias: 1,
      lifeScale: 1.12,
    };
  }
  if (chapterIndex === 1) {
    // Chapter II (Vector Gorge): Light aerodynamic slipstream caught by canyon updraft shear
    return {
      gravity: -38,
      drag: 2.3,
      curlStrength: 86,
      swirlFreq: 5.4,
      windX: -26,
      diffusionRate: 6.5,
      spinRate: 4.2,
      curlBias: 1,
      lifeScale: 1.22,
    };
  }
  if (chapterIndex === 2) {
    // Chapter III (Folded Blueprint): Dual-plane phase polarity flips swirl handedness & thermal drift
    const dir = isPlaneB ? -1 : 1;
    return {
      gravity: isPlaneB ? -34 : 34,
      drag: 3.2,
      curlStrength: 74,
      swirlFreq: 4.5,
      windX: -18 * dir,
      diffusionRate: 8.2,
      spinRate: 3.8 * dir,
      curlBias: dir,
      lifeScale: 1.2,
    };
  }
  if (chapterIndex === 3) {
    // Chapter IV (Parallax Tear): Thick abyssal air slows drifts, then silhouettes float upward like ember ash
    return {
      gravity: -58,
      drag: 3.9,
      curlStrength: 92,
      swirlFreq: 3.5,
      windX: 12,
      diffusionRate: 12.2,
      spinRate: 3.1,
      curlBias: 1,
      lifeScale: 1.3,
    };
  }
  if (chapterIndex === 9 || chapterIndex === 10) {
    // Act V (Unwritten Margin) & Act VI (Fifth Axis): High-energy harmonic ribbon curl
    const dir = isPlaneB ? -1 : 1;
    const isSingularity = chapterIndex === 10;
    return {
      gravity: isSingularity ? -18 : -10,
      drag: isSingularity ? 1.85 : 2.1,
      curlStrength: isSingularity ? 158 : 138,
      swirlFreq: isSingularity ? 8.6 : 7.6,
      windX: 0,
      diffusionRate: isSingularity ? 15.8 : 14.0,
      spinRate: (isSingularity ? 8.2 : 6.8) * dir,
      curlBias: dir,
      lifeScale: isSingularity ? 1.48 : 1.38,
    };
  }
  if (chapterIndex === 5 || chapterIndex === 6 || chapterIndex === 7 || chapterIndex === 8) {
    // Act II–IV (Hyper-Projection / Dominion / Sovereign Continuum): 4D helical shear coils ribbons
    const dir = isPlaneB ? -1 : 1;
    const isApex = chapterIndex >= 6;
    const isSovereign = chapterIndex >= 7;
    return {
      gravity: isSovereign ? -20 : isApex ? -24 : -16,
      drag: isSovereign ? 2.0 : isApex ? 2.2 : 2.5,
      curlStrength: isSovereign ? 144 : isApex ? 136 : 122,
      swirlFreq: isSovereign ? 7.8 : isApex ? 7.4 : 6.8,
      windX: 0,
      diffusionRate: isSovereign ? 15.2 : isApex ? 14.8 : 13.8,
      spinRate: (isSovereign ? 7.4 : isApex ? 6.8 : 6.0) * dir,
      curlBias: dir,
      lifeScale: isSovereign ? 1.42 : isApex ? 1.38 : 1.34,
    };
  }
  return {
    gravity: 40,
    drag: 3.2,
    curlStrength: 55,
    swirlFreq: 4.0,
    windX: 0,
    diffusionRate: 8.5,
    spinRate: 2.5,
    curlBias: 1,
    lifeScale: 1.15,
  };
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface SplashRipple {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  maxRadius: number;
  color: string;
}

interface VoidBlinkArc {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
}

interface CrumbleState {
  triggeredAt: number | null;
  brokenAt: number | null;
  dissolveElapsed: number;
}

interface UnstableInkState {
  integrity: number; // 1.0 (solid) -> 0.0 (dissolved)
  dissolvedAt: number | null;
  lastStoodAt: number;
  dripAccum: number;
  tickAccum: number;
}

interface CrystalState {
  cooldownUntil: number;
}

interface SovereignTrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  phase: number;
  floatAmp: number;
  floatFreq: number;
  color: string;
  glowColor: string;
  shape: 'orb' | 'diamond';
}

const DOT_RADIUS = 12;
const GRAVITY = 1480;
const BASE_MOVE_SPEED = 315;
const JUMP_VEL = -575;
const DOUBLE_JUMP_VEL = -535;
const SPRING_VEL = -840;
const COYOTE_TIME = 0.11;
const JUMP_BUFFER_TIME = 0.11;

const CUBE_VERTS: [number, number, number][] = [
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
];
const CUBE_EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

const OCTA_VERTS: [number, number, number][] = [
  [0, 1.35, 0],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
  [0, 0, -1],
  [0, -1.35, 0],
];
const OCTA_EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [5, 1],
  [5, 2],
  [5, 3],
  [5, 4],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 1],
];

function rotateAndProject(
  v: [number, number, number],
  ax: number,
  ay: number,
  scale: number,
  cx: number,
  cy: number,
): [number, number, number] {
  const cosY = Math.cos(ay);
  const sinY = Math.sin(ay);
  const x1 = v[0] * cosY - v[2] * sinY;
  const z1 = v[0] * sinY + v[2] * cosY;

  const cosX = Math.cos(ax);
  const sinX = Math.sin(ax);
  const y2 = v[1] * cosX - z1 * sinX;
  const z2 = v[1] * sinX + z1 * cosX;

  const persp = 4.2 / (4.2 + z2 * 0.45);
  return [cx + x1 * scale * persp, cy + y2 * scale * persp, z2];
}

export const Canvas2DGame: React.FC<Canvas2DGameProps> = ({
  chapter,
  paused,
  difficulty = 'normal',
  collectedIds,
  totalLumensCount = 0,
  equippedDotSkin = null,
  equippedBgSkin = null,
  savedCheckpoint,
  resetNonce = 0,
  hintAvailable = false,
  hintActive = false,
  powerUpInventory,
  pendingPowerUpTrigger = null,
  controlProfile,
  replayData = null,
  replayRank = null,
  ghostReplay = null,
  showGhost = true,
  bossRushModifier = 'none',
  speedrunBestMs = null,
  embedded = false,
  photoMode = false,
  onRegisterCapturePrep,
  onCloseReplay,
  onActivateInventoryPowerUp,
  onToggleHint,
  onCollectItem,
  onActivateCheckpoint,
  onPowerUpChange,
  onProgressChange,
  onDoubleJump,
  onPowerUpCollect,
  onEnemyDefeated,
  onDeath,
  onCompleteChapter,
  onElapsedTick,
}) => {
  const { t } = useTranslation();
  const shaderCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const shaderBgRef = useRef<InkShaderBackgroundController | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const distortionCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeLore, setActiveLore] = useState<string | null>(null);
  const activeLoreRef = useRef<string | null>(null);
  activeLoreRef.current = activeLore;
  const [phasePlaneB, setPhasePlaneB] = useState(false);
  const [canvasFoldedHud, setCanvasFoldedHud] = useState(false);
  const [ghostPaceHud, setGhostPaceHud] = useState<{
    elapsedMs: number;
    deltaMs: number | null;
    bestMs: number | null;
    ghostLabel: string | null;
  } | null>(null);
  const [gravityQuadHud, setGravityQuadHud] = useState<GravityQuad>(
    chapter.initialGravityQuad ?? 0,
  );
  const [inkCastChargesHud, setInkCastChargesHud] = useState(2);
  const [echoStateHud, setEchoStateHud] = useState<'ready' | 'active' | 'cooldown'>('ready');
  const [bossHud, setBossHud] = useState<{
    name: string;
    title: string;
    hp: number;
    maxHp: number;
  } | null>(null);

  const isReplayMode = Boolean(replayData);
  const replayDataRef = useRef<ChapterReplayData | null>(replayData ?? null);
  replayDataRef.current = replayData ?? null;
  const ghostReplayRef = useRef<ChapterReplayData | null>(ghostReplay ?? null);
  ghostReplayRef.current = ghostReplay ?? null;
  const showGhostRef = useRef<boolean>(showGhost);
  showGhostRef.current = showGhost;
  const bossRushModifierRef = useRef<BossRushModifier>(bossRushModifier);
  bossRushModifierRef.current = bossRushModifier;
  const speedrunBestMsRef = useRef<number | null>(speedrunBestMs ?? null);
  speedrunBestMsRef.current = speedrunBestMs ?? null;

  const [replayPlaying, setReplayPlaying] = useState(true);
  const [replaySpeed, setReplaySpeed] = useState<ReplayPlaybackSpeed>(1);
  const [replayTimeMs, setReplayTimeMs] = useState(0);

  const replayPlayingRef = useRef(replayPlaying);
  replayPlayingRef.current = replayPlaying;
  const replaySpeedRef = useRef<ReplayPlaybackSpeed>(replaySpeed);
  replaySpeedRef.current = replaySpeed;
  const replaySeekTargetRef = useRef<number | null>(null);

  const replayDurationMs = useMemo(() => {
    if (!replayData) return 0;
    const lastFrameMs =
      replayData.frames.length > 0
        ? replayData.frames[replayData.frames.length - 1][0]
        : 0;
    return Math.max(Math.round(replayData.durationSeconds * 1000), lastFrameMs);
  }, [replayData]);

  const effectiveDotSkinId = replayData
    ? replayData.equippedDotSkin
    : equippedDotSkin;
  const effectiveBgSkinId = replayData
    ? replayData.equippedBgSkin
    : equippedBgSkin;

  const activeTheme = useMemo(
    () =>
      resolveThemeWithSkins(
        chapter.theme,
        effectiveDotSkinId,
        effectiveBgSkinId,
      ),
    [chapter.theme, effectiveDotSkinId, effectiveBgSkinId],
  );
  const activeThemeRef = useRef(activeTheme);
  activeThemeRef.current = activeTheme;

  const equippedDotSkinRef = useRef(getShopSkinById(effectiveDotSkinId));
  equippedDotSkinRef.current = getShopSkinById(effectiveDotSkinId);

  const equippedBgSkinRef = useRef(getShopSkinById(effectiveBgSkinId));
  equippedBgSkinRef.current = getShopSkinById(effectiveBgSkinId);

  const totalLumensRef = useRef(totalLumensCount);
  totalLumensRef.current = totalLumensCount;

  useEffect(() => {
    shaderBgRef.current?.updateTheme(activeTheme);
  }, [activeTheme]);

  // NPC Dialogue UI state
  const [nearbyNpc, setNearbyNpc] = useState<NpcDef | null>(null);
  const [activeDialogue, setActiveDialogue] = useState<{
    npc: NpcDef;
    lineIndex: number;
  } | null>(null);

  const pausedRef = useRef(paused);
  pausedRef.current = paused || photoMode || activeDialogue !== null;

  const difficultyRef = useRef<GameDifficulty>(difficulty);
  difficultyRef.current = difficulty;

  const hintAvailableRef = useRef(hintAvailable);
  hintAvailableRef.current = hintAvailable;

  const hintActiveRef = useRef(hintActive);
  hintActiveRef.current = hintActive;

  const collectedRef = useRef(collectedIds);
  collectedRef.current = collectedIds;

  const savedCheckpointRef = useRef(savedCheckpoint);
  savedCheckpointRef.current = savedCheckpoint;

  const nearbyNpcRef = useRef<NpcDef | null>(null);
  nearbyNpcRef.current = nearbyNpc;

  const activeDialogueRef = useRef(activeDialogue);
  activeDialogueRef.current = activeDialogue;

  const powerUpInventoryRef = useRef(powerUpInventory);
  powerUpInventoryRef.current = powerUpInventory;

  const pendingPowerUpTriggerRef = useRef<PendingPowerUpTrigger | null>(
    pendingPowerUpTrigger ?? null,
  );
  pendingPowerUpTriggerRef.current = pendingPowerUpTrigger ?? null;
  const lastConsumedTriggerNonceRef = useRef<number>(
    pendingPowerUpTrigger?.nonce ?? 0,
  );

  const effectiveControlProfile = useMemo(
    () =>
      controlProfile ?? getActiveControlProfile(createDefaultControlsStore()),
    [controlProfile],
  );
  const controlProfileRef = useRef(effectiveControlProfile);
  controlProfileRef.current = effectiveControlProfile;

  const callbacksRef = useRef({
    onRegisterCapturePrep,
    onCloseReplay,
    onActivateInventoryPowerUp,
    onToggleHint,
    onCollectItem,
    onActivateCheckpoint,
    onPowerUpChange,
    onProgressChange,
    onDoubleJump,
    onPowerUpCollect,
    onEnemyDefeated,
    onDeath,
    onCompleteChapter,
    onElapsedTick,
  });
  callbacksRef.current = {
    onRegisterCapturePrep,
    onCloseReplay,
    onActivateInventoryPowerUp,
    onToggleHint,
    onCollectItem,
    onActivateCheckpoint,
    onPowerUpChange,
    onProgressChange,
    onDoubleJump,
    onPowerUpCollect,
    onEnemyDefeated,
    onDeath,
    onCompleteChapter,
    onElapsedTick,
  };

  const handleReplayTogglePlay = () => {
    if (!replayData) return;
    if (replayTimeMs >= replayDurationMs - 20) {
      replaySeekTargetRef.current = 0;
      setReplayTimeMs(0);
      setReplayPlaying(true);
      return;
    }
    setReplayPlaying((p) => !p);
  };

  const handleReplaySeek = (timeMs: number) => {
    const clamped = Math.max(0, Math.min(replayDurationMs, Math.round(timeMs)));
    replaySeekTargetRef.current = clamped;
    setReplayTimeMs(clamped);
  };

  const handleReplaySkip = (deltaMs: number) => {
    const clamped = Math.max(
      0,
      Math.min(replayDurationMs, Math.round(replayTimeMs + deltaMs)),
    );
    replaySeekTargetRef.current = clamped;
    setReplayTimeMs(clamped);
  };

  const handleReplayRestart = () => {
    replaySeekTargetRef.current = 0;
    setReplayTimeMs(0);
    setReplayPlaying(true);
  };

  const replayControlsRef = useRef({
    togglePlay: handleReplayTogglePlay,
    skip: handleReplaySkip,
    restart: handleReplayRestart,
  });
  replayControlsRef.current = {
    togglePlay: handleReplayTogglePlay,
    skip: handleReplaySkip,
    restart: handleReplayRestart,
  };

  const [touchMoveVisual, setTouchMoveVisual] = useState<'left' | 'right' | null>(null);
  const rockerRef = useRef<HTMLDivElement | null>(null);
  const touchInputRef = useRef({
    left: false,
    right: false,
    jumpHeld: false,
    jumpJustPressed: false,
    phaseJustPressed: false,
    foldJustPressed: false,
    echoJustPressed: false,
    inkCastJustPressed: false,
    interactJustPressed: false,
    retryJustPressed: false,
  });

  const applyRockerPointer = (clientX: number) => {
    const el = rockerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = clientX - rect.left;
    const mid = rect.width * 0.5;
    const deadzone = Math.min(8, rect.width * 0.06);
    if (relX < mid - deadzone) {
      touchInputRef.current.left = true;
      touchInputRef.current.right = false;
      setTouchMoveVisual((prev) => (prev === 'left' ? prev : 'left'));
    } else if (relX > mid + deadzone) {
      touchInputRef.current.left = false;
      touchInputRef.current.right = true;
      setTouchMoveVisual((prev) => (prev === 'right' ? prev : 'right'));
    } else {
      touchInputRef.current.left = false;
      touchInputRef.current.right = false;
      setTouchMoveVisual((prev) => (prev === null ? prev : null));
    }
  };

  const clearRockerPointer = () => {
    touchInputRef.current.left = false;
    touchInputRef.current.right = false;
    setTouchMoveVisual((prev) => (prev === null ? prev : null));
  };

  useEffect(() => {
    setActiveLore(null);
    setPhasePlaneB(false);
    setCanvasFoldedHud(false);
    setGhostPaceHud(null);
    setGravityQuadHud(chapter.initialGravityQuad ?? 0);
    setInkCastChargesHud(2);
    setEchoStateHud('ready');
    setBossHud(
      chapter.bossEncounter
        ? {
            name: chapter.bossEncounter.name,
            title: chapter.bossEncounter.title,
            hp: chapter.bossEncounter.maxHp,
            maxHp: chapter.bossEncounter.maxHp,
          }
        : null,
    );
    setNearbyNpc(null);
    setActiveDialogue(null);
    setTouchMoveVisual(null);
    setReplayPlaying(true);
    setReplaySpeed(1);
    setReplayTimeMs(0);
    replaySeekTargetRef.current = null;
    touchInputRef.current.left = false;
    touchInputRef.current.right = false;
    touchInputRef.current.jumpHeld = false;
    touchInputRef.current.jumpJustPressed = false;
    touchInputRef.current.phaseJustPressed = false;
    touchInputRef.current.foldJustPressed = false;
    touchInputRef.current.echoJustPressed = false;
    touchInputRef.current.inkCastJustPressed = false;
    touchInputRef.current.interactJustPressed = false;
    touchInputRef.current.retryJustPressed = false;
    callbacksRef.current.onPowerUpChange({ ...EMPTY_ACTIVE_POWERUPS });
  }, [chapter.index, chapter.bossEncounter, resetNonce, replayData?.entryId]);

  const openNpcDialogue = (npc: NpcDef) => {
    soundEngine.playDialogueBlip();
    setActiveDialogue({ npc, lineIndex: 0 });
  };

  const advanceNpcDialogue = () => {
    setActiveDialogue((prev) => {
      if (!prev) return null;
      soundEngine.playDialogueBlip();
      if (prev.lineIndex + 1 < prev.npc.lines.length) {
        return { ...prev, lineIndex: prev.lineIndex + 1 };
      }
      return null;
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const archetype = chapter.visualArchetype ?? chapter.index;
    const shaderCanvas = shaderCanvasRef.current;
    const shaderBg: InkShaderBackgroundController | null = shaderCanvas
      ? createInkShaderBackground(shaderCanvas, activeThemeRef.current, archetype)
      : null;
    shaderBgRef.current = shaderBg;

    const distortionCanvas = distortionCanvasRef.current;
    const distortion4D: Distortion4DController | null = distortionCanvas
      ? createDistortion4DController(distortionCanvas)
      : null;
    if (distortionCanvas) {
      distortionCanvas.style.opacity = '0';
    }
    let distortion4DMix = 0;
    const distortionClockStart = performance.now();
    let lastShaderRenderArgs: Parameters<InkShaderBackgroundController['render']> | null =
      null;
    let lastDistortionRenderArgs:
      | Parameters<Distortion4DController['render']>[0]
      | null = null;

    callbacksRef.current.onRegisterCapturePrep?.(() => {
      if (shaderBg?.active && lastShaderRenderArgs) {
        shaderBg.render(...lastShaderRenderArgs);
      }
      if (distortion4D?.active && lastDistortionRenderArgs) {
        distortion4D.render(lastDistortionRenderArgs);
      }
    });

    // Reusable offscreen fog-of-war radial lighting canvas (half-res for silky falloff & high FPS)
    const fogCanvas = document.createElement('canvas');
    const fogCtx = fogCanvas.getContext('2d');
    let lumenFlare = 0;
    let smoothedFogTravel = 0;

    let simTime = 0;
    let movingTime = 0;
    const restoredSave = savedCheckpointRef.current;
    const restoredCp = restoredSave
      ? chapter.checkpoints.find((c) => c.id === restoredSave.checkpointId)
      : undefined;

    const getViewportCssSize = () => {
      const rect = canvas.getBoundingClientRect();
      const vv = typeof window !== 'undefined' ? window.visualViewport : null;
      const vw =
        rect.width > 2
          ? rect.width
          : vv?.width || (typeof window !== 'undefined' ? window.innerWidth : 800);
      const vh =
        rect.height > 2
          ? rect.height
          : vv?.height || (typeof window !== 'undefined' ? window.innerHeight : 600);
      return { vw, vh, measured: rect.width > 2 && rect.height > 2 };
    };

    const rawCreases: FoldCreaseDef[] =
      chapter.foldCreases && chapter.foldCreases.length > 0
        ? chapter.foldCreases
        : bossRushModifierRef.current === 'folded_arena' && chapter.bossEncounter
          ? [
              {
                id: 'arena_fold_center',
                x1: Math.max(180, chapter.bossEncounter.x - 150),
                x2: Math.min(chapter.worldWidth - 180, chapter.bossEncounter.x + 150),
                label: 'Arena Seam',
              },
            ]
          : [];
    const sortedCreases = [...rawCreases].sort((a, b) => a.x1 - b.x1);
    const hasCanvasFold = Boolean(
      chapter.abilities.canvasFold || sortedCreases.length > 0,
    );
    let canvasFolded = false;
    let foldMix = 0;

    const getFoldOffsetX = (origX: number, mix = foldMix): number => {
      if (mix <= 0.0001 || sortedCreases.length === 0) return 0;
      let shift = 0;
      for (const c of sortedCreases) {
        if (origX >= c.x2) {
          shift -= (c.x2 - c.x1) * mix;
        } else if (origX > c.x1) {
          shift -= (origX - c.x1) * mix;
        }
      }
      return shift;
    };
    const foldedX = (origX: number, mix = foldMix): number =>
      origX + getFoldOffsetX(origX, mix);
    const unfoldX = (fx: number, mix = foldMix): number => {
      if (mix <= 0.0001 || sortedCreases.length === 0) return fx;
      let accCollapse = 0;
      for (const c of sortedCreases) {
        const seam = c.x1 - accCollapse;
        const width = c.x2 - c.x1;
        const remWidth = width * (1 - mix);
        if (fx <= seam) return fx + accCollapse;
        if (fx <= seam + remWidth) {
          const ratio = remWidth > 0.001 ? (fx - seam) / remWidth : 0;
          return c.x1 + width * ratio;
        }
        accCollapse += width * mix;
      }
      return fx + accCollapse;
    };
    const isInsideFoldPocket = (
      x1: number,
      x2 = x1,
      mix = foldMix,
    ): boolean => {
      if (mix <= 0.36 || sortedCreases.length === 0) return false;
      for (const c of sortedCreases) {
        if (x1 >= c.x1 - 4 && x2 <= c.x2 + 4) return true;
      }
      return false;
    };
    const getFoldedWorldWidth = (mix = foldMix): number => {
      if (mix <= 0.0001 || sortedCreases.length === 0) return chapter.worldWidth;
      let collapsed = 0;
      for (const c of sortedCreases) collapsed += (c.x2 - c.x1) * mix;
      return Math.max(600, chapter.worldWidth - collapsed);
    };

    const computeCameraFraming = (
      px: number,
      py: number,
      vw: number,
      vh: number,
    ) => {
      const hasMobileControls = vw < 768;
      const isCompactHeight = vh < 540;
      const bottomUiInset = hasMobileControls
        ? Math.min(148, Math.round(vh * 0.28))
        : 0;
      const topSafe = hasMobileControls || isCompactHeight ? 54 : 60;
      const clearPlayH = Math.max(120, vh - topSafe - bottomUiInset);
      const anchorScreenY =
        hasMobileControls || isCompactHeight
          ? topSafe + clearPlayH * 0.5
          : vh * 0.56;
      const maxCamX = Math.max(0, getFoldedWorldWidth() - vw);
      const maxCamY = Math.max(0, chapter.worldHeight + bottomUiInset - vh);
      const targetX = Math.max(0, Math.min(maxCamX, px - vw * 0.38));
      const targetY = Math.max(0, Math.min(maxCamY, py - anchorScreenY));
      const safeBottomScreenY = Math.max(
        topSafe + 48,
        vh - bottomUiInset - (isCompactHeight ? 32 : 54),
      );
      const safeTopScreenY = topSafe + 22;
      return {
        targetX,
        targetY,
        maxCamX,
        maxCamY,
        safeTopScreenY,
        safeBottomScreenY,
      };
    };

    const initViewport = getViewportCssSize();
    let hasMeasuredViewport = initViewport.measured;

    const initialQuad: GravityQuad = chapter.initialGravityQuad ?? 0;
    const mountToQuad = (
      mount?: 'floor' | 'ceiling' | 'left_wall' | 'right_wall',
      fallback: GravityQuad = initialQuad,
    ): GravityQuad => {
      if (mount === 'left_wall') return 1;
      if (mount === 'ceiling') return 2;
      if (mount === 'right_wall') return 3;
      if (mount === 'floor') return 0;
      return fallback;
    };
    const restoredCpQuad: GravityQuad = restoredCp
      ? mountToQuad(restoredCp.mount, initialQuad)
      : initialQuad;
    const restoredCpBasis = getGravityBasis(restoredCpQuad);

    let spawnPos = restoredCp
      ? {
          x: restoredCp.x - restoredCpBasis.gx * (DOT_RADIUS + 4),
          y: restoredCp.y - restoredCpBasis.gy * (DOT_RADIUS + 4),
        }
      : { ...chapter.spawn };
    const startPlat = chapter.platforms[0];
    const startDropOffset =
      restoredCp || initialQuad !== 0
        ? 0
        : Math.min(140, Math.max(44, Math.round(initViewport.vh * 0.2)));
    const initialDropY = Math.max(DOT_RADIUS + 20, spawnPos.y - startDropOffset);
    let isIntroDropping = !restoredCp && initialQuad === 0;
    let activeCheckpointId: string | null = restoredCp ? restoredCp.id : null;
    let speedRemaining = 0;
    let invincibleRemaining = 0;
    let magnetRemaining = 0;
    let beaconRemaining = 0;
    let featherRemaining = 0;
    let shieldRemaining = 0;
    let timeDilationRemaining = 0;
    let lastReportedPu = {
      speed: 0,
      inv: 0,
      magnet: 0,
      beacon: 0,
      feather: 0,
      shield: 0,
      timeDilation: 0,
    };
    const collectibleOffsets = new Map<string, { dx: number; dy: number }>();

    const player = {
      x: spawnPos.x,
      y: initialDropY,
      vx: 0,
      vy: restoredCp || initialQuad !== 0 ? 0 : 90,
      facing: 1,
      grounded: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      airJumpsRemaining: chapter.abilities.doubleJump ? 1 : 0,
      squashX: restoredCp || initialQuad !== 0 ? 1 : 0.86,
      squashY: restoredCp || initialQuad !== 0 ? 1 : 1.18,
      blinkTimer: 2.5,
      deadTimer: 0,
      completed: false,
      standingPlatformId: null as string | null,
    };

    let isPlaneB = false;
    let shaderPhaseMix = 0;
    let gravityQuad: GravityQuad = restoredCpQuad;
    let checkpointGravityQuad: GravityQuad = restoredCpQuad;
    let gravityFlipCooldownUntil = 0;
    let lastHudGravityQuad: GravityQuad = restoredCpQuad;
    let camRollImpulse = 0;

    const echoTrailBuffer: Array<{
      t: number;
      x: number;
      y: number;
      gravityQuad: GravityQuad;
    }> = [];
    let echoClone: {
      x: number;
      y: number;
      gravityQuad: GravityQuad;
      expiresAt: number;
      trailSnapshot: Array<{ x: number; y: number }>;
    } | null = null;
    let echoCooldownUntil = 0;
    let lastHudEchoState: 'ready' | 'active' | 'cooldown' = 'ready';

    interface CastInkLedge {
      id: string;
      x: number;
      y: number;
      w: number;
      h: number;
      createdAt: number;
      expiresAt: number;
    }
    const castLedges: CastInkLedge[] = [];
    let castLedgeSeq = 0;
    let inkCastCharges = 2;
    let lastHudInkCastCharges = 2;

    let activeInkStream: {
      id: string;
      fromX: number;
      fromY: number;
      ctrlX: number;
      ctrlY: number;
      toX: number;
      toY: number;
      t: number;
      duration: number;
      color: string;
    } | null = null;
    let inkStreamCooldownUntil = 0;

    let whiteoutPos = chapter.whiteoutChase?.enabled
      ? chapter.whiteoutChase.startPos
      : 0;

    const wireframeTelegraphUntil = new Map<string, number>();
    const wireframeErasedUntil = new Map<string, number>();

    interface BossProjectile {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      life: number;
      maxLife: number;
      color: string;
    }
    const bossProjectiles: BossProjectile[] = [];
    let bossAttackTimer = chapter.bossEncounter ? 1.85 : 0;
    let bossHitFlashUntil = 0;
    let bossPhase2Triggered = false;
    let bossDefeatedFxPlayed = false;
    let lastBossHudHp = chapter.bossEncounter?.maxHp ?? -1;
    let lockedPortalHintCooldown = 0;

    let smoothedActProgress = Math.max(
      0,
      Math.min(1, (chapter.stageNumber - 1) / Math.max(1, chapter.stageTotal)),
    );
    let lastLoreId: string | null = null;
    let loreHideAt = 0;

    const PORTAL_CAPTURE_DURATION = chapter.act >= 2 ? 0.68 : 0.52;
    let portalCaptureElapsed = 0;
    let portalEntryStartX = chapter.portal.x;
    let portalEntryStartY = chapter.portal.y;
    let portalProximity = 0;
    let portalHumNextAt = 0;
    let completeTimeoutId: number | null = null;

    const particles: Particle[] = [];
    const splashRipples: SplashRipple[] = [];
    const voidBlinkArcs: VoidBlinkArc[] = [];
    const bgLandingState = createBgLandingState();
    const dotSparks: DotSpark[] = [];
    let sparkEmitAccum = 0;
    const sovereignTrailParticles: SovereignTrailParticle[] = [];
    let sovereignTrailAccum = 0;
    const floatingTexts: FloatingText[] = [];
    const inkTrail: InkTrailNode[] = [];
    const moveSmear: MoveSmearNode[] = [];
    let moveSmearStrokeId = 0;
    let moveSmearLastX = player.x;
    let moveSmearLastY = player.y;
    let moveSmearIdleTime = 0;
    let activeLiquidPoolId: string | null = null;
    let activeLiquidKind: 'ink' | 'water' | null = null;
    let liquidStepCooldown = 0;
    let trailStrokeId = 0;
    let trailNodeSeq = 0;
    let trailLastX = player.x;
    let trailLastY = player.y;
    let trailEchoDist = 0;
    let jumpTrailTimer = restoredCp ? 0 : 0.58;
    let wasAirborneForTrail = !restoredCp;
    const crumbleMap = new Map<string, CrumbleState>();
    const unstableInkMap = new Map<string, UnstableInkState>();
    const crystalMap = new Map<string, CrystalState>();
    const switchActivated = new Map<string, boolean>();
    const holdPlateDepressed = new Map<string, boolean>();
    const platformAnimT = new Map<string, number>();
    const powerUpCooldown = new Map<string, number>();
    const inkWarpCooldown = new Map<string, number>();
    let inkWarpGlobalLockUntil = 0;
    const anomalyPortalCooldown = new Map<string, number>();
    let anomalyPortalGlobalLockUntil = 0;

    chapter.switches.forEach((sw) => {
      const wasActive =
        sw.kind !== 'hold_plate' &&
        Boolean(
          restoredCp && restoredSave?.activatedSwitchIds.includes(sw.id),
        );
      switchActivated.set(sw.id, wasActive);
      if (sw.kind === 'hold_plate') {
        holdPlateDepressed.set(sw.id, false);
      }
    });

    const platPos = new Map<
      string,
      { x: number; y: number; dx: number; dy: number }
    >();
    const platRawX = new Map<string, number>();
    chapter.platforms.forEach((p) => {
      const preOpened =
        (p.kind === 'bridge' || p.kind === 'gate') &&
        chapter.switches.some(
          (sw) => sw.targetPlatformId === p.id && switchActivated.get(sw.id),
        );
      const initRawX = p.x + (preOpened ? p.activeOffsetX || 0 : 0);
      platRawX.set(p.id, initRawX);
      platPos.set(p.id, {
        x: initRawX,
        y: p.y + (preOpened ? p.activeOffsetY || 0 : 0),
        dx: 0,
        dy: 0,
      });
      if (p.kind === 'crumble') {
        crumbleMap.set(p.id, {
          triggeredAt: null,
          brokenAt: null,
          dissolveElapsed: 0,
        });
      }
      if (p.kind === 'unstable_ink') {
        unstableInkMap.set(p.id, {
          integrity: 1,
          dissolvedAt: null,
          lastStoodAt: -10,
          dripAccum: 0,
          tickAccum: 0,
        });
      }
      if (p.kind === 'bridge' || p.kind === 'gate' || p.kind === 'hold_gate') {
        platformAnimT.set(p.id, preOpened ? 1 : 0);
      }
    });
    chapter.jumpCrystals.forEach((c) => {
      crystalMap.set(c.id, { cooldownUntil: 0 });
    });
    chapter.powerUps.forEach((pu) => {
      powerUpCooldown.set(pu.id, 0);
    });

    const inkBlobs: InkBlob[] = chapter.enemies.map(
      (e, idx) => new InkBlob(e, idx % 2 === 0 ? 1 : -1),
    );
    const inkBlobAlertCooldown = new Map<string, number>();
    const inkBlobInAlertRange = new Set<string>();

    const initCam = computeCameraFraming(
      player.x,
      player.y,
      initViewport.vw,
      initViewport.vh,
    );
    let camX = initCam.targetX;
    let camY = initCam.targetY;
    let velLagX = 0;
    let velLagY = 0;
    let shakeTrauma = 0;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const dustMotes = Array.from({ length: 36 }, (_, i) => ({
      x: ((i * 197 + 53) % 1600) + Math.random() * 60,
      y: ((i * 131 + 29) % 900) + Math.random() * 40,
      depth: 0.22 + ((i * 17) % 10) * 0.068,
      size: 1.1 + ((i * 7) % 4) * 0.48,
      phase: i * 0.73,
      driftX: 6 + (i % 5) * 2.2,
      driftY: -4 - (i % 4) * 1.8,
    }));

    const windStreaks = Array.from({ length: 14 }, (_, i) => ({
      x: ((i * 223 + 41) % 1600) + Math.random() * 80,
      y: ((i * 167 + 71) % 900) + Math.random() * 50,
      depth: 0.35 + ((i * 13) % 10) * 0.06,
      length: 26 + (i % 5) * 11,
      phase: i * 1.15,
    }));

    function addShake(amount: number) {
      if (prefersReducedMotion) return;
      shakeTrauma = Math.min(1, Math.max(shakeTrauma, amount));
    }

    const keysDown = new Set<string>();
    const keysJustPressed = new Set<string>();

    const handleKeyDown = (e: KeyboardEvent) => {
      soundEngine.unlock();
      const kb = controlProfileRef.current.keyBindings;
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(
          e.code,
        ) ||
        kb.moveLeft.includes(e.code) ||
        kb.moveRight.includes(e.code) ||
        kb.jump.includes(e.code)
      ) {
        e.preventDefault();
      }

      if (replayDataRef.current) {
        if (e.code === 'Space' && !e.repeat) {
          replayControlsRef.current.togglePlay();
        } else if (e.code === 'ArrowLeft') {
          replayControlsRef.current.skip(-5000);
        } else if (e.code === 'ArrowRight') {
          replayControlsRef.current.skip(5000);
        } else if (e.code === 'KeyR' && !e.repeat) {
          replayControlsRef.current.restart();
        } else if (e.code === 'Escape' && !e.repeat) {
          callbacksRef.current.onCloseReplay?.();
        }
        return;
      }

      // Handle dialogue controls cleanly
      if (activeDialogueRef.current) {
        if (
          e.code === 'Space' ||
          e.code === 'Enter' ||
          e.code === 'KeyF' ||
          e.code === 'KeyE' ||
          kb.interact.includes(e.code)
        ) {
          advanceNpcDialogue();
        }
        return;
      }

      if (
        kb.hint.includes(e.code) &&
        !e.repeat &&
        hintAvailableRef.current &&
        callbacksRef.current.onToggleHint
      ) {
        callbacksRef.current.onToggleHint();
        return;
      }

      if (
        !e.repeat &&
        !pausedRef.current &&
        (e.code === 'Digit1' ||
          e.code === 'Digit2' ||
          e.code === 'Digit3' ||
          e.code === 'Digit4' ||
          e.code === 'Digit5' ||
          e.code === 'Digit6' ||
          e.code === 'Digit7' ||
          e.code === 'Digit8')
      ) {
        const idx = Number(e.code.replace('Digit', '')) - 1;
        const targetDef = SHOP_POWERUPS[idx];
        if (
          targetDef &&
          getPowerUpInventoryCount(powerUpInventoryRef.current, targetDef.id) > 0
        ) {
          callbacksRef.current.onActivateInventoryPowerUp?.(targetDef.id);
          return;
        }
      }

      if (!keysDown.has(e.code)) {
        keysJustPressed.add(e.code);
      }
      keysDown.add(e.code);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
    };

    const handleBlur = () => {
      keysDown.clear();
      keysJustPressed.clear();
      touchInputRef.current.left = false;
      touchInputRef.current.right = false;
      touchInputRef.current.jumpHeld = false;
      touchInputRef.current.jumpJustPressed = false;
      touchInputRef.current.phaseJustPressed = false;
      touchInputRef.current.foldJustPressed = false;
      touchInputRef.current.echoJustPressed = false;
      touchInputRef.current.inkCastJustPressed = false;
      touchInputRef.current.interactJustPressed = false;
      touchInputRef.current.retryJustPressed = false;
      setTouchMoveVisual(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(1, rect.width);
      const cssH = Math.max(1, rect.height);
      canvas.width = Math.max(1, Math.floor(cssW * dpr));
      canvas.height = Math.max(1, Math.floor(cssH * dpr));
      fogCanvas.width = Math.max(1, Math.floor(cssW * 0.5));
      fogCanvas.height = Math.max(1, Math.floor(cssH * 0.5));
      shaderBg?.resize(cssW, cssH, dpr);
      distortion4D?.resize(cssW, cssH, dpr);
      if (!hasMeasuredViewport && rect.width > 2 && rect.height > 2) {
        hasMeasuredViewport = true;
        const snapped = computeCameraFraming(
          player.x,
          player.y,
          rect.width,
          rect.height,
        );
        camX = snapped.targetX;
        camY = snapped.targetY;
      }
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    const visualVp = typeof window !== 'undefined' ? window.visualViewport : null;
    visualVp?.addEventListener('resize', resize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => resize())
        : null;
    resizeObserver?.observe(canvas);

    function spawnParticles(
      x: number,
      y: number,
      count: number,
      color: string,
      speed = 140,
    ) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const mag = speed * (0.35 + Math.random() * 0.75);
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * mag,
          vy: Math.sin(ang) * mag - 25,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.3,
          size: 2 + Math.random() * 3.5,
          color,
        });
      }
    }

    function spawnLiquidSplash(
      x: number,
      y: number,
      surface: 'ink' | 'water',
      intensity = 0.75,
    ) {
      const clamped = Math.max(0.35, Math.min(1.2, intensity));
      const isInk = surface === 'ink';
      const rippleColor = isInk
        ? chapter.theme.isLightBg
          ? '#0F172A'
          : chapter.theme.accent
        : '#7DD3FC';
      splashRipples.push({
        x,
        y,
        life: 0,
        maxLife: 0.42,
        maxRadius: 20 + clamped * 18,
        color: rippleColor,
      });

      const dropCount = Math.round(5 + clamped * 8);
      for (let i = 0; i < dropCount; i++) {
        const spread = (Math.random() - 0.5) * 1.45;
        const ang = -Math.PI * 0.5 + spread;
        const mag = (85 + Math.random() * 145) * (0.65 + clamped * 0.45);
        const dropColor = isInk
          ? i % 3 === 0
            ? chapter.theme.accent
            : '#0F172A'
          : i % 2 === 0
            ? '#38BDF8'
            : '#E0F2FE';
        particles.push({
          x: x + (Math.random() - 0.5) * 12,
          y: y - 2,
          vx: Math.cos(ang) * mag,
          vy: Math.sin(ang) * mag,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.26,
          size: 2 + Math.random() * 2.8,
          color: dropColor,
        });
      }
    }

    function spawnFloatingText(x: number, y: number, text: string, color: string) {
      floatingTexts.push({
        x,
        y,
        text,
        color,
        life: 0,
        maxLife: 0.85,
      });
    }

    function pushInkTrailNode(
      kind: InkTrailNode['kind'],
      isEcho: boolean,
      maxLife: number,
      angle = 0,
      squashX = player.squashX,
      squashY = player.squashY,
    ) {
      if (prefersReducedMotion) return;
      if (inkTrail.length >= 110) {
        inkTrail.shift();
      }
      const env = getChapterTrailPhysics(
        chapter.visualArchetype ?? chapter.index,
        isPlaneB,
      );
      const themeNow = activeThemeRef.current;
      const dotSkin = equippedDotSkinRef.current?.dotPalette;
      let rimColor = dotSkin?.trailRimColor ?? themeNow.accent;
      if (speedRemaining > 0) {
        rimColor = '#34D399';
      } else if (invincibleRemaining > 0) {
        rimColor = '#60A5FA';
      } else if (shieldRemaining > 0) {
        rimColor = '#22D3EE';
      } else if (timeDilationRemaining > 0) {
        rimColor = '#818CF8';
      } else if (beaconRemaining > 0) {
        rimColor = '#FDE047';
      } else if (featherRemaining > 0) {
        rimColor = '#A78BFA';
      } else if (magnetRemaining > 0) {
        rimColor = '#F59E0B';
      } else if (chapter.abilities.phaseShift) {
        rimColor = isPlaneB ? '#FB923C' : '#38BDF8';
      } else if (kind === 'jump' && themeNow.isLightBg && !dotSkin) {
        rimColor = 'rgba(217, 119, 6, 0.45)';
      }

      const wakeFactor =
        kind === 'double_jump' ? 0.18 : kind === 'spring' ? 0.16 : 0.13;
      const scatter = kind === 'double_jump' ? 22 : 16;
      const baseRadius = DOT_RADIUS * (kind === 'double_jump' ? 0.94 : 0.88);
      const strokeSign = (trailStrokeId % 2 === 0 ? 1 : -1) * env.curlBias;
      trailNodeSeq += 1;

      inkTrail.push({
        x: player.x,
        y: player.y,
        vx: -player.vx * wakeFactor + (Math.random() - 0.5) * scatter,
        vy: -player.vy * (wakeFactor * 0.72) + (Math.random() - 0.5) * scatter,
        life: 0,
        maxLife: maxLife * env.lifeScale,
        radius: baseRadius,
        baseRadius,
        squashX,
        squashY,
        angle,
        angVel: (0.45 + Math.random() * 0.55) * env.spinRate * (player.facing || 1),
        strokeId: trailStrokeId,
        kind,
        inkColor:
          dotSkin?.trailInkColor ??
          (themeNow.isLightBg ? '#0F172A' : '#090E1A'),
        rimColor,
        isEcho,
        wobbleSeed: trailNodeSeq * 0.42 + Math.random() * 0.18,
        curlSign: strokeSign,
        dragScale: 0.82 + Math.random() * 0.36,
      });
    }

    function isPlatformSolid(p: PlatformDef): boolean {
      const rawX = platRawX.get(p.id) ?? p.x;
      if (isInsideFoldPocket(rawX, rawX + p.w)) return false;
      if (p.kind === 'ink_pool' || p.kind === 'water_pool') return false;
      if (p.kind === 'phase_a') return !isPlaneB;
      if (p.kind === 'phase_b') return isPlaneB;
      if (p.kind === 'crumble') {
        const st = crumbleMap.get(p.id);
        if (st && st.brokenAt !== null) return false;
      }
      if (p.kind === 'unstable_ink') {
        const st = unstableInkMap.get(p.id);
        if (st && st.dissolvedAt !== null) return false;
      }
      if (p.kind === 'wireframe_floor') {
        const telegraphAt = wireframeTelegraphUntil.get(p.id);
        const erasedAt = wireframeErasedUntil.get(p.id);
        if (
          telegraphAt !== undefined &&
          erasedAt !== undefined &&
          simTime >= telegraphAt &&
          simTime < erasedAt
        ) {
          return false;
        }
      }
      return true;
    }

    const initialCollectedSnapshot = chapter.collectibles
      .filter((c) => Boolean(collectedRef.current[c.id]))
      .map((c) => c.id);
    const replayFrames: ReplayFrameTuple[] = [];
    const replayEvents: ReplayEvent[] = [];
    let replayElapsedMs = 0;
    let replaySampleAccumMs = 0;
    let replayDeathsCount = 0;
    let replayScoreCount = 0;

    function captureReplayFrame(force = false) {
      if (replayDataRef.current) return;
      if (!force && replaySampleAccumMs < 50) return;
      if (!force) {
        replaySampleAccumMs = 0;
      }
      const tMs = Math.round(replayElapsedMs);
      const tuple: ReplayFrameTuple = [
        tMs,
        Math.round(player.x * 10) / 10,
        Math.round(player.y * 10) / 10,
        Math.round(player.vx),
        Math.round(player.vy),
        Math.round(player.squashX * 100),
        Math.round(player.squashY * 100),
        encodeReplayFlags({
          facing: player.facing,
          isPlaneB,
          grounded: player.grounded,
          dead: player.deadTimer > 0,
          blink: player.blinkTimer < 0,
          shield: shieldRemaining > 0,
          speed: speedRemaining > 0,
          invincible: invincibleRemaining > 0,
          feather: featherRemaining > 0,
          timeDilation: timeDilationRemaining > 0,
          beacon: beaconRemaining > 0,
          magnet: magnetRemaining > 0,
        }),
      ];
      if (
        replayFrames.length > 0 &&
        replayFrames[replayFrames.length - 1][0] === tMs
      ) {
        replayFrames[replayFrames.length - 1] = tuple;
      } else {
        replayFrames.push(tuple);
      }
    }

    if (!replayDataRef.current) {
      captureReplayFrame(true);
    }

    function triggerDeath(options?: { skipSound?: boolean }) {
      if (player.deadTimer > 0 || player.completed) return;
      player.deadTimer = 0.42;
      replayDeathsCount += 1;
      replayEvents.push({
        t: Math.round(replayElapsedMs),
        type: 'death',
        x: Math.round(player.x * 10) / 10,
        y: Math.round(player.y * 10) / 10,
      });
      captureReplayFrame(true);
      addShake(0.85);
      if (!options?.skipSound) {
        soundEngine.playDeath();
      }
      spawnParticles(player.x, player.y, 18, chapter.theme.hazardColor, 220);
      callbacksRef.current.onDeath();
    }

    function respawnAtCheckpoint() {
      player.x = spawnPos.x;
      player.y = spawnPos.y;
      player.vx = 0;
      player.vy = 0;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
      player.standingPlatformId = null;
      player.airJumpsRemaining = chapter.abilities.doubleJump ? 1 : 0;
      player.grounded = false;
      player.deadTimer = 0;
      isIntroDropping = false;
      shakeTrauma = 0;
      velLagX = 0;
      velLagY = 0;
      player.squashX = 0.75;
      player.squashY = 1.25;
      dotSparks.length = 0;
      sparkEmitAccum = 0;
      sovereignTrailParticles.length = 0;
      sovereignTrailAccum = 0;
      splashRipples.length = 0;
      voidBlinkArcs.length = 0;
      clearBgLandingState(bgLandingState);
      activeLiquidPoolId = null;
      activeLiquidKind = null;
      liquidStepCooldown = 0;
      inkTrail.length = 0;
      moveSmear.length = 0;
      moveSmearStrokeId += 1;
      moveSmearLastX = spawnPos.x;
      moveSmearLastY = spawnPos.y;
      moveSmearIdleTime = 0;
      trailStrokeId += 1;
      trailLastX = spawnPos.x;
      trailLastY = spawnPos.y;
      trailEchoDist = 0;
      jumpTrailTimer = 0;
      wasAirborneForTrail = false;
      speedRemaining = 0;
      invincibleRemaining = 0;
      magnetRemaining = 0;
      beaconRemaining = 0;
      featherRemaining = 0;
      shieldRemaining = 0;
      timeDilationRemaining = 0;
      collectibleOffsets.clear();
      inkWarpCooldown.clear();
      inkWarpGlobalLockUntil = 0;
      anomalyPortalCooldown.clear();
      anomalyPortalGlobalLockUntil = 0;
      callbacksRef.current.onPowerUpChange({ ...EMPTY_ACTIVE_POWERUPS });
      canvasFolded = false;
      foldMix = 0;
      setCanvasFoldedHud(false);
      isPlaneB = false;
      setPhasePlaneB(false);
      gravityQuad = checkpointGravityQuad;
      gravityFlipCooldownUntil = simTime + 0.3;
      camRollImpulse = 0;
      setGravityQuadHud(gravityQuad);
      lastHudGravityQuad = gravityQuad;
      echoClone = null;
      echoCooldownUntil = 0;
      echoTrailBuffer.length = 0;
      castLedges.length = 0;
      inkCastCharges = 2;
      setInkCastChargesHud(2);
      lastHudInkCastCharges = 2;
      setEchoStateHud('ready');
      lastHudEchoState = 'ready';
      activeInkStream = null;
      inkStreamCooldownUntil = 0;
      if (chapter.whiteoutChase?.enabled) {
        whiteoutPos =
          chapter.whiteoutChase.axis === 'x'
            ? Math.min(chapter.whiteoutChase.startPos, spawnPos.x - 320)
            : Math.max(chapter.whiteoutChase.startPos, spawnPos.y + 300);
      }
      bossProjectiles.length = 0;
      wireframeTelegraphUntil.clear();
      wireframeErasedUntil.clear();
      bossAttackTimer = chapter.bossEncounter ? 1.85 : 0;
      bossPhase2Triggered = false;
      bossDefeatedFxPlayed = false;
      holdPlateDepressed.forEach((_, key) => holdPlateDepressed.set(key, false));
      crumbleMap.forEach((st) => {
        st.triggeredAt = null;
        st.brokenAt = null;
        st.dissolveElapsed = 0;
      });
      unstableInkMap.forEach((st) => {
        st.integrity = 1;
        st.dissolvedAt = null;
        st.lastStoodAt = -10;
        st.dripAccum = 0;
        st.tickAccum = 0;
      });
      crystalMap.forEach((c) => {
        c.cooldownUntil = 0;
      });
      inkBlobs.forEach((blob) => blob.reset());
      inkBlobAlertCooldown.clear();
      inkBlobInAlertRange.clear();
      portalCaptureElapsed = 0;
      portalProximity = 0;
      const vpNow = getViewportCssSize();
      const respawnCam = computeCameraFraming(
        player.x,
        player.y,
        vpNow.vw,
        vpNow.vh,
      );
      camX = respawnCam.targetX;
      camY = respawnCam.targetY;
      spawnParticles(
        spawnPos.x,
        spawnPos.y,
        12,
        activeCheckpointId ? '#10B981' : chapter.theme.accent,
        115,
      );
    }

    const sealPylonSwitches = chapter.switches.filter(
      (sw) => sw.kind === 'seal_pylon',
    );
    const isVerticalChimney =
      !chapter.portalLockedBySeals &&
      Math.abs(chapter.portal.x - chapter.spawn.x) < 280 &&
      Math.abs(chapter.portal.y - chapter.spawn.y) > 400;
    const isDiagonalMultiPlane =
      !chapter.portalLockedBySeals &&
      !isVerticalChimney &&
      Math.abs(chapter.portal.y - chapter.spawn.y) > 420 &&
      Math.abs(chapter.portal.x - chapter.spawn.x) > 420;
    const levelSpan = Math.max(1, chapter.portal.x - chapter.spawn.x);
    const verticalSpan = Math.max(1, chapter.spawn.y - chapter.portal.y);
    const diagDx = chapter.portal.x - chapter.spawn.x;
    const diagDy = chapter.portal.y - chapter.spawn.y;
    const diagLenSq = Math.max(1, diagDx * diagDx + diagDy * diagDy);

    const computeStageTravelRatio = () => {
      if (player.completed) return 1;
      if (chapter.portalLockedBySeals && sealPylonSwitches.length > 0) {
        const shattered = sealPylonSwitches.filter((sw) =>
          Boolean(switchActivated.get(sw.id)),
        ).length;
        return Math.min(0.95, (shattered / sealPylonSwitches.length) * 0.92);
      }
      if (isVerticalChimney) {
        return Math.max(
          0,
          Math.min(1, (chapter.spawn.y - player.y) / verticalSpan),
        );
      }
      if (isDiagonalMultiPlane) {
        const proj =
          ((player.x - chapter.spawn.x) * diagDx +
            (player.y - chapter.spawn.y) * diagDy) /
          diagLenSq;
        return Math.max(0, Math.min(1, proj));
      }
      return Math.max(
        0,
        Math.min(1, (player.x - chapter.spawn.x) / levelSpan),
      );
    };

    const toLevelRatio = (x: number, y?: number) => {
      if (chapter.portalLockedBySeals) {
        return Math.max(0.05, Math.min(0.96, x / Math.max(1, chapter.worldWidth)));
      }
      if (isVerticalChimney && typeof y === 'number') {
        return Math.max(
          0.03,
          Math.min(0.99, (chapter.spawn.y - y) / verticalSpan),
        );
      }
      if (isDiagonalMultiPlane && typeof y === 'number') {
        const proj =
          ((x - chapter.spawn.x) * diagDx + (y - chapter.spawn.y) * diagDy) /
          diagLenSq;
        return Math.max(0.03, Math.min(0.99, proj));
      }
      return Math.max(0.03, Math.min(0.99, (x - chapter.spawn.x) / levelSpan));
    };
    const levelLumens = chapter.collectibles.filter((c) => c.kind === 'lumen');
    let lastReportedPct = -1;
    let lastReportedDoneObj = -1;

    const emitLevelProgress = (force = false) => {
      const cb = callbacksRef.current.onProgressChange;
      if (!cb) return;
      const travelRatio = computeStageTravelRatio();
      const cpIdx = activeCheckpointId
        ? chapter.checkpoints.findIndex((c) => c.id === activeCheckpointId)
        : -1;

      const markers: LevelObjectiveMarker[] = [
        ...chapter.checkpoints.map((cp, idx) => ({
          id: cp.id,
          ratio: toLevelRatio(cp.x, cp.y),
          kind: 'checkpoint' as const,
          completed: idx <= cpIdx || player.completed,
        })),
        ...chapter.switches.map((sw) => ({
          id: sw.id,
          ratio: toLevelRatio(sw.x, sw.y),
          kind: 'switch' as const,
          completed:
            Boolean(switchActivated.get(sw.id)) ||
            Boolean(holdPlateDepressed.get(sw.id)) ||
            player.completed,
        })),
        ...levelLumens.map((lm) => ({
          id: lm.id,
          ratio: toLevelRatio(lm.x, lm.y),
          kind: 'lumen' as const,
          completed: Boolean(collectedRef.current[lm.id]),
        })),
        {
          id: `${chapter.index}_portal`,
          ratio: 1,
          kind: 'portal',
          completed: player.completed,
        },
      ];

      const completedObjectives = markers.filter((m) => m.completed).length;
      const pct = Math.round(travelRatio * 100);
      if (
        !force &&
        pct === lastReportedPct &&
        completedObjectives === lastReportedDoneObj
      ) {
        return;
      }
      lastReportedPct = pct;
      lastReportedDoneObj = completedObjectives;
      cb({
        travelRatio,
        completedObjectives,
        totalObjectives: markers.length,
        markers,
      });
    };

    const activeReplayInit = replayDataRef.current;
    const replayCollectedSet = new Set<string>(
      activeReplayInit?.initiallyCollectedIds ?? [],
    );
    const replayTotalMs = activeReplayInit
      ? Math.max(
          Math.round(activeReplayInit.durationSeconds * 1000),
          activeReplayInit.frames.length > 0
            ? activeReplayInit.frames[activeReplayInit.frames.length - 1][0]
            : 0,
        )
      : 0;
    let replayCursorMs = 0;
    let replayNextEventIdx = 0;
    let replayLastHudSyncAt = 0;
    let replayPrevFrame: ReturnType<typeof sampleReplayFrame> = null;

    const clearTransientReplayEffects = () => {
      particles.length = 0;
      dotSparks.length = 0;
      sovereignTrailParticles.length = 0;
      splashRipples.length = 0;
      voidBlinkArcs.length = 0;
      floatingTexts.length = 0;
      inkTrail.length = 0;
      moveSmear.length = 0;
      clearBgLandingState(bgLandingState);
      shakeTrauma = 0;
      lumenFlare = 0;
      sparkEmitAccum = 0;
      sovereignTrailAccum = 0;
    };

    const applyReplayEventFx = (ev: ReplayEvent, withAudio: boolean) => {
      if (ev.type === 'collect') {
        replayCollectedSet.add(ev.id);
        const col = chapter.collectibles.find((c) => c.id === ev.id);
        if (col) {
          if (col.kind === 'coin') {
            if (withAudio) soundEngine.playCoin();
            spawnParticles(col.x, col.y, 8, '#F59E0B', 130);
            spawnFloatingText(col.x, col.y - 12, `+${col.points}`, '#F59E0B');
          } else if (col.kind === 'prism') {
            if (withAudio) soundEngine.playPrism();
            spawnParticles(col.x, col.y, 12, '#38BDF8', 160);
            spawnFloatingText(col.x, col.y - 14, `+${col.points}`, '#38BDF8');
          } else {
            if (withAudio) soundEngine.playLumen(1);
            lumenFlare = 1.0;
            splashRipples.push({
              x: col.x,
              y: col.y,
              life: 0,
              maxLife: 0.72,
              maxRadius: 92,
              color: '#FBBF24',
            });
            spawnParticles(col.x, col.y, 18, '#FBBF24', 200);
            spawnFloatingText(col.x, col.y - 16, `+${col.points} Lumen`, '#FBBF24');
          }
        }
      } else if (ev.type === 'switch') {
        switchActivated.set(ev.id, true);
        const sw = chapter.switches.find((s) => s.id === ev.id);
        if (sw) {
          if (withAudio) soundEngine.playSwitch();
          spawnParticles(sw.x, sw.y - 12, 14, '#10B981', 160);
          spawnFloatingText(
            sw.x,
            sw.y - 34,
            sw.kind === 'trigger_plate' ? 'Bridge Extended' : 'Gate Unlocked',
            '#10B981',
          );
        }
      } else if (ev.type === 'checkpoint') {
        activeCheckpointId = ev.id;
        const cp = chapter.checkpoints.find((c) => c.id === ev.id);
        if (cp) {
          if (withAudio) soundEngine.playCheckpoint();
          spawnParticles(cp.x, cp.y - 36, 14, '#10B981', 130);
          spawnFloatingText(cp.x, cp.y - 54, 'Checkpoint Saved', '#10B981');
        }
      } else if (ev.type === 'phase') {
        isPlaneB = ev.planeB;
        setPhasePlaneB(isPlaneB);
        if (withAudio) soundEngine.playPhaseShift(isPlaneB);
        spawnParticles(
          player.x,
          player.y,
          10,
          isPlaneB ? '#FB923C' : '#38BDF8',
          150,
        );
      } else if (ev.type === 'jump') {
        trailStrokeId += 1;
        jumpTrailTimer = 0.42;
        trailLastX = ev.x;
        trailLastY = ev.y;
        trailEchoDist = 0;
        pushInkTrailNode('jump', true, 0.4, 0, 0.74, 1.3);
        if (withAudio) soundEngine.playJump();
        spawnParticles(
          ev.x,
          ev.y + DOT_RADIUS,
          6,
          chapter.theme.inkSecondary,
          90,
        );
      } else if (ev.type === 'double_jump') {
        trailStrokeId += 1;
        jumpTrailTimer = 0.44;
        trailLastX = ev.x;
        trailLastY = ev.y;
        trailEchoDist = 0;
        pushInkTrailNode('double_jump', true, 0.42, 0, 0.72, 1.34);
        if (withAudio) soundEngine.playDoubleJump();
        spawnParticles(ev.x, ev.y + DOT_RADIUS, 10, chapter.theme.accent, 165);
        splashRipples.push({
          x: ev.x,
          y: ev.y + DOT_RADIUS * 0.65,
          life: 0,
          maxLife: 0.34,
          maxRadius: 24,
          color: chapter.theme.accent,
        });
      } else if (ev.type === 'death') {
        addShake(0.75);
        if (withAudio) soundEngine.playDeath();
        spawnParticles(ev.x, ev.y, 18, chapter.theme.hazardColor, 220);
      } else if (ev.type === 'gravity') {
        const prevQ = gravityQuad;
        gravityQuad = ev.quad;
        setGravityQuadHud(gravityQuad);
        lastHudGravityQuad = gravityQuad;
        if (!prefersReducedMotion) {
          const stepDelta = (ev.quad - prevQ + 4) % 4;
          camRollImpulse = stepDelta === 3 ? -0.14 : 0.14;
        }
        if (withAudio) soundEngine.playGravityFlip(gravityQuad !== 0);
        spawnParticles(player.x, player.y, 14, '#F43F5E', 175);
      } else if (ev.type === 'warp') {
        moveSmearStrokeId += 1;
        moveSmearLastX = ev.toX;
        moveSmearLastY = ev.toY;
        trailStrokeId += 1;
        trailLastX = ev.toX;
        trailLastY = ev.toY;
        voidBlinkArcs.push({
          x1: ev.fromX,
          y1: ev.fromY,
          x2: ev.toX,
          y2: ev.toY,
          life: 0,
          maxLife: 0.44,
        });
        splashRipples.push(
          {
            x: ev.fromX,
            y: ev.fromY,
            life: 0,
            maxLife: 0.42,
            maxRadius: 34,
            color: '#C084FC',
          },
          {
            x: ev.toX,
            y: ev.toY,
            life: 0,
            maxLife: 0.44,
            maxRadius: 38,
            color: '#E879F9',
          },
        );
        spawnParticles(ev.fromX, ev.fromY, 12, '#C084FC', 180);
        spawnParticles(ev.toX, ev.toY, 14, '#E879F9', 200);
        spawnFloatingText(ev.toX, ev.toY - 24, 'Ink-Warp!', '#E879F9');
        addShake(0.3);
        if (withAudio) soundEngine.playInkWarp();
      }
    };

    const rebuildReplayWorldState = (targetMs: number) => {
      if (!activeReplayInit) return;
      replayCollectedSet.clear();
      for (const id of activeReplayInit.initiallyCollectedIds) {
        replayCollectedSet.add(id);
      }
      chapter.switches.forEach((sw) => switchActivated.set(sw.id, false));
      activeCheckpointId = null;
      isPlaneB = false;
      gravityQuad = initialQuad;
      camRollImpulse = 0;

      let nextIdx = 0;
      for (let i = 0; i < activeReplayInit.events.length; i++) {
        const ev = activeReplayInit.events[i];
        if (ev.t > targetMs) break;
        nextIdx = i + 1;
        if (ev.type === 'collect') {
          replayCollectedSet.add(ev.id);
        } else if (ev.type === 'switch') {
          switchActivated.set(ev.id, true);
        } else if (ev.type === 'checkpoint') {
          activeCheckpointId = ev.id;
        } else if (ev.type === 'phase') {
          isPlaneB = ev.planeB;
        } else if (ev.type === 'gravity') {
          gravityQuad = ev.quad;
        }
      }
      replayNextEventIdx = nextIdx;
      setPhasePlaneB(isPlaneB);
      setGravityQuadHud(gravityQuad);
      lastHudGravityQuad = gravityQuad;

      const diffCfgReplay = getDifficultyConfig(activeReplayInit.difficulty);
      simTime = targetMs / 1000;
      movingTime = simTime * diffCfgReplay.platformSpeedScale;

      chapter.platforms.forEach((p) => {
        const pos = platPos.get(p.id)!;
        if (p.kind === 'moving') {
          const t =
            (Math.sin(movingTime * (p.speed || 1.4) + (p.phaseOffset || 0)) + 1) *
            0.5;
          pos.x = p.x + (p.moveX || 0) * t;
          pos.y = p.y + (p.moveY || 0) * t;
          pos.dx = 0;
          pos.dy = 0;
        } else if (p.kind === 'bridge' || p.kind === 'gate') {
          const opened = chapter.switches.some(
            (sw) => sw.targetPlatformId === p.id && switchActivated.get(sw.id),
          );
          const anim = opened ? 1 : 0;
          platformAnimT.set(p.id, anim);
          pos.x = p.x + (p.activeOffsetX || 0) * anim;
          pos.y = p.y + (p.activeOffsetY || 0) * anim;
          pos.dx = 0;
          pos.dy = 0;
        }
      });

      inkBlobs.forEach((b) => b.reset());
      if (targetMs > 0 && inkBlobs.length > 0) {
        const simSec = targetMs / 1000;
        const slices = Math.min(800, Math.max(1, Math.ceil(simSec / 0.05)));
        const sliceDt = simSec / slices;
        for (let s = 0; s < slices; s++) {
          for (const blob of inkBlobs) {
            blob.update(sliceDt, activeReplayInit.difficulty, 1, player.x, player.y);
          }
        }
      }

      clearTransientReplayEffects();
      moveSmearStrokeId += 1;
      trailStrokeId += 1;

      const sampled = sampleReplayFrame(activeReplayInit.frames, targetMs);
      replayPrevFrame = sampled;
      if (sampled) {
        player.x = sampled.x;
        player.y = sampled.y;
        player.vx = sampled.vx;
        player.vy = sampled.vy;
        player.squashX = sampled.squashX;
        player.squashY = sampled.squashY;
        player.facing = sampled.facing;
        player.grounded = sampled.grounded;
        player.deadTimer = sampled.dead ? 0.3 : 0;
        player.blinkTimer = sampled.blink ? -0.05 : 2.0;
        isPlaneB = sampled.isPlaneB;
        setPhasePlaneB(isPlaneB);
        moveSmearLastX = sampled.x;
        moveSmearLastY = sampled.y;
        trailLastX = sampled.x;
        trailLastY = sampled.y;
        const vp = getViewportCssSize();
        const camSnap = computeCameraFraming(player.x, player.y, vp.vw, vp.vh);
        camX = camSnap.targetX;
        camY = camSnap.targetY;
      }
    };

    if (activeReplayInit) {
      rebuildReplayWorldState(0);
    } else {
      emitLevelProgress(true);
    }

    let lastTime = performance.now();
    let rafId = 0;
    let lastNearbyId: string | null = null;
    let lastGhostHudSyncAt = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.max(0, Math.min(rawDt, 0.033));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewW = canvas.width / dpr;
      const viewH = canvas.height / dpr;

      const activeReplay = replayDataRef.current;
      let fxDt = pausedRef.current ? 0 : dt;
      let replayCameraSnap = false;

      if (pausedRef.current && !activeReplay) {
        keysDown.clear();
        keysJustPressed.clear();
        shakeTrauma = 0;
      }

      if (activeReplay) {
        keysDown.clear();
        keysJustPressed.clear();
        const replayDiffCfg = getDifficultyConfig(activeReplay.difficulty);

        if (replaySeekTargetRef.current !== null) {
          const target = Math.max(
            0,
            Math.min(replayTotalMs, replaySeekTargetRef.current),
          );
          replaySeekTargetRef.current = null;
          replayCursorMs = target;
          rebuildReplayWorldState(target);
          setReplayTimeMs(Math.round(replayCursorMs));
          replayCameraSnap = true;
          fxDt = 0;
        } else if (replayPlayingRef.current) {
          const stepMs = dt * 1000 * replaySpeedRef.current;
          const nextCursor = Math.min(replayTotalMs, replayCursorMs + stepMs);
          const deltaSec = Math.max(0, (nextCursor - replayCursorMs) / 1000);
          replayCursorMs = nextCursor;
          simTime += deltaSec;
          movingTime += deltaSec * replayDiffCfg.platformSpeedScale;
          fxDt = deltaSec;

          while (
            replayNextEventIdx < activeReplay.events.length &&
            activeReplay.events[replayNextEventIdx].t <= replayCursorMs
          ) {
            applyReplayEventFx(
              activeReplay.events[replayNextEventIdx],
              replaySpeedRef.current <= 2,
            );
            replayNextEventIdx += 1;
          }

          if (replayCursorMs >= replayTotalMs && replayPlayingRef.current) {
            setReplayPlaying(false);
          }
          if (now - replayLastHudSyncAt >= 60 || replayCursorMs >= replayTotalMs) {
            replayLastHudSyncAt = now;
            setReplayTimeMs(Math.round(replayCursorMs));
          }
        } else {
          fxDt = 0;
        }

        const timeDilationScale =
          timeDilationRemaining > 0 ? TIME_DILATION_SLOW_FACTOR : 1;
        if (fxDt > 0) {
          for (const p of chapter.platforms) {
            const pos = platPos.get(p.id)!;
            if (p.kind === 'moving') {
              const t =
                (Math.sin(movingTime * (p.speed || 1.4) + (p.phaseOffset || 0)) +
                  1) *
                0.5;
              const nx = p.x + (p.moveX || 0) * t;
              const ny = p.y + (p.moveY || 0) * t;
              pos.dx = nx - pos.x;
              pos.dy = ny - pos.y;
              pos.x = nx;
              pos.y = ny;
            } else if (p.kind === 'bridge' || p.kind === 'gate') {
              const isActive = chapter.switches.some(
                (sw) => sw.targetPlatformId === p.id && switchActivated.get(sw.id),
              );
              const curT = platformAnimT.get(p.id) || 0;
              const targetT = isActive ? 1 : 0;
              const nextT = curT + (targetT - curT) * Math.min(1, 5.5 * fxDt);
              platformAnimT.set(p.id, nextT);
              const nx = p.x + (p.activeOffsetX || 0) * nextT;
              const ny = p.y + (p.activeOffsetY || 0) * nextT;
              pos.dx = nx - pos.x;
              pos.dy = ny - pos.y;
              pos.x = nx;
              pos.y = ny;
            } else {
              pos.dx = 0;
              pos.dy = 0;
            }
          }
          for (const blob of inkBlobs) {
            blob.update(
              fxDt,
              activeReplay.difficulty,
              timeDilationScale,
              player.x,
              player.y,
            );
          }
        }

        const sampled = sampleReplayFrame(activeReplay.frames, replayCursorMs);
        if (sampled) {
          const jumpDist = Math.hypot(sampled.x - player.x, sampled.y - player.y);
          if (jumpDist > 140) {
            moveSmearStrokeId += 1;
            moveSmearLastX = sampled.x;
            moveSmearLastY = sampled.y;
            trailStrokeId += 1;
            trailLastX = sampled.x;
            trailLastY = sampled.y;
            replayCameraSnap = true;
          }
          player.x = sampled.x;
          player.y = sampled.y;
          player.vx = sampled.vx;
          player.vy = sampled.vy;
          player.squashX = sampled.squashX;
          player.squashY = sampled.squashY;
          player.facing = sampled.facing;
          player.grounded = sampled.grounded;
          player.deadTimer = sampled.dead ? 0.3 : 0;
          player.blinkTimer = sampled.blink ? -0.05 : 2.0;
          player.completed = false;
          if (sampled.isPlaneB !== isPlaneB) {
            isPlaneB = sampled.isPlaneB;
            setPhasePlaneB(isPlaneB);
          }
          shieldRemaining = sampled.shield ? 1 : 0;
          speedRemaining = sampled.speed ? 1 : 0;
          invincibleRemaining = sampled.invincible ? 1 : 0;
          featherRemaining = sampled.feather ? 1 : 0;
          timeDilationRemaining = sampled.timeDilation ? 1 : 0;
          beaconRemaining = sampled.beacon ? 1 : 0;
          magnetRemaining = sampled.magnet ? 1 : 0;

          if (
            fxDt > 0 &&
            replayPrevFrame &&
            !replayPrevFrame.grounded &&
            sampled.grounded &&
            replayPrevFrame.vy > 115
          ) {
            const landBgFx = equippedBgSkinRef.current?.bgPalette?.premiumFx;
            if (landBgFx) {
              const fxIntensity = Math.min(
                1.15,
                Math.max(0.45, (replayPrevFrame.vy - 110) / 520),
              );
              spawnBgLandingEffect(
                bgLandingState,
                player.x,
                player.y + DOT_RADIUS,
                landBgFx,
                fxIntensity,
                prefersReducedMotion,
              );
            }
          }
          replayPrevFrame = sampled;
        }
      } else if (!pausedRef.current) {
        const diffCfg = getDifficultyConfig(difficultyRef.current);
        const rushPaceScale =
          bossRushModifierRef.current === 'hyper_pace' ? 1.28 : 1;
        simTime += dt;
        movingTime += dt * diffCfg.platformSpeedScale * rushPaceScale;
        replayElapsedMs += dt * 1000;
        replaySampleAccumMs += dt * 1000;
        if (!player.completed) {
          callbacksRef.current.onElapsedTick(dt);
        }

        if (hasCanvasFold) {
          const prevFoldMix = foldMix;
          const targetFoldMix = canvasFolded ? 1 : 0;
          if (Math.abs(targetFoldMix - foldMix) > 0.0005) {
            const rawPlayerX = unfoldX(player.x, prevFoldMix);
            const rawCastLedges = castLedges.map((cl) => ({
              cl,
              rawX: unfoldX(cl.x, prevFoldMix),
            }));
            foldMix =
              foldMix + (targetFoldMix - foldMix) * Math.min(1, 14 * dt);
            if (Math.abs(targetFoldMix - foldMix) < 0.002) {
              foldMix = targetFoldMix;
            }
            player.x = foldedX(rawPlayerX, foldMix);
            for (const entry of rawCastLedges) {
              entry.cl.x = foldedX(entry.rawX, foldMix);
            }
          }
        }

        if (
          (ghostReplayRef.current || speedrunBestMsRef.current != null) &&
          now - lastGhostHudSyncAt >= 80
        ) {
          lastGhostHudSyncAt = now;
          const gReplay = ghostReplayRef.current;
          const ghostFrame =
            gReplay && showGhostRef.current
              ? sampleReplayFrame(gReplay.frames, replayElapsedMs)
              : null;
          const deltaMs = ghostFrame
            ? Math.round(((ghostFrame.x - player.x) / BASE_MOVE_SPEED) * 1000)
            : null;
          setGhostPaceHud({
            elapsedMs: Math.round(replayElapsedMs),
            deltaMs,
            bestMs: speedrunBestMsRef.current ?? null,
            ghostLabel: gReplay ? (gReplay.playerName ?? 'Ghost') : null,
          });
        }

        const performVoidBlink = () => {
          const blinkBasis = getGravityBasis(gravityQuad);
          const startX = player.x;
          const startY = player.y;
          const dir = player.facing >= 0 ? 1 : -1;
          let destX = Math.max(
            DOT_RADIUS + 4,
            Math.min(
              chapter.worldWidth - DOT_RADIUS - 4,
              startX + blinkBasis.tx * dir * VOID_BLINK_DISTANCE_PX,
            ),
          );
          let destY = Math.max(
            DOT_RADIUS + 4,
            Math.min(
              chapter.worldHeight - DOT_RADIUS - 4,
              startY + blinkBasis.ty * dir * VOID_BLINK_DISTANCE_PX,
            ),
          );

          // Bypass all intervening walls/gates along the path; resolve destination overlap safely
          for (let pass = 0; pass < 3; pass++) {
            let adjusted = false;
            for (const p of chapter.platforms) {
              if (!isPlatformSolid(p) || p.kind === 'spring') continue;
              const pos = platPos.get(p.id)!;
              if (
                destX + DOT_RADIUS > pos.x &&
                destX - DOT_RADIUS < pos.x + p.w &&
                destY + DOT_RADIUS > pos.y &&
                destY - DOT_RADIUS < pos.y + p.h
              ) {
                if (blinkBasis.gy !== 0) {
                  destY =
                    blinkBasis.gy === 1
                      ? pos.y - DOT_RADIUS
                      : pos.y + p.h + DOT_RADIUS;
                  player.vy = 0;
                } else {
                  destX =
                    blinkBasis.gx === -1
                      ? pos.x + p.w + DOT_RADIUS
                      : pos.x - DOT_RADIUS;
                  player.vx = 0;
                }
                adjusted = true;
              }
            }
            if (!adjusted) break;
          }

          player.x = destX;
          player.y = destY;
          if (blinkBasis.gy !== 0) {
            player.vy = Math.min(player.vy * blinkBasis.gy, 90) * blinkBasis.gy;
          } else {
            player.vx = Math.min(player.vx * blinkBasis.gx, 90) * blinkBasis.gx;
          }
          player.grounded = false;
          player.standingPlatformId = null;
          player.coyoteTimer = Math.max(player.coyoteTimer, 0.14);
          player.squashX = 1.32;
          player.squashY = 0.72;
          moveSmearStrokeId += 1;
          moveSmearLastX = destX;
          moveSmearLastY = destY;
          trailStrokeId += 1;
          trailLastX = destX;
          trailLastY = destY;
          addShake(0.24);

          voidBlinkArcs.push({
            x1: startX,
            y1: startY,
            x2: destX,
            y2: destY,
            life: 0,
            maxLife: 0.42,
          });
          splashRipples.push({
            x: startX,
            y: startY,
            life: 0,
            maxLife: 0.36,
            maxRadius: 34,
            color: '#E879F9',
          });
          splashRipples.push({
            x: destX,
            y: destY,
            life: 0,
            maxLife: 0.44,
            maxRadius: 42,
            color: '#E879F9',
          });
          spawnParticles(startX, startY, 14, '#E879F9', 185);
          spawnParticles(destX, destY, 18, '#F0ABFC', 210);
          spawnFloatingText(destX, destY - 20, 'Void Blink!', '#E879F9');
        };

        const applyPowerUpActivation = (
          kind: PowerUpKind,
          duration: number,
          fxX: number,
          fxY: number,
        ) => {
          if (kind === 'void_blink') {
            performVoidBlink();
            return;
          }
          const def = getShopPowerUpById(kind);
          const color = def?.color ?? '#34D399';
          const label = def ? `${def.name}!` : 'Power-Up!';
          if (kind === 'speed') {
            speedRemaining = Math.max(speedRemaining, duration);
          } else if (kind === 'invincible') {
            invincibleRemaining = Math.max(invincibleRemaining, duration);
          } else if (kind === 'magnet') {
            magnetRemaining = Math.max(magnetRemaining, duration);
          } else if (kind === 'beacon') {
            beaconRemaining = Math.max(beaconRemaining, duration);
            lumenFlare = Math.max(lumenFlare, 0.9);
          } else if (kind === 'feather') {
            featherRemaining = Math.max(featherRemaining, duration);
            const maxAir = (chapter.abilities.doubleJump ? 1 : 0) + 1;
            player.airJumpsRemaining = Math.min(maxAir, player.airJumpsRemaining + 1);
          } else if (kind === 'shield') {
            shieldRemaining = Math.max(shieldRemaining, duration);
          } else if (kind === 'time_dilation') {
            timeDilationRemaining = Math.max(timeDilationRemaining, duration);
          }
          spawnParticles(fxX, fxY, 16, color, 180);
          spawnFloatingText(fxX, fxY - 18, label, color);
        };

        const pendingTrig = pendingPowerUpTriggerRef.current;
        if (
          pendingTrig &&
          pendingTrig.nonce !== lastConsumedTriggerNonceRef.current
        ) {
          lastConsumedTriggerNonceRef.current = pendingTrig.nonce;
          applyPowerUpActivation(
            pendingTrig.kind,
            pendingTrig.duration,
            player.x,
            player.y,
          );
        }

        // Update Power-Up timers
        if (speedRemaining > 0) speedRemaining = Math.max(0, speedRemaining - dt);
        if (invincibleRemaining > 0)
          invincibleRemaining = Math.max(0, invincibleRemaining - dt);
        if (magnetRemaining > 0)
          magnetRemaining = Math.max(0, magnetRemaining - dt);
        if (beaconRemaining > 0)
          beaconRemaining = Math.max(0, beaconRemaining - dt);
        if (featherRemaining > 0)
          featherRemaining = Math.max(0, featherRemaining - dt);
        if (shieldRemaining > 0)
          shieldRemaining = Math.max(0, shieldRemaining - dt);
        if (timeDilationRemaining > 0)
          timeDilationRemaining = Math.max(0, timeDilationRemaining - dt);

        if (
          Math.abs(speedRemaining - lastReportedPu.speed) > 0.08 ||
          Math.abs(invincibleRemaining - lastReportedPu.inv) > 0.08 ||
          Math.abs(magnetRemaining - lastReportedPu.magnet) > 0.08 ||
          Math.abs(beaconRemaining - lastReportedPu.beacon) > 0.08 ||
          Math.abs(featherRemaining - lastReportedPu.feather) > 0.08 ||
          Math.abs(shieldRemaining - lastReportedPu.shield) > 0.08 ||
          Math.abs(timeDilationRemaining - lastReportedPu.timeDilation) > 0.08 ||
          (speedRemaining === 0 && lastReportedPu.speed > 0) ||
          (invincibleRemaining === 0 && lastReportedPu.inv > 0) ||
          (magnetRemaining === 0 && lastReportedPu.magnet > 0) ||
          (beaconRemaining === 0 && lastReportedPu.beacon > 0) ||
          (featherRemaining === 0 && lastReportedPu.feather > 0) ||
          (shieldRemaining === 0 && lastReportedPu.shield > 0) ||
          (timeDilationRemaining === 0 && lastReportedPu.timeDilation > 0)
        ) {
          lastReportedPu = {
            speed: speedRemaining,
            inv: invincibleRemaining,
            magnet: magnetRemaining,
            beacon: beaconRemaining,
            feather: featherRemaining,
            shield: shieldRemaining,
            timeDilation: timeDilationRemaining,
          };
          callbacksRef.current.onPowerUpChange({
            speedRemaining,
            invincibleRemaining,
            magnetRemaining,
            beaconRemaining,
            featherRemaining,
            shieldRemaining,
            timeDilationRemaining,
          });
        }

        const timeDilationScale =
          timeDilationRemaining > 0 ? TIME_DILATION_SLOW_FACTOR : 1;

        // Cleanup expired cast ledges & wireframe erasures
        for (let i = castLedges.length - 1; i >= 0; i--) {
          if (simTime >= castLedges[i].expiresAt) {
            const exp = castLedges[i];
            spawnParticles(exp.x + exp.w * 0.5, exp.y + exp.h * 0.5, 6, chapter.theme.accent, 80);
            castLedges.splice(i, 1);
          }
        }
        for (const [pid, erasedAt] of wireframeErasedUntil.entries()) {
          if (simTime >= erasedAt) {
            wireframeTelegraphUntil.delete(pid);
            wireframeErasedUntil.delete(pid);
          }
        }

        // Update Echo expiration & Hold Plates (depressed by Dot or active Echo)
        if (echoClone && simTime >= echoClone.expiresAt) {
          spawnParticles(echoClone.x, echoClone.y, 10, '#22D3EE', 130);
          echoClone = null;
        }
        for (const sw of chapter.switches) {
          if (sw.kind !== 'hold_plate') continue;
          if (isInsideFoldPocket(sw.x)) {
            holdPlateDepressed.set(sw.id, false);
            continue;
          }
          const swBasis = getGravityBasis(mountToQuad(sw.mount, 0));
          const plateCx = foldedX(sw.x) - swBasis.gx * 10;
          const plateCy = sw.y - swBasis.gy * 10;
          const dotOn =
            player.deadTimer <= 0 &&
            Math.abs(player.x - plateCx) < 34 &&
            Math.abs(player.y - plateCy) < 34;
          const echoOn =
            Boolean(echoClone) &&
            Math.abs(echoClone!.x - plateCx) < 36 &&
            Math.abs(echoClone!.y - plateCy) < 36;
          holdPlateDepressed.set(sw.id, dotOn || echoOn);
        }

        // Update moving, bridge, gate, and hold_gate platforms
        for (const p of chapter.platforms) {
          const pos = platPos.get(p.id)!;
          if (p.kind === 'moving') {
            const t =
              (Math.sin(movingTime * (p.speed || 1.4) + (p.phaseOffset || 0)) +
                1) *
              0.5;
            const rawX = p.x + (p.moveX || 0) * t;
            platRawX.set(p.id, rawX);
            const nx = foldedX(rawX);
            const ny = p.y + (p.moveY || 0) * t;
            pos.dx = nx - pos.x;
            pos.dy = ny - pos.y;
            pos.x = nx;
            pos.y = ny;
          } else if (p.kind === 'bridge' || p.kind === 'gate' || p.kind === 'hold_gate') {
            const isActive =
              p.kind === 'hold_gate'
                ? chapter.switches.some(
                    (sw) =>
                      sw.kind === 'hold_plate' &&
                      sw.targetPlatformId === p.id &&
                      Boolean(holdPlateDepressed.get(sw.id)),
                  )
                : chapter.switches.some(
                    (sw) =>
                      sw.targetPlatformId === p.id && switchActivated.get(sw.id),
                  );
            const curT = platformAnimT.get(p.id) || 0;
            const targetT = isActive ? 1 : 0;
            const rate = p.kind === 'hold_gate' ? 7.5 : 5.5;
            const nextT = curT + (targetT - curT) * Math.min(1, rate * dt);
            platformAnimT.set(p.id, nextT);
            const rawX = p.x + (p.activeOffsetX || 0) * nextT;
            platRawX.set(p.id, rawX);
            const nx = foldedX(rawX);
            const ny = p.y + (p.activeOffsetY || 0) * nextT;
            pos.dx = nx - pos.x;
            pos.dy = ny - pos.y;
            pos.x = nx;
            pos.y = ny;
          } else {
            const nx = foldedX(p.x);
            pos.dx = nx - pos.x;
            pos.dy = 0;
            pos.x = nx;
          }

          if (p.kind === 'crumble') {
            const st = crumbleMap.get(p.id)!;
            if (st.triggeredAt !== null && st.brokenAt === null) {
              st.dissolveElapsed += dt * timeDilationScale;
              if (st.dissolveElapsed >= 0.52 * diffCfg.crumbleDelayScale) {
                st.brokenAt = simTime;
                spawnParticles(
                  pos.x + p.w * 0.5,
                  pos.y + p.h * 0.5,
                  10,
                  chapter.theme.platformStroke,
                  120,
                );
              }
            }
            if (st.brokenAt !== null && simTime - st.brokenAt >= 2.3) {
              st.triggeredAt = null;
              st.brokenAt = null;
              st.dissolveElapsed = 0;
            }
          }
        }

        // Update patrolling & predatory Ink Enemies scaled by difficulty and Time Dilation
        const rawPlayerXForEnemies = unfoldX(player.x);
        for (const blob of inkBlobs) {
          blob.update(
            dt,
            difficultyRef.current,
            timeDilationScale * rushPaceScale,
            rawPlayerXForEnemies,
            player.y,
          );
        }

        if (player.deadTimer > 0) {
          player.deadTimer -= dt;
          if (player.deadTimer <= 0) {
            respawnAtCheckpoint();
          }
        } else if (!player.completed) {
          const kb = controlProfileRef.current.keyBindings;
          const isAnyDown = (codes: string[]) =>
            codes.some((code) => keysDown.has(code));
          const isAnyJustPressed = (codes: string[]) =>
            codes.some((code) => keysJustPressed.has(code));

          if (
            isAnyJustPressed(kb.retry) ||
            touchInputRef.current.retryJustPressed
          ) {
            touchInputRef.current.retryJustPressed = false;
            respawnAtCheckpoint();
          }

          const interactPressed =
            isAnyJustPressed(kb.interact) ||
            touchInputRef.current.interactJustPressed;
          touchInputRef.current.interactJustPressed = false;

          // Check NPC proximity
          let foundNpc: NpcDef | null = null;
          for (const npc of chapter.npcs) {
            if (isInsideFoldPocket(npc.x)) continue;
            const d = Math.hypot(
              player.x - foldedX(npc.x),
              player.y - (npc.y - 16),
            );
            if (d < 64) {
              foundNpc = npc;
              break;
            }
          }
          if ((foundNpc?.id ?? null) !== lastNearbyId) {
            lastNearbyId = foundNpc?.id ?? null;
            setNearbyNpc(foundNpc);
          }

          if (foundNpc && interactPressed) {
            openNpcDialogue(foundNpc);
          }

          const gBasis = getGravityBasis(gravityQuad);
          const moveLeft =
            isAnyDown(kb.moveLeft) || touchInputRef.current.left;
          const moveRight =
            isAnyDown(kb.moveRight) || touchInputRef.current.right;
          const moveDownAssist = isAnyDown(['ArrowDown', 'KeyS']);

          const jumpJustPressed =
            isAnyJustPressed(kb.jump) ||
            touchInputRef.current.jumpJustPressed;
          const jumpHeld =
            isAnyDown(kb.jump) || touchInputRef.current.jumpHeld;

          const phaseJustPressed =
            isAnyJustPressed(kb.phase) ||
            touchInputRef.current.phaseJustPressed;

          const echoJustPressed =
            isAnyJustPressed(kb.echo) ||
            touchInputRef.current.echoJustPressed;

          const inkCastJustPressed =
            isAnyJustPressed(kb.inkCast) ||
            touchInputRef.current.inkCastJustPressed;

          const foldJustPressed =
            hasCanvasFold &&
            (isAnyJustPressed(['KeyV', 'KeyG']) ||
              (!chapter.abilities.echoClone && isAnyJustPressed(kb.echo)) ||
              touchInputRef.current.foldJustPressed);

          touchInputRef.current.jumpJustPressed = false;
          touchInputRef.current.phaseJustPressed = false;
          touchInputRef.current.foldJustPressed = false;
          touchInputRef.current.echoJustPressed = false;
          touchInputRef.current.inkCastJustPressed = false;

          if (foldJustPressed) {
            canvasFolded = !canvasFolded;
            setCanvasFoldedHud(canvasFolded);
            soundEngine.playCanvasFold(canvasFolded);
            addShake(0.22);
            const rawPxNow = unfoldX(player.x);
            if (canvasFolded) {
              for (const c of sortedCreases) {
                if (rawPxNow >= c.x1 - 2 && rawPxNow <= c.x2 + 2) {
                  const mid = (c.x1 + c.x2) * 0.5;
                  const targetRaw =
                    rawPxNow < mid ? c.x1 - DOT_RADIUS - 3 : c.x2 + DOT_RADIUS + 3;
                  player.x = foldedX(targetRaw, foldMix);
                  break;
                }
              }
            }
            for (const c of sortedCreases) {
              const seamFx = foldedX(c.x1, foldMix);
              splashRipples.push({
                x: seamFx,
                y: player.y,
                life: 0,
                maxLife: 0.45,
                maxRadius: 46,
                color: '#A78BFA',
              });
              spawnParticles(seamFx, player.y, 10, '#C4B5FD', 155);
            }
            spawnFloatingText(
              player.x,
              player.y - 26,
              canvasFolded ? 'Canvas Folded!' : 'Canvas Unfolded',
              '#C4B5FD',
            );
          }

          // Record 3.5s trailing echo path buffer
          if (
            echoTrailBuffer.length === 0 ||
            simTime - echoTrailBuffer[echoTrailBuffer.length - 1].t >= 0.045
          ) {
            echoTrailBuffer.push({
              t: simTime,
              x: player.x,
              y: player.y,
              gravityQuad,
            });
            while (
              echoTrailBuffer.length > 0 &&
              simTime - echoTrailBuffer[0].t > 3.5
            ) {
              echoTrailBuffer.shift();
            }
          }

          // Temporal Echo Clone activation (3.5s duration)
          if (
            chapter.abilities.echoClone &&
            echoJustPressed &&
            simTime >= echoCooldownUntil &&
            !activeInkStream
          ) {
            const snap = echoTrailBuffer.slice(-18).map((n) => ({ x: n.x, y: n.y }));
            echoClone = {
              x: player.x,
              y: player.y,
              gravityQuad,
              expiresAt: simTime + 3.5,
              trailSnapshot: snap,
            };
            echoCooldownUntil = simTime + 0.35;
            soundEngine.playEchoSpawn();
            spawnParticles(player.x, player.y, 14, '#22D3EE', 165);
            spawnFloatingText(
              player.x - gBasis.gx * 24,
              player.y - gBasis.gy * 24,
              'Temporal Echo',
              '#22D3EE',
            );
          }

          // Self-Cast Ink Ledge activation (2 charges refreshed on surface landing; supports all 4 walls)
          if (
            chapter.abilities.inkCast &&
            inkCastJustPressed &&
            inkCastCharges > 0 &&
            !activeInkStream
          ) {
            inkCastCharges -= 1;
            castLedgeSeq += 1;
            const onWall = gBasis.gx !== 0;
            const ledgeW = onWall ? 18 : 96;
            const ledgeH = onWall ? 96 : 18;
            const lx = onWall
              ? gBasis.gx === 1
                ? player.x + DOT_RADIUS + 4
                : player.x - DOT_RADIUS - ledgeW - 4
              : Math.max(
                  20,
                  Math.min(chapter.worldWidth - ledgeW - 20, player.x - ledgeW * 0.5),
                );
            const ly = onWall
              ? Math.max(
                  20,
                  Math.min(chapter.worldHeight - ledgeH - 20, player.y - ledgeH * 0.5),
                )
              : gBasis.gy === 1
                ? player.y + DOT_RADIUS + 4
                : player.y - DOT_RADIUS - ledgeH - 4;
            castLedges.push({
              id: `cast_ledge_${castLedgeSeq}`,
              x: lx,
              y: ly,
              w: ledgeW,
              h: ledgeH,
              createdAt: simTime,
              expiresAt: simTime + 3.4,
            });
            if (castLedges.length > 3) {
              castLedges.shift();
            }
            const vNormCast = player.vx * gBasis.gx + player.vy * gBasis.gy;
            if (vNormCast > 0) {
              player.vx -= vNormCast * gBasis.gx;
              player.vy -= vNormCast * gBasis.gy;
            }
            soundEngine.playInkCast();
            spawnParticles(
              lx + ledgeW * 0.5,
              ly + ledgeH * 0.5,
              12,
              chapter.theme.accent,
              140,
            );
            spawnFloatingText(
              player.x - gBasis.gx * 24,
              player.y - gBasis.gy * 24,
              'Ink Ledge!',
              chapter.theme.accent,
            );
          }

          if (chapter.abilities.phaseShift && phaseJustPressed) {
            isPlaneB = !isPlaneB;
            setPhasePlaneB(isPlaneB);
            replayEvents.push({
              t: Math.round(replayElapsedMs),
              type: 'phase',
              planeB: isPlaneB,
            });
            captureReplayFrame(true);
            soundEngine.playPhaseShift(isPlaneB);
            spawnParticles(
              player.x,
              player.y,
              10,
              isPlaneB ? '#FB923C' : '#38BDF8',
              150,
            );
            for (const p of chapter.platforms) {
              if (!isPlatformSolid(p)) continue;
              const pos = platPos.get(p.id)!;
              if (
                player.x + DOT_RADIUS > pos.x &&
                player.x - DOT_RADIUS < pos.x + p.w &&
                player.y + DOT_RADIUS > pos.y &&
                player.y - DOT_RADIUS < pos.y + p.h
              ) {
                if (gBasis.gx === -1) {
                  player.x = pos.x + p.w + DOT_RADIUS + 1;
                  player.vx = 0;
                } else if (gBasis.gx === 1) {
                  player.x = pos.x - DOT_RADIUS - 1;
                  player.vx = 0;
                } else if (gBasis.gy === 1) {
                  player.y = pos.y - DOT_RADIUS - 1;
                  player.vy = 0;
                } else {
                  player.y = pos.y + p.h + DOT_RADIUS + 1;
                  player.vy = 0;
                }
              }
            }
          }

          // Active Ink-Stream Conduit Ride (bypasses gravity & platform collisions until exit)
          let prevPlayerX = player.x;
          let prevPlayerY = player.y;
          let preCollisionVx = player.vx;
          let preCollisionVy = player.vy;
          let wasGrounded = player.grounded;
          let standingSurface: 'ink' | 'water' | null = null;
          let splashedThisFrame = false;

          const findOverlappingPool = (): {
            id: string;
            kind: 'ink' | 'water';
            surfaceY: number;
          } | null => {
            for (const lp of chapter.platforms) {
              if (lp.kind !== 'ink_pool' && lp.kind !== 'water_pool') continue;
              const lPos = platPos.get(lp.id)!;
              if (
                player.x + DOT_RADIUS * 0.65 > lPos.x &&
                player.x - DOT_RADIUS * 0.65 < lPos.x + lp.w &&
                player.y + DOT_RADIUS > lPos.y &&
                player.y - DOT_RADIUS < lPos.y + lp.h
              ) {
                return {
                  id: lp.id,
                  kind: lp.kind === 'ink_pool' ? 'ink' : 'water',
                  surfaceY: lPos.y,
                };
              }
            }
            return null;
          };

          if (activeInkStream) {
            activeInkStream.t = Math.min(
              1,
              activeInkStream.t + dt / activeInkStream.duration,
            );
            const u = activeInkStream.t;
            const ease = u * u * (3 - 2 * u);
            const inv = 1 - ease;
            const nextX =
              inv * inv * activeInkStream.fromX +
              2 * inv * ease * activeInkStream.ctrlX +
              ease * ease * activeInkStream.toX;
            const nextY =
              inv * inv * activeInkStream.fromY +
              2 * inv * ease * activeInkStream.ctrlY +
              ease * ease * activeInkStream.toY;
            player.vx = (nextX - player.x) / Math.max(0.001, dt);
            player.vy = (nextY - player.y) / Math.max(0.001, dt);
            player.x = nextX;
            player.y = nextY;
            const tanVel = player.vx * gBasis.tx + player.vy * gBasis.ty;
            player.facing = tanVel >= 0 ? 1 : -1;
            player.grounded = false;
            player.standingPlatformId = null;
            player.coyoteTimer = 0.1;
            player.squashX = 1.24;
            player.squashY = 0.78;
            isIntroDropping = false;

            if (activeInkStream.t >= 1) {
              const sDx = activeInkStream.toX - activeInkStream.fromX;
              const sDy = activeInkStream.toY - activeInkStream.fromY;
              const sLen = Math.max(1, Math.hypot(sDx, sDy));
              player.vx = (sDx / sLen) * 165 - gBasis.gx * 175;
              player.vy = (sDy / sLen) * 165 - gBasis.gy * 175;
              player.airJumpsRemaining =
                (chapter.abilities.doubleJump ? 1 : 0) +
                (featherRemaining > 0 ? 1 : 0);
              inkCastCharges = 2;
              inkStreamCooldownUntil = simTime + 0.55;
              spawnParticles(
                player.x,
                player.y,
                14,
                activeInkStream.color,
                165,
              );
              activeInkStream = null;
            }
          } else {
            if (player.grounded && player.standingPlatformId) {
              const pPos = platPos.get(player.standingPlatformId);
              if (pPos) {
                player.x += pPos.dx;
                player.y += pPos.dy;
              }
              const standPlat = chapter.platforms.find(
                (pl) => pl.id === player.standingPlatformId,
              );
              if (standPlat?.kind === 'conveyor' && standPlat.conveyorSpeed) {
                player.x += gBasis.tx * standPlat.conveyorSpeed * timeDilationScale * dt;
                player.y += gBasis.ty * standPlat.conveyorSpeed * timeDilationScale * dt;
              }
            }

            if (player.grounded) {
              player.coyoteTimer = COYOTE_TIME;
              player.airJumpsRemaining =
                (chapter.abilities.doubleJump ? 1 : 0) +
                (featherRemaining > 0 ? 1 : 0);
              inkCastCharges = 2;
            } else {
              player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
            }

            if (jumpJustPressed) {
              player.jumpBuffer = JUMP_BUFFER_TIME;
            } else {
              player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
            }

            const currentMoveSpeed =
              (speedRemaining > 0 ? BASE_MOVE_SPEED * 1.42 : BASE_MOVE_SPEED) *
              (bossRushModifierRef.current === 'hyper_pace' ? 1.08 : 1);

            let moveTangentInput = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
            if (gBasis.gx !== 0 && moveTangentInput === 0 && moveDownAssist) {
              moveTangentInput = gBasis.ty > 0 ? 1 : -1;
            }
            const targetVt = moveTangentInput * currentMoveSpeed;
            if (targetVt !== 0) {
              player.facing = targetVt > 0 ? 1 : -1;
            }

            let vT = player.vx * gBasis.tx + player.vy * gBasis.ty;
            let vN = player.vx * gBasis.gx + player.vy * gBasis.gy;
            const accel = player.grounded ? 18 : 12;
            vT += (targetVt - vT) * Math.min(1, accel * dt);

            if (speedRemaining > 0 && Math.abs(vT) > 220) {
              const sStep = Math.hypot(
                player.x - trailLastX,
                player.y - trailLastY,
              );
              if (sStep >= 12) {
                pushInkTrailNode('speed', true, 0.28, 0, 1.15, 0.88);
                trailLastX = player.x;
                trailLastY = player.y;
              }
            }

            if (player.jumpBuffer > 0 && player.coyoteTimer > 0) {
              vN = JUMP_VEL;
              player.grounded = false;
              player.coyoteTimer = 0;
              player.jumpBuffer = 0;
              player.airJumpsRemaining =
                (chapter.abilities.doubleJump ? 1 : 0) +
                (featherRemaining > 0 ? 1 : 0);
              player.squashX = 0.74;
              player.squashY = 1.3;
              trailStrokeId += 1;
              jumpTrailTimer = 0.42;
              trailLastX = player.x;
              trailLastY = player.y;
              trailEchoDist = 0;
              pushInkTrailNode('jump', true, 0.4, 0, 0.74, 1.3);
              replayEvents.push({
                t: Math.round(replayElapsedMs),
                type: 'jump',
                x: Math.round(player.x * 10) / 10,
                y: Math.round(player.y * 10) / 10,
              });
              soundEngine.playJump();
              spawnParticles(
                player.x + DOT_RADIUS * gBasis.gx,
                player.y + DOT_RADIUS * gBasis.gy,
                6,
                chapter.theme.inkSecondary,
                90,
              );
            } else if (
              (chapter.abilities.doubleJump || featherRemaining > 0) &&
              jumpJustPressed &&
              !player.grounded &&
              player.coyoteTimer <= 0 &&
              player.airJumpsRemaining > 0
            ) {
              player.airJumpsRemaining -= 1;
              player.jumpBuffer = 0;
              vN = DOUBLE_JUMP_VEL;
              player.squashX = 0.72;
              player.squashY = 1.34;
              trailStrokeId += 1;
              jumpTrailTimer = 0.44;
              trailLastX = player.x;
              trailLastY = player.y;
              trailEchoDist = 0;
              pushInkTrailNode('double_jump', true, 0.42, 0, 0.72, 1.34);
              replayEvents.push({
                t: Math.round(replayElapsedMs),
                type: 'double_jump',
                x: Math.round(player.x * 10) / 10,
                y: Math.round(player.y * 10) / 10,
              });
              soundEngine.playDoubleJump();
              callbacksRef.current.onDoubleJump?.();
              spawnParticles(
                player.x + DOT_RADIUS * gBasis.gx,
                player.y + DOT_RADIUS * gBasis.gy,
                10,
                chapter.theme.accent,
                165,
              );
              splashRipples.push({
                x: player.x + DOT_RADIUS * 0.65 * gBasis.gx,
                y: player.y + DOT_RADIUS * 0.65 * gBasis.gy,
                life: 0,
                maxLife: 0.34,
                maxRadius: 24,
                color: chapter.theme.accent,
              });
            }

            if (!jumpHeld && vN < -180) {
              vN +=
                GRAVITY *
                (featherRemaining > 0 ? 1.05 : 1.45) *
                dt;
            }

            const fallGravityScale =
              featherRemaining > 0 && vN > 0 ? 0.62 : 1.0;
            const maxFall = featherRemaining > 0 ? 520 : 920;
            vN = Math.min(maxFall, vN + GRAVITY * fallGravityScale * dt);

            player.vx = vT * gBasis.tx + vN * gBasis.gx;
            player.vy = vT * gBasis.ty + vN * gBasis.gy;

            // Pass 1: Tangential motion & solid edge clamping
            if (gBasis.gy !== 0) {
              player.x += player.vx * dt;
              if (isIntroDropping && startPlat) {
                const startFx = foldedX(startPlat.x);
                const safeMinX = startFx + DOT_RADIUS + 10;
                const safeMaxX = startFx + startPlat.w - DOT_RADIUS - 10;
                player.x = Math.max(safeMinX, Math.min(safeMaxX, player.x));
              } else {
                player.x = Math.max(
                  DOT_RADIUS + 10,
                  Math.min(getFoldedWorldWidth() - DOT_RADIUS - 10, player.x),
                );
              }
              for (const p of chapter.platforms) {
                if (!isPlatformSolid(p) || p.kind === 'spring') continue;
                const pos = platPos.get(p.id)!;
                if (
                  player.x + DOT_RADIUS > pos.x &&
                  player.x - DOT_RADIUS < pos.x + p.w &&
                  player.y + DOT_RADIUS - 4 > pos.y &&
                  player.y - DOT_RADIUS + 4 < pos.y + p.h
                ) {
                  if (player.vx > 0) {
                    player.x = pos.x - DOT_RADIUS;
                  } else if (player.vx < 0) {
                    player.x = pos.x + p.w + DOT_RADIUS;
                  }
                  player.vx = 0;
                }
              }
            } else {
              player.y += player.vy * dt;
              player.y = Math.max(
                DOT_RADIUS + 10,
                Math.min(chapter.worldHeight - DOT_RADIUS - 10, player.y),
              );
              for (const p of chapter.platforms) {
                if (!isPlatformSolid(p) || p.kind === 'spring') continue;
                const pos = platPos.get(p.id)!;
                if (
                  player.y + DOT_RADIUS > pos.y &&
                  player.y - DOT_RADIUS < pos.y + p.h &&
                  player.x + DOT_RADIUS - 4 > pos.x &&
                  player.x - DOT_RADIUS + 4 < pos.x + p.w
                ) {
                  if (player.vy > 0) {
                    player.y = pos.y - DOT_RADIUS;
                  } else if (player.vy < 0) {
                    player.y = pos.y + p.h + DOT_RADIUS;
                  }
                  player.vy = 0;
                }
              }
            }

            // Pass 2: Normal (gravity axis) integration & solid/spring collision resolution
            wasGrounded = player.grounded;
            prevPlayerX = player.x;
            prevPlayerY = player.y;
            preCollisionVx = player.vx;
            preCollisionVy = player.vy;
            if (gBasis.gy !== 0) {
              player.y += player.vy * dt;
            } else {
              player.x += player.vx * dt;
            }
            player.grounded = false;
            player.standingPlatformId = null;

            const solidEntries: Array<{
              id: string;
              x: number;
              y: number;
              w: number;
              h: number;
              kind: PlatformDef['kind'];
              surface?: PlatformDef['surface'];
            }> = [];
            for (const p of chapter.platforms) {
              if (!isPlatformSolid(p)) continue;
              const pos = platPos.get(p.id)!;
              solidEntries.push({
                id: p.id,
                x: pos.x,
                y: pos.y,
                w: p.w,
                h: p.h,
                kind: p.kind,
                surface: p.surface,
              });
            }
            for (const cl of castLedges) {
              solidEntries.push({
                id: cl.id,
                x: cl.x,
                y: cl.y,
                w: cl.w,
                h: cl.h,
                kind: 'solid',
                surface: 'ink',
              });
            }

            const prevNormalCoord = prevPlayerX * gBasis.gx + prevPlayerY * gBasis.gy;
            for (const p of solidEntries) {
              const tangentOverlap =
                gBasis.gy !== 0
                  ? player.x + DOT_RADIUS - 2 > p.x &&
                    player.x - DOT_RADIUS + 2 < p.x + p.w
                  : player.y + DOT_RADIUS - 2 > p.y &&
                    player.y - DOT_RADIUS + 2 < p.y + p.h;
              if (!tangentOverlap) continue;

              const curNormalCoord = player.x * gBasis.gx + player.y * gBasis.gy;
              const vAlongG = player.vx * gBasis.gx + player.vy * gBasis.gy;
              const sStart =
                gravityQuad === 0
                  ? p.y
                  : gravityQuad === 1
                    ? -(p.x + p.w)
                    : gravityQuad === 2
                      ? -(p.y + p.h)
                      : p.x;
              const sEnd =
                gravityQuad === 0
                  ? p.y + p.h
                  : gravityQuad === 1
                    ? -p.x
                    : gravityQuad === 2
                      ? -p.y
                      : p.x + p.w;

              const sweptHit =
                vAlongG >= 0 &&
                prevNormalCoord + DOT_RADIUS <= sStart + 10 &&
                curNormalCoord + DOT_RADIUS >= sStart;
              const bodyOverlap =
                curNormalCoord + DOT_RADIUS > sStart &&
                curNormalCoord - DOT_RADIUS < sEnd;

              if (sweptHit || bodyOverlap) {
                const snapPlayerNormal = (targetN: number) => {
                  if (gravityQuad === 0) player.y = targetN;
                  else if (gravityQuad === 1) player.x = -targetN;
                  else if (gravityQuad === 2) player.y = -targetN;
                  else player.x = targetN;
                };
                const contactWorldX =
                  gravityQuad === 1
                    ? p.x + p.w
                    : gravityQuad === 3
                      ? p.x
                      : player.x;
                const contactWorldY =
                  gravityQuad === 0
                    ? p.y
                    : gravityQuad === 2
                      ? p.y + p.h
                      : player.y;

                if (p.kind === 'spring') {
                  snapPlayerNormal(sStart - DOT_RADIUS);
                  if (gBasis.gx !== 0) {
                    player.vx = SPRING_VEL * gBasis.gx;
                  } else {
                    player.vy = SPRING_VEL * gBasis.gy;
                  }
                  player.grounded = false;
                  isIntroDropping = false;
                  player.airJumpsRemaining = chapter.abilities.doubleJump ? 1 : 0;
                  inkCastCharges = 2;
                  player.squashX = 0.68;
                  player.squashY = 1.42;
                  trailStrokeId += 1;
                  jumpTrailTimer = 0.52;
                  trailLastX = player.x;
                  trailLastY = player.y;
                  trailEchoDist = 0;
                  pushInkTrailNode('spring', true, 0.46, 0, 0.68, 1.42);
                  addShake(0.16);
                  soundEngine.playSpring();
                  spawnParticles(
                    gBasis.gx !== 0 ? contactWorldX : p.x + p.w * 0.5,
                    gBasis.gy !== 0 ? contactWorldY : p.y + p.h * 0.5,
                    10,
                    chapter.theme.accent,
                    160,
                  );
                  const springBgFx = equippedBgSkinRef.current?.bgPalette?.premiumFx;
                  if (springBgFx) {
                    spawnBgLandingEffect(
                      bgLandingState,
                      contactWorldX,
                      contactWorldY,
                      springBgFx,
                      0.92,
                      prefersReducedMotion,
                    );
                  }
                  continue;
                }

                if (vAlongG >= 0) {
                  const suppressIntroImpact = isIntroDropping;
                  isIntroDropping = false;
                  const impactSpeed = Math.abs(vAlongG);
                  snapPlayerNormal(sStart - DOT_RADIUS);
                  if (!wasGrounded && impactSpeed > 115 && !suppressIntroImpact) {
                    const landBgFx =
                      equippedBgSkinRef.current?.bgPalette?.premiumFx;
                    if (landBgFx) {
                      const fxIntensity = Math.min(
                        1.15,
                        Math.max(0.45, (impactSpeed - 110) / 520),
                      );
                      spawnBgLandingEffect(
                        bgLandingState,
                        contactWorldX,
                        contactWorldY,
                        landBgFx,
                        fxIntensity,
                        prefersReducedMotion,
                      );
                    }
                  }
                  if (!wasGrounded && impactSpeed > 180) {
                    const impact = Math.min(
                      1,
                      Math.max(0, (impactSpeed - 460) / 420),
                    );
                    player.squashX = 1.24 + impact * 0.14;
                    player.squashY = 0.8 - impact * 0.1;
                    const poolHit = findOverlappingPool();
                    const hitLiquid = poolHit
                      ? poolHit.kind
                      : p.kind === 'unstable_ink'
                        ? 'ink'
                        : p.surface || null;
                    if (hitLiquid) {
                      const splashStrength = Math.max(
                        0.48,
                        Math.min(
                          1.15,
                          (p.kind === 'unstable_ink' ? 0.48 : 0.55) +
                            impact * 0.55,
                        ),
                      );
                      soundEngine.playInkSplash(splashStrength, hitLiquid);
                      spawnLiquidSplash(
                        contactWorldX,
                        poolHit ? poolHit.surfaceY + 2 : contactWorldY,
                        hitLiquid,
                        splashStrength,
                      );
                      splashedThisFrame = true;
                    } else {
                      soundEngine.playLand();
                    }
                    if (!suppressIntroImpact && impact > 0.05 && !hitLiquid) {
                      spawnParticles(
                        contactWorldX,
                        contactWorldY,
                        Math.round(4 + impact * 6),
                        chapter.theme.inkSecondary,
                        100 + impact * 65,
                      );
                    }
                  }
                  if (gBasis.gx !== 0) {
                    player.vx = 0;
                  } else {
                    player.vy = 0;
                  }
                  player.grounded = true;
                  player.standingPlatformId = p.id;
                  if (p.surface) {
                    standingSurface = p.surface;
                  } else if (p.kind === 'unstable_ink') {
                    standingSurface = 'ink';
                  }
                  if (p.kind === 'crumble') {
                    const st = crumbleMap.get(p.id)!;
                    if (st.triggeredAt === null) {
                      st.triggeredAt = simTime;
                      st.dissolveElapsed = 0;
                    }
                  }
                } else {
                  snapPlayerNormal(sEnd + DOT_RADIUS);
                  if (gBasis.gx !== 0) {
                    player.vx = 0;
                  } else {
                    player.vy = 0;
                  }
                }
              }
            }
          }

          // Update unstable ink dissolution & reformation
          for (const p of chapter.platforms) {
            if (p.kind !== 'unstable_ink') continue;
            const st = unstableInkMap.get(p.id)!;
            const pos = platPos.get(p.id)!;

            if (st.dissolvedAt !== null) {
              if (simTime - st.dissolvedAt >= 2.35) {
                st.dissolvedAt = null;
                st.integrity = 1;
                st.dripAccum = 0;
                st.tickAccum = 0;
                spawnParticles(
                  pos.x + p.w * 0.5,
                  pos.y + p.h * 0.5,
                  6,
                  chapter.theme.accent,
                  70,
                );
              }
              continue;
            }

            const standingOnThis =
              player.grounded && player.standingPlatformId === p.id;
            if (standingOnThis) {
              const duration =
                (p.dissolveDuration ?? 1.0) * diffCfg.unstableInkDurationScale;
              const effectiveDt = dt * timeDilationScale;
              st.integrity = Math.max(0, st.integrity - effectiveDt / duration);
              st.lastStoodAt = simTime;
              st.dripAccum += effectiveDt * (4.5 + (1 - st.integrity) * 11);
              st.tickAccum += effectiveDt;

              while (st.dripAccum >= 1) {
                st.dripAccum -= 1;
                const dripSpd = 45 + Math.random() * 85;
                particles.push({
                  x: pos.x + 8 + Math.random() * Math.max(8, p.w - 16),
                  y:
                    gBasis.gy === -1
                      ? pos.y + 2
                      : pos.y + p.h * 0.5 + (gBasis.gy === 1 ? p.h * 0.5 - 2 : 0),
                  vx: gBasis.gx * dripSpd + (Math.random() - 0.5) * 28,
                  vy: gBasis.gy * dripSpd + (Math.random() - 0.5) * 28,
                  life: 0,
                  maxLife: 0.34 + Math.random() * 0.22,
                  size: 1.8 + Math.random() * 2.1,
                  color: chapter.theme.isLightBg
                    ? '#0F172A'
                    : st.integrity < 0.38
                      ? '#FB7185'
                      : chapter.theme.accent,
                });
              }

              const tickInterval = 0.21 - (1 - st.integrity) * 0.09;
              if (st.tickAccum >= tickInterval) {
                st.tickAccum = 0;
                soundEngine.playInkDissolveTick(st.integrity);
              }

              if (st.integrity <= 0) {
                st.dissolvedAt = simTime;
                soundEngine.playInkSplash(0.62, 'ink');
                spawnLiquidSplash(
                  pos.x + p.w * 0.5,
                  pos.y + p.h * 0.5,
                  'ink',
                  0.8,
                );
                for (let d = 0; d < 12; d++) {
                  const burstSpd = 20 + Math.random() * 140;
                  particles.push({
                    x: pos.x + (d / 11) * p.w,
                    y: pos.y + Math.random() * p.h,
                    vx: gBasis.gx * burstSpd + (Math.random() - 0.5) * 110,
                    vy: gBasis.gy * burstSpd + (Math.random() - 0.5) * 110,
                    life: 0,
                    maxLife: 0.42 + Math.random() * 0.25,
                    size: 2.2 + Math.random() * 2.4,
                    color: chapter.theme.isLightBg ? '#0F172A' : chapter.theme.accent,
                  });
                }
                player.grounded = false;
                player.standingPlatformId = null;
              }
            } else if (st.integrity < 1 && simTime - st.lastStoodAt > 0.45) {
              // Slowly coagulates back if Dot moves off before full dissolution
              st.integrity = Math.min(1, st.integrity + dt * 0.32);
            }
          }

          // Ink & Water Pool/Surface Movement Collision Splash Integration
          if (liquidStepCooldown > 0) {
            liquidStepCooldown = Math.max(0, liquidStepCooldown - dt);
          }
          const currentPool = findOverlappingPool();
          if (currentPool) {
            if (currentPool.id !== activeLiquidPoolId) {
              const speedMag = Math.hypot(player.vx, player.vy);
              const entryStrength = Math.max(
                0.45,
                Math.min(1.15, speedMag / 500),
              );
              if (!splashedThisFrame) {
                soundEngine.playInkSplash(entryStrength, currentPool.kind);
                spawnLiquidSplash(
                  player.x,
                  currentPool.surfaceY + 2,
                  currentPool.kind,
                  entryStrength,
                );
              }
              liquidStepCooldown = 0.16;
            } else if (liquidStepCooldown <= 0 && Math.hypot(player.vx, player.vy) > 90) {
              liquidStepCooldown = 0.2;
              soundEngine.playLiquidStep(currentPool.kind);
              spawnLiquidSplash(
                player.x,
                currentPool.surfaceY + 2,
                currentPool.kind,
                0.35,
              );
            }
            activeLiquidPoolId = currentPool.id;
            activeLiquidKind = currentPool.kind;
          } else {
            if (activeLiquidPoolId !== null && activeLiquidKind) {
              if (Math.abs(player.vy) > 160 || Math.abs(player.vx) > 220) {
                soundEngine.playInkSplash(0.5, activeLiquidKind);
                spawnLiquidSplash(
                  player.x + gBasis.gx * DOT_RADIUS,
                  player.y + gBasis.gy * DOT_RADIUS,
                  activeLiquidKind,
                  0.48,
                );
              }
              activeLiquidPoolId = null;
              activeLiquidKind = null;
            } else if (
              standingSurface &&
              liquidStepCooldown <= 0 &&
              Math.abs(player.vx * gBasis.tx + player.vy * gBasis.ty) > 105
            ) {
              liquidStepCooldown = 0.21;
              soundEngine.playLiquidStep(standingSurface);
              spawnLiquidSplash(
                player.x + gBasis.gx * DOT_RADIUS,
                player.y + gBasis.gy * DOT_RADIUS,
                standingSurface,
                0.35,
              );
            }
          }

          if (
            (gBasis.gy === 1 && player.y > chapter.worldHeight + 90) ||
            (gBasis.gy === -1 && player.y < -180) ||
            (gBasis.gx === -1 && player.x < -140) ||
            (gBasis.gx === 1 && player.x > getFoldedWorldWidth() + 140)
          ) {
            triggerDeath();
          }

          // Gravity Prisms (supports 4-way directions + cw/ccw/flip)
          if (simTime >= gravityFlipCooldownUntil && !activeInkStream) {
            for (const gp of chapter.gravityPrisms ?? []) {
              if (isInsideFoldPocket(gp.x)) continue;
              const gpX = foldedX(gp.x);
              if (Math.hypot(player.x - gpX, player.y - gp.y) < DOT_RADIUS + 20) {
                const nextQuad: GravityQuad =
                  gp.targetDir === 'down'
                    ? 0
                    : gp.targetDir === 'left'
                      ? 1
                      : gp.targetDir === 'up'
                        ? 2
                        : gp.targetDir === 'right'
                          ? 3
                          : gp.targetDir === 'cw'
                            ? (((gravityQuad + 1) % 4) as GravityQuad)
                            : gp.targetDir === 'ccw'
                              ? (((gravityQuad + 3) % 4) as GravityQuad)
                              : (((gravityQuad + 2) % 4) as GravityQuad);
                gravityFlipCooldownUntil = simTime + 0.45;
                if (nextQuad !== gravityQuad) {
                  gravityQuad = nextQuad;
                  const nb = getGravityBasis(nextQuad);
                  player.grounded = false;
                  player.standingPlatformId = null;
                  player.vx *= 0.45;
                  player.vy *= 0.45;
                  if (!prefersReducedMotion) {
                    camRollImpulse = gp.targetDir === 'ccw' ? -0.14 : 0.14;
                  }
                  replayEvents.push({
                    t: Math.round(replayElapsedMs),
                    type: 'gravity',
                    quad: nextQuad,
                  });
                  soundEngine.playGravityFlip(nextQuad !== 0);
                  addShake(0.22);
                  const gpColor =
                    nextQuad === 2 ? '#E879F9' : nextQuad === 0 ? '#38BDF8' : '#22D3EE';
                  const gpLabel =
                    nextQuad === 0
                      ? 'Gravity Down!'
                      : nextQuad === 1
                        ? 'Gravity Left!'
                        : nextQuad === 2
                          ? 'Gravity Up!'
                          : 'Gravity Right!';
                  spawnParticles(gpX, gp.y, 16, gpColor, 180);
                  spawnFloatingText(
                    gpX - nb.gx * 24,
                    gp.y - nb.gy * 24,
                    gpLabel,
                    gpColor,
                  );
                }
                break;
              }
            }
          }

          // Anomaly Ink-Portals (Act V signature: rotate gravity 90 deg across horizontal/vertical planes)
          if (
            !activeInkStream &&
            simTime >= anomalyPortalGlobalLockUntil &&
            chapter.anomalyPortals?.length
          ) {
            for (const ap of chapter.anomalyPortals) {
              if (isInsideFoldPocket(ap.x)) continue;
              const readyAt = anomalyPortalCooldown.get(ap.id) ?? 0;
              if (simTime < readyAt) continue;
              const apR = ap.radius ?? 22;
              const apX = foldedX(ap.x);
              if (Math.hypot(player.x - apX, player.y - ap.y) < DOT_RADIUS + apR - 2) {
                const rotStep = ap.rotateDir === 'ccw' ? 3 : 1;
                const nextQuad = ((gravityQuad + rotStep) % 4) as GravityQuad;
                gravityQuad = nextQuad;
                gravityFlipCooldownUntil = simTime + 0.4;
                anomalyPortalCooldown.set(ap.id, simTime + (ap.cooldown ?? 1.2));
                anomalyPortalGlobalLockUntil = simTime + 0.5;
                if (!prefersReducedMotion) {
                  camRollImpulse = ap.rotateDir === 'ccw' ? -0.19 : 0.19;
                }

                const fromX = player.x;
                const fromY = player.y;
                const hasExit =
                  typeof ap.exitX === 'number' && typeof ap.exitY === 'number';
                if (hasExit) {
                  player.x = foldedX(ap.exitX!);
                  player.y = ap.exitY!;
                }

                const nextBasis = getGravityBasis(nextQuad);
                player.vx = -nextBasis.gx * 110 + nextBasis.tx * 75;
                player.vy = -nextBasis.gy * 110 + nextBasis.ty * 75;
                player.grounded = false;
                player.standingPlatformId = null;
                player.coyoteTimer = 0.14;
                player.airJumpsRemaining =
                  (chapter.abilities.doubleJump ? 1 : 0) +
                  (featherRemaining > 0 ? 1 : 0);
                inkCastCharges = 2;
                player.squashX = 0.74;
                player.squashY = 1.3;

                moveSmearStrokeId += 1;
                moveSmearLastX = player.x;
                moveSmearLastY = player.y;
                trailStrokeId += 1;
                trailLastX = player.x;
                trailLastY = player.y;

                replayEvents.push({
                  t: Math.round(replayElapsedMs),
                  type: 'gravity',
                  quad: nextQuad,
                });
                if (hasExit) {
                  replayEvents.push({
                    t: Math.round(replayElapsedMs),
                    type: 'warp',
                    fromX: Math.round(fromX * 10) / 10,
                    fromY: Math.round(fromY * 10) / 10,
                    toX: Math.round(player.x * 10) / 10,
                    toY: Math.round(player.y * 10) / 10,
                  });
                  voidBlinkArcs.push({
                    x1: fromX,
                    y1: fromY,
                    x2: player.x,
                    y2: player.y,
                    life: 0,
                    maxLife: 0.44,
                  });
                }
                captureReplayFrame(true);

                const rotColor =
                  nextQuad === 1
                    ? '#22D3EE'
                    : nextQuad === 2
                      ? '#E879F9'
                      : nextQuad === 3
                        ? '#FBBF24'
                        : '#FB7185';
                soundEngine.playGravityFlip(nextQuad !== 0);
                if (hasExit) soundEngine.playInkWarp();
                addShake(0.28);
                spawnParticles(fromX, fromY, 12, '#FB7185', 165);
                spawnParticles(player.x, player.y, 16, rotColor, 200);
                splashRipples.push({
                  x: player.x,
                  y: player.y,
                  life: 0,
                  maxLife: 0.42,
                  maxRadius: 36,
                  color: rotColor,
                });
                const degText =
                  nextQuad === 0
                    ? 'Floor · 0°'
                    : nextQuad === 1
                      ? 'Left Wall · 90°'
                      : nextQuad === 2
                        ? 'Ceiling · 180°'
                        : 'Right Wall · 270°';
                spawnFloatingText(
                  player.x - nextBasis.gx * 26,
                  player.y - nextBasis.gy * 26,
                  `${ap.rotateDir === 'ccw' ? '↺' : '↻'} ${degText}`,
                  rotColor,
                );
                break;
              }
            }
          }

          // Ink-Stream Conduits capture check
          if (!activeInkStream && simTime >= inkStreamCooldownUntil) {
            for (const st of chapter.inkStreams ?? []) {
              const sx1 = foldedX(st.x1);
              const sx2 = foldedX(st.x2);
              const dStart = Math.hypot(player.x - sx1, player.y - st.y1);
              const dEnd = st.bidirectional
                ? Math.hypot(player.x - sx2, player.y - st.y2)
                : Infinity;
              if (dStart < 34 || dEnd < 34) {
                const reverse = dEnd < dStart;
                const fromX = reverse ? sx2 : sx1;
                const fromY = reverse ? st.y2 : st.y1;
                const toX = reverse ? sx1 : sx2;
                const toY = reverse ? st.y1 : st.y2;
                const dist = Math.hypot(toX - fromX, toY - fromY);
                const streamColor = st.color ?? chapter.theme.accent;
                activeInkStream = {
                  id: st.id,
                  fromX,
                  fromY,
                  ctrlX: (fromX + toX) * 0.5,
                  ctrlY:
                    Math.min(fromY, toY) -
                    Math.min(72, Math.max(36, dist * 0.14)),
                  toX,
                  toY,
                  t: 0,
                  duration: Math.max(0.32, Math.min(0.68, dist / 920)),
                  color: streamColor,
                };
                soundEngine.playInkStream();
                spawnParticles(fromX, fromY, 12, streamColor, 165);
                break;
              }
            }
          }

          // Whiteout Erasure Chase advance & collision
          if (chapter.whiteoutChase?.enabled) {
            whiteoutPos +=
              chapter.whiteoutChase.speed * timeDilationScale * dt;
            const overtaken =
              chapter.whiteoutChase.axis === 'x'
                ? player.x - DOT_RADIUS < whiteoutPos - 4
                : player.y + DOT_RADIUS > whiteoutPos + 4;
            if (overtaken) {
              triggerDeath();
            }
          }

          // Switches, Pressure Plates & Seal Pylons (supports wall/ceiling mounts)
          for (const sw of chapter.switches) {
            if (sw.kind === 'hold_plate') continue;
            if (switchActivated.get(sw.id)) continue;
            if (isInsideFoldPocket(sw.x)) continue;
            const swBasis = getGravityBasis(mountToQuad(sw.mount, 0));
            const swFx = foldedX(sw.x);
            const hitX =
              sw.kind === 'seal_pylon' ? swFx - swBasis.gx * 14 : swFx - swBasis.gx * 10;
            const hitY =
              sw.kind === 'seal_pylon' ? sw.y - swBasis.gy * 14 : sw.y - swBasis.gy * 10;
            const dist = Math.hypot(player.x - hitX, player.y - hitY);
            const hitR = sw.kind === 'seal_pylon' ? 38 : 28;
            if (dist < hitR) {
              switchActivated.set(sw.id, true);
              replayEvents.push({
                t: Math.round(replayElapsedMs),
                type: 'switch',
                id: sw.id,
              });
              if (sw.kind === 'seal_pylon') {
                soundEngine.playSealShatter();
                addShake(0.34);
                bossHitFlashUntil = simTime + 0.45;
                bossProjectiles.length = 0;
                spawnParticles(hitX, hitY, 22, '#22D3EE', 210);
                spawnParticles(hitX, hitY, 12, '#FDE047', 175);
                spawnFloatingText(
                  swFx - swBasis.gx * 34,
                  sw.y - swBasis.gy * 34,
                  sw.label ? `${sw.label} Shattered!` : 'Seal Shattered!',
                  '#FDE047',
                );
              } else {
                soundEngine.playSwitch();
                spawnParticles(hitX, hitY, 14, '#10B981', 160);
                spawnFloatingText(
                  swFx - swBasis.gx * 32,
                  sw.y - swBasis.gy * 32,
                  sw.kind === 'trigger_plate'
                    ? 'Bridge Extended'
                    : 'Gate Unlocked',
                  '#10B981',
                );
              }
              if (activeCheckpointId) {
                const activeSwitches = Array.from(switchActivated.entries())
                  .filter(([, val]) => val)
                  .map(([id]) => id);
                callbacksRef.current.onActivateCheckpoint(
                  activeCheckpointId,
                  activeSwitches,
                );
              }
            }
          }

          // Boss Encounter logic (HP synced to remaining Seal Pylons)
          if (chapter.bossEncounter) {
            const boss = chapter.bossEncounter;
            const bossX = foldedX(boss.x);
            const sealsLeft = sealPylonSwitches.filter(
              (sw) => !switchActivated.get(sw.id),
            ).length;
            const bossHp = Math.max(0, Math.min(boss.maxHp, sealsLeft));

            if (bossHp !== lastBossHudHp) {
              lastBossHudHp = bossHp;
              setBossHud({
                name: boss.name,
                title: boss.title,
                hp: bossHp,
                maxHp: boss.maxHp,
              });
            }

            if (
              boss.flipsGravityInPhase2 &&
              !bossPhase2Triggered &&
              bossHp > 0 &&
              bossHp <= Math.ceil(boss.maxHp * 0.5)
            ) {
              bossPhase2Triggered = true;
              const targetPhase2Quad = ((initialQuad + 2) % 4) as GravityQuad;
              if (gravityQuad !== targetPhase2Quad) {
                gravityQuad = targetPhase2Quad;
                gravityFlipCooldownUntil = simTime + 0.5;
                player.grounded = false;
                player.standingPlatformId = null;
                if (!prefersReducedMotion) camRollImpulse = 0.2;
                replayEvents.push({
                  t: Math.round(replayElapsedMs),
                  type: 'gravity',
                  quad: gravityQuad,
                });
                soundEngine.playGravityFlip(gravityQuad !== 0);
              }
              addShake(0.45);
              spawnParticles(bossX, boss.y, 26, '#FDE047', 230);
              spawnFloatingText(
                bossX,
                boss.y + 56,
                'PHASE II · GRAVITY INVERTED!',
                '#FDE047',
              );
            }

            if (bossHp <= 0 && !bossDefeatedFxPlayed) {
              bossDefeatedFxPlayed = true;
              bossProjectiles.length = 0;
              wireframeTelegraphUntil.clear();
              wireframeErasedUntil.clear();
              if (gravityQuad !== initialQuad) {
                gravityQuad = initialQuad;
                if (!prefersReducedMotion) camRollImpulse = -0.18;
                replayEvents.push({
                  t: Math.round(replayElapsedMs),
                  type: 'gravity',
                  quad: gravityQuad,
                });
                soundEngine.playGravityFlip(gravityQuad !== 0);
              }
              soundEngine.playBossDefeat();
              addShake(0.65);
              spawnParticles(bossX, boss.y, 40, '#FDE047', 280);
              spawnParticles(bossX, boss.y, 28, '#22D3EE', 230);
              spawnFloatingText(
                bossX,
                boss.y - 32,
                `${boss.name} Vanquished!`,
                '#34D399',
              );
            } else if (bossHp > 0) {
              bossAttackTimer -= dt * timeDilationScale * rushPaceScale;
              if (bossAttackTimer <= 0) {
                const inPhase2 = bossHp <= Math.ceil(boss.maxHp * 0.5);
                bossAttackTimer =
                  ((boss.attackInterval ?? 2.6) * (inPhase2 ? 0.8 : 1)) /
                  rushPaceScale;

                // Aimed orb spread toward Dot
                const angToPlayer = Math.atan2(
                  player.y - boss.y,
                  player.x - bossX,
                );
                const spreadAngles = inPhase2 ? [-0.26, 0, 0.26] : [-0.18, 0.18];
                const projSpeed = (inPhase2 ? 275 : 235) * rushPaceScale;
                for (const offsetAng of spreadAngles) {
                  const a = angToPlayer + offsetAng;
                  bossProjectiles.push({
                    x: bossX + Math.cos(a) * (boss.radius * 0.65),
                    y: boss.y + Math.sin(a) * (boss.radius * 0.65),
                    vx: Math.cos(a) * projSpeed,
                    vy: Math.sin(a) * projSpeed,
                    radius: 8.5,
                    life: 0,
                    maxLife: 4.5,
                    color:
                      boss.style === 'omega_polytope'
                        ? '#22D3EE'
                        : boss.style === 'chromatic_weaver'
                          ? '#34D399'
                          : '#FB7185',
                  });
                }

                // Telegraph temporary wireframe_floor erasure if any exist
                const wires = chapter.platforms.filter(
                  (p) =>
                    p.kind === 'wireframe_floor' &&
                    !wireframeErasedUntil.has(p.id),
                );
                if (wires.length > 0) {
                  const pick =
                    wires[Math.floor(Math.random() * wires.length)];
                  wireframeTelegraphUntil.set(pick.id, simTime + 1.15);
                  wireframeErasedUntil.set(pick.id, simTime + 3.65);
                }
              }
            }

            // Update boss projectiles & collision
            for (let i = bossProjectiles.length - 1; i >= 0; i--) {
              const pr = bossProjectiles[i];
              pr.life += dt * timeDilationScale;
              pr.x += pr.vx * dt * timeDilationScale;
              pr.y += pr.vy * dt * timeDilationScale;
              if (
                pr.life >= pr.maxLife ||
                pr.x < -80 ||
                pr.x > getFoldedWorldWidth() + 80 ||
                pr.y < -120 ||
                pr.y > chapter.worldHeight + 120
              ) {
                bossProjectiles.splice(i, 1);
                continue;
              }
              if (
                Math.hypot(player.x - pr.x, player.y - pr.y) <
                DOT_RADIUS + pr.radius - 2
              ) {
                const canSoak =
                  bossRushModifierRef.current !== 'glass_ink' &&
                  (invincibleRemaining > 0 || shieldRemaining > 0);
                if (canSoak) {
                  spawnParticles(pr.x, pr.y, 10, '#22D3EE', 160);
                  bossProjectiles.splice(i, 1);
                } else {
                  triggerDeath();
                  break;
                }
              }
            }
          }

          // Hazards: spikes, cyclic pulse_barrier beams (vertical & horizontal, occluded by Echo), and saw_orbs
          for (const h of chapter.hazards) {
            if (isInsideFoldPocket(h.x, h.x + h.w)) continue;
            const hx = foldedX(h.x);
            if (h.kind === 'pulse_barrier') {
              const cycle = Math.max(0.5, h.cycleDuration ?? 2.5);
              const activeDur = Math.max(0.2, h.activeDuration ?? 1.0);
              const phase =
                (((movingTime * timeDilationScale + (h.phaseOffset ?? 0)) %
                  cycle) +
                  cycle) %
                cycle;
              if (phase >= activeDur) continue;
              const isHorizBeam = h.w > h.h;
              if (isHorizBeam) {
                const echoBlocksBeam =
                  Boolean(echoClone) &&
                  Math.abs(echoClone!.y - (h.y + h.h * 0.5)) <
                    DOT_RADIUS + h.h * 0.5 + 10 &&
                  echoClone!.x + DOT_RADIUS > hx &&
                  echoClone!.x - DOT_RADIUS < hx + h.w;
                const effectiveRightX = echoBlocksBeam
                  ? Math.max(hx + 8, echoClone!.x - DOT_RADIUS - 10)
                  : hx + h.w;
                if (
                  player.x + DOT_RADIUS - 2 > hx &&
                  player.x - DOT_RADIUS + 2 < effectiveRightX &&
                  player.y + DOT_RADIUS - 3 > h.y &&
                  player.y - DOT_RADIUS + 3 < h.y + h.h
                ) {
                  if (invincibleRemaining > 0) {
                    player.vx = -gBasis.gx * 240;
                    player.vy = -gBasis.gy * 240;
                    addShake(0.25);
                    spawnParticles(player.x, player.y, 8, '#38BDF8', 140);
                  } else {
                    triggerDeath();
                  }
                  break;
                }
              } else {
                const echoBlocksBeam =
                  Boolean(echoClone) &&
                  Math.abs(echoClone!.x - (hx + h.w * 0.5)) <
                    DOT_RADIUS + h.w * 0.5 + 10 &&
                  echoClone!.y + DOT_RADIUS > h.y &&
                  echoClone!.y - DOT_RADIUS < h.y + h.h;
                const effectiveBottomY = echoBlocksBeam
                  ? Math.max(h.y + 8, echoClone!.y - DOT_RADIUS - 10)
                  : h.y + h.h;
                if (
                  player.x + DOT_RADIUS - 3 > hx &&
                  player.x - DOT_RADIUS + 3 < hx + h.w &&
                  player.y + DOT_RADIUS - 2 > h.y &&
                  player.y - DOT_RADIUS + 2 < effectiveBottomY
                ) {
                  if (invincibleRemaining > 0) {
                    player.vx = player.x < hx + h.w * 0.5 ? -230 : 230;
                    player.vy = -gBasis.gy * 210;
                    addShake(0.25);
                    spawnParticles(player.x, player.y, 8, '#38BDF8', 140);
                  } else {
                    triggerDeath();
                  }
                  break;
                }
              }
              continue;
            }

            if (h.kind === 'saw_orb') {
              const osc =
                Math.sin(
                  movingTime * timeDilationScale * (h.speed ?? 1.8) +
                    (h.phaseOffset ?? 0),
                ) *
                  0.5 +
                0.5;
              const cx = hx + h.w * 0.5 + (h.moveX ?? 0) * osc;
              const cy = h.y + h.h * 0.5 + (h.moveY ?? 0) * osc;
              const orbR = h.radius ?? 13;
              if (Math.hypot(player.x - cx, player.y - cy) < DOT_RADIUS + orbR - 3) {
                if (invincibleRemaining > 0) {
                  player.vx = -gBasis.gx * 380;
                  player.vy = -gBasis.gy * 380;
                  addShake(0.32);
                  spawnParticles(cx, cy, 10, '#38BDF8', 150);
                } else {
                  triggerDeath();
                }
                break;
              }
              continue;
            }

            if (h.kind === 'ink_warp') {
              const floatY = prefersReducedMotion
                ? 0
                : Math.sin(simTime * 3.1 + (h.phaseOffset ?? 0)) * 5;
              const wx = hx + h.w * 0.5;
              const wy = h.y + h.h * 0.5 + floatY;
              const warpR = h.radius ?? 16;
              const readyAt = inkWarpCooldown.get(h.id) ?? 0;
              if (
                simTime >= readyAt &&
                simTime >= inkWarpGlobalLockUntil &&
                Math.hypot(player.x - wx, player.y - wy) <
                  DOT_RADIUS + warpR - 2
              ) {
                const maxRadius = h.warpRadius ?? 460;
                const lockedGates = chapter.platforms.filter((gp) => {
                  if (gp.kind !== 'gate') return false;
                  const unlocked = chapter.switches.some(
                    (sw) =>
                      sw.targetPlatformId === gp.id && switchActivated.get(sw.id),
                  );
                  return !unlocked;
                });

                const gatherCandidates = (limitRadius: number, allowEndPad: boolean) =>
                  chapter.platforms.filter((p) => {
                    if (!isPlatformSolid(p)) return false;
                    if (
                      p.kind === 'spring' ||
                      p.kind === 'gate' ||
                      p.kind === 'ink_pool' ||
                      p.kind === 'water_pool'
                    ) {
                      return false;
                    }
                    if (p.id === player.standingPlatformId) return false;
                    if (p.w < 56) return false;
                    if (!allowEndPad && p.id.includes('_end_')) return false;

                    const pos = platPos.get(p.id);
                    if (!pos) return false;
                    const pcx = pos.x + p.w * 0.5;
                    const d = Math.hypot(pcx - wx, pos.y - wy);
                    if (d < 85 || d > limitRadius) return false;

                    // Do not warp Dot past an unopened barrier gate
                    const minX = Math.min(wx, pcx);
                    const maxX = Math.max(wx, pcx);
                    for (const gp of lockedGates) {
                      const gPos = platPos.get(gp.id);
                      const gx = (gPos?.x ?? foldedX(gp.x)) + gp.w * 0.5;
                      if (gx > minX && gx < maxX) return false;
                    }
                    return true;
                  });

                let candidates = gatherCandidates(maxRadius, false);
                if (candidates.length === 0) {
                  candidates = gatherCandidates(720, false);
                }
                if (candidates.length === 0) {
                  candidates = gatherCandidates(760, true);
                }

                if (candidates.length > 0) {
                  const target =
                    candidates[Math.floor(Math.random() * candidates.length)];
                  const tPos = platPos.get(target.id)!;
                  const margin = Math.min(28, Math.max(16, target.w * 0.2));
                  const minTx = tPos.x + margin;
                  const maxTx = Math.max(minTx, tPos.x + target.w - margin);
                  let tx = minTx + (maxTx - minTx) * 0.5;
                  let bestClearance = -1;
                  for (let s = 0; s < 5; s++) {
                    const candX =
                      maxTx > minTx
                        ? minTx + (maxTx - minTx) * (s / 4)
                        : minTx;
                    const candY = tPos.y - DOT_RADIUS - 4;
                    let minHazardDist = Infinity;
                    for (const hz of chapter.hazards) {
                      if (isInsideFoldPocket(hz.x, hz.x + hz.w)) continue;
                      const hzX = foldedX(hz.x) + hz.w * 0.5;
                      const hy = hz.y + hz.h * 0.5;
                      const hd = Math.hypot(candX - hzX, candY - hy);
                      if (hd < minHazardDist) minHazardDist = hd;
                    }
                    for (const blob of inkBlobs) {
                      if (!blob.alive) continue;
                      const bx = blob.x + getFoldOffsetX(blob.def.minX);
                      const bd = Math.hypot(candX - bx, candY - blob.centerY);
                      if (bd < minHazardDist) minHazardDist = bd;
                    }
                    if (minHazardDist > bestClearance) {
                      bestClearance = minHazardDist;
                      tx = candX;
                    }
                  }

                  const ty = tPos.y - DOT_RADIUS - 4;
                  const fromX = player.x;
                  const fromY = player.y;

                  player.x = tx;
                  player.y = ty;
                  player.vx *= 0.25;
                  player.vy = -135;
                  player.grounded = false;
                  player.standingPlatformId = null;
                  player.coyoteTimer = 0;
                  player.squashX = 0.72;
                  player.squashY = 1.32;

                  moveSmearStrokeId += 1;
                  moveSmearLastX = tx;
                  moveSmearLastY = ty;
                  trailStrokeId += 1;
                  trailLastX = tx;
                  trailLastY = ty;

                  voidBlinkArcs.push({
                    x1: fromX,
                    y1: fromY,
                    x2: tx,
                    y2: ty,
                    life: 0,
                    maxLife: 0.44,
                  });
                  splashRipples.push(
                    {
                      x: fromX,
                      y: fromY,
                      life: 0,
                      maxLife: 0.42,
                      maxRadius: 34,
                      color: '#C084FC',
                    },
                    {
                      x: tx,
                      y: ty,
                      life: 0,
                      maxLife: 0.44,
                      maxRadius: 38,
                      color: '#E879F9',
                    },
                  );
                  spawnParticles(fromX, fromY, 12, '#0B0F1A', 165);
                  spawnParticles(fromX, fromY, 10, '#C084FC', 190);
                  spawnParticles(tx, ty, 14, '#E879F9', 210);
                  spawnParticles(tx, ty, 8, '#67E8F9', 150);
                  spawnFloatingText(tx, ty - 24, 'Ink-Warp!', '#E879F9');
                  addShake(0.32);
                  soundEngine.playInkWarp();
                  replayEvents.push({
                    t: Math.round(replayElapsedMs),
                    type: 'warp',
                    fromX: Math.round(fromX * 10) / 10,
                    fromY: Math.round(fromY * 10) / 10,
                    toX: Math.round(tx * 10) / 10,
                    toY: Math.round(ty * 10) / 10,
                  });
                  captureReplayFrame(true);
                  inkWarpCooldown.set(h.id, simTime + (h.cooldown ?? 2.4));
                  inkWarpGlobalLockUntil = simTime + 0.9;
                  break;
                }
              }
              continue;
            }

            if (
              player.x + DOT_RADIUS - 4 > hx &&
              player.x - DOT_RADIUS + 4 < hx + h.w &&
              player.y + DOT_RADIUS - 3 > h.y &&
              player.y - DOT_RADIUS + 4 < h.y + h.h
            ) {
              if (invincibleRemaining > 0) {
                player.vx = -gBasis.gx * 380;
                player.vy = -gBasis.gy * 380;
                if (gBasis.gx === -1) player.x = hx + h.w + DOT_RADIUS + 2;
                else if (gBasis.gx === 1) player.x = hx - DOT_RADIUS - 2;
                else if (gBasis.gy === -1) player.y = h.y + h.h + DOT_RADIUS + 2;
                else player.y = h.y - DOT_RADIUS - 2;
                addShake(0.36);
                spawnParticles(player.x, player.y, 8, '#38BDF8', 150);
              } else {
                triggerDeath();
              }
              break;
            }
          }

          // Patrolling Ink-Blobs (proximity squelch alert, Easy/Normal stomp kill, Aegis Ward disperse, unshielded hit)
          if (player.deadTimer <= 0) {
            const diffCfg = getDifficultyConfig(difficultyRef.current);
            for (const blob of inkBlobs) {
              if (!blob.alive) continue;
              if (isInsideFoldPocket(blob.def.minX, blob.def.maxX)) continue;
              const blobShiftX = getFoldOffsetX(blob.def.minX);
              const blobX = blob.x + blobShiftX;
              if (blob.overlapsDot(player.x - blobShiftX, player.y, DOT_RADIUS)) {
                const isStomp = blob.canBeStompedAlong(
                  prevPlayerX - blobShiftX,
                  prevPlayerY,
                  player.x - blobShiftX,
                  player.y,
                  preCollisionVx,
                  preCollisionVy,
                  gBasis.gx,
                  gBasis.gy,
                );

                const shieldCanDisperse =
                  bossRushModifierRef.current !== 'glass_ink' &&
                  shieldRemaining > 0;
                if (invincibleRemaining > 0 || shieldCanDisperse) {
                  const shieldedOnly =
                    shieldCanDisperse && invincibleRemaining <= 0;
                  blob.alive = false;
                  inkBlobInAlertRange.delete(blob.def.id);
                  callbacksRef.current.onEnemyDefeated?.();
                  soundEngine.playInkBlobEncounter('disperse');
                  addShake(0.22);
                  spawnParticles(
                    blobX,
                    blob.centerY,
                    16,
                    shieldedOnly ? '#22D3EE' : chapter.theme.accent,
                    190,
                  );
                  spawnFloatingText(
                    blobX,
                    blob.centerY - 16,
                    shieldedOnly ? 'Shield · Ink Dispersed' : 'Ink Dispersed',
                    shieldedOnly ? '#22D3EE' : chapter.theme.accent,
                  );
                } else if (diffCfg.inkEnemiesKillable && isStomp) {
                  blob.alive = false;
                  inkBlobInAlertRange.delete(blob.def.id);
                  callbacksRef.current.onEnemyDefeated?.();
                  soundEngine.playInkBlobEncounter('disperse');
                  addShake(0.2);

                  if (gBasis.gx !== 0) {
                    player.x =
                      blobX - gBasis.gx * (blob.radius + DOT_RADIUS - 4);
                    player.vx = -gBasis.gx * 420;
                  } else {
                    player.y =
                      blob.centerY - gBasis.gy * (blob.radius + DOT_RADIUS - 4);
                    player.vy = -gBasis.gy * 420;
                  }
                  player.grounded = false;
                  player.coyoteTimer = 0;
                  player.squashX = 1.24;
                  player.squashY = 0.78;
                  if (chapter.abilities.doubleJump) {
                    player.airJumpsRemaining = 1;
                  }

                  spawnParticles(
                    blobX,
                    blob.centerY,
                    12,
                    chapter.theme.isLightBg ? '#0F172A' : '#1E293B',
                    175,
                  );
                  spawnParticles(
                    blobX,
                    blob.centerY,
                    10,
                    chapter.theme.accent,
                    195,
                  );
                  spawnFloatingText(
                    blobX,
                    blob.centerY - 16,
                    'Ink Defeated',
                    chapter.theme.accent,
                  );
                } else {
                  soundEngine.playInkBlobEncounter('hit');
                  triggerDeath({ skipSound: true });
                }
                break;
              }

              const blobDist = Math.hypot(
                player.x - blobX,
                player.y - blob.centerY,
              );
              if (blobDist < 118) {
                if (
                  !inkBlobInAlertRange.has(blob.def.id) &&
                  simTime >= (inkBlobAlertCooldown.get(blob.def.id) ?? 0)
                ) {
                  inkBlobInAlertRange.add(blob.def.id);
                  inkBlobAlertCooldown.set(blob.def.id, simTime + 4.5);
                  soundEngine.playInkBlobEncounter('alert');
                }
              } else if (blobDist > 170) {
                inkBlobInAlertRange.delete(blob.def.id);
              }
            }
          }

          // Collectibles (Coins 10, Prisms 25, Lumens 100) + Lumen Magnet attraction
          for (const col of chapter.collectibles) {
            if (collectedRef.current[col.id]) continue;
            if (isInsideFoldPocket(col.x)) continue;
            const baseCx = foldedX(col.x);
            const pulled = collectibleOffsets.get(col.id);
            let cx = baseCx + (pulled?.dx ?? 0);
            let cy = col.y + (pulled?.dy ?? 0);
            const dxToPlayer = player.x - cx;
            const dyToPlayer = player.y - cy;
            const dist = Math.hypot(dxToPlayer, dyToPlayer);
            if (magnetRemaining > 0 && dist > 1 && dist < 230) {
              const pullStep = Math.min(dist, 360 * dt);
              cx += (dxToPlayer / dist) * pullStep;
              cy += (dyToPlayer / dist) * pullStep;
              collectibleOffsets.set(col.id, { dx: cx - baseCx, dy: cy - col.y });
            }
            const nextDist = Math.hypot(player.x - cx, player.y - cy);
            if (nextDist < DOT_RADIUS + 18) {
              collectibleOffsets.delete(col.id);
              replayScoreCount += col.points;
              replayEvents.push({
                t: Math.round(replayElapsedMs),
                type: 'collect',
                id: col.id,
              });
              callbacksRef.current.onCollectItem(col.id, col.kind, col.points);
              if (col.kind === 'coin') {
                soundEngine.playCoin();
                spawnParticles(cx, cy, 8, '#F59E0B', 130);
                spawnFloatingText(cx, cy - 12, `+${col.points}`, '#F59E0B');
              } else if (col.kind === 'prism') {
                soundEngine.playPrism();
                spawnParticles(cx, cy, 12, '#38BDF8', 160);
                spawnFloatingText(cx, cy - 14, `+${col.points}`, '#38BDF8');
              } else {
                const count =
                  Object.keys(collectedRef.current).filter((k) =>
                    k.includes('lumen'),
                  ).length + 1;
                soundEngine.playLumen(count);
                lumenFlare = 1.0;
                splashRipples.push({
                  x: cx,
                  y: cy,
                  life: 0,
                  maxLife: 0.72,
                  maxRadius: 92,
                  color: '#FBBF24',
                });
                spawnParticles(cx, cy, 18, '#FBBF24', 200);
                spawnFloatingText(
                  cx,
                  cy - 16,
                  `+${col.points} Lumen · Fog Recedes`,
                  '#FBBF24',
                );
              }
            }
          }

          // Power-Ups (Velocity Surge, Aegis Ward, Lumen Magnet, Radiant Flare, Feather Drift)
          for (const pu of chapter.powerUps) {
            if (isInsideFoldPocket(pu.x)) continue;
            const puX = foldedX(pu.x);
            const cd = powerUpCooldown.get(pu.id) || 0;
            if (simTime < cd) continue;
            const dist = Math.hypot(player.x - puX, player.y - pu.y);
            if (dist < DOT_RADIUS + 18) {
              powerUpCooldown.set(pu.id, simTime + 12);
              soundEngine.playPowerUp(pu.kind);
              callbacksRef.current.onPowerUpCollect?.();
              if (pu.kind === 'void_blink') {
                performVoidBlink();
                continue;
              }
              const def = getShopPowerUpById(pu.kind);
              const duration = Math.max(pu.duration, def?.durationSeconds ?? 8);
              const fxColor = def?.color ?? '#34D399';
              const fxLabel = def ? `${def.name}!` : 'Power-Up!';
              if (pu.kind === 'speed') {
                speedRemaining = Math.max(speedRemaining, duration);
              } else if (pu.kind === 'invincible') {
                invincibleRemaining = Math.max(invincibleRemaining, duration);
              } else if (pu.kind === 'magnet') {
                magnetRemaining = Math.max(magnetRemaining, duration);
              } else if (pu.kind === 'beacon') {
                beaconRemaining = Math.max(beaconRemaining, duration);
                lumenFlare = Math.max(lumenFlare, 0.9);
              } else if (pu.kind === 'feather') {
                featherRemaining = Math.max(featherRemaining, duration);
                const maxAir = (chapter.abilities.doubleJump ? 1 : 0) + 1;
                player.airJumpsRemaining = Math.min(
                  maxAir,
                  player.airJumpsRemaining + 1,
                );
              } else if (pu.kind === 'shield') {
                shieldRemaining = Math.max(shieldRemaining, duration);
              } else if (pu.kind === 'time_dilation') {
                timeDilationRemaining = Math.max(timeDilationRemaining, duration);
              }
              spawnParticles(puX, pu.y, 16, fxColor, 180);
              spawnFloatingText(puX, pu.y - 18, fxLabel, fxColor);
            }
          }

          // Air-Jump Prism Crystals
          for (const jc of chapter.jumpCrystals) {
            if (isInsideFoldPocket(jc.x)) continue;
            const jcX = foldedX(jc.x);
            const st = crystalMap.get(jc.id)!;
            if (simTime >= st.cooldownUntil) {
              const dist = Math.hypot(player.x - jcX, player.y - jc.y);
              if (dist < DOT_RADIUS + 18) {
                st.cooldownUntil = simTime + 2.2;
                player.airJumpsRemaining = chapter.abilities.doubleJump ? 1 : 0;
                soundEngine.playLumen(3);
                spawnParticles(jcX, jc.y, 12, '#38BDF8', 150);
                spawnFloatingText(jcX, jc.y - 18, 'Air Jump!', '#38BDF8');
              }
            }
          }

          // Checkpoints (forward-only milestone saving + mount gravity quad)
          const currentCpIdx = activeCheckpointId
            ? chapter.checkpoints.findIndex((c) => c.id === activeCheckpointId)
            : -1;
          for (let cpIdx = 0; cpIdx < chapter.checkpoints.length; cpIdx++) {
            const cp = chapter.checkpoints[cpIdx];
            if (cpIdx <= currentCpIdx) continue;
            if (isInsideFoldPocket(cp.x)) continue;
            const cpX = foldedX(cp.x);
            const cpQuad = mountToQuad(cp.mount, gravityQuad);
            const cpBasis = getGravityBasis(cpQuad);
            const dist = Math.hypot(
              player.x - (cpX - cpBasis.gx * 24),
              player.y - (cp.y - cpBasis.gy * 24),
            );
            if (dist < 38) {
              activeCheckpointId = cp.id;
              checkpointGravityQuad = cpQuad;
              spawnPos = {
                x: cpX - cpBasis.gx * (DOT_RADIUS + 4),
                y: cp.y - cpBasis.gy * (DOT_RADIUS + 4),
              };
              replayEvents.push({
                t: Math.round(replayElapsedMs),
                type: 'checkpoint',
                id: cp.id,
              });
              soundEngine.playCheckpoint();
              spawnParticles(
                cpX - cpBasis.gx * 36,
                cp.y - cpBasis.gy * 36,
                14,
                '#10B981',
                130,
              );
              spawnFloatingText(
                cpX - cpBasis.gx * 52,
                cp.y - cpBasis.gy * 52,
                'Checkpoint Saved',
                '#10B981',
              );
              const activeSwitches = Array.from(switchActivated.entries())
                .filter(([, val]) => val)
                .map(([id]) => id);
              callbacksRef.current.onActivateCheckpoint(cp.id, activeSwitches);
              break;
            }
          }

          // Lore Beacons
          for (const lb of chapter.loreBeacons) {
            if (isInsideFoldPocket(lb.x)) continue;
            const dist = Math.hypot(player.x - foldedX(lb.x), player.y - (lb.y - 24));
            if (dist < 56 && lastLoreId !== lb.id) {
              lastLoreId = lb.id;
              loreHideAt = simTime + 5.6;
              setActiveLore(lb.text);
              soundEngine.playDialogueBlip();
            }
          }
          if (loreHideAt > 0 && simTime > loreHideAt) {
            loreHideAt = 0;
            setActiveLore(null);
          }

          // Sync compact React HUD states for Act V/VI mechanics
          if (gravityQuad !== lastHudGravityQuad) {
            lastHudGravityQuad = gravityQuad;
            setGravityQuadHud(gravityQuad);
          }
          if (inkCastCharges !== lastHudInkCastCharges) {
            lastHudInkCastCharges = inkCastCharges;
            setInkCastChargesHud(inkCastCharges);
          }
          const nextEchoHud: 'ready' | 'active' | 'cooldown' = echoClone
            ? 'active'
            : simTime < echoCooldownUntil
              ? 'cooldown'
              : 'ready';
          if (nextEchoHud !== lastHudEchoState) {
            lastHudEchoState = nextEchoHud;
            setEchoStateHud(nextEchoHud);
          }

          // Portal (gated if sealed by Anchor Seals)
          const portalX = foldedX(chapter.portal.x);
          const sealsLeftCount = chapter.portalLockedBySeals
            ? sealPylonSwitches.filter((sw) => !switchActivated.get(sw.id)).length
            : 0;
          const portalDist = Math.hypot(
            player.x - portalX,
            player.y - chapter.portal.y,
          );
          portalProximity =
            chapter.act >= 2
              ? computePortalProximity(
                  player.x,
                  player.y,
                  portalX,
                  chapter.portal.y,
                  240,
                )
              : 0;
          if (
            chapter.act >= 2 &&
            portalProximity > 0.25 &&
            simTime >= portalHumNextAt
          ) {
            portalHumNextAt = simTime + 0.85;
            soundEngine.playPortalProximityHum(portalProximity, chapter.act);
          }

          const portalCaptureRadius =
            chapter.act >= 2 && chapter.portal.isGreatAperture ? 42 : 38;
          if (portalDist < portalCaptureRadius) {
            if (sealsLeftCount > 0) {
              if (simTime >= lockedPortalHintCooldown) {
                lockedPortalHintCooldown = simTime + 1.8;
                spawnFloatingText(
                  portalX,
                  chapter.portal.y - 46,
                  `Break ${sealsLeftCount} Seal${sealsLeftCount > 1 ? 's' : ''} First!`,
                  '#FB7185',
                );
              }
            } else {
              player.completed = true;
              if (chapter.anomalyGravityRotation) {
                gravityQuad = ((gravityQuad + 1) % 4) as GravityQuad;
                lastHudGravityQuad = gravityQuad;
                setGravityQuadHud(gravityQuad);
                if (!prefersReducedMotion) camRollImpulse = 0.22;
                replayEvents.push({
                  t: Math.round(replayElapsedMs),
                  type: 'gravity',
                  quad: gravityQuad,
                });
                soundEngine.playGravityFlip(gravityQuad !== 0);
              }
              portalCaptureElapsed = 0;
              portalEntryStartX = player.x;
              portalEntryStartY = player.y;
              emitLevelProgress(true);
            soundEngine.playInkPortal(
              chapter.visualArchetype ?? chapter.index,
              chapter.theme,
              Boolean(chapter.portal.isGreatAperture),
              chapter.act,
            );
            if (chapter.act >= 2 && !prefersReducedMotion) {
              addShake(
                chapter.act >= 4 ? 0.4 : chapter.act === 3 ? 0.34 : 0.26,
              );
              const sparkCount =
                chapter.act >= 4 ? 22 : chapter.act === 3 ? 18 : 14;
              for (let k = 0; k < sparkCount; k++) {
                const ang = (k / sparkCount) * Math.PI * 2;
                const spd =
                  (chapter.act >= 3 ? 95 : 75) + Math.random() * 120;
                dotSparks.push({
                  x: chapter.portal.x + Math.cos(ang) * 30,
                  y: chapter.portal.y + Math.sin(ang) * 30,
                  vx: -Math.cos(ang) * spd * 0.55 - Math.sin(ang) * spd * 0.7,
                  vy: -Math.sin(ang) * spd * 0.55 + Math.cos(ang) * spd * 0.7,
                  life: 0,
                  maxLife: 0.52 + Math.random() * 0.24,
                  size: (chapter.act >= 3 ? 2.7 : 2.4) + Math.random() * 1.9,
                  kind: 'light',
                  color:
                    chapter.act >= 4
                      ? k % 3 === 0
                        ? '#67E8F9'
                        : k % 3 === 1
                          ? '#34D399'
                          : '#FDE047'
                      : chapter.act === 3
                        ? k % 2 === 0
                          ? '#FDE68A'
                          : '#C084FC'
                        : k % 2 === 0
                          ? chapter.theme.accent
                          : '#BAE6FD',
                  glowColor: chapter.theme.dotGlow,
                  gravity: 0,
                  rot: ang,
                  rotSpeed: 6,
                });
              }
            }
            spawnParticles(
              chapter.portal.x,
              chapter.portal.y,
              chapter.act >= 3 ? 44 : chapter.act >= 2 ? 36 : 28,
              chapter.act >= 4 ? '#67E8F9' : chapter.theme.accent,
              chapter.act >= 3 ? 330 : chapter.act >= 2 ? 290 : 260,
            );
            if (completeTimeoutId !== null) {
              window.clearTimeout(completeTimeoutId);
            }
            captureReplayFrame(true);
            completeTimeoutId = window.setTimeout(() => {
              completeTimeoutId = null;
              captureReplayFrame(true);
              const finalFrames = trimReplayBuffer(replayFrames);
              const draft: ChapterReplayDraft = {
                version: 1,
                chapterIndex: chapter.index,
                durationSeconds:
                  finalFrames.length > 0
                    ? finalFrames[finalFrames.length - 1][0] / 1000
                    : Math.round(replayElapsedMs) / 1000,
                deaths: replayDeathsCount,
                score: replayScoreCount,
                difficulty: difficultyRef.current,
                equippedDotSkin: equippedDotSkinRef.current?.id ?? null,
                equippedBgSkin: equippedBgSkinRef.current?.id ?? null,
                initiallyCollectedIds: initialCollectedSnapshot,
                frames: finalFrames,
                events: replayEvents,
              };
              callbacksRef.current.onCompleteChapter(draft);
            }, Math.round(PORTAL_CAPTURE_DURATION * 1000));
            }
          }
        } else if (player.completed && chapter.act >= 2) {
          portalCaptureElapsed = Math.min(
            PORTAL_CAPTURE_DURATION,
            portalCaptureElapsed + dt,
          );
          const captureT = Math.min(
            1,
            portalCaptureElapsed / PORTAL_CAPTURE_DURATION,
          );
          const ease = captureT * captureT * (3 - 2 * captureT);
          const remain = 1 - ease;
          const dx0 = portalEntryStartX - chapter.portal.x;
          const dy0 = portalEntryStartY - chapter.portal.y;
          const swirl = prefersReducedMotion ? 0 : ease * Math.PI * 1.45;
          player.x =
            chapter.portal.x +
            (dx0 * Math.cos(swirl) - dy0 * Math.sin(swirl)) * remain;
          player.y =
            chapter.portal.y +
            (dx0 * Math.sin(swirl) + dy0 * Math.cos(swirl)) * remain;
          const shrink = Math.max(0.14, 1 - ease * 0.84);
          player.squashX = shrink;
          player.squashY = shrink;
        }

        emitLevelProgress();

        player.squashX += (1 - player.squashX) * Math.min(1, 14 * dt);
        player.squashY += (1 - player.squashY) * Math.min(1, 14 * dt);
        player.blinkTimer -= dt;
        if (player.blinkTimer < -0.11) {
          player.blinkTimer = 2.2 + Math.random() * 2.5;
        }

        captureReplayFrame(player.completed);
      }

      if (fxDt > 0) {
        if (!prefersReducedMotion && player.deadTimer <= 0 && !player.completed) {
          const moveSpeed = Math.hypot(player.vx, player.vy);
          const emitRate =
            moveSpeed > 28
              ? Math.min(64, 12 + (moveSpeed / BASE_MOVE_SPEED) * 24)
              : 2.2;
          sparkEmitAccum += emitRate * fxDt;

          while (sparkEmitAccum >= 1) {
            sparkEmitAccum -= 1;
            const isMoving = moveSpeed > 28;
            // Weight toward a rich mix of ink flecks and light glimmers while moving,
            // and gentle light glimmers when resting.
            const kind: 'ink' | 'light' =
              isMoving && Math.random() < 0.46 ? 'ink' : 'light';

            const dirX = isMoving ? -player.vx / moveSpeed : 0;
            const dirY = isMoving ? -player.vy / moveSpeed : -1;
            const perimeterAng = isMoving
              ? Math.atan2(dirY, dirX) + (Math.random() - 0.5) * 2.1
              : Math.random() * Math.PI * 2;
            const spawnRad = DOT_RADIUS * (0.55 + Math.random() * 0.6);

            const tangentSign = Math.random() < 0.5 ? -1 : 1;
            const spreadSpeed = isMoving
              ? 18 + Math.random() * 42
              : 6 + Math.random() * 14;

            const vx =
              dirX * spreadSpeed * 0.65 +
              -dirY * tangentSign * (8 + Math.random() * 20) +
              (Math.random() - 0.5) * 18;
            const vy =
              dirY * spreadSpeed * 0.65 +
              dirX * tangentSign * (8 + Math.random() * 20) +
              (kind === 'light' ? -14 - Math.random() * 18 : -4 + Math.random() * 14);

            const sparkTheme = activeThemeRef.current;
            const sparkDotSkin = equippedDotSkinRef.current?.dotPalette;
            let lightColor =
              sparkDotSkin?.trailRimColor ??
              (sparkTheme.isLightBg ? '#D97706' : '#FDE68A');
            let lightGlow = sparkTheme.dotGlow;
            if (speedRemaining > 0) {
              lightColor = '#34D399';
              lightGlow = 'rgba(52, 211, 153, 0.42)';
            } else if (invincibleRemaining > 0) {
              lightColor = '#60A5FA';
              lightGlow = 'rgba(96, 165, 250, 0.42)';
            } else if (shieldRemaining > 0) {
              lightColor = '#22D3EE';
              lightGlow = 'rgba(34, 211, 238, 0.44)';
            } else if (timeDilationRemaining > 0) {
              lightColor = '#818CF8';
              lightGlow = 'rgba(129, 140, 248, 0.44)';
            } else if (beaconRemaining > 0) {
              lightColor = '#FDE047';
              lightGlow = 'rgba(253, 224, 71, 0.48)';
            } else if (featherRemaining > 0) {
              lightColor = '#A78BFA';
              lightGlow = 'rgba(167, 139, 250, 0.42)';
            } else if (magnetRemaining > 0) {
              lightColor = '#F59E0B';
              lightGlow = 'rgba(245, 158, 11, 0.42)';
            } else if (chapter.abilities.phaseShift) {
              lightColor = isPlaneB ? '#FDBA74' : '#7DD3FC';
              lightGlow = isPlaneB
                ? 'rgba(251, 146, 60, 0.4)'
                : 'rgba(56, 189, 248, 0.4)';
            }

            if (dotSparks.length >= 72) {
              dotSparks.shift();
            }

            dotSparks.push({
              x: player.x + Math.cos(perimeterAng) * spawnRad,
              y: player.y + Math.sin(perimeterAng) * spawnRad,
              vx,
              vy,
              life: 0,
              maxLife:
                kind === 'light'
                  ? 0.42 + Math.random() * 0.34
                  : 0.32 + Math.random() * 0.24,
              size:
                kind === 'light'
                  ? 2.8 + Math.random() * 2.2
                  : 1.9 + Math.random() * 1.9,
              kind,
              color:
                kind === 'ink'
                  ? sparkDotSkin?.trailInkColor ??
                    (sparkTheme.isLightBg ? '#0F172A' : '#1E293B')
                  : lightColor,
              glowColor:
                kind === 'ink'
                  ? sparkTheme.isLightBg
                    ? 'rgba(15, 23, 42, 0.22)'
                    : sparkTheme.dotColor
                  : lightGlow,
              gravity: kind === 'light' ? -44 : 135,
              rot: Math.random() * Math.PI,
              rotSpeed: (Math.random() - 0.5) * 5.2,
            });
          }
        }

        for (let i = dotSparks.length - 1; i >= 0; i--) {
          const sp = dotSparks[i];
          sp.life += fxDt;
          sp.vx *= Math.exp(-3.2 * fxDt);
          sp.vy = sp.vy * Math.exp(-2.6 * fxDt) + sp.gravity * fxDt;
          sp.x += sp.vx * fxDt;
          sp.y += sp.vy * fxDt;
          sp.rot += sp.rotSpeed * fxDt;
          if (sp.life >= sp.maxLife) {
            dotSparks.splice(i, 1);
          }
        }

        // Sovereign Aura glowing floating particle trail behind Dot
        const sovereignActiveNow = isAscendedSovereignSkin(
          equippedDotSkinRef.current?.id,
        );
        if (
          sovereignActiveNow &&
          !prefersReducedMotion &&
          player.deadTimer <= 0 &&
          !player.completed
        ) {
          const moveSpeed = Math.hypot(player.vx, player.vy);
          const isMoving = moveSpeed > 22;
          const emitRate = isMoving
            ? Math.min(44, 14 + (moveSpeed / BASE_MOVE_SPEED) * 26)
            : 10.5;
          sovereignTrailAccum += emitRate * fxDt;
          const auraPal = getSovereignAuraPalette(equippedDotSkinRef.current?.id);
          const auraRgbStr =
            equippedDotSkinRef.current?.dotPalette?.auraRgb ?? '232, 121, 249';

          while (sovereignTrailAccum >= 1) {
            sovereignTrailAccum -= 1;
            if (sovereignTrailParticles.length >= 92) {
              sovereignTrailParticles.shift();
            }
            const backX = isMoving ? -player.vx / moveSpeed : -player.facing;
            const backY = isMoving ? -player.vy / moveSpeed : -0.35;
            const perpX = -backY;
            const perpY = backX;
            const lateralJitter = (Math.random() - 0.5) * (isMoving ? 15 : 22);
            const radialOffset = DOT_RADIUS * (0.55 + Math.random() * 0.65);

            const spawnX =
              player.x +
              backX * radialOffset +
              perpX * lateralJitter;
            const spawnY =
              player.y +
              backY * radialOffset +
              perpY * lateralJitter +
              (isMoving ? 0 : (Math.random() - 0.3) * 6);

            const driftSpeed = isMoving
              ? 18 + Math.random() * 34
              : 6 + Math.random() * 14;
            const colorIdx = Math.floor(
              Math.random() * auraPal.particleColors.length,
            );
            const pColor = auraPal.particleColors[colorIdx];

            sovereignTrailParticles.push({
              x: spawnX,
              y: spawnY,
              vx:
                backX * driftSpeed +
                perpX * (Math.random() - 0.5) * 22,
              vy:
                backY * driftSpeed * 0.65 -
                (14 + Math.random() * 20),
              life: 0,
              maxLife: isMoving
                ? 0.68 + Math.random() * 0.48
                : 0.85 + Math.random() * 0.45,
              size: 2.1 + Math.random() * 2.5,
              phase: Math.random() * Math.PI * 2,
              floatAmp: 10 + Math.random() * 18,
              floatFreq: 3.2 + Math.random() * 2.8,
              color: pColor,
              glowColor: `rgba(${auraRgbStr}, 0.48)`,
              shape: Math.random() < 0.36 ? 'diamond' : 'orb',
            });
          }
        }

        for (let i = sovereignTrailParticles.length - 1; i >= 0; i--) {
          const sp = sovereignTrailParticles[i];
          sp.life += fxDt;
          if (sp.life >= sp.maxLife) {
            sovereignTrailParticles.splice(i, 1);
            continue;
          }
          sp.vx *= Math.exp(-2.1 * fxDt);
          sp.vy = sp.vy * Math.exp(-1.7 * fxDt) - 24 * fxDt; // Gentle buoyant upward float
          const sway = Math.sin(simTime * sp.floatFreq + sp.phase) * sp.floatAmp;
          sp.x += (sp.vx + sway) * fxDt;
          sp.y += sp.vy * fxDt;
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.life += fxDt;
          pt.x += pt.vx * fxDt;
          pt.y += pt.vy * fxDt;
          pt.vy += 320 * fxDt;
          if (pt.life >= pt.maxLife) {
            particles.splice(i, 1);
          }
        }
        for (let i = splashRipples.length - 1; i >= 0; i--) {
          const rp = splashRipples[i];
          rp.life += fxDt;
          if (rp.life >= rp.maxLife) {
            splashRipples.splice(i, 1);
          }
        }
        for (let i = voidBlinkArcs.length - 1; i >= 0; i--) {
          const arc = voidBlinkArcs[i];
          arc.life += fxDt;
          if (arc.life >= arc.maxLife) {
            voidBlinkArcs.splice(i, 1);
          }
        }
        updateBgLandingEffects(bgLandingState, fxDt);
        for (let i = floatingTexts.length - 1; i >= 0; i--) {
          const ft = floatingTexts[i];
          ft.life += fxDt;
          ft.y -= 28 * fxDt;
          if (ft.life >= ft.maxLife) {
            floatingTexts.splice(i, 1);
          }
        }
        // Sample faint, fading ink smear trail along Dot's 2D movement path
        if (!prefersReducedMotion && player.deadTimer <= 0 && !player.completed) {
          const moveSpeedMag = Math.hypot(player.vx, player.vy);
          if (moveSpeedMag <= 24) {
            moveSmearIdleTime += fxDt;
            if (moveSmearIdleTime > 0.08) {
              moveSmearStrokeId += 1;
              moveSmearLastX = player.x;
              moveSmearLastY = player.y;
            }
          } else {
            moveSmearIdleTime = 0;
            const smearDist = Math.hypot(
              player.x - moveSmearLastX,
              player.y - moveSmearLastY,
            );
            if (smearDist >= 5) {
              if (moveSmear.length >= 76) {
                moveSmear.shift();
              }
              const smearTheme = activeThemeRef.current;
              const smearDotSkin = equippedDotSkinRef.current?.dotPalette;
              const smearBleed =
                speedRemaining > 0
                  ? '#34D399'
                  : invincibleRemaining > 0
                    ? '#60A5FA'
                    : shieldRemaining > 0
                      ? '#22D3EE'
                      : timeDilationRemaining > 0
                        ? '#818CF8'
                        : beaconRemaining > 0
                      ? '#FDE047'
                      : featherRemaining > 0
                        ? '#A78BFA'
                        : magnetRemaining > 0
                          ? '#F59E0B'
                          : chapter.abilities.phaseShift
                            ? isPlaneB
                              ? '#FB923C'
                              : '#38BDF8'
                            : smearDotSkin?.trailRimColor ?? smearTheme.accent;
              moveSmear.push({
                x: player.x,
                y: player.y + (player.grounded ? 2 : 0),
                vx: player.vx,
                vy: player.vy,
                life: 0,
                maxLife: 0.42,
                radius:
                  DOT_RADIUS *
                  Math.min(0.86, 0.56 + (moveSpeedMag / BASE_MOVE_SPEED) * 0.24),
                strokeId: moveSmearStrokeId,
                inkColor:
                  smearDotSkin?.trailInkColor ??
                  (smearTheme.isLightBg ? '#1E293B' : smearTheme.inkPrimary),
                bleedColor: smearBleed,
                grounded: player.grounded,
              });
              moveSmearLastX = player.x;
              moveSmearLastY = player.y;
            }
          }
        }
        for (let i = moveSmear.length - 1; i >= 0; i--) {
          const sm = moveSmear[i];
          sm.life += fxDt;
          if (sm.life >= sm.maxLife) {
            moveSmear.splice(i, 1);
            continue;
          }
          // Minimal ink drag settles the smear onto the 2D plane without drifting away
          const settle = Math.exp(-9.5 * fxDt);
          sm.vx *= settle;
          sm.vy *= settle;
          sm.x += sm.vx * 0.045 * fxDt;
          sm.y += sm.vy * 0.03 * fxDt;
        }

        // Sample ink trail along jump & airborne arcs
        jumpTrailTimer = Math.max(0, jumpTrailTimer - fxDt);
        if (player.deadTimer <= 0 && !player.completed) {
          if (!player.grounded && !wasAirborneForTrail && jumpTrailTimer <= 0) {
            trailStrokeId += 1;
            trailLastX = player.x;
            trailLastY = player.y;
            trailEchoDist = 0;
          }
          if (
            !player.grounded &&
            (jumpTrailTimer > 0 || player.vy < -110 || player.vy > 340)
          ) {
            const jStep = Math.hypot(player.x - trailLastX, player.y - trailLastY);
            if (jStep >= 7) {
              trailEchoDist += jStep;
              const stampEcho = trailEchoDist >= 22;
              if (stampEcho) trailEchoDist = 0;
              const airAngle = Math.atan2(player.vy, player.vx) * 0.25;
              pushInkTrailNode(
                'jump',
                stampEcho,
                jumpTrailTimer > 0 ? 0.36 : 0.28,
                airAngle,
                player.squashX,
                player.squashY,
              );
              trailLastX = player.x;
              trailLastY = player.y;
            }
          }
          wasAirborneForTrail = !player.grounded;
        }

        const trailEnv = getChapterTrailPhysics(
          chapter.visualArchetype ?? chapter.index,
          isPlaneB,
        );
        for (let i = inkTrail.length - 1; i >= 0; i--) {
          const node = inkTrail[i];
          node.life += fxDt;
          if (node.life >= node.maxLife) {
            inkTrail.splice(i, 1);
            continue;
          }

          const t = node.life / node.maxLife;
          // 1. Exponential aerodynamic drag slows initial slipstream wake
          const dragDamp = Math.exp(-trailEnv.drag * node.dragScale * fxDt);
          node.vx *= dragDamp;
          node.vy *= dragDamp;

          // 2. Gravity / thermal buoyancy + chapter ambient breeze
          node.vy += trailEnv.gravity * node.dragScale * fxDt;
          node.vx += trailEnv.windX * (0.4 + 0.8 * t) * fxDt;

          // 3. Fluid vortex swirl (tangential curl perpendicular to local wake + helical harmonic)
          const phase = simTime * trailEnv.swirlFreq + node.wobbleSeed + t * 4.2;
          const swirlPower = trailEnv.curlStrength * (0.35 + 0.9 * t);
          const speed = Math.hypot(node.vx, node.vy);
          if (speed > 4) {
            const perpX = (-node.vy / speed) * node.curlSign;
            const perpY = (node.vx / speed) * node.curlSign;
            const wave = Math.cos(phase);
            node.vx += (perpX * swirlPower * 0.72 + Math.sin(phase) * swirlPower * 0.42) * fxDt;
            node.vy += (perpY * swirlPower * 0.72 + wave * swirlPower * 0.42) * fxDt;
          } else {
            node.vx += Math.sin(phase) * swirlPower * 0.68 * node.curlSign * fxDt;
            node.vy += Math.cos(phase * 0.9) * swirlPower * 0.56 * fxDt;
          }

          node.x += node.vx * fxDt;
          node.y += node.vy * fxDt;
          node.angle += node.angVel * (0.5 + 0.8 * t) * fxDt;

          // 4. Ink diffusion & aerodynamic silhouette relaxation
          node.radius += trailEnv.diffusionRate * (0.45 + 0.8 * t) * fxDt;
          const wakeStretch = Math.min(0.45, speed * 0.0022);
          node.squashX += (1 + wakeStretch - node.squashX) * Math.min(1, 5.5 * fxDt);
          node.squashY += (1 - wakeStretch * 0.55 - node.squashY) * Math.min(1, 5.5 * fxDt);
        }

        if (prefersReducedMotion) {
          velLagX = 0;
          velLagY = 0;
        } else {
          const targetLagX = Math.max(-68, Math.min(68, -player.vx * 0.145));
          const targetLagY = Math.max(-44, Math.min(44, -player.vy * 0.085));
          const lagLerp = 1 - Math.exp(-6.2 * fxDt);
          velLagX += (targetLagX - velLagX) * lagLerp;
          velLagY += (targetLagY - velLagY) * lagLerp;

          for (const m of dustMotes) {
            m.x += (m.driftX + Math.sin(simTime * 0.7 + m.phase) * 5) * fxDt;
            m.y += (m.driftY + Math.cos(simTime * 0.55 + m.phase) * 3.5) * fxDt;
          }

          for (const s of windStreaks) {
            s.x += -player.vx * (0.42 + s.depth * 0.48) * fxDt;
            s.y += -player.vy * (0.28 + s.depth * 0.36) * fxDt;
          }
        }

        shakeTrauma = Math.max(0, shakeTrauma - fxDt * 2.4);
      }

      if (Math.abs(camRollImpulse) > 0.0008) {
        camRollImpulse *= Math.exp(-5.8 * dt);
        if (Math.abs(camRollImpulse) < 0.0008) camRollImpulse = 0;
      } else {
        camRollImpulse = 0;
      }

      keysJustPressed.clear();

      const camFraming = computeCameraFraming(player.x, player.y, viewW, viewH);
      const camTrackRate = isIntroDropping ? 14 : activeReplay ? 10.5 : 7.5;
      if (replayCameraSnap) {
        camX = camFraming.targetX;
        camY = camFraming.targetY;
      } else {
        camX += (camFraming.targetX - camX) * Math.min(1, camTrackRate * dt);
        camY += (camFraming.targetY - camY) * Math.min(1, camTrackRate * dt);
      }

      if (player.deadTimer <= 0 && !player.completed) {
        const dotScreenY = player.y - camY;
        if (dotScreenY > camFraming.safeBottomScreenY) {
          const neededCamY = Math.min(
            camFraming.maxCamY,
            player.y - camFraming.safeBottomScreenY,
          );
          if (neededCamY > camY) {
            camY = isIntroDropping
              ? neededCamY
              : camY + (neededCamY - camY) * Math.min(1, 20 * dt);
          }
        } else if (dotScreenY < camFraming.safeTopScreenY) {
          const neededCamY = Math.max(0, player.y - camFraming.safeTopScreenY);
          if (neededCamY < camY) {
            camY = isIntroDropping
              ? neededCamY
              : camY + (neededCamY - camY) * Math.min(1, 20 * dt);
          }
        }

        const safeMinScreenX = Math.min(130, viewW * 0.24);
        const safeMaxScreenX = Math.max(viewW - 130, viewW * 0.76);
        const dotScreenX = player.x - camX;
        if (dotScreenX < safeMinScreenX) {
          const neededCamX = Math.max(0, player.x - safeMinScreenX);
          if (neededCamX < camX) {
            camX += (neededCamX - camX) * Math.min(1, 18 * dt);
          }
        } else if (dotScreenX > safeMaxScreenX) {
          const neededCamX = Math.min(camFraming.maxCamX, player.x - safeMaxScreenX);
          if (neededCamX > camX) {
            camX += (neededCamX - camX) * Math.min(1, 18 * dt);
          }
        }
      }

      const shakePower = shakeTrauma * shakeTrauma;
      const maxOffset = 7;
      const shakeX =
        shakePower * maxOffset * (Math.sin(simTime * 57) * 0.65 + (Math.random() * 2 - 1) * 0.35);
      const shakeY =
        shakePower * maxOffset * (Math.cos(simTime * 63) * 0.65 + (Math.random() * 2 - 1) * 0.35);

      const targetPhaseMix = isPlaneB ? 1 : 0;
      shaderPhaseMix += (targetPhaseMix - shaderPhaseMix) * Math.min(1, 5.5 * fxDt);
      const speedBoostNorm =
        speedRemaining > 0 ? Math.min(1, speedRemaining / 2) : 0;

      const themeNow = activeThemeRef.current;
      const dotSkin = equippedDotSkinRef.current?.dotPalette;
      const bgSkin = equippedBgSkinRef.current?.bgPalette;

      const stageTravelRatio = computeStageTravelRatio();
      const targetActProgress = Math.max(
        0,
        Math.min(
          1,
          (chapter.stageNumber - 1 + stageTravelRatio) /
            Math.max(1, chapter.stageTotal),
        ),
      );
      smoothedActProgress +=
        (targetActProgress - smoothedActProgress) * Math.min(1, 3.2 * fxDt);
      smoothedFogTravel +=
        (stageTravelRatio - smoothedFogTravel) * Math.min(1, 2.6 * fxDt);
      lumenFlare = Math.max(0, lumenFlare - fxDt * 0.44);

      const shaderArgs: Parameters<InkShaderBackgroundController['render']> = [
        prefersReducedMotion ? 0 : simTime,
        camX - velLagX * 0.45,
        camY - velLagY * 0.45,
        shaderPhaseMix,
        speedBoostNorm,
        smoothedActProgress,
        chapter.act,
      ];
      lastShaderRenderArgs = shaderArgs;
      const shaderRendered = shaderBg?.active
        ? shaderBg.render(...shaderArgs)
        : false;

      // === RENDER ===
      ctx.save();
      ctx.scale(dpr, dpr);

      if (shaderRendered) {
        ctx.clearRect(0, 0, viewW, viewH);
      } else {
        const shiftedGrad = computeActShiftedGradient(
          themeNow,
          chapter.act,
          smoothedActProgress,
        );
        const bgGrad = ctx.createLinearGradient(0, 0, 0, viewH);
        bgGrad.addColorStop(0, shiftedGrad.topColor);
        bgGrad.addColorStop(1, shiftedGrad.bottomColor);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, viewW, viewH);

        const horizonGlaze = ctx.createLinearGradient(0, viewH * 0.35, 0, viewH);
        horizonGlaze.addColorStop(0, 'rgba(0, 0, 0, 0)');
        horizonGlaze.addColorStop(1, shiftedGrad.horizonTint);
        ctx.fillStyle = horizonGlaze;
        ctx.fillRect(0, viewH * 0.35, viewW, viewH * 0.65);
      }

      if (bgSkin?.premiumFx) {
        renderPremiumBgAtmosphere(
          ctx,
          viewW,
          viewH,
          simTime,
          camX,
          camY,
          bgSkin.premiumFx,
          prefersReducedMotion,
        );
      }

      // === LAYER 0: Far Architectural Horizon (0.08x cam + 0.15x velLag) ===
      const farTileW = 480;
      const farOffX =
        ((-(camX * 0.08 - velLagX * 0.15) % farTileW) + farTileW) % farTileW;
      const farOffY = -(camY * 0.04) + velLagY * 0.15;
      const horizonBaseY = viewH * 0.84 + farOffY;

      const archetype = chapter.visualArchetype ?? chapter.index;
      ctx.save();
      for (
        let baseX = farOffX - farTileW;
        baseX < viewW + farTileW;
        baseX += farTileW
      ) {
        if (archetype === 0) {
          // Flat Town: Warm inked flatland spires & stepped parchment terraces
          ctx.fillStyle = 'rgba(30, 41, 59, 0.05)';
          ctx.fillRect(baseX + 24, horizonBaseY - 190, 96, 300);
          ctx.fillRect(baseX + 148, horizonBaseY - 260, 74, 370);
          ctx.fillRect(baseX + 258, horizonBaseY - 145, 118, 255);
          ctx.fillRect(baseX + 394, horizonBaseY - 220, 62, 330);

          ctx.strokeStyle = 'rgba(30, 41, 59, 0.10)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(baseX + 24, horizonBaseY - 190);
          ctx.lineTo(baseX + 120, horizonBaseY - 190);
          ctx.moveTo(baseX + 185, horizonBaseY - 260);
          ctx.lineTo(baseX + 185, horizonBaseY - 315);
          ctx.arc(baseX + 317, horizonBaseY - 145, 42, Math.PI, 0);
          ctx.stroke();

          ctx.fillStyle = 'rgba(217, 119, 6, 0.12)';
          ctx.beginPath();
          ctx.arc(baseX + 185, horizonBaseY - 315, 3, 0, Math.PI * 2);
          ctx.fill();
        } else if (archetype === 1) {
          // Vector Gorge: Cyanotype gorge cliffs & diagonal vector trusses
          ctx.fillStyle = 'rgba(15, 36, 62, 0.55)';
          ctx.beginPath();
          ctx.moveTo(baseX, viewH + 80);
          ctx.lineTo(baseX + 45, horizonBaseY - 230);
          ctx.lineTo(baseX + 145, horizonBaseY - 230);
          ctx.lineTo(baseX + 195, horizonBaseY - 120);
          ctx.lineTo(baseX + 295, horizonBaseY - 285);
          ctx.lineTo(baseX + 395, horizonBaseY - 255);
          ctx.lineTo(baseX + 480, viewH + 80);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = 'rgba(96, 165, 250, 0.13)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(baseX + 45, horizonBaseY - 230);
          ctx.lineTo(baseX + 195, horizonBaseY - 120);
          ctx.lineTo(baseX + 295, horizonBaseY - 285);
          ctx.moveTo(baseX + 145, horizonBaseY - 230);
          ctx.lineTo(baseX + 295, horizonBaseY - 285);
          ctx.lineTo(baseX + 395, horizonBaseY - 255);
          ctx.stroke();
        } else if (archetype === 2) {
          // Folded Blueprint: Dual-plane Cobalt & Copper folded blueprint arches
          const cobaltAlpha = isPlaneB ? 0.055 : 0.14;
          const copperAlpha = isPlaneB ? 0.14 : 0.055;

          ctx.strokeStyle = `rgba(56, 189, 248, ${cobaltAlpha})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.rect(baseX + 36, horizonBaseY - 245, 132, 340);
          ctx.arc(baseX + 102, horizonBaseY - 245, 66, Math.PI, 0);
          ctx.stroke();

          ctx.strokeStyle = `rgba(251, 146, 60, ${copperAlpha})`;
          ctx.beginPath();
          ctx.rect(baseX + 220, horizonBaseY - 290, 150, 385);
          ctx.arc(baseX + 295, horizonBaseY - 290, 75, Math.PI, 0);
          ctx.moveTo(baseX + 295, horizonBaseY - 365);
          ctx.lineTo(baseX + 295, horizonBaseY + 60);
          ctx.stroke();
        } else if (archetype === 6) {
          // Act III Apex Dominion: Nested higher-dimensional monoliths & sovereign halo diamonds
          ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
          ctx.fillRect(baseX + 40, horizonBaseY - 330, 76, 440);
          ctx.fillRect(baseX + 318, horizonBaseY - 280, 94, 390);

          ctx.strokeStyle = 'rgba(251, 191, 36, 0.14)';
          ctx.lineWidth = 1.1;
          const cxDiamond = baseX + 218;
          const cyDiamond = horizonBaseY - 210;
          ctx.beginPath();
          ctx.moveTo(cxDiamond, cyDiamond - 95);
          ctx.lineTo(cxDiamond + 64, cyDiamond);
          ctx.lineTo(cxDiamond, cyDiamond + 95);
          ctx.lineTo(cxDiamond - 64, cyDiamond);
          ctx.closePath();
          ctx.stroke();

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
          ctx.strokeRect(cxDiamond - 38, cyDiamond - 38, 76, 76);
        } else if (archetype === 7) {
          // Act IV Domains 1-12: Celestial Aether Arches & Floating Prism Obelisks
          ctx.fillStyle = 'rgba(103, 232, 249, 0.045)';
          ctx.beginPath();
          ctx.moveTo(baseX + 86, horizonBaseY - 340);
          ctx.lineTo(baseX + 122, horizonBaseY - 265);
          ctx.lineTo(baseX + 86, horizonBaseY - 115);
          ctx.lineTo(baseX + 50, horizonBaseY - 265);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = 'rgba(253, 224, 71, 0.14)';
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(baseX + 250, horizonBaseY - 220, 96, Math.PI, 0);
          ctx.moveTo(baseX + 154, horizonBaseY - 220);
          ctx.lineTo(baseX + 154, horizonBaseY + 70);
          ctx.moveTo(baseX + 346, horizonBaseY - 220);
          ctx.lineTo(baseX + 346, horizonBaseY + 70);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(103, 232, 249, 0.16)';
          ctx.beginPath();
          ctx.ellipse(baseX + 250, horizonBaseY - 235, 118, 28, -0.18, 0, Math.PI * 2);
          ctx.stroke();
        } else if (archetype === 8) {
          // Act IV Domains 13-25: Omni-Axis Continuum Lattice Pillars & Four-Way Sundial Rings
          ctx.fillStyle = 'rgba(94, 234, 212, 0.04)';
          ctx.fillRect(baseX + 34, horizonBaseY - 350, 56, 460);
          ctx.fillRect(baseX + 350, horizonBaseY - 310, 62, 420);

          const sx = baseX + 224;
          const sy = horizonBaseY - 225;
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.16)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(sx, sy, 84, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(94, 234, 212, 0.15)';
          ctx.beginPath();
          ctx.ellipse(sx, sy, 108, 34, 0.35, 0, Math.PI * 2);
          ctx.ellipse(sx, sy, 108, 34, -0.35, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(sx, sy - 110);
          ctx.lineTo(sx, sy + 110);
          ctx.moveTo(sx - 110, sy);
          ctx.lineTo(sx + 110, sy);
          ctx.stroke();
        } else if (archetype === 9) {
          // Act V · The Unwritten Margin: Fractured page margin frames & erasure rulers
          ctx.strokeStyle = themeNow.isLightBg
            ? 'rgba(15, 23, 42, 0.14)'
            : 'rgba(251, 113, 133, 0.18)';
          ctx.lineWidth = 1.25;
          ctx.setLineDash([7, 6]);
          ctx.strokeRect(baseX + 36, horizonBaseY - 300, 128, 220);
          ctx.strokeRect(baseX + 276, horizonBaseY - 250, 140, 260);
          ctx.setLineDash([]);
          ctx.strokeStyle = themeNow.isLightBg
            ? 'rgba(225, 29, 72, 0.14)'
            : 'rgba(248, 250, 252, 0.14)';
          ctx.beginPath();
          ctx.moveTo(baseX + 195, horizonBaseY - 340);
          ctx.lineTo(baseX + 195, horizonBaseY + 90);
          for (let tick = -300; tick <= 60; tick += 36) {
            ctx.moveTo(baseX + 188, horizonBaseY + tick);
            ctx.lineTo(baseX + 202, horizonBaseY + tick);
          }
          ctx.stroke();
        } else if (archetype === 10) {
          // Act VI · The Fifth Axis: Prismatic polyhedral nexus spires & harmonic ellipses
          ctx.fillStyle = 'rgba(52, 211, 153, 0.045)';
          ctx.fillRect(baseX + 28, horizonBaseY - 355, 62, 465);
          ctx.fillRect(baseX + 365, horizonBaseY - 320, 62, 430);
          const cx6 = baseX + 228;
          const cy6 = horizonBaseY - 220;
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.19)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.ellipse(cx6, cy6, 116, 36, 0.42, 0, Math.PI * 2);
          ctx.ellipse(cx6, cy6, 116, 36, -0.42, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.18)';
          ctx.beginPath();
          ctx.arc(cx6, cy6, 76, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          // Parallax Tear & Hyper-Projection: Perspective depth monoliths & vanishing aperture frames
          ctx.fillStyle = 'rgba(148, 163, 184, 0.045)';
          ctx.fillRect(baseX + 44, horizonBaseY - 310, 84, 420);
          ctx.fillRect(baseX + 286, horizonBaseY - 265, 102, 375);

          ctx.strokeStyle = 'rgba(251, 191, 36, 0.11)';
          ctx.lineWidth = 1.1;
          ctx.strokeRect(baseX + 160, horizonBaseY - 280, 96, 180);
          ctx.strokeRect(baseX + 174, horizonBaseY - 262, 68, 144);
          ctx.beginPath();
          ctx.moveTo(baseX + 160, horizonBaseY - 280);
          ctx.lineTo(baseX + 174, horizonBaseY - 262);
          ctx.moveTo(baseX + 256, horizonBaseY - 280);
          ctx.lineTo(baseX + 242, horizonBaseY - 262);
          ctx.stroke();
        }
      }
      ctx.restore();

      // === LAYER 1: Mid Architectural Grid & 3D Wireframes (0.22x cam + 0.35x velLag) ===
      const gridStep = 56;
      const gxOff =
        ((-(camX * 0.22 - velLagX * 0.35) % gridStep) + gridStep) % gridStep;
      const gyOff =
        ((-(camY * 0.22 - velLagY * 0.35) % gridStep) + gridStep) % gridStep;
      ctx.strokeStyle = themeNow.gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = gxOff; x < viewW; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, viewH);
      }
      for (let y = gyOff; y < viewH; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(viewW, y);
      }
      ctx.stroke();

      if (chapter.theme.depthHint > 0) {
        const hint = chapter.theme.depthHint;
        const shapes = [
          {
            verts: OCTA_VERTS,
            edges: OCTA_EDGES,
            x: viewW * 0.25 - camX * 0.14 + velLagX * 0.35,
            y: viewH * 0.32 - camY * 0.05 + velLagY * 0.35,
            scale: 72,
            speed: 0.35,
          },
          {
            verts: CUBE_VERTS,
            edges: CUBE_EDGES,
            x: viewW * 0.78 - camX * 0.19 + velLagX * 0.35,
            y: viewH * 0.42 - camY * 0.06 + velLagY * 0.35,
            scale: 88,
            speed: 0.24,
          },
          {
            verts: OCTA_VERTS,
            edges: OCTA_EDGES,
            x: viewW * 1.25 - camX * 0.16 + velLagX * 0.35,
            y: viewH * 0.28 - camY * 0.05 + velLagY * 0.35,
            scale: 62,
            speed: 0.42,
          },
        ];

        ctx.strokeStyle =
          hint > 1.2
            ? 'rgba(232, 121, 249, 0.24)'
            : hint > 0.7
              ? `rgba(251, 191, 36, ${0.18 * hint})`
              : `rgba(148, 163, 184, ${0.22 * hint})`;
        ctx.lineWidth = 1.2;

        for (const s of shapes) {
          const sx =
            (((s.x % (viewW + 400)) + (viewW + 400)) % (viewW + 400)) - 200;
          const proj = s.verts.map((v) =>
            rotateAndProject(
              v,
              simTime * s.speed + 0.4,
              simTime * (s.speed * 1.3),
              s.scale,
              sx,
              s.y,
            ),
          );
          ctx.beginPath();
          for (const [a, b] of s.edges) {
            ctx.moveTo(proj[a][0], proj[a][1]);
            ctx.lineTo(proj[b][0], proj[b][1]);
          }
          ctx.stroke();
        }

        // 4D Tesseract projection for Act II (Beyond 3D)
        if (hint > 1.2) {
          const tx =
            ((((viewW * 0.52 - camX * 0.12 + velLagX * 0.35) % (viewW + 420)) +
              (viewW + 420)) %
              (viewW + 420)) -
            210;
          const ty = viewH * 0.34 - camY * 0.04 + velLagY * 0.35;
          const aXW = simTime * 0.45;
          const aYZ = simTime * 0.31;
          const tVerts: [number, number][] = [];
          for (let i = 0; i < 16; i++) {
            const x = i & 1 ? 1 : -1;
            const y = i & 2 ? 1 : -1;
            const z = i & 4 ? 1 : -1;
            const w = i & 8 ? 1 : -1;

            // Rotate in XW plane
            const rx = x * Math.cos(aXW) - w * Math.sin(aXW);
            const rw = x * Math.sin(aXW) + w * Math.cos(aXW);
            // Rotate in YZ plane
            const ry = y * Math.cos(aYZ) - z * Math.sin(aYZ);
            const rz = y * Math.sin(aYZ) + z * Math.cos(aYZ);

            const p4 = 2.6 / (2.6 - rw * 0.55);
            const x3 = rx * p4;
            const y3 = ry * p4;
            const z3 = rz * p4;
            const p3 = 3.6 / (3.6 + z3 * 0.35);
            tVerts.push([tx + x3 * 68 * p3, ty + y3 * 68 * p3]);
          }
          ctx.strokeStyle =
            chapter.act === 6
              ? 'rgba(52, 211, 153, 0.32)'
              : chapter.act === 5
                ? 'rgba(251, 113, 133, 0.30)'
                : chapter.act === 4
                  ? 'rgba(103, 232, 249, 0.30)'
                  : 'rgba(192, 132, 252, 0.28)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            for (let bit = 0; bit < 4; bit++) {
              const j = i ^ (1 << bit);
              if (j > i) {
                ctx.moveTo(tVerts[i][0], tVerts[i][1]);
                ctx.lineTo(tVerts[j][0], tVerts[j][1]);
              }
            }
          }
          ctx.stroke();
          if (chapter.act >= 4) {
            ctx.strokeStyle =
              chapter.act === 5
                ? 'rgba(251, 113, 133, 0.24)'
                : 'rgba(253, 224, 71, 0.24)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.ellipse(tx, ty, 94, 24, simTime * 0.22, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      // === LAYER 2: Near Drafting Accents (0.42x cam + 0.60x velLag) ===
      const nearTileW = 340;
      const nearOffX =
        ((-(camX * 0.42 - velLagX * 0.6) % nearTileW) + nearTileW) % nearTileW;
      const nearOffY = -(camY * 0.18) + velLagY * 0.6;
      ctx.save();
      ctx.strokeStyle = chapter.theme.isLightBg
        ? 'rgba(30, 41, 59, 0.075)'
        : 'rgba(148, 163, 184, 0.075)';
      ctx.fillStyle = chapter.theme.isLightBg
        ? 'rgba(30, 41, 59, 0.03)'
        : 'rgba(148, 163, 184, 0.03)';
      ctx.lineWidth = 1;
      for (
        let nx = nearOffX - nearTileW;
        nx < viewW + nearTileW;
        nx += nearTileW
      ) {
        ctx.fillRect(nx + 40, 0, 14, viewH);
        ctx.beginPath();
        ctx.moveTo(nx + 47, 0);
        ctx.lineTo(nx + 47, viewH);
        ctx.moveTo(nx + 210, Math.max(0, 40 + (nearOffY % 90)));
        ctx.lineTo(nx + 210, viewH);
        for (let ty = 48 + ((nearOffY % 72) + 72) % 72; ty < viewH; ty += 72) {
          ctx.moveTo(nx + 40, ty);
          ctx.lineTo(nx + 58, ty);
        }
        ctx.stroke();
      }
      ctx.restore();

      // === LAYER 3: Velocity Wind Streaks & Ambient Dust Motes (Behind Platforms) ===
      const wrapW = viewW + 40;
      const wrapH = viewH + 40;
      const dotSpeed = Math.hypot(player.vx, player.vy);

      if (!prefersReducedMotion && dotSpeed > 115) {
        const speedNorm = Math.min(1, (dotSpeed - 115) / 360);
        const dirX = -player.vx / dotSpeed;
        const dirY = -player.vy / dotSpeed;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = chapter.theme.isLightBg
          ? `rgba(30, 41, 59, ${(0.14 * speedNorm).toFixed(3)})`
          : `rgba(226, 232, 240, ${(0.18 * speedNorm).toFixed(3)})`;
        ctx.beginPath();
        for (const s of windStreaks) {
          const sx =
            (((s.x - camX * (0.28 + s.depth * 0.45) + velLagX * 0.7) % wrapW) +
              wrapW) %
              wrapW -
            20;
          const sy =
            (((s.y - camY * (0.2 + s.depth * 0.35) + velLagY * 0.65) % wrapH) +
              wrapH) %
              wrapH -
            20;
          const len = s.length * (0.45 + speedNorm * 0.9);
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + dirX * len, sy + dirY * len);
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      for (const m of dustMotes) {
        const mx =
          (((m.x -
            camX * (0.14 + m.depth * 0.38) +
            velLagX * (0.22 + m.depth * 0.52)) %
            wrapW) +
            wrapW) %
            wrapW -
          20;
        const my =
          (((m.y -
            camY * (0.12 + m.depth * 0.3) +
            velLagY * (0.18 + m.depth * 0.45)) %
            wrapH) +
            wrapH) %
            wrapH -
          20;
        const pulse = prefersReducedMotion
          ? 0.85
          : 0.65 + 0.35 * Math.sin(simTime * 1.4 + m.phase);
        const alpha = (0.09 + m.depth * 0.16) * pulse;
        ctx.fillStyle = chapter.theme.isLightBg
          ? `rgba(180, 83, 9, ${alpha.toFixed(3)})`
          : `rgba(226, 232, 240, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const portalCaptureRatio =
        chapter.act >= 2 && player.completed
          ? Math.min(1, portalCaptureElapsed / PORTAL_CAPTURE_DURATION)
          : 0;
      const portalCamZoom =
        !prefersReducedMotion && portalCaptureRatio > 0
          ? 1 + (1 - Math.pow(1 - portalCaptureRatio, 2)) * 0.085
          : 1;

      ctx.save();
      if (!prefersReducedMotion && Math.abs(camRollImpulse) > 0.001) {
        ctx.translate(viewW * 0.5, viewH * 0.5);
        ctx.rotate(camRollImpulse);
        ctx.translate(-viewW * 0.5, -viewH * 0.5);
      }
      if (portalCamZoom > 1.0005) {
        const focusX = Math.max(
          0,
          Math.min(viewW, foldedX(chapter.portal.x) - camX + shakeX),
        );
        const focusY = Math.max(
          0,
          Math.min(viewH, chapter.portal.y - camY + shakeY),
        );
        ctx.translate(focusX, focusY);
        ctx.scale(portalCamZoom, portalCamZoom);
        ctx.translate(-focusX, -focusY);
      }
      ctx.translate(-camX + shakeX, -camY + shakeY);

      // Draw Canvas Fold Crease Zones & Origami Seams (Act VII + Folded Arena)
      if (hasCanvasFold && sortedCreases.length > 0) {
        for (const crease of sortedCreases) {
          const cx1 = foldedX(crease.x1);
          const cx2 = foldedX(crease.x2);
          const spanW = Math.max(0, cx2 - cx1);
          ctx.save();
          if (spanW > 2) {
            ctx.fillStyle = canvasFolded
              ? 'rgba(139, 92, 246, 0.16)'
              : 'rgba(139, 92, 246, 0.08)';
            ctx.fillRect(cx1, -80, spanW, chapter.worldHeight + 160);

            ctx.strokeStyle = 'rgba(167, 139, 250, 0.25)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let sx = cx1 + 14; sx < cx2; sx += 28) {
              ctx.moveTo(sx, 24);
              ctx.lineTo(sx - 12, chapter.worldHeight - 24);
            }
            ctx.stroke();
          }

          // Crisp glowing origami seam edges
          const seamColor = canvasFolded ? '#C4B5FD' : '#8B5CF6';
          ctx.strokeStyle = seamColor;
          ctx.lineWidth = canvasFolded ? 2.6 : 1.75;
          ctx.setLineDash([8, 6]);
          ctx.lineDashOffset = prefersReducedMotion ? 0 : -simTime * 28;
          ctx.beginPath();
          ctx.moveTo(cx1, 0);
          ctx.lineTo(cx1, chapter.worldHeight);
          if (spanW > 3) {
            ctx.moveTo(cx2, 0);
            ctx.lineTo(cx2, chapter.worldHeight);
          }
          ctx.stroke();
          ctx.setLineDash([]);

          if (crease.label) {
            ctx.font = '600 10px "JetBrains Mono", monospace';
            ctx.fillStyle = canvasFolded ? '#DDD6FE' : 'rgba(196, 181, 253, 0.72)';
            ctx.textAlign = 'center';
            ctx.fillText(
              canvasFolded ? `FOLDED · ${crease.label}` : crease.label,
              (cx1 + cx2) * 0.5,
              34,
            );
          }
          ctx.restore();
        }
      }

      // Draw dashed circuit lines linking switches/plates to their target bridges/gates
      for (const sw of chapter.switches) {
        if (isInsideFoldPocket(sw.x)) continue;
        const targetPos = platPos.get(sw.targetPlatformId);
        const targetDef = chapter.platforms.find(
          (p) => p.id === sw.targetPlatformId,
        );
        if (targetPos && targetDef) {
          const active = Boolean(switchActivated.get(sw.id));
          const swBasis = getGravityBasis(mountToQuad(sw.mount, 0));
          ctx.save();
          ctx.setLineDash([6, 6]);
          ctx.strokeStyle = active
            ? 'rgba(16, 185, 129, 0.45)'
            : 'rgba(245, 158, 11, 0.32)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(foldedX(sw.x) - swBasis.gx * 8, sw.y - swBasis.gy * 8);
          ctx.lineTo(
            targetPos.x + targetDef.w * 0.5,
            targetPos.y + targetDef.h * 0.5,
          );
          ctx.stroke();
          ctx.restore();
        }
      }

      const extrudeOffset = chapter.theme.depthHint * 14;
      for (const p of chapter.platforms) {
        const rawPx = platRawX.get(p.id) ?? p.x;
        if (isInsideFoldPocket(rawPx, rawPx + p.w)) continue;
        const pos = platPos.get(p.id)!;
        const solid = isPlatformSolid(p);

        if (p.kind === 'crumble') {
          const st = crumbleMap.get(p.id)!;
          if (st.brokenAt !== null) {
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
            ctx.strokeRect(pos.x, pos.y, p.w, p.h);
            ctx.restore();
            continue;
          }
        }

        if (p.kind === 'unstable_ink') {
          const st = unstableInkMap.get(p.id)!;
          if (st.dissolvedAt !== null) {
            const reformElapsed = simTime - st.dissolvedAt;
            const reformHint =
              reformElapsed > 1.8 ? Math.min(1, (reformElapsed - 1.8) / 0.55) : 0;
            ctx.save();
            ctx.setLineDash([4, 5]);
            ctx.strokeStyle = chapter.theme.isLightBg
              ? `rgba(15, 23, 42, ${(0.18 + reformHint * 0.28).toFixed(3)})`
              : `rgba(148, 163, 184, ${(0.22 + reformHint * 0.34).toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.strokeRect(pos.x, pos.y, p.w, p.h);
            if (reformHint > 0) {
              ctx.fillStyle = chapter.theme.isLightBg
                ? `rgba(15, 23, 42, ${(reformHint * 0.22).toFixed(3)})`
                : `rgba(255, 255, 255, ${(reformHint * 0.12).toFixed(3)})`;
              const rw = p.w * reformHint;
              ctx.fillRect(pos.x + (p.w - rw) * 0.5, pos.y + 4, rw, p.h - 8);
            }
            ctx.restore();
            continue;
          }

          const integrity = st.integrity;
          const tension = 1 - integrity;
          const uJitterX =
            !prefersReducedMotion && tension > 0.05
              ? (Math.random() - 0.5) * (1.2 + tension * 3.4)
              : 0;
          const uJitterY =
            !prefersReducedMotion && tension > 0.05
              ? (Math.random() - 0.5) * (0.8 + tension * 2.4)
              : 0;
          const ux = pos.x + uJitterX;
          const uy = pos.y + uJitterY;
          const thinH = Math.max(7, p.h * (0.36 + 0.64 * integrity));
          const waveAmp = prefersReducedMotion ? 0 : 1.1 + tension * 2.2;
          const waveSpeed = 3.2 + tension * 7.5;
          const segs = Math.max(6, Math.floor(p.w / 14));

          ctx.save();
          ctx.globalAlpha = 0.45 + 0.55 * integrity;

          // Undulating viscous ink body that erodes as Dot stands on it
          ctx.fillStyle = chapter.theme.isLightBg ? '#1E293B' : '#0B1221';
          ctx.beginPath();
          for (let i = 0; i <= segs; i++) {
            const wx = ux + (i / segs) * p.w;
            const wy =
              uy +
              Math.sin(simTime * waveSpeed + i * 0.95 + ux * 0.04) * waveAmp;
            if (i === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
          for (let i = segs; i >= 0; i--) {
            const wx = ux + (i / segs) * p.w;
            const sag =
              Math.max(
                0,
                Math.sin(simTime * (2.1 + tension * 3) + i * 1.45),
              ) *
              (2.5 + tension * 6.5);
            ctx.lineTo(wx, uy + thinH + sag);
          }
          ctx.closePath();
          ctx.fill();

          // Tension rim stroke shifting from chapter accent to warning rose (or indigo under Time Dilation)
          const rimColor =
            timeDilationRemaining > 0
              ? '#818CF8'
              : integrity < 0.38
                ? '#FB7185'
                : chapter.theme.isLightBg
                  ? '#D97706'
                  : chapter.theme.accent;
          ctx.strokeStyle = rimColor;
          ctx.lineWidth = 1.65;
          ctx.beginPath();
          for (let i = 0; i <= segs; i++) {
            const wx = ux + (i / segs) * p.w;
            const wy =
              uy +
              Math.sin(simTime * waveSpeed + i * 0.95 + ux * 0.04) * waveAmp;
            if (i === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
          ctx.stroke();

          // Integrity gauge stripe across top meniscus when dissolving
          if (integrity < 0.995) {
            ctx.fillStyle = rimColor;
            ctx.fillRect(
              ux + 4,
              uy + 3,
              Math.max(0, (p.w - 8) * integrity),
              2.5,
            );
          } else {
            // Subtle dashed sheen identifying unstable ink before stepping on it
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = chapter.theme.isLightBg
              ? 'rgba(255, 255, 255, 0.35)'
              : 'rgba(255, 255, 255, 0.28)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(ux + 6, uy + thinH * 0.55);
            ctx.lineTo(ux + p.w - 6, uy + thinH * 0.55);
            ctx.stroke();
          }

          ctx.restore();
          continue;
        }

        let jitterX = 0;
        let jitterY = 0;
        if (p.kind === 'crumble') {
          const st = crumbleMap.get(p.id)!;
          if (st.triggeredAt !== null) {
            jitterX = (Math.random() - 0.5) * 4;
            jitterY = (Math.random() - 0.5) * 3;
          }
        }

        const px = pos.x + jitterX;
        const py = pos.y + jitterY;

        if (p.kind === 'spring') {
          ctx.fillStyle = chapter.theme.accent;
          ctx.beginPath();
          ctx.roundRect(px, py + 4, p.w, p.h - 4, 4);
          ctx.fill();
          ctx.fillStyle = '#FEF3C7';
          ctx.fillRect(px + 4, py, p.w - 8, 4);
          continue;
        }

        if (p.kind === 'bridge') {
          ctx.fillStyle = '#B45309';
          ctx.strokeStyle = '#FCD34D';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(px, py, p.w, p.h, 3);
          ctx.fill();
          ctx.stroke();
          continue;
        }

        if (p.kind === 'gate' || p.kind === 'hold_gate') {
          const isHold = p.kind === 'hold_gate';
          const stripeColor = isHold ? '#22D3EE' : '#F59E0B';
          ctx.fillStyle = isHold ? '#16283B' : '#334155';
          ctx.strokeStyle = stripeColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(px, py, p.w, p.h, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = stripeColor;
          ctx.fillRect(px + 5, py + 12, p.w - 10, 8);
          ctx.fillRect(px + 5, py + p.h - 20, p.w - 10, 8);
          continue;
        }

        if (p.kind === 'wireframe_floor') {
          const telegraphAt = wireframeTelegraphUntil.get(p.id);
          const erasedAt = wireframeErasedUntil.get(p.id);
          const isErased =
            telegraphAt !== undefined &&
            erasedAt !== undefined &&
            simTime >= telegraphAt &&
            simTime < erasedAt;
          const isTelegraphing =
            telegraphAt !== undefined &&
            erasedAt !== undefined &&
            simTime < telegraphAt;

          ctx.save();
          if (isErased) {
            ctx.setLineDash([4, 6]);
            ctx.strokeStyle = 'rgba(251, 113, 133, 0.32)';
            ctx.lineWidth = 1.4;
            ctx.strokeRect(px, py, p.w, p.h);
            ctx.restore();
            continue;
          }
          const pulseWarn = isTelegraphing
            ? 0.55 + Math.sin(simTime * 26) * 0.45
            : 0;
          ctx.fillStyle = isTelegraphing
            ? `rgba(244, 63, 94, ${(0.22 + pulseWarn * 0.2).toFixed(2)})`
            : themeNow.isLightBg
              ? 'rgba(56, 189, 248, 0.14)'
              : 'rgba(56, 189, 248, 0.12)';
          ctx.strokeStyle = isTelegraphing ? '#FB7185' : themeNow.platformStroke;
          ctx.lineWidth = isTelegraphing ? 2.2 : 1.75;
          ctx.setLineDash([8, 4]);
          ctx.beginPath();
          ctx.roundRect(px, py, p.w, p.h, 3);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
          continue;
        }

        if (extrudeOffset > 0.5 && solid) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
          ctx.beginPath();
          ctx.moveTo(px + p.w, py);
          ctx.lineTo(px + p.w + extrudeOffset, py - extrudeOffset * 0.6);
          ctx.lineTo(px + p.w + extrudeOffset, py + p.h - extrudeOffset * 0.6);
          ctx.lineTo(px + p.w, py + p.h);
          ctx.closePath();
          ctx.fill();
        }

        if (p.kind === 'phase_a' || p.kind === 'phase_b') {
          const isA = p.kind === 'phase_a';
          const color = isA ? '#38BDF8' : '#FB923C';
          if (solid) {
            ctx.fillStyle = isA
              ? 'rgba(56, 189, 248, 0.25)'
              : 'rgba(251, 146, 60, 0.25)';
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(px, py, p.w, p.h, 4);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.save();
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = isA
              ? 'rgba(56, 189, 248, 0.35)'
              : 'rgba(251, 146, 60, 0.35)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(px, py, p.w, p.h);
            ctx.restore();
          }
          continue;
        }

        if (p.kind === 'ink_pool' || p.kind === 'water_pool') {
          const isInkPool = p.kind === 'ink_pool';
          const waveAmp = prefersReducedMotion ? 0 : 1.6;
          ctx.save();
          ctx.fillStyle = isInkPool
            ? chapter.theme.isLightBg
              ? 'rgba(15, 23, 42, 0.88)'
              : 'rgba(10, 15, 30, 0.92)'
            : 'rgba(56, 189, 248, 0.34)';
          ctx.beginPath();
          ctx.moveTo(px, py + p.h);
          ctx.lineTo(px, py + 2);
          const segs = Math.max(4, Math.floor(p.w / 14));
          for (let i = 0; i <= segs; i++) {
            const wx = px + (i / segs) * p.w;
            const wy =
              py +
              1.5 +
              Math.sin(simTime * 3.8 + i * 0.9 + px * 0.05) * waveAmp;
            ctx.lineTo(wx, wy);
          }
          ctx.lineTo(px + p.w, py + p.h);
          ctx.closePath();
          ctx.fill();

          // Surface meniscus glint
          ctx.strokeStyle = isInkPool
            ? chapter.theme.isLightBg
              ? 'rgba(217, 119, 6, 0.72)'
              : chapter.theme.accent
            : '#BAE6FD';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let i = 0; i <= segs; i++) {
            const wx = px + (i / segs) * p.w;
            const wy =
              py +
              1.5 +
              Math.sin(simTime * 3.8 + i * 0.9 + px * 0.05) * waveAmp;
            if (i === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
          ctx.stroke();
          ctx.restore();
          continue;
        }

        ctx.fillStyle =
          p.kind === 'crumble' ? '#475569' : themeNow.platformFill;
        ctx.strokeStyle =
          p.kind === 'moving'
            ? themeNow.accent
            : themeNow.platformStroke;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.roundRect(px, py, p.w, p.h, 4);
        ctx.fill();
        ctx.stroke();

        if (p.surface) {
          ctx.fillStyle =
            p.surface === 'ink'
              ? themeNow.isLightBg
                ? '#0F172A'
                : themeNow.accent
              : '#38BDF8';
          ctx.fillRect(px + 3, py + 1, p.w - 6, 3);
        }

        if (p.kind === 'moving') {
          ctx.fillStyle = themeNow.accent;
          ctx.fillRect(px + 6, py + 4, p.w - 12, 2.5);
        }

        if (p.kind === 'conveyor') {
          const dir = (p.conveyorSpeed ?? 120) >= 0 ? 1 : -1;
          const speedMag = Math.abs(p.conveyorSpeed ?? 120);
          const beltTint = dir > 0 ? '#67E8F9' : '#FBBF24';
          ctx.fillStyle = beltTint;
          ctx.fillRect(px + 3, py + 1.5, p.w - 6, 3);

          // Animated scrolling directional chevrons
          const step = 22;
          const phase = prefersReducedMotion
            ? 0
            : ((movingTime * speedMag * 0.65 * dir) % step + step) % step;
          ctx.save();
          ctx.beginPath();
          ctx.rect(px + 4, py + 5, p.w - 8, p.h - 8);
          ctx.clip();
          ctx.strokeStyle = beltTint;
          ctx.lineWidth = 1.7;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          const midY = py + p.h * 0.56;
          for (let cx = px - step + phase; cx < px + p.w + step; cx += step) {
            ctx.beginPath();
            ctx.moveTo(cx - 4 * dir, midY - 4);
            ctx.lineTo(cx + 3 * dir, midY);
            ctx.lineTo(cx - 4 * dir, midY + 4);
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // Draw Self-Cast Ink Ledges (horizontal or vertical wall ledges)
      for (const cl of castLedges) {
        const remainRatio = Math.max(
          0,
          Math.min(1, (cl.expiresAt - simTime) / 3.4),
        );
        ctx.save();
        ctx.globalAlpha = remainRatio < 0.28 ? 0.4 + remainRatio * 2.1 : 0.95;
        ctx.fillStyle = chapter.theme.isLightBg ? '#0F172A' : '#1E293B';
        ctx.strokeStyle = chapter.theme.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cl.x, cl.y, cl.w, cl.h, 5);
        ctx.fill();
        ctx.stroke();
        // Lifetime decay bar along ledge
        ctx.fillStyle = chapter.theme.accent;
        if (cl.h > cl.w) {
          ctx.fillRect(cl.x + 4, cl.y + 6, 3, (cl.h - 12) * remainRatio);
        } else {
          ctx.fillRect(cl.x + 6, cl.y + 4, (cl.w - 12) * remainRatio, 3);
        }
        ctx.restore();
      }

      // Draw Ink-Stream Conduits
      for (const st of chapter.inkStreams ?? []) {
        const sx1 = foldedX(st.x1);
        const sx2 = foldedX(st.x2);
        const dist = Math.hypot(sx2 - sx1, st.y2 - st.y1);
        const ctrlX = (sx1 + sx2) * 0.5;
        const ctrlY =
          Math.min(st.y1, st.y2) - Math.min(72, Math.max(36, dist * 0.14));
        const stColor = st.color ?? chapter.theme.accent;

        ctx.save();
        ctx.strokeStyle = stColor;
        ctx.globalAlpha = 0.25;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx1, st.y1);
        ctx.quadraticCurveTo(ctrlX, ctrlY, sx2, st.y2);
        ctx.stroke();

        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 2.6;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = prefersReducedMotion ? 0 : -simTime * 68;
        ctx.beginPath();
        ctx.moveTo(sx1, st.y1);
        ctx.quadraticCurveTo(ctrlX, ctrlY, sx2, st.y2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Stream endpoints
        for (const [ex, ey, showNode] of [
          [sx1, st.y1, true],
          [sx2, st.y2, Boolean(st.bidirectional)],
        ] as const) {
          ctx.globalAlpha = showNode ? 0.92 : 0.45;
          ctx.fillStyle = stColor;
          ctx.beginPath();
          ctx.arc(ex, ey, showNode ? 10 : 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw Gravity Prisms (4-way + cw/ccw/flip)
      for (const gp of chapter.gravityPrisms ?? []) {
        if (isInsideFoldPocket(gp.x)) continue;
        const gpX = foldedX(gp.x);
        const bob = prefersReducedMotion ? 0 : Math.sin(simTime * 2.8 + gp.x) * 4;
        const td = gp.targetDir;
        const pColor =
          td === 'up'
            ? '#E879F9'
            : td === 'down'
              ? '#38BDF8'
              : td === 'left' || td === 'right'
                ? '#22D3EE'
                : '#FDE047';
        ctx.save();
        ctx.translate(gpX, gp.y + bob);
        const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
        halo.addColorStop(0, `${pColor}55`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate(prefersReducedMotion ? 0 : simTime * 1.1);
        ctx.strokeStyle = pColor;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(13, 0);
        ctx.lineTo(0, 14);
        ctx.lineTo(-13, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Directional arrow inside prism
        ctx.rotate(prefersReducedMotion ? 0 : -simTime * 1.1);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (td === 'up' || td === 'down' || td === 'left' || td === 'right') {
          const rot =
            td === 'down'
              ? 0
              : td === 'left'
                ? Math.PI * 0.5
                : td === 'up'
                  ? Math.PI
                  : -Math.PI * 0.5;
          ctx.rotate(rot);
          ctx.moveTo(0, -5);
          ctx.lineTo(0, 5);
          ctx.moveTo(-4, 1);
          ctx.lineTo(0, 5);
          ctx.lineTo(4, 1);
        } else {
          ctx.moveTo(0, -6);
          ctx.lineTo(0, 6);
          ctx.moveTo(-3.5, -2.5);
          ctx.lineTo(0, -6);
          ctx.lineTo(3.5, -2.5);
          ctx.moveTo(-3.5, 2.5);
          ctx.lineTo(0, 6);
          ctx.lineTo(3.5, 2.5);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Draw Anomaly Ink-Portals (90-degree gravity rotation apertures + optional paired warp tether)
      for (const ap of chapter.anomalyPortals ?? []) {
        if (isInsideFoldPocket(ap.x)) continue;
        const apX = foldedX(ap.x);
        const readyAt = anomalyPortalCooldown.get(ap.id) ?? 0;
        const onCd = simTime < readyAt;
        const apR = ap.radius ?? 22;
        const isCcw = ap.rotateDir === 'ccw';
        const rotSign = isCcw ? -1 : 1;
        const pPrimary = '#E11D48';
        const pCyan = '#22D3EE';

        if (typeof ap.exitX === 'number' && typeof ap.exitY === 'number') {
          const exitFx = foldedX(ap.exitX);
          ctx.save();
          ctx.globalAlpha = onCd ? 0.2 : 0.42;
          ctx.strokeStyle = pCyan;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([7, 7]);
          ctx.lineDashOffset = prefersReducedMotion ? 0 : -simTime * 42;
          ctx.beginPath();
          ctx.moveTo(apX, ap.y);
          ctx.quadraticCurveTo(
            (apX + exitFx) * 0.5,
            Math.min(ap.y, ap.exitY) - 42,
            exitFx,
            ap.exitY,
          );
          ctx.stroke();
          ctx.setLineDash([]);

          // Destination arrival ring
          ctx.globalAlpha = onCd ? 0.3 : 0.72;
          ctx.strokeStyle = pCyan;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(exitFx, ap.exitY, 12, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.arc(exitFx, ap.exitY, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.save();
        ctx.translate(apX, ap.y);
        ctx.globalAlpha = onCd ? 0.42 : 1;

        const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, apR * 1.9);
        aura.addColorStop(0, 'rgba(15, 23, 42, 0.88)');
        aura.addColorStop(0.55, 'rgba(225, 29, 72, 0.36)');
        aura.addColorStop(1, 'rgba(225, 29, 72, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, apR * 1.9, 0, Math.PI * 2);
        ctx.fill();

        // Dark Ink-Portal Core
        ctx.fillStyle = '#090D16';
        ctx.beginPath();
        ctx.arc(0, 0, apR * 0.66, 0, Math.PI * 2);
        ctx.fill();

        // Rotating square geometric frame
        const spin = prefersReducedMotion ? 0.25 : simTime * 1.65 * rotSign;
        ctx.save();
        ctx.rotate(spin);
        ctx.strokeStyle = pPrimary;
        ctx.lineWidth = 2.1;
        ctx.strokeRect(-apR * 0.86, -apR * 0.86, apR * 1.72, apR * 1.72);
        ctx.rotate(Math.PI * 0.25);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-apR * 0.72, -apR * 0.72, apR * 1.44, apR * 1.44);
        ctx.restore();

        // Crisp 90-degree directional arc + arrowhead inside core
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const aStart = -Math.PI * 0.65;
        const aEnd = aStart + rotSign * Math.PI * 1.15;
        ctx.arc(0, 0, apR * 0.42, Math.min(aStart, aEnd), Math.max(aStart, aEnd));
        ctx.stroke();

        const tipX = Math.cos(aEnd) * apR * 0.42;
        const tipY = Math.sin(aEnd) * apR * 0.42;
        const tangAngle = aEnd + rotSign * (Math.PI * 0.5);
        ctx.fillStyle = pCyan;
        ctx.beginPath();
        ctx.moveTo(
          tipX + Math.cos(tangAngle) * 4.5,
          tipY + Math.sin(tangAngle) * 4.5,
        );
        ctx.lineTo(
          tipX + Math.cos(tangAngle + 2.4) * 5,
          tipY + Math.sin(tangAngle + 2.4) * 5,
        );
        ctx.lineTo(
          tipX + Math.cos(tangAngle - 2.4) * 5,
          tipY + Math.sin(tangAngle - 2.4) * 5,
        );
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }

      // Draw Switches, Trigger Plates, Hold Plates & Seal Pylons (oriented along mount surface)
      for (const sw of chapter.switches) {
        if (isInsideFoldPocket(sw.x)) continue;
        const active =
          sw.kind === 'hold_plate'
            ? Boolean(holdPlateDepressed.get(sw.id))
            : Boolean(switchActivated.get(sw.id));
        const swQuad = mountToQuad(sw.mount, 0);
        const swRot = getGravityBasis(swQuad).angleRad;
        ctx.save();
        ctx.translate(foldedX(sw.x), sw.y);
        ctx.rotate(swRot);

        if (sw.kind === 'trigger_plate' || sw.kind === 'hold_plate') {
          const plateColor =
            sw.kind === 'hold_plate'
              ? active
                ? '#22D3EE'
                : '#38BDF8'
              : active
                ? '#10B981'
                : '#F59E0B';
          ctx.fillStyle = plateColor;
          ctx.beginPath();
          ctx.roundRect(-19, -(active ? 4 : 8), 38, active ? 4 : 8, 3);
          ctx.fill();
        } else if (sw.kind === 'seal_pylon') {
          const glowColor = active ? '#475569' : '#FDE047';
          if (!active) {
            const pGlow = ctx.createRadialGradient(0, -14, 2, 0, -14, 34);
            pGlow.addColorStop(0, 'rgba(253, 224, 71, 0.45)');
            pGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
            ctx.fillStyle = pGlow;
            ctx.beginPath();
            ctx.arc(0, -14, 34, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = active ? 'rgba(71, 85, 105, 0.35)' : '#1E293B';
          ctx.strokeStyle = glowColor;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(0, -28);
          ctx.lineTo(13, -14);
          ctx.lineTo(0, 0);
          ctx.lineTo(-13, -14);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          if (!active) {
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(0, -14, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Pedestal switch lever
          ctx.fillStyle = '#334155';
          ctx.fillRect(-10, -8, 20, 8);
          ctx.save();
          ctx.translate(0, -8);
          ctx.rotate(active ? 0.45 : -0.45);
          ctx.strokeStyle = active ? '#10B981' : '#F59E0B';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -18);
          ctx.stroke();
          ctx.fillStyle = active ? '#10B981' : '#F59E0B';
          ctx.beginPath();
          ctx.arc(0, -19, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      // Draw Hazards (Spikes, Horizontal/Vertical Cyclic Pulse Barriers with Echo Occlusion, Oscillating Saw-Orbs)
      const hazardTimeScale =
        timeDilationRemaining > 0 ? TIME_DILATION_SLOW_FACTOR : 1;
      for (const h of chapter.hazards) {
        if (isInsideFoldPocket(h.x, h.x + h.w)) continue;
        const hx = foldedX(h.x);
        if (h.kind === 'pulse_barrier') {
          const cycle = Math.max(0.5, h.cycleDuration ?? 2.5);
          const activeDur = Math.max(0.2, h.activeDuration ?? 1.0);
          const phase =
            (((movingTime * hazardTimeScale + (h.phaseOffset ?? 0)) % cycle) +
              cycle) %
            cycle;
          const isActive = phase < activeDur;
          const isWarning = !isActive && phase >= cycle - 0.55;
          const isHorizBeam = h.w > h.h;

          if (isHorizBeam) {
            const cy = h.y + h.h * 0.5;
            const echoBlocksBeam =
              Boolean(echoClone) &&
              Math.abs(echoClone!.y - cy) < DOT_RADIUS + h.h * 0.5 + 10 &&
              echoClone!.x + DOT_RADIUS > hx &&
              echoClone!.x - DOT_RADIUS < hx + h.w;
            const effectiveRightX = echoBlocksBeam
              ? Math.max(hx + 8, echoClone!.x - DOT_RADIUS - 10)
              : hx + h.w;
            const beamDrawW = Math.max(0, effectiveRightX - (hx + 6));

            ctx.fillStyle = isActive
              ? '#FB7185'
              : isWarning
                ? '#FBBF24'
                : '#475569';
            ctx.fillRect(hx, cy - 7, 6, 14);
            ctx.fillRect(hx + h.w - 6, cy - 7, 6, 14);

            if (isActive) {
              ctx.save();
              ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
              ctx.fillRect(hx + 6, h.y - 4, beamDrawW, h.h + 8);
              ctx.fillStyle = '#FB7185';
              ctx.fillRect(hx + 6, cy - 3, beamDrawW, 6);
              ctx.fillStyle = '#FFF1F2';
              ctx.fillRect(hx + 6, cy - 1.2, beamDrawW, 2.4);
              if (echoBlocksBeam) {
                ctx.fillStyle = '#67E8F9';
                ctx.beginPath();
                ctx.arc(effectiveRightX, cy, 6 + Math.sin(simTime * 22) * 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.setLineDash([4, 4]);
                ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(effectiveRightX, cy);
                ctx.lineTo(hx + h.w - 6, cy);
                ctx.stroke();
              }
              ctx.restore();
            } else {
              ctx.save();
              ctx.setLineDash([4, 5]);
              ctx.strokeStyle = isWarning
                ? `rgba(251, 191, 36, ${(0.55 + Math.sin(simTime * 28) * 0.35).toFixed(2)})`
                : 'rgba(148, 163, 184, 0.28)';
              ctx.lineWidth = isWarning ? 2.4 : 1.4;
              ctx.beginPath();
              ctx.moveTo(hx + 6, cy);
              ctx.lineTo(hx + h.w - 6, cy);
              ctx.stroke();
              ctx.restore();
            }
            continue;
          }

          const cx = hx + h.w * 0.5;
          const echoBlocksBeam =
            Boolean(echoClone) &&
            Math.abs(echoClone!.x - cx) < DOT_RADIUS + h.w * 0.5 + 10 &&
            echoClone!.y + DOT_RADIUS > h.y &&
            echoClone!.y - DOT_RADIUS < h.y + h.h;
          const effectiveBottomY = echoBlocksBeam
            ? Math.max(h.y + 8, echoClone!.y - DOT_RADIUS - 10)
            : h.y + h.h;
          const beamDrawH = Math.max(0, effectiveBottomY - (h.y + 6));

          // Emitter nodes (top & bottom)
          ctx.fillStyle = isActive
            ? '#FB7185'
            : isWarning
              ? '#FBBF24'
              : '#475569';
          ctx.fillRect(cx - 7, h.y, 14, 6);
          ctx.fillRect(cx - 7, h.y + h.h - 6, 14, 6);

          if (isActive) {
            ctx.save();
            ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
            ctx.fillRect(hx - 4, h.y + 6, h.w + 8, beamDrawH);
            ctx.fillStyle = '#FB7185';
            ctx.fillRect(cx - 3, h.y + 6, 6, beamDrawH);
            ctx.fillStyle = '#FFF1F2';
            ctx.fillRect(cx - 1.2, h.y + 6, 2.4, beamDrawH);
            if (echoBlocksBeam) {
              // Occlusion spark crown where Echo blocks beam
              ctx.fillStyle = '#67E8F9';
              ctx.beginPath();
              ctx.arc(cx, effectiveBottomY, 6 + Math.sin(simTime * 22) * 2, 0, Math.PI * 2);
              ctx.fill();
              ctx.setLineDash([4, 4]);
              ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.moveTo(cx, effectiveBottomY);
              ctx.lineTo(cx, h.y + h.h - 6);
              ctx.stroke();
            }
            ctx.restore();
          } else {
            ctx.save();
            ctx.setLineDash([4, 5]);
            ctx.strokeStyle = isWarning
              ? `rgba(251, 191, 36, ${(0.55 + Math.sin(simTime * 28) * 0.35).toFixed(2)})`
              : 'rgba(148, 163, 184, 0.28)';
            ctx.lineWidth = isWarning ? 2.4 : 1.4;
            ctx.beginPath();
            ctx.moveTo(cx, h.y + 6);
            ctx.lineTo(cx, h.y + h.h - 6);
            ctx.stroke();
            ctx.restore();
          }
          continue;
        }

        if (h.kind === 'saw_orb') {
          const sx0 = hx + h.w * 0.5;
          const sy0 = h.y + h.h * 0.5;
          const sx1 = sx0 + (h.moveX ?? 0);
          const sy1 = sy0 + (h.moveY ?? 0);
          const osc =
            Math.sin(
              movingTime * hazardTimeScale * (h.speed ?? 1.8) +
                (h.phaseOffset ?? 0),
            ) *
              0.5 +
            0.5;
          const cx = sx0 + (sx1 - sx0) * osc;
          const cy = sy0 + (sy1 - sy0) * osc;
          const orbR = h.radius ?? 13;

          // Rail Track Guide
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(251, 113, 133, 0.35)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(sx0, sy0);
          ctx.lineTo(sx1, sy1);
          ctx.stroke();
          ctx.restore();

          // Spinning 4-Blade Dimensional Saw-Orb
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(
            prefersReducedMotion ? 0 : movingTime * hazardTimeScale * 5.2,
          );
          ctx.fillStyle = chapter.theme.hazardColor;
          ctx.beginPath();
          const teeth = 8;
          for (let i = 0; i < teeth * 2; i++) {
            const a = (i / (teeth * 2)) * Math.PI * 2;
            const r = i % 2 === 0 ? orbR + 2 : orbR * 0.62;
            const tx = Math.cos(a) * r;
            const ty = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(tx, ty);
            else ctx.lineTo(tx, ty);
          }
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#FFF1F2';
          ctx.beginPath();
          ctx.arc(0, 0, orbR * 0.34, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          continue;
        }

        if (h.kind === 'ink_warp') {
          const floatY = prefersReducedMotion
            ? 0
            : Math.sin(simTime * 3.1 + (h.phaseOffset ?? 0)) * 5;
          const wx = hx + h.w * 0.5;
          const wy = h.y + h.h * 0.5 + floatY;
          const warpR = h.radius ?? 16;
          const readyAt = inkWarpCooldown.get(h.id) ?? 0;
          const onCooldown = simTime < readyAt;

          ctx.save();
          ctx.translate(wx, wy);
          ctx.globalAlpha = onCooldown ? 0.35 : 1;

          // Chaotic violet-ink radial aura
          const warpGlow = ctx.createRadialGradient(
            0,
            0,
            2,
            0,
            0,
            warpR * 1.85,
          );
          warpGlow.addColorStop(0, 'rgba(11, 15, 26, 0.95)');
          warpGlow.addColorStop(0.55, 'rgba(192, 132, 252, 0.42)');
          warpGlow.addColorStop(1, 'rgba(192, 132, 252, 0)');
          ctx.fillStyle = warpGlow;
          ctx.beginPath();
          ctx.arc(0, 0, warpR * 1.85, 0, Math.PI * 2);
          ctx.fill();

          // Dark ink singularity core
          ctx.fillStyle = '#090D16';
          ctx.beginPath();
          ctx.arc(0, 0, warpR * 0.52, 0, Math.PI * 2);
          ctx.fill();

          // Counter-rotating chaotic spiral arcs
          const spin = prefersReducedMotion ? 0 : simTime * 3.8;
          ctx.strokeStyle = '#E879F9';
          ctx.lineWidth = 2.1;
          for (let arm = 0; arm < 2; arm++) {
            const a0 = spin + arm * Math.PI;
            ctx.beginPath();
            ctx.arc(0, 0, warpR * 0.78, a0, a0 + Math.PI * 0.68);
            ctx.stroke();
          }

          ctx.strokeStyle = '#67E8F9';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, warpR + 2.5, -spin * 0.7, -spin * 0.7 + Math.PI * 1.65);
          ctx.stroke();

          ctx.restore();
          continue;
        }

        ctx.fillStyle = chapter.theme.hazardColor;
        const spikeDir = h.direction ?? 'up';
        ctx.beginPath();
        if (spikeDir === 'left' || spikeDir === 'right') {
          const count = Math.max(2, Math.floor(h.h / 12));
          const step = h.h / count;
          for (let i = 0; i < count; i++) {
            const sy = h.y + i * step;
            if (spikeDir === 'right') {
              ctx.moveTo(hx, sy);
              ctx.lineTo(hx + h.w, sy + step * 0.5);
              ctx.lineTo(hx, sy + step);
            } else {
              ctx.moveTo(hx + h.w, sy);
              ctx.lineTo(hx, sy + step * 0.5);
              ctx.lineTo(hx + h.w, sy + step);
            }
          }
        } else {
          const count = Math.max(2, Math.floor(h.w / 12));
          const step = h.w / count;
          const down = spikeDir === 'down';
          for (let i = 0; i < count; i++) {
            const sx = hx + i * step;
            if (down) {
              ctx.moveTo(sx, h.y);
              ctx.lineTo(sx + step * 0.5, h.y + h.h);
              ctx.lineTo(sx + step, h.y);
            } else {
              ctx.moveTo(sx, h.y + h.h);
              ctx.lineTo(sx + step * 0.5, h.y);
              ctx.lineTo(sx + step, h.y + h.h);
            }
          }
        }
        ctx.closePath();
        ctx.fill();
      }

      // Draw Boss Encounter Polytope & Projectiles
      if (chapter.bossEncounter) {
        const boss = chapter.bossEncounter;
        const sealsLeft = sealPylonSwitches.filter(
          (sw) => !switchActivated.get(sw.id),
        ).length;
        const bossHp = Math.max(0, Math.min(boss.maxHp, sealsLeft));
        if (bossHp > 0) {
          const hoverY = prefersReducedMotion ? 0 : Math.sin(simTime * 2.1) * 7;
          const bx = foldedX(boss.x);
          const by = boss.y + hoverY;
          const r = boss.radius;
          const hurt = simTime < bossHitFlashUntil;
          const coreColor = hurt
            ? '#FFFFFF'
            : boss.style === 'omega_polytope'
              ? '#FDE047'
              : boss.style === 'chromatic_weaver'
                ? '#34D399'
                : '#FB7185';
          const ringColor =
            boss.style === 'omega_polytope'
              ? '#22D3EE'
              : boss.style === 'chromatic_weaver'
                ? '#FBBF24'
                : '#F43F5E';

          ctx.save();
          ctx.translate(bx, by);
          const bHalo = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 2.1);
          bHalo.addColorStop(0, `${coreColor}66`);
          bHalo.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = bHalo;
          ctx.beginPath();
          ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = ringColor;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(
            0,
            0,
            Math.max(0.01, r * 1.45),
            Math.max(0.01, r * 0.48),
            simTime * 0.9,
            0,
            Math.PI * 2,
          );
          ctx.stroke();

          ctx.strokeStyle = coreColor;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.ellipse(
            0,
            0,
            Math.max(0.01, r * 1.35),
            Math.max(0.01, r * 0.44),
            -simTime * 1.25 + 0.6,
            0,
            Math.PI * 2,
          );
          ctx.stroke();

          const bProj = OCTA_VERTS.map((v) =>
            rotateAndProject(v, 0.5, simTime * 1.5, r * 0.72, 0, 0),
          );
          ctx.fillStyle = 'rgba(11, 15, 28, 0.85)';
          ctx.strokeStyle = coreColor;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (const [a, b] of OCTA_EDGES) {
            ctx.moveTo(bProj[a][0], bProj[a][1]);
            ctx.lineTo(bProj[b][0], bProj[b][1]);
          }
          ctx.stroke();
          ctx.fillStyle = coreColor;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        for (const pr of bossProjectiles) {
          ctx.save();
          ctx.fillStyle = pr.color;
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, pr.radius * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Draw Patrolling Ink-Blobs
      for (const blob of inkBlobs) {
        if (isInsideFoldPocket(blob.def.minX, blob.def.maxX)) continue;
        const shiftX = getFoldOffsetX(blob.def.minX);
        ctx.save();
        if (Math.abs(shiftX) > 0.01) ctx.translate(shiftX, 0);
        blob.render(
          ctx,
          simTime,
          chapter.theme,
          difficultyRef.current,
          timeDilationRemaining > 0,
        );
        ctx.restore();
      }

      // Draw Checkpoints (oriented cleanly along mount surface)
      for (const cp of chapter.checkpoints) {
        if (isInsideFoldPocket(cp.x)) continue;
        const active = activeCheckpointId === cp.id;
        const cpQuad = mountToQuad(cp.mount, 0);
        const cpRot = getGravityBasis(cpQuad).angleRad;
        ctx.save();
        ctx.translate(foldedX(cp.x), cp.y);
        ctx.rotate(cpRot);

        if (active) {
          const halo = ctx.createRadialGradient(0, -24, 4, 0, -24, 34);
          halo.addColorStop(0, 'rgba(16, 185, 129, 0.32)');
          halo.addColorStop(1, 'rgba(16, 185, 129, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, -24, 34, 0, Math.PI * 2);
          ctx.fill();
        }

        // Base plinth
        ctx.fillStyle = active ? '#10B981' : chapter.theme.inkSecondary;
        ctx.fillRect(-8, -4, 16, 4);

        ctx.strokeStyle = active ? '#10B981' : chapter.theme.inkSecondary;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -44);
        ctx.stroke();

        const wave = active ? Math.sin(simTime * 5) * 2.2 : 0;
        ctx.fillStyle = active ? '#10B981' : chapter.theme.inkSecondary;
        ctx.beginPath();
        ctx.moveTo(0, -44);
        ctx.lineTo(20, -36 + wave);
        ctx.lineTo(0, -28);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Draw Lore Beacons
      for (const lb of chapter.loreBeacons) {
        if (isInsideFoldPocket(lb.x)) continue;
        const lbX = foldedX(lb.x);
        const hover = Math.sin(simTime * 2.5) * 3;
        ctx.strokeStyle = chapter.theme.inkSecondary;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(lbX, lb.y);
        ctx.lineTo(lbX, lb.y - 34);
        ctx.stroke();

        ctx.fillStyle = chapter.theme.accent;
        ctx.beginPath();
        ctx.arc(lbX, lb.y - 42 + hover, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw NPCs
      for (const npc of chapter.npcs) {
        if (isInsideFoldPocket(npc.x)) continue;
        const npcX = foldedX(npc.x);
        const bob = Math.sin(simTime * 2.2 + npc.x) * 2.5;
        ctx.save();
        ctx.translate(npcX, npc.y - 16 + bob);

        if (npc.shape === 'line') {
          ctx.fillStyle = npc.color;
          ctx.beginPath();
          ctx.roundRect(-22, -6, 44, 12, 6);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(-5, -1, 2.2, 0, Math.PI * 2);
          ctx.arc(5, -1, 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (npc.shape === 'triangle') {
          ctx.fillStyle = npc.color;
          ctx.beginPath();
          ctx.moveTo(0, -18);
          ctx.lineTo(15, 12);
          ctx.lineTo(-15, 12);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.arc(-3.5, 1, 2.1, 0, Math.PI * 2);
          ctx.arc(3.5, 1, 2.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = npc.color;
          ctx.beginPath();
          ctx.arc(0, 8, 16, Math.PI, 0);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.arc(-4, 0, 2.1, 0, Math.PI * 2);
          ctx.arc(4, 0, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Draw Power-Ups (Velocity Surge, Aegis Ward, Lumen Magnet, Radiant Flare, Feather Drift, Shield, Time Dilation, Void Blink)
      for (const pu of chapter.powerUps) {
        if (isInsideFoldPocket(pu.x)) continue;
        const puX = foldedX(pu.x);
        const cd = powerUpCooldown.get(pu.id) || 0;
        if (simTime < cd) continue;
        const bob = Math.sin(simTime * 3.4 + pu.x * 0.02) * 4;
        const py = pu.y + bob;
        const def = getShopPowerUpById(pu.kind);
        const color = def?.color ?? '#34D399';
        const fillTint =
          pu.kind === 'speed'
            ? 'rgba(52, 211, 153, 0.22)'
            : pu.kind === 'invincible'
              ? 'rgba(96, 165, 250, 0.22)'
              : pu.kind === 'magnet'
                ? 'rgba(245, 158, 11, 0.22)'
                : pu.kind === 'beacon'
                  ? 'rgba(253, 224, 71, 0.24)'
                  : pu.kind === 'shield'
                    ? 'rgba(34, 211, 238, 0.24)'
                    : pu.kind === 'time_dilation'
                      ? 'rgba(129, 140, 248, 0.24)'
                      : pu.kind === 'void_blink'
                        ? 'rgba(232, 121, 249, 0.24)'
                        : 'rgba(167, 139, 250, 0.22)';

        ctx.save();
        ctx.translate(puX, py);
        ctx.fillStyle = fillTint;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner emblem
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        if (pu.kind === 'speed') {
          ctx.moveTo(-4, -5);
          ctx.lineTo(4, 0);
          ctx.lineTo(-4, 5);
        } else if (pu.kind === 'invincible') {
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 - Math.PI * 0.5;
            const rx = Math.cos(a) * 6.5;
            const ry = Math.sin(a) * 6.5;
            if (i === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
        } else if (pu.kind === 'magnet') {
          ctx.arc(0, 1, 5, Math.PI, 0, true);
          ctx.moveTo(-5, 1);
          ctx.lineTo(-5, -5);
          ctx.moveTo(5, 1);
          ctx.lineTo(5, -5);
        } else if (pu.kind === 'beacon') {
          ctx.moveTo(0, -7);
          ctx.lineTo(0, 7);
          ctx.moveTo(-7, 0);
          ctx.lineTo(7, 0);
          ctx.moveTo(-4, -4);
          ctx.lineTo(4, 4);
          ctx.moveTo(-4, 4);
          ctx.lineTo(4, -4);
        } else if (pu.kind === 'shield') {
          ctx.moveTo(0, -6.5);
          ctx.lineTo(6, -3.5);
          ctx.lineTo(6, 1.5);
          ctx.quadraticCurveTo(3.5, 5.5, 0, 7);
          ctx.quadraticCurveTo(-3.5, 5.5, -6, 1.5);
          ctx.lineTo(-6, -3.5);
          ctx.closePath();
        } else if (pu.kind === 'time_dilation') {
          ctx.moveTo(-5, -6);
          ctx.lineTo(5, -6);
          ctx.lineTo(1, 0);
          ctx.lineTo(5, 6);
          ctx.lineTo(-5, 6);
          ctx.lineTo(-1, 0);
          ctx.closePath();
        } else if (pu.kind === 'void_blink') {
          ctx.moveTo(-7, 0);
          ctx.lineTo(1, 0);
          ctx.moveTo(-3, -5);
          ctx.lineTo(2, 0);
          ctx.lineTo(-3, 5);
          ctx.moveTo(3, -6);
          ctx.lineTo(8, 0);
          ctx.lineTo(3, 6);
        } else {
          // Feather Drift quill curve
          ctx.moveTo(-5, 5);
          ctx.quadraticCurveTo(-2, -5, 6, -5);
          ctx.quadraticCurveTo(3, 3, -5, 5);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Draw Air-Jump Prism Crystals
      for (const jc of chapter.jumpCrystals) {
        if (isInsideFoldPocket(jc.x)) continue;
        const jcX = foldedX(jc.x);
        const st = crystalMap.get(jc.id)!;
        const ready = simTime >= st.cooldownUntil;
        const bob = Math.sin(simTime * 3.2 + jc.x * 0.01) * 4;
        ctx.save();
        ctx.translate(jcX, jc.y + bob);
        ctx.rotate(simTime * 1.4);
        ctx.fillStyle = ready
          ? 'rgba(56, 189, 248, 0.28)'
          : 'rgba(148, 163, 184, 0.12)';
        ctx.strokeStyle = ready ? '#38BDF8' : 'rgba(148, 163, 184, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(10, 0);
        ctx.lineTo(0, 13);
        ctx.lineTo(-10, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Draw Collectibles (Coins, Prisms, Lumens)
      for (const col of chapter.collectibles) {
        if (activeReplay ? replayCollectedSet.has(col.id) : collectedRef.current[col.id]) {
          continue;
        }
        if (isInsideFoldPocket(col.x)) continue;
        const pulled = collectibleOffsets.get(col.id);
        const colX = foldedX(col.x) + (pulled?.dx ?? 0);
        const colBaseY = col.y + (pulled?.dy ?? 0);
        const bob = Math.sin(simTime * 2.8 + colX * 0.02) * 4;
        const cy = colBaseY + bob;

        if (col.kind === 'coin') {
          ctx.save();
          ctx.translate(colX, cy);
          ctx.fillStyle = '#F59E0B';
          ctx.strokeStyle = '#FEF3C7';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#78350F';
          ctx.fillRect(-2.5, -2.5, 5, 5);
          ctx.restore();
        } else if (col.kind === 'prism') {
          ctx.save();
          ctx.translate(colX, cy);
          ctx.fillStyle = '#38BDF8';
          ctx.strokeStyle = '#E0F2FE';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(8, 0);
          ctx.lineTo(0, 10);
          ctx.lineTo(-8, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else {
          // Lumen (3D octahedron)
          const halo = ctx.createRadialGradient(colX, cy, 2, colX, cy, 24);
          halo.addColorStop(0, 'rgba(251, 191, 36, 0.55)');
          halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(colX, cy, 24, 0, Math.PI * 2);
          ctx.fill();

          const proj = OCTA_VERTS.map((v) =>
            rotateAndProject(v, 0.45, simTime * 2.1 + colX, 9.5, colX, cy),
          );
          ctx.strokeStyle = '#FBBF24';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (const [a, b] of OCTA_EDGES) {
            ctx.moveTo(proj[a][0], proj[a][1]);
            ctx.lineTo(proj[b][0], proj[b][1]);
          }
          ctx.stroke();

          ctx.fillStyle = '#FEF3C7';
          ctx.beginPath();
          ctx.arc(colX, cy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw Portal
      const portalRenderX = foldedX(chapter.portal.x);
      const lockedSealsTotal = chapter.portalLockedBySeals
        ? sealPylonSwitches.length
        : 0;
      const lockedSealsRemaining = chapter.portalLockedBySeals
        ? sealPylonSwitches.filter((sw) => !switchActivated.get(sw.id)).length
        : 0;
      renderStagePortal({
        ctx,
        portalX: portalRenderX,
        portalY: chapter.portal.y,
        dotX: player.x,
        dotY: player.y,
        simTime,
        act: chapter.act,
        isGreatAperture: Boolean(chapter.portal.isGreatAperture),
        theme: chapter.theme,
        proximity: portalProximity,
        captureProgress: portalCaptureRatio,
        prefersReducedMotion,
        lockedSealsRemaining,
        lockedSealsTotal,
      });

      // Draw Active Temporal Echo Clone & Trailing Ghost Ribbon
      if (echoClone) {
        const echoRemain = Math.max(
          0,
          Math.min(1, (echoClone.expiresAt - simTime) / 3.5),
        );
        ctx.save();
        if (echoClone.trailSnapshot.length > 1) {
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.32)';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          echoClone.trailSnapshot.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.stroke();
        }
        ctx.translate(echoClone.x, echoClone.y);
        ctx.rotate(getGravityBasis(echoClone.gravityQuad).angleRad);
        ctx.strokeStyle = `rgba(34, 211, 238, ${(0.35 + echoRemain * 0.55).toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, DOT_RADIUS + 8, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * echoRemain);
        ctx.stroke();
        ctx.fillStyle = `rgba(34, 211, 238, ${(0.32 + echoRemain * 0.45).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(0, 0, DOT_RADIUS * 0.96, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ECFEFF';
        ctx.beginPath();
        ctx.arc(-3.2, -1, 1.8, 0, Math.PI * 2);
        ctx.arc(3.2, -1, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Context-Aware Shimmering Path Hint (unlocked after 3 deaths in this 2D level)
      if (hintActiveRef.current && player.deadTimer <= 0 && !player.completed) {
        const hintSteps = computeContextualHintPlan({
          chapter,
          dotX: player.x,
          dotY: player.y,
          dotRadius: DOT_RADIUS,
          isPlaneB,
          platPos,
          switchActivated,
          crumbleMap,
          unstableInkMap,
          inkBlobs,
          simTime,
        });
        renderContextualHint(
          ctx,
          hintSteps,
          simTime,
          chapter.theme,
          prefersReducedMotion,
        );
      }

      // Faint Fading Movement Ink Smear (2D flat-plane motion trail behind Dot)
      if (moveSmear.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 1; i < moveSmear.length; i++) {
          const prev = moveSmear[i - 1];
          const curr = moveSmear[i];
          if (prev.strokeId !== curr.strokeId) continue;
          if (Math.hypot(curr.x - prev.x, curr.y - prev.y) > 72) continue;

          const prevFade = Math.max(0, 1 - prev.life / prev.maxLife);
          const currFade = Math.max(0, 1 - curr.life / curr.maxLife);
          const fade = Math.pow(Math.min(prevFade, currFade), 1.45);
          if (fade <= 0.015) continue;

          const next =
            i + 1 < moveSmear.length &&
            moveSmear[i + 1].strokeId === curr.strokeId
              ? moveSmear[i + 1]
              : null;
          const startX =
            i > 1 && moveSmear[i - 2].strokeId === prev.strokeId
              ? (moveSmear[i - 2].x + prev.x) * 0.5
              : prev.x;
          const startY =
            i > 1 && moveSmear[i - 2].strokeId === prev.strokeId
              ? (moveSmear[i - 2].y + prev.y) * 0.5
              : prev.y;
          const endX = next ? (curr.x + next.x) * 0.5 : curr.x;
          const endY = next ? (curr.y + next.y) * 0.5 : curr.y;

          const baseW = (prev.radius * prevFade + curr.radius * currFade) * 0.65;

          // Subtle wet ink bleed halo along the stroke
          ctx.globalAlpha = fade * (chapter.theme.isLightBg ? 0.09 : 0.14);
          ctx.strokeStyle = curr.bleedColor;
          ctx.lineWidth = Math.max(1.5, baseW * 1.55);
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(prev.x, prev.y, endX, endY);
          ctx.stroke();

          // Faint tapered flat-ink core smear
          ctx.globalAlpha = fade * (chapter.theme.isLightBg ? 0.19 : 0.24);
          ctx.strokeStyle = curr.inkColor;
          ctx.lineWidth = Math.max(1, baseW * 0.92);
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(prev.x, prev.y, endX, endY);
          ctx.stroke();
        }

        // Soft trailing ink droplets along grounded brush smears
        for (let i = 0; i < moveSmear.length; i += 4) {
          const sm = moveSmear[i];
          const t = sm.life / sm.maxLife;
          const fade = Math.max(0, 1 - t);
          if (fade <= 0.06) continue;
          ctx.globalAlpha = fade * fade * (chapter.theme.isLightBg ? 0.16 : 0.2);
          ctx.fillStyle = sm.inkColor;
          ctx.beginPath();
          ctx.ellipse(
            sm.x,
            sm.y + (sm.grounded ? 3 : 0),
            Math.max(0.25, sm.radius * (0.42 + t * 0.28)),
            Math.max(0.25, sm.radius * (sm.grounded ? 0.18 : 0.28) * fade),
            0,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }

        ctx.restore();
      }

      // Physics-Driven Calligraphic Ink Trail & Dissipating Silhouettes
      if (inkTrail.length > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Pass 1: Fluid quadratic-Bezier ink strokes following aerodynamic curl & drift
        for (let i = 1; i < inkTrail.length; i++) {
          const prev = inkTrail[i - 1];
          const curr = inkTrail[i];
          if (prev.strokeId !== curr.strokeId) continue;
          if (Math.hypot(curr.x - prev.x, curr.y - prev.y) > 125) continue;

          const prevT = prev.life / prev.maxLife;
          const currT = curr.life / curr.maxLife;
          const prevFade = Math.max(0, 1 - prevT);
          const currFade = Math.max(0, 1 - currT);
          const segAlpha = Math.pow(Math.min(prevFade, currFade), 1.15);
          if (segAlpha <= 0.02) continue;

          const avgWidth =
            ((prev.baseRadius * (1 + prevT * 0.32) * prevFade +
              curr.baseRadius * (1 + currT * 0.32) * currFade) *
              0.84);

          const next =
            i + 1 < inkTrail.length && inkTrail[i + 1].strokeId === curr.strokeId
              ? inkTrail[i + 1]
              : null;
          const endX = next ? (curr.x + next.x) * 0.5 : curr.x;
          const endY = next ? (curr.y + next.y) * 0.5 : curr.y;
          const startX =
            i > 1 && inkTrail[i - 2].strokeId === prev.strokeId
              ? (inkTrail[i - 2].x + prev.x) * 0.5
              : prev.x;
          const startY =
            i > 1 && inkTrail[i - 2].strokeId === prev.strokeId
              ? (inkTrail[i - 2].y + prev.y) * 0.5
              : prev.y;

          // Soft diffusing outer ink bleed / atmospheric rim aura
          ctx.globalAlpha = segAlpha * (themeNow.isLightBg ? 0.17 : 0.3);
          ctx.strokeStyle = themeNow.isLightBg ? curr.inkColor : curr.rimColor;
          ctx.lineWidth = Math.max(1.6, avgWidth * (1.42 + currT * 0.55));
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(prev.x, prev.y, endX, endY);
          ctx.stroke();

          // Core liquid-ink ribbon (thins slightly as diffusion disperses pigment)
          ctx.globalAlpha = segAlpha * (themeNow.isLightBg ? 0.44 : 0.64);
          ctx.strokeStyle = curr.inkColor;
          ctx.lineWidth = Math.max(1, avgWidth * (1.02 - currT * 0.28));
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(prev.x, prev.y, endX, endY);
          ctx.stroke();
        }

        // Pass 2: Aerodynamically deformed silhouettes & swirling dissipation tendrils
        for (const node of inkTrail) {
          if (!node.isEcho) continue;
          const t = node.life / node.maxLife;
          const fade = (1 - t) * (1 - t * 0.35);
          if (fade <= 0.02) continue;

          ctx.save();
          ctx.translate(node.x, node.y);
          const flowSpeed = Math.hypot(node.vx, node.vy);
          const flowAngle =
            flowSpeed > 18 ? Math.atan2(node.vy, node.vx) * 0.35 + node.angle * 0.65 : node.angle;
          ctx.rotate(flowAngle);
          ctx.scale(node.squashX, node.squashY);

          const rx = node.radius * (1 - t * 0.24);
          const ry = node.radius * (1 - t * 0.24);

          // Expanding soft diffusion halo
          ctx.globalAlpha = fade * (themeNow.isLightBg ? 0.16 : 0.25);
          ctx.fillStyle = themeNow.isLightBg ? node.inkColor : node.rimColor;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx * (1.16 + t * 0.34), ry * (1.16 + t * 0.34), 0, 0, Math.PI * 2);
          ctx.fill();

          // Core ink silhouette
          ctx.globalAlpha = fade * (themeNow.isLightBg ? 0.54 : 0.7);
          ctx.fillStyle = node.inkColor;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();

          if (!themeNow.isLightBg) {
            ctx.globalAlpha = fade * 0.62;
            ctx.strokeStyle = node.rimColor;
            ctx.lineWidth = 1.15;
            ctx.stroke();
          }

          // Orbiting micro-wisps separating from silhouette edges under turbulence
          if (t > 0.14) {
            const wispSpread = t * (rx * 0.95 + 6);
            const wispAlpha = fade * Math.min(1, (t - 0.14) * 2.4);
            for (let k = 0; k < 3; k++) {
              const orbitAng =
                node.wobbleSeed +
                k * 2.094 +
                t * 3.4 * node.curlSign;
              const wx = Math.cos(orbitAng) * wispSpread;
              const wy = Math.sin(orbitAng) * wispSpread;
              const wr = Math.max(0.9, rx * (0.28 - t * 0.14));

              ctx.globalAlpha = wispAlpha * (themeNow.isLightBg ? 0.42 : 0.58);
              ctx.fillStyle = k === 0 && !themeNow.isLightBg ? node.rimColor : node.inkColor;
              ctx.beginPath();
              ctx.arc(wx, wy, wr, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          ctx.restore();
        }

        ctx.restore();
        ctx.globalAlpha = 1;
      }

      for (const pt of particles) {
        const alpha = 1 - pt.life / pt.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * alpha, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Ambient Ink Sparks & Light Glimmers around Dot
      for (const sp of dotSparks) {
        const t = sp.life / sp.maxLife;
        const fade = Math.sin(t * Math.PI);
        if (fade <= 0.01) continue;

        ctx.save();
        ctx.translate(sp.x, sp.y);
        if (sp.kind === 'ink') {
          const ang = Math.atan2(sp.vy, sp.vx);
          ctx.rotate(ang);
          const rx = sp.size * (1.25 - t * 0.35);
          const ry = sp.size * (0.72 - t * 0.2);
          ctx.globalAlpha = fade * 0.85;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, Math.max(0.8, rx), Math.max(0.6, ry), 0, 0, Math.PI * 2);
          ctx.fill();

          if (!chapter.theme.isLightBg) {
            ctx.globalAlpha = fade * 0.55;
            ctx.strokeStyle = sp.glowColor;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        } else {
          const glowR = sp.size * (2.2 + fade * 0.8);
          ctx.globalAlpha = fade * 0.38;
          ctx.fillStyle = sp.glowColor;
          ctx.beginPath();
          ctx.arc(0, 0, glowR, 0, Math.PI * 2);
          ctx.fill();

          ctx.rotate(sp.rot);
          const rOuter = sp.size * (0.55 + fade * 0.65);
          const rInner = rOuter * 0.3;
          ctx.globalAlpha = fade * 0.92;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2;
            const r = k % 2 === 0 ? rOuter : rInner;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // Floating Score / Switch Popups
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      for (const ft of floatingTexts) {
        const alpha = 1 - ft.life / ft.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.globalAlpha = 1;

      // Surface Splash Ripples
      for (const rp of splashRipples) {
        const t = rp.life / rp.maxLife;
        const rad = 5 + rp.maxRadius * t;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - t) * 0.78;
        ctx.strokeStyle = rp.color;
        ctx.lineWidth = 1.8 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rad, rad * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Exquisite Background Landing Shockwaves & Floral/Astral/Aurora/Prism Shards
      renderBgLandingEffects(ctx, bgLandingState);

      // Void Blink Warp Rift Streaks
      for (const arc of voidBlinkArcs) {
        const fade = Math.max(0, 1 - arc.life / arc.maxLife);
        ctx.save();
        ctx.globalAlpha = fade * 0.9;
        ctx.strokeStyle = '#E879F9';
        ctx.lineWidth = 6 * fade;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(arc.x1, arc.y1);
        ctx.lineTo(arc.x2, arc.y2);
        ctx.stroke();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2 * fade;
        ctx.beginPath();
        ctx.moveTo(arc.x1, arc.y1);
        ctx.lineTo(arc.x2, arc.y2);
        ctx.stroke();
        ctx.restore();
      }

      // Sovereign Aura Glowing Floating Particle Trail (behind Dot)
      if (sovereignTrailParticles.length > 0) {
        ctx.save();
        for (const sp of sovereignTrailParticles) {
          const t = sp.life / sp.maxLife;
          const fadeIn = Math.min(1, t * 5.5);
          const fadeOut = Math.pow(Math.max(0, 1 - t), 1.35);
          const alpha = fadeIn * fadeOut;
          if (alpha <= 0.02) continue;

          const pulse = 0.85 + 0.25 * Math.sin(simTime * 5.2 + sp.phase);
          const r = sp.size * (0.72 + (1 - t) * 0.45) * pulse;

          // Soft luminous outer aura glow
          ctx.globalAlpha = alpha * 0.38;
          ctx.fillStyle = sp.glowColor;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, r * 2.8, 0, Math.PI * 2);
          ctx.fill();

          if (sp.shape === 'diamond') {
            ctx.save();
            ctx.translate(sp.x, sp.y);
            ctx.rotate(simTime * 1.4 + sp.phase);
            ctx.globalAlpha = alpha * 0.94;
            ctx.fillStyle = sp.color;
            const d = r * 1.35;
            ctx.beginPath();
            ctx.moveTo(0, -d);
            ctx.lineTo(d * 0.55, 0);
            ctx.lineTo(0, d);
            ctx.lineTo(-d * 0.55, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          } else {
            ctx.globalAlpha = alpha * 0.92;
            ctx.fillStyle = sp.color;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      // Draw Translucent Ghost Dot (Speedrun / Global Record Racing)
      const activeGhost = ghostReplayRef.current;
      if (
        !activeReplay &&
        showGhostRef.current &&
        activeGhost &&
        player.deadTimer <= 0
      ) {
        const gf = sampleReplayFrame(activeGhost.frames, replayElapsedMs);
        if (gf) {
          const ghostX = foldedX(unfoldX(gf.x, 0));
          ctx.save();
          ctx.translate(ghostX, gf.y);
          ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(0, 0, DOT_RADIUS + 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.scale(gf.squashX, gf.squashY);
          ctx.fillStyle = 'rgba(103, 232, 249, 0.34)';
          ctx.beginPath();
          ctx.arc(0, 0, DOT_RADIUS, 0, Math.PI * 2);
          ctx.fill();

          const gLook = gf.facing * 2.5;
          ctx.fillStyle = 'rgba(236, 254, 255, 0.72)';
          ctx.beginPath();
          ctx.arc(gLook - 3, -1, 1.6, 0, Math.PI * 2);
          ctx.arc(gLook + 3, -1, 1.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.font = '600 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(165, 243, 252, 0.78)';
          ctx.fillText('GHOST', ghostX, gf.y - DOT_RADIUS - 9);
          ctx.restore();
        }
      }

      // Draw Dot
      if (player.deadTimer <= 0 && portalCaptureRatio < 0.94) {
        const sovereignActive = isAscendedSovereignSkin(
          equippedDotSkinRef.current?.id,
        );
        const auraPal = sovereignActive
          ? getSovereignAuraPalette(equippedDotSkinRef.current?.id)
          : null;

        ctx.save();
        ctx.translate(player.x, player.y);
        if (portalCaptureRatio > 0) {
          ctx.globalAlpha = Math.max(0, 1 - portalCaptureRatio * 0.9);
        }

        // Sovereign Twin 4D Hyper-Ring Crown Halo (all Acts for Sovereign skins, or Act IV+ climax)
        if (sovereignActive || chapter.act >= 4) {
          const ringAColor =
            sovereignActive && auraPal
              ? (dotSkin?.trailRimColor ?? auraPal.particleColors[1])
              : chapter.act === 5
                ? 'rgba(251, 113, 133, 0.88)'
                : chapter.act === 6
                  ? 'rgba(52, 211, 153, 0.90)'
                  : 'rgba(103, 232, 249, 0.86)';
          const ringBColor =
            sovereignActive && auraPal
              ? auraPal.particleColors[0]
              : 'rgba(253, 224, 71, 0.92)';
          const sparkColor =
            sovereignActive && auraPal
              ? auraPal.particleColors[0]
              : '#FDE047';

          const spin = prefersReducedMotion ? 0.35 : simTime * 1.15;
          renderSovereignRings2D(ctx, {
            x: 0,
            y: 0,
            spin,
            outerRadiusX: DOT_RADIUS + 8.5,
            outerRadiusY: DOT_RADIUS * 0.34,
            innerRadiusX: DOT_RADIUS + 6.5,
            innerRadiusY: DOT_RADIUS * 0.3,
            sparkOrbitRadius: DOT_RADIUS + 9.2,
            ringAColor,
            ringBColor,
            sparkColor,
            outerWidth: 2.55,
            innerWidth: 2.15,
            sparkSize: 2.75,
            alpha: sovereignActive ? 0.96 : 0.85,
          });
        }

        // Active Aegis Ward Shield Ring
        if (invincibleRemaining > 0) {
          ctx.save();
          ctx.rotate(simTime * 2.4);
          ctx.strokeStyle = '#60A5FA';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const rx = Math.cos(a) * (DOT_RADIUS + 8);
            const ry = Math.sin(a) * (DOT_RADIUS + 8);
            if (i === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }

        // Active Lumen Magnet Wave Ring
        if (magnetRemaining > 0) {
          const pulse = (simTime * 1.4) % 1;
          ctx.save();
          ctx.strokeStyle = `rgba(245, 158, 11, ${(0.55 * (1 - pulse)).toFixed(3)})`;
          ctx.lineWidth = 1.8;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.arc(0, 0, DOT_RADIUS + 10 + pulse * 18, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Active Shield Ink-Enemy Barrier Ring
        if (shieldRemaining > 0) {
          const pulse = 0.75 + Math.sin(simTime * 5) * 0.25;
          ctx.save();
          ctx.strokeStyle = `rgba(34, 211, 238, ${(0.85 * pulse).toFixed(3)})`;
          ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, DOT_RADIUS + 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.rotate(simTime * 2.1);
          ctx.strokeStyle = 'rgba(165, 243, 252, 0.9)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, DOT_RADIUS + 10.5, 0, Math.PI * 0.55);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, DOT_RADIUS + 10.5, Math.PI, Math.PI * 1.55);
          ctx.stroke();
          ctx.restore();
        }

        // Active Time Dilation Chronos Ring
        if (timeDilationRemaining > 0) {
          ctx.save();
          ctx.rotate(simTime * 0.9);
          ctx.strokeStyle = 'rgba(129, 140, 248, 0.78)';
          ctx.lineWidth = 1.9;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, DOT_RADIUS + 11.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Active Feather Drift Crescent Ring
        if (featherRemaining > 0) {
          ctx.save();
          ctx.rotate(-simTime * 1.6);
          ctx.strokeStyle = 'rgba(167, 139, 250, 0.72)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, DOT_RADIUS + 6, 0.25, Math.PI * 0.75);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, DOT_RADIUS + 6, Math.PI + 0.25, Math.PI * 1.75);
          ctx.stroke();
          ctx.restore();
        }

        const hasPowerUpGlow =
          speedRemaining > 0 ||
          shieldRemaining > 0 ||
          timeDilationRemaining > 0 ||
          beaconRemaining > 0;
        if (!sovereignActive || hasPowerUpGlow) {
          const haloRadius = sovereignActive ? DOT_RADIUS * 2.0 : DOT_RADIUS * 2.5;
          const dotHalo = ctx.createRadialGradient(0, 0, 4, 0, 0, haloRadius);
          dotHalo.addColorStop(
            0,
            speedRemaining > 0
              ? 'rgba(52, 211, 153, 0.45)'
              : shieldRemaining > 0
                ? 'rgba(34, 211, 238, 0.48)'
                : timeDilationRemaining > 0
                  ? 'rgba(129, 140, 248, 0.46)'
                  : beaconRemaining > 0
                    ? 'rgba(253, 224, 71, 0.55)'
                    : themeNow.dotGlow,
          );
          dotHalo.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = dotHalo;
          ctx.beginPath();
          ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        const drawBasis = getGravityBasis(gravityQuad);
        ctx.rotate(drawBasis.angleRad);
        ctx.scale(player.squashX, player.squashY);
        const isDarkSovereignCore = isDarkCoreSovereignSkin(
          equippedDotSkinRef.current?.id,
        );
        if (sovereignActive && auraPal) {
          const bodyGrad = ctx.createRadialGradient(
            -DOT_RADIUS * 0.3,
            -DOT_RADIUS * 0.32,
            DOT_RADIUS * 0.12,
            0,
            0,
            DOT_RADIUS,
          );
          if (isDarkSovereignCore) {
            bodyGrad.addColorStop(0, dotSkin?.darkCoreHighlight ?? '#5B54D6');
            bodyGrad.addColorStop(0.55, themeNow.dotColor);
            bodyGrad.addColorStop(1, dotSkin?.darkCoreEdge ?? '#1E1B4B');
          } else if (dotSkin?.holidayMotif === 'solstice_crown') {
            bodyGrad.addColorStop(0, '#FFFFFF');
            bodyGrad.addColorStop(0.5, '#FEF3C7');
            bodyGrad.addColorStop(1, '#E11D48');
          } else {
            bodyGrad.addColorStop(0, '#FFFFFF');
            bodyGrad.addColorStop(0.52, themeNow.dotColor);
            bodyGrad.addColorStop(1, auraPal.particleColors[1] ?? themeNow.dotColor);
          }
          ctx.fillStyle = bodyGrad;
          ctx.beginPath();
          ctx.arc(0, 0, DOT_RADIUS, 0, Math.PI * 2);
          ctx.fill();

          // Crisp contrasting outer Sovereign rim so Dot's silhouette stays razor-sharp
          const isFestiveCrown = dotSkin?.holidayMotif === 'solstice_crown';
          ctx.strokeStyle = isDarkSovereignCore
            ? (dotSkin?.trailRimColor ?? '#FDE047')
            : isFestiveCrown
              ? '#FDE047'
              : (dotSkin?.trailInkColor ?? '#1E1B4B');
          ctx.lineWidth = isDarkSovereignCore || isFestiveCrown ? 1.75 : 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, DOT_RADIUS - 0.5, 0, Math.PI * 2);
          ctx.stroke();

          if (isDarkSovereignCore) {
            ctx.strokeStyle = `rgba(${dotSkin?.auraRgb ?? '244, 63, 94'}, 0.6)`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.arc(0, 0, DOT_RADIUS - 2.0, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = themeNow.dotColor;
          ctx.beginPath();
          ctx.arc(0, 0, DOT_RADIUS, 0, Math.PI * 2);
          ctx.fill();
        }

        const cosA = Math.cos(drawBasis.angleRad);
        const sinA = Math.sin(drawBasis.angleRad);
        const localVx = player.vx * cosA + player.vy * sinA;
        const localVy = -player.vx * sinA + player.vy * cosA;
        const localFacing = gravityQuad === 2 ? -player.facing : player.facing;
        const lookX =
          localFacing * 2.8 + Math.max(-2, Math.min(2, localVx * 0.008));
        const lookY = Math.max(-2.5, Math.min(2.5, localVy * 0.005));
        const eyeH = player.blinkTimer < 0 ? 0.6 : 2.6;
        const eyeYOffset = lookY - 1;
        ctx.fillStyle = themeNow.dotEyeColor;
        ctx.beginPath();
        ctx.ellipse(lookX - 3.2, eyeYOffset, 2.0, eyeH, 0, 0, Math.PI * 2);
        ctx.ellipse(lookX + 3.2, eyeYOffset, 2.0, eyeH, 0, 0, Math.PI * 2);
        ctx.fill();

        if (sovereignActive && eyeH > 1.2) {
          ctx.fillStyle = isDarkSovereignCore
            ? 'rgba(255, 255, 255, 0.92)'
            : 'rgba(255, 255, 255, 0.85)';
          ctx.beginPath();
          ctx.arc(lookX - 3.7, eyeYOffset - 1.0, 0.68, 0, Math.PI * 2);
          ctx.arc(lookX + 2.7, eyeYOffset - 1.0, 0.68, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        // Subtle Airborne Double-Jump Readiness Arc beneath Dot along gravity plane
        if (
          chapter.abilities.doubleJump &&
          !player.grounded &&
          player.airJumpsRemaining > 0
        ) {
          ctx.save();
          ctx.translate(player.x, player.y);
          ctx.rotate(drawBasis.angleRad);
          ctx.strokeStyle =
            dotSkin?.trailRimColor ??
            (themeNow.isLightBg
              ? 'rgba(217, 119, 6, 0.55)'
              : 'rgba(251, 191, 36, 0.55)');
          ctx.lineWidth = 1.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, DOT_RADIUS + 4.5, Math.PI * 0.18, Math.PI * 0.82);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Draw Whiteout Erasure Chase Wall
      if (chapter.whiteoutChase?.enabled) {
        ctx.save();
        if (chapter.whiteoutChase.axis === 'x') {
          const edgeX = whiteoutPos;
          const wallGrad = ctx.createLinearGradient(edgeX - 180, 0, edgeX, 0);
          wallGrad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
          wallGrad.addColorStop(0.8, 'rgba(248, 250, 252, 0.94)');
          wallGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
          ctx.fillRect(-400, -300, Math.max(0, edgeX + 220), chapter.worldHeight + 600);
          ctx.fillStyle = wallGrad;
          ctx.fillRect(edgeX - 180, -300, 180, chapter.worldHeight + 600);
          ctx.strokeStyle = '#FB7185';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let wy = -200; wy <= chapter.worldHeight + 200; wy += 24) {
            const jx = edgeX + Math.sin(simTime * 14 + wy * 0.08) * 6;
            if (wy === -200) ctx.moveTo(jx, wy);
            else ctx.lineTo(jx, wy);
          }
          ctx.stroke();
        } else {
          const edgeY = whiteoutPos;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
          ctx.fillRect(-300, edgeY, chapter.worldWidth + 600, chapter.worldHeight + 500);
          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let wx = -100; wx <= chapter.worldWidth + 100; wx += 28) {
            const jy = edgeY + Math.sin(simTime * 14 + wx * 0.07) * 6;
            if (wx === -100) ctx.moveTo(wx, jy);
            else ctx.lineTo(wx, jy);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // End world camera transform
      ctx.restore();

      // === DYNAMIC RADIAL LIGHTING / FOG OF WAR (Dims with progression; pushed back by Lumens) ===
      if (fogCtx && fogCanvas.width > 0 && fogCanvas.height > 0) {
        const levelLumensCollected = levelLumens.reduce(
          (acc, l) =>
            (activeReplay ? replayCollectedSet.has(l.id) : collectedRef.current[l.id])
              ? acc + 1
              : acc,
          0,
        );
        const totalLumens = totalLumensRef.current;
        const chapterDepthBias = Math.min(0.16, chapter.index * 0.004);
        const dimFactor = Math.min(1, smoothedFogTravel * 0.88 + chapterDepthBias);

        // Fog darkens as the player progresses, while collected Lumens push back darkness
        const levelPushback = Math.min(0.68, levelLumensCollected * 0.16);
        const careerBonus = Math.min(0.14, totalLumens * 0.0022);
        const flareEased = lumenFlare * lumenFlare;

        const beaconBoost = beaconRemaining > 0 ? Math.min(1, beaconRemaining / 1.5) : 0;
        const baseFogAlpha = 0.14 + dimFactor * 0.72;
        const fogAlpha = Math.max(
          0.04,
          Math.min(
            0.86,
            baseFogAlpha -
              levelPushback * 0.58 -
              careerBonus -
              flareEased * 0.42 -
              beaconBoost * 0.24,
          ),
        );

        const baseRadius = 295 - dimFactor * 115;
        const flicker = prefersReducedMotion ? 0 : Math.sin(simTime * 2.2) * 5;
        const dotLightRadius =
          baseRadius +
          levelLumensCollected * 68 +
          Math.min(72, totalLumens * 1.4) +
          flareEased * 240 +
          beaconBoost * 235 +
          flicker;

        const fw = fogCanvas.width;
        const fh = fogCanvas.height;
        const sx = fw / Math.max(1, viewW);
        const sy = fh / Math.max(1, viewH);

        fogCtx.save();
        fogCtx.globalCompositeOperation = 'source-over';
        fogCtx.clearRect(0, 0, fw, fh);

        const fogRgb = bgSkin
          ? bgSkin.fogColorRgb
          : themeNow.isLightBg
            ? '14, 18, 28'
            : '4, 7, 15';
        const effectiveFogAlpha = themeNow.isLightBg ? fogAlpha * 0.9 : fogAlpha;
        fogCtx.fillStyle = `rgba(${fogRgb}, ${effectiveFogAlpha.toFixed(3)})`;
        fogCtx.fillRect(0, 0, fw, fh);

        fogCtx.globalCompositeOperation = 'destination-out';

        const punchLightPool = (
          worldX: number,
          worldY: number,
          radiusCss: number,
          coreStrength: number,
        ) => {
          const px = (worldX - camX + shakeX) * sx;
          const py = (worldY - camY + shakeY) * sy;
          const pr = radiusCss * sx;
          if (px + pr < 0 || px - pr > fw || py + pr < 0 || py - pr > fh) {
            return;
          }
          const grad = fogCtx.createRadialGradient(px, py, pr * 0.16, px, py, pr);
          grad.addColorStop(0, `rgba(0, 0, 0, ${coreStrength})`);
          grad.addColorStop(0.55, `rgba(0, 0, 0, ${(coreStrength * 0.58).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          fogCtx.fillStyle = grad;
          fogCtx.beginPath();
          fogCtx.arc(px, py, pr, 0, Math.PI * 2);
          fogCtx.fill();
        };

        // 1. Dot's primary lantern light
        if (player.deadTimer <= 0) {
          punchLightPool(player.x, player.y, dotLightRadius, 1.0);
        }

        // 2. Uncollected Lumens glimmer softly through the fog so players can seek light
        for (const lum of levelLumens) {
          if (activeReplay ? replayCollectedSet.has(lum.id) : collectedRef.current[lum.id]) {
            continue;
          }
          if (isInsideFoldPocket(lum.x)) continue;
          punchLightPool(foldedX(lum.x), lum.y, 76, 0.72);
        }

        // 3. Stage Portal beacon
        punchLightPool(
          foldedX(chapter.portal.x),
          chapter.portal.y,
          chapter.portal.isGreatAperture ? 145 : 118,
          0.82,
        );

        // 4. Activated checkpoints & Air-Jump Prism Crystals
        for (const cp of chapter.checkpoints) {
          if (cp.id === activeCheckpointId && !isInsideFoldPocket(cp.x)) {
            punchLightPool(foldedX(cp.x), cp.y - 16, 82, 0.58);
          }
        }
        for (const jc of chapter.jumpCrystals) {
          if (isInsideFoldPocket(jc.x)) continue;
          punchLightPool(foldedX(jc.x), jc.y, 56, 0.45);
        }

        fogCtx.restore();

        // Composite dynamic fog-of-war veil over the 2D scene
        ctx.save();
        ctx.drawImage(fogCanvas, 0, 0, viewW, viewH);

        // Subtle warm lantern aura around Dot reinforcing the radial light source
        if (player.deadTimer <= 0 && portalCaptureRatio < 0.9) {
          const dotScreenX = player.x - camX + shakeX;
          const dotScreenY = player.y - camY + shakeY;
          const lanternR = Math.min(260, dotLightRadius * 0.7);
          const lanternGrad = ctx.createRadialGradient(
            dotScreenX,
            dotScreenY,
            6,
            dotScreenX,
            dotScreenY,
            lanternR,
          );
          const auraAlpha =
            0.08 +
            Math.min(0.14, levelLumensCollected * 0.03) +
            flareEased * 0.24 +
            (beaconRemaining > 0 ? 0.16 : 0);
          const auraRgb =
            equippedDotSkinRef.current?.dotPalette?.auraRgb ?? '251, 191, 36';
          lanternGrad.addColorStop(0, `rgba(${auraRgb}, ${auraAlpha.toFixed(3)})`);
          lanternGrad.addColorStop(1, `rgba(${auraRgb}, 0)`);
          ctx.fillStyle = lanternGrad;
          ctx.beginPath();
          ctx.arc(dotScreenX, dotScreenY, lanternR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Soft dimensional aperture flash veil during Act 2+ portal entry
      if (portalCaptureRatio > 0.32) {
        const veilAlpha =
          Math.pow((portalCaptureRatio - 0.32) / 0.68, 1.4) *
          (prefersReducedMotion ? 0.18 : 0.34);
        ctx.save();
        ctx.globalAlpha = veilAlpha;
        ctx.fillStyle = chapter.portal.isGreatAperture
          ? '#FEF3C7'
          : chapter.act === 3
            ? '#E0E7FF'
            : themeNow.accent;
        ctx.fillRect(0, 0, viewW, viewH);
        ctx.restore();
      }

      ctx.restore();

      const dialogueNpc = activeDialogueRef.current?.npc;
      const nearbyMonarchNpc = nearbyNpcRef.current;
      const isMonarchAct = chapter.act >= 3;
      const isMonarchDialogue =
        isMonarchAct &&
        Boolean(
          dialogueNpc?.id.includes('monarch') ||
            dialogueNpc?.id.includes('sovereign_council'),
        );
      const isMonarchNear =
        isMonarchAct &&
        Boolean(
          nearbyMonarchNpc?.id.includes('monarch') ||
            nearbyMonarchNpc?.id.includes('sovereign_council'),
        );
      const isMonarchLore =
        isMonarchAct &&
        Boolean(
          activeLoreRef.current?.includes('4D Monarch') ||
            activeLoreRef.current?.includes('Sovereign Council'),
        );

      const targetDistortion4D = isMonarchDialogue
        ? 0.9
        : isMonarchLore
          ? 0.42
          : isMonarchNear
            ? 0.35
            : 0;
      distortion4DMix +=
        (targetDistortion4D - distortion4DMix) * Math.min(1, fxDt * 4.5);

      if (distortionCanvas && distortion4D?.active && distortion4DMix > 0.005) {
        const dotUvX = (player.x - camX + shakeX) / Math.max(1, viewW);
        const dotUvY = 1 - (player.y - camY + shakeY) / Math.max(1, viewH);
        const focusNpc = isMonarchDialogue
          ? dialogueNpc
          : isMonarchNear
            ? nearbyMonarchNpc
            : null;
        const monarchUvX = focusNpc
          ? (focusNpc.x - camX + shakeX) / Math.max(1, viewW)
          : 0.5;
        const monarchUvY = focusNpc
          ? 1 - (focusNpc.y - 16 - camY + shakeY) / Math.max(1, viewH)
          : 0.35;
        const realTimeSec = (now - distortionClockStart) / 1000;
        const distortionArgs: Parameters<Distortion4DController['render']>[0] = {
          sceneCanvas: canvas,
          bgCanvas: shaderRendered ? shaderCanvas : null,
          timeSec: realTimeSec,
          dotUvX,
          dotUvY,
          monarchUvX,
          monarchUvY,
          strength: distortion4DMix,
          wAngle: realTimeSec * 0.45,
          reducedMotion: prefersReducedMotion,
        };
        lastDistortionRenderArgs = distortionArgs;
        const rendered = distortion4D.render(distortionArgs);
        distortionCanvas.style.opacity = rendered ? '1' : '0';
      } else if (distortionCanvas) {
        lastDistortionRenderArgs = null;
        distortionCanvas.style.opacity = '0';
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      callbacksRef.current.onRegisterCapturePrep?.(null);
      if (completeTimeoutId !== null) {
        window.clearTimeout(completeTimeoutId);
      }
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
      visualVp?.removeEventListener('resize', resize);
      resizeObserver?.disconnect();
      shaderBgRef.current = null;
      shaderBg?.dispose();
      distortion4D?.dispose();
    };
  }, [chapter, resetNonce, replayData?.entryId]);

  return (
    <div className="relative w-full h-full select-none overflow-hidden">
      <canvas
        ref={shaderCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block w-full h-full"
      />
      <canvas ref={canvasRef} className="relative block w-full h-full" />
      <canvas
        ref={distortionCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block w-full h-full opacity-0"
      />

      {replayData && onCloseReplay && (
        <ReplayOverlay
          replay={replayData}
          rank={replayRank ?? null}
          currentTimeMs={replayTimeMs}
          durationMs={replayDurationMs}
          isPlaying={replayPlaying}
          speed={replaySpeed}
          isLightBg={activeTheme.isLightBg}
          onTogglePlay={handleReplayTogglePlay}
          onSeek={handleReplaySeek}
          onSkip={handleReplaySkip}
          onRestart={handleReplayRestart}
          onChangeSpeed={setReplaySpeed}
          onClose={onCloseReplay}
        />
      )}

      {/* Boss Arena Seals & HP Bar */}
      {!isReplayMode && !photoMode && bossHud && (
        <div
          className={`pointer-events-none ${
            embedded ? 'absolute top-12' : 'fixed top-[3.75rem]'
          } left-1/2 -translate-x-1/2 z-20 w-[min(420px,88%)] px-4 py-2 rounded-xl bg-slate-950/90 border border-rose-400/40 shadow-xl`}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-white truncate">
              {bossHud.name}
              {bossRushModifier && bossRushModifier !== 'none' && (
                <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-rose-300">
                  ·{' '}
                  {bossRushModifier === 'glass_ink'
                    ? 'Glass Ink'
                    : bossRushModifier === 'hyper_pace'
                      ? 'Hyper Pace'
                      : 'Folded Arena'}
                </span>
              )}
            </span>
            <span className="font-mono tabular-nums text-[11px] text-amber-300 shrink-0">
              {bossHud.hp > 0
                ? `${bossHud.hp}/${bossHud.maxHp} Seals`
                : 'Aperture Open!'}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            {Array.from({ length: bossHud.maxHp }, (_, idx) => (
              <div
                key={idx}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  idx < bossHud.hp
                    ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                    : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Animated Level Title Card */}
      {!isReplayMode && !photoMode && (
        <LevelTitleCard
          triggerKey={`${chapter.index}-${resetNonce}`}
          eyebrow={`${
            chapter.act === 1
              ? 'Act I'
              : chapter.act === 2
                ? 'Act II'
                : chapter.act === 3
                  ? 'Act III'
                  : chapter.act === 4
                    ? 'Act IV'
                    : chapter.act === 5
                      ? 'Act V'
                      : chapter.act === 6
                        ? 'Act VI'
                        : 'Act VII'
          } · ${
            chapter.stageKind === 'level'
              ? 'Level'
              : chapter.stageKind === 'trial'
                ? 'Trial'
                : chapter.stageKind === 'domain'
                  ? 'Domain'
                  : chapter.stageKind === 'anomaly'
                    ? 'Anomaly'
                    : chapter.stageKind === 'fold'
                      ? 'Fold'
                      : 'Singularity'
          } ${chapter.stageNumber} of ${chapter.stageTotal} · ${chapter.difficultyTier}`}
          title={chapter.title}
          description={chapter.atmosphere}
          accentColor={activeTheme.accent}
          isLightBg={activeTheme.isLightBg}
          embedded={embedded}
        />
      )}

      {/* NPC Proximity Talk Prompt (Desktop centered banner; Mobile uses the dedicated Talk thumb button) */}
      {!isReplayMode && !photoMode && nearbyNpc && !activeDialogue && (
        <div
          className={`hidden md:block ${
            embedded ? 'absolute bottom-14' : 'fixed bottom-24'
          } left-1/2 -translate-x-1/2 z-20`}
        >
          <button
            type="button"
            onClick={() => openNpcDialogue(nearbyNpc)}
            className="px-4 py-2 rounded-xl bg-slate-950/90 hover:bg-slate-900 text-white border border-amber-400/40 text-xs font-medium shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Press F or Click to speak with {nearbyNpc.name} ({nearbyNpc.role})
          </button>
        </div>
      )}

      {/* Interactive NPC Dialogue Modal */}
      {!isReplayMode && !photoMode && activeDialogue && (
        <div
          className={`${
            embedded
              ? 'absolute bottom-4 w-[min(620px,92%)]'
              : 'fixed bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-20 w-[min(620px,92vw)]'
          } left-1/2 -translate-x-1/2 z-30 rounded-2xl bg-[#0D1321]/95 border border-white/15 p-4 sm:p-5 shadow-2xl`}
        >
          <div className="flex items-center justify-between text-xs mb-2 gap-2">
            <span className="font-semibold text-amber-300 truncate">
              {activeDialogue.npc.lines[activeDialogue.lineIndex].speaker} ·{' '}
              <span className="text-slate-400 font-normal">
                {activeDialogue.npc.role}
              </span>
            </span>
            <span className="font-mono tabular-nums text-slate-400 shrink-0">
              {activeDialogue.lineIndex + 1} / {activeDialogue.npc.lines.length}
            </span>
          </div>
          <p className="text-sm md:text-base text-slate-100 leading-relaxed">
            {activeDialogue.npc.lines[activeDialogue.lineIndex].text}
          </p>
          <div className="mt-4 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={advanceNpcDialogue}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeDialogue.lineIndex + 1 < activeDialogue.npc.lines.length ? (
                <>
                  <span className="sm:hidden">{t.common.continueLabel}</span>
                  <span className="hidden sm:inline">{t.common.continueLabel} (Space / F)</span>
                </>
              ) : (
                t.common.close
              )}
            </button>
          </div>
        </div>
      )}

      {/* Lore Beacon Story Caption */}
      {!isReplayMode && !photoMode && activeLore && !activeDialogue && (
        <div
          className={`pointer-events-none ${
            embedded
              ? 'absolute bottom-14 w-[min(600px,92%)]'
              : 'fixed bottom-40 md:bottom-16 w-[min(600px,92vw)]'
          } left-1/2 -translate-x-1/2 z-20 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-slate-950/88 border border-white/15 text-center shadow-xl`}
        >
          <p className="text-xs sm:text-sm md:text-base text-slate-100 leading-relaxed">
            {activeLore}
          </p>
        </div>
      )}

      {/* Gravity Compass HUD Readout (Active on Anomaly & Gravity-Shift Stages) */}
      {!isReplayMode &&
        !photoMode &&
        (chapter.abilities.gravityRotate ||
        chapter.abilities.gravityFlip ||
        chapter.anomalyGravityRotation ||
        (chapter.anomalyPortals?.length ?? 0) > 0) && (() => {
        const gLabel =
          gravityQuadHud === 0
            ? t.hud.gravityFloor
            : gravityQuadHud === 1
              ? t.hud.gravityLeftWall
              : gravityQuadHud === 2
                ? t.hud.gravityCeiling
                : t.hud.gravityRightWall;
        const arrowDeg =
          gravityQuadHud === 0
            ? 0
            : gravityQuadHud === 1
              ? 90
              : gravityQuadHud === 2
                ? 180
                : 270;
        const accentHex =
          gravityQuadHud === 0
            ? '#FB7185'
            : gravityQuadHud === 1
              ? '#22D3EE'
              : gravityQuadHud === 2
                ? '#E879F9'
                : '#FBBF24';
        return (
          <div
            aria-label={`Gravity orientation: ${gLabel}`}
            className={`pointer-events-none ${
              embedded
                ? `absolute ${bossHud ? 'top-24' : 'top-12'} right-3`
                : `fixed ${
                    bossHud
                      ? 'top-[7.4rem] sm:top-[4.15rem]'
                      : 'top-[max(4.15rem,calc(env(safe-area-inset-top)+3.5rem))]'
                  } right-3 sm:right-5`
            } z-20 inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border shadow-md whitespace-nowrap transition-colors ${
              activeTheme.isLightBg
                ? 'bg-slate-950/90 text-slate-100 border-rose-500/40'
                : 'bg-slate-950/85 text-slate-100 border-white/15'
            }`}
          >
            <svg
              viewBox="0 0 20 20"
              aria-hidden="true"
              className="w-4 h-4 shrink-0 transition-transform duration-300"
              style={{ transform: `rotate(${arrowDeg}deg)`, color: accentHex }}
            >
              <circle
                cx="10"
                cy="10"
                r="8.25"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.35"
                strokeWidth="1.4"
              />
              <path
                d="M10 4.5v9.5m0 0-3.25-3.25M10 14l3.25-3.25"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-mono tabular-nums text-[11px] font-semibold tracking-tight">
              {gLabel}
            </span>
          </div>
        );
      })()}

      {/* Speedrun & Ghost Pace Delta HUD */}
      {!isReplayMode && !photoMode && ghostPaceHud && (
        <div
          aria-label="Speedrun and ghost pace"
          className={`pointer-events-none ${
            embedded
              ? 'absolute top-12 right-3'
              : 'fixed top-[max(4.15rem,calc(env(safe-area-inset-top)+3.5rem))] right-3 sm:right-5'
          } z-20 inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#0D1321]/92 border border-white/15 text-slate-100 shadow-lg whitespace-nowrap font-mono tabular-nums text-[11px]`}
          style={{
            marginTop:
              chapter.abilities.gravityRotate ||
              chapter.abilities.gravityFlip ||
              chapter.anomalyGravityRotation ||
              (chapter.anomalyPortals?.length ?? 0) > 0
                ? '2.35rem'
                : undefined,
          }}
        >
          <span className="text-slate-300">
            {(ghostPaceHud.elapsedMs / 1000).toFixed(2)}s
          </span>
          {ghostPaceHud.deltaMs !== null && (
            <span
              className={`font-semibold ${
                ghostPaceHud.deltaMs <= 0 ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {ghostPaceHud.deltaMs <= 0
                ? `${(ghostPaceHud.deltaMs / 1000).toFixed(2)}s`
                : `+${(ghostPaceHud.deltaMs / 1000).toFixed(2)}s`}
            </span>
          )}
          {ghostPaceHud.ghostLabel && (
            <span className="hidden sm:inline text-[10px] text-cyan-300/85">
              vs {ghostPaceHud.ghostLabel}
            </span>
          )}
        </div>
      )}

      {/* Interactive Canvas Fold Toggle Button (Act VII / Folded Arena) */}
      {!isReplayMode &&
        !photoMode &&
        !activeDialogue &&
        (chapter.abilities.canvasFold || (chapter.foldCreases?.length ?? 0) > 0 || bossRushModifier === 'folded_arena') && (
          <div
            className={`${
              embedded
                ? 'absolute bottom-14 right-4'
                : 'fixed bottom-[calc(8.75rem+env(safe-area-inset-bottom))] right-4 md:bottom-14 md:right-6'
            } z-20`}
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                touchInputRef.current.foldJustPressed = true;
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold shadow-xl active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                canvasFoldedHud
                  ? 'bg-violet-500 text-white border-violet-200'
                  : 'bg-[#0D1321]/92 hover:bg-[#162036] text-violet-200 border-violet-400/45'
              }`}
            >
              <span>{canvasFoldedHud ? 'Unfold Canvas' : 'Fold Canvas'}</span>
              <span className="hidden sm:inline font-mono text-[10px] opacity-80">
                [{!chapter.abilities.echoClone ? 'C/V' : 'V/G'}]
              </span>
            </button>
          </div>
        )}

      {/* Bottom Controls Legend (Desktop) */}
      {!isReplayMode && !photoMode && (
        <div
          className={`pointer-events-none ${
            embedded ? 'absolute bottom-3' : 'fixed bottom-4'
          } left-1/2 -translate-x-1/2 z-10 hidden md:flex items-center gap-3.5 px-4 py-1.5 rounded-lg text-xs whitespace-nowrap ${
            activeTheme.isLightBg
              ? 'bg-slate-900/10 text-slate-800'
              : 'bg-black/40 text-slate-300 border border-white/10'
          }`}
        >
          <span>
            {t.hud.legendMove}: {formatKeyBindingsSummary(effectiveControlProfile.keyBindings.moveLeft, 1)} /{' '}
            {formatKeyBindingsSummary(effectiveControlProfile.keyBindings.moveRight, 1)}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {t.hud.legendJump}: {formatKeyBindingsSummary(effectiveControlProfile.keyBindings.jump, 2)}
          </span>
          {chapter.abilities.phaseShift && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {t.hud.legendPhase}: {formatKeyBindingsSummary(effectiveControlProfile.keyBindings.phase, 2)} (
                {phasePlaneB ? t.hud.copper : t.hud.cobalt})
              </span>
            </>
          )}
          {chapter.abilities.echoClone && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {t.hud.legendEcho}: {formatKeyBindingsSummary(effectiveControlProfile.keyBindings.echo, 2)} (
                {echoStateHud === 'active'
                  ? t.hud.active
                  : echoStateHud === 'cooldown'
                    ? t.hud.wait
                    : t.hud.ready}
                )
              </span>
            </>
          )}
          {chapter.abilities.inkCast && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {t.hud.legendInkLedge}: {formatKeyBindingsSummary(effectiveControlProfile.keyBindings.inkCast, 2)} ({inkCastChargesHud}/2)
              </span>
            </>
          )}
          {(chapter.abilities.canvasFold || (chapter.foldCreases?.length ?? 0) > 0 || bossRushModifier === 'folded_arena') && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-violet-300 font-medium">
                Fold: {!chapter.abilities.echoClone ? 'C / V' : 'V / G'} ({canvasFoldedHud ? 'Folded' : 'Flat'})
              </span>
            </>
          )}
          {(chapter.abilities.gravityRotate ||
            chapter.abilities.gravityFlip ||
            gravityQuadHud !== 0) && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className={`font-semibold ${
                  gravityQuadHud === 0
                    ? activeTheme.isLightBg
                      ? 'text-rose-700'
                      : 'text-rose-300'
                    : gravityQuadHud === 1
                      ? 'text-cyan-400'
                      : gravityQuadHud === 2
                        ? 'text-fuchsia-400'
                        : 'text-amber-400'
                }`}
              >
                {t.hud.legendGravity}:{' '}
                {gravityQuadHud === 0
                  ? '0°'
                  : gravityQuadHud === 1
                    ? '90°'
                    : gravityQuadHud === 2
                      ? '180°'
                      : '270°'}
              </span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>{t.hud.legendTalk}: {formatKeyBindingsSummary(effectiveControlProfile.keyBindings.interact, 1)}</span>
          <span aria-hidden="true">·</span>
          <span>{t.hud.legendRetry}: {formatKeyBindingsSummary(effectiveControlProfile.keyBindings.retry, 1)}</span>
          {hintAvailable && (
            <>
              <span aria-hidden="true">·</span>
              <span>{t.hud.legendHint}: {formatKeyBindingsSummary(effectiveControlProfile.keyBindings.hint, 1)}</span>
            </>
          )}
        </div>
      )}

      {/* Power-Up Satchel Quick-Use Bar (Shown when player owns shop charges) */}
      {!isReplayMode &&
        !photoMode &&
        SHOP_POWERUPS.some(
          (pu) => getPowerUpInventoryCount(powerUpInventory, pu.id) > 0,
        ) && (
        <div
          aria-label="Power-Up Satchel"
          className={`${
            embedded
              ? 'absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)]'
              : 'fixed bottom-[calc(8.75rem+env(safe-area-inset-bottom))] left-3 max-w-[calc(100vw-7.5rem)] md:bottom-4 md:left-4 md:max-w-none'
          } z-20 flex flex-wrap items-center gap-1.5`}
        >
          {SHOP_POWERUPS.map((pu) => {
            const count = getPowerUpInventoryCount(powerUpInventory, pu.id);
            if (count <= 0) return null;
            return (
              <button
                key={pu.id}
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onActivateInventoryPowerUp?.(pu.id);
                }}
                title={`${pu.name} (${
                  pu.durationSeconds > 0 ? `${pu.durationSeconds}s` : 'Instant'
                }) — Press ${pu.hotkey}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg bg-[#0D1321]/90 hover:bg-[#162036] border border-white/15 text-xs text-slate-100 shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                style={{ borderColor: `${pu.color}66` }}
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: pu.color }}
                />
                <span className="hidden sm:inline font-mono tabular-nums text-[10px] text-slate-400">
                  [{pu.hotkey}]
                </span>
                <span className="font-medium">{pu.shortLabel}</span>
                <span
                  className="font-mono tabular-nums font-semibold"
                  style={{ color: pu.color }}
                >
                  ×{count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Customizable On-Screen Control Icons */}
      {!isReplayMode &&
        !photoMode &&
        !activeDialogue &&
        effectiveControlProfile.visibilityMode !== 'hidden' && (
          <div
            className={`${
              effectiveControlProfile.visibilityMode === 'always'
                ? embedded
                  ? 'absolute'
                  : 'fixed'
                : embedded
                  ? 'md:hidden absolute'
                  : 'md:hidden fixed'
            } inset-0 z-20 pointer-events-none select-none`}
          >
            {/* 1. Movement Control (Sliding Rocker or Split Tap Buttons) */}
            {effectiveControlProfile.icons.move.enabled &&
              (() => {
                const cfg = effectiveControlProfile.icons.move;
                const shapeClass = getControlShapeClass(cfg.shape);
                const accentClass = getControlAccentClasses(cfg.accent, 'move');
                const style = computeAnchoredStyle(cfg, {
                  topSafePx: 62,
                  bottomSafeExpr: 'max(0.45rem, env(safe-area-inset-bottom, 0px))',
                });

                if (effectiveControlProfile.movementStyle === 'split') {
                  return (
                    <div
                      style={style}
                      className="absolute flex items-center gap-3 pointer-events-auto touch-none"
                    >
                      <button
                        type="button"
                        aria-label="Move Left"
                        onPointerDown={(e) => {
                          soundEngine.unlock();
                          e.currentTarget.setPointerCapture(e.pointerId);
                          touchInputRef.current.left = true;
                          touchInputRef.current.right = false;
                          setTouchMoveVisual('left');
                        }}
                        onPointerUp={(e) => {
                          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                            e.currentTarget.releasePointerCapture(e.pointerId);
                          }
                          touchInputRef.current.left = false;
                          setTouchMoveVisual((prev) =>
                            prev === 'left' ? null : prev,
                          );
                        }}
                        onPointerCancel={() => {
                          touchInputRef.current.left = false;
                          setTouchMoveVisual(null);
                        }}
                        className={`w-[56px] h-[56px] ${shapeClass} border flex items-center justify-center shadow-xl active:scale-95 transition-transform touch-none ${
                          touchMoveVisual === 'left'
                            ? 'bg-amber-500 text-slate-950 border-amber-200'
                            : accentClass
                        }`}
                      >
                        <ControlIconGlyph glyph={cfg.glyph} side="left" className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move Right"
                        onPointerDown={(e) => {
                          soundEngine.unlock();
                          e.currentTarget.setPointerCapture(e.pointerId);
                          touchInputRef.current.right = true;
                          touchInputRef.current.left = false;
                          setTouchMoveVisual('right');
                        }}
                        onPointerUp={(e) => {
                          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                            e.currentTarget.releasePointerCapture(e.pointerId);
                          }
                          touchInputRef.current.right = false;
                          setTouchMoveVisual((prev) =>
                            prev === 'right' ? null : prev,
                          );
                        }}
                        onPointerCancel={() => {
                          touchInputRef.current.right = false;
                          setTouchMoveVisual(null);
                        }}
                        className={`w-[56px] h-[56px] ${shapeClass} border flex items-center justify-center shadow-xl active:scale-95 transition-transform touch-none ${
                          touchMoveVisual === 'right'
                            ? 'bg-amber-500 text-slate-950 border-amber-200'
                            : accentClass
                        }`}
                      >
                        <ControlIconGlyph glyph={cfg.glyph} side="right" className="w-5 h-5" />
                      </button>
                    </div>
                  );
                }

                return (
                  <div
                    ref={rockerRef}
                    role="group"
                    aria-label="Horizontal movement rocker"
                    style={style}
                    onPointerDown={(e) => {
                      soundEngine.unlock();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      applyRockerPointer(e.clientX);
                    }}
                    onPointerMove={(e) => {
                      if (e.buttons === 0 && e.pointerType === 'mouse') return;
                      if (
                        e.currentTarget.hasPointerCapture(e.pointerId) ||
                        e.pointerType !== 'mouse'
                      ) {
                        applyRockerPointer(e.clientX);
                      }
                    }}
                    onPointerUp={(e) => {
                      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                        e.currentTarget.releasePointerCapture(e.pointerId);
                      }
                      clearRockerPointer();
                    }}
                    onPointerCancel={() => {
                      clearRockerPointer();
                    }}
                    className={`absolute flex items-center gap-2 p-1.5 ${shapeClass} border shadow-xl pointer-events-auto touch-none ${
                      cfg.accent === 'default' && activeTheme.isLightBg
                        ? 'bg-slate-900/85 border-slate-900/25'
                        : cfg.accent === 'default'
                          ? 'bg-slate-950/80 border-white/15'
                          : accentClass
                    }`}
                  >
                    <div
                      aria-label="Move Left"
                      className={`w-[54px] h-[54px] ${shapeClass} border flex items-center justify-center transition-transform pointer-events-none ${
                        touchMoveVisual === 'left'
                          ? 'bg-amber-500 text-slate-950 border-amber-200 scale-95'
                          : 'bg-white/10 text-white border-white/15'
                      }`}
                    >
                      <ControlIconGlyph glyph={cfg.glyph} side="left" className="w-5 h-5" />
                    </div>
                    <div
                      aria-label="Move Right"
                      className={`w-[54px] h-[54px] ${shapeClass} border flex items-center justify-center transition-transform pointer-events-none ${
                        touchMoveVisual === 'right'
                          ? 'bg-amber-500 text-slate-950 border-amber-200 scale-95'
                          : 'bg-white/10 text-white border-white/15'
                      }`}
                    >
                      <ControlIconGlyph glyph={cfg.glyph} side="right" className="w-5 h-5" />
                    </div>
                  </div>
                );
              })()}

            {/* 2. Quick Retry Button */}
            {effectiveControlProfile.icons.retry.enabled &&
              (() => {
                const cfg = effectiveControlProfile.icons.retry;
                const shapeClass = getControlShapeClass(cfg.shape);
                const accentClass = getControlAccentClasses(cfg.accent, 'retry');
                const style = computeAnchoredStyle(cfg, {
                  topSafePx: 62,
                  bottomSafeExpr: 'max(0.45rem, env(safe-area-inset-bottom, 0px))',
                });
                return (
                  <button
                    type="button"
                    aria-label="Retry from checkpoint"
                    style={style}
                    onPointerDown={() => {
                      soundEngine.unlock();
                      touchInputRef.current.retryJustPressed = true;
                    }}
                    className={`absolute ${
                      cfg.showLabel ? 'min-w-[44px] h-11 px-2.5 gap-0.5' : 'w-11 h-11'
                    } ${shapeClass} border flex flex-col items-center justify-center leading-none shadow-lg active:scale-90 transition-transform pointer-events-auto touch-none ${
                      cfg.accent === 'default' && activeTheme.isLightBg
                        ? 'bg-slate-900/85 text-amber-200 border-slate-900/25'
                        : accentClass
                    }`}
                  >
                    <ControlIconGlyph glyph={cfg.glyph} className="w-4 h-4" />
                    {cfg.showLabel && (
                      <span className="text-[9px] font-bold uppercase tracking-wider">
                        {cfg.label}
                      </span>
                    )}
                  </button>
                );
              })()}

            {/* 3. Hint Toggle Button */}
            {hintAvailable &&
              onToggleHint &&
              effectiveControlProfile.icons.hint.enabled &&
              (() => {
                const cfg = effectiveControlProfile.icons.hint;
                const shapeClass = getControlShapeClass(cfg.shape);
                const accentClass = getControlAccentClasses(cfg.accent, 'hint', {
                  active: hintActive,
                });
                const style = computeAnchoredStyle(cfg, {
                  topSafePx: 62,
                  bottomSafeExpr: 'max(0.45rem, env(safe-area-inset-bottom, 0px))',
                });
                return (
                  <button
                    type="button"
                    aria-label={hintActive ? 'Hide path hint' : 'Show path hint'}
                    aria-pressed={hintActive}
                    style={style}
                    onPointerDown={() => {
                      soundEngine.unlock();
                      onToggleHint();
                    }}
                    className={`absolute ${
                      cfg.showLabel ? 'h-11 px-3.5 gap-1.5' : 'w-11 h-11'
                    } ${shapeClass} border flex items-center justify-center text-xs font-semibold shadow-lg active:scale-95 transition-transform pointer-events-auto touch-none ${accentClass}`}
                  >
                    <ControlIconGlyph glyph={cfg.glyph} className="w-4 h-4" />
                    {cfg.showLabel && <span>{cfg.label}</span>}
                  </button>
                );
              })()}

            {/* 4. Contextual NPC Talk Button */}
            {nearbyNpc &&
              effectiveControlProfile.icons.interact.enabled &&
              (() => {
                const cfg = effectiveControlProfile.icons.interact;
                const shapeClass = getControlShapeClass(cfg.shape);
                const accentClass = getControlAccentClasses(
                  cfg.accent,
                  'interact',
                );
                const style = computeAnchoredStyle(cfg, {
                  topSafePx: 62,
                  bottomSafeExpr: 'max(0.45rem, env(safe-area-inset-bottom, 0px))',
                });
                return (
                  <button
                    type="button"
                    aria-label={`Talk to ${nearbyNpc.name}`}
                    style={style}
                    onPointerDown={() => {
                      soundEngine.unlock();
                      touchInputRef.current.interactJustPressed = true;
                    }}
                    className={`absolute h-11 px-4 ${shapeClass} border flex items-center gap-1.5 text-xs font-bold shadow-lg active:scale-95 transition-transform pointer-events-auto touch-none whitespace-nowrap ${accentClass}`}
                  >
                    <ControlIconGlyph glyph={cfg.glyph} className="w-4 h-4" />
                    <span>
                      {cfg.showLabel
                        ? `${cfg.label} · ${nearbyNpc.name}`
                        : nearbyNpc.name}
                    </span>
                  </button>
                );
              })()}

            {/* 5. Temporal Echo Button */}
            {chapter.abilities.echoClone &&
              effectiveControlProfile.icons.echo.enabled &&
              (() => {
                const cfg = effectiveControlProfile.icons.echo;
                const shapeClass = getControlShapeClass(cfg.shape);
                const accentClass = getControlAccentClasses(cfg.accent, 'echo', {
                  active: echoStateHud === 'active',
                });
                const style = computeAnchoredStyle(cfg, {
                  topSafePx: 62,
                  bottomSafeExpr: 'max(0.45rem, env(safe-area-inset-bottom, 0px))',
                });
                return (
                  <button
                    type="button"
                    aria-label="Project Temporal Echo"
                    style={style}
                    onPointerDown={() => {
                      soundEngine.unlock();
                      touchInputRef.current.echoJustPressed = true;
                    }}
                    className={`absolute w-[48px] h-[48px] ${shapeClass} border flex flex-col items-center justify-center leading-none shadow-lg active:scale-90 transition-transform pointer-events-auto touch-none ${accentClass}`}
                  >
                    <ControlIconGlyph glyph={cfg.glyph} className="w-4 h-4" />
                    {cfg.showLabel && (
                      <span className="text-[9px] font-bold mt-0.5 whitespace-nowrap">
                        {cfg.label}
                      </span>
                    )}
                  </button>
                );
              })()}

            {/* 6. Self-Cast Ink Ledge Button */}
            {chapter.abilities.inkCast &&
              effectiveControlProfile.icons.inkCast.enabled &&
              (() => {
                const cfg = effectiveControlProfile.icons.inkCast;
                const shapeClass = getControlShapeClass(cfg.shape);
                const accentClass = getControlAccentClasses(
                  cfg.accent,
                  'inkCast',
                  { depleted: inkCastChargesHud <= 0 },
                );
                const style = computeAnchoredStyle(cfg, {
                  topSafePx: 62,
                  bottomSafeExpr: 'max(0.45rem, env(safe-area-inset-bottom, 0px))',
                });
                return (
                  <button
                    type="button"
                    aria-label="Cast Temporary Ink Ledge"
                    style={style}
                    onPointerDown={() => {
                      soundEngine.unlock();
                      touchInputRef.current.inkCastJustPressed = true;
                    }}
                    className={`absolute w-[48px] h-[48px] ${shapeClass} border flex flex-col items-center justify-center leading-none shadow-lg active:scale-90 transition-transform pointer-events-auto touch-none ${accentClass}`}
                  >
                    <ControlIconGlyph glyph={cfg.glyph} className="w-4 h-4" />
                    <span className="text-[9px] font-bold mt-0.5 whitespace-nowrap">
                      {cfg.showLabel ? `${cfg.label} ` : ''}
                      <span className="font-mono">{inkCastChargesHud}</span>
                    </span>
                  </button>
                );
              })()}

            {/* 7. Phase Shift Button */}
            {chapter.abilities.phaseShift &&
              effectiveControlProfile.icons.phase.enabled &&
              (() => {
                const cfg = effectiveControlProfile.icons.phase;
                const shapeClass = getControlShapeClass(cfg.shape);
                const accentClass = getControlAccentClasses(cfg.accent, 'phase', {
                  altPlane: phasePlaneB,
                });
                const style = computeAnchoredStyle(cfg, {
                  topSafePx: 62,
                  bottomSafeExpr: 'max(0.45rem, env(safe-area-inset-bottom, 0px))',
                });
                return (
                  <button
                    type="button"
                    aria-label="Phase shift plane"
                    style={style}
                    onPointerDown={() => {
                      soundEngine.unlock();
                      touchInputRef.current.phaseJustPressed = true;
                    }}
                    className={`absolute w-[52px] h-[52px] ${shapeClass} border flex flex-col items-center justify-center leading-none shadow-lg active:scale-90 transition-transform pointer-events-auto touch-none ${accentClass}`}
                  >
                    <ControlIconGlyph
                      glyph={cfg.glyph}
                      planeLabel={phasePlaneB ? 'B' : 'A'}
                      className="w-4 h-4"
                    />
                    {cfg.showLabel && (
                      <span className="text-[8px] uppercase tracking-wider font-bold opacity-90 mt-0.5 whitespace-nowrap">
                        {cfg.label}
                      </span>
                    )}
                  </button>
                );
              })()}

            {/* 8. Primary Jump / Double Jump Button */}
            {effectiveControlProfile.icons.jump.enabled &&
              (() => {
                const cfg = effectiveControlProfile.icons.jump;
                const shapeClass = getControlShapeClass(cfg.shape);
                const accentClass = getControlAccentClasses(cfg.accent, 'jump');
                const style = computeAnchoredStyle(cfg, {
                  topSafePx: 62,
                  bottomSafeExpr: 'max(0.45rem, env(safe-area-inset-bottom, 0px))',
                });
                return (
                  <button
                    type="button"
                    aria-label="Jump or Double Jump"
                    style={style}
                    onPointerDown={(e) => {
                      soundEngine.unlock();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      touchInputRef.current.jumpHeld = true;
                      touchInputRef.current.jumpJustPressed = true;
                    }}
                    onPointerUp={(e) => {
                      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                        e.currentTarget.releasePointerCapture(e.pointerId);
                      }
                      touchInputRef.current.jumpHeld = false;
                    }}
                    onPointerCancel={() => {
                      touchInputRef.current.jumpHeld = false;
                    }}
                    className={`absolute w-[66px] h-[66px] ${shapeClass} flex flex-col items-center justify-center leading-none shadow-xl active:scale-95 transition-transform pointer-events-auto touch-none ${accentClass}`}
                  >
                    <ControlIconGlyph glyph={cfg.glyph} className="w-5 h-5" />
                    {cfg.showLabel && (
                      <span className="text-[9px] font-bold uppercase tracking-wider mt-0.5 whitespace-nowrap">
                        {cfg.label}
                      </span>
                    )}
                  </button>
                );
              })()}
          </div>
        )}
    </div>
  );
};
