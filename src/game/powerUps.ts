import type { ActivePowerUpState, PowerUpKind } from './types';

export interface ShopPowerUpDef {
  id: PowerUpKind;
  name: string;
  shortLabel: string;
  hotkey: '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';
  priceLumens: number;
  durationSeconds: number;
  color: string;
  glowRgba: string;
  description: string;
}

export const MAX_POWERUP_CHARGES_PER_KIND = 99;
export const TIME_DILATION_SLOW_FACTOR = 0.3;
export const VOID_BLINK_UNITS = 5;
export const VOID_BLINK_DISTANCE_PX = VOID_BLINK_UNITS * 30;

export const EMPTY_ACTIVE_POWERUPS: ActivePowerUpState = {
  speedRemaining: 0,
  invincibleRemaining: 0,
  magnetRemaining: 0,
  beaconRemaining: 0,
  featherRemaining: 0,
  shieldRemaining: 0,
  timeDilationRemaining: 0,
};

export const SHOP_POWERUPS: ShopPowerUpDef[] = [
  {
    id: 'speed',
    name: 'Velocity Surge',
    shortLabel: 'Surge',
    hotkey: '1',
    priceLumens: 600,
    durationSeconds: 8,
    color: '#34D399',
    glowRgba: 'rgba(52, 211, 153, 0.34)',
    description:
      'Boosts horizontal stride by +42% with a vivid emerald ink wake.',
  },
  {
    id: 'invincible',
    name: 'Aegis Ward',
    shortLabel: 'Aegis',
    hotkey: '2',
    priceLumens: 900,
    durationSeconds: 8,
    color: '#60A5FA',
    glowRgba: 'rgba(96, 165, 250, 0.34)',
    description:
      'Projects a hexagonal barrier that rebounds off spikes and disperses Ink-Blobs.',
  },
  {
    id: 'magnet',
    name: 'Lumen Magnet',
    shortLabel: 'Magnet',
    hotkey: '3',
    priceLumens: 650,
    durationSeconds: 10,
    color: '#F59E0B',
    glowRgba: 'rgba(245, 158, 11, 0.34)',
    description:
      'Draws nearby Tokens, Prisms, and Lumens toward Dot across wide chasms.',
  },
  {
    id: 'beacon',
    name: 'Radiant Flare',
    shortLabel: 'Flare',
    hotkey: '4',
    priceLumens: 700,
    durationSeconds: 12,
    color: '#FDE047',
    glowRgba: 'rgba(253, 224, 71, 0.36)',
    description:
      'Expands Dot’s radial lantern radius and pushes back deep fog of war.',
  },
  {
    id: 'feather',
    name: 'Feather Drift',
    shortLabel: 'Feather',
    hotkey: '5',
    priceLumens: 750,
    durationSeconds: 10,
    color: '#A78BFA',
    glowRgba: 'rgba(167, 139, 250, 0.34)',
    description:
      'Softens downward gravity and grants +1 extra mid-air jump while active.',
  },
  {
    id: 'shield',
    name: 'Shield',
    shortLabel: 'Shield',
    hotkey: '6',
    priceLumens: 1500,
    durationSeconds: 10,
    color: '#22D3EE',
    glowRgba: 'rgba(34, 211, 238, 0.36)',
    description:
      'Surrounds Dot with an ink-repelling barrier, granting invincibility to Ink-Blobs for 10 seconds.',
  },
  {
    id: 'time_dilation',
    name: 'Time Dilation',
    shortLabel: 'Time',
    hotkey: '7',
    priceLumens: 1200,
    durationSeconds: 5,
    color: '#818CF8',
    glowRgba: 'rgba(129, 140, 248, 0.36)',
    description:
      'Slows patrolling Ink-Blobs and platform dissolution to 30% speed for 5 seconds.',
  },
  {
    id: 'void_blink',
    name: 'Void Blink',
    shortLabel: 'Blink',
    hotkey: '8',
    priceLumens: 1800,
    durationSeconds: 0,
    color: '#E879F9',
    glowRgba: 'rgba(232, 121, 249, 0.38)',
    description:
      'Instantly teleports Dot 5 units forward, bypassing walls and barriers.',
  },
];

export function getShopPowerUpById(
  id?: string | null,
): ShopPowerUpDef | undefined {
  if (!id) return undefined;
  return SHOP_POWERUPS.find((p) => p.id === id);
}

export function isValidPowerUpKind(val: unknown): val is PowerUpKind {
  return (
    val === 'speed' ||
    val === 'invincible' ||
    val === 'magnet' ||
    val === 'beacon' ||
    val === 'feather' ||
    val === 'shield' ||
    val === 'time_dilation' ||
    val === 'void_blink'
  );
}

export function parsePowerUpInventory(
  raw: unknown,
): Partial<Record<PowerUpKind, number>> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Partial<Record<PowerUpKind, number>> = {};
  for (const def of SHOP_POWERUPS) {
    const val = (raw as Record<string, unknown>)[def.id];
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      result[def.id] = Math.min(
        MAX_POWERUP_CHARGES_PER_KIND,
        Math.floor(val),
      );
    }
  }
  return result;
}

export function parseEquippedStartingPowerUp(raw: unknown): PowerUpKind | null {
  return isValidPowerUpKind(raw) ? raw : null;
}

export function getPowerUpInventoryCount(
  inventory: Partial<Record<PowerUpKind, number>> | undefined,
  kind: PowerUpKind,
): number {
  const val = inventory?.[kind];
  return typeof val === 'number' && Number.isFinite(val) && val > 0
    ? Math.floor(val)
    : 0;
}

export function getTotalPowerUpCharges(
  inventory: Partial<Record<PowerUpKind, number>> | undefined,
): number {
  return SHOP_POWERUPS.reduce(
    (sum, def) => sum + getPowerUpInventoryCount(inventory, def.id),
    0,
  );
}

export function addPowerUpCharge(
  inventory: Partial<Record<PowerUpKind, number>> | undefined,
  kind: PowerUpKind,
  amount = 1,
): Partial<Record<PowerUpKind, number>> {
  const current = getPowerUpInventoryCount(inventory, kind);
  const next = Math.min(
    MAX_POWERUP_CHARGES_PER_KIND,
    Math.max(0, current + Math.floor(amount)),
  );
  return {
    ...(inventory ?? {}),
    [kind]: next,
  };
}

export function consumePowerUpCharge(
  inventory: Partial<Record<PowerUpKind, number>> | undefined,
  kind: PowerUpKind,
): {
  consumed: boolean;
  nextInventory: Partial<Record<PowerUpKind, number>>;
} {
  const current = getPowerUpInventoryCount(inventory, kind);
  if (current <= 0) {
    return { consumed: false, nextInventory: { ...(inventory ?? {}) } };
  }
  const nextInventory: Partial<Record<PowerUpKind, number>> = {
    ...(inventory ?? {}),
  };
  if (current - 1 <= 0) {
    delete nextInventory[kind];
  } else {
    nextInventory[kind] = current - 1;
  }
  return { consumed: true, nextInventory };
}
