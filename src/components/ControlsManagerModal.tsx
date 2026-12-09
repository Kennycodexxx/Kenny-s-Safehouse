import React, { useEffect, useRef, useState } from 'react';
import {
  buildPresetProfiles,
  cloneKeyBindings,
  CONTROL_ACTION_META,
  type ControlAccent,
  type ControlActionId,
  type ControlAnchor,
  type ControlIconConfig,
  type ControlProfile,
  type ControlShape,
  type ControlsStoreState,
  DEFAULT_KEY_BINDINGS,
  formatKeyCodeLabel,
  getActiveControlProfile,
  getControlAccentClasses,
  getControlShapeClass,
  GLYPH_OPTIONS_BY_ACTION,
  KEY_ACTION_META,
  type KeyActionId,
  mirrorControlAnchor,
} from '../game/controlsConfig';
import { useTranslation } from '../game/i18n';
import { ControlIconGlyph } from './ControlIconGlyph';

interface ControlsManagerModalProps {
  store: ControlsStoreState;
  onChangeStore: (next: ControlsStoreState) => void;
  onClose: () => void;
}

const ALL_ACTIONS: ControlActionId[] = [
  'move',
  'jump',
  'phase',
  'echo',
  'inkCast',
  'interact',
  'retry',
  'hint',
];

const ALL_KEY_ACTIONS: KeyActionId[] = [
  'moveLeft',
  'moveRight',
  'jump',
  'phase',
  'echo',
  'inkCast',
  'interact',
  'retry',
  'hint',
];

const ACCENT_OPTIONS: { id: ControlAccent; label: string; swatchClass: string }[] = [
  { id: 'default', label: 'Default', swatchClass: 'bg-gradient-to-tr from-amber-500 to-sky-400' },
  { id: 'amber', label: 'Amber', swatchClass: 'bg-amber-400' },
  { id: 'sky', label: 'Sky', swatchClass: 'bg-sky-400' },
  { id: 'emerald', label: 'Emerald', swatchClass: 'bg-emerald-400' },
  { id: 'rose', label: 'Crimson', swatchClass: 'bg-rose-400' },
  { id: 'violet', label: 'Violet', swatchClass: 'bg-violet-400' },
  { id: 'slate', label: 'Ink Slate', swatchClass: 'bg-slate-400' },
];

const SHAPE_OPTIONS: { id: ControlShape; label: string }[] = [
  { id: 'circle', label: 'Circle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'octagon', label: 'Compact' },
];

const ANCHOR_OPTIONS: { id: ControlAnchor; label: string }[] = [
  { id: 'bottom-left', label: 'Bottom-Left' },
  { id: 'bottom-right', label: 'Bottom-Right' },
  { id: 'top-left', label: 'Top-Left' },
  { id: 'top-right', label: 'Top-Right' },
];

function cloneProfile(profile: ControlProfile): ControlProfile {
  const icons = {} as Record<ControlActionId, ControlIconConfig>;
  for (const id of ALL_ACTIONS) {
    icons[id] = { ...profile.icons[id] };
  }
  return {
    ...profile,
    icons,
    keyBindings: cloneKeyBindings(profile.keyBindings),
  };
}

export const ControlsManagerModal: React.FC<ControlsManagerModalProps> = ({
  store,
  onChangeStore,
  onClose,
}) => {
  const { t } = useTranslation();
  const activeProfile = getActiveControlProfile(store);
  const [editorTab, setEditorTab] = useState<'icons' | 'keys'>('icons');
  const [selectedAction, setSelectedAction] = useState<ControlActionId>('jump');
  const [newProfileOpen, setNewProfileOpen] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [capturingKeyAction, setCapturingKeyAction] = useState<KeyActionId | null>(null);
  const [draggingId, setDraggingId] = useState<ControlActionId | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragOffsetRef = useRef<{
    actionId: ControlActionId;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
  } | null>(null);

  const updateActiveProfile = (updater: (p: ControlProfile) => ControlProfile) => {
    const nextProfiles = store.profiles.map((p) =>
      p.id === activeProfile.id ? updater(cloneProfile(p)) : p,
    );
    onChangeStore({
      ...store,
      profiles: nextProfiles,
    });
  };

  const updateSelectedIcon = (
    updater: (icon: ControlIconConfig) => ControlIconConfig,
  ) => {
    updateActiveProfile((p) => {
      p.icons[selectedAction] = updater({ ...p.icons[selectedAction] });
      return p;
    });
  };

  // Keyboard rebind capture listener
  useEffect(() => {
    if (!capturingKeyAction) return;
    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setCapturingKeyAction(null);
        return;
      }
      const code = e.code;
      if (!code) return;
      updateActiveProfile((p) => {
        const current = p.keyBindings[capturingKeyAction] ?? [];
        if (!current.includes(code)) {
          p.keyBindings[capturingKeyAction] = [code, ...current].slice(0, 5);
        } else {
          // Promote clicked key to primary slot
          p.keyBindings[capturingKeyAction] = [
            code,
            ...current.filter((c) => c !== code),
          ];
        }
        return p;
      });
      setCapturingKeyAction(null);
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  const handleSelectProfile = (profileId: string) => {
    setCapturingKeyAction(null);
    onChangeStore({
      ...store,
      activeProfileId: profileId,
    });
  };

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newProfileName.trim().slice(0, 28);
    if (!trimmed) return;
    const copy = cloneProfile(activeProfile);
    const id = `custom_${Date.now()}`;
    copy.id = id;
    copy.name = trimmed;
    copy.builtIn = false;
    onChangeStore({
      activeProfileId: id,
      profiles: [...store.profiles, copy].slice(0, 16),
    });
    setNewProfileName('');
    setNewProfileOpen(false);
  };

  const handleSaveRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingId) return;
    const trimmed = renameText.trim().slice(0, 28);
    if (!trimmed) {
      setRenamingId(null);
      return;
    }
    onChangeStore({
      ...store,
      profiles: store.profiles.map((p) =>
        p.id === renamingId ? { ...p, name: trimmed } : p,
      ),
    });
    setRenamingId(null);
  };

  const handleDeleteProfile = (id: string) => {
    const target = store.profiles.find((p) => p.id === id);
    if (!target || target.builtIn || store.profiles.length <= 1) return;
    const nextProfiles = store.profiles.filter((p) => p.id !== id);
    const nextActive =
      store.activeProfileId === id ? nextProfiles[0].id : store.activeProfileId;
    onChangeStore({
      activeProfileId: nextActive,
      profiles: nextProfiles,
    });
  };

  const handleResetActiveProfile = () => {
    const presets = buildPresetProfiles();
    const match = presets.find((p) => p.id === activeProfile.id) ?? presets[0];
    updateActiveProfile((p) => ({
      ...cloneProfile(match),
      id: p.id,
      name: p.builtIn ? match.name : p.name,
      builtIn: p.builtIn,
    }));
  };

  const handleMirrorLeftRight = () => {
    updateActiveProfile((p) => {
      for (const action of ALL_ACTIONS) {
        p.icons[action].anchor = mirrorControlAnchor(p.icons[action].anchor);
      }
      return p;
    });
  };

  const handleResetSingleIcon = (actionId: ControlActionId) => {
    const presets = buildPresetProfiles();
    const match = presets.find((p) => p.id === activeProfile.id) ?? presets[0];
    updateActiveProfile((p) => {
      p.icons[actionId] = { ...match.icons[actionId] };
      return p;
    });
  };

  // Drag-to-reposition inside preview canvas
  const PREVIEW_TOP_SAFE = 36;
  const PREVIEW_SCALE = 0.72; // Preview buttons scaled down proportionally to preview frame

  const handleIconPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    actionId: ControlActionId,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedAction(actionId);
    const stageEl = stageRef.current;
    const itemEl = e.currentTarget;
    if (!stageEl) return;
    const stageRect = stageEl.getBoundingClientRect();
    const itemRect = itemEl.getBoundingClientRect();
    itemEl.setPointerCapture(e.pointerId);
    setDraggingId(actionId);
    dragOffsetRef.current = {
      actionId,
      offsetX: e.clientX - itemRect.left,
      offsetY: e.clientY - itemRect.top,
      width: itemRect.width,
      height: itemRect.height,
    };
    void stageRect;
  };

  const handleIconPointerMove = (
    e: React.PointerEvent<HTMLDivElement>,
    actionId: ControlActionId,
  ) => {
    const drag = dragOffsetRef.current;
    if (!drag || drag.actionId !== actionId) return;
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const stageRect = stageEl.getBoundingClientRect();

    let rawLeft = e.clientX - stageRect.left - drag.offsetX;
    let rawTop = e.clientY - stageRect.top - drag.offsetY;

    rawLeft = Math.max(4, Math.min(stageRect.width - drag.width - 4, rawLeft));
    rawTop = Math.max(
      PREVIEW_TOP_SAFE + 4,
      Math.min(stageRect.height - drag.height - 4, rawTop),
    );

    const centerX = rawLeft + drag.width * 0.5;
    const centerY = rawTop + drag.height * 0.5;
    const isRight = centerX > stageRect.width * 0.5;
    const isTop = centerY < stageRect.height * 0.44;
    const anchor: ControlAnchor = `${isTop ? 'top' : 'bottom'}-${isRight ? 'right' : 'left'}`;

    const rawDx = isRight
      ? stageRect.width - (rawLeft + drag.width)
      : rawLeft;
    const rawDy = isTop
      ? rawTop - PREVIEW_TOP_SAFE
      : stageRect.height - (rawTop + drag.height);

    // Map preview offsets back to responsive stage px
    let realDx = Math.round(rawDx / PREVIEW_SCALE);
    let realDy = Math.round(rawDy / PREVIEW_SCALE);

    if (activeProfile.snapToGrid) {
      realDx = Math.round(realDx / 8) * 8;
      realDy = Math.round(realDy / 8) * 8;
    }

    realDx = Math.max(0, Math.min(280, realDx));
    realDy = Math.max(0, Math.min(280, realDy));

    updateActiveProfile((p) => {
      p.icons[actionId] = {
        ...p.icons[actionId],
        anchor,
        dx: realDx,
        dy: realDy,
      };
      return p;
    });
  };

  const handleIconPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragOffsetRef.current = null;
    setDraggingId(null);
  };

  const selectedCfg = activeProfile.icons[selectedAction];
  const selectedMeta = CONTROL_ACTION_META[selectedAction];
  const glyphChoices = GLYPH_OPTIONS_BY_ACTION[selectedAction];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/80 p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="controls-manager-title"
    >
      <div className="w-full max-w-5xl rounded-2xl bg-[#0D1321] border border-white/15 p-4 sm:p-6 shadow-2xl my-auto">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <p className="text-xs font-medium text-amber-300/85">
              {t.controls.kickerPrefix} · {activeProfile.name}
            </p>
            <h2
              id="controls-manager-title"
              className="font-display text-xl sm:text-2xl font-semibold text-white mt-0.5"
            >
              {t.controls.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleMirrorLeftRight}
              className="px-3 py-2 min-h-[40px] rounded-lg border border-white/15 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.controls.mirrorLR}
            </button>
            <button
              type="button"
              onClick={handleResetActiveProfile}
              className="px-3 py-2 min-h-[40px] rounded-lg border border-white/15 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.controls.resetLayout}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 min-h-[40px] rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.common.done}
            </button>
          </div>
        </div>

        {/* Profile Selector & Manager Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {store.profiles.map((prof) => {
              const active = prof.id === activeProfile.id;
              return (
                <button
                  key={prof.id}
                  type="button"
                  onClick={() => handleSelectProfile(prof.id)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-semibold'
                      : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {prof.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!newProfileOpen && renamingId === null && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setNewProfileName(`${activeProfile.name} Copy`.slice(0, 28));
                    setNewProfileOpen(true);
                  }}
                  className="px-3 py-1.5 min-h-[36px] rounded-lg border border-amber-400/35 text-xs font-medium text-amber-200 hover:bg-amber-500/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.controls.saveNewProfile}
                </button>
                {!activeProfile.builtIn && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setRenameText(activeProfile.name);
                        setRenamingId(activeProfile.id);
                      }}
                      className="px-3 py-1.5 min-h-[36px] rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProfile(activeProfile.id)}
                      className="px-3 py-1.5 min-h-[36px] rounded-lg border border-rose-400/35 text-xs text-rose-300 hover:bg-rose-500/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Delete
                    </button>
                  </>
                )}
              </>
            )}

            {newProfileOpen && (
              <form onSubmit={handleCreateProfile} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  maxLength={28}
                  placeholder="Profile name..."
                  autoFocus
                  className="px-2.5 py-1.5 min-h-[36px] w-40 rounded-lg bg-slate-950 border border-white/20 text-xs text-white focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 min-h-[36px] rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setNewProfileOpen(false)}
                  className="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-white/15 text-xs text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </form>
            )}

            {renamingId !== null && (
              <form onSubmit={handleSaveRename} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={renameText}
                  onChange={(e) => setRenameText(e.target.value)}
                  maxLength={28}
                  autoFocus
                  className="px-2.5 py-1.5 min-h-[36px] w-40 rounded-lg bg-slate-950 border border-white/20 text-xs text-white focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 min-h-[36px] rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Update
                </button>
                <button
                  type="button"
                  onClick={() => setRenamingId(null)}
                  className="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-white/15 text-xs text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Mode Switcher Tabs: On-Screen Icons vs Keyboard Bindings */}
        <div className="mt-4 flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10 w-fit">
            <button
              type="button"
              onClick={() => {
                setCapturingKeyAction(null);
                setEditorTab('icons');
              }}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                editorTab === 'icons'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {t.controls.touchIconsTab}
            </button>
            <button
              type="button"
              onClick={() => setEditorTab('keys')}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                editorTab === 'keys'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {t.controls.keyBindingsTab}
            </button>
        </div>

        {editorTab === 'icons' ? (
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5 items-start">
            {/* Left: Interactive Drag-and-Drop Stage Canvas */}
            <div className="space-y-3">
              {/* Global On-Screen Settings Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400">Visibility:</span>
                  <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/5 border border-white/10">
                    {(
                      [
                        { id: 'auto', label: 'Auto Touch' },
                        { id: 'always', label: 'Always On' },
                        { id: 'hidden', label: 'Hidden' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          updateActiveProfile((p) => ({
                            ...p,
                            visibilityMode: opt.id,
                          }))
                        }
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          activeProfile.visibilityMode === opt.id
                            ? 'bg-amber-500 text-slate-950 font-semibold'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/5 border border-white/10">
                    {(
                      [
                        { id: 'rocker', label: 'Rocker' },
                        { id: 'split', label: 'Split Arrows' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          updateActiveProfile((p) => ({
                            ...p,
                            movementStyle: opt.id,
                          }))
                        }
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          activeProfile.movementStyle === opt.id
                            ? 'bg-sky-400 text-slate-950 font-semibold'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    aria-pressed={activeProfile.snapToGrid}
                    onClick={() =>
                      updateActiveProfile((p) => ({
                        ...p,
                        snapToGrid: !p.snapToGrid,
                      }))
                    }
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      activeProfile.snapToGrid
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : 'border-white/15 text-slate-400 hover:text-white'
                    }`}
                  >
                    Grid Snap
                  </button>
                </div>
              </div>

              {/* Interactive Viewport Canvas */}
              <div
                ref={stageRef}
                className="relative w-full h-[300px] sm:h-[340px] rounded-xl bg-gradient-to-b from-[#090F1D] via-[#0F172A] to-[#0B1120] border border-white/15 overflow-hidden select-none touch-none shadow-inner"
              >
                {/* Alignment Grid Lines */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                />

                {/* Top HUD Safe Area Band */}
                <div className="absolute inset-x-0 top-0 h-[34px] bg-slate-950/75 border-b border-white/10 px-3 flex items-center justify-between text-[11px] text-slate-400 pointer-events-none">
                  <span className="font-medium text-slate-300">Dot Ascension</span>
                  <span>Top HUD Safe Area · Drag any icon below to reposition</span>
                </div>

                {/* Decorative stage silhouettes */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 bottom-24 h-2 bg-white/10 rounded-full"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 bottom-26 -translate-x-1/2 w-5 h-5 rounded-full bg-amber-400/70 border border-amber-200/80 shadow"
                />

                {/* Disabled overlay banner if visibilityMode === 'hidden' */}
                {activeProfile.visibilityMode === 'hidden' && (
                  <div className="pointer-events-none absolute inset-x-4 top-12 text-center text-xs text-amber-200/90 bg-slate-950/80 border border-amber-400/30 rounded-lg py-1.5 px-3 z-20">
                    On-screen controls are currently set to Hidden during gameplay.
                  </div>
                )}

                {/* Draggable Control Icons */}
                {ALL_ACTIONS.map((actionId) => {
                  const cfg = activeProfile.icons[actionId];
                  const isSelected = selectedAction === actionId;
                  const isDragging = draggingId === actionId;
                  const shapeClass = getControlShapeClass(cfg.shape);
                  const accentClass = getControlAccentClasses(
                    cfg.accent,
                    actionId,
                  );

                  const previewStyle: React.CSSProperties = {
                    opacity: cfg.enabled ? cfg.opacity : 0.25,
                    transform: `scale(${Number((cfg.scale * PREVIEW_SCALE).toFixed(3))})`,
                  };

                  if (cfg.anchor === 'bottom-left') {
                    previewStyle.left = `${Math.round(cfg.dx * PREVIEW_SCALE)}px`;
                    previewStyle.bottom = `${Math.round(cfg.dy * PREVIEW_SCALE)}px`;
                    previewStyle.transformOrigin = 'bottom left';
                  } else if (cfg.anchor === 'bottom-right') {
                    previewStyle.right = `${Math.round(cfg.dx * PREVIEW_SCALE)}px`;
                    previewStyle.bottom = `${Math.round(cfg.dy * PREVIEW_SCALE)}px`;
                    previewStyle.transformOrigin = 'bottom right';
                  } else if (cfg.anchor === 'top-left') {
                    previewStyle.left = `${Math.round(cfg.dx * PREVIEW_SCALE)}px`;
                    previewStyle.top = `${PREVIEW_TOP_SAFE + Math.round(cfg.dy * PREVIEW_SCALE)}px`;
                    previewStyle.transformOrigin = 'top left';
                  } else {
                    previewStyle.right = `${Math.round(cfg.dx * PREVIEW_SCALE)}px`;
                    previewStyle.top = `${PREVIEW_TOP_SAFE + Math.round(cfg.dy * PREVIEW_SCALE)}px`;
                    previewStyle.transformOrigin = 'top right';
                  }

                  return (
                    <div
                      key={actionId}
                      role="button"
                      tabIndex={0}
                      aria-label={`Position ${CONTROL_ACTION_META[actionId].name}`}
                      onClick={() => setSelectedAction(actionId)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedAction(actionId);
                        }
                      }}
                      onPointerDown={(e) => handleIconPointerDown(e, actionId)}
                      onPointerMove={(e) => handleIconPointerMove(e, actionId)}
                      onPointerUp={handleIconPointerUp}
                      onPointerCancel={handleIconPointerUp}
                      style={previewStyle}
                      className={`absolute touch-none select-none ${
                        isDragging ? 'z-30 cursor-grabbing' : isSelected ? 'z-20 cursor-grab' : 'z-10 cursor-grab'
                      }`}
                    >
                      {actionId === 'move' ? (
                        <div
                          className={`flex items-center ${
                            activeProfile.movementStyle === 'split'
                              ? 'gap-3 bg-transparent border-0 p-0 shadow-none'
                              : `gap-2 p-1.5 border shadow-xl ${shapeClass} ${accentClass}`
                          } ${
                            isSelected
                              ? 'ring-2 ring-amber-300 ring-offset-2 ring-offset-slate-950'
                              : ''
                          }`}
                        >
                          <div
                            className={`w-[54px] h-[54px] border flex items-center justify-center ${shapeClass} ${
                              activeProfile.movementStyle === 'split'
                                ? `${accentClass} shadow-xl`
                                : 'bg-white/10 border-white/15'
                            }`}
                          >
                            <ControlIconGlyph glyph={cfg.glyph} side="left" className="w-5 h-5" />
                          </div>
                          <div
                            className={`w-[54px] h-[54px] border flex items-center justify-center ${shapeClass} ${
                              activeProfile.movementStyle === 'split'
                                ? `${accentClass} shadow-xl`
                                : 'bg-white/10 border-white/15'
                            }`}
                          >
                            <ControlIconGlyph glyph={cfg.glyph} side="right" className="w-5 h-5" />
                          </div>
                        </div>
                      ) : actionId === 'interact' ? (
                        <div
                          className={`h-11 px-4 ${shapeClass} border font-bold text-xs flex items-center gap-1.5 shadow-lg whitespace-nowrap ${accentClass} ${
                            isSelected
                              ? 'ring-2 ring-amber-300 ring-offset-2 ring-offset-slate-950'
                              : ''
                          }`}
                        >
                          <ControlIconGlyph glyph={cfg.glyph} className="w-4 h-4" />
                          {cfg.showLabel && <span>{cfg.label}</span>}
                        </div>
                      ) : (
                        <div
                          className={`${
                            actionId === 'jump'
                              ? 'w-[66px] h-[66px]'
                              : actionId === 'phase'
                                ? 'w-[50px] h-[50px]'
                                : actionId === 'hint'
                                  ? cfg.showLabel
                                    ? 'h-11 px-3.5'
                                    : 'w-11 h-11'
                                  : 'w-[46px] h-[46px]'
                          } ${shapeClass} border flex flex-col items-center justify-center leading-none shadow-lg ${accentClass} ${
                            isSelected
                              ? 'ring-2 ring-amber-300 ring-offset-2 ring-offset-slate-950'
                              : ''
                          }`}
                        >
                          <ControlIconGlyph
                            glyph={cfg.glyph}
                            planeLabel="A"
                            className="w-4 h-4"
                          />
                          {cfg.showLabel && (
                            <span className="text-[9px] font-bold uppercase tracking-wider mt-0.5 whitespace-nowrap">
                              {cfg.label}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Icon Selector & Quick Enable Strip */}
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                  <span>Select an icon to customize</span>
                  <span className="font-mono tabular-nums">
                    {ALL_ACTIONS.filter((a) => activeProfile.icons[a].enabled).length}/{ALL_ACTIONS.length} active
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {ALL_ACTIONS.map((actionId) => {
                    const cfg = activeProfile.icons[actionId];
                    const selected = selectedAction === actionId;
                    return (
                      <button
                        key={actionId}
                        type="button"
                        onClick={() => setSelectedAction(actionId)}
                        className={`px-2.5 py-2 min-h-[40px] rounded-lg border text-left transition-colors flex items-center justify-between gap-1.5 cursor-pointer ${
                          selected
                            ? 'bg-amber-500/15 border-amber-400/70 text-white'
                            : cfg.enabled
                              ? 'bg-white/[0.04] border-white/10 text-slate-200 hover:bg-white/10'
                              : 'bg-white/[0.02] border-white/5 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <span className="text-xs font-medium truncate">
                          {CONTROL_ACTION_META[actionId].name.split(' ')[0]}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">
                          {cfg.enabled ? 'On' : 'Off'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Selected Control Icon Inspector */}
            <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4 space-y-4">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white">
                    {selectedMeta.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {selectedMeta.description}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={selectedCfg.enabled}
                  onClick={() =>
                    updateSelectedIcon((icon) => ({
                      ...icon,
                      enabled: !icon.enabled,
                    }))
                  }
                  className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCfg.enabled
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-white/5 border-white/15 text-slate-400'
                  }`}
                >
                  {selectedCfg.enabled ? 'Visible' : 'Hidden'}
                </button>
              </div>

              {/* Glyph Picker */}
              <div>
                <div className="text-xs font-medium text-slate-300 mb-2">
                  Icon Symbol
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {glyphChoices.map((g) => {
                    const active = selectedCfg.glyph === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() =>
                          updateSelectedIcon((icon) => ({
                            ...icon,
                            glyph: g.id,
                          }))
                        }
                        className={`p-2 min-h-[48px] rounded-lg border flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                          active
                            ? 'bg-amber-500 text-slate-950 border-amber-300 font-semibold'
                            : 'bg-white/[0.04] border-white/10 text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <ControlIconGlyph glyph={g.id} className="w-4 h-4" />
                        <span className="text-[10px] leading-none whitespace-nowrap">
                          {g.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Label & Shape */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <label htmlFor="ctrl-label-input" className="font-medium text-slate-300">
                      Button Label
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateSelectedIcon((icon) => ({
                          ...icon,
                          showLabel: !icon.showLabel,
                        }))
                      }
                      className="text-[11px] text-amber-300 hover:text-amber-200 cursor-pointer"
                    >
                      {selectedCfg.showLabel ? 'Shown' : 'Icon Only'}
                    </button>
                  </div>
                  <input
                    id="ctrl-label-input"
                    type="text"
                    value={selectedCfg.label}
                    maxLength={14}
                    onChange={(e) =>
                      updateSelectedIcon((icon) => ({
                        ...icon,
                        label: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-1.5 min-h-[36px] rounded-lg bg-slate-950 border border-white/15 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-300 mb-1.5">
                    Shape
                  </div>
                  <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-950 border border-white/10">
                    {SHAPE_OPTIONS.map((sh) => (
                      <button
                        key={sh.id}
                        type="button"
                        onClick={() =>
                          updateSelectedIcon((icon) => ({
                            ...icon,
                            shape: sh.id,
                          }))
                        }
                        className={`py-1.5 min-h-[32px] rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                          selectedCfg.shape === sh.id
                            ? 'bg-amber-500 text-slate-950 font-semibold'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {sh.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Color Accent */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-300">Color Accent</span>
                  <span className="text-slate-400">
                    {ACCENT_OPTIONS.find((a) => a.id === selectedCfg.accent)?.label}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {ACCENT_OPTIONS.map((opt) => {
                    const active = selectedCfg.accent === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        title={opt.label}
                        aria-label={opt.label}
                        onClick={() =>
                          updateSelectedIcon((icon) => ({
                            ...icon,
                            accent: opt.id,
                          }))
                        }
                        className={`px-2.5 py-1.5 min-h-[32px] rounded-lg border text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer ${
                          active
                            ? 'bg-white/15 border-amber-300 text-white font-semibold'
                            : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`w-2.5 h-2.5 rounded-full ${opt.swatchClass}`}
                        />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scale & Opacity Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <label htmlFor="ctrl-scale-range" className="text-slate-300 font-medium">
                      Size
                    </label>
                    <span className="font-mono tabular-nums text-amber-300">
                      {Math.round(selectedCfg.scale * 100)}%
                    </span>
                  </div>
                  <input
                    id="ctrl-scale-range"
                    type="range"
                    min={0.75}
                    max={1.45}
                    step={0.05}
                    value={selectedCfg.scale}
                    onChange={(e) =>
                      updateSelectedIcon((icon) => ({
                        ...icon,
                        scale: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <label htmlFor="ctrl-opacity-range" className="text-slate-300 font-medium">
                      Opacity
                    </label>
                    <span className="font-mono tabular-nums text-amber-300">
                      {Math.round(selectedCfg.opacity * 100)}%
                    </span>
                  </div>
                  <input
                    id="ctrl-opacity-range"
                    type="range"
                    min={0.35}
                    max={1}
                    step={0.05}
                    value={selectedCfg.opacity}
                    onChange={(e) =>
                      updateSelectedIcon((icon) => ({
                        ...icon,
                        opacity: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* Anchor Corner & Fine Position Nudges */}
              <div className="pt-2 border-t border-white/10 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-300">Screen Anchor</span>
                  <button
                    type="button"
                    onClick={() => handleResetSingleIcon(selectedAction)}
                    className="text-[11px] text-slate-400 hover:text-amber-300 underline underline-offset-4 cursor-pointer"
                  >
                    Reset This Icon
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                  {ANCHOR_OPTIONS.map((anc) => (
                    <button
                      key={anc.id}
                      type="button"
                      onClick={() =>
                        updateSelectedIcon((icon) => ({
                          ...icon,
                          anchor: anc.id,
                        }))
                      }
                      className={`py-1.5 px-2 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        selectedCfg.anchor === anc.id
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                          : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {anc.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="flex items-center justify-between gap-2 bg-slate-950/70 border border-white/10 rounded-lg px-2.5 py-1.5">
                    <span className="text-slate-400">Edge X</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Decrease horizontal offset"
                        onClick={() =>
                          updateSelectedIcon((icon) => ({
                            ...icon,
                            dx: Math.max(0, icon.dx - 8),
                          }))
                        }
                        className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white font-mono cursor-pointer"
                      >
                        -
                      </button>
                      <span className="font-mono tabular-nums w-8 text-center text-white">
                        {selectedCfg.dx}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase horizontal offset"
                        onClick={() =>
                          updateSelectedIcon((icon) => ({
                            ...icon,
                            dx: Math.min(320, icon.dx + 8),
                          }))
                        }
                        className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white font-mono cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 bg-slate-950/70 border border-white/10 rounded-lg px-2.5 py-1.5">
                    <span className="text-slate-400">Edge Y</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Decrease vertical offset"
                        onClick={() =>
                          updateSelectedIcon((icon) => ({
                            ...icon,
                            dy: Math.max(0, icon.dy - 8),
                          }))
                        }
                        className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white font-mono cursor-pointer"
                      >
                        -
                      </button>
                      <span className="font-mono tabular-nums w-8 text-center text-white">
                        {selectedCfg.dy}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase vertical offset"
                        onClick={() =>
                          updateSelectedIcon((icon) => ({
                            ...icon,
                            dy: Math.min(320, icon.dy + 8),
                          }))
                        }
                        className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white font-mono cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Keyboard Bindings Tab */
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>
                Add or replace keyboard shortcuts. Press Esc while binding to cancel.
              </span>
              <button
                type="button"
                onClick={() =>
                  updateActiveProfile((p) => ({
                    ...p,
                    keyBindings: cloneKeyBindings(DEFAULT_KEY_BINDINGS),
                  }))
                }
                className="text-amber-300 hover:text-amber-200 underline underline-offset-4 cursor-pointer"
              >
                Reset Keys to Default
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[390px] overflow-y-auto pr-1">
              {ALL_KEY_ACTIONS.map((action) => {
                const meta = KEY_ACTION_META[action];
                const bound = activeProfile.keyBindings[action] ?? [];
                const isCapturing = capturingKeyAction === action;
                return (
                  <div
                    key={action}
                    className={`rounded-xl border p-3 flex items-center justify-between gap-3 ${
                      isCapturing
                        ? 'bg-amber-500/15 border-amber-400/60'
                        : 'bg-white/[0.03] border-white/10'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white">
                        {meta.label}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {meta.description}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                      {bound.slice(0, 3).map((code) => (
                        <button
                          key={code}
                          type="button"
                          title={
                            bound.length > 1
                              ? `Remove ${formatKeyCodeLabel(code)}`
                              : 'At least one key must remain bound'
                          }
                          disabled={bound.length <= 1}
                          onClick={() => {
                            if (bound.length <= 1) return;
                            updateActiveProfile((p) => {
                              p.keyBindings[action] = p.keyBindings[
                                action
                              ].filter((c) => c !== code);
                              return p;
                            });
                          }}
                          className={`px-2 py-1 rounded-md border font-mono text-[11px] transition-colors ${
                            bound.length > 1
                              ? 'bg-slate-950 border-white/20 text-slate-200 hover:border-rose-400/60 hover:text-rose-200 cursor-pointer'
                              : 'bg-slate-950 border-white/15 text-slate-300 cursor-default'
                          }`}
                        >
                          {formatKeyCodeLabel(code)}
                          {bound.length > 1 ? ' ×' : ''}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          setCapturingKeyAction(isCapturing ? null : action)
                        }
                        className={`px-2.5 py-1 min-h-[30px] rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          isCapturing
                            ? 'bg-amber-400 text-slate-950'
                            : 'border border-amber-400/40 text-amber-200 hover:bg-amber-500/15'
                        }`}
                      >
                        {isCapturing ? 'Press Key...' : '+ Bind'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
