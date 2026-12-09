import type { ChapterTheme } from './types';

export type SkinCategory = 'dot' | 'background';

export const SKIN_PRICE_LUMENS = 1000;
export const PREMIUM_BG_SKIN_PRICE_LUMENS = 4000;
export const SOVEREIGN_SKIN_PRICE_LUMENS = 1500;
export const MAX_SOVEREIGN_SKIN_PRICE_LUMENS = 8000;
export const ASCENDED_SOVEREIGN_SKIN_ID = 'dot_ascended_sovereign';

export type PremiumBgStyle =
  | 'aurora'
  | 'celestial_orrery'
  | 'lotus_nebula'
  | 'prismatic_storm'
  | 'winter_festival';

export interface PremiumBgEffectDef {
  style: PremiumBgStyle;
  ambientColors: [string, string, string];
  landingColors: [string, string, string];
  landingRingColor: string;
  landingGlowRgba: string;
  landingRingHex: number;
  landingSparkHex: number;
  effectBadgeLabel: string;
}

export interface SovereignAuraPalette {
  coreRgb: [number, number, number]; // 0..1 linear-ish RGB
  midRgb: [number, number, number];
  rimRgb: [number, number, number];
  particleColors: [string, string, string, string];
}

export interface DotSkinPalette {
  dotColor: string;
  dotEyeColor: string;
  dotGlow: string;
  auraRgb: string;
  trailInkColor: string;
  trailRimColor: string;
  emissiveHex: number;
  bodyHex: number;
  eyeHex: number;
  isDarkCore?: boolean;
  darkCoreHighlight?: string;
  darkCoreEdge?: string;
  holidayMotif?: 'solstice_crown';
  sovereignAura?: SovereignAuraPalette;
}

export interface BackgroundSkinPalette {
  bgTop: string;
  bgBottom: string;
  gridColor: string;
  inkPrimary: string;
  inkSecondary: string;
  accent: string;
  platformFill?: string;
  platformStroke: string;
  fogColorRgb: string;
  isLightBg: boolean;
  skyHex: number;
  premiumFx?: PremiumBgEffectDef;
}

export interface ShopSkinDef {
  id: string;
  name: string;
  category: SkinCategory;
  priceLumens: number;
  tierLabel?: string;
  hasSovereignAura?: boolean;
  requiresAct3Complete?: boolean;
  description: string;
  previewSwatches: [string, string, string];
  dotPalette?: DotSkinPalette;
  bgPalette?: BackgroundSkinPalette;
}

export const SHOP_SKINS: ShopSkinDef[] = [
  // === 6 BASIC DOT SKINS ===
  {
    id: 'dot_amber',
    name: 'Amber Core',
    category: 'dot',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Sunlit golden shell with deep obsidian eyes and a warm lantern wake.',
    previewSwatches: ['#FBBF24', '#0F172A', '#FEF3C7'],
    dotPalette: {
      dotColor: '#FBBF24',
      dotEyeColor: '#0F172A',
      dotGlow: 'rgba(251, 191, 36, 0.48)',
      auraRgb: '251, 191, 36',
      trailInkColor: '#D97706',
      trailRimColor: '#FEF3C7',
      emissiveHex: 0xf59e0b,
      bodyHex: 0xfbbf24,
      eyeHex: 0x0f172a,
    },
  },
  {
    id: 'dot_cyan',
    name: 'Cyan Prism',
    category: 'dot',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Refractive sky-cyan coat paired with crisp cerulean light trails.',
    previewSwatches: ['#38BDF8', '#082F49', '#E0F2FE'],
    dotPalette: {
      dotColor: '#38BDF8',
      dotEyeColor: '#082F49',
      dotGlow: 'rgba(56, 189, 248, 0.48)',
      auraRgb: '56, 189, 248',
      trailInkColor: '#0284C7',
      trailRimColor: '#BAE6FD',
      emissiveHex: 0x0ea5e9,
      bodyHex: 0x38bdf8,
      eyeHex: 0x082f49,
    },
  },
  {
    id: 'dot_crimson',
    name: 'Crimson Ember',
    category: 'dot',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Glowing rose-ember silhouette with bright ivory eyes in deep ink.',
    previewSwatches: ['#FB7185', '#FFF1F2', '#FDA4AF'],
    dotPalette: {
      dotColor: '#FB7185',
      dotEyeColor: '#FFF1F2',
      dotGlow: 'rgba(251, 113, 133, 0.48)',
      auraRgb: '251, 113, 133',
      trailInkColor: '#E11D48',
      trailRimColor: '#FFE4E6',
      emissiveHex: 0xf43f5e,
      bodyHex: 0xfb7185,
      eyeHex: 0xfff1f2,
    },
  },
  {
    id: 'dot_emerald',
    name: 'Emerald Pulse',
    category: 'dot',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Verdant jade shell glowing with mossy ink depth and mint-lit edges.',
    previewSwatches: ['#34D399', '#064E3B', '#D1FAE5'],
    dotPalette: {
      dotColor: '#34D399',
      dotEyeColor: '#064E3B',
      dotGlow: 'rgba(52, 211, 153, 0.48)',
      auraRgb: '52, 211, 153',
      trailInkColor: '#059669',
      trailRimColor: '#A7F3D0',
      emissiveHex: 0x10b981,
      bodyHex: 0x34d399,
      eyeHex: 0x064e3b,
    },
  },
  {
    id: 'dot_obsidian',
    name: 'Amethyst Dusk',
    category: 'dot',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Soft violet glaze etched over midnight-indigo eyes and plum ink streaks.',
    previewSwatches: ['#A78BFA', '#1E1B4B', '#EDE9FE'],
    dotPalette: {
      dotColor: '#A78BFA',
      dotEyeColor: '#1E1B4B',
      dotGlow: 'rgba(167, 139, 250, 0.48)',
      auraRgb: '167, 139, 250',
      trailInkColor: '#6D28D9',
      trailRimColor: '#DDD6FE',
      emissiveHex: 0x8b5cf6,
      bodyHex: 0xa78bfa,
      eyeHex: 0x1e1b4b,
    },
  },
  {
    id: 'dot_ivory',
    name: 'Porcelain Pearl',
    category: 'dot',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Chalk-white porcelain finish with crisp sumi-e ink eyes and silver mist.',
    previewSwatches: ['#F8FAFC', '#0F172A', '#CBD5E1'],
    dotPalette: {
      dotColor: '#F8FAFC',
      dotEyeColor: '#0F172A',
      dotGlow: 'rgba(226, 232, 240, 0.46)',
      auraRgb: '226, 232, 240',
      trailInkColor: '#475569',
      trailRimColor: '#F1F5F9',
      emissiveHex: 0x94a3b8,
      bodyHex: 0xf8fafc,
      eyeHex: 0x0f172a,
    },
  },

  // === 5 SOVEREIGN DOT SKINS (UNLOCKED AFTER COMPLETING ACT III) ===
  {
    id: ASCENDED_SOVEREIGN_SKIN_ID,
    name: 'Ascended Sovereign',
    category: 'dot',
    priceLumens: SOVEREIGN_SKIN_PRICE_LUMENS,
    tierLabel: 'Sovereign Shader',
    hasSovereignAura: true,
    requiresAct3Complete: true,
    description:
      'Radiant four-axis mantle wrapped in a living Sovereign Aura shader and floating starlight particle wake.',
    previewSwatches: ['#FEF08A', '#E879F9', '#67E8F9'],
    dotPalette: {
      dotColor: '#FEF9C3',
      dotEyeColor: '#1E1B4B',
      dotGlow: 'rgba(232, 121, 249, 0.56)',
      auraRgb: '253, 224, 71',
      trailInkColor: '#7E22CE',
      trailRimColor: '#67E8F9',
      emissiveHex: 0xe879f9,
      bodyHex: 0xfef08a,
      eyeHex: 0x1e1b4b,
      sovereignAura: {
        coreRgb: [0.996, 0.94, 0.54],
        midRgb: [0.404, 0.91, 0.976],
        rimRgb: [0.91, 0.475, 0.976],
        particleColors: ['#FDE047', '#67E8F9', '#E879F9', '#FFFBEB'],
      },
    },
  },
  {
    id: 'dot_sovereign_astral',
    name: 'Astral Sovereign',
    category: 'dot',
    priceLumens: SOVEREIGN_SKIN_PRICE_LUMENS,
    tierLabel: 'Sovereign Shader',
    hasSovereignAura: true,
    requiresAct3Complete: true,
    description:
      'Celestial ice-sapphire shell ringed by an orbital azure-violet Sovereign Aura and drifting star wisps.',
    previewSwatches: ['#BAE6FD', '#38BDF8', '#A855F7'],
    dotPalette: {
      dotColor: '#E0F2FE',
      dotEyeColor: '#0C1445',
      dotGlow: 'rgba(56, 189, 248, 0.58)',
      auraRgb: '56, 189, 248',
      trailInkColor: '#1D4ED8',
      trailRimColor: '#A855F7',
      emissiveHex: 0x38bdf8,
      bodyHex: 0xe0f2fe,
      eyeHex: 0x0c1445,
      sovereignAura: {
        coreRgb: [0.878, 0.949, 0.996],
        midRgb: [0.22, 0.741, 0.973],
        rimRgb: [0.659, 0.333, 0.969],
        particleColors: ['#BAE6FD', '#38BDF8', '#C084FC', '#F0F9FF'],
      },
    },
  },
  {
    id: 'dot_sovereign_eclipse',
    name: 'Eclipse Sovereign',
    category: 'dot',
    priceLumens: SOVEREIGN_SKIN_PRICE_LUMENS,
    tierLabel: 'Sovereign Shader',
    hasSovereignAura: true,
    requiresAct3Complete: true,
    description:
      'Deep void-indigo core with gilded eyes, crowned by a crimson-gold corona and rising ember sparks.',
    previewSwatches: ['#312E81', '#F43F5E', '#FDE047'],
    dotPalette: {
      dotColor: '#312E81',
      dotEyeColor: '#FEF08A',
      dotGlow: 'rgba(244, 63, 94, 0.58)',
      auraRgb: '244, 63, 94',
      trailInkColor: '#9F1239',
      trailRimColor: '#FDE047',
      emissiveHex: 0xf43f5e,
      bodyHex: 0x312e81,
      eyeHex: 0xfef08a,
      isDarkCore: true,
      darkCoreHighlight: '#5B54D6',
      darkCoreEdge: '#1E1B4B',
      sovereignAura: {
        coreRgb: [0.992, 0.878, 0.278],
        midRgb: [0.957, 0.247, 0.369],
        rimRgb: [0.659, 0.333, 0.969],
        particleColors: ['#FDE047', '#FB7185', '#C084FC', '#FFF1F2'],
      },
    },
  },
  {
    id: 'dot_sovereign_solaris',
    name: 'Solaris Sovereign',
    category: 'dot',
    priceLumens: SOVEREIGN_SKIN_PRICE_LUMENS,
    tierLabel: 'Sovereign Shader',
    hasSovereignAura: true,
    requiresAct3Complete: true,
    description:
      'Blazing sun-gold shell wrapped in a solar-flare aura shader and buoyant amber-rose light motes.',
    previewSwatches: ['#FDE047', '#FB923C', '#FEF9C3'],
    dotPalette: {
      dotColor: '#FDE047',
      dotEyeColor: '#451A03',
      dotGlow: 'rgba(251, 146, 60, 0.58)',
      auraRgb: '251, 146, 60',
      trailInkColor: '#C2410C',
      trailRimColor: '#FEF08A',
      emissiveHex: 0xfb923c,
      bodyHex: 0xfde047,
      eyeHex: 0x451a03,
      sovereignAura: {
        coreRgb: [0.996, 0.976, 0.765],
        midRgb: [0.992, 0.76, 0.22],
        rimRgb: [0.984, 0.573, 0.235],
        particleColors: ['#FEF9C3', '#FDE047', '#FB923C', '#FDA4AF'],
      },
    },
  },
  {
    id: 'dot_sovereign_prism',
    name: 'Prismatic Sovereign',
    category: 'dot',
    priceLumens: SOVEREIGN_SKIN_PRICE_LUMENS,
    tierLabel: 'Sovereign Shader',
    hasSovereignAura: true,
    requiresAct3Complete: true,
    description:
      'Opalescent pearl-rose mantle refracting teal and magenta aura ribbons across floating prism motes.',
    previewSwatches: ['#FCE7F3', '#2DD4BF', '#F472B6'],
    dotPalette: {
      dotColor: '#FCE7F3',
      dotEyeColor: '#3B0764',
      dotGlow: 'rgba(45, 212, 191, 0.56)',
      auraRgb: '45, 212, 191',
      trailInkColor: '#BE185D',
      trailRimColor: '#5EEAD4',
      emissiveHex: 0x2dd4bf,
      bodyHex: 0xfce7f3,
      eyeHex: 0x3b0764,
      sovereignAura: {
        coreRgb: [0.988, 0.906, 0.953],
        midRgb: [0.176, 0.831, 0.749],
        rimRgb: [0.957, 0.447, 0.714],
        particleColors: ['#5EEAD4', '#F472B6', '#FDE047', '#FDF2F8'],
      },
    },
  },

  // === 5 PREMIUM SOVEREIGN DOT SKINS (4,000 – 8,000 LUMENS) ===
  {
    id: 'dot_sovereign_nebula',
    name: 'Chrono-Nebula Sovereign',
    category: 'dot',
    priceLumens: 4000,
    tierLabel: 'Sovereign Apex',
    hasSovereignAura: true,
    requiresAct3Complete: true,
    description:
      'Orchid-starlight mantle swirling with astral magenta and azure aura currents forged for high-axis travelers.',
    previewSwatches: ['#F3E8FF', '#E879F9', '#38BDF8'],
    dotPalette: {
      dotColor: '#F3E8FF',
      dotEyeColor: '#1E1B4B',
      dotGlow: 'rgba(192, 132, 252, 0.62)',
      auraRgb: '192, 132, 252',
      trailInkColor: '#6D28D9',
      trailRimColor: '#38BDF8',
      emissiveHex: 0xc084fc,
      bodyHex: 0xf3e8ff,
      eyeHex: 0x1e1b4b,
      sovereignAura: {
        coreRgb: [0.953, 0.91, 1.0],
        midRgb: [0.91, 0.475, 0.976],
        rimRgb: [0.22, 0.741, 0.973],
        particleColors: ['#E879F9', '#38BDF8', '#C084FC', '#FAF5FF'],
      },
    },
  },
  {
    id: 'dot_sovereign_abyssal',
    name: 'Abyssal Singularity Sovereign',
    category: 'dot',
    priceLumens: 5000,
    tierLabel: 'Sovereign Apex',
    hasSovereignAura: true,
    requiresAct3Complete: true,
    description:
      'Event-horizon obsidian core lit by bioluminescent cyan eyes and an orbital sapphire-teal accretion halo.',
    previewSwatches: ['#0F172A', '#22D3EE', '#818CF8'],
    dotPalette: {
      dotColor: '#0F172A',
      dotEyeColor: '#67E8F9',
      dotGlow: 'rgba(34, 211, 238, 0.6)',
      auraRgb: '34, 211, 238',
      trailInkColor: '#0E7490',
      trailRimColor: '#22D3EE',
      emissiveHex: 0x22d3ee,
      bodyHex: 0x0f172a,
      eyeHex: 0x67e8f9,
      isDarkCore: true,
      darkCoreHighlight: '#1D4ED8',
      darkCoreEdge: '#020617',
      sovereignAura: {
        coreRgb: [0.404, 0.91, 0.976],
        midRgb: [0.133, 0.827, 0.933],
        rimRgb: [0.506, 0.549, 0.973],
        particleColors: ['#22D3EE', '#818CF8', '#2DD4BF', '#ECFEFF'],
      },
    },
  },
  {
    id: 'dot_sovereign_seraphim',
    name: 'Seraphic Aegis Sovereign',
    category: 'dot',
    priceLumens: 6000,
    tierLabel: 'Sovereign Mythic',
    hasSovereignAura: true,
    requiresAct3Complete: true,
    description:
      'Gilded alabaster-gold vessel haloed in molten amber-rose radiance and crystalline sanctuary sparks.',
    previewSwatches: ['#FFFBEB', '#FBBF24', '#FB7185'],
    dotPalette: {
      dotColor: '#FEF3C7',
      dotEyeColor: '#271202',
      dotGlow: 'rgba(251, 191, 36, 0.64)',
      auraRgb: '251, 191, 36',
      trailInkColor: '#B45309',
      trailRimColor: '#FDE047',
      emissiveHex: 0xfbbf24,
      bodyHex: 0xfef3c7,
      eyeHex: 0x271202,
      sovereignAura: {
        coreRgb: [1.0, 0.984, 0.922],
        midRgb: [0.984, 0.749, 0.141],
        rimRgb: [0.984, 0.443, 0.522],
        particleColors: ['#FEF08A', '#FBBF24', '#FB7185', '#FFFFFF'],
      },
    },
  },
  {
    id: 'dot_sovereign_voidstar',
    name: 'Hyper-Void Sovereign',
    category: 'dot',
    priceLumens: 7000,
    tierLabel: 'Sovereign Mythic',
    hasSovereignAura: true,
    requiresAct3Complete: true,
    description:
      'Deep fourth-axis voidheart pulsing with neon-orchid eyes, ultraviolet corona rings, and gilded rift embers.',
    previewSwatches: ['#1A0B2E', '#F472B6', '#FDE047'],
    dotPalette: {
      dotColor: '#1A0B2E',
      dotEyeColor: '#F5D0FE',
      dotGlow: 'rgba(244, 114, 182, 0.62)',
      auraRgb: '244, 114, 182',
      trailInkColor: '#86198F',
      trailRimColor: '#F472B6',
      emissiveHex: 0xf472b6,
      bodyHex: 0x1a0b2e,
      eyeHex: 0xf5d0fe,
      isDarkCore: true,
      darkCoreHighlight: '#7E22CE',
      darkCoreEdge: '#090314',
      sovereignAura: {
        coreRgb: [0.961, 0.816, 0.996],
        midRgb: [0.957, 0.447, 0.714],
        rimRgb: [0.659, 0.333, 0.969],
        particleColors: ['#F472B6', '#A855F7', '#FDE047', '#FDF4FF'],
      },
    },
  },
  {
    id: 'dot_sovereign_continuum',
    name: 'Continuum Eternal Sovereign',
    category: 'dot',
    priceLumens: 8000,
    tierLabel: 'Sovereign Eternal',
    hasSovereignAura: true,
    requiresAct3Complete: true,
    description:
      'Pinnacle diamond-spectrum mantle uniting emerald, gold, cyan, and magenta harmonies across all four axes.',
    previewSwatches: ['#F8FAFC', '#34D399', '#FDE047'],
    dotPalette: {
      dotColor: '#F8FAFC',
      dotEyeColor: '#090D16',
      dotGlow: 'rgba(52, 211, 153, 0.64)',
      auraRgb: '52, 211, 153',
      trailInkColor: '#047857',
      trailRimColor: '#34D399',
      emissiveHex: 0x34d399,
      bodyHex: 0xf8fafc,
      eyeHex: 0x090d16,
      sovereignAura: {
        coreRgb: [0.973, 0.98, 0.988],
        midRgb: [0.204, 0.827, 0.6],
        rimRgb: [0.992, 0.878, 0.278],
        particleColors: ['#34D399', '#FDE047', '#38BDF8', '#E879F9'],
      },
    },
  },
  {
    id: 'dot_sovereign_yuletide',
    name: 'Yuletide Sovereign',
    category: 'dot',
    priceLumens: SOVEREIGN_SKIN_PRICE_LUMENS,
    tierLabel: 'Sovereign Festive',
    hasSovereignAura: true,
    requiresAct3Complete: true,
    description:
      'Snow-white, champagne-gold, and ruby-crimson mantle rimmed in burnished gold with intersecting frost-cyan and gold Hyper-Rings.',
    previewSwatches: ['#FEF3C7', '#E11D48', '#67E8F9'],
    dotPalette: {
      dotColor: '#FDE68A',
      dotEyeColor: '#1E1B4B',
      dotGlow: 'rgba(251, 191, 36, 0.62)',
      auraRgb: '253, 224, 71',
      trailInkColor: '#D97706',
      trailRimColor: '#67E8F9',
      emissiveHex: 0xf43f5e,
      bodyHex: 0xfef3c7,
      eyeHex: 0x1e1b4b,
      holidayMotif: 'solstice_crown',
      sovereignAura: {
        coreRgb: [1.0, 0.98, 0.92],
        midRgb: [0.95, 0.24, 0.36],
        rimRgb: [0.404, 0.91, 0.976],
        particleColors: ['#FDE047', '#67E8F9', '#FB7185', '#34D399'],
      },
    },
  },

  // === 8 BACKGROUND SKINS ===
  {
    id: 'bg_midnight_blueprint',
    name: 'Midnight Blueprint',
    category: 'background',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Deep slate drafting sky etched with soft cobalt mist and amber rules.',
    previewSwatches: ['#0B1324', '#172542', '#60A5FA'],
    bgPalette: {
      bgTop: '#0B1324',
      bgBottom: '#172542',
      gridColor: 'rgba(147, 197, 253, 0.11)',
      inkPrimary: '#E2E8F0',
      inkSecondary: '#94A3B8',
      accent: '#F59E0B',
      platformFill: '#182438',
      platformStroke: '#60A5FA',
      fogColorRgb: '5, 9, 20',
      isLightBg: false,
      skyHex: 0x0b1324,
    },
  },
  {
    id: 'bg_twilight_nebula',
    name: 'Twilight Nebula',
    category: 'background',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Velvet plum-violet currents drifting beneath a muted rose horizon.',
    previewSwatches: ['#140B24', '#2C1647', '#E879F9'],
    bgPalette: {
      bgTop: '#140B24',
      bgBottom: '#2C1647',
      gridColor: 'rgba(232, 121, 249, 0.10)',
      inkPrimary: '#F5F3FF',
      inkSecondary: '#C4B5FD',
      accent: '#F472B6',
      platformFill: '#24133D',
      platformStroke: '#C084FC',
      fogColorRgb: '11, 5, 22',
      isLightBg: false,
      skyHex: 0x140b24,
    },
  },
  {
    id: 'bg_emerald_sanctum',
    name: 'Verdant Observatory',
    category: 'background',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Deep forest-jade sanctuary veiled in emerald mist and warm gilded brass.',
    previewSwatches: ['#041410', '#0D2C22', '#34D399'],
    bgPalette: {
      bgTop: '#041410',
      bgBottom: '#0D2C22',
      gridColor: 'rgba(52, 211, 153, 0.11)',
      inkPrimary: '#ECFDF5',
      inkSecondary: '#A7F3D0',
      accent: '#FBBF24',
      platformFill: '#0E2921',
      platformStroke: '#34D399',
      fogColorRgb: '3, 14, 11',
      isLightBg: false,
      skyHex: 0x041410,
    },
  },
  {
    id: 'bg_solar_caldera',
    name: 'Ember Caldera',
    category: 'background',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Volcanic garnet sky illuminated by molten copper ridges and rose sparks.',
    previewSwatches: ['#1A080C', '#38121B', '#FB7185'],
    bgPalette: {
      bgTop: '#1A080C',
      bgBottom: '#38121B',
      gridColor: 'rgba(251, 113, 133, 0.11)',
      inkPrimary: '#FFF1F2',
      inkSecondary: '#FECDD3',
      accent: '#F59E0B',
      platformFill: '#2E1018',
      platformStroke: '#FB7185',
      fogColorRgb: '18, 5, 9',
      isLightBg: false,
      skyHex: 0x1a080c,
    },
  },
  {
    id: 'bg_abyssal_trench',
    name: 'Abyssal Biolume',
    category: 'background',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Submerged oceanic indigo traced with luminescent cyan-aqua survey lines.',
    previewSwatches: ['#030B17', '#0A2239', '#22D3EE'],
    bgPalette: {
      bgTop: '#030B17',
      bgBottom: '#0A2239',
      gridColor: 'rgba(34, 211, 238, 0.11)',
      inkPrimary: '#ECFEFF',
      inkSecondary: '#A5F3FC',
      accent: '#22D3EE',
      platformFill: '#0C2338',
      platformStroke: '#38BDF8',
      fogColorRgb: '2, 8, 18',
      isLightBg: false,
      skyHex: 0x030b17,
    },
  },
  {
    id: 'bg_gilded_obsidian',
    name: 'Gilded Obsidian',
    category: 'background',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Charcoal sumi-ink void framed by burnished gold rules and amber dust.',
    previewSwatches: ['#07070B', '#181620', '#FDE047'],
    bgPalette: {
      bgTop: '#07070B',
      bgBottom: '#181620',
      gridColor: 'rgba(253, 224, 71, 0.09)',
      inkPrimary: '#FEFCE8',
      inkSecondary: '#E5DEC9',
      accent: '#FBBF24',
      platformFill: '#1B1924',
      platformStroke: '#FDE047',
      fogColorRgb: '6, 6, 10',
      isLightBg: false,
      skyHex: 0x07070b,
    },
  },
  {
    id: 'bg_crimson_sakura',
    name: 'Sakura Meridian',
    category: 'background',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Dusk mulberry sky crossed by blossom-pink filaments and pale starlight.',
    previewSwatches: ['#170A1C', '#331538', '#F472B6'],
    bgPalette: {
      bgTop: '#170A1C',
      bgBottom: '#331538',
      gridColor: 'rgba(244, 114, 182, 0.11)',
      inkPrimary: '#FDF2F8',
      inkSecondary: '#FBCFE8',
      accent: '#FDE68A',
      platformFill: '#2C1333',
      platformStroke: '#F472B6',
      fogColorRgb: '16, 7, 20',
      isLightBg: false,
      skyHex: 0x170a1c,
    },
  },
  {
    id: 'bg_sunlit_parchment',
    name: 'Sunlit Vellum',
    category: 'background',
    priceLumens: SKIN_PRICE_LUMENS,
    description:
      'Warm ivory architectural paper ruled in cobalt ink and sunlit ochre.',
    previewSwatches: ['#FBF7EE', '#EFE6D2', '#2563EB'],
    bgPalette: {
      bgTop: '#FBF7EE',
      bgBottom: '#EFE6D2',
      gridColor: 'rgba(37, 99, 235, 0.12)',
      inkPrimary: '#0F172A',
      inkSecondary: '#475569',
      accent: '#D97706',
      platformFill: '#FFFFFF',
      platformStroke: '#2563EB',
      fogColorRgb: '244, 237, 222',
      isLightBg: true,
      skyHex: 0xf5efe0,
    },
  },
  {
    id: 'bg_winter_pine',
    name: 'Evergreen Hearth',
    category: 'background',
    priceLumens: SKIN_PRICE_LUMENS,
    tierLabel: 'Winter Festival',
    description:
      'Deep snowy-pine midnight sky etched with frost-mint drafting lines, cranberry accents, and warm hearthstone ledges.',
    previewSwatches: ['#071915', '#13332B', '#FB7185'],
    bgPalette: {
      bgTop: '#071915',
      bgBottom: '#13332B',
      gridColor: 'rgba(167, 243, 208, 0.11)',
      inkPrimary: '#F0FDF4',
      inkSecondary: '#BBF7D0',
      accent: '#FB7185',
      platformFill: '#0D261F',
      platformStroke: '#34D399',
      fogColorRgb: '5, 20, 16',
      isLightBg: false,
      skyHex: 0x071915,
    },
  },

  // === 4 EXQUISITE PREMIUM BACKGROUND SKINS (4,000 LUMENS) ===
  {
    id: 'bg_exquisite_aurora',
    name: 'Borealis Cathedral',
    category: 'background',
    priceLumens: PREMIUM_BG_SKIN_PRICE_LUMENS,
    tierLabel: 'Exquisite Vista · Landing FX',
    description:
      'Flowing emerald-violet aurora ribbons crown an arctic night sky. Landing ignites shimmering borealis shockwaves and rising frost sparks.',
    previewSwatches: ['#020917', '#34D399', '#818CF8'],
    bgPalette: {
      bgTop: '#020917',
      bgBottom: '#082438',
      gridColor: 'rgba(103, 232, 249, 0.11)',
      inkPrimary: '#ECFEFF',
      inkSecondary: '#99F6E4',
      accent: '#34D399',
      platformFill: '#081C2E',
      platformStroke: '#67E8F9',
      fogColorRgb: '2, 9, 23',
      isLightBg: false,
      skyHex: 0x030e1e,
      premiumFx: {
        style: 'aurora',
        ambientColors: ['#34D399', '#22D3EE', '#818CF8'],
        landingColors: ['#67E8F9', '#34D399', '#A78BFA'],
        landingRingColor: '#67E8F9',
        landingGlowRgba: 'rgba(52, 211, 153, 0.45)',
        landingRingHex: 0x67e8f9,
        landingSparkHex: 0x34d399,
        effectBadgeLabel: 'Aurora Ripples',
      },
    },
  },
  {
    id: 'bg_exquisite_astral_orrery',
    name: 'Astral Horologium',
    category: 'background',
    priceLumens: PREMIUM_BG_SKIN_PRICE_LUMENS,
    tierLabel: 'Exquisite Vista · Landing FX',
    description:
      'Celestial astrolabe rings and starlight constellations rotate overhead. Every landing fractures golden compass glyphs and star shards across ledges.',
    previewSwatches: ['#05081B', '#FDE047', '#60A5FA'],
    bgPalette: {
      bgTop: '#05081B',
      bgBottom: '#111B42',
      gridColor: 'rgba(253, 224, 71, 0.10)',
      inkPrimary: '#FEFCE8',
      inkSecondary: '#BFDBFE',
      accent: '#FDE047',
      platformFill: '#0C1433',
      platformStroke: '#FBBF24',
      fogColorRgb: '5, 8, 27',
      isLightBg: false,
      skyHex: 0x05081b,
      premiumFx: {
        style: 'celestial_orrery',
        ambientColors: ['#FDE047', '#60A5FA', '#FEF3C7'],
        landingColors: ['#FEF08A', '#FBBF24', '#93C5FD'],
        landingRingColor: '#FDE047',
        landingGlowRgba: 'rgba(253, 224, 71, 0.48)',
        landingRingHex: 0xfde047,
        landingSparkHex: 0x93c5fd,
        effectBadgeLabel: 'Starlight Glyphs',
      },
    },
  },
  {
    id: 'bg_exquisite_sakura_eclipse',
    name: 'Moonlit Blossom Abyss',
    category: 'background',
    priceLumens: PREMIUM_BG_SKIN_PRICE_LUMENS,
    tierLabel: 'Exquisite Vista · Landing FX',
    description:
      'A silver-rose lunar eclipse illuminates drifting blossom petals in midnight plum. Landing scatters radiant sakura petals and rose ripples.',
    previewSwatches: ['#0F0618', '#F472B6', '#FDE68A'],
    bgPalette: {
      bgTop: '#0F0618',
      bgBottom: '#281036',
      gridColor: 'rgba(244, 114, 182, 0.10)',
      inkPrimary: '#FDF2F8',
      inkSecondary: '#FBCFE8',
      accent: '#F472B6',
      platformFill: '#210C2E',
      platformStroke: '#F472B6',
      fogColorRgb: '15, 6, 24',
      isLightBg: false,
      skyHex: 0x12071d,
      premiumFx: {
        style: 'lotus_nebula',
        ambientColors: ['#F472B6', '#FBCFE8', '#FDE68A'],
        landingColors: ['#F9A8D4', '#F472B6', '#FEF08A'],
        landingRingColor: '#F472B6',
        landingGlowRgba: 'rgba(244, 114, 182, 0.48)',
        landingRingHex: 0xf472b6,
        landingSparkHex: 0xfde68a,
        effectBadgeLabel: 'Blossom Bloom',
      },
    },
  },
  {
    id: 'bg_exquisite_prismatic_nexus',
    name: 'Prismatic Horizon',
    category: 'background',
    priceLumens: PREMIUM_BG_SKIN_PRICE_LUMENS,
    tierLabel: 'Exquisite Vista · Landing FX',
    description:
      'Volumetric diamond light beams and floating prism shards split an obsidian expanse. Landing sends chromatic prism waves racing along platforms.',
    previewSwatches: ['#060714', '#22D3EE', '#E879F9'],
    bgPalette: {
      bgTop: '#060714',
      bgBottom: '#151236',
      gridColor: 'rgba(232, 121, 249, 0.11)',
      inkPrimary: '#F8FAFC',
      inkSecondary: '#C4B5FD',
      accent: '#22D3EE',
      platformFill: '#110E2B',
      platformStroke: '#E879F9',
      fogColorRgb: '6, 7, 20',
      isLightBg: false,
      skyHex: 0x060714,
      premiumFx: {
        style: 'prismatic_storm',
        ambientColors: ['#22D3EE', '#E879F9', '#FDE047'],
        landingColors: ['#22D3EE', '#E879F9', '#FDE047'],
        landingRingColor: '#E879F9',
        landingGlowRgba: 'rgba(34, 211, 238, 0.48)',
        landingRingHex: 0xe879f9,
        landingSparkHex: 0x22d3ee,
        effectBadgeLabel: 'Prism Wave',
      },
    },
  },
  {
    id: 'bg_exquisite_winter_festival',
    name: 'Winter Solstice Eve',
    category: 'background',
    priceLumens: PREMIUM_BG_SKIN_PRICE_LUMENS,
    tierLabel: 'Exquisite Vista · Landing FX',
    description:
      'Drifting snowflakes and warm twinkling holiday garlands glow across a frosted sapphire night. Landing bursts icy star-crystals and festive amber-rose ripples.',
    previewSwatches: ['#070F24', '#67E8F9', '#F43F5E'],
    bgPalette: {
      bgTop: '#070F24',
      bgBottom: '#13264A',
      gridColor: 'rgba(186, 230, 253, 0.11)',
      inkPrimary: '#F8FAFC',
      inkSecondary: '#BAE6FD',
      accent: '#FDE047',
      platformFill: '#0E1D3B',
      platformStroke: '#67E8F9',
      fogColorRgb: '7, 15, 36',
      isLightBg: false,
      skyHex: 0x070f24,
      premiumFx: {
        style: 'winter_festival',
        ambientColors: ['#E0F2FE', '#FDE047', '#FB7185'],
        landingColors: ['#E0F2FE', '#FDE047', '#FB7185'],
        landingRingColor: '#67E8F9',
        landingGlowRgba: 'rgba(103, 232, 249, 0.48)',
        landingRingHex: 0x67e8f9,
        landingSparkHex: 0xfde047,
        effectBadgeLabel: 'Snowflake Burst',
      },
    },
  },
];

export function getShopSkinById(id?: string | null): ShopSkinDef | undefined {
  if (!id) return undefined;
  return SHOP_SKINS.find((s) => s.id === id);
}

export function isAscendedSovereignSkin(id?: string | null): boolean {
  if (!id) return false;
  if (id === ASCENDED_SOVEREIGN_SKIN_ID) return true;
  const skin = getShopSkinById(id);
  return Boolean(
    skin?.hasSovereignAura ||
      skin?.name.toLowerCase().includes('ascended sovereign'),
  );
}

export function isDarkCoreSovereignSkin(id?: string | null): boolean {
  if (!id) return false;
  if (id === 'dot_sovereign_eclipse') return true;
  const skin = getShopSkinById(id);
  return Boolean(skin?.dotPalette?.isDarkCore);
}

export function isSkinUnlockedForSale(
  skin: ShopSkinDef,
  act3Completed: boolean,
): boolean {
  if (!skin.requiresAct3Complete) return true;
  return act3Completed;
}

export function getSovereignAuraPalette(
  id?: string | null,
): SovereignAuraPalette {
  const skin = getShopSkinById(id);
  if (skin?.dotPalette?.sovereignAura) {
    return skin.dotPalette.sovereignAura;
  }
  return {
    coreRgb: [0.996, 0.94, 0.54],
    midRgb: [0.404, 0.91, 0.976],
    rimRgb: [0.91, 0.475, 0.976],
    particleColors: ['#FDE047', '#67E8F9', '#E879F9', '#FFFBEB'],
  };
}

export function pickRandomOwnedSkins(
  ownedSkins: string[],
  currentDotSkin?: string | null,
  currentBgSkin?: string | null,
  rng: () => number = Math.random,
): { dotSkinId: string | null; bgSkinId: string | null } {
  const ownedSet = new Set(ownedSkins);
  const ownedDots = SHOP_SKINS.filter(
    (s) => s.category === 'dot' && ownedSet.has(s.id),
  );
  const ownedBgs = SHOP_SKINS.filter(
    (s) => s.category === 'background' && ownedSet.has(s.id),
  );

  const pickCategory = (
    candidates: ShopSkinDef[],
    currentId?: string | null,
  ): string | null => {
    if (candidates.length === 0) return null;
    if (candidates.length === 1) return candidates[0].id;
    const pool = currentId
      ? candidates.filter((s) => s.id !== currentId)
      : candidates;
    const source = pool.length > 0 ? pool : candidates;
    const idx = Math.min(source.length - 1, Math.floor(rng() * source.length));
    return source[idx].id;
  };

  return {
    dotSkinId: pickCategory(ownedDots, currentDotSkin),
    bgSkinId: pickCategory(ownedBgs, currentBgSkin),
  };
}

export function resolveThemeWithSkins(
  baseTheme: ChapterTheme,
  equippedDotSkinId?: string | null,
  equippedBgSkinId?: string | null,
): ChapterTheme {
  const dotSkin = getShopSkinById(equippedDotSkinId);
  const bgSkin = getShopSkinById(equippedBgSkinId);

  let theme: ChapterTheme = { ...baseTheme };

  if (bgSkin?.bgPalette) {
    const bg = bgSkin.bgPalette;
    theme = {
      ...theme,
      bgTop: bg.bgTop,
      bgBottom: bg.bgBottom,
      gridColor: bg.gridColor,
      inkPrimary: bg.inkPrimary,
      inkSecondary: bg.inkSecondary,
      accent: bg.accent,
      platformStroke: bg.platformStroke,
      isLightBg: bg.isLightBg,
      // Keep platforms & Dot crisp against both light paper and dark ink custom skies
      platformFill:
        bg.platformFill ??
        (bg.isLightBg
          ? '#FFFFFF'
          : baseTheme.isLightBg
            ? '#182438'
            : baseTheme.platformFill),
      dotColor: bg.isLightBg
        ? baseTheme.isLightBg
          ? baseTheme.dotColor
          : '#0F172A'
        : baseTheme.isLightBg
          ? '#FFFBEB'
          : baseTheme.dotColor,
      dotEyeColor: bg.isLightBg
        ? baseTheme.isLightBg
          ? baseTheme.dotEyeColor
          : '#F8FAFC'
        : baseTheme.isLightBg
          ? '#0F172A'
          : baseTheme.dotEyeColor,
      dotGlow: bg.isLightBg
        ? 'rgba(217, 119, 6, 0.28)'
        : baseTheme.isLightBg
          ? 'rgba(251, 191, 36, 0.36)'
          : baseTheme.dotGlow,
    };
  }

  if (dotSkin?.dotPalette) {
    const dp = dotSkin.dotPalette;
    theme = {
      ...theme,
      dotColor: dp.dotColor,
      dotEyeColor: dp.dotEyeColor,
      dotGlow: dp.dotGlow,
    };
  }

  return theme;
}
