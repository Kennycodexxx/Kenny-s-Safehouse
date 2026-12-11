export type PhotoFilterId =
  | 'none'
  | 'vintage_ink'
  | 'chromatic'
  | 'ink_chromatic';

export interface PhotoSettings {
  filter: PhotoFilterId;
  intensity: number; // 0..1
  vignette: number; // 0..1
  zoom: number; // 1..2
  hideUi: boolean;
  showCaption: boolean;
}

export interface CapturedPhoto {
  id: string;
  dataUrl: string;
  stageLabel: string;
  filter: PhotoFilterId;
  createdAt: number;
  width: number;
  height: number;
}

export const DEFAULT_PHOTO_SETTINGS: PhotoSettings = {
  filter: 'none',
  intensity: 0.78,
  vignette: 0.32,
  zoom: 1,
  hideUi: false,
  showCaption: true,
};

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function fastHash(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

/**
 * Applies pixel-accurate Vintage Ink tonal curve, warm parchment sepia grading,
 * crisp charcoal contrast, and subtle paper grain directly on ImageData.
 */
function applyVintageInkPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  amount: number,
): void {
  const amt = Math.max(0, Math.min(1, amount));
  if (amt <= 0.01) return;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Warm sepia-parchment ink matrix with rich charcoal blacks and ivory highlights
      const sr = Math.min(255, r * 0.43 + g * 0.69 + b * 0.19);
      const sg = Math.min(255, r * 0.34 + g * 0.61 + b * 0.16);
      const sb = Math.min(255, r * 0.24 + g * 0.44 + b * 0.13);

      // S-curve ink contrast boost
      const lum = (sr * 0.299 + sg * 0.587 + sb * 0.114) / 255;
      const contrastGain = 1 + amt * 0.22;
      const grain = (fastHash(x, y) - 0.5) * 18 * amt;

      const cr = (sr - 120) * contrastGain + 126 + grain;
      const cg = (sg - 118) * contrastGain + 120 + grain * 0.92;
      const cb = (sb - 110) * contrastGain + 102 + grain * 0.78;

      // Subtle warm parchment paper tint in highlights
      const highlightWarm = Math.max(0, lum - 0.55) * 24 * amt;

      data[idx] = clampByte(r + (cr + highlightWarm - r) * amt);
      data[idx + 1] = clampByte(g + (cg + highlightWarm * 0.72 - g) * amt);
      data[idx + 2] = clampByte(b + (cb - highlightWarm * 0.22 - b) * amt);
    }
  }
}

/**
 * Applies radial Chromatic Aberration (RGB prism dispersion) from the optical center.
 */
function applyChromaticAberrationPixels(
  srcData: Uint8ClampedArray,
  dstData: Uint8ClampedArray,
  width: number,
  height: number,
  amount: number,
): void {
  const amt = Math.max(0, Math.min(1, amount));
  if (amt <= 0.01) return;

  const cx = width * 0.5;
  const cy = height * 0.5;
  const maxR = Math.max(1, Math.hypot(cx, cy));
  const maxShiftPx = Math.max(2, Math.min(width, height) * 0.013 * amt);

  for (let y = 0; y < height; y++) {
    const dy = y - cy;
    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      const dist = Math.hypot(dx, dy);
      const radial = dist / maxR;
      // Stronger prism separation toward outer edges while keeping center razor-sharp
      const shift = maxShiftPx * (0.28 + radial * radial * 0.95);
      const nx = dist > 0.001 ? dx / dist : 1;
      const ny = dist > 0.001 ? dy / dist : 0;

      const rx = Math.max(0, Math.min(width - 1, Math.round(x + nx * shift)));
      const ry = Math.max(0, Math.min(height - 1, Math.round(y + ny * shift)));

      const bx = Math.max(0, Math.min(width - 1, Math.round(x - nx * shift)));
      const by = Math.max(0, Math.min(height - 1, Math.round(y - ny * shift)));

      const dstIdx = (y * width + x) * 4;
      const rIdx = (ry * width + rx) * 4;
      const bIdx = (by * width + bx) * 4;

      dstData[dstIdx] = srcData[rIdx];
      dstData[dstIdx + 1] = srcData[dstIdx + 1];
      dstData[dstIdx + 2] = srcData[bIdx + 2];
      dstData[dstIdx + 3] = 255;
    }
  }
}

export interface CaptureViewportOptions {
  viewportEl: HTMLElement;
  stageLabel: string;
  settings: PhotoSettings;
  prepareRender?: (() => void) | null;
  backdropColor?: string;
}

export function captureViewportPhoto(
  opts: CaptureViewportOptions,
): CapturedPhoto | null {
  const {
    viewportEl,
    stageLabel,
    settings,
    prepareRender,
    backdropColor = '#080C15',
  } = opts;

  // Ensure WebGL canvases have a fresh drawing buffer in this exact turn before readback
  if (prepareRender) {
    prepareRender();
  }

  const canvases = Array.from(viewportEl.querySelectorAll('canvas')).filter(
    (c) => {
      if (c.width === 0 || c.height === 0) return false;
      const style = window.getComputedStyle(c);
      if (style.display === 'none' || style.visibility === 'hidden') {
        return false;
      }
      return parseFloat(style.opacity || '1') > 0.01;
    },
  );

  if (canvases.length === 0) {
    return null;
  }

  const rect = viewportEl.getBoundingClientRect();
  const baseW = Math.max(
    1,
    Math.round(rect.width * Math.min(window.devicePixelRatio || 1, 2)),
  );
  const baseH = Math.max(
    1,
    Math.round(rect.height * Math.min(window.devicePixelRatio || 1, 2)),
  );

  // Cap export dimensions so high-DPI mobile devices stay responsive during ImageData filtering
  const maxDim = 1920;
  const scale =
    Math.max(baseW, baseH) > maxDim ? maxDim / Math.max(baseW, baseH) : 1;
  const outW = Math.max(2, Math.round(baseW * scale));
  const outH = Math.max(2, Math.round(baseH * scale));

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const ctx = outCanvas.getContext('2d');
  if (!ctx) return null;

  // Solid base fill prevents transparent compositing artifacts
  ctx.fillStyle = backdropColor;
  ctx.fillRect(0, 0, outW, outH);

  // Apply Photo Mode zoom crop cleanly around the viewport center
  const zoom = Math.max(1, Math.min(2, settings.zoom || 1));
  ctx.save();
  if (zoom > 1.001) {
    ctx.translate(outW * 0.5, outH * 0.5);
    ctx.scale(zoom, zoom);
    ctx.translate(-outW * 0.5, -outH * 0.5);
  }

  for (const srcCanvas of canvases) {
    try {
      ctx.drawImage(srcCanvas, 0, 0, outW, outH);
    } catch {
      // Skip tainted or unavailable canvases safely
    }
  }
  ctx.restore();

  // Apply post-processing pixel filters
  if (settings.filter !== 'none' && settings.intensity > 0.01) {
    const imgData = ctx.getImageData(0, 0, outW, outH);
    if (
      settings.filter === 'vintage_ink' ||
      settings.filter === 'ink_chromatic'
    ) {
      applyVintageInkPixels(imgData.data, outW, outH, settings.intensity);
    }
    if (
      settings.filter === 'chromatic' ||
      settings.filter === 'ink_chromatic'
    ) {
      const copy = new Uint8ClampedArray(imgData.data);
      const chromaStrength =
        settings.filter === 'ink_chromatic'
          ? settings.intensity * 0.78
          : settings.intensity;
      applyChromaticAberrationPixels(
        copy,
        imgData.data,
        outW,
        outH,
        chromaStrength,
      );
    }
    ctx.putImageData(imgData, 0, 0);
  }

  // Apply optical edge vignette + warm vintage ink frame if requested
  const vig =
    settings.filter === 'vintage_ink' || settings.filter === 'ink_chromatic'
      ? Math.max(settings.vignette, 0.25 * settings.intensity)
      : settings.vignette;

  if (vig > 0.01) {
    const outerR = Math.hypot(outW * 0.5, outH * 0.5);
    const innerR = outerR * (0.48 - vig * 0.14);
    const vigGrad = ctx.createRadialGradient(
      outW * 0.5,
      outH * 0.5,
      Math.max(4, innerR),
      outW * 0.5,
      outH * 0.5,
      outerR,
    );
    const vigColor =
      settings.filter === 'vintage_ink' || settings.filter === 'ink_chromatic'
        ? '24, 16, 10'
        : '4, 7, 15';
    vigGrad.addColorStop(0, `rgba(${vigColor}, 0)`);
    vigGrad.addColorStop(0.65, `rgba(${vigColor}, ${(vig * 0.28).toFixed(3)})`);
    vigGrad.addColorStop(1, `rgba(${vigColor}, ${(vig * 0.82).toFixed(3)})`);
    ctx.fillStyle = vigGrad;
    ctx.fillRect(0, 0, outW, outH);
  }

  // Optional clean archival corner stamp
  if (settings.showCaption) {
    const pad = Math.round(Math.min(outW, outH) * 0.032);
    const fontSize = Math.max(12, Math.round(Math.min(outW, outH) * 0.02));
    ctx.save();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.font = `600 ${fontSize}px "Fraunces", Georgia, serif`;
    const isVintage =
      settings.filter === 'vintage_ink' || settings.filter === 'ink_chromatic';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = isVintage
      ? 'rgba(254, 243, 199, 0.86)'
      : 'rgba(248, 250, 252, 0.84)';
    ctx.fillText(`Dot Ascension · ${stageLabel}`, outW - pad, outH - pad);
    ctx.restore();
  }

  const dataUrl = outCanvas.toDataURL('image/png');
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    dataUrl,
    stageLabel,
    filter: settings.filter,
    createdAt: Date.now(),
    width: outW,
    height: outH,
  };
}

export function downloadPhotoDataUrl(
  dataUrl: string,
  stageLabel: string,
  filter: PhotoFilterId,
): void {
  const safeSlug = stageLabel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const filename = `dot-ascension-${safeSlug || 'moment'}-${filter}.png`;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function copyPhotoToClipboard(dataUrl: string): Promise<boolean> {
  try {
    if (
      typeof navigator === 'undefined' ||
      !navigator.clipboard?.write ||
      typeof ClipboardItem === 'undefined'
    ) {
      return false;
    }
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
}
