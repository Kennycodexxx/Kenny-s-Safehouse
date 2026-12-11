import { CANONICAL_LUMEN_IDS } from './economySecurity.ts';
import {
  MAX_STAGE_INDEX,
  SANCTUARY_STAGE_INDEX,
  type JourneyProgress,
} from './types.ts';

export type AchievementId =
  | 'first_death'
  | 'first_lumen'
  | 'lumen_25'
  | 'hundredth_lumen'
  | 'perfect_chapter_clear'
  | 'five_perfect_clears'
  | 'ink_disperser'
  | 'act1_clear'
  | 'sanctuary_awakened'
  | 'act2_clear'
  | 'sovereign_ascension'
  | 'omni_continuum'
  | 'unwritten_margin_clear'
  | 'fifth_axis_sovereign'
  | 'folded_canvas_clear'
  | 'boss_vanquisher'
  | 'boss_rush_champion'
  | 'sanctuary_collector'
  | 'hard_precision';

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'prismatic';

export type AchievementCategory =
  | 'milestone'
  | 'collection'
  | 'mastery'
  | 'journey';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  tier: AchievementTier;
  category: AchievementCategory;
  targetProgress?: number;
  progressUnit?: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_death',
    title: 'First Death',
    description:
      'Fall once beyond Flat Town’s edge—every fracture teaches the geometry.',
    tier: 'bronze',
    category: 'milestone',
  },
  {
    id: 'first_lumen',
    title: 'First Light',
    description: 'Collect your first 3D Lumen crystal across the planes.',
    tier: 'bronze',
    category: 'collection',
    targetProgress: 1,
    progressUnit: 'Lumen',
  },
  {
    id: 'lumen_25',
    title: 'Prism Keeper',
    description: 'Gather 25 Lumens along your ascent toward higher axes.',
    tier: 'silver',
    category: 'collection',
    targetProgress: 25,
    progressUnit: 'Lumens',
  },
  {
    id: 'hundredth_lumen',
    title: '100th Lumen Collected',
    description: 'Collect 100 Lumens across all dimensions.',
    tier: 'prismatic',
    category: 'collection',
    targetProgress: 100,
    progressUnit: 'Lumens',
  },
  {
    id: 'perfect_chapter_clear',
    title: 'Perfect Chapter Clear',
    description: 'Complete any 2D level or trial without a single death.',
    tier: 'gold',
    category: 'mastery',
  },
  {
    id: 'five_perfect_clears',
    title: 'Unbroken Trajectory',
    description: 'Earn 5 Perfect Chapter Clears with zero deaths.',
    tier: 'prismatic',
    category: 'mastery',
    targetProgress: 5,
    progressUnit: 'Clears',
  },
  {
    id: 'ink_disperser',
    title: 'Ink Disperser',
    description: 'Defeat or disperse 10 patrolling Ink-Blobs.',
    tier: 'silver',
    category: 'mastery',
    targetProgress: 10,
    progressUnit: 'Blobs',
  },
  {
    id: 'act1_clear',
    title: 'Beyond Flat Town',
    description: 'Clear Act I Level 12 and cross the Great Aperture into 3D.',
    tier: 'silver',
    category: 'journey',
  },
  {
    id: 'sanctuary_awakened',
    title: 'Face of The Creator',
    description: 'Complete the 3D Sanctuary and uncover the Fourth Dimension.',
    tier: 'gold',
    category: 'journey',
  },
  {
    id: 'act2_clear',
    title: 'Threshold of the Monarch',
    description: 'Complete all 15 Act II levels to confront the 4D Monarch.',
    tier: 'gold',
    category: 'journey',
  },
  {
    id: 'sovereign_ascension',
    title: 'Sovereign of Four Axes',
    description: 'Complete all 20 Act III Trials to earn the 4D Monarch’s Hyper-Ring.',
    tier: 'prismatic',
    category: 'journey',
  },
  {
    id: 'omni_continuum',
    title: 'Weaver of the Continuum',
    description: 'Complete all 25 Act IV Sovereign Domains to harmonize all four axes.',
    tier: 'prismatic',
    category: 'journey',
  },
  {
    id: 'unwritten_margin_clear',
    title: 'Across the Unwritten Margin',
    description: 'Complete all 12 Act V Anomalies and overcome Arch-Draftsman Null.',
    tier: 'prismatic',
    category: 'journey',
  },
  {
    id: 'fifth_axis_sovereign',
    title: 'Architect of the Fifth Axis',
    description: 'Complete all 12 Act VI Singularities to master the Fifth Axis Continuum.',
    tier: 'prismatic',
    category: 'journey',
  },
  {
    id: 'folded_canvas_clear',
    title: 'Master of the Folded Canvas',
    description: 'Complete all 8 Act VII Folds and bend the parchment across the Reader’s Margin.',
    tier: 'prismatic',
    category: 'journey',
  },
  {
    id: 'boss_vanquisher',
    title: 'Nullbreaker',
    description: 'Shatter all 4 dimensional boss seals across Acts V and VI.',
    tier: 'gold',
    category: 'mastery',
    targetProgress: 4,
    progressUnit: 'Bosses',
  },
  {
    id: 'boss_rush_champion',
    title: 'Omega Gauntlet Champion',
    description: 'Conquer all 4 wardens consecutively in the Omega Boss Rush Gauntlet.',
    tier: 'prismatic',
    category: 'mastery',
  },
  {
    id: 'sanctuary_collector',
    title: 'Sanctuary Skyrunner',
    description: 'Collect all 3 Prism Shards across the 3D Sanctuary Chrono-Course.',
    tier: 'gold',
    category: 'collection',
    targetProgress: 3,
    progressUnit: 'Shards',
  },
  {
    id: 'hard_precision',
    title: 'Iron Ink Discipline',
    description: 'Complete any 2D level or trial on Hard difficulty.',
    tier: 'gold',
    category: 'mastery',
  },
];

export function countCollectedLumens(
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

export interface AchievementEvalContext {
  clearedHardChapter?: boolean;
  completedBossRush?: boolean;
}

export function evaluateUnlockedAchievements(
  progress: JourneyProgress,
  ctx: AchievementEvalContext = {},
): AchievementId[] {
  const existing = progress.achievements ?? {};
  const lumensCount = countCollectedLumens(progress.collectedIds);
  const perfectCount = progress.perfectChapterIds?.length ?? 0;
  const completedIds = new Set(progress.completedChapterIds ?? []);
  const blobsDefeated = progress.inkBlobsDefeated ?? 0;

  const newlyUnlocked: AchievementId[] = [];
  const check = (id: AchievementId, condition: boolean) => {
    if (!existing[id] && condition) {
      newlyUnlocked.push(id);
    }
  };

  check('first_death', progress.deaths >= 1);
  check('first_lumen', lumensCount >= 1);
  check('lumen_25', lumensCount >= 25);
  check('hundredth_lumen', lumensCount >= 100);
  check('perfect_chapter_clear', perfectCount >= 1);
  check('five_perfect_clears', perfectCount >= 5);
  check('ink_disperser', blobsDefeated >= 10);
  check('act1_clear', completedIds.has(11));
  check('sanctuary_awakened', completedIds.has(SANCTUARY_STAGE_INDEX));
  check('act2_clear', completedIds.has(27));
  check('sovereign_ascension', completedIds.has(47));
  check('omni_continuum', completedIds.has(72));
  check('unwritten_margin_clear', completedIds.has(84));
  check('fifth_axis_sovereign', completedIds.has(96));
  check('folded_canvas_clear', completedIds.has(MAX_STAGE_INDEX));
  check(
    'boss_vanquisher',
    [78, 84, 90, 96].every((id) => completedIds.has(id)),
  );
  check(
    'boss_rush_champion',
    Boolean(ctx.completedBossRush) ||
      (typeof progress.bossRushBestMs === 'number' && progress.bossRushBestMs > 0),
  );
  check('sanctuary_collector', (progress.sanctuaryShards?.length ?? 0) >= 3);
  check('hard_precision', Boolean(ctx.clearedHardChapter));

  return newlyUnlocked;
}

export function getAchievementProgressValue(
  def: AchievementDef,
  progress: JourneyProgress,
): { current: number; target: number } | null {
  if (!def.targetProgress) return null;
  const lumensCount = countCollectedLumens(progress.collectedIds);
  const isUnlocked = Boolean(progress.achievements?.[def.id]);

  let current = 0;
  switch (def.id) {
    case 'first_lumen':
    case 'lumen_25':
    case 'hundredth_lumen':
      current = lumensCount;
      break;
    case 'five_perfect_clears':
      current = progress.perfectChapterIds?.length ?? 0;
      break;
    case 'ink_disperser':
      current = progress.inkBlobsDefeated ?? 0;
      break;
    case 'boss_vanquisher':
      current = [78, 84, 90, 96].filter((id) =>
        (progress.completedChapterIds ?? []).includes(id),
      ).length;
      break;
    case 'sanctuary_collector':
      current = progress.sanctuaryShards?.length ?? 0;
      break;
    default:
      current = isUnlocked ? def.targetProgress : 0;
      break;
  }

  if (isUnlocked) {
    current = Math.max(current, def.targetProgress);
  }

  return {
    current: Math.min(def.targetProgress, current),
    target: def.targetProgress,
  };
}

export function getAchievementById(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
