export type PitId = 0 | 1 | 2 | 3;

export type BallKind = 'normal' | 'bomb' | 'golden' | 'giant';

export type RoundPhase =
  | 'idle'
  | 'intro_boingers'
  | 'intro_balls'
  | 'intro_brawl'
  | 'warmup'
  | 'pressure'
  | 'ffa1'
  | 'chaos'
  | 'frenzy'
  | 'times_up'
  | 'finished';

export type RoundTwistId = 'standard' | 'gold_rush' | 'bomb_blitz' | 'double_bombs' | 'giant_frenzy' | 'extended_ffa';

export interface RoundTwist {
  id: RoundTwistId;
  label: string;
  description: string;
}

export type BotPersonality = 'human' | 'bully' | 'sniper' | 'chaos';

export type MascotMood = 'idle' | 'smug' | 'panic' | 'soot' | 'cheer';

export interface PitConfig {
  id: PitId;
  name: string;
  colourName: string;
  hex: string;
  hexNum: number;
  rimHex: string;
  emblem: 'star' | 'crown' | 'skull' | 'bolt';
  mascotImg: string;
  mascotSprites: Record<MascotMood, string>;
  /** Optional alternate eye-blink / wink / flinch frames for each mood */
  mascotAltSprites?: Partial<Record<MascotMood, string>>;
  x: number;
  z: number;
  personality: BotPersonality;
  isHuman: boolean;
}

export interface BallEntity {
  /** Client-only presentation pose. Never packed into an authoritative snapshot. */
  visual?: { lx: number; lz: number; y: number; rotX: number; rotZ: number; flightT?: number };
  id: number;
  kind: BallKind;
  /** For normal & giant balls, the matching destination pit colour. For bomb/golden, null. */
  targetPit: PitId | null;
  /** Current owning pit (while inside a pit or dropping into it). */
  pitId: PitId;
  /** Local position inside the pit (x, z in world units relative to pit center). */
  lx: number;
  lz: number;
  /** Velocity in pit space. */
  vx: number;
  vz: number;
  /** Vertical height above pit floor (for drops, bounces, flights). */
  y: number;
  vy: number;
  /** Visual radius in world units. */
  radius: number;
  mass: number;
  /** State of the ball */
  state: 'dropping' | 'in_pit' | 'flying';
  /** Flight data when state === 'flying' */
  flight?: {
    fromPit: PitId;
    toPit: PitId;
    startX: number;
    startZ: number;
    endX: number;
    endZ: number;
    t: number;
    duration: number;
    arcHeight: number;
    throwerPit: PitId;
    isDiagonal: boolean;
    diagonalsWereOpen: boolean;
  };
  /** Bomb timer in seconds */
  fuseRemaining: number;
  fuseMax: number;
  /** Bomb no-immediate-return protection */
  lastSenderPit: PitId | null;
  noReturnTimer: number;
  /** Squash-and-stretch impulse (0 = neutral, >0 = squashed vertically, <0 = stretched) */
  squash: number;
  /** Accumulated rolling rotation */
  rotX: number;
  rotZ: number;
  /** Age in seconds */
  age: number;
}

export interface PlayerState {
  pitId: PitId;
  score: number;
  streak: number;
  maxStreak: number;
  multiplier: number;
  correctDeliveries: number;
  forwards: number;
  sabotages: number;
  bombEscapes: number;
  closeCalls: number;
  cleanSweeps: number;
  bombsTaken: number;
  overflows: number;
  /** Brief stun after overflow or bomb hit */
  stunTimer: number;
  /** Fair universal throw cadence (0.14s) so desktop & mobile share the same max APM ceiling */
  throwCooldown: number;
  /** Visual flash timer for pit rim */
  rimFlash: number;
  rimFlashColour: string;
  /** Physical trampoline ring recoil bounce (0..1) */
  rimRecoil: number;
}

export type GameEvent =
  | { type: 'intro_step'; step: 'boingers' | 'balls' | 'count_3' | 'count_2' | 'count_1' | 'brawl' }
  | { type: 'times_up' }
  | { type: 'phase_change'; phase: RoundPhase; label: string; diagonalsOpen: boolean }
  | { type: 'countdown_tick'; seconds: number; reason: 'ffa' | 'end' }
  | { type: 'ball_drop'; pitId: PitId; ballId: number; kind: BallKind }
  | { type: 'ball_bounce'; pitId: PitId; worldX: number; worldZ: number; intensity: number }
  | { type: 'rim_hit'; pitId: PitId; worldX: number; worldZ: number; hex: string }
  | { type: 'ball_launch'; fromPit: PitId; toPit: PitId; ballId: number; kind: BallKind; isDiagonal: boolean }
  | {
      type: 'score_popup';
      pitId: PitId;
      worldX: number;
      worldZ: number;
      text: string;
      subtext?: string;
      colour: string;
      big?: boolean;
    }
  | { type: 'ball_pop'; worldX: number; worldZ: number; hex: string; isGolden: boolean }
  | { type: 'bomb_explode'; pitId: PitId; worldX: number; worldZ: number }
  | { type: 'overflow'; pitId: PitId; worldX: number; worldZ: number }
  | { type: 'clean_sweep'; pitId: PitId; worldX: number; worldZ: number }
  | { type: 'match_end'; rankings: PlayerRanking[] };

export interface PlayerRanking {
  pitId: PitId;
  name: string;
  colourName: string;
  hex: string;
  isHuman: boolean;
  rawScore: number;
  remainingBalls: number;
  ballPenalty: number;
  finalScore: number;
  correctDeliveries: number;
  maxStreak: number;
  bombEscapes: number;
  cleanSweeps: number;
  rank: number;
}

export interface MatchConfig {
  seed: number;
  isDaily: boolean;
  dailyDateStr?: string;
  humanPitId: PitId;
  mode: 'solo' | 'multiplayer' | 'daily';
  twist: RoundTwist;
}
