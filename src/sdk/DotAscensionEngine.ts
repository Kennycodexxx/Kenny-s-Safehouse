import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { soundEngine } from '../audio/soundEngine';
import type { PendingPowerUpTrigger } from '../game/Canvas2DGame';
import type { ControlProfile } from '../game/controlsConfig';
import { CHAPTERS } from '../game/levels';
import {
  getShopPowerUpById,
  SHOP_POWERUPS,
  type ShopPowerUpDef,
} from '../game/powerUps';
import { SHOP_SKINS, type ShopSkinDef } from '../game/skins';
import {
  DIFFICULTY_CONFIGS,
  type ChapterDef,
  type ChapterTheme,
  type GameDifficulty,
  type PowerUpKind,
} from '../game/types';
import { DotAscensionEmbed } from './DotAscensionEmbed';
import { defineCustomLevel } from './levelSchema';
import {
  SDK_VERSION,
  type CustomLevelInput,
  type DotAscensionEventMap,
  type DotAscensionEventName,
  type DotAscensionSDKOptions,
  type DotAscensionState,
} from './types';

type EventListener<K extends DotAscensionEventName> = (
  payload: DotAscensionEventMap[K],
) => void;

const SAFE_CSS_SIZE_RE = /^(\d+(\.\d+)?(px|%|vh|vw|rem|em)|auto)$/;

function sanitizeCssSize(value: string | undefined, fallback = '100%'): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return SAFE_CSS_SIZE_RE.test(trimmed) ? trimmed : fallback;
}

export class DotAscensionSDK {
  public readonly version = SDK_VERSION;

  private containerEl: HTMLElement | null = null;
  private hostWrapperEl: HTMLDivElement | null = null;
  private root: Root | null = null;
  private options: DotAscensionSDKOptions;
  private restartNonce = 0;
  private powerUpNonce = 0;
  private pendingPowerUp: PendingPowerUpTrigger | null = null;
  private destroyed = false;
  private latestState: DotAscensionState;
  private customChapters = new Map<string, ChapterDef>();
  private listeners = new Map<
    DotAscensionEventName,
    Set<EventListener<DotAscensionEventName>>
  >();

  constructor(
    target?: HTMLElement | string | null,
    options: DotAscensionSDKOptions = {},
  ) {
    this.options = {
      chapterIndex: 0,
      difficulty: 'normal',
      dotSkinId: null,
      bgSkinId: null,
      paused: false,
      showHud: true,
      muted: soundEngine.isMuted(),
      width: '100%',
      height: '100%',
      ...options,
    };

    const initialChapter =
      CHAPTERS.find((c) => c.index === (this.options.chapterIndex ?? 0)) ??
      CHAPTERS[0];

    this.latestState = {
      mounted: false,
      paused: Boolean(this.options.paused),
      chapterIndex: initialChapter.index,
      chapterTitle: initialChapter.title,
      act: initialChapter.act,
      difficulty: this.options.difficulty ?? 'normal',
      score: 0,
      deaths: 0,
      lumensCollected: 0,
      elapsedSeconds: 0,
      dotSkinId: this.options.dotSkinId ?? null,
      bgSkinId: this.options.bgSkinId ?? null,
      activePowerUps: {
        speedRemaining: 0,
        invincibleRemaining: 0,
        magnetRemaining: 0,
        beaconRemaining: 0,
        featherRemaining: 0,
        shieldRemaining: 0,
        timeDilationRemaining: 0,
      },
      progress: null,
      lastCheckpointId: null,
      is3DSanctuary: false,
    };

    if (target) {
      this.mount(target);
    }
  }

  public mount(target: HTMLElement | string): this {
    if (this.destroyed) {
      throw new Error('Cannot mount a destroyed DotAscensionSDK instance.');
    }
    let el: HTMLElement | null = null;
    if (typeof target === 'string') {
      const selector = target.trim();
      if (!selector) {
        throw new Error('DotAscensionSDK target selector must not be empty.');
      }
      try {
        el = document.querySelector<HTMLElement>(selector);
      } catch {
        throw new Error(`Invalid DotAscensionSDK target selector: ${selector}`);
      }
    } else {
      el = target;
    }
    if (!el) {
      throw new Error(
        `DotAscensionSDK target container not found: ${String(target)}`,
      );
    }
    if (this.containerEl === el && this.root) {
      this.render();
      return this;
    }
    this.unmount();
    this.containerEl = el;
    const wrapper = document.createElement('div');
    wrapper.style.position = 'relative';
    wrapper.style.width = sanitizeCssSize(this.options.width, '100%');
    wrapper.style.height = sanitizeCssSize(this.options.height, '100%');
    wrapper.style.overflow = 'hidden';
    this.containerEl.appendChild(wrapper);
    this.hostWrapperEl = wrapper;
    this.root = createRoot(wrapper);
    this.latestState = { ...this.latestState, mounted: true };
    this.render();
    return this;
  }

  public unmount(): this {
    const rootToUnmount = this.root;
    const wrapperToRemove = this.hostWrapperEl;
    this.root = null;
    this.hostWrapperEl = null;
    this.containerEl = null;
    this.latestState = { ...this.latestState, mounted: false };

    if (rootToUnmount) {
      // Defer React root teardown past any active render/commit cycle
      window.setTimeout(() => {
        rootToUnmount.unmount();
        if (wrapperToRemove && wrapperToRemove.parentNode) {
          wrapperToRemove.parentNode.removeChild(wrapperToRemove);
        }
      }, 0);
    } else if (wrapperToRemove && wrapperToRemove.parentNode) {
      wrapperToRemove.parentNode.removeChild(wrapperToRemove);
    }
    return this;
  }

  public destroy(): void {
    if (this.destroyed) return;
    this.emit('destroyed', { version: this.version });
    this.unmount();
    this.listeners.clear();
    this.destroyed = true;
  }

  public loadChapter(indexOrCustom: number | ChapterDef | CustomLevelInput): this {
    if (typeof indexOrCustom === 'number') {
      this.options = {
        ...this.options,
        chapterIndex: indexOrCustom,
        customLevel: null,
      };
    } else {
      this.options = {
        ...this.options,
        customLevel: indexOrCustom,
      };
    }
    this.render();
    return this;
  }

  public registerCustomLevel(id: string, input: CustomLevelInput): ChapterDef {
    const def = defineCustomLevel({ ...input, id });
    this.customChapters.set(id, def);
    return def;
  }

  public loadRegisteredLevel(id: string): this {
    const def = this.customChapters.get(id);
    if (!def) {
      throw new Error(`Custom level "${id}" is not registered.`);
    }
    return this.loadChapter(def);
  }

  public pause(): this {
    if (this.options.paused) return this;
    this.options = { ...this.options, paused: true };
    this.emit('paused', { paused: true });
    this.render();
    return this;
  }

  public resume(): this {
    if (!this.options.paused) return this;
    this.options = { ...this.options, paused: false };
    this.emit('paused', { paused: false });
    this.render();
    return this;
  }

  public setPaused(paused: boolean): this {
    return paused ? this.pause() : this.resume();
  }

  public restart(): this {
    this.restartNonce += 1;
    this.render();
    return this;
  }

  public setDifficulty(difficulty: GameDifficulty): this {
    this.options = { ...this.options, difficulty };
    this.render();
    return this;
  }

  public setDotSkin(dotSkinId: string | null): this {
    this.options = { ...this.options, dotSkinId };
    this.render();
    return this;
  }

  public setBackgroundSkin(bgSkinId: string | null): this {
    this.options = { ...this.options, bgSkinId };
    this.render();
    return this;
  }

  public setTheme(themeOverrides: Partial<ChapterTheme> | null): this {
    this.options = { ...this.options, themeOverrides };
    this.render();
    return this;
  }

  public setControlProfile(controlProfile: ControlProfile | undefined): this {
    this.options = { ...this.options, controlProfile };
    this.render();
    return this;
  }

  public setHudVisible(showHud: boolean): this {
    this.options = { ...this.options, showHud };
    this.render();
    return this;
  }

  public setMuted(muted: boolean): this {
    soundEngine.setMuted(muted);
    this.options = { ...this.options, muted };
    this.render();
    return this;
  }

  public toggleHint(active?: boolean): this {
    const next = active !== undefined ? active : !this.options.hintActive;
    this.options = { ...this.options, hintActive: next };
    this.render();
    return this;
  }

  public triggerPowerUp(kind: PowerUpKind, durationSeconds?: number): this {
    const def = getShopPowerUpById(kind);
    this.powerUpNonce += 1;
    this.pendingPowerUp = {
      kind,
      duration: durationSeconds ?? def?.durationSeconds ?? 10,
      nonce: this.powerUpNonce,
    };
    this.render();
    return this;
  }

  public updateOptions(patch: Partial<DotAscensionSDKOptions>): this {
    this.options = { ...this.options, ...patch };
    if (patch.width && this.hostWrapperEl) {
      this.hostWrapperEl.style.width = sanitizeCssSize(patch.width, '100%');
    }
    if (patch.height && this.hostWrapperEl) {
      this.hostWrapperEl.style.height = sanitizeCssSize(patch.height, '100%');
    }
    this.render();
    return this;
  }

  public getState(): DotAscensionState {
    return { ...this.latestState };
  }

  public getChapters(): readonly ChapterDef[] {
    return CHAPTERS;
  }

  public getChapter(index: number): ChapterDef | undefined {
    return CHAPTERS.find((c) => c.index === index);
  }

  public getSkins(): readonly ShopSkinDef[] {
    return SHOP_SKINS;
  }

  public getPowerUps(): readonly ShopPowerUpDef[] {
    return SHOP_POWERUPS;
  }

  public getDifficulties() {
    return DIFFICULTY_CONFIGS;
  }

  public on<K extends DotAscensionEventName>(
    event: K,
    listener: EventListener<K>,
  ): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as EventListener<DotAscensionEventName>);
    return () => this.off(event, listener);
  }

  public once<K extends DotAscensionEventName>(
    event: K,
    listener: EventListener<K>,
  ): () => void {
    const wrapped: EventListener<K> = (payload) => {
      this.off(event, wrapped);
      listener(payload);
    };
    return this.on(event, wrapped);
  }

  public off<K extends DotAscensionEventName>(
    event: K,
    listener: EventListener<K>,
  ): void {
    this.listeners
      .get(event)
      ?.delete(listener as EventListener<DotAscensionEventName>);
  }

  private emit<K extends DotAscensionEventName>(
    event: K,
    payload: DotAscensionEventMap[K],
  ): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const fn of set) {
      (fn as EventListener<K>)(payload);
    }
  }

  private handleChildEvent = <K extends DotAscensionEventName>(
    event: K,
    payload: DotAscensionEventMap[K],
  ): void => {
    if (event === 'stateChange') {
      this.latestState = {
        ...(payload as DotAscensionState),
        mounted: Boolean(this.root),
      };
    }
    this.emit(event, payload);
  };

  private render(): void {
    if (!this.root || this.destroyed) return;
    this.root.render(
      React.createElement(DotAscensionEmbed, {
        ...this.options,
        _restartNonce: this.restartNonce,
        _pendingPowerUp: this.pendingPowerUp,
        onEvent: this.handleChildEvent,
      }),
    );
  }
}

export function createDotAscension(
  target: HTMLElement | string,
  options: DotAscensionSDKOptions = {},
): DotAscensionSDK {
  return new DotAscensionSDK(target, options);
}
