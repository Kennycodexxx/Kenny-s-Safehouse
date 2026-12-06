import type { InkBlob } from './InkBlob';
import type { ChapterDef, ChapterTheme, PlatformDef } from './types';

export interface HintGuideContext {
  chapter: ChapterDef;
  dotX: number;
  dotY: number;
  dotRadius: number;
  isPlaneB: boolean;
  platPos: Map<string, { x: number; y: number }>;
  switchActivated: Map<string, boolean>;
  crumbleMap: Map<string, { triggeredAt: number | null; brokenAt: number | null }>;
  unstableInkMap: Map<string, { integrity: number; dissolvedAt: number | null }>;
  inkBlobs: InkBlob[];
  simTime: number;
}

export interface HintStep {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  arcLift: number;
  color: string;
  targetKind: 'platform' | 'switch' | 'crystal' | 'spring' | 'portal';
  cueLabel?: string;
  targetPlatform?: {
    x: number;
    y: number;
    w: number;
    h: number;
    kind: PlatformDef['kind'];
    phasedOut: boolean;
  };
}

interface NavNode {
  def: PlatformDef;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  phasedOut: boolean;
  requiredPlane?: 'A' | 'B';
}

function getArcColor(
  accent: string,
  requiredPlane?: 'A' | 'B',
  kind?: HintStep['targetKind'],
): string {
  if (requiredPlane === 'A') return '#38BDF8';
  if (requiredPlane === 'B') return '#FB923C';
  if (kind === 'switch') return '#10B981';
  if (kind === 'crystal') return '#38BDF8';
  if (kind === 'spring') return '#34D399';
  return accent;
}

function getHazardClearanceLift(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  chapter: ChapterDef,
  inkBlobs: InkBlob[],
): { lift: number; clearsBlob: boolean; clearsSpike: boolean } {
  const minX = Math.min(ax, bx) - 20;
  const maxX = Math.max(ax, bx) + 20;
  const baseMidY = (ay + by) * 0.5;
  let requiredPeakY = baseMidY - Math.max(38, Math.min(92, Math.abs(bx - ax) * 0.32));
  let clearsBlob = false;
  let clearsSpike = false;

  for (const hz of chapter.hazards) {
    const hzCenter = hz.x + hz.w * 0.5;
    if (hzCenter >= minX && hzCenter <= maxX && Math.abs(hz.y - Math.max(ay, by)) < 110) {
      requiredPeakY = Math.min(requiredPeakY, hz.y - 54);
      clearsSpike = true;
    }
  }

  for (const blob of inkBlobs) {
    if (!blob.alive) continue;
    if (blob.x >= minX && blob.x <= maxX && Math.abs(blob.y - Math.max(ay, by)) < 110) {
      requiredPeakY = Math.min(requiredPeakY, blob.centerY - blob.radius - 48);
      clearsBlob = true;
    }
  }

  const lift = Math.max(34, Math.min(145, baseMidY - requiredPeakY));
  return { lift, clearsBlob, clearsSpike };
}

export function computeContextualHintPlan(ctxData: HintGuideContext): HintStep[] {
  const {
    chapter,
    dotX,
    dotY,
    dotRadius,
    isPlaneB,
    platPos,
    switchActivated,
    crumbleMap,
    unstableInkMap,
    inkBlobs,
  } = ctxData;

  const nodes: NavNode[] = [];
  const springs: NavNode[] = [];

  for (const p of chapter.platforms) {
    if (
      p.kind === 'ink_pool' ||
      p.kind === 'water_pool' ||
      p.kind === 'gate' ||
      p.kind === 'hold_gate'
    ) {
      continue;
    }
    if (p.kind === 'crumble') {
      const st = crumbleMap.get(p.id);
      if (st && st.brokenAt !== null) continue;
    }
    if (p.kind === 'unstable_ink') {
      const st = unstableInkMap.get(p.id);
      if (st && st.dissolvedAt !== null) continue;
    }

    const pos = platPos.get(p.id) ?? { x: p.x, y: p.y };
    const phasedOut =
      (p.kind === 'phase_a' && isPlaneB) || (p.kind === 'phase_b' && !isPlaneB);
    const requiredPlane =
      p.kind === 'phase_a' && isPlaneB
        ? 'A'
        : p.kind === 'phase_b' && !isPlaneB
          ? 'B'
          : undefined;

    const node: NavNode = {
      def: p,
      x: pos.x,
      y: pos.y,
      w: p.w,
      h: p.h,
      cx: pos.x + p.w * 0.5,
      phasedOut,
      requiredPlane,
    };

    if (p.kind === 'spring') {
      springs.push(node);
    } else {
      nodes.push(node);
    }
  }

  nodes.sort((a, b) => a.x - b.x);

  // Check for unactivated switches/trigger plates controlling a gate or bridge near Dot
  let prioritySwitch: {
    x: number;
    y: number;
    kind: 'switch' | 'trigger_plate' | 'hold_plate' | 'seal_pylon';
    platform?: NavNode;
  } | null = null;

  for (const sw of chapter.switches) {
    if (switchActivated.get(sw.id)) continue;
    const targetDef = chapter.platforms.find((p) => p.id === sw.targetPlatformId);
    const targetX = targetDef ? (platPos.get(targetDef.id)?.x ?? targetDef.x) : sw.x;
    // Relevant if the switch or its locked gate/bridge lies near or immediately ahead of Dot
    if (targetX >= dotX - 90 && sw.x <= dotX + 440 && sw.x >= dotX - 240) {
      const host = nodes.find(
        (n) => sw.x >= n.x - 10 && sw.x <= n.x + n.w + 10 && Math.abs(sw.y - n.y) <= 24,
      );
      prioritySwitch = {
        x: sw.x,
        y: sw.y - dotRadius,
        kind: sw.kind,
        platform: host,
      };
      break;
    }
  }

  // Locate current platform Dot is standing on or closest platform behind/under Dot
  const currentNode =
    nodes.find(
      (n) =>
        dotX >= n.x - 16 &&
        dotX <= n.x + n.w + 16 &&
        Math.abs(dotY + dotRadius - n.y) <= 34,
    ) ?? null;

  const steps: HintStep[] = [];
  let cursorX = dotX;
  let cursorY = dotY;
  let usedSwitch = false;
  const visitedIds = new Set<string>();
  if (currentNode) visitedIds.add(currentNode.def.id);

  // If standing on a solid platform with a spring ahead on the same ledge, route onto spring first
  if (currentNode) {
    const springOnSameLedge = springs.find(
      (sp) =>
        sp.x >= currentNode.x - 10 &&
        sp.x + sp.w <= currentNode.x + currentNode.w + 20 &&
        sp.cx > cursorX + 14 &&
        Math.abs(sp.y - currentNode.y) < 36,
    );
    if (springOnSameLedge && !prioritySwitch) {
      const spY = springOnSameLedge.y - dotRadius;
      const clr = getHazardClearanceLift(
        cursorX,
        cursorY,
        springOnSameLedge.cx,
        spY,
        chapter,
        inkBlobs,
      );
      steps.push({
        fromX: cursorX,
        fromY: cursorY,
        toX: springOnSameLedge.cx,
        toY: spY,
        arcLift: clr.lift,
        color: getArcColor(chapter.theme.accent, undefined, 'spring'),
        targetKind: 'spring',
        cueLabel: clr.clearsBlob ? 'Leap Blob → Spring' : 'Use Spring',
        targetPlatform: {
          x: springOnSameLedge.x,
          y: springOnSameLedge.y,
          w: springOnSameLedge.w,
          h: springOnSameLedge.h,
          kind: 'spring',
          phasedOut: false,
        },
      });
      cursorX = springOnSameLedge.cx;
      cursorY = spY;
    }
  }

  const MAX_STEPS = 3;
  while (steps.length < MAX_STEPS) {
    // Priority: unactivated switch / trigger plate
    if (prioritySwitch && !usedSwitch) {
      usedSwitch = true;
      const host = prioritySwitch.platform;
      const clr = getHazardClearanceLift(
        cursorX,
        cursorY,
        prioritySwitch.x,
        prioritySwitch.y,
        chapter,
        inkBlobs,
      );
      const cue = host?.requiredPlane
        ? host.requiredPlane === 'A'
          ? 'Cobalt Plane → Switch'
          : 'Copper Plane → Switch'
        : prioritySwitch.kind === 'trigger_plate'
          ? 'Step on Plate'
          : prioritySwitch.kind === 'hold_plate'
            ? 'Hold with Echo [C]'
            : prioritySwitch.kind === 'seal_pylon'
              ? 'Shatter Seal Pylon'
              : 'Activate Switch';

      steps.push({
        fromX: cursorX,
        fromY: cursorY,
        toX: prioritySwitch.x,
        toY: prioritySwitch.y,
        arcLift: Math.max(clr.lift, cursorY - prioritySwitch.y > 40 ? 58 : 42),
        color: getArcColor(chapter.theme.accent, host?.requiredPlane, 'switch'),
        targetKind: 'switch',
        cueLabel: cue,
        ...(host
          ? {
              targetPlatform: {
                x: host.x,
                y: host.y,
                w: host.w,
                h: host.h,
                kind: host.def.kind,
                phasedOut: host.phasedOut,
              },
            }
          : {}),
      });
      cursorX = prioritySwitch.x;
      cursorY = prioritySwitch.y;
      if (host) visitedIds.add(host.def.id);
      continue;
    }

    // Nearby Anomaly Ink-Portal -> guide Dot toward 90-degree plane rotation
    const nearbyAnomalyPortal = chapter.anomalyPortals?.find((ap) => {
      const dist = Math.hypot(ap.x - cursorX, ap.y - cursorY);
      return dist > 38 && dist < 270;
    });
    if (nearbyAnomalyPortal && steps.length === 0) {
      steps.push({
        fromX: cursorX,
        fromY: cursorY,
        toX: nearbyAnomalyPortal.x,
        toY: nearbyAnomalyPortal.y,
        arcLift: 36,
        color: '#FB7185',
        targetKind: 'portal',
        cueLabel:
          nearbyAnomalyPortal.rotateDir === 'ccw'
            ? 'Ink-Portal (↺ 90°)'
            : 'Ink-Portal (↻ 90°)',
      });
      break;
    }

    // Near the Portal Plaza -> guide directly into the Ink-Portal
    const portalDist = Math.hypot(chapter.portal.x - cursorX, chapter.portal.y - cursorY);
    if (portalDist < 245 && chapter.portal.x >= cursorX - 30) {
      const clr = getHazardClearanceLift(
        cursorX,
        cursorY,
        chapter.portal.x,
        chapter.portal.y,
        chapter,
        inkBlobs,
      );
      steps.push({
        fromX: cursorX,
        fromY: cursorY,
        toX: chapter.portal.x,
        toY: chapter.portal.y,
        arcLift: Math.max(36, clr.lift * 0.75),
        color: chapter.portal.isGreatAperture ? '#FDE68A' : chapter.theme.accent,
        targetKind: 'portal',
        cueLabel: steps.length === 0 ? 'Enter Portal' : undefined,
      });
      break;
    }

    // Check if an immediate Air-Jump Crystal bridges a chasm ahead
    const nextNodeCandidates = nodes.filter(
      (n) =>
        !visitedIds.has(n.def.id) &&
        n.cx > cursorX + 26 &&
        n.x - cursorX <= 460,
    );

    const bestNextNode = nextNodeCandidates[0];
    const interveningCrystal = chapter.jumpCrystals.find(
      (dc) =>
        dc.x > cursorX + 28 &&
        dc.x < (bestNextNode ? bestNextNode.x + 12 : chapter.portal.x) &&
        dc.x - cursorX <= 220,
    );

    if (interveningCrystal && steps.length < MAX_STEPS) {
      const gapToCrystal = interveningCrystal.x - cursorX;
      steps.push({
        fromX: cursorX,
        fromY: cursorY,
        toX: interveningCrystal.x,
        toY: interveningCrystal.y,
        arcLift: Math.max(32, Math.min(72, gapToCrystal * 0.3)),
        color: getArcColor(chapter.theme.accent, undefined, 'crystal'),
        targetKind: 'crystal',
        cueLabel:
          chapter.abilities.doubleJump && gapToCrystal > 96
            ? 'Double Jump (Space)'
            : 'Reach Crystal',
      });
      cursorX = interveningCrystal.x;
      cursorY = interveningCrystal.y;
      continue;
    }

    if (!bestNextNode) {
      // Fallback: arc toward portal if visible/close
      if (chapter.portal.x > cursorX + 20 && chapter.portal.x - cursorX < 480) {
        steps.push({
          fromX: cursorX,
          fromY: cursorY,
          toX: chapter.portal.x,
          toY: chapter.portal.y,
          arcLift: 46,
          color: chapter.theme.accent,
          targetKind: 'portal',
        });
      }
      break;
    }

    visitedIds.add(bestNextNode.def.id);

    // Check if bestNextNode contains a spring near its middle/end
    const targetLandX = Math.min(
      bestNextNode.x + Math.min(bestNextNode.w * 0.45, 72),
      bestNextNode.cx,
    );
    const targetLandY = bestNextNode.y - dotRadius;
    const clr = getHazardClearanceLift(
      cursorX,
      cursorY,
      targetLandX,
      targetLandY,
      chapter,
      inkBlobs,
    );
    const dx = targetLandX - cursorX;
    const dy = targetLandY - cursorY;

    let cue: string | undefined;
    if (steps.length === 0) {
      if (bestNextNode.requiredPlane === 'A') {
        cue = 'Shift Cobalt (Ctrl/E)';
      } else if (bestNextNode.requiredPlane === 'B') {
        cue = 'Shift Copper (Ctrl/E)';
      } else if (chapter.abilities.doubleJump && dx > 165) {
        cue = 'Double Jump (Space)';
      } else if (dy < -95) {
        cue = 'Spring / High Arc';
      } else if (clr.clearsBlob) {
        cue = 'Leap Over Ink-Blob';
      } else if (clr.clearsSpike) {
        cue = 'Clear Spikes';
      } else if (
        bestNextNode.def.kind === 'unstable_ink' ||
        bestNextNode.def.kind === 'crumble'
      ) {
        cue = 'Keep Moving';
      }
    } else if (bestNextNode.requiredPlane) {
      cue = bestNextNode.requiredPlane === 'A' ? 'Cobalt Plane' : 'Copper Plane';
    }

    steps.push({
      fromX: cursorX,
      fromY: cursorY,
      toX: targetLandX,
      toY: targetLandY,
      arcLift: Math.max(clr.lift, dy < -60 ? Math.abs(dy) * 0.45 + 34 : 38),
      color: getArcColor(chapter.theme.accent, bestNextNode.requiredPlane, 'platform'),
      targetKind: 'platform',
      cueLabel: cue,
      targetPlatform: {
        x: bestNextNode.x,
        y: bestNextNode.y,
        w: bestNextNode.w,
        h: bestNextNode.h,
        kind: bestNextNode.def.kind,
        phasedOut: bestNextNode.phasedOut,
      },
    });

    cursorX = targetLandX;
    cursorY = targetLandY;

    // If there is a spring mounted on bestNextNode, add spring launch step next if room
    const springOnNext = springs.find(
      (sp) =>
        sp.x >= bestNextNode.x - 10 &&
        sp.x + sp.w <= bestNextNode.x + bestNextNode.w + 20,
    );
    if (springOnNext && steps.length < MAX_STEPS) {
      steps.push({
        fromX: cursorX,
        fromY: cursorY,
        toX: springOnNext.cx,
        toY: springOnNext.y - dotRadius,
        arcLift: 24,
        color: getArcColor(chapter.theme.accent, undefined, 'spring'),
        targetKind: 'spring',
        cueLabel: steps.length === 1 ? 'Hit Spring' : undefined,
      });
      cursorX = springOnNext.cx;
      cursorY = springOnNext.y - dotRadius;
    }
  }

  return steps;
}

export function renderContextualHint(
  ctx: CanvasRenderingContext2D,
  steps: HintStep[],
  simTime: number,
  theme: ChapterTheme,
  prefersReducedMotion: boolean,
): void {
  if (steps.length === 0) return;

  const animT = prefersReducedMotion ? 0 : simTime;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  steps.forEach((step, idx) => {
    const stepFade = idx === 0 ? 1 : idx === 1 ? 0.65 : 0.38;
    const ctrlX = (step.fromX + step.toX) * 0.5;
    const ctrlY = (step.fromY + step.toY) * 0.5 - step.arcLift;

    // 1. Ethereal phased-out platform silhouette when player needs to Phase Shift
    if (step.targetPlatform && step.targetPlatform.phasedOut) {
      const tp = step.targetPlatform;
      const phaseColor = tp.kind === 'phase_a' ? '#38BDF8' : '#FB923C';
      const pulse = prefersReducedMotion ? 0.45 : 0.35 + Math.sin(animT * 4.5) * 0.16;
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.globalAlpha = pulse * stepFade;
      ctx.strokeStyle = phaseColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(tp.x, tp.y, tp.w, tp.h, 4);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Faint ambient path under-glow
    ctx.save();
    ctx.globalAlpha = (theme.isLightBg ? 0.18 : 0.22) * stepFade;
    ctx.strokeStyle = step.color;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(step.fromX, step.fromY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, step.toX, step.toY);
    ctx.stroke();

    // 3. Shimmering dashed thread moving gently forward
    ctx.globalAlpha = (theme.isLightBg ? 0.42 : 0.52) * stepFade;
    ctx.strokeStyle = step.color;
    ctx.lineWidth = 1.65;
    ctx.setLineDash([6, 8]);
    ctx.lineDashOffset = prefersReducedMotion ? 0 : -animT * 36;
    ctx.beginPath();
    ctx.moveTo(step.fromX, step.fromY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, step.toX, step.toY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 4. Traveling directional shimmer chevrons along quadratic Bezier
    const chevronCount = idx === 0 ? 3 : 2;
    for (let c = 0; c < chevronCount; c++) {
      const t = prefersReducedMotion
        ? (c + 1) / (chevronCount + 1)
        : (animT * 0.62 + c / chevronCount) % 1;
      const mt = 1 - t;
      const px = mt * mt * step.fromX + 2 * mt * t * ctrlX + t * t * step.toX;
      const py = mt * mt * step.fromY + 2 * mt * t * ctrlY + t * t * step.toY;
      const tx = 2 * mt * (ctrlX - step.fromX) + 2 * t * (step.toX - ctrlX);
      const ty = 2 * mt * (ctrlY - step.fromY) + 2 * t * (step.toY - ctrlY);
      const ang = Math.atan2(ty, tx);
      const env = Math.sin(t * Math.PI);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.globalAlpha = env * 0.72 * stepFade;
      ctx.strokeStyle = theme.isLightBg ? step.color : '#F8FAFC';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, -3.5);
      ctx.lineTo(2.5, 0);
      ctx.lineTo(-4, 3.5);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Breathing target landing / anchor indicator
    const targetPulse = prefersReducedMotion ? 1 : 1 + Math.sin(animT * 4.2 + idx) * 0.14;
    ctx.save();
    ctx.globalAlpha = (theme.isLightBg ? 0.48 : 0.56) * stepFade;
    ctx.strokeStyle = step.color;
    ctx.lineWidth = 1.5;
    if (step.targetKind === 'crystal' || step.targetKind === 'portal') {
      ctx.beginPath();
      ctx.arc(step.toX, step.toY, 13 * targetPulse, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(
        step.toX,
        step.toY + 10,
        14 * targetPulse,
        4.2 * targetPulse,
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }
    ctx.restore();

    // 6. Quiet, legible contextual maneuver label (immediate & critical hints only)
    if (step.cueLabel) {
      const labelX = idx === 0 ? (step.fromX + ctrlX) * 0.5 : step.toX;
      const labelY = (idx === 0 ? ctrlY - 14 : step.toY - 26);
      ctx.save();
      ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = 0.85 * stepFade;

      const textW = ctx.measureText(step.cueLabel).width;
      ctx.fillStyle = theme.isLightBg
        ? 'rgba(246, 242, 233, 0.82)'
        : 'rgba(8, 12, 21, 0.78)';
      ctx.beginPath();
      ctx.roundRect(labelX - textW * 0.5 - 7, labelY - 10, textW + 14, 20, 6);
      ctx.fill();

      ctx.strokeStyle = step.color;
      ctx.lineWidth = 0.9;
      ctx.globalAlpha = 0.45 * stepFade;
      ctx.stroke();

      ctx.globalAlpha = 0.94 * stepFade;
      ctx.fillStyle = theme.isLightBg ? '#0F172A' : '#F8FAFC';
      ctx.fillText(step.cueLabel, labelX, labelY);
      ctx.restore();
    }
  });

  ctx.restore();
}
