export interface SovereignRings2DOptions {
  x: number;
  y: number;
  spin: number;
  outerRadiusX: number;
  outerRadiusY: number;
  innerRadiusX: number;
  innerRadiusY: number;
  sparkOrbitRadius: number;
  ringAColor: string;
  ringBColor: string;
  sparkColor: string;
  alpha?: number;
  outerWidth?: number;
  innerWidth?: number;
  sparkSize?: number;
  glintPhase?: number;
}

/**
 * Renders Sovereign Dot's twin intersecting 4D hyper-rings with thicker bodies,
 * layered luminous bloom, specular white core filaments, and glinting highlights.
 */
export function renderSovereignRings2D(
  ctx: CanvasRenderingContext2D,
  opts: SovereignRings2DOptions,
): void {
  const {
    x,
    y,
    spin,
    outerRadiusX,
    outerRadiusY,
    innerRadiusX,
    innerRadiusY,
    sparkOrbitRadius,
    ringAColor,
    ringBColor,
    sparkColor,
    alpha = 0.96,
    outerWidth = 2.6,
    innerWidth = 2.2,
    sparkSize = 2.75,
    glintPhase = spin,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  const baseAlpha = ctx.globalAlpha * alpha;

  const drawShinyEllipse = (
    rx: number,
    ry: number,
    rot: number,
    color: string,
    width: number,
    sheenOffset: number,
  ) => {
    // 1. Soft outer luminous halo
    ctx.globalAlpha = baseAlpha * 0.34;
    ctx.strokeStyle = color;
    ctx.lineWidth = width * 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, rot, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Crisp thicker metallic ring body
    ctx.globalAlpha = baseAlpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, rot, 0, Math.PI * 2);
    ctx.stroke();

    // 3. Inner specular white filament along the full ring
    ctx.globalAlpha = baseAlpha * 0.62;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(0.8, width * 0.36);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, rot, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Sweeping twin specular glint arcs that catch light as the ring turns
    ctx.lineCap = 'round';
    ctx.globalAlpha = baseAlpha * 0.92;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(1.1, width * 0.56);
    const arcSpan = 0.68;
    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      rx,
      ry,
      rot,
      sheenOffset,
      sheenOffset + arcSpan,
    );
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      rx,
      ry,
      rot,
      sheenOffset + Math.PI,
      sheenOffset + Math.PI + arcSpan * 0.85,
    );
    ctx.stroke();
  };

  drawShinyEllipse(
    outerRadiusX,
    outerRadiusY,
    spin,
    ringAColor,
    outerWidth,
    glintPhase * 1.4,
  );
  drawShinyEllipse(
    innerRadiusX,
    innerRadiusY,
    -spin * 1.35 + Math.PI * 0.25,
    ringBColor,
    innerWidth,
    -glintPhase * 1.65 + 1.1,
  );

  // Four orbiting Sovereign cardinal diamond sparks with bright specular cores
  for (let k = 0; k < 4; k++) {
    const ka = spin * 1.2 + (k * Math.PI) / 2;
    const kx = Math.cos(ka) * sparkOrbitRadius;
    const ky = Math.sin(ka) * sparkOrbitRadius;
    ctx.save();
    ctx.translate(kx, ky);
    ctx.rotate(ka + Math.PI * 0.25);

    ctx.globalAlpha = baseAlpha * 0.36;
    ctx.fillStyle = sparkColor;
    ctx.beginPath();
    ctx.arc(0, 0, sparkSize * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = baseAlpha;
    ctx.fillStyle = sparkColor;
    ctx.beginPath();
    ctx.moveTo(0, -sparkSize);
    ctx.lineTo(sparkSize * 0.62, 0);
    ctx.lineTo(0, sparkSize);
    ctx.lineTo(-sparkSize * 0.62, 0);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = baseAlpha * 0.9;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, sparkSize * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
