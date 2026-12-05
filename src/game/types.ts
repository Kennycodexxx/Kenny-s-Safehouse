export type GameDifficulty = 'easy' | 'normal' | 'hard';

export interface DifficultyConfig {
  id: GameDifficulty;
  label: string;
  description: string;
  enemyPatrolSpeedScale: number;
  platformSpeedScale: number;
  crumbleDelayScale: number;
  unstableInkDurationScale: number;
  inkEnemiesKillable: boolean;
}

export const DIFFICULTY_CONFIGS: Record<GameDifficulty, DifficultyConfig> = {
  easy: {
    id: 'easy',
    label: 'Easy',
    description:
      'Slower ink patrols, forgiving ledges, and Ink-Blobs can be defeated by stomping.',
    enemyPatrolSpeedScale: 0.68,
    platformSpeedScale: 0.72,
    crumbleDelayScale: 1.45,
    unstableInkDurationScale: 1.35,
    inkEnemiesKillable: true,
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    description:
      'Balanced patrol speeds and timing; Ink-Blobs can be defeated by stomping.',
    enemyPatrolSpeedScale: 1.0,
    platformSpeedScale: 1.0,
    crumbleDelayScale: 1.0,
    unstableInkDurationScale: 1.0,
    inkEnemiesKillable: true,
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    description:
      'Faster ink patrols, brisk moving ledges, and Ink-Blobs require Aegis Ward or evasion.',
    enemyPatrolSpeedScale: 1.45,
    platformSpeedScale: 1.38,
    crumbleDelayScale: 0.72,
    unstableInkDurationScale: 0.75,
    inkEnemiesKillable: false,
  },
};

export function getDifficultyConfig(
  difficulty?: GameDifficulty,
): DifficultyConfig {
  if (difficulty && difficulty in DIFFICULTY_CONFIGS) {
    return DIFFICULTY_CONFIGS[difficulty];
  }
  return DIFFICULTY_CONFIGS.normal;
}

export type GameScreen =
  | 'TITLE'
  | 'INTRO'
  | 'PLAYING_2D'
  | 'TRANSITION_3D'
  | 'PLAYING_3D'
  | 'OUTRO_4D'
  | 'PAUSED'
  | 'JOURNEY_COMPLETE';

export type PlatformKind =
  | 'solid'
  | 'moving'
  | 'crumble'
  | 'phase_a'
  | 'phase_b'
  | 'spring'
  | 'bridge' // Retracted until triggered by a trigger_plate
  | 'gate' // Vertical barrier blocking passage until unlocked by a switch
  | 'ink_pool' // Shallow wadeable ink surface basin
  | 'water_pool' // Shallow wadeable water surface basin
  | 'unstable_ink' // Dissolves slowly while Dot stands on it
  | 'conveyor'; // Vector Rail pushing Dot smoothly along X

export type SurfaceKind = 'ink' | 'water';

export type CollectibleKind = 'coin' | 'prism' | 'lumen';

export type PowerUpKind =
  | 'speed'
  | 'invincible'
  | 'magnet'
  | 'beacon'
  | 'feather'
  | 'shield'
  | 'time_dilation'
  | 'void_blink';

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PlatformKind;
  surface?: SurfaceKind;
  dissolveDuration?: number;
  conveyorSpeed?: number; // px/s horizontal push while standing on 'conveyor'
  moveX?: number;
  moveY?: number;
  speed?: number;
  phaseOffset?: number;
  // For 'bridge' or 'gate': target offset when activated
  activeOffsetX?: number;
  activeOffsetY?: number;
}

export interface SwitchDef {
  id: string;
  x: number;
  y: number;
  targetPlatformId: string;
  kind: 'switch' | 'trigger_plate';
  label?: string;
}

export interface HazardDef {
  id: string;
  kind?: 'spikes' | 'pulse_barrier' | 'saw_orb' | 'ink_warp';
  x: number;
  y: number;
  w: number;
  h: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  // For 'pulse_barrier': cyclic beam timing
  cycleDuration?: number;
  activeDuration?: number;
  phaseOffset?: number;
  // For 'saw_orb': oscillating patrol saw
  moveX?: number;
  moveY?: number;
  speed?: number;
  radius?: number;
  // For 'ink_warp': chaotic spatial warp anomaly
  cooldown?: number;
  warpRadius?: number;
}

export interface EnemyWaypoint {
  x: number;
  y: number;
}

export type EnemyKind = 'ink_blob' | 'void_sentinel' | 'rift_stalker';

export interface EnemyDef {
  id: string;
  kind?: EnemyKind;
  x: number;
  y: number; // Surface y that the enemy rests on (or center anchor for sentinel)
  minX: number;
  maxX: number;
  speed: number; // Base patrol speed in px/s
  dashSpeed?: number; // Optional lunge speed for rift_stalker
  radius?: number;
  path?: EnemyWaypoint[];
  loop?: boolean;
}

export interface CollectibleDef {
  id: string;
  x: number;
  y: number;
  kind: CollectibleKind;
  points: number;
}

export interface PowerUpDef {
  id: string;
  x: number;
  y: number;
  kind: PowerUpKind;
  duration: number;
}

export interface JumpCrystalDef {
  id: string;
  x: number;
  y: number;
}

export interface CheckpointDef {
  id: string;
  x: number;
  y: number;
}

export interface NpcDialogueLine {
  speaker: string;
  text: string;
}

export interface NpcDef {
  id: string;
  name: string;
  role: string;
  shape: 'line' | 'triangle' | 'arc';
  color: string;
  x: number;
  y: number;
  lines: NpcDialogueLine[];
}

export interface LoreBeaconDef {
  id: string;
  x: number;
  y: number;
  text: string;
}

export interface ChapterTheme {
  bgTop: string;
  bgBottom: string;
  gridColor: string;
  inkPrimary: string;
  inkSecondary: string;
  platformFill: string;
  platformStroke: string;
  accent: string;
  dotColor: string;
  dotEyeColor: string;
  dotGlow: string;
  hazardColor: string;
  depthHint: number;
  isLightBg: boolean;
}

export interface ChapterAbilities {
  doubleJump: boolean;
  phaseShift: boolean;
}

export interface ChapterDef {
  index: number;
  act: 1 | 2 | 3 | 4;
  stageKind: 'level' | 'trial' | 'domain';
  stageNumber: number;
  stageTotal: number;
  difficultyTier: string;
  visualArchetype: 0 | 1 | 2 | 3 | 5 | 6 | 7 | 8;
  roman: string;
  title: string;
  subtitle: string;
  atmosphere: string;
  actLabel?: string;
  trialRange?: string;
  worldWidth: number;
  worldHeight: number;
  spawn: { x: number; y: number };
  portal: { x: number; y: number; isGreatAperture?: boolean };
  abilities: ChapterAbilities;
  theme: ChapterTheme;
  platforms: PlatformDef[];
  switches: SwitchDef[];
  hazards: HazardDef[];
  enemies: EnemyDef[];
  collectibles: CollectibleDef[];
  powerUps: PowerUpDef[];
  jumpCrystals: JumpCrystalDef[];
  checkpoints: CheckpointDef[];
  npcs: NpcDef[];
  loreBeacons: LoreBeaconDef[];
}

export const SANCTUARY_STAGE_INDEX = 12;
export const ACT1_STAGE_COUNT = 12;
export const ACT2_STAGE_COUNT = 15;
export const ACT3_STAGE_COUNT = 20;
export const ACT4_STAGE_COUNT = 25;
export const MAX_STAGE_INDEX = 72;

export interface ActivePowerUpState {
  speedRemaining: number;
  invincibleRemaining: number;
  magnetRemaining: number;
  beaconRemaining: number;
  featherRemaining: number;
  shieldRemaining: number;
  timeDilationRemaining: number;
}

export interface LevelObjectiveMarker {
  id: string;
  ratio: number; // 0..1 normalized position along level
  kind: 'checkpoint' | 'switch' | 'lumen' | 'portal';
  completed: boolean;
}

export interface LevelProgressState {
  travelRatio: number; // 0..1 normalized travel progress
  completedObjectives: number;
  totalObjectives: number;
  markers: LevelObjectiveMarker[];
}

export interface ChapterCheckpointSave {
  checkpointId: string;
  activatedSwitchIds: string[];
}

export interface ChapterLeaderboardEntry {
  id: string;
  timeSeconds: number;
  score: number;
  deaths: number;
  recordedAt: number;
}

export type ChapterLeaderboardMap = Record<number, ChapterLeaderboardEntry[]>;

export interface DailyQuestState {
  dateKey: string;
  progressByQuestId: Record<string, number>;
  claimedQuestIds: string[];
  historyByDate?: Record<string, string[]>;
  loginDates?: string[];
  loginStreak?: number;
  lastLoginDateKey?: string;
  lastRewardedStreak?: number;
  lastStreakRewardDateKey?: string;
}

export interface JourneyProgress {
  highestUnlockedChapter: number; // 0..47 (0..11 Act I Levels, 12 = 3D Sanctuary, 13..27 Act II Levels, 28..47 Act III Trials)
  collectedIds: Record<string, boolean>;
  chapterCheckpoints: Record<number, ChapterCheckpointSave>;
  score: number;
  deaths: number;
  elapsedSeconds: number;
  chapterElapsedSeconds: number;
  chapterDeaths: number;
  chapterScore: number;
  introSeen?: boolean;
  difficulty?: GameDifficulty;
  achievements?: Record<string, number>;
  perfectChapterIds?: number[];
  completedChapterIds?: number[];
  inkBlobsDefeated?: number;
  lumenBalance?: number;
  ownedSkins?: string[];
  equippedDotSkin?: string | null;
  equippedBgSkin?: string | null;
  randomizeSkinsOnStart?: boolean;
  powerUpInventory?: Partial<Record<PowerUpKind, number>>;
  equippedStartingPowerUp?: PowerUpKind | null;
  dailyQuests?: DailyQuestState;
}
