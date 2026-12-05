import type {
  ChapterAbilities,
  ChapterDef,
  ChapterTheme,
  CheckpointDef,
  CollectibleDef,
  EnemyDef,
  HazardDef,
  JumpCrystalDef,
  LoreBeaconDef,
  NpcDef,
  PlatformDef,
  PowerUpDef,
  SwitchDef,
} from './types';

export interface StageBlueprintSpec {
  index: number;
  act: 1 | 2 | 3 | 4;
  stageKind: 'level' | 'trial' | 'domain';
  stageNumber: number;
  stageTotal: number;
  difficultyTier: string;
  visualArchetype: 0 | 1 | 2 | 3 | 5 | 6 | 7 | 8;
  roman: string;
  title: string;
  subtitle: string;
  atmosphere?: string;
  actLabel: string;
  trialRange: string;
  abilities: ChapterAbilities;
  theme: ChapterTheme;
  /** 0.0 (easiest in game) .. 1.0 (hardest endgame trial) */
  difficulty: number;
  /** Selects varied structural motif sequence */
  motifPattern: readonly SegmentKind[];
  startY?: number;
  isGreatAperture?: boolean;
  npc?: Omit<NpcDef, 'x' | 'y'>;
  introLore?: string;
  midLore?: string;
  endNpc?: Omit<NpcDef, 'x' | 'y'>;
}

export type SegmentKind =
  | 'steps'
  | 'bridge'
  | 'spring_tower'
  | 'sky_chasm'
  | 'moving_x'
  | 'moving_y'
  | 'switch_vault'
  | 'relay'
  | 'phase_stair'
  | 'hazard_deck'
  | 'vector_rail'
  | 'pulse_corridor'
  | 'sentinel_spire';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

/** Deterministic pseudo-random helper [0, 1) */
function seeded(seed: number, step: number): number {
  const x = Math.sin(seed * 12.9898 + step * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function buildStageFromSpec(spec: StageBlueprintSpec): ChapterDef {
  const d = clamp(spec.difficulty, 0, 1);
  const actTag =
    spec.act === 1 ? 'a1' : spec.act === 2 ? 'a2' : spec.act === 3 ? 'a3' : 'a4';
  const kindTag =
    spec.stageKind === 'level' ? 'l' : spec.stageKind === 'trial' ? 't' : 'd';
  const pfx = `${actTag}_${kindTag}${spec.stageNumber}`;

  const platforms: PlatformDef[] = [];
  const switches: SwitchDef[] = [];
  const hazards: HazardDef[] = [];
  const enemies: EnemyDef[] = [];
  const collectibles: CollectibleDef[] = [];
  const powerUps: PowerUpDef[] = [];
  const jumpCrystals: JumpCrystalDef[] = [];
  const checkpoints: CheckpointDef[] = [];
  const npcs: NpcDef[] = [];
  const loreBeacons: LoreBeaconDef[] = [];

  let uid = 0;
  const nextId = (tag: string) => `${pfx}_${tag}_${++uid}`;

  // Physics-safe difficulty parameters
  // Dot single jump: height 111px, horizontal 244px; double jump: height ~208px, horizontal ~450px; spring: height 238px
  const jumpGap = Math.round(
    lerp(88, spec.abilities.doubleJump ? 156 : 138, d),
  );
  const platW = Math.round(lerp(185, 108, d));
  const moveSpeed = Number(lerp(1.28, 2.82, d).toFixed(2));
  const dissolveDur = Number(lerp(1.24, 0.54, d).toFixed(2));
  const spikeW = Math.round(lerp(42, 68, d));
  const patrolBaseSpeed = Math.round(lerp(66, 162, d));

  let curX = 20;
  let curY = spec.startY ?? Math.round(lerp(560, 650, d));
  let minY = curY - 120;
  let maxY = curY + 120;

  const trackY = (y: number) => {
    if (y - 160 < minY) minY = y - 160;
    if (y + 210 > maxY) maxY = y + 210;
  };

  // 1. Start Pad
  const startW = Math.round(lerp(340, 290, d));
  platforms.push({
    id: nextId('start'),
    x: curX,
    y: curY,
    w: startW,
    h: 42,
    kind: 'solid',
  });
  if (spec.stageNumber % 2 === 1) {
    platforms.push({
      id: nextId('ink_start'),
      x: curX + startW - 108,
      y: curY - 10,
      w: 88,
      h: 10,
      kind: 'ink_pool',
    });
  } else {
    platforms.push({
      id: nextId('water_start'),
      x: curX + startW - 108,
      y: curY - 10,
      w: 88,
      h: 10,
      kind: 'water_pool',
    });
  }

  const spawn = { x: curX + 80, y: curY - 40 };

  collectibles.push(
    { id: nextId('coin'), x: curX + startW - 95, y: curY - 30, kind: 'coin', points: 10 },
    { id: nextId('coin'), x: curX + startW - 55, y: curY - 30, kind: 'coin', points: 10 },
  );

  if (spec.npc) {
    npcs.push({
      ...spec.npc,
      x: curX + 165,
      y: curY,
    });
  }
  if (spec.introLore) {
    loreBeacons.push({
      id: nextId('lore_intro'),
      x: curX + 115,
      y: curY,
      text: spec.introLore,
    });
  }

  trackY(curY);
  curX += startW;

  let cpCount = 0;
  let lumenCount = 0;
  const maxLumens = 4;

  const maybeAddLumen = (x: number, y: number, force = false) => {
    if (lumenCount < maxLumens && (force || lumenCount < 3)) {
      lumenCount += 1;
      collectibles.push({
        id: `lumen_${pfx}_${lumenCount}`,
        x,
        y,
        kind: 'lumen',
        points: 100,
      });
    } else {
      collectibles.push({
        id: nextId('prism'),
        x,
        y,
        kind: 'prism',
        points: 25,
      });
    }
  };

  const allowInkEnemies = !(spec.act === 1 && spec.stageNumber <= 5);

  // Build segments along motifPattern
  spec.motifPattern.forEach((seg, segIdx) => {
    const r = seeded(spec.index + 1, segIdx + 1);
    const shouldAddCp =
      segIdx === Math.floor(spec.motifPattern.length / 2) - 1 ||
      segIdx === spec.motifPattern.length - 2;

    switch (seg) {
      case 'steps': {
        const count = 2 + (d > 0.45 ? 1 : 0);
        for (let i = 0; i < count; i++) {
          const gap = Math.round(jumpGap * (0.82 + 0.22 * seeded(spec.index + 3, i)));
          const dy =
            i % 2 === 0
              ? -Math.round(lerp(28, 62, r))
              : Math.round(lerp(18, 45, r)) * (curY > 360 ? -1 : 1);
          curX += gap;
          curY = clamp(curY + dy, 210, 670);
          trackY(curY);

          const baseW = Math.round(platW * (0.95 - i * 0.06));
          const useUnstable = d > 0.22 && i === count - 1;
          const placePatrol =
            allowInkEnemies &&
            spec.index >= 1 &&
            !useUnstable &&
            i === 0 &&
            (segIdx === 0 || (d > 0.4 && segIdx >= 2));
          const w = placePatrol ? Math.max(baseW, 206) : baseW;
          platforms.push({
            id: nextId('step'),
            x: curX,
            y: curY,
            w,
            h: useUnstable ? 22 : 26,
            kind: useUnstable ? 'unstable_ink' : 'solid',
            ...(useUnstable ? { dissolveDuration: dissolveDur } : {}),
            ...(!useUnstable && i === 0 && !placePatrol
              ? { surface: spec.index % 2 === 0 ? 'ink' : 'water' }
              : {}),
          });

          if (placePatrol) {
            const pMin = curX + 26;
            const pMax = curX + w - 26;
            enemies.push({
              id: nextId('ink_blob'),
              kind: 'ink_blob',
              x: Math.round(curX + w * 0.5),
              y: curY,
              minX: pMin,
              maxX: pMax,
              speed: patrolBaseSpeed,
              radius: 13,
              path: [
                { x: pMin, y: curY },
                { x: pMax, y: curY },
              ],
            });
            collectibles.push({
              id: nextId('coin'),
              x: curX + w * 0.5,
              y: curY - 56,
              kind: 'coin',
              points: 10,
            });
          } else if (i === 0) {
            collectibles.push({
              id: nextId('coin'),
              x: curX + w * 0.5,
              y: curY - 32,
              kind: 'coin',
              points: 10,
            });
          } else if (i === count - 1) {
            maybeAddLumen(curX + w * 0.5, curY - 52);
          }
          curX += w;
        }
        break;
      }

      case 'bridge': {
        curX += Math.round(jumpGap * 0.85);
        curY = clamp(curY - Math.round(lerp(10, 42, r)), 230, 670);
        trackY(curY);

        const anchorW = 200;
        const bridgeW = 135;
        const extendX = Math.round(lerp(125, 145, d));
        const bridgeId = nextId('bridge');

        platforms.push({
          id: nextId('br_anchor'),
          x: curX,
          y: curY,
          w: anchorW,
          h: 28,
          kind: 'solid',
        });
        platforms.push({
          id: bridgeId,
          x: curX + anchorW - 85,
          y: curY + 4,
          w: bridgeW,
          h: 20,
          kind: 'bridge',
          activeOffsetX: extendX,
          activeOffsetY: -12,
        });
        switches.push({
          id: nextId('plate'),
          x: curX + anchorW - 42,
          y: curY,
          targetPlatformId: bridgeId,
          kind: 'trigger_plate',
          label: 'Span Plate',
        });
        if (allowInkEnemies && d > 0.28 && segIdx % 2 === 1) {
          const pMin = curX + 24;
          const pMax = curX + 116;
          enemies.push({
            id: nextId('ink_blob'),
            kind: 'ink_blob',
            x: curX + 74,
            y: curY,
            minX: pMin,
            maxX: pMax,
            speed: Math.round(patrolBaseSpeed * 0.92),
            radius: 13,
            path: [
              { x: pMin, y: curY },
              { x: pMax, y: curY },
            ],
          });
        }
        collectibles.push(
          {
            id: nextId('coin'),
            x: curX + anchorW + extendX * 0.45,
            y: curY - 36,
            kind: 'coin',
            points: 10,
          },
          {
            id: nextId('coin'),
            x: curX + anchorW + extendX * 0.8,
            y: curY - 36,
            kind: 'coin',
            points: 10,
          },
        );
        curX += anchorW + extendX + 55;
        curY = clamp(curY - 12, 220, 670);
        break;
      }

      case 'spring_tower': {
        curX += Math.round(jumpGap * 0.85);
        trackY(curY);
        const addTowerSentinel =
          allowInkEnemies &&
          spec.index >= 1 &&
          (segIdx % 2 === 0 || enemies.length === 0);
        const baseW = addTowerSentinel ? 228 : 175;
        platforms.push({
          id: nextId('sp_base'),
          x: curX,
          y: curY,
          w: baseW,
          h: 28,
          kind: 'solid',
        });
        if (addTowerSentinel) {
          const pMin = curX + 24;
          const pMax = curX + baseW - 88;
          enemies.push({
            id: nextId('ink_blob'),
            kind: 'ink_blob',
            x: curX + 78,
            y: curY,
            minX: pMin,
            maxX: pMax,
            speed: Math.round(patrolBaseSpeed * 0.95),
            radius: 13,
            path: [
              { x: pMin, y: curY },
              { x: Math.round((pMin + pMax) * 0.5), y: curY },
              { x: pMax, y: curY },
            ],
          });
        }
        platforms.push({
          id: nextId('spring'),
          x: curX + baseW - 68,
          y: curY - 14,
          w: 50,
          h: 14,
          kind: 'spring',
        });

        const rise = Math.round(lerp(128, 162, d));
        const topGap = Math.round(lerp(75, 130, d));
        const topY = clamp(curY - rise, 195, 620);
        trackY(topY);

        maybeAddLumen(curX + baseW + topGap * 0.45, topY - 46);
        if (spec.abilities.doubleJump && d > 0.4) {
          jumpCrystals.push({
            id: nextId('jc_sp'),
            x: curX + baseW + topGap * 0.5,
            y: topY + 24,
          });
        }

        curX += baseW + topGap;
        curY = topY;
        const landW = Math.round(platW * 1.1);
        const topKind =
          spec.abilities.phaseShift && d > 0.32
            ? segIdx % 2 === 0
              ? 'phase_a'
              : 'phase_b'
            : 'solid';
        platforms.push({
          id: nextId('sp_top'),
          x: curX,
          y: curY,
          w: landW,
          h: 26,
          kind: topKind,
        });
        curX += landW;
        break;
      }

      case 'phase_stair': {
        const count = spec.abilities.phaseShift ? 3 + (d > 0.6 ? 1 : 0) : 3;
        for (let i = 0; i < count; i++) {
          const gap = Math.round(jumpGap * (0.9 + 0.14 * r));
          const dy = i % 2 === 0 ? -Math.round(lerp(34, 58, r)) : -Math.round(lerp(18, 44, r));
          curX += gap;
          curY = clamp(curY + dy, 200, 670);
          trackY(curY);

          const w = Math.round(lerp(150, 114, d));
          const kind = spec.abilities.phaseShift
            ? i % 2 === 0
              ? 'phase_a'
              : 'phase_b'
            : i === 1
              ? 'crumble'
              : 'solid';
          platforms.push({
            id: nextId('ph'),
            x: curX,
            y: curY,
            w,
            h: 24,
            kind,
          });

          if (i === 1) {
            maybeAddLumen(curX + w * 0.5, curY - 54);
          } else {
            collectibles.push({
              id: nextId('prism'),
              x: curX + w * 0.5,
              y: curY - 34,
              kind: 'prism',
              points: 25,
            });
          }
          if (i === 0 && segIdx % 2 === 1) {
            powerUps.push({
              id: nextId('pu'),
              x: curX + w * 0.5,
              y: curY - 38,
              kind: spec.index % 2 === 0 ? 'beacon' : 'feather',
              duration: spec.index % 2 === 0 ? 12 : 10,
            });
          }
          curX += w;
        }
        break;
      }

      case 'sky_chasm': {
        if (!spec.abilities.doubleJump) {
          // Fallback safe stepping stones if double jump is disabled
          curX += Math.round(jumpGap * 0.9);
          const w = Math.round(platW);
          platforms.push({
            id: nextId('nochasm'),
            x: curX,
            y: curY - 24,
            w,
            h: 26,
            kind: 'solid',
          });
          curY -= 24;
          curX += w;
          break;
        }

        const crystals = d > 0.7 ? 3 : d > 0.35 ? 2 : 1;
        const crystalStep = Math.round(lerp(135, 162, d));
        const startGap = Math.round(lerp(115, 145, d));

        curX += startGap;
        for (let c = 0; c < crystals; c++) {
          const cy = clamp(curY - 42 - c * 18, 210, 620);
          jumpCrystals.push({
            id: nextId('jc'),
            x: curX,
            y: cy,
          });
          if (c === Math.floor(crystals / 2)) {
            maybeAddLumen(curX, cy - 58);
          }
          curX += crystalStep;
          curY = clamp(cy + 30, 210, 660);
        }

        trackY(curY);
        const landW = Math.round(lerp(165, 118, d));
        const landKind =
          spec.abilities.phaseShift && d > 0.45
            ? segIdx % 2 === 0
              ? 'phase_b'
              : 'phase_a'
            : d > 0.55
              ? 'unstable_ink'
              : 'solid';
        platforms.push({
          id: nextId('dc_land'),
          x: curX,
          y: curY,
          w: landW,
          h: landKind === 'unstable_ink' ? 22 : 26,
          kind: landKind,
          ...(landKind === 'unstable_ink' ? { dissolveDuration: dissolveDur } : {}),
        });
        curX += landW;
        break;
      }

      case 'moving_x': {
        const moveX = Math.round(lerp(56, 86, d));
        const enterGap = Math.round(lerp(95, 130, d));
        curX += enterGap + Math.round(moveX * 0.5);
        curY = clamp(curY - Math.round(lerp(10, 35, r)), 215, 665);
        trackY(curY);

        const mw = Math.round(lerp(130, 104, d));
        platforms.push({
          id: nextId('mvx'),
          x: curX,
          y: curY,
          w: mw,
          h: 22,
          kind: 'moving',
          moveX,
          speed: moveSpeed,
        });
        collectibles.push({
          id: nextId('prism'),
          x: curX + mw * 0.5,
          y: curY - 44,
          kind: 'prism',
          points: 25,
        });
        if (segIdx % 2 === 0) {
          powerUps.push({
            id: nextId('pu'),
            x: curX + mw * 0.5,
            y: curY - 82,
            kind: 'magnet',
            duration: 10,
          });
        }
        curX += mw + Math.round(moveX * 0.5) + Math.round(lerp(18, 42, d));
        break;
      }

      case 'moving_y': {
        const moveY = -Math.round(lerp(58, 92, d));
        curX += Math.round(jumpGap * 0.9);
        trackY(curY + moveY);

        const mw = Math.round(lerp(132, 108, d));
        platforms.push({
          id: nextId('mvy'),
          x: curX,
          y: curY,
          w: mw,
          h: 22,
          kind: 'moving',
          moveY,
          speed: moveSpeed,
        });
        maybeAddLumen(curX + mw * 0.5, curY + moveY - 48);
        curX += mw;
        curY = clamp(curY + Math.round(moveY * 0.72), 200, 650);
        break;
      }

      case 'relay': {
        const count = 2 + (d > 0.5 ? 1 : 0);
        for (let i = 0; i < count; i++) {
          const gap = Math.round(jumpGap * (0.86 + 0.12 * i));
          curX += gap;
          curY = clamp(curY + (i % 2 === 0 ? -26 : 18), 210, 665);
          trackY(curY);
          const w = Math.round(lerp(136, 98, d));
          const useUnstable = i % 2 === 0;
          platforms.push({
            id: nextId('rel'),
            x: curX,
            y: curY,
            w,
            h: 22,
            kind: useUnstable ? 'unstable_ink' : 'crumble',
            ...(useUnstable ? { dissolveDuration: dissolveDur } : {}),
          });
          if (i === 0 && segIdx % 2 === 1 && d > 0.32) {
            powerUps.push({
              id: nextId('pu'),
              x: curX + w * 0.5,
              y: curY - 40,
              kind: 'time_dilation',
              duration: 5,
            });
          } else if (i === 1) {
            collectibles.push({
              id: nextId('coin'),
              x: curX + w * 0.5,
              y: curY - 34,
              kind: 'coin',
              points: 10,
            });
          }
          curX += w;
        }
        break;
      }

      case 'hazard_deck':
      case 'switch_vault': {
        curX += Math.round(jumpGap * 0.88);
        curY = clamp(curY + Math.round(lerp(-18, 28, r)), 240, 670);
        trackY(curY);

        const addDeckSentinel =
          allowInkEnemies &&
          spec.index >= 1 &&
          (seg === 'hazard_deck' || enemies.length === 0 || d > 0.45);
        const deckW =
          seg === 'switch_vault'
            ? addDeckSentinel
              ? 392
              : 300
            : addDeckSentinel
              ? 348
              : 270;
        const deckX = curX;
        platforms.push({
          id: nextId('deck'),
          x: deckX,
          y: curY,
          w: deckW,
          h: 30,
          kind: 'solid',
        });

        if (segIdx % 2 === 0) {
          platforms.push({
            id: nextId('pool'),
            x: deckX + 24,
            y: curY - 10,
            w: 96,
            h: 10,
            kind: spec.index % 2 === 0 ? 'ink_pool' : 'water_pool',
          });
        }

        // Checkpoint safely at entry of deck
        if (shouldAddCp || cpCount === 0) {
          cpCount += 1;
          checkpoints.push({
            id: nextId('cp'),
            x: deckX + 46,
            y: curY,
          });
        }

        // Power-up before hazard (rotates through all 8 power-up types)
        const deckKinds = [
          'invincible',
          'speed',
          'shield',
          'time_dilation',
          'void_blink',
          'feather',
          'magnet',
          'beacon',
        ] as const;
        const deckKind = deckKinds[(segIdx + spec.index) % deckKinds.length];
        powerUps.push({
          id: nextId('pu'),
          x: deckX + 86,
          y: curY - 38,
          kind: deckKind,
          duration:
            deckKind === 'beacon'
              ? 12
              : deckKind === 'magnet' ||
                  deckKind === 'feather' ||
                  deckKind === 'shield'
                ? 10
                : deckKind === 'time_dilation'
                  ? 5
                  : deckKind === 'void_blink'
                    ? 0
                    : 8,
        });

        // Floor hazard well separated from checkpoint & gate
        hazards.push({
          id: nextId('hz'),
          x: deckX + 122,
          y: curY - 18,
          w: spikeW,
          h: 18,
          direction: 'up',
        });

        if (seg === 'switch_vault') {
          const gateId = nextId('gate');
          const gateX = deckX + 234;
          platforms.push({
            id: gateId,
            x: gateX,
            y: curY - 124,
            w: 22,
            h: 124,
            kind: 'gate',
            activeOffsetX: 0,
            activeOffsetY: -120,
          });
          if (addDeckSentinel) {
            const pMin = gateX + 46;
            const pMax = deckX + deckW - 22;
            const useRift = spec.act === 4 && segIdx % 2 === 0;
            enemies.push({
              id: nextId(useRift ? 'rift_stalker' : 'ink_blob'),
              kind: useRift ? 'rift_stalker' : 'ink_blob',
              x: Math.round((pMin + pMax) * 0.5),
              y: curY,
              minX: pMin,
              maxX: pMax,
              speed: patrolBaseSpeed,
              ...(useRift
                ? { dashSpeed: Math.round(patrolBaseSpeed * 1.85) }
                : {}),
              radius: useRift ? 14 : 13,
              path: [
                { x: pMin, y: curY },
                { x: Math.round((pMin + pMax) * 0.5), y: curY },
                { x: pMax, y: curY },
              ],
            });
          }

          // Elevated switch perch cleanly reachable above deck entry
          const perchX = deckX + 40;
          const perchY = curY - 82;
          platforms.push({
            id: nextId('perch'),
            x: perchX,
            y: perchY,
            w: 112,
            h: 20,
            kind: spec.abilities.phaseShift && d > 0.35 ? 'phase_a' : 'solid',
          });
          switches.push({
            id: nextId('sw'),
            x: perchX + 56,
            y: perchY,
            targetPlatformId: gateId,
            kind: 'switch',
            label:
              spec.act === 4
                ? 'Continuum Seal'
                : spec.act === 3
                  ? 'Tesseract Lock'
                  : 'Vault Seal',
          });
          maybeAddLumen(perchX + 26, perchY - 46);
        } else {
          if (addDeckSentinel) {
            const pMin = deckX + 122 + spikeW + 26;
            const pMax = deckX + deckW - 22;
            const useRift = spec.act === 4 && segIdx % 2 === 0;
            enemies.push({
              id: nextId(useRift ? 'rift_stalker' : 'ink_blob'),
              kind: useRift ? 'rift_stalker' : 'ink_blob',
              x: Math.round((pMin + pMax) * 0.5),
              y: curY,
              minX: pMin,
              maxX: pMax,
              speed: patrolBaseSpeed,
              ...(useRift
                ? { dashSpeed: Math.round(patrolBaseSpeed * 1.85) }
                : {}),
              radius: useRift ? 14 : 13,
              path: [
                { x: pMin, y: curY },
                { x: Math.round((pMin + pMax) * 0.5), y: curY },
                { x: pMax, y: curY },
              ],
            });
          }
          collectibles.push({
            id: nextId('prism'),
            x: deckX + 122 + spikeW * 0.5,
            y: curY - 62,
            kind: 'prism',
            points: 25,
          });
        }

        if (spec.midLore && segIdx === 2) {
          loreBeacons.push({
            id: nextId('lore_mid'),
            x: deckX + 64,
            y: curY,
            text: spec.midLore,
          });
        }

        curX += deckW;
        break;
      }

      case 'vector_rail': {
        curX += Math.round(jumpGap * 0.86);
        curY = clamp(curY - Math.round(lerp(12, 36, r)), 230, 660);
        trackY(curY);

        const rail1W = Math.round(lerp(174, 146, d));
        const belt1Speed =
          (segIdx % 2 === 0 ? 1 : -1) * Math.round(lerp(122, 174, d));
        platforms.push({
          id: nextId('conv1'),
          x: curX,
          y: curY,
          w: rail1W,
          h: 24,
          kind: 'conveyor',
          conveyorSpeed: belt1Speed,
        });
        collectibles.push(
          {
            id: nextId('coin'),
            x: curX + rail1W * 0.35,
            y: curY - 34,
            kind: 'coin',
            points: 10,
          },
          {
            id: nextId('coin'),
            x: curX + rail1W * 0.68,
            y: curY - 34,
            kind: 'coin',
            points: 10,
          },
        );
        const gapBeforeRail2 = Math.round(jumpGap * 0.86);
        if (spec.act === 4 && (segIdx % 2 === 0 || spec.stageNumber % 2 === 1)) {
          hazards.push({
            id: nextId('ink_warp'),
            kind: 'ink_warp',
            x: curX + rail1W + Math.round(gapBeforeRail2 * 0.5) - 16,
            y: curY - 46,
            w: 32,
            h: 32,
            direction: 'up',
            radius: 16,
            cooldown: 2.4,
            warpRadius: 460,
            phaseOffset: Number((r * 3.1).toFixed(2)),
          });
        }
        curX += rail1W + gapBeforeRail2;
        curY = clamp(curY - Math.round(lerp(8, 28, r)), 220, 650);
        trackY(curY);

        const rail2W = Math.round(lerp(215, 188, d));
        const belt2Speed = -belt1Speed;
        platforms.push({
          id: nextId('conv2'),
          x: curX,
          y: curY,
          w: rail2W,
          h: 24,
          kind: 'conveyor',
          conveyorSpeed: belt2Speed,
        });

        // Oscillating Dimensional Saw-Orb along a track slightly above rail 2
        const sawSpan = Math.max(66, rail2W - 76);
        const sawStartX = curX + 36;
        hazards.push({
          id: nextId('saw'),
          x: sawStartX,
          y: curY - 32,
          w: 26,
          h: 26,
          direction: 'up',
          kind: 'saw_orb',
          moveX: sawSpan,
          moveY: 0,
          speed: Number(lerp(1.55, 2.2, d).toFixed(2)),
          radius: 13,
          phaseOffset: Number((r * 2.1).toFixed(2)),
        });

        maybeAddLumen(curX + rail2W * 0.5, curY - 82);
        if (spec.midLore && segIdx === 2) {
          loreBeacons.push({
            id: nextId('lore_mid'),
            x: curX + 26,
            y: curY,
            text: spec.midLore,
          });
        }
        curX += rail2W;
        break;
      }

      case 'pulse_corridor': {
        curX += Math.round(jumpGap * 0.86);
        curY = clamp(curY + Math.round(lerp(-18, 22, r)), 240, 665);
        trackY(curY);

        const deckW = Math.round(lerp(368, 336, d));
        const deckX = curX;
        platforms.push({
          id: nextId('pcorr'),
          x: deckX,
          y: curY,
          w: deckW,
          h: 28,
          kind: 'solid',
        });

        if (shouldAddCp || cpCount === 0) {
          cpCount += 1;
          checkpoints.push({
            id: nextId('cp'),
            x: deckX + 40,
            y: curY,
          });
        }

        const corrPowerKinds = [
          'time_dilation',
          'void_blink',
          'shield',
          'invincible',
        ] as const;
        const corrKind =
          corrPowerKinds[(segIdx + spec.index) % corrPowerKinds.length];
        powerUps.push({
          id: nextId('pu'),
          x: deckX + 92,
          y: curY - 38,
          kind: corrKind,
          duration:
            corrKind === 'void_blink'
              ? 0
              : corrKind === 'time_dilation'
                ? 5
                : corrKind === 'shield'
                  ? 10
                  : 8,
        });

        // Cyclic Pulse Barrier gate mid-corridor
        const gateX = deckX + Math.round(deckW * 0.44);
        hazards.push({
          id: nextId('pulse'),
          x: gateX,
          y: curY - 108,
          w: 16,
          h: 108,
          direction: 'up',
          kind: 'pulse_barrier',
          cycleDuration: Number(lerp(2.7, 2.1, d).toFixed(2)),
          activeDuration: Number(lerp(0.95, 1.15, d).toFixed(2)),
          phaseOffset: Number((r * 1.4).toFixed(2)),
        });

        if (spec.act === 4 && segIdx >= 1) {
          hazards.push({
            id: nextId('ink_warp'),
            kind: 'ink_warp',
            x: gateX + 58,
            y: curY - 52,
            w: 32,
            h: 32,
            direction: 'up',
            radius: 16,
            cooldown: 2.4,
            warpRadius: 460,
            phaseOffset: Number((r * 4.2).toFixed(2)),
          });
        }

        // Far-side Rift Stalker predator
        const pMin = gateX + 42;
        const pMax = deckX + deckW - 22;
        enemies.push({
          id: nextId('rift_stalker'),
          kind: 'rift_stalker',
          x: Math.round((pMin + pMax) * 0.5),
          y: curY,
          minX: pMin,
          maxX: pMax,
          speed: patrolBaseSpeed,
          dashSpeed: Math.round(patrolBaseSpeed * 1.85),
          radius: 14,
          path: [
            { x: pMin, y: curY },
            { x: pMax, y: curY },
          ],
        });

        collectibles.push({
          id: nextId('prism'),
          x: gateX + 8,
          y: curY - 126,
          kind: 'prism',
          points: 25,
        });

        if (spec.midLore && segIdx === 2) {
          loreBeacons.push({
            id: nextId('lore_mid'),
            x: deckX + 64,
            y: curY,
            text: spec.midLore,
          });
        }

        curX += deckW;
        break;
      }

      case 'sentinel_spire': {
        curX += Math.round(jumpGap * 0.86);
        curY = clamp(curY - 18, 250, 665);
        trackY(curY);

        const baseW = 148;
        platforms.push({
          id: nextId('sp_entry'),
          x: curX,
          y: curY,
          w: baseW,
          h: 24,
          kind: spec.abilities.phaseShift && segIdx % 2 === 1 ? 'phase_a' : 'solid',
        });

        const riseY = clamp(curY - Math.round(lerp(64, 88, d)), 210, 600);
        const midX = curX + baseW + Math.round(lerp(72, 102, d));
        trackY(riseY);

        if (spec.abilities.doubleJump) {
          jumpCrystals.push({
            id: nextId('jc_sent'),
            x: curX + baseW + Math.round(lerp(36, 50, d)),
            y: curY - 38,
          });
        }

        // Hovering Void Sentinel guarding the upper crystal airspace
        const sentX1 = curX + baseW - 10;
        const sentX2 = midX + 128;
        const sentY1 = riseY - 76;
        const sentY2 = riseY - 102;
        enemies.push({
          id: nextId('void_sentinel'),
          kind: 'void_sentinel',
          x: Math.round((sentX1 + sentX2) * 0.5),
          y: sentY1,
          minX: sentX1,
          maxX: sentX2,
          speed: Math.round(patrolBaseSpeed * 0.88),
          radius: 15,
          loop: true,
          path: [
            { x: sentX1, y: sentY1 },
            { x: sentX2, y: sentY2 },
          ],
        });

        const upperW = Math.round(lerp(178, 146, d));
        platforms.push({
          id: nextId('sp_crest'),
          x: midX,
          y: riseY,
          w: upperW,
          h: 24,
          kind: spec.abilities.phaseShift && segIdx % 2 === 1 ? 'phase_b' : 'solid',
        });

        // Vertical Saw-Orb guard on the far edge of the crest
        hazards.push({
          id: nextId('saw_v'),
          x: midX + upperW - 42,
          y: riseY - 82,
          w: 24,
          h: 24,
          direction: 'up',
          kind: 'saw_orb',
          moveX: 0,
          moveY: 56,
          speed: Number(lerp(1.65, 2.25, d).toFixed(2)),
          radius: 12,
          phaseOffset: Number((r * 2.7).toFixed(2)),
        });

        maybeAddLumen(midX + upperW * 0.42, riseY - 56);
        curX = midX + upperW;
        curY = riseY;
        break;
      }
    }
  });

  // Final Portal Plaza (wide solid floor, optional gate/Monarch)
  curX += Math.round(jumpGap * 0.88);
  curY = clamp(curY - 18, 220, 640);
  trackY(curY);

  const hasEndNpc = Boolean(spec.endNpc);
  const endW = hasEndNpc ? 390 : 270;
  platforms.push({
    id: nextId('end'),
    x: curX,
    y: curY,
    w: endW,
    h: 42,
    kind: 'solid',
  });

  if (cpCount < 2) {
    checkpoints.push({
      id: nextId('cp_end'),
      x: curX + 45,
      y: curY,
    });
  }

  if (lumenCount < 4) {
    maybeAddLumen(curX + 95, curY - 58, true);
  }

  if (spec.endNpc) {
    npcs.push({
      ...spec.endNpc,
      x: curX + 215,
      y: curY,
    });
  }

  const portal = {
    x: curX + endW - 72,
    y: curY - 74,
    ...(spec.isGreatAperture ? { isGreatAperture: true } : {}),
  };

  const worldWidth = curX + endW + 110;
  const worldHeight = Math.max(760, maxY + 80);

  return {
    index: spec.index,
    act: spec.act,
    stageKind: spec.stageKind,
    stageNumber: spec.stageNumber,
    stageTotal: spec.stageTotal,
    difficultyTier: spec.difficultyTier,
    visualArchetype: spec.visualArchetype,
    roman: spec.roman,
    title: spec.title,
    subtitle: spec.subtitle,
    atmosphere:
      spec.atmosphere ||
      'Step across suspended geometry as shifting ink and light guide the way.',
    actLabel: spec.actLabel,
    trialRange: spec.trialRange,
    worldWidth,
    worldHeight,
    spawn,
    portal,
    abilities: spec.abilities,
    theme: spec.theme,
    platforms,
    switches,
    hazards,
    enemies,
    collectibles,
    powerUps,
    jumpCrystals,
    checkpoints,
    npcs,
    loreBeacons,
  };
}
