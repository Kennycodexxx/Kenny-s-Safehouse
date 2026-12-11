import React from 'react';
import type { PhotoFilterId } from '../game/photoMode';

interface PhotoFilterDefsProps {
  intensity: number;
}

export function getPhotoViewportFilterCss(
  filter: PhotoFilterId,
  intensity: number,
): string | undefined {
  if (filter === 'none' || intensity <= 0.01) return undefined;
  if (filter === 'vintage_ink') return 'url(#dot-photo-vintage-ink)';
  if (filter === 'chromatic') return 'url(#dot-photo-chromatic)';
  return 'url(#dot-photo-ink-chromatic)';
}

/**
 * Dynamic SVG filter definitions enabling real-time 60fps Vintage Ink
 * and Chromatic Aberration previews over both Canvas2D and WebGL 3D viewports.
 */
export const PhotoFilterDefs: React.FC<PhotoFilterDefsProps> = ({
  intensity,
}) => {
  const amt = Math.max(0, Math.min(1, intensity));

  // Interpolate Identity -> Warm Sepia Parchment Ink Matrix
  const r1 = 1 + (0.43 - 1) * amt;
  const r2 = 0.69 * amt;
  const r3 = 0.19 * amt;
  const g1 = 0.34 * amt;
  const g2 = 1 + (0.61 - 1) * amt;
  const g3 = 0.16 * amt;
  const b1 = 0.24 * amt;
  const b2 = 0.44 * amt;
  const b3 = 1 + (0.13 - 1) * amt;
  const inkMatrix = [
    r1, r2, r3, 0, 0,
    g1, g2, g3, 0, 0,
    b1, b2, b3, 0, 0,
    0, 0, 0, 1, 0,
  ]
    .map((n) => n.toFixed(3))
    .join(' ');

  const contrastSlope = (1 + amt * 0.24).toFixed(3);
  const contrastIntercept = (-amt * 0.08).toFixed(3);

  // Chromatic aberration RGB prism dispersion offsets (CSS pixels)
  const shiftX = (1.5 + amt * 6.5).toFixed(2);
  const shiftY = (0.4 + amt * 1.8).toFixed(2);
  const comboShiftX = (1.0 + amt * 4.8).toFixed(2);
  const comboShiftY = (0.3 + amt * 1.3).toFixed(2);

  return (
    <svg
      className="pointer-events-none fixed w-0 h-0 overflow-hidden"
      aria-hidden="true"
    >
      <defs>
        {/* 1. Vintage Ink Filter: Warm Parchment Sepia + Charcoal Contrast + Paper Grain */}
        <filter
          id="dot-photo-vintage-ink"
          x="-2%"
          y="-2%"
          width="104%"
          height="104%"
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix in="SourceGraphic" type="matrix" values={inkMatrix} result="sepia" />
          <feComponentTransfer in="sepia" result="inked">
            <feFuncR type="linear" slope={contrastSlope} intercept={contrastIntercept} />
            <feFuncG type="linear" slope={contrastSlope} intercept={contrastIntercept} />
            <feFuncB type="linear" slope={contrastSlope} intercept={contrastIntercept} />
          </feComponentTransfer>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.72"
            numOctaves={2}
            seed={7}
            result="grainRaw"
          />
          <feColorMatrix
            in="grainRaw"
            type="matrix"
            values={`0 0 0 0 0.94  0 0 0 0 0.89  0 0 0 0 0.78  0 0 0 ${(0.065 * amt).toFixed(3)} 0`}
            result="paperGrain"
          />
          <feBlend in="inked" in2="paperGrain" mode="overlay" />
        </filter>

        {/* 2. Chromatic Aberration Filter: RGB Channel Optical Prism Split */}
        <filter
          id="dot-photo-chromatic"
          x="-4%"
          y="-4%"
          width="108%"
          height="108%"
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="redOnly"
          />
          <feOffset in="redOnly" dx={shiftX} dy={shiftY} result="redShift" />

          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="greenOnly"
          />

          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="blueOnly"
          />
          <feOffset
            in="blueOnly"
            dx={`-${shiftX}`}
            dy={`-${shiftY}`}
            result="blueShift"
          />

          <feBlend in="redShift" in2="greenOnly" mode="screen" result="rgBlend" />
          <feBlend in="rgBlend" in2="blueShift" mode="screen" />
        </filter>

        {/* 3. Vintage Ink + Chromatic Aberration Combined */}
        <filter
          id="dot-photo-ink-chromatic"
          x="-4%"
          y="-4%"
          width="108%"
          height="108%"
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix in="SourceGraphic" type="matrix" values={inkMatrix} result="sepia" />
          <feComponentTransfer in="sepia" result="inked">
            <feFuncR type="linear" slope={contrastSlope} intercept={contrastIntercept} />
            <feFuncG type="linear" slope={contrastSlope} intercept={contrastIntercept} />
            <feFuncB type="linear" slope={contrastSlope} intercept={contrastIntercept} />
          </feComponentTransfer>

          <feColorMatrix
            in="inked"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="redOnly"
          />
          <feOffset in="redOnly" dx={comboShiftX} dy={comboShiftY} result="redShift" />

          <feColorMatrix
            in="inked"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="greenOnly"
          />

          <feColorMatrix
            in="inked"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="blueOnly"
          />
          <feOffset
            in="blueOnly"
            dx={`-${comboShiftX}`}
            dy={`-${comboShiftY}`}
            result="blueShift"
          />

          <feBlend in="redShift" in2="greenOnly" mode="screen" result="rgBlend" />
          <feBlend in="rgBlend" in2="blueShift" mode="screen" />
        </filter>
      </defs>
    </svg>
  );
};
