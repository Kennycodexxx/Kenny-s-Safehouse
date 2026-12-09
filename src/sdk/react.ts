import { useCallback, useEffect, useRef, useState } from 'react';
import { DotAscensionSDK } from './DotAscensionEngine';
import { DotAscensionEmbed, type DotAscensionEmbedProps } from './DotAscensionEmbed';
import type {
  DotAscensionEventMap,
  DotAscensionEventName,
  DotAscensionSDKOptions,
  DotAscensionState,
} from './types';

export { DotAscensionEmbed };
export type { DotAscensionEmbedProps };

export interface UseDotAscensionResult {
  containerRef: React.RefObject<HTMLDivElement | null>;
  sdk: DotAscensionSDK | null;
  state: DotAscensionState | null;
  loadChapter: DotAscensionSDK['loadChapter'];
  pause: () => void;
  resume: () => void;
  restart: () => void;
  triggerPowerUp: DotAscensionSDK['triggerPowerUp'];
}

export function useDotAscensionSDK(
  options: DotAscensionSDKOptions = {},
  onEvent?: <K extends DotAscensionEventName>(
    event: K,
    payload: DotAscensionEventMap[K],
  ) => void,
): UseDotAscensionResult {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sdkRef = useRef<DotAscensionSDK | null>(null);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  const [sdkInstance, setSdkInstance] = useState<DotAscensionSDK | null>(null);
  const [state, setState] = useState<DotAscensionState | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const sdk = new DotAscensionSDK(null, options);
    const eventNames: DotAscensionEventName[] = [
      'ready',
      'stageLoaded',
      'collect',
      'checkpoint',
      'doubleJump',
      'powerUpCollect',
      'powerUpChange',
      'enemyDefeated',
      'death',
      'stageComplete',
      'progress',
      'stateChange',
      'paused',
      'destroyed',
    ];
    const unsubs = eventNames.map((name) =>
      sdk.on(name, (payload) => {
        if (name === 'stateChange') {
          setState(payload as DotAscensionState);
        }
        onEventRef.current?.(name, payload);
      }),
    );

    sdk.mount(el);
    sdkRef.current = sdk;
    setSdkInstance(sdk);
    setState(sdk.getState());

    return () => {
      unsubs.forEach((fn) => fn());
      sdk.destroy();
      sdkRef.current = null;
      setSdkInstance(null);
    };
    // Mount lifecycle intentionally creates SDK once per container
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadChapter = useCallback<DotAscensionSDK['loadChapter']>(
    (target) => {
      if (!sdkRef.current) {
        throw new Error('DotAscensionSDK is not mounted yet.');
      }
      return sdkRef.current.loadChapter(target);
    },
    [],
  );

  const pause = useCallback(() => {
    sdkRef.current?.pause();
  }, []);

  const resume = useCallback(() => {
    sdkRef.current?.resume();
  }, []);

  const restart = useCallback(() => {
    sdkRef.current?.restart();
  }, []);

  const triggerPowerUp = useCallback<DotAscensionSDK['triggerPowerUp']>(
    (kind, durationSeconds) => {
      if (!sdkRef.current) {
        throw new Error('DotAscensionSDK is not mounted yet.');
      }
      return sdkRef.current.triggerPowerUp(kind, durationSeconds);
    },
    [],
  );

  return {
    containerRef,
    sdk: sdkInstance,
    state,
    loadChapter,
    pause,
    resume,
    restart,
    triggerPowerUp,
  };
}
