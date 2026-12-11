import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { GameDifficulty, PowerUpKind } from './types';

export type SupportedLanguage = 'en' | 'es' | 'fr' | 'de' | 'pt' | 'ja';

export interface LanguageOption {
  code: SupportedLanguage;
  nativeName: string;
  englishName: string;
  shortCode: string;
  bcp47: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    shortCode: 'EN',
    bcp47: 'en-US',
  },
  {
    code: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    shortCode: 'ES',
    bcp47: 'es-ES',
  },
  {
    code: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    shortCode: 'FR',
    bcp47: 'fr-FR',
  },
  {
    code: 'de',
    nativeName: 'Deutsch',
    englishName: 'German',
    shortCode: 'DE',
    bcp47: 'de-DE',
  },
  {
    code: 'pt',
    nativeName: 'Português',
    englishName: 'Portuguese',
    shortCode: 'PT',
    bcp47: 'pt-BR',
  },
  {
    code: 'ja',
    nativeName: '日本語',
    englishName: 'Japanese',
    shortCode: 'JA',
    bcp47: 'ja-JP',
  },
] as const;

export const LANGUAGE_STORAGE_KEY = 'dot_ascension_language_v1';

export function isSupportedLanguage(val: unknown): val is SupportedLanguage {
  return (
    val === 'en' ||
    val === 'es' ||
    val === 'fr' ||
    val === 'de' ||
    val === 'pt' ||
    val === 'ja'
  );
}

export function detectInitialLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isSupportedLanguage(saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  const navLang =
    typeof navigator !== 'undefined'
      ? (navigator.languages?.[0] || navigator.language || '').toLowerCase()
      : '';
  const prefix = navLang.split('-')[0];
  if (isSupportedLanguage(prefix)) return prefix;
  return 'en';
}

export interface LocalizedBeatText {
  speaker: string;
  line: string;
  stageNote?: string;
}

export interface LocalizedSagaAct {
  actNumber: string;
  title: string;
  unitLabel: string;
  summary: string;
  milestone: string;
}

export interface TranslationBundle {
  common: {
    appTitle: string;
    close: string;
    done: string;
    cancel: string;
    continueLabel: string;
    play: string;
    paused: string;
    pause: string;
    resume: string;
    soundOn: string;
    muted: string;
    muteAudio: string;
    unmuteAudio: string;
    mute: string;
    unmute: string;
    lumens: string;
    tokens: string;
    falls: string;
    time: string;
    run: string;
    total: string;
    best: string;
    hint: string;
    language: string;
    selectLanguage: string;
    locked: string;
    current: string;
    newTag: string;
    on: string;
    off: string;
  };
  titleScreen: {
    kicker: string;
    synopsis: string;
    difficultyAria: string;
    difficulties: Record<GameDifficulty, { label: string; description: string }>;
    continueChapter: string;
    newJourney: string;
    startJourney: string;
    storyIntro: string;
    chapters: string;
    dailyQuests: string;
    skinShop: string;
    leaderboard: string;
    workshop: string;
    bossRushDaily: string;
    controls: string;
    groupModes: string;
    groupProgress: string;
    walletPrefix: string;
    moveLabel: string;
    jumpLabel: string;
    phaseLabel: string;
    hideMenu: string;
    showMenu: string;
    hideMenuAria: string;
    showMenuAria: string;
    enableTilt: string;
    retryTilt: string;
    tiltOn: string;
    tiltOff: string;
    phaseCobaltA: string;
    phaseCopperB: string;
    hop: string;
    hintReachPortal: string;
    hintSparksSuffix: string;
    hintSensorsBlocked: string;
    hintTiltActive: string;
    hintTiltPermission: string;
    hintTouchStage: string;
    hintDesktopStage: string;
  };
  hud: {
    hintTooltip: string;
    powerUps: Record<PowerUpKind, { name: string; short: string }>;
    gravityFloor: string;
    gravityLeftWall: string;
    gravityCeiling: string;
    gravityRightWall: string;
    legendMove: string;
    legendJump: string;
    legendPhase: string;
    legendEcho: string;
    legendInkLedge: string;
    legendGravity: string;
    legendTalk: string;
    legendRetry: string;
    legendHint: string;
    copper: string;
    cobalt: string;
    active: string;
    wait: string;
    ready: string;
  };
  cutscenes: {
    prologue: string;
    epilogue: string;
    skip: string;
    skipIntro: string;
    skipEpilogue: string;
    tapToAdvance: string;
    pressToContinue: string;
    hopIntoCircle: string;
    ascendAsSovereign: string;
    dragSkyMobile: string;
    dragSkyDesktop: string;
    introBeats: Record<string, LocalizedBeatText>;
    finaleBeats: Record<string, LocalizedBeatText>;
  };
  transition: {
    crossing: string;
    foldingAway: string;
    depthAwakens: string;
    enterThirdAxis: string;
  };
  sanctuary: {
    meetCreator: string;
    speakAgainCreator: string;
    acceptNewMission: string;
    depth3D: string;
    slice2D: string;
    orbitSanctuary: string;
    showControls: string;
    hideControls: string;
    controlsBtn: string;
    chaptersBtn: string;
    dialogueBeats: Array<{ speaker: string; text: string }>;
  };
  chaptersOverlay: {
    journeyPaused: string;
    milestoneBadges: string;
    noBadgesYet: string;
    resumeJourney: string;
    restartFromStart: string;
    questsShort: string;
    lumensShop: string;
    editControlsAndKeys: string;
    returnToTitle: string;
    journeyAtlasKicker: string;
    selectStage: string;
    replay4DFinale: string;
    replayIntro: string;
    allBadges: string;
    sanctuaryTitle: string;
    sanctuaryCardTitle: string;
    sanctuaryCardDesc: string;
    enter3D: string;
    unlockAll: string;
    allStagesUnlocked: string;
    titleScreen: string;
    earned: string;
    perfect: string;
    completePct: string;
    badgesSubtitle: string;
    unitLabels: {
      level: string;
      trial: string;
      domain: string;
      anomaly: string;
      singularity: string;
      fold: string;
    };
    tabSanctuary: string;
    tabBadges: string;
    actTabPrefix: string;
    sagaActs: Record<string, LocalizedSagaAct>;
    completeBanners: Record<
      | 'creator'
      | 'monarch'
      | 'ascension'
      | 'sovereign_crown'
      | 'unwritten_margin'
      | 'fifth_axis'
      | 'folded_canvas',
      { eyebrow: string; title: string; body: string; primaryBtn: string }
    >;
    rewatchFinale: string;
    continueExploring: string;
    stayInSanctuary: string;
    playAgain: string;
    enlightenmentTokens: string;
    timeAndFalls: string;
    newMilestonesUnlocked: string;
    earnedMilestoneBadges: string;
    totalCountSuffix: string;
  };
  shop: {
    atelierExchange: string;
    lumensShop: string;
    availableCurrency: string;
    skinsTab: string;
    powerUpsTab: string;
    activeAppearance: string;
    previewing: string;
    chapterDefault: string;
    randomize: string;
    endPreview: string;
    resetDot: string;
    resetBackground: string;
    randomizeOnStart: string;
    allSkins: string;
    basicDot: string;
    sovereign: string;
    background: string;
    act3UnlockedMsg: string;
    act3LockedMsg: string;
    owned: string;
    dotSkin: string;
    bgSkin: string;
    preview: string;
    equippedUnequip: string;
    equipSkin: string;
    completeAct3: string;
    buy: string;
    needMorePrefix: string;
    needMoreSuffix: string;
    powerUpSatchel: string;
    charge: string;
    charges: string;
    armedOnStart: string;
    none: string;
    clearStartingLoadout: string;
    armed: string;
    armStart: string;
    useNow: string;
    instantCast: string;
    durationLabel: string;
    hotkeyLabel: string;
    satchel: string;
  };
  quests: {
    dailyRefraction: string;
    dailyQuests: string;
    availableCurrency: string;
    loginStreak: string;
    day: string;
    days: string;
    milestoneAwardedToday: string;
    todaysQuests: string;
    history: string;
    timeUntilReset: string;
    resettingSoon: string;
    finalHour: string;
    midnightLocal: string;
    openSkinShop: string;
    completed: string;
    claimed: string;
  };
  leaderboard: {
    speedrunRecords: string;
    stageLeaderboard: string;
    sanctuaryLabel: string;
    watchTopReplay: string;
    playStagePrefix: string;
    noTimesYet: string;
    noTimesSub: string;
    rank: string;
    time: string;
    falls: string;
    tokens: string;
    date: string;
    replay: string;
    watch: string;
    footerNote: string;
    confirmClear: string;
    clearTimes: string;
    localTab: string;
    globalTab: string;
    raceGhost: string;
  };
  controls: {
    kickerPrefix: string;
    title: string;
    mirrorLR: string;
    resetLayout: string;
    saveNewProfile: string;
    touchIconsTab: string;
    keyBindingsTab: string;
  };
  replayOverlay: {
    replayLabel: string;
    rankPrefix: string;
    backToLeaderboard: string;
    play: string;
    pause: string;
    replayBtn: string;
    fallsUnit: string;
    ptsUnit: string;
  };
  toasts: {
    newBest: string;
    stageClear: string;
    leaderboardBtn: string;
    milestoneBadgeUnlocked: string;
    viewBadges: string;
    dailyQuestComplete: string;
    viewQuests: string;
    loginStreakMilestone: string;
    consecutiveDays: string;
    progressGuard: string;
    tamperMessage: string;
    dismiss: string;
  };
  photoMode: {
    title: string;
    pauseBtn: string;
    hint3D: string;
    hint2D: string;
    filtersLabel: string;
    filterOriginal: string;
    filterVintageInk: string;
    filterChromatic: string;
    filterInkPrism: string;
    intensityLabel: string;
    vignetteLabel: string;
    zoomLabel: string;
    stampLabel: string;
    captureBtn: string;
    hideUi: string;
    showUi: string;
    resetView: string;
    backToPause: string;
    saveLatest: string;
    collapseControls: string;
    expandControls: string;
    previewTitle: string;
    deleteShot: string;
    copyImage: string;
    copied: string;
    downloadPng: string;
  };
}

const EN: TranslationBundle = {
  common: {
    appTitle: 'Dot Ascension',
    close: 'Close',
    done: 'Done',
    cancel: 'Cancel',
    continueLabel: 'Continue',
    play: 'Play',
    paused: 'Paused',
    pause: 'Pause',
    resume: 'Resume',
    soundOn: 'Sound On',
    muted: 'Muted',
    muteAudio: 'Mute audio',
    unmuteAudio: 'Unmute audio',
    mute: 'Mute',
    unmute: 'Unmute',
    lumens: 'Lumens',
    tokens: 'Tokens',
    falls: 'Falls',
    time: 'Time',
    run: 'Run',
    total: 'Total',
    best: 'Best',
    hint: 'Hint',
    language: 'Language',
    selectLanguage: 'Select language',
    locked: 'Locked',
    current: 'Current',
    newTag: 'New',
    on: 'On',
    off: 'Off',
  },
  titleScreen: {
    kicker: 'A 2D-to-4D Platforming Odyssey',
    synopsis:
      'Born inside a quiet square in Flat Town, Dot follows a Pulsing Circle from 2D lines into 3D depth and onward to rule the 4D Sovereign Continuum.',
    difficultyAria: 'Difficulty',
    difficulties: {
      easy: {
        label: 'Easy',
        description:
          'Slower ink patrols, forgiving ledges, and Ink-Blobs can be defeated by stomping.',
      },
      normal: {
        label: 'Normal',
        description:
          'Balanced patrol speeds and timing; Ink-Blobs can be defeated by stomping.',
      },
      hard: {
        label: 'Hard',
        description:
          'Faster ink patrols, brisk moving ledges, and Ink-Blobs require Aegis Ward or evasion.',
      },
    },
    continueChapter: 'Continue',
    newJourney: 'New Journey',
    startJourney: 'Start Journey',
    storyIntro: 'Story Intro',
    chapters: 'Chapters',
    dailyQuests: 'Daily Quests',
    skinShop: 'Skin Shop',
    leaderboard: 'Leaderboard',
    workshop: 'Workshop',
    bossRushDaily: 'Boss Rush & Daily',
    controls: 'Controls',
    groupModes: 'Modes & Community',
    groupProgress: 'Progress & Setup',
    walletPrefix: 'Wallet',
    moveLabel: 'Move',
    jumpLabel: 'Jump',
    phaseLabel: 'Phase',
    hideMenu: 'Hide Menu',
    showMenu: 'Show Menu',
    hideMenuAria: 'Hide story menu',
    showMenuAria: 'Show story menu',
    enableTilt: 'Enable Tilt',
    retryTilt: 'Retry Tilt',
    tiltOn: 'Tilt: On',
    tiltOff: 'Tilt: Off',
    phaseCobaltA: 'Phase: Cobalt A',
    phaseCopperB: 'Phase: Copper B',
    hop: 'Hop',
    hintReachPortal: 'Reach the Ink-Portal to launch',
    hintSparksSuffix: 'sparks',
    hintSensorsBlocked: 'Sensors blocked · drag or tap stage to guide Dot',
    hintTiltActive: 'Rotate phone, drag, or tap stage to guide Dot',
    hintTiltPermission: 'Enable tilt, drag, or tap stage to guide Dot',
    hintTouchStage: 'Drag or tap stage to guide Dot into the Ink-Portal',
    hintDesktopStage: 'Click, drag, or use keys to guide Dot into the Ink-Portal',
  },
  hud: {
    hintTooltip: 'Toggle context-aware path hint (H)',
    powerUps: {
      speed: { name: 'Velocity Surge', short: 'Velocity' },
      invincible: { name: 'Aegis Ward', short: 'Aegis' },
      magnet: { name: 'Lumen Magnet', short: 'Magnet' },
      beacon: { name: 'Radiant Flare', short: 'Flare' },
      feather: { name: 'Feather Drift', short: 'Drift' },
      shield: { name: 'Shield', short: 'Shield' },
      time_dilation: { name: 'Time Dilation', short: 'Chrono' },
      void_blink: { name: 'Void Blink', short: 'Blink' },
    },
    gravityFloor: 'Floor · 0°',
    gravityLeftWall: 'Left Wall · 90°',
    gravityCeiling: 'Ceiling · 180°',
    gravityRightWall: 'Right Wall · 270°',
    legendMove: 'Move',
    legendJump: 'Jump / 2× Jump',
    legendPhase: 'Phase',
    legendEcho: 'Echo',
    legendInkLedge: 'Ink Ledge',
    legendGravity: 'Gravity',
    legendTalk: 'Talk',
    legendRetry: 'Retry',
    legendHint: 'Hint',
    copper: 'Copper',
    cobalt: 'Cobalt',
    active: 'Active',
    wait: 'Wait',
    ready: 'Ready',
  },
  cutscenes: {
    prologue: 'Prologue',
    epilogue: 'Act III Epilogue',
    skip: 'Skip',
    skipIntro: 'Skip Intro (Esc)',
    skipEpilogue: 'Skip Epilogue (Esc)',
    tapToAdvance: 'Tap Continue to advance',
    pressToContinue: 'Press Space / Enter to continue',
    hopIntoCircle: 'Hop Into the Pulsing Circle',
    ascendAsSovereign: 'Ascend as Sovereign',
    dragSkyMobile: 'Drag sky to tilt 4D axis',
    dragSkyDesktop: 'Press Space / Enter · Drag sky to tilt 4D axis',
    introBeats: {
      intro_1: {
        speaker: 'Narrator',
        line: 'Inside a quiet inked square—his Home in Flat Town—a curious little 2D element rests along the parchment floor, when an unseen voice echoes from nowhere at all.',
        stageNote: 'Flat Town · Home Square',
      },
      intro_2: { speaker: 'The Creator', line: 'Hello, Dot?' },
      intro_3: { speaker: 'Dot', line: 'Dot?.... Who is there?' },
      intro_4: {
        speaker: 'The Creator',
        line: 'Yes, Dot—or do you have a name?',
        stageNote:
          'Mid-conversation, a luminous Pulsing Circle appears outside Dot’s square.',
      },
      intro_5: {
        speaker: 'Dot',
        line: 'No, I don’t have a name.... What’s a name?',
      },
      intro_6: { speaker: 'Dot', line: 'Who am I speaking to?' },
      intro_7: { speaker: 'The Creator', line: 'You can call me....' },
      intro_8: {
        speaker: 'Dot',
        line: 'What?!',
        stageNote:
          'The Pulsing Circle surges toward him! Dot panics and tries to run out of his box—but the circle catches up.',
      },
      intro_9: {
        speaker: 'Narrator',
        line: 'In a blinding flash, Dot is pulled out of Flat Town into the 3D dimension for a single breathless moment. He sees The Creator—a form beyond all flat comprehension—before dropping back onto the paper plane.',
        stageNote: 'A fleeting glimpse of the 3rd Dimension',
      },
      intro_10: {
        speaker: 'Narrator',
        line: 'Back inside Flat Town, fear turns to wonder. Driven by curiosity about what he perceived, Dot searches every edge of the sheet—until he comes across the Pulsing Circle waiting for him once more.',
        stageNote: 'Flat Town · Edge of Home',
      },
      intro_11: {
        speaker: 'The Creator',
        line: 'Come forth, for that which you seek is beyond your dimension.',
        stageNote:
          'Dot hops into the Pulsing Circle—and his journey toward Enlightenment begins.',
      },
    },
    finaleBeats: {
      monarch_end_1: {
        speaker: 'Narrator',
        line: 'Stepping out of the twentieth Great Aperture, Dot leaves even the fractured sky of Act III behind—entering a silent expanse where angles bend along a fourth, unseen axis.',
        stageNote: 'Sovereign Hyperplane · Beyond Trial 20',
      },
      monarch_end_2: {
        speaker: 'The 4D Monarch',
        line: 'Twenty trials of shear, phase, and fractured ink—and still you stand whole, little point from Flat Town.',
        stageNote: 'Court of the Fourth Axis',
      },
      monarch_end_3: {
        speaker: 'Dot',
        line: 'At first I only wanted to know who spoke inside my square. Then depth opened—and then your hyper-shadows crossed The Creator’s sky. I had to see what lies at the summit.',
      },
      monarch_end_4: {
        speaker: 'The Creator',
        line: 'Dot... can you hear me across the fold? From my Sanctuary I can only trace the shadow of where you stand. You have walked farther than I could ever map.',
        stageNote: 'Echo from the 3rd Dimension',
      },
      monarch_end_5: {
        speaker: 'The 4D Monarch',
        line: 'Look upon the W-axis without fear, Dot. Higher dimensions were never built as cages over lesser planes—they are wider harmonies waiting for eyes brave enough to turn.',
        stageNote: 'Unfolding of the W-Axis',
      },
      monarch_end_6: {
        speaker: 'Dot',
        line: 'Then why forge twenty unforgiving trials between your threshold and this throne?',
      },
      monarch_end_7: {
        speaker: 'The 4D Monarch',
        line: 'Because an unready line tears apart under fourth-axis shear. Yet you mastered velocity, phase, and stillness—earning the Hyper-Ring of the W-Axis.',
        stageNote: 'Bestowal of the Hyper-Ring',
      },
      monarch_end_8: {
        speaker: 'Dot',
        line: 'I won’t vanish above Flat Town or forget The Creator’s Sanctuary. Let every Aperture stay open—from ink parchment, to sculpted depth, to this quiet crown of four axes.',
      },
      monarch_end_9: {
        speaker: 'Narrator',
        line: 'The 4D Monarch inclines its nested crown, naming Dot Sovereign of Four Axes. Across Flat Town, Vector Gorge, the 3D Sanctuary, and the Sovereign Hyperplane, all four dimensions align as one.',
        stageNote: 'Sovereign of Four Axes · Finale',
      },
    },
  },
  transition: {
    crossing: 'Crossing the Great Aperture',
    foldingAway: 'The flat plane folds away...',
    depthAwakens: 'Depth awakens around Dot.',
    enterThirdAxis: 'Enter the Third Axis',
  },
  sanctuary: {
    meetCreator: 'Meet the 3D Creator',
    speakAgainCreator: 'Speak Again with the Creator',
    acceptNewMission: 'Accept New Mission',
    depth3D: '3D Depth',
    slice2D: '2D Slice View',
    orbitSanctuary: 'Sanctuary Orbit',
    showControls: '▴ Show Controls (H)',
    hideControls: '▾ Hide Controls (H)',
    controlsBtn: 'Controls',
    chaptersBtn: 'Chapters',
    dialogueBeats: [
      {
        speaker: 'The Creator',
        text: 'Welcome, Dot. At last you have climbed free of the parchment plane and stand within depth itself.',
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
    ],
  },
  chaptersOverlay: {
    journeyPaused: 'Journey Paused',
    milestoneBadges: 'Milestone Badges',
    noBadgesYet: 'No milestone badges unlocked yet.',
    resumeJourney: 'Resume Journey',
    restartFromStart: 'from Start',
    questsShort: 'Quests',
    lumensShop: 'Lumens Shop',
    editControlsAndKeys: 'Edit Control Icons & Keys',
    returnToTitle: 'Return to Title',
    journeyAtlasKicker:
      'Journey Atlas · 12 → 3D → 15 → 20 → 25 → 12 Anomalies → 12 Singularities',
    selectStage: 'Select Stage',
    replay4DFinale: 'Replay 4D Finale',
    replayIntro: 'Replay Intro',
    allBadges: 'All Badges',
    sanctuaryTitle: '3D Sanctuary of the Creator',
    sanctuaryCardTitle: 'Sanctuary of the Creator (Interactive 3D)',
    sanctuaryCardDesc:
      'Reached after completing Act I Level 12 · Meeting The Creator · The Twist',
    enter3D: 'Enter 3D',
    unlockAll: 'Unlock All Stages (Preview Act I–VII & 3D)',
    allStagesUnlocked: 'All 105 Stages Unlocked · Acts I–VII & 3D Sanctuary',
    titleScreen: 'Title Screen',
    earned: 'Earned',
    perfect: 'Perfect',
    completePct: 'Complete',
    badgesSubtitle:
      'Reach milestones across deaths, Lumens, ink dispersion, and zero-fall clears.',
    unitLabels: {
      level: 'Level',
      trial: 'Trial',
      domain: 'Domain',
      anomaly: 'Anomaly',
      singularity: 'Singularity',
      fold: 'Fold',
    },
    tabSanctuary: '3D Sanctuary',
    tabBadges: 'Badges',
    actTabPrefix: 'Act',
    sagaActs: {
      act_1: {
        actNumber: 'Act I',
        title: 'Out of Flat Town',
        unitLabel: 'Levels',
        summary:
          'Guided by The Creator’s gimmicks, Enlightenment Tokens, and boosters, Dot crosses 12 escalating 2D levels across four realms to reach the 3rd Dimension.',
        milestone: 'Culminates in meeting The Creator inside the 3D Sanctuary',
      },
      act_2: {
        actNumber: 'Act II',
        title: 'Beyond the 3rd Dimension',
        unitLabel: 'Levels',
        summary:
          'The Twist: after meeting The Creator, Dot discovers an even higher dimension—and accepts a new mission across 15 escalating levels.',
        milestone: 'Leads to the encounter with the 4D Monarch at Level 15',
      },
      act_3: {
        actNumber: 'Act III',
        title: 'Dominion of the 4D Monarch',
        unitLabel: 'Trials',
        summary:
          'Beyond the 4D Monarch wait 20 culminating trials through higher-dimensional geometry, ending in a final reckoning across the Fourth Axis.',
        milestone: 'Culminates in the 4D Monarch Finale after Trial 20',
      },
      act_4: {
        actNumber: 'Act IV',
        title: 'Crown of the Four Axes',
        unitLabel: 'Domains',
        summary:
          'Crowned Sovereign of Four Axes by the 4D Monarch, Dot traverses 25 celestial domains to mend Void Fractures alongside Aurelia and The Creator.',
        milestone: '25 Ascended Sovereign Domains · Prime Continuum',
      },
      act_5: {
        actNumber: 'Act V',
        title: 'The Unwritten Margin',
        unitLabel: 'Anomalies',
        summary:
          'Null Erasure tears white-out rifts across the page. Entering Anomaly Ink-Portals rotates gravity 90° across walls and ceilings.',
        milestone: '12 90° Anomaly Stages & Playable Boss Battles',
      },
      act_6: {
        actNumber: 'Act VI',
        title: 'The Fifth Axis',
        unitLabel: 'Singularities',
        summary:
          'Transforming Erasure into pure Revision, Dot weaves all five axes across vertical spires, chromatic Ink-Streams, and Chrono gauntlets.',
        milestone: '12 Harmonic Singularities · Fifth-Axis Apotheosis',
      },
      act_7: {
        actNumber: 'Act VII',
        title: 'The Folded Canvas',
        unitLabel: 'Folds',
        summary:
          'In the Reader’s Margin beyond the Fifth Axis, Dot folds the parchment itself—collapsing spatial Creases horizontally to bridge impossible voids.',
        milestone: '8 Origami Folds · Master of the Folded Canvas',
      },
    },
    completeBanners: {
      creator: {
        eyebrow: 'Act I Complete · New Mission Unlocked',
        title: 'The Twist: A Dimension Higher Than 3D',
        body: 'Meeting The Creator after 12 levels revealed a startling truth: a Fourth Dimension looms above the Sanctuary that neither Dot nor even The Creator can comprehend. Dot now embarks on 15 escalating levels.',
        primaryBtn: 'Begin Act II · Level 1 of 15',
      },
      monarch: {
        eyebrow: 'Act II Complete · Encounter with the 4D Monarch',
        title: 'Beyond the 3rd Dimension Awaits',
        body: 'Crossing 15 escalating levels led Dot face-to-face with the 4D Monarch. Now twenty sovereign higher-dimensional Trials await beyond the Hyper-Aperture.',
        primaryBtn: 'Begin Act III · Trial 1 of 20',
      },
      ascension: {
        eyebrow: 'Act III Complete · Crowned Ascended Sovereign',
        title: 'Act IV Unlocked · Crown of the Four Axes',
        body: 'Crowned with twin orbiting 4D Hyper-Rings by the 4D Monarch, Dot now ascends as Sovereign of the Fourth Axis. Twenty-five brand-new Sovereign Domains await ahead.',
        primaryBtn: 'Begin Act IV · Domain 1 of 25',
      },
      sovereign_crown: {
        eyebrow: 'Act IV Complete · Weaver of the Continuum',
        title: 'Act V Unlocked · The Unwritten Margin Tears Open',
        body: 'After harmonizing all 25 Sovereign Domains, Null Erasure tears white-out rifts across the page. Twelve 90° Anomaly stages of Act V now await ahead.',
        primaryBtn: 'Begin Act V · Anomaly 1 of 12',
      },
      unwritten_margin: {
        eyebrow: 'Act V Complete · Across the Unwritten Margin',
        title: 'Act VI Unlocked · Beyond Revision Into the Fifth Axis',
        body: 'Navigating 90° Anomaly Ink-Portals with Temporal Echoes and Ink Ledges, Dot defeated Arch-Draftsman Null. Twelve harmonic Singularities of Act VI now open.',
        primaryBtn: 'Begin Act VI · Singularity 1 of 12',
      },
      fifth_axis: {
        eyebrow: 'Act VI Complete · Architect of the Fifth Axis',
        title: 'Act VII Unlocked · The Folded Canvas Awaits',
        body: 'Dot harmonized all five dimensions—and discovered the parchment itself can fold. Eight origami Crease stages of Act VII now open beyond the Fifth Axis.',
        primaryBtn: 'Begin Act VII · Fold 1 of 8',
      },
      folded_canvas: {
        eyebrow: 'Act VII Complete · Master of the Folded Canvas',
        title: 'Grand Apotheosis Across All 105 Stages',
        body: 'From Flat Town’s first square through 3D Depth, Four-Axis Sovereignty, Fifth-Axis Revision, and eight Folded Canvas pockets—Dot mastered every plane of creation.',
        primaryBtn: 'Revisit 3D Sanctuary',
      },
    },
    rewatchFinale: 'Rewatch 4D Finale',
    continueExploring: 'Continue Exploring',
    stayInSanctuary: 'Stay in 3D Sanctuary',
    playAgain: 'Play Again',
    enlightenmentTokens: 'Enlightenment Tokens',
    timeAndFalls: 'Time · Falls',
    newMilestonesUnlocked: 'New Milestones Unlocked',
    earnedMilestoneBadges: 'Earned Milestone Badges',
    totalCountSuffix: 'Total',
  },
  shop: {
    atelierExchange: 'Atelier Exchange',
    lumensShop: 'Lumens Shop',
    availableCurrency: 'Available Currency',
    skinsTab: 'Skins',
    powerUpsTab: 'Power-Ups',
    activeAppearance: 'Active Appearance',
    previewing: 'Previewing',
    chapterDefault: 'Chapter Default',
    randomize: 'Randomize',
    endPreview: 'End Preview',
    resetDot: 'Reset Dot',
    resetBackground: 'Reset Background',
    randomizeOnStart: 'Randomize on Start',
    allSkins: 'All Skins',
    basicDot: 'Basic Dot',
    sovereign: 'Sovereign',
    background: 'Background',
    act3UnlockedMsg: 'Act III complete · All Sovereign skins unlocked for sale',
    act3LockedMsg: 'Complete Act III to unlock Sovereign skins for sale',
    owned: 'Owned',
    dotSkin: 'Dot Skin',
    bgSkin: 'Background Skin',
    preview: 'Preview',
    equippedUnequip: 'Equipped · Unequip',
    equipSkin: 'Equip Skin',
    completeAct3: 'Complete Act III',
    buy: 'Buy',
    needMorePrefix: 'Need',
    needMoreSuffix: 'more',
    powerUpSatchel: 'Power-Up Satchel',
    charge: 'Charge',
    charges: 'Charges',
    armedOnStart: 'Armed on Stage Start',
    none: 'None',
    clearStartingLoadout: 'Clear Starting Loadout',
    armed: 'Armed',
    armStart: 'Arm Start',
    useNow: 'Use Now',
    instantCast: 'Instant Cast',
    durationLabel: 'Duration',
    hotkeyLabel: 'Hotkey',
    satchel: 'Satchel',
  },
  quests: {
    dailyRefraction: 'Daily Refraction Objectives',
    dailyQuests: 'Daily Quests',
    availableCurrency: 'Available Currency',
    loginStreak: 'Login Streak',
    day: 'Day',
    days: 'Days',
    milestoneAwardedToday: 'Milestone Bonus Awarded Today',
    todaysQuests: "Today's Quests",
    history: 'History',
    timeUntilReset: 'Time until reset',
    resettingSoon: 'Resetting soon',
    finalHour: 'Final hour',
    midnightLocal: 'Midnight local',
    openSkinShop: 'Open Skin Shop',
    completed: 'Completed',
    claimed: 'Claimed',
  },
  leaderboard: {
    speedrunRecords: 'Speedrun Records',
    stageLeaderboard: 'Stage Leaderboard',
    sanctuaryLabel: '3D Sanctuary of the Creator',
    watchTopReplay: 'Watch #1 Replay',
    playStagePrefix: 'Play',
    noTimesYet: 'No completion times recorded for this stage yet.',
    noTimesSub: 'Finish this stage to record your top 5 fastest runs locally.',
    rank: 'Rank',
    time: 'Time',
    falls: 'Falls',
    tokens: 'Tokens',
    date: 'Date',
    replay: 'Replay',
    watch: 'Watch',
    footerNote: 'Top 5 fastest times saved locally per stage',
    confirmClear: 'Confirm Clear',
    clearTimes: 'Clear Times',
    localTab: 'Local Top 5',
    globalTab: 'Global Server',
    raceGhost: 'Race Ghost',
  },
  controls: {
    kickerPrefix: 'Input Customization',
    title: 'Edit & Manage Control Icons',
    mirrorLR: 'Mirror Left / Right',
    resetLayout: 'Reset Layout',
    saveNewProfile: 'Save as New Profile',
    touchIconsTab: 'Touch Icons',
    keyBindingsTab: 'Keyboard Bindings',
  },
  replayOverlay: {
    replayLabel: 'Replay',
    rankPrefix: 'Rank #',
    backToLeaderboard: 'Back to Leaderboard',
    play: 'Play',
    pause: 'Pause',
    replayBtn: 'Replay',
    fallsUnit: 'falls',
    ptsUnit: 'pts',
  },
  toasts: {
    newBest: 'New Best',
    stageClear: 'Clear',
    leaderboardBtn: 'Leaderboard',
    milestoneBadgeUnlocked: 'Milestone Badge Unlocked',
    viewBadges: 'View Badges',
    dailyQuestComplete: 'Daily Quest Complete',
    viewQuests: 'View Quests',
    loginStreakMilestone: 'Login Streak Milestone',
    consecutiveDays: 'Consecutive Days',
    progressGuard: 'Progress Guard:',
    tamperMessage:
      'Unverified Lumens or inventory edits were removed to protect your save.',
    dismiss: 'Dismiss',
  },
  photoMode: {
    title: 'Photo Mode',
    pauseBtn: 'Photo Mode',
    hint3D: 'Drag to orbit · Scroll to zoom',
    hint2D: 'Frame frozen · Adjust filter & zoom',
    filtersLabel: 'Photo Filter',
    filterOriginal: 'Original',
    filterVintageInk: 'Vintage Ink',
    filterChromatic: 'Chromatic',
    filterInkPrism: 'Ink + Prism',
    intensityLabel: 'Intensity',
    vignetteLabel: 'Vignette',
    zoomLabel: 'Zoom',
    stampLabel: 'Stage Stamp',
    captureBtn: 'Capture',
    hideUi: 'Hide UI',
    showUi: 'Show UI',
    resetView: 'Reset View',
    backToPause: 'Back to Pause',
    saveLatest: 'Save PNG',
    collapseControls: 'Hide Panel',
    expandControls: 'Photo Tools',
    previewTitle: 'Captured Moment',
    deleteShot: 'Delete',
    copyImage: 'Copy Image',
    copied: 'Copied!',
    downloadPng: 'Download PNG',
  },
};

const ES: TranslationBundle = {
  common: {
    appTitle: 'Dot Ascension',
    close: 'Cerrar',
    done: 'Listo',
    cancel: 'Cancelar',
    continueLabel: 'Continuar',
    play: 'Jugar',
    paused: 'En pausa',
    pause: 'Pausa',
    resume: 'Reanudar',
    soundOn: 'Sonido Activo',
    muted: 'Silenciado',
    muteAudio: 'Silenciar audio',
    unmuteAudio: 'Activar audio',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    lumens: 'Lúmenes',
    tokens: 'Fichas',
    falls: 'Caídas',
    time: 'Tiempo',
    run: 'Intento',
    total: 'Total',
    best: 'Mejor',
    hint: 'Pista',
    language: 'Idioma',
    selectLanguage: 'Seleccionar idioma',
    locked: 'Bloqueado',
    current: 'Actual',
    newTag: 'Nuevo',
    on: 'Sí',
    off: 'No',
  },
  titleScreen: {
    kicker: 'Una odisea de plataformas de 2D a 4D',
    synopsis:
      'Nacido dentro de un tranquilo cuadrado en Ciudad Plana, Dot sigue a un Círculo Pulsante desde líneas 2D hacia la profundidad 3D y hasta gobernar el Continuo Soberano 4D.',
    difficultyAria: 'Dificultad',
    difficulties: {
      easy: {
        label: 'Fácil',
        description:
          'Patrullas de tinta más lentas, bordes indulgentes y los Ink-Blobs se derrotan saltando encima.',
      },
      normal: {
        label: 'Normal',
        description:
          'Velocidades y tiempos equilibrados; los Ink-Blobs se derrotan saltando encima.',
      },
      hard: {
        label: 'Difícil',
        description:
          'Patrullas rápidas, plataformas ágiles y los Ink-Blobs requieren Escudo Égida o evasión.',
      },
    },
    continueChapter: 'Continuar',
    newJourney: 'Nueva Aventura',
    startJourney: 'Iniciar Aventura',
    storyIntro: 'Prólogo',
    chapters: 'Capítulos',
    dailyQuests: 'Misiones Diarias',
    skinShop: 'Tienda',
    leaderboard: 'Clasificación',
    workshop: 'Taller',
    bossRushDaily: 'Jefes y Diario',
    controls: 'Controles',
    groupModes: 'Modos y Comunidad',
    groupProgress: 'Progreso y Ajustes',
    walletPrefix: 'Saldo',
    moveLabel: 'Mover',
    jumpLabel: 'Saltar',
    phaseLabel: 'Fase',
    hideMenu: 'Ocultar Menú',
    showMenu: 'Mostrar Menú',
    hideMenuAria: 'Ocultar menú de historia',
    showMenuAria: 'Mostrar menú de historia',
    enableTilt: 'Activar Giro',
    retryTilt: 'Reintentar Giro',
    tiltOn: 'Giro: Sí',
    tiltOff: 'Giro: No',
    phaseCobaltA: 'Fase: Cobalto A',
    phaseCopperB: 'Fase: Cobre B',
    hop: 'Saltar',
    hintReachPortal: 'Llega al Portal de Tinta para iniciar',
    hintSparksSuffix: 'chispas',
    hintSensorsBlocked: 'Sensores bloqueados · arrastra o toca el escenario',
    hintTiltActive: 'Inclina el teléfono, arrastra o toca para guiar a Dot',
    hintTiltPermission: 'Activa el giro, arrastra o toca para guiar a Dot',
    hintTouchStage: 'Arrastra o toca para guiar a Dot al Portal de Tinta',
    hintDesktopStage: 'Haz clic, arrastra o usa teclas para guiar a Dot',
  },
  hud: {
    hintTooltip: 'Mostrar u ocultar pista de ruta (H)',
    powerUps: {
      speed: { name: 'Impulso Veloz', short: 'Velocidad' },
      invincible: { name: 'Égida Invencible', short: 'Égida' },
      magnet: { name: 'Imán de Lúmenes', short: 'Imán' },
      beacon: { name: 'Bengala Radiante', short: 'Bengala' },
      feather: { name: 'Pluma Ligera', short: 'Pluma' },
      shield: { name: 'Escudo', short: 'Escudo' },
      time_dilation: { name: 'Dilatación Temporal', short: 'Cronos' },
      void_blink: { name: 'Destello del Vacío', short: 'Destello' },
    },
    gravityFloor: 'Suelo · 0°',
    gravityLeftWall: 'Pared Izq. · 90°',
    gravityCeiling: 'Techo · 180°',
    gravityRightWall: 'Pared Der. · 270°',
    legendMove: 'Mover',
    legendJump: 'Saltar / 2× Salto',
    legendPhase: 'Fase',
    legendEcho: 'Eco',
    legendInkLedge: 'Repisa Tinta',
    legendGravity: 'Gravedad',
    legendTalk: 'Hablar',
    legendRetry: 'Reintentar',
    legendHint: 'Pista',
    copper: 'Cobre',
    cobalt: 'Cobalto',
    active: 'Activo',
    wait: 'Espera',
    ready: 'Listo',
  },
  cutscenes: {
    prologue: 'Prólogo',
    epilogue: 'Epílogo Acto III',
    skip: 'Saltar',
    skipIntro: 'Saltar Intro (Esc)',
    skipEpilogue: 'Saltar Epílogo (Esc)',
    tapToAdvance: 'Toca Continuar para avanzar',
    pressToContinue: 'Pulsa Espacio / Enter para continuar',
    hopIntoCircle: 'Saltar al Círculo Pulsante',
    ascendAsSovereign: 'Ascender como Soberano',
    dragSkyMobile: 'Arrastra el cielo para rotar el eje 4D',
    dragSkyDesktop: 'Pulsa Espacio / Enter · Arrastra para rotar el eje 4D',
    introBeats: {
      intro_1: {
        speaker: 'Narrador',
        line: 'Dentro de un tranquilo cuadrado de tinta —su hogar en Ciudad Plana—, un pequeño ser 2D descansa sobre el pergamino cuando una voz invisible resuena desde la nada.',
        stageNote: 'Ciudad Plana · Plaza del Hogar',
      },
      intro_2: { speaker: 'El Creador', line: '¿Hola, Dot?' },
      intro_3: { speaker: 'Dot', line: '¿Dot?... ¿Quién anda ahí?' },
      intro_4: {
        speaker: 'El Creador',
        line: 'Sí, Dot... ¿o tienes otro nombre?',
        stageNote:
          'En plena charla, un luminoso Círculo Pulsante aparece fuera del cuadrado de Dot.',
      },
      intro_5: {
        speaker: 'Dot',
        line: 'No, no tengo nombre... ¿Qué es un nombre?',
      },
      intro_6: { speaker: 'Dot', line: '¿Con quién estoy hablando?' },
      intro_7: { speaker: 'El Creador', line: 'Puedes llamarme...' },
      intro_8: {
        speaker: 'Dot',
        line: '¡¿Qué?!',
        stageNote:
          '¡El Círculo Pulsante se lanza hacia él! Dot intenta huir de su caja, pero el círculo lo alcanza.',
      },
      intro_9: {
        speaker: 'Narrador',
        line: 'En un destello cegador, Dot es elevado desde Ciudad Plana hacia la dimensión 3D por un instante. Contempla a El Creador —una forma más allá de todo plano— antes de caer de vuelta al papel.',
        stageNote: 'Un fugaz destello de la 3.ª Dimensión',
      },
      intro_10: {
        speaker: 'Narrador',
        line: 'De regreso en Ciudad Plana, el miedo da paso al asombro. Impulsado por la curiosidad, Dot recorre cada borde de la hoja hasta reencontrarse con el Círculo Pulsante.',
        stageNote: 'Ciudad Plana · Borde de la Hoja',
      },
      intro_11: {
        speaker: 'El Creador',
        line: 'Ven, pues aquello que buscas yace más allá de tu dimensión.',
        stageNote:
          'Dot salta al Círculo Pulsante y comienza su viaje hacia la Iluminación.',
      },
    },
    finaleBeats: {
      monarch_end_1: {
        speaker: 'Narrador',
        line: 'Al cruzar la vigésima Gran Apertura, Dot deja atrás el cielo fracturado del Acto III y entra en un dominio silencioso donde los ángulos se curvan sobre un cuarto eje.',
        stageNote: 'Hiperplano Soberano · Tras Prueba 20',
      },
      monarch_end_2: {
        speaker: 'El Monarca 4D',
        line: 'Veinte pruebas de cizalla, fase y tinta fracturada, y sigues entero, pequeño punto de Ciudad Plana.',
        stageNote: 'Corte del Cuarto Eje',
      },
      monarch_end_3: {
        speaker: 'Dot',
        line: 'Al principio solo quería saber quién hablaba en mi cuadrado. Luego se abrió la profundidad y tus hipersombras cruzaron el cielo del Creador. Tenía que ver la cima.',
      },
      monarch_end_4: {
        speaker: 'El Creador',
        line: 'Dot... ¿puedes oírme a través del pliegue? Desde mi Santuario apenas vislumbro tu sombra. Has llegado más lejos de lo que pude trazar.',
        stageNote: 'Eco desde la 3.ª Dimensión',
      },
      monarch_end_5: {
        speaker: 'El Monarca 4D',
        line: 'Contempla el eje W sin temor, Dot. Las dimensiones superiores no son jaulas, sino armonías más amplias para ojos valientes.',
        stageNote: 'Despliegue del Eje W',
      },
      monarch_end_6: {
        speaker: 'Dot',
        line: '¿Entonces por qué forjar veinte pruebas implacables hasta este trono?',
      },
      monarch_end_7: {
        speaker: 'El Monarca 4D',
        line: 'Porque una línea sin templar se desgarra en el cuarto eje. Tú dominaste impulso, fase y calma: recibe el Hiperanillo del Eje W.',
        stageNote: 'Entrega del Hiperanillo',
      },
      monarch_end_8: {
        speaker: 'Dot',
        line: 'No abandonaré Ciudad Plana ni olvidaré el Santuario. Que cada Apertura permanezca unida: tinta, profundidad y esta corona de cuatro ejes.',
      },
      monarch_end_9: {
        speaker: 'Narrador',
        line: 'El Monarca 4D inclina su corona y nombra a Dot Soberano de Cuatro Ejes. Todas las dimensiones resuenan en una sola armonía.',
        stageNote: 'Soberano de Cuatro Ejes · Final',
      },
    },
  },
  transition: {
    crossing: 'Cruzando la Gran Apertura',
    foldingAway: 'El plano se pliega bajo tus pies...',
    depthAwakens: 'La profundidad despierta en torno a Dot.',
    enterThirdAxis: 'Entrar al Tercer Eje',
  },
  sanctuary: {
    meetCreator: 'Conocer al Creador 3D',
    speakAgainCreator: 'Hablar otra vez con el Creador',
    acceptNewMission: 'Aceptar Nueva Misión',
    depth3D: 'Profundidad 3D',
    slice2D: 'Vista Corte 2D',
    orbitSanctuary: 'Órbita del Santuario',
    showControls: '▴ Mostrar Controles (H)',
    hideControls: '▾ Ocultar Controles (H)',
    controlsBtn: 'Controles',
    chaptersBtn: 'Capítulos',
    dialogueBeats: [
      {
        speaker: 'El Creador',
        text: 'Bienvenido, Dot. Al fin escapaste del pergamino plano y te alzas dentro de la profundidad.',
      },
      {
        speaker: 'El Creador',
        text: 'Pero mira sobre el Santuario, Dot. Ese entramado violeta doblándose en el cielo... ni siquiera yo comprendo qué lo proyecta.',
      },
      {
        speaker: 'Dot',
        text: 'Espera... ¿ni tú lo entiendes? ¿Existe una dimensión superior a la 3D?!',
      },
      {
        speaker: 'El Creador',
        text: 'Sí. Más allá de la altura, anchura y profundidad existe una Cuarta Dimensión gobernada por el Monarca 4D.',
      },
      {
        speaker: 'El Creador',
        text: 'Acepta esta misión, Dot: cruza los quince niveles más allá de mi Santuario y descubre qué yace sobre la 3.ª dimensión.',
      },
    ],
  },
  chaptersOverlay: {
    journeyPaused: 'Aventura en Pausa',
    milestoneBadges: 'Insignias de Hito',
    noBadgesYet: 'Aún no has desbloqueado insignias.',
    resumeJourney: 'Reanudar Aventura',
    restartFromStart: 'desde el inicio',
    questsShort: 'Misiones',
    lumensShop: 'Tienda de Lúmenes',
    editControlsAndKeys: 'Editar Controles y Teclas',
    returnToTitle: 'Volver al Título',
    journeyAtlasKicker:
      'Atlas del Viaje · 12 → 3D → 15 → 20 → 25 → 12 Anomalías → 12 Singularidades',
    selectStage: 'Seleccionar Fase',
    replay4DFinale: 'Ver Final 4D',
    replayIntro: 'Ver Prólogo',
    allBadges: 'Ver Insignias',
    sanctuaryTitle: 'Santuario 3D del Creador',
    sanctuaryCardTitle: 'Santuario del Creador (3D Interactivo)',
    sanctuaryCardDesc:
      'Desbloqueado tras Acto I Nivel 12 · Encuentro con El Creador',
    enter3D: 'Entrar en 3D',
    unlockAll: 'Desbloquear Todas las Fases (Vista previa Actos I–VII)',
    allStagesUnlocked: 'Las 105 fases desbloqueadas · Actos I–VII y Santuario 3D',
    titleScreen: 'Pantalla de Título',
    earned: 'Obtenida',
    perfect: 'Perfecto',
    completePct: 'Completado',
    badgesSubtitle:
      'Supera retos de Lúmenes, dispersión de tinta y fases sin caídas.',
    unitLabels: {
      level: 'Nivel',
      trial: 'Prueba',
      domain: 'Dominio',
      anomaly: 'Anomalía',
      singularity: 'Singularidad',
      fold: 'Pliegue',
    },
    tabSanctuary: 'Santuario 3D',
    tabBadges: 'Insignias',
    actTabPrefix: 'Acto',
    sagaActs: {
      act_1: {
        actNumber: 'Acto I',
        title: 'Fuera de Ciudad Plana',
        unitLabel: 'Niveles',
        summary:
          'Guiado por mecanismos del Creador y potenciadores, Dot supera 12 niveles 2D hasta alcanzar la 3.ª Dimensión.',
        milestone: 'Culmina al conocer al Creador en el Santuario 3D',
      },
      act_2: {
        actNumber: 'Acto II',
        title: 'Más Allá de la 3.ª Dimensión',
        unitLabel: 'Niveles',
        summary:
          'El Giro: tras conocer al Creador, Dot descubre una dimensión superior y acepta 15 niveles desafiantes.',
        milestone: 'Conduce al encuentro con el Monarca 4D en el Nivel 15',
      },
      act_3: {
        actNumber: 'Acto III',
        title: 'Dominio del Monarca 4D',
        unitLabel: 'Pruebas',
        summary:
          'Más allá aguardan 20 pruebas geométricas culminando en la confrontación final del Cuarto Eje.',
        milestone: 'Culmina en el Final del Monarca 4D tras la Prueba 20',
      },
      act_4: {
        actNumber: 'Acto IV',
        title: 'Corona de los Cuatro Ejes',
        unitLabel: 'Dominios',
        summary:
          'Coronado Soberano, Dot recorre 25 dominios celestiales para sellar las Fracturas del Vacío.',
        milestone: '25 Dominios Soberanos · Continuo Primordial',
      },
      act_5: {
        actNumber: 'Acto V',
        title: 'El Margen No Escrito',
        unitLabel: 'Anomalías',
        summary:
          'El Borrado Nulo rasga grietas en la página. Los Portales Anómalos rotan la gravedad 90° por paredes y techos.',
        milestone: '12 Fases Anómalas de 90° y Batallas de Jefe',
      },
      act_6: {
        actNumber: 'Acto VI',
        title: 'El Quinto Eje',
        unitLabel: 'Singularidades',
        summary:
          'Transformando el Borrado en Revisión pura, Dot entrelaza los cinco ejes a través de 12 Singularidades.',
        milestone: '12 Singularidades Armónicas · Apoteosis del Quinto Eje',
      },
      act_7: {
        actNumber: 'Acto VII',
        title: 'El Lienzo Plegado',
        unitLabel: 'Pliegues',
        summary:
          'En el Margen del Lector, Dot pliega el pergamino mismo para unir abismos imposibles.',
        milestone: '8 Pliegues Origami · Maestro del Lienzo Plegado',
      },
    },
    completeBanners: {
      creator: {
        eyebrow: 'Acto I Completado · Nueva Misión',
        title: 'El Giro: Una Dimensión Superior al 3D',
        body: 'Tras conocer al Creador después de 12 niveles, una Cuarta Dimensión se cierne sobre el Santuario. Ahora te esperan 15 niveles crecientes.',
        primaryBtn: 'Iniciar Acto II · Nivel 1 de 15',
      },
      monarch: {
        eyebrow: 'Acto II Completado · El Monarca 4D',
        title: 'Más Allá de la 3.ª Dimensión',
        body: 'Superar 15 niveles llevó a Dot frente al Monarca 4D. Veinte Pruebas soberanas esperan tras la Hiperapertura.',
        primaryBtn: 'Iniciar Acto III · Prueba 1 de 20',
      },
      ascension: {
        eyebrow: 'Acto III Completado · Soberano Ascendido',
        title: 'Acto IV Desbloqueado · Corona de los Cuatro Ejes',
        body: 'Coronado con los Hiperanillos 4D, Dot asciende como Soberano del Cuarto Eje. Te aguardan veinticinco Dominios Soberanos.',
        primaryBtn: 'Iniciar Acto IV · Dominio 1 de 25',
      },
      sovereign_crown: {
        eyebrow: 'Acto IV Completado · Tejedor del Continuo',
        title: 'Acto V Desbloqueado · El Margen No Escrito',
        body: 'Tras armonizar los 25 Dominios, el Borrado Nulo rasga la página. Doce Anomalías de gravedad rotatoria esperan adelante.',
        primaryBtn: 'Iniciar Acto V · Anomalía 1 de 12',
      },
      unwritten_margin: {
        eyebrow: 'Acto V Completado · Margen Cruzado',
        title: 'Acto VI Desbloqueado · Hacia el Quinto Eje',
        body: 'Dominando portales de 90° y Ecos Temporales, Dot venció a Null. Doce Singularidades armónicas del Acto VI se abren ante ti.',
        primaryBtn: 'Iniciar Acto VI · Singularidad 1 de 12',
      },
      fifth_axis: {
        eyebrow: 'Acto VI Completado · Arquitecto del Quinto Eje',
        title: 'Acto VII Desbloqueado · El Lienzo Plegado',
        body: 'Tras armonizar las cinco dimensiones, Dot descubre que la página puede doblarse. Ocho Pliegues esperan en el Acto VII.',
        primaryBtn: 'Iniciar Acto VII · Pliegue 1 de 8',
      },
      folded_canvas: {
        eyebrow: 'Acto VII Completado · Maestro del Lienzo Plegado',
        title: 'Gran Apoteosis en las 105 Fases',
        body: 'Desde Ciudad Plana hasta el Lienzo Plegado, Dot ha dominado cada plano de la creación.',
        primaryBtn: 'Revisitar Santuario 3D',
      },
    },
    rewatchFinale: 'Ver Final 4D',
    continueExploring: 'Seguir Explorando',
    stayInSanctuary: 'Quedarse en Santuario 3D',
    playAgain: 'Jugar de Nuevo',
    enlightenmentTokens: 'Fichas de Iluminación',
    timeAndFalls: 'Tiempo · Caídas',
    newMilestonesUnlocked: 'Nuevas Insignias Obtenidas',
    earnedMilestoneBadges: 'Insignias de Hito Obtenidas',
    totalCountSuffix: 'Total',
  },
  shop: {
    atelierExchange: 'Intercambio del Taller',
    lumensShop: 'Tienda de Lúmenes',
    availableCurrency: 'Saldo Disponible',
    skinsTab: 'Aspectos',
    powerUpsTab: 'Potenciadores',
    activeAppearance: 'Apariencia Activa',
    previewing: 'Vista previa',
    chapterDefault: 'Predeterminado del capítulo',
    randomize: 'Aleatorio',
    endPreview: 'Fin vista previa',
    resetDot: 'Reiniciar Dot',
    resetBackground: 'Reiniciar Fondo',
    randomizeOnStart: 'Aleatorio al iniciar',
    allSkins: 'Todos',
    basicDot: 'Dot Básico',
    sovereign: 'Soberano',
    background: 'Fondo',
    act3UnlockedMsg: 'Acto III completado · Aspectos Soberanos disponibles',
    act3LockedMsg: 'Completa el Acto III para desbloquear aspectos Soberanos',
    owned: 'Obtenido',
    dotSkin: 'Aspecto de Dot',
    bgSkin: 'Aspecto de Fondo',
    preview: 'Probar',
    equippedUnequip: 'Equipado · Quitar',
    equipSkin: 'Equipar Aspecto',
    completeAct3: 'Completa Acto III',
    buy: 'Comprar',
    needMorePrefix: 'Faltan',
    needMoreSuffix: 'más',
    powerUpSatchel: 'Morral de Potenciadores',
    charge: 'Carga',
    charges: 'Cargas',
    armedOnStart: 'Activo al iniciar fase',
    none: 'Ninguno',
    clearStartingLoadout: 'Quitar inicial',
    armed: 'Equipado',
    armStart: 'Equipar al inicio',
    useNow: 'Usar ahora',
    instantCast: 'Instantáneo',
    durationLabel: 'Duración',
    hotkeyLabel: 'Tecla',
    satchel: 'Morral',
  },
  quests: {
    dailyRefraction: 'Objetivos Diarios de Refracción',
    dailyQuests: 'Misiones Diarias',
    availableCurrency: 'Saldo Disponible',
    loginStreak: 'Racha Diaria',
    day: 'Día',
    days: 'Días',
    milestoneAwardedToday: 'Bono de Racha Otorgado Hoy',
    todaysQuests: 'Misiones de Hoy',
    history: 'Historial',
    timeUntilReset: 'Reinicio en',
    resettingSoon: 'Reinicio inminente',
    finalHour: 'Última hora',
    midnightLocal: 'Medianoche local',
    openSkinShop: 'Abrir Tienda',
    completed: 'Completada',
    claimed: 'Reclamada',
  },
  leaderboard: {
    speedrunRecords: 'Récords de Velocidad',
    stageLeaderboard: 'Clasificación por Fase',
    sanctuaryLabel: 'Santuario 3D del Creador',
    watchTopReplay: 'Ver Repetición #1',
    playStagePrefix: 'Jugar',
    noTimesYet: 'Aún no hay tiempos registrados en esta fase.',
    noTimesSub: 'Completa esta fase para guardar tus 5 mejores marcas locales.',
    rank: 'Pos.',
    time: 'Tiempo',
    falls: 'Caídas',
    tokens: 'Fichas',
    date: 'Fecha',
    replay: 'Rep.',
    watch: 'Ver',
    footerNote: 'Las 5 mejores marcas se guardan localmente por fase',
    confirmClear: 'Confirmar Borrado',
    clearTimes: 'Borrar Tiempos',
    localTab: 'Top 5 Local',
    globalTab: 'Servidor Global',
    raceGhost: 'Correr vs Fantasma',
  },
  controls: {
    kickerPrefix: 'Personalización de Controles',
    title: 'Editar Controles y Teclas',
    mirrorLR: 'Invertir Izq. / Der.',
    resetLayout: 'Restablecer',
    saveNewProfile: 'Guardar Perfil',
    touchIconsTab: 'Botones Táctiles',
    keyBindingsTab: 'Teclado',
  },
  replayOverlay: {
    replayLabel: 'Repetición',
    rankPrefix: 'Puesto #',
    backToLeaderboard: 'Volver a Clasificación',
    play: 'Reproducir',
    pause: 'Pausar',
    replayBtn: 'Repetir',
    fallsUnit: 'caídas',
    ptsUnit: 'pts',
  },
  toasts: {
    newBest: 'Nuevo Récord',
    stageClear: 'Completado',
    leaderboardBtn: 'Clasificación',
    milestoneBadgeUnlocked: 'Insignia Desbloqueada',
    viewBadges: 'Ver Insignias',
    dailyQuestComplete: 'Misión Diaria Completa',
    viewQuests: 'Ver Misiones',
    loginStreakMilestone: 'Hito de Racha Diaria',
    consecutiveDays: 'Días Consecutivos',
    progressGuard: 'Guardia de Progreso:',
    tamperMessage:
      'Se eliminaron Lúmenes o inventario no verificados para proteger tu partida.',
    dismiss: 'Cerrar',
  },
  photoMode: {
    title: 'Modo Foto',
    pauseBtn: 'Modo Foto',
    hint3D: 'Arrastra para orbitar · Rueda para zoom',
    hint2D: 'Escena congelada · Ajusta filtro y zoom',
    filtersLabel: 'Filtro fotográfico',
    filterOriginal: 'Original',
    filterVintageInk: 'Tinta Vintage',
    filterChromatic: 'Cromático',
    filterInkPrism: 'Tinta + Prisma',
    intensityLabel: 'Intensidad',
    vignetteLabel: 'Viñeta',
    zoomLabel: 'Zoom',
    stampLabel: 'Sello de Fase',
    captureBtn: 'Capturar',
    hideUi: 'Ocultar UI',
    showUi: 'Mostrar UI',
    resetView: 'Reiniciar Vista',
    backToPause: 'Volver a Pausa',
    saveLatest: 'Guardar PNG',
    collapseControls: 'Ocultar Panel',
    expandControls: 'Ajustes de Foto',
    previewTitle: 'Momento Capturado',
    deleteShot: 'Eliminar',
    copyImage: 'Copiar Imagen',
    copied: '¡Copiado!',
    downloadPng: 'Descargar PNG',
  },
};

const FR: TranslationBundle = {
  common: {
    appTitle: 'Dot Ascension',
    close: 'Fermer',
    done: 'Terminé',
    cancel: 'Annuler',
    continueLabel: 'Continuer',
    play: 'Jouer',
    paused: 'En pause',
    pause: 'Pause',
    resume: 'Reprendre',
    soundOn: 'Son Activé',
    muted: 'Muet',
    muteAudio: 'Couper le son',
    unmuteAudio: 'Activer le son',
    mute: 'Muet',
    unmute: 'Son',
    lumens: 'Lumens',
    tokens: 'Jetons',
    falls: 'Chutes',
    time: 'Temps',
    run: 'Essai',
    total: 'Total',
    best: 'Record',
    hint: 'Indice',
    language: 'Langue',
    selectLanguage: 'Choisir la langue',
    locked: 'Verrouillé',
    current: 'Actuel',
    newTag: 'Nouveau',
    on: 'Oui',
    off: 'Non',
  },
  titleScreen: {
    kicker: 'Une odyssée de plateforme de la 2D à la 4D',
    synopsis:
      'Né dans un carré paisible de Ville-Plate, Dot suit un Cercle Pulsant des lignes 2D vers la profondeur 3D jusqu’au Continuum Souverain 4D.',
    difficultyAria: 'Difficulté',
    difficulties: {
      easy: {
        label: 'Facile',
        description:
          'Patrouilles d’encre plus lentes, rebords tolérants et Ink-Blobs vaincus par saut.',
      },
      normal: {
        label: 'Normal',
        description:
          'Vitesse et rythme équilibrés ; les Ink-Blobs sont vaincus en sautant dessus.',
      },
      hard: {
        label: 'Difficile',
        description:
          'Patrouilles rapides, plateformes vives et les Ink-Blobs exigent l’Égide ou l’esquive.',
      },
    },
    continueChapter: 'Continuer',
    newJourney: 'Nouveau Voyage',
    startJourney: 'Commencer',
    storyIntro: 'Prologue',
    chapters: 'Chapitres',
    dailyQuests: 'Quêtes du Jour',
    skinShop: 'Boutique',
    leaderboard: 'Classement',
    workshop: 'Atelier',
    bossRushDaily: 'Boss & Défi',
    controls: 'Contrôles',
    groupModes: 'Modes et Communauté',
    groupProgress: 'Progrès et Réglages',
    walletPrefix: 'Solde',
    moveLabel: 'Bouger',
    jumpLabel: 'Sauter',
    phaseLabel: 'Phase',
    hideMenu: 'Masquer Menu',
    showMenu: 'Afficher Menu',
    hideMenuAria: 'Masquer le menu du récit',
    showMenuAria: 'Afficher le menu du récit',
    enableTilt: 'Activer Inclinaison',
    retryTilt: 'Réessayer Inclinaison',
    tiltOn: 'Inclinaison : Oui',
    tiltOff: 'Inclinaison : Non',
    phaseCobaltA: 'Phase : Cobalt A',
    phaseCopperB: 'Phase : Cuivre B',
    hop: 'Saut',
    hintReachPortal: 'Atteignez le Portail d’Encre pour lancer',
    hintSparksSuffix: 'étincelles',
    hintSensorsBlocked: 'Capteurs bloqués · glissez ou touchez la scène',
    hintTiltActive: 'Inclinez, glissez ou touchez pour guider Dot',
    hintTiltPermission: 'Activez l’inclinaison, glissez ou touchez pour guider Dot',
    hintTouchStage: 'Glissez ou touchez pour guider Dot vers le Portail',
    hintDesktopStage: 'Cliquez, glissez ou utilisez les touches pour guider Dot',
  },
  hud: {
    hintTooltip: 'Afficher ou masquer l’indice (H)',
    powerUps: {
      speed: { name: 'Poussée Véloce', short: 'Vitesse' },
      invincible: { name: 'Égide Invincible', short: 'Égide' },
      magnet: { name: 'Aimant à Lumens', short: 'Aimant' },
      beacon: { name: 'Éclat Radieux', short: 'Éclat' },
      feather: { name: 'Dérive Plume', short: 'Plume' },
      shield: { name: 'Bouclier', short: 'Bouclier' },
      time_dilation: { name: 'Dilatation Temporelle', short: 'Chrono' },
      void_blink: { name: 'Saut du Vide', short: 'Saut Vide' },
    },
    gravityFloor: 'Sol · 0°',
    gravityLeftWall: 'Mur Gauche · 90°',
    gravityCeiling: 'Plafond · 180°',
    gravityRightWall: 'Mur Droit · 270°',
    legendMove: 'Bouger',
    legendJump: 'Saut / 2× Saut',
    legendPhase: 'Phase',
    legendEcho: 'Écho',
    legendInkLedge: 'Corniche d’Encre',
    legendGravity: 'Gravité',
    legendTalk: 'Parler',
    legendRetry: 'Réessayer',
    legendHint: 'Indice',
    copper: 'Cuivre',
    cobalt: 'Cobalt',
    active: 'Actif',
    wait: 'Attente',
    ready: 'Prêt',
  },
  cutscenes: {
    prologue: 'Prologue',
    epilogue: 'Épilogue Acte III',
    skip: 'Passer',
    skipIntro: 'Passer l’Intro (Échap)',
    skipEpilogue: 'Passer l’Épilogue (Échap)',
    tapToAdvance: 'Touchez Continuer pour avancer',
    pressToContinue: 'Appuyez sur Espace / Entrée pour continuer',
    hopIntoCircle: 'Entrer dans le Cercle Pulsant',
    ascendAsSovereign: 'S’élever en Souverain',
    dragSkyMobile: 'Glissez le ciel pour incliner l’axe 4D',
    dragSkyDesktop: 'Espace / Entrée · Glissez le ciel pour incliner l’axe 4D',
    introBeats: {
      intro_1: {
        speaker: 'Narrateur',
        line: 'Dans un carré d’encre paisible — sa maison à Ville-Plate — un petit être 2D repose sur le parchemin lorsqu’une voix invisible résonne de nulle part.',
        stageNote: 'Ville-Plate · Carré Natal',
      },
      intro_2: { speaker: 'Le Créateur', line: 'Bonjour, Dot ?' },
      intro_3: { speaker: 'Dot', line: 'Dot ?... Qui est là ?' },
      intro_4: {
        speaker: 'Le Créateur',
        line: 'Oui, Dot — ou portes-tu un autre nom ?',
        stageNote:
          'Au fil de l’échange, un Cercle Pulsant lumineux apparaît hors du carré.',
      },
      intro_5: {
        speaker: 'Dot',
        line: 'Non, je n’ai pas de nom... Qu’est-ce qu’un nom ?',
      },
      intro_6: { speaker: 'Dot', line: 'À qui suis-je en train de parler ?' },
      intro_7: { speaker: 'Le Créateur', line: 'Tu peux m’appeler...' },
      intro_8: {
        speaker: 'Dot',
        line: 'Quoi ?!',
        stageNote:
          'Le Cercle Pulsant fond sur lui ! Dot tente de fuir sa boîte, mais le cercle le rattrape.',
      },
      intro_9: {
        speaker: 'Narrateur',
        line: 'Dans un éclair aveuglant, Dot est arraché à Ville-Plate vers la 3D l’espace d’un souffle. Il aperçoit Le Créateur avant de retomber sur la feuille.',
        stageNote: 'Un bref aperçu de la 3e Dimension',
      },
      intro_10: {
        speaker: 'Narrateur',
        line: 'De retour à Ville-Plate, la peur cède à l’émerveillement. Poussé par la curiosité, Dot explore chaque bord jusqu’à retrouver le Cercle Pulsant.',
        stageNote: 'Ville-Plate · Bord de la Feuille',
      },
      intro_11: {
        speaker: 'Le Créateur',
        line: 'Avance, car ce que tu cherches se trouve au-delà de ta dimension.',
        stageNote:
          'Dot bondit dans le Cercle Pulsant et commence son voyage vers l’Éveil.',
      },
    },
    finaleBeats: {
      monarch_end_1: {
        speaker: 'Narrateur',
        line: 'En sortant de la vingtième Grande Ouverture, Dot laisse l’Acte III derrière lui pour un espace silencieux où les angles se plient selon un quatrième axe.',
        stageNote: 'Hyperplan Souverain · Au-delà de l’Épreuve 20',
      },
      monarch_end_2: {
        speaker: 'Le Monarque 4D',
        line: 'Vingt épreuves de cisaillement, de phase et d’encre brisée — et tu te tiens toujours intact, petit point de Ville-Plate.',
        stageNote: 'Cour du Quatrième Axe',
      },
      monarch_end_3: {
        speaker: 'Dot',
        line: 'Au départ je voulais juste savoir qui me parlait. Puis la profondeur s’est ouverte et vos hyper-ombres ont traversé le ciel du Créateur.',
      },
      monarch_end_4: {
        speaker: 'Le Créateur',
        line: 'Dot... m’entends-tu à travers le pli ? Depuis mon Sanctuaire je ne perçois que ton ombre. Tu as marché plus loin que mes cartes.',
        stageNote: 'Écho de la 3e Dimension',
      },
      monarch_end_5: {
        speaker: 'Le Monarque 4D',
        line: 'Regarde l’axe W sans crainte, Dot. Les dimensions supérieures ne sont pas des prisons, mais de plus vastes harmonies.',
        stageNote: 'Déploiement de l’Axe W',
      },
      monarch_end_6: {
        speaker: 'Dot',
        line: 'Alors pourquoi dresser vingt épreuves impitoyables jusqu’à ce trône ?',
      },
      monarch_end_7: {
        speaker: 'Le Monarque 4D',
        line: 'Parce qu’une ligne fragile se déchire sous le quatrième axe. Mais tu as maîtrisé vitesse, phase et calme : reçois l’Hyper-Anneau W.',
        stageNote: 'Remise de l’Hyper-Anneau',
      },
      monarch_end_8: {
        speaker: 'Dot',
        line: 'Je n’oublierai ni Ville-Plate ni le Sanctuaire du Créateur. Que chaque Ouverture reste unie sous cette couronne à quatre axes.',
      },
      monarch_end_9: {
        speaker: 'Narrateur',
        line: 'Le Monarque 4D incline sa couronne et nomme Dot Souverain des Quatre Axes. Toutes les dimensions s’alignent à l’unisson.',
        stageNote: 'Souverain des Quatre Axes · Final',
      },
    },
  },
  transition: {
    crossing: 'Traversée de la Grande Ouverture',
    foldingAway: 'Le plan plat se replie...',
    depthAwakens: 'La profondeur s’éveille autour de Dot.',
    enterThirdAxis: 'Entrer dans le Troisième Axe',
  },
  sanctuary: {
    meetCreator: 'Rencontrer le Créateur 3D',
    speakAgainCreator: 'Parler encore au Créateur',
    acceptNewMission: 'Accepter la Nouvelle Mission',
    depth3D: 'Profondeur 3D',
    slice2D: 'Vue Coupe 2D',
    orbitSanctuary: 'Orbite du Sanctuaire',
    showControls: '▴ Afficher Contrôles (H)',
    hideControls: '▾ Masquer Contrôles (H)',
    controlsBtn: 'Contrôles',
    chaptersBtn: 'Chapitres',
    dialogueBeats: [
      {
        speaker: 'Le Créateur',
        text: 'Bienvenue, Dot. Te voici enfin libéré du parchemin plat, debout au cœur de la profondeur.',
      },
      {
        speaker: 'Le Créateur',
        text: 'Pourtant regarde au-dessus du Sanctuaire : ce treillis violet qui fend le ciel, même moi je n’en comprends pas la source.',
      },
      {
        speaker: 'Dot',
        text: 'Attendez... même vous ? Il existerait une dimension supérieure à la 3D ?!',
      },
      {
        speaker: 'Le Créateur',
        text: 'Oui. Au-delà de la hauteur, largeur et profondeur s’étend une Quatrième Dimension gouvernée par le Monarque 4D.',
      },
      {
        speaker: 'Le Créateur',
        text: 'Accepte cette mission, Dot : franchis les quinze niveaux devant toi et découvre ce qui dépasse la 3e dimension.',
      },
    ],
  },
  chaptersOverlay: {
    journeyPaused: 'Voyage en Pause',
    milestoneBadges: 'Badges d’Étape',
    noBadgesYet: 'Aucun badge débloqué pour l’instant.',
    resumeJourney: 'Reprendre le Voyage',
    restartFromStart: 'depuis le début',
    questsShort: 'Quêtes',
    lumensShop: 'Boutique Lumens',
    editControlsAndKeys: 'Configurer Touches & Icônes',
    returnToTitle: 'Écran Titre',
    journeyAtlasKicker:
      'Atlas du Voyage · 12 → 3D → 15 → 20 → 25 → 12 Anomalies → 12 Singularités',
    selectStage: 'Choisir une Étape',
    replay4DFinale: 'Revoir Final 4D',
    replayIntro: 'Revoir Intro',
    allBadges: 'Tous les Badges',
    sanctuaryTitle: 'Sanctuaire 3D du Créateur',
    sanctuaryCardTitle: 'Sanctuaire du Créateur (3D Interactif)',
    sanctuaryCardDesc:
      'Atteint après Acte I Niveau 12 · Rencontre avec Le Créateur',
    enter3D: 'Entrer en 3D',
    unlockAll: 'Tout Débloquer (Aperçu Actes I–VII & 3D)',
    allStagesUnlocked: '105 Étapes Débloquées · Actes I–VII & Sanctuaire 3D',
    titleScreen: 'Écran Titre',
    earned: 'Obtenu',
    perfect: 'Parfait',
    completePct: 'Complété',
    badgesSubtitle:
      'Accomplissez des exploits de Lumens, d’encre et de parcours sans chute.',
    unitLabels: {
      level: 'Niveau',
      trial: 'Épreuve',
      domain: 'Domaine',
      anomaly: 'Anomalie',
      singularity: 'Singularité',
      fold: 'Pli',
    },
    tabSanctuary: 'Sanctuaire 3D',
    tabBadges: 'Badges',
    actTabPrefix: 'Acte',
    sagaActs: {
      act_1: {
        actNumber: 'Acte I',
        title: 'Hors de Ville-Plate',
        unitLabel: 'Niveaux',
        summary:
          'Guidé par le Créateur, Dot traverse 12 niveaux 2D croissants pour atteindre la 3e Dimension.',
        milestone: 'Culmine à la rencontre du Créateur dans le Sanctuaire 3D',
      },
      act_2: {
        actNumber: 'Acte II',
        title: 'Au-delà de la 3e Dimension',
        unitLabel: 'Niveaux',
        summary:
          'Le Tournant : Dot découvre une dimension supérieure et relève 15 nouveaux niveaux.',
        milestone: 'Mène face au Monarque 4D au Niveau 15',
      },
      act_3: {
        actNumber: 'Acte III',
        title: 'Domaine du Monarque 4D',
        unitLabel: 'Épreuves',
        summary:
          '20 épreuves géométriques mènent au dénouement final à travers le Quatrième Axe.',
        milestone: 'Culmine dans le Final du Monarque 4D après l’Épreuve 20',
      },
      act_4: {
        actNumber: 'Acte IV',
        title: 'Couronne des Quatre Axes',
        unitLabel: 'Domaines',
        summary:
          'Couronné Souverain, Dot parcourt 25 domaines célestes pour réparer les Fractures du Vide.',
        milestone: '25 Domaines Souverains · Continuum Primordial',
      },
      act_5: {
        actNumber: 'Acte V',
        title: 'La Marge Non Écrite',
        unitLabel: 'Anomalies',
        summary:
          'L’Effacement Nul déchire la page. Les Portails font pivoter la gravité de 90° sur murs et plafonds.',
        milestone: '12 Étapes Anomales à 90° & Combats de Boss',
      },
      act_6: {
        actNumber: 'Acte VI',
        title: 'Le Cinquième Axe',
        unitLabel: 'Singularités',
        summary:
          'Changeant l’Effacement en Révision pure, Dot tisse les cinq axes à travers 12 Singularités.',
        milestone: '12 Singularités Harmoniques · Apothéose',
      },
      act_7: {
        actNumber: 'Acte VII',
        title: 'La Toile Pliée',
        unitLabel: 'Plis',
        summary:
          'Dans la Marge du Lecteur, Dot plie le parchemin lui-même pour réunir les gouffres.',
        milestone: '8 Plis Origami · Maître de la Toile Pliée',
      },
    },
    completeBanners: {
      creator: {
        eyebrow: 'Acte I Terminé · Nouvelle Mission',
        title: 'Le Tournant : Une Dimension Plus Haute que la 3D',
        body: 'Rencontrer Le Créateur révèle une Quatrième Dimension qui dépasse même son entendement. Quinze niveaux vous attendent.',
        primaryBtn: 'Lancer Acte II · Niveau 1 / 15',
      },
      monarch: {
        eyebrow: 'Acte II Terminé · Le Monarque 4D',
        title: 'Au-delà de la 3e Dimension',
        body: 'Les 15 niveaux mènent face au Monarque 4D. Vingt Épreuves souveraines attendent au-delà.',
        primaryBtn: 'Lancer Acte III · Épreuve 1 / 20',
      },
      ascension: {
        eyebrow: 'Acte III Terminé · Souverain Couronné',
        title: 'Acte IV Débloqué · Couronne des Quatre Axes',
        body: 'Couronné des Hyper-Anneaux 4D, Dot devient Souverain du Quatrième Axe. Vingt-cinq Domaines s’ouvrent.',
        primaryBtn: 'Lancer Acte IV · Domaine 1 / 25',
      },
      sovereign_crown: {
        eyebrow: 'Acte IV Terminé · Tisserand du Continuum',
        title: 'Acte V Débloqué · La Marge Non Écrite',
        body: 'L’Effacement Nul déchire la page. Douze étapes de gravité à 90° vous attendent désormais.',
        primaryBtn: 'Lancer Acte V · Anomalie 1 / 12',
      },
      unwritten_margin: {
        eyebrow: 'Acte V Terminé · Marge Franchie',
        title: 'Acte VI Débloqué · Vers le Cinquième Axe',
        body: 'Dot a vaincu Null grâce aux Échos Temporels. Douze Singularités harmoniques s’ouvrent maintenant.',
        primaryBtn: 'Lancer Acte VI · Singularité 1 / 12',
      },
      fifth_axis: {
        eyebrow: 'Acte VI Terminé · Architecte du Cinquième Axe',
        title: 'Acte VII Débloqué · La Toile Pliée',
        body: 'Après avoir harmonisé les cinq dimensions, Dot découvre que la page peut se plier. Huit Plis s’ouvrent dans l’Acte VII.',
        primaryBtn: 'Lancer Acte VII · Pli 1 / 8',
      },
      folded_canvas: {
        eyebrow: 'Acte VII Terminé · Maître de la Toile Pliée',
        title: 'Grande Apothéose sur les 105 Étapes',
        body: 'De Ville-Plate jusqu’à la Toile Pliée, Dot a maîtrisé chaque plan de la création.',
        primaryBtn: 'Revisiter Sanctuaire 3D',
      },
    },
    rewatchFinale: 'Revoir Final 4D',
    continueExploring: 'Continuer à Explorer',
    stayInSanctuary: 'Rester au Sanctuaire 3D',
    playAgain: 'Rejouer',
    enlightenmentTokens: 'Jetons d’Éveil',
    timeAndFalls: 'Temps · Chutes',
    newMilestonesUnlocked: 'Nouveaux Badges Débloqués',
    earnedMilestoneBadges: 'Badges d’Étape Obtenus',
    totalCountSuffix: 'Total',
  },
  shop: {
    atelierExchange: 'Échange de l’Atelier',
    lumensShop: 'Boutique de Lumens',
    availableCurrency: 'Solde Disponible',
    skinsTab: 'Apparences',
    powerUpsTab: 'Bonus',
    activeAppearance: 'Apparence Active',
    previewing: 'Aperçu',
    chapterDefault: 'Défaut du chapitre',
    randomize: 'Aléatoire',
    endPreview: 'Fin aperçu',
    resetDot: 'Réinit. Dot',
    resetBackground: 'Réinit. Fond',
    randomizeOnStart: 'Aléatoire au départ',
    allSkins: 'Tout',
    basicDot: 'Dot Classique',
    sovereign: 'Souverain',
    background: 'Décor',
    act3UnlockedMsg: 'Acte III terminé · Apparences Souveraines débloquées',
    act3LockedMsg: 'Terminez l’Acte III pour débloquer les apparences Souveraines',
    owned: 'Acquis',
    dotSkin: 'Apparence Dot',
    bgSkin: 'Décor',
    preview: 'Aperçu',
    equippedUnequip: 'Équipé · Retirer',
    equipSkin: 'Équiper',
    completeAct3: 'Terminez l’Acte III',
    buy: 'Acheter',
    needMorePrefix: 'Manque',
    needMoreSuffix: 'de plus',
    powerUpSatchel: 'Sacoche de Bonus',
    charge: 'Charge',
    charges: 'Charges',
    armedOnStart: 'Activé au départ',
    none: 'Aucun',
    clearStartingLoadout: 'Retirer départ',
    armed: 'Prêt',
    armStart: 'Équiper départ',
    useNow: 'Utiliser',
    instantCast: 'Instantané',
    durationLabel: 'Durée',
    hotkeyLabel: 'Touche',
    satchel: 'Sacoche',
  },
  quests: {
    dailyRefraction: 'Objectifs Quotidiens de Réfraction',
    dailyQuests: 'Quêtes du Jour',
    availableCurrency: 'Solde Disponible',
    loginStreak: 'Série de Connexion',
    day: 'Jour',
    days: 'Jours',
    milestoneAwardedToday: 'Bonus de Série Reçu Aujourd’hui',
    todaysQuests: 'Quêtes du Jour',
    history: 'Historique',
    timeUntilReset: 'Réinitialisation dans',
    resettingSoon: 'Imminente',
    finalHour: 'Dernière heure',
    midnightLocal: 'Minuit local',
    openSkinShop: 'Ouvrir Boutique',
    completed: 'Terminée',
    claimed: 'Réclamée',
  },
  leaderboard: {
    speedrunRecords: 'Records de Vitesse',
    stageLeaderboard: 'Classement d’Étape',
    sanctuaryLabel: 'Sanctuaire 3D du Créateur',
    watchTopReplay: 'Voir Replay #1',
    playStagePrefix: 'Jouer',
    noTimesYet: 'Aucun temps enregistré pour cette étape.',
    noTimesSub: 'Terminez cette étape pour enregistrer vos 5 meilleurs temps.',
    rank: 'Rang',
    time: 'Temps',
    falls: 'Chutes',
    tokens: 'Jetons',
    date: 'Date',
    replay: 'Replay',
    watch: 'Voir',
    footerNote: 'Top 5 des meilleurs temps enregistrés localement',
    confirmClear: 'Confirmer',
    clearTimes: 'Effacer les Temps',
    localTab: 'Top 5 Local',
    globalTab: 'Serveur Global',
    raceGhost: 'Défier Fantôme',
  },
  controls: {
    kickerPrefix: 'Personnalisation des Entrées',
    title: 'Configurer Touches & Icônes',
    mirrorLR: 'Inverser G / D',
    resetLayout: 'Réinitialiser',
    saveNewProfile: 'Nouveau Profil',
    touchIconsTab: 'Icônes Tactiles',
    keyBindingsTab: 'Raccourcis Clavier',
  },
  replayOverlay: {
    replayLabel: 'Replay',
    rankPrefix: 'Rang #',
    backToLeaderboard: 'Retour Classement',
    play: 'Lecture',
    pause: 'Pause',
    replayBtn: 'Rejouer',
    fallsUnit: 'chutes',
    ptsUnit: 'pts',
  },
  toasts: {
    newBest: 'Nouveau Record',
    stageClear: 'Terminé',
    leaderboardBtn: 'Classement',
    milestoneBadgeUnlocked: 'Badge Débloqué',
    viewBadges: 'Voir Badges',
    dailyQuestComplete: 'Quête Terminée',
    viewQuests: 'Voir Quêtes',
    loginStreakMilestone: 'Série Quotidienne',
    consecutiveDays: 'Jours Consécutifs',
    progressGuard: 'Protection :',
    tamperMessage:
      'Des Lumens ou objets non vérifiés ont été retirés pour protéger votre sauvegarde.',
    dismiss: 'Fermer',
  },
  photoMode: {
    title: 'Mode Photo',
    pauseBtn: 'Mode Photo',
    hint3D: 'Glisser pour pivoter · Molette pour zoomer',
    hint2D: 'Image figée · Réglez filtre et zoom',
    filtersLabel: 'Filtre Photo',
    filterOriginal: 'Original',
    filterVintageInk: 'Encre Vintage',
    filterChromatic: 'Chromatique',
    filterInkPrism: 'Encre + Prisme',
    intensityLabel: 'Intensité',
    vignetteLabel: 'Vignettage',
    zoomLabel: 'Zoom',
    stampLabel: 'Cachet d’étape',
    captureBtn: 'Capturer',
    hideUi: 'Masquer UI',
    showUi: 'Afficher UI',
    resetView: 'Réinitialiser',
    backToPause: 'Retour Pause',
    saveLatest: 'Enregistrer PNG',
    collapseControls: 'Masquer Panneau',
    expandControls: 'Outils Photo',
    previewTitle: 'Instant Capturé',
    deleteShot: 'Supprimer',
    copyImage: 'Copier l’image',
    copied: 'Copié !',
    downloadPng: 'Télécharger PNG',
  },
};

const DE: TranslationBundle = {
  common: {
    appTitle: 'Dot Ascension',
    close: 'Schließen',
    done: 'Fertig',
    cancel: 'Abbrechen',
    continueLabel: 'Weiter',
    play: 'Spielen',
    paused: 'Pausiert',
    pause: 'Pause',
    resume: 'Fortsetzen',
    soundOn: 'Ton An',
    muted: 'Stumm',
    muteAudio: 'Ton ausschalten',
    unmuteAudio: 'Ton einschalten',
    mute: 'Stumm',
    unmute: 'Ton An',
    lumens: 'Lumen',
    tokens: 'Token',
    falls: 'Stürze',
    time: 'Zeit',
    run: 'Lauf',
    total: 'Gesamt',
    best: 'Bestzeit',
    hint: 'Hinweis',
    language: 'Sprache',
    selectLanguage: 'Sprache wählen',
    locked: 'Gesperrt',
    current: 'Aktiv',
    newTag: 'Neu',
    on: 'An',
    off: 'Aus',
  },
  titleScreen: {
    kicker: 'Eine 2D-zu-4D-Plattform-Odyssee',
    synopsis:
      'Geboren in einem stillen Quadrat in Flachstadt folgt Dot einem Pulsierenden Kreis aus 2D-Linien in 3D-Tiefe bis zum 4D-Souverän-Kontinuum.',
    difficultyAria: 'Schwierigkeit',
    difficulties: {
      easy: {
        label: 'Leicht',
        description:
          'Langsamere Tinten-Patrouillen, großzügige Kanten und Ink-Blobs lassen sich durch Draufspringen besiegen.',
      },
      normal: {
        label: 'Normal',
        description:
          'Ausgewogene Geschwindigkeit und Timing; Ink-Blobs lassen sich durch Draufspringen besiegen.',
      },
      hard: {
        label: 'Schwer',
        description:
          'Schnelle Patrouillen und flinke Plattformen; Ink-Blobs erfordern Ägide oder Ausweichen.',
      },
    },
    continueChapter: 'Fortsetzen',
    newJourney: 'Neue Reise',
    startJourney: 'Reise Starten',
    storyIntro: 'Prolog',
    chapters: 'Kapitel',
    dailyQuests: 'Tagesquests',
    skinShop: 'Shop',
    leaderboard: 'Bestenliste',
    workshop: 'Werkstatt',
    bossRushDaily: 'Boss-Rush & Tag',
    controls: 'Steuerung',
    groupModes: 'Modi & Community',
    groupProgress: 'Fortschritt & Setup',
    walletPrefix: 'Guthaben',
    moveLabel: 'Bewegen',
    jumpLabel: 'Springen',
    phaseLabel: 'Phase',
    hideMenu: 'Menü aus',
    showMenu: 'Menü ein',
    hideMenuAria: 'Story-Menü ausblenden',
    showMenuAria: 'Story-Menü einblenden',
    enableTilt: 'Neigung an',
    retryTilt: 'Neigung testen',
    tiltOn: 'Neigung: An',
    tiltOff: 'Neigung: Aus',
    phaseCobaltA: 'Phase: Kobalt A',
    phaseCopperB: 'Phase: Kupfer B',
    hop: 'Hüpfen',
    hintReachPortal: 'Erreiche das Tinten-Portal zum Starten',
    hintSparksSuffix: 'Funken',
    hintSensorsBlocked: 'Sensoren blockiert · ziehen oder tippen zum Steuern',
    hintTiltActive: 'Gerät neigen, ziehen oder tippen, um Dot zu steuern',
    hintTiltPermission: 'Neigung aktivieren, ziehen oder tippen zum Steuern',
    hintTouchStage: 'Ziehen oder tippen, um Dot ins Tinten-Portal zu lenken',
    hintDesktopStage: 'Klicken, ziehen oder Tasten nutzen, um Dot zu steuern',
  },
  hud: {
    hintTooltip: 'Pfad-Hinweis umschalten (H)',
    powerUps: {
      speed: { name: 'Temposchub', short: 'Tempo' },
      invincible: { name: 'Ägide-Schutz', short: 'Ägide' },
      magnet: { name: 'Lumen-Magnet', short: 'Magnet' },
      beacon: { name: 'Strahlenlicht', short: 'Licht' },
      feather: { name: 'Federgleiten', short: 'Feder' },
      shield: { name: 'Schild', short: 'Schild' },
      time_dilation: { name: 'Zeitdehnung', short: 'Zeit' },
      void_blink: { name: 'Leerensprung', short: 'Blink' },
    },
    gravityFloor: 'Boden · 0°',
    gravityLeftWall: 'Linke Wand · 90°',
    gravityCeiling: 'Decke · 180°',
    gravityRightWall: 'Rechte Wand · 270°',
    legendMove: 'Bewegen',
    legendJump: 'Sprung / 2× Sprung',
    legendPhase: 'Phase',
    legendEcho: 'Echo',
    legendInkLedge: 'Tintensteg',
    legendGravity: 'Schwerkraft',
    legendTalk: 'Reden',
    legendRetry: 'Neustart',
    legendHint: 'Hinweis',
    copper: 'Kupfer',
    cobalt: 'Kobalt',
    active: 'Aktiv',
    wait: 'Warten',
    ready: 'Bereit',
  },
  cutscenes: {
    prologue: 'Prolog',
    epilogue: 'Akt III Epilog',
    skip: 'Überspr.',
    skipIntro: 'Intro überspringen (Esc)',
    skipEpilogue: 'Epilog überspringen (Esc)',
    tapToAdvance: 'Zum Fortfahren Weiter tippen',
    pressToContinue: 'Leertaste / Enter zum Fortfahren',
    hopIntoCircle: 'In den Pulsierenden Kreis springen',
    ascendAsSovereign: 'Als Souverän aufsteigen',
    dragSkyMobile: 'Himmel ziehen, um 4D-Achse zu kippen',
    dragSkyDesktop: 'Leertaste / Enter · Himmel ziehen für 4D-Achse',
    introBeats: {
      intro_1: {
        speaker: 'Erzähler',
        line: 'In einem ruhigen Tintenquadrat — seinem Zuhause in Flachstadt — ruht ein kleines 2D-Wesen auf dem Pergament, als eine unsichtbare Stimme aus dem Nichts erklingt.',
        stageNote: 'Flachstadt · Heimatquadrat',
      },
      intro_2: { speaker: 'Der Schöpfer', line: 'Hallo, Dot?' },
      intro_3: { speaker: 'Dot', line: 'Dot?... Wer ist da?' },
      intro_4: {
        speaker: 'Der Schöpfer',
        line: 'Ja, Dot — oder hast du einen Namen?',
        stageNote:
          'Während des Gesprächs erscheint ein leuchtender Pulsierender Kreis vor dem Quadrat.',
      },
      intro_5: {
        speaker: 'Dot',
        line: 'Nein, ich habe keinen Namen... Was ist ein Name?',
      },
      intro_6: { speaker: 'Dot', line: 'Mit wem spreche ich?' },
      intro_7: { speaker: 'Der Schöpfer', line: 'Du kannst mich nennen...' },
      intro_8: {
        speaker: 'Dot',
        line: 'Was?!',
        stageNote:
          'Der Pulsierende Kreis rast auf ihn zu! Dot versucht zu fliehen, doch der Kreis holt ihn ein.',
      },
      intro_9: {
        speaker: 'Erzähler',
        line: 'In einem grellen Blitz wird Dot für einen atemlosen Moment aus Flachstadt in die 3D-Welt gezogen und erblickt den Schöpfer, ehe er zurück aufs Blatt sinkt.',
        stageNote: 'Ein flüchtiger Blick in die 3. Dimension',
      },
      intro_10: {
        speaker: 'Erzähler',
        line: 'Zurück in Flachstadt weicht Angst dem Staunen. Voller Neugier sucht Dot jeden Rand des Blattes ab — bis er den Pulsierenden Kreis wiederfindet.',
        stageNote: 'Flachstadt · Rand der Heimat',
      },
      intro_11: {
        speaker: 'Der Schöpfer',
        line: 'Tritt vor, denn was du suchst, liegt jenseits deiner Dimension.',
        stageNote:
          'Dot springt in den Pulsierenden Kreis — seine Reise zur Erleuchtung beginnt.',
      },
    },
    finaleBeats: {
      monarch_end_1: {
        speaker: 'Erzähler',
        line: 'Aus der zwanzigsten Großen Öffnung tretend lässt Dot Akt III hinter sich und betritt einen stillen Raum, in dem Winkel entlang einer vierten Achse biegen.',
        stageNote: 'Souveräne Hyperebene · Nach Prüfung 20',
      },
      monarch_end_2: {
        speaker: 'Der 4D-Monarch',
        line: 'Zwanzig Prüfungen aus Scherung, Phase und zerrissener Tinte — und noch immer stehst du ganz, kleiner Punkt aus Flachstadt.',
        stageNote: 'Hof der Vierten Achse',
      },
      monarch_end_3: {
        speaker: 'Dot',
        line: 'Erst wollte ich nur wissen, wer in meinem Quadrat sprach. Dann öffnete sich Tiefe, und deine Hyperschatten kreuzten den Himmel des Schöpfers.',
      },
      monarch_end_4: {
        speaker: 'Der Schöpfer',
        line: 'Dot... hörst du mich durch die Falte? Vom Sanktuarium aus sehe ich nur deinen Schatten. Du bist weiter gewandert, als ich je kartieren konnte.',
        stageNote: 'Echo aus der 3. Dimension',
      },
      monarch_end_5: {
        speaker: 'Der 4D-Monarch',
        line: 'Blicke furchtlos auf die W-Achse, Dot. Höhere Dimensionen sind keine Käfige, sondern weitere Harmonien.',
        stageNote: 'Entfaltung der W-Achse',
      },
      monarch_end_6: {
        speaker: 'Dot',
        line: 'Warum dann zwanzig unerbittliche Prüfungen bis zu diesem Thron?',
      },
      monarch_end_7: {
        speaker: 'Der 4D-Monarch',
        line: 'Weil eine unvorbereitete Linie im vierten Raum zerreißt. Doch du meistertest Tempo, Phase und Ruhe — empfange den Hyper-Ring.',
        stageNote: 'Verleihung des Hyper-Rings',
      },
      monarch_end_8: {
        speaker: 'Dot',
        line: 'Ich werde weder Flachstadt noch das Sanktuarium vergessen. Möge jede Öffnung unter dieser Krone der vier Achsen verbunden bleiben.',
      },
      monarch_end_9: {
        speaker: 'Erzähler',
        line: 'Der 4D-Monarch neigt seine Krone und ernennt Dot zum Souverän der Vier Achsen. Alle Dimensionen klingen gemeinsam.',
        stageNote: 'Souverän der Vier Achsen · Finale',
      },
    },
  },
  transition: {
    crossing: 'Durchschreiten der Großen Öffnung',
    foldingAway: 'Die flache Ebene faltet sich fort...',
    depthAwakens: 'Tiefe erwacht um Dot.',
    enterThirdAxis: 'Dritte Achse betreten',
  },
  sanctuary: {
    meetCreator: 'Den 3D-Schöpfer treffen',
    speakAgainCreator: 'Erneut mit dem Schöpfer sprechen',
    acceptNewMission: 'Neue Mission annehmen',
    depth3D: '3D-Tiefe',
    slice2D: '2D-Schnittansicht',
    orbitSanctuary: 'Sanktuarium-Orbit',
    showControls: '▴ Steuerung zeigen (H)',
    hideControls: '▾ Steuerung ausblenden (H)',
    controlsBtn: 'Steuerung',
    chaptersBtn: 'Kapitel',
    dialogueBeats: [
      {
        speaker: 'Der Schöpfer',
        text: 'Willkommen, Dot. Endlich bist du dem flachen Pergament entkommen und stehst in wahrer Tiefe.',
      },
      {
        speaker: 'Der Schöpfer',
        text: 'Doch blicke über das Sanktuarium, Dot. Dieses violette Gitter am Himmel — nicht einmal ich begreife seinen Ursprung.',
      },
      {
        speaker: 'Dot',
        text: 'Moment... selbst du nicht? Es gibt also eine Dimension über der 3D-Welt?!',
      },
      {
        speaker: 'Der Schöpfer',
        text: 'Ja. Jenseits von Höhe, Breite und Tiefe liegt eine Vierte Dimension unter dem 4D-Monarchen.',
      },
      {
        speaker: 'Der Schöpfer',
        text: 'Nimm diese Mission an, Dot: durchquere die fünfzehn Level vor dir und finde heraus, was über der 3. Dimension liegt.',
      },
    ],
  },
  chaptersOverlay: {
    journeyPaused: 'Reise Pausiert',
    milestoneBadges: 'Meilenstein-Abzeichen',
    noBadgesYet: 'Noch keine Abzeichen freigeschaltet.',
    resumeJourney: 'Reise fortsetzen',
    restartFromStart: 'neu starten',
    questsShort: 'Quests',
    lumensShop: 'Lumen-Shop',
    editControlsAndKeys: 'Steuerung & Tasten anpassen',
    returnToTitle: 'Zum Titelbild',
    journeyAtlasKicker:
      'Reise-Atlas · 12 → 3D → 15 → 20 → 25 → 12 Anomalien → 12 Singularitäten',
    selectStage: 'Stufe wählen',
    replay4DFinale: '4D-Finale ansehen',
    replayIntro: 'Intro ansehen',
    allBadges: 'Alle Abzeichen',
    sanctuaryTitle: '3D-Sanktuarium des Schöpfers',
    sanctuaryCardTitle: 'Sanktuarium des Schöpfers (Interaktives 3D)',
    sanctuaryCardDesc:
      'Erreicht nach Akt I Level 12 · Begegnung mit dem Schöpfer',
    enter3D: '3D betreten',
    unlockAll: 'Alle Stufen freischalten (Vorschau Akt I–VII & 3D)',
    allStagesUnlocked: 'Alle 105 Stufen frei · Akt I–VII & 3D-Sanktuarium',
    titleScreen: 'Titelbild',
    earned: 'Erhalten',
    perfect: 'Perfekt',
    completePct: 'Abgeschlossen',
    badgesSubtitle:
      'Erreiche Meilensteine bei Lumen, Tinte und sturzfreien Durchläufen.',
    unitLabels: {
      level: 'Level',
      trial: 'Prüfung',
      domain: 'Domäne',
      anomaly: 'Anomalie',
      singularity: 'Singularität',
      fold: 'Faltung',
    },
    tabSanctuary: '3D-Sanktuarium',
    tabBadges: 'Abzeichen',
    actTabPrefix: 'Akt',
    sagaActs: {
      act_1: {
        actNumber: 'Akt I',
        title: 'Aus Flachstadt hinaus',
        unitLabel: 'Level',
        summary:
          'Geführt vom Schöpfer durchquert Dot 12 steigende 2D-Level bis zur 3. Dimension.',
        milestone: 'Gipfelt im Treffen mit dem Schöpfer im 3D-Sanktuarium',
      },
      act_2: {
        actNumber: 'Akt II',
        title: 'Jenseits der 3. Dimension',
        unitLabel: 'Level',
        summary:
          'Die Wendung: Dot entdeckt eine höhere Dimension und nimmt 15 neue Level in Angriff.',
        milestone: 'Führt zum 4D-Monarchen in Level 15',
      },
      act_3: {
        actNumber: 'Akt III',
        title: 'Herrschaft des 4D-Monarchen',
        unitLabel: 'Prüfungen',
        summary:
          '20 anspruchsvolle Geometrie-Prüfungen führen zur Entscheidung auf der Vierten Achse.',
        milestone: 'Gipfelt im 4D-Monarch-Finale nach Prüfung 20',
      },
      act_4: {
        actNumber: 'Akt IV',
        title: 'Krone der Vier Achsen',
        unitLabel: 'Domänen',
        summary:
          'Als gekrönter Souverän durchquert Dot 25 himmlische Domänen.',
        milestone: '25 Souverän-Domänen · Primär-Kontinuum',
      },
      act_5: {
        actNumber: 'Akt V',
        title: 'Der Ungeschriebene Rand',
        unitLabel: 'Anomalien',
        summary:
          'Null-Löschung zerreißt die Seite. Anomalie-Portale drehen die Schwerkraft um 90°.',
        milestone: '12 90°-Anomalien & Bosskämpfe',
      },
      act_6: {
        actNumber: 'Akt VI',
        title: 'Die Fünfte Achse',
        unitLabel: 'Singularitäten',
        summary:
          'Dot verwebt alle fünf Achsen durch vertikale Türme und 12 Singularitäten.',
        milestone: '12 Harmonische Singularitäten · Apotheose',
      },
      act_7: {
        actNumber: 'Akt VII',
        title: 'Die Gefaltete Leinwand',
        unitLabel: 'Faltungen',
        summary:
          'Im Rand des Lesers faltet Dot das Pergament selbst, um Abgründe zu überbrücken.',
        milestone: '8 Origami-Faltungen · Meister der Leinwand',
      },
    },
    completeBanners: {
      creator: {
        eyebrow: 'Akt I Abgeschlossen · Neue Mission',
        title: 'Die Wendung: Eine Dimension über 3D',
        body: 'Nach 12 Leveln offenbart sich über dem Sanktuarium eine Vierte Dimension. Fünfzehn neue Level liegen vor dir.',
        primaryBtn: 'Akt II starten · Level 1 / 15',
      },
      monarch: {
        eyebrow: 'Akt II Abgeschlossen · Der 4D-Monarch',
        title: 'Jenseits der 3. Dimension',
        body: 'Fünfzehn Level führten Dot zum 4D-Monarchen. Nun warten zwanzig souveräne Prüfungen.',
        primaryBtn: 'Akt III starten · Prüfung 1 / 20',
      },
      ascension: {
        eyebrow: 'Akt III Abgeschlossen · Aufgestiegener Souverän',
        title: 'Akt IV Frei · Krone der Vier Achsen',
        body: 'Mit Hyper-Ringen gekrönt steigt Dot zum Souverän auf. Fünfundzwanzig Domänen warten.',
        primaryBtn: 'Akt IV starten · Domäne 1 / 25',
      },
      sovereign_crown: {
        eyebrow: 'Akt IV Abgeschlossen · Weber des Kontinuums',
        title: 'Akt V Frei · Der Ungeschriebene Rand',
        body: 'Null-Löschung zerreißt die Seite. Zwölf 90°-Anomalien stehen bevor.',
        primaryBtn: 'Akt V starten · Anomalie 1 / 12',
      },
      unwritten_margin: {
        eyebrow: 'Akt V Abgeschlossen · Rand Überwunden',
        title: 'Akt VI Frei · In die Fünfte Achse',
        body: 'Dot besiegte Null mithilfe von Zeit-Echos. Zwölf Singularitäten öffnen sich.',
        primaryBtn: 'Akt VI starten · Singularität 1 / 12',
      },
      fifth_axis: {
        eyebrow: 'Akt VI Abgeschlossen · Architekt der Fünften Achse',
        title: 'Akt VII Frei · Die Gefaltete Leinwand',
        body: 'Dot vereinte alle fünf Dimensionen und entdeckte, dass sich das Papier falten lässt. Acht Faltungen erwarten dich.',
        primaryBtn: 'Akt VII starten · Faltung 1 / 8',
      },
      folded_canvas: {
        eyebrow: 'Akt VII Abgeschlossen · Meister der Leinwand',
        title: 'Große Apotheose über alle 105 Stufen',
        body: 'Von Flachstadt bis zur Gefalteten Leinwand hat Dot jede Ebene der Schöpfung gemeistert.',
        primaryBtn: '3D-Sanktuarium besuchen',
      },
    },
    rewatchFinale: '4D-Finale ansehen',
    continueExploring: 'Weiter erkunden',
    stayInSanctuary: 'Im 3D-Sanktuarium bleiben',
    playAgain: 'Nochmal spielen',
    enlightenmentTokens: 'Erleuchtungs-Token',
    timeAndFalls: 'Zeit · Stürze',
    newMilestonesUnlocked: 'Neue Abzeichen Frei',
    earnedMilestoneBadges: 'Verdiente Abzeichen',
    totalCountSuffix: 'Gesamt',
  },
  shop: {
    atelierExchange: 'Atelier-Tausch',
    lumensShop: 'Lumen-Shop',
    availableCurrency: 'Verfügbares Guthaben',
    skinsTab: 'Skins',
    powerUpsTab: 'Power-Ups',
    activeAppearance: 'Aktives Aussehen',
    previewing: 'Vorschau',
    chapterDefault: 'Kapitel-Standard',
    randomize: 'Zufällig',
    endPreview: 'Vorschau beenden',
    resetDot: 'Dot zurücksetzen',
    resetBackground: 'Hintergrund zurücksetzen',
    randomizeOnStart: 'Zufall bei Start',
    allSkins: 'Alle Skins',
    basicDot: 'Standard-Dot',
    sovereign: 'Souverän',
    background: 'Hintergrund',
    act3UnlockedMsg: 'Akt III abgeschlossen · Souverän-Skins freigeschaltet',
    act3LockedMsg: 'Schließe Akt III ab für Souverän-Skins',
    owned: 'Im Besitz',
    dotSkin: 'Dot-Skin',
    bgSkin: 'Hintergrund-Skin',
    preview: 'Vorschau',
    equippedUnequip: 'Aktiv · Ablegen',
    equipSkin: 'Auswählen',
    completeAct3: 'Akt III nötig',
    buy: 'Kaufen',
    needMorePrefix: 'Noch',
    needMoreSuffix: 'nötig',
    powerUpSatchel: 'Power-Up-Tasche',
    charge: 'Ladung',
    charges: 'Ladungen',
    armedOnStart: 'Beim Start ausgerüstet',
    none: 'Keine',
    clearStartingLoadout: 'Start-Slot leeren',
    armed: 'Ausgerüstet',
    armStart: 'Für Start wählen',
    useNow: 'Jetzt nutzen',
    instantCast: 'Sofort',
    durationLabel: 'Dauer',
    hotkeyLabel: 'Taste',
    satchel: 'Tasche',
  },
  quests: {
    dailyRefraction: 'Tägliche Refraktionsziele',
    dailyQuests: 'Tagesquests',
    availableCurrency: 'Verfügbares Guthaben',
    loginStreak: 'Login-Serie',
    day: 'Tag',
    days: 'Tage',
    milestoneAwardedToday: 'Serienbonus heute erhalten',
    todaysQuests: 'Heutige Quests',
    history: 'Verlauf',
    timeUntilReset: 'Reset in',
    resettingSoon: 'Bald Reset',
    finalHour: 'Letzte Stunde',
    midnightLocal: 'Mitternacht lokal',
    openSkinShop: 'Zum Shop',
    completed: 'Erledigt',
    claimed: 'Abgeholt',
  },
  leaderboard: {
    speedrunRecords: 'Speedrun-Rekorde',
    stageLeaderboard: 'Stufen-Bestenliste',
    sanctuaryLabel: '3D-Sanktuarium des Schöpfers',
    watchTopReplay: 'Replay #1 ansehen',
    playStagePrefix: 'Spielen:',
    noTimesYet: 'Noch keine Zeiten für diese Stufe gespeichert.',
    noTimesSub: 'Beende diese Stufe für deine Top 5 Lokalzeiten.',
    rank: 'Rang',
    time: 'Zeit',
    falls: 'Stürze',
    tokens: 'Token',
    date: 'Datum',
    replay: 'Replay',
    watch: 'Ansehen',
    footerNote: 'Top 5 Bestzeiten lokal pro Stufe gespeichert',
    confirmClear: 'Löschen bestätigen',
    clearTimes: 'Zeiten löschen',
    localTab: 'Lokal Top 5',
    globalTab: 'Globaler Server',
    raceGhost: 'Gegen Geist',
  },
  controls: {
    kickerPrefix: 'Eingabe-Anpassung',
    title: 'Steuerung & Tasten bearbeiten',
    mirrorLR: 'Links / Rechts spiegeln',
    resetLayout: 'Zurücksetzen',
    saveNewProfile: 'Als Profil speichern',
    touchIconsTab: 'Touch-Symbole',
    keyBindingsTab: 'Tastenbelegung',
  },
  replayOverlay: {
    replayLabel: 'Replay',
    rankPrefix: 'Rang #',
    backToLeaderboard: 'Zur Bestenliste',
    play: 'Abspielen',
    pause: 'Pause',
    replayBtn: 'Neustart',
    fallsUnit: 'Stürze',
    ptsUnit: 'Pkt',
  },
  toasts: {
    newBest: 'Neue Bestzeit',
    stageClear: 'Geschafft',
    leaderboardBtn: 'Bestenliste',
    milestoneBadgeUnlocked: 'Meilenstein-Abzeichen frei',
    viewBadges: 'Abzeichen',
    dailyQuestComplete: 'Tagesquest erfüllt',
    viewQuests: 'Quests',
    loginStreakMilestone: 'Login-Meilenstein',
    consecutiveDays: 'Tage in Folge',
    progressGuard: 'Speicherschutz:',
    tamperMessage:
      'Nicht verifizierte Lumen oder Items wurden zum Schutz entfernt.',
    dismiss: 'Schließen',
  },
  photoMode: {
    title: 'Fotomodus',
    pauseBtn: 'Fotomodus',
    hint3D: 'Ziehen zum Drehen · Scrollen zum Zoomen',
    hint2D: 'Bild fixiert · Filter & Zoom anpassen',
    filtersLabel: 'Fotofilter',
    filterOriginal: 'Original',
    filterVintageInk: 'Vintage-Tinte',
    filterChromatic: 'Chromatisch',
    filterInkPrism: 'Tinte + Prisma',
    intensityLabel: 'Intensität',
    vignetteLabel: 'Vignette',
    zoomLabel: 'Zoom',
    stampLabel: 'Kapitelstempel',
    captureBtn: 'Aufnehmen',
    hideUi: 'UI ausblenden',
    showUi: 'UI anzeigen',
    resetView: 'Ansicht zurücksetzen',
    backToPause: 'Zurück zu Pause',
    saveLatest: 'PNG speichern',
    collapseControls: 'Menü ausblenden',
    expandControls: 'Foto-Tools',
    previewTitle: 'Aufgenommener Moment',
    deleteShot: 'Löschen',
    copyImage: 'Bild kopieren',
    copied: 'Kopiert!',
    downloadPng: 'PNG herunterladen',
  },
};

const PT: TranslationBundle = {
  common: {
    appTitle: 'Dot Ascension',
    close: 'Fechar',
    done: 'Concluir',
    cancel: 'Cancelar',
    continueLabel: 'Continuar',
    play: 'Jogar',
    paused: 'Pausado',
    pause: 'Pausar',
    resume: 'Retomar',
    soundOn: 'Som Ligado',
    muted: 'Mudo',
    muteAudio: 'Silenciar áudio',
    unmuteAudio: 'Ativar áudio',
    mute: 'Mudo',
    unmute: 'Ativar som',
    lumens: 'Lúmens',
    tokens: 'Fichas',
    falls: 'Quedas',
    time: 'Tempo',
    run: 'Tentativa',
    total: 'Total',
    best: 'Melhor',
    hint: 'Dica',
    language: 'Idioma',
    selectLanguage: 'Selecionar idioma',
    locked: 'Bloqueado',
    current: 'Atual',
    newTag: 'Novo',
    on: 'Sim',
    off: 'Não',
  },
  titleScreen: {
    kicker: 'Uma odisseia de plataforma de 2D a 4D',
    synopsis:
      'Nascido num quadrado calmo na Cidade Plana, Dot segue um Círculo Pulsante de linhas 2D até a profundidade 3D e ao Continuum Soberano 4D.',
    difficultyAria: 'Dificuldade',
    difficulties: {
      easy: {
        label: 'Fácil',
        description:
          'Patrulhas mais lentas, plataformas generosas e Ink-Blobs derrotados ao pular sobre eles.',
      },
      normal: {
        label: 'Normal',
        description:
          'Ritmo e velocidade equilibrados; Ink-Blobs são derrotados ao pular sobre eles.',
      },
      hard: {
        label: 'Difícil',
        description:
          'Patrulhas velozes, plataformas ágeis e Ink-Blobs exigem Égide ou esquiva.',
      },
    },
    continueChapter: 'Continuar',
    newJourney: 'Nova Jornada',
    startJourney: 'Iniciar Jornada',
    storyIntro: 'Prólogo',
    chapters: 'Capítulos',
    dailyQuests: 'Missões Diárias',
    skinShop: 'Loja',
    leaderboard: 'Ranking',
    workshop: 'Oficina',
    bossRushDaily: 'Chefes e Diário',
    controls: 'Controles',
    groupModes: 'Modos e Comunidade',
    groupProgress: 'Progresso e Ajustes',
    walletPrefix: 'Saldo',
    moveLabel: 'Mover',
    jumpLabel: 'Pular',
    phaseLabel: 'Fase',
    hideMenu: 'Ocultar Menu',
    showMenu: 'Mostrar Menu',
    hideMenuAria: 'Ocultar menu da história',
    showMenuAria: 'Mostrar menu da história',
    enableTilt: 'Ativar Giro',
    retryTilt: 'Tentar Giro',
    tiltOn: 'Giro: Sim',
    tiltOff: 'Giro: Não',
    phaseCobaltA: 'Fase: Cobalto A',
    phaseCopperB: 'Fase: Cobre B',
    hop: 'Pular',
    hintReachPortal: 'Alcance o Portal de Tinta para iniciar',
    hintSparksSuffix: 'faíscas',
    hintSensorsBlocked: 'Sensores bloqueados · arraste ou toque para guiar Dot',
    hintTiltActive: 'Incline o celular, arraste ou toque para guiar Dot',
    hintTiltPermission: 'Ative o giro, arraste ou toque para guiar Dot',
    hintTouchStage: 'Arraste ou toque para guiar Dot até o Portal',
    hintDesktopStage: 'Clique, arraste ou use as teclas para guiar Dot',
  },
  hud: {
    hintTooltip: 'Alternar dica de rota (H)',
    powerUps: {
      speed: { name: 'Surto Veloz', short: 'Veloz' },
      invincible: { name: 'Égide Invencível', short: 'Égide' },
      magnet: { name: 'Ímã de Lúmens', short: 'Ímã' },
      beacon: { name: 'Clarão Radiante', short: 'Clarão' },
      feather: { name: 'Voo de Pena', short: 'Pena' },
      shield: { name: 'Escudo', short: 'Escudo' },
      time_dilation: { name: 'Dilatação Temporal', short: 'Cronos' },
      void_blink: { name: 'Salto do Vazio', short: 'Salto' },
    },
    gravityFloor: 'Chão · 0°',
    gravityLeftWall: 'Parede Esq. · 90°',
    gravityCeiling: 'Teto · 180°',
    gravityRightWall: 'Parede Dir. · 270°',
    legendMove: 'Mover',
    legendJump: 'Pulo / 2× Pulo',
    legendPhase: 'Fase',
    legendEcho: 'Eco',
    legendInkLedge: 'Borda Tinta',
    legendGravity: 'Gravidade',
    legendTalk: 'Falar',
    legendRetry: 'Tentar',
    legendHint: 'Dica',
    copper: 'Cobre',
    cobalt: 'Cobalto',
    active: 'Ativo',
    wait: 'Espera',
    ready: 'Pronto',
  },
  cutscenes: {
    prologue: 'Prólogo',
    epilogue: 'Epílogo Ato III',
    skip: 'Pular',
    skipIntro: 'Pular Intro (Esc)',
    skipEpilogue: 'Pular Epílogo (Esc)',
    tapToAdvance: 'Toque em Continuar para avançar',
    pressToContinue: 'Pressione Espaço / Enter para continuar',
    hopIntoCircle: 'Pular no Círculo Pulsante',
    ascendAsSovereign: 'Ascender como Soberano',
    dragSkyMobile: 'Arraste o céu para inclinar o eixo 4D',
    dragSkyDesktop: 'Espaço / Enter · Arraste o céu para inclinar o eixo 4D',
    introBeats: {
      intro_1: {
        speaker: 'Narrador',
        line: 'Dentro de um tranquilo quadrado de tinta — seu lar na Cidade Plana — um pequeno ser 2D repousa sobre o pergaminho quando uma voz invisível ecoa do nada.',
        stageNote: 'Cidade Plana · Praça do Lar',
      },
      intro_2: { speaker: 'O Criador', line: 'Olá, Dot?' },
      intro_3: { speaker: 'Dot', line: 'Dot?... Quem está aí?' },
      intro_4: {
        speaker: 'O Criador',
        line: 'Sim, Dot — ou você tem um nome?',
        stageNote:
          'Durante a conversa, um luminoso Círculo Pulsante surge fora do quadrado.',
      },
      intro_5: {
        speaker: 'Dot',
        line: 'Não, eu não tenho nome... O que é um nome?',
      },
      intro_6: { speaker: 'Dot', line: 'Com quem estou falando?' },
      intro_7: { speaker: 'O Criador', line: 'Você pode me chamar de...' },
      intro_8: {
        speaker: 'Dot',
        line: 'O quê?!',
        stageNote:
          'O Círculo Pulsante avança em sua direção! Dot tenta fugir, mas o círculo o alcança.',
      },
      intro_9: {
        speaker: 'Narrador',
        line: 'Em um clarão ofuscante, Dot é erguido para a 3.ª dimensão por um instante. Ele vê O Criador antes de cair de volta ao papel.',
        stageNote: 'Um breve vislumbre da 3.ª Dimensão',
      },
      intro_10: {
        speaker: 'Narrador',
        line: 'De volta à Cidade Plana, o medo vira fascínio. Guiado pela curiosidade, Dot explora cada borda da folha até reencontrar o Círculo Pulsante.',
        stageNote: 'Cidade Plana · Borda da Folha',
      },
      intro_11: {
        speaker: 'O Criador',
        line: 'Venha, pois o que você procura está além da sua dimensão.',
        stageNote:
          'Dot salta no Círculo Pulsante — e sua jornada rumo à Iluminação começa.',
      },
    },
    finaleBeats: {
      monarch_end_1: {
        speaker: 'Narrador',
        line: 'Saindo da vigésima Grande Abertura, Dot deixa o Ato III para trás e entra num plano silencioso onde ângulos se curvam num quarto eixo.',
        stageNote: 'Hiperplano Soberano · Após Prova 20',
      },
      monarch_end_2: {
        speaker: 'O Monarca 4D',
        line: 'Vinte provações de cisalhamento, fase e tinta — e você ainda permanece inteiro, pequeno ponto da Cidade Plana.',
        stageNote: 'Corte do Quarto Eixo',
      },
      monarch_end_3: {
        speaker: 'Dot',
        line: 'No início eu só queria saber quem falava no meu quadrado. Depois a profundidade abriu — e suas hipersombras cruzaram o céu do Criador.',
      },
      monarch_end_4: {
        speaker: 'O Criador',
        line: 'Dot... consegue me ouvir através da dobra? Do meu Santuário vejo apenas sua sombra. Você foi além dos meus mapas.',
        stageNote: 'Eco da 3.ª Dimensão',
      },
      monarch_end_5: {
        speaker: 'O Monarca 4D',
        line: 'Contemple o eixo W sem temor, Dot. Dimensões superiores não são prisões, mas harmonias mais amplas.',
        stageNote: 'Desdobramento do Eixo W',
      },
      monarch_end_6: {
        speaker: 'Dot',
        line: 'Então por que forjar vinte provações implacáveis até este trono?',
      },
      monarch_end_7: {
        speaker: 'O Monarca 4D',
        line: 'Porque uma linha frágil se rompe no quarto eixo. Você dominou impulso, fase e calma: receba o Hiperanel W.',
        stageNote: 'Outorga do Hiperanel',
      },
      monarch_end_8: {
        speaker: 'Dot',
        line: 'Não esquecerei a Cidade Plana nem o Santuário. Que cada Abertura permaneça unida sob esta coroa de quatro eixos.',
      },
      monarch_end_9: {
        speaker: 'Narrador',
        line: 'O Monarca 4D inclina sua coroa e nomeia Dot Soberano dos Quatro Eixos. Todas as dimensões ressoam como uma só.',
        stageNote: 'Soberano dos Quatro Eixos · Final',
      },
    },
  },
  transition: {
    crossing: 'Atravessando a Grande Abertura',
    foldingAway: 'O plano se dobra sob você...',
    depthAwakens: 'A profundidade desperta ao redor de Dot.',
    enterThirdAxis: 'Entrar no Terceiro Eixo',
  },
  sanctuary: {
    meetCreator: 'Encontrar o Criador 3D',
    speakAgainCreator: 'Falar novamente com o Criador',
    acceptNewMission: 'Aceitar Nova Missão',
    depth3D: 'Profundidade 3D',
    slice2D: 'Corte 2D',
    orbitSanctuary: 'Órbita do Santuário',
    showControls: '▴ Mostrar Controles (H)',
    hideControls: '▾ Ocultar Controles (H)',
    controlsBtn: 'Controles',
    chaptersBtn: 'Capítulos',
    dialogueBeats: [
      {
        speaker: 'O Criador',
        text: 'Bem-vindo, Dot. Finalmente você deixou o pergaminho plano e está de pé dentro da profundidade.',
      },
      {
        speaker: 'O Criador',
        text: 'Mas olhe acima do Santuário, Dot. Essa treliça violeta dobrando no céu — nem mesmo eu compreendo o que a projeta.',
      },
      {
        speaker: 'Dot',
        text: 'Espere... nem você entende? Quer dizer que existe uma dimensão acima da 3D?!',
      },
      {
        speaker: 'O Criador',
        text: 'Sim. Além de altura, largura e profundidade existe uma Quarta Dimensão governada pelo Monarca 4D.',
      },
      {
        speaker: 'O Criador',
        text: 'Aceite esta missão, Dot: atravesse os quinze níveis adiante e descubra o que há além da 3.ª dimensão.',
      },
    ],
  },
  chaptersOverlay: {
    journeyPaused: 'Jornada Pausada',
    milestoneBadges: 'Insígnias de Marco',
    noBadgesYet: 'Nenhuma insígnia desbloqueada ainda.',
    resumeJourney: 'Retomar Jornada',
    restartFromStart: 'do início',
    questsShort: 'Missões',
    lumensShop: 'Loja de Lúmens',
    editControlsAndKeys: 'Editar Controles e Teclas',
    returnToTitle: 'Voltar ao Título',
    journeyAtlasKicker:
      'Atlas da Jornada · 12 → 3D → 15 → 20 → 25 → 12 Anomalias → 12 Singularidades',
    selectStage: 'Selecionar Fase',
    replay4DFinale: 'Rever Final 4D',
    replayIntro: 'Rever Intro',
    allBadges: 'Todas Insígnias',
    sanctuaryTitle: 'Santuário 3D do Criador',
    sanctuaryCardTitle: 'Santuário do Criador (3D Interativo)',
    sanctuaryCardDesc:
      'Alcançado após Ato I Nível 12 · Encontro com O Criador',
    enter3D: 'Entrar em 3D',
    unlockAll: 'Desbloquear Todas as Fases (Prévia Atos I–VII & 3D)',
    allStagesUnlocked: 'Todas as 105 Fases Liberadas · Atos I–VII & Santuário 3D',
    titleScreen: 'Tela Inicial',
    earned: 'Obtida',
    perfect: 'Perfeito',
    completePct: 'Concluído',
    badgesSubtitle:
      'Conquiste marcos de Lúmens, tinta e fases sem quedas.',
    unitLabels: {
      level: 'Nível',
      trial: 'Prova',
      domain: 'Domínio',
      anomaly: 'Anomalia',
      singularity: 'Singularidade',
      fold: 'Dobra',
    },
    tabSanctuary: 'Santuário 3D',
    tabBadges: 'Insígnias',
    actTabPrefix: 'Ato',
    sagaActs: {
      act_1: {
        actNumber: 'Ato I',
        title: 'Fora da Cidade Plana',
        unitLabel: 'Níveis',
        summary:
          'Guiado pelo Criador, Dot atravessa 12 níveis 2D crescentes até alcançar a 3.ª Dimensão.',
        milestone: 'Culmina ao encontrar O Criador no Santuário 3D',
      },
      act_2: {
        actNumber: 'Ato II',
        title: 'Além da 3.ª Dimensão',
        unitLabel: 'Níveis',
        summary:
          'A Reviravolta: Dot descobre uma dimensão superior e aceita 15 novos níveis.',
        milestone: 'Leva ao encontro com o Monarca 4D no Nível 15',
      },
      act_3: {
        actNumber: 'Ato III',
        title: 'Domínio do Monarca 4D',
        unitLabel: 'Provas',
        summary:
          '20 provações geométricas levam ao confronto final no Quarto Eixo.',
        milestone: 'Culmina no Final do Monarca 4D após a Prova 20',
      },
      act_4: {
        actNumber: 'Ato IV',
        title: 'Coroa dos Quatro Eixos',
        unitLabel: 'Domínios',
        summary:
          'Coroado Soberano, Dot percorre 25 domínios celestiais para restaurar o Continuum.',
        milestone: '25 Domínios Soberanos · Continuum Primordial',
      },
      act_5: {
        actNumber: 'Ato V',
        title: 'A Margem Não Escrita',
        unitLabel: 'Anomalias',
        summary:
          'Portais de Anomalia giram a gravidade em 90° pelas paredes e tetos.',
        milestone: '12 Fases Anômalas 90° e Batalhas de Chefe',
      },
      act_6: {
        actNumber: 'Ato VI',
        title: 'O Quinto Eixo',
        unitLabel: 'Singularidades',
        summary:
          'Dot tece todos os cinco eixos através de 12 Singularidades harmônicas.',
        milestone: '12 Singularidades Harmônicas · Apoteose',
      },
      act_7: {
        actNumber: 'Ato VII',
        title: 'A Tela Dobrada',
        unitLabel: 'Dobras',
        summary:
          'Na Margem do Leitor, Dot dobra o próprio pergaminho para unir abismos impossíveis.',
        milestone: '8 Dobras Origami · Mestre da Tela Dobrada',
      },
    },
    completeBanners: {
      creator: {
        eyebrow: 'Ato I Completo · Nova Missão',
        title: 'A Reviravolta: Uma Dimensão Maior que 3D',
        body: 'Após 12 níveis, uma Quarta Dimensão se revela sobre o Santuário. Quinze níveis crescentes aguardam.',
        primaryBtn: 'Iniciar Ato II · Nível 1 de 15',
      },
      monarch: {
        eyebrow: 'Ato II Completo · O Monarca 4D',
        title: 'Além da 3.ª Dimensão',
        body: 'Os 15 níveis levaram Dot ao Monarca 4D. Vinte Provas soberanas aguardam adiante.',
        primaryBtn: 'Iniciar Ato III · Prova 1 de 20',
      },
      ascension: {
        eyebrow: 'Ato III Completo · Soberano Coroado',
        title: 'Ato IV Liberado · Coroa dos Quatro Eixos',
        body: 'Coroado com Hiperanéis 4D, Dot ascende como Soberano. Vinte e cinco Domínios esperam.',
        primaryBtn: 'Iniciar Ato IV · Domínio 1 de 25',
      },
      sovereign_crown: {
        eyebrow: 'Ato IV Completo · Tecelão do Continuum',
        title: 'Ato V Liberado · A Margem Não Escrita',
        body: 'Doze fases de Anomalia com gravidade a 90° aguardam na página rasgada.',
        primaryBtn: 'Iniciar Ato V · Anomalia 1 de 12',
      },
      unwritten_margin: {
        eyebrow: 'Ato V Completo · Margem Superada',
        title: 'Ato VI Liberado · Rumo ao Quinto Eixo',
        body: 'Dot derrotou Null usando Ecos Temporais. Doze Singularidades se abrem.',
        primaryBtn: 'Iniciar Ato VI · Singularidade 1 de 12',
      },
      fifth_axis: {
        eyebrow: 'Ato VI Completo · Arquiteto do Quinto Eixo',
        title: 'Ato VII Liberado · A Tela Dobrada',
        body: 'Após harmonizar as cinco dimensões, Dot descobre que a folha pode dobrar. Oito Dobras aguardam no Ato VII.',
        primaryBtn: 'Iniciar Ato VII · Dobra 1 de 8',
      },
      folded_canvas: {
        eyebrow: 'Ato VII Completo · Mestre da Tela Dobrada',
        title: 'Grande Apoteose em Todas as 105 Fases',
        body: 'Da Cidade Plana até a Tela Dobrada, Dot dominou todos os planos da criação.',
        primaryBtn: 'Revisitar Santuário 3D',
      },
    },
    rewatchFinale: 'Rever Final 4D',
    continueExploring: 'Continuar Explorando',
    stayInSanctuary: 'Ficar no Santuário 3D',
    playAgain: 'Jogar Novamente',
    enlightenmentTokens: 'Fichas de Iluminação',
    timeAndFalls: 'Tempo · Quedas',
    newMilestonesUnlocked: 'Novos Marcos Desbloqueados',
    earnedMilestoneBadges: 'Insígnias Obtidas',
    totalCountSuffix: 'Total',
  },
  shop: {
    atelierExchange: 'Câmbio do Ateliê',
    lumensShop: 'Loja de Lúmens',
    availableCurrency: 'Saldo Disponível',
    skinsTab: 'Visuais',
    powerUpsTab: 'Poderes',
    activeAppearance: 'Aparência Ativa',
    previewing: 'Prévia',
    chapterDefault: 'Padrão do capítulo',
    randomize: 'Aleatório',
    endPreview: 'Sair da prévia',
    resetDot: 'Redefinir Dot',
    resetBackground: 'Redefinir Fundo',
    randomizeOnStart: 'Aleatório ao iniciar',
    allSkins: 'Todos',
    basicDot: 'Dot Básico',
    sovereign: 'Soberano',
    background: 'Cenário',
    act3UnlockedMsg: 'Ato III concluído · Visuais Soberanos liberados',
    act3LockedMsg: 'Conclua o Ato III para liberar visuais Soberanos',
    owned: 'Adquirido',
    dotSkin: 'Visual do Dot',
    bgSkin: 'Visual de Fundo',
    preview: 'Testar',
    equippedUnequip: 'Equipado · Remover',
    equipSkin: 'Equipar Visual',
    completeAct3: 'Conclua o Ato III',
    buy: 'Comprar',
    needMorePrefix: 'Faltam',
    needMoreSuffix: 'a mais',
    powerUpSatchel: 'Bolsa de Poderes',
    charge: 'Carga',
    charges: 'Cargas',
    armedOnStart: 'Equipado ao iniciar',
    none: 'Nenhum',
    clearStartingLoadout: 'Limpar inicial',
    armed: 'Equipado',
    armStart: 'Usar ao iniciar',
    useNow: 'Usar agora',
    instantCast: 'Instantâneo',
    durationLabel: 'Duração',
    hotkeyLabel: 'Tecla',
    satchel: 'Bolsa',
  },
  quests: {
    dailyRefraction: 'Objetivos Diários de Refração',
    dailyQuests: 'Missões Diárias',
    availableCurrency: 'Saldo Disponível',
    loginStreak: 'Sequência Diária',
    day: 'Dia',
    days: 'Dias',
    milestoneAwardedToday: 'Bônus de Marco Recebido Hoje',
    todaysQuests: 'Missões de Hoje',
    history: 'Histórico',
    timeUntilReset: 'Reinicia em',
    resettingSoon: 'Reiniciando em breve',
    finalHour: 'Última hora',
    midnightLocal: 'Meia-noite local',
    openSkinShop: 'Abrir Loja',
    completed: 'Concluída',
    claimed: 'Resgatada',
  },
  leaderboard: {
    speedrunRecords: 'Recordes de Velocidade',
    stageLeaderboard: 'Ranking da Fase',
    sanctuaryLabel: 'Santuário 3D do Criador',
    watchTopReplay: 'Ver Replay #1',
    playStagePrefix: 'Jogar',
    noTimesYet: 'Nenhum tempo registrado nesta fase ainda.',
    noTimesSub: 'Conclua esta fase para registrar suas 5 melhores marcas.',
    rank: 'Pos.',
    time: 'Tempo',
    falls: 'Quedas',
    tokens: 'Fichas',
    date: 'Data',
    replay: 'Replay',
    watch: 'Ver',
    footerNote: 'Top 5 melhores tempos salvos localmente por fase',
    confirmClear: 'Confirmar Limpeza',
    clearTimes: 'Limpar Tempos',
    localTab: 'Top 5 Local',
    globalTab: 'Servidor Global',
    raceGhost: 'Correr vs Fantasma',
  },
  controls: {
    kickerPrefix: 'Personalização de Controles',
    title: 'Editar Controles e Teclas',
    mirrorLR: 'Espelhar Esq. / Dir.',
    resetLayout: 'Redefinir',
    saveNewProfile: 'Salvar Perfil',
    touchIconsTab: 'Ícones de Toque',
    keyBindingsTab: 'Teclado',
  },
  replayOverlay: {
    replayLabel: 'Replay',
    rankPrefix: 'Pos. #',
    backToLeaderboard: 'Voltar ao Ranking',
    play: 'Reproduzir',
    pause: 'Pausar',
    replayBtn: 'Repetir',
    fallsUnit: 'quedas',
    ptsUnit: 'pts',
  },
  toasts: {
    newBest: 'Novo Recorde',
    stageClear: 'Concluído',
    leaderboardBtn: 'Ranking',
    milestoneBadgeUnlocked: 'Insígnia Desbloqueada',
    viewBadges: 'Ver Insígnias',
    dailyQuestComplete: 'Missão Diária Completa',
    viewQuests: 'Ver Missões',
    loginStreakMilestone: 'Marco de Sequência',
    consecutiveDays: 'Dias Consecutivos',
    progressGuard: 'Proteção:',
    tamperMessage:
      'Lúmens ou itens não verificados foram removidos para proteger seu progresso.',
    dismiss: 'Dispensar',
  },
  photoMode: {
    title: 'Modo Foto',
    pauseBtn: 'Modo Foto',
    hint3D: 'Arraste para orbitar · Roda para zoom',
    hint2D: 'Cena congelada · Ajuste filtro e zoom',
    filtersLabel: 'Filtro de Foto',
    filterOriginal: 'Original',
    filterVintageInk: 'Tinta Vintage',
    filterChromatic: 'Cromático',
    filterInkPrism: 'Tinta + Prisma',
    intensityLabel: 'Intensidade',
    vignetteLabel: 'Vinheta',
    zoomLabel: 'Zoom',
    stampLabel: 'Carimbo da Fase',
    captureBtn: 'Capturar',
    hideUi: 'Ocultar UI',
    showUi: 'Mostrar UI',
    resetView: 'Redefinir Vista',
    backToPause: 'Voltar à Pausa',
    saveLatest: 'Salvar PNG',
    collapseControls: 'Ocultar Painel',
    expandControls: 'Ajustes de Foto',
    previewTitle: 'Momento Capturado',
    deleteShot: 'Excluir',
    copyImage: 'Copiar Imagem',
    copied: 'Copiado!',
    downloadPng: 'Baixar PNG',
  },
};

const JA: TranslationBundle = {
  common: {
    appTitle: 'Dot Ascension',
    close: '閉じる',
    done: '完了',
    cancel: 'キャンセル',
    continueLabel: '続ける',
    play: 'プレイ',
    paused: '一時停止',
    pause: '停止',
    resume: '再開',
    soundOn: '音声オン',
    muted: 'ミュート',
    muteAudio: '音声をミュート',
    unmuteAudio: '音声をオン',
    mute: '消音',
    unmute: '音あり',
    lumens: 'ルーメン',
    tokens: 'トークン',
    falls: '落下',
    time: 'タイム',
    run: '今回',
    total: '合計',
    best: 'ベスト',
    hint: 'ヒント',
    language: '言語',
    selectLanguage: '言語を選択',
    locked: '未解放',
    current: '現在',
    newTag: '新規',
    on: 'オン',
    off: 'オフ',
  },
  titleScreen: {
    kicker: '2Dから4Dへ昇華するプラットフォーム・オデッセイ',
    synopsis:
      'フラットタウンの静かな四角の中で生まれたドットは、脈打つ円を追って2Dの線から3Dの奥行き、そして4D統治連続体へと旅立つ。',
    difficultyAria: '難易度',
    difficulties: {
      easy: {
        label: 'イージー',
        description:
          '敵の巡回が遅く足場も安定。インクブロブは踏んで倒せます。',
      },
      normal: {
        label: 'ノーマル',
        description:
          'バランスの取れた速度とタイミング。インクブロブは踏んで倒せます。',
      },
      hard: {
        label: 'ハード',
        description:
          '高速な巡回と俊敏な足場。インクブロブには加護または回避が必要です。',
      },
    },
    continueChapter: '続きから',
    newJourney: '最初から',
    startJourney: '冒険を始める',
    storyIntro: 'プロローグ',
    chapters: 'チャプター',
    dailyQuests: 'デイリー任務',
    skinShop: 'ショップ',
    leaderboard: '記録',
    workshop: '工房',
    bossRushDaily: 'ボス連戦・日替わり',
    controls: '操作設定',
    groupModes: 'モード・コミュニティ',
    groupProgress: '進行・設定',
    walletPrefix: '所持',
    moveLabel: '移動',
    jumpLabel: 'ジャンプ',
    phaseLabel: '位相',
    hideMenu: 'UIを隠す',
    showMenu: 'UIを表示',
    hideMenuAria: 'ストーリーメニューを隠す',
    showMenuAria: 'ストーリーメニューを表示',
    enableTilt: '傾き有効',
    retryTilt: '傾き再試行',
    tiltOn: '傾き: オン',
    tiltOff: '傾き: オフ',
    phaseCobaltA: '位相: コバルト A',
    phaseCopperB: '位相: カッパー B',
    hop: 'ジャンプ',
    hintReachPortal: 'インクポータルに入って開始',
    hintSparksSuffix: 'スパーク',
    hintSensorsBlocked: 'センサー制限中 · ドラッグまたはタップで操作',
    hintTiltActive: '傾け・ドラッグ・タップでドットを操作',
    hintTiltPermission: '傾きを有効化・ドラッグ・タップで操作',
    hintTouchStage: 'ドラッグまたはタップでドットをポータルへ導こう',
    hintDesktopStage: 'クリック・ドラッグ・キーでドットを操作',
  },
  hud: {
    hintTooltip: 'ルートヒント切替 (H)',
    powerUps: {
      speed: { name: 'ベロシティ・サージ', short: '加速' },
      invincible: { name: 'イージスの護り', short: '無敵' },
      magnet: { name: 'ルーメン磁石', short: '磁石' },
      beacon: { name: '閃光フレア', short: '閃光' },
      feather: { name: 'フェザードリフト', short: '滑空' },
      shield: { name: 'シールド', short: '盾' },
      time_dilation: { name: '時間減速', short: '時空' },
      void_blink: { name: 'ヴォイドブリンク', short: '瞬移' },
    },
    gravityFloor: '床 · 0°',
    gravityLeftWall: '左壁 · 90°',
    gravityCeiling: '天井 · 180°',
    gravityRightWall: '右壁 · 270°',
    legendMove: '移動',
    legendJump: 'ジャンプ / 2段',
    legendPhase: '位相',
    legendEcho: 'エコー',
    legendInkLedge: 'インク足場',
    legendGravity: '重力',
    legendTalk: '会話',
    legendRetry: 'やり直し',
    legendHint: 'ヒント',
    copper: 'カッパー',
    cobalt: 'コバルト',
    active: '発動中',
    wait: '待機',
    ready: '準備完了',
  },
  cutscenes: {
    prologue: 'プロローグ',
    epilogue: '第3幕エピローグ',
    skip: 'スキップ',
    skipIntro: '序章をスキップ (Esc)',
    skipEpilogue: '終章をスキップ (Esc)',
    tapToAdvance: '「続ける」をタップして進行',
    pressToContinue: 'Space / Enter で次へ',
    hopIntoCircle: '脈打つ円へ飛び込む',
    ascendAsSovereign: '統治者として昇華する',
    dragSkyMobile: '空をドラッグして4D軸を傾ける',
    dragSkyDesktop: 'Space / Enter · 空をドラッグして4D軸を傾ける',
    introBeats: {
      intro_1: {
        speaker: '語り手',
        line: 'フラットタウンの静かなインクの四角の中で、小さな2Dの存在が羊皮紙の上に休んでいた。そのとき、どこからともなく声なき声が響いた。',
        stageNote: 'フラットタウン · 故郷の四角',
      },
      intro_2: { speaker: '創造主', line: 'こんにちは、ドット？' },
      intro_3: { speaker: 'ドット', line: 'ドット？……誰がいるの？' },
      intro_4: {
        speaker: '創造主',
        line: 'そう、ドット——それとも名前があるのかい？',
        stageNote:
          '会話の途中、四角の外に光り輝く「脈打つ円」が現れる。',
      },
      intro_5: {
        speaker: 'ドット',
        line: 'ううん、名前はないよ……「名前」って何？',
      },
      intro_6: { speaker: 'ドット', line: 'ぼくは誰と話しているの？' },
      intro_7: { speaker: '創造主', line: '私のことはこう呼ぶといい……' },
      intro_8: {
        speaker: 'ドット',
        line: 'えっ？！',
        stageNote:
          '脈打つ円が迫ってくる！ドットは慌てて四角の外へ逃げようとするが、円に追いつかれてしまう。',
      },
      intro_9: {
        speaker: '語り手',
        line: '眩い閃光とともに、ドットはほんの一瞬だけ3次元世界へ引き上げられた。平面では理解できぬ「創造主」の姿を垣間見た後、紙の平面へと落ちた。',
        stageNote: '第3次元への束の間の邂逅',
      },
      intro_10: {
        speaker: '語り手',
        line: 'フラットタウンに戻ると、恐れは驚きへと変わっていた。好奇心に突き動かされ、ドットは紙の隅々を巡り、再び待つ脈打つ円に巡り会う。',
        stageNote: 'フラットタウン · 紙面の果て',
      },
      intro_11: {
        speaker: '創造主',
        line: '来たれ、お前が求めるものは次元を超えた先にある。',
        stageNote:
          'ドットは脈打つ円へ飛び込み、悟りへの旅が始まった。',
      },
    },
    finaleBeats: {
      monarch_end_1: {
        speaker: '語り手',
        line: '20番目の大開口を抜け、ドットは第3幕の空を後にして、角度が第4の軸へ曲がる静寂の超平面へと足を踏み入れた。',
        stageNote: '統治超平面 · 試練20の先',
      },
      monarch_end_2: {
        speaker: '4Dモナーク',
        line: '剪断と位相と砕けたインクの20の試練を越え、なお無傷で立つか、フラットタウンの小さな点よ。',
        stageNote: '第4軸の宮廷',
      },
      monarch_end_3: {
        speaker: 'ドット',
        line: '最初は四角の中で話しかけた相手を知りたかっただけ。けれど奥行きが開き、あなたの影が創造主の空を横切った。頂にあるものを見たかったんだ。',
      },
      monarch_end_4: {
        speaker: '創造主',
        line: 'ドット……折り目を越えて聞こえるか？聖域からはお前の影しか追えない。お前は私の描いた地図よりずっと遠くへ歩んだ。',
        stageNote: '第3次元からの残響',
      },
      monarch_end_5: {
        speaker: '4Dモナーク',
        line: '恐れずW軸を見よ、ドット。高次元は下位の檻ではなく、勇気ある瞳を待つより広い調和なのだ。',
        stageNote: 'W軸の展開',
      },
      monarch_end_6: {
        speaker: 'ドット',
        line: 'それなら、なぜ玉座の前に20もの過酷な試練を築いたの？',
      },
      monarch_end_7: {
        speaker: '4Dモナーク',
        line: '未熟な線は第4軸の剪断に裂かれるからだ。だがお前は速度と位相と静寂を極めた——W軸のハイパーリングを授けよう。',
        stageNote: 'ハイパーリングの授与',
      },
      monarch_end_8: {
        speaker: 'ドット',
        line: 'フラットタウンも創造主の聖域も忘れない。インクの紙面も、彫られた奥行きも、この四軸の王冠もすべて繋げてみせる。',
      },
      monarch_end_9: {
        speaker: '語り手',
        line: '4Dモナークは冠を傾け、ドットを四軸の統治者と認めた。すべての次元がひとつに響き合う。',
        stageNote: '四軸の統治者 · フィナーレ',
      },
    },
  },
  transition: {
    crossing: '大開口を越えて',
    foldingAway: '平面が折りたたまれ……',
    depthAwakens: 'ドットの周囲に「奥行き」が目覚める。',
    enterThirdAxis: '第3軸へ入る',
  },
  sanctuary: {
    meetCreator: '3D創造主と話す',
    speakAgainCreator: '創造主と再び話す',
    acceptNewMission: '新たな使命を受ける',
    depth3D: '3D奥行き',
    slice2D: '2D断面',
    orbitSanctuary: '聖域オービット',
    showControls: '▴ 操作を表示 (H)',
    hideControls: '▾ 操作を隠す (H)',
    controlsBtn: '操作',
    chaptersBtn: 'チャプター',
    dialogueBeats: [
      {
        speaker: '創造主',
        text: 'ようこそ、ドット。ついに平面の羊皮紙を抜け出し、奥行きそのものの中に立ったな。',
      },
      {
        speaker: '創造主',
        text: 'だが聖域の空を見上げてみよ。紫の格子が空を折りたたんでいる——私でさえ何を映しているのか理解できないのだ。',
      },
      {
        speaker: 'Dot',
        text: '待って……あなたにもわからないの？3次元のさらに上の次元があるってこと？！',
      },
      {
        speaker: '創造主',
        text: 'そうだ。高さ・幅・奥行きの先に、4Dモナークが統べる第4次元が存在する。',
      },
      {
        speaker: '創造主',
        text: '新たな使命を受け取れ、ドット。聖域の先にある15のステージを越え、3次元の向こうにある真実を確かめてこい。',
      },
    ],
  },
  chaptersOverlay: {
    journeyPaused: '冒険を一時停止中',
    milestoneBadges: '実績バッジ',
    noBadgesYet: 'まだ解除されたバッジはありません。',
    resumeJourney: '冒険を再開',
    restartFromStart: '最初からやり直す',
    questsShort: '任務',
    lumensShop: 'ルーメンショップ',
    editControlsAndKeys: '操作アイコン・キー設定',
    returnToTitle: 'タイトルへ戻る',
    journeyAtlasKicker:
      '旅のアトラス · 12 → 3D → 15 → 20 → 25 → 12 異変 → 12 特異点',
    selectStage: 'ステージ選択',
    replay4DFinale: '4D終章を再視聴',
    replayIntro: '序章を再視聴',
    allBadges: '全バッジ',
    sanctuaryTitle: '創造主の3D聖域',
    sanctuaryCardTitle: '創造主の聖域（インタラクティブ3D）',
    sanctuaryCardDesc:
      '第1幕レベル12到達後 · 創造主との邂逅 · 新たな真実',
    enter3D: '3Dへ入る',
    unlockAll: '全ステージを解放（第1〜7幕 & 3Dプレビュー）',
    allStagesUnlocked: '全105ステージ解放済み · 第1〜7幕 & 3D聖域',
    titleScreen: 'タイトル画面',
    earned: '獲得済',
    perfect: 'ノーミス',
    completePct: '達成',
    badgesSubtitle:
      'ルーメン収集やノーミス達成で記念バッジを獲得しましょう。',
    unitLabels: {
      level: 'レベル',
      trial: '試練',
      domain: '領域',
      anomaly: '異変',
      singularity: '特異点',
      fold: '折り',
    },
    tabSanctuary: '3D聖域',
    tabBadges: 'バッジ',
    actTabPrefix: '第',
    sagaActs: {
      act_1: {
        actNumber: '第1幕',
        title: 'フラットタウンの彼方へ',
        unitLabel: 'レベル',
        summary:
          '創造主のギミックと強化アイテムに導かれ、ドットは12の2Dステージを越えて3次元へ到達する。',
        milestone: '3D聖域での創造主との出会いへ',
      },
      act_2: {
        actNumber: '第2幕',
        title: '3次元の向こう側',
        unitLabel: 'レベル',
        summary:
          '新たな真実：さらに高次の次元を知ったドットは、15の試練へと旅立つ。',
        milestone: 'レベル15で4Dモナークと邂逅',
      },
      act_3: {
        actNumber: '第3幕',
        title: '4Dモナークの領域',
        unitLabel: '試練',
        summary:
          '高次元幾何学の20の試練を乗り越え、第4軸の決戦へと挑む。',
        milestone: '試練20の先に待つ4Dモナーク・フィナーレ',
      },
      act_4: {
        actNumber: '第4幕',
        title: '四軸の王冠',
        unitLabel: '領域',
        summary:
          '四軸の統治者として戴冠したドットは、25の天界領域を修復する。',
        milestone: '25の統治領域 · プライム連続体',
      },
      act_5: {
        actNumber: '第5幕',
        title: '書かれざる余白',
        unitLabel: '異変',
        summary:
          'ヌルの消去が頁を裂く。異変ポータルが壁と天井へ重力を90°回転させる。',
        milestone: '12の90°異変ステージ＆ボス戦',
      },
      act_6: {
        actNumber: '第6幕',
        title: '第5の軸',
        unitLabel: '特異点',
        summary:
          '消去を修正へと変え、ドットは5つの軸すべてを12の特異点で織り上げる。',
        milestone: '12の調和特異点 · 第5軸の神化',
      },
      act_7: {
        actNumber: '第7幕',
        title: '折りたたまれたキャンバス',
        unitLabel: '折り',
        summary:
          '読者の余白で、ドットは紙面そのものを折り畳み空間の谷間を架橋する。',
        milestone: '8つの折り紙ステージ · キャンバスの達人',
      },
    },
    completeBanners: {
      creator: {
        eyebrow: '第1幕クリア · 新たな使命',
        title: '急転：3Dを超える高次元',
        body: '創造主と出会った先で、第4の次元が聖域の上にそびえ立つことが判明。15の新たなステージが始まります。',
        primaryBtn: '第2幕を開始 · レベル 1 / 15',
      },
      monarch: {
        eyebrow: '第2幕クリア · 4Dモナーク',
        title: '3次元の先が待っている',
        body: '15のステージを越え4Dモナークと対峙。20の過酷な試練が前方に待ち受けます。',
        primaryBtn: '第3幕を開始 · 試練 1 / 20',
      },
      ascension: {
        eyebrow: '第3幕クリア · 昇華せし統治者',
        title: '第4幕解放 · 四軸の王冠',
        body: '4Dハイパーリングを授かり統治者となったドット。25の新たな領域が広がります。',
        primaryBtn: '第4幕を開始 · 領域 1 / 25',
      },
      sovereign_crown: {
        eyebrow: '第4幕クリア · 連続体の織り手',
        title: '第5幕解放 · 書かれざる余白',
        body: '白紙の裂け目とともに90°重力回転の12の異変ステージが出現しました。',
        primaryBtn: '第5幕を開始 · 異変 1 / 12',
      },
      unwritten_margin: {
        eyebrow: '第5幕クリア · 余白を越えて',
        title: '第6幕解放 · 第5軸へ',
        body: '時の残響でヌルを退けたドット。12の調和特異点が今開かれます。',
        primaryBtn: '第6幕を開始 · 特異点 1 / 12',
      },
      fifth_axis: {
        eyebrow: '第6幕クリア · 第5軸の設計者',
        title: '第7幕解放 · 折りたたまれたキャンバス',
        body: '5つの次元を調和させたドットは、紙そのものを折れることを発見。第7幕の8ステージが開かれます。',
        primaryBtn: '第7幕を開始 · 折り 1 / 8',
      },
      folded_canvas: {
        eyebrow: '第7幕クリア · キャンバスの達人',
        title: '全105ステージ完全踏破',
        body: 'フラットタウンの最初の四角から折り紙空間まで、ドットは創造のすべてを極めました。',
        primaryBtn: '3D聖域を再訪',
      },
    },
    rewatchFinale: '4D終章を再視聴',
    continueExploring: '探索を続ける',
    stayInSanctuary: '3D聖域に留まる',
    playAgain: 'もう一度遊ぶ',
    enlightenmentTokens: '悟りのトークン',
    timeAndFalls: 'タイム · 落下数',
    newMilestonesUnlocked: '新規バッジ獲得',
    earnedMilestoneBadges: '獲得済みバッジ',
    totalCountSuffix: '合計',
  },
  shop: {
    atelierExchange: 'アトリエ交換所',
    lumensShop: 'ルーメンショップ',
    availableCurrency: '所持通貨',
    skinsTab: 'スキン',
    powerUpsTab: 'パワーアップ',
    activeAppearance: '現在の装備',
    previewing: 'プレビュー中',
    chapterDefault: 'チャプター標準',
    randomize: 'ランダム',
    endPreview: 'プレビュー終了',
    resetDot: 'ドットを戻す',
    resetBackground: '背景を戻す',
    randomizeOnStart: '開始時にランダム',
    allSkins: 'すべて',
    basicDot: '基本ドット',
    sovereign: 'ソブリン',
    background: '背景',
    act3UnlockedMsg: '第3幕クリア · ソブリンスキン解放済み',
    act3LockedMsg: '第3幕クリアでソブリンスキン解放',
    owned: '所持済',
    dotSkin: 'ドットスキン',
    bgSkin: '背景スキン',
    preview: '試着',
    equippedUnequip: '装備中 · 外す',
    equipSkin: '装備する',
    completeAct3: '第3幕クリアが必要',
    buy: '購入',
    needMorePrefix: 'あと',
    needMoreSuffix: '不足',
    powerUpSatchel: 'パワーアップポーチ',
    charge: '回分',
    charges: '回分',
    armedOnStart: 'ステージ開始時に自動発動',
    none: 'なし',
    clearStartingLoadout: '自動発動を解除',
    armed: '設定済',
    armStart: '開始時に設定',
    useNow: '今すぐ使う',
    instantCast: '即時発動',
    durationLabel: '効果時間',
    hotkeyLabel: 'キー',
    satchel: '所持数',
  },
  quests: {
    dailyRefraction: 'デイリー屈折ミッション',
    dailyQuests: 'デイリー任務',
    availableCurrency: '所持通貨',
    loginStreak: '連続ログイン',
    day: '日',
    days: '日',
    milestoneAwardedToday: '本日ボーナス獲得済',
    todaysQuests: '本日の任務',
    history: '履歴',
    timeUntilReset: 'リセットまで',
    resettingSoon: 'まもなく更新',
    finalHour: '残り1時間以内',
    midnightLocal: '現地0時更新',
    openSkinShop: 'ショップへ',
    completed: '達成',
    claimed: '受取済',
  },
  leaderboard: {
    speedrunRecords: 'タイムアタック記録',
    stageLeaderboard: 'ステージランキング',
    sanctuaryLabel: '創造主の3D聖域',
    watchTopReplay: '1位リプレイ再生',
    playStagePrefix: 'プレイ:',
    noTimesYet: 'このステージの記録はまだありません。',
    noTimesSub: 'クリアすると上位5つのベストタイムが保存されます。',
    rank: '順位',
    time: 'タイム',
    falls: '落下',
    tokens: 'トークン',
    date: '日付',
    replay: '再生',
    watch: '見る',
    footerNote: 'ステージごとに上位5つの記録をローカル保存',
    confirmClear: '削除を確定',
    clearTimes: '記録を消去',
    localTab: 'ローカル Top 5',
    globalTab: 'グローバル記録',
    raceGhost: 'ゴースト対戦',
  },
  controls: {
    kickerPrefix: '入力カスタマイズ',
    title: '操作アイコン・キー設定',
    mirrorLR: '左右反転',
    resetLayout: '初期化',
    saveNewProfile: '新規プロファイル保存',
    touchIconsTab: 'タッチ操作',
    keyBindingsTab: 'キーボード設定',
  },
  replayOverlay: {
    replayLabel: 'リプレイ',
    rankPrefix: '順位 #',
    backToLeaderboard: 'ランキングへ戻る',
    play: '再生',
    pause: '停止',
    replayBtn: '最初から',
    fallsUnit: '落下',
    ptsUnit: 'pts',
  },
  toasts: {
    newBest: '新記録',
    stageClear: 'クリア',
    leaderboardBtn: '記録',
    milestoneBadgeUnlocked: '実績バッジ解除',
    viewBadges: 'バッジを見る',
    dailyQuestComplete: 'デイリー任務達成',
    viewQuests: '任務を見る',
    loginStreakMilestone: '連続ログイン達成',
    consecutiveDays: '日連続',
    progressGuard: 'セーブ保護:',
    tamperMessage:
      '未認証のルーメンやアイテム変更を検出し、データを保護しました。',
    dismiss: '閉じる',
  },
  photoMode: {
    title: 'フォトモード',
    pauseBtn: 'フォトモード',
    hint3D: 'ドラッグで回転・ホイールで拡大',
    hint2D: '画面静止中・フィルターとズームを調整',
    filtersLabel: '写真フィルター',
    filterOriginal: 'オリジナル',
    filterVintageInk: 'ヴィンテージインク',
    filterChromatic: '色収差プリズム',
    filterInkPrism: 'インク＋プリズム',
    intensityLabel: 'フィルター強度',
    vignetteLabel: '周辺減光',
    zoomLabel: 'ズーム',
    stampLabel: 'ステージ刻印',
    captureBtn: '撮影',
    hideUi: 'UIを隠す',
    showUi: 'UIを表示',
    resetView: '視点をリセット',
    backToPause: 'ポーズに戻る',
    saveLatest: 'PNG保存',
    collapseControls: 'パネルを閉じる',
    expandControls: 'フォト設定',
    previewTitle: '撮影した瞬間',
    deleteShot: '削除',
    copyImage: '画像をコピー',
    copied: 'コピー済み！',
    downloadPng: 'PNGをダウンロード',
  },
};

const TRANSLATIONS: Record<SupportedLanguage, TranslationBundle> = {
  en: EN,
  es: ES,
  fr: FR,
  de: DE,
  pt: PT,
  ja: JA,
};

interface LanguageContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: TranslationBundle;
  languageInfo: LanguageOption;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  setLanguage: () => {},
  t: EN,
  languageInfo: LANGUAGE_OPTIONS[0],
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(() =>
    detectInitialLanguage(),
  );

  const setLanguage = useCallback((next: SupportedLanguage) => {
    setLanguageState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
      } catch {
        // Ignore storage write failures
      }
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => {
    const languageInfo =
      LANGUAGE_OPTIONS.find((opt) => opt.code === language) ??
      LANGUAGE_OPTIONS[0];
    return {
      language,
      setLanguage,
      t: TRANSLATIONS[language] ?? EN,
      languageInfo,
    };
  }, [language, setLanguage]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useTranslation(): LanguageContextValue {
  return useContext(LanguageContext);
}
