import { CHAPTERS } from './levels.ts';
import type { ChapterDef } from './types.ts';

export type BossRushModifier = 'none' | 'glass_ink' | 'hyper_pace' | 'folded_arena';

export interface BossRushStageEntry {
  order: number;
  chapterIndex: number;
  name: string;
  title: string;
  parSplitMs: number;
  chapter: ChapterDef;
}

export interface BossRushModifierInfo {
  id: BossRushModifier;
  label: string;
  tag: string;
  description: string;
}

// Boss encounters reside at Act V-6 (78), Act V-12 (84), Act VI-6 (90), and Act VI-12 (96)
export const BOSS_RUSH_CHAPTER_INDICES = [78, 84, 90, 96] as const;

const PAR_SPLITS_MS = [24000, 32000, 28000, 38000] as const;

export const BOSS_RUSH_STAGES: BossRushStageEntry[] = BOSS_RUSH_CHAPTER_INDICES.map(
  (idx, order) => {
    const ch = CHAPTERS.find((c) => c.index === idx) ?? CHAPTERS[CHAPTERS.length - 1];
    return {
      order: order + 1,
      chapterIndex: ch.index,
      name: ch.bossEncounter?.name ?? ch.title,
      title: ch.bossEncounter?.title ?? ch.subtitle,
      parSplitMs: PAR_SPLITS_MS[order] ?? 30000,
      chapter: ch,
    };
  },
);

export const BOSS_RUSH_MODIFIERS: BossRushModifierInfo[] = [
  {
    id: 'none',
    label: 'Standard Gauntlet',
    tag: 'Classic',
    description: 'Fight all 4 dimensional wardens back-to-back under official rules.',
  },
  {
    id: 'glass_ink',
    label: 'Glass Ink',
    tag: 'High Stakes',
    description: 'Aegis shields will not block boss projectiles or ink impacts.',
  },
  {
    id: 'hyper_pace',
    label: 'Hyper Pace',
    tag: '1.28x Tempo',
    description: 'Boss cycles and moving decks run 28% faster while Dot gains +8% stride.',
  },
  {
    id: 'folded_arena',
    label: 'Folded Arena',
    tag: 'Canvas Fold',
    description: 'Injects a live central Fold Crease across every boss chamber.',
  },
];

export function getBossRushMedal(totalMs: number): {
  tier: 'gold' | 'silver' | 'bronze' | 'clear';
  label: string;
  color: string;
} {
  if (totalMs <= 110_000) {
    return { tier: 'gold', label: 'Gold Sovereign', color: '#FDE047' };
  }
  if (totalMs <= 150_000) {
    return { tier: 'silver', label: 'Silver Prism', color: '#E2E8F0' };
  }
  if (totalMs <= 210_000) {
    return { tier: 'bronze', label: 'Bronze Seal', color: '#FDBA74' };
  }
  return { tier: 'clear', label: 'Gauntlet Clear', color: '#38BDF8' };
}

export function formatSplitMs(ms: number): string {
  const safe = Math.max(0, ms);
  const mins = Math.floor(safe / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  const centis = Math.floor((safe % 1000) / 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}
