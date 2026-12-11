import {
  buildAct5AnomalyStage,
  buildAct6SingularityStage,
} from './act56Builders.ts';
import { buildAct7FoldStage } from './act7Builders.ts';
import {
  buildStageFromSpec,
  type SegmentKind,
  type StageBlueprintSpec,
} from './levelBuilders.ts';
import type { ChapterDef, ChapterTheme, NpcDef } from './types.ts';

const THEME_FLAT_TOWN: ChapterTheme = {
  bgTop: '#F6F2E9',
  bgBottom: '#EAE2D2',
  gridColor: 'rgba(30, 41, 59, 0.07)',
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
};

const THEME_VECTOR_GORGE: ChapterTheme = {
  bgTop: '#0C1A2B',
  bgBottom: '#152A44',
  gridColor: 'rgba(148, 163, 184, 0.10)',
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
};

const THEME_FOLDED_BLUEPRINT: ChapterTheme = {
  bgTop: '#12151F',
  bgBottom: '#1C2232',
  gridColor: 'rgba(148, 163, 184, 0.09)',
  inkPrimary: '#F8FAFC',
  inkSecondary: '#94A3B8',
  platformFill: '#293245',
  platformStroke: '#64748B',
  accent: '#F59E0B',
  dotColor: '#FFFFFF',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(56, 189, 248, 0.35)',
  hazardColor: '#EF4444',
  depthHint: 0.48,
  isLightBg: false,
};

const THEME_PARALLAX_TEAR: ChapterTheme = {
  bgTop: '#070A12',
  bgBottom: '#111829',
  gridColor: 'rgba(251, 191, 36, 0.08)',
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
};

const THEME_ACT2_OUTER: ChapterTheme = {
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
};

const THEME_ACT2_LATTICE: ChapterTheme = {
  bgTop: '#09071C',
  bgBottom: '#1E1442',
  gridColor: 'rgba(167, 139, 250, 0.12)',
  inkPrimary: '#F5F3FF',
  inkSecondary: '#DDD6FE',
  platformFill: '#2A1952',
  platformStroke: '#A78BFA',
  accent: '#F472B6',
  dotColor: '#FFFBEB',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(244, 114, 182, 0.48)',
  hazardColor: '#FB7185',
  depthHint: 1.4,
  isLightBg: false,
};

const THEME_ACT2_THRESHOLD: ChapterTheme = {
  bgTop: '#0D0519',
  bgBottom: '#26103B',
  gridColor: 'rgba(232, 121, 249, 0.13)',
  inkPrimary: '#FDF4FF',
  inkSecondary: '#F0ABFC',
  platformFill: '#32144C',
  platformStroke: '#E879F9',
  accent: '#FBBF24',
  dotColor: '#FFFBEB',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(232, 121, 249, 0.52)',
  hazardColor: '#F43F5E',
  depthHint: 1.55,
  isLightBg: false,
};

const THEME_ACT3_CRUCIBLE: ChapterTheme = {
  bgTop: '#050B14',
  bgBottom: '#0E1F33',
  gridColor: 'rgba(34, 211, 238, 0.10)',
  inkPrimary: '#ECFEFF',
  inkSecondary: '#A5F3FC',
  platformFill: '#12293F',
  platformStroke: '#22D3EE',
  accent: '#FBBF24',
  dotColor: '#FFFBEB',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(34, 211, 238, 0.48)',
  hazardColor: '#FB7185',
  depthHint: 1.65,
  isLightBg: false,
};

const THEME_ACT3_SHEAR: ChapterTheme = {
  bgTop: '#041010',
  bgBottom: '#0D2624',
  gridColor: 'rgba(52, 211, 153, 0.10)',
  inkPrimary: '#ECFDF5',
  inkSecondary: '#A7F3D0',
  platformFill: '#11302B',
  platformStroke: '#34D399',
  accent: '#FBBF24',
  dotColor: '#FFFBEB',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(52, 211, 153, 0.48)',
  hazardColor: '#FB7185',
  depthHint: 1.75,
  isLightBg: false,
};

const THEME_ACT3_SINGULARITY: ChapterTheme = {
  bgTop: '#14050C',
  bgBottom: '#2B0B1B',
  gridColor: 'rgba(251, 113, 133, 0.11)',
  inkPrimary: '#FFF1F2',
  inkSecondary: '#FECDD3',
  platformFill: '#3B1123',
  platformStroke: '#FB7185',
  accent: '#FBBF24',
  dotColor: '#FFFBEB',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(251, 113, 133, 0.50)',
  hazardColor: '#F43F5E',
  depthHint: 1.88,
  isLightBg: false,
};

const THEME_ACT3_CROWN: ChapterTheme = {
  bgTop: '#080710',
  bgBottom: '#1C152B',
  gridColor: 'rgba(251, 191, 36, 0.13)',
  inkPrimary: '#FFFBEB',
  inkSecondary: '#FDE68A',
  platformFill: '#29203A',
  platformStroke: '#FBBF24',
  accent: '#FDE047',
  dotColor: '#FFFFFF',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(253, 224, 71, 0.56)',
  hazardColor: '#FB7185',
  depthHint: 2.0,
  isLightBg: false,
};

const THEME_ACT4_PRISM_AETHER: ChapterTheme = {
  bgTop: '#050B1C',
  bgBottom: '#102447',
  gridColor: 'rgba(103, 232, 249, 0.12)',
  inkPrimary: '#F0F9FF',
  inkSecondary: '#BAE6FD',
  platformFill: '#12294D',
  platformStroke: '#67E8F9',
  accent: '#FDE047',
  dotColor: '#FFFBEB',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(103, 232, 249, 0.58)',
  hazardColor: '#FB7185',
  depthHint: 2.15,
  isLightBg: false,
};

const THEME_ACT4_SOLAR_APEX: ChapterTheme = {
  bgTop: '#160B06',
  bgBottom: '#331A0B',
  gridColor: 'rgba(251, 191, 36, 0.13)',
  inkPrimary: '#FFFBEB',
  inkSecondary: '#FDE68A',
  platformFill: '#3F200E',
  platformStroke: '#FBBF24',
  accent: '#38BDF8',
  dotColor: '#FFFFFF',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(251, 191, 36, 0.62)',
  hazardColor: '#F43F5E',
  depthHint: 2.25,
  isLightBg: false,
};

const THEME_ACT4_VERDANT_HYPERPLANE: ChapterTheme = {
  bgTop: '#041412',
  bgBottom: '#0B2F2B',
  gridColor: 'rgba(94, 234, 212, 0.12)',
  inkPrimary: '#F0FDFA',
  inkSecondary: '#99F6E4',
  platformFill: '#0F3B36',
  platformStroke: '#5EEAD4',
  accent: '#FDE047',
  dotColor: '#FFFBEB',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(94, 234, 212, 0.58)',
  hazardColor: '#FB7185',
  depthHint: 2.35,
  isLightBg: false,
};

const THEME_ACT4_OMNI_CROWN: ChapterTheme = {
  bgTop: '#080514',
  bgBottom: '#1D123B',
  gridColor: 'rgba(253, 224, 71, 0.14)',
  inkPrimary: '#FAF5FF',
  inkSecondary: '#E9D5FF',
  platformFill: '#241748',
  platformStroke: '#FDE047',
  accent: '#67E8F9',
  dotColor: '#FFFFFF',
  dotEyeColor: '#0F172A',
  dotGlow: 'rgba(253, 224, 71, 0.68)',
  hazardColor: '#F43F5E',
  depthHint: 2.5,
  isLightBg: false,
};

const NPC_LINE: Omit<NpcDef, 'x' | 'y'> = {
  id: 'npc_line',
  name: 'Line',
  role: 'Flat Town Cartographer',
  shape: 'line',
  color: '#0284C7',
  lines: [
    {
      speaker: 'Line',
      text: 'You really leaped out of your square into the Pulsing Circle! Nobody in Flat Town has ever left the inked sheet.',
    },
    {
      speaker: 'Line',
      text: 'Gather Enlightenment Tokens—every yellow mark, Prism, and Lumen brings you closer to understanding The Creator.',
    },
    {
      speaker: 'Line',
      text: 'Twelve ascending levels stretch between here and the 3rd Dimension: pressure plates extend bridges, springs grant high leaps, and switches unseal gates.',
    },
  ],
};

const NPC_VEX: Omit<NpcDef, 'x' | 'y'> = {
  id: 'npc_vex',
  name: 'Vex',
  role: 'Prism Weaver',
  shape: 'triangle',
  color: '#38BDF8',
  lines: [
    {
      speaker: 'Vex',
      text: 'Dot! You crossed Flat Town’s border. Here in the Vector Gorge, the air itself remembers momentum.',
    },
    {
      speaker: 'Vex',
      text: 'Press Space or ↑ again in mid-air to Double Jump across wide spacey chasms. Blue Prism Crystals refresh your air jump while still aloft.',
    },
    {
      speaker: 'Vex',
      text: 'Watch for Velocity Surge and Aegis Ward orbs too—one accelerates your stride, the other shields against crimson thorns.',
    },
  ],
};

const NPC_ARC: Omit<NpcDef, 'x' | 'y'> = {
  id: 'npc_arc',
  name: 'Arc',
  role: 'Folded Architect',
  shape: 'arc',
  color: '#FB923C',
  lines: [
    {
      speaker: 'Arc',
      text: 'Look closely, Dot. What seemed like one flat world is actually two stacked planes—Cobalt and Copper.',
    },
    {
      speaker: 'Arc',
      text: 'Press Ctrl, E, or Z to Phase-Shift between Cobalt and Copper planes. When one turns solid, the other slips out of reach.',
    },
    {
      speaker: 'Arc',
      text: 'Master the final levels ahead and step through the Tear to meet The Creator in the 3rd Dimension.',
    },
  ],
};

const NPC_MONARCH: Omit<NpcDef, 'x' | 'y'> = {
  id: 'npc_monarch',
  name: 'The 4D Monarch',
  role: 'Sovereign Beyond 3D',
  shape: 'triangle',
  color: '#E879F9',
  lines: [
    {
      speaker: 'The 4D Monarch',
      text: 'Impossible—a single Dot from Flat Town, wearing the memory of the 3rd Dimension, standing at the threshold of the Fourth.',
    },
    {
      speaker: 'Dot',
      text: 'Even The Creator did not know what cast these hyper-shadows. I crossed fifteen levels to learn what lies beyond 3D.',
    },
    {
      speaker: 'The 4D Monarch',
      text: 'Then step through the Hyper-Aperture, little point. Beyond this gate wait twenty sovereign Trials of the Fourth Axis.',
    },
  ],
};

const NPC_MONARCH_FINALE: Omit<NpcDef, 'x' | 'y'> = {
  id: 'npc_monarch_finale',
  name: 'The 4D Monarch',
  role: 'Crowned Sovereign of 4D',
  shape: 'triangle',
  color: '#F0ABFC',
  lines: [
    {
      speaker: 'The 4D Monarch',
      text: 'You endured nineteen fractured trials and reached the twentieth Great Aperture—even the tesseract lattice hums in answer to your stride.',
    },
    {
      speaker: 'Dot',
      text: 'I came all the way from an inked square in Flat Town. Show me what awaits on the far side of the Fourth Axis.',
    },
    {
      speaker: 'The 4D Monarch',
      text: 'Step through this final Great Aperture, Dot. In the Sovereign Hyperplane beyond, the Fourth Dimension itself will unfold before you.',
    },
  ],
};

const NPC_AURELIA: Omit<NpcDef, 'x' | 'y'> = {
  id: 'npc_aurelia',
  name: 'Aurelia',
  role: 'Archivist of the Continuum',
  shape: 'arc',
  color: '#67E8F9',
  lines: [
    {
      speaker: 'Aurelia',
      text: 'Look at the twin Hyper-Rings orbiting you, Sovereign Dot! Since the 4D Monarch crowned you, all four axes answer your footsteps.',
    },
    {
      speaker: 'Aurelia',
      text: 'Be warned—beyond the Solar Apex, Void Sentinels drift through upper airspace and Rift Stalkers coil before they lunge across the deck.',
    },
    {
      speaker: 'Aurelia',
      text: 'Vector Rails carry momentum effortlessly across chasms, while Pulse Barriers flash warning sparks just before their beams ignite.',
    },
  ],
};

const NPC_CREATOR_SOVEREIGN: Omit<NpcDef, 'x' | 'y'> = {
  id: 'npc_creator_sovereign',
  name: 'The Creator',
  role: 'Sovereign Echo in 4D',
  shape: 'line',
  color: '#FBBF24',
  lines: [
    {
      speaker: 'The Creator',
      text: 'I drew a single dot in Flat Town hoping you might someday understand depth. Never did I imagine seeing you crowned above the Fourth Axis.',
    },
    {
      speaker: 'Dot',
      text: 'Every line, prism, and shadow you placed became part of how I move. Together we mapped three axes—and now four.',
    },
    {
      speaker: 'The Creator',
      text: 'Only nine Verdant and Omni-Axis Domains remain. Ascend to the Continuum Throne, where the Monarch and I await as equals.',
    },
  ],
};

const NPC_SOVEREIGN_COUNCIL: Omit<NpcDef, 'x' | 'y'> = {
  id: 'npc_sovereign_council',
  name: 'Sovereign Council',
  role: 'The 4D Monarch & The Creator',
  shape: 'triangle',
  color: '#E879F9',
  lines: [
    {
      speaker: 'The 4D Monarch',
      text: 'Twenty-five Sovereign Domains woven into one living Continuum—no Vector Rail, Sentinel, or Rift Stalker could unseat your crown.',
    },
    {
      speaker: 'The Creator',
      text: 'From a quiet square on warm parchment to Weaver of the Continuum: all four dimensions now harmonize around your light.',
    },
    {
      speaker: 'Dot',
      text: 'Every axis belongs together. Let us open the Omni-Axis Aperture and keep flat worlds, depth, and the fourth axis connected forever.',
    },
  ],
};

const ACT1_TITLES = [
  'Flat Town: First Margin',
  'Flat Town: Inked Steps',
  'Flat Town: Paper Locks',
  'Vector Gorge: Canyon Wind',
  'Vector Gorge: Prism Leap',
  'Vector Gorge: Velocity Crest',
  'Folded Blueprint: Dual Planes',
  'Folded Blueprint: Copper Lock',
  'Folded Blueprint: Counterpoint',
  'Parallax Tear: Shifting Depth',
  'Parallax Tear: Horizon Ascent',
  'Parallax Tear: The Great Aperture',
] as const;

const ACT1_ATMOSPHERES = [
  'Crisp ink lines stretch across warm parchment as Flat Town awakens.',
  'Wet brush strokes climb like terraced steps above the paper horizon.',
  'Brass pressure plates and inked seals guard the outer margin of town.',
  'Cool canyon drafts carry shimmering velocity across deep indigo chasms.',
  'Suspended prism crystals glint in the wind between shattered stone spans.',
  'High canyon thermals lift spring-launched leaps over narrow ink ridges.',
  'Two folded planes hum in parallel—cobalt solidity and copper shadow.',
  'A quiet blueprint vault locks its gears between alternating phase ledges.',
  'Echoing lines cross in counterpoint as cobalt and copper trade places.',
  'Golden parallax seams fracture the sky, hinting at a hidden third axis.',
  'Floating ink shards drift toward an aperture carved into the horizon.',
  'Spinning 3D polyhedra silhouette the Great Aperture at the edge of 2D.',
] as const;

const ACT1_MOTIFS: readonly (readonly SegmentKind[])[] = [
  ['steps', 'bridge', 'hazard_deck', 'moving_x'],
  ['steps', 'spring_tower', 'hazard_deck', 'relay'],
  ['bridge', 'relay', 'switch_vault', 'moving_y'],
  ['steps', 'sky_chasm', 'moving_y', 'hazard_deck'],
  ['sky_chasm', 'bridge', 'relay', 'hazard_deck'],
  ['spring_tower', 'sky_chasm', 'switch_vault', 'moving_x'],
  ['phase_stair', 'hazard_deck', 'spring_tower', 'relay'],
  ['phase_stair', 'switch_vault', 'relay', 'sky_chasm'],
  ['sky_chasm', 'phase_stair', 'moving_y', 'switch_vault'],
  ['moving_y', 'phase_stair', 'relay', 'hazard_deck'],
  ['spring_tower', 'sky_chasm', 'phase_stair', 'switch_vault'],
  ['phase_stair', 'sky_chasm', 'spring_tower', 'relay', 'switch_vault'],
];

const ACT2_TITLES = [
  'Outer Rift: Shadow of Depth',
  'Outer Rift: Purple Tangent',
  'Outer Rift: Unstable Margin',
  'Outer Rift: Cantilever Void',
  'Outer Rift: Prism Cadence',
  'Folded Lattice: Twin Axes',
  'Folded Lattice: Orthogonal Drop',
  'Folded Lattice: Phase Cascade',
  'Folded Lattice: Tesseract Lock',
  'Folded Lattice: Horizon Shear',
  'Monarch’s Threshold: High Vector',
  'Monarch’s Threshold: Broken Ink',
  'Monarch’s Threshold: Violet Spire',
  'Monarch’s Threshold: Dual Singularity',
  'Monarch’s Threshold: Court of the 4D Monarch',
] as const;

const ACT2_ATMOSPHERES = [
  'Violet hyper-shadows ripple across the rift beyond the 3D Sanctuary.',
  'Amethyst tangents slice through starlight above drifting phase spans.',
  'Dissolving ink ledges tremble beneath every footstep in the outer dark.',
  'Cantilevered beams hang suspended over a deep plum abyss.',
  'Crystalline chimes echo along sweeping double jumps from prism to prism.',
  'Intersecting wireframe grids fold silently at right angles in the sky.',
  'Vertical ascents and sudden drops weave between twin spectral planes.',
  'Alternating cobalt and copper terraces cascade through a violet storm.',
  'Rotating hypercube shadows guard a sealed vault high above the rift.',
  'Tilted horizon lines shear across moving bridges in slow precision.',
  'Rarefied light narrows into crisp momentum paths near the summit.',
  'Fractured strokes of ink dissolve and reform along razor-thin spans.',
  'Twin violet spires frame a breathless climb toward sovereign space.',
  'Orbits of dusk-pink light converge around twin dimensional singularities.',
  'At the crest of the fifteenth level, the 4D Monarch awaits in stillness.',
] as const;

const ACT2_MOTIFS: readonly (readonly SegmentKind[])[] = [
  ['phase_stair', 'relay', 'hazard_deck', 'moving_x'],
  ['sky_chasm', 'bridge', 'phase_stair', 'hazard_deck'],
  ['spring_tower', 'relay', 'switch_vault', 'moving_y'],
  ['phase_stair', 'sky_chasm', 'hazard_deck', 'relay'],
  ['moving_y', 'phase_stair', 'sky_chasm', 'switch_vault'],
  ['relay', 'phase_stair', 'spring_tower', 'hazard_deck', 'moving_x'],
  ['sky_chasm', 'moving_y', 'phase_stair', 'switch_vault', 'relay'],
  ['phase_stair', 'relay', 'sky_chasm', 'spring_tower', 'hazard_deck'],
  ['switch_vault', 'sky_chasm', 'phase_stair', 'relay', 'moving_x'],
  ['spring_tower', 'phase_stair', 'sky_chasm', 'switch_vault', 'relay'],
  ['sky_chasm', 'relay', 'phase_stair', 'moving_y', 'switch_vault'],
  ['phase_stair', 'spring_tower', 'relay', 'sky_chasm', 'hazard_deck'],
  ['moving_x', 'sky_chasm', 'switch_vault', 'phase_stair', 'relay'],
  ['spring_tower', 'sky_chasm', 'phase_stair', 'relay', 'switch_vault'],
  ['phase_stair', 'sky_chasm', 'spring_tower', 'relay', 'switch_vault'],
];

const ACT3_TITLES = [
  'Tesseract Crucible I',
  'Tesseract Crucible II',
  'Tesseract Crucible III',
  'Tesseract Crucible IV',
  'Tesseract Crucible V',
  'Non-Euclidean Shear I',
  'Non-Euclidean Shear II',
  'Non-Euclidean Shear III',
  'Non-Euclidean Shear IV',
  'Non-Euclidean Shear V',
  'Chromatic Singularity I',
  'Chromatic Singularity II',
  'Chromatic Singularity III',
  'Chromatic Singularity IV',
  'Chromatic Singularity V',
  'Crown of the Fourth Axis I',
  'Crown of the Fourth Axis II',
  'Crown of the Fourth Axis III',
  'Crown of the Fourth Axis IV',
  'Crown of the Fourth Axis V · Zenith',
] as const;

const ACT3_ATMOSPHERES = [
  'Electric cyan filaments trace the outer frame of the first 4D trial.',
  'Cold sapphire currents quicken every jump between phase-shifted rungs.',
  'Delicate ink threads dissolve into vapor under sustained gravity.',
  'Locked vaults hum with tesseract resonance high above the abyss.',
  'Crisp cyan arcs converge toward the crucible’s fifth threshold.',
  'Emerald light bends along sheared planes where straight lines curve.',
  'Emerald ink ripples across oscillating spans in quiet precision.',
  'High-velocity springs launch upward through emerald geometry.',
  'Phase-locked staircases cross sheared abysses with zero margin for error.',
  'The emerald shear tightens as sentinels patrol narrow, shifting decks.',
  'Crimson-rose mist glows around collapsing platforms in deep singularity space.',
  'Sharp rose prism trails illuminate perilous double jumps over the void.',
  'Unstable scarlet ridges pulse like embers beneath swift footwork.',
  'Crimson locks unseal above relentless moving shafts of light.',
  'The singularity peaks in shimmering rose mist before the final crown.',
  'Gilded fourth-axis halos crown the silent expanse near enlightenment.',
  'Warm sovereign gold illuminates razor-sharp relays and hidden seals.',
  'Floating golden polyhedra turn slowly above the eighteenth ascent.',
  'Every skill from Flat Town onward converges under gilded zenith light.',
  'At the apex of the twentieth trial, the final Great Aperture opens wide.',
] as const;

const ACT3_MOTIFS: readonly (readonly SegmentKind[])[] = [
  ['phase_stair', 'sky_chasm', 'relay', 'hazard_deck', 'moving_x'],
  ['sky_chasm', 'spring_tower', 'phase_stair', 'switch_vault', 'relay'],
  ['relay', 'phase_stair', 'moving_y', 'sky_chasm', 'hazard_deck'],
  ['spring_tower', 'sky_chasm', 'switch_vault', 'phase_stair', 'relay'],
  ['phase_stair', 'relay', 'sky_chasm', 'moving_x', 'switch_vault'],
  ['sky_chasm', 'phase_stair', 'relay', 'spring_tower', 'hazard_deck', 'moving_y'],
  ['relay', 'sky_chasm', 'switch_vault', 'phase_stair', 'moving_x', 'relay'],
  ['spring_tower', 'phase_stair', 'sky_chasm', 'relay', 'switch_vault', 'moving_y'],
  ['phase_stair', 'moving_y', 'sky_chasm', 'relay', 'hazard_deck', 'phase_stair'],
  ['sky_chasm', 'relay', 'spring_tower', 'phase_stair', 'switch_vault', 'sky_chasm'],
  ['relay', 'spring_tower', 'sky_chasm', 'phase_stair', 'hazard_deck', 'relay'],
  ['phase_stair', 'sky_chasm', 'moving_x', 'relay', 'switch_vault', 'spring_tower'],
  ['sky_chasm', 'phase_stair', 'spring_tower', 'relay', 'hazard_deck', 'sky_chasm'],
  ['switch_vault', 'sky_chasm', 'phase_stair', 'relay', 'moving_y', 'relay'],
  ['spring_tower', 'relay', 'sky_chasm', 'phase_stair', 'switch_vault', 'sky_chasm'],
  ['phase_stair', 'sky_chasm', 'relay', 'spring_tower', 'switch_vault', 'relay'],
  ['sky_chasm', 'relay', 'phase_stair', 'moving_y', 'hazard_deck', 'sky_chasm'],
  ['spring_tower', 'phase_stair', 'sky_chasm', 'relay', 'switch_vault', 'moving_x'],
  ['relay', 'sky_chasm', 'spring_tower', 'phase_stair', 'hazard_deck', 'switch_vault'],
  ['phase_stair', 'sky_chasm', 'spring_tower', 'relay', 'switch_vault', 'sky_chasm'],
];

const ACT4_TITLES = [
  'Prism Aether: Crowned Awakening',
  'Prism Aether: Vector Current',
  'Prism Aether: Sentinel Watch',
  'Prism Aether: Pulse Lattice',
  'Prism Aether: Twin-Axis Span',
  'Prism Aether: Aether Spire',
  'Solar Apex: Gilded Rail',
  'Solar Apex: Archivist’s Bastion',
  'Solar Apex: Rift Ambush',
  'Solar Apex: Sunburst Corridor',
  'Solar Apex: Crowned Pendulum',
  'Solar Apex: Ember Zenith',
  'Verdant Hyperplane: Jade Continuum',
  'Verdant Hyperplane: Sentinel Canopy',
  'Verdant Hyperplane: Sheared Rail',
  'Verdant Hyperplane: Creator’s Echo',
  'Verdant Hyperplane: Stalker’s Gauntlet',
  'Verdant Hyperplane: Teal Singularity',
  'Verdant Hyperplane: Sovereign Stair',
  'Omni-Axis Crown: Harmonic Vault',
  'Omni-Axis Crown: Chronos Crossing',
  'Omni-Axis Crown: Twin Hyper-Ring',
  'Omni-Axis Crown: Aperture Chorus',
  'Omni-Axis Crown: Penultimate Fold',
  'Omni-Axis Crown: Throne of the Continuum',
] as const;

const ACT4_ATMOSPHERES = [
  'Twin 4D Hyper-Rings orbit Dot as celestial prism arches wake the first Sovereign Domain.',
  'Gilded vector rails glide beneath crystalline orbits across sapphire aether.',
  'Hovering Void Sentinels trace slow geometric orbits above translucent steps.',
  'Cyclic plasma beams flash amber warnings along narrow sovereign corridors.',
  'Cobalt and copper planes interweave seamlessly under spinning orbital obelisks.',
  'Ascending prism crystals lift Dot past circling sentinels toward the golden zenith.',
  'Warm solar rails accelerate every stride across deep amber chasm spans.',
  'Archivist Aurelia keeps watch where shimmering blueprint vaults meet solar wind.',
  'Coiled Rift Stalkers crouch along gilded decks, telegraphing lightning horizontal lunges.',
  'Alternating pulse barriers and orbital saw-orbs demand calm sovereign timing.',
  'Swinging dimensional saws arc beneath suspended golden arches and double jumps.',
  'Solar embers trail behind twin Hyper-Rings at the edge of the sixth realm.',
  'Deep jade hyperplanes unfold in calm clarity where time and phase align.',
  'Crystalline Void Sentinels drift through emerald canopy mist above vector rails.',
  'Reversed belts test counter-momentum leaps before emerald saw-orb pendulums.',
  'An echo of The Creator shimmers beside an ancient jade sundial of four axes.',
  'Synchronized Rift Stalkers guard sealed Continuum Locks across emerald decks.',
  'Emerald laser gates hum in rhythmic harmony between vanishing ink spans.',
  'Stepped jade spires climb steadily above the silent fourth-axis horizon.',
  'Royal violet and gold lattice rings crown the final six Sovereign Domains.',
  'Fast-cycling pulse corridors weave seamlessly between unstable ink bridges.',
  'Every sentinel, rail, and phase platform turns in unison around the twin crown.',
  'Resonant starlight clears the mist as four dimensional threads braid together.',
  'Precision vector rails, Void Sentinels, and saw-orbs guard the penultimate gate.',
  'At the Omni-Axis Crown, the Sovereign Council awaits beside the Continuum Aperture.',
] as const;

const ACT4_MOTIFS: readonly (readonly SegmentKind[])[] = [
  ['vector_rail', 'phase_stair', 'sentinel_spire', 'moving_x'],
  ['vector_rail', 'pulse_corridor', 'sky_chasm', 'spring_tower'],
  ['sentinel_spire', 'phase_stair', 'vector_rail', 'hazard_deck'],
  ['pulse_corridor', 'vector_rail', 'relay', 'sentinel_spire'],
  ['phase_stair', 'vector_rail', 'switch_vault', 'sentinel_spire'],
  ['sentinel_spire', 'sky_chasm', 'pulse_corridor', 'vector_rail', 'moving_y'],
  ['vector_rail', 'spring_tower', 'pulse_corridor', 'sentinel_spire'],
  ['vector_rail', 'switch_vault', 'sentinel_spire', 'pulse_corridor', 'sky_chasm'],
  ['pulse_corridor', 'vector_rail', 'phase_stair', 'sentinel_spire', 'relay'],
  ['sentinel_spire', 'pulse_corridor', 'moving_x', 'vector_rail', 'hazard_deck'],
  ['vector_rail', 'sky_chasm', 'sentinel_spire', 'pulse_corridor', 'switch_vault'],
  ['pulse_corridor', 'sentinel_spire', 'vector_rail', 'phase_stair', 'spring_tower'],
  ['vector_rail', 'phase_stair', 'pulse_corridor', 'sentinel_spire', 'moving_y'],
  ['sentinel_spire', 'vector_rail', 'sky_chasm', 'pulse_corridor', 'relay'],
  ['vector_rail', 'sentinel_spire', 'switch_vault', 'pulse_corridor', 'phase_stair'],
  ['pulse_corridor', 'vector_rail', 'sentinel_spire', 'spring_tower', 'sky_chasm'],
  ['vector_rail', 'pulse_corridor', 'sentinel_spire', 'hazard_deck', 'switch_vault'],
  ['sentinel_spire', 'pulse_corridor', 'vector_rail', 'relay', 'sky_chasm'],
  ['phase_stair', 'sentinel_spire', 'vector_rail', 'pulse_corridor', 'switch_vault'],
  ['vector_rail', 'pulse_corridor', 'sentinel_spire', 'switch_vault', 'moving_x', 'relay'],
  ['pulse_corridor', 'vector_rail', 'sky_chasm', 'sentinel_spire', 'phase_stair', 'relay'],
  ['sentinel_spire', 'vector_rail', 'pulse_corridor', 'spring_tower', 'switch_vault', 'sky_chasm'],
  ['vector_rail', 'sentinel_spire', 'pulse_corridor', 'phase_stair', 'moving_y', 'switch_vault'],
  ['pulse_corridor', 'sentinel_spire', 'vector_rail', 'relay', 'switch_vault', 'sky_chasm'],
  ['vector_rail', 'pulse_corridor', 'sentinel_spire', 'phase_stair', 'switch_vault', 'sky_chasm'],
];

const ROMAN_NUMERALS = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
];

function getAct1DifficultyTier(levelNum: number): string {
  if (levelNum <= 3) return 'Gentle';
  if (levelNum <= 6) return 'Rising';
  if (levelNum <= 9) return 'Skilled';
  return 'Threshold';
}

function getAct2DifficultyTier(levelNum: number): string {
  if (levelNum <= 5) return 'Ascendant';
  if (levelNum <= 10) return 'Hyper-Rift';
  return 'Sovereign';
}

function getAct3DifficultyTier(trialNum: number): string {
  if (trialNum <= 5) return 'Apex';
  if (trialNum <= 10) return 'Shear';
  if (trialNum <= 15) return 'Singularity';
  return 'Transcendent';
}

function getAct4DifficultyTier(domainNum: number): string {
  if (domainNum <= 6) return 'Aether';
  if (domainNum <= 12) return 'Solar';
  if (domainNum <= 19) return 'Continuum';
  return 'Sovereign';
}

const act1Specs: StageBlueprintSpec[] = Array.from({ length: 12 }, (_, i) => {
  const levelNum = i + 1;
  const realmIdx = Math.floor(i / 3); // 0: Flat Town, 1: Vector Gorge, 2: Folded Blueprint, 3: Parallax Tear
  const theme =
    realmIdx === 0
      ? THEME_FLAT_TOWN
      : realmIdx === 1
        ? THEME_VECTOR_GORGE
        : realmIdx === 2
          ? THEME_FOLDED_BLUEPRINT
          : THEME_PARALLAX_TEAR;
  const visualArchetype = realmIdx as 0 | 1 | 2 | 3;

  return {
    index: i,
    act: 1,
    stageKind: 'level',
    stageNumber: levelNum,
    stageTotal: 12,
    difficultyTier: getAct1DifficultyTier(levelNum),
    visualArchetype,
    roman: ROMAN_NUMERALS[i],
    title: ACT1_TITLES[i],
    subtitle: `Level ${levelNum} of 12 · ${getAct1DifficultyTier(levelNum)}`,
    atmosphere: ACT1_ATMOSPHERES[i],
    actLabel: 'Act I · Out of Flat Town',
    trialRange: `Level ${levelNum} of 12`,
    abilities: {
      doubleJump: true,
      phaseShift: realmIdx >= 2,
    },
    theme,
    // Escalate cleanly from 0.0 (Level 1) to 0.42 (Level 12)
    difficulty: Number((0.02 + (i / 11) * 0.4).toFixed(3)),
    motifPattern: ACT1_MOTIFS[i],
    isGreatAperture: levelNum === 12,
    npc:
      levelNum === 1
        ? NPC_LINE
        : levelNum === 4
          ? NPC_VEX
          : levelNum === 7
            ? NPC_ARC
            : undefined,
    introLore:
      levelNum === 1
        ? 'The Creator: "Step forward from Flat Town, Dot. Every level ahead trains your mind for depth."'
        : levelNum === 12
          ? 'The twelfth level opens onto the Great Aperture—where spinning 3D polyhedra await beyond the paper plane.'
          : undefined,
    midLore:
      levelNum === 1
        ? 'Step onto the brass Span Plate to extend The Creator’s bridge across the ink chasm.'
        : levelNum === 12
          ? 'Unlock the final Aperture Seal ahead and step through to meet The Creator.'
          : undefined,
  };
});

// Note: Index 12 is reserved for SANCTUARY_STAGE_INDEX (3D Sanctuary)
const act2Specs: StageBlueprintSpec[] = Array.from({ length: 15 }, (_, i) => {
  const levelNum = i + 1;
  const stageIndex = 13 + i;
  const theme =
    levelNum <= 5
      ? THEME_ACT2_OUTER
      : levelNum <= 10
        ? THEME_ACT2_LATTICE
        : THEME_ACT2_THRESHOLD;

  return {
    index: stageIndex,
    act: 2,
    stageKind: 'level',
    stageNumber: levelNum,
    stageTotal: 15,
    difficultyTier: getAct2DifficultyTier(levelNum),
    visualArchetype: 5,
    roman: `II-${levelNum}`,
    title: ACT2_TITLES[i],
    subtitle: `Level ${levelNum} of 15 · ${getAct2DifficultyTier(levelNum)}`,
    atmosphere: ACT2_ATMOSPHERES[i],
    actLabel: 'Act II · Beyond the 3rd Dimension',
    trialRange: `Level ${levelNum} of 15`,
    abilities: { doubleJump: true, phaseShift: true },
    theme,
    // Escalate cleanly from 0.44 (Level 1) to 0.72 (Level 15)
    difficulty: Number((0.44 + (i / 14) * 0.28).toFixed(3)),
    motifPattern: ACT2_MOTIFS[i],
    isGreatAperture: levelNum === 15,
    introLore:
      levelNum === 1
        ? 'Mission from The Creator: traverse 15 escalating levels through higher-dimensional shadows toward the 4D Monarch.'
        : levelNum === 15
          ? 'At the summit of Level 15 waits the 4D Monarch—sovereign of the Fourth Axis.'
          : undefined,
    midLore:
      levelNum === 8
        ? 'Above the horizon, a 4D Tesseract folds inward—even a 3D eye sees only its shadow.'
        : undefined,
    endNpc: levelNum === 15 ? NPC_MONARCH : undefined,
  };
});

const act3Specs: StageBlueprintSpec[] = Array.from({ length: 20 }, (_, i) => {
  const trialNum = i + 1;
  const stageIndex = 28 + i;
  const theme =
    trialNum <= 5
      ? THEME_ACT3_CRUCIBLE
      : trialNum <= 10
        ? THEME_ACT3_SHEAR
        : trialNum <= 15
          ? THEME_ACT3_SINGULARITY
          : THEME_ACT3_CROWN;

  return {
    index: stageIndex,
    act: 3,
    stageKind: 'trial',
    stageNumber: trialNum,
    stageTotal: 20,
    difficultyTier: getAct3DifficultyTier(trialNum),
    visualArchetype: 6,
    roman: `III-${trialNum}`,
    title: ACT3_TITLES[i],
    subtitle: `Trial ${trialNum} of 20 · ${getAct3DifficultyTier(trialNum)}`,
    atmosphere: ACT3_ATMOSPHERES[i],
    actLabel: 'Act III · Dominion of the 4D Monarch',
    trialRange: `Trial ${trialNum} of 20`,
    abilities: { doubleJump: true, phaseShift: true },
    theme,
    // Escalate cleanly from 0.73 (Trial 1) to 1.00 (Trial 20)
    difficulty: Number((0.73 + (i / 19) * 0.27).toFixed(3)),
    motifPattern: ACT3_MOTIFS[i],
    isGreatAperture: trialNum === 20,
    introLore:
      trialNum === 1
        ? 'The 4D Monarch: "Twenty trials test mastery of phase, momentum, and fourth-axis geometry. Begin."'
        : trialNum === 20
          ? 'The twentieth and final trial—beyond this Great Aperture awaits the 4D Monarch’s final reckoning.'
          : undefined,
    endNpc: trialNum === 20 ? NPC_MONARCH_FINALE : undefined,
  };
});

const act4Specs: StageBlueprintSpec[] = Array.from({ length: 25 }, (_, i) => {
  const domainNum = i + 1;
  const stageIndex = 48 + i;
  const theme =
    domainNum <= 6
      ? THEME_ACT4_PRISM_AETHER
      : domainNum <= 12
        ? THEME_ACT4_SOLAR_APEX
        : domainNum <= 19
          ? THEME_ACT4_VERDANT_HYPERPLANE
          : THEME_ACT4_OMNI_CROWN;

  return {
    index: stageIndex,
    act: 4,
    stageKind: 'domain',
    stageNumber: domainNum,
    stageTotal: 25,
    difficultyTier: getAct4DifficultyTier(domainNum),
    visualArchetype: domainNum <= 12 ? 7 : 8,
    roman: `IV-${domainNum}`,
    title: ACT4_TITLES[i],
    subtitle: `Domain ${domainNum} of 25 · ${getAct4DifficultyTier(domainNum)}`,
    atmosphere: ACT4_ATMOSPHERES[i],
    actLabel: 'Act IV · Crown of the Four Axes',
    trialRange: `Domain ${domainNum} of 25`,
    abilities: { doubleJump: true, phaseShift: true },
    theme,
    // Sovereign challenge scaling cleanly from 0.78 (Domain 1) to 1.00 (Domain 25)
    difficulty: Number((0.78 + (i / 24) * 0.22).toFixed(3)),
    motifPattern: ACT4_MOTIFS[i],
    isGreatAperture: domainNum === 25,
    npc:
      domainNum === 8
        ? NPC_AURELIA
        : domainNum === 16
          ? NPC_CREATOR_SOVEREIGN
          : undefined,
    introLore:
      domainNum === 1
        ? 'Bearing the bestowed Hyper-Ring, Dot steps forth as Sovereign of Four Axes—new Vector Rails, Sentinels, and Pulse Barriers lie ahead.'
        : domainNum === 13
          ? 'Halfway across the Continuum, emerald light calms the storm as the Verdant Hyperplane unfolds.'
          : domainNum === 25
            ? 'The twenty-fifth and final Sovereign Domain—beyond this portal awaits the Sovereign Council.'
            : undefined,
    midLore:
      domainNum === 1
        ? 'Tip: Vector Rails carry momentum, Pulse Barriers flash before firing, and swirling Ink-Warp vortices randomly teleport Dot to a nearby platform.'
        : undefined,
    endNpc: domainNum === 25 ? NPC_SOVEREIGN_COUNCIL : undefined,
  };
});

const act5Chapters: ChapterDef[] = Array.from({ length: 12 }, (_, i) =>
  buildAct5AnomalyStage(i + 1),
);

const act6Chapters: ChapterDef[] = Array.from({ length: 12 }, (_, i) =>
  buildAct6SingularityStage(i + 1),
);

const act7Chapters: ChapterDef[] = Array.from({ length: 8 }, (_, i) =>
  buildAct7FoldStage(i + 1),
);

export const CHAPTERS: ChapterDef[] = [
  ...act1Specs.map(buildStageFromSpec),
  ...act2Specs.map(buildStageFromSpec),
  ...act3Specs.map(buildStageFromSpec),
  ...act4Specs.map(buildStageFromSpec),
  ...act5Chapters,
  ...act6Chapters,
  ...act7Chapters,
];

export const ACT1_CHAPTERS = CHAPTERS.filter((c) => c.act === 1);
export const ACT2_CHAPTERS = CHAPTERS.filter((c) => c.act === 2);
export const ACT3_CHAPTERS = CHAPTERS.filter((c) => c.act === 3);
export const ACT4_CHAPTERS = CHAPTERS.filter((c) => c.act === 4);
export const ACT5_CHAPTERS = CHAPTERS.filter((c) => c.act === 5);
export const ACT6_CHAPTERS = CHAPTERS.filter((c) => c.act === 6);
export const ACT7_CHAPTERS = CHAPTERS.filter((c) => c.act === 7);

export const TOTAL_LUMENS = CHAPTERS.reduce(
  (sum, ch) => sum + ch.collectibles.filter((c) => c.kind === 'lumen').length,
  0,
);

export function formatStageShortLabel(ch: ChapterDef): string {
  const actName =
    ch.act === 1
      ? 'Act I'
      : ch.act === 2
        ? 'Act II'
        : ch.act === 3
          ? 'Act III'
          : ch.act === 4
            ? 'Act IV'
            : ch.act === 5
              ? 'Act V'
              : ch.act === 6
                ? 'Act VI'
                : 'Act VII';
  const unit =
    ch.stageKind === 'level'
      ? 'Level'
      : ch.stageKind === 'trial'
        ? 'Trial'
        : ch.stageKind === 'domain'
          ? 'Domain'
          : ch.stageKind === 'anomaly'
            ? 'Anomaly'
            : ch.stageKind === 'singularity'
              ? 'Singularity'
              : 'Fold';
  return `${actName} · ${unit} ${ch.stageNumber}/${ch.stageTotal}`;
}
