export { DotAscensionSDK, createDotAscension } from './DotAscensionEngine';
export { DotAscensionEmbed, type DotAscensionEmbedProps } from './DotAscensionEmbed';
export { useDotAscensionSDK, type UseDotAscensionResult } from './react';
export {
  DEFAULT_SDK_THEME,
  SDK_STARTER_TEMPLATES,
  defineCustomLevel,
  validateCustomLevel,
  type SdkTemplateEntry,
} from './levelSchema';
export { SDK_VERSION } from './types';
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
  CustomLevelInput,
  CustomLevelThemeInput,
  CustomLevelValidationResult,
  DotAscensionEventMap,
  DotAscensionEventName,
  DotAscensionSDKOptions,
  DotAscensionState,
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
} from './types';

// Re-export canonical game catalogs & presets for SDK consumers
export {
  CHAPTERS,
  TOTAL_LUMENS,
  formatStageShortLabel,
} from '../game/levels';
export {
  SHOP_SKINS,
  getShopSkinById,
  resolveThemeWithSkins,
} from '../game/skins';
export {
  SHOP_POWERUPS,
  getShopPowerUpById,
} from '../game/powerUps';
export {
  createDefaultControlsStore,
  getActiveControlProfile,
} from '../game/controlsConfig';
export {
  DIFFICULTY_CONFIGS,
  SANCTUARY_STAGE_INDEX,
  MAX_STAGE_INDEX,
  getDifficultyConfig,
  getGravityBasis,
} from '../game/types';
