import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { soundEngine } from '../audio/soundEngine';
import { ControlIconGlyph } from '../components/ControlIconGlyph';
import { LevelTitleCard } from '../components/LevelTitleCard';
import {
  createDefaultControlsStore,
  formatKeyBindingsSummary,
  getActiveControlProfile,
  getControlAccentClasses,
  getControlShapeClass,
  type ControlProfile,
} from './controlsConfig';
import { TOTAL_LUMENS } from './levels';
import {
  getShopSkinById,
  getSovereignAuraPalette,
  isAscendedSovereignSkin,
  isDarkCoreSovereignSkin,
} from './skins';

import type { LevelProgressState } from './types';

interface Sanctuary3DProps {
  lumensCount: number;
  deaths: number;
  elapsedSeconds: number;
  muted: boolean;
  equippedDotSkin?: string | null;
  equippedBgSkin?: string | null;
  controlProfile?: ControlProfile;
  onToggleMute: () => void;
  onOpenChapters: () => void;
  onOpenControls?: () => void;
  onJourneyComplete: () => void;
  onProgressChange?: (state: LevelProgressState) => void;
}

type LensMode = '3d' | '2d_slice' | 'orbit';

interface PlatformBox {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
}

const DIALOGUE_BEATS = [
  {
    speaker: 'The Creator',
    text: 'Welcome, Dot. From a quiet square in Flat Town across twelve levels of ink and light, you climbed out of your plane to meet me.',
  },
  {
    speaker: 'Dot',
    text: 'Everything here has volume—front, back, and depth! This is what I saw in that single flashing moment when the Pulsing Circle caught me.',
  },
  {
    speaker: 'The Creator',
    text: 'Yet look above the Sanctuary, Dot. Notice that violet lattice folding through the sky—even I cannot comprehend what casts it.',
  },
  {
    speaker: 'Dot',
    text: 'Wait... even you don’t understand it? You mean there is a dimension higher than the 3D dimension?!',
  },
  {
    speaker: 'The Creator',
    text: 'Yes. Beyond height, width, and depth lies a Fourth Dimension ruled by an entity whispered of only as the 4D Monarch.',
  },
  {
    speaker: 'The Creator',
    text: 'Take this new mission, Dot: step past my Sanctuary through the fifteen levels ahead, and discover what lies beyond the 3rd dimension.',
  },
];

// Reusable math scratchpads outside animation tick (zero GC)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function createDraftingStoneTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#182030';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.08)';
  ctx.lineWidth = 2;
  const step = 64;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Brass corner ticks
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, 492, 492);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.6)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const Sanctuary3D: React.FC<Sanctuary3DProps> = ({
  lumensCount,
  deaths,
  elapsedSeconds,
  muted,
  equippedDotSkin = null,
  equippedBgSkin = null,
  controlProfile,
  onToggleMute,
  onOpenChapters,
  onOpenControls,
  onJourneyComplete,
  onProgressChange,
}) => {
  const effectiveControlProfile =
    controlProfile ?? getActiveControlProfile(createDefaultControlsStore());
  const controlProfileRef = useRef(effectiveControlProfile);
  controlProfileRef.current = effectiveControlProfile;

  const mountRef = useRef<HTMLDivElement | null>(null);
  const [lensMode, setLensMode] = useState<LensMode>('3d');
  const [dockCollapsed, setDockCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
  );
  const [nearCreator, setNearCreator] = useState(false);
  const [dialogueIndex, setDialogueIndex] = useState<number | null>(null);
  const [metCreator, setMetCreator] = useState(false);
  const [webglLost, setWebglLost] = useState(false);

  const lensModeRef = useRef<LensMode>(lensMode);
  lensModeRef.current = lensMode;

  const dialogueActiveRef = useRef(false);
  dialogueActiveRef.current = dialogueIndex !== null;

  const metCreatorRef = useRef(false);
  metCreatorRef.current = metCreator;

  const onProgressRef = useRef(onProgressChange);
  onProgressRef.current = onProgressChange;

  const equippedDotSkinRef = useRef(equippedDotSkin);
  equippedDotSkinRef.current = equippedDotSkin;

  const equippedBgSkinRef = useRef(equippedBgSkin);
  equippedBgSkinRef.current = equippedBgSkin;

  const skinTargetsRef = useRef<{
    scene: THREE.Scene;
    dotBodyMat: THREE.MeshStandardMaterial;
    eyeMat: THREE.MeshStandardMaterial;
    gimbalMatA: THREE.MeshStandardMaterial;
    gimbalMatB: THREE.MeshStandardMaterial;
    sovereignTrailPoints: THREE.Points;
    sovereignTrailMat: THREE.ShaderMaterial;
    rimLight: THREE.PointLight;
    bgPrismMat: THREE.MeshStandardMaterial;
  } | null>(null);

  const touchMoveRef = useRef({ x: 0, z: 0, jump: false });

  useEffect(() => {
    const targets = skinTargetsRef.current;
    if (!targets) return;
    const dotSkin = getShopSkinById(equippedDotSkin)?.dotPalette;
    const bgSkin = getShopSkinById(equippedBgSkin)?.bgPalette;
    const hasSovereign = isAscendedSovereignSkin(equippedDotSkin);
    const isDarkSovereign = isDarkCoreSovereignSkin(equippedDotSkin);

    targets.dotBodyMat.color.setHex(dotSkin?.bodyHex ?? 0xfffbeb);
    targets.dotBodyMat.emissive.setHex(dotSkin?.emissiveHex ?? 0xf59e0b);
    targets.dotBodyMat.emissiveIntensity = isDarkSovereign ? 0.12 : 0.22;
    targets.eyeMat.color.setHex(dotSkin?.eyeHex ?? 0x0f172a);
    targets.eyeMat.emissive.setHex(
      isDarkSovereign ? (dotSkin?.eyeHex ?? 0xfef08a) : 0x000000,
    );
    targets.eyeMat.emissiveIntensity = isDarkSovereign ? 0.45 : 0;

    targets.sovereignTrailPoints.visible = hasSovereign;
    if (hasSovereign) {
      const auraPal = getSovereignAuraPalette(equippedDotSkin);
      targets.sovereignTrailMat.uniforms.uColorA.value.set(
        auraPal.particleColors[0],
      );
      targets.sovereignTrailMat.uniforms.uColorB.value.set(
        auraPal.particleColors[2],
      );
      targets.gimbalMatA.color.set(
        dotSkin?.trailRimColor ?? auraPal.particleColors[1],
      );
      targets.gimbalMatA.emissive.set(
        dotSkin?.trailRimColor ?? auraPal.particleColors[1],
      );
      targets.gimbalMatA.emissiveIntensity = 0.35;
      targets.gimbalMatB.color.set(auraPal.particleColors[0]);
      targets.gimbalMatB.emissive.set(auraPal.particleColors[0]);
      targets.gimbalMatB.emissiveIntensity = 0.35;
    } else {
      targets.gimbalMatA.color.setHex(0xeab308);
      targets.gimbalMatA.emissive.setHex(0x000000);
      targets.gimbalMatA.emissiveIntensity = 0;
      targets.gimbalMatB.color.setHex(0xd97706);
      targets.gimbalMatB.emissive.setHex(0x000000);
      targets.gimbalMatB.emissiveIntensity = 0;
    }
    const skyHex = bgSkin?.skyHex ?? 0x080c15;
    targets.scene.background = new THREE.Color(skyHex);
    targets.scene.fog = new THREE.FogExp2(skyHex, 0.018);
    targets.rimLight.color.setHex(bgSkin?.premiumFx?.landingRingHex ?? 0xfbbf24);
    targets.bgPrismMat.color.setHex(bgSkin?.premiumFx?.landingRingHex ?? 0xfbbf24);
    targets.bgPrismMat.emissive.setHex(bgSkin?.premiumFx?.landingSparkHex ?? 0xf59e0b);
  }, [equippedDotSkin, equippedBgSkin]);

  useEffect(() => {
    soundEngine.unlock();
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect Software WebGL
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    const initialBgSkin = getShopSkinById(equippedBgSkinRef.current)?.bgPalette;
    const bgHex = initialBgSkin?.skyHex ?? 0x080c15;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.018);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 180);
    camera.position.set(0, 6.5, 25);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglLost(true);
    };
    const handleContextRestored = () => {
      setWebglLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      handleContextRestored,
    );

    // Mandatory studio environment reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04,
    ).texture;
    pmremGenerator.dispose();

    // Three-point warm/cool lighting rig
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    keyLight.position.set(14, 24, 14);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    const d = 26;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 65;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(
      initialBgSkin?.premiumFx?.landingRingHex ?? 0xfbbf24,
      2.2,
      42,
      1.4,
    );
    rimLight.position.set(0, 8.5, -22);
    scene.add(rimLight);

    // Procedural Textures
    const stoneTex = createDraftingStoneTexture();
    stoneTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const shadowTex = createContactShadowTexture();

    // Shared PBR materials
    const stoneMat = new THREE.MeshStandardMaterial({
      map: stoneTex,
      roughness: 0.72,
      metalness: 0.14,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.24,
      metalness: 0.88,
    });
    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.34,
      metalness: 0.82,
    });
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.55,
      metalness: 0.65,
    });
    const ceramicMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.45,
      metalness: 0.08,
    });

    // === 1. SANCTUARY PLATFORMS (Stepping causeway to Creator's Apex Dais) ===
    const platformDefs: PlatformBox[] = [
      { x: 0, y: 0, z: 15, w: 6.4, h: 1.0, d: 6.4 },
      { x: 0, y: 0.75, z: 8, w: 4.4, h: 1.0, d: 4.4 },
      { x: 0, y: 1.5, z: 1.5, w: 4.4, h: 1.0, d: 4.4 },
      { x: 0, y: 2.25, z: -5, w: 4.4, h: 1.0, d: 4.4 },
      { x: 0, y: 3.0, z: -15.5, w: 12.5, h: 1.4, d: 12.5 }, // Apex Dais
    ];

    const platformGroup = new THREE.Group();
    const disposables: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[] = [
      stoneTex,
      shadowTex,
      stoneMat,
      brassMat,
      copperMat,
      titaniumMat,
      ceramicMat,
    ];

    platformDefs.forEach((pf, idx) => {
      const geo = new THREE.BoxGeometry(pf.w, pf.h, pf.d);
      const mesh = new THREE.Mesh(geo, stoneMat);
      mesh.position.set(pf.x, pf.y - pf.h * 0.5, pf.z);
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      platformGroup.add(mesh);
      disposables.push(geo);

      // Brushed brass perimeter trim (offset slightly so zero Z-fighting)
      const trimGeo = new THREE.BoxGeometry(pf.w + 0.16, 0.14, pf.d + 0.16);
      const trim = new THREE.Mesh(
        trimGeo,
        idx === platformDefs.length - 1 ? brassMat : titaniumMat,
      );
      trim.position.set(pf.x, pf.y - 0.1, pf.z);
      trim.receiveShadow = true;
      platformGroup.add(trim);
      disposables.push(trimGeo);
    });
    scene.add(platformGroup);

    // === 2. COMPOSITE 3D DOT AVATAR (6 Parts) ===
    const initialDotSkin = getShopSkinById(equippedDotSkinRef.current)?.dotPalette;
    const dotGroup = new THREE.Group();
    const dotBodyGeo = new THREE.SphereGeometry(0.62, 32, 24);
    const dotBodyMat = new THREE.MeshStandardMaterial({
      color: initialDotSkin?.bodyHex ?? 0xfffbeb,
      emissive: initialDotSkin?.emissiveHex ?? 0xf59e0b,
      emissiveIntensity: 0.22,
      roughness: 0.22,
      metalness: 0.12,
    });
    const dotBody = new THREE.Mesh(dotBodyGeo, dotBodyMat);
    dotBody.position.y = 0.65;
    dotBody.castShadow = true;
    dotGroup.add(dotBody);

    // Two expressive visor eyes
    const eyeGeo = new THREE.SphereGeometry(0.11, 16, 12);
    const eyeMat = new THREE.MeshStandardMaterial({
      color: initialDotSkin?.eyeHex ?? 0x0f172a,
      roughness: 0.15,
      metalness: 0.3,
    });
    const initialSovereign = isAscendedSovereignSkin(equippedDotSkinRef.current);
    const initialDarkSovereign = isDarkCoreSovereignSkin(
      equippedDotSkinRef.current,
    );
    dotBodyMat.emissiveIntensity = initialDarkSovereign ? 0.12 : 0.22;
    eyeMat.emissive.setHex(
      initialDarkSovereign ? (initialDotSkin?.eyeHex ?? 0xfef08a) : 0x000000,
    );
    eyeMat.emissiveIntensity = initialDarkSovereign ? 0.45 : 0;
    const initialAuraPal = getSovereignAuraPalette(equippedDotSkinRef.current);

    // Sovereign Floating Particle Trail (3D world-space glowing motes)
    const SOVEREIGN_3D_TRAIL_COUNT = 44;
    const trailPositions = new Float32Array(SOVEREIGN_3D_TRAIL_COUNT * 3);
    const trailSeeds = new Float32Array(SOVEREIGN_3D_TRAIL_COUNT);
    const trailLifes = new Float32Array(SOVEREIGN_3D_TRAIL_COUNT);
    const trailVels = Array.from({ length: SOVEREIGN_3D_TRAIL_COUNT }, () => ({
      vx: 0,
      vy: 0.4,
      vz: 0,
      life: Math.random(),
      maxLife: 0.9 + Math.random() * 0.6,
    }));
    for (let i = 0; i < SOVEREIGN_3D_TRAIL_COUNT; i++) {
      trailPositions[i * 3] = 0;
      trailPositions[i * 3 + 1] = 10.5;
      trailPositions[i * 3 + 2] = 15;
      trailSeeds[i] = Math.random() * Math.PI * 2;
      trailLifes[i] = 1;
    }
    const sovereignTrailGeo = new THREE.BufferGeometry();
    sovereignTrailGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(trailPositions, 3),
    );
    sovereignTrailGeo.setAttribute(
      'aLife',
      new THREE.BufferAttribute(trailLifes, 1),
    );
    sovereignTrailGeo.setAttribute(
      'aSeed',
      new THREE.BufferAttribute(trailSeeds, 1),
    );
    const sovereignTrailMat = new THREE.ShaderMaterial({
      uniforms: {
        uColorA: { value: new THREE.Color(initialAuraPal.particleColors[0]) },
        uColorB: { value: new THREE.Color(initialAuraPal.particleColors[2]) },
        uPixelRatio: {
          value: isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
        },
      },
      vertexShader: `
        attribute float aLife;
        attribute float aSeed;
        uniform float uPixelRatio;
        varying float vLife;
        varying float vSeed;
        void main() {
          vLife = aLife;
          vSeed = aSeed;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          float fade = sin(clamp(aLife, 0.0, 1.0) * 3.14159265);
          gl_PointSize = (18.0 + 10.0 * fade) * uPixelRatio * (1.0 / max(1.0, -mvPos.z * 0.12));
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying float vLife;
        varying float vSeed;
        void main() {
          vec2 cxy = 2.0 * gl_PointCoord - 1.0;
          float r2 = dot(cxy, cxy);
          if (r2 > 1.0) discard;
          float glow = exp(-r2 * 3.2);
          float fade = sin(clamp(vLife, 0.0, 1.0) * 3.14159265);
          vec3 col = mix(uColorA, uColorB, 0.5 + 0.5 * sin(vSeed));
          gl_FragColor = vec4(col, glow * fade * 0.85);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sovereignTrailPoints = new THREE.Points(
      sovereignTrailGeo,
      sovereignTrailMat,
    );
    sovereignTrailPoints.frustumCulled = false;
    sovereignTrailPoints.visible = initialSovereign;
    scene.add(sovereignTrailPoints);

    const gimbalMatA = new THREE.MeshStandardMaterial({
      color: initialSovereign
        ? (initialDotSkin?.trailRimColor ?? initialAuraPal.particleColors[1])
        : 0xeab308,
      emissive: initialSovereign
        ? (initialDotSkin?.trailRimColor ?? initialAuraPal.particleColors[1])
        : 0x000000,
      emissiveIntensity: initialSovereign ? 0.35 : 0,
      roughness: 0.24,
      metalness: 0.88,
    });
    const gimbalMatB = new THREE.MeshStandardMaterial({
      color: initialSovereign ? initialAuraPal.particleColors[0] : 0xd97706,
      emissive: initialSovereign ? initialAuraPal.particleColors[0] : 0x000000,
      emissiveIntensity: initialSovereign ? 0.35 : 0,
      roughness: 0.3,
      metalness: 0.84,
    });

    const bgPrismMat = new THREE.MeshStandardMaterial({
      color: initialBgSkin?.premiumFx?.landingRingHex ?? 0xfbbf24,
      emissive: initialBgSkin?.premiumFx?.landingSparkHex ?? 0xf59e0b,
      emissiveIntensity: initialBgSkin?.premiumFx ? 0.55 : 0.35,
      roughness: 0.35,
      metalness: 0.7,
    });

    skinTargetsRef.current = {
      scene,
      dotBodyMat,
      eyeMat,
      gimbalMatA,
      gimbalMatB,
      sovereignTrailPoints,
      sovereignTrailMat,
      rimLight,
      bgPrismMat,
    };
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.2, 0.72, -0.53);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(0.2, 0.72, -0.53);
    dotGroup.add(eyeL, eyeR);

    // Two orbiting gyroscope rings symbolizing Dot's 3rd axis
    const gimbalGeo = new THREE.TorusGeometry(0.88, 0.038, 12, 48);
    const gimbalA = new THREE.Mesh(gimbalGeo, gimbalMatA);
    gimbalA.position.y = 0.65;
    const gimbalB = new THREE.Mesh(gimbalGeo, gimbalMatB);
    gimbalB.position.y = 0.65;
    gimbalB.rotation.x = Math.PI * 0.5;
    dotGroup.add(gimbalA, gimbalB);

    // Contact shadow plane directly under Dot
    const dotShadowGeo = new THREE.PlaneGeometry(1.7, 1.7);
    const dotShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const dotShadow = new THREE.Mesh(dotShadowGeo, dotShadowMat);
    dotShadow.rotation.x = -Math.PI * 0.5;
    dotShadow.position.y = 0.02;
    dotGroup.add(dotShadow);

    dotGroup.position.set(0, 10.5, 15);
    scene.add(dotGroup);
    disposables.push(
      dotBodyGeo,
      dotBodyMat,
      eyeGeo,
      eyeMat,
      gimbalGeo,
      gimbalMatA,
      gimbalMatB,
      dotShadowGeo,
      dotShadowMat,
      sovereignTrailGeo,
      sovereignTrailMat,
    );

    // === 3. THE 3D CREATOR ARCHITECT SCULPTURE (10-Part Composite Group) ===
    const creatorGroup = new THREE.Group();
    creatorGroup.position.set(0, 3.0, -18.5);

    // Base pedestal
    const pedGeo = new THREE.CylinderGeometry(2.2, 2.7, 0.6, 8);
    const pedMesh = new THREE.Mesh(pedGeo, titaniumMat);
    pedMesh.position.y = 0.3;
    pedMesh.castShadow = true;
    pedMesh.receiveShadow = true;
    creatorGroup.add(pedMesh);

    const pedTrimGeo = new THREE.CylinderGeometry(2.35, 2.35, 0.12, 8);
    const pedTrim = new THREE.Mesh(pedTrimGeo, brassMat);
    pedTrim.position.y = 0.62;
    creatorGroup.add(pedTrim);

    // Radiant Crystalline Heart
    const heartGeo = new THREE.OctahedronGeometry(0.95, 0);
    const heartMat = new THREE.MeshPhysicalMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      roughness: 0.1,
      metalness: 0.05,
      clearcoat: 1.0,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: isSoftwareGl,
      opacity: isSoftwareGl ? 0.85 : 1.0,
      ior: 1.75,
      thickness: 1.2,
    });
    const heartMesh = new THREE.Mesh(heartGeo, heartMat);
    heartMesh.position.y = 3.1;
    heartMesh.castShadow = true;
    creatorGroup.add(heartMesh);

    // Three interlocking astrolabe rings
    const astroGeo1 = new THREE.TorusGeometry(2.05, 0.075, 16, 64);
    const astroGeo2 = new THREE.TorusGeometry(2.55, 0.06, 16, 64);
    const astroGeo3 = new THREE.TorusGeometry(3.05, 0.05, 16, 64);
    const astro1 = new THREE.Mesh(astroGeo1, brassMat);
    const astro2 = new THREE.Mesh(astroGeo2, copperMat);
    const astro3 = new THREE.Mesh(astroGeo3, titaniumMat);
    astro1.position.y = 3.1;
    astro2.position.y = 3.1;
    astro3.position.y = 3.1;
    creatorGroup.add(astro1, astro2, astro3);

    // Faceted Polyhedral Head / Crown
    const headGeo = new THREE.IcosahedronGeometry(0.75, 0);
    const headMesh = new THREE.Mesh(headGeo, ceramicMat);
    headMesh.position.y = 4.95;
    headMesh.castShadow = true;
    creatorGroup.add(headMesh);

    // Luminous Eye Visor facing Dot (+Z)
    const visorGeo = new THREE.BoxGeometry(0.82, 0.14, 0.35);
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    const visorMesh = new THREE.Mesh(visorGeo, visorMat);
    visorMesh.position.set(0, 4.95, 0.58);
    creatorGroup.add(visorMesh);

    // Three floating drafting-monolith spires (ExtrudeGeometry)
    const spireShape = new THREE.Shape();
    spireShape.moveTo(0, 0.9);
    spireShape.lineTo(0.28, 0);
    spireShape.lineTo(0, -0.9);
    spireShape.lineTo(-0.28, 0);
    spireShape.closePath();
    const spireGeo = new THREE.ExtrudeGeometry(spireShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    spireGeo.center();
    const spires: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const sp = new THREE.Mesh(spireGeo, i === 1 ? brassMat : titaniumMat);
      sp.castShadow = true;
      creatorGroup.add(sp);
      spires.push(sp);
    }

    // Creator grounded contact shadow
    const creatorShadowGeo = new THREE.PlaneGeometry(5.6, 5.6);
    const creatorShadow = new THREE.Mesh(creatorShadowGeo, dotShadowMat);
    creatorShadow.rotation.x = -Math.PI * 0.5;
    creatorShadow.position.y = 0.02;
    creatorGroup.add(creatorShadow);

    scene.add(creatorGroup);
    disposables.push(
      pedGeo,
      pedTrimGeo,
      heartGeo,
      heartMat,
      astroGeo1,
      astroGeo2,
      astroGeo3,
      headGeo,
      visorGeo,
      visorMat,
      spireGeo,
      creatorShadowGeo,
    );

    // === 4. INSTANCED BACKGROUND POLYHEDRA & LUMEN STARS ===
    const bgCount = 42;
    const bgPrismGeo = new THREE.OctahedronGeometry(0.45, 0);
    const bgInstanced = new THREE.InstancedMesh(bgPrismGeo, bgPrismMat, bgCount);
    for (let i = 0; i < bgCount; i++) {
      const angle = (i / bgCount) * Math.PI * 2;
      const radius = 18 + (i % 5) * 6;
      _dummy.position.set(
        Math.cos(angle) * radius,
        (Math.sin(i * 1.7) * 6) + 2,
        Math.sin(angle) * radius - 4,
      );
      _dummy.rotation.set(i * 0.6, i * 0.9, 0);
      const sc = 0.65 + (i % 4) * 0.35;
      _dummy.scale.setScalar(sc);
      _dummy.updateMatrix();
      bgInstanced.setMatrixAt(i, _dummy.matrix);
    }
    bgInstanced.instanceMatrix.needsUpdate = true;
    bgInstanced.computeBoundingSphere();
    scene.add(bgInstanced);
    disposables.push(bgPrismGeo, bgPrismMat);

    // === 4B. EXQUISITE BACKGROUND LANDING SHOCKWAVE & SPARK POOL ===
    const landRingGeo = new THREE.RingGeometry(0.55, 0.74, 36);
    const landRingPool: {
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      life: number;
      maxLife: number;
      maxScale: number;
    }[] = [];
    for (let i = 0; i < 4; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x67e8f9,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(landRingGeo, mat);
      mesh.rotation.x = -Math.PI * 0.5;
      mesh.visible = false;
      scene.add(mesh);
      disposables.push(mat);
      landRingPool.push({ mesh, mat, life: 1, maxLife: 0.55, maxScale: 3.2 });
    }
    disposables.push(landRingGeo);

    const landSparkGeo = new THREE.OctahedronGeometry(0.11, 0);
    const landSparkPool: {
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      vx: number;
      vy: number;
      vz: number;
      life: number;
      maxLife: number;
    }[] = [];
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(landSparkGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      disposables.push(mat);
      landSparkPool.push({
        mesh,
        mat,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 1,
        maxLife: 0.55,
      });
    }
    disposables.push(landSparkGeo);

    const trigger3DLandingFx = (
      x: number,
      y: number,
      z: number,
      ringHex: number,
      sparkHex: number,
    ) => {
      for (let r = 0; r < 2; r++) {
        const slot =
          landRingPool.find((item) => !item.mesh.visible) ??
          landRingPool[r % landRingPool.length];
        slot.mesh.visible = true;
        slot.mesh.position.set(x, y + 0.04, z);
        slot.mesh.scale.setScalar(0.35);
        slot.mat.color.setHex(r === 0 ? ringHex : sparkHex);
        slot.mat.opacity = 0.85;
        slot.life = -r * 0.06;
        slot.maxLife = 0.48 + r * 0.14;
        slot.maxScale = 2.6 + r * 1.15;
      }

      const burstCount = 12;
      let spawned = 0;
      for (let i = 0; i < landSparkPool.length && spawned < burstCount; i++) {
        const sp = landSparkPool[i];
        if (sp.mesh.visible) continue;
        const ang = (spawned / burstCount) * Math.PI * 2 + Math.random() * 0.25;
        const radialSpd = 2.0 + Math.random() * 2.4;
        sp.mesh.visible = true;
        sp.mesh.position.set(x, y + 0.15, z);
        sp.mesh.scale.setScalar(1.0);
        sp.mat.color.setHex(spawned % 2 === 0 ? ringHex : sparkHex);
        sp.mat.opacity = 0.95;
        sp.vx = Math.cos(ang) * radialSpd;
        sp.vy = 2.6 + Math.random() * 2.8;
        sp.vz = Math.sin(ang) * radialSpd;
        sp.life = 0;
        sp.maxLife = 0.45 + Math.random() * 0.25;
        spawned += 1;
      }
    };

    // === 5. MYSTERIOUS 4D HYPER-RIFT PROJECTION ABOVE CREATOR ===
    const riftGroup = new THREE.Group();
    riftGroup.position.set(0, 10.2, -25);
    const outerBoxGeo = new THREE.BoxGeometry(3.8, 3.8, 3.8);
    const outerEdgesGeo = new THREE.EdgesGeometry(outerBoxGeo);
    const innerBoxGeo = new THREE.BoxGeometry(1.9, 1.9, 1.9);
    const innerEdgesGeo = new THREE.EdgesGeometry(innerBoxGeo);
    const riftMat = new THREE.LineBasicMaterial({
      color: 0xe879f9,
      transparent: true,
      opacity: 0.72,
    });
    const riftInnerMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
    });
    const riftOuter = new THREE.LineSegments(outerEdgesGeo, riftMat);
    const riftInner = new THREE.LineSegments(innerEdgesGeo, riftInnerMat);
    riftGroup.add(riftOuter, riftInner);
    scene.add(riftGroup);
    disposables.push(
      outerBoxGeo,
      outerEdgesGeo,
      innerBoxGeo,
      innerEdgesGeo,
      riftMat,
      riftInnerMat,
    );

    // Pre-compile shaders on hardware GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // === PLAYER 3D KINEMATICS & CAMERA ORBIT ===
    const player = {
      x: 0,
      y: 10.5,
      z: 15,
      vx: 0,
      vy: -2.0,
      vz: 0,
      grounded: false,
      airJumpsRemaining: 1,
      yaw: 0,
    };
    let camOrbitYaw = 0;
    let camOrbitPitch = 0.28;
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const keysDown = new Set<string>();
    const keysJustPressed = new Set<string>();

    const onKeyDown = (e: KeyboardEvent) => {
      soundEngine.unlock();
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(
          e.code,
        )
      ) {
        e.preventDefault();
      }
      if (!keysDown.has(e.code)) {
        keysJustPressed.add(e.code);
      }
      keysDown.add(e.code);

      if (e.code === 'KeyH') {
        setDockCollapsed((prev) => !prev);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onPointerDown = (e: PointerEvent) => {
      soundEngine.unlock();
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      camOrbitYaw -= dx * 0.006;
      camOrbitPitch = THREE.MathUtils.clamp(
        camOrbitPitch + dy * 0.004,
        0.05,
        0.95,
      );
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    function findPlatformHeightAt(x: number, z: number, curY: number): number | null {
      let bestY: number | null = null;
      for (const pf of platformDefs) {
        const halfW = pf.w * 0.5 + 0.42;
        const halfD = pf.d * 0.5 + 0.42;
        if (
          Math.abs(x - pf.x) <= halfW &&
          Math.abs(z - pf.z) <= halfD &&
          curY >= pf.y - 1.05
        ) {
          if (bestY === null || pf.y > bestY) {
            bestY = pf.y;
          }
        }
      }
      return bestY;
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let wasNearCreator = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let last3DPct = -1;
    let last3DDone = -1;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Animate Creator sculpture
      creatorGroup.position.y = 3.0 + Math.sin(elapsed * 1.4) * 0.14;
      heartMesh.rotation.y = elapsed * 0.85;
      heartMesh.rotation.x = Math.sin(elapsed * 0.6) * 0.25;
      astro1.rotation.set(elapsed * 0.5, elapsed * 0.8, 0);
      astro2.rotation.set(-elapsed * 0.4, elapsed * 0.3, elapsed * 0.65);
      astro3.rotation.set(elapsed * 0.25, -elapsed * 0.55, elapsed * 0.2);
      headMesh.rotation.y = Math.sin(elapsed * 0.5) * 0.2;
      spires.forEach((sp, i) => {
        const a = elapsed * 0.45 + (i * Math.PI * 2) / 3;
        sp.position.set(
          Math.cos(a) * 4.1,
          2.8 + Math.sin(elapsed * 1.5 + i) * 0.35,
          Math.sin(a) * 4.1,
        );
        sp.rotation.y = -a;
      });

      // Animate 4D Hyper-Rift projection above Creator
      riftOuter.rotation.set(elapsed * 0.35, elapsed * 0.55, elapsed * 0.2);
      riftInner.rotation.set(-elapsed * 0.65, elapsed * 0.4, -elapsed * 0.48);
      const innerPulse = 0.78 + Math.sin(elapsed * 1.8) * 0.28;
      riftInner.scale.setScalar(innerPulse);

      // Animate Dot gyroscope rings
      gimbalA.rotation.y = elapsed * 1.6;
      gimbalA.rotation.x = Math.sin(elapsed * 1.1) * 0.45;
      gimbalB.rotation.z = -elapsed * 1.3;

      // Movement & Dimensional Controls (3D: Forward/Back + Strafe, Jump / Double Jump, Phase)
      if (!dialogueActiveRef.current) {
        const kb = controlProfileRef.current.keyBindings;
        const isAnyDown = (codes: string[]) =>
          codes.some((c) => keysDown.has(c));
        const isAnyJustPressed = (codes: string[]) =>
          codes.some((c) => keysJustPressed.has(c));

        if (isAnyJustPressed(kb.phase)) {
          const nextMode: LensMode =
            lensModeRef.current === '2d_slice' ? '3d' : '2d_slice';
          setLensMode(nextMode);
          soundEngine.playPhaseShift(nextMode === '2d_slice');
        }

        let inX =
          (isAnyDown(kb.moveRight) ? 1 : 0) -
          (isAnyDown(kb.moveLeft) ? 1 : 0) +
          touchMoveRef.current.x;
        let inZ =
          (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0) -
          (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) +
          touchMoveRef.current.z;

        const len = Math.hypot(inX, inZ);
        if (len > 1) {
          inX /= len;
          inZ /= len;
        }

        // Move relative to camera yaw
        const sinY = Math.sin(camOrbitYaw);
        const cosY = Math.cos(camOrbitYaw);
        const moveX = inX * cosY + inZ * sinY;
        const moveZ = -inX * sinY + inZ * cosY;

        const speed = 7.4;
        player.vx += (moveX * speed - player.vx) * Math.min(1, 10 * dt);
        player.vz += (moveZ * speed - player.vz) * Math.min(1, 10 * dt);

        if (Math.hypot(moveX, moveZ) > 0.1) {
          const targetYaw = Math.atan2(-moveX, -moveZ);
          let diff = targetYaw - player.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          player.yaw += diff * Math.min(1, 10 * dt);
        }

        const wantJump =
          isAnyJustPressed(kb.jump) || touchMoveRef.current.jump;
        touchMoveRef.current.jump = false;
        if (wantJump) {
          if (player.grounded) {
            player.vy = 9.4;
            player.grounded = false;
            player.airJumpsRemaining = 1;
            soundEngine.playJump();
          } else if (player.airJumpsRemaining > 0) {
            player.airJumpsRemaining -= 1;
            player.vy = 8.8;
            soundEngine.playDoubleJump();
          }
        }
      } else {
        player.vx *= 0.85;
        player.vz *= 0.85;
      }

      keysJustPressed.clear();

      player.vy -= 23.0 * dt;
      player.x += player.vx * dt;
      player.z += player.vz * dt;
      player.y += player.vy * dt;

      // Ground check
      const groundY = findPlatformHeightAt(player.x, player.z, player.y);
      if (groundY !== null && player.y <= groundY && player.vy <= 0) {
        if (!player.grounded && player.vy < -3) {
          soundEngine.playLand();
          const bgFx3D = getShopSkinById(equippedBgSkinRef.current)?.bgPalette
            ?.premiumFx;
          if (bgFx3D) {
            trigger3DLandingFx(
              player.x,
              groundY,
              player.z,
              bgFx3D.landingRingHex,
              bgFx3D.landingSparkHex,
            );
          }
        }
        player.y = groundY;
        player.vy = 0;
        player.grounded = true;
        player.airJumpsRemaining = 1;
      } else if (groundY === null || player.y > groundY + 0.05) {
        player.grounded = false;
      }

      // Animate 3D exquisite background landing shockwaves & sparks
      for (const lr of landRingPool) {
        if (!lr.mesh.visible) continue;
        lr.life += dt;
        if (lr.life < 0) continue;
        const p = lr.life / lr.maxLife;
        if (p >= 1) {
          lr.mesh.visible = false;
        } else {
          const ease = 1 - Math.pow(1 - p, 3);
          lr.mesh.scale.setScalar(0.35 + lr.maxScale * ease);
          lr.mat.opacity = (1 - p) * 0.85;
        }
      }
      for (const sp of landSparkPool) {
        if (!sp.mesh.visible) continue;
        sp.life += dt;
        const p = sp.life / sp.maxLife;
        if (p >= 1) {
          sp.mesh.visible = false;
        } else {
          sp.vy -= 7.5 * dt;
          sp.mesh.position.x += sp.vx * dt;
          sp.mesh.position.y += sp.vy * dt;
          sp.mesh.position.z += sp.vz * dt;
          sp.mesh.rotation.y += 4.5 * dt;
          sp.mesh.rotation.x += 3.2 * dt;
          sp.mesh.scale.setScalar(Math.max(0.15, 1 - p * 0.75));
          sp.mat.opacity = (1 - p) * 0.92;
        }
      }

      // Respawn on start pad if falling off causeway
      if (player.y < -8) {
        player.x = 0;
        player.y = 0.5;
        player.z = 15;
        player.vx = 0;
        player.vy = 0;
        player.vz = 0;
        player.airJumpsRemaining = 1;
        soundEngine.playDeath();
      }

      dotGroup.position.set(player.x, player.y, player.z);
      dotGroup.rotation.y = player.yaw;

      if (sovereignTrailPoints.visible) {
        const posAttr = sovereignTrailGeo.getAttribute(
          'position',
        ) as THREE.BufferAttribute;
        const lifeAttr = sovereignTrailGeo.getAttribute(
          'aLife',
        ) as THREE.BufferAttribute;
        for (let i = 0; i < SOVEREIGN_3D_TRAIL_COUNT; i++) {
          const tv = trailVels[i];
          tv.life += dt / tv.maxLife;
          if (tv.life >= 1) {
            tv.life = 0;
            tv.maxLife = 0.75 + Math.random() * 0.65;
            const ang = Math.random() * Math.PI * 2;
            const rad = 0.45 + Math.random() * 0.35;
            trailPositions[i * 3] =
              player.x - player.vx * 0.06 + Math.cos(ang) * rad;
            trailPositions[i * 3 + 1] =
              player.y + 0.55 + (Math.random() - 0.5) * 0.45;
            trailPositions[i * 3 + 2] =
              player.z - player.vz * 0.06 + Math.sin(ang) * rad;
            tv.vx = -player.vx * 0.18 + (Math.random() - 0.5) * 0.9;
            tv.vy = 0.7 + Math.random() * 0.9;
            tv.vz = -player.vz * 0.18 + (Math.random() - 0.5) * 0.9;
          } else {
            trailPositions[i * 3] +=
              (tv.vx + Math.sin(elapsed * 3.5 + trailSeeds[i]) * 0.45) * dt;
            trailPositions[i * 3 + 1] += tv.vy * dt;
            trailPositions[i * 3 + 2] +=
              (tv.vz + Math.cos(elapsed * 3.2 + trailSeeds[i]) * 0.45) * dt;
          }
          trailLifes[i] = tv.life;
        }
        posAttr.needsUpdate = true;
        lifeAttr.needsUpdate = true;
      }

      if (groundY !== null) {
        const alt = Math.max(0, player.y - groundY);
        dotShadow.visible = true;
        dotShadow.position.y = groundY - player.y + 0.02;
        const s = Math.max(0.35, 1 - alt * 0.06);
        dotShadow.scale.set(s, s, 1);
        dotShadowMat.opacity = Math.max(0.14, 0.55 - alt * 0.04);
      } else {
        dotShadow.visible = false;
      }

      // Proximity check to Creator
      const distToCreator = Math.hypot(
        player.x - creatorGroup.position.x,
        player.z - creatorGroup.position.z,
      );
      const isNear = distToCreator < 7.2 && player.y >= 2.5;
      if (isNear !== wasNearCreator) {
        wasNearCreator = isNear;
        setNearCreator(isNear);
      }

      if (onProgressRef.current) {
        const travelRatio = metCreatorRef.current
          ? 1
          : Math.max(0, Math.min(1, (15 - player.z) / 27));
        const reachedDais = isNear || metCreatorRef.current || travelRatio >= 0.96;
        const doneCreator = metCreatorRef.current;
        const pct = Math.round(travelRatio * 100);
        const doneCount = (reachedDais ? 1 : 0) + (doneCreator ? 1 : 0);
        if (
          pct !== last3DPct ||
          doneCount !== last3DDone
        ) {
          last3DPct = pct;
          last3DDone = doneCount;
          onProgressRef.current({
            travelRatio,
            completedObjectives: doneCount,
            totalObjectives: 2,
            markers: [
              {
                id: '3d_dais',
                ratio: 0.92,
                kind: 'checkpoint',
                completed: reachedDais,
              },
              {
                id: '3d_creator',
                ratio: 1,
                kind: 'portal',
                completed: doneCreator,
              },
            ],
          });
        }
      }

      // Camera damping per Dimensional Lens mode
      const mode = lensModeRef.current;
      let targetFov = 48;
      if (mode === '2d_slice') {
        targetFov = 22;
        _camGoal.set(player.x + 28, player.y + 1.8, player.z);
        _lookGoal.set(player.x, player.y + 1.1, player.z);
      } else if (mode === 'orbit') {
        targetFov = 46;
        const r = 18;
        _camGoal.set(
          Math.sin(elapsed * 0.25 + camOrbitYaw) * r,
          8.5,
          -6 + Math.cos(elapsed * 0.25 + camOrbitYaw) * r,
        );
        _lookGoal.set(0, 4.2, -10);
      } else {
        targetFov = 48;
        const dist = 10.5;
        _camGoal.set(
          player.x + Math.sin(camOrbitYaw) * Math.cos(camOrbitPitch) * dist,
          player.y + 2.2 + Math.sin(camOrbitPitch) * dist,
          player.z + Math.cos(camOrbitYaw) * Math.cos(camOrbitPitch) * dist,
        );
        _lookGoal.set(player.x, player.y + 1.15, Math.min(player.z - 2.5, player.z));
      }

      camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 5, dt);
      camera.updateProjectionMatrix();

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 6, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 6, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 6, dt);

      _vec3A.set(0, 0, -1).applyQuaternion(camera.quaternion).add(camera.position);
      _vec3B.lerpVectors(_vec3A, _lookGoal, 1 - Math.exp(-8 * dt));
      camera.lookAt(_vec3B);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost,
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        handleContextRestored,
      );
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleOpenDialogue = () => {
    soundEngine.playDialogueBlip();
    setDialogueIndex(0);
  };

  const handleNextDialogue = () => {
    if (dialogueIndex === null) return;
    soundEngine.playDialogueBlip();
    if (dialogueIndex + 1 < DIALOGUE_BEATS.length) {
      setDialogueIndex(dialogueIndex + 1);
    } else {
      setDialogueIndex(null);
      setMetCreator(true);
      onProgressRef.current?.({
        travelRatio: 1,
        completedObjectives: 2,
        totalObjectives: 2,
        markers: [
          { id: '3d_dais', ratio: 0.92, kind: 'checkpoint', completed: true },
          { id: '3d_creator', ratio: 1, kind: 'portal', completed: true },
        ],
      });
      onJourneyComplete();
    }
  };

  const formattedTime = `${Math.floor(elapsedSeconds / 60)
    .toString()
    .padStart(2, '0')}:${Math.floor(elapsedSeconds % 60)
    .toString()
    .padStart(2, '0')}`;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#080C15]">
      {/* Dedicated WebGL Mount */}
      <div ref={mountRef} className="w-full h-full" />

      {webglLost && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#080C15] text-center p-6">
          <p className="text-sm text-slate-300">
            Restoring 3D Sanctuary graphics context...
          </p>
        </div>
      )}

      <LevelTitleCard
        triggerKey="sanctuary-3d"
        eyebrow="Interlude · The Third Axis"
        title="Sanctuary of the Creator"
        description="Volumetric light and rotating polyhedra drift across the open third axis."
        accentColor="#FBBF24"
      />

      {/* Minimal Top-Left Chapter Title (unobstructed center viewport) */}
      <div className="pointer-events-none fixed top-[max(3.75rem,calc(env(safe-area-inset-top)+3.25rem))] left-3 sm:left-5 z-10 max-w-[calc(100vw-1.5rem)]">
        <p className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-amber-300/80 font-medium">
          3D Sanctuary · The Third Axis
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-semibold text-white mt-0.5">
          Sanctuary of the Creator
        </h2>
        <p className="text-[11px] sm:text-xs text-slate-300 mt-1">
          {metCreator
            ? 'A 4D Hyper-Rift shimmers above—a new mission beyond 3D awaits.'
            : 'Walk and double-jump across the causeway to meet The Creator ahead.'}
        </p>
      </div>

      {/* Speak with Creator Callout when near Dais */}
      {nearCreator && dialogueIndex === null && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-20 transition-all duration-300 ${
            dockCollapsed ? 'bottom-44 md:bottom-28' : 'bottom-56 md:bottom-28'
          }`}
        >
          <button
            type="button"
            onClick={handleOpenDialogue}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {metCreator ? 'Speak Again with the Creator' : 'Meet the 3D Creator'}
          </button>
        </div>
      )}

      {/* Interactive Encounter Dialogue Card (solid dark rgba, no backdrop-blur over WebGL) */}
      {dialogueIndex !== null && (
        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-24 left-1/2 -translate-x-1/2 z-30 w-[min(640px,92vw)] rounded-2xl bg-[#0D1321]/95 border border-amber-400/30 p-4 sm:p-6 shadow-2xl">
          <div className="flex items-center justify-between text-xs text-amber-300 font-medium mb-2">
            <span>{DIALOGUE_BEATS[dialogueIndex].speaker}</span>
            <span className="font-mono tabular-nums text-slate-400">
              {dialogueIndex + 1} / {DIALOGUE_BEATS.length}
            </span>
          </div>
          <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
            {DIALOGUE_BEATS[dialogueIndex].text}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-[11px] sm:text-xs text-slate-400 font-mono tabular-nums">
              Lumens {lumensCount}/{TOTAL_LUMENS} · Time {formattedTime} · Falls{' '}
              {deaths}
            </div>
            <button
              type="button"
              onClick={handleNextDialogue}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {dialogueIndex + 1 < DIALOGUE_BEATS.length
                ? 'Continue'
                : 'Accept New Mission'}
            </button>
          </div>
        </div>
      )}

      {/* Mobile Dual-Thumb Circular Controls for 3D Causeway */}
      {dialogueIndex === null &&
        effectiveControlProfile.visibilityMode !== 'hidden' && (
          <div
            className={`${
              effectiveControlProfile.visibilityMode === 'always'
                ? 'fixed'
                : 'md:hidden fixed'
            } inset-x-3 z-20 flex items-end justify-between pointer-events-none select-none transition-all duration-300 ${
              dockCollapsed
                ? 'bottom-[calc(2.5rem+env(safe-area-inset-bottom))]'
                : 'bottom-[calc(7.25rem+env(safe-area-inset-bottom))]'
            }`}
          >
            {effectiveControlProfile.icons.move.enabled ? (
              <div
                style={{
                  opacity: effectiveControlProfile.icons.move.opacity,
                  transform: `scale(${effectiveControlProfile.icons.move.scale})`,
                  transformOrigin: 'bottom left',
                }}
                className={`grid grid-cols-3 gap-1.5 p-1.5 ${getControlShapeClass(
                  effectiveControlProfile.icons.move.shape,
                )} bg-slate-950/80 border border-white/15 shadow-xl pointer-events-auto touch-none`}
              >
                <div />
                <button
                  type="button"
                  aria-label="Forward"
                  onPointerDown={() => {
                    touchMoveRef.current.z = -1;
                  }}
                  onPointerUp={() => {
                    touchMoveRef.current.z = 0;
                  }}
                  onPointerCancel={() => {
                    touchMoveRef.current.z = 0;
                  }}
                  onPointerLeave={() => {
                    touchMoveRef.current.z = 0;
                  }}
                  className="w-11 h-11 rounded-full bg-white/10 active:bg-amber-500 active:text-slate-950 text-white border border-white/15 text-sm font-bold flex items-center justify-center active:scale-95 transition-transform touch-none"
                >
                  ↑
                </button>
                <div />
                <button
                  type="button"
                  aria-label="Left"
                  onPointerDown={() => {
                    touchMoveRef.current.x = -1;
                  }}
                  onPointerUp={() => {
                    touchMoveRef.current.x = 0;
                  }}
                  onPointerCancel={() => {
                    touchMoveRef.current.x = 0;
                  }}
                  onPointerLeave={() => {
                    touchMoveRef.current.x = 0;
                  }}
                  className="w-11 h-11 rounded-full bg-white/10 active:bg-amber-500 active:text-slate-950 text-white border border-white/15 text-sm font-bold flex items-center justify-center active:scale-95 transition-transform touch-none"
                >
                  <ControlIconGlyph
                    glyph={effectiveControlProfile.icons.move.glyph}
                    side="left"
                    className="w-4 h-4"
                  />
                </button>
                <button
                  type="button"
                  aria-label="Backward"
                  onPointerDown={() => {
                    touchMoveRef.current.z = 1;
                  }}
                  onPointerUp={() => {
                    touchMoveRef.current.z = 0;
                  }}
                  onPointerCancel={() => {
                    touchMoveRef.current.z = 0;
                  }}
                  onPointerLeave={() => {
                    touchMoveRef.current.z = 0;
                  }}
                  className="w-11 h-11 rounded-full bg-white/10 active:bg-amber-500 active:text-slate-950 text-white border border-white/15 text-sm font-bold flex items-center justify-center active:scale-95 transition-transform touch-none"
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label="Right"
                  onPointerDown={() => {
                    touchMoveRef.current.x = 1;
                  }}
                  onPointerUp={() => {
                    touchMoveRef.current.x = 0;
                  }}
                  onPointerCancel={() => {
                    touchMoveRef.current.x = 0;
                  }}
                  onPointerLeave={() => {
                    touchMoveRef.current.x = 0;
                  }}
                  className="w-11 h-11 rounded-full bg-white/10 active:bg-amber-500 active:text-slate-950 text-white border border-white/15 text-sm font-bold flex items-center justify-center active:scale-95 transition-transform touch-none"
                >
                  <ControlIconGlyph
                    glyph={effectiveControlProfile.icons.move.glyph}
                    side="right"
                    className="w-4 h-4"
                  />
                </button>
              </div>
            ) : (
              <div />
            )}

            {effectiveControlProfile.icons.jump.enabled && (
              <div className="relative w-[72px] h-[72px] pointer-events-auto touch-none">
                <button
                  type="button"
                  aria-label="Jump or Double Jump"
                  style={{
                    opacity: effectiveControlProfile.icons.jump.opacity,
                    transform: `scale(${effectiveControlProfile.icons.jump.scale})`,
                    transformOrigin: 'bottom right',
                  }}
                  onPointerDown={() => {
                    touchMoveRef.current.jump = true;
                  }}
                  className={`absolute bottom-0 right-0 w-[64px] h-[64px] ${getControlShapeClass(
                    effectiveControlProfile.icons.jump.shape,
                  )} ${getControlAccentClasses(
                    effectiveControlProfile.icons.jump.accent,
                    'jump',
                  )} flex flex-col items-center justify-center leading-none shadow-xl active:scale-95 transition-transform touch-none`}
                >
                  <ControlIconGlyph
                    glyph={effectiveControlProfile.icons.jump.glyph}
                    className="w-5 h-5"
                  />
                  {effectiveControlProfile.icons.jump.showLabel && (
                    <span className="text-[9px] font-bold uppercase tracking-wider mt-0.5">
                      {effectiveControlProfile.icons.jump.label}
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion, no backdrop-blur) */}
      <div
        className={`fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center transition-transform duration-300 ${
          dockCollapsed ? 'translate-y-[calc(100%-24px)]' : 'translate-y-0'
        }`}
      >
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="px-3 py-1 rounded-t-lg bg-[#0D1321]/95 border border-b-0 border-white/15 text-[11px] font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
        >
          {dockCollapsed ? '▴ Show Controls (H)' : '▾ Hide Controls (H)'}
        </button>

        <div className="flex flex-wrap items-center justify-center gap-3 px-4 py-2.5 rounded-xl bg-[#0D1321]/95 border border-white/15 shadow-2xl max-w-[94vw]">
          {/* Dimensional Lens Mode Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-white/10">
            <button
              type="button"
              onClick={() => setLensMode('3d')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lensMode === '3d'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              3D Depth
            </button>
            <button
              type="button"
              onClick={() => setLensMode('2d_slice')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lensMode === '2d_slice'
                  ? 'bg-sky-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              2D Slice View
            </button>
            <button
              type="button"
              onClick={() => setLensMode('orbit')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lensMode === 'orbit'
                  ? 'bg-white text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Sanctuary Orbit
            </button>
          </div>

          <span className="hidden sm:inline text-xs text-slate-400 whitespace-nowrap">
            Move: ↑ / ↓ / {formatKeyBindingsSummary(effectiveControlProfile.keyBindings.moveLeft, 1)} /{' '}
            {formatKeyBindingsSummary(effectiveControlProfile.keyBindings.moveRight, 1)} · Jump / 2×:{' '}
            {formatKeyBindingsSummary(effectiveControlProfile.keyBindings.jump, 1)} · Phase:{' '}
            {formatKeyBindingsSummary(effectiveControlProfile.keyBindings.phase, 1)}
          </span>

          <div className="flex items-center gap-2">
            {onOpenControls && (
              <button
                type="button"
                onClick={onOpenControls}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Controls
              </button>
            )}
            <button
              type="button"
              onClick={onToggleMute}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? 'Unmute' : 'Mute'}
            </button>
            <button
              type="button"
              onClick={onOpenChapters}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Chapters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
