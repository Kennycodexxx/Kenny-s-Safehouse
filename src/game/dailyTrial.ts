import {
  THEME_ACT7_GILDED_MARGIN,
  THEME_ACT7_ORIGAMI,
  THEME_ACT7_TWILIGHT_FOLD,
} from './act7Builders.ts';
import { getTodayDateKey } from './dailyQuests.ts';
import type {
  ChapterDef,
  ChapterTheme,
  CheckpointDef,
  CollectibleDef,
  EnemyDef,
  FoldCreaseDef,
  HazardDef,
  JumpCrystalDef,
  PlatformDef,
  PowerUpDef,
} from './types.ts';

export interface DailyTrialDefinition {
  dateKey: string;
  stageKey: string;
  title: string;
  subtitle: string;
  modifierLabel: string;
  parTimeMs: number;
  chapter: ChapterDef;
}

export function isValidDateKey(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val);
}

function hashDateSeed(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DAILY_ADJECTIVES = [
  'Origami',
  'Prismatic',
  'Tesseract',
  'Sovereign',
  'Twilight',
  'Obsidian',
  'Aether',
  'Vellum',
];

const DAILY_NOUNS = [
  'Gauntlet',
  'Crossing',
  'Aperture',
  'Reliquary',
  'Cantilever',
  'Meridian',
  'Crease',
  'Vector',
];

export function getDailyTrialDefinition(
  dateKey: string = getTodayDateKey(),
): DailyTrialDefinition {
  const safeKey = isValidDateKey(dateKey) ? dateKey : getTodayDateKey();
  const rng = mulberry32(hashDateSeed(safeKey));

  const themes: ChapterTheme[] = [
    THEME_ACT7_ORIGAMI,
    THEME_ACT7_TWILIGHT_FOLD,
    THEME_ACT7_GILDED_MARGIN,
  ];
  const themeIdx = Math.floor(rng() * themes.length);
  const theme = themes[themeIdx];
  const useFold = rng() > 0.25;
  const usePhase = rng() > 0.3;

  const adj = DAILY_ADJECTIVES[Math.floor(rng() * DAILY_ADJECTIVES.length)];
  const noun = DAILY_NOUNS[Math.floor(rng() * DAILY_NOUNS.length)];
  const title = `Daily Remix · ${adj} ${noun}`;

  const platforms: PlatformDef[] = [];
  const hazards: HazardDef[] = [];
  const enemies: EnemyDef[] = [];
  const collectibles: CollectibleDef[] = [];
  const foldCreases: FoldCreaseDef[] = [];
  const checkpoints: CheckpointDef[] = [];
  const jumpCrystals: JumpCrystalDef[] = [];
  const powerUps: PowerUpDef[] = [];

  // Starting sanctuary deck
  platforms.push({
    id: `dt_${safeKey}_start`,
    x: 40,
    y: 540,
    w: 250,
    h: 32,
    kind: 'solid',
  });

  let cursorX = 340;
  let cursorY = 500;
  const segmentCount = 7;

  for (let s = 0; s < segmentCount; s++) {
    const gap = Math.round(75 + rng() * 65);
    const segW = Math.round(170 + rng() * 90);

    // Insert a Fold Crease zone on segment 2 and optionally segment 5
    if (useFold && (s === 2 || s === 5)) {
      const creaseW = Math.round(180 + rng() * 60);
      foldCreases.push({
        id: `dt_${safeKey}_crease_${s}`,
        x1: cursorX,
        x2: cursorX + creaseW,
        label: s === 2 ? 'Fold Crease I' : 'Fold Crease II',
      });
      // Optional reward coin/lumen inside the crease pocket
      collectibles.push({
        id: `dt_${safeKey}_pocket_lumen_${s}`,
        x: cursorX + Math.round(creaseW * 0.5),
        y: cursorY - 20,
        kind: s === 2 ? 'lumen' : 'prism',
        points: s === 2 ? 100 : 50,
      });
      cursorX += creaseW + 30;
    } else {
      cursorX += gap;
    }

    const deltaY = Math.round((rng() - 0.52) * 110);
    cursorY = Math.max(300, Math.min(560, cursorY + deltaY));

    const roll = rng();
    const kind: PlatformDef['kind'] =
      usePhase && roll < 0.24
        ? 'phase_a'
        : usePhase && roll < 0.48
          ? 'phase_b'
          : roll < 0.68
            ? 'moving'
            : roll < 0.82
              ? 'conveyor'
              : 'solid';

    const plat: PlatformDef = {
      id: `dt_${safeKey}_plat_${s}`,
      x: cursorX,
      y: cursorY,
      w: segW,
      h: 26,
      kind,
    };
    if (kind === 'moving') {
      plat.moveX = rng() > 0.5 ? 65 : 0;
      plat.moveY = plat.moveX === 0 ? -55 : 0;
      plat.speed = 1.6;
    } else if (kind === 'conveyor') {
      plat.conveyorSpeed = rng() > 0.5 ? 125 : -95;
    }
    platforms.push(plat);

    // Mid-course checkpoint
    if (s === 3) {
      checkpoints.push({
        id: `dt_${safeKey}_cp`,
        x: cursorX + Math.round(segW * 0.5),
        y: cursorY,
        mount: 'floor',
      });
      powerUps.push({
        id: `dt_${safeKey}_pu`,
        x: cursorX + Math.round(segW * 0.25),
        y: cursorY - 40,
        kind: rng() > 0.5 ? 'speed' : 'shield',
        duration: 6,
      });
    }

    // Collectibles & balanced obstacles
    collectibles.push({
      id: `dt_${safeKey}_c_${s}`,
      x: cursorX + Math.round(segW * 0.5),
      y: cursorY - 42,
      kind: s === 6 ? 'lumen' : s % 2 === 0 ? 'coin' : 'prism',
      points: s === 6 ? 100 : s % 2 === 0 ? 25 : 50,
    });

    if (kind === 'solid' && segW >= 200 && s >= 1) {
      if (rng() > 0.5) {
        enemies.push({
          id: `dt_${safeKey}_enemy_${s}`,
          kind: 'ink_blob',
          x: cursorX + Math.round(segW * 0.5),
          y: cursorY,
          minX: cursorX + 24,
          maxX: cursorX + segW - 24,
          speed: 82 + Math.round(rng() * 35),
          radius: 14,
        });
      } else {
        hazards.push({
          id: `dt_${safeKey}_saw_${s}`,
          kind: 'saw_orb',
          x: cursorX + Math.round(segW * 0.5),
          y: cursorY - 95,
          w: 32,
          h: 32,
          radius: 16,
          moveX: 0,
          moveY: 60,
          speed: 2.1,
        });
      }
    }

    if (gap > 115) {
      jumpCrystals.push({
        id: `dt_${safeKey}_jc_${s}`,
        x: cursorX - Math.round(gap * 0.5),
        y: cursorY - 48,
      });
    }

    cursorX += segW;
  }

  // Final Portal Deck
  const goalX = cursorX + 95;
  const goalY = Math.max(320, Math.min(540, cursorY - 15));
  platforms.push({
    id: `dt_${safeKey}_goal`,
    x: goalX,
    y: goalY,
    w: 280,
    h: 32,
    kind: 'solid',
  });

  const worldWidth = goalX + 340;
  const portal = { x: goalX + 200, y: goalY - 48, isGreatAperture: true };
  const modifierParts = [
    useFold ? 'Canvas Fold' : 'Open Plane',
    usePhase ? 'Cobalt/Copper Phase' : 'Single Phase',
  ];
  const modifierLabel = modifierParts.join(' · ');
  const parTimeMs = 28000;

  const chapter: ChapterDef = {
    index: 9500,
    act: 7,
    stageKind: 'fold',
    stageNumber: 1,
    stageTotal: 1,
    difficultyTier: 'Daily Remix',
    visualArchetype: themeIdx === 0 ? 1 : themeIdx === 1 ? 9 : 10,
    roman: 'DAILY',
    title,
    subtitle: `${safeKey} · ${modifierLabel}`,
    atmosphere: `Seeded daily geometry for ${safeKey}. Beat the ${Math.round(parTimeMs / 1000)}s par and race the global ghost.`,
    actLabel: 'Daily Seeded Remix',
    trialRange: safeKey,
    worldWidth,
    worldHeight: 740,
    spawn: { x: 110, y: 492 },
    portal,
    abilities: {
      doubleJump: true,
      phaseShift: usePhase,
      canvasFold: useFold,
      gravityFlip: false,
      echoClone: false,
    },
    theme,
    platforms,
    switches: [],
    hazards,
    enemies,
    collectibles,
    powerUps,
    jumpCrystals,
    checkpoints,
    npcs: [],
    loreBeacons: [],
    foldCreases,
    isCustom: true,
    customSourceId: `daily_${safeKey}`,
  };

  return {
    dateKey: safeKey,
    stageKey: `daily:${safeKey}`,
    title,
    subtitle: `Seed ${safeKey} · ${modifierLabel}`,
    modifierLabel,
    parTimeMs,
    chapter,
  };
}
