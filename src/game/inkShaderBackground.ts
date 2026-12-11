import type { ChapterTheme } from './types';

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) / 255;
    const g = parseInt(clean[1] + clean[1], 16) / 255;
    const b = parseInt(clean[2] + clean[2], 16) / 255;
    return [r, g, b];
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b];
    }
  }
  return [0.08, 0.12, 0.2];
}

function rotateHueRgb(
  rgb: [number, number, number],
  angleRad: number,
): [number, number, number] {
  const k = 0.57735026919;
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);
  const [r, g, b] = rgb;
  const dot = k * (r + g + b);
  // k x col = k * (b - g, r - b, g - r)
  const nr = r * cosA + k * (b - g) * sinA + k * dot * (1 - cosA);
  const ng = g * cosA + k * (r - b) * sinA + k * dot * (1 - cosA);
  const nb = b * cosA + k * (g - r) * sinA + k * dot * (1 - cosA);
  return [clamp01(nr), clamp01(ng), clamp01(nb)];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  const f = clamp01(t);
  return [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
  ];
}

function rgbToCss(rgb: [number, number, number]): string {
  const r = Math.round(clamp01(rgb[0]) * 255);
  const g = Math.round(clamp01(rgb[1]) * 255);
  const b = Math.round(clamp01(rgb[2]) * 255);
  return `rgb(${r}, ${g}, ${b})`;
}

export function computeActHueShiftAngle(
  act: 1 | 2 | 3 | 4 | 5 | 6 | 7,
  actProgress: number,
  isLightBg: boolean,
): number {
  const p = clamp01(actProgress);
  if (act === 1) {
    const raw = -0.16 + p * 0.72;
    return isLightBg ? raw * 0.36 : raw;
  }
  if (act === 2) {
    return -0.12 + p * 0.88;
  }
  if (act === 3) {
    return -0.14 + p * 1.05;
  }
  if (act === 4) {
    return -0.1 + p * 1.18;
  }
  if (act === 5) {
    const raw = -0.08 + p * 0.68;
    return isLightBg ? raw * 0.42 : raw;
  }
  if (act === 7) {
    const raw = -0.1 + p * 0.92;
    return isLightBg ? raw * 0.4 : raw;
  }
  return -0.12 + p * 1.35;
}

export function computeActShiftedGradient(
  theme: ChapterTheme,
  act: 1 | 2 | 3 | 4 | 5 | 6 | 7,
  actProgress: number,
): { topColor: string; bottomColor: string; horizonTint: string } {
  const p = clamp01(actProgress);
  const angle = computeActHueShiftAngle(act, p, theme.isLightBg);
  const dimGlowRgb: [number, number, number] =
    act === 1
      ? [0.96, 0.72, 0.24]
      : act === 2
        ? [0.88, 0.52, 0.96]
        : act === 3
          ? [0.98, 0.76, 0.32]
          : act === 4
            ? [0.45, 0.95, 0.98]
            : act === 5
              ? [0.96, 0.25, 0.37]
              : act === 7
                ? [0.14, 0.78, 0.95]
                : [0.68, 0.48, 0.98];

  const topBase = rotateHueRgb(hexToRgb(theme.bgTop), angle * 0.85);
  const bottomBase = rotateHueRgb(hexToRgb(theme.bgBottom), angle);
  const horizonMix = p * (theme.isLightBg ? 0.14 : 0.24);

  const topColor = rgbToCss(mixRgb(topBase, dimGlowRgb, horizonMix * 0.28));
  const bottomColor = rgbToCss(mixRgb(bottomBase, dimGlowRgb, horizonMix));
  const horizonTint = `rgba(${Math.round(dimGlowRgb[0] * 255)}, ${Math.round(
    dimGlowRgb[1] * 255,
  )}, ${Math.round(dimGlowRgb[2] * 255)}, ${(p * (theme.isLightBg ? 0.12 : 0.2)).toFixed(3)})`;

  return { topColor, bottomColor, horizonTint };
}

const VERTEX_SHADER_SRC = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `
precision highp float;

varying vec2 vUv;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uScroll;
uniform float uPhaseMix;
uniform float uSpeedBoost;
uniform float uIsLight;
uniform float uDepthHint;
uniform float uChapterIdx;
uniform float uActProgress;
uniform float uActNumber;

uniform vec3 uBgTop;
uniform vec3 uBgBottom;
uniform vec3 uInkPrimary;
uniform vec3 uInkSecondary;
uniform vec3 uAccent;
uniform vec3 uStroke;

vec3 rotateHue(vec3 col, float angle) {
  const vec3 k = vec3(0.57735026919);
  float cosA = cos(angle);
  float sinA = sin(angle);
  return clamp(
    col * cosA + cross(k, col) * sinA + k * dot(k, col) * (1.0 - cosA),
    0.0,
    1.0
  );
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.52;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return value;
}

void main() {
  float aspect = uResolution.x / max(1.0, uResolution.y);
  // Flip Y so uv.y = 0 at top, 1 at bottom to match canvas vertical gradient
  vec2 screenUv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5) * 2.15;

  // Gentle camera parallax + chapter-tuned fluid drift
  p += vec2(uScroll.x, -uScroll.y);

  float flowSpeed = 0.065 + uSpeedBoost * 0.035;
  float t = uTime * flowSpeed;

  // Domain-warped fluid currents simulating ink diffusing slowly in water
  vec2 q = vec2(
    fbm(p + vec2(0.0, 0.0) + vec2(t * 0.55, -t * 0.32)),
    fbm(p + vec2(5.2, 1.3) + vec2(-t * 0.42, t * 0.48))
  );

  vec2 warpOffset = vec2(1.7 + uChapterIdx * 0.41, 9.2 - uChapterIdx * 0.27);
  vec2 r = vec2(
    fbm(p + 2.35 * q + warpOffset + vec2(t * 0.38, t * 0.24)),
    fbm(p + 2.35 * q + vec2(8.3, 2.8) + vec2(-t * 0.29, t * 0.41))
  );

  float inkDensity = fbm(p + 2.65 * r + vec2(t * 0.14, -t * 0.18));

  // Secondary slower bloom for multi-depth diffusion
  float broadWash = fbm(p * 0.58 - 1.45 * q + vec2(-t * 0.18, t * 0.12));

  // Tendril curl highlight where fluid shear gradients peak
  float shear = clamp(length(q - r) * 1.15, 0.0, 1.0);
  float tendril = smoothstep(0.42, 0.86, inkDensity) * smoothstep(0.22, 0.78, shear);
  float ribbon = pow(clamp(1.0 - abs(inkDensity - 0.54) * 4.4, 0.0, 1.0), 1.85);

  // Gradual hue shift and 3D/4D dimensional horizon luminescence across each Act
  float actProg = clamp(uActProgress, 0.0, 1.0);
  float rawHueAngle = uActNumber < 1.5
    ? (-0.16 + actProg * 0.72)
    : (uActNumber < 2.5
      ? (-0.12 + actProg * 0.88)
      : (uActNumber < 3.5
        ? (-0.14 + actProg * 1.05)
        : (uActNumber < 4.5
          ? (-0.10 + actProg * 1.18)
          : (uActNumber < 5.5 ? (-0.08 + actProg * 0.68) : (-0.12 + actProg * 1.35)))));
  float hueAngle = uIsLight > 0.5 ? rawHueAngle * 0.36 : rawHueAngle;

  vec3 shiftedTop = rotateHue(uBgTop, hueAngle * 0.85);
  vec3 shiftedBottom = rotateHue(uBgBottom, hueAngle);
  vec3 shiftedInkPrimary = rotateHue(uInkPrimary, hueAngle * 0.75);
  vec3 shiftedInkSecondary = rotateHue(uInkSecondary, hueAngle * 0.9);
  vec3 shiftedAccent = rotateHue(uAccent, hueAngle * 0.65);
  vec3 shiftedStroke = rotateHue(uStroke, hueAngle * 0.95);

  vec3 dimHorizonGlow = uActNumber < 1.5
    ? vec3(0.96, 0.72, 0.24)
    : (uActNumber < 2.5
      ? vec3(0.88, 0.52, 0.96)
      : (uActNumber < 3.5
        ? vec3(0.98, 0.76, 0.32)
        : (uActNumber < 4.5
          ? vec3(0.45, 0.95, 0.98)
          : (uActNumber < 5.5 ? vec3(0.96, 0.25, 0.37) : vec3(0.68, 0.48, 0.98)))));

  // Base vertical atmospheric water gradient blended gently toward the next dimension
  vec3 waterBase = mix(shiftedTop, shiftedBottom, smoothstep(0.0, 1.0, screenUv.y));
  float horizonWash = smoothstep(0.28, 1.0, screenUv.y) * actProg;
  waterBase = mix(waterBase, dimHorizonGlow, horizonWash * (uIsLight > 0.5 ? 0.13 : (uActNumber > 3.5 ? 0.23 : 0.19)));

  vec3 finalColor;

  if (uIsLight > 0.5) {
    // Chapter I (Light Parchment): diluted sumi-e ink blooms & warm amber watercolor eddies
    float washMask = smoothstep(0.34, 0.84, inkDensity * 0.65 + broadWash * 0.35);
    vec3 sumiInk = mix(shiftedInkSecondary, shiftedInkPrimary, 0.42);
    vec3 warmBloom = mix(waterBase, mix(shiftedAccent, dimHorizonGlow, actProg * 0.35), 0.26);

    finalColor = mix(waterBase, sumiInk, washMask * 0.13);
    finalColor = mix(finalColor, warmBloom, tendril * (0.22 + actProg * 0.08));
    finalColor = mix(finalColor, shiftedInkPrimary, ribbon * 0.065);
  } else {
    // Dark Chapters: deep suspended ink plumes & luminous current filaments shifting hue through the Act
    float plumeMask = smoothstep(0.28, 0.85, inkDensity * 0.72 + broadWash * 0.28);
    float deepPocket = smoothstep(0.55, 0.18, broadWash);

    vec3 deepInk = mix(shiftedTop * 0.72, shiftedInkPrimary, 0.38);
    vec3 midCurrent = mix(shiftedInkSecondary, shiftedStroke, 0.42 + uPhaseMix * 0.22);
    vec3 filamentTint = mix(shiftedStroke, mix(shiftedAccent, dimHorizonGlow, actProg * 0.42), 0.55 + uPhaseMix * 0.38);

    finalColor = mix(waterBase, deepInk, deepPocket * 0.45);
    finalColor = mix(finalColor, midCurrent, plumeMask * (0.28 + min(0.18, (uDepthHint + actProg * 0.35) * 0.10)));
    finalColor += filamentTint * (ribbon * (0.11 + uPhaseMix * 0.05) + tendril * (0.12 + actProg * 0.06));
    if (uActNumber > 3.5) {
      float sovereignWave = pow(clamp(1.0 - abs(sin((p.x + p.y * 0.6) * 2.1 - t * 3.8)), 0.0, 1.0), 5.0);
      finalColor += mix(shiftedAccent, dimHorizonGlow, 0.5) * sovereignWave * 0.095;
    }

    // Subtle abyssal vignette preserving crisp foreground contrast
    float distCenter = length(vUv - 0.5);
    finalColor *= 1.0 - smoothstep(0.42, 0.92, distCenter) * 0.18;
  }

  gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), 1.0);
}
`;

export interface InkShaderBackgroundController {
  readonly active: boolean;
  resize: (cssWidth: number, cssHeight: number, dpr: number) => void;
  render: (
    timeSec: number,
    camX: number,
    camY: number,
    phaseMix: number,
    speedBoost: number,
    actProgress?: number,
    actNumber?: 1 | 2 | 3 | 4 | 5 | 6 | 7,
  ) => boolean;
  updateTheme: (nextTheme: ChapterTheme) => void;
  dispose: () => void;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createInkShaderBackground(
  canvas: HTMLCanvasElement,
  theme: ChapterTheme,
  chapterIndex: number,
): InkShaderBackgroundController {
  const gl =
    (canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    }) as WebGLRenderingContext | null) ??
    (canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    }) as WebGLRenderingContext | null);

  if (!gl) {
    return {
      active: false,
      resize: () => {},
      render: () => false,
      updateTheme: () => {},
      dispose: () => {},
    };
  }
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return {
      active: false,
      resize: () => {},
      render: () => false,
      updateTheme: () => {},
      dispose: () => {},
    };
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return {
      active: false,
      resize: () => {},
      render: () => false,
      updateTheme: () => {},
      dispose: () => {},
    };
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return {
      active: false,
      resize: () => {},
      render: () => false,
      updateTheme: () => {},
      dispose: () => {},
    };
  }

  const posLoc = gl.getAttribLocation(program, 'aPosition');
  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );

  const uResolution = gl.getUniformLocation(program, 'uResolution');
  const uTime = gl.getUniformLocation(program, 'uTime');
  const uScroll = gl.getUniformLocation(program, 'uScroll');
  const uPhaseMix = gl.getUniformLocation(program, 'uPhaseMix');
  const uSpeedBoost = gl.getUniformLocation(program, 'uSpeedBoost');
  const uIsLight = gl.getUniformLocation(program, 'uIsLight');
  const uDepthHint = gl.getUniformLocation(program, 'uDepthHint');
  const uChapterIdx = gl.getUniformLocation(program, 'uChapterIdx');
  const uActProgress = gl.getUniformLocation(program, 'uActProgress');
  const uActNumber = gl.getUniformLocation(program, 'uActNumber');

  const uBgTop = gl.getUniformLocation(program, 'uBgTop');
  const uBgBottom = gl.getUniformLocation(program, 'uBgBottom');
  const uInkPrimary = gl.getUniformLocation(program, 'uInkPrimary');
  const uInkSecondary = gl.getUniformLocation(program, 'uInkSecondary');
  const uAccent = gl.getUniformLocation(program, 'uAccent');
  const uStroke = gl.getUniformLocation(program, 'uStroke');

  const bgTopRgb = hexToRgb(theme.bgTop);
  const bgBottomRgb = hexToRgb(theme.bgBottom);
  const inkPrimaryRgb = hexToRgb(theme.inkPrimary);
  const inkSecondaryRgb = hexToRgb(theme.inkSecondary);
  const accentRgb = hexToRgb(theme.accent);
  const strokeRgb = hexToRgb(theme.platformStroke);

  gl.useProgram(program);
  gl.uniform1f(uIsLight, theme.isLightBg ? 1.0 : 0.0);
  gl.uniform1f(uDepthHint, theme.depthHint);
  gl.uniform1f(uChapterIdx, chapterIndex);
  gl.uniform1f(uActProgress, 0.0);
  gl.uniform1f(uActNumber, 1.0);
  gl.uniform3fv(uBgTop, bgTopRgb);
  gl.uniform3fv(uBgBottom, bgBottomRgb);
  gl.uniform3fv(uInkPrimary, inkPrimaryRgb);
  gl.uniform3fv(uInkSecondary, inkSecondaryRgb);
  gl.uniform3fv(uAccent, accentRgb);
  gl.uniform3fv(uStroke, strokeRgb);

  let contextLost = false;
  let disposed = false;

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
  };
  const handleContextRestored = () => {
    contextLost = false;
  };
  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);

  const resize = (cssWidth: number, cssHeight: number, dpr: number) => {
    if (disposed) return;
    // Soft fluid background renders crisply at 0.65x DPR without taxing integrated GPUs
    const shaderScale = Math.min(dpr, 1.5) * 0.65;
    const w = Math.max(1, Math.floor(cssWidth * shaderScale));
    const h = Math.max(1, Math.floor(cssHeight * shaderScale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  };

  const render = (
    timeSec: number,
    camX: number,
    camY: number,
    phaseMix: number,
    speedBoost: number,
    actProgress = 0,
    actNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 = 1,
  ): boolean => {
    if (disposed || contextLost || gl.isContextLost()) {
      return false;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.uniform2f(uResolution, canvas.width, canvas.height);
    gl.uniform1f(uTime, timeSec);
    gl.uniform2f(uScroll, camX * 0.00022, camY * 0.00018);
    gl.uniform1f(uPhaseMix, phaseMix);
    gl.uniform1f(uSpeedBoost, speedBoost);
    gl.uniform1f(uActProgress, clamp01(actProgress));
    gl.uniform1f(uActNumber, actNumber);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  };

  const updateTheme = (nextTheme: ChapterTheme) => {
    if (disposed || contextLost || gl.isContextLost()) return;
    gl.useProgram(program);
    gl.uniform1f(uIsLight, nextTheme.isLightBg ? 1.0 : 0.0);
    gl.uniform1f(uDepthHint, nextTheme.depthHint);
    gl.uniform3fv(uBgTop, hexToRgb(nextTheme.bgTop));
    gl.uniform3fv(uBgBottom, hexToRgb(nextTheme.bgBottom));
    gl.uniform3fv(uInkPrimary, hexToRgb(nextTheme.inkPrimary));
    gl.uniform3fv(uInkSecondary, hexToRgb(nextTheme.inkSecondary));
    gl.uniform3fv(uAccent, hexToRgb(nextTheme.accent));
    gl.uniform3fv(uStroke, hexToRgb(nextTheme.platformStroke));
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    canvas.removeEventListener('webglcontextrestored', handleContextRestored);
    if (quadBuf) gl.deleteBuffer(quadBuf);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  };

  return {
    active: true,
    resize,
    render,
    updateTheme,
    dispose,
  };
}
