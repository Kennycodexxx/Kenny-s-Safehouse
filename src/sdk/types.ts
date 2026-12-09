import type { ControlProfile } from '../game/controlsConfig';
import type { ChapterReplayData, ChapterReplayDraft } from '../game/replay';
import type { ShopSkinDef } from '../game/skins';
import type {
  ActivePowerUpState,
  AnomalyPortalDef,
  ChapterAbilities,
  ChapterDef,
  ChapterTheme,
  CheckpointDef,
  CollectibleDef,
  CollectibleKind,
  EnemyDef,
  GameDifficulty,
  GravityQuad,
  HazardDef,
  JumpCrystalDef,
  LevelProgressState,
  LoreBeaconDef,
  NpcDef,
  PlatformDef,
  PowerUpDef,
  PowerUpKind,
  SwitchDef,
} from '../game/types';

export const SDK_VERSION = '1.0.0';

export type CustomLevelThemeInput = Partial<ChapterTheme>;

export interface CustomLevelInput {
  id?: string;
  title: string;
  subtitle?: string;
  atmosphere?: string;
  act?: ChapterDef['act'];
  stageKind?: ChapterDef['stageKind'];
  difficultyTier?: string;
  worldWidth?: number;
  worldHeight?: number;
  spawn: { x: number; y: number };
  portal: { x: number; y: number; isGreatAperture?: boolean };
  abilities?: Partial<ChapterAbilities>;
  theme?: CustomLevelThemeInput;
  platforms: Array<
    Omit<PlatformDef, 'id'> & { id?: string }
  >;
  hazards?: Array<Omit<HazardDef, 'id'> & { id?: string }>;
  switches?: Array<Omit<SwitchDef, 'id'> & { id?: string }>;
  enemies?: Array<Omit<EnemyDef, 'id'> & { id?: string }>;
  collectibles?: Array<Omit<CollectibleDef, 'id'> & { id?: string }>;
  powerUps?: Array<Omit<PowerUpDef, 'id'> & { id?: string }>;
  jumpCrystals?: Array<Omit<JumpCrystalDef, 'id'> & { id?: string }>;
  checkpoints?: Array<Omit<CheckpointDef, 'id'> & { id?: string }>;
  npcs?: Array<Omit<NpcDef, 'id'> & { id?: string }>;
  loreBeacons?: Array<Omit<LoreBeaconDef, 'id'> & { id?: string }>;
  anomalyPortals?: Array<Omit<AnomalyPortalDef, 'id'> & { id?: string }>;
  anomalyGravityRotation?: boolean;
  initialGravityQuad?: GravityQuad;
  portalLockedBySeals?: boolean;
}

export interface CustomLevelValidationResult {
  valid: boolean;
  errors: string[];
  chapter?: ChapterDef;
}

export interface DotAscensionState {
  mounted: boolean;
  paused: boolean;
  chapterIndex: number;
  chapterTitle: string;
  act: number;
  difficulty: GameDifficulty;
  score: number;
  deaths: number;
  lumensCollected: number;
  elapsedSeconds: number;
  dotSkinId: string | null;
  bgSkinId: string | null;
  activePowerUps: ActivePowerUpState;
  progress: LevelProgressState | null;
  lastCheckpointId: string | null;
  is3DSanctuary: boolean;
}

export interface DotAscensionEventMap {
  ready: { version: string; state: DotAscensionState };
  stageLoaded: { chapterIndex: number; chapter: ChapterDef };
  collect: {
    id: string;
    kind: CollectibleKind;
    points: number;
    score: number;
    lumensCollected: number;
  };
  checkpoint: {
    checkpointId: string;
    activatedSwitchIds: string[];
  };
  doubleJump: { chapterIndex: number };
  powerUpCollect: { chapterIndex: number };
  powerUpChange: ActivePowerUpState;
  enemyDefeated: { chapterIndex: number };
  death: { chapterIndex: number; deaths: number };
  stageComplete: {
    chapterIndex: number;
    score: number;
    deaths: number;
    elapsedSeconds: number;
    replayDraft?: ChapterReplayDraft;
  };
  progress: LevelProgressState;
  stateChange: DotAscensionState;
  paused: { paused: boolean };
  destroyed: { version: string };
}

export type DotAscensionEventName = keyof DotAscensionEventMap;

export interface DotAscensionSDKOptions {
  /** Built-in stage index (0..96) to load initially. Defaults to 0 (Flat Town). */
  chapterIndex?: number;
  /** Optional custom ChapterDef or CustomLevelInput overriding chapterIndex. */
  customLevel?: ChapterDef | CustomLevelInput | null;
  /** Difficulty preset ('easy' | 'normal' | 'hard'). */
  difficulty?: GameDifficulty;
  /** Initial Dot skin ID from SHOP_SKINS. */
  dotSkinId?: string | null;
  /** Initial Background skin ID from SHOP_SKINS. */
  bgSkinId?: string | null;
  /** Optional partial theme overrides layered over the active stage theme. */
  themeOverrides?: Partial<ChapterTheme> | null;
  /** Optional control profile overriding keyboard/touch layout. */
  controlProfile?: ControlProfile;
  /** Start in paused state. */
  paused?: boolean;
  /** Show compact built-in SDK overlay bar (title, score, deaths, retry, hint). */
  showHud?: boolean;
  /** Show contextual path hint immediately if available. */
  hintActive?: boolean;
  /** Mute synthesized audio engine. */
  muted?: boolean;
  /** Optional replay data to play back deterministically. */
  replayData?: ChapterReplayData | null;
  /** CSS width/height for the mounted container wrapper when using imperative SDK. */
  width?: string;
  height?: string;
}

export type {
  ActivePowerUpState,
  AnomalyPortalDef,
  ChapterAbilities,
  ChapterDef,
  ChapterReplayData,
  ChapterReplayDraft,
  ChapterTheme,
  CheckpointDef,
  CollectibleDef,
  CollectibleKind,
  ControlProfile,
  EnemyDef,
  GameDifficulty,
  GravityQuad,
  HazardDef,
  JumpCrystalDef,
  LevelProgressState,
  LoreBeaconDef,
  NpcDef,
  PlatformDef,
  PowerUpDef,
  PowerUpKind,
  ShopSkinDef,
  SwitchDef,
};
