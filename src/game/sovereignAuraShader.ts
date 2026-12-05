export interface SovereignAuraRenderParams {
  timeSec: number;
  dotRadiusCss: number;
  patchSizeCss: number;
  vx: number;
  vy: number;
  coreRgb: [number, number, number];
  midRgb: [number, number, number];
  rimRgb: [number, number, number];
  intensity?: number;
  isLightBg?: boolean;
  reducedMotion?: boolean;
}

export interface SovereignAuraController {
  readonly active: boolean;
  readonly canvas: HTMLCanvasElement;
  resize: (patchSizeCss: number, dpr: number) => void;
  render: (params: SovereignAuraRenderParams) => boolean;
  dispose: () => void;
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

uniform float uTime;
uniform float uDotRadiusRatio;
uniform vec2 uVelocity;
uniform vec3 uCoreColor;
uniform vec3 uMidColor;
uniform vec3 uRimColor;
uniform float uIntensity;
uniform float uIsLightBg;
uniform float uReducedMotion;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

void main() {
  float intensity = clamp(uIntensity, 0.0, 1.0);
  if (intensity <= 0.002) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 p = vUv * 2.0 - 1.0;
  float rNorm = length(p);
  float edgeFade = smoothstep(0.98, 0.56, rNorm);
  if (edgeFade <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float t = uReducedMotion > 0.5 ? 0.0 : uTime;
  float rBody = clamp(uDotRadiusRatio, 0.06, 0.42);
  vec2 dir = rNorm > 0.0005 ? (p / rNorm) : vec2(1.0, 0.0);

  // Subtle slipstream stretch behind Dot's movement vector
  float speed = length(uVelocity);
  vec2 velDir = speed > 1.0 ? (uVelocity / speed) : vec2(1.0, 0.0);
  float wakeAlign = max(0.0, dot(dir, -velDir));
  float wakeStretch = clamp(speed * 0.00105, 0.0, 0.42);
  float rFlow = rNorm / (1.0 + wakeAlign * wakeStretch);

  float theta = atan(p.y, p.x);

  // Multi-harmonic rotating Sovereign crown waves wrapping around Dot
  float n = valueNoise(vec2(cos(theta) * 2.2 + t * 0.45, sin(theta) * 2.2 - t * 0.35) + p * 2.4);
  float wave4 = sin(theta * 4.0 + t * 1.9 - rFlow * 8.0 + n * 1.3);
  float wave6 = cos(theta * 6.0 - t * 1.45 + rFlow * 9.5);
  float harmonic = 0.5 + 0.5 * (wave4 * 0.62 + wave6 * 0.38);

  // 1. Crisp inner corona hugging Dot's perimeter without blurring its edge
  float sheathDist = (rFlow - rBody * 1.12) / (rBody * 0.28);
  float sheath = exp(-sheathDist * sheathDist);

  // 2. Sculpted flowing mid plasma mantle with rotating petals
  float mantleRadius = rBody * (1.72 + 0.22 * wave4 + 0.10 * n);
  float mantleDist = (rFlow - mantleRadius) / (rBody * 0.44);
  float mantle = exp(-mantleDist * mantleDist) * (0.35 + 0.65 * harmonic);

  // 3. Outer delicate 4D Sovereign ring filament
  float ringRadius = rBody * (2.42 + 0.14 * sin(theta * 4.0 - t * 2.4));
  float ring = exp(-pow((rFlow - ringRadius) / (rBody * 0.15), 2.0)) * (0.45 + 0.55 * harmonic);

  // 4. Feather-light broad ambient shimmer halo
  float ambient = exp(-pow(rFlow / (rBody * 2.55), 1.65)) * 0.24;

  // Color progression from inner luminous core -> mid chromatic filament -> outer rim
  vec3 auraColor = mix(uCoreColor, uMidColor, smoothstep(rBody * 1.0, rBody * 2.0, rFlow));
  auraColor = mix(auraColor, uRimColor, smoothstep(rBody * 1.65, rBody * 2.95, rFlow) * (0.55 + 0.45 * harmonic));

  // Add subtle wake shimmer behind Dot when moving
  float wakeBoost = 1.0 + wakeAlign * clamp(speed * 0.0012, 0.0, 0.42);
  float rawAlpha = (sheath * 0.52 + mantle * 0.36 + ring * 0.38 + ambient * 0.22) * wakeBoost * edgeFade * intensity;

  // Keep Dot's interior crisp and unobstructed so its sphere shading and eyes stay sharp
  float innerClear = smoothstep(rBody * 0.86, rBody * 1.14, rNorm);
  float bgScale = mix(1.0, 0.84, uIsLightBg);
  float alpha = clamp(rawAlpha * innerClear * bgScale, 0.0, 0.72);

  // Enrich chromatic contrast on light parchment backgrounds without muddying hue
  vec3 enrichedLight = pow(clamp(auraColor, 0.0, 1.0), vec3(1.24));
  vec3 finalRgb = mix(auraColor, enrichedLight, uIsLightBg * 0.68);

  // Premultiplied alpha for crisp Canvas2D drawImage compositing
  gl_FragColor = vec4(finalRgb * alpha, alpha);
}
`;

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

export function createSovereignAuraController(
  providedCanvas?: HTMLCanvasElement,
): SovereignAuraController {
  const canvas = providedCanvas ?? document.createElement('canvas');

  const gl =
    (canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    }) as WebGLRenderingContext | null) ??
    (canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    }) as WebGLRenderingContext | null);

  if (!gl) {
    return {
      active: false,
      canvas,
      resize: () => {},
      render: () => false,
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
      canvas,
      resize: () => {},
      render: () => false,
      dispose: () => {},
    };
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return {
      active: false,
      canvas,
      resize: () => {},
      render: () => false,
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
      canvas,
      resize: () => {},
      render: () => false,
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

  const uTime = gl.getUniformLocation(program, 'uTime');
  const uDotRadiusRatio = gl.getUniformLocation(program, 'uDotRadiusRatio');
  const uVelocity = gl.getUniformLocation(program, 'uVelocity');
  const uCoreColor = gl.getUniformLocation(program, 'uCoreColor');
  const uMidColor = gl.getUniformLocation(program, 'uMidColor');
  const uRimColor = gl.getUniformLocation(program, 'uRimColor');
  const uIntensity = gl.getUniformLocation(program, 'uIntensity');
  const uIsLightBg = gl.getUniformLocation(program, 'uIsLightBg');
  const uReducedMotion = gl.getUniformLocation(program, 'uReducedMotion');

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

  const resize = (patchSizeCss: number, dpr: number) => {
    if (disposed) return;
    const scale = Math.min(Math.max(1, dpr), 2);
    const sizePx = Math.max(64, Math.floor(patchSizeCss * scale));
    if (canvas.width !== sizePx || canvas.height !== sizePx) {
      canvas.width = sizePx;
      canvas.height = sizePx;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const render: SovereignAuraController['render'] = ({
    timeSec,
    dotRadiusCss,
    patchSizeCss,
    vx,
    vy,
    coreRgb,
    midRgb,
    rimRgb,
    intensity = 1,
    isLightBg = false,
    reducedMotion = false,
  }) => {
    if (
      disposed ||
      contextLost ||
      gl.isContextLost() ||
      canvas.width === 0 ||
      canvas.height === 0
    ) {
      return false;
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const halfPatch = Math.max(16, patchSizeCss * 0.5);
    const radiusRatio = dotRadiusCss / halfPatch;

    gl.uniform1f(uTime, timeSec);
    gl.uniform1f(uDotRadiusRatio, radiusRatio);
    gl.uniform2f(uVelocity, vx, vy);
    gl.uniform3f(uCoreColor, coreRgb[0], coreRgb[1], coreRgb[2]);
    gl.uniform3f(uMidColor, midRgb[0], midRgb[1], midRgb[2]);
    gl.uniform3f(uRimColor, rimRgb[0], rimRgb[1], rimRgb[2]);
    gl.uniform1f(uIntensity, intensity);
    gl.uniform1f(uIsLightBg, isLightBg ? 1.0 : 0.0);
    gl.uniform1f(uReducedMotion, reducedMotion ? 1.0 : 0.0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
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
    canvas,
    resize,
    render,
    dispose,
  };
}
