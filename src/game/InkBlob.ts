import {
  getDifficultyConfig,
  type ChapterTheme,
  type EnemyDef,
  type EnemyKind,
  type EnemyWaypoint,
  type GameDifficulty,
} from './types';

export class InkBlob {
  readonly def: EnemyDef;
  readonly kind: EnemyKind;
  readonly path: EnemyWaypoint[];
  readonly radius: number;
  readonly loop: boolean;

  x: number;
  y: number;
  dir: 1 | -1;
  alive: boolean;

  private segmentIndex: number;
  private segmentProgress: number;
  private stepSign: 1 | -1;
  private readonly initialSegmentIndex: number;
  private readonly initialSegmentProgress: number;
  private readonly initialStepSign: 1 | -1;

  private lungePhase: 'patrol' | 'telegraph' | 'lunge' | 'recover' = 'patrol';
  private lungeTimer = 0;
  private lungeCooldown = 0;
  private lungeDir: 1 | -1 = 1;
  private turnWarnIntensity = 0;
  private turnAfterglow = 0;
  private agitationPhase: 'none' | 'jitter' | 'dash' | 'cooldown' = 'none';
  private agitationTimer = 0;
  private agitationProbeTimer = 0.25;

  constructor(def: EnemyDef, initialDirection: 1 | -1 = 1) {
    this.def = def;
    this.kind = def.kind ?? 'ink_blob';
    this.radius = def.radius ?? (this.kind === 'void_sentinel' ? 14 : 13);
    this.loop = Boolean(def.loop);

    if (def.path && def.path.length >= 2) {
      this.path = def.path.map((pt) => ({ x: pt.x, y: pt.y }));
    } else {
      this.path = [
        { x: def.minX, y: def.y },
        { x: def.maxX, y: def.y },
      ];
    }

    // Place initial progress near def.x along segment 0
    const startPt = this.path[0];
    const nextPt = this.path[1];
    const segLen = Math.hypot(nextPt.x - startPt.x, nextPt.y - startPt.y);
    let initT = 0.5;
    if (segLen > 0.001 && Math.abs(nextPt.x - startPt.x) > 0.001) {
      initT = Math.max(
        0,
        Math.min(1, (def.x - startPt.x) / (nextPt.x - startPt.x)),
      );
    }

    this.initialSegmentIndex = 0;
    this.initialSegmentProgress = initT;
    this.initialStepSign = initialDirection;

    this.segmentIndex = this.initialSegmentIndex;
    this.segmentProgress = this.initialSegmentProgress;
    this.stepSign = this.initialStepSign;
    this.x = def.x;
    this.y = def.y;
    this.dir = initialDirection;
    this.alive = true;
    this.syncCoordinates();
  }

  get centerY(): number {
    return this.y - this.radius;
  }

  reset(): void {
    this.segmentIndex = this.initialSegmentIndex;
    this.segmentProgress = this.initialSegmentProgress;
    this.stepSign = this.initialStepSign;
    this.dir = this.initialStepSign;
    this.alive = true;
    this.lungePhase = 'patrol';
    this.lungeTimer = 0;
    this.lungeCooldown = 0;
    this.turnWarnIntensity = 0;
    this.turnAfterglow = 0;
    this.agitationPhase = 'none';
    this.agitationTimer = 0;
    this.agitationProbeTimer = 0.25;
    this.syncCoordinates();
  }

  update(
    dt: number,
    difficulty: GameDifficulty,
    timeScale = 1,
    dotX?: number,
    dotY?: number,
  ): void {
    if (!this.alive || this.path.length < 2) return;

    const diffCfg = getDifficultyConfig(difficulty);
    const clampedScale = Math.max(0, timeScale);
    const scaledDt = dt * clampedScale;

    if (this.kind === 'rift_stalker') {
      if (this.lungeCooldown > 0) {
        this.lungeCooldown = Math.max(0, this.lungeCooldown - scaledDt);
      }

      if (this.lungePhase === 'telegraph') {
        this.lungeTimer -= scaledDt;
        this.dir = this.lungeDir;
        if (this.lungeTimer <= 0) {
          this.lungePhase = 'lunge';
          this.lungeTimer = 0.42;
        }
        return;
      }

      if (this.lungePhase === 'lunge') {
        this.lungeTimer -= scaledDt;
        const dashV =
          (this.def.dashSpeed ?? this.def.speed * 1.9) *
          diffCfg.enemyPatrolSpeedScale;
        const nextX = Math.max(
          this.def.minX,
          Math.min(this.def.maxX, this.x + this.lungeDir * dashV * scaledDt),
        );
        this.x = nextX;
        this.dir = this.lungeDir;
        const span = Math.max(1, this.def.maxX - this.def.minX);
        if (this.path.length === 2) {
          const a = this.path[0];
          const b = this.path[1];
          const dirSign = b.x >= a.x ? 1 : -1;
          this.segmentIndex = 0;
          this.segmentProgress = Math.max(
            0,
            Math.min(
              1,
              dirSign > 0
                ? (this.x - a.x) / span
                : (a.x - this.x) / span,
            ),
          );
          this.stepSign = (this.lungeDir * dirSign) as 1 | -1;
        }
        if (
          this.lungeTimer <= 0 ||
          this.x <= this.def.minX + 1 ||
          this.x >= this.def.maxX - 1
        ) {
          this.lungePhase = 'recover';
          this.lungeTimer = 0.52;
          this.lungeCooldown = 1.45;
        }
        return;
      }

      if (this.lungePhase === 'recover') {
        this.lungeTimer -= scaledDt;
        if (this.lungeTimer <= 0) {
          this.lungePhase = 'patrol';
        }
        return;
      }

      if (
        this.lungeCooldown <= 0 &&
        dotX !== undefined &&
        dotY !== undefined &&
        Math.abs(dotX - this.x) < 185 &&
        Math.abs(dotY - this.centerY) < 56 &&
        dotX >= this.def.minX - 24 &&
        dotX <= this.def.maxX + 24
      ) {
        this.lungeDir = dotX >= this.x ? 1 : -1;
        this.dir = this.lungeDir;
        this.lungePhase = 'telegraph';
        this.lungeTimer = 0.32;
        return;
      }
    }

    if (this.turnAfterglow > 0) {
      this.turnAfterglow = Math.max(0, this.turnAfterglow - scaledDt);
    }

    // Standard Ink-Blobs occasionally jitter or suddenly dash toward Dot when in range
    let speedMultiplier = 1;
    if (this.kind === 'ink_blob') {
      const dotInRange =
        dotX !== undefined &&
        dotY !== undefined &&
        Math.abs(dotX - this.x) < 160 &&
        Math.abs(dotY - this.centerY) < 56 &&
        dotX >= this.def.minX - 28 &&
        dotX <= this.def.maxX + 28;

      if (this.agitationPhase === 'jitter') {
        this.agitationTimer -= scaledDt;
        if (dotX !== undefined) {
          this.steerTowardX(dotX);
        }
        speedMultiplier = Math.sin(this.agitationTimer * 36) > 0 ? 0.55 : 0.1;
        if (this.agitationTimer <= 0) {
          if (dotInRange && Math.random() < 0.6) {
            this.agitationPhase = 'dash';
            this.agitationTimer = 0.28 + Math.random() * 0.12;
          } else {
            this.agitationPhase = 'cooldown';
            this.agitationTimer = 1.2 + Math.random() * 0.8;
          }
        }
      } else if (this.agitationPhase === 'dash') {
        this.agitationTimer -= scaledDt;
        speedMultiplier = 1.9;
        if (this.agitationTimer <= 0) {
          this.agitationPhase = 'cooldown';
          this.agitationTimer = 1.55 + Math.random() * 1.05;
        }
      } else if (this.agitationPhase === 'cooldown') {
        this.agitationTimer -= scaledDt;
        if (this.agitationTimer <= 0) {
          this.agitationPhase = 'none';
          this.agitationProbeTimer = 0.22;
        }
      } else if (dotInRange) {
        this.agitationProbeTimer -= scaledDt;
        if (this.agitationProbeTimer <= 0) {
          this.agitationProbeTimer = 0.34 + Math.random() * 0.34;
          const roll = Math.random();
          if (roll < 0.38) {
            this.steerTowardX(dotX);
            this.agitationPhase = 'jitter';
            this.agitationTimer = 0.3 + Math.random() * 0.14;
          } else if (roll < 0.7) {
            this.steerTowardX(dotX);
            this.agitationPhase = 'dash';
            this.agitationTimer = 0.28 + Math.random() * 0.12;
          }
        }
      }
    }

    let remainingDist =
      this.def.speed *
      diffCfg.enemyPatrolSpeedScale *
      speedMultiplier *
      scaledDt;
    const maxSegments = this.path.length - 1;

    let guard = 0;
    while (remainingDist > 0 && guard < 8) {
      guard += 1;
      const a = this.path[this.segmentIndex];
      const b = this.path[(this.segmentIndex + 1) % this.path.length];
      const segLen = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
      const deltaT = remainingDist / segLen;

      if (this.stepSign > 0) {
        const nextT = this.segmentProgress + deltaT;
        if (nextT <= 1) {
          this.segmentProgress = nextT;
          remainingDist = 0;
        } else {
          const consumed = (1 - this.segmentProgress) * segLen;
          remainingDist = Math.max(0, remainingDist - consumed);
          if (this.loop) {
            this.segmentIndex = (this.segmentIndex + 1) % this.path.length;
            this.segmentProgress = 0;
          } else if (this.segmentIndex < maxSegments - 1) {
            this.segmentIndex += 1;
            this.segmentProgress = 0;
          } else {
            this.segmentProgress = 1;
            this.stepSign = -1;
            this.turnAfterglow = 0.1;
          }
        }
      } else {
        const nextT = this.segmentProgress - deltaT;
        if (nextT >= 0) {
          this.segmentProgress = nextT;
          remainingDist = 0;
        } else {
          const consumed = this.segmentProgress * segLen;
          remainingDist = Math.max(0, remainingDist - consumed);
          if (this.loop) {
            this.segmentIndex =
              (this.segmentIndex - 1 + this.path.length) % this.path.length;
            this.segmentProgress = 1;
          } else if (this.segmentIndex > 0) {
            this.segmentIndex -= 1;
            this.segmentProgress = 1;
          } else {
            this.segmentProgress = 0;
            this.stepSign = 1;
            this.turnAfterglow = 0.1;
          }
        }
      }
    }

    this.syncCoordinates();
    this.turnWarnIntensity = this.computeTurnWarning(
      this.def.speed * diffCfg.enemyPatrolSpeedScale,
    );
  }

  private steerTowardX(targetX: number): void {
    if (this.path.length < 2) return;
    const a = this.path[this.segmentIndex];
    const b = this.path[(this.segmentIndex + 1) % this.path.length];
    const segDx = b.x - a.x;
    const wantedDir: 1 | -1 = targetX >= this.x ? 1 : -1;
    if (Math.abs(segDx) > 0.5) {
      this.stepSign = segDx * wantedDir >= 0 ? 1 : -1;
    }
    this.dir = wantedDir;
  }

  private computeTurnWarning(effectiveSpeed: number): number {
    if (this.loop || this.path.length < 2 || this.lungePhase !== 'patrol') {
      return 0;
    }
    let distToTurnaround = Infinity;
    if (this.stepSign > 0 && this.segmentIndex === this.path.length - 2) {
      const a = this.path[this.segmentIndex];
      const b = this.path[this.segmentIndex + 1];
      const segLen = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
      distToTurnaround = (1 - this.segmentProgress) * segLen;
    } else if (this.stepSign < 0 && this.segmentIndex === 0) {
      const a = this.path[0];
      const b = this.path[1];
      const segLen = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
      distToTurnaround = this.segmentProgress * segLen;
    }
    const warnDist = Math.max(16, Math.min(32, effectiveSpeed * 0.4));
    const approach =
      distToTurnaround < warnDist
        ? Math.max(0, Math.min(1, 1 - distToTurnaround / warnDist))
        : 0;
    const afterglow = this.turnAfterglow > 0 ? (this.turnAfterglow / 0.1) * 0.45 : 0;
    return Math.max(approach, afterglow);
  }

  private syncCoordinates(): void {
    const a = this.path[this.segmentIndex];
    const b = this.path[(this.segmentIndex + 1) % this.path.length];
    const prevX = this.x;
    this.x = a.x + (b.x - a.x) * this.segmentProgress;
    this.y = a.y + (b.y - a.y) * this.segmentProgress;
    const dx = (b.x - a.x) * this.stepSign;
    if (Math.abs(dx) > 0.01) {
      this.dir = dx >= 0 ? 1 : -1;
    } else if (Math.abs(this.x - prevX) > 0.01) {
      this.dir = this.x >= prevX ? 1 : -1;
    }
  }

  overlapsDot(dotX: number, dotY: number, dotRadius: number): boolean {
    if (!this.alive) return false;
    const dist = Math.hypot(dotX - this.x, dotY - this.centerY);
    return dist < dotRadius + this.radius - 2;
  }

  canBeStompedBy(
    prevDotY: number,
    dotY: number,
    dotVy: number,
  ): boolean {
    if (!this.alive) return false;
    return dotVy > 25 && (prevDotY <= this.centerY + 4 || dotY < this.centerY - 1);
  }

  canBeStompedAlong(
    prevDotX: number,
    prevDotY: number,
    dotX: number,
    dotY: number,
    dotVx: number,
    dotVy: number,
    gx: number,
    gy: number,
  ): boolean {
    if (!this.alive) return false;
    if (gx === 0 && gy === 1) {
      return this.canBeStompedBy(prevDotY, dotY, dotVy);
    }
    const vAlong = dotVx * gx + dotVy * gy;
    if (vAlong <= 25) return false;
    const prevProj = (prevDotX - this.x) * gx + (prevDotY - this.centerY) * gy;
    const currProj = (dotX - this.x) * gx + (dotY - this.centerY) * gy;
    return prevProj <= 4 || currProj < -1;
  }

  render(
    ctx: CanvasRenderingContext2D,
    simTime: number,
    theme: ChapterTheme,
    difficulty: GameDifficulty,
    timeDilated = false,
  ): void {
    if (!this.alive) return;

    const diffCfg = getDifficultyConfig(difficulty);
    const er = this.radius;

    if (this.kind === 'void_sentinel') {
      const rate = timeDilated ? 1.8 : 4.2;
      const hoverY = Math.sin(simTime * rate + this.def.x * 0.03) * 3.5;
      const ex = this.x;
      const ey = this.centerY + hoverY;

      ctx.save();
      ctx.translate(ex, ey);

      if (timeDilated) {
        ctx.save();
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.8)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, er + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Rotating 4D shard halo
      ctx.save();
      ctx.rotate(simTime * (timeDilated ? 0.65 : 1.9));
      const shardR = er + 6.5;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = i % 2 === 0 ? '#22D3EE' : '#E879F9';
        ctx.beginPath();
        ctx.moveTo(shardR + 4, 0);
        ctx.lineTo(shardR - 1, -2.6);
        ctx.lineTo(shardR - 1, 2.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Protective spike crest in Hard difficulty
      if (!diffCfg.inkEnemiesKillable) {
        ctx.strokeStyle = theme.hazardColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, er + 4, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }

      // Crystalline diamond hull
      ctx.fillStyle = '#090F1F';
      ctx.strokeStyle = timeDilated ? '#818CF8' : '#22D3EE';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -er);
      ctx.lineTo(er * 0.92, 0);
      ctx.lineTo(0, er);
      ctx.lineTo(-er * 0.92, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner magenta aperture core & eye
      ctx.fillStyle = '#E879F9';
      ctx.beginPath();
      ctx.arc(this.dir * 1.6, 0, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(this.dir * 2.2, -0.5, 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      return;
    }

    if (this.kind === 'rift_stalker') {
      const isTelegraph = this.lungePhase === 'telegraph';
      const isLunge = this.lungePhase === 'lunge';
      const jitterX = isTelegraph ? (Math.random() - 0.5) * 3.5 : 0;
      const ex = this.x + jitterX;
      const ey = this.centerY;

      ctx.save();
      ctx.translate(ex, ey);

      if (timeDilated) {
        ctx.save();
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.78)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, er + 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Telegraph / lunge flare
      if (isTelegraph || isLunge) {
        ctx.strokeStyle = isTelegraph ? '#FBBF24' : '#FB7185';
        ctx.lineWidth = 2;
        ctx.globalAlpha = isTelegraph ? 0.9 : 0.72;
        ctx.beginPath();
        ctx.arc(0, 0, er + (isTelegraph ? 5.5 : 3.5), 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Ground shadow
      ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, er, er * 1.08, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Armored angular predator silhouette
      ctx.scale(this.dir, 1);
      ctx.fillStyle = '#14091B';
      ctx.strokeStyle = isTelegraph
        ? '#FBBF24'
        : timeDilated
          ? '#818CF8'
          : '#FB7185';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-er - 2, er - 1);
      ctx.lineTo(-er + 3, -er * 0.45);
      ctx.lineTo(-er * 0.3, -er * 1.18); // rear horn
      ctx.lineTo(er * 0.15, -er * 0.65);
      ctx.lineTo(er * 0.55, -er * 1.15); // front horn
      ctx.lineTo(er + 3, 1);
      ctx.lineTo(er * 0.7, er - 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing ember visor slit
      ctx.fillStyle = isTelegraph ? '#FEF08A' : '#FB7185';
      ctx.beginPath();
      ctx.moveTo(2, -3.5);
      ctx.lineTo(er - 1.5, -1);
      ctx.lineTo(2, 1.5);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
      return;
    }

    // Standard Ink-Blob
    const isJitter = this.agitationPhase === 'jitter';
    const isDash = this.agitationPhase === 'dash';
    const turnWarn = this.turnWarnIntensity;
    const flickerWave =
      turnWarn > 0.01 ? 0.5 + 0.5 * Math.sin(simTime * 40 + this.def.x * 0.1) : 0;
    const pulseRate = timeDilated ? 2.4 : isJitter ? 26 : 7.5;
    const pulse = Math.sin(
      simTime * pulseRate * diffCfg.enemyPatrolSpeedScale + this.def.x * 0.05,
    );
    const stretchX = isDash
      ? 1.24
      : 1 + pulse * (isJitter ? 0.1 : 0.07) + turnWarn * 0.06;
    const stretchY = isDash
      ? 0.84
      : 1 - pulse * (isJitter ? 0.09 : 0.07) - turnWarn * 0.05;
    const jitterOffsetX = isJitter
      ? Math.sin(simTime * 76 + this.def.x * 0.1) * 2.6
      : 0;
    const ex = this.x + jitterOffsetX;
    const ey = this.centerY + Math.abs(pulse) * 1.4;

    ctx.save();
    ctx.translate(ex, ey);

    if (timeDilated) {
      ctx.save();
      ctx.strokeStyle = 'rgba(129, 140, 248, 0.78)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 1, er + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (isJitter) {
      ctx.save();
      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = 0.65 + 0.25 * Math.sin(simTime * 48);
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, er + 5.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (isDash) {
      const streakGrad = ctx.createLinearGradient(
        -this.dir * (er * 2.4),
        0,
        0,
        0,
      );
      streakGrad.addColorStop(0, 'rgba(244, 63, 94, 0)');
      streakGrad.addColorStop(1, 'rgba(244, 63, 94, 0.48)');
      ctx.save();
      ctx.fillStyle = streakGrad;
      ctx.beginPath();
      ctx.moveTo(0, -er * 0.55);
      ctx.lineTo(-this.dir * (er * 2.4), 0);
      ctx.lineTo(0, er * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Subtle turnaround flicker arc on leading edge when about to reverse
    if (turnWarn > 0.01) {
      ctx.save();
      ctx.globalAlpha = turnWarn * (0.28 + 0.56 * flickerWave);
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 1.4;
      const arcCenter = this.dir > 0 ? 0 : Math.PI;
      ctx.beginPath();
      ctx.arc(0, 0, er + 5.0, arcCenter - 0.65, arcCenter + 0.65);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle ground shadow
    ctx.fillStyle = 'rgba(2, 6, 23, 0.28)';
    ctx.beginPath();
    ctx.ellipse(
      0,
      er - Math.abs(pulse) * 1.4,
      er * 0.92 * stretchX,
      3.2,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    // Soft trailing ink droplet behind movement direction
    ctx.fillStyle = theme.isLightBg ? '#1E293B' : '#090D16';
    ctx.globalAlpha = 0.52;
    ctx.beginPath();
    ctx.arc(-this.dir * (er + 3.5), er * 0.45, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.scale(stretchX, stretchY);

    const bodyFlickerAlpha =
      turnWarn > 0.01 ? 1 - turnWarn * 0.24 * flickerWave : 1;

    // Outer hazard aura
    const strokeAccent = timeDilated
      ? '#818CF8'
      : isJitter
        ? '#FBBF24'
        : isDash
          ? '#FB7185'
          : turnWarn > 0.01 && flickerWave > 0.58
            ? theme.accent
            : theme.hazardColor;
    ctx.strokeStyle = strokeAccent;
    ctx.lineWidth = isDash ? 2.0 : 1.6;
    ctx.globalAlpha =
      turnWarn > 0.01 ? 0.55 + 0.42 * flickerWave : 0.72;
    ctx.beginPath();
    ctx.arc(0, 0, er + 2.5, Math.PI, 0);
    ctx.stroke();
    ctx.globalAlpha = bodyFlickerAlpha;

    // In Hard mode (non-killable without Aegis Ward), render protective top crest spikes
    if (!diffCfg.inkEnemiesKillable) {
      ctx.fillStyle = strokeAccent;
      const spikeAngles = [-Math.PI * 0.72, -Math.PI * 0.5, -Math.PI * 0.28];
      for (const a of spikeAngles) {
        const bx1 = Math.cos(a - 0.18) * (er - 0.5);
        const by1 = Math.sin(a - 0.18) * (er - 0.5);
        const tx = Math.cos(a) * (er + 5.2);
        const ty = Math.sin(a) * (er + 5.2);
        const bx2 = Math.cos(a + 0.18) * (er - 0.5);
        const by2 = Math.sin(a + 0.18) * (er - 0.5);
        ctx.beginPath();
        ctx.moveTo(bx1, by1);
        ctx.lineTo(tx, ty);
        ctx.lineTo(bx2, by2);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Organic Ink-Blob body dome
    ctx.fillStyle = theme.isLightBg ? '#0F172A' : '#090D16';
    ctx.beginPath();
    ctx.arc(0, 1, er, Math.PI, 0);
    ctx.lineTo(er, er - 1);
    ctx.quadraticCurveTo(er * 0.45, er + 1.5, 0, er - 0.5);
    ctx.quadraticCurveTo(-er * 0.45, er + 1.5, -er, er - 1);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = strokeAccent;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Soft top sheen on killable blobs (Easy / Normal)
    if (diffCfg.inkEnemiesKillable) {
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.35)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, 1, er - 3, Math.PI * 1.25, Math.PI * 1.75);
      ctx.stroke();
    }

    // Directional eyes
    ctx.globalAlpha = 1;
    const eyeOffsetX = this.dir * 3.4;
    ctx.fillStyle = isDash
      ? '#FB7185'
      : isJitter || (turnWarn > 0.01 && flickerWave > 0.55)
        ? '#FEF08A'
        : '#F8FAFC';
    ctx.beginPath();
    ctx.arc(eyeOffsetX - 3.6, -1.5, isDash || isJitter ? 2.4 : 2.2, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX + 3.6, -1.5, isDash || isJitter ? 2.4 : 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
