import type {
  AnomalyPortalDef,
  ChapterDef,
  ChapterTheme,
  CheckpointDef,
  CollectibleDef,
  EnemyDef,
  HazardDef,
  JumpCrystalDef,
  LoreBeaconDef,
  NpcDef,
  PlatformDef,
  PowerUpDef,
  SwitchDef,
} from '../game/types';
import type {
  CustomLevelInput,
  CustomLevelValidationResult,
} from './types';

export const DEFAULT_SDK_THEME: ChapterTheme = {
  bgTop: '#0B1324',
  bgBottom: '#162544',
  gridColor: 'rgba(148, 163, 184, 0.10)',
  inkPrimary: '#F8FAFC',
  inkSecondary: '#94A3B8',
  platformFill: '#1E293B',
  platformStroke: '#60A5FA',
  accent: '#F59E0B',
  dotColor: '#FFFBEB',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(251, 191, 36, 0.40)',
  hazardColor: '#F43F5E',
  depthHint: 0.4,
  isLightBg: false,
};

const MAX_SDK_PLATFORMS = 250;
const MAX_SDK_ENTITIES = 250;
const MAX_SDK_WORLD_WIDTH = 30000;
const MAX_SDK_WORLD_HEIGHT = 15000;
const MAX_SDK_TEXT_LEN = 240;

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  if (!isFiniteNumber(v)) return fallback;
  return Math.max(min, Math.min(max, v));
}

function sanitizeText(v: unknown, fallback: string, maxLen = MAX_SDK_TEXT_LEN): string {
  if (typeof v !== 'string') return fallback;
  const clean = v.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
  return clean.length > 0 ? clean : fallback;
}

function sanitizeId(v: unknown, fallback: string): string {
  if (typeof v !== 'string') return fallback;
  const clean = v
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 64);
  if (!clean || clean === '__proto__' || clean === 'constructor' || clean === 'prototype') {
    return fallback;
  }
  return clean;
}

const SAFE_COLOR_RE =
  /^(#[0-9a-fA-F]{3,8}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)|rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(0|1|0?\.\d+)\s*\)|[a-zA-Z]{3,20})$/;

function sanitizeCssColor(v: unknown, fallback: string): string {
  if (typeof v !== 'string') return fallback;
  const trimmed = v.trim();
  return SAFE_COLOR_RE.test(trimmed) ? trimmed : fallback;
}

function sanitizeSdkTheme(raw: unknown): ChapterTheme {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_SDK_THEME };
  }
  const t = raw as Partial<ChapterTheme>;
  return {
    bgTop: sanitizeCssColor(t.bgTop, DEFAULT_SDK_THEME.bgTop),
    bgBottom: sanitizeCssColor(t.bgBottom, DEFAULT_SDK_THEME.bgBottom),
    gridColor: sanitizeCssColor(t.gridColor, DEFAULT_SDK_THEME.gridColor),
    inkPrimary: sanitizeCssColor(t.inkPrimary, DEFAULT_SDK_THEME.inkPrimary),
    inkSecondary: sanitizeCssColor(t.inkSecondary, DEFAULT_SDK_THEME.inkSecondary),
    platformFill: sanitizeCssColor(t.platformFill, DEFAULT_SDK_THEME.platformFill),
    platformStroke: sanitizeCssColor(t.platformStroke, DEFAULT_SDK_THEME.platformStroke),
    accent: sanitizeCssColor(t.accent, DEFAULT_SDK_THEME.accent),
    dotColor: sanitizeCssColor(t.dotColor, DEFAULT_SDK_THEME.dotColor),
    dotEyeColor: sanitizeCssColor(t.dotEyeColor, DEFAULT_SDK_THEME.dotEyeColor),
    dotGlow: sanitizeCssColor(t.dotGlow, DEFAULT_SDK_THEME.dotGlow),
    hazardColor: sanitizeCssColor(t.hazardColor, DEFAULT_SDK_THEME.hazardColor),
    depthHint: clampNum(t.depthHint, 0, 1, DEFAULT_SDK_THEME.depthHint),
    isLightBg: typeof t.isLightBg === 'boolean' ? t.isLightBg : DEFAULT_SDK_THEME.isLightBg,
  };
}

export function validateCustomLevel(
  input: unknown,
): CustomLevelValidationResult {
  const errors: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, errors: ['Stage definition must be a JSON object.'] };
  }

  const raw = input as Partial<CustomLevelInput>;
  if (typeof raw.title !== 'string' || raw.title.trim().length === 0) {
    errors.push('Missing non-empty "title" string.');
  }

  if (
    !raw.spawn ||
    typeof raw.spawn !== 'object' ||
    Array.isArray(raw.spawn) ||
    !isFiniteNumber(raw.spawn.x) ||
    !isFiniteNumber(raw.spawn.y)
  ) {
    errors.push('"spawn" must specify finite numeric { x, y } coordinates.');
  }

  if (
    !raw.portal ||
    typeof raw.portal !== 'object' ||
    Array.isArray(raw.portal) ||
    !isFiniteNumber(raw.portal.x) ||
    !isFiniteNumber(raw.portal.y)
  ) {
    errors.push('"portal" must specify finite numeric { x, y } coordinates.');
  }

  if (!Array.isArray(raw.platforms) || raw.platforms.length === 0) {
    errors.push('"platforms" must be a non-empty array.');
  } else if (raw.platforms.length > MAX_SDK_PLATFORMS) {
    errors.push(`"platforms" cannot exceed ${MAX_SDK_PLATFORMS} entries.`);
  } else {
    raw.platforms.forEach((p, idx) => {
      if (
        !p ||
        typeof p !== 'object' ||
        Array.isArray(p) ||
        !isFiniteNumber(p.x) ||
        !isFiniteNumber(p.y) ||
        !isFiniteNumber(p.w) ||
        !isFiniteNumber(p.h) ||
        p.w <= 0 ||
        p.h <= 0 ||
        p.w > MAX_SDK_WORLD_WIDTH ||
        p.h > MAX_SDK_WORLD_HEIGHT
      ) {
        errors.push(`Platform[${idx}] must have valid numeric x, y and positive w, h.`);
      }
    });
  }

  const cappedLists: Array<[string, unknown[] | undefined]> = [
    ['hazards', raw.hazards],
    ['switches', raw.switches],
    ['enemies', raw.enemies],
    ['collectibles', raw.collectibles],
    ['powerUps', raw.powerUps],
    ['jumpCrystals', raw.jumpCrystals],
    ['checkpoints', raw.checkpoints],
    ['npcs', raw.npcs],
    ['loreBeacons', raw.loreBeacons],
    ['anomalyPortals', raw.anomalyPortals],
  ];
  for (const [name, list] of cappedLists) {
    if (list !== undefined) {
      if (!Array.isArray(list)) {
        errors.push(`"${name}" must be an array.`);
      } else if (list.length > MAX_SDK_ENTITIES) {
        errors.push(`"${name}" cannot exceed ${MAX_SDK_ENTITIES} entries.`);
      }
    }
  }

  if (
    raw.worldWidth !== undefined &&
    (!isFiniteNumber(raw.worldWidth) ||
      raw.worldWidth < 600 ||
      raw.worldWidth > MAX_SDK_WORLD_WIDTH)
  ) {
    errors.push(`"worldWidth" must be between 600 and ${MAX_SDK_WORLD_WIDTH}.`);
  }
  if (
    raw.worldHeight !== undefined &&
    (!isFiniteNumber(raw.worldHeight) ||
      raw.worldHeight < 400 ||
      raw.worldHeight > MAX_SDK_WORLD_HEIGHT)
  ) {
    errors.push(`"worldHeight" must be between 400 and ${MAX_SDK_WORLD_HEIGHT}.`);
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const chapter = defineCustomLevel(raw as CustomLevelInput);
  return { valid: true, errors: [], chapter };
}

export function defineCustomLevel(input: CustomLevelInput): ChapterDef {
  const platforms: PlatformDef[] = (Array.isArray(input.platforms) ? input.platforms : [])
    .slice(0, MAX_SDK_PLATFORMS)
    .map((p, idx) => ({
      ...p,
      id: sanitizeId(p.id, `sdk_plat_${idx}`),
      kind: p.kind || 'solid',
      x: clampNum(p.x, -2000, MAX_SDK_WORLD_WIDTH, 0),
      y: clampNum(p.y, -2000, MAX_SDK_WORLD_HEIGHT, 0),
      w: clampNum(p.w, 8, MAX_SDK_WORLD_WIDTH, 120),
      h: clampNum(p.h, 8, MAX_SDK_WORLD_HEIGHT, 24),
    }));

  const hazards: HazardDef[] = (Array.isArray(input.hazards) ? input.hazards : [])
    .slice(0, MAX_SDK_ENTITIES)
    .map((h, idx) => ({
      ...h,
      id: sanitizeId(h.id, `sdk_haz_${idx}`),
      x: clampNum(h.x, -2000, MAX_SDK_WORLD_WIDTH, 0),
      y: clampNum(h.y, -2000, MAX_SDK_WORLD_HEIGHT, 0),
      w: clampNum(h.w, 8, 4000, 32),
      h: clampNum(h.h, 8, 4000, 16),
    }));

  const switches: SwitchDef[] = (Array.isArray(input.switches) ? input.switches : [])
    .slice(0, MAX_SDK_ENTITIES)
    .map((s, idx) => ({
      ...s,
      id: sanitizeId(s.id, `sdk_sw_${idx}`),
      x: clampNum(s.x, -2000, MAX_SDK_WORLD_WIDTH, 0),
      y: clampNum(s.y, -2000, MAX_SDK_WORLD_HEIGHT, 0),
    }));

  const enemies: EnemyDef[] = (Array.isArray(input.enemies) ? input.enemies : [])
    .slice(0, MAX_SDK_ENTITIES)
    .map((e, idx) => ({
      ...e,
      id: sanitizeId(e.id, `sdk_en_${idx}`),
      x: clampNum(e.x, -2000, MAX_SDK_WORLD_WIDTH, 0),
      y: clampNum(e.y, -2000, MAX_SDK_WORLD_HEIGHT, 0),
      minX: clampNum(e.minX, -2000, MAX_SDK_WORLD_WIDTH, 0),
      maxX: clampNum(e.maxX, -2000, MAX_SDK_WORLD_WIDTH, 200),
      speed: clampNum(e.speed, 0, 800, 60),
    }));

  const collectibles: CollectibleDef[] = (Array.isArray(input.collectibles) ? input.collectibles : [])
    .slice(0, MAX_SDK_ENTITIES)
    .map((c, idx) => ({
      ...c,
      id: sanitizeId(c.id, `sdk_col_${idx}`),
      x: clampNum(c.x, -2000, MAX_SDK_WORLD_WIDTH, 0),
      y: clampNum(c.y, -2000, MAX_SDK_WORLD_HEIGHT, 0),
      kind: c.kind || 'coin',
      points: clampNum(
        c.points,
        0,
        1000,
        c.kind === 'lumen' ? 100 : 25,
      ),
    }));

  const powerUps: PowerUpDef[] = (Array.isArray(input.powerUps) ? input.powerUps : [])
    .slice(0, MAX_SDK_ENTITIES)
    .map((pu, idx) => ({
      ...pu,
      id: sanitizeId(pu.id, `sdk_pu_${idx}`),
      x: clampNum(pu.x, -2000, MAX_SDK_WORLD_WIDTH, 0),
      y: clampNum(pu.y, -2000, MAX_SDK_WORLD_HEIGHT, 0),
    }));

  const jumpCrystals: JumpCrystalDef[] = (Array.isArray(input.jumpCrystals) ? input.jumpCrystals : [])
    .slice(0, MAX_SDK_ENTITIES)
    .map((jc, idx) => ({
      ...jc,
      id: sanitizeId(jc.id, `sdk_jc_${idx}`),
      x: clampNum(jc.x, -2000, MAX_SDK_WORLD_WIDTH, 0),
      y: clampNum(jc.y, -2000, MAX_SDK_WORLD_HEIGHT, 0),
    }));

  const checkpoints: CheckpointDef[] = (Array.isArray(input.checkpoints) ? input.checkpoints : [])
    .slice(0, MAX_SDK_ENTITIES)
    .map((cp, idx) => ({
      ...cp,
      id: sanitizeId(cp.id, `sdk_cp_${idx}`),
      x: clampNum(cp.x, -2000, MAX_SDK_WORLD_WIDTH, 0),
      y: clampNum(cp.y, -2000, MAX_SDK_WORLD_HEIGHT, 0),
    }));

  const npcs: NpcDef[] = (Array.isArray(input.npcs) ? input.npcs : [])
    .slice(0, MAX_SDK_ENTITIES)
    .map((npc, idx) => ({
      ...npc,
      id: sanitizeId(npc.id, `sdk_npc_${idx}`),
      name: sanitizeText(npc.name, 'Wanderer', 48),
      x: clampNum(npc.x, -2000, MAX_SDK_WORLD_WIDTH, 0),
      y: clampNum(npc.y, -2000, MAX_SDK_WORLD_HEIGHT, 0),
    }));

  const loreBeacons: LoreBeaconDef[] = (Array.isArray(input.loreBeacons) ? input.loreBeacons : [])
    .slice(0, MAX_SDK_ENTITIES)
    .map((lb, idx) => ({
      ...lb,
      id: sanitizeId(lb.id, `sdk_lb_${idx}`),
      x: clampNum(lb.x, -2000, MAX_SDK_WORLD_WIDTH, 0),
      y: clampNum(lb.y, -2000, MAX_SDK_WORLD_HEIGHT, 0),
      text: sanitizeText(lb.text, 'Hint', MAX_SDK_TEXT_LEN),
    }));

  const anomalyPortals: AnomalyPortalDef[] | undefined = Array.isArray(input.anomalyPortals)
    ? input.anomalyPortals.slice(0, MAX_SDK_ENTITIES).map((ap, idx) => ({
        ...ap,
        id: sanitizeId(ap.id, `sdk_ap_${idx}`),
        x: clampNum(ap.x, -2000, MAX_SDK_WORLD_WIDTH, 0),
        y: clampNum(ap.y, -2000, MAX_SDK_WORLD_HEIGHT, 0),
        radius: clampNum(ap.radius, 12, 120, 34),
        label: ap.label ? sanitizeText(ap.label, '', 48) : undefined,
      }))
    : undefined;

  const hasAnomalyPortals = Boolean(anomalyPortals && anomalyPortals.length > 0);
  const act = input.act ?? (hasAnomalyPortals ? 5 : 1);
  const stageKind = input.stageKind ?? (hasAnomalyPortals ? 'anomaly' : 'level');

  const maxPlatRight = platforms.reduce((acc, p) => Math.max(acc, p.x + p.w), 1200);
  const maxPlatBottom = platforms.reduce((acc, p) => Math.max(acc, p.y + p.h), 720);
  const worldWidth = clampNum(
    input.worldWidth,
    600,
    MAX_SDK_WORLD_WIDTH,
    Math.min(MAX_SDK_WORLD_WIDTH, Math.max(1200, maxPlatRight + 220)),
  );
  const worldHeight = clampNum(
    input.worldHeight,
    400,
    MAX_SDK_WORLD_HEIGHT,
    Math.min(MAX_SDK_WORLD_HEIGHT, Math.max(680, maxPlatBottom + 160)),
  );

  return {
    index: -1,
    act,
    stageKind,
    stageNumber: 1,
    stageTotal: 1,
    difficultyTier: sanitizeText(input.difficultyTier, 'SDK Custom Stage', 48),
    visualArchetype: stageKind === 'anomaly' ? 9 : 1,
    roman: 'SDK',
    title: sanitizeText(input.title, 'Custom SDK Stage', 80),
    subtitle: sanitizeText(input.subtitle, 'Custom SDK Stage', 96),
    atmosphere: sanitizeText(
      input.atmosphere,
      'Built with Dot Ascension SDK custom level schema.',
      MAX_SDK_TEXT_LEN,
    ),
    worldWidth,
    worldHeight,
    spawn: {
      x: clampNum(input.spawn?.x, 0, worldWidth, 100),
      y: clampNum(input.spawn?.y, 0, worldHeight, 400),
    },
    portal: {
      x: clampNum(input.portal?.x, 0, worldWidth, worldWidth - 150),
      y: clampNum(input.portal?.y, 0, worldHeight, 300),
      isGreatAperture: Boolean(input.portal?.isGreatAperture),
    },
    abilities: {
      doubleJump: input.abilities?.doubleJump ?? true,
      phaseShift: input.abilities?.phaseShift ?? false,
      gravityFlip: input.abilities?.gravityFlip ?? false,
      gravityRotate: input.abilities?.gravityRotate ?? hasAnomalyPortals,
      echoClone: input.abilities?.echoClone ?? false,
      inkCast: input.abilities?.inkCast ?? false,
    },
    theme: sanitizeSdkTheme(input.theme),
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
    anomalyPortals,
    anomalyGravityRotation: Boolean(input.anomalyGravityRotation ?? hasAnomalyPortals),
    initialGravityQuad:
      input.initialGravityQuad === 0 ||
      input.initialGravityQuad === 1 ||
      input.initialGravityQuad === 2 ||
      input.initialGravityQuad === 3
        ? input.initialGravityQuad
        : 0,
    portalLockedBySeals: Boolean(input.portalLockedBySeals),
  };
}

export interface SdkTemplateEntry {
  id: 'basic_ascent' | 'phase_vault' | 'anomaly_spire';
  label: string;
  summary: string;
  spec: CustomLevelInput;
}

export const SDK_STARTER_TEMPLATES: SdkTemplateEntry[] = [
  {
    id: 'basic_ascent',
    label: 'Basic Ascent',
    summary: 'Classic inked stone ledges, checkpoint, Lumens, and a moving bridge.',
    spec: {
      title: 'SDK Starter: Ink Promenade',
      subtitle: 'Custom Platforming Sandbox',
      atmosphere: 'Crisp ledges calibrated for rapid SDK integration testing.',
      worldWidth: 1900,
      worldHeight: 740,
      spawn: { x: 110, y: 530 },
      portal: { x: 1730, y: 310 },
      abilities: { doubleJump: true, phaseShift: false },
      theme: {
        bgTop: '#0B1324',
        bgBottom: '#162544',
        platformFill: '#1E293B',
        platformStroke: '#60A5FA',
        accent: '#F59E0B',
      },
      platforms: [
        { id: 'p0', x: 40, y: 580, w: 340, h: 48, kind: 'solid' },
        { id: 'p1', x: 440, y: 510, w: 220, h: 24, kind: 'solid' },
        { id: 'p2', x: 730, y: 440, w: 180, h: 24, kind: 'moving', moveX: 90, speed: 1.4 },
        { id: 'p3', x: 1050, y: 420, w: 260, h: 28, kind: 'solid' },
        { id: 'p4', x: 1380, y: 360, w: 460, h: 36, kind: 'solid' },
      ],
      hazards: [
        { id: 'h0', kind: 'spikes', x: 1150, y: 404, w: 56, h: 16, direction: 'up' },
      ],
      checkpoints: [{ id: 'cp0', x: 1090, y: 420 }],
      collectibles: [
        { id: 'c0', x: 540, y: 465, kind: 'coin', points: 25 },
        { id: 'c1', x: 820, y: 390, kind: 'prism', points: 50 },
        { id: 'c2', x: 1470, y: 315, kind: 'lumen', points: 100 },
      ],
      enemies: [
        { id: 'e0', kind: 'ink_blob', x: 1520, y: 360, minX: 1420, maxX: 1650, speed: 68 },
      ],
      loreBeacons: [
        { id: 'lb0', x: 220, y: 580, text: 'SDK Hint: Edit this stage JSON live in the Level Builder tab.' },
      ],
    },
  },
  {
    id: 'phase_vault',
    label: 'Phase-Shift Vault',
    summary: 'Dual-plane Phase A/B platforms with Ctrl/E polarity toggling.',
    spec: {
      title: 'SDK Starter: Phase Vault',
      subtitle: 'Act III Dual-Plane Blueprint',
      atmosphere: 'Toggle planes with Ctrl or E to solidify alternating bridges.',
      act: 3,
      stageKind: 'trial',
      worldWidth: 2050,
      worldHeight: 760,
      spawn: { x: 110, y: 540 },
      portal: { x: 1860, y: 290 },
      abilities: { doubleJump: true, phaseShift: true },
      theme: {
        bgTop: '#12151F',
        bgBottom: '#1F2940',
        platformFill: '#293245',
        platformStroke: '#38BDF8',
        accent: '#F59E0B',
      },
      platforms: [
        { id: 'pv0', x: 40, y: 590, w: 320, h: 48, kind: 'solid' },
        { id: 'pv1', x: 420, y: 520, w: 220, h: 24, kind: 'phase_a' },
        { id: 'pv2', x: 700, y: 455, w: 220, h: 24, kind: 'phase_b' },
        { id: 'pv3', x: 980, y: 390, w: 240, h: 26, kind: 'solid' },
        { id: 'pv4', x: 1280, y: 345, w: 200, h: 24, kind: 'phase_a' },
        { id: 'pv5', x: 1540, y: 335, w: 420, h: 36, kind: 'solid' },
      ],
      checkpoints: [{ id: 'cp_pv', x: 1030, y: 390 }],
      collectibles: [
        { id: 'c_pv1', x: 530, y: 475, kind: 'coin', points: 25 },
        { id: 'c_pv2', x: 810, y: 410, kind: 'prism', points: 50 },
        { id: 'c_pv3', x: 1380, y: 295, kind: 'lumen', points: 100 },
      ],
    },
  },
  {
    id: 'anomaly_spire',
    label: 'Anomaly 90° Spire',
    summary: 'Act V Anomaly stage where Ink-Portals rotate gravity 90 degrees.',
    spec: {
      title: 'SDK Starter: Anomaly Spire',
      subtitle: 'Act V 90° Gravity Rotation',
      atmosphere: 'Pass through crimson Ink-Portals to rotate gravity across all four planes.',
      act: 5,
      stageKind: 'anomaly',
      worldWidth: 1680,
      worldHeight: 1120,
      spawn: { x: 160, y: 900 },
      portal: { x: 1340, y: 240 },
      abilities: { doubleJump: true, phaseShift: true, gravityRotate: true },
      anomalyGravityRotation: true,
      initialGravityQuad: 0,
      theme: {
        bgTop: '#160711',
        bgBottom: '#2B0B24',
        platformFill: '#33112D',
        platformStroke: '#FB7185',
        accent: '#FDE047',
      },
      platforms: [
        { id: 'an_floor', x: 60, y: 950, w: 680, h: 40, kind: 'solid' },
        { id: 'an_lwall', x: 60, y: 220, w: 40, h: 730, kind: 'solid' },
        { id: 'an_ceil', x: 60, y: 180, w: 1480, h: 40, kind: 'solid' },
        { id: 'an_rwall', x: 1500, y: 180, w: 40, h: 760, kind: 'solid' },
        { id: 'an_mid', x: 880, y: 310, w: 580, h: 32, kind: 'solid' },
      ],
      anomalyPortals: [
        { id: 'ap1', x: 640, y: 895, rotateDir: 'cw', radius: 34, label: '+90° Left Wall' },
        { id: 'ap2', x: 160, y: 280, rotateDir: 'cw', radius: 34, label: '+90° Ceiling' },
        { id: 'ap3', x: 1410, y: 265, rotateDir: 'ccw', radius: 34, label: '-90° Floor' },
      ],
      checkpoints: [{ id: 'cp_an', x: 960, y: 310 }],
      collectibles: [
        { id: 'c_an1', x: 170, y: 600, kind: 'prism', points: 50 },
        { id: 'c_an2', x: 780, y: 255, kind: 'lumen', points: 100 },
      ],
    },
  },
];
