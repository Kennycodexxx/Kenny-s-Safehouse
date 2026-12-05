export interface Distortion4DController {
  readonly active: boolean;
  resize: (cssWidth: number, cssHeight: number, dpr: number) => void;
  render: (params: {
    sceneCanvas: HTMLCanvasElement;
    bgCanvas?: HTMLCanvasElement | null;
    timeSec: number;
    dotUvX: number;
    dotUvY: number;
    monarchUvX: number;
    monarchUvY: number;
    strength: number;
    wAngle?: number;
    reducedMotion?: boolean;
  }) => boolean;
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

uniform sampler2D uSceneTex;
uniform sampler2D uBgTex;
uniform float uHasBg;
uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uDotUv;
uniform vec2 uMonarchUv;
uniform float uStrength;
uniform float uWAngle;
uniform float uReducedMotion;

vec4 sampleComposite(vec2 uv) {
  vec4 fg = texture2D(uSceneTex, uv);
  if (uHasBg > 0.5) {
    vec4 bg = texture2D(uBgTex, uv);
    return vec4(mix(bg.rgb, fg.rgb, fg.a), 1.0);
  }
  return fg;
}

void main() {
  float s = clamp(uStrength, 0.0, 1.0);
  if (s <= 0.002) {
    gl_FragColor = sampleComposite(vUv);
    return;
  }

  float aspect = uResolution.x / max(1.0, uResolution.y);
  float t = uReducedMotion > 0.5 ? 0.0 : uTime;

  vec2 deltaDot = vUv - uDotUv;
  vec2 pDot = vec2(deltaDot.x * aspect, deltaDot.y);
  float r = length(pDot);
  vec2 dirDot = r > 0.0005 ? (pDot / r) : vec2(1.0, 0.0);
  vec2 perpDot = vec2(-dirDot.y, dirDot.x);

  // Preserve Dot cleanly in the calm eye of the 4D fold
  float eyeMask = smoothstep(0.048, 0.21, r);

  // Rotating orthogonal hyperplane axes centered on Dot
  float foldRot = uWAngle * 0.72 + t * 0.34;
  vec2 axisA = vec2(cos(foldRot), sin(foldRot));
  vec2 axisB = vec2(-axisA.y, axisA.x);
  float uA = dot(pDot, axisA);
  float uB = dot(pDot, axisB);

  // Hyperbolic sheet folding waves converging toward Dot
  float waveRing = sin(r * 14.0 - t * 2.25 + uWAngle) * exp(-r * 1.95);
  float creaseWaveA = sin(uA * 8.5 + cos(uB * 4.5 + t * 0.9)) * exp(-abs(uA) * 1.6);
  float creaseWaveB = cos(uB * 7.5 - sin(uA * 4.0 - t * 0.8)) * exp(-abs(uB) * 1.6);

  // Radial inward/outward spatial fold + subtle 4D torsional shear around Dot
  float radialPull = (0.046 * waveRing + 0.022 * sin(r * 6.0 - uWAngle) * smoothstep(0.08, 0.48, r)) * eyeMask;
  float shearTwist = (0.028 * sin(r * 8.5 - t * 1.65 + uWAngle * 0.5) * exp(-r * 1.3)) * eyeMask;
  vec2 planeFold = (axisA * (0.021 * creaseWaveA) + axisB * (0.017 * creaseWaveB)) * eyeMask;

  // Secondary harmonic ripple anchored at the 4D Monarch's position
  vec2 deltaMon = vUv - uMonarchUv;
  vec2 pMon = vec2(deltaMon.x * aspect, deltaMon.y);
  float rMon = length(pMon);
  vec2 dirMon = rMon > 0.0005 ? (pMon / rMon) : vec2(0.0, 1.0);
  float monWave = sin(rMon * 11.0 - t * 2.6) * exp(-rMon * 2.2) * 0.016 * eyeMask;

  vec2 totalOffset = (dirDot * (-radialPull) + perpDot * shearTwist + planeFold + dirMon * monWave) * s;
  vec2 uvOffset = vec2(totalOffset.x / aspect, totalOffset.y);
  vec2 foldedUv = clamp(vUv + uvOffset, vec2(0.001), vec2(0.999));

  // Subtle 4D chromatic edge separation along fold shear
  vec2 chromaShift = uvOffset * (0.24 * s);
  vec4 baseSample = sampleComposite(foldedUv);
  float rChan = sampleComposite(clamp(foldedUv + chromaShift, vec2(0.001), vec2(0.999))).r;
  float bChan = sampleComposite(clamp(foldedUv - chromaShift, vec2(0.001), vec2(0.999))).b;
  vec3 color = vec3(
    mix(baseSample.r, rChan, 0.65 * s),
    baseSample.g,
    mix(baseSample.b, bChan, 0.65 * s)
  );

  // Faint luminous hyperplane crease highlights folding around Dot
  float foldCrease = pow(clamp(abs(sin(r * 14.0 - t * 2.25 + uWAngle)), 0.0, 1.0), 6.0) * exp(-r * 1.85) * eyeMask;
  float axisSeam = pow(clamp(1.0 - abs(sin(uA * 4.2 + uWAngle * 0.5)) * 2.4, 0.0, 1.0), 2.5) * exp(-r * 1.35) * eyeMask;
  vec3 seamTint = mix(vec3(0.22, 0.74, 0.97), vec3(0.91, 0.47, 0.98), 0.5 + 0.5 * sin(uA * 3.0 + t));
  color += seamTint * (foldCrease * 0.22 + axisSeam * 0.14) * s;

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), baseSample.a);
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

function createConfiguredTexture(gl: WebGLRenderingContext): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return tex;
}

export function createDistortion4DController(
  canvas: HTMLCanvasElement,
): Distortion4DController {
  const gl =
    (canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    }) as WebGLRenderingContext | null) ??
    (canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    }) as WebGLRenderingContext | null);

  if (!gl) {
    return {
      active: false,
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

  const sceneTex = createConfiguredTexture(gl);
  const bgTex = createConfiguredTexture(gl);

  const uSceneTex = gl.getUniformLocation(program, 'uSceneTex');
  const uBgTex = gl.getUniformLocation(program, 'uBgTex');
  const uHasBg = gl.getUniformLocation(program, 'uHasBg');
  const uResolution = gl.getUniformLocation(program, 'uResolution');
  const uTime = gl.getUniformLocation(program, 'uTime');
  const uDotUv = gl.getUniformLocation(program, 'uDotUv');
  const uMonarchUv = gl.getUniformLocation(program, 'uMonarchUv');
  const uStrength = gl.getUniformLocation(program, 'uStrength');
  const uWAngle = gl.getUniformLocation(program, 'uWAngle');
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

  const resize = (cssWidth: number, cssHeight: number, dpr: number) => {
    if (disposed) return;
    const scale = Math.min(dpr, 2);
    const w = Math.max(1, Math.floor(cssWidth * scale));
    const h = Math.max(1, Math.floor(cssHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  };

  const render: Distortion4DController['render'] = ({
    sceneCanvas,
    bgCanvas = null,
    timeSec,
    dotUvX,
    dotUvY,
    monarchUvX,
    monarchUvY,
    strength,
    wAngle = 0,
    reducedMotion = false,
  }) => {
    if (
      disposed ||
      contextLost ||
      gl.isContextLost() ||
      !sceneTex ||
      sceneCanvas.width === 0 ||
      sceneCanvas.height === 0
    ) {
      return false;
    }

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sceneTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      sceneCanvas,
    );
    gl.uniform1i(uSceneTex, 0);

    const hasBg = Boolean(
      bgCanvas && bgCanvas.width > 0 && bgCanvas.height > 0 && bgTex,
    );
    if (hasBg && bgCanvas && bgTex) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, bgTex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        bgCanvas,
      );
      gl.uniform1i(uBgTex, 1);
    }

    gl.uniform1f(uHasBg, hasBg ? 1.0 : 0.0);
    gl.uniform2f(uResolution, canvas.width, canvas.height);
    gl.uniform1f(uTime, timeSec);
    gl.uniform2f(
      uDotUv,
      Math.max(0.05, Math.min(0.95, dotUvX)),
      Math.max(0.05, Math.min(0.95, dotUvY)),
    );
    gl.uniform2f(
      uMonarchUv,
      Math.max(0.05, Math.min(0.95, monarchUvX)),
      Math.max(0.05, Math.min(0.95, monarchUvY)),
    );
    gl.uniform1f(uStrength, Math.max(0, Math.min(1, strength)));
    gl.uniform1f(uWAngle, wAngle);
    gl.uniform1f(uReducedMotion, reducedMotion ? 1.0 : 0.0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    canvas.removeEventListener('webglcontextrestored', handleContextRestored);
    if (sceneTex) gl.deleteTexture(sceneTex);
    if (bgTex) gl.deleteTexture(bgTex);
    if (quadBuf) gl.deleteBuffer(quadBuf);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  };

  return {
    active: true,
    resize,
    render,
    dispose,
  };
}
