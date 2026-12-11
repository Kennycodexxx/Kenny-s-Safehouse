import React, { useEffect, useState } from 'react';
import {
  copyPhotoToClipboard,
  downloadPhotoDataUrl,
  type CapturedPhoto,
  type PhotoFilterId,
  type PhotoSettings,
} from '../game/photoMode';
import { useTranslation } from '../game/i18n';

interface PhotoModeOverlayProps {
  stageLabel: string;
  is3D: boolean;
  settings: PhotoSettings;
  capturedPhotos: CapturedPhoto[];
  shutterFlashActive: boolean;
  onChangeSettings: (next: PhotoSettings) => void;
  onResetCamera?: () => void;
  onCapture: () => void;
  onDeletePhoto: (id: string) => void;
  onExit: () => void;
}

export const PhotoModeOverlay: React.FC<PhotoModeOverlayProps> = ({
  stageLabel,
  is3D,
  settings,
  capturedPhotos,
  shutterFlashActive,
  onChangeSettings,
  onResetCamera,
  onCapture,
  onDeletePhoto,
  onExit,
}) => {
  const { t } = useTranslation();
  const [selectedPreview, setSelectedPreview] = useState<CapturedPhoto | null>(
    null,
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [dockExpanded, setDockExpanded] = useState(true);

  const canCopyImage =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.clipboard?.write) &&
    typeof ClipboardItem !== 'undefined';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        if (selectedPreview) return;
        e.preventDefault();
        e.stopPropagation();
        onCapture();
        return;
      }
      if (e.code === 'KeyH') {
        e.preventDefault();
        onChangeSettings({ ...settings, hideUi: !settings.hideUi });
        return;
      }
      if (e.code === 'Digit1') {
        onChangeSettings({ ...settings, filter: 'none' });
      } else if (e.code === 'Digit2') {
        onChangeSettings({ ...settings, filter: 'vintage_ink' });
      } else if (e.code === 'Digit3') {
        onChangeSettings({ ...settings, filter: 'chromatic' });
      } else if (e.code === 'Digit4') {
        onChangeSettings({ ...settings, filter: 'ink_chromatic' });
      } else if (e.code === 'Escape' && selectedPreview) {
        e.stopPropagation();
        setSelectedPreview(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onCapture, onChangeSettings, selectedPreview, settings]);

  const filterOptions: Array<{ id: PhotoFilterId; label: string }> = [
    { id: 'none', label: t.photoMode.filterOriginal },
    { id: 'vintage_ink', label: t.photoMode.filterVintageInk },
    { id: 'chromatic', label: t.photoMode.filterChromatic },
    { id: 'ink_chromatic', label: t.photoMode.filterInkPrism },
  ];

  const activeFilterLabel =
    filterOptions.find((f) => f.id === settings.filter)?.label ??
    t.photoMode.filterOriginal;

  const isVintage =
    settings.filter === 'vintage_ink' || settings.filter === 'ink_chromatic';
  const effectiveVignette = isVintage
    ? Math.max(settings.vignette, 0.25 * settings.intensity)
    : settings.vignette;

  const handleCopy = async (photo: CapturedPhoto) => {
    const ok = await copyPhotoToClipboard(photo.dataUrl);
    if (ok) {
      setCopiedId(photo.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === photo.id ? null : prev));
      }, 1800);
    }
  };

  return (
    <>
      {/* Optical Vignette + Vintage Ink Atmospheric Preview Layer */}
      {effectiveVignette > 0.01 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20"
          style={{
            background: isVintage
              ? `radial-gradient(circle at center, rgba(24,16,10,0) ${Math.round(
                  48 - effectiveVignette * 14,
                )}%, rgba(24,16,10,${(effectiveVignette * 0.28).toFixed(
                  3,
                )}) 72%, rgba(24,16,10,${(effectiveVignette * 0.82).toFixed(
                  3,
                )}) 100%)`
              : `radial-gradient(circle at center, rgba(4,7,15,0) ${Math.round(
                  48 - effectiveVignette * 14,
                )}%, rgba(4,7,15,${(effectiveVignette * 0.28).toFixed(
                  3,
                )}) 72%, rgba(4,7,15,${(effectiveVignette * 0.82).toFixed(
                  3,
                )}) 100%)`,
          }}
        />
      )}

      {/* Archival Corner Stamp Preview */}
      {settings.showCaption && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed z-20 right-4 sm:right-6 transition-all ${
            settings.hideUi
              ? 'bottom-4 sm:bottom-6'
              : 'bottom-[9.5rem] sm:bottom-[8.5rem]'
          } font-display text-xs sm:text-sm font-semibold tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] ${
            isVintage ? 'text-amber-100/85' : 'text-slate-100/85'
          }`}
        >
          Dot Ascension · {stageLabel}
        </div>
      )}

      {/* Camera Shutter Flash Veil */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 bg-white transition-opacity duration-200 motion-reduce:hidden ${
          shutterFlashActive ? 'opacity-70' : 'opacity-0'
        }`}
      />

      {/* Minimal Floating Show UI Trigger when HUD is hidden */}
      {settings.hideUi && (
        <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] right-3 sm:right-5 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={onCapture}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold shadow-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4 shrink-0"
              aria-hidden="true"
            >
              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
              <circle cx="12" cy="13" r="3" />
            </svg>
            <span>{t.photoMode.captureBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSettings({ ...settings, hideUi: false })}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0D1321]/90 hover:bg-[#162036] text-slate-100 border border-white/15 text-xs font-medium shadow-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.photoMode.showUi} (H)
          </button>
        </div>
      )}

      {/* Photo Mode Controls HUD */}
      {!settings.hideUi && (
        <>
          {/* Compact Top Bar */}
          <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] inset-x-3 sm:inset-x-5 z-30 flex items-center justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#0D1321]/92 border border-white/15 shadow-xl max-w-[calc(100vw-11rem)]">
              <span className="text-[11px] uppercase tracking-[0.18em] text-amber-300 font-semibold whitespace-nowrap shrink-0">
                {t.photoMode.title}
              </span>
              <span aria-hidden="true" className="text-slate-500 hidden sm:inline">
                ·
              </span>
              <span className="text-xs text-slate-200 truncate hidden sm:inline">
                {stageLabel}
              </span>
              <span aria-hidden="true" className="text-slate-500 hidden md:inline">
                ·
              </span>
              <span className="text-[11px] text-slate-400 hidden md:inline whitespace-nowrap">
                {is3D ? t.photoMode.hint3D : t.photoMode.hint2D}
              </span>
            </div>

            <div className="pointer-events-auto flex items-center gap-2 shrink-0">
              {is3D && onResetCamera && (
                <button
                  type="button"
                  onClick={onResetCamera}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-[#0D1321]/92 hover:bg-[#162036] border border-white/15 text-xs font-medium text-slate-200 shadow-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer hidden sm:inline-flex items-center"
                >
                  {t.photoMode.resetView}
                </button>
              )}
              <button
                type="button"
                onClick={() => onChangeSettings({ ...settings, hideUi: true })}
                className="min-h-[40px] px-3 py-2 rounded-xl bg-[#0D1321]/92 hover:bg-[#162036] border border-white/15 text-xs font-medium text-slate-200 shadow-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.photoMode.hideUi}
              </button>
              <button
                type="button"
                onClick={onExit}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0D1321]/92 hover:bg-[#162036] border border-amber-400/35 text-xs font-semibold text-amber-200 shadow-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.photoMode.backToPause}
              </button>
            </div>
          </div>

          {/* Captured Gallery Strip (Top Right under Top Bar when photos exist) */}
          {capturedPhotos.length > 0 && (
            <div className="fixed top-[calc(max(0.75rem,env(safe-area-inset-top))+3.25rem)] right-3 sm:right-5 z-30 flex flex-col items-end gap-2 max-w-[min(280px,90vw)]">
              <div className="flex items-center gap-2 p-2 rounded-xl bg-[#0D1321]/92 border border-white/15 shadow-2xl">
                {capturedPhotos.slice(0, 3).map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setSelectedPreview(photo)}
                    title={photo.stageLabel}
                    className="relative w-14 h-10 rounded-lg overflow-hidden border border-white/20 hover:border-amber-300 transition-colors shrink-0 cursor-pointer"
                  >
                    <img
                      src={photo.dataUrl}
                      alt={photo.stageLabel}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    downloadPhotoDataUrl(
                      capturedPhotos[0].dataUrl,
                      capturedPhotos[0].stageLabel,
                      capturedPhotos[0].filter,
                    )
                  }
                  className="min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.photoMode.saveLatest}
                </button>
              </div>
            </div>
          )}

          {/* Collapsible Bottom Control Dock (Solid/Dark Surface, Zero backdrop-blur over WebGL) */}
          <div className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-30 w-[min(780px,calc(100vw-1rem))] flex flex-col items-center">
            <button
              type="button"
              onClick={() => setDockExpanded((v) => !v)}
              className="px-3.5 py-1 rounded-t-lg bg-[#0D1321]/92 border border-b-0 border-white/15 text-[11px] font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {dockExpanded ? t.photoMode.collapseControls : `${t.photoMode.expandControls} · ${activeFilterLabel}`}
            </button>

            {dockExpanded && (
              <div className="w-full rounded-2xl bg-[#0D1321]/92 border border-white/15 px-3.5 py-3 sm:px-4 sm:py-3.5 shadow-2xl flex flex-col gap-3">
                {/* Row 1: Filter Selector + Capture Primary CTA */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="radiogroup"
                    aria-label={t.photoMode.filtersLabel}
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {filterOptions.map((opt) => {
                      const active = settings.filter === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() =>
                            onChangeSettings({ ...settings, filter: opt.id })
                          }
                          className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-slate-950 border-amber-300 font-semibold'
                              : 'bg-white/[0.04] text-slate-200 border-white/15 hover:bg-white/10'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={onCapture}
                    className="min-h-[44px] px-4 sm:px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ml-auto"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4 shrink-0"
                      aria-hidden="true"
                    >
                      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                      <circle cx="12" cy="13" r="3" />
                    </svg>
                    <span>{t.photoMode.captureBtn}</span>
                  </button>
                </div>

                {/* Row 2: Intensity, Vignette, Zoom & Stamp Toggle */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center pt-1 border-t border-white/10">
                  <label className="flex flex-col gap-1 text-[11px] text-slate-300">
                    <span className="flex items-center justify-between font-medium">
                      <span>{t.photoMode.intensityLabel}</span>
                      <span className="font-mono tabular-nums text-amber-300">
                        {Math.round(settings.intensity * 100)}%
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(settings.intensity * 100)}
                      disabled={settings.filter === 'none'}
                      onChange={(e) =>
                        onChangeSettings({
                          ...settings,
                          intensity: Number(e.target.value) / 100,
                        })
                      }
                      className="w-full accent-amber-400 disabled:opacity-40 cursor-pointer"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px] text-slate-300">
                    <span className="flex items-center justify-between font-medium">
                      <span>{t.photoMode.vignetteLabel}</span>
                      <span className="font-mono tabular-nums text-amber-300">
                        {Math.round(settings.vignette * 100)}%
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(settings.vignette * 100)}
                      onChange={(e) =>
                        onChangeSettings({
                          ...settings,
                          vignette: Number(e.target.value) / 100,
                        })
                      }
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px] text-slate-300">
                    <span className="flex items-center justify-between font-medium">
                      <span>{t.photoMode.zoomLabel}</span>
                      <span className="font-mono tabular-nums text-amber-300">
                        {settings.zoom.toFixed(2)}×
                      </span>
                    </span>
                    <input
                      type="range"
                      min={100}
                      max={200}
                      step={5}
                      value={Math.round(settings.zoom * 100)}
                      onChange={(e) =>
                        onChangeSettings({
                          ...settings,
                          zoom: Number(e.target.value) / 100,
                        })
                      }
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                  </label>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      aria-pressed={settings.showCaption}
                      onClick={() =>
                        onChangeSettings({
                          ...settings,
                          showCaption: !settings.showCaption,
                        })
                      }
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        settings.showCaption
                          ? 'bg-sky-500/20 text-sky-200 border-sky-400/45'
                          : 'bg-white/[0.04] text-slate-300 border-white/15 hover:bg-white/10'
                      }`}
                    >
                      {t.photoMode.stampLabel}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Lightbox Modal for Inspecting / Exporting Captured Moments */}
      {selectedPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.photoMode.previewTitle}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
        >
          <div className="w-full max-w-3xl rounded-2xl bg-[#0D1321] border border-white/15 p-4 sm:p-5 shadow-2xl flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.18em] text-amber-300 font-semibold">
                  {t.photoMode.previewTitle}
                </p>
                <h3 className="font-display text-lg font-semibold text-white truncate">
                  {selectedPreview.stageLabel} ·{' '}
                  <span className="font-mono text-xs text-slate-400">
                    {selectedPreview.width}×{selectedPreview.height}
                  </span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPreview(null)}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-white/15 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.common.close}
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-white/10 bg-black flex items-center justify-center max-h-[60vh]">
              <img
                src={selectedPreview.dataUrl}
                alt={selectedPreview.stageLabel}
                className="max-h-[60vh] w-auto object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  onDeletePhoto(selectedPreview.id);
                  setSelectedPreview(null);
                }}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-rose-400/35 text-rose-200 hover:bg-rose-500/15 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.photoMode.deleteShot}
              </button>
              <div className="flex items-center gap-2">
                {canCopyImage && (
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedPreview)}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-sky-400/40 text-sky-200 hover:bg-sky-500/15 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === selectedPreview.id
                      ? t.photoMode.copied
                      : t.photoMode.copyImage}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    downloadPhotoDataUrl(
                      selectedPreview.dataUrl,
                      selectedPreview.stageLabel,
                      selectedPreview.filter,
                    )
                  }
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.photoMode.downloadPng}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
