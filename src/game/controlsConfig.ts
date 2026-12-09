export type ControlActionId =
  | 'move'
  | 'jump'
  | 'phase'
  | 'echo'
  | 'inkCast'
  | 'interact'
  | 'retry'
  | 'hint';

export type KeyActionId =
  | 'moveLeft'
  | 'moveRight'
  | 'jump'
  | 'phase'
  | 'echo'
  | 'inkCast'
  | 'interact'
  | 'retry'
  | 'hint';

export type ControlGlyphId =
  // Move
  | 'arrows'
  | 'chevrons'
  | 'triangles'
  | 'keys_ad'
  // Jump
  | 'arrow_up'
  | 'double_chevron'
  | 'feather'
  | 'ring_boost'
  // Phase
  | 'plane_letter'
  | 'split_diamond'
  | 'prism'
  | 'eclipse'
  // Echo
  | 'clone_ring'
  | 'ghost_dot'
  | 'ribbon'
  | 'echo_wave'
  // Ink Cast
  | 'ink_ledge'
  | 'droplet'
  | 'brush'
  | 'slab'
  // Interact
  | 'speech'
  | 'wave'
  | 'beacon_chat'
  // Retry
  | 'loop_arrow'
  | 'undo'
  | 'flag_reset'
  // Hint
  | 'bulb'
  | 'compass'
  | 'eye';

export type ControlShape = 'circle' | 'rounded' | 'octagon';

export type ControlAccent =
  | 'default'
  | 'amber'
  | 'sky'
  | 'emerald'
  | 'rose'
  | 'violet'
  | 'slate';

export type ControlAnchor =
  | 'bottom-left'
  | 'bottom-right'
  | 'top-left'
  | 'top-right';

export type ControlVisibilityMode = 'auto' | 'always' | 'hidden';
export type MovementControlStyle = 'rocker' | 'split';

export interface ControlIconConfig {
  id: ControlActionId;
  enabled: boolean;
  glyph: ControlGlyphId;
  label: string;
  showLabel: boolean;
  scale: number; // 0.75 .. 1.45
  opacity: number; // 0.35 .. 1.0
  shape: ControlShape;
  accent: ControlAccent;
  anchor: ControlAnchor;
  dx: number;
  dy: number;
}

export interface ControlProfile {
  id: string;
  name: string;
  builtIn?: boolean;
  visibilityMode: ControlVisibilityMode;
  movementStyle: MovementControlStyle;
  snapToGrid: boolean;
  icons: Record<ControlActionId, ControlIconConfig>;
  keyBindings: Record<KeyActionId, string[]>;
}

export interface ControlsStoreState {
  activeProfileId: string;
  profiles: ControlProfile[];
}

export const CONTROLS_STORAGE_KEY = 'dot_ascension_controls_v1';

export const CONTROL_ACTION_META: Record<
  ControlActionId,
  {
    name: string;
    description: string;
    baseWidth: number;
    baseHeight: number;
    contextual?: boolean;
    essential?: boolean;
  }
> = {
  move: {
    name: 'Move Left / Right',
    description: 'Directional thumb rocker or split movement pads.',
    baseWidth: 128,
    baseHeight: 66,
    essential: true,
  },
  jump: {
    name: 'Jump / 2× Jump',
    description: 'Primary jump and mid-air double jump trigger.',
    baseWidth: 66,
    baseHeight: 66,
    essential: true,
  },
  phase: {
    name: 'Phase Shift',
    description: 'Shifts between Cobalt (A) and Copper (B) planes.',
    baseWidth: 52,
    baseHeight: 52,
    contextual: true,
  },
  echo: {
    name: 'Temporal Echo',
    description: 'Projects a 3.5s ghost clone to hold plates & block beams.',
    baseWidth: 48,
    baseHeight: 48,
    contextual: true,
  },
  inkCast: {
    name: 'Ink Ledge',
    description: 'Casts a temporary solid ink platform beneath Dot.',
    baseWidth: 48,
    baseHeight: 48,
    contextual: true,
  },
  interact: {
    name: 'Talk / Interact',
    description: 'Appears near NPCs like The Creator or 4D Monarch.',
    baseWidth: 112,
    baseHeight: 44,
    contextual: true,
  },
  retry: {
    name: 'Quick Retry',
    description: 'Returns immediately to the active checkpoint.',
    baseWidth: 44,
    baseHeight: 44,
  },
  hint: {
    name: 'Path Hint',
    description: 'Toggles the context-aware guidance arc when available.',
    baseWidth: 64,
    baseHeight: 44,
    contextual: true,
  },
};

export const KEY_ACTION_META: Record<
  KeyActionId,
  { label: string; description: string }
> = {
  moveLeft: { label: 'Move Left', description: 'Steer Dot leftward (or 3D strafe left)' },
  moveRight: { label: 'Move Right', description: 'Steer Dot rightward (or 3D strafe right)' },
  jump: { label: 'Jump / 2× Jump', description: 'Primary jump and air jump' },
  phase: { label: 'Phase Shift', description: 'Toggle A/B dimensional plane' },
  echo: { label: 'Temporal Echo', description: 'Project Temporal Echo clone (Acts V–VI)' },
  inkCast: { label: 'Ink Ledge', description: 'Cast temporary ink platform (Acts V–VI)' },
  interact: { label: 'Talk / Interact', description: 'Speak with nearby NPCs' },
  retry: { label: 'Quick Retry', description: 'Respawn at latest checkpoint' },
  hint: { label: 'Toggle Hint', description: 'Show or hide level guidance arc' },
};

export const GLYPH_OPTIONS_BY_ACTION: Record<
  ControlActionId,
  { id: ControlGlyphId; label: string }[]
> = {
  move: [
    { id: 'arrows', label: 'Arrows' },
    { id: 'chevrons', label: 'Chevrons' },
    { id: 'triangles', label: 'Triangles' },
    { id: 'keys_ad', label: 'A / D' },
  ],
  jump: [
    { id: 'arrow_up', label: 'Arrow' },
    { id: 'double_chevron', label: '2× Lift' },
    { id: 'feather', label: 'Feather' },
    { id: 'ring_boost', label: 'Halo' },
  ],
  phase: [
    { id: 'plane_letter', label: 'A / B' },
    { id: 'split_diamond', label: 'Diamond' },
    { id: 'prism', label: 'Prism' },
    { id: 'eclipse', label: 'Eclipse' },
  ],
  echo: [
    { id: 'clone_ring', label: 'Twin Ring' },
    { id: 'ghost_dot', label: 'Phantom' },
    { id: 'ribbon', label: 'Ribbon' },
    { id: 'echo_wave', label: 'Pulse' },
  ],
  inkCast: [
    { id: 'ink_ledge', label: 'Ledge' },
    { id: 'droplet', label: 'Drop' },
    { id: 'brush', label: 'Nib' },
    { id: 'slab', label: 'Tile' },
  ],
  interact: [
    { id: 'speech', label: 'Bubble' },
    { id: 'wave', label: 'Signal' },
    { id: 'beacon_chat', label: 'Star' },
  ],
  retry: [
    { id: 'loop_arrow', label: 'Loop' },
    { id: 'undo', label: 'Rewind' },
    { id: 'flag_reset', label: 'Marker' },
  ],
  hint: [
    { id: 'bulb', label: 'Bulb' },
    { id: 'compass', label: 'Compass' },
    { id: 'eye', label: 'Sight' },
  ],
};

export const DEFAULT_KEY_BINDINGS: Record<KeyActionId, string[]> = {
  moveLeft: ['ArrowLeft', 'KeyA'],
  moveRight: ['ArrowRight', 'KeyD'],
  jump: ['Space', 'ArrowUp', 'KeyW'],
  phase: ['ControlLeft', 'ControlRight', 'KeyE', 'KeyJ', 'KeyZ'],
  echo: ['KeyC', 'ShiftLeft', 'ShiftRight'],
  inkCast: ['KeyX', 'KeyQ'],
  interact: ['KeyF'],
  retry: ['KeyR'],
  hint: ['KeyH'],
};

export function createDefaultIcons(): Record<ControlActionId, ControlIconConfig> {
  return {
    move: {
      id: 'move',
      enabled: true,
      glyph: 'arrows',
      label: 'Move',
      showLabel: false,
      scale: 1,
      opacity: 0.94,
      shape: 'circle',
      accent: 'default',
      anchor: 'bottom-left',
      dx: 12,
      dy: 14,
    },
    retry: {
      id: 'retry',
      enabled: true,
      glyph: 'loop_arrow',
      label: 'Retry',
      showLabel: false,
      scale: 1,
      opacity: 0.92,
      shape: 'circle',
      accent: 'default',
      anchor: 'bottom-left',
      dx: 14,
      dy: 94,
    },
    hint: {
      id: 'hint',
      enabled: true,
      glyph: 'bulb',
      label: 'Hint',
      showLabel: true,
      scale: 1,
      opacity: 0.94,
      shape: 'circle',
      accent: 'default',
      anchor: 'bottom-left',
      dx: 66,
      dy: 94,
    },
    jump: {
      id: 'jump',
      enabled: true,
      glyph: 'arrow_up',
      label: 'Jump',
      showLabel: true,
      scale: 1,
      opacity: 0.98,
      shape: 'circle',
      accent: 'default',
      anchor: 'bottom-right',
      dx: 12,
      dy: 14,
    },
    phase: {
      id: 'phase',
      enabled: true,
      glyph: 'plane_letter',
      label: 'Phase',
      showLabel: true,
      scale: 1,
      opacity: 0.94,
      shape: 'circle',
      accent: 'default',
      anchor: 'bottom-right',
      dx: 22,
      dy: 94,
    },
    inkCast: {
      id: 'inkCast',
      enabled: true,
      glyph: 'ink_ledge',
      label: 'Ink',
      showLabel: true,
      scale: 1,
      opacity: 0.94,
      shape: 'circle',
      accent: 'default',
      anchor: 'bottom-right',
      dx: 92,
      dy: 18,
    },
    echo: {
      id: 'echo',
      enabled: true,
      glyph: 'clone_ring',
      label: 'Echo',
      showLabel: true,
      scale: 1,
      opacity: 0.94,
      shape: 'circle',
      accent: 'default',
      anchor: 'bottom-right',
      dx: 96,
      dy: 84,
    },
    interact: {
      id: 'interact',
      enabled: true,
      glyph: 'speech',
      label: 'Talk',
      showLabel: true,
      scale: 1,
      opacity: 0.96,
      shape: 'circle',
      accent: 'default',
      anchor: 'bottom-right',
      dx: 14,
      dy: 158,
    },
  };
}

function cloneIcons(
  icons: Record<ControlActionId, ControlIconConfig>,
): Record<ControlActionId, ControlIconConfig> {
  const out = {} as Record<ControlActionId, ControlIconConfig>;
  for (const key of Object.keys(icons) as ControlActionId[]) {
    out[key] = { ...icons[key] };
  }
  return out;
}

export function cloneKeyBindings(
  kb: Record<KeyActionId, string[]>,
): Record<KeyActionId, string[]> {
  const out = {} as Record<KeyActionId, string[]>;
  for (const key of Object.keys(kb) as KeyActionId[]) {
    out[key] = [...kb[key]];
  }
  return out;
}

export function mirrorControlAnchor(anchor: ControlAnchor): ControlAnchor {
  switch (anchor) {
    case 'bottom-left':
      return 'bottom-right';
    case 'bottom-right':
      return 'bottom-left';
    case 'top-left':
      return 'top-right';
    case 'top-right':
      return 'top-left';
  }
}

export function buildPresetProfiles(): ControlProfile[] {
  const baseIcons = createDefaultIcons();

  const leftIcons = cloneIcons(baseIcons);
  for (const key of Object.keys(leftIcons) as ControlActionId[]) {
    leftIcons[key].anchor = mirrorControlAnchor(leftIcons[key].anchor);
  }

  const compactIcons = cloneIcons(baseIcons);
  for (const key of Object.keys(compactIcons) as ControlActionId[]) {
    compactIcons[key].scale = key === 'move' || key === 'jump' ? 0.88 : 0.82;
    compactIcons[key].opacity = 0.76;
    if (key !== 'jump' && key !== 'interact') {
      compactIcons[key].showLabel = false;
    }
    compactIcons[key].dx = Math.max(8, Math.round(compactIcons[key].dx * 0.82));
    compactIcons[key].dy = Math.max(10, Math.round(compactIcons[key].dy * 0.84));
  }

  const clawIcons = cloneIcons(baseIcons);
  clawIcons.move = {
    ...clawIcons.move,
    scale: 1.08,
    dx: 14,
    dy: 14,
  };
  clawIcons.jump = {
    ...clawIcons.jump,
    scale: 1.12,
    shape: 'rounded',
    dx: 16,
    dy: 16,
  };
  clawIcons.phase = {
    ...clawIcons.phase,
    anchor: 'top-right',
    shape: 'octagon',
    dx: 14,
    dy: 14,
  };
  clawIcons.echo = {
    ...clawIcons.echo,
    anchor: 'top-right',
    shape: 'octagon',
    dx: 76,
    dy: 14,
  };
  clawIcons.inkCast = {
    ...clawIcons.inkCast,
    anchor: 'top-right',
    shape: 'octagon',
    dx: 14,
    dy: 74,
  };
  clawIcons.retry = {
    ...clawIcons.retry,
    anchor: 'top-left',
    shape: 'rounded',
    dx: 14,
    dy: 14,
  };
  clawIcons.hint = {
    ...clawIcons.hint,
    anchor: 'top-left',
    shape: 'rounded',
    dx: 66,
    dy: 14,
  };

  return [
    {
      id: 'preset_default',
      name: 'Default Ergonomic',
      builtIn: true,
      visibilityMode: 'auto',
      movementStyle: 'rocker',
      snapToGrid: true,
      icons: baseIcons,
      keyBindings: cloneKeyBindings(DEFAULT_KEY_BINDINGS),
    },
    {
      id: 'preset_lefthanded',
      name: 'Left-Handed Mirror',
      builtIn: true,
      visibilityMode: 'auto',
      movementStyle: 'rocker',
      snapToGrid: true,
      icons: leftIcons,
      keyBindings: cloneKeyBindings(DEFAULT_KEY_BINDINGS),
    },
    {
      id: 'preset_compact',
      name: 'Compact Minimal',
      builtIn: true,
      visibilityMode: 'auto',
      movementStyle: 'split',
      snapToGrid: true,
      icons: compactIcons,
      keyBindings: cloneKeyBindings(DEFAULT_KEY_BINDINGS),
    },
    {
      id: 'preset_claw',
      name: 'Four-Corner Arcade',
      builtIn: true,
      visibilityMode: 'auto',
      movementStyle: 'split',
      snapToGrid: true,
      icons: clawIcons,
      keyBindings: cloneKeyBindings(DEFAULT_KEY_BINDINGS),
    },
  ];
}

export function createDefaultControlsStore(): ControlsStoreState {
  const presets = buildPresetProfiles();
  return {
    activeProfileId: presets[0].id,
    profiles: presets,
  };
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function sanitizeIcon(
  raw: unknown,
  fallback: ControlIconConfig,
): ControlIconConfig {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const obj = raw as Partial<ControlIconConfig>;
  const validShapes: ControlShape[] = ['circle', 'rounded', 'octagon'];
  const validAccents: ControlAccent[] = [
    'default',
    'amber',
    'sky',
    'emerald',
    'rose',
    'violet',
    'slate',
  ];
  const validAnchors: ControlAnchor[] = [
    'bottom-left',
    'bottom-right',
    'top-left',
    'top-right',
  ];
  const validGlyphs = new Set(
    GLYPH_OPTIONS_BY_ACTION[fallback.id].map((g) => g.id),
  );
  const rawLabel =
    typeof obj.label === 'string'
      ? obj.label.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 14)
      : '';

  return {
    id: fallback.id,
    enabled:
      typeof obj.enabled === 'boolean' ? obj.enabled : fallback.enabled,
    glyph:
      typeof obj.glyph === 'string' && validGlyphs.has(obj.glyph as ControlGlyphId)
        ? (obj.glyph as ControlGlyphId)
        : fallback.glyph,
    label: rawLabel.length > 0 ? rawLabel : fallback.label,
    showLabel:
      typeof obj.showLabel === 'boolean' ? obj.showLabel : fallback.showLabel,
    scale:
      typeof obj.scale === 'number' && Number.isFinite(obj.scale)
        ? Number(clamp(obj.scale, 0.75, 1.45).toFixed(2))
        : fallback.scale,
    opacity:
      typeof obj.opacity === 'number' && Number.isFinite(obj.opacity)
        ? Number(clamp(obj.opacity, 0.35, 1.0).toFixed(2))
        : fallback.opacity,
    shape: validShapes.includes(obj.shape as ControlShape)
      ? (obj.shape as ControlShape)
      : fallback.shape,
    accent: validAccents.includes(obj.accent as ControlAccent)
      ? (obj.accent as ControlAccent)
      : fallback.accent,
    anchor: validAnchors.includes(obj.anchor as ControlAnchor)
      ? (obj.anchor as ControlAnchor)
      : fallback.anchor,
    dx:
      typeof obj.dx === 'number' && Number.isFinite(obj.dx)
        ? Math.round(clamp(obj.dx, 0, 320))
        : fallback.dx,
    dy:
      typeof obj.dy === 'number' && Number.isFinite(obj.dy)
        ? Math.round(clamp(obj.dy, 0, 320))
        : fallback.dy,
  };
}

function sanitizeKeyBindings(raw: unknown): Record<KeyActionId, string[]> {
  const out = cloneKeyBindings(DEFAULT_KEY_BINDINGS);
  if (!raw || typeof raw !== 'object') return out;
  for (const action of Object.keys(DEFAULT_KEY_BINDINGS) as KeyActionId[]) {
    const val = (raw as Record<string, unknown>)[action];
    if (Array.isArray(val)) {
      const clean = Array.from(
        new Set(
          val.filter(
            (c): c is string =>
              typeof c === 'string' && c.length > 0 && c.length <= 24 && c !== 'Escape',
          ),
        ),
      ).slice(0, 5);
      if (clean.length > 0) {
        out[action] = clean;
      }
    }
  }
  return out;
}

export function sanitizeControlsStore(raw: unknown): ControlsStoreState {
  const defaults = createDefaultControlsStore();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return defaults;
  const obj = raw as Partial<ControlsStoreState>;
  if (!Array.isArray(obj.profiles) || obj.profiles.length === 0) {
    return defaults;
  }

  const defaultIcons = createDefaultIcons();
  const presetMap = new Map(defaults.profiles.map((p) => [p.id, p]));
  const seenIds = new Set<string>();
  const sanitizedProfiles: ControlProfile[] = [];

  for (const item of obj.profiles.slice(0, 32)) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rawProf = item as Partial<ControlProfile>;
    const id =
      typeof rawProf.id === 'string' && rawProf.id.trim().length > 0
        ? rawProf.id.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 48)
        : '';
    if (
      !id ||
      id === '__proto__' ||
      id === 'constructor' ||
      id === 'prototype' ||
      seenIds.has(id)
    ) {
      continue;
    }
    seenIds.add(id);

    const presetFallback = presetMap.get(id);
    const refIcons = presetFallback?.icons ?? defaultIcons;
    const icons = {} as Record<ControlActionId, ControlIconConfig>;
    for (const action of Object.keys(defaultIcons) as ControlActionId[]) {
      icons[action] = sanitizeIcon(rawProf.icons?.[action], refIcons[action]);
    }

    const name =
      typeof rawProf.name === 'string' && rawProf.name.trim().length > 0
        ? rawProf.name.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 28)
        : presetFallback?.name ?? 'Custom Layout';

    sanitizedProfiles.push({
      id,
      name,
      builtIn: Boolean(presetFallback),
      visibilityMode:
        rawProf.visibilityMode === 'always' ||
        rawProf.visibilityMode === 'hidden' ||
        rawProf.visibilityMode === 'auto'
          ? rawProf.visibilityMode
          : presetFallback?.visibilityMode ?? 'auto',
      movementStyle:
        rawProf.movementStyle === 'split' || rawProf.movementStyle === 'rocker'
          ? rawProf.movementStyle
          : presetFallback?.movementStyle ?? 'rocker',
      snapToGrid:
        typeof rawProf.snapToGrid === 'boolean'
          ? rawProf.snapToGrid
          : presetFallback?.snapToGrid ?? true,
      icons,
      keyBindings: sanitizeKeyBindings(rawProf.keyBindings),
    });
  }

  // Ensure every built-in preset remains present
  for (const preset of defaults.profiles) {
    if (!seenIds.has(preset.id)) {
      sanitizedProfiles.push(preset);
    }
  }

  const activeId =
    typeof obj.activeProfileId === 'string' &&
    sanitizedProfiles.some((p) => p.id === obj.activeProfileId)
      ? obj.activeProfileId
      : sanitizedProfiles[0].id;

  return {
    activeProfileId: activeId,
    profiles: sanitizedProfiles.slice(0, 16),
  };
}

export function loadControlsStore(): ControlsStoreState {
  try {
    const raw = window.localStorage.getItem(CONTROLS_STORAGE_KEY);
    if (!raw) return createDefaultControlsStore();
    return sanitizeControlsStore(JSON.parse(raw));
  } catch {
    return createDefaultControlsStore();
  }
}

export function saveControlsStore(store: ControlsStoreState): void {
  try {
    window.localStorage.setItem(CONTROLS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

export function getActiveControlProfile(
  store: ControlsStoreState,
): ControlProfile {
  return (
    store.profiles.find((p) => p.id === store.activeProfileId) ??
    store.profiles[0]
  );
}

export function formatKeyCodeLabel(code: string): string {
  switch (code) {
    case 'ArrowLeft':
      return '←';
    case 'ArrowRight':
      return '→';
    case 'ArrowUp':
      return '↑';
    case 'ArrowDown':
      return '↓';
    case 'Space':
      return 'Space';
    case 'ControlLeft':
    case 'ControlRight':
      return 'Ctrl';
    case 'ShiftLeft':
    case 'ShiftRight':
      return 'Shift';
    case 'AltLeft':
    case 'AltRight':
      return 'Alt';
    case 'Enter':
      return 'Enter';
    case 'Backspace':
      return 'Back';
    case 'Tab':
      return 'Tab';
    default:
      if (code.startsWith('Key')) return code.slice(3);
      if (code.startsWith('Digit')) return code.slice(5);
      return code;
  }
}

export function formatKeyBindingsSummary(
  codes: readonly string[] | undefined | null,
  maxCount = 2,
): string {
  if (!Array.isArray(codes)) return '';
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const c of codes) {
    const lbl = formatKeyCodeLabel(c);
    if (!seen.has(lbl)) {
      seen.add(lbl);
      labels.push(lbl);
      if (labels.length >= maxCount) break;
    }
  }
  return labels.join(' / ');
}

export function getControlShapeClass(shape: ControlShape): string {
  switch (shape) {
    case 'rounded':
      return 'rounded-2xl';
    case 'octagon':
      return 'rounded-xl rotate-0';
    case 'circle':
    default:
      return 'rounded-full';
  }
}

export function getControlAccentClasses(
  accent: ControlAccent,
  actionId: ControlActionId,
  options?: { active?: boolean; altPlane?: boolean; depleted?: boolean },
): string {
  if (options?.depleted) {
    return 'bg-slate-900/75 text-slate-500 border-white/15';
  }
  if (accent === 'amber') {
    return options?.active
      ? 'bg-amber-400 text-slate-950 border-amber-100'
      : 'bg-amber-500 text-slate-950 border-amber-200/80';
  }
  if (accent === 'sky') {
    return options?.active
      ? 'bg-sky-400 text-slate-950 border-sky-100'
      : 'bg-sky-950/90 text-sky-200 border-sky-400/65';
  }
  if (accent === 'emerald') {
    return options?.active
      ? 'bg-emerald-400 text-slate-950 border-emerald-100'
      : 'bg-emerald-950/90 text-emerald-200 border-emerald-400/65';
  }
  if (accent === 'rose') {
    return options?.active
      ? 'bg-rose-400 text-slate-950 border-rose-100'
      : 'bg-rose-950/90 text-rose-200 border-rose-400/65';
  }
  if (accent === 'violet') {
    return options?.active
      ? 'bg-violet-400 text-slate-950 border-violet-100'
      : 'bg-violet-950/90 text-violet-200 border-violet-400/65';
  }
  if (accent === 'slate') {
    return options?.active
      ? 'bg-slate-200 text-slate-950 border-white'
      : 'bg-slate-900/90 text-slate-100 border-white/25';
  }

  // Default domain palette matching each action's semantic meaning
  switch (actionId) {
    case 'jump':
      return 'bg-amber-500 active:bg-amber-400 text-slate-950 border-2 border-amber-200/75';
    case 'phase':
      return options?.altPlane
        ? 'bg-orange-950/90 text-orange-200 border-orange-400/60'
        : 'bg-sky-950/90 text-sky-200 border-sky-400/60';
    case 'echo':
      return options?.active
        ? 'bg-cyan-500 text-slate-950 border-cyan-200'
        : 'bg-cyan-950/90 text-cyan-200 border-cyan-400/60';
    case 'inkCast':
      return 'bg-emerald-950/90 text-emerald-200 border-emerald-400/60';
    case 'interact':
      return 'bg-emerald-500 text-slate-950 border-emerald-200/70';
    case 'hint':
      return options?.active
        ? 'bg-sky-400/90 text-slate-950 border-sky-200'
        : 'bg-slate-900/85 text-amber-200 border-amber-400/50';
    case 'retry':
    case 'move':
    default:
      return 'bg-slate-900/85 text-slate-100 border-white/20';
  }
}

export function computeAnchoredStyle(
  cfg: Pick<ControlIconConfig, 'anchor' | 'dx' | 'dy' | 'scale' | 'opacity'>,
  options?: { topSafePx?: number; bottomSafeExpr?: string },
): React.CSSProperties {
  const style: React.CSSProperties = {
    opacity: cfg.opacity,
    transform: `scale(${cfg.scale})`,
  };
  const topBase = options?.topSafePx ?? 64;
  const bottomExpr =
    options?.bottomSafeExpr ?? 'env(safe-area-inset-bottom, 0px)';

  if (cfg.anchor === 'bottom-left') {
    style.left = `${cfg.dx}px`;
    style.bottom = `calc(${cfg.dy}px + ${bottomExpr})`;
    style.transformOrigin = 'bottom left';
  } else if (cfg.anchor === 'bottom-right') {
    style.right = `${cfg.dx}px`;
    style.bottom = `calc(${cfg.dy}px + ${bottomExpr})`;
    style.transformOrigin = 'bottom right';
  } else if (cfg.anchor === 'top-left') {
    style.left = `${cfg.dx}px`;
    style.top = `${topBase + cfg.dy}px`;
    style.transformOrigin = 'top left';
  } else {
    style.right = `${cfg.dx}px`;
    style.top = `${topBase + cfg.dy}px`;
    style.transformOrigin = 'top right';
  }
  return style;
}
