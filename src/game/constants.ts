import type { PitConfig, PitId, RoundTwist } from './types';

/** World-space arena layout — BIGGER trampoline pits so they dominate the screen */
export const PIT_OFFSET = 4.45;
export const PIT_RADIUS = 3.45;
export const PIT_WALL_HEIGHT = 0.72;

export const BALL_RADIUS = 0.62;
export const GIANT_BALL_RADIUS = 0.88;
export const BOMB_RADIUS = 0.68;
export const GOLDEN_RADIUS = 0.64;

/** Tight, punchy 60-second arcade match */
export const MATCH_DURATION = 60;
export const MAX_PIT_CAPACITY = 14;
export const INITIAL_DROP_COUNT = 5;
export const REMAINING_BALL_PENALTY = 15;

export const PITS: readonly PitConfig[] = [
  {
    id: 0,
    name: 'BULLY',
    colourName: 'RED',
    hex: '#f02438',
    hexNum: 0xf02438,
    rimHex: '#ff4759',
    emblem: 'star',
    mascotImg: './char-red-idle.png',
    mascotSprites: {
      idle: './char-red-idle.png',
      smug: './char-red-smug.png',
      panic: './char-red-panic.png',
      soot: './char-red-soot.png',
      cheer: './char-red-cheer.png',
    },
    mascotAltSprites: {
      idle: './char-red-idle-alt.png',
      smug: './char-red-smug-alt.png',
      panic: './char-red-panic-alt.png',
    },
    x: -PIT_OFFSET,
    z: -PIT_OFFSET,
    personality: 'bully',
    isHuman: false,
  },
  {
    id: 1,
    name: 'SNIPER',
    colourName: 'YELLOW',
    hex: '#ffe814',
    hexNum: 0xffe814,
    rimHex: '#fff04d',
    emblem: 'crown',
    mascotImg: './char-yellow-idle.png',
    mascotSprites: {
      idle: './char-yellow-idle.png',
      smug: './char-yellow-smug.png',
      panic: './char-yellow-panic.png',
      soot: './char-yellow-soot.png',
      cheer: './char-yellow-cheer.png',
    },
    mascotAltSprites: {
      idle: './char-yellow-idle-alt.png',
      smug: './char-yellow-smug-alt.png',
      panic: './char-yellow-panic-alt.png',
    },
    x: PIT_OFFSET,
    z: -PIT_OFFSET,
    personality: 'sniper',
    isHuman: false,
  },
  {
    id: 2,
    name: 'YOU',
    colourName: 'GREEN',
    hex: '#72e014',
    hexNum: 0x72e014,
    rimHex: '#92f533',
    emblem: 'skull',
    mascotImg: './char-green-idle.png',
    mascotSprites: {
      idle: './char-green-idle.png',
      smug: './char-green-smug.png',
      panic: './char-green-panic.png',
      soot: './char-green-soot.png',
      cheer: './char-green-cheer.png',
    },
    mascotAltSprites: {
      idle: './char-green-idle-alt.png',
      smug: './char-green-smug-alt.png',
      panic: './char-green-panic-alt.png',
    },
    x: -PIT_OFFSET,
    z: PIT_OFFSET,
    personality: 'human',
    isHuman: true,
  },
  {
    id: 3,
    name: 'CHAOS',
    colourName: 'BLUE',
    hex: '#00b4ff',
    hexNum: 0x00b4ff,
    rimHex: '#38cbff',
    emblem: 'bolt',
    mascotImg: './char-blue-idle.png',
    mascotSprites: {
      idle: './char-blue-idle.png',
      smug: './char-blue-smug.png',
      panic: './char-blue-panic.png',
      soot: './char-blue-soot.png',
      cheer: './char-blue-cheer.png',
    },
    mascotAltSprites: {
      idle: './char-blue-idle-alt.png',
      smug: './char-blue-smug-alt.png',
      panic: './char-blue-panic-alt.png',
    },
    x: PIT_OFFSET,
    z: PIT_OFFSET,
    personality: 'chaos',
    isHuman: false,
  },
] as const;

export const HUMAN_PIT_ID: PitId = 2;

export const ADJACENT_PITS: Record<PitId, [PitId, PitId]> = {
  0: [1, 2],
  1: [0, 3],
  2: [0, 3],
  3: [1, 2],
};

export const DIAGONAL_PIT: Record<PitId, PitId> = {
  0: 3,
  1: 2,
  2: 1,
  3: 0,
};

export function isDiagonalPair(a: PitId, b: PitId): boolean {
  return DIAGONAL_PIT[a] === b;
}

export function getValidTargets(from: PitId, diagonalsOpen: boolean): PitId[] {
  const adj = ADJACENT_PITS[from];
  return diagonalsOpen ? [adj[0], adj[1], DIAGONAL_PIT[from]] : [adj[0], adj[1]];
}

/** Streak thresholds for Balatro-style multiplier climb */
export function multiplierForStreak(streak: number): number {
  if (streak >= 18) return 6;
  if (streak >= 13) return 5;
  if (streak >= 9) return 4;
  if (streak >= 5) return 3;
  if (streak >= 2) return 2;
  return 1;
}

export function nextMultiplierProgress(streak: number): { current: number; nextAt: number; ratio: number } {
  const thresholds = [0, 2, 5, 9, 13, 18];
  for (let i = 0; i < thresholds.length - 1; i++) {
    if (streak < thresholds[i + 1]) {
      const span = thresholds[i + 1] - thresholds[i];
      return {
        current: streak - thresholds[i],
        nextAt: span,
        ratio: (streak - thresholds[i]) / span,
      };
    }
  }
  return { current: 1, nextAt: 1, ratio: 1 };
}

export const ROUND_TWISTS: readonly RoundTwist[] = [
  {
    id: 'standard',
    label: 'CLASSIC BRAWL',
    description: 'Pure 60-second arena chaos',
  },
];
