import type { ChapterTheme, GameScreen, PowerUpKind } from '../game/types';

interface FanfareStep {
  freq: number;
  time: number;
  dur: number;
  vel: number;
  wave: OscillatorType;
  harmonicRatio?: number;
  harmonicLevel?: number;
  detuneCents?: number;
}

function getAccentWarmth(hex?: string): number {
  if (!hex) return 0.5;
  const clean = hex.replace('#', '').trim();
  if (clean.length < 6) return 0.5;
  const r = parseInt(clean.slice(0, 2), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(b)) return 0.5;
  return Math.max(0, Math.min(1, 0.5 + (r - b) / 510));
}

export type SoundCueId =
  | 'jump'
  | 'land'
  | 'ink_splash'
  | 'water_splash'
  | 'liquid_step'
  | 'ink_dissolve_tick'
  | 'double_jump'
  | 'phase_shift'
  | 'spring'
  | 'coin'
  | 'prism'
  | 'power_up'
  | 'switch'
  | 'lumen'
  | 'checkpoint'
  | 'death'
  | 'ink_blob_alert'
  | 'ink_blob_hit'
  | 'ink_blob_disperse'
  | 'ink_portal'
  | 'ink_portal_hum'
  | 'chapter_fanfare'
  | 'ascension_chord'
  | 'dialogue_blip'
  | 'hint_chime'
  | 'achievement_unlock'
  | 'shop_purchase'
  | 'shop_equip'
  | 'quest_complete'
  | 'sanctuary_drone'
  | 'ambient_bed'
  | 'gravity_flip'
  | 'echo_spawn'
  | 'ink_cast'
  | 'ink_stream'
  | 'seal_shatter'
  | 'boss_defeat'
  | 'photo_shutter'
  | 'canvas_fold';

export type AmbientTrackId =
  | 'silent'
  | 'title'
  | 'act1_ink'
  | 'act1_blueprint'
  | 'sanctuary'
  | 'act2_liminal'
  | 'act3_ethereal'
  | 'act4_sovereign'
  | 'act5_unwritten'
  | 'act6_singularity'
  | 'act7_folded';

export interface AmbientTrackContext {
  screen?: GameScreen;
  act?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  visualArchetype?: number;
  stageIndex?: number;
  theme?: Partial<ChapterTheme>;
}

export function resolveAmbientTrack(
  ctx: AmbientTrackContext,
): AmbientTrackId {
  if (ctx.screen === 'PAUSED' || ctx.screen === 'JOURNEY_COMPLETE') {
    return 'title';
  }
  if (ctx.screen === 'TITLE') {
    return 'title';
  }
  if (ctx.screen === 'OUTRO_4D') {
    return 'act6_singularity';
  }
  if (ctx.screen === 'TRANSITION_3D' || ctx.screen === 'PLAYING_3D') {
    return 'sanctuary';
  }
  if (ctx.screen === 'INTRO') {
    return 'act1_ink';
  }
  if (ctx.stageIndex === 12 || ctx.visualArchetype === 4) {
    return 'sanctuary';
  }
  if (ctx.act === 7) {
    return 'act7_folded';
  }
  if (ctx.act === 6 || ctx.visualArchetype === 10) {
    return 'act6_singularity';
  }
  if (ctx.act === 5 || ctx.visualArchetype === 9) {
    return 'act5_unwritten';
  }
  if (ctx.act === 4 || ctx.visualArchetype === 7 || ctx.visualArchetype === 8) {
    return 'act4_sovereign';
  }
  if (ctx.act === 3 || ctx.visualArchetype === 6) {
    return 'act3_ethereal';
  }
  if (ctx.act === 2 || ctx.visualArchetype === 5) {
    return 'act2_liminal';
  }
  if (ctx.visualArchetype === 2 || ctx.visualArchetype === 3) {
    return 'act1_blueprint';
  }
  if (ctx.act === 1 || ctx.visualArchetype === 0 || ctx.visualArchetype === 1) {
    return 'act1_ink';
  }
  return 'act1_ink';
}

export interface SoundCueMetadata {
  id: SoundCueId;
  category: 'movement' | 'collectible' | 'hazard' | 'portal' | 'ambient';
  description: string;
}

export const REGISTERED_SOUND_CUES: Record<SoundCueId, SoundCueMetadata> = {
  jump: { id: 'jump', category: 'movement', description: 'Dot jump lift' },
  land: { id: 'land', category: 'movement', description: 'Dot surface landing thud' },
  ink_splash: { id: 'ink_splash', category: 'movement', description: 'Thick ink pool splash' },
  water_splash: { id: 'water_splash', category: 'movement', description: 'Clear water pool splash' },
  liquid_step: { id: 'liquid_step', category: 'movement', description: 'Liquid wading step' },
  ink_dissolve_tick: { id: 'ink_dissolve_tick', category: 'hazard', description: 'Unstable ink dissolve fizz' },
  double_jump: { id: 'double_jump', category: 'movement', description: 'Mid-air double jump lift' },
  phase_shift: { id: 'phase_shift', category: 'movement', description: 'Blueprint plane toggle' },
  spring: { id: 'spring', category: 'movement', description: 'Launch spring bounce' },
  coin: { id: 'coin', category: 'collectible', description: 'Ink coin pickup' },
  prism: { id: 'prism', category: 'collectible', description: 'Refraction prism pickup' },
  power_up: { id: 'power_up', category: 'collectible', description: 'Velocity or Aegis pickup' },
  switch: { id: 'switch', category: 'movement', description: 'Bridge/gate switch activation' },
  lumen: { id: 'lumen', category: 'collectible', description: 'Lumen shard pickup' },
  checkpoint: { id: 'checkpoint', category: 'portal', description: 'Checkpoint resonance' },
  death: { id: 'death', category: 'hazard', description: 'Standard hazard defeat' },
  ink_blob_alert: { id: 'ink_blob_alert', category: 'hazard', description: 'Ink-Blob proximity squelch alert' },
  ink_blob_hit: { id: 'ink_blob_hit', category: 'hazard', description: 'Ink-Blob contact engulfment' },
  ink_blob_disperse: { id: 'ink_blob_disperse', category: 'hazard', description: 'Aegis Ward disperses Ink-Blob' },
  ink_portal: { id: 'ink_portal', category: 'portal', description: 'Dimensional Ink-Portal warp & fanfare' },
  ink_portal_hum: { id: 'ink_portal_hum', category: 'portal', description: 'Act 2+ Ink-Portal proximity resonance' },
  chapter_fanfare: { id: 'chapter_fanfare', category: 'portal', description: 'Chapter completion chord progression' },
  ascension_chord: { id: 'ascension_chord', category: 'portal', description: '3D Sanctuary ascension harmonic' },
  dialogue_blip: { id: 'dialogue_blip', category: 'ambient', description: 'Lore beacon & dialogue chime' },
  hint_chime: { id: 'hint_chime', category: 'ambient', description: 'Context-aware path hint toggle' },
  achievement_unlock: { id: 'achievement_unlock', category: 'portal', description: 'Milestone badge unlock resonance' },
  shop_purchase: { id: 'shop_purchase', category: 'collectible', description: 'Skin purchase lumen exchange chime' },
  shop_equip: { id: 'shop_equip', category: 'ambient', description: 'Skin equip confirmation tone' },
  quest_complete: { id: 'quest_complete', category: 'portal', description: 'Daily quest completion lumen reward chime' },
  sanctuary_drone: { id: 'sanctuary_drone', category: 'ambient', description: '3D Sanctuary sustained drone' },
  ambient_bed: { id: 'ambient_bed', category: 'ambient', description: 'Chapter-reactive adaptive ambient soundtrack' },
  gravity_flip: { id: 'gravity_flip', category: 'movement', description: 'Gravity prism polarity inversion sweep' },
  echo_spawn: { id: 'echo_spawn', category: 'movement', description: 'Temporal Echo clone harmonic resonance' },
  ink_cast: { id: 'ink_cast', category: 'movement', description: 'Self-cast temporary ink ledge stamp' },
  ink_stream: { id: 'ink_stream', category: 'movement', description: 'Ink-Stream spline conduit glide' },
  seal_shatter: { id: 'seal_shatter', category: 'portal', description: 'Boss or hub seal pylon shatter' },
  boss_defeat: { id: 'boss_defeat', category: 'portal', description: 'Polytope warden defeat chord' },
  photo_shutter: { id: 'photo_shutter', category: 'ambient', description: 'Photo Mode mechanical shutter capture' },
  canvas_fold: { id: 'canvas_fold', category: 'movement', description: 'Origami canvas crease fold and unfold snap' },
};

interface ActiveAmbientInstance {
  trackId: AmbientTrackId;
  gain: GainNode;
  toneFilter: BiquadFilterNode | null;
  stoppables: AudioScheduledSourceNode[];
  nodes: AudioNode[];
  intervals: number[];
  cleanupTimer: number | null;
}

interface PendingAmbientSpec {
  trackId: AmbientTrackId;
  warmth: number;
  stageIntensity: number;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private droneNodes: { oscs: OscillatorNode[]; gain: GainNode } | null = null;
  private inkPortalFanfareTimer: number | null = null;
  private ambientMasterGain: GainNode | null = null;
  private activeAmbient: ActiveAmbientInstance | null = null;
  private fadingAmbients: Set<ActiveAmbientInstance> = new Set();
  private pendingAmbient: PendingAmbientSpec | null = null;
  private ambientDucked: boolean = false;
  private noiseBuffer: AudioBuffer | null = null;
  private pageHidden: boolean = false;

  constructor() {
    if (typeof document !== 'undefined') {
      this.pageHidden = document.hidden;
      document.addEventListener('visibilitychange', () => {
        this.pageHidden = document.hidden;
        if (this.pageHidden) {
          this.suspendForBackground();
        } else {
          this.resumeFromBackground();
        }
      });
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', () => {
        this.pageHidden = true;
        this.suspendForBackground();
      });
      window.addEventListener('pageshow', () => {
        this.pageHidden =
          typeof document !== 'undefined' ? document.hidden : false;
        if (!this.pageHidden) {
          this.resumeFromBackground();
        }
      });
    }
  }

  private suspendForBackground(): void {
    if (!this.ctx) return;
    if (this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  private resumeFromBackground(): void {
    if (this.muted || this.pageHidden || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx
        .resume()
        .then(() => {
          this.syncPendingAmbientIfRunning();
        })
        .catch(() => {});
    } else if (this.ctx.state === 'running') {
      this.syncPendingAmbientIfRunning();
    }
  }

  public getRegisteredCues(): SoundCueId[] {
    return Object.keys(REGISTERED_SOUND_CUES) as SoundCueId[];
  }

  public isCueRegistered(cueId: SoundCueId): boolean {
    return Object.prototype.hasOwnProperty.call(REGISTERED_SOUND_CUES, cueId);
  }

  public getCueMetadata(cueId: SoundCueId): SoundCueMetadata {
    return REGISTERED_SOUND_CUES[cueId];
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || this.pageHidden) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const created = new AudioCtx();
        created.onstatechange = () => {
          if (
            this.ctx === created &&
            created.state === 'running' &&
            !this.muted &&
            !this.pageHidden
          ) {
            this.syncPendingAmbientIfRunning();
          }
        };
        this.ctx = created;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx
        .resume()
        .then(() => {
          this.syncPendingAmbientIfRunning();
        })
        .catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running') {
      this.syncPendingAmbientIfRunning();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      if (this.inkPortalFanfareTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(this.inkPortalFanfareTimer);
        this.inkPortalFanfareTimer = null;
      }
      this.stopSanctuaryDrone();
      this.teardownAllAmbientImmediate();
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    } else if (!this.pageHidden) {
      const ctx = this.ensureContext();
      if (ctx) {
        this.setAmbientDucked(this.ambientDucked);
        if (ctx.state === 'running') {
          this.syncPendingAmbientIfRunning();
        }
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playJump(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.11);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playLand(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.06);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playInkSplash(
    intensity = 0.75,
    surface: 'ink' | 'water' = 'ink',
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const clamped = Math.max(0.35, Math.min(1.2, intensity));
    const isInk = surface === 'ink';

    // 1. Filtered liquid splash spray (viscous lower sweep for ink, airy higher sweep for water)
    const dur = isInk ? 0.19 : 0.22;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, isInk ? 1.5 : 1.25);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = isInk ? 2.2 : 1.45;
    if (isInk) {
      filter.frequency.setValueAtTime(1350, now);
      filter.frequency.exponentialRampToValueAtTime(340, now + dur);
    } else {
      filter.frequency.setValueAtTime(1750, now);
      filter.frequency.exponentialRampToValueAtTime(3600, now + dur * 0.7);
    }

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(
      (isInk ? 0.13 : 0.11) * clamped,
      now + 0.012,
    );
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    // 2. Core liquid surface plop / bubble resonance
    const plop = ctx.createOscillator();
    const plopGain = ctx.createGain();
    plop.type = 'sine';
    if (isInk) {
      plop.frequency.setValueAtTime(155, now);
      plop.frequency.exponentialRampToValueAtTime(390, now + 0.065);
      plop.frequency.exponentialRampToValueAtTime(220, now + 0.12);
    } else {
      plop.frequency.setValueAtTime(290, now);
      plop.frequency.exponentialRampToValueAtTime(760, now + 0.085);
    }
    plopGain.gain.setValueAtTime(0.001, now);
    plopGain.gain.linearRampToValueAtTime(0.11 * clamped, now + 0.01);
    plopGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    plop.connect(plopGain);
    plopGain.connect(ctx.destination);
    plop.start(now);
    plop.stop(now + 0.14);

    // 3. Soft viscous ink body thump (adds weight to thick ink impacts)
    if (isInk) {
      const body = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(122, now);
      body.frequency.exponentialRampToValueAtTime(54, now + 0.08);
      bodyGain.gain.setValueAtTime(0.075 * clamped, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      body.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      body.start(now);
      body.stop(now + 0.1);
    }

    // 4. Staggered secondary droplet pips
    const dropletOffsets = [0.028, 0.062, 0.098];
    dropletOffsets.forEach((offset, idx) => {
      const drop = ctx.createOscillator();
      const dropGain = ctx.createGain();
      drop.type = 'sine';
      const baseFreq = isInk
        ? 500 + idx * 140 + Math.random() * 90
        : 860 + idx * 240 + Math.random() * 160;
      const t0 = now + offset;
      drop.frequency.setValueAtTime(baseFreq, t0);
      drop.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, t0 + 0.04);
      dropGain.gain.setValueAtTime(0.001, t0);
      dropGain.gain.linearRampToValueAtTime(
        (0.048 - idx * 0.009) * clamped,
        t0 + 0.006,
      );
      dropGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.055);
      drop.connect(dropGain);
      dropGain.connect(ctx.destination);
      drop.start(t0);
      drop.stop(t0 + 0.065);
    });
  }

  public playWaterSplash(intensity = 0.75): void {
    this.playInkSplash(intensity, 'water');
  }

  public playLiquidStep(surface: 'ink' | 'water' = 'ink'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const isInk = surface === 'ink';

    const dur = 0.07;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isInk ? 900 : 2100, now);
    filter.Q.value = isInk ? 2.0 : 1.5;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.036, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    const pip = ctx.createOscillator();
    const pGain = ctx.createGain();
    pip.type = 'sine';
    const f0 = (isInk ? 310 : 540) + Math.random() * 80;
    pip.frequency.setValueAtTime(f0, now);
    pip.frequency.exponentialRampToValueAtTime(f0 * 1.55, now + 0.045);
    pGain.gain.setValueAtTime(0.001, now);
    pGain.gain.linearRampToValueAtTime(0.032, now + 0.006);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    pip.connect(pGain);
    pGain.connect(ctx.destination);
    pip.start(now);
    pip.stop(now + 0.06);
  }

  public playInkDissolveTick(integrity: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const tension = 1 - Math.max(0, Math.min(1, integrity));

    // Soft wet ink bubble/fizz whose pitch climbs subtly as integrity depletes
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const baseFreq = 220 + tension * 290 + Math.random() * 40;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + 0.065);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.026 + tension * 0.028, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playDoubleJump(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [392.0, 587.33];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = now + idx * 0.032;
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.92, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, t0 + 0.11);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.085 : 0.065, t0 + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.18);
    });
  }

  public playPhaseShift(toPlaneB: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = toPlaneB ? [392, 587.33] : [329.63, 493.88];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.03);
      gain.gain.setValueAtTime(0.001, now + idx * 0.03);
      gain.gain.linearRampToValueAtTime(0.07, now + idx * 0.03 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.03 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.03);
      osc.stop(now + idx * 0.03 + 0.2);
    });
  }

  public playSpring(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.22);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playCoin(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1174.66, now + 0.045);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playPrism(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [659.25, 987.77].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.04);
      gain.gain.setValueAtTime(0.001, now + i * 0.04);
      gain.gain.linearRampToValueAtTime(0.08, now + i * 0.04 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.24);
    });
  }

  public playPowerUp(kind: PowerUpKind): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notesByKind: Record<PowerUpKind, number[]> = {
      speed: [392, 523.25, 659.25, 783.99],
      invincible: [329.63, 440, 554.37, 659.25],
      magnet: [293.66, 440, 587.33, 880],
      beacon: [523.25, 659.25, 783.99, 1046.5],
      feather: [440, 587.33, 739.99, 987.77],
      shield: [349.23, 440, 523.25, 698.46],
      time_dilation: [659.25, 587.33, 493.88, 392.0],
      void_blink: [587.33, 880, 1174.66, 1567.98],
    };
    const notes = notesByKind[kind];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'beacon' || kind === 'feather' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.045);
      gain.gain.setValueAtTime(0.001, now + i * 0.045);
      gain.gain.linearRampToValueAtTime(0.08, now + i * 0.045 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.27);
    });
  }

  public playSwitch(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [293.66, 440, 587.33].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.05);
      gain.gain.setValueAtTime(0.001, now + i * 0.05);
      gain.gain.linearRampToValueAtTime(0.09, now + i * 0.05 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.27);
    });
  }

  public playLumen(count: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const base = pentatonic[count % pentatonic.length];
    [base, base * 1.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.045);
      gain.gain.setValueAtTime(0.001, now + idx * 0.045);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.11 : 0.06, now + idx * 0.045 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.36);
    });
  }

  public playCheckpoint(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 554.37, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.001, now + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.07, now + i * 0.06 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.3);
    });
  }

  public playInkWarp(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Warbling chaotic dimensional ink pitch sweep
    const sweep = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweep.type = 'triangle';
    sweep.frequency.setValueAtTime(620, now);
    sweep.frequency.exponentialRampToValueAtTime(195, now + 0.11);
    sweep.frequency.exponentialRampToValueAtTime(840, now + 0.24);
    sweepGain.gain.setValueAtTime(0.001, now);
    sweepGain.gain.linearRampToValueAtTime(0.11, now + 0.02);
    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    sweep.connect(sweepGain);
    sweepGain.connect(ctx.destination);
    sweep.start(now);
    sweep.stop(now + 0.29);

    // Dual discordant chime pips representing spatial fold
    [493.88, 739.99, 1108.73].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t0 = now + i * 0.038;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      osc.detune.setValueAtTime(i % 2 === 0 ? -14 : 16, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.06, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.21);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.23);
    });
  }

  public playDeath(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.24);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  public playInkBlobEncounter(
    outcome: 'alert' | 'hit' | 'disperse' = 'hit',
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (outcome === 'alert') {
      // Viscous squelch wobble + warning ink droplet when Dot nears a patrolling Ink-Blob
      const squelch = ctx.createOscillator();
      const squelchGain = ctx.createGain();
      squelch.type = 'triangle';
      squelch.frequency.setValueAtTime(142, now);
      squelch.frequency.exponentialRampToValueAtTime(206, now + 0.055);
      squelch.frequency.exponentialRampToValueAtTime(128, now + 0.14);
      squelchGain.gain.setValueAtTime(0.001, now);
      squelchGain.gain.linearRampToValueAtTime(0.06, now + 0.018);
      squelchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      squelch.connect(squelchGain);
      squelchGain.connect(ctx.destination);
      squelch.start(now);
      squelch.stop(now + 0.17);

      const dur = 0.11;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.4);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 3.0;
      filter.frequency.setValueAtTime(640, now);
      filter.frequency.exponentialRampToValueAtTime(980, now + dur);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.04, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      return;
    }

    if (outcome === 'disperse') {
      // Aegis Ward bursts the Ink-Blob into mist: crisp liquid splash + crystalline pop
      const dur = 0.18;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.3);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.9;
      filter.frequency.setValueAtTime(920, now);
      filter.frequency.exponentialRampToValueAtTime(2700, now + dur);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(0.11, now + 0.014);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);

      [523.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        const t0 = now + idx * 0.032;
        osc.frequency.setValueAtTime(freq * 0.86, t0);
        osc.frequency.exponentialRampToValueAtTime(freq, t0 + 0.07);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.085 - idx * 0.015, t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.24);
      });
      return;
    }

    // 'hit': Viscous ink engulfment + heavy descending crunch (distinct from spike death)
    const dur = 0.24;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.35);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const splatterFilter = ctx.createBiquadFilter();
    splatterFilter.type = 'bandpass';
    splatterFilter.Q.value = 2.4;
    splatterFilter.frequency.setValueAtTime(1180, now);
    splatterFilter.frequency.exponentialRampToValueAtTime(240, now + dur);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.14, now + 0.014);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(splatterFilter);
    splatterFilter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    const saw = ctx.createOscillator();
    const sawGain = ctx.createGain();
    saw.type = 'sawtooth';
    saw.frequency.setValueAtTime(225, now);
    saw.frequency.exponentialRampToValueAtTime(58, now + 0.24);
    const sawFilter = ctx.createBiquadFilter();
    sawFilter.type = 'lowpass';
    sawFilter.frequency.setValueAtTime(1250, now);
    sawFilter.frequency.exponentialRampToValueAtTime(320, now + 0.24);
    sawGain.gain.setValueAtTime(0.09, now);
    sawGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    saw.connect(sawFilter);
    sawFilter.connect(sawGain);
    sawGain.connect(ctx.destination);
    saw.start(now);
    saw.stop(now + 0.27);

    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(132, now);
    thud.frequency.exponentialRampToValueAtTime(42, now + 0.18);
    thudGain.gain.setValueAtTime(0.095, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.21);
  }

  public playChapterFanfare(
    chapterIndex: number,
    theme?: Partial<ChapterTheme>,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const depthHint = Math.max(0, Math.min(1.6, theme?.depthHint ?? 0.35));
    const isLight = theme?.isLightBg ?? chapterIndex === 0;
    const warmth = getAccentWarmth(theme?.accent);

    // Master bus: theme-shaped lowpass filter + compressor + spatial echo scaled by depthHint
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.88, now);

    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    toneFilter.Q.value = 0.7;
    const baseCutoff = isLight
      ? 3100 + warmth * 600
      : 4200 + depthHint * 1300 + (1 - warmth) * 900;
    toneFilter.frequency.setValueAtTime(baseCutoff, now);

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-14, now);
    comp.ratio.setValueAtTime(4, now);

    masterGain.connect(toneFilter);
    toneFilter.connect(comp);
    comp.connect(ctx.destination);

    // Spatial slapback / dimensional shimmer tail scaled by chapter depthHint
    if (depthHint > 0.05) {
      const delay = ctx.createDelay(0.6);
      delay.delayTime.setValueAtTime(0.13 + depthHint * 0.045, now);

      const feedback = ctx.createGain();
      feedback.gain.setValueAtTime(Math.min(0.36, 0.1 + depthHint * 0.17), now);

      const wetFilter = ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.setValueAtTime(2400 + depthHint * 900, now);

      const wetGain = ctx.createGain();
      wetGain.gain.setValueAtTime(0.16 + depthHint * 0.12, now);

      toneFilter.connect(delay);
      delay.connect(wetFilter);
      wetFilter.connect(wetGain);
      wetGain.connect(comp);

      wetFilter.connect(feedback);
      feedback.connect(delay);
    }

    const tailScale = 1 + depthHint * 0.32;
    let steps: FanfareStep[];

    if (chapterIndex === 0) {
      // Chapter I — Flat Town: Warm felt-kalimba C Major Pentatonic -> Major 9th resolve
      steps = [
        { freq: 130.81, time: 0.0, dur: 1.05, vel: 0.075, wave: 'triangle' },
        { freq: 261.63, time: 0.0, dur: 0.34, vel: 0.095, wave: 'triangle', harmonicRatio: 2, harmonicLevel: 0.25 },
        { freq: 329.63, time: 0.085, dur: 0.34, vel: 0.095, wave: 'triangle', harmonicRatio: 2, harmonicLevel: 0.25 },
        { freq: 392.0, time: 0.17, dur: 0.36, vel: 0.1, wave: 'triangle', harmonicRatio: 2, harmonicLevel: 0.28 },
        { freq: 493.88, time: 0.255, dur: 0.42, vel: 0.095, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.2 },
        { freq: 523.25, time: 0.34, dur: 0.95, vel: 0.11, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.22 },
        { freq: 392.0, time: 0.34, dur: 0.95, vel: 0.065, wave: 'triangle' },
        { freq: 659.25, time: 0.43, dur: 1.05, vel: 0.085, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.15 },
      ];
    } else if (chapterIndex === 1) {
      // Chapter II — The Vector Gorge: Crisp kinetic D Lydian crystalline arpeggio
      steps = [
        { freq: 146.83, time: 0.0, dur: 0.9, vel: 0.07, wave: 'triangle' },
        { freq: 293.66, time: 0.0, dur: 0.26, vel: 0.09, wave: 'sine', harmonicRatio: 3, harmonicLevel: 0.22 },
        { freq: 369.99, time: 0.07, dur: 0.26, vel: 0.09, wave: 'sine', harmonicRatio: 3, harmonicLevel: 0.24 },
        { freq: 440.0, time: 0.135, dur: 0.28, vel: 0.095, wave: 'triangle', harmonicRatio: 2, harmonicLevel: 0.28 },
        { freq: 554.37, time: 0.195, dur: 0.32, vel: 0.095, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.3 },
        { freq: 622.25, time: 0.25, dur: 0.34, vel: 0.085, wave: 'sine', detuneCents: 6 },
        { freq: 587.33, time: 0.31, dur: 1.05, vel: 0.11, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.24, detuneCents: -4 },
        { freq: 739.99, time: 0.36, dur: 1.05, vel: 0.09, wave: 'triangle', detuneCents: 5 },
        { freq: 880.0, time: 0.41, dur: 1.15, vel: 0.085, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.18 },
      ];
    } else if (chapterIndex === 2) {
      // Chapter III — The Folded Blueprint: Dual-plane Cobalt & Copper counterpoint -> Eadd9 lock
      steps = [
        // Plane A (Cobalt) & Plane B (Copper) interleaved call-and-response
        { freq: 329.63, time: 0.0, dur: 0.32, vel: 0.09, wave: 'sine', detuneCents: -6 },
        { freq: 493.88, time: 0.075, dur: 0.32, vel: 0.085, wave: 'triangle', detuneCents: 6 },
        { freq: 392.0, time: 0.15, dur: 0.32, vel: 0.09, wave: 'sine', detuneCents: -6 },
        { freq: 587.33, time: 0.225, dur: 0.34, vel: 0.085, wave: 'triangle', detuneCents: 6 },
        { freq: 440.0, time: 0.3, dur: 0.36, vel: 0.095, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.2 },
        // Unified Eadd9 resolution
        { freq: 164.81, time: 0.39, dur: 1.25, vel: 0.085, wave: 'triangle' },
        { freq: 329.63, time: 0.39, dur: 1.2, vel: 0.075, wave: 'sine' },
        { freq: 493.88, time: 0.42, dur: 1.2, vel: 0.08, wave: 'triangle' },
        { freq: 739.99, time: 0.45, dur: 1.25, vel: 0.075, wave: 'sine', detuneCents: 5 },
        { freq: 830.61, time: 0.48, dur: 1.35, vel: 0.09, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.18 },
      ];
    } else if (chapterIndex === 3) {
      // Chapter IV — The Parallax Tear: Majestic G Major / Mixolydian 3D Ascension Fanfare
      steps = [
        { freq: 196.0, time: 0.0, dur: 1.55, vel: 0.09, wave: 'sawtooth', detuneCents: -4 },
        { freq: 293.66, time: 0.06, dur: 0.42, vel: 0.09, wave: 'triangle', harmonicRatio: 2, harmonicLevel: 0.22 },
        { freq: 392.0, time: 0.15, dur: 0.42, vel: 0.095, wave: 'triangle', harmonicRatio: 2, harmonicLevel: 0.24 },
        { freq: 440.0, time: 0.24, dur: 0.38, vel: 0.09, wave: 'sine' },
        { freq: 493.88, time: 0.32, dur: 0.45, vel: 0.095, wave: 'triangle', detuneCents: 5 },
        { freq: 587.33, time: 0.41, dur: 0.52, vel: 0.1, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.25 },
        // Grand 3D threshold chord (G4 + B4 + D5 + G5 + D6)
        { freq: 392.0, time: 0.52, dur: 1.4, vel: 0.085, wave: 'sawtooth', detuneCents: 4 },
        { freq: 493.88, time: 0.54, dur: 1.4, vel: 0.08, wave: 'triangle' },
        { freq: 587.33, time: 0.56, dur: 1.45, vel: 0.085, wave: 'sine' },
        { freq: 783.99, time: 0.58, dur: 1.55, vel: 0.1, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.2 },
        { freq: 1174.66, time: 0.64, dur: 1.35, vel: 0.055, wave: 'sine', detuneCents: 7 },
      ];
    } else if (chapterIndex === 5) {
      // Chapter VI — The Hyper-Projection: 4D A Lydian Augmented Celestial Polychord
      steps = [
        { freq: 110.0, time: 0.0, dur: 1.75, vel: 0.075, wave: 'triangle' },
        { freq: 220.0, time: 0.0, dur: 1.65, vel: 0.08, wave: 'sine', harmonicRatio: 1.5, harmonicLevel: 0.25 },
        { freq: 329.63, time: 0.08, dur: 0.38, vel: 0.085, wave: 'sine', detuneCents: -7 },
        { freq: 415.3, time: 0.16, dur: 0.38, vel: 0.09, wave: 'triangle', detuneCents: 7 },
        { freq: 523.25, time: 0.24, dur: 0.42, vel: 0.09, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.24 },
        { freq: 659.25, time: 0.32, dur: 0.46, vel: 0.095, wave: 'sine', detuneCents: -5 },
        { freq: 830.61, time: 0.4, dur: 0.55, vel: 0.095, wave: 'triangle', detuneCents: 6 },
        { freq: 1244.51, time: 0.48, dur: 0.65, vel: 0.07, wave: 'sine', harmonicRatio: 1.5, harmonicLevel: 0.18 },
        // Shimmering 4D polychord crown
        { freq: 440.0, time: 0.56, dur: 1.5, vel: 0.075, wave: 'sine', detuneCents: -6 },
        { freq: 659.25, time: 0.58, dur: 1.55, vel: 0.08, wave: 'triangle', detuneCents: 6 },
        { freq: 830.61, time: 0.6, dur: 1.6, vel: 0.085, wave: 'sine' },
        { freq: 987.77, time: 0.63, dur: 1.65, vel: 0.075, wave: 'sine', detuneCents: 8 },
        { freq: 1318.51, time: 0.66, dur: 1.75, vel: 0.065, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.16 },
      ];
    } else if (chapterIndex === 6) {
      // Act III — Dominion of the 4D Monarch: Radiant E Lydian Sovereign Hyper-Chord
      steps = [
        { freq: 164.81, time: 0.0, dur: 1.8, vel: 0.08, wave: 'triangle' },
        { freq: 246.94, time: 0.05, dur: 1.7, vel: 0.075, wave: 'sine' },
        { freq: 329.63, time: 0.1, dur: 0.4, vel: 0.09, wave: 'sine', detuneCents: -6 },
        { freq: 415.3, time: 0.17, dur: 0.42, vel: 0.09, wave: 'triangle', detuneCents: 6 },
        { freq: 493.88, time: 0.24, dur: 0.44, vel: 0.095, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.22 },
        { freq: 622.25, time: 0.31, dur: 0.48, vel: 0.095, wave: 'sine' },
        { freq: 739.99, time: 0.38, dur: 0.56, vel: 0.1, wave: 'triangle', detuneCents: 5 },
        { freq: 987.77, time: 0.46, dur: 0.68, vel: 0.085, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.2 },
        { freq: 659.25, time: 0.54, dur: 1.65, vel: 0.085, wave: 'sine', detuneCents: -5 },
        { freq: 830.61, time: 0.57, dur: 1.7, vel: 0.085, wave: 'triangle', detuneCents: 6 },
        { freq: 1108.73, time: 0.6, dur: 1.75, vel: 0.075, wave: 'sine' },
        { freq: 1318.51, time: 0.64, dur: 1.85, vel: 0.07, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.16 },
      ];
    } else if (chapterIndex === 7 || chapterIndex === 8) {
      // Act IV — Crown of the Four Axes: Luminous D Lydian Sovereign Continuum Fanfare
      steps = [
        { freq: 146.83, time: 0.0, dur: 1.85, vel: 0.08, wave: 'triangle' },
        { freq: 220.0, time: 0.05, dur: 1.75, vel: 0.075, wave: 'sine' },
        { freq: 293.66, time: 0.1, dur: 0.42, vel: 0.09, wave: 'sine', detuneCents: -6 },
        { freq: 369.99, time: 0.17, dur: 0.44, vel: 0.09, wave: 'triangle', detuneCents: 6 },
        { freq: 440.0, time: 0.24, dur: 0.46, vel: 0.095, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.22 },
        { freq: 554.37, time: 0.31, dur: 0.5, vel: 0.095, wave: 'sine' },
        { freq: 659.25, time: 0.38, dur: 0.58, vel: 0.1, wave: 'triangle', detuneCents: 5 },
        { freq: 880.0, time: 0.46, dur: 0.72, vel: 0.085, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.2 },
        { freq: 587.33, time: 0.54, dur: 1.7, vel: 0.085, wave: 'sine', detuneCents: -5 },
        { freq: 739.99, time: 0.57, dur: 1.75, vel: 0.085, wave: 'triangle', detuneCents: 6 },
        { freq: 1174.66, time: 0.62, dur: 1.85, vel: 0.07, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.16 },
      ];
    } else if (chapterIndex >= 85) {
      // Act VI — The Fifth Axis: Radiant 5D Cosmic Polychord Fanfare
      steps = [
        { freq: 146.83, time: 0.0, dur: 1.9, vel: 0.08, wave: 'triangle' },
        { freq: 220.0, time: 0.04, dur: 1.8, vel: 0.075, wave: 'sine' },
        { freq: 329.63, time: 0.08, dur: 0.42, vel: 0.09, wave: 'sine', detuneCents: -6 },
        { freq: 440.0, time: 0.15, dur: 0.44, vel: 0.09, wave: 'triangle', detuneCents: 6 },
        { freq: 587.33, time: 0.22, dur: 0.48, vel: 0.095, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.22 },
        { freq: 739.99, time: 0.3, dur: 0.54, vel: 0.095, wave: 'sine' },
        { freq: 987.77, time: 0.38, dur: 0.65, vel: 0.1, wave: 'triangle', detuneCents: 5 },
        { freq: 1174.66, time: 0.46, dur: 0.8, vel: 0.085, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.2 },
        { freq: 1479.98, time: 0.55, dur: 1.85, vel: 0.075, wave: 'sine', detuneCents: 6 },
      ];
    } else if (chapterIndex >= 73) {
      // Act V — The Unwritten Margin: Stark fractured minor-9th resolve
      steps = [
        { freq: 185.0, time: 0.0, dur: 1.5, vel: 0.08, wave: 'triangle' },
        { freq: 277.18, time: 0.07, dur: 0.36, vel: 0.09, wave: 'sine', detuneCents: -5 },
        { freq: 329.63, time: 0.14, dur: 0.38, vel: 0.09, wave: 'triangle', detuneCents: 5 },
        { freq: 440.0, time: 0.22, dur: 0.42, vel: 0.095, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.2 },
        { freq: 554.37, time: 0.31, dur: 0.48, vel: 0.095, wave: 'sine' },
        { freq: 739.99, time: 0.4, dur: 1.4, vel: 0.09, wave: 'sine', detuneCents: 4 },
        { freq: 1108.73, time: 0.48, dur: 1.5, vel: 0.065, wave: 'sine', harmonicRatio: 2, harmonicLevel: 0.15 },
      ];
    } else {
      // Fallback uplifting triad cascade
      steps = [
        { freq: 261.63, time: 0.0, dur: 0.75, vel: 0.08, wave: 'sine' },
        { freq: 329.63, time: 0.07, dur: 0.75, vel: 0.08, wave: 'sine' },
        { freq: 392.0, time: 0.14, dur: 0.8, vel: 0.085, wave: 'triangle' },
        { freq: 523.25, time: 0.21, dur: 0.9, vel: 0.09, wave: 'sine' },
        { freq: 659.25, time: 0.28, dur: 1.0, vel: 0.08, wave: 'sine' },
      ];
    }

    steps.forEach((step) => {
      const startAt = now + step.time;
      const totalDur = step.dur * tailScale;
      const attack = step.wave === 'sawtooth' ? 0.065 : 0.018;

      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = step.wave;
      osc.frequency.setValueAtTime(step.freq, startAt);
      if (step.detuneCents) {
        osc.detune.setValueAtTime(step.detuneCents, startAt);
      }

      // Subtle downward bloom for sawtooth brass tones
      if (step.wave === 'sawtooth') {
        const brassFilter = ctx.createBiquadFilter();
        brassFilter.type = 'lowpass';
        brassFilter.frequency.setValueAtTime(650, startAt);
        brassFilter.frequency.exponentialRampToValueAtTime(
          2100 + warmth * 600,
          startAt + 0.16,
        );
        brassFilter.frequency.exponentialRampToValueAtTime(
          900,
          startAt + totalDur,
        );
        osc.connect(brassFilter);
        brassFilter.connect(noteGain);
      } else {
        osc.connect(noteGain);
      }

      noteGain.gain.setValueAtTime(0.0008, startAt);
      noteGain.gain.linearRampToValueAtTime(step.vel, startAt + attack);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, startAt + totalDur);

      noteGain.connect(masterGain);
      osc.start(startAt);
      osc.stop(startAt + totalDur + 0.04);

      if (step.harmonicRatio && step.harmonicLevel) {
        const overtone = ctx.createOscillator();
        const overtoneGain = ctx.createGain();
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(
          step.freq * step.harmonicRatio,
          startAt,
        );
        overtoneGain.gain.setValueAtTime(0.0008, startAt);
        overtoneGain.gain.linearRampToValueAtTime(
          step.vel * step.harmonicLevel,
          startAt + attack * 0.8,
        );
        overtoneGain.gain.exponentialRampToValueAtTime(
          0.0008,
          startAt + totalDur * 0.72,
        );
        overtone.connect(overtoneGain);
        overtoneGain.connect(masterGain);
        overtone.start(startAt);
        overtone.stop(startAt + totalDur * 0.75 + 0.03);
      }
    });
  }

  public playPortalProximityHum(proximity: number, act = 2): void {
    if (act < 2) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const clamped = Math.max(0.1, Math.min(1, proximity));
    const root =
      act === 6
        ? 349.23
        : act === 5
          ? 311.13
          : act === 4
            ? 293.66
            : act === 3
              ? 246.94
              : 220.0;

    [root, root * 1.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.99, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 0.45);
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(
        (idx === 0 ? 0.022 : 0.013) * clamped,
        now + 0.14,
      );
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.56);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
    });
  }

  public playInkPortal(
    chapterIndex = 0,
    theme?: Partial<ChapterTheme>,
    isGreatAperture = false,
    act = 1,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const higherDim = act >= 2;

    // 1. Dimensional Ink-Portal vortex sweep
    const sweepDur = isGreatAperture ? 0.62 : higherDim ? 0.52 : 0.42;
    const bufSize = Math.floor(ctx.sampleRate * sweepDur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const t = i / bufSize;
      const env = Math.sin(Math.PI * Math.pow(t, 0.72));
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const vortexFilter = ctx.createBiquadFilter();
    vortexFilter.type = 'bandpass';
    vortexFilter.Q.value = isGreatAperture ? 2.8 : higherDim ? 2.5 : 2.3;
    vortexFilter.frequency.setValueAtTime(higherDim ? 240 : 280, now);
    vortexFilter.frequency.exponentialRampToValueAtTime(
      isGreatAperture ? 2800 : higherDim ? 2400 : 2100,
      now + sweepDur * 0.48,
    );
    vortexFilter.frequency.exponentialRampToValueAtTime(640, now + sweepDur);

    const vortexGain = ctx.createGain();
    vortexGain.gain.setValueAtTime(0.001, now);
    vortexGain.gain.linearRampToValueAtTime(
      isGreatAperture ? 0.15 : higherDim ? 0.135 : 0.12,
      now + 0.05,
    );
    vortexGain.gain.exponentialRampToValueAtTime(0.001, now + sweepDur);

    noise.connect(vortexFilter);
    vortexFilter.connect(vortexGain);
    vortexGain.connect(ctx.destination);
    noise.start(now);

    // 2. Rising dimensional aperture swell (+ sub-harmonic pull in Act 2+)
    const baseRoot = isGreatAperture ? 146.83 : higherDim ? 164.81 : 196.0;
    const swellFreqs = higherDim
      ? [baseRoot * 0.5, baseRoot, baseRoot * 1.5]
      : [baseRoot, baseRoot * 1.5];
    swellFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx <= (higherDim ? 1 : 0) ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 2, now + (higherDim ? 0.36 : 0.28));
      if (idx === swellFreqs.length - 1) {
        osc.detune.setValueAtTime(7, now);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(
        idx === 0 ? 0.095 : idx === 1 ? 0.075 : 0.06,
        now + 0.045,
      );
      gain.gain.exponentialRampToValueAtTime(0.001, now + (higherDim ? 0.52 : 0.42));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (higherDim ? 0.55 : 0.44));
    });

    // 3. Staggered ink-ripple shimmer pips into the next plane
    const shimmerNotes =
      act === 6
        ? [739.99, 987.77, 1318.51, 1661.22, 1975.53]
        : act === 5
          ? [622.25, 830.61, 1108.73, 1479.98]
          : act === 4
            ? [659.25, 880.0, 1174.66, 1479.98, 1760.0]
            : act === 3
              ? [587.33, 880.0, 1174.66, 1567.98]
              : higherDim
                ? [659.25, 987.77, 1318.51, 1661.22]
                : [783.99, 1046.5, 1318.51];
    shimmerNotes.forEach((freq, idx) => {
      const pip = ctx.createOscillator();
      const pipGain = ctx.createGain();
      const t0 = now + 0.04 + idx * 0.045;
      pip.type = 'sine';
      pip.frequency.setValueAtTime(freq * 0.92, t0);
      pip.frequency.exponentialRampToValueAtTime(freq * 1.06, t0 + 0.14);
      pipGain.gain.setValueAtTime(0.001, t0);
      pipGain.gain.linearRampToValueAtTime(0.046 - idx * 0.007, t0 + 0.015);
      pipGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      pip.connect(pipGain);
      pipGain.connect(ctx.destination);
      pip.start(t0);
      pip.stop(t0 + 0.24);
    });

    // 4. Overlap into chapter completion fanfare while respecting mute toggle
    if (typeof window !== 'undefined') {
      if (this.inkPortalFanfareTimer !== null) {
        window.clearTimeout(this.inkPortalFanfareTimer);
      }
      this.inkPortalFanfareTimer = window.setTimeout(() => {
        this.inkPortalFanfareTimer = null;
        if (!this.muted) {
          this.playChapterFanfare(chapterIndex, theme);
        }
      }, higherDim ? 175 : 140);
    } else {
      this.playChapterFanfare(chapterIndex, theme);
    }
  }

  public playPortal(
    chapterIndex = 0,
    theme?: Partial<ChapterTheme>,
    isGreatAperture = false,
    act = 1,
  ): void {
    this.playInkPortal(chapterIndex, theme, isGreatAperture, act);
  }

  public playAscensionChord(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [196.0, 293.66, 392.0, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * 0.98, now + idx * 0.09);
      osc.frequency.exponentialRampToValueAtTime(freq, now + idx * 0.09 + 0.4);
      gain.gain.setValueAtTime(0.001, now + idx * 0.09);
      gain.gain.linearRampToValueAtTime(0.065, now + idx * 0.09 + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + 2.45);
    });
  }

  public playDialogueBlip(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playHintToggle(active: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = active ? [523.25, 783.99] : [587.33, 440.0];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = now + idx * 0.045;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(active ? 0.055 : 0.04, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  }

  public playAchievementUnlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = now + idx * 0.06;
      osc.type = idx === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(
        idx === notes.length - 1 ? 0.08 : 0.055,
        t0 + 0.015,
      );
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.38);
    });
  }

  public playShopPurchase(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = now + idx * 0.045;
      osc.type = idx === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.075, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  }

  public playShopEquip(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playQuestComplete(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = now + idx * 0.055;
      osc.type = idx === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.075, t0 + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.36);
    });
  }

  public playGravityFlip(inverted: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    if (inverted) {
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.19);
    } else {
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(230, now + 0.19);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.095, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playEchoSpawn(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 659.25, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = now + idx * 0.032;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -8 : 8, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.065, t0 + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.28);
    });
  }

  public playInkCast(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.12);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playInkStream(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(329.63, now);
    osc.frequency.exponentialRampToValueAtTime(987.77, now + 0.24);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playSealShatter(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 783.99, 1046.5, 1318.51].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = now + idx * 0.025;
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.085, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.34);
    });
  }

  public playBossDefeat(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [220, 329.63, 440, 659.25, 880, 1318.51].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = now + idx * 0.055;
      osc.type = idx < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.09, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.72);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.75);
    });
  }

  public playPhotoShutter(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Crisp mechanical two-blade leaf shutter snap
    const dur = 0.085;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const env = Math.pow(1 - i / bufSize, 2.4);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(950, now + dur);
    filter.Q.value = 1.6;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.14, now + 0.006);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // Subtle second curtain release click + luminous archival chime
    [880, 1318.51].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = now + 0.032 + idx * 0.025;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.045, t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.18);
    });
  }

  public playCanvasFold(folded: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Crisp paper-crease rustle
    const dur = 0.11;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.8);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.9;
    filter.frequency.setValueAtTime(folded ? 1100 : 2100, now);
    filter.frequency.exponentialRampToValueAtTime(folded ? 2600 : 880, now + dur);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.09, now + 0.01);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // Origami snap fifths
    const notes = folded ? [392.0, 587.33] : [587.33, 392.0];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t0 = now + idx * 0.03;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.065, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.18);
    });
  }

  private ensureAmbientMasterGain(ctx: AudioContext): GainNode {
    if (!this.ambientMasterGain) {
      const master = ctx.createGain();
      master.gain.setValueAtTime(this.ambientDucked ? 0.3 : 1.0, ctx.currentTime);
      master.connect(ctx.destination);
      this.ambientMasterGain = master;
    }
    return this.ambientMasterGain;
  }

  private getOrCreateNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 4.0);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.025 * white) / 1.025;
      data[i] = last * 1.6;
    }
    // Seamless wrap crossfade over edge samples so looping has zero periodic clicks
    const fadeLen = Math.min(Math.floor(ctx.sampleRate * 0.12), Math.floor(length * 0.15));
    for (let i = 0; i < fadeLen; i++) {
      const t = i / fadeLen;
      const tailIdx = length - fadeLen + i;
      const blended = data[tailIdx] * (1 - t) + data[i] * t;
      data[i] = blended;
      data[tailIdx] = blended;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private syncPendingAmbientIfRunning(): void {
    if (
      this.muted ||
      this.pageHidden ||
      !this.ctx ||
      this.ctx.state !== 'running'
    ) {
      return;
    }
    if (!this.pendingAmbient) return;
    const { trackId, warmth, stageIntensity } = this.pendingAmbient;
    if (trackId === 'silent') {
      if (this.activeAmbient) {
        this.fadeOutAmbientInstance(this.activeAmbient, 0.7);
        this.activeAmbient = null;
      }
      return;
    }
    if (!this.activeAmbient || this.activeAmbient.trackId !== trackId) {
      this.startOrCrossfadeAmbient(trackId, warmth, stageIntensity);
    }
  }

  public getCurrentAmbientTrack(): AmbientTrackId {
    return this.pendingAmbient?.trackId ?? 'silent';
  }

  public setAmbientDucked(ducked: boolean): void {
    this.ambientDucked = ducked;
    if (!this.ctx || !this.ambientMasterGain) return;
    const now = this.ctx.currentTime;
    try {
      this.ambientMasterGain.gain.cancelScheduledValues(now);
      this.ambientMasterGain.gain.setValueAtTime(
        this.ambientMasterGain.gain.value,
        now,
      );
      this.ambientMasterGain.gain.linearRampToValueAtTime(
        ducked ? 0.3 : 1.0,
        now + 0.35,
      );
    } catch {
      // ignore
    }
  }

  public setAmbientTrack(
    trackId: AmbientTrackId,
    theme?: Partial<ChapterTheme>,
    stageIntensity = 0.5,
  ): void {
    const warmth = getAccentWarmth(theme?.accent);
    const clampedIntensity = Math.max(0, Math.min(1, stageIntensity));
    this.pendingAmbient = { trackId, warmth, stageIntensity: clampedIntensity };

    if (this.muted || this.pageHidden) return;
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') {
      return;
    }

    if (trackId === 'silent') {
      if (this.activeAmbient) {
        this.fadeOutAmbientInstance(this.activeAmbient, 0.9);
        this.activeAmbient = null;
      }
      return;
    }

    if (this.activeAmbient && this.activeAmbient.trackId === trackId) {
      // Same track family: smoothly modulate filter warmth in-place
      if (this.activeAmbient.toneFilter) {
        const now = ctx.currentTime;
        const baseCutoff =
          trackId === 'act1_ink'
            ? 320 + warmth * 140
            : trackId === 'act1_blueprint'
              ? 430 + warmth * 170
              : trackId === 'act2_liminal'
                ? 760 + warmth * 260
                : trackId === 'act3_ethereal'
                  ? 1150 + warmth * 420 + clampedIntensity * 260
                  : trackId === 'act4_sovereign'
                    ? 1280 + warmth * 440 + clampedIntensity * 320
                    : trackId === 'act5_unwritten'
                      ? 920 + warmth * 320 + clampedIntensity * 260
                      : trackId === 'act6_singularity'
                        ? 1440 + warmth * 480 + clampedIntensity * 340
                        : trackId === 'act7_folded'
                          ? 1060 + warmth * 360 + clampedIntensity * 280
                          : 580 + warmth * 180;
        try {
          this.activeAmbient.toneFilter.frequency.cancelScheduledValues(now);
          this.activeAmbient.toneFilter.frequency.setValueAtTime(
            this.activeAmbient.toneFilter.frequency.value,
            now,
          );
          this.activeAmbient.toneFilter.frequency.linearRampToValueAtTime(
            baseCutoff,
            now + 0.8,
          );
        } catch {
          // ignore
        }
      }
      return;
    }

    this.startOrCrossfadeAmbient(trackId, warmth, clampedIntensity);
  }

  private disposeAmbientInstanceNodes(inst: ActiveAmbientInstance): void {
    if (inst.cleanupTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(inst.cleanupTimer);
      inst.cleanupTimer = null;
    }
    inst.intervals.forEach((id) => {
      if (typeof window !== 'undefined') {
        window.clearInterval(id);
      }
    });
    inst.intervals = [];
    inst.stoppables.forEach((src) => {
      try {
        src.stop();
      } catch {
        // ignore
      }
    });
    inst.nodes.forEach((node) => {
      try {
        node.disconnect();
      } catch {
        // ignore
      }
    });
    try {
      inst.gain.disconnect();
    } catch {
      // ignore
    }
    this.fadingAmbients.delete(inst);
  }

  private fadeOutAmbientInstance(
    inst: ActiveAmbientInstance,
    fadeSeconds = 1.15,
  ): void {
    inst.intervals.forEach((id) => {
      if (typeof window !== 'undefined') {
        window.clearInterval(id);
      }
    });
    inst.intervals = [];
    if (!this.ctx) {
      this.disposeAmbientInstanceNodes(inst);
      return;
    }
    this.fadingAmbients.add(inst);
    const now = this.ctx.currentTime;
    try {
      const gainParam = inst.gain.gain as AudioParam & {
        cancelAndHoldAtTime?: (t: number) => AudioParam;
      };
      if (typeof gainParam.cancelAndHoldAtTime === 'function') {
        gainParam.cancelAndHoldAtTime(now);
      } else {
        gainParam.cancelScheduledValues(now);
        gainParam.setValueAtTime(Math.max(0, gainParam.value), now);
      }
      gainParam.linearRampToValueAtTime(0, now + fadeSeconds);
    } catch {
      // ignore
    }
    // Guarantee oscillators/sources stop on the audio clock even if setTimeout is throttled
    inst.stoppables.forEach((src) => {
      try {
        src.stop(now + fadeSeconds + 0.05);
      } catch {
        // ignore
      }
    });
    if (typeof window !== 'undefined') {
      inst.cleanupTimer = window.setTimeout(() => {
        this.disposeAmbientInstanceNodes(inst);
      }, Math.ceil((fadeSeconds + 0.18) * 1000));
    } else {
      this.disposeAmbientInstanceNodes(inst);
    }
  }

  private teardownAllAmbientImmediate(): void {
    if (this.activeAmbient) {
      this.disposeAmbientInstanceNodes(this.activeAmbient);
      this.activeAmbient = null;
    }
    Array.from(this.fadingAmbients).forEach((inst) => {
      this.disposeAmbientInstanceNodes(inst);
    });
    this.fadingAmbients.clear();
  }

  private startOrCrossfadeAmbient(
    trackId: AmbientTrackId,
    warmth: number,
    stageIntensity: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx || this.muted || this.pageHidden || trackId === 'silent') return;

    // Prevent stale fading tracks from accumulating during rapid transitions
    if (this.fadingAmbients.size >= 2) {
      Array.from(this.fadingAmbients).forEach((oldInst) => {
        this.disposeAmbientInstanceNodes(oldInst);
      });
    }

    if (this.activeAmbient) {
      this.fadeOutAmbientInstance(this.activeAmbient, 0.95);
      this.activeAmbient = null;
    }

    const master = this.ensureAmbientMasterGain(ctx);
    const now = ctx.currentTime;
    const trackGain = ctx.createGain();
    trackGain.gain.setValueAtTime(0.0001, now);
    trackGain.connect(master);

    // Subtle slow breathing bus so sustained pads swell softly instead of buzzing statically
    const breathGain = ctx.createGain();
    breathGain.gain.setValueAtTime(0.84, now);
    breathGain.connect(trackGain);

    const stoppables: AudioScheduledSourceNode[] = [];
    const nodes: AudioNode[] = [trackGain, breathGain];
    const intervals: number[] = [];
    let toneFilter: BiquadFilterNode | null = null;
    let targetVol = 0.03;

    const addOsc = (
      type: OscillatorType,
      freq: number,
      detuneCents: number,
      level: number,
      dest: AudioNode,
    ): OscillatorNode => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (detuneCents !== 0) {
        osc.detune.setValueAtTime(detuneCents, now);
      }
      g.gain.setValueAtTime(level, now);
      osc.connect(g);
      g.connect(dest);
      osc.start(now);
      stoppables.push(osc);
      nodes.push(osc, g);
      return osc;
    };

    const addLfo = (
      rateHz: number,
      depth: number,
      targetParam: AudioParam,
      wave: OscillatorType = 'sine',
    ): void => {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = wave;
      lfo.frequency.setValueAtTime(rateHz, now);
      lfoGain.gain.setValueAtTime(depth, now);
      lfo.connect(lfoGain);
      lfoGain.connect(targetParam);
      lfo.start(now);
      stoppables.push(lfo);
      nodes.push(lfo, lfoGain);
    };

    if (trackId === 'title') {
      targetVol = 0.022;
      toneFilter = ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.frequency.setValueAtTime(520 + warmth * 160, now);
      toneFilter.connect(breathGain);
      nodes.push(toneFilter);

      addOsc('sine', 146.83, -3, 0.36, toneFilter);
      addOsc('triangle', 220.0, 4, 0.18, toneFilter);
      addOsc('sine', 329.63, -2, 0.11, toneFilter);
      addLfo(0.08, 110, toneFilter.frequency);
      addLfo(0.06, 0.14, breathGain.gain);
    } else if (trackId === 'act1_ink') {
      // Act I Realms 0-1: Warm paper & ink resonance, soft filtered breath, sparse ink drops
      targetVol = 0.028;
      toneFilter = ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.Q.setValueAtTime(1.1, now);
      toneFilter.frequency.setValueAtTime(340 + warmth * 140, now);
      toneFilter.connect(breathGain);
      nodes.push(toneFilter);

      addOsc('sine', 146.83, -4, 0.34, toneFilter); // D3 warm root
      addOsc('sine', 220.0, 5, 0.22, toneFilter); // A3 clean fifth
      addOsc('triangle', 261.63, -5, 0.1, toneFilter); // C4 soft seventh
      addLfo(0.09, 85, toneFilter.frequency);
      addLfo(0.075, 0.16, breathGain.gain);

      // Whisper-soft seamlessly looped parchment air routed through toneFilter (no clicks or raw hiss)
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this.getOrCreateNoiseBuffer(ctx);
      noiseSrc.loop = true;
      const noiseBand = ctx.createBiquadFilter();
      noiseBand.type = 'bandpass';
      noiseBand.frequency.setValueAtTime(320, now);
      noiseBand.Q.setValueAtTime(1.8, now);
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.045, now);
      noiseSrc.connect(noiseBand);
      noiseBand.connect(noiseGain);
      noiseGain.connect(toneFilter);
      noiseSrc.start(now);
      stoppables.push(noiseSrc);
      nodes.push(noiseSrc, noiseBand, noiseGain);
      addLfo(0.055, 95, noiseBand.frequency);

      // Sparse resonant ink-drop micro-tones
      if (typeof window !== 'undefined') {
        const dripId = window.setInterval(() => {
          if (
            this.muted ||
            this.pageHidden ||
            !this.ctx ||
            this.ctx.state !== 'running'
          ) {
            return;
          }
          if (Math.random() > 0.58) return;
          const t = this.ctx.currentTime;
          const dripOsc = this.ctx.createOscillator();
          const dripFilter = this.ctx.createBiquadFilter();
          const dripGain = this.ctx.createGain();
          const baseF = [440, 523.25, 587.33, 659.25][
            Math.floor(Math.random() * 4)
          ];
          dripOsc.type = 'sine';
          dripOsc.frequency.setValueAtTime(baseF, t);
          dripOsc.frequency.exponentialRampToValueAtTime(baseF * 1.38, t + 0.14);
          dripFilter.type = 'bandpass';
          dripFilter.frequency.setValueAtTime(baseF * 1.15, t);
          dripFilter.Q.setValueAtTime(3.0, t);
          dripGain.gain.setValueAtTime(0.0001, t);
          dripGain.gain.linearRampToValueAtTime(0.11, t + 0.015);
          dripGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
          dripOsc.connect(dripFilter);
          dripFilter.connect(dripGain);
          dripGain.connect(trackGain);
          dripOsc.start(t);
          dripOsc.stop(t + 0.3);
        }, 2500);
        intervals.push(dripId);
      }
    } else if (trackId === 'act1_blueprint') {
      // Act I Realms 2-3: Folded blueprint resonance + subtle mechanical pulse
      targetVol = 0.03;
      toneFilter = ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.Q.setValueAtTime(1.4, now);
      toneFilter.frequency.setValueAtTime(430 + warmth * 170, now);
      toneFilter.connect(breathGain);
      nodes.push(toneFilter);

      addOsc('sine', 164.81, -4, 0.32, toneFilter); // E3
      addOsc('sine', 246.94, 5, 0.2, toneFilter); // B3
      addOsc('triangle', 293.66, -4, 0.11, toneFilter); // D4 soft seventh
      addLfo(0.11, 105, toneFilter.frequency);
      addLfo(0.07, 0.15, breathGain.gain);

      if (typeof window !== 'undefined') {
        let step = 0;
        const pulseId = window.setInterval(() => {
          if (
            this.muted ||
            this.pageHidden ||
            !this.ctx ||
            this.ctx.state !== 'running'
          ) {
            return;
          }
          const t = this.ctx.currentTime;
          const tickOsc = this.ctx.createOscillator();
          const tickGain = this.ctx.createGain();
          const freqs = [329.63, 392.0, 293.66, 493.88];
          const f = freqs[step % freqs.length];
          step += 1;
          tickOsc.type = 'triangle';
          tickOsc.frequency.setValueAtTime(f, t);
          tickGain.gain.setValueAtTime(0.0001, t);
          tickGain.gain.linearRampToValueAtTime(0.07, t + 0.015);
          tickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
          tickOsc.connect(tickGain);
          tickGain.connect(toneFilter ?? trackGain);
          tickOsc.start(t);
          tickOsc.stop(t + 0.52);
        }, 1750);
        intervals.push(pulseId);
      }
    } else if (trackId === 'sanctuary') {
      // 3D Sanctuary: Open harmonious 3-voice spatial pad
      targetVol = 0.034;
      toneFilter = ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.frequency.setValueAtTime(720 + warmth * 180, now);
      toneFilter.connect(breathGain);
      nodes.push(toneFilter);

      addOsc('triangle', 130.81, -3, 0.34, toneFilter); // C3
      addOsc('sine', 196.0, 4, 0.24, toneFilter); // G3
      addOsc('sine', 293.66, -2, 0.16, toneFilter); // D4
      addLfo(0.09, 140, toneFilter.frequency);
      addLfo(0.065, 0.14, breathGain.gain);
    } else if (trackId === 'act2_liminal') {
      // Act II: Beyond the 3rd Dimension — Liminal cosmic crystal drift
      targetVol = 0.032;
      toneFilter = ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.Q.setValueAtTime(1.3, now);
      toneFilter.frequency.setValueAtTime(760 + warmth * 260, now);
      toneFilter.connect(breathGain);
      nodes.push(toneFilter);

      addOsc('sine', 98.0, -4, 0.3, toneFilter); // G2
      addOsc('triangle', 146.83, 6, 0.2, toneFilter); // D3
      addOsc('sine', 220.0, -7, 0.16, toneFilter); // A3
      addOsc('sine', 293.66, 8, 0.1, toneFilter); // D4
      addLfo(0.1, 200, toneFilter.frequency);
      addLfo(0.07, 0.15, breathGain.gain);

      if (typeof window !== 'undefined') {
        const glassId = window.setInterval(() => {
          if (
            this.muted ||
            this.pageHidden ||
            !this.ctx ||
            this.ctx.state !== 'running'
          ) {
            return;
          }
          if (Math.random() > 0.65) return;
          const t = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const notes = [587.33, 659.25, 783.99, 880.0, 1174.66];
          const f = notes[Math.floor(Math.random() * notes.length)];
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.075, t + 0.08);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 1.55);
          osc.connect(g);
          g.connect(trackGain);
          osc.start(t);
          osc.stop(t + 1.6);
        }, 2600);
        intervals.push(glassId);
      }
    } else if (trackId === 'act3_ethereal') {
      // Act III / 4D Sovereign Dominion: Ethereal shimmering higher-dimensional synth
      targetVol = 0.032;
      toneFilter = ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.Q.setValueAtTime(1.4, now);
      toneFilter.frequency.setValueAtTime(
        1150 + warmth * 420 + stageIntensity * 260,
        now,
      );
      toneFilter.connect(breathGain);
      nodes.push(toneFilter);

      // Detuned ethereal fifth + maj9 shimmer pad
      addOsc('sine', 130.81, -4, 0.28, toneFilter); // C3
      addOsc('triangle', 196.0, 7, 0.18, toneFilter); // G3
      addOsc('sine', 246.94, -8, 0.13, toneFilter); // B3
      addOsc('triangle', 293.66, 9, 0.11, toneFilter); // D4
      addOsc('sine', 329.63, -5, 0.1, toneFilter); // E4
      addOsc('sine', 523.25, 6, 0.05 + stageIntensity * 0.03, toneFilter); // C5 air layer
      addLfo(0.085, 320, toneFilter.frequency);
      addLfo(0.065, 0.15, breathGain.gain);

      // Slow celestial bell harmonic partials
      if (typeof window !== 'undefined') {
        let arpIdx = 0;
        const celestialScale = [783.99, 987.77, 1046.5, 1174.66, 1318.51, 1567.98];
        const chimeId = window.setInterval(() => {
          if (
            this.muted ||
            this.pageHidden ||
            !this.ctx ||
            this.ctx.state !== 'running'
          ) {
            return;
          }
          const t = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const harmonic = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const freq =
            celestialScale[(arpIdx + Math.floor(Math.random() * 2)) % celestialScale.length];
          arpIdx += 1;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          harmonic.type = 'sine';
          harmonic.frequency.setValueAtTime(freq * 1.5, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.06, t + 0.14);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);
          osc.connect(g);
          harmonic.connect(g);
          g.connect(trackGain);
          osc.start(t);
          harmonic.start(t);
          osc.stop(t + 2.15);
          harmonic.stop(t + 2.15);
        }, 2150);
        intervals.push(chimeId);
      }
    } else if (trackId === 'act4_sovereign') {
      // Act IV: Crown of the Four Axes — Radiant D Lydian Sovereign Continuum Pad
      targetVol = 0.034;
      toneFilter = ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.Q.setValueAtTime(1.3, now);
      toneFilter.frequency.setValueAtTime(
        1280 + warmth * 440 + stageIntensity * 320,
        now,
      );
      toneFilter.connect(breathGain);
      nodes.push(toneFilter);

      // Luminous Dadd9#11 sovereign continuum pad
      addOsc('sine', 146.83, -4, 0.28, toneFilter);
      addOsc('triangle', 220.0, 5, 0.18, toneFilter);
      addOsc('sine', 277.18, -7, 0.13, toneFilter);
      addOsc('triangle', 329.63, 7, 0.11, toneFilter);
      addOsc('sine', 369.99, -5, 0.1, toneFilter);
      addOsc('sine', 587.33, 6, 0.055 + stageIntensity * 0.03, toneFilter);
      addLfo(0.075, 360, toneFilter.frequency);
      addLfo(0.06, 0.14, breathGain.gain);

      // Crystalline harmonic sovereign chimes
      if (typeof window !== 'undefined') {
        let arpIdx = 0;
        const sovereignScale = [587.33, 739.99, 880.0, 1108.73, 1318.51, 1479.98];
        const chimeId = window.setInterval(() => {
          if (
            this.muted ||
            this.pageHidden ||
            !this.ctx ||
            this.ctx.state !== 'running'
          ) {
            return;
          }
          const t = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const harmonic = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const freq =
            sovereignScale[(arpIdx + Math.floor(Math.random() * 2)) % sovereignScale.length];
          arpIdx += 1;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          harmonic.type = 'triangle';
          harmonic.frequency.setValueAtTime(freq * 1.5, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.055, t + 0.12);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 2.25);
          osc.connect(g);
          harmonic.connect(g);
          g.connect(trackGain);
          osc.start(t);
          harmonic.start(t);
          osc.stop(t + 2.3);
          harmonic.stop(t + 2.3);
        }, 1950);
        intervals.push(chimeId);
      }
    } else if (trackId === 'act5_unwritten') {
      // Act V: The Unwritten Margin — Stark fractured minimalist pulse & crystalline minor-9th
      targetVol = 0.032;
      toneFilter = ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.Q.setValueAtTime(1.5, now);
      toneFilter.frequency.setValueAtTime(
        920 + warmth * 320 + stageIntensity * 260,
        now,
      );
      toneFilter.connect(breathGain);
      nodes.push(toneFilter);

      addOsc('triangle', 123.47, -3, 0.28, toneFilter); // B2
      addOsc('sine', 185.0, 5, 0.2, toneFilter); // F#3
      addOsc('sine', 277.18, -6, 0.14, toneFilter); // C#4
      addOsc('triangle', 329.63, 7, 0.09, toneFilter); // E4
      addLfo(0.11, 240, toneFilter.frequency);
      addLfo(0.08, 0.16, breathGain.gain);

      if (typeof window !== 'undefined') {
        let step = 0;
        const marginNotes = [554.37, 659.25, 739.99, 880.0, 1108.73];
        const pulseId = window.setInterval(() => {
          if (
            this.muted ||
            this.pageHidden ||
            !this.ctx ||
            this.ctx.state !== 'running'
          ) {
            return;
          }
          const t = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const freq = marginNotes[step % marginNotes.length];
          step += 1;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.06, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
          osc.connect(g);
          g.connect(trackGain);
          osc.start(t);
          osc.stop(t + 0.9);
        }, 1600);
        intervals.push(pulseId);
      }
    } else if (trackId === 'act6_singularity') {
      // Act VI: The Fifth Axis — Radiant Prismatic 5D Cosmic Polychord Pad
      targetVol = 0.035;
      toneFilter = ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.Q.setValueAtTime(1.2, now);
      toneFilter.frequency.setValueAtTime(
        1440 + warmth * 480 + stageIntensity * 340,
        now,
      );
      toneFilter.connect(breathGain);
      nodes.push(toneFilter);

      addOsc('sine', 110.0, -4, 0.28, toneFilter); // A2
      addOsc('triangle', 164.81, 6, 0.19, toneFilter); // E3
      addOsc('sine', 246.94, -7, 0.14, toneFilter); // B3
      addOsc('triangle', 329.63, 7, 0.12, toneFilter); // E4
      addOsc('sine', 415.3, -5, 0.1, toneFilter); // G#4
      addOsc('sine', 659.25, 6, 0.06 + stageIntensity * 0.03, toneFilter);
      addLfo(0.07, 420, toneFilter.frequency);
      addLfo(0.055, 0.15, breathGain.gain);

      if (typeof window !== 'undefined') {
        let arpIdx = 0;
        const fifthScale = [659.25, 830.61, 987.77, 1174.66, 1318.51, 1661.22];
        const chimeId = window.setInterval(() => {
          if (
            this.muted ||
            this.pageHidden ||
            !this.ctx ||
            this.ctx.state !== 'running'
          ) {
            return;
          }
          const t = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const harmonic = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const freq =
            fifthScale[(arpIdx + Math.floor(Math.random() * 2)) % fifthScale.length];
          arpIdx += 1;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          harmonic.type = 'triangle';
          harmonic.frequency.setValueAtTime(freq * 1.5, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.06, t + 0.14);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 2.35);
          osc.connect(g);
          harmonic.connect(g);
          g.connect(trackGain);
          osc.start(t);
          harmonic.start(t);
          osc.stop(t + 2.4);
          harmonic.stop(t + 2.4);
        }, 1850);
        intervals.push(chimeId);
      }
    } else if (trackId === 'act7_folded') {
      // Act VII: The Folded Canvas — Crisp Origami Harmonic Pad + Sparse Koto Plucks
      targetVol = 0.032;
      toneFilter = ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.Q.setValueAtTime(1.2, now);
      toneFilter.frequency.setValueAtTime(
        1060 + warmth * 360 + stageIntensity * 280,
        now,
      );
      toneFilter.connect(breathGain);
      nodes.push(toneFilter);

      addOsc('triangle', 146.83, -3, 0.26, toneFilter); // D3
      addOsc('sine', 220.0, 4, 0.2, toneFilter); // A3
      addOsc('sine', 329.63, -5, 0.14, toneFilter); // E4
      addOsc('triangle', 440.0, 5, 0.08, toneFilter); // A4
      addLfo(0.08, 220, toneFilter.frequency);
      addLfo(0.06, 0.14, breathGain.gain);

      if (typeof window !== 'undefined') {
        let arpIdx = 0;
        const origamiScale = [587.33, 659.25, 880.0, 987.77, 1174.66];
        const pluckId = window.setInterval(() => {
          if (
            this.muted ||
            this.pageHidden ||
            !this.ctx ||
            this.ctx.state !== 'running'
          ) {
            return;
          }
          const t = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const freq = origamiScale[arpIdx % origamiScale.length];
          arpIdx += 1;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.055, t + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
          osc.connect(g);
          g.connect(trackGain);
          osc.start(t);
          osc.stop(t + 1.25);
        }, 1900);
        intervals.push(pluckId);
      }
    }

    trackGain.gain.linearRampToValueAtTime(targetVol, now + 1.5);

    this.activeAmbient = {
      trackId,
      gain: trackGain,
      toneFilter,
      stoppables,
      nodes,
      intervals,
      cleanupTimer: null,
    };
  }

  public startSanctuaryDrone(): void {
    this.unlock();
    this.setAmbientTrack('sanctuary');
  }

  public stopSanctuaryDrone(): void {
    if (this.activeAmbient?.trackId === 'sanctuary') {
      this.fadeOutAmbientInstance(this.activeAmbient, 0.5);
      this.activeAmbient = null;
    }
    if (this.pendingAmbient?.trackId === 'sanctuary') {
      this.pendingAmbient = null;
    }
    if (!this.droneNodes || !this.ctx) return;
    const { oscs, gain } = this.droneNodes;
    const now = this.ctx.currentTime;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {
            // ignore
          }
        });
        gain.disconnect();
      }, 400);
    } catch {
      // ignore
    }
    this.droneNodes = null;
  }
}

export const soundEngine = new SoundEngine();
