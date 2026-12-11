import type {
  AnomalyPortalDef,
  ChapterDef,
  ChapterTheme,
  CheckpointDef,
  CollectibleDef,
  EnemyDef,
  FoldCreaseDef,
  HazardDef,
  JumpCrystalDef,
  LoreBeaconDef,
  NpcDef,
  PlatformDef,
  PowerUpDef,
  SwitchDef,
} from './types.ts';

export const THEME_ACT7_ORIGAMI: ChapterTheme = {
  bgTop: '#F4EFE6',
  bgBottom: '#E6DEC8',
  gridColor: 'rgba(30, 41, 59, 0.08)',
  inkPrimary: '#1E293B',
  inkSecondary: '#475569',
  platformFill: '#1E293B',
  platformStroke: '#D97706',
  accent: '#0EA5E9',
  dotColor: '#0F172A',
  dotEyeColor: '#F8FAFC',
  dotGlow: 'rgba(14, 165, 233, 0.34)',
  hazardColor: '#DC2626',
  depthHint: 3.4,
  isLightBg: true,
};

export const THEME_ACT7_TWILIGHT_FOLD: ChapterTheme = {
  bgTop: '#0B1324',
  bgBottom: '#192844',
  gridColor: 'rgba(148, 163, 184, 0.11)',
  inkPrimary: '#F8FAFC',
  inkSecondary: '#CBD5E1',
  platformFill: '#1E293B',
  platformStroke: '#38BDF8',
  accent: '#F59E0B',
  dotColor: '#FFFBEB',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(56, 189, 248, 0.45)',
  hazardColor: '#FB7185',
  depthHint: 3.55,
  isLightBg: false,
};

export const THEME_ACT7_GILDED_MARGIN: ChapterTheme = {
  bgTop: '#140C1F',
  bgBottom: '#2B1B3D',
  gridColor: 'rgba(251, 191, 36, 0.12)',
  inkPrimary: '#FFFBEB',
  inkSecondary: '#FDE68A',
  platformFill: '#241838',
  platformStroke: '#FBBF24',
  accent: '#34D399',
  dotColor: '#FFFFFF',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(251, 191, 36, 0.65)',
  hazardColor: '#FB7185',
  depthHint: 3.7,
  isLightBg: false,
};

const NPC_PAPER_SAGE: Omit<NpcDef, 'x' | 'y'> = {
  id: 'npc_origami_sage',
  name: 'Vellum',
  role: 'Keeper of the Folded Canvas',
  shape: 'triangle',
  color: '#0EA5E9',
  lines: [
    {
      speaker: 'Vellum',
      text: 'Even after five axes align, wide margins remain—tears in the sheet too vast for any leap.',
    },
    {
      speaker: 'Vellum',
      text: 'Press C (or tap Fold) along glowing Crease Zones to fold the paper itself, snapping distant shores together.',
    },
    {
      speaker: 'Vellum',
      text: 'Remember: unfold the sheet when you wish to drop into hidden crease pockets for switches and Lumens!',
    },
  ],
};

const NPC_CANVAS_CHORUS: Omit<NpcDef, 'x' | 'y'> = {
  id: 'npc_canvas_chorus',
  name: 'The Continuum Weaver',
  role: 'Architects of All Seven Acts',
  shape: 'arc',
  color: '#FBBF24',
  lines: [
    {
      speaker: 'The Creator',
      text: 'From a lonely square in Flat Town to folding the very parchment of the world—you have rewritten what space can mean.',
    },
    {
      speaker: 'The 4D Monarch',
      text: 'Every axis bends cleanly in your hands, Sovereign Dot. Beyond this final folded gate, the entire Continuum stands open.',
    },
  ],
};

const ACT7_TITLES = [
  'The First Crease',
  'Origami Crossing',
  'Pocketed Switches',
  'Twin Seam Waltz',
  'Phase & Fold',
  'Vertical Origami',
  'Creased Gauntlet',
  'The Reader’s Margin',
] as const;

const ACT7_ATMOSPHERES = [
  'Crisp vellum folds smoothly along azure guidelines, pulling distant ledges flush.',
  'Sunlit parchment bridges snap closed over deep canyon voids with a single fold.',
  'Hidden switches rest inside unfolded pockets—uncrease the sheet to claim them.',
  'Two alternating crease lines weave rhythmic stepping stones across open ink.',
  'Cobalt and copper phase decks intertwine with folding paper seams.',
  'Gravity twists sideways as origami walls collapse beneath high sky vaults.',
  'Sentinels and saw-orbs vanish inside sealed creases when timed with precision.',
  'Golden seams bind every dimension together at the edge of the Reader’s Margin.',
] as const;

function coin(id: string, x: number, y: number): CollectibleDef {
  return { id, x, y, kind: 'coin', points: 25 };
}

function prism(id: string, x: number, y: number): CollectibleDef {
  return { id, x, y, kind: 'prism', points: 50 };
}

function lumen(id: string, x: number, y: number): CollectibleDef {
  return { id, x, y, kind: 'lumen', points: 100 };
}

export function buildAct7FoldStage(foldNum: number): ChapterDef {
  const index = 96 + foldNum; // 97..104
  const tag = `a7_f${foldNum}`;
  const theme =
    foldNum <= 3
      ? THEME_ACT7_ORIGAMI
      : foldNum <= 6
        ? THEME_ACT7_TWILIGHT_FOLD
        : THEME_ACT7_GILDED_MARGIN;

  const visualArchetype: ChapterDef['visualArchetype'] =
    foldNum <= 3 ? 1 : foldNum <= 6 ? 9 : 10;

  let worldWidth = 2850;
  const worldHeight = 760;
  let spawn = { x: 90, y: 500 };
  let portal = { x: 2660, y: 470, isGreatAperture: foldNum === 8 };

  const platforms: PlatformDef[] = [];
  const switches: SwitchDef[] = [];
  const hazards: HazardDef[] = [];
  const enemies: EnemyDef[] = [];
  const collectibles: CollectibleDef[] = [];
  const powerUps: PowerUpDef[] = [];
  const jumpCrystals: JumpCrystalDef[] = [];
  const checkpoints: CheckpointDef[] = [];
  const npcs: NpcDef[] = [];
  const loreBeacons: LoreBeaconDef[] = [];
  const foldCreases: FoldCreaseDef[] = [];
  const anomalyPortals: AnomalyPortalDef[] = [];

  if (foldNum === 1) {
    worldWidth = 2600;
    portal = { x: 2420, y: 470, isGreatAperture: false };
    platforms.push(
      { id: `${tag}_p1`, x: 0, y: 540, w: 460, h: 120, kind: 'solid' },
      { id: `${tag}_p2`, x: 800, y: 540, w: 460, h: 120, kind: 'solid' },
      { id: `${tag}_p2_pocket`, x: 570, y: 615, w: 120, h: 24, kind: 'solid' },
      { id: `${tag}_p3`, x: 1620, y: 500, w: 380, h: 120, kind: 'solid' },
      { id: `${tag}_p4`, x: 2240, y: 520, w: 360, h: 140, kind: 'solid' },
    );
    foldCreases.push(
      { id: `${tag}_fc1`, x1: 460, x2: 800, label: 'Crease I' },
      { id: `${tag}_fc2`, x1: 1260, x2: 1620, label: 'Crease II' },
      { id: `${tag}_fc3`, x1: 2000, x2: 2240, label: 'Crease III' },
    );
    npcs.push({ ...NPC_PAPER_SAGE, x: 220, y: 540 });
    loreBeacons.push({
      id: `${tag}_b1`,
      x: 380,
      y: 485,
      text: 'Press C (or tap Fold) to snap Crease I shut and walk straight across the void.',
    });
    checkpoints.push({ id: `${tag}_cp1`, x: 1020, y: 540 });
    hazards.push({
      id: `${tag}_h1`,
      kind: 'spikes',
      x: 1380,
      y: 620,
      w: 120,
      h: 20,
      direction: 'up',
    });
    collectibles.push(
      coin(`${tag}_c1`, 330, 495),
      lumen(`${tag}_l1`, 630, 565),
      coin(`${tag}_c2`, 940, 495),
      prism(`${tag}_pr1`, 1790, 445),
      lumen(`${tag}_l2`, 2120, 420),
    );
  } else if (foldNum === 2) {
    worldWidth = 2780;
    portal = { x: 2580, y: 410, isGreatAperture: false };
    platforms.push(
      { id: `${tag}_p1`, x: 0, y: 550, w: 420, h: 120, kind: 'solid' },
      { id: `${tag}_p2`, x: 780, y: 500, w: 380, h: 120, kind: 'solid' },
      { id: `${tag}_p3`, x: 1500, y: 460, w: 320, h: 120, kind: 'solid' },
      {
        id: `${tag}_p3_move`,
        x: 1860,
        y: 470,
        w: 140,
        h: 22,
        kind: 'moving',
        moveX: 90,
        speed: 1.5,
      },
      { id: `${tag}_p4`, x: 2380, y: 460, w: 400, h: 160, kind: 'solid' },
    );
    foldCreases.push(
      { id: `${tag}_fc1`, x1: 420, x2: 780, label: 'Canyon Seam' },
      { id: `${tag}_fc2`, x1: 1160, x2: 1500, label: 'High Seam' },
      { id: `${tag}_fc3`, x1: 2080, x2: 2380, label: 'Apex Seam' },
    );
    enemies.push({
      id: `${tag}_e1`,
      kind: 'ink_blob',
      x: 920,
      y: 500,
      minX: 810,
      maxX: 1120,
      speed: 85,
    });
    hazards.push({
      id: `${tag}_h1`,
      kind: 'saw_orb',
      x: 1320,
      y: 440,
      w: 36,
      h: 36,
      moveY: 75,
      speed: 2.1,
      radius: 18,
    });
    checkpoints.push({ id: `${tag}_cp1`, x: 1640, y: 460 });
    jumpCrystals.push({ id: `${tag}_jc1`, x: 2230, y: 400 });
    collectibles.push(
      coin(`${tag}_c1`, 280, 505),
      lumen(`${tag}_l1`, 600, 410),
      coin(`${tag}_c2`, 980, 445),
      prism(`${tag}_pr1`, 1660, 400),
      lumen(`${tag}_l2`, 2460, 410),
    );
  } else if (foldNum === 3) {
    worldWidth = 2900;
    portal = { x: 2700, y: 450, isGreatAperture: false };
    platforms.push(
      { id: `${tag}_p1`, x: 0, y: 540, w: 400, h: 120, kind: 'solid' },
      { id: `${tag}_pocket_ledge`, x: 540, y: 610, w: 160, h: 26, kind: 'solid' },
      { id: `${tag}_p2`, x: 820, y: 540, w: 420, h: 120, kind: 'solid' },
      {
        id: `${tag}_gate1`,
        x: 1170,
        y: 380,
        w: 28,
        h: 160,
        kind: 'gate',
        activeOffsetY: -170,
      },
      { id: `${tag}_p3`, x: 1600, y: 500, w: 360, h: 120, kind: 'solid' },
      { id: `${tag}_pocket2`, x: 2090, y: 590, w: 140, h: 24, kind: 'solid' },
      { id: `${tag}_p4`, x: 2380, y: 500, w: 520, h: 140, kind: 'solid' },
    );
    foldCreases.push(
      { id: `${tag}_fc1`, x1: 400, x2: 820, label: 'Switch Pocket' },
      { id: `${tag}_fc2`, x1: 1240, x2: 1600, label: 'Vault Seam' },
      { id: `${tag}_fc3`, x1: 1960, x2: 2380, label: 'Inner Pocket' },
    );
    switches.push({
      id: `${tag}_sw1`,
      x: 620,
      y: 610,
      targetPlatformId: `${tag}_gate1`,
      kind: 'switch',
      label: 'Gate Seal',
    });
    loreBeacons.push({
      id: `${tag}_b1`,
      x: 340,
      y: 485,
      text: 'Unfold to drop onto the pocket ledge and flip the Gate Seal—then fold back out!',
    });
    checkpoints.push({ id: `${tag}_cp1`, x: 1700, y: 500 });
    powerUps.push({ id: `${tag}_pu1`, x: 1000, y: 495, kind: 'feather', duration: 9 });
    collectibles.push(
      coin(`${tag}_c1`, 260, 495),
      lumen(`${tag}_l1`, 620, 560),
      coin(`${tag}_c2`, 1780, 450),
      lumen(`${tag}_l2`, 2160, 540),
    );
  } else if (foldNum === 4) {
    worldWidth = 3050;
    portal = { x: 2860, y: 410, isGreatAperture: false };
    platforms.push(
      { id: `${tag}_p1`, x: 0, y: 540, w: 380, h: 120, kind: 'solid' },
      { id: `${tag}_p2`, x: 740, y: 500, w: 280, h: 120, kind: 'solid' },
      { id: `${tag}_p3`, x: 1400, y: 460, w: 300, h: 120, kind: 'solid' },
      {
        id: `${tag}_p3_sp`,
        x: 1580,
        y: 444,
        w: 64,
        h: 16,
        kind: 'spring',
      },
      { id: `${tag}_p4`, x: 2080, y: 410, w: 300, h: 120, kind: 'solid' },
      { id: `${tag}_p5`, x: 2680, y: 460, w: 370, h: 140, kind: 'solid' },
    );
    foldCreases.push(
      { id: `${tag}_fc1`, x1: 380, x2: 740 },
      { id: `${tag}_fc2`, x1: 1020, x2: 1400 },
      { id: `${tag}_fc3`, x1: 1700, x2: 2080 },
      { id: `${tag}_fc4`, x1: 2380, x2: 2680 },
    );
    enemies.push(
      {
        id: `${tag}_e1`,
        kind: 'void_sentinel',
        x: 1210,
        y: 420,
        minX: 1120,
        maxX: 1320,
        speed: 95,
      },
      {
        id: `${tag}_e2`,
        kind: 'ink_blob',
        x: 2220,
        y: 410,
        minX: 2110,
        maxX: 2350,
        speed: 105,
      },
    );
    hazards.push({
      id: `${tag}_h1`,
      kind: 'pulse_barrier',
      x: 1860,
      y: 300,
      w: 18,
      h: 190,
      cycleDuration: 2.6,
      activeDuration: 1.1,
    });
    checkpoints.push({ id: `${tag}_cp1`, x: 1480, y: 460 });
    collectibles.push(
      coin(`${tag}_c1`, 560, 440),
      lumen(`${tag}_l1`, 1210, 355),
      prism(`${tag}_pr1`, 1880, 350),
      lumen(`${tag}_l2`, 2530, 360),
    );
  } else if (foldNum === 5) {
    worldWidth = 3100;
    portal = { x: 2900, y: 430, isGreatAperture: false };
    platforms.push(
      { id: `${tag}_p1`, x: 0, y: 540, w: 380, h: 120, kind: 'solid' },
      { id: `${tag}_pa1`, x: 430, y: 500, w: 140, h: 24, kind: 'phase_a' },
      { id: `${tag}_pb1`, x: 610, y: 470, w: 140, h: 24, kind: 'phase_b' },
      { id: `${tag}_p2`, x: 860, y: 500, w: 340, h: 120, kind: 'solid' },
      { id: `${tag}_pa2`, x: 1320, y: 470, w: 150, h: 24, kind: 'phase_a' },
      { id: `${tag}_p3`, x: 1720, y: 480, w: 340, h: 120, kind: 'solid' },
      { id: `${tag}_pb2`, x: 2180, y: 450, w: 150, h: 24, kind: 'phase_b' },
      { id: `${tag}_p4`, x: 2620, y: 480, w: 480, h: 140, kind: 'solid' },
    );
    foldCreases.push(
      { id: `${tag}_fc1`, x1: 1200, x2: 1720, label: 'Phase Crease' },
      { id: `${tag}_fc2`, x1: 2060, x2: 2620, label: 'Twin Seam' },
    );
    checkpoints.push({ id: `${tag}_cp1`, x: 1020, y: 500 });
    enemies.push({
      id: `${tag}_e1`,
      kind: 'void_sentinel',
      x: 1890,
      y: 380,
      minX: 1760,
      maxX: 2020,
      speed: 110,
    });
    collectibles.push(
      coin(`${tag}_c1`, 500, 445),
      lumen(`${tag}_l1`, 1395, 415),
      prism(`${tag}_pr1`, 1880, 425),
      lumen(`${tag}_l2`, 2255, 395),
    );
  } else if (foldNum === 6) {
    worldWidth = 3150;
    portal = { x: 2940, y: 260, isGreatAperture: false };
    platforms.push(
      { id: `${tag}_p1`, x: 0, y: 560, w: 420, h: 120, kind: 'solid' },
      { id: `${tag}_p2`, x: 800, y: 520, w: 360, h: 120, kind: 'solid' },
      { id: `${tag}_wall1`, x: 1130, y: 200, w: 34, h: 320, kind: 'solid' },
      { id: `${tag}_ceil1`, x: 1164, y: 180, w: 680, h: 34, kind: 'solid' },
      { id: `${tag}_p3`, x: 1960, y: 490, w: 380, h: 120, kind: 'solid' },
      { id: `${tag}_p4`, x: 2640, y: 310, w: 510, h: 140, kind: 'solid' },
      { id: `${tag}_ceil2`, x: 2480, y: 120, w: 670, h: 34, kind: 'solid' },
    );
    foldCreases.push(
      { id: `${tag}_fc1`, x1: 420, x2: 800, label: 'Approach Seam' },
      { id: `${tag}_fc2`, x1: 2340, x2: 2640, label: 'Summit Seam' },
    );
    anomalyPortals.push(
      {
        id: `${tag}_ap1`,
        x: 1030,
        y: 455,
        rotateDir: 'cw',
        label: '90° Wall Turn',
      },
      {
        id: `${tag}_ap2`,
        x: 1740,
        y: 265,
        rotateDir: 'ccw',
        label: 'Floor Restore',
      },
    );
    checkpoints.push({ id: `${tag}_cp1`, x: 2050, y: 490 });
    jumpCrystals.push({ id: `${tag}_jc1`, x: 2490, y: 380 });
    collectibles.push(
      coin(`${tag}_c1`, 610, 470),
      lumen(`${tag}_l1`, 1440, 260),
      prism(`${tag}_pr1`, 2120, 435),
      lumen(`${tag}_l2`, 2780, 240),
    );
  } else if (foldNum === 7) {
    worldWidth = 3250;
    portal = { x: 3040, y: 440, isGreatAperture: false };
    platforms.push(
      { id: `${tag}_p1`, x: 0, y: 550, w: 360, h: 120, kind: 'solid' },
      { id: `${tag}_p2`, x: 720, y: 510, w: 300, h: 120, kind: 'conveyor', conveyorSpeed: 120 },
      { id: `${tag}_p3`, x: 1420, y: 470, w: 340, h: 120, kind: 'solid' },
      { id: `${tag}_pa1`, x: 1820, y: 440, w: 140, h: 24, kind: 'phase_a' },
      { id: `${tag}_p4`, x: 2260, y: 470, w: 300, h: 120, kind: 'solid' },
      { id: `${tag}_p5`, x: 2860, y: 490, w: 390, h: 150, kind: 'solid' },
    );
    foldCreases.push(
      { id: `${tag}_fc1`, x1: 360, x2: 720 },
      { id: `${tag}_fc2`, x1: 1020, x2: 1420 },
      { id: `${tag}_fc3`, x1: 1980, x2: 2260 },
      { id: `${tag}_fc4`, x1: 2560, x2: 2860 },
    );
    hazards.push(
      {
        id: `${tag}_h1`,
        kind: 'saw_orb',
        x: 540,
        y: 470,
        w: 40,
        h: 40,
        moveY: 80,
        speed: 2.3,
        radius: 20,
      },
      {
        id: `${tag}_h2`,
        kind: 'pulse_barrier',
        x: 1590,
        y: 300,
        w: 18,
        h: 170,
        cycleDuration: 2.2,
        activeDuration: 1.0,
      },
    );
    enemies.push({
      id: `${tag}_e1`,
      kind: 'rift_stalker',
      x: 2400,
      y: 470,
      minX: 2290,
      maxX: 2530,
      speed: 115,
      dashSpeed: 280,
    });
    checkpoints.push({ id: `${tag}_cp1`, x: 1490, y: 470 });
    powerUps.push({ id: `${tag}_pu1`, x: 860, y: 465, kind: 'shield', duration: 10 });
    collectibles.push(
      coin(`${tag}_c1`, 870, 445),
      lumen(`${tag}_l1`, 1220, 410),
      prism(`${tag}_pr1`, 1890, 385),
      lumen(`${tag}_l2`, 2710, 400),
    );
  } else {
    // Fold 8: The Reader's Margin (Act VII Finale)
    worldWidth = 3400;
    portal = { x: 3200, y: 410, isGreatAperture: true };
    platforms.push(
      { id: `${tag}_p1`, x: 0, y: 550, w: 380, h: 120, kind: 'solid' },
      { id: `${tag}_pocket1`, x: 520, y: 615, w: 140, h: 24, kind: 'solid' },
      { id: `${tag}_p2`, x: 780, y: 500, w: 340, h: 120, kind: 'solid' },
      {
        id: `${tag}_gate1`,
        x: 1070,
        y: 340,
        w: 28,
        h: 160,
        kind: 'gate',
        activeOffsetY: -170,
      },
      { id: `${tag}_pa1`, x: 1460, y: 460, w: 140, h: 24, kind: 'phase_a' },
      { id: `${tag}_pb1`, x: 1640, y: 430, w: 140, h: 24, kind: 'phase_b' },
      { id: `${tag}_p3`, x: 1900, y: 460, w: 380, h: 120, kind: 'solid' },
      { id: `${tag}_p4`, x: 2620, y: 460, w: 780, h: 150, kind: 'solid' },
    );
    foldCreases.push(
      { id: `${tag}_fc1`, x1: 380, x2: 780, label: 'Origin Seam' },
      { id: `${tag}_fc2`, x1: 1120, x2: 1440, label: 'Chorus Seam' },
      { id: `${tag}_fc3`, x1: 2280, x2: 2620, label: 'Reader’s Seam' },
    );
    switches.push({
      id: `${tag}_sw1`,
      x: 590,
      y: 615,
      targetPlatformId: `${tag}_gate1`,
      kind: 'switch',
      label: 'Margin Seal',
    });
    npcs.push({ ...NPC_CANVAS_CHORUS, x: 2960, y: 460 });
    checkpoints.push(
      { id: `${tag}_cp1`, x: 910, y: 500 },
      { id: `${tag}_cp2`, x: 2040, y: 460 },
    );
    enemies.push({
      id: `${tag}_e1`,
      kind: 'void_sentinel',
      x: 2090,
      y: 365,
      minX: 1930,
      maxX: 2250,
      speed: 125,
    });
    hazards.push({
      id: `${tag}_h1`,
      kind: 'saw_orb',
      x: 2450,
      y: 420,
      w: 42,
      h: 42,
      moveY: 85,
      speed: 2.5,
      radius: 21,
    });
    powerUps.push({ id: `${tag}_pu1`, x: 2740, y: 415, kind: 'speed', duration: 8 });
    collectibles.push(
      coin(`${tag}_c1`, 240, 505),
      lumen(`${tag}_l1`, 590, 565),
      prism(`${tag}_pr1`, 1530, 405),
      coin(`${tag}_c2`, 2090, 415),
      lumen(`${tag}_l2`, 2450, 355),
    );
  }

  return {
    index,
    act: 7,
    stageKind: 'fold',
    stageNumber: foldNum,
    stageTotal: 8,
    difficultyTier: foldNum <= 3 ? 'Creased' : foldNum <= 6 ? 'Origami' : 'Apex Fold',
    visualArchetype,
    roman: `VII-${foldNum}`,
    title: ACT7_TITLES[foldNum - 1],
    subtitle: `Fold ${foldNum} of 8 · Canvas Folding`,
    atmosphere: ACT7_ATMOSPHERES[foldNum - 1],
    actLabel: 'Act VII · The Folded Canvas',
    trialRange: `Fold ${foldNum} of 8`,
    worldWidth,
    worldHeight,
    spawn,
    portal,
    abilities: {
      doubleJump: true,
      phaseShift: true,
      canvasFold: true,
      echoClone: foldNum >= 6,
      inkCast: foldNum >= 7,
      gravityRotate: foldNum === 6,
    },
    theme,
    platforms,
    switches,
    hazards,
    enemies,
    collectibles,
    powerUps,
    jumpCrystals,
    checkpoints,
    npcs,
    loreBeacons,
    foldCreases,
    anomalyPortals: anomalyPortals.length > 0 ? anomalyPortals : undefined,
  };
}
