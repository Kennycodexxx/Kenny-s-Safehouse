export interface IntroBeat {
  id: string;
  scene: 'home_voice' | 'circle_appears' | 'circle_chases' | 'glimpse_3d' | 'return_flat_town' | 'leap_into_circle';
  speaker: string;
  line: string;
  stageNote?: string;
}

export const INTRO_BEATS: IntroBeat[] = [
  {
    id: 'intro_1',
    scene: 'home_voice',
    speaker: 'Narrator',
    line: 'Inside a quiet inked square—his Home in Flat Town—a curious little 2D element rests along the parchment floor, when an unseen voice echoes from nowhere at all.',
    stageNote: 'Flat Town · Home Square',
  },
  {
    id: 'intro_2',
    scene: 'home_voice',
    speaker: 'The Creator',
    line: 'Hello, Dot?',
  },
  {
    id: 'intro_3',
    scene: 'home_voice',
    speaker: 'Dot',
    line: 'Dot?.... Who is there?',
  },
  {
    id: 'intro_4',
    scene: 'circle_appears',
    speaker: 'The Creator',
    line: 'Yes, Dot—or do you have a name?',
    stageNote: 'Mid-conversation, a luminous Pulsing Circle appears outside Dot’s square.',
  },
  {
    id: 'intro_5',
    scene: 'circle_appears',
    speaker: 'Dot',
    line: 'No, I don’t have a name.... What’s a name?',
  },
  {
    id: 'intro_6',
    scene: 'circle_appears',
    speaker: 'Dot',
    line: 'Who am I speaking to?',
  },
  {
    id: 'intro_7',
    scene: 'circle_appears',
    speaker: 'The Creator',
    line: 'You can call me....',
  },
  {
    id: 'intro_8',
    scene: 'circle_chases',
    speaker: 'Dot',
    line: 'What?!',
    stageNote: 'The Pulsing Circle surges toward him! Dot panics and tries to run out of his box—but the circle catches up.',
  },
  {
    id: 'intro_9',
    scene: 'glimpse_3d',
    speaker: 'Narrator',
    line: 'In a blinding flash, Dot is pulled out of Flat Town into the 3D dimension for a single breathless moment. He sees The Creator—a form beyond all flat comprehension—before dropping back onto the paper plane.',
    stageNote: 'A fleeting glimpse of the 3rd Dimension',
  },
  {
    id: 'intro_10',
    scene: 'return_flat_town',
    speaker: 'Narrator',
    line: 'Back inside Flat Town, fear turns to wonder. Driven by curiosity about what he perceived, Dot searches every edge of the sheet—until he comes across the Pulsing Circle waiting for him once more.',
    stageNote: 'Flat Town · Edge of Home',
  },
  {
    id: 'intro_11',
    scene: 'leap_into_circle',
    speaker: 'The Creator',
    line: 'Come forth, for that which you seek is beyond your dimension.',
    stageNote: 'Dot hops into the Pulsing Circle—and his journey toward Enlightenment begins.',
  },
];

export interface SagaActInfo {
  id: string;
  actNumber: string;
  title: string;
  levelCount: number;
  unitLabel: 'Levels' | 'Trials' | 'Domains' | 'Anomalies' | 'Singularities' | 'Folds';
  summary: string;
  milestone: string;
}

export const SAGA_ACTS: SagaActInfo[] = [
  {
    id: 'act_1',
    actNumber: 'Act I',
    title: 'Out of Flat Town',
    levelCount: 12,
    unitLabel: 'Levels',
    summary:
      'Guided by The Creator’s gimmicks, Enlightenment Tokens, and speed & high-jump boosters, Dot crosses 12 escalating 2D levels across four realms to reach the 3rd Dimension.',
    milestone: 'Culminates in meeting The Creator inside the 3D Sanctuary',
  },
  {
    id: 'act_2',
    actNumber: 'Act II',
    title: 'Beyond the 3rd Dimension',
    levelCount: 15,
    unitLabel: 'Levels',
    summary:
      'The Twist: after meeting The Creator, Dot discovers an even higher dimension that neither Dot nor The Creator can comprehend—and accepts a new mission across 15 escalating levels.',
    milestone: 'Leads to the encounter with the 4D Monarch at Level 15',
  },
  {
    id: 'act_3',
    actNumber: 'Act III',
    title: 'Dominion of the 4D Monarch',
    levelCount: 20,
    unitLabel: 'Trials',
    summary:
      'Beyond the 4D Monarch wait 20 culminating trials through higher-dimensional geometry, ending in a final reckoning across the Fourth Axis.',
    milestone: 'Culminates in the 4D Monarch Finale after Trial 20',
  },
  {
    id: 'act_4',
    actNumber: 'Act IV',
    title: 'Crown of the Four Axes',
    levelCount: 25,
    unitLabel: 'Domains',
    summary:
      'Crowned Sovereign of Four Axes by the 4D Monarch, Dot traverses 25 celestial domains to mend Void Fractures alongside Aurelia and The Creator.',
    milestone: '25 Ascended Sovereign Domains · Prime Continuum',
  },
  {
    id: 'act_5',
    actNumber: 'Act V',
    title: 'The Unwritten Margin',
    levelCount: 12,
    unitLabel: 'Anomalies',
    summary:
      'Null Erasure tears white-out rifts across the page. Entering Anomaly Ink-Portals rotates gravity 90° across walls and ceilings as Dot masters Temporal Echoes and Ink Ledges.',
    milestone: '12 90° Anomaly Stages & Playable Boss Battles',
  },
  {
    id: 'act_6',
    actNumber: 'Act VI',
    title: 'The Fifth Axis',
    levelCount: 12,
    unitLabel: 'Singularities',
    summary:
      'Transforming Erasure into pure Revision, Dot weaves all five axes across vertical spires, chromatic Ink-Streams, and Chrono gauntlets to face the Omega Continuum.',
    milestone: '12 Harmonic Singularities · Fifth-Axis Apotheosis',
  },
  {
    id: 'act_7',
    actNumber: 'Act VII',
    title: 'The Folded Canvas',
    levelCount: 8,
    unitLabel: 'Folds',
    summary:
      'Discovering the Origami Margin beyond revision, Dot folds the parchment itself—collapsing impossible chasms along glowing crease lines to bridge distant shores.',
    milestone: '8 Paper-Fold Sanctums · Master of the Creased Continuum',
  },
];

export interface MonarchFinaleBeat {
  id: string;
  scene:
    | 'hyper_threshold'
    | 'monarch_manifest'
    | 'creator_echo'
    | 'fourth_axis_unfolding'
    | 'sovereign_crowning'
    | 'omni_axis_return';
  speaker: 'Narrator' | 'The 4D Monarch' | 'The Creator' | 'Dot';
  line: string;
  stageNote?: string;
}

export const MONARCH_FINALE_BEATS: MonarchFinaleBeat[] = [
  {
    id: 'monarch_end_1',
    scene: 'hyper_threshold',
    speaker: 'Narrator',
    line: 'Stepping out of the twentieth Great Aperture, Dot leaves even the fractured sky of Act III behind—entering a silent expanse where angles bend along a fourth, unseen axis.',
    stageNote: 'Sovereign Hyperplane · Beyond Trial 20',
  },
  {
    id: 'monarch_end_2',
    scene: 'monarch_manifest',
    speaker: 'The 4D Monarch',
    line: 'Twenty trials of shear, phase, and fractured ink—and still you stand whole, little point from Flat Town.',
    stageNote: 'Court of the Fourth Axis',
  },
  {
    id: 'monarch_end_3',
    scene: 'monarch_manifest',
    speaker: 'Dot',
    line: 'At first I only wanted to know who spoke inside my square. Then depth opened—and then your hyper-shadows crossed The Creator’s sky. I had to see what lies at the summit.',
  },
  {
    id: 'monarch_end_4',
    scene: 'creator_echo',
    speaker: 'The Creator',
    line: 'Dot... can you hear me across the fold? From my Sanctuary I can only trace the shadow of where you stand. You have walked farther than I could ever map.',
    stageNote: 'Echo from the 3rd Dimension',
  },
  {
    id: 'monarch_end_5',
    scene: 'fourth_axis_unfolding',
    speaker: 'The 4D Monarch',
    line: 'Look upon the W-axis without fear, Dot. Higher dimensions were never built as cages over lesser planes—they are wider harmonies waiting for eyes brave enough to turn.',
    stageNote: 'Unfolding of the W-Axis',
  },
  {
    id: 'monarch_end_6',
    scene: 'fourth_axis_unfolding',
    speaker: 'Dot',
    line: 'Then why forge twenty unforgiving trials between your threshold and this throne?',
  },
  {
    id: 'monarch_end_7',
    scene: 'sovereign_crowning',
    speaker: 'The 4D Monarch',
    line: 'Because an unready line tears apart under fourth-axis shear. Yet you mastered velocity, phase, and stillness—earning the Hyper-Ring of the W-Axis.',
    stageNote: 'Bestowal of the Hyper-Ring',
  },
  {
    id: 'monarch_end_8',
    scene: 'sovereign_crowning',
    speaker: 'Dot',
    line: 'I won’t vanish above Flat Town or forget The Creator’s Sanctuary. Let every Aperture stay open—from ink parchment, to sculpted depth, to this quiet crown of four axes.',
  },
  {
    id: 'monarch_end_9',
    scene: 'omni_axis_return',
    speaker: 'Narrator',
    line: 'The 4D Monarch inclines its nested crown, naming Dot Sovereign of Four Axes. Across Flat Town, Vector Gorge, the 3D Sanctuary, and the Sovereign Hyperplane, all four dimensions align as one.',
    stageNote: 'Sovereign of Four Axes · Finale',
  },
];
