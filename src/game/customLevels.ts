import {
  THEME_ACT7_GILDED_MARGIN,
  THEME_ACT7_ORIGAMI,
  THEME_ACT7_TWILIGHT_FOLD,
} from './act7Builders.ts';
import type {
  ChapterDef,
  ChapterTheme,
  CollectibleDef,
  EnemyDef,
  FoldCreaseDef,
  HazardDef,
  PlatformDef,
} from './types.ts';

export type CustomThemeId =
  | 'origami'
  | 'blueprint'
  | 'gorge'
  | 'aether'
  | 'sovereign'
  | 'twilight';

export type CustomToolKind =
  | 'solid'
  | 'moving'
  | 'phase_a'
  | 'phase_b'
  | 'spring'
  | 'conveyor'
  | 'spikes'
  | 'saw_orb'
  | 'enemy'
  | 'coin'
  | 'lumen'
  | 'fold_crease';

export interface CustomBlockItem {
  id: string;
  kind: CustomToolKind;
  x: number;
  y: number;
  w: number;
  h: number;
  moveX?: number;
  moveY?: number;
}

export interface CustomLevelAbilities {
  doubleJump: boolean;
  phaseShift: boolean;
  gravityFlip: boolean;
  echoClone: boolean;
  canvasFold: boolean;
}

export interface CustomLevelDraft {
  id: string;
  title: string;
  author: string;
  themeId: CustomThemeId;
  worldWidth: number;
  worldHeight: number;
  spawn: { x: number; y: number };
  portal: { x: number; y: number };
  abilities: CustomLevelAbilities;
  items: CustomBlockItem[];
  updatedAt: number;
}

export interface WorkshopLevelRecord {
  id: string;
  shareCode: string;
  draft: CustomLevelDraft;
  plays: number;
  likes: number;
  createdAt: number;
  isStarter?: boolean;
}

export const CUSTOM_DRAFTS_STORAGE_KEY = 'dot_ascension_custom_drafts_v1';
export const MAX_CUSTOM_ITEMS = 140;
export const MIN_WORLD_WIDTH = 1200;
export const MAX_WORLD_WIDTH = 3600;
export const MIN_WORLD_HEIGHT = 600;
export const MAX_WORLD_HEIGHT = 960;

const THEME_BLUEPRINT: ChapterTheme = {
  bgTop: '#12151F',
  bgBottom: '#1C2232',
  gridColor: 'rgba(148, 163, 184, 0.09)',
  inkPrimary: '#F8FAFC',
  inkSecondary: '#94A3B8',
  platformFill: '#293245',
  platformStroke: '#64748B',
  accent: '#F59E0B',
  dotColor: '#FFFFFF',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(56, 189, 248, 0.35)',
  hazardColor: '#EF4444',
  depthHint: 1.1,
  isLightBg: false,
};

const THEME_GORGE: ChapterTheme = {
  bgTop: '#0C1A2B',
  bgBottom: '#152A44',
  gridColor: 'rgba(148, 163, 184, 0.10)',
  inkPrimary: '#F1F5F9',
  inkSecondary: '#94A3B8',
  platformFill: '#1E3A5F',
  platformStroke: '#60A5FA',
  accent: '#F59E0B',
  dotColor: '#F8FAFC',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(245, 158, 11, 0.35)',
  hazardColor: '#F43F5E',
  depthHint: 0.7,
  isLightBg: false,
};

const THEME_AETHER: ChapterTheme = {
  bgTop: '#050B1C',
  bgBottom: '#102447',
  gridColor: 'rgba(103, 232, 249, 0.12)',
  inkPrimary: '#F0F9FF',
  inkSecondary: '#BAE6FD',
  platformFill: '#12294D',
  platformStroke: '#67E8F9',
  accent: '#FDE047',
  dotColor: '#FFFBEB',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(103, 232, 249, 0.55)',
  hazardColor: '#FB7185',
  depthHint: 2.1,
  isLightBg: false,
};

export const CUSTOM_THEME_PRESETS: Record<
  CustomThemeId,
  {
    id: CustomThemeId;
    label: string;
    swatch: string;
    visualArchetype: ChapterDef['visualArchetype'];
    theme: ChapterTheme;
  }
> = {
  origami: {
    id: 'origami',
    label: 'Origami Vellum',
    swatch: '#F4EFE6',
    visualArchetype: 1,
    theme: THEME_ACT7_ORIGAMI,
  },
  twilight: {
    id: 'twilight',
    label: 'Twilight Fold',
    swatch: '#0B1324',
    visualArchetype: 9,
    theme: THEME_ACT7_TWILIGHT_FOLD,
  },
  sovereign: {
    id: 'sovereign',
    label: 'Gilded Margin',
    swatch: '#2B1B3D',
    visualArchetype: 10,
    theme: THEME_ACT7_GILDED_MARGIN,
  },
  blueprint: {
    id: 'blueprint',
    label: 'Folded Blueprint',
    swatch: '#1C2232',
    visualArchetype: 2,
    theme: THEME_BLUEPRINT,
  },
  gorge: {
    id: 'gorge',
    label: 'Vector Gorge',
    swatch: '#152A44',
    visualArchetype: 1,
    theme: THEME_GORGE,
  },
  aether: {
    id: 'aether',
    label: 'Prism Aether',
    swatch: '#102447',
    visualArchetype: 7,
    theme: THEME_AETHER,
  },
};

const VALID_TOOLS = new Set<CustomToolKind>([
  'solid',
  'moving',
  'phase_a',
  'phase_b',
  'spring',
  'conveyor',
  'spikes',
  'saw_orb',
  'enemy',
  'coin',
  'lumen',
  'fold_crease',
]);

const VALID_THEMES = new Set<CustomThemeId>([
  'origami',
  'blueprint',
  'gorge',
  'aether',
  'sovereign',
  'twilight',
]);

function stripUnsafeText(raw: unknown, fallback: string, maxLen: number): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/[<>\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : fallback;
}

function clampFinite(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function sanitizeCustomDraft(raw: unknown): CustomLevelDraft | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  const rawId = typeof obj.id === 'string' ? obj.id.trim() : '';
  const safeId = /^[a-zA-Z0-9_-]{3,48}$/.test(rawId)
    ? rawId
    : `draft_${Date.now().toString(36)}`;
  const title = stripUnsafeText(obj.title, 'Untitled Canvas', 48);
  const author = stripUnsafeText(obj.author, 'Traveler', 32);
  const themeId: CustomThemeId =
    typeof obj.themeId === 'string' && VALID_THEMES.has(obj.themeId as CustomThemeId)
      ? (obj.themeId as CustomThemeId)
      : 'twilight';

  const worldWidth = clampFinite(obj.worldWidth, MIN_WORLD_WIDTH, MAX_WORLD_WIDTH, 2200);
  const worldHeight = clampFinite(obj.worldHeight, MIN_WORLD_HEIGHT, MAX_WORLD_HEIGHT, 720);

  const rawSpawn =
    obj.spawn && typeof obj.spawn === 'object' && !Array.isArray(obj.spawn)
      ? (obj.spawn as Record<string, unknown>)
      : {};
  const spawn = {
    x: clampFinite(rawSpawn.x, 40, worldWidth - 60, 110),
    y: clampFinite(rawSpawn.y, 60, worldHeight - 60, 500),
  };

  const rawPortal =
    obj.portal && typeof obj.portal === 'object' && !Array.isArray(obj.portal)
      ? (obj.portal as Record<string, unknown>)
      : {};
  const portal = {
    x: clampFinite(rawPortal.x, 80, worldWidth - 60, worldWidth - 160),
    y: clampFinite(rawPortal.y, 60, worldHeight - 60, 440),
  };

  const rawAbilities =
    obj.abilities && typeof obj.abilities === 'object' && !Array.isArray(obj.abilities)
      ? (obj.abilities as Record<string, unknown>)
      : {};
  const abilities: CustomLevelAbilities = {
    doubleJump: rawAbilities.doubleJump !== false,
    phaseShift: rawAbilities.phaseShift !== false,
    gravityFlip: Boolean(rawAbilities.gravityFlip),
    echoClone: Boolean(rawAbilities.echoClone),
    canvasFold: rawAbilities.canvasFold !== false,
  };

  const items: CustomBlockItem[] = [];
  if (Array.isArray(obj.items)) {
    for (let i = 0; i < Math.min(obj.items.length, MAX_CUSTOM_ITEMS); i++) {
      const it = obj.items[i];
      if (!it || typeof it !== 'object' || Array.isArray(it)) continue;
      const rec = it as Record<string, unknown>;
      if (typeof rec.kind !== 'string' || !VALID_TOOLS.has(rec.kind as CustomToolKind)) {
        continue;
      }
      const kind = rec.kind as CustomToolKind;
      const itemId =
        typeof rec.id === 'string' && /^[a-zA-Z0-9_-]{1,36}$/.test(rec.id)
          ? rec.id
          : `b_${i}`;
      const x = clampFinite(rec.x, 0, worldWidth - 20, 100);
      const y = clampFinite(rec.y, 20, worldHeight - 20, 480);
      const w = clampFinite(rec.w, 20, 640, 140);
      const h = clampFinite(rec.h, 14, 360, 26);
      const cleanItem: CustomBlockItem = { id: itemId, kind, x, y, w, h };
      if (kind === 'moving' || kind === 'saw_orb') {
        cleanItem.moveX = clampFinite(rec.moveX, -420, 420, 110);
        cleanItem.moveY = clampFinite(rec.moveY, -320, 320, 0);
      }
      items.push(cleanItem);
    }
  }

  const updatedAt =
    typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) && obj.updatedAt > 0
      ? Math.floor(obj.updatedAt)
      : Date.now();

  return {
    id: safeId,
    title,
    author,
    themeId,
    worldWidth,
    worldHeight,
    spawn,
    portal,
    abilities,
    items,
    updatedAt,
  };
}

export function customDraftToChapterDef(
  draft: CustomLevelDraft,
  stageIndex = 9001,
): ChapterDef {
  const preset = CUSTOM_THEME_PRESETS[draft.themeId] ?? CUSTOM_THEME_PRESETS.twilight;
  const platforms: PlatformDef[] = [];
  const hazards: HazardDef[] = [];
  const enemies: EnemyDef[] = [];
  const collectibles: CollectibleDef[] = [];
  const foldCreases: FoldCreaseDef[] = [];

  for (const item of draft.items) {
    switch (item.kind) {
      case 'solid':
      case 'phase_a':
      case 'phase_b':
      case 'spring':
        platforms.push({
          id: item.id,
          x: item.x,
          y: item.y,
          w: item.w,
          h: item.kind === 'spring' ? Math.min(24, item.h) : item.h,
          kind: item.kind,
        });
        break;
      case 'conveyor':
        platforms.push({
          id: item.id,
          x: item.x,
          y: item.y,
          w: item.w,
          h: item.h,
          kind: 'conveyor',
          conveyorSpeed: 135,
        });
        break;
      case 'moving':
        platforms.push({
          id: item.id,
          x: item.x,
          y: item.y,
          w: item.w,
          h: item.h,
          kind: 'moving',
          moveX: item.moveX ?? 120,
          moveY: item.moveY ?? 0,
          speed: 1.5,
        });
        break;
      case 'spikes':
        hazards.push({
          id: item.id,
          kind: 'spikes',
          x: item.x,
          y: item.y,
          w: Math.max(28, item.w),
          h: 18,
          direction: 'up',
        });
        break;
      case 'saw_orb':
        hazards.push({
          id: item.id,
          kind: 'saw_orb',
          x: item.x,
          y: item.y,
          w: 36,
          h: 36,
          radius: 18,
          moveX: item.moveX ?? 0,
          moveY: item.moveY ?? 75,
          speed: 2.0,
        });
        break;
      case 'enemy':
        enemies.push({
          id: item.id,
          kind: 'ink_blob',
          x: item.x,
          y: item.y,
          minX: Math.max(20, item.x - 95),
          maxX: Math.min(draft.worldWidth - 20, item.x + 95),
          speed: 85,
          radius: 15,
        });
        break;
      case 'coin':
        collectibles.push({
          id: item.id,
          x: item.x,
          y: item.y,
          kind: 'coin',
          points: 25,
        });
        break;
      case 'lumen':
        collectibles.push({
          id: item.id,
          x: item.x,
          y: item.y,
          kind: 'lumen',
          points: 100,
        });
        break;
      case 'fold_crease':
        foldCreases.push({
          id: item.id,
          x1: item.x,
          x2: Math.min(draft.worldWidth - 40, item.x + Math.max(90, item.w)),
          label: 'Canvas Crease',
        });
        break;
    }
  }

  return {
    index: stageIndex,
    act: 7,
    stageKind: 'fold',
    stageNumber: 1,
    stageTotal: 1,
    difficultyTier: 'Workshop',
    visualArchetype: preset.visualArchetype,
    roman: 'CUSTOM',
    title: draft.title,
    subtitle: `Workshop · By ${draft.author}`,
    atmosphere: `A custom blueprint drafted by ${draft.author}.`,
    actLabel: 'Draftsman’s Workshop',
    trialRange: 'Custom Blueprint',
    worldWidth: draft.worldWidth,
    worldHeight: draft.worldHeight,
    spawn: { ...draft.spawn },
    portal: { x: draft.portal.x, y: draft.portal.y, isGreatAperture: true },
    abilities: {
      doubleJump: draft.abilities.doubleJump,
      phaseShift: draft.abilities.phaseShift,
      gravityFlip: draft.abilities.gravityFlip,
      echoClone: draft.abilities.echoClone,
      canvasFold: draft.abilities.canvasFold || foldCreases.length > 0,
    },
    theme: preset.theme,
    platforms,
    switches: [],
    hazards,
    enemies,
    collectibles,
    powerUps: [],
    jumpCrystals: [],
    checkpoints: [],
    npcs: [],
    loreBeacons: [],
    foldCreases,
    isCustom: true,
    customSourceId: draft.id,
  };
}

function bytesToBase64Url(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64url');
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64: string): Uint8Array {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(padded, 'base64'));
  }
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function encodeLevelShareCode(draft: CustomLevelDraft): string {
  const compact = {
    v: 1,
    id: draft.id,
    title: draft.title,
    author: draft.author,
    themeId: draft.themeId,
    worldWidth: draft.worldWidth,
    worldHeight: draft.worldHeight,
    spawn: draft.spawn,
    portal: draft.portal,
    abilities: draft.abilities,
    items: draft.items,
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return `DA1:${bytesToBase64Url(bytes)}`;
}

export function decodeLevelShareCode(code: string): CustomLevelDraft | null {
  try {
    const trimmed = code.trim();
    if (!trimmed.startsWith('DA1:') || trimmed.length > 32768) return null;
    const payload = trimmed.slice(4);
    const bytes = base64UrlToBytes(payload);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as unknown;
    return sanitizeCustomDraft(parsed);
  } catch {
    return null;
  }
}

export function createBlankDraft(): CustomLevelDraft {
  const id = `draft_${Date.now().toString(36)}`;
  return {
    id,
    title: 'My Custom Fold',
    author: 'Traveler',
    themeId: 'twilight',
    worldWidth: 2000,
    worldHeight: 720,
    spawn: { x: 110, y: 490 },
    portal: { x: 1840, y: 430 },
    abilities: {
      doubleJump: true,
      phaseShift: true,
      gravityFlip: false,
      echoClone: false,
      canvasFold: true,
    },
    items: [
      { id: 'start_pad', kind: 'solid', x: 40, y: 540, w: 260, h: 32 },
      { id: 'mid_1', kind: 'solid', x: 380, y: 490, w: 180, h: 26 },
      { id: 'crease_1', kind: 'fold_crease', x: 600, y: 80, w: 220, h: 560 },
      { id: 'coin_1', kind: 'coin', x: 460, y: 445, w: 24, h: 24 },
      { id: 'after_crease', kind: 'solid', x: 860, y: 470, w: 220, h: 26 },
      { id: 'phase_step', kind: 'phase_a', x: 1150, y: 420, w: 170, h: 26 },
      { id: 'moving_step', kind: 'moving', x: 1380, y: 460, w: 150, h: 24, moveX: 110, moveY: 0 },
      { id: 'goal_pad', kind: 'solid', x: 1680, y: 480, w: 260, h: 32 },
      { id: 'lumen_goal', kind: 'lumen', x: 1740, y: 425, w: 28, h: 28 },
    ],
    updatedAt: Date.now(),
  };
}

export const STARTER_WORKSHOP_DRAFTS: CustomLevelDraft[] = [
  {
    id: 'starter_crease_canyon',
    title: 'Crease Canyon',
    author: 'Vellum',
    themeId: 'origami',
    worldWidth: 2200,
    worldHeight: 720,
    spawn: { x: 110, y: 500 },
    portal: { x: 2040, y: 420 },
    abilities: {
      doubleJump: true,
      phaseShift: false,
      gravityFlip: false,
      echoClone: false,
      canvasFold: true,
    },
    items: [
      { id: 'cc_1', kind: 'solid', x: 40, y: 550, w: 280, h: 32 },
      { id: 'cc_c1', kind: 'coin', x: 220, y: 500, w: 24, h: 24 },
      { id: 'cc_f1', kind: 'fold_crease', x: 350, y: 60, w: 240, h: 600 },
      { id: 'cc_2', kind: 'solid', x: 610, y: 520, w: 240, h: 28 },
      { id: 'cc_sp', kind: 'spring', x: 760, y: 502, w: 60, h: 18 },
      { id: 'cc_3', kind: 'solid', x: 920, y: 380, w: 220, h: 26 },
      { id: 'cc_l1', kind: 'lumen', x: 1020, y: 330, w: 28, h: 28 },
      { id: 'cc_f2', kind: 'fold_crease', x: 1180, y: 60, w: 250, h: 600 },
      { id: 'cc_4', kind: 'solid', x: 1460, y: 460, w: 240, h: 28 },
      { id: 'cc_e1', kind: 'enemy', x: 1580, y: 460, w: 30, h: 30 },
      { id: 'cc_5', kind: 'solid', x: 1820, y: 470, w: 300, h: 32 },
    ],
    updatedAt: 1760000000000,
  },
  {
    id: 'starter_cobalt_waltz',
    title: 'Cobalt & Copper Waltz',
    author: 'Arc',
    themeId: 'blueprint',
    worldWidth: 2300,
    worldHeight: 720,
    spawn: { x: 100, y: 510 },
    portal: { x: 2140, y: 390 },
    abilities: {
      doubleJump: true,
      phaseShift: true,
      gravityFlip: false,
      echoClone: false,
      canvasFold: false,
    },
    items: [
      { id: 'cw_1', kind: 'solid', x: 40, y: 560, w: 260, h: 32 },
      { id: 'cw_a1', kind: 'phase_a', x: 350, y: 510, w: 180, h: 26 },
      { id: 'cw_b1', kind: 'phase_b', x: 580, y: 460, w: 180, h: 26 },
      { id: 'cw_c1', kind: 'coin', x: 670, y: 415, w: 24, h: 24 },
      { id: 'cw_a2', kind: 'phase_a', x: 820, y: 420, w: 200, h: 26 },
      { id: 'cw_mid', kind: 'solid', x: 1080, y: 470, w: 240, h: 28 },
      { id: 'cw_saw', kind: 'saw_orb', x: 1200, y: 360, w: 36, h: 36, moveX: 0, moveY: 80 },
      { id: 'cw_b2', kind: 'phase_b', x: 1380, y: 430, w: 190, h: 26 },
      { id: 'cw_a3', kind: 'phase_a', x: 1630, y: 390, w: 190, h: 26 },
      { id: 'cw_l1', kind: 'lumen', x: 1720, y: 340, w: 28, h: 28 },
      { id: 'cw_goal', kind: 'solid', x: 1920, y: 440, w: 300, h: 32 },
    ],
    updatedAt: 1760000100000,
  },
  {
    id: 'starter_paper_spire',
    title: 'Paper Spire Relay',
    author: 'Aurelia',
    themeId: 'sovereign',
    worldWidth: 2400,
    worldHeight: 740,
    spawn: { x: 110, y: 530 },
    portal: { x: 2230, y: 360 },
    abilities: {
      doubleJump: true,
      phaseShift: true,
      gravityFlip: true,
      echoClone: false,
      canvasFold: true,
    },
    items: [
      { id: 'ps_1', kind: 'solid', x: 40, y: 580, w: 250, h: 32 },
      { id: 'ps_cv1', kind: 'conveyor', x: 340, y: 550, w: 240, h: 26 },
      { id: 'ps_spk', kind: 'spikes', x: 430, y: 532, w: 48, h: 18 },
      { id: 'ps_mv1', kind: 'moving', x: 650, y: 500, w: 160, h: 24, moveX: 120, moveY: -50 },
      { id: 'ps_f1', kind: 'fold_crease', x: 960, y: 60, w: 240, h: 620 },
      { id: 'ps_2', kind: 'solid', x: 1240, y: 480, w: 240, h: 28 },
      { id: 'ps_l1', kind: 'lumen', x: 1360, y: 430, w: 28, h: 28 },
      { id: 'ps_b1', kind: 'phase_b', x: 1550, y: 430, w: 190, h: 26 },
      { id: 'ps_sp', kind: 'spring', x: 1660, y: 412, w: 58, h: 18 },
      { id: 'ps_a1', kind: 'phase_a', x: 1810, y: 350, w: 180, h: 26 },
      { id: 'ps_goal', kind: 'solid', x: 2050, y: 410, w: 280, h: 32 },
    ],
    updatedAt: 1760000200000,
  },
];

export function loadSavedDrafts(): CustomLevelDraft[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => sanitizeCustomDraft(item))
      .filter((d): d is CustomLevelDraft => d !== null)
      .slice(0, 24);
  } catch {
    return [];
  }
}

export function saveCustomDraft(draft: CustomLevelDraft): CustomLevelDraft[] {
  const clean = sanitizeCustomDraft(draft) ?? createBlankDraft();
  const next = [
    { ...clean, updatedAt: Date.now() },
    ...loadSavedDrafts().filter((d) => d.id !== clean.id),
  ].slice(0, 24);
  try {
    window.localStorage.setItem(CUSTOM_DRAFTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function deleteCustomDraft(draftId: string): CustomLevelDraft[] {
  const next = loadSavedDrafts().filter((d) => d.id !== draftId);
  try {
    window.localStorage.setItem(CUSTOM_DRAFTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}
