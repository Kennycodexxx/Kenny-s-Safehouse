import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchWorkshopLevels,
  likeWorkshopLevel,
  publishWorkshopLevel,
} from '../game/communityClient';
import {
  CUSTOM_THEME_PRESETS,
  MAX_CUSTOM_ITEMS,
  MAX_WORLD_WIDTH,
  MIN_WORLD_WIDTH,
  createBlankDraft,
  decodeLevelShareCode,
  deleteCustomDraft,
  encodeLevelShareCode,
  loadSavedDrafts,
  saveCustomDraft,
  type CustomBlockItem,
  type CustomLevelDraft,
  type CustomThemeId,
  type CustomToolKind,
  type WorkshopLevelRecord,
} from '../game/customLevels';

interface LevelEditorModalProps {
  authorName?: string;
  initialTab?: 'editor' | 'workshop';
  onPlayDraft: (draft: CustomLevelDraft, source: 'custom_test' | 'workshop') => void;
  onClose: () => void;
}

type EditorTool = CustomToolKind | 'spawn' | 'portal' | 'erase';

interface ToolOption {
  id: EditorTool;
  label: string;
  defaultW: number;
  defaultH: number;
  swatch: string;
}

const TOOL_OPTIONS: ToolOption[] = [
  { id: 'solid', label: 'Solid Deck', defaultW: 180, defaultH: 26, swatch: '#94A3B8' },
  { id: 'moving', label: 'Moving Deck', defaultW: 150, defaultH: 24, swatch: '#38BDF8' },
  { id: 'phase_a', label: 'Cobalt Phase', defaultW: 170, defaultH: 26, swatch: '#60A5FA' },
  { id: 'phase_b', label: 'Copper Phase', defaultW: 170, defaultH: 26, swatch: '#F59E0B' },
  { id: 'spring', label: 'Spring Pad', defaultW: 60, defaultH: 18, swatch: '#34D399' },
  { id: 'conveyor', label: 'Conveyor', defaultW: 200, defaultH: 24, swatch: '#A78BFA' },
  { id: 'fold_crease', label: 'Fold Crease', defaultW: 200, defaultH: 540, swatch: '#FBBF24' },
  { id: 'spikes', label: 'Spikes', defaultW: 56, defaultH: 18, swatch: '#F43F5E' },
  { id: 'saw_orb', label: 'Saw Orb', defaultW: 36, defaultH: 36, swatch: '#FB7185' },
  { id: 'enemy', label: 'Ink-Blob', defaultW: 30, defaultH: 30, swatch: '#E11D48' },
  { id: 'coin', label: 'Token', defaultW: 24, defaultH: 24, swatch: '#FCD34D' },
  { id: 'lumen', label: 'Lumen', defaultW: 28, defaultH: 28, swatch: '#67E8F9' },
  { id: 'spawn', label: 'Set Spawn', defaultW: 28, defaultH: 28, swatch: '#FFFFFF' },
  { id: 'portal', label: 'Set Portal', defaultW: 40, defaultH: 40, swatch: '#38BDF8' },
  { id: 'erase', label: 'Erase Piece', defaultW: 20, defaultH: 20, swatch: '#EF4444' },
];

const SNAP = 20;

function snap(v: number): number {
  return Math.round(v / SNAP) * SNAP;
}

export const LevelEditorModal: React.FC<LevelEditorModalProps> = ({
  authorName = 'Traveler',
  initialTab = 'editor',
  onPlayDraft,
  onClose,
}) => {
  const [tab, setTab] = useState<'editor' | 'workshop'>(initialTab);
  const [draft, setDraft] = useState<CustomLevelDraft>(() => {
    const saved = loadSavedDrafts();
    if (saved.length > 0) return saved[0];
    return { ...createBlankDraft(), author: authorName };
  });
  const [savedDrafts, setSavedDrafts] = useState<CustomLevelDraft[]>(() =>
    loadSavedDrafts(),
  );
  const [tool, setTool] = useState<EditorTool>('solid');
  const [shareCodeInput, setShareCodeInput] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [workshopLevels, setWorkshopLevels] = useState<WorkshopLevelRecord[]>([]);
  const [workshopLoading, setWorkshopLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const shareCode = useMemo(() => encodeLevelShareCode(draft), [draft]);
  const themePreset =
    CUSTOM_THEME_PRESETS[draft.themeId] ?? CUSTOM_THEME_PRESETS.twilight;

  const loadWorkshop = async () => {
    setWorkshopLoading(true);
    const list = await fetchWorkshopLevels();
    setWorkshopLevels(list);
    setWorkshopLoading(false);
  };

  useEffect(() => {
    if (tab === 'workshop') {
      void loadWorkshop();
    }
  }, [tab]);

  // Draw live 2D blueprint preview canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || tab !== 'editor') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 0.45;
    const w = Math.round(draft.worldWidth * scale);
    const h = Math.round(draft.worldHeight * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const theme = themePreset.theme;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = theme.gridColor;
    ctx.lineWidth = 1;
    const step = 40 * scale;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Fold Crease zones first
    for (const item of draft.items) {
      if (item.kind !== 'fold_crease') continue;
      const fx = item.x * scale;
      const fw = Math.max(90, item.w) * scale;
      ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.fillRect(fx, 0, fw, h);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(fx, 2, fw, h - 4);
      ctx.setLineDash([]);
    }

    // Items
    for (const item of draft.items) {
      if (item.kind === 'fold_crease') continue;
      const ix = item.x * scale;
      const iy = item.y * scale;
      const iw = item.w * scale;
      const ih = item.h * scale;

      if (item.kind === 'solid' || item.kind === 'moving' || item.kind === 'conveyor') {
        ctx.fillStyle =
          item.kind === 'moving'
            ? '#0284C7'
            : item.kind === 'conveyor'
              ? '#6D28D9'
              : theme.platformFill;
        ctx.strokeStyle =
          item.kind === 'moving'
            ? '#7DD3FC'
            : item.kind === 'conveyor'
              ? '#C4B5FD'
              : theme.platformStroke;
        ctx.lineWidth = 1.5;
        ctx.fillRect(ix, iy, iw, ih);
        ctx.strokeRect(ix, iy, iw, ih);
      } else if (item.kind === 'phase_a' || item.kind === 'phase_b') {
        ctx.fillStyle =
          item.kind === 'phase_a'
            ? 'rgba(56, 189, 248, 0.36)'
            : 'rgba(245, 158, 11, 0.36)';
        ctx.strokeStyle = item.kind === 'phase_a' ? '#38BDF8' : '#F59E0B';
        ctx.lineWidth = 1.5;
        ctx.fillRect(ix, iy, iw, ih);
        ctx.strokeRect(ix, iy, iw, ih);
      } else if (item.kind === 'spring') {
        ctx.fillStyle = '#34D399';
        ctx.fillRect(ix, iy, iw, ih);
      } else if (item.kind === 'spikes') {
        ctx.fillStyle = '#F43F5E';
        ctx.fillRect(ix, iy, iw, ih);
      } else if (item.kind === 'saw_orb' || item.kind === 'enemy') {
        ctx.beginPath();
        ctx.arc(ix, iy, 9, 0, Math.PI * 2);
        ctx.fillStyle = item.kind === 'saw_orb' ? '#FB7185' : '#E11D48';
        ctx.fill();
        ctx.strokeStyle = '#FFF1F2';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else if (item.kind === 'coin' || item.kind === 'lumen') {
        ctx.beginPath();
        ctx.arc(ix, iy, item.kind === 'lumen' ? 8 : 6, 0, Math.PI * 2);
        ctx.fillStyle = item.kind === 'lumen' ? '#67E8F9' : '#FCD34D';
        ctx.fill();
      }
    }

    // Spawn dot
    ctx.beginPath();
    ctx.arc(draft.spawn.x * scale, draft.spawn.y * scale, 8, 0, Math.PI * 2);
    ctx.fillStyle = theme.dotColor;
    ctx.fill();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Portal ring
    ctx.beginPath();
    ctx.arc(draft.portal.x * scale, draft.portal.y * scale, 12, 0, Math.PI * 2);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(draft.portal.x * scale, draft.portal.y * scale, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#FDE047';
    ctx.fill();
  }, [draft, tab, themePreset]);

  const hitTestItem = (wx: number, wy: number): CustomBlockItem | null => {
    for (let i = draft.items.length - 1; i >= 0; i--) {
      const it = draft.items[i];
      if (it.kind === 'coin' || it.kind === 'lumen' || it.kind === 'saw_orb' || it.kind === 'enemy') {
        if (Math.hypot(wx - it.x, wy - it.y) <= 24) return it;
      } else if (it.kind === 'fold_crease') {
        if (wx >= it.x && wx <= it.x + it.w) return it;
      } else {
        if (wx >= it.x && wx <= it.x + it.w && wy >= it.y && wy <= it.y + it.h) {
          return it;
        }
      }
    }
    return null;
  };

  const handleCanvasPointer = (
    e: React.MouseEvent<HTMLCanvasElement>,
    forceErase = false,
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scale = 0.45;
    const wx = snap((e.clientX - rect.left) / scale);
    const wy = snap((e.clientY - rect.top) / scale);
    const clampedX = Math.max(20, Math.min(draft.worldWidth - 60, wx));
    const clampedY = Math.max(40, Math.min(draft.worldHeight - 40, wy));

    if (forceErase || tool === 'erase') {
      const target = hitTestItem(wx, wy);
      if (target) {
        setDraft((prev) => ({
          ...prev,
          items: prev.items.filter((it) => it.id !== target.id),
          updatedAt: Date.now(),
        }));
      }
      return;
    }

    if (tool === 'spawn') {
      setDraft((prev) => ({
        ...prev,
        spawn: { x: clampedX, y: clampedY },
        updatedAt: Date.now(),
      }));
      return;
    }

    if (tool === 'portal') {
      setDraft((prev) => ({
        ...prev,
        portal: { x: clampedX, y: clampedY },
        updatedAt: Date.now(),
      }));
      return;
    }

    if (draft.items.length >= MAX_CUSTOM_ITEMS) {
      setStatusMessage(`Limit of ${MAX_CUSTOM_ITEMS} pieces reached.`);
      return;
    }

    const spec = TOOL_OPTIONS.find((t) => t.id === tool);
    if (!spec) return;
    const isCentered =
      tool === 'coin' || tool === 'lumen' || tool === 'saw_orb' || tool === 'enemy';
    const newItem: CustomBlockItem = {
      id: `item_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      kind: tool,
      x: isCentered ? clampedX : Math.max(20, clampedX - Math.round(spec.defaultW * 0.5)),
      y: tool === 'fold_crease' ? 60 : isCentered ? clampedY : clampedY - Math.round(spec.defaultH * 0.5),
      w: spec.defaultW,
      h: spec.defaultH,
      ...(tool === 'moving' ? { moveX: 110, moveY: 0 } : {}),
      ...(tool === 'saw_orb' ? { moveX: 0, moveY: 75 } : {}),
    };

    setDraft((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
      updatedAt: Date.now(),
    }));
  };

  const handleSaveLocal = () => {
    const next = saveCustomDraft(draft);
    setSavedDrafts(next);
    setStatusMessage('Saved blueprint to local studio.');
  };

  const handleCopyShareCode = async () => {
    try {
      await navigator.clipboard.writeText(shareCode);
      setStatusMessage('Share code copied to clipboard.');
    } catch {
      setStatusMessage('Share code ready below to copy.');
    }
  };

  const handleImportCode = () => {
    const decoded = decodeLevelShareCode(shareCodeInput);
    if (!decoded) {
      setStatusMessage('Invalid DA1: blueprint share code.');
      return;
    }
    setDraft(decoded);
    setShareCodeInput('');
    setStatusMessage(`Loaded "${decoded.title}" into editor.`);
  };

  const handlePublish = async () => {
    setPublishing(true);
    setStatusMessage(null);
    const res = await publishWorkshopLevel(draft);
    setPublishing(false);
    if (res.ok && res.level) {
      setStatusMessage(`Published "${res.level.draft.title}" to Workshop!`);
      const next = saveCustomDraft(draft);
      setSavedDrafts(next);
    } else {
      setStatusMessage(res.error || 'Could not publish blueprint.');
    }
  };

  const handleLikeWorkshop = async (levelId: string) => {
    if (likedIds[levelId]) return;
    const res = await likeWorkshopLevel(levelId);
    if (res.ok) {
      setLikedIds((prev) => ({ ...prev, [levelId]: true }));
      setWorkshopLevels((prev) =>
        prev.map((lvl) =>
          lvl.id === levelId
            ? { ...lvl, likes: res.likes ?? lvl.likes + 1 }
            : lvl,
        ),
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/80 p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-2xl bg-[#0D1321] border border-white/15 p-4 sm:p-6 shadow-2xl my-auto">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-sky-300/85">
              Creator Blueprint Engine
            </p>
            <h2 className="font-display text-2xl font-semibold text-white mt-0.5">
              Draftsman’s Studio & Workshop
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-white/5 border border-white/10">
              <button
                type="button"
                onClick={() => setTab('editor')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === 'editor'
                    ? 'bg-sky-400 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Blueprint Studio
              </button>
              <button
                type="button"
                onClick={() => setTab('workshop')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === 'workshop'
                    ? 'bg-sky-400 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Community Workshop
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="mt-3 px-3 py-2 rounded-lg bg-sky-500/15 border border-sky-400/35 text-xs text-sky-100 flex items-center justify-between gap-2">
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-sky-300 hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {tab === 'editor' ? (
          <div className="mt-4 space-y-3">
            {/* Metadata & Abilities */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Stage Title
                </label>
                <input
                  type="text"
                  maxLength={48}
                  value={draft.title}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, title: e.target.value }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs text-white focus:outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Author
                </label>
                <input
                  type="text"
                  maxLength={32}
                  value={draft.author}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, author: e.target.value }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs text-white focus:outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Theme · Width ({draft.worldWidth}px)
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={draft.themeId}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        themeId: e.target.value as CustomThemeId,
                      }))
                    }
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#121A2C] border border-white/15 text-xs text-white focus:outline-none focus:border-sky-400"
                  >
                    {Object.values(CUSTOM_THEME_PRESETS).map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="range"
                    min={MIN_WORLD_WIDTH}
                    max={MAX_WORLD_WIDTH}
                    step={100}
                    value={draft.worldWidth}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        worldWidth: Number(e.target.value),
                        portal: {
                          ...p.portal,
                          x: Math.min(p.portal.x, Number(e.target.value) - 100),
                        },
                      }))
                    }
                    className="w-24 accent-sky-400"
                    aria-label="World Width"
                  />
                </div>
              </div>
            </div>

            {/* Ability toggles */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 mr-1">
                Abilities:
              </span>
              {(
                [
                  ['doubleJump', 'Double Jump'],
                  ['phaseShift', 'Phase Shift'],
                  ['canvasFold', 'Canvas Fold'],
                  ['gravityFlip', 'Gravity Flip'],
                  ['echoClone', 'Echo Clone'],
                ] as const
              ).map(([key, label]) => {
                const enabled = draft.abilities[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        abilities: { ...p.abilities, [key]: !p.abilities[key] },
                      }))
                    }
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      enabled
                        ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {enabled ? '✓ ' : ''}
                    {label}
                  </button>
                );
              })}
              <span className="ml-auto font-mono tabular-nums text-[11px] text-slate-400">
                {draft.items.length}/{MAX_CUSTOM_ITEMS} pieces
              </span>
            </div>

            {/* Tool palette */}
            <div className="flex flex-wrap gap-1.5">
              {TOOL_OPTIONS.map((opt) => {
                const active = tool === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTool(opt.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-amber-400/20 border-amber-300 text-amber-100'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: opt.swatch }}
                    />
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Interactive 2D Blueprint Canvas */}
            <div className="rounded-xl border border-white/15 bg-[#060912] overflow-x-auto p-2">
              <canvas
                ref={canvasRef}
                onClick={(e) => handleCanvasPointer(e, false)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  handleCanvasPointer(e, true);
                }}
                className="block rounded-lg cursor-crosshair"
              />
              <p className="text-[11px] text-slate-400 mt-1.5">
                Left-click canvas to place selected piece (snaps to 20px grid) · Right-click any piece to erase.
              </p>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onPlayDraft(draft, 'custom_test')}
                className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                Test Play Blueprint
              </button>
              <button
                type="button"
                onClick={handleSaveLocal}
                className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                Save Local
              </button>
              <button
                type="button"
                disabled={publishing}
                onClick={handlePublish}
                className="px-3.5 py-2 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/45 text-xs text-sky-100 font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {publishing ? 'Publishing…' : 'Publish to Workshop'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setDraft({ ...createBlankDraft(), author: authorName })
                }
                className="px-3 py-2 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
              >
                New Blank
              </button>
              <button
                type="button"
                onClick={handleCopyShareCode}
                className="px-3 py-2 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Copy DA1: Code
              </button>
            </div>

            {/* Share Code Import & Local Drafts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-white/10">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
                  Import / Export Share Code
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Paste DA1:... share code"
                    value={shareCodeInput}
                    onChange={(e) => setShareCodeInput(e.target.value)}
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs text-white font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleImportCode}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Import
                  </button>
                </div>
                <div className="mt-1.5 px-2 py-1 rounded bg-black/30 border border-white/10 font-mono text-[10px] text-slate-400 truncate">
                  {shareCode}
                </div>
              </div>

              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
                  Saved Local Drafts ({savedDrafts.length})
                </div>
                {savedDrafts.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No saved drafts yet. Click Save Local to keep one.
                  </p>
                ) : (
                  <div className="max-h-24 overflow-y-auto space-y-1 pr-1">
                    {savedDrafts.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => setDraft(d)}
                          className="text-left text-white hover:text-sky-300 truncate flex-1 cursor-pointer"
                        >
                          {d.title} ({d.items.length} pcs)
                        </button>
                        <button
                          type="button"
                          onClick={() => onPlayDraft(d, 'custom_test')}
                          className="text-amber-300 hover:text-amber-200 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Play
                        </button>
                        <button
                          type="button"
                          onClick={() => setSavedDrafts(deleteCustomDraft(d.id))}
                          className="text-rose-400 hover:text-rose-300 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-300">
                Browse featured Starter blueprints and community-published Folds.
              </p>
              <button
                type="button"
                onClick={loadWorkshop}
                className="px-3 py-1 rounded-lg border border-white/15 text-xs text-slate-200 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {workshopLoading ? 'Refreshing…' : 'Refresh'}
              </button>
            </div>

            {workshopLoading && workshopLevels.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-white/10 rounded-xl">
                Loading community blueprints…
              </div>
            ) : workshopLevels.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-white/10 rounded-xl">
                No Workshop blueprints published yet. Create one in Blueprint Studio!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
                {workshopLevels.map((lvl) => {
                  const preset =
                    CUSTOM_THEME_PRESETS[lvl.draft.themeId] ??
                    CUSTOM_THEME_PRESETS.twilight;
                  return (
                    <div
                      key={lvl.id}
                      className="rounded-xl bg-white/[0.04] border border-white/12 p-3.5 flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-white truncate">
                            {lvl.draft.title}
                          </span>
                          <span
                            className="px-2 py-0.5 rounded-md border border-white/15 text-[10px] font-medium text-slate-200 shrink-0"
                            style={{ backgroundColor: `${preset.swatch}55` }}
                          >
                            {preset.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          By {lvl.draft.author} · {lvl.draft.worldWidth}px ·{' '}
                          <span className="font-mono tabular-nums">
                            {lvl.draft.items.length} pcs
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                        <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-300">
                          <span>♥ {lvl.likes}</span>
                          <span>▶ {lvl.plays}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleLikeWorkshop(lvl.id)}
                            disabled={Boolean(likedIds[lvl.id])}
                            className="px-2.5 py-1 rounded-md border border-white/15 text-xs text-slate-200 hover:bg-white/10 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {likedIds[lvl.id] ? 'Liked' : 'Like'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDraft({ ...lvl.draft, id: `remix_${Date.now().toString(36)}` });
                              setTab('editor');
                            }}
                            className="px-2.5 py-1 rounded-md border border-white/15 text-xs text-slate-200 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Remix
                          </button>
                          <button
                            type="button"
                            onClick={() => onPlayDraft(lvl.draft, 'workshop')}
                            className="px-3 py-1 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Play
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
