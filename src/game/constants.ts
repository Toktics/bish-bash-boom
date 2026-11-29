import type { PitConfig, PitId, RoundTwist } from './types';

/** World-space arena layout — BIGGER trampoline pits so they dominate the screen */
export const PIT_OFFSET = 4.45;
export const PIT_RADIUS = 3.45;
export const PIT_WALL_HEIGHT = 0.72;

export const BALL_RADIUS = 0.72;
export const GIANT_BALL_RADIUS = 0.96;
export const BOMB_RADIUS = 0.78;
export const GOLDEN_RADIUS = 0.74;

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
    mascotImg: './char-red-idle.webp?v=3',
    mascotSprites: {
      idle: './char-red-idle.webp?v=3',
      smug: './char-red-smug.webp?v=3',
      panic: './char-red-panic.webp?v=3',
      soot: './char-red-soot.webp?v=3',
      cheer: './char-red-cheer.webp?v=3',
    },
    mascotAltSprites: {
      idle: './char-red-idle-alt.webp?v=3',
      smug: './char-red-smug-alt.webp?v=3',
      panic: './char-red-panic-alt.webp?v=3',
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
    mascotImg: './char-yellow-idle.webp?v=3',
    mascotSprites: {
      idle: './char-yellow-idle.webp?v=3',
      smug: './char-yellow-smug.webp?v=3',
      panic: './char-yellow-panic.webp?v=3',
      soot: './char-yellow-soot.webp?v=3',
      cheer: './char-yellow-cheer.webp?v=3',
    },
    mascotAltSprites: {
      idle: './char-yellow-idle-alt.webp?v=3',
      smug: './char-yellow-smug-alt.webp?v=3',
      panic: './char-yellow-panic-alt.webp?v=3',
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
    mascotImg: './char-green-idle.webp?v=3',
    mascotSprites: {
      idle: './char-green-idle.webp?v=3',
      smug: './char-green-smug.webp?v=3',
      panic: './char-green-panic.webp?v=3',
      soot: './char-green-soot.webp?v=3',
      cheer: './char-green-cheer.webp?v=3',
    },
    mascotAltSprites: {
      idle: './char-green-idle-alt.webp?v=3',
      smug: './char-green-smug-alt.webp?v=3',
      panic: './char-green-panic-alt.webp?v=3',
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
    mascotImg: './char-blue-idle.webp?v=3',
    mascotSprites: {
      idle: './char-blue-idle.webp?v=3',
      smug: './char-blue-smug.webp?v=3',
      panic: './char-blue-panic.webp?v=3',
      soot: './char-blue-soot.webp?v=3',
      cheer: './char-blue-cheer.webp?v=3',
    },
    mascotAltSprites: {
      idle: './char-blue-idle-alt.webp?v=3',
      smug: './char-blue-smug-alt.webp?v=3',
      panic: './char-blue-panic-alt.webp?v=3',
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
  {
    id: 'gold_rush',
    label: 'GOLD RUSH!',
    description: 'Extra 2× Golden Balls drop in!',
  },
  {
    id: 'bomb_blitz',
    label: 'BOMB BLITZ!',
    description: 'Faster hot-potato bomb drops!',
  },
];
