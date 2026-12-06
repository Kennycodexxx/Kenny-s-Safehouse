import type {
  AnomalyPortalDef,
  BossEncounterConfig,
  ChapterDef,
  ChapterTheme,
  CheckpointDef,
  CollectibleDef,
  EnemyDef,
  GravityPrismDef,
  HazardDef,
  InkStreamDef,
  JumpCrystalDef,
  LoreBeaconDef,
  NpcDef,
  PlatformDef,
  PowerUpDef,
  SwitchDef,
  WhiteoutChaseConfig,
} from './types.ts';

export const THEME_ACT5_UNWRITTEN: ChapterTheme = {
  bgTop: '#F7F8FC',
  bgBottom: '#E3E8F2',
  gridColor: 'rgba(15, 23, 42, 0.08)',
  inkPrimary: '#0F172A',
  inkSecondary: '#475569',
  platformFill: '#0F172A',
  platformStroke: '#38BDF8',
  accent: '#E11D48',
  dotColor: '#0F172A',
  dotEyeColor: '#F8FAFC',
  dotGlow: 'rgba(225, 29, 72, 0.34)',
  hazardColor: '#E11D48',
  depthHint: 2.55,
  isLightBg: true,
};

export const THEME_ACT5_ERASED_GRID: ChapterTheme = {
  bgTop: '#10121C',
  bgBottom: '#1C1929',
  gridColor: 'rgba(248, 250, 252, 0.10)',
  inkPrimary: '#F8FAFC',
  inkSecondary: '#CBD5E1',
  platformFill: '#1E2436',
  platformStroke: '#F8FAFC',
  accent: '#FB7185',
  dotColor: '#FFFFFF',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(251, 113, 133, 0.55)',
  hazardColor: '#F43F5E',
  depthHint: 2.7,
  isLightBg: false,
};

export const THEME_ACT5_NULL_THRONE: ChapterTheme = {
  bgTop: '#07060D',
  bgBottom: '#1B1124',
  gridColor: 'rgba(244, 63, 94, 0.13)',
  inkPrimary: '#FFF1F2',
  inkSecondary: '#FDA4AF',
  platformFill: '#241432',
  platformStroke: '#FB7185',
  accent: '#FDE047',
  dotColor: '#FFFFFF',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(253, 224, 71, 0.62)',
  hazardColor: '#F43F5E',
  depthHint: 2.85,
  isLightBg: false,
};

export const THEME_ACT6_CHROMATIC: ChapterTheme = {
  bgTop: '#050A1F',
  bgBottom: '#111E45',
  gridColor: 'rgba(56, 189, 248, 0.13)',
  inkPrimary: '#F0F9FF',
  inkSecondary: '#BAE6FD',
  platformFill: '#142654',
  platformStroke: '#38BDF8',
  accent: '#34D399',
  dotColor: '#FFFBEB',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(52, 211, 153, 0.58)',
  hazardColor: '#FB7185',
  depthHint: 3.0,
  isLightBg: false,
};

export const THEME_ACT6_HARMONIC: ChapterTheme = {
  bgTop: '#041318',
  bgBottom: '#0C2D36',
  gridColor: 'rgba(52, 211, 153, 0.13)',
  inkPrimary: '#ECFDF5',
  inkSecondary: '#A7F3D0',
  platformFill: '#0F3742',
  platformStroke: '#34D399',
  accent: '#FBBF24',
  dotColor: '#FFFFFF',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(251, 191, 36, 0.62)',
  hazardColor: '#FB7185',
  depthHint: 3.15,
  isLightBg: false,
};

export const THEME_ACT6_OMEGA: ChapterTheme = {
  bgTop: '#090517',
  bgBottom: '#1E1142',
  gridColor: 'rgba(253, 224, 71, 0.16)',
  inkPrimary: '#FAF5FF',
  inkSecondary: '#FDE68A',
  platformFill: '#281754',
  platformStroke: '#FDE047',
  accent: '#22D3EE',
  dotColor: '#FFFFFF',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(253, 224, 71, 0.72)',
  hazardColor: '#FB7185',
  depthHint: 3.35,
  isLightBg: false,
};

const NPC_NULL_WARDEN: Omit<NpcDef, 'x' | 'y'> = {
  id: 'npc_null_warden',
  name: 'Arch-Draftsman Null',
  role: 'Keeper of the Unwritten Margin',
  shape: 'triangle',
  color: '#FB7185',
  lines: [
    {
      speaker: 'Arch-Draftsman Null',
      text: 'Four axes you crowned, little Dot—yet every line you drew stole space from the Blank Margin.',
    },
    {
      speaker: 'Dot',
      text: 'We didn’t erase anything. We gave Flat Town, depth, and the fourth axis a voice.',
    },
    {
      speaker: 'Arch-Draftsman Null',
      text: 'Then step into the margin where gravity flips, echoes linger, and ink must be cast by your own hand.',
    },
  ],
};

const NPC_FIFTH_CHORUS: Omit<NpcDef, 'x' | 'y'> = {
  id: 'npc_fifth_chorus',
  name: 'The Sovereign Chorus',
  role: 'The Creator · Aurelia · 4D Monarch',
  shape: 'arc',
  color: '#34D399',
  lines: [
    {
      speaker: 'The Creator',
      text: 'Dot, you turned Erasure itself into Revision—the Fifth Axis where worlds are rewritten instead of deleted.',
    },
    {
      speaker: 'Aurelia',
      text: 'Every Gravity Prism, Temporal Echo, and Ink-Stream now sings in one chromatic chord.',
    },
    {
      speaker: 'The 4D Monarch',
      text: 'Cross the Omega Continuum ahead and claim the Fifth-Axis Crown.',
    },
  ],
};

interface StageDraft {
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
  gravityPrisms: GravityPrismDef[];
  anomalyPortals?: AnomalyPortalDef[];
  inkStreams: InkStreamDef[];
  worldWidth: number;
  worldHeight: number;
  spawn: { x: number; y: number };
  portal: { x: number; y: number; isGreatAperture?: boolean };
  abilities: ChapterDef['abilities'];
  theme: ChapterTheme;
  whiteoutChase?: WhiteoutChaseConfig;
  bossEncounter?: BossEncounterConfig;
  portalLockedBySeals?: boolean;
  introLore?: string;
}

function makeFactory(pfx: string) {
  let uid = 0;
  let lumenCount = 0;
  const id = (tag: string) => `${pfx}_${tag}_${++uid}`;
  const lumen = (x: number, y: number): CollectibleDef => {
    lumenCount += 1;
    return {
      id: `lumen_${pfx}_${lumenCount}`,
      x,
      y,
      kind: 'lumen',
      points: 100,
    };
  };
  const coin = (x: number, y: number): CollectibleDef => ({
    id: id('coin'),
    x,
    y,
    kind: 'coin',
    points: 10,
  });
  const prism = (x: number, y: number): CollectibleDef => ({
    id: id('prism'),
    x,
    y,
    kind: 'prism',
    points: 25,
  });
  return { id, lumen, coin, prism };
}

function createAct5Draft(stageNum: number): StageDraft {
  const pfx = `a5_an${stageNum}`;
  const f = makeFactory(pfx);

  switch (stageNum) {
    // V-1: 90-Degree Anomaly Ink-Portals & Horizontal/Vertical Plane Traversal Intro
    case 1: {
      return {
        theme: THEME_ACT5_UNWRITTEN,
        worldWidth: 2300,
        worldHeight: 980,
        spawn: { x: 100, y: 740 },
        portal: { x: 2140, y: 720 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          gravityRotate: true,
          echoClone: false,
          inkCast: false,
        },
        introLore:
          'Act V Anomaly: Every Ink-Portal rotates gravity 90°! Climb vertical walls, walk across ceilings, and chain portals across horizontal and vertical planes.',
        platforms: [
          // 0° Floor start
          { id: f.id('floor'), x: 20, y: 780, w: 480, h: 40, kind: 'solid' },
          { id: f.id('wire'), x: 560, y: 740, w: 260, h: 24, kind: 'wireframe_floor' },
          // 90° Left Wall shaft (right face x = 956)
          { id: f.id('vwall_l'), x: 920, y: 200, w: 36, h: 550, kind: 'solid' },
          // 180° Ceiling walk (bottom face y = 168)
          { id: f.id('ceil'), x: 1000, y: 140, w: 540, h: 28, kind: 'wireframe_floor' },
          // 270° Right Wall shaft (left face x = 1660)
          { id: f.id('vwall_r'), x: 1660, y: 180, w: 36, h: 550, kind: 'solid' },
          // Safety mid-catch + 0° Floor finish
          { id: f.id('mid_catch'), x: 1040, y: 780, w: 480, h: 24, kind: 'wireframe_floor' },
          { id: f.id('end'), x: 1690, y: 760, w: 540, h: 40, kind: 'solid' },
        ],
        anomalyPortals: [
          { id: f.id('ap1'), x: 890, y: 700, rotateDir: 'cw', exitX: 986, exitY: 690, label: '90° Wall' },
          { id: f.id('ap2'), x: 986, y: 220, rotateDir: 'cw', exitX: 1035, exitY: 205, label: '180° Ceil' },
          { id: f.id('ap3'), x: 1580, y: 205, rotateDir: 'cw', exitX: 1625, exitY: 235, label: '270° Wall' },
          { id: f.id('ap4'), x: 1625, y: 695, rotateDir: 'cw', exitX: 1730, exitY: 710, label: '0° Floor' },
        ],
        gravityPrisms: [],
        inkStreams: [],
        switches: [],
        hazards: [
          { id: f.id('spk_w1'), kind: 'spikes', x: 956, y: 465, w: 18, h: 54, direction: 'right' },
          { id: f.id('spk_c'), kind: 'spikes', x: 1245, y: 168, w: 56, h: 18, direction: 'down' },
          { id: f.id('spk_w2'), kind: 'spikes', x: 1642, y: 430, w: 18, h: 54, direction: 'left' },
        ],
        enemies: [
          { id: f.id('blob'), kind: 'ink_blob', x: 1890, y: 760, minX: 1770, maxX: 2010, speed: 95 },
        ],
        collectibles: [
          f.coin(240, 750),
          f.lumen(1035, 492),
          f.lumen(1273, 232),
          f.prism(1580, 455),
          f.lumen(1920, 710),
        ],
        powerUps: [{ id: f.id('pu'), x: 1790, y: 715, kind: 'feather', duration: 8 }],
        jumpCrystals: [],
        checkpoints: [{ id: f.id('cp'), x: 1090, y: 168, mount: 'ceiling' }],
        npcs: [{ ...NPC_NULL_WARDEN, x: 270, y: 780 }],
        loreBeacons: [],
      };
    }

    // V-2: Temporal Echo Hold Plates Across Vertical & Ceiling Planes
    case 2: {
      const gate1 = f.id('hgate1');
      const gate2 = f.id('hgate2');
      const gate3 = f.id('hgate3');
      return {
        theme: THEME_ACT5_UNWRITTEN,
        worldWidth: 2380,
        worldHeight: 980,
        spawn: { x: 90, y: 740 },
        portal: { x: 2220, y: 720 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          gravityRotate: true,
          echoClone: true,
          inkCast: false,
        },
        introLore:
          'Press [C] or [Shift] to leave a Temporal Echo on floor, wall, or ceiling Hold Plates while rotating 90° through Anomaly Ink-Portals!',
        platforms: [
          // 0° Floor gate
          { id: f.id('start'), x: 20, y: 780, w: 660, h: 42, kind: 'solid' },
          { id: gate1, x: 560, y: 620, w: 28, h: 160, kind: 'hold_gate', activeOffsetX: 0, activeOffsetY: -170 },
          // 90° Left Wall vertical ascent with horizontal wall gate (right face x = 776)
          { id: f.id('vwall_l'), x: 740, y: 170, w: 36, h: 610, kind: 'solid' },
          { id: gate2, x: 776, y: 330, w: 170, h: 26, kind: 'hold_gate', activeOffsetX: 175, activeOffsetY: 0 },
          // 180° Ceiling segment (bottom face y = 168)
          { id: f.id('ceil'), x: 830, y: 140, w: 660, h: 28, kind: 'solid' },
          { id: gate3, x: 1380, y: 168, w: 28, h: 160, kind: 'hold_gate', activeOffsetX: 0, activeOffsetY: 170 },
          // 270° Right Wall descent (left face x = 1620)
          { id: f.id('vwall_r'), x: 1620, y: 180, w: 36, h: 560, kind: 'solid' },
          // 0° Floor end
          { id: f.id('step'), x: 1690, y: 760, w: 240, h: 24, kind: 'wireframe_floor' },
          { id: f.id('end'), x: 1990, y: 760, w: 320, h: 42, kind: 'solid' },
        ],
        anomalyPortals: [
          { id: f.id('ap1'), x: 705, y: 720, rotateDir: 'cw', exitX: 808, exitY: 710 },
          { id: f.id('ap2'), x: 805, y: 205, rotateDir: 'cw', exitX: 865, exitY: 205 },
          { id: f.id('ap3'), x: 1550, y: 205, rotateDir: 'cw', exitX: 1588, exitY: 240 },
          { id: f.id('ap4'), x: 1588, y: 705, rotateDir: 'cw', exitX: 1730, exitY: 715 },
        ],
        switches: [
          { id: f.id('hp1'), x: 260, y: 780, targetPlatformId: gate1, kind: 'hold_plate', label: 'Hold Gate I', mount: 'floor' },
          { id: f.id('hp2'), x: 776, y: 580, targetPlatformId: gate2, kind: 'hold_plate', label: 'Wall Gate II', mount: 'left_wall' },
          { id: f.id('hp3'), x: 1030, y: 168, targetPlatformId: gate3, kind: 'hold_plate', label: 'Ceil Gate III', mount: 'ceiling' },
        ],
        gravityPrisms: [],
        inkStreams: [],
        hazards: [
          { id: f.id('pulse'), kind: 'pulse_barrier', x: 1210, y: 168, w: 18, h: 170, cycleDuration: 2.8, activeDuration: 1.4, phaseOffset: 0.2 },
        ],
        enemies: [],
        collectibles: [
          f.coin(410, 745),
          f.lumen(855, 455),
          f.lumen(1210, 290),
          f.lumen(1555, 480),
        ],
        powerUps: [{ id: f.id('pu'), x: 910, y: 215, kind: 'speed', duration: 7 }],
        jumpCrystals: [],
        checkpoints: [
          { id: f.id('cp1'), x: 776, y: 670, mount: 'left_wall' },
          { id: f.id('cp2'), x: 920, y: 168, mount: 'ceiling' },
        ],
        npcs: [],
        loreBeacons: [],
      };
    }

    // V-3: Horizontal & Vertical Ink-Cast Ledges + Ink-Streams
    case 3: {
      return {
        theme: THEME_ACT5_ERASED_GRID,
        worldWidth: 2520,
        worldHeight: 980,
        spawn: { x: 90, y: 720 },
        portal: { x: 2350, y: 700 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          gravityRotate: true,
          echoClone: true,
          inkCast: true,
        },
        introLore:
          'Press [X] or [Q] to stamp Ink Ledges horizontally OR vertically along walls—and chain Ink-Streams between Anomaly Ink-Portals!',
        platforms: [
          // 0° Floor start & Ink-Cast gap
          { id: f.id('start'), x: 20, y: 760, w: 340, h: 42, kind: 'solid' },
          { id: f.id('isl1'), x: 780, y: 720, w: 220, h: 28, kind: 'solid' },
          // 90° Left Wall split with vertical Ink-Cast gap (y: 470 down to 280)
          { id: f.id('vwall_l_bot'), x: 1060, y: 470, w: 36, h: 290, kind: 'solid' },
          { id: f.id('vwall_l_top'), x: 1060, y: 120, w: 36, h: 160, kind: 'solid' },
          // 180° Ceiling island reached via horizontal Ink-Stream
          { id: f.id('ceil_mid'), x: 1500, y: 140, w: 380, h: 28, kind: 'wireframe_floor' },
          // 270° Right Wall descent past spikes
          { id: f.id('vwall_r'), x: 1980, y: 180, w: 36, h: 520, kind: 'solid' },
          // 0° Floor end
          { id: f.id('pa'), x: 2050, y: 740, w: 130, h: 22, kind: 'phase_a' },
          { id: f.id('end'), x: 2220, y: 740, w: 260, h: 40, kind: 'solid' },
        ],
        anomalyPortals: [
          { id: f.id('ap1'), x: 1030, y: 690, rotateDir: 'cw', exitX: 1126, exitY: 695 },
          { id: f.id('ap2'), x: 1126, y: 175, rotateDir: 'cw', exitX: 1185, exitY: 185 },
          { id: f.id('ap3'), x: 1920, y: 195, rotateDir: 'cw', exitX: 1948, exitY: 230 },
          { id: f.id('ap4'), x: 1948, y: 685, rotateDir: 'cw', exitX: 2095, exitY: 700 },
        ],
        inkStreams: [
          { id: f.id('stream1'), x1: 1205, y1: 185, x2: 1565, y2: 190, bidirectional: true, color: '#22D3EE' },
        ],
        gravityPrisms: [],
        switches: [],
        hazards: [
          { id: f.id('saw'), kind: 'saw_orb', x: 1710, y: 215, w: 28, h: 28, moveX: 0, moveY: 85, speed: 2.1, radius: 14 },
          { id: f.id('spk_r'), kind: 'spikes', x: 1962, y: 425, w: 18, h: 54, direction: 'left' },
        ],
        enemies: [
          { id: f.id('sent'), kind: 'void_sentinel', x: 580, y: 620, minX: 490, maxX: 670, speed: 85, radius: 15 },
        ],
        collectibles: [
          f.lumen(570, 710),
          f.lumen(1140, 380),
          f.lumen(1385, 195),
          f.prism(1910, 455),
        ],
        powerUps: [{ id: f.id('pu'), x: 890, y: 675, kind: 'feather', duration: 8 }],
        jumpCrystals: [
          { id: f.id('jc1'), x: 560, y: 665 },
          { id: f.id('jc2'), x: 1135, y: 380 },
        ],
        checkpoints: [{ id: f.id('cp'), x: 1580, y: 168, mount: 'ceiling' }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // V-4: Whiteout Erasure Chase Across All Four Planes
    case 4: {
      return {
        theme: THEME_ACT5_ERASED_GRID,
        worldWidth: 3200,
        worldHeight: 940,
        spawn: { x: 160, y: 690 },
        portal: { x: 3040, y: 610 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          gravityRotate: true,
          echoClone: true,
          inkCast: true,
        },
        introLore:
          'Null Whiteout Chase! Outrun the erasure tide across Vector Rails, then flip onto vertical walls and the ceiling via Anomaly Ink-Portals!',
        whiteoutChase: {
          enabled: true,
          axis: 'x',
          startPos: -180,
          speed: 132,
        },
        platforms: [
          // 0° Floor rush
          { id: f.id('start'), x: 20, y: 730, w: 380, h: 40, kind: 'solid' },
          { id: f.id('rail1'), x: 460, y: 710, w: 300, h: 22, kind: 'conveyor', conveyorSpeed: 195 },
          { id: f.id('spr1'), x: 820, y: 690, w: 72, h: 18, kind: 'spring' },
          { id: f.id('mid1'), x: 950, y: 580, w: 260, h: 26, kind: 'wireframe_floor' },
          // 90° Left Wall sprint up (right face x = 1316)
          { id: f.id('vwall_l'), x: 1280, y: 200, w: 36, h: 440, kind: 'solid' },
          // 180° Ceiling rail & Ink-Stream across void
          { id: f.id('ceil'), x: 1370, y: 160, w: 540, h: 28, kind: 'solid' },
          // 270° Right Wall descent (left face x = 2230)
          { id: f.id('vwall_r'), x: 2230, y: 180, w: 36, h: 480, kind: 'solid' },
          // 0° Floor finale
          { id: f.id('rail2'), x: 2280, y: 670, w: 340, h: 22, kind: 'conveyor', conveyorSpeed: 215 },
          { id: f.id('unst'), x: 2690, y: 640, w: 150, h: 22, kind: 'unstable_ink', dissolveDuration: 0.75 },
          { id: f.id('end'), x: 2900, y: 650, w: 250, h: 40, kind: 'solid' },
        ],
        anomalyPortals: [
          { id: f.id('ap1'), x: 1245, y: 560, rotateDir: 'cw', exitX: 1345, exitY: 565 },
          { id: f.id('ap2'), x: 1345, y: 230, rotateDir: 'cw', exitX: 1410, exitY: 220 },
          { id: f.id('ap3'), x: 2150, y: 225, rotateDir: 'cw', exitX: 2195, exitY: 245 },
          { id: f.id('ap4'), x: 2195, y: 635, rotateDir: 'cw', exitX: 2310, exitY: 630 },
        ],
        inkStreams: [
          { id: f.id('stream1'), x1: 1880, y1: 215, x2: 2120, y2: 220, color: '#FB7185' },
        ],
        gravityPrisms: [],
        switches: [],
        hazards: [
          { id: f.id('spk'), kind: 'spikes', x: 1650, y: 188, w: 46, h: 18, direction: 'down' },
        ],
        enemies: [],
        collectibles: [
          f.lumen(610, 660),
          f.lumen(1380, 410),
          f.lumen(2000, 220),
          f.lumen(2450, 620),
        ],
        powerUps: [{ id: f.id('pu'), x: 1460, y: 230, kind: 'speed', duration: 6 }],
        jumpCrystals: [{ id: f.id('jc'), x: 2815, y: 590 }],
        checkpoints: [{ id: f.id('cp'), x: 1440, y: 188, mount: 'ceiling' }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // V-5: The Sealed Hub (Non-linear Central Locked Portal + CW Left & CCW Right Vertical Loops)
    case 5: {
      const gateR = f.id('gate_r');
      return {
        theme: THEME_ACT5_UNWRITTEN,
        worldWidth: 2380,
        worldHeight: 980,
        spawn: { x: 1190, y: 710 },
        portal: { x: 1190, y: 460 },
        portalLockedBySeals: true,
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          gravityRotate: true,
          echoClone: true,
          inkCast: true,
        },
        introLore:
          'Sealed Hub: Enter the Left Wing (90° Wall & Ceiling Loop) and Right Wing (270° Wall Hold-Gate) to shatter both Anchor Seals!',
        platforms: [
          // Central Hub (0° Floor)
          { id: f.id('hub_floor'), x: 990, y: 760, w: 400, h: 42, kind: 'solid' },
          { id: f.id('hub_portal_ledge'), x: 1090, y: 500, w: 200, h: 24, kind: 'solid' },
          { id: f.id('hub_spr'), x: 1155, y: 742, w: 70, h: 18, kind: 'spring' },

          // LEFT WING: 0° -> 90° Left Wall -> 180° Ceiling -> 270° Inner Wall -> 0° Return
          { id: f.id('lw1'), x: 720, y: 720, w: 200, h: 26, kind: 'wireframe_floor' },
          { id: f.id('lw2'), x: 420, y: 670, w: 220, h: 28, kind: 'solid' },
          { id: f.id('lw_wall'), x: 180, y: 180, w: 36, h: 530, kind: 'solid' },
          { id: f.id('lw_ceil'), x: 240, y: 150, w: 460, h: 28, kind: 'solid' },
          { id: f.id('lw_inwall'), x: 740, y: 190, w: 36, h: 460, kind: 'solid' },

          // RIGHT WING: 0° -> 270° Right Wall -> Seal II behind Hold Gate -> 0° Ink-Stream return
          { id: f.id('rw1'), x: 1460, y: 720, w: 220, h: 28, kind: 'solid' },
          { id: f.id('rw2'), x: 1750, y: 690, w: 260, h: 30, kind: 'solid' },
          { id: f.id('rw_wall'), x: 2140, y: 180, w: 36, h: 540, kind: 'solid' },
          { id: gateR, x: 1960, y: 390, w: 180, h: 26, kind: 'hold_gate', activeOffsetX: -185, activeOffsetY: 0 },
          { id: f.id('rw_ceil'), x: 1680, y: 150, w: 430, h: 28, kind: 'wireframe_floor' },
          { id: f.id('rw_inwall'), x: 1620, y: 190, w: 36, h: 440, kind: 'solid' },
        ],
        anomalyPortals: [
          // Left CW 360 loop
          { id: f.id('ap_l1'), x: 360, y: 645, rotateDir: 'cw', exitX: 248, exitY: 650 },
          { id: f.id('ap_l2'), x: 248, y: 215, rotateDir: 'cw', exitX: 305, exitY: 215 },
          { id: f.id('ap_l3'), x: 695, y: 215, rotateDir: 'cw', exitX: 705, exitY: 245 },
          { id: f.id('ap_l4'), x: 705, y: 615, rotateDir: 'cw', exitX: 1025, exitY: 705 },
          // Right CCW 360 loop
          { id: f.id('ap_r1'), x: 2050, y: 650, rotateDir: 'ccw', exitX: 2108, exitY: 650 },
          { id: f.id('ap_r2'), x: 2108, y: 215, rotateDir: 'ccw', exitX: 2045, exitY: 215 },
          { id: f.id('ap_r3'), x: 1690, y: 215, rotateDir: 'ccw', exitX: 1688, exitY: 245 },
          { id: f.id('ap_r4'), x: 1688, y: 600, rotateDir: 'ccw', exitX: 1345, exitY: 705 },
        ],
        gravityPrisms: [],
        inkStreams: [],
        switches: [
          { id: f.id('seal_l'), x: 470, y: 178, targetPlatformId: f.id('noop_l'), kind: 'seal_pylon', label: 'Seal I', mount: 'ceiling' },
          { id: f.id('hp_r'), x: 2140, y: 540, targetPlatformId: gateR, kind: 'hold_plate', label: 'Wall Gate', mount: 'right_wall' },
          { id: f.id('seal_r'), x: 2140, y: 280, targetPlatformId: f.id('noop_r'), kind: 'seal_pylon', label: 'Seal II', mount: 'right_wall' },
        ],
        hazards: [
          { id: f.id('spk_lw'), kind: 'spikes', x: 216, y: 440, w: 18, h: 54, direction: 'right' },
        ],
        enemies: [
          { id: f.id('blob_r'), kind: 'ink_blob', x: 1560, y: 720, minX: 1485, maxX: 1655, speed: 95 },
        ],
        collectibles: [
          f.lumen(280, 440),
          f.lumen(470, 235),
          f.lumen(2080, 280),
          f.lumen(1880, 235),
        ],
        powerUps: [{ id: f.id('pu'), x: 1190, y: 705, kind: 'magnet', duration: 9 }],
        jumpCrystals: [],
        checkpoints: [{ id: f.id('cp'), x: 1190, y: 760, mount: 'floor' }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // V-6: Playable Mid-Act Boss Arena (The Un-Inker Sentinel — Wall-Mounted Seals)
    case 6: {
      return {
        theme: THEME_ACT5_NULL_THRONE,
        worldWidth: 1380,
        worldHeight: 880,
        spawn: { x: 165, y: 700 },
        portal: { x: 690, y: 340 },
        portalLockedBySeals: true,
        bossEncounter: {
          id: f.id('boss_warden'),
          name: 'The Un-Inker Sentinel',
          title: 'Warden of the Torn Margin',
          x: 690,
          y: 250,
          maxHp: 3,
          radius: 42,
          style: 'un_inker',
          attackInterval: 3.1,
        },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          gravityRotate: true,
          echoClone: true,
          inkCast: true,
        },
        introLore:
          'Boss Encounter: Enter the corner Anomaly Ink-Portals to scale the arena walls and shatter Seals I & II, then strike Seal III at the crown!',
        platforms: [
          // Floor
          { id: f.id('arena_l'), x: 80, y: 740, w: 330, h: 36, kind: 'solid' },
          { id: f.id('arena_c1'), x: 440, y: 740, w: 230, h: 26, kind: 'wireframe_floor' },
          { id: f.id('arena_c2'), x: 710, y: 740, w: 230, h: 26, kind: 'wireframe_floor' },
          { id: f.id('arena_r'), x: 970, y: 740, w: 330, h: 36, kind: 'solid' },
          // Side Walls (for 90° / 270° traversal)
          { id: f.id('wall_l'), x: 40, y: 150, w: 36, h: 610, kind: 'solid' },
          { id: f.id('wall_r'), x: 1304, y: 150, w: 36, h: 610, kind: 'solid' },
          // Mid shelves & top center
          { id: f.id('mid_l'), x: 160, y: 520, w: 230, h: 26, kind: 'solid' },
          { id: f.id('mid_r'), x: 990, y: 520, w: 230, h: 26, kind: 'solid' },
          { id: f.id('top_c'), x: 560, y: 380, w: 260, h: 26, kind: 'solid' },
          { id: f.id('spr_l'), x: 240, y: 722, w: 68, h: 18, kind: 'spring' },
          { id: f.id('spr_r'), x: 1072, y: 722, w: 68, h: 18, kind: 'spring' },
        ],
        anomalyPortals: [
          { id: f.id('ap_lin'), x: 120, y: 695, rotateDir: 'cw', exitX: 110, exitY: 615 },
          { id: f.id('ap_lout'), x: 112, y: 205, rotateDir: 'ccw', exitX: 250, exitY: 475 },
          { id: f.id('ap_rin'), x: 1260, y: 695, rotateDir: 'ccw', exitX: 1270, exitY: 615 },
          { id: f.id('ap_rout'), x: 1268, y: 205, rotateDir: 'cw', exitX: 1130, exitY: 475 },
        ],
        inkStreams: [
          { id: f.id('st_l'), x1: 350, y1: 480, x2: 595, y2: 335, bidirectional: true, color: '#FB7185' },
          { id: f.id('st_r'), x1: 1030, y1: 480, x2: 785, y2: 335, bidirectional: true, color: '#FB7185' },
        ],
        gravityPrisms: [],
        switches: [
          { id: f.id('seal1'), x: 76, y: 400, targetPlatformId: f.id('boss1'), kind: 'seal_pylon', label: 'Seal I', mount: 'left_wall' },
          { id: f.id('seal2'), x: 1304, y: 400, targetPlatformId: f.id('boss2'), kind: 'seal_pylon', label: 'Seal II', mount: 'right_wall' },
          { id: f.id('seal3'), x: 690, y: 380, targetPlatformId: f.id('boss3'), kind: 'seal_pylon', label: 'Seal III', mount: 'floor' },
        ],
        hazards: [],
        enemies: [],
        collectibles: [
          f.lumen(125, 400),
          f.lumen(1255, 400),
          f.lumen(690, 685),
        ],
        powerUps: [
          { id: f.id('pu1'), x: 540, y: 695, kind: 'shield', duration: 9 },
          { id: f.id('pu2'), x: 840, y: 695, kind: 'feather', duration: 9 },
        ],
        jumpCrystals: [{ id: f.id('jc'), x: 690, y: 545 }],
        checkpoints: [{ id: f.id('cp'), x: 185, y: 740, mount: 'floor' }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // V-7: Inverted Chimney (Spiral Across Floor -> Right Wall -> Ceiling -> Left Wall -> Floor)
    case 7: {
      return {
        theme: THEME_ACT5_UNWRITTEN,
        worldWidth: 1220,
        worldHeight: 1680,
        spawn: { x: 160, y: 1510 },
        portal: { x: 960, y: 175 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          gravityRotate: true,
          echoClone: true,
          inkCast: true,
        },
        introLore:
          'Inverted Chimney: Spiral up the shaft through four Anomaly Ink-Portals—switching seamlessly from Right Wall to Ceiling to Left Wall!',
        platforms: [
          // 0° Base
          { id: f.id('base'), x: 80, y: 1550, w: 460, h: 42, kind: 'solid' },
          { id: f.id('spr1'), x: 450, y: 1532, w: 72, h: 18, kind: 'spring' },
          { id: f.id('p1'), x: 560, y: 1350, w: 320, h: 28, kind: 'solid' },
          // 270° Right Wall ascent (left face x = 1020)
          { id: f.id('vwall_r'), x: 1020, y: 780, w: 36, h: 560, kind: 'solid' },
          // 180° Ceiling traverse left (bottom face y = 768)
          { id: f.id('ceil_m'), x: 340, y: 740, w: 620, h: 28, kind: 'wireframe_floor' },
          // 90° Left Wall ascent (right face x = 186)
          { id: f.id('vwall_l'), x: 150, y: 260, w: 36, h: 560, kind: 'solid' },
          // 0° Top crown
          { id: f.id('p_top'), x: 260, y: 310, w: 240, h: 26, kind: 'solid' },
          { id: f.id('pa'), x: 560, y: 270, w: 160, h: 24, kind: 'phase_a' },
          { id: f.id('end'), x: 800, y: 220, w: 300, h: 38, kind: 'solid' },
        ],
        anomalyPortals: [
          { id: f.id('ap1'), x: 940, y: 1300, rotateDir: 'ccw', exitX: 982, exitY: 1265 },
          { id: f.id('ap2'), x: 970, y: 815, rotateDir: 'ccw', exitX: 905, exitY: 805 },
          { id: f.id('ap3'), x: 295, y: 795, rotateDir: 'ccw', exitX: 225, exitY: 750 },
          { id: f.id('ap4'), x: 225, y: 290, rotateDir: 'ccw', exitX: 320, exitY: 270 },
        ],
        gravityPrisms: [],
        inkStreams: [
          { id: f.id('st1'), x1: 420, y1: 270, x2: 830, y2: 185, color: '#38BDF8' },
        ],
        switches: [],
        hazards: [
          { id: f.id('spk_r'), kind: 'spikes', x: 1002, y: 1030, w: 18, h: 54, direction: 'left' },
          { id: f.id('saw1'), kind: 'saw_orb', x: 640, y: 805, w: 26, h: 26, moveX: 140, moveY: 0, speed: 2.0, radius: 13 },
          { id: f.id('spk_l'), kind: 'spikes', x: 186, y: 500, w: 18, h: 54, direction: 'right' },
        ],
        enemies: [
          { id: f.id('sent'), kind: 'void_sentinel', x: 700, y: 1210, minX: 590, maxX: 810, speed: 95, radius: 15 },
        ],
        collectibles: [
          f.lumen(940, 1055),
          f.lumen(640, 845),
          f.lumen(255, 525),
          f.lumen(640, 225),
        ],
        powerUps: [{ id: f.id('pu'), x: 650, y: 1305, kind: 'feather', duration: 9 }],
        jumpCrystals: [{ id: f.id('jc'), x: 480, y: 220 }],
        checkpoints: [
          { id: f.id('cp1'), x: 660, y: 1350, mount: 'floor' },
          { id: f.id('cp2'), x: 850, y: 768, mount: 'ceiling' },
        ],
        npcs: [],
        loreBeacons: [],
      };
    }

    // V-8: Chrono Beam Corridor (Vertical & Horizontal Echo Occlusion)
    case 8: {
      const gate = f.id('hg_beam');
      return {
        theme: THEME_ACT5_ERASED_GRID,
        worldWidth: 2600,
        worldHeight: 980,
        spawn: { x: 100, y: 720 },
        portal: { x: 2430, y: 700 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          gravityRotate: true,
          echoClone: true,
          inkCast: true,
        },
        introLore:
          'Your Temporal Echo blocks BOTH vertical and horizontal Pulse Barrier beams! Leave Echoes inside wall beams and dash through their shadows.',
        platforms: [
          // 0° Floor beam
          { id: f.id('s'), x: 20, y: 760, w: 740, h: 40, kind: 'solid' },
          // 90° Left Wall horizontal beam corridor (right face x = 896)
          { id: f.id('vwall_l'), x: 860, y: 170, w: 36, h: 610, kind: 'solid' },
          // 180° Ceiling hold gate & beam (bottom face y = 168)
          { id: f.id('ceil'), x: 960, y: 140, w: 720, h: 28, kind: 'solid' },
          { id: gate, x: 1540, y: 168, w: 26, h: 165, kind: 'hold_gate', activeOffsetX: 0, activeOffsetY: 175 },
          // 270° Right Wall horizontal beam descent (left face x = 1800)
          { id: f.id('vwall_r'), x: 1800, y: 180, w: 36, h: 560, kind: 'solid' },
          // 0° Floor finale
          { id: f.id('end'), x: 1880, y: 740, w: 650, h: 40, kind: 'solid' },
        ],
        anomalyPortals: [
          { id: f.id('ap1'), x: 825, y: 705, rotateDir: 'cw', exitX: 928, exitY: 700 },
          { id: f.id('ap2'), x: 928, y: 205, rotateDir: 'cw', exitX: 1000, exitY: 205 },
          { id: f.id('ap3'), x: 1730, y: 205, rotateDir: 'cw', exitX: 1768, exitY: 240 },
          { id: f.id('ap4'), x: 1768, y: 705, rotateDir: 'cw', exitX: 1920, exitY: 700 },
        ],
        switches: [
          { id: f.id('hp'), x: 1180, y: 168, targetPlatformId: gate, kind: 'hold_plate', label: 'Beam Gate', mount: 'ceiling' },
        ],
        gravityPrisms: [],
        inkStreams: [],
        hazards: [
          { id: f.id('pb1'), kind: 'pulse_barrier', x: 500, y: 560, w: 20, h: 200, cycleDuration: 2.2, activeDuration: 1.85, phaseOffset: 0 },
          { id: f.id('pb2'), kind: 'pulse_barrier', x: 896, y: 455, w: 195, h: 18, cycleDuration: 2.1, activeDuration: 1.75, phaseOffset: 0.3 },
          { id: f.id('pb3'), kind: 'pulse_barrier', x: 1360, y: 168, w: 20, h: 175, cycleDuration: 2.1, activeDuration: 1.75, phaseOffset: 0.1 },
          { id: f.id('pb4'), kind: 'pulse_barrier', x: 1605, y: 455, w: 195, h: 18, cycleDuration: 2.1, activeDuration: 1.75, phaseOffset: 0.4 },
        ],
        enemies: [
          { id: f.id('rift'), kind: 'rift_stalker', x: 2120, y: 740, minX: 1980, maxX: 2260, speed: 100, dashSpeed: 220 },
        ],
        collectibles: [
          f.lumen(620, 700),
          f.lumen(950, 390),
          f.lumen(1450, 235),
          f.lumen(1745, 520),
        ],
        powerUps: [{ id: f.id('pu'), x: 1050, y: 215, kind: 'speed', duration: 8 }],
        jumpCrystals: [],
        checkpoints: [
          { id: f.id('cp1'), x: 896, y: 615, mount: 'left_wall' },
          { id: f.id('cp2'), x: 1080, y: 168, mount: 'ceiling' },
        ],
        npcs: [],
        loreBeacons: [],
      };
    }

    // V-9: Rising Bleach Flood (Vertical Whiteout Wall-to-Wall Chase)
    case 9: {
      return {
        theme: THEME_ACT5_ERASED_GRID,
        worldWidth: 1240,
        worldHeight: 1680,
        spawn: { x: 180, y: 1510 },
        portal: { x: 960, y: 175 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          gravityRotate: true,
          echoClone: true,
          inkCast: true,
        },
        introLore:
          'Rising Whiteout! Sprint up vertical walls, dash across the mid-shaft ceiling, and ride the Ink-Stream before the bleached tide catches you!',
        whiteoutChase: {
          enabled: true,
          axis: 'y',
          startPos: 1760,
          speed: -78,
        },
        platforms: [
          { id: f.id('b'), x: 80, y: 1550, w: 420, h: 40, kind: 'solid' },
          { id: f.id('s1'), x: 400, y: 1532, w: 70, h: 18, kind: 'spring' },
          { id: f.id('l1'), x: 520, y: 1340, w: 320, h: 28, kind: 'solid' },
          // 270° Right Wall climb (left face x = 980)
          { id: f.id('vwall_r'), x: 980, y: 810, w: 36, h: 520, kind: 'solid' },
          // 180° Ceiling dash left (bottom face y = 788)
          { id: f.id('ceil_m'), x: 260, y: 760, w: 640, h: 28, kind: 'wireframe_floor' },
          // 90° Left Wall climb (right face x = 166)
          { id: f.id('vwall_l'), x: 130, y: 260, w: 36, h: 540, kind: 'solid' },
          // 0° Top bridge + Ink-Stream
          { id: f.id('l_top'), x: 240, y: 315, w: 280, h: 26, kind: 'solid' },
          { id: f.id('end'), x: 780, y: 215, w: 320, h: 38, kind: 'solid' },
        ],
        anomalyPortals: [
          { id: f.id('ap1'), x: 895, y: 1290, rotateDir: 'ccw', exitX: 945, exitY: 1255 },
          { id: f.id('ap2'), x: 935, y: 835, rotateDir: 'ccw', exitX: 855, exitY: 825 },
          { id: f.id('ap3'), x: 225, y: 810, rotateDir: 'ccw', exitX: 196, exitY: 750 },
          { id: f.id('ap4'), x: 200, y: 295, rotateDir: 'ccw', exitX: 280, exitY: 270 },
        ],
        inkStreams: [
          { id: f.id('st1'), x1: 470, y1: 275, x2: 830, y2: 175, color: '#FDE047' },
        ],
        gravityPrisms: [],
        switches: [],
        hazards: [],
        enemies: [],
        collectibles: [
          f.lumen(660, 1295),
          f.lumen(910, 1040),
          f.lumen(570, 835),
          f.lumen(230, 520),
        ],
        powerUps: [{ id: f.id('pu'), x: 600, y: 1295, kind: 'speed', duration: 8 }],
        jumpCrystals: [{ id: f.id('jc1'), x: 640, y: 230 }],
        checkpoints: [{ id: f.id('cp'), x: 166, y: 690, mount: 'left_wall' }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // V-10: Paradox Vault (3-Plane Non-Linear Seal Hub: Left Wall, Right Wall, Sky Ceiling)
    case 10: {
      const gateR = f.id('hg_r');
      return {
        theme: THEME_ACT5_UNWRITTEN,
        worldWidth: 2560,
        worldHeight: 980,
        spawn: { x: 1280, y: 710 },
        portal: { x: 1280, y: 455 },
        portalLockedBySeals: true,
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          gravityRotate: true,
          echoClone: true,
          inkCast: true,
        },
        introLore:
          'Paradox Vault: Claim all 3 Anchor Seals across the Left Wall (90°), Right Wall (270°), and Sky Ceiling (180°) Wings!',
        platforms: [
          // Central Hub
          { id: f.id('hub'), x: 1110, y: 760, w: 340, h: 40, kind: 'solid' },
          { id: f.id('p_plat'), x: 1170, y: 500, w: 220, h: 24, kind: 'solid' },
          { id: f.id('spr_hub'), x: 1245, y: 742, w: 70, h: 18, kind: 'spring' },

          // Left Wing -> 90° Left Outer Wall (right face x = 216)
          { id: f.id('lw1'), x: 800, y: 720, w: 210, h: 24, kind: 'phase_a' },
          { id: f.id('lw2'), x: 520, y: 670, w: 210, h: 24, kind: 'phase_b' },
          { id: f.id('lw_wall'), x: 180, y: 170, w: 36, h: 520, kind: 'solid' },
          { id: f.id('lw_ret'), x: 320, y: 560, w: 180, h: 24, kind: 'wireframe_floor' },

          // Right Wing -> 270° Right Outer Wall (left face x = 2350) + Hold Gate
          { id: f.id('rw1'), x: 1550, y: 720, w: 240, h: 28, kind: 'solid' },
          { id: f.id('rw2'), x: 1860, y: 680, w: 300, h: 30, kind: 'solid' },
          { id: f.id('rw_wall'), x: 2350, y: 170, w: 36, h: 520, kind: 'solid' },
          { id: gateR, x: 2170, y: 380, w: 180, h: 26, kind: 'hold_gate', activeOffsetX: -185, activeOffsetY: 0 },
          { id: f.id('rw_ret'), x: 2040, y: 560, w: 180, h: 24, kind: 'wireframe_floor' },

          // Upper Sky Wing -> 90° Pillar -> 180° Ceiling -> 270° Pillar -> 0° Return
          { id: f.id('sky_wl'), x: 1090, y: 170, w: 36, h: 280, kind: 'solid' },
          { id: f.id('sky_ceil'), x: 1140, y: 130, w: 280, h: 28, kind: 'wireframe_floor' },
          { id: f.id('sky_wr'), x: 1434, y: 170, w: 36, h: 280, kind: 'solid' },
        ],
        anomalyPortals: [
          // Left Wall wing
          { id: f.id('ap_lin'), x: 430, y: 630, rotateDir: 'cw', exitX: 248, exitY: 635 },
          { id: f.id('ap_lout'), x: 255, y: 215, rotateDir: 'ccw', exitX: 390, exitY: 515 },
          // Right Wall wing
          { id: f.id('ap_rin'), x: 2230, y: 630, rotateDir: 'ccw', exitX: 2318, exitY: 635 },
          { id: f.id('ap_rout'), x: 2310, y: 215, rotateDir: 'cw', exitX: 2130, exitY: 515 },
          // Upper Sky Ceiling wing (CW loop)
          { id: f.id('ap_s1'), x: 1145, y: 425, rotateDir: 'cw', exitX: 1155, exitY: 400 },
          { id: f.id('ap_s2'), x: 1155, y: 195, rotateDir: 'cw', exitX: 1200, exitY: 195 },
          { id: f.id('ap_s3'), x: 1395, y: 195, rotateDir: 'cw', exitX: 1405, exitY: 225 },
          { id: f.id('ap_s4'), x: 1405, y: 420, rotateDir: 'cw', exitX: 1280, exitY: 455 },
        ],
        gravityPrisms: [],
        inkStreams: [
          { id: f.id('st_l'), x1: 420, y1: 520, x2: 1145, y2: 705, color: '#38BDF8' },
          { id: f.id('st_r'), x1: 2130, y1: 520, x2: 1415, y2: 705, color: '#34D399' },
        ],
        switches: [
          { id: f.id('s1'), x: 216, y: 315, targetPlatformId: f.id('n1'), kind: 'seal_pylon', label: 'Seal I', mount: 'left_wall' },
          { id: f.id('hp'), x: 2350, y: 520, targetPlatformId: gateR, kind: 'hold_plate', label: 'Vault Gate', mount: 'right_wall' },
          { id: f.id('s2'), x: 2350, y: 280, targetPlatformId: f.id('n2'), kind: 'seal_pylon', label: 'Seal II', mount: 'right_wall' },
          { id: f.id('s3'), x: 1280, y: 158, targetPlatformId: f.id('n3'), kind: 'seal_pylon', label: 'Seal III', mount: 'ceiling' },
        ],
        hazards: [
          { id: f.id('spk_lw'), kind: 'spikes', x: 216, y: 450, w: 18, h: 54, direction: 'right' },
        ],
        enemies: [
          { id: f.id('rift'), kind: 'rift_stalker', x: 1670, y: 720, minX: 1575, maxX: 1765, speed: 105, dashSpeed: 225 },
        ],
        collectibles: [
          f.lumen(280, 315),
          f.lumen(2285, 280),
          f.lumen(1280, 225),
          f.lumen(905, 670),
        ],
        powerUps: [{ id: f.id('pu'), x: 1280, y: 705, kind: 'shield', duration: 10 }],
        jumpCrystals: [],
        checkpoints: [{ id: f.id('cp'), x: 1280, y: 760, mount: 'floor' }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // V-11: Edge of the Page (Full 360° Margin Gauntlet + Whiteout Chase)
    case 11: {
      return {
        theme: THEME_ACT5_ERASED_GRID,
        worldWidth: 3200,
        worldHeight: 960,
        spawn: { x: 120, y: 700 },
        portal: { x: 3020, y: 620 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          gravityRotate: true,
          echoClone: true,
          inkCast: true,
        },
        introLore:
          'Edge of the Page: Sprint a full 360° perimeter loop through four Anomaly Ink-Portals while outrunning the Whiteout!',
        whiteoutChase: {
          enabled: true,
          axis: 'x',
          startPos: -220,
          speed: 126,
        },
        platforms: [
          // 0° Floor Phase run
          { id: f.id('s'), x: 20, y: 740, w: 320, h: 40, kind: 'solid' },
          { id: f.id('pa'), x: 430, y: 700, w: 160, h: 24, kind: 'phase_a' },
          { id: f.id('pb'), x: 670, y: 650, w: 160, h: 24, kind: 'phase_b' },
          // 90° Left Wall sprint up (right face x = 966)
          { id: f.id('vwall_l'), x: 930, y: 180, w: 36, h: 490, kind: 'solid' },
          // 180° Ceiling sprint right (bottom face y = 178)
          { id: f.id('ceil'), x: 1020, y: 150, w: 540, h: 28, kind: 'solid' },
          // 270° Right Wall descent (left face x = 1690)
          { id: f.id('vwall_r'), x: 1690, y: 190, w: 36, h: 480, kind: 'solid' },
          // 0° Floor Sentinel + Vector Rail + Ink-Stream finale
          { id: f.id('m1'), x: 1730, y: 680, w: 320, h: 30, kind: 'solid' },
          { id: f.id('rail'), x: 2120, y: 640, w: 320, h: 22, kind: 'conveyor', conveyorSpeed: 215 },
          { id: f.id('high'), x: 2560, y: 480, w: 240, h: 28, kind: 'wireframe_floor' },
          { id: f.id('end'), x: 2870, y: 660, w: 280, h: 40, kind: 'solid' },
        ],
        anomalyPortals: [
          { id: f.id('ap1'), x: 895, y: 605, rotateDir: 'cw', exitX: 998, exitY: 610 },
          { id: f.id('ap2'), x: 998, y: 215, rotateDir: 'cw', exitX: 1065, exitY: 215 },
          { id: f.id('ap3'), x: 1615, y: 215, rotateDir: 'cw', exitX: 1658, exitY: 245 },
          { id: f.id('ap4'), x: 1658, y: 635, rotateDir: 'cw', exitX: 1780, exitY: 635 },
        ],
        gravityPrisms: [],
        inkStreams: [
          { id: f.id('st1'), x1: 2400, y1: 600, x2: 2630, y2: 440, color: '#FB7185' },
        ],
        switches: [],
        hazards: [
          { id: f.id('saw1'), kind: 'saw_orb', x: 1300, y: 230, w: 26, h: 26, moveX: 0, moveY: 80, speed: 2.3, radius: 13 },
          { id: f.id('pb'), kind: 'pulse_barrier', x: 2710, y: 310, w: 18, h: 170, cycleDuration: 2.0, activeDuration: 1.0, phaseOffset: 0 },
        ],
        enemies: [
          { id: f.id('sent'), kind: 'void_sentinel', x: 1900, y: 590, minX: 1780, maxX: 2010, speed: 105, radius: 15 },
        ],
        collectibles: [
          f.lumen(750, 605),
          f.lumen(1300, 260),
          f.lumen(2280, 595),
          f.lumen(2830, 480),
        ],
        powerUps: [{ id: f.id('pu'), x: 1790, y: 635, kind: 'invincible', duration: 6 }],
        jumpCrystals: [{ id: f.id('jc'), x: 2830, y: 530 }],
        checkpoints: [{ id: f.id('cp'), x: 1120, y: 178, mount: 'ceiling' }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // V-12: Playable Act V Final Boss (Arch-Draftsman Null — 4-Wall & Ceiling Anomaly Arena)
    default: {
      return {
        theme: THEME_ACT5_NULL_THRONE,
        worldWidth: 1520,
        worldHeight: 920,
        spawn: { x: 165, y: 730 },
        portal: { x: 760, y: 330, isGreatAperture: true },
        portalLockedBySeals: true,
        bossEncounter: {
          id: f.id('boss_null'),
          name: 'Arch-Draftsman Null',
          title: 'Sovereign of the Unwritten Margin',
          x: 760,
          y: 250,
          maxHp: 4,
          radius: 48,
          style: 'arch_draftsman',
          attackInterval: 2.65,
          flipsGravityInPhase2: true,
        },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          gravityRotate: true,
          echoClone: true,
          inkCast: true,
        },
        introLore:
          'Act V Climax: Cycle the 4 corner Anomaly Ink-Portals across Floor, Left Wall, Ceiling, and Right Wall to shatter all 4 Resonance Seals!',
        platforms: [
          // Floor
          { id: f.id('fl_l'), x: 80, y: 770, w: 350, h: 36, kind: 'solid' },
          { id: f.id('fl_c1'), x: 460, y: 770, w: 250, h: 26, kind: 'wireframe_floor' },
          { id: f.id('fl_c2'), x: 810, y: 770, w: 250, h: 26, kind: 'wireframe_floor' },
          { id: f.id('fl_r'), x: 1090, y: 770, w: 350, h: 36, kind: 'solid' },
          // Side Walls (for 90° & 270° traversal)
          { id: f.id('wall_l'), x: 40, y: 140, w: 36, h: 630, kind: 'solid' },
          { id: f.id('wall_r'), x: 1444, y: 140, w: 36, h: 630, kind: 'solid' },
          // Overhead Ceiling Span (for 180° traversal + Phase 2 gravity flip!)
          { id: f.id('ceil_l'), x: 120, y: 120, w: 460, h: 28, kind: 'solid' },
          { id: f.id('ceil_c'), x: 620, y: 120, w: 280, h: 26, kind: 'wireframe_floor' },
          { id: f.id('ceil_r'), x: 940, y: 120, w: 460, h: 28, kind: 'solid' },
          // Mid shelves & center aperture hub
          { id: f.id('ml'), x: 165, y: 540, w: 235, h: 26, kind: 'solid' },
          { id: f.id('mr'), x: 1120, y: 540, w: 235, h: 26, kind: 'solid' },
          { id: f.id('top_hub'), x: 620, y: 375, w: 280, h: 26, kind: 'solid' },
          { id: f.id('spr_l'), x: 250, y: 752, w: 72, h: 18, kind: 'spring' },
          { id: f.id('spr_r'), x: 1198, y: 752, w: 72, h: 18, kind: 'spring' },
        ],
        anomalyPortals: [
          // 360° clockwise perimeter loop around the Boss Throne
          { id: f.id('ap_bl'), x: 118, y: 725, rotateDir: 'cw', exitX: 108, exitY: 645 },
          { id: f.id('ap_tl'), x: 108, y: 185, rotateDir: 'cw', exitX: 180, exitY: 185 },
          { id: f.id('ap_tr'), x: 1390, y: 185, rotateDir: 'cw', exitX: 1412, exitY: 225 },
          { id: f.id('ap_br'), x: 1405, y: 725, rotateDir: 'cw', exitX: 1320, exitY: 720 },
        ],
        inkStreams: [
          { id: f.id('st_l'), x1: 365, y1: 500, x2: 640, y2: 330, bidirectional: true, color: '#FDE047' },
          { id: f.id('st_r'), x1: 1155, y1: 500, x2: 880, y2: 330, bidirectional: true, color: '#FDE047' },
        ],
        gravityPrisms: [],
        switches: [
          { id: f.id('seal1'), x: 76, y: 420, targetPlatformId: f.id('b1'), kind: 'seal_pylon', label: 'Seal I', mount: 'left_wall' },
          { id: f.id('seal2'), x: 1444, y: 420, targetPlatformId: f.id('b2'), kind: 'seal_pylon', label: 'Seal II', mount: 'right_wall' },
          { id: f.id('seal3'), x: 340, y: 148, targetPlatformId: f.id('b3'), kind: 'seal_pylon', label: 'Seal III', mount: 'ceiling' },
          { id: f.id('seal4'), x: 1180, y: 148, targetPlatformId: f.id('b4'), kind: 'seal_pylon', label: 'Seal IV', mount: 'ceiling' },
        ],
        hazards: [],
        enemies: [],
        collectibles: [
          f.lumen(130, 420),
          f.lumen(1390, 420),
          f.lumen(340, 210),
          f.lumen(1180, 210),
        ],
        powerUps: [
          { id: f.id('pu1'), x: 580, y: 725, kind: 'shield', duration: 10 },
          { id: f.id('pu2'), x: 940, y: 725, kind: 'time_dilation', duration: 8 },
        ],
        jumpCrystals: [{ id: f.id('jc'), x: 760, y: 560 }],
        checkpoints: [{ id: f.id('cp'), x: 195, y: 770, mount: 'floor' }],
        npcs: [{ ...NPC_FIFTH_CHORUS, x: 255, y: 770 }],
        loreBeacons: [],
      };
    }
  }
}

function createAct6Draft(stageNum: number): StageDraft {
  const pfx = `a6_sg${stageNum}`;
  const f = makeFactory(pfx);

  switch (stageNum) {
    // VI-1: Harmonic Reversal (Gravity + Phase Sync)
    case 1: {
      return {
        theme: THEME_ACT6_CHROMATIC,
        worldWidth: 2600,
        worldHeight: 840,
        spawn: { x: 90, y: 600 },
        portal: { x: 2440, y: 560 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          echoClone: true,
          inkCast: true,
        },
        introLore:
          'Act VI · The Fifth Axis: Erasure becomes Creation. Blend Phase Shift, Gravity Inversion, and Ink Cast as one chord.',
        platforms: [
          { id: f.id('s'), x: 20, y: 640, w: 340, h: 40, kind: 'solid' },
          { id: f.id('pa1'), x: 450, y: 600, w: 170, h: 24, kind: 'phase_a' },
          { id: f.id('pb1'), x: 700, y: 560, w: 170, h: 24, kind: 'phase_b' },
          { id: f.id('ceil1'), x: 930, y: 180, w: 340, h: 26, kind: 'phase_a' },
          { id: f.id('ceil2'), x: 1340, y: 180, w: 340, h: 26, kind: 'phase_b' },
          { id: f.id('mid'), x: 1750, y: 590, w: 260, h: 30, kind: 'solid' },
          { id: f.id('rail'), x: 2070, y: 580, w: 180, h: 22, kind: 'conveyor', conveyorSpeed: 200 },
          { id: f.id('end'), x: 2300, y: 600, w: 250, h: 40, kind: 'solid' },
        ],
        gravityPrisms: [
          { id: f.id('gp1'), x: 860, y: 500, targetDir: 'up' },
          { id: f.id('gp2'), x: 1700, y: 245, targetDir: 'down' },
        ],
        inkStreams: [],
        switches: [],
        hazards: [
          { id: f.id('saw'), kind: 'saw_orb', x: 1290, y: 230, w: 26, h: 26, moveX: 0, moveY: 85, speed: 2.2, radius: 13 },
        ],
        enemies: [
          { id: f.id('sent'), kind: 'void_sentinel', x: 1900, y: 495, minX: 1810, maxX: 1980, speed: 95, radius: 15 },
        ],
        collectibles: [
          f.lumen(535, 555),
          f.lumen(1100, 235),
          f.lumen(1510, 235),
          f.lumen(2160, 530),
        ],
        powerUps: [{ id: f.id('pu'), x: 1820, y: 545, kind: 'feather', duration: 9 }],
        jumpCrystals: [],
        checkpoints: [{ id: f.id('cp'), x: 1800, y: 590 }],
        npcs: [{ ...NPC_FIFTH_CHORUS, x: 230, y: 640 }],
        loreBeacons: [],
      };
    }

    // VI-2: Chromatic Conduits (Chained Multi-Hop Ink-Streams)
    case 2: {
      return {
        theme: THEME_ACT6_CHROMATIC,
        worldWidth: 2700,
        worldHeight: 900,
        spawn: { x: 100, y: 660 },
        portal: { x: 2530, y: 260 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          echoClone: true,
          inkCast: true,
        },
        platforms: [
          { id: f.id('s'), x: 20, y: 700, w: 320, h: 40, kind: 'solid' },
          { id: f.id('p1'), x: 640, y: 450, w: 220, h: 26, kind: 'wireframe_floor' },
          { id: f.id('ceil'), x: 1060, y: 170, w: 420, h: 28, kind: 'solid' },
          { id: f.id('p2'), x: 1620, y: 620, w: 260, h: 30, kind: 'solid' },
          { id: f.id('end'), x: 2360, y: 300, w: 280, h: 40, kind: 'solid' },
        ],
        inkStreams: [
          { id: f.id('st1'), x1: 290, y1: 660, x2: 680, y2: 410, bidirectional: true, color: '#22D3EE' },
          { id: f.id('st2'), x1: 830, y1: 410, x2: 1120, y2: 230, bidirectional: true, color: '#34D399' },
          { id: f.id('st3'), x1: 1840, y1: 580, x2: 2400, y2: 260, bidirectional: true, color: '#FBBF24' },
        ],
        gravityPrisms: [
          { id: f.id('gp1'), x: 1020, y: 240, targetDir: 'up' },
          { id: f.id('gp2'), x: 1520, y: 240, targetDir: 'down' },
        ],
        switches: [],
        hazards: [
          { id: f.id('spk'), kind: 'spikes', x: 1240, y: 198, w: 56, h: 18, direction: 'down' },
        ],
        enemies: [
          { id: f.id('rift'), kind: 'rift_stalker', x: 1750, y: 620, minX: 1645, maxX: 1840, speed: 105, dashSpeed: 220 },
        ],
        collectibles: [
          f.lumen(485, 535),
          f.lumen(1270, 260),
          f.lumen(1750, 570),
          f.lumen(2120, 420),
        ],
        powerUps: [{ id: f.id('pu'), x: 1680, y: 575, kind: 'shield', duration: 8 }],
        jumpCrystals: [{ id: f.id('jc'), x: 2050, y: 450 }],
        checkpoints: [{ id: f.id('cp'), x: 1670, y: 620 }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // VI-3: Symmetry of Five (Echo Hold + Ink Cast + Beam Occlusion)
    case 3: {
      const gate1 = f.id('hg1');
      const gate2 = f.id('hg2');
      return {
        theme: THEME_ACT6_HARMONIC,
        worldWidth: 2650,
        worldHeight: 840,
        spawn: { x: 100, y: 600 },
        portal: { x: 2490, y: 560 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          echoClone: true,
          inkCast: true,
        },
        platforms: [
          { id: f.id('s'), x: 20, y: 640, w: 620, h: 40, kind: 'solid' },
          { id: gate1, x: 540, y: 480, w: 26, h: 160, kind: 'hold_gate', activeOffsetX: 0, activeOffsetY: -175 },
          { id: f.id('mid'), x: 960, y: 610, w: 720, h: 40, kind: 'solid' },
          { id: gate2, x: 1580, y: 450, w: 26, h: 160, kind: 'hold_gate', activeOffsetX: 0, activeOffsetY: -175 },
          { id: f.id('end'), x: 2240, y: 600, w: 340, h: 40, kind: 'solid' },
        ],
        switches: [
          { id: f.id('hp1'), x: 250, y: 640, targetPlatformId: gate1, kind: 'hold_plate', label: 'Harmonic Gate I' },
          { id: f.id('hp2'), x: 1060, y: 610, targetPlatformId: gate2, kind: 'hold_plate', label: 'Harmonic Gate II' },
        ],
        gravityPrisms: [],
        inkStreams: [],
        hazards: [
          { id: f.id('pb1'), kind: 'pulse_barrier', x: 1320, y: 410, w: 18, h: 200, cycleDuration: 2.0, activeDuration: 1.7, phaseOffset: 0 },
          { id: f.id('saw1'), kind: 'saw_orb', x: 1960, y: 530, w: 26, h: 26, moveX: 0, moveY: 95, speed: 2.3, radius: 13 },
        ],
        enemies: [],
        collectibles: [
          f.lumen(800, 560),
          f.lumen(1450, 560),
          f.lumen(1960, 490),
          f.lumen(2380, 550),
        ],
        powerUps: [{ id: f.id('pu'), x: 1000, y: 565, kind: 'speed', duration: 8 }],
        jumpCrystals: [
          { id: f.id('jc1'), x: 800, y: 590 },
          { id: f.id('jc2'), x: 1960, y: 575 },
        ],
        checkpoints: [{ id: f.id('cp'), x: 1010, y: 610 }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // VI-4: Prismatic Surge (Fast Whiteout Chase)
    case 4: {
      return {
        theme: THEME_ACT6_HARMONIC,
        worldWidth: 3400,
        worldHeight: 840,
        spawn: { x: 170, y: 580 },
        portal: { x: 3240, y: 430 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          echoClone: true,
          inkCast: true,
        },
        whiteoutChase: {
          enabled: true,
          axis: 'x',
          startPos: -190,
          speed: 162,
        },
        platforms: [
          { id: f.id('s'), x: 20, y: 620, w: 360, h: 40, kind: 'solid' },
          { id: f.id('rail1'), x: 440, y: 600, w: 340, h: 22, kind: 'conveyor', conveyorSpeed: 225 },
          { id: f.id('pa'), x: 860, y: 550, w: 170, h: 24, kind: 'phase_a' },
          { id: f.id('pb'), x: 1110, y: 500, w: 170, h: 24, kind: 'phase_b' },
          { id: f.id('mid'), x: 1370, y: 550, w: 300, h: 30, kind: 'solid' },
          { id: f.id('rail2'), x: 2060, y: 360, w: 340, h: 22, kind: 'conveyor', conveyorSpeed: 230 },
          { id: f.id('unst'), x: 2510, y: 430, w: 200, h: 22, kind: 'unstable_ink', dissolveDuration: 0.65 },
          { id: f.id('wire'), x: 2800, y: 470, w: 200, h: 24, kind: 'wireframe_floor' },
          { id: f.id('end'), x: 3080, y: 470, w: 260, h: 40, kind: 'solid' },
        ],
        inkStreams: [
          { id: f.id('st'), x1: 1620, y1: 510, x2: 2080, y2: 320, color: '#34D399' },
        ],
        gravityPrisms: [],
        switches: [],
        hazards: [],
        enemies: [],
        collectibles: [
          f.lumen(610, 550),
          f.lumen(1195, 450),
          f.lumen(2230, 310),
          f.lumen(2900, 420),
        ],
        powerUps: [{ id: f.id('pu'), x: 1460, y: 505, kind: 'speed', duration: 8 }],
        jumpCrystals: [{ id: f.id('jc'), x: 2740, y: 410 }],
        checkpoints: [{ id: f.id('cp'), x: 1450, y: 550 }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // VI-5: The Four-Wing Nexus (Non-Linear 3-Seal Singularity Hub)
    case 5: {
      const gateR = f.id('hg_r');
      return {
        theme: THEME_ACT6_CHROMATIC,
        worldWidth: 2560,
        worldHeight: 960,
        spawn: { x: 1280, y: 690 },
        portal: { x: 1280, y: 420 },
        portalLockedBySeals: true,
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          echoClone: true,
          inkCast: true,
        },
        platforms: [
          { id: f.id('hub'), x: 1090, y: 740, w: 380, h: 40, kind: 'solid' },
          { id: f.id('p_plat'), x: 1170, y: 465, w: 220, h: 24, kind: 'solid' },
          { id: f.id('spr_h'), x: 1245, y: 722, w: 70, h: 18, kind: 'spring' },

          // West Wing (Gravity + Phase)
          { id: f.id('w1'), x: 760, y: 690, w: 210, h: 24, kind: 'phase_a' },
          { id: f.id('w_c'), x: 170, y: 210, w: 500, h: 28, kind: 'solid' },
          { id: f.id('w_s'), x: 150, y: 540, w: 240, h: 28, kind: 'solid' },

          // East Wing (Echo Hold + Saw)
          { id: f.id('e1'), x: 1570, y: 690, w: 240, h: 28, kind: 'solid' },
          { id: f.id('e2'), x: 1900, y: 660, w: 480, h: 32, kind: 'solid' },
          { id: gateR, x: 2120, y: 500, w: 26, h: 160, kind: 'hold_gate', activeOffsetX: 0, activeOffsetY: -175 },

          // Crown Wing
          { id: f.id('crown'), x: 1100, y: 185, w: 360, h: 26, kind: 'wireframe_floor' },
        ],
        gravityPrisms: [
          { id: f.id('gp1'), x: 640, y: 580, targetDir: 'up' },
          { id: f.id('gp2'), x: 260, y: 285, targetDir: 'down' },
        ],
        inkStreams: [
          { id: f.id('st_c'), x1: 1210, y1: 425, x2: 1210, y2: 145, bidirectional: true, color: '#34D399' },
          { id: f.id('st_w'), x1: 270, y1: 495, x2: 1130, y2: 685, color: '#22D3EE' },
          { id: f.id('st_e'), x1: 2290, y1: 615, x2: 1430, y2: 685, color: '#FBBF24' },
        ],
        switches: [
          { id: f.id('s1'), x: 230, y: 540, targetPlatformId: f.id('x1'), kind: 'seal_pylon', label: 'Seal I' },
          { id: f.id('hp'), x: 1960, y: 660, targetPlatformId: gateR, kind: 'hold_plate', label: 'East Gate' },
          { id: f.id('s2'), x: 2240, y: 660, targetPlatformId: f.id('x2'), kind: 'seal_pylon', label: 'Seal II' },
          { id: f.id('s3'), x: 1380, y: 185, targetPlatformId: f.id('x3'), kind: 'seal_pylon', label: 'Seal III' },
        ],
        hazards: [
          { id: f.id('saw'), kind: 'saw_orb', x: 430, y: 255, w: 26, h: 26, moveX: 0, moveY: 95, speed: 2.3, radius: 13 },
        ],
        enemies: [
          { id: f.id('sent'), kind: 'void_sentinel', x: 1690, y: 600, minX: 1590, maxX: 1790, speed: 105, radius: 15 },
        ],
        collectibles: [
          f.lumen(420, 280),
          f.lumen(2240, 610),
          f.lumen(1280, 140),
          f.lumen(865, 645),
        ],
        powerUps: [{ id: f.id('pu'), x: 1280, y: 690, kind: 'magnet', duration: 10 }],
        jumpCrystals: [],
        checkpoints: [{ id: f.id('cp'), x: 1280, y: 740 }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // VI-6: Playable Mid-Act Boss Arena (The Chromatic Weaver)
    case 6: {
      return {
        theme: THEME_ACT6_HARMONIC,
        worldWidth: 1420,
        worldHeight: 860,
        spawn: { x: 140, y: 680 },
        portal: { x: 710, y: 310 },
        portalLockedBySeals: true,
        bossEncounter: {
          id: f.id('boss_weaver'),
          name: 'The Chromatic Weaver',
          title: 'Architect of Five Harmonics',
          x: 710,
          y: 235,
          maxHp: 4,
          radius: 46,
          style: 'chromatic_weaver',
          attackInterval: 2.5,
        },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          echoClone: true,
          inkCast: true,
        },
        platforms: [
          { id: f.id('f1'), x: 60, y: 720, w: 340, h: 36, kind: 'solid' },
          { id: f.id('f2'), x: 450, y: 720, w: 230, h: 26, kind: 'wireframe_floor' },
          { id: f.id('f3'), x: 740, y: 720, w: 230, h: 26, kind: 'wireframe_floor' },
          { id: f.id('f4'), x: 1020, y: 720, w: 340, h: 36, kind: 'solid' },
          { id: f.id('ml'), x: 150, y: 505, w: 230, h: 26, kind: 'solid' },
          { id: f.id('mr'), x: 1040, y: 505, w: 230, h: 26, kind: 'solid' },
          { id: f.id('ul'), x: 250, y: 290, w: 210, h: 24, kind: 'phase_a' },
          { id: f.id('ur'), x: 960, y: 290, w: 210, h: 24, kind: 'phase_b' },
          { id: f.id('top'), x: 580, y: 350, w: 260, h: 26, kind: 'solid' },
          { id: f.id('spr_l'), x: 110, y: 702, w: 72, h: 18, kind: 'spring' },
          { id: f.id('spr_r'), x: 1240, y: 702, w: 72, h: 18, kind: 'spring' },
        ],
        inkStreams: [
          { id: f.id('st_l'), x1: 340, y1: 465, x2: 610, y2: 305, bidirectional: true, color: '#34D399' },
          { id: f.id('st_r'), x1: 1080, y1: 465, x2: 810, y2: 305, bidirectional: true, color: '#34D399' },
        ],
        gravityPrisms: [],
        switches: [
          { id: f.id('s1'), x: 240, y: 505, targetPlatformId: f.id('w1'), kind: 'seal_pylon', label: 'Seal I' },
          { id: f.id('s2'), x: 1180, y: 505, targetPlatformId: f.id('w2'), kind: 'seal_pylon', label: 'Seal II' },
          { id: f.id('s3'), x: 355, y: 290, targetPlatformId: f.id('w3'), kind: 'seal_pylon', label: 'Seal III' },
          { id: f.id('s4'), x: 1065, y: 290, targetPlatformId: f.id('w4'), kind: 'seal_pylon', label: 'Seal IV' },
        ],
        hazards: [],
        enemies: [],
        collectibles: [
          f.lumen(240, 455),
          f.lumen(1180, 455),
          f.lumen(355, 240),
          f.lumen(1065, 240),
        ],
        powerUps: [
          { id: f.id('pu1'), x: 550, y: 675, kind: 'shield', duration: 9 },
          { id: f.id('pu2'), x: 870, y: 675, kind: 'invincible', duration: 7 },
        ],
        jumpCrystals: [{ id: f.id('jc'), x: 710, y: 540 }],
        checkpoints: [{ id: f.id('cp'), x: 160, y: 720 }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // VI-7: Celestial Chimney (Vertical Multi-Axis Climb)
    case 7: {
      return {
        theme: THEME_ACT6_CHROMATIC,
        worldWidth: 1200,
        worldHeight: 1680,
        spawn: { x: 160, y: 1520 },
        portal: { x: 960, y: 170 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          echoClone: true,
          inkCast: true,
        },
        platforms: [
          { id: f.id('b'), x: 80, y: 1560, w: 380, h: 40, kind: 'solid' },
          { id: f.id('s1'), x: 390, y: 1542, w: 72, h: 18, kind: 'spring' },
          { id: f.id('p1'), x: 560, y: 1350, w: 260, h: 26, kind: 'phase_a' },
          { id: f.id('p2'), x: 840, y: 1180, w: 240, h: 26, kind: 'phase_b' },
          { id: f.id('ceil'), x: 380, y: 760, w: 540, h: 28, kind: 'solid' },
          { id: f.id('p3'), x: 130, y: 920, w: 230, h: 28, kind: 'solid' },
          { id: f.id('p4'), x: 240, y: 500, w: 240, h: 26, kind: 'wireframe_floor' },
          { id: f.id('end'), x: 800, y: 215, w: 310, h: 38, kind: 'solid' },
        ],
        gravityPrisms: [
          { id: f.id('gp1'), x: 900, y: 960, targetDir: 'up' },
          { id: f.id('gp2'), x: 320, y: 810, targetDir: 'down' },
        ],
        inkStreams: [
          { id: f.id('st1'), x1: 350, y1: 460, x2: 835, y2: 175, color: '#22D3EE' },
        ],
        switches: [],
        hazards: [
          { id: f.id('saw'), kind: 'saw_orb', x: 640, y: 810, w: 26, h: 26, moveX: 160, moveY: 0, speed: 2.3, radius: 13 },
        ],
        enemies: [
          { id: f.id('sent'), kind: 'void_sentinel', x: 680, y: 1210, minX: 560, maxX: 800, speed: 105, radius: 15 },
        ],
        collectibles: [
          f.lumen(690, 1300),
          f.lumen(650, 850),
          f.lumen(360, 455),
          f.lumen(620, 310),
        ],
        powerUps: [{ id: f.id('pu'), x: 220, y: 875, kind: 'feather', duration: 9 }],
        jumpCrystals: [{ id: f.id('jc'), x: 460, y: 650 }],
        checkpoints: [
          { id: f.id('cp1'), x: 660, y: 1350 },
          { id: f.id('cp2'), x: 240, y: 920 },
        ],
        npcs: [],
        loreBeacons: [],
      };
    }

    // VI-8: Chrono-Lattice Gauntlet
    case 8: {
      const gate = f.id('hg');
      return {
        theme: THEME_ACT6_HARMONIC,
        worldWidth: 2700,
        worldHeight: 840,
        spawn: { x: 100, y: 600 },
        portal: { x: 2530, y: 540 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          echoClone: true,
          inkCast: true,
        },
        platforms: [
          { id: f.id('s'), x: 20, y: 640, w: 580, h: 40, kind: 'solid' },
          { id: f.id('mov1'), x: 690, y: 600, w: 180, h: 24, kind: 'moving', moveX: 120, moveY: 0, speed: 1.9 },
          { id: f.id('m2'), x: 1080, y: 600, w: 660, h: 36, kind: 'solid' },
          { id: gate, x: 1640, y: 440, w: 26, h: 160, kind: 'hold_gate', activeOffsetX: 0, activeOffsetY: -175 },
          { id: f.id('wire'), x: 1840, y: 560, w: 240, h: 26, kind: 'wireframe_floor' },
          { id: f.id('end'), x: 2260, y: 580, w: 360, h: 40, kind: 'solid' },
        ],
        switches: [
          { id: f.id('hp'), x: 1180, y: 600, targetPlatformId: gate, kind: 'hold_plate', label: 'Chrono Gate' },
        ],
        gravityPrisms: [],
        inkStreams: [],
        hazards: [
          { id: f.id('pb1'), kind: 'pulse_barrier', x: 420, y: 440, w: 18, h: 200, cycleDuration: 1.9, activeDuration: 1.6, phaseOffset: 0 },
          { id: f.id('pb2'), kind: 'pulse_barrier', x: 1450, y: 400, w: 18, h: 200, cycleDuration: 1.9, activeDuration: 1.6, phaseOffset: 0.3 },
        ],
        enemies: [
          { id: f.id('rift'), kind: 'rift_stalker', x: 1960, y: 560, minX: 1865, maxX: 2055, speed: 115, dashSpeed: 240 },
        ],
        collectibles: [
          f.lumen(520, 585),
          f.lumen(820, 550),
          f.lumen(1540, 545),
          f.lumen(2150, 500),
        ],
        powerUps: [{ id: f.id('pu'), x: 1130, y: 555, kind: 'time_dilation', duration: 8 }],
        jumpCrystals: [{ id: f.id('jc'), x: 2150, y: 530 }],
        checkpoints: [{ id: f.id('cp'), x: 1140, y: 600 }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // VI-9: Rising Continuum Tide (Vertical Whiteout Chase)
    case 9: {
      return {
        theme: THEME_ACT6_CHROMATIC,
        worldWidth: 1240,
        worldHeight: 1720,
        spawn: { x: 180, y: 1540 },
        portal: { x: 960, y: 165 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          echoClone: true,
          inkCast: true,
        },
        whiteoutChase: {
          enabled: true,
          axis: 'y',
          startPos: 1780,
          speed: -94,
        },
        platforms: [
          { id: f.id('b'), x: 80, y: 1580, w: 360, h: 40, kind: 'solid' },
          { id: f.id('s1'), x: 360, y: 1562, w: 70, h: 18, kind: 'spring' },
          { id: f.id('l1'), x: 540, y: 1360, w: 280, h: 28, kind: 'solid' },
          { id: f.id('l2'), x: 180, y: 1120, w: 240, h: 28, kind: 'solid' },
          { id: f.id('s2'), x: 210, y: 1102, w: 70, h: 18, kind: 'spring' },
          { id: f.id('l3'), x: 470, y: 880, w: 270, h: 28, kind: 'solid' },
          { id: f.id('l4'), x: 780, y: 520, w: 250, h: 28, kind: 'wireframe_floor' },
          { id: f.id('l5'), x: 400, y: 340, w: 240, h: 26, kind: 'solid' },
          { id: f.id('end'), x: 780, y: 210, w: 320, h: 38, kind: 'solid' },
        ],
        inkStreams: [
          { id: f.id('st1'), x1: 680, y1: 840, x2: 880, y2: 475, color: '#34D399' },
          { id: f.id('st2'), x1: 520, y1: 300, x2: 830, y2: 170, color: '#FDE047' },
        ],
        gravityPrisms: [],
        switches: [],
        hazards: [],
        enemies: [],
        collectibles: [
          f.lumen(680, 1315),
          f.lumen(300, 1070),
          f.lumen(900, 475),
          f.lumen(520, 295),
        ],
        powerUps: [{ id: f.id('pu'), x: 580, y: 835, kind: 'speed', duration: 8 }],
        jumpCrystals: [
          { id: f.id('jc1'), x: 480, y: 1210 },
          { id: f.id('jc2'), x: 640, y: 400 },
        ],
        checkpoints: [{ id: f.id('cp'), x: 560, y: 880 }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // VI-10: Mirror of All Axes (3-Seal Mastery Hub)
    case 10: {
      const gateT = f.id('hg_m');
      return {
        theme: THEME_ACT6_HARMONIC,
        worldWidth: 2560,
        worldHeight: 960,
        spawn: { x: 1280, y: 690 },
        portal: { x: 1280, y: 420 },
        portalLockedBySeals: true,
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          echoClone: true,
          inkCast: true,
        },
        platforms: [
          { id: f.id('hub'), x: 1100, y: 740, w: 360, h: 40, kind: 'solid' },
          { id: f.id('p_plat'), x: 1170, y: 465, w: 220, h: 24, kind: 'solid' },
          { id: f.id('spr_h'), x: 1245, y: 722, w: 70, h: 18, kind: 'spring' },

          // West Gravity + Phase
          { id: f.id('w1'), x: 780, y: 690, w: 190, h: 24, kind: 'phase_b' },
          { id: f.id('w_c'), x: 180, y: 210, w: 480, h: 28, kind: 'solid' },
          { id: f.id('w_s'), x: 160, y: 540, w: 240, h: 28, kind: 'solid' },

          // East Echo + Pulse
          { id: f.id('e1'), x: 1560, y: 690, w: 250, h: 28, kind: 'solid' },
          { id: f.id('e2'), x: 1900, y: 660, w: 480, h: 32, kind: 'solid' },
          { id: gateT, x: 2120, y: 500, w: 26, h: 160, kind: 'hold_gate', activeOffsetX: 0, activeOffsetY: -175 },

          // Zenith Wing
          { id: f.id('zen'), x: 1090, y: 185, w: 380, h: 26, kind: 'solid' },
        ],
        gravityPrisms: [
          { id: f.id('gp1'), x: 630, y: 580, targetDir: 'up' },
          { id: f.id('gp2'), x: 260, y: 285, targetDir: 'down' },
        ],
        inkStreams: [
          { id: f.id('st_z'), x1: 1210, y1: 425, x2: 1210, y2: 145, bidirectional: true, color: '#FDE047' },
          { id: f.id('st_w'), x1: 280, y1: 495, x2: 1130, y2: 685, color: '#22D3EE' },
          { id: f.id('st_e'), x1: 2290, y1: 615, x2: 1430, y2: 685, color: '#34D399' },
        ],
        switches: [
          { id: f.id('s1'), x: 240, y: 540, targetPlatformId: f.id('y1'), kind: 'seal_pylon', label: 'Seal I' },
          { id: f.id('hp'), x: 1950, y: 660, targetPlatformId: gateT, kind: 'hold_plate', label: 'Mirror Gate' },
          { id: f.id('s2'), x: 2240, y: 660, targetPlatformId: f.id('y2'), kind: 'seal_pylon', label: 'Seal II' },
          { id: f.id('s3'), x: 1380, y: 185, targetPlatformId: f.id('y3'), kind: 'seal_pylon', label: 'Seal III' },
        ],
        hazards: [
          { id: f.id('pb'), kind: 'pulse_barrier', x: 2040, y: 470, w: 18, h: 190, cycleDuration: 2.0, activeDuration: 1.55, phaseOffset: 0 },
        ],
        enemies: [
          { id: f.id('rift'), kind: 'rift_stalker', x: 1690, y: 690, minX: 1585, maxX: 1785, speed: 115, dashSpeed: 240 },
        ],
        collectibles: [
          f.lumen(420, 280),
          f.lumen(2240, 610),
          f.lumen(1280, 140),
          f.lumen(875, 645),
        ],
        powerUps: [{ id: f.id('pu'), x: 1280, y: 690, kind: 'shield', duration: 10 }],
        jumpCrystals: [],
        checkpoints: [{ id: f.id('cp'), x: 1280, y: 740 }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // VI-11: The Final Margin (Ultimate Gauntlet)
    case 11: {
      return {
        theme: THEME_ACT6_OMEGA,
        worldWidth: 3350,
        worldHeight: 860,
        spawn: { x: 140, y: 600 },
        portal: { x: 3190, y: 410 },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          echoClone: true,
          inkCast: true,
        },
        whiteoutChase: {
          enabled: true,
          axis: 'x',
          startPos: -220,
          speed: 154,
        },
        platforms: [
          { id: f.id('s'), x: 20, y: 640, w: 320, h: 40, kind: 'solid' },
          { id: f.id('rail1'), x: 420, y: 610, w: 320, h: 22, kind: 'conveyor', conveyorSpeed: 220 },
          { id: f.id('pa'), x: 830, y: 550, w: 160, h: 24, kind: 'phase_a' },
          { id: f.id('ceil'), x: 1060, y: 185, w: 460, h: 28, kind: 'solid' },
          { id: f.id('mid'), x: 1620, y: 580, w: 340, h: 30, kind: 'solid' },
          { id: f.id('pb'), x: 2050, y: 520, w: 170, h: 24, kind: 'phase_b' },
          { id: f.id('high'), x: 2480, y: 350, w: 280, h: 28, kind: 'wireframe_floor' },
          { id: f.id('end'), x: 3010, y: 450, w: 280, h: 40, kind: 'solid' },
        ],
        gravityPrisms: [
          { id: f.id('gp1'), x: 980, y: 485, targetDir: 'up' },
          { id: f.id('gp2'), x: 1510, y: 245, targetDir: 'down' },
        ],
        inkStreams: [
          { id: f.id('st'), x1: 2190, y1: 480, x2: 2520, y2: 310, color: '#FDE047' },
        ],
        switches: [],
        hazards: [
          { id: f.id('saw1'), kind: 'saw_orb', x: 1280, y: 240, w: 26, h: 26, moveX: 0, moveY: 80, speed: 2.4, radius: 13 },
          { id: f.id('pb_end'), kind: 'pulse_barrier', x: 2660, y: 180, w: 18, h: 170, cycleDuration: 1.85, activeDuration: 0.95, phaseOffset: 0 },
        ],
        enemies: [
          { id: f.id('sent'), kind: 'void_sentinel', x: 1790, y: 485, minX: 1670, maxX: 1910, speed: 115, radius: 15 },
        ],
        collectibles: [
          f.lumen(580, 560),
          f.lumen(1290, 260),
          f.lumen(2135, 470),
          f.lumen(2880, 360),
        ],
        powerUps: [{ id: f.id('pu'), x: 1680, y: 535, kind: 'invincible', duration: 7 }],
        jumpCrystals: [{ id: f.id('jc'), x: 2880, y: 400 }],
        checkpoints: [{ id: f.id('cp'), x: 1680, y: 580 }],
        npcs: [],
        loreBeacons: [],
      };
    }

    // VI-12: Grand Finale Playable Boss Arena (Omega Continuum — 5-Seal Boss)
    default: {
      const gateCenter = f.id('hg_omega');
      return {
        theme: THEME_ACT6_OMEGA,
        worldWidth: 1520,
        worldHeight: 900,
        spawn: { x: 150, y: 710 },
        portal: { x: 760, y: 310, isGreatAperture: true },
        portalLockedBySeals: true,
        bossEncounter: {
          id: f.id('boss_omega'),
          name: 'The Omega Polytope',
          title: 'Sovereign Core of All Five Axes',
          x: 760,
          y: 230,
          maxHp: 5,
          radius: 52,
          style: 'omega_polytope',
          attackInterval: 2.35,
          flipsGravityInPhase2: true,
        },
        abilities: {
          doubleJump: true,
          phaseShift: true,
          gravityFlip: true,
          echoClone: true,
          inkCast: true,
        },
        introLore:
          'Grand Finale: Shatter all 5 Resonance Seals across the Omega Arena—including the Echo-Locked Core Seal—to ascend as Sovereign of Five Axes!',
        platforms: [
          { id: f.id('f_l'), x: 60, y: 750, w: 360, h: 36, kind: 'solid' },
          { id: f.id('f_c1'), x: 460, y: 750, w: 260, h: 26, kind: 'wireframe_floor' },
          { id: f.id('f_c2'), x: 800, y: 750, w: 260, h: 26, kind: 'wireframe_floor' },
          { id: f.id('f_r'), x: 1100, y: 750, w: 360, h: 36, kind: 'solid' },
          { id: f.id('ml'), x: 150, y: 530, w: 240, h: 26, kind: 'solid' },
          { id: f.id('mr'), x: 1130, y: 530, w: 240, h: 26, kind: 'solid' },
          { id: f.id('ceil_l'), x: 170, y: 130, w: 320, h: 28, kind: 'solid' },
          { id: f.id('ceil_r'), x: 1030, y: 130, w: 320, h: 28, kind: 'solid' },
          { id: f.id('top_hub'), x: 610, y: 355, w: 300, h: 26, kind: 'solid' },
          { id: f.id('bot_vault'), x: 620, y: 635, w: 280, h: 26, kind: 'solid' },
          { id: gateCenter, x: 745, y: 515, w: 24, h: 120, kind: 'hold_gate', activeOffsetX: 0, activeOffsetY: -125 },
          { id: f.id('spr_l'), x: 100, y: 732, w: 72, h: 18, kind: 'spring' },
          { id: f.id('spr_r'), x: 1348, y: 732, w: 72, h: 18, kind: 'spring' },
        ],
        inkStreams: [
          { id: f.id('st_l'), x1: 350, y1: 490, x2: 635, y2: 310, bidirectional: true, color: '#22D3EE' },
          { id: f.id('st_r'), x1: 1170, y1: 490, x2: 885, y2: 310, bidirectional: true, color: '#22D3EE' },
        ],
        gravityPrisms: [
          { id: f.id('gp_l'), x: 430, y: 420, targetDir: 'flip' },
          { id: f.id('gp_r'), x: 1090, y: 420, targetDir: 'flip' },
        ],
        switches: [
          { id: f.id('s1'), x: 250, y: 530, targetPlatformId: f.id('o1'), kind: 'seal_pylon', label: 'Seal I' },
          { id: f.id('s2'), x: 1270, y: 530, targetPlatformId: f.id('o2'), kind: 'seal_pylon', label: 'Seal II' },
          { id: f.id('s3'), x: 330, y: 158, targetPlatformId: f.id('o3'), kind: 'seal_pylon', label: 'Seal III' },
          { id: f.id('s4'), x: 1190, y: 158, targetPlatformId: f.id('o4'), kind: 'seal_pylon', label: 'Seal IV' },
          { id: f.id('hp_c'), x: 645, y: 635, targetPlatformId: gateCenter, kind: 'hold_plate', label: 'Core Gate' },
          { id: f.id('s5'), x: 845, y: 635, targetPlatformId: f.id('o5'), kind: 'seal_pylon', label: 'Omega Seal' },
        ],
        hazards: [],
        enemies: [],
        collectibles: [
          f.lumen(250, 480),
          f.lumen(1270, 480),
          f.lumen(330, 210),
          f.lumen(1190, 210),
          f.lumen(845, 585),
        ],
        powerUps: [
          { id: f.id('pu1'), x: 520, y: 705, kind: 'shield', duration: 10 },
          { id: f.id('pu2'), x: 1000, y: 705, kind: 'feather', duration: 10 },
        ],
        jumpCrystals: [{ id: f.id('jc'), x: 760, y: 465 }],
        checkpoints: [{ id: f.id('cp'), x: 160, y: 750 }],
        npcs: [],
        loreBeacons: [],
      };
    }
  }
}

const ACT5_META: ReadonlyArray<{
  title: string;
  tier: string;
  atmosphere: string;
}> = [
  { title: 'The Torn Margin', tier: '90° Margin Anomaly', atmosphere: 'Every Ink-Portal rotates gravity 90°, turning walls and ceilings into walkable planes.' },
  { title: 'Twin Ink Reflections', tier: 'Chrono Anomaly', atmosphere: 'Temporal Echo clones linger 3.5 seconds behind to depress floor, wall, and ceiling Hold Plates.' },
  { title: 'Draftsman’s Brush', tier: 'Ink-Cast Anomaly', atmosphere: 'Stamp horizontal and vertical Ink Ledges along sheer shafts between Ink-Portals and Ink-Streams.' },
  { title: 'Whiteout Tide', tier: 'Erasure Chase', atmosphere: 'Outrun the Null Whiteout wave across horizontal Vector Rails, vertical walls, and overhead ceilings.' },
  { title: 'The Sealed Hub', tier: 'Hub Anomaly', atmosphere: 'Cycle 360° clockwise and counter-clockwise Anomaly Wings to shatter both Anchor Seals.' },
  { title: 'Warden of Erasure', tier: 'Boss Arena I', atmosphere: 'Scale the left and right walls through corner Ink-Portals to shatter The Un-Inker Sentinel’s Seals.' },
  { title: 'Inverted Chimney', tier: 'Vertical Anomaly', atmosphere: 'Spiral skyward across Right Wall, Ceiling, and Left Wall planes through chained Ink-Portals.' },
  { title: 'Chrono Beam Corridor', tier: 'Occlusion Anomaly', atmosphere: 'Leave Temporal Echo silhouettes inside vertical and horizontal Pulse Beams to carve safe shadows.' },
  { title: 'Rising Bleach Flood', tier: 'Vertical Chase', atmosphere: 'Sprint up vertical walls and dash across overhead beams ahead of the rising Null Whiteout.' },
  { title: 'Paradox Vault', tier: 'Tri-Wing Hub', atmosphere: 'Three Wings test Left Wall (90°), Right Wall (270°), and Sky Ceiling (180°) traversal.' },
  { title: 'Edge of the Page', tier: 'Margin Gauntlet', atmosphere: 'Chain a full 360° Anomaly rotation loop along the margin while outpacing the Whiteout wave.' },
  { title: 'Throne of the Un-Inker', tier: 'Act V Final Boss', atmosphere: 'Arch-Draftsman Null commands four floor, wall, and ceiling Seals in a 4-plane Anomaly Throne.' },
];

const ACT6_META: ReadonlyArray<{
  title: string;
  tier: string;
  atmosphere: string;
}> = [
  { title: 'Harmonic Reversal', tier: 'Fifth-Axis Awakening', atmosphere: 'Cobalt and Copper Phase planes weave cleanly through inverted-gravity chambers.' },
  { title: 'Chromatic Conduits', tier: 'Stream Resonance', atmosphere: 'Triple-chained Ink-Streams launch Dot across suspended prismatic islands.' },
  { title: 'Symmetry of Five', tier: 'Chrono-Cast', atmosphere: 'Combine Echo Hold Plates, beam occlusion, and mid-air Ink-Cast ledges in rhythm.' },
  { title: 'Prismatic Surge', tier: 'Harmonic Chase', atmosphere: 'High-speed Whiteout sweeps across phase-shifted Vector Rails.' },
  { title: 'The Four-Wing Nexus', tier: 'Nexus Hub', atmosphere: 'Three harmonic wings loop through Ink-Streams back into the central locked Aperture.' },
  { title: 'Weaver of the Fifth Axis', tier: 'Boss Arena II', atmosphere: 'The Chromatic Weaver guards four phase-split Resonance Seals.' },
  { title: 'Celestial Chimney', tier: 'Fifth-Axis Spire', atmosphere: 'A towering multi-axis ascent weaving phase planes, Sentinels, and Ink-Streams.' },
  { title: 'Chrono-Lattice Gauntlet', tier: 'Lattice Mastery', atmosphere: 'Time Dilation, moving rails, and Echo beam shields synchronize into one flow.' },
  { title: 'Rising Continuum Tide', tier: 'Apex Vertical Chase', atmosphere: 'A relentless chromatic wave rises beneath fast vertical Ink-Streams.' },
  { title: 'Mirror of All Axes', tier: 'Omni-Wing Hub', atmosphere: 'Three master wings fuse every mechanic across all six Acts.' },
  { title: 'The Final Margin', tier: 'Omega Approach', atmosphere: 'One last exhilarating sprint before the Fifth-Axis Sovereign Throne.' },
  { title: 'Omega Continuum', tier: 'Grand Finale Boss', atmosphere: 'Shatter all five Seals against the Omega Polytope to claim the Fifth-Axis Crown.' },
];

export function buildAct5AnomalyStage(stageNum: number): ChapterDef {
  const index = 72 + stageNum; // 73..84
  const meta = ACT5_META[stageNum - 1];
  const draft = createAct5Draft(stageNum);
  return {
    index,
    act: 5,
    stageKind: 'anomaly',
    stageNumber: stageNum,
    stageTotal: 12,
    difficultyTier: meta.tier,
    visualArchetype: 9,
    roman: `V-${stageNum}`,
    title: meta.title,
    subtitle: `Anomaly ${stageNum} of 12 · ${meta.tier}`,
    atmosphere: meta.atmosphere,
    actLabel: 'Act V · The Unwritten Margin',
    trialRange: `Anomaly ${stageNum} of 12`,
    worldWidth: draft.worldWidth,
    worldHeight: draft.worldHeight,
    spawn: draft.spawn,
    portal: draft.portal,
    abilities: {
      ...draft.abilities,
      gravityRotate: true,
    },
    theme: draft.theme,
    platforms: draft.platforms,
    switches: draft.switches,
    hazards: draft.hazards,
    enemies: draft.enemies,
    collectibles: draft.collectibles,
    powerUps: draft.powerUps,
    jumpCrystals: draft.jumpCrystals,
    checkpoints: draft.checkpoints,
    npcs: draft.npcs,
    loreBeacons: [
      ...(draft.introLore
        ? [
            {
              id: `lore_a5_${stageNum}`,
              x: draft.spawn.x + 24,
              y: draft.spawn.y + 40,
              text: draft.introLore,
            },
          ]
        : []),
      ...draft.loreBeacons,
    ],
    gravityPrisms: draft.gravityPrisms,
    anomalyPortals: draft.anomalyPortals ?? [],
    anomalyGravityRotation: true,
    inkStreams: draft.inkStreams,
    whiteoutChase: draft.whiteoutChase,
    bossEncounter: draft.bossEncounter,
    portalLockedBySeals: draft.portalLockedBySeals,
  };
}

export function buildAct6SingularityStage(stageNum: number): ChapterDef {
  const index = 84 + stageNum; // 85..96
  const meta = ACT6_META[stageNum - 1];
  const draft = createAct6Draft(stageNum);
  return {
    index,
    act: 6,
    stageKind: 'singularity',
    stageNumber: stageNum,
    stageTotal: 12,
    difficultyTier: meta.tier,
    visualArchetype: 10,
    roman: `VI-${stageNum}`,
    title: meta.title,
    subtitle: `Singularity ${stageNum} of 12 · ${meta.tier}`,
    atmosphere: meta.atmosphere,
    actLabel: 'Act VI · The Fifth Axis',
    trialRange: `Singularity ${stageNum} of 12`,
    worldWidth: draft.worldWidth,
    worldHeight: draft.worldHeight,
    spawn: draft.spawn,
    portal: draft.portal,
    abilities: draft.abilities,
    theme: draft.theme,
    platforms: draft.platforms,
    switches: draft.switches,
    hazards: draft.hazards,
    enemies: draft.enemies,
    collectibles: draft.collectibles,
    powerUps: draft.powerUps,
    jumpCrystals: draft.jumpCrystals,
    checkpoints: draft.checkpoints,
    npcs: draft.npcs,
    loreBeacons: [
      ...(draft.introLore
        ? [
            {
              id: `lore_a6_${stageNum}`,
              x: draft.spawn.x + 24,
              y: draft.spawn.y + 40,
              text: draft.introLore,
            },
          ]
        : []),
      ...draft.loreBeacons,
    ],
    gravityPrisms: draft.gravityPrisms,
    inkStreams: draft.inkStreams,
    whiteoutChase: draft.whiteoutChase,
    bossEncounter: draft.bossEncounter,
    portalLockedBySeals: draft.portalLockedBySeals,
  };
}
