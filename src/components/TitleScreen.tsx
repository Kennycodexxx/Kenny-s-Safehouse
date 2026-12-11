import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  formatKeyBindingsSummary,
  type ControlProfile,
} from '../game/controlsConfig';
import {
  getShopSkinById,
  getSovereignAuraPalette,
  isAscendedSovereignSkin,
  isDarkCoreSovereignSkin,
} from '../game/skins';
import { renderSovereignRings2D } from '../game/sovereignRings';
import { createSovereignAuraController } from '../game/sovereignAuraShader';
import { useTranslation } from '../game/i18n';
import type { GameDifficulty } from '../game/types';
import { LanguageSelector } from './LanguageSelector';
import { WinterFestivalOverlay } from './WinterFestivalOverlay';

interface TitleScreenProps {
  hasProgress: boolean;
  highestChapterLabel: string;
  lumenBalance: number;
  dailyQuestsCompleted: number;
  difficulty: GameDifficulty;
  controlProfile?: ControlProfile;
  equippedDotSkin?: string | null;
  equippedBgSkin?: string | null;
  muted: boolean;
  onToggleMute: () => void;
  onSelectDifficulty: (difficulty: GameDifficulty) => void;
  onStartNew: () => void;
  onContinue: () => void;
  onWatchIntro: () => void;
  onOpenQuests: () => void;
  onOpenShop: () => void;
  onOpenChapters: () => void;
  onOpenLeaderboard: () => void;
  onOpenControls: () => void;
  onOpenWorkshop?: () => void;
  onOpenBossRush?: () => void;
}

const DIFFICULTY_OPTIONS: GameDifficulty[] = ['easy', 'normal', 'hard'];
const DOT_RADIUS = 12;

const OCTA_VERTS: [number, number, number][] = [
  [0, 1.35, 0],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
  [0, 0, -1],
  [0, -1.35, 0],
];
const OCTA_EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [5, 1],
  [5, 2],
  [5, 3],
  [5, 4],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 1],
];

type PlatformKind = 'solid' | 'phase_a' | 'phase_b';

interface StagePlatform {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PlatformKind;
}

interface StageSpark {
  id: number;
  rx: number; // relative to stageLeft..stageRight (0..1)
  ry: number; // px above groundY
  collectedUntil: number;
  phase: number;
}

interface StageParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  color: string;
}

interface StageRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface AmbientMote {
  u: number;
  v: number;
  speedY: number;
  sway: number;
  size: number;
  colorIdx: number;
}

interface StageLayout {
  stageLeft: number;
  stageRight: number;
  stageW: number;
  groundY: number;
  octaCx: number;
  octaCy: number;
  octaScale: number;
  platforms: StagePlatform[];
  portalX: number;
  portalY: number;
}

function buildStageLayout(
  w: number,
  h: number,
  expandFullWidth = false,
): StageLayout {
  const isDesktop = w >= 1024;
  const groundY = Math.round(h * (isDesktop ? 0.8 : 0.85));
  const stageLeft =
    isDesktop && !expandFullWidth
      ? Math.max(460, Math.round(w * 0.44))
      : Math.round(w * 0.06);
  const stageRight = Math.round(w * (isDesktop ? 0.95 : 0.94));
  const stageW = Math.max(240, stageRight - stageLeft);

  const p1W = Math.min(120, Math.max(76, stageW * 0.2));
  const p2W = Math.min(130, Math.max(82, stageW * 0.22));
  const p3W = Math.min(126, Math.max(80, stageW * 0.21));
  const daisW = Math.min(136, Math.max(88, stageW * 0.23));

  const p1: StagePlatform = {
    x: stageLeft + stageW * 0.08,
    y: groundY - 64,
    w: p1W,
    h: 10,
    kind: 'solid',
  };
  const p2: StagePlatform = {
    x: stageLeft + stageW * 0.29,
    y: groundY - 126,
    w: p2W,
    h: 10,
    kind: 'phase_a',
  };
  const p3: StagePlatform = {
    x: stageLeft + stageW * 0.52,
    y: groundY - 182,
    w: p3W,
    h: 10,
    kind: 'phase_b',
  };
  const dais: StagePlatform = {
    x: Math.min(stageRight - daisW, stageLeft + stageW * 0.74),
    y: groundY - 134,
    w: daisW,
    h: 12,
    kind: 'solid',
  };

  return {
    stageLeft,
    stageRight,
    stageW,
    groundY,
    octaCx: isDesktop && !expandFullWidth ? stageLeft + stageW * 0.48 : w * 0.5,
    octaCy: expandFullWidth ? h * 0.3 : isDesktop ? h * 0.36 : h * 0.24,
    octaScale:
      Math.min(w, h) *
      (isDesktop && !expandFullWidth ? 0.165 : isDesktop ? 0.18 : 0.13),
    platforms: [p1, p2, p3, dais],
    portalX: dais.x + dais.w * 0.55,
    portalY: dais.y - 30,
  };
}

function keyMatchesAction(
  code: string,
  bindings: readonly string[] | undefined,
  fallback: readonly string[],
): boolean {
  const list = bindings && bindings.length > 0 ? bindings : fallback;
  return list.includes(code);
}

type TiltStatus =
  | 'unsupported'
  | 'needs-permission'
  | 'active'
  | 'off'
  | 'denied';

type DeviceOrientationConstructorWithPermission =
  typeof DeviceOrientationEvent & {
    requestPermission?: () => Promise<'granted' | 'denied'>;
  };

const TILT_DEADZONE_DEG = 5.5;
const TILT_MAX_DEG = 32;

function getScreenOrientationAngle(): number {
  if (typeof window === 'undefined') return 0;
  const angle =
    window.screen?.orientation?.angle ??
    (window as unknown as { orientation?: number }).orientation ??
    0;
  return ((Number(angle) % 360) + 360) % 360;
}

function getHorizontalTiltDeg(e: DeviceOrientationEvent): number | null {
  const angle = getScreenOrientationAngle();
  if (angle === 90) {
    return typeof e.beta === 'number' && Number.isFinite(e.beta) ? e.beta : null;
  }
  if (angle === 270) {
    return typeof e.beta === 'number' && Number.isFinite(e.beta)
      ? -e.beta
      : null;
  }
  if (angle === 180) {
    return typeof e.gamma === 'number' && Number.isFinite(e.gamma)
      ? -e.gamma
      : null;
  }
  return typeof e.gamma === 'number' && Number.isFinite(e.gamma)
    ? e.gamma
    : null;
}

function normalizeTiltToAxis(deg: number): number {
  const clamped = Math.max(-55, Math.min(55, deg));
  const abs = Math.abs(clamped);
  if (abs <= TILT_DEADZONE_DEG) return 0;
  const strength = Math.min(
    1,
    (abs - TILT_DEADZONE_DEG) / (TILT_MAX_DEG - TILT_DEADZONE_DEG),
  );
  return clamped > 0 ? strength : -strength;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasProgress,
  highestChapterLabel,
  lumenBalance,
  dailyQuestsCompleted,
  difficulty,
  controlProfile,
  equippedDotSkin,
  equippedBgSkin,
  muted,
  onToggleMute,
  onSelectDifficulty,
  onStartNew,
  onContinue,
  onWatchIntro,
  onOpenQuests,
  onOpenShop,
  onOpenChapters,
  onOpenLeaderboard,
  onOpenControls,
  onOpenWorkshop,
  onOpenBossRush,
}) => {
  const { t, languageInfo } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phasePlane, setPhasePlane] = useState<'a' | 'b'>('a');
  const [playerActive, setPlayerActive] = useState(false);
  const [stageSparksHit, setStageSparksHit] = useState(0);
  const [menuHidden, setMenuHidden] = useState(false);
  const [tiltStatus, setTiltStatus] = useState<TiltStatus>('unsupported');
  const [tiltDetected, setTiltDetected] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const phasePlaneRef = useRef<'a' | 'b'>('a');
  const menuHiddenRef = useRef(false);
  const tiltStatusRef = useRef<TiltStatus>('unsupported');
  const tiltAxisRef = useRef(0);
  const tiltTimestampRef = useRef(0);
  const difficultyRef = useRef<GameDifficulty>(difficulty);
  const controlProfileRef = useRef<ControlProfile | undefined>(controlProfile);
  const hasProgressRef = useRef(hasProgress);
  const onContinueRef = useRef(onContinue);
  const onStartNewRef = useRef(onStartNew);
  const stageActionRef = useRef<{
    triggerJump: () => void;
    togglePhase: () => void;
  } | null>(null);

  menuHiddenRef.current = menuHidden;
  tiltStatusRef.current = tiltStatus;
  difficultyRef.current = difficulty;
  controlProfileRef.current = controlProfile;
  hasProgressRef.current = hasProgress;
  onContinueRef.current = onContinue;
  onStartNewRef.current = onStartNew;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const touchCapable =
      Boolean(window.matchMedia?.('(pointer: coarse)').matches) ||
      (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);
    setIsTouchDevice(touchCapable);

    if (!('DeviceOrientationEvent' in window)) {
      setTiltStatus('unsupported');
      return;
    }

    const devOrient =
      window.DeviceOrientationEvent as DeviceOrientationConstructorWithPermission;
    if (typeof devOrient.requestPermission === 'function') {
      setTiltStatus('needs-permission');
      return;
    }

    setTiltStatus('active');
  }, []);

  useEffect(() => {
    if (tiltStatus !== 'active' || typeof window === 'undefined') {
      tiltAxisRef.current = 0;
      return;
    }

    let seenNonNullSensor = false;
    const handleOrientation = (e: DeviceOrientationEvent) => {
      const deg = getHorizontalTiltDeg(e);
      if (deg === null) return;
      if (!seenNonNullSensor && Math.abs(deg) > 0.01) {
        seenNonNullSensor = true;
        setTiltDetected(true);
      }
      const axis = normalizeTiltToAxis(deg);
      tiltAxisRef.current = axis;
      if (Math.abs(axis) > 0.08) {
        tiltTimestampRef.current = performance.now();
      }
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
      tiltAxisRef.current = 0;
    };
  }, [tiltStatus]);

  const resolvedVisuals = useMemo(() => {
    const dotSkin = getShopSkinById(equippedDotSkin);
    const bgSkin = getShopSkinById(equippedBgSkin);
    const bgPalette = bgSkin?.bgPalette;
    const isLightBg = Boolean(bgPalette?.isLightBg);
    return {
      dotSkin,
      bgSkin,
      bgPalette,
      isLightBg,
    };
  }, [equippedDotSkin, equippedBgSkin]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    );

    const sovereignActive = isAscendedSovereignSkin(equippedDotSkin);
    const sovereignAuraPal = sovereignActive
      ? getSovereignAuraPalette(equippedDotSkin)
      : null;
    const sovereignAuraCtrl = sovereignActive
      ? createSovereignAuraController()
      : null;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let lastLayoutExpanded = menuHiddenRef.current;
    let layout = buildStageLayout(viewW, viewH, lastLayoutExpanded);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
      lastLayoutExpanded = menuHiddenRef.current;
      layout = buildStageLayout(viewW, viewH, lastLayoutExpanded);
      if (sovereignAuraCtrl?.active) {
        sovereignAuraCtrl.resize(96, dpr);
      }
      dot.x = Math.max(24, Math.min(viewW - 24, dot.x));
      if (dot.y > layout.groundY - DOT_RADIUS) {
        dot.y = layout.groundY - DOT_RADIUS;
        dot.vy = 0;
        dot.onGround = true;
      }
    };

    const dot = {
      x: layout.stageLeft + layout.stageW * 0.14,
      y: layout.groundY - DOT_RADIUS,
      vx: 0,
      vy: 0,
      facing: 1 as 1 | -1,
      onGround: true,
      jumpsLeft: 2,
      coyoteTimer: 0,
      squashX: 1,
      squashY: 1,
      blinkTimer: 2.2,
      playerControlled: false,
      lastInputTime: 0,
      portalTriggered: false,
      portalWarpTimer: 0,
      idlePhaseTimer: 0,
      idleTargetX: layout.stageLeft + layout.stageW * 0.25,
    };

    const trail: Array<{ x: number; y: number; alpha: number }> = [];
    const particles: StageParticle[] = [];
    const ripples: StageRipple[] = [];
    const sparks: StageSpark[] = [
      { id: 0, rx: 0.14, ry: 98, collectedUntil: 0, phase: 0.2 },
      { id: 1, rx: 0.36, ry: 162, collectedUntil: 0, phase: 1.5 },
      { id: 2, rx: 0.59, ry: 218, collectedUntil: 0, phase: 2.7 },
      { id: 3, rx: 0.45, ry: 34, collectedUntil: 0, phase: 3.9 },
      { id: 4, rx: 0.67, ry: 112, collectedUntil: 0, phase: 5.1 },
    ];
    let localSparkCount = 0;

    const motes: AmbientMote[] = Array.from({ length: 24 }, (_, idx) => ({
      u: ((idx * 37) % 100) / 100,
      v: ((idx * 53) % 100) / 100,
      speedY: 0.015 + (idx % 5) * 0.008,
      sway: idx * 0.7,
      size: 1.4 + (idx % 3) * 0.9,
      colorIdx: idx % 3,
    }));

    resize();
    window.addEventListener('resize', resize);

    const keysDown = {
      left: false,
      right: false,
    };

    const spawnBurst = (
      x: number,
      y: number,
      count: number,
      color: string,
      speedScale = 1,
    ) => {
      if (prefersReducedMotion) return;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const spd = (45 + Math.random() * 95) * speedScale;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 24,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.65,
          radius: 1.8 + Math.random() * 2.2,
          color,
        });
      }
    };

    const addRipple = (x: number, y: number, color: string, maxRadius = 44) => {
      if (prefersReducedMotion) return;
      ripples.push({
        x,
        y,
        radius: 6,
        maxRadius,
        alpha: 0.72,
        color,
      });
    };

    const markPlayerActive = (nowSec: number) => {
      if (!dot.playerControlled) {
        dot.playerControlled = true;
        setPlayerActive(true);
      }
      dot.lastInputTime = nowSec;
    };

    const performJump = (nowSec: number) => {
      markPlayerActive(nowSec);
      if (dot.onGround || dot.coyoteTimer > 0) {
        dot.vy = -445;
        dot.onGround = false;
        dot.coyoteTimer = 0;
        dot.jumpsLeft = 1;
        dot.squashX = 0.78;
        dot.squashY = 1.24;
        soundEngine.unlock();
        soundEngine.playJump();
        spawnBurst(dot.x, dot.y + DOT_RADIUS, 6, 'rgba(186, 230, 253, 0.8)', 0.75);
      } else if (dot.jumpsLeft > 0) {
        dot.vy = -405;
        dot.jumpsLeft -= 1;
        dot.squashX = 0.8;
        dot.squashY = 1.22;
        soundEngine.unlock();
        soundEngine.playDoubleJump();
        addRipple(dot.x, dot.y + 4, 'rgba(103, 232, 249, 0.75)', 36);
        spawnBurst(dot.x, dot.y + 4, 8, 'rgba(103, 232, 249, 0.85)', 0.9);
      }
    };

    const togglePhase = (nowSec: number) => {
      markPlayerActive(nowSec);
      const next = phasePlaneRef.current === 'a' ? 'b' : 'a';
      phasePlaneRef.current = next;
      setPhasePlane(next);
      soundEngine.unlock();
      soundEngine.playPhaseShift(next === 'b');
      addRipple(
        dot.x,
        dot.y,
        next === 'a' ? 'rgba(56, 189, 248, 0.82)' : 'rgba(245, 158, 11, 0.82)',
        52,
      );
    };

    stageActionRef.current = {
      triggerJump: () => performJump((performance.now() - startMs) / 1000),
      togglePhase: () => togglePhase((performance.now() - startMs) / 1000),
    };

    const isFocusedInteractiveElement = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(
        target.closest('button, a, input, select, textarea, [role="radio"]'),
      );
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (dot.portalTriggered) return;
      if (
        document.querySelector('[role="dialog"], [aria-modal="true"]') ||
        canvas.parentElement?.nextElementSibling
      ) {
        return;
      }
      const kb = controlProfileRef.current?.keyBindings;
      const code = e.code;

      const isLeft = keyMatchesAction(code, kb?.moveLeft, ['ArrowLeft', 'KeyA']);
      const isRight = keyMatchesAction(code, kb?.moveRight, ['ArrowRight', 'KeyD']);
      const isJump = keyMatchesAction(code, kb?.jump, ['ArrowUp', 'KeyW', 'Space']);
      const isPhase = keyMatchesAction(code, kb?.phase, [
        'ControlLeft',
        'ControlRight',
        'KeyE',
      ]);

      if (!isLeft && !isRight && !isJump && !isPhase) return;

      // Never hijack Space/Enter while navigating UI buttons via keyboard
      if (
        (code === 'Space' || code === 'Enter') &&
        isFocusedInteractiveElement(e.target)
      ) {
        return;
      }

      if (code === 'Space' || code.startsWith('Arrow')) {
        e.preventDefault();
      }

      const nowSec = (performance.now() - startMs) / 1000;
      if (isLeft) {
        keysDown.left = true;
        markPlayerActive(nowSec);
      }
      if (isRight) {
        keysDown.right = true;
        markPlayerActive(nowSec);
      }
      if (isJump && !e.repeat) {
        performJump(nowSec);
      }
      if (isPhase && !e.repeat) {
        togglePhase(nowSec);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const kb = controlProfileRef.current?.keyBindings;
      const code = e.code;
      if (keyMatchesAction(code, kb?.moveLeft, ['ArrowLeft', 'KeyA'])) {
        keysDown.left = false;
      }
      if (keyMatchesAction(code, kb?.moveRight, ['ArrowRight', 'KeyD'])) {
        keysDown.right = false;
      }
    };

    let activePointerId: number | null = null;
    let pointerTargetX = 0;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let pointerDragMoved = false;
    let swipeJumpUsed = false;

    const handlePointerDown = (e: PointerEvent) => {
      if (dot.portalTriggered) return;
      if (
        document.querySelector('[role="dialog"], [aria-modal="true"]') ||
        canvas.parentElement?.nextElementSibling
      ) {
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const nowSec = (performance.now() - startMs) / 1000;
      markPlayerActive(nowSec);

      activePointerId = e.pointerId;
      pointerTargetX = px;
      pointerStartX = px;
      pointerStartY = py;
      pointerDragMoved = false;
      swipeJumpUsed = false;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }

      const dx = px - dot.x;
      const dist = Math.hypot(dx, py - dot.y);
      addRipple(px, py, 'rgba(125, 211, 252, 0.62)', 36);

      if (dist < 42 && dot.jumpsLeft > 0) {
        performJump(nowSec);
      } else {
        const horizImpulse = Math.max(-290, Math.min(290, dx * 1.45));
        dot.vx = horizImpulse;
        if (Math.abs(dx) > 6) {
          dot.facing = dx >= 0 ? 1 : -1;
        }
        if (py < dot.y - 14 || dot.onGround) {
          if (dot.onGround || dot.coyoteTimer > 0) {
            dot.vy = -425;
            dot.onGround = false;
            dot.coyoteTimer = 0;
            dot.jumpsLeft = 1;
            soundEngine.unlock();
            soundEngine.playJump();
          } else if (dot.jumpsLeft > 0) {
            dot.vy = -380;
            dot.jumpsLeft -= 1;
            soundEngine.unlock();
            soundEngine.playDoubleJump();
          }
          dot.squashX = 0.8;
          dot.squashY = 1.22;
        }
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId || dot.portalTriggered) return;
      if (
        document.querySelector('[role="dialog"], [aria-modal="true"]') ||
        canvas.parentElement?.nextElementSibling
      ) {
        activePointerId = null;
        pointerDragMoved = false;
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const nowSec = (performance.now() - startMs) / 1000;
      pointerTargetX = px;

      if (
        Math.abs(px - pointerStartX) > 6 ||
        Math.abs(py - pointerStartY) > 6
      ) {
        pointerDragMoved = true;
      }
      markPlayerActive(nowSec);

      if (!swipeJumpUsed && py - pointerStartY < -38) {
        performJump(nowSec);
        swipeJumpUsed = true;
        pointerStartY = py;
      }
    };

    const handlePointerUpOrCancel = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      pointerDragMoved = false;
      try {
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture is already released
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUpOrCancel);
    canvas.addEventListener('pointercancel', handlePointerUpOrCancel);

    const startMs = performance.now();
    let prevMs = startMs;
    let rafId = 0;
    let smoothedTiltAxis = 0;

    const dotSkinDef = resolvedVisuals.dotSkin;
    const dotPalette = dotSkinDef?.dotPalette;
    const bgPalette = resolvedVisuals.bgPalette;
    const isLightBg = resolvedVisuals.isLightBg;
    const isDarkSovereign = isDarkCoreSovereignSkin(equippedDotSkin);

    const draw = (nowMs: number) => {
      rafId = requestAnimationFrame(draw);
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - prevMs) / 1000));
      prevMs = nowMs;
      const t = (nowMs - startMs) / 1000;

      const modalOpen = Boolean(
        document.querySelector('[role="dialog"], [aria-modal="true"]') ||
          canvas.parentElement?.nextElementSibling,
      );

      if (lastLayoutExpanded !== menuHiddenRef.current) {
        lastLayoutExpanded = menuHiddenRef.current;
        layout = buildStageLayout(viewW, viewH, lastLayoutExpanded);
        dot.x = Math.max(24, Math.min(viewW - 24, dot.x));
        if (dot.y > layout.groundY - DOT_RADIUS) {
          dot.y = layout.groundY - DOT_RADIUS;
          dot.vy = 0;
          dot.onGround = true;
        }
      }

      // Update Dot physics
      if (!dot.portalTriggered) {
        const rawTilt =
          !modalOpen && tiltStatusRef.current === 'active'
            ? tiltAxisRef.current
            : 0;
        smoothedTiltAxis += (rawTilt - smoothedTiltAxis) * Math.min(1, dt * 11);
        if (rawTilt === 0 && Math.abs(smoothedTiltAxis) < 0.02) {
          smoothedTiltAxis = 0;
        }

        if (
          !modalOpen &&
          tiltStatusRef.current === 'active' &&
          Math.abs(rawTilt) > 0.08 &&
          nowMs - tiltTimestampRef.current < 400
        ) {
          markPlayerActive(t);
        }

        // Gentle idle exploration until player interacts (or resumes after 14s idle)
        if (dot.playerControlled && t - dot.lastInputTime > 14) {
          dot.playerControlled = false;
          keysDown.left = false;
          keysDown.right = false;
          setPlayerActive(false);
        }

        if (dot.playerControlled) {
          const keyMove = (keysDown.right ? 1 : 0) - (keysDown.left ? 1 : 0);
          let dragMove = 0;
          if (activePointerId !== null && pointerDragMoved && !modalOpen) {
            const dx = pointerTargetX - dot.x;
            if (Math.abs(dx) > 6) {
              dragMove = Math.max(-1, Math.min(1, dx / 68));
            }
            markPlayerActive(t);
          }
          const effectiveMove =
            keyMove !== 0
              ? keyMove
              : dragMove !== 0
                ? dragMove
                : tiltStatusRef.current === 'active'
                  ? smoothedTiltAxis
                  : 0;
          if (Math.abs(effectiveMove) > 0.03) {
            const targetVx = effectiveMove * 265;
            dot.vx += (targetVx - dot.vx) * Math.min(1, dt * 14);
            dot.facing = effectiveMove >= 0 ? 1 : -1;
          } else if (dot.onGround) {
            dot.vx *= Math.pow(0.002, dt);
          } else {
            dot.vx *= Math.pow(0.22, dt);
          }
        } else {
          // Ambient autonomous wander inside the stage playground (never hits Portal)
          const minWanderX = layout.stageLeft + 24;
          const maxWanderX = Math.max(
            minWanderX + 60,
            layout.stageLeft + layout.stageW * 0.62,
          );
          dot.idlePhaseTimer -= dt;
          if (
            dot.idlePhaseTimer <= 0 ||
            Math.abs(dot.x - dot.idleTargetX) < 16
          ) {
            dot.idleTargetX =
              minWanderX + Math.random() * (maxWanderX - minWanderX);
            dot.idlePhaseTimer = 2.1 + Math.random() * 2.2;
            if (dot.onGround && Math.random() < 0.55) {
              dot.vy = -310 - Math.random() * 65;
              dot.onGround = false;
              dot.squashX = 0.84;
              dot.squashY = 1.18;
            }
          }
          const dir = dot.idleTargetX > dot.x ? 1 : -1;
          dot.vx += (dir * 96 - dot.vx) * Math.min(1, dt * 4.5);
          dot.facing = dir;
        }

        const prevY = dot.y;
        const prevBottom = prevY + DOT_RADIUS;
        dot.vy += 1160 * dt;
        if (dot.vy > 760) dot.vy = 760;

        dot.x += dot.vx * dt;
        dot.y += dot.vy * dt;

        // Keep Dot inside playable stage margins
        const minX = 18;
        const maxX = viewW - 18;
        if (dot.x < minX) {
          dot.x = minX;
          dot.vx = Math.abs(dot.vx) * 0.4;
        } else if (dot.x > maxX) {
          dot.x = maxX;
          dot.vx = -Math.abs(dot.vx) * 0.4;
        }

        let landed = false;
        // One-way stage platforms
        if (dot.vy >= 0) {
          for (const plat of layout.platforms) {
            const activePlat =
              plat.kind === 'solid' ||
              (plat.kind === 'phase_a' && phasePlaneRef.current === 'a') ||
              (plat.kind === 'phase_b' && phasePlaneRef.current === 'b');
            if (!activePlat) continue;
            const withinX =
              dot.x >= plat.x - DOT_RADIUS * 0.45 &&
              dot.x <= plat.x + plat.w + DOT_RADIUS * 0.45;
            const currBottom = dot.y + DOT_RADIUS;
            if (withinX && prevBottom <= plat.y + 6 && currBottom >= plat.y) {
              dot.y = plat.y - DOT_RADIUS;
              if (!dot.onGround && dot.vy > 140) {
                dot.squashX = 1.2;
                dot.squashY = 0.82;
                if (dot.playerControlled) soundEngine.playLand();
                spawnBurst(
                  dot.x,
                  plat.y,
                  4,
                  plat.kind === 'phase_a'
                    ? 'rgba(56, 189, 248, 0.7)'
                    : plat.kind === 'phase_b'
                      ? 'rgba(245, 158, 11, 0.7)'
                      : 'rgba(226, 232, 240, 0.6)',
                  0.6,
                );
              }
              dot.vy = 0;
              dot.onGround = true;
              dot.jumpsLeft = 2;
              dot.coyoteTimer = 0.11;
              landed = true;
              break;
            }
          }
        }

        // Ground horizon landing
        if (!landed && dot.y + DOT_RADIUS >= layout.groundY) {
          dot.y = layout.groundY - DOT_RADIUS;
          if (!dot.onGround && dot.vy > 140) {
            dot.squashX = 1.2;
            dot.squashY = 0.82;
            if (dot.playerControlled) soundEngine.playLand();
            spawnBurst(dot.x, layout.groundY, 5, 'rgba(186, 230, 253, 0.68)', 0.65);
          }
          dot.vy = 0;
          dot.onGround = true;
          dot.jumpsLeft = 2;
          dot.coyoteTimer = 0.11;
          landed = true;
        }

        if (!landed) {
          dot.onGround = false;
          if (dot.coyoteTimer > 0) {
            dot.coyoteTimer = Math.max(0, dot.coyoteTimer - dt);
          }
        }

        // Collect floating sparks when player touches them
        for (const spark of sparks) {
          if (spark.collectedUntil > t) continue;
          const sx = layout.stageLeft + layout.stageW * spark.rx;
          const sy =
            layout.groundY -
            spark.ry +
            (prefersReducedMotion ? 0 : Math.sin(t * 2.4 + spark.phase) * 5);
          const dist = Math.hypot(dot.x - sx, dot.y - sy);
          if (dist < DOT_RADIUS + 14) {
            spark.collectedUntil = t + 6.5;
            if (dot.playerControlled) {
              localSparkCount += 1;
              setStageSparksHit(localSparkCount);
              soundEngine.unlock();
              soundEngine.playLumen(localSparkCount);
            }
            addRipple(sx, sy, 'rgba(125, 211, 252, 0.85)', 38);
            spawnBurst(sx, sy, 9, '#E0F2FE', 1.05);
          }
        }

        // Check Ink-Portal launch (ONLY when player-controlled!)
        if (dot.playerControlled) {
          const portalDist = Math.hypot(
            dot.x - layout.portalX,
            dot.y - layout.portalY,
          );
          if (portalDist < 30) {
            dot.portalTriggered = true;
            dot.portalWarpTimer = 0.24;
            soundEngine.unlock();
            soundEngine.playInkPortal(0);
            addRipple(layout.portalX, layout.portalY, '#7DD3FC', 78);
            spawnBurst(layout.portalX, layout.portalY, 16, '#E0F2FE', 1.3);
            window.setTimeout(() => {
              if (hasProgressRef.current) {
                onContinueRef.current();
              } else {
                onStartNewRef.current();
              }
            }, 220);
          }
        }
      } else {
        dot.portalWarpTimer = Math.max(0, dot.portalWarpTimer - dt);
        dot.x += (layout.portalX - dot.x) * Math.min(1, dt * 16);
        dot.y += (layout.portalY - dot.y) * Math.min(1, dt * 16);
        dot.squashX = Math.max(0.25, dot.squashX - dt * 2.8);
        dot.squashY = Math.max(0.25, dot.squashY - dt * 2.8);
      }

      // Squash & blink recovery
      dot.squashX += (1 - dot.squashX) * Math.min(1, dt * 12);
      dot.squashY += (1 - dot.squashY) * Math.min(1, dt * 12);
      dot.blinkTimer -= dt;
      if (dot.blinkTimer < -0.11) {
        dot.blinkTimer = 2.4 + Math.random() * 2.8;
      }

      // Trail update
      if (Math.hypot(dot.vx, dot.vy) > 45 && !prefersReducedMotion) {
        trail.push({ x: dot.x, y: dot.y, alpha: 0.42 });
        if (trail.length > 14) trail.shift();
      }
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].alpha -= dt * 1.35;
        if (trail[i].alpha <= 0) trail.splice(i, 1);
      }

      // Update particles & ripples
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 320 * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 9);
        r.alpha -= dt * 1.9;
        if (r.alpha <= 0.02) ripples.splice(i, 1);
      }

      // === RENDER ===
      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Frosty Glass sky backdrop (or equipped background skin with glacial grade)
      const bg = ctx.createLinearGradient(0, 0, 0, viewH);
      if (bgPalette) {
        bg.addColorStop(0, bgPalette.bgTop);
        bg.addColorStop(1, bgPalette.bgBottom);
      } else {
        bg.addColorStop(0, '#06111F');
        bg.addColorStop(0.58, '#0D2239');
        bg.addColorStop(1, '#163653');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, viewW, viewH);

      // Glacial horizon mist & diagonal frosted prism sheen
      if (!isLightBg) {
        const horizonMist = ctx.createRadialGradient(
          layout.octaCx,
          layout.groundY - 40,
          24,
          layout.octaCx,
          layout.groundY - 40,
          Math.max(viewW, viewH) * 0.62,
        );
        horizonMist.addColorStop(0, 'rgba(125, 211, 252, 0.16)');
        horizonMist.addColorStop(0.52, 'rgba(56, 189, 248, 0.06)');
        horizonMist.addColorStop(1, 'rgba(6, 17, 31, 0)');
        ctx.fillStyle = horizonMist;
        ctx.fillRect(0, 0, viewW, viewH);

        ctx.save();
        const beam1 = ctx.createLinearGradient(0, 0, viewW * 0.72, viewH * 0.85);
        beam1.addColorStop(0, 'rgba(224, 242, 254, 0.055)');
        beam1.addColorStop(0.45, 'rgba(186, 230, 253, 0.025)');
        beam1.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = beam1;
        ctx.beginPath();
        ctx.moveTo(viewW * 0.28, 0);
        ctx.lineTo(viewW * 0.58, 0);
        ctx.lineTo(viewW * 0.92, layout.groundY);
        ctx.lineTo(viewW * 0.54, layout.groundY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 2. Crisp frosted drafting grid
      ctx.strokeStyle =
        bgPalette?.gridColor ??
        (isLightBg ? 'rgba(14, 116, 144, 0.1)' : 'rgba(186, 230, 253, 0.085)');
      ctx.lineWidth = 1;
      const step = 64;
      ctx.beginPath();
      for (let x = 0; x < viewW; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, viewH);
      }
      for (let y = 0; y < viewH; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(viewW, y);
      }
      ctx.stroke();

      // 3. Ambient frost / background motes
      if (!prefersReducedMotion) {
        const colors = bgPalette?.premiumFx?.ambientColors ?? [
          '#E0F2FE',
          '#7DD3FC',
          '#A5F3FC',
        ];
        for (const m of motes) {
          const mv = (m.v + t * m.speedY) % 1;
          const mx =
            ((m.u * viewW + Math.sin(t * 0.7 + m.sway) * 22) % viewW + viewW) %
            viewW;
          const my = mv * layout.groundY;
          ctx.globalAlpha = bgPalette?.premiumFx
            ? isLightBg
              ? 0.35
              : 0.45
            : isLightBg
              ? 0.22
              : 0.32;
          ctx.fillStyle = colors[m.colorIdx];
          ctx.beginPath();
          ctx.arc(mx, my, m.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // 4. Difficulty-reactive 3D refractive ice octahedron
      const diff = difficultyRef.current;
      const rotSpeed = diff === 'hard' ? 0.62 : diff === 'easy' ? 0.24 : 0.38;
      const rotPhase = prefersReducedMotion ? 0.55 : t * rotSpeed;
      const projectOcta = (scaleFactor: number, angleOffset: number) =>
        OCTA_VERTS.map((v) => {
          const cosY = Math.cos(rotPhase + angleOffset);
          const sinY = Math.sin(rotPhase + angleOffset);
          const x1 = v[0] * cosY - v[2] * sinY;
          const z1 = v[0] * sinY + v[2] * cosY;
          const cosX = Math.cos(0.45);
          const sinX = Math.sin(0.45);
          const y2 = v[1] * cosX - z1 * sinX;
          const z2 = v[1] * sinX + z1 * cosX;
          const p = 4.2 / (4.2 + z2 * 0.5);
          return [
            layout.octaCx + x1 * layout.octaScale * scaleFactor * p,
            layout.octaCy + y2 * layout.octaScale * scaleFactor * p,
          ];
        });

      const outerProj = projectOcta(1, 0);
      ctx.strokeStyle =
        diff === 'hard'
          ? isLightBg
            ? 'rgba(190, 24, 93, 0.26)'
            : 'rgba(244, 114, 182, 0.32)'
          : diff === 'easy'
            ? isLightBg
              ? 'rgba(14, 116, 144, 0.24)'
              : 'rgba(186, 230, 253, 0.3)'
            : isLightBg
              ? 'rgba(2, 132, 199, 0.25)'
              : 'rgba(125, 211, 252, 0.34)';
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      for (const [a, b] of OCTA_EDGES) {
        ctx.moveTo(outerProj[a][0], outerProj[a][1]);
        ctx.lineTo(outerProj[b][0], outerProj[b][1]);
      }
      ctx.stroke();

      if (diff === 'hard') {
        const innerProj = projectOcta(0.56, -rotPhase * 1.45);
        ctx.strokeStyle = isLightBg
          ? 'rgba(14, 116, 144, 0.24)'
          : 'rgba(224, 242, 254, 0.28)';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        for (const [a, b] of OCTA_EDGES) {
          ctx.moveTo(innerProj[a][0], innerProj[a][1]);
          ctx.lineTo(innerProj[b][0], innerProj[b][1]);
        }
        ctx.stroke();
      }

      // 5. Frosted glass ice sheet floor & specular horizon line
      const floorFade = ctx.createLinearGradient(0, layout.groundY, 0, viewH);
      if (isLightBg) {
        floorFade.addColorStop(0, 'rgba(186, 230, 253, 0.24)');
        floorFade.addColorStop(1, 'rgba(239, 246, 255, 0.04)');
      } else {
        floorFade.addColorStop(0, 'rgba(125, 211, 252, 0.14)');
        floorFade.addColorStop(0.38, 'rgba(56, 189, 248, 0.05)');
        floorFade.addColorStop(1, 'rgba(6, 17, 31, 0.35)');
      }
      ctx.fillStyle = floorFade;
      ctx.fillRect(0, layout.groundY, viewW, viewH - layout.groundY);

      // Subtle mirrored ice reflection of Dot & Portal beneath the glass floor
      if (!isLightBg) {
        const dotRefl = ctx.createRadialGradient(
          dot.x,
          layout.groundY + 12,
          2,
          dot.x,
          layout.groundY + 12,
          36,
        );
        dotRefl.addColorStop(0, 'rgba(186, 230, 253, 0.22)');
        dotRefl.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = dotRefl;
        ctx.beginPath();
        ctx.ellipse(dot.x, layout.groundY + 12, 34, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = isLightBg
        ? 'rgba(14, 116, 144, 0.42)'
        : 'rgba(224, 242, 254, 0.46)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, layout.groundY);
      ctx.lineTo(viewW, layout.groundY);
      ctx.stroke();

      // 6. Frosted glass stage platforms (Solid Crystal + Cobalt A + Frosted Amber B)
      for (const plat of layout.platforms) {
        const isPhaseA = plat.kind === 'phase_a';
        const isPhaseB = plat.kind === 'phase_b';
        const active =
          plat.kind === 'solid' ||
          (isPhaseA && phasePlaneRef.current === 'a') ||
          (isPhaseB && phasePlaneRef.current === 'b');

        ctx.save();
        if (plat.kind === 'solid') {
          ctx.fillStyle =
            bgPalette?.platformFill ??
            (isLightBg ? 'rgba(255, 255, 255, 0.78)' : 'rgba(224, 242, 254, 0.14)');
          ctx.strokeStyle =
            bgPalette?.platformStroke ??
            (isLightBg ? '#0E7490' : 'rgba(186, 230, 253, 0.52)');
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 5);
          ctx.fill();
          ctx.stroke();

          // Specular ice top rim highlight
          ctx.strokeStyle = isLightBg
            ? 'rgba(255, 255, 255, 0.92)'
            : 'rgba(240, 249, 255, 0.78)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(plat.x + 4, plat.y + 1.2);
          ctx.lineTo(plat.x + plat.w - 4, plat.y + 1.2);
          ctx.stroke();
        } else {
          const strokeHex = isPhaseA ? '#7DD3FC' : '#FCD34D';
          const fillRgba = isPhaseA
            ? active
              ? 'rgba(125, 211, 252, 0.24)'
              : 'rgba(125, 211, 252, 0.06)'
            : active
              ? 'rgba(252, 211, 77, 0.22)'
              : 'rgba(252, 211, 77, 0.05)';
          ctx.globalAlpha = active ? 1 : 0.42;
          if (!active) {
            ctx.setLineDash([5, 4]);
          }
          ctx.fillStyle = fillRgba;
          ctx.strokeStyle = strokeHex;
          ctx.lineWidth = active ? 1.85 : 1.25;
          ctx.beginPath();
          ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 5);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }

      // 7. Glacial Ink-Portal on the upper-right sanctuary dais
      const portalPulse = prefersReducedMotion ? 0 : Math.sin(t * 2.6) * 2.5;
      const portalGlow = ctx.createRadialGradient(
        layout.portalX,
        layout.portalY,
        4,
        layout.portalX,
        layout.portalY,
        46 + portalPulse,
      );
      portalGlow.addColorStop(0, 'rgba(186, 230, 253, 0.62)');
      portalGlow.addColorStop(0.55, 'rgba(56, 189, 248, 0.24)');
      portalGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = portalGlow;
      ctx.beginPath();
      ctx.arc(layout.portalX, layout.portalY, 46 + portalPulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(layout.portalX, layout.portalY);
      ctx.rotate(prefersReducedMotion ? 0.2 : t * 0.85);
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 22, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(prefersReducedMotion ? -0.4 : -t * 1.5);
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 9.5, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 8. Collectible frozen prism sparks
      for (const spark of sparks) {
        if (spark.collectedUntil > t) continue;
        const sx = layout.stageLeft + layout.stageW * spark.rx;
        const sy =
          layout.groundY -
          spark.ry +
          (prefersReducedMotion ? 0 : Math.sin(t * 2.4 + spark.phase) * 5);

        const sGlow = ctx.createRadialGradient(sx, sy, 1, sx, sy, 18);
        sGlow.addColorStop(0, 'rgba(186, 230, 253, 0.72)');
        sGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sGlow;
        ctx.beginPath();
        ctx.arc(sx, sy, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(prefersReducedMotion ? Math.PI / 4 : t * 1.4 + spark.phase);
        ctx.fillStyle = isLightBg ? '#0284C7' : '#E0F2FE';
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(4.2, 0);
        ctx.lineTo(0, 6);
        ctx.lineTo(-4.2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 9. Frosted ink-wake trail behind Dot
      for (const node of trail) {
        ctx.fillStyle = dotPalette?.trailInkColor ?? '#7DD3FC';
        ctx.globalAlpha = Math.max(0, node.alpha * 0.45);
        ctx.beginPath();
        ctx.arc(node.x, node.y, DOT_RADIUS * 0.55 * node.alpha + 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 10. Dot character (Sovereign WebGL shader + Hyper-Rings + Sparkles OR standard/themed Dot)
      const dotColor =
        dotPalette?.dotColor ?? (isLightBg ? '#0F172A' : '#F0F9FF');
      const eyeColor =
        dotPalette?.dotEyeColor ?? (isLightBg ? '#F8FAFC' : '#082F49');
      const dotGlow =
        dotPalette?.dotGlow ??
        (isLightBg ? 'rgba(2, 132, 199, 0.28)' : 'rgba(125, 211, 252, 0.48)');

      if (sovereignActive && sovereignAuraPal) {
        if (sovereignAuraCtrl?.active) {
          const rendered = sovereignAuraCtrl.render({
            timeSec: t,
            dotRadiusCss: DOT_RADIUS,
            patchSizeCss: 96,
            vx: dot.vx,
            vy: dot.vy,
            coreRgb: sovereignAuraPal.coreRgb,
            midRgb: sovereignAuraPal.midRgb,
            rimRgb: sovereignAuraPal.rimRgb,
            intensity: 0.94,
            isLightBg,
            reducedMotion: prefersReducedMotion,
          });
          if (rendered) {
            ctx.drawImage(
              sovereignAuraCtrl.canvas,
              dot.x - 48,
              dot.y - 48,
              96,
              96,
            );
          }
        }

        const spin = prefersReducedMotion ? 0.6 : t * 1.45;
        renderSovereignRings2D(ctx, {
          x: dot.x,
          y: dot.y,
          spin,
          outerRadiusX: 20.5,
          outerRadiusY: 4.8,
          innerRadiusX: 18,
          innerRadiusY: 4.1,
          sparkOrbitRadius: 20.5,
          ringAColor: dotPalette?.trailRimColor ?? sovereignAuraPal.particleColors[1],
          ringBColor: sovereignAuraPal.particleColors[0],
          sparkColor: sovereignAuraPal.particleColors[0],
          outerWidth: 2.35,
          innerWidth: 2.0,
          sparkSize: 2.75,
        });
      } else {
        const glow = ctx.createRadialGradient(
          dot.x,
          dot.y,
          4,
          dot.x,
          dot.y,
          40,
        );
        glow.addColorStop(0, dotGlow);
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 40, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(dot.x, dot.y);
      ctx.scale(dot.squashX, dot.squashY);

      if (sovereignActive && sovereignAuraPal) {
        const bodyGrad = ctx.createRadialGradient(
          -DOT_RADIUS * 0.3,
          -DOT_RADIUS * 0.32,
          DOT_RADIUS * 0.12,
          0,
          0,
          DOT_RADIUS,
        );
        if (isDarkSovereign) {
          bodyGrad.addColorStop(0, dotPalette?.darkCoreHighlight ?? '#5B54D6');
          bodyGrad.addColorStop(0.55, dotColor);
          bodyGrad.addColorStop(1, dotPalette?.darkCoreEdge ?? '#1E1B4B');
        } else if (dotPalette?.holidayMotif === 'solstice_crown') {
          bodyGrad.addColorStop(0, '#FFFFFF');
          bodyGrad.addColorStop(0.5, '#FEF3C7');
          bodyGrad.addColorStop(1, '#E11D48');
        } else {
          bodyGrad.addColorStop(0, '#FFFFFF');
          bodyGrad.addColorStop(0.52, dotColor);
          bodyGrad.addColorStop(
            1,
            sovereignAuraPal.particleColors[1] ?? dotColor,
          );
        }
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.arc(0, 0, DOT_RADIUS, 0, Math.PI * 2);
        ctx.fill();

        const isFestiveCrown = dotPalette?.holidayMotif === 'solstice_crown';
        ctx.strokeStyle = isDarkSovereign
          ? (dotPalette?.trailRimColor ?? '#FDE047')
          : isFestiveCrown
            ? '#FDE047'
            : (dotPalette?.trailInkColor ?? '#1E1B4B');
        ctx.lineWidth = isDarkSovereign || isFestiveCrown ? 1.7 : 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, DOT_RADIUS - 0.5, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(0, 0, DOT_RADIUS, 0, Math.PI * 2);
        ctx.fill();
      }

      const lookX =
        dot.facing * 2.5 + Math.max(-2, Math.min(2, dot.vx * 0.008));
      const lookY = Math.max(-2.2, Math.min(2.2, dot.vy * 0.004));
      const eyeH = dot.blinkTimer < 0 ? 0.6 : 2.5;
      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.ellipse(lookX - 3.2, lookY - 1, 1.9, eyeH, 0, 0, Math.PI * 2);
      ctx.ellipse(lookX + 3.2, lookY - 1, 1.9, eyeH, 0, 0, Math.PI * 2);
      ctx.fill();

      if (sovereignActive && eyeH > 1.2) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath();
        ctx.arc(lookX - 3.7, lookY - 1.9, 0.65, 0, Math.PI * 2);
        ctx.arc(lookX + 2.7, lookY - 1.9, 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 11. Particles & Ink ripples
      for (const r of ripples) {
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = Math.max(0, r.alpha);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const p of particles) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUpOrCancel);
      canvas.removeEventListener('pointercancel', handlePointerUpOrCancel);
      sovereignAuraCtrl?.dispose();
      stageActionRef.current = null;
    };
  }, [equippedDotSkin, equippedBgSkin, resolvedVisuals]);

  const { isLightBg } = resolvedVisuals;

  const moveKeysLabel = controlProfile
    ? `${formatKeyBindingsSummary(controlProfile.keyBindings.moveLeft, 1)} / ${formatKeyBindingsSummary(controlProfile.keyBindings.moveRight, 1)}`
    : '← / →';
  const jumpKeysLabel = controlProfile
    ? formatKeyBindingsSummary(controlProfile.keyBindings.jump, 2)
    : '↑ / Space';
  const phaseKeysLabel = controlProfile
    ? formatKeyBindingsSummary(controlProfile.keyBindings.phase, 2)
    : 'Ctrl / E';

  const handleTogglePhaseClick = () => {
    stageActionRef.current?.togglePhase();
  };

  const handleHopClick = () => {
    stageActionRef.current?.triggerJump();
  };

  const handleTiltButtonClick = () => {
    if (tiltStatus === 'needs-permission' || tiltStatus === 'denied') {
      const devOrient =
        window.DeviceOrientationEvent as DeviceOrientationConstructorWithPermission;
      if (typeof devOrient?.requestPermission === 'function') {
        devOrient
          .requestPermission()
          .then((res) => {
            setTiltStatus(res === 'granted' ? 'active' : 'denied');
          })
          .catch(() => {
            setTiltStatus('denied');
          });
      }
      return;
    }
    if (tiltStatus === 'active') {
      setTiltStatus('off');
    } else if (tiltStatus === 'off') {
      setTiltStatus('active');
    }
  };

  const showTiltControl =
    tiltStatus === 'needs-permission' ||
    tiltStatus === 'denied' ||
    ((tiltStatus === 'active' || tiltStatus === 'off') &&
      (isTouchDevice || tiltDetected));

  return (
    <div className="relative w-full h-full overflow-y-auto overflow-x-hidden">
      <canvas ref={canvasRef} className="fixed inset-0 w-full h-full touch-none" />
      <WinterFestivalOverlay />

      {/* Top-right Story Visibility, Language & Sound toggles (Frosty Glass) */}
      <div
        data-ui-panel="audio"
        className="fixed top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] z-20 flex items-center gap-2"
      >
        <LanguageSelector variant="frosty" isLightBg={isLightBg} />

        <button
          type="button"
          onClick={() => setMenuHidden((prev) => !prev)}
          aria-expanded={!menuHidden}
          aria-label={menuHidden ? t.titleScreen.showMenuAria : t.titleScreen.hideMenuAria}
          className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 min-h-[40px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-xl backdrop-saturate-150 ${
            menuHidden
              ? isLightBg
                ? 'bg-sky-700 border-sky-800 text-white hover:bg-sky-600 shadow-md'
                : 'bg-gradient-to-r from-sky-300 via-cyan-200 to-sky-100 border-white/60 text-slate-950 font-semibold hover:from-sky-200 hover:to-white shadow-md shadow-sky-500/25'
              : isLightBg
                ? 'bg-white/75 border-sky-900/15 text-slate-800 hover:bg-white shadow-sm'
                : 'bg-sky-100/[0.10] border-sky-100/25 text-sky-50 hover:bg-sky-100/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]'
          }`}
        >
          {menuHidden ? (
            <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{menuHidden ? t.titleScreen.showMenu : t.titleScreen.hideMenu}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (muted) soundEngine.unlock();
            onToggleMute();
          }}
          aria-pressed={!muted}
          aria-label={muted ? t.common.unmuteAudio : t.common.muteAudio}
          className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 min-h-[40px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-xl backdrop-saturate-150 ${
            isLightBg
              ? 'bg-white/75 border-sky-900/15 text-slate-800 hover:bg-white shadow-sm'
              : 'bg-sky-100/[0.10] border-sky-100/25 text-sky-50 hover:bg-sky-100/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]'
          }`}
        >
          <span aria-hidden="true">{muted ? '✕' : '♪'}</span>
          <span>{muted ? t.common.muted : t.common.soundOn}</span>
        </button>
      </div>

      {/* Main asymmetric left-rail UI (Frosty Glass) */}
      {!menuHidden && (
        <div className="relative z-10 min-h-full w-full flex items-center px-5 sm:px-8 lg:px-14 pt-[max(4rem,env(safe-area-inset-top))] pb-[max(5.75rem,env(safe-area-inset-bottom))] pointer-events-none">
          <div
            data-ui-panel="menu"
            className={`pointer-events-auto w-full max-w-xl lg:max-w-[460px] mx-auto lg:mx-0 flex flex-col items-start text-left rounded-2xl p-5 sm:p-6 lg:p-7 backdrop-blur-2xl backdrop-saturate-150 border ${
              isLightBg
                ? 'bg-gradient-to-br from-white/86 via-sky-50/78 to-cyan-50/72 border-sky-900/15 ring-1 ring-inset ring-white/80 shadow-lg shadow-sky-950/10'
                : 'bg-gradient-to-br from-sky-100/[0.15] via-cyan-100/[0.07] to-slate-950/55 border-sky-100/25 ring-1 ring-inset ring-white/15 shadow-[0_24px_64px_rgba(3,12,28,0.48)]'
            }`}
          >
            {/* Header */}
            <p
              className={`text-[11px] sm:text-xs uppercase tracking-[0.22em] font-semibold ${
                isLightBg ? 'text-sky-700' : 'text-sky-200'
              }`}
            >
              {t.titleScreen.kicker}
            </p>

            <h1
              className={`font-display text-4xl sm:text-5xl lg:text-[3.25rem] leading-[1.04] font-semibold tracking-tight mt-1.5 text-balance ${
                isLightBg
                  ? 'text-slate-900'
                  : 'text-white drop-shadow-[0_2px_14px_rgba(125,211,252,0.22)]'
              }`}
            >
              {t.common.appTitle}
            </h1>

            <p
              className={`text-sm leading-relaxed mt-2.5 max-w-md ${
                isLightBg ? 'text-slate-700' : 'text-sky-100/85'
              }`}
            >
              {t.titleScreen.synopsis}
            </p>

            {/* Difficulty Selector */}
            <div className="mt-4 w-full flex flex-col items-start gap-1.5">
              <div
                role="radiogroup"
                aria-label={t.titleScreen.difficultyAria}
                className={`inline-flex items-center gap-1 p-1 rounded-xl border ${
                  isLightBg
                    ? 'bg-sky-900/5 border-sky-900/12'
                    : 'bg-white/[0.07] border-sky-100/18'
                }`}
              >
                {DIFFICULTY_OPTIONS.map((opt) => {
                  const cfg = t.titleScreen.difficulties[opt];
                  const active = difficulty === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onSelectDifficulty(opt)}
                      className={`px-3.5 py-1.5 min-h-[36px] rounded-lg text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? isLightBg
                            ? 'bg-sky-700 text-white font-semibold shadow-sm'
                            : 'bg-gradient-to-r from-sky-200 via-cyan-100 to-white text-slate-950 font-semibold shadow-sm shadow-cyan-400/25'
                          : isLightBg
                            ? 'text-slate-700 hover:text-slate-950 hover:bg-sky-900/8 font-medium'
                            : 'text-sky-100/80 hover:text-white hover:bg-white/[0.12] font-medium'
                      }`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
              <p
                className={`text-xs leading-snug ${
                  isLightBg ? 'text-slate-600' : 'text-sky-100/70'
                }`}
              >
                {t.titleScreen.difficulties[difficulty].description}
              </p>
            </div>

            {/* Group 1: Campaign Play Focus */}
            <div className="mt-5 w-full flex flex-col gap-2">
              <button
                type="button"
                onClick={hasProgress ? onContinue : onStartNew}
                className={`w-full px-5 min-h-[46px] py-2.5 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap truncate cursor-pointer shadow-md ${
                  isLightBg
                    ? 'bg-sky-700 hover:bg-sky-600 text-white shadow-sky-900/15'
                    : 'bg-gradient-to-r from-sky-300 via-cyan-200 to-sky-100 hover:from-sky-200 hover:via-cyan-100 hover:to-white text-slate-950 shadow-sky-500/25 ring-1 ring-white/55'
                }`}
              >
                {hasProgress
                  ? `${t.titleScreen.continueChapter} · ${highestChapterLabel}`
                  : t.titleScreen.startJourney}
              </button>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={onOpenChapters}
                  className={`flex-1 min-w-[92px] px-3 min-h-[38px] py-1.5 rounded-lg font-medium text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isLightBg
                      ? 'bg-sky-900/[0.06] text-slate-800 hover:bg-sky-900/[0.12]'
                      : 'bg-white/[0.07] text-sky-50 hover:bg-white/[0.15]'
                  }`}
                >
                  {t.titleScreen.chapters}
                </button>
                <button
                  type="button"
                  onClick={onWatchIntro}
                  className={`flex-1 min-w-[92px] px-3 min-h-[38px] py-1.5 rounded-lg font-medium text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isLightBg
                      ? 'bg-sky-900/[0.06] text-slate-800 hover:bg-sky-900/[0.12]'
                      : 'bg-white/[0.07] text-sky-50 hover:bg-white/[0.15]'
                  }`}
                >
                  {t.titleScreen.storyIntro}
                </button>
                {hasProgress && (
                  <button
                    type="button"
                    onClick={onStartNew}
                    className={`flex-1 min-w-[92px] px-3 min-h-[38px] py-1.5 rounded-lg font-medium text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isLightBg
                        ? 'bg-sky-900/[0.06] text-slate-800 hover:bg-sky-900/[0.12]'
                        : 'bg-white/[0.07] text-sky-50 hover:bg-white/[0.15]'
                    }`}
                  >
                    {t.titleScreen.newJourney}
                  </button>
                )}
              </div>
            </div>

            {/* Group 2: Modes & Community */}
            <div
              className={`mt-4 pt-3.5 w-full border-t ${
                isLightBg ? 'border-sky-900/12' : 'border-sky-100/15'
              }`}
            >
              <p
                className={`text-xs font-medium mb-2 ${
                  isLightBg ? 'text-slate-600' : 'text-sky-100/70'
                }`}
              >
                {t.titleScreen.groupModes}
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {onOpenBossRush && (
                  <button
                    type="button"
                    onClick={onOpenBossRush}
                    className={`px-3.5 min-h-[38px] py-1.5 rounded-lg font-medium text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isLightBg
                        ? 'bg-sky-900/[0.06] text-slate-800 hover:bg-sky-900/[0.12]'
                        : 'bg-white/[0.07] text-sky-50 hover:bg-white/[0.15]'
                    }`}
                  >
                    {t.titleScreen.bossRushDaily}
                  </button>
                )}
                {onOpenWorkshop && (
                  <button
                    type="button"
                    onClick={onOpenWorkshop}
                    className={`px-3.5 min-h-[38px] py-1.5 rounded-lg font-medium text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isLightBg
                        ? 'bg-sky-900/[0.06] text-slate-800 hover:bg-sky-900/[0.12]'
                        : 'bg-white/[0.07] text-sky-50 hover:bg-white/[0.15]'
                    }`}
                  >
                    {t.titleScreen.workshop}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenLeaderboard}
                  className={`px-3.5 min-h-[38px] py-1.5 rounded-lg font-medium text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isLightBg
                      ? 'bg-sky-900/[0.06] text-slate-800 hover:bg-sky-900/[0.12]'
                      : 'bg-white/[0.07] text-sky-50 hover:bg-white/[0.15]'
                  }`}
                >
                  {t.titleScreen.leaderboard}
                </button>
              </div>
            </div>

            {/* Group 3: Progress & Setup */}
            <div
              className={`mt-4 pt-3.5 w-full border-t ${
                isLightBg ? 'border-sky-900/12' : 'border-sky-100/15'
              }`}
            >
              <div className="flex items-center justify-between gap-3 mb-2">
                <p
                  className={`text-xs font-medium ${
                    isLightBg ? 'text-slate-600' : 'text-sky-100/70'
                  }`}
                >
                  {t.titleScreen.groupProgress}
                </p>
                <span
                  className={`text-xs font-mono tabular-nums font-medium whitespace-nowrap ${
                    isLightBg ? 'text-sky-700' : 'text-cyan-200'
                  }`}
                >
                  {t.titleScreen.walletPrefix}: {lumenBalance.toLocaleString(languageInfo.bcp47)} {t.common.lumens}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={onOpenQuests}
                  className={`px-3.5 min-h-[38px] py-1.5 rounded-lg font-medium text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isLightBg
                      ? 'bg-sky-900/[0.06] text-slate-800 hover:bg-sky-900/[0.12]'
                      : 'bg-white/[0.07] text-sky-50 hover:bg-white/[0.15]'
                  }`}
                >
                  {t.titleScreen.dailyQuests}{' '}
                  <span className="font-mono tabular-nums text-xs opacity-80">
                    ({dailyQuestsCompleted}/3)
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onOpenShop}
                  className={`px-3.5 min-h-[38px] py-1.5 rounded-lg font-medium text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isLightBg
                      ? 'bg-sky-900/[0.06] text-slate-800 hover:bg-sky-900/[0.12]'
                      : 'bg-white/[0.07] text-sky-50 hover:bg-white/[0.15]'
                  }`}
                >
                  {t.titleScreen.skinShop}
                </button>
                <button
                  type="button"
                  onClick={onOpenControls}
                  className={`px-3.5 min-h-[38px] py-1.5 rounded-lg font-medium text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isLightBg
                      ? 'bg-sky-900/[0.06] text-slate-800 hover:bg-sky-900/[0.12]'
                      : 'bg-white/[0.07] text-sky-50 hover:bg-white/[0.15]'
                  }`}
                >
                  {t.titleScreen.controls}
                </button>
              </div>
            </div>

            {/* Quiet desktop-only keyboard shortcut reminder */}
            <div
              className={`hidden md:flex mt-4 pt-3 w-full border-t flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] ${
                isLightBg
                  ? 'border-sky-900/10 text-slate-500'
                  : 'border-sky-100/10 text-sky-100/60'
              }`}
            >
              <span>{t.titleScreen.moveLabel}: {moveKeysLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{t.titleScreen.jumpLabel}: {jumpKeysLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{t.titleScreen.phaseLabel}: {phaseKeysLabel}</span>
            </div>
          </div>
        </div>
      )}

      {/* Bottom-right Playable Playground Quick Controls & Hint (Frosty Glass) */}
      <div
        data-ui-panel="playground-controls"
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-20 flex flex-col items-end gap-1.5"
      >
        <div className="flex items-center gap-2">
          {showTiltControl && (
            <button
              type="button"
              onClick={handleTiltButtonClick}
              aria-pressed={tiltStatus === 'active'}
              className={`px-3 min-h-[38px] rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-xl backdrop-saturate-150 ${
                tiltStatus === 'denied'
                  ? isLightBg
                    ? 'bg-white/75 border-sky-900/15 text-slate-700 hover:bg-white'
                    : 'bg-sky-100/[0.08] border-sky-100/20 text-sky-100/80 hover:bg-sky-100/[0.16]'
                  : tiltStatus === 'active'
                    ? isLightBg
                      ? 'bg-cyan-100/90 border-cyan-700/35 text-cyan-900 hover:bg-cyan-200/90'
                      : 'bg-cyan-300/[0.16] border-cyan-200/40 text-cyan-100 hover:bg-cyan-300/[0.24] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                    : isLightBg
                      ? 'bg-white/80 border-sky-900/15 text-slate-800 hover:bg-white'
                      : 'bg-sky-100/[0.10] border-sky-100/25 text-sky-50 hover:bg-sky-100/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
              }`}
            >
              {tiltStatus === 'needs-permission'
                ? t.titleScreen.enableTilt
                : tiltStatus === 'denied'
                  ? t.titleScreen.retryTilt
                  : tiltStatus === 'active'
                    ? t.titleScreen.tiltOn
                    : t.titleScreen.tiltOff}
            </button>
          )}
          <button
            type="button"
            onClick={handleTogglePhaseClick}
            className={`px-3 min-h-[38px] rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-xl backdrop-saturate-150 ${
              phasePlane === 'a'
                ? isLightBg
                  ? 'bg-sky-100/85 border-sky-700/30 text-sky-900 hover:bg-sky-200/85'
                  : 'bg-sky-300/[0.14] border-sky-200/35 text-sky-100 hover:bg-sky-300/[0.22] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                : isLightBg
                  ? 'bg-amber-100/85 border-amber-700/30 text-amber-900 hover:bg-amber-200/85'
                  : 'bg-amber-200/[0.14] border-amber-200/35 text-amber-100 hover:bg-amber-200/[0.22] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
            }`}
          >
            {phasePlane === 'a' ? t.titleScreen.phaseCobaltA : t.titleScreen.phaseCopperB}
          </button>
          <button
            type="button"
            onClick={handleHopClick}
            className={`px-3 min-h-[38px] rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-xl backdrop-saturate-150 ${
              isLightBg
                ? 'bg-white/80 border-sky-900/15 text-slate-800 hover:bg-white'
                : 'bg-sky-100/[0.10] border-sky-100/25 text-sky-50 hover:bg-sky-100/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
            }`}
          >
            {t.titleScreen.hop}
          </button>
        </div>
        <p
          className={`text-[11px] tracking-wide pointer-events-none select-none text-right ${
            isLightBg ? 'text-slate-600' : 'text-sky-100/75'
          }`}
        >
          {playerActive
            ? `${t.titleScreen.hintReachPortal}${stageSparksHit > 0 ? ` · ${stageSparksHit} ${t.titleScreen.hintSparksSuffix}` : ''}`
            : showTiltControl && tiltStatus === 'denied'
              ? t.titleScreen.hintSensorsBlocked
              : showTiltControl && tiltStatus === 'active'
                ? t.titleScreen.hintTiltActive
                : showTiltControl && tiltStatus === 'needs-permission'
                  ? t.titleScreen.hintTiltPermission
                  : isTouchDevice
                    ? t.titleScreen.hintTouchStage
                    : t.titleScreen.hintDesktopStage}
        </p>
      </div>
    </div>
  );
};
