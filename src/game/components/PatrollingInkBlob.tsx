import React, { useEffect, useRef } from 'react';
import {
  getDifficultyConfig,
  type ChapterTheme,
  type EnemyWaypoint,
  type GameDifficulty,
} from '../types';

export type PatrolBlobState =
  | 'patrol'
  | 'jitter'
  | 'alert'
  | 'telegraph'
  | 'lunge'
  | 'recover'
  | 'dispersed';

export type InkedThemePreset =
  | 'flat_town'
  | 'vector_gorge'
  | 'parallax_tear'
  | 'act2_void';

export interface PatrolBlobSnapshot {
  x: number;
  y: number;
  dir: 1 | -1;
  state: PatrolBlobState;
  stateElapsed: number;
  segmentIndex: number;
  segmentProgress: number;
  turnWarning: number;
}

export interface PatrollingInkBlobProps {
  /** Ordered path waypoints the blob patrols along in canvas coordinates. */
  path?: EnemyWaypoint[];
  /** Base patrol speed in px/s (scaled by difficulty). */
  speed?: number;
  /** Radius of the ink-blob dome in CSS px. */
  radius?: number;
  /** Closed-circuit loop vs. ping-pong reversal at path endpoints. */
  loop?: boolean;
  /** Game difficulty preset affecting patrol speed and Hard-mode crest spikes. */
  difficulty?: GameDifficulty;
  /** Full ChapterTheme override or built-in Inked Dimensions preset. */
  theme?: ChapterTheme | InkedThemePreset;
  /** Optional controlled state; omit for autonomous state transitions. */
  state?: PatrolBlobState;
  /** Optional external target point (e.g. Dot's position) triggering alert/lunge. */
  targetPoint?: EnemyWaypoint | null;
  /** Detection radius in px for pointer or targetPoint aggro transitions. */
  alertRadius?: number;
  /** Periodically cycle patrol -> alert -> telegraph -> lunge -> recover autonomously even without a target. */
  autoCycleStates?: boolean;
  /** Allow pointer proximity to trigger alert/lunge and click to disperse. */
  interactive?: boolean;
  /** Render the drafted Chronos time-dilation slowdown aura. */
  timeDilated?: boolean;
  /** Pause simulation while preserving current visual frame. */
  paused?: boolean;
  /** Show the drafted dashed patrol path and waypoint ticks. */
  showPath?: boolean;
  /** Canvas CSS width (responsive via className if stretched). */
  width?: number;
  /** Canvas CSS height. */
  height?: number;
  /** Optional accessible label. */
  ariaLabel?: string;
  className?: string;
  onStateChange?: (
    nextState: PatrolBlobState,
    prevState: PatrolBlobState,
    snapshot: PatrolBlobSnapshot,
  ) => void;
  onWaypointReached?: (waypointIndex: number, waypoint: EnemyWaypoint) => void;
}

interface InkDroplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

const INKED_THEME_PRESETS: Record<InkedThemePreset, ChapterTheme> = {
  flat_town: {
    bgTop: '#F6F2E9',
    bgBottom: '#EAE2D2',
    gridColor: 'rgba(30, 41, 59, 0.08)',
    inkPrimary: '#1E293B',
    inkSecondary: '#64748B',
    platformFill: '#1E293B',
    platformStroke: '#0F172A',
    accent: '#D97706',
    dotColor: '#0F172A',
    dotEyeColor: '#F8FAFC',
    dotGlow: 'rgba(217, 119, 6, 0.25)',
    hazardColor: '#DC2626',
    depthHint: 0,
    isLightBg: true,
  },
  vector_gorge: {
    bgTop: '#0C1A2B',
    bgBottom: '#152A44',
    gridColor: 'rgba(148, 163, 184, 0.11)',
    inkPrimary: '#F1F5F9',
    inkSecondary: '#94A3B8',
    platformFill: '#1E3A5F',
    platformStroke: '#60A5FA',
    accent: '#F59E0B',
    dotColor: '#F8FAFC',
    dotEyeColor: '#0F172A',
    dotGlow: 'rgba(245, 158, 11, 0.35)',
    hazardColor: '#F43F5E',
    depthHint: 0.22,
    isLightBg: false,
  },
  parallax_tear: {
    bgTop: '#070A12',
    bgBottom: '#111829',
    gridColor: 'rgba(251, 191, 36, 0.09)',
    inkPrimary: '#F8FAFC',
    inkSecondary: '#CBD5E1',
    platformFill: '#1B2436',
    platformStroke: '#FBBF24',
    accent: '#FBBF24',
    dotColor: '#FFFBEB',
    dotEyeColor: '#0F172A',
    dotGlow: 'rgba(251, 191, 36, 0.45)',
    hazardColor: '#FB7185',
    depthHint: 0.95,
    isLightBg: false,
  },
  act2_void: {
    bgTop: '#0A0618',
    bgBottom: '#1B1136',
    gridColor: 'rgba(192, 132, 252, 0.11)',
    inkPrimary: '#FAF5FF',
    inkSecondary: '#C4B5FD',
    platformFill: '#241645',
    platformStroke: '#C084FC',
    accent: '#E879F9',
    dotColor: '#FFFBEB',
    dotEyeColor: '#0F172A',
    dotGlow: 'rgba(232, 121, 249, 0.45)',
    hazardColor: '#FB7185',
    depthHint: 1.25,
    isLightBg: false,
  },
};

export function resolveInkedTheme(
  theme?: ChapterTheme | InkedThemePreset,
): ChapterTheme {
  if (!theme) return INKED_THEME_PRESETS.vector_gorge;
  if (typeof theme === 'string') {
    return INKED_THEME_PRESETS[theme] ?? INKED_THEME_PRESETS.vector_gorge;
  }
  return theme;
}

const DEFAULT_PATH = (w: number, h: number): EnemyWaypoint[] => {
  const baseY = Math.round(h * 0.72);
  const stepY = Math.round(h * 0.56);
  return [
    { x: Math.round(w * 0.16), y: baseY },
    { x: Math.round(w * 0.44), y: baseY },
    { x: Math.round(w * 0.62), y: stepY },
    { x: Math.round(w * 0.84), y: stepY },
  ];
};

const STATE_DURATIONS: Record<PatrolBlobState, number> = {
  patrol: 3.4,
  jitter: 0.36,
  alert: 0.44,
  telegraph: 0.36,
  lunge: 0.42,
  recover: 0.68,
  dispersed: 1.15,
};

export class PatrollingInkBlobEngine {
  path: EnemyWaypoint[];
  speed: number;
  radius: number;
  loop: boolean;

  x = 0;
  y = 0;
  dir: 1 | -1 = 1;
  state: PatrolBlobState = 'patrol';
  stateElapsed = 0;

  private segmentIndex = 0;
  private segmentProgress = 0;
  private stepSign: 1 | -1 = 1;
  private cooldown = 0;
  private probeTimer = 0.2;
  private dropletAccum = 0;
  private droplets: InkDroplet[] = [];
  private simTime = 0;
  private turnWarnIntensity = 0;
  private turnAfterglow = 0;
  private lastDifficulty: GameDifficulty = 'normal';

  onStateChange?: (
    nextState: PatrolBlobState,
    prevState: PatrolBlobState,
    snapshot: PatrolBlobSnapshot,
  ) => void;
  onWaypointReached?: (waypointIndex: number, waypoint: EnemyWaypoint) => void;

  constructor(options: {
    path: EnemyWaypoint[];
    speed?: number;
    radius?: number;
    loop?: boolean;
    initialState?: PatrolBlobState;
  }) {
    this.path =
      options.path.length >= 2
        ? options.path.map((p) => ({ x: p.x, y: p.y }))
        : [
            { x: 48, y: 120 },
            { x: 240, y: 120 },
          ];
    this.speed = options.speed ?? 72;
    this.radius = options.radius ?? 14;
    this.loop = Boolean(options.loop);
    this.state = options.initialState ?? 'patrol';
    this.syncCoordinates();
  }

  setPath(path: EnemyWaypoint[], loop: boolean): void {
    if (path.length < 2) return;
    this.path = path.map((p) => ({ x: p.x, y: p.y }));
    this.loop = loop;
    this.segmentIndex = Math.min(this.segmentIndex, this.path.length - 1);
    this.segmentProgress = Math.max(0, Math.min(1, this.segmentProgress));
    this.syncCoordinates();
  }

  get centerY(): number {
    return this.y - this.radius;
  }

  getSnapshot(): PatrolBlobSnapshot {
    return {
      x: this.x,
      y: this.y,
      dir: this.dir,
      state: this.state,
      stateElapsed: this.stateElapsed,
      segmentIndex: this.segmentIndex,
      segmentProgress: this.segmentProgress,
      turnWarning: this.turnWarnIntensity,
    };
  }

  transitionTo(nextState: PatrolBlobState): void {
    if (nextState === this.state) return;
    const prev = this.state;
    this.state = nextState;
    this.stateElapsed = 0;
    if (nextState === 'dispersed') {
      this.spawnSplatter(14);
    }
    this.onStateChange?.(nextState, prev, this.getSnapshot());
  }

  disperse(): void {
    this.transitionTo('dispersed');
  }

  private spawnSplatter(count: number, burstSpeed = 125): void {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = burstSpeed * (0.45 + Math.random() * 0.75);
      this.droplets.push({
        x: this.x + (Math.random() - 0.5) * this.radius * 0.6,
        y: this.centerY + (Math.random() - 0.5) * this.radius * 0.5,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        size: 1.9 + Math.random() * 2.5,
        life: 0,
        maxLife: 0.36 + Math.random() * 0.28,
        color: i % 3 === 0 ? '#F43F5E' : '#0F172A',
      });
    }
  }

  update(
    dt: number,
    options: {
      difficulty: GameDifficulty;
      timeDilated: boolean;
      targetPoint?: EnemyWaypoint | null;
      alertRadius: number;
      autoCycleStates: boolean;
      controlledState?: PatrolBlobState;
    },
  ): void {
    const clampedDt = Math.min(0.05, Math.max(0, dt));
    const scale = options.timeDilated ? 0.45 : 1;
    const effDt = clampedDt * scale;
    this.simTime += effDt;
    this.stateElapsed += effDt;
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - effDt);
    }

    // Update ambient / splatter droplets
    for (let i = this.droplets.length - 1; i >= 0; i--) {
      const d = this.droplets[i];
      d.life += effDt;
      if (d.life >= d.maxLife) {
        this.droplets.splice(i, 1);
        continue;
      }
      d.vy += 260 * effDt;
      d.x += d.vx * effDt;
      d.y += d.vy * effDt;
    }

    if (
      options.controlledState &&
      options.controlledState !== this.state
    ) {
      this.transitionTo(options.controlledState);
    }

    const diffCfg = getDifficultyConfig(options.difficulty);
    this.lastDifficulty = options.difficulty;
    const baseSpeed = this.speed * diffCfg.enemyPatrolSpeedScale;

    // Autonomous or target-driven state transitions (when not externally pinned)
    if (!options.controlledState) {
      const target = options.targetPoint;
      const distToTarget = target
        ? Math.hypot(target.x - this.x, target.y - this.centerY)
        : Infinity;

      if (this.probeTimer > 0) {
        this.probeTimer = Math.max(0, this.probeTimer - effDt);
      }

      if (this.state === 'patrol') {
        if (
          this.cooldown <= 0 &&
          target &&
          distToTarget <= options.alertRadius * 1.35 &&
          this.probeTimer <= 0
        ) {
          this.probeTimer = 0.28 + Math.random() * 0.28;
          const roll = Math.random();
          if (roll < 0.38) {
            this.steerTowardTarget(target.x);
            this.transitionTo('jitter');
          } else if (distToTarget <= options.alertRadius && roll < 0.72) {
            this.steerTowardTarget(target.x);
            this.transitionTo('alert');
          } else if (distToTarget <= options.alertRadius * 0.85 && roll < 0.88) {
            this.steerTowardTarget(target.x);
            this.spawnSplatter(7, 90);
            this.transitionTo('lunge');
          }
        } else if (
          options.autoCycleStates &&
          this.stateElapsed >= STATE_DURATIONS.patrol
        ) {
          this.transitionTo('alert');
        }
      } else if (this.state === 'jitter') {
        if (target && Math.abs(target.x - this.x) > 4) {
          this.steerTowardTarget(target.x);
        }
        if (this.stateElapsed >= STATE_DURATIONS.jitter) {
          if (
            target &&
            distToTarget <= options.alertRadius * 1.25 &&
            Math.random() < 0.68
          ) {
            this.steerTowardTarget(target.x);
            this.spawnSplatter(7, 95);
            this.transitionTo('lunge');
          } else {
            this.cooldown = 0.55;
            this.transitionTo('patrol');
          }
        }
      } else if (this.state === 'alert') {
        if (target && Math.abs(target.x - this.x) > 4) {
          this.steerTowardTarget(target.x);
        }
        if (this.stateElapsed >= STATE_DURATIONS.alert) {
          this.transitionTo('telegraph');
        }
      } else if (this.state === 'telegraph') {
        if (this.stateElapsed >= STATE_DURATIONS.telegraph) {
          this.spawnSplatter(6, 75);
          this.transitionTo('lunge');
        }
      } else if (this.state === 'lunge') {
        if (this.stateElapsed >= STATE_DURATIONS.lunge) {
          this.transitionTo('recover');
        }
      } else if (this.state === 'recover') {
        if (this.stateElapsed >= STATE_DURATIONS.recover) {
          this.cooldown = 1.05 + Math.random() * 0.45;
          this.transitionTo('patrol');
        }
      } else if (this.state === 'dispersed') {
        if (this.stateElapsed >= STATE_DURATIONS.dispersed) {
          this.cooldown = 0.8;
          this.transitionTo('patrol');
        }
      }
    }

    // Advance along patrol path according to active state
    let moveMultiplier = 0;
    if (this.state === 'patrol') {
      moveMultiplier = 1;
    } else if (this.state === 'jitter') {
      moveMultiplier = Math.sin(this.stateElapsed * 38) > 0 ? 0.55 : 0.12;
    } else if (this.state === 'alert') {
      moveMultiplier = 0.22;
    } else if (this.state === 'lunge') {
      moveMultiplier = 2.25;
    } else if (this.state === 'recover') {
      moveMultiplier = 0.3;
    }

    if (this.turnAfterglow > 0) {
      this.turnAfterglow = Math.max(0, this.turnAfterglow - effDt);
    }

    if (moveMultiplier > 0 && this.path.length >= 2) {
      this.advancePath(baseSpeed * moveMultiplier * effDt);
    }

    this.turnWarnIntensity = this.computeTurnWarning(baseSpeed);

    // Emit subtle ink droplets while moving in patrol, jitter, or lunge
    if (
      this.state === 'patrol' ||
      this.state === 'jitter' ||
      this.state === 'lunge'
    ) {
      const rate =
        this.state === 'lunge' ? 20 : this.state === 'jitter' ? 12 : 5.5;
      this.dropletAccum += rate * effDt;
      while (this.dropletAccum >= 1) {
        this.dropletAccum -= 1;
        if (this.droplets.length < 36) {
          this.droplets.push({
            x: this.x - this.dir * (this.radius * 0.75),
            y: this.y - 2 - Math.random() * 4,
            vx: -this.dir * (14 + Math.random() * 24),
            vy: -10 - Math.random() * 22,
            size: this.state === 'lunge' ? 2.4 : 1.7,
            life: 0,
            maxLife: 0.42 + Math.random() * 0.22,
            color: this.state === 'lunge' ? '#FB7185' : '#0F172A',
          });
        }
      }
    }
  }

  private advancePath(distance: number): void {
    let remaining = distance;
    const maxSegments = this.loop ? this.path.length : this.path.length - 1;
    let guard = 0;

    while (remaining > 0 && guard < 8) {
      guard += 1;
      const a = this.path[this.segmentIndex];
      const nextIdx = (this.segmentIndex + 1) % this.path.length;
      const b = this.path[nextIdx];
      const segLen = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
      const deltaT = remaining / segLen;

      if (this.stepSign > 0) {
        const nextT = this.segmentProgress + deltaT;
        if (nextT <= 1) {
          this.segmentProgress = nextT;
          remaining = 0;
        } else {
          const consumed = (1 - this.segmentProgress) * segLen;
          remaining = Math.max(0, remaining - consumed);
          if (this.loop) {
            this.onWaypointReached?.(nextIdx, b);
            this.segmentIndex = nextIdx;
            this.segmentProgress = 0;
          } else if (this.segmentIndex < maxSegments - 1) {
            this.onWaypointReached?.(nextIdx, b);
            this.segmentIndex += 1;
            this.segmentProgress = 0;
          } else {
            this.onWaypointReached?.(nextIdx, b);
            this.segmentProgress = 1;
            this.stepSign = -1;
            this.turnAfterglow = 0.1;
          }
        }
      } else {
        const nextT = this.segmentProgress - deltaT;
        if (nextT >= 0) {
          this.segmentProgress = nextT;
          remaining = 0;
        } else {
          const consumed = this.segmentProgress * segLen;
          remaining = Math.max(0, remaining - consumed);
          if (this.loop) {
            this.onWaypointReached?.(this.segmentIndex, a);
            this.segmentIndex =
              (this.segmentIndex - 1 + this.path.length) % this.path.length;
            this.segmentProgress = 1;
          } else if (this.segmentIndex > 0) {
            this.onWaypointReached?.(this.segmentIndex, a);
            this.segmentIndex -= 1;
            this.segmentProgress = 1;
          } else {
            this.onWaypointReached?.(0, a);
            this.segmentProgress = 0;
            this.stepSign = 1;
            this.turnAfterglow = 0.1;
          }
        }
      }
    }

    this.syncCoordinates();
  }

  private computeTurnWarning(effectiveSpeed?: number): number {
    if (this.loop || this.path.length < 2 || this.state !== 'patrol') {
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
    const spd =
      effectiveSpeed ??
      this.speed * getDifficultyConfig(this.lastDifficulty).enemyPatrolSpeedScale;
    const warnDist = Math.max(18, Math.min(34, spd * 0.42));
    const approach =
      distToTurnaround < warnDist
        ? Math.max(0, Math.min(1, 1 - distToTurnaround / warnDist))
        : 0;
    const afterglow = this.turnAfterglow > 0 ? (this.turnAfterglow / 0.1) * 0.45 : 0;
    return Math.max(approach, afterglow);
  }

  private steerTowardTarget(targetX: number): void {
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

  renderScene(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    options: {
      theme: ChapterTheme;
      difficulty: GameDifficulty;
      timeDilated: boolean;
      showPath: boolean;
      reducedMotion: boolean;
    },
  ): void {
    const { theme, difficulty, timeDilated, showPath, reducedMotion } = options;
    const diffCfg = getDifficultyConfig(difficulty);

    // 1. Inked Dimensions gradient wash
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, theme.bgTop);
    bgGrad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Drafted blueprint coordinate grid
    ctx.save();
    ctx.strokeStyle = theme.gridColor;
    ctx.lineWidth = 1;
    const step = 28;
    ctx.beginPath();
    for (let gx = 0; gx <= width; gx += step) {
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
    }
    for (let gy = 0; gy <= height; gy += step) {
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
    }
    ctx.stroke();

    // Architectural corner ticks
    ctx.strokeStyle = theme.inkSecondary;
    ctx.globalAlpha = 0.28;
    const tick = 10;
    ctx.beginPath();
    ctx.moveTo(8, 8 + tick);
    ctx.lineTo(8, 8);
    ctx.lineTo(8 + tick, 8);
    ctx.moveTo(width - 8 - tick, 8);
    ctx.lineTo(width - 8, 8);
    ctx.lineTo(width - 8, 8 + tick);
    ctx.moveTo(8, height - 8 - tick);
    ctx.lineTo(8, height - 8);
    ctx.lineTo(8 + tick, height - 8);
    ctx.moveTo(width - 8 - tick, height - 8);
    ctx.lineTo(width - 8, height - 8);
    ctx.lineTo(width - 8, height - 8 - tick);
    ctx.stroke();
    ctx.restore();

    // 3. Drafted platforms under horizontal path segments & patrol track
    if (this.path.length >= 2) {
      for (let i = 0; i < this.path.length - 1; i++) {
        const a = this.path[i];
        const b = this.path[i + 1];
        if (Math.abs(a.y - b.y) <= 2) {
          const minX = Math.min(a.x, b.x) - 18;
          const platW = Math.abs(b.x - a.x) + 36;
          ctx.save();
          ctx.fillStyle = theme.platformFill;
          ctx.strokeStyle = theme.platformStroke;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(minX, a.y, platW, 12, 3);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = theme.accent;
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(minX + 6, a.y + 3);
          ctx.lineTo(minX + platW - 6, a.y + 3);
          ctx.stroke();
          ctx.restore();
        }
      }

      if (showPath) {
        ctx.save();
        ctx.strokeStyle = theme.inkSecondary;
        ctx.globalAlpha = 0.42;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        this.path.forEach((pt, idx) => {
          const py = pt.y - this.radius;
          if (idx === 0) ctx.moveTo(pt.x, py);
          else ctx.lineTo(pt.x, py);
        });
        if (this.loop) {
          ctx.closePath();
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Waypoint diamonds
        this.path.forEach((pt, idx) => {
          const isActive = idx === this.segmentIndex;
          const py = pt.y - this.radius;
          ctx.fillStyle = isActive ? theme.accent : theme.inkSecondary;
          ctx.globalAlpha = isActive ? 0.9 : 0.5;
          ctx.beginPath();
          ctx.moveTo(pt.x, py - 4);
          ctx.lineTo(pt.x + 4, py);
          ctx.lineTo(pt.x, py + 4);
          ctx.lineTo(pt.x - 4, py);
          ctx.closePath();
          ctx.fill();
        });
        ctx.restore();
      }
    }

    // 4. Ink splatter & wake droplets
    for (const d of this.droplets) {
      const fade = Math.max(0, 1 - d.life / d.maxLife);
      ctx.save();
      ctx.globalAlpha = fade * 0.88;
      ctx.fillStyle =
        d.color === '#0F172A' && !theme.isLightBg ? '#090D16' : d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, Math.max(0.7, d.size * fade), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Render the Patrolling Ink-Blob according to its active state
    const er = this.radius;
    const t = reducedMotion ? 0 : this.simTime;

    if (this.state === 'dispersed') {
      const reformRatio = Math.min(
        1,
        this.stateElapsed / STATE_DURATIONS.dispersed,
      );
      if (reformRatio > 0.35) {
        const ghostAlpha = (reformRatio - 0.35) / 0.65;
        ctx.save();
        ctx.translate(this.x, this.centerY);
        ctx.globalAlpha = ghostAlpha * 0.65;
        ctx.strokeStyle = theme.hazardColor;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(0, 1, er * (0.65 + 0.35 * ghostAlpha), Math.PI, 0);
        ctx.lineTo(er * (0.65 + 0.35 * ghostAlpha), er - 1);
        ctx.lineTo(-er * (0.65 + 0.35 * ghostAlpha), er - 1);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
      return;
    }

    const turnWarn = this.turnWarnIntensity;
    const flickerWave =
      turnWarn > 0.01
        ? reducedMotion
          ? 0.72
          : 0.5 + 0.5 * Math.sin(t * 40)
        : 0;

    let stretchX = 1;
    let stretchY = 1;
    let bobY = 0;
    let jitterX = 0;

    if (this.state === 'patrol') {
      const pulse = Math.sin(t * 7.2);
      stretchX = 1 + pulse * 0.07;
      stretchY = 1 - pulse * 0.07;
      bobY = Math.abs(pulse) * 1.4;
      if (turnWarn > 0.01) {
        // Subtle compression brace as the blob nears the turnaround boundary
        stretchX += turnWarn * 0.06;
        stretchY -= turnWarn * 0.05;
      }
    } else if (this.state === 'jitter') {
      const twitch = Math.sin(t * 58);
      stretchX = 1.06 + twitch * 0.09;
      stretchY = 0.94 - twitch * 0.08;
      bobY = Math.abs(twitch) * 1.6;
      jitterX = reducedMotion ? 0 : Math.sin(t * 78) * 3.1;
    } else if (this.state === 'alert') {
      const pop = Math.sin(Math.min(1, this.stateElapsed / 0.2) * Math.PI);
      stretchX = 0.92 - pop * 0.06;
      stretchY = 1.12 + pop * 0.08;
      bobY = -pop * 3;
    } else if (this.state === 'telegraph') {
      stretchX = 1.24;
      stretchY = 0.76;
      bobY = er * 0.2;
      jitterX = reducedMotion ? 0 : (Math.random() - 0.5) * 2.8;
    } else if (this.state === 'lunge') {
      stretchX = 1.28;
      stretchY = 0.82;
      bobY = -1.2;
    } else if (this.state === 'recover') {
      const breath = Math.sin(t * 10) * 0.05;
      stretchX = 1.12 + breath;
      stretchY = 0.88 - breath;
      bobY = er * 0.1;
    }

    const ex = this.x + jitterX;
    const ey = this.centerY + bobY;

    ctx.save();
    ctx.translate(ex, ey);

    // Chronos Time Dilation ring
    if (timeDilated) {
      ctx.save();
      ctx.strokeStyle = 'rgba(129, 140, 248, 0.82)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 1, er + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle turnaround flicker warning cue near patrol path endpoints
    if (turnWarn > 0.01) {
      const flickerOpacity = turnWarn * (0.28 + 0.56 * flickerWave);
      ctx.save();
      ctx.globalAlpha = flickerOpacity;
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 1.4;
      const arcCenter = this.dir > 0 ? 0 : Math.PI;
      ctx.beginPath();
      ctx.arc(0, 0, er + 5.2, arcCenter - 0.65, arcCenter + 0.65);
      ctx.stroke();
      ctx.restore();
    }

    // State-specific outer aura / telegraph cues
    if (this.state === 'jitter') {
      ctx.save();
      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = 0.62 + 0.3 * Math.sin(t * 48);
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, er + 5.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (this.state === 'alert') {
      const ringProgress = Math.min(1, this.stateElapsed / STATE_DURATIONS.alert);
      ctx.save();
      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = (1 - ringProgress) * 0.9;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, er + 4 + ringProgress * 12, 0, Math.PI * 2);
      ctx.stroke();

      // Diegetic '!' diamond spark above blob
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = theme.accent;
      ctx.fillRect(-1.3, -er - 15, 2.6, 7);
      ctx.fillRect(-1.3, -er - 6, 2.6, 2.4);
      ctx.restore();
    } else if (this.state === 'telegraph') {
      ctx.save();
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.arc(0, 0, er + 6.5, 0, Math.PI * 2);
      ctx.stroke();

      // Forward lunge arrow cue
      ctx.fillStyle = '#FBBF24';
      const tipX = this.dir * (er + 13);
      ctx.beginPath();
      ctx.moveTo(tipX, 0);
      ctx.lineTo(tipX - this.dir * 6, -4);
      ctx.lineTo(tipX - this.dir * 6, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (this.state === 'lunge') {
      // Tapered ink streak behind lunging blob
      const streakGrad = ctx.createLinearGradient(
        -this.dir * (er * 2.8),
        0,
        0,
        0,
      );
      streakGrad.addColorStop(0, 'rgba(244, 63, 94, 0)');
      streakGrad.addColorStop(1, 'rgba(244, 63, 94, 0.55)');
      ctx.save();
      ctx.fillStyle = streakGrad;
      ctx.beginPath();
      ctx.moveTo(0, -er * 0.6);
      ctx.lineTo(-this.dir * (er * 2.8), 0);
      ctx.lineTo(0, er * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Contact shadow
    ctx.fillStyle = 'rgba(2, 6, 23, 0.28)';
    ctx.beginPath();
    ctx.ellipse(
      0,
      er - bobY,
      er * 0.94 * stretchX,
      3.2,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    ctx.scale(stretchX, stretchY);

    // Subtle body transparency flicker when about to turn around
    const bodyFlickerAlpha =
      turnWarn > 0.01 ? 1 - turnWarn * 0.24 * flickerWave : 1;

    // Outer hazard arc
    const strokeAccent =
      this.state === 'telegraph' || this.state === 'jitter'
        ? '#FBBF24'
        : this.state === 'lunge'
          ? '#FB7185'
          : timeDilated
            ? '#818CF8'
            : turnWarn > 0.01 && flickerWave > 0.58
              ? theme.accent
              : theme.hazardColor;
    ctx.strokeStyle = strokeAccent;
    ctx.lineWidth = this.state === 'lunge' ? 2.0 : 1.6;
    ctx.globalAlpha =
      this.state === 'recover'
        ? 0.35
        : turnWarn > 0.01
          ? 0.55 + 0.42 * flickerWave
          : 0.76;
    ctx.beginPath();
    ctx.arc(0, 0, er + 2.5, Math.PI, 0);
    ctx.stroke();
    ctx.globalAlpha = bodyFlickerAlpha;

    // Hard-mode protective crest spikes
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

    // Organic Ink-Blob dome silhouette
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

    // Subtle sheen on killable blobs
    if (diffCfg.inkEnemiesKillable) {
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.35)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, 1, er - 3, Math.PI * 1.25, Math.PI * 1.75);
      ctx.stroke();
    }

    // State-reactive expressive eyes
    ctx.globalAlpha = 1;
    const eyeOffsetX = this.dir * 3.4;
    if (this.state === 'lunge') {
      // Intense glowing predator visor eyes
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.ellipse(eyeOffsetX - 3.4, -1.5, 2.6, 1.5, this.dir * -0.25, 0, Math.PI * 2);
      ctx.ellipse(eyeOffsetX + 3.4, -1.5, 2.6, 1.5, this.dir * -0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.state === 'recover') {
      // Half-lidded cooldown eyes
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.ellipse(eyeOffsetX - 3.6, -1.0, 2.2, 1.0, 0, 0, Math.PI * 2);
      ctx.ellipse(eyeOffsetX + 3.6, -1.0, 2.2, 1.0, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const eyeR = this.state === 'alert' ? 2.6 : 2.2;
      ctx.fillStyle =
        this.state === 'telegraph' || (turnWarn > 0.01 && flickerWave > 0.55)
          ? '#FEF08A'
          : '#F8FAFC';
      ctx.beginPath();
      ctx.arc(eyeOffsetX - 3.6, -1.5, eyeR, 0, Math.PI * 2);
      ctx.arc(eyeOffsetX + 3.6, -1.5, eyeR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

export const PatrollingInkBlob: React.FC<PatrollingInkBlobProps> = ({
  path,
  speed = 74,
  radius = 14,
  loop = false,
  difficulty = 'normal',
  theme = 'vector_gorge',
  state: controlledState,
  targetPoint = null,
  alertRadius = 86,
  autoCycleStates = false,
  interactive = true,
  timeDilated = false,
  paused = false,
  showPath = true,
  width = 360,
  height = 180,
  ariaLabel = 'Patrolling Ink-Blob entity',
  className = '',
  onStateChange,
  onWaypointReached,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerTargetRef = useRef<EnemyWaypoint | null>(null);

  const resolvedPath =
    path && path.length >= 2 ? path : DEFAULT_PATH(width, height);
  const resolvedTheme = resolveInkedTheme(theme);

  const engineRef = useRef<PatrollingInkBlobEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new PatrollingInkBlobEngine({
      path: resolvedPath,
      speed,
      radius,
      loop,
      initialState: controlledState ?? 'patrol',
    });
  }

  const propsRef = useRef({
    difficulty,
    timeDilated,
    targetPoint,
    alertRadius,
    autoCycleStates,
    controlledState,
    paused,
    showPath,
    theme: resolvedTheme,
    width,
    height,
    speed,
    radius,
    loop,
    onStateChange,
    onWaypointReached,
  });
  propsRef.current = {
    difficulty,
    timeDilated,
    targetPoint,
    alertRadius,
    autoCycleStates,
    controlledState,
    paused,
    showPath,
    theme: resolvedTheme,
    width,
    height,
    speed,
    radius,
    loop,
    onStateChange,
    onWaypointReached,
  };

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.speed = speed;
    engine.radius = radius;
    engine.setPath(resolvedPath, loop);
  }, [resolvedPath, speed, radius, loop]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.onStateChange = onStateChange;
    engine.onWaypointReached = onWaypointReached;
  }, [onStateChange, onWaypointReached]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const cur = propsRef.current;
      const engine = engineRef.current;
      if (!engine) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || cur.width;
      const cssH = canvas.clientHeight || cur.height;
      const pxW = Math.max(1, Math.floor(cssW * dpr));
      const pxH = Math.max(1, Math.floor(cssH * dpr));
      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }

      if (!cur.paused) {
        const activeTarget = cur.targetPoint ?? pointerTargetRef.current;
        engine.update(dt, {
          difficulty: cur.difficulty,
          timeDilated: cur.timeDilated,
          targetPoint: activeTarget,
          alertRadius: cur.alertRadius,
          autoCycleStates: cur.autoCycleStates,
          controlledState: cur.controlledState,
        });
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      engine.renderScene(ctx, cssW, cssH, {
        theme: cur.theme,
        difficulty: cur.difficulty,
        timeDilated: cur.timeDilated,
        showPath: cur.showPath,
        reducedMotion: Boolean(prefersReducedMotion),
      });
      ctx.restore();
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerTargetRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerLeave = () => {
    pointerTargetRef.current = null;
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!interactive || controlledState) return;
    const engine = engineRef.current;
    if (!engine) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    if (Math.hypot(cx - engine.x, cy - engine.centerY) <= engine.radius + 18) {
      engine.disperse();
    }
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      role="img"
      aria-label={ariaLabel}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      className={`block rounded-xl border border-slate-700/60 ${interactive ? 'cursor-crosshair' : ''} ${className}`}
    />
  );
};

export default PatrollingInkBlob;
