import { sdk } from './sdk';
import type { PitId } from './types';

export type ArenaThemeId = 'cobalt' | 'lava' | 'neon' | 'candy';
export type BallStyleId = 'plastic' | 'chrome' | 'neon' | 'billiard';

export interface LeagueTier {
  id: string;
  name: string;
  icon: string;
  minTrophies: number;
  color: string;
}

export const LEAGUE_TIERS: readonly LeagueTier[] = [
  { id: 'bronze', name: 'BRONZE', icon: '🥉', minTrophies: 0, color: '#e39652' },
  { id: 'silver', name: 'SILVER', icon: '🥈', minTrophies: 100, color: '#d4e2f7' },
  { id: 'gold', name: 'GOLD', icon: '🥇', minTrophies: 250, color: '#ffe033' },
  { id: 'platinum', name: 'PLATINUM', icon: '💎', minTrophies: 450, color: '#5ce8ff' },
  { id: 'diamond', name: 'DIAMOND', icon: '👑', minTrophies: 700, color: '#c47dff' },
  { id: 'legend', name: 'BOOM LEGEND', icon: '🔥', minTrophies: 1000, color: '#ff4759' },
] as const;

export interface ArenaThemeConfig {
  id: ArenaThemeId;
  name: string;
  cost: number;
  previewGrad: string;
  bgHex: number;
  floorCenter: string;
  floorMid: string;
  floorEdge: string;
  rayColor: string;
  ringColor: string;
  pitBedHex: number;
  collarHex: number;
}

export const ARENA_THEMES: readonly ArenaThemeConfig[] = [
  {
    id: 'cobalt',
    name: 'GAME SHOW',
    cost: 0,
    previewGrad: 'linear-gradient(135deg, #224db8, #0d2057)',
    bgHex: 0x0c1b4a,
    floorCenter: '#224db8',
    floorMid: '#14307c',
    floorEdge: '#08143b',
    rayColor: 'rgba(130, 195, 255, 0.055)',
    ringColor: 'rgba(160, 212, 255, 0.12)',
    pitBedHex: 0x0d1736,
    collarHex: 0x162756,
  },
  {
    id: 'lava',
    name: 'LAVA PIT',
    cost: 200,
    previewGrad: 'linear-gradient(135deg, #c92a14, #3d0c08)',
    bgHex: 0x240806,
    floorCenter: '#8f220e',
    floorMid: '#4f100a',
    floorEdge: '#1c0504',
    rayColor: 'rgba(255, 145, 50, 0.065)',
    ringColor: 'rgba(255, 160, 70, 0.14)',
    pitBedHex: 0x1f0a09,
    collarHex: 0x3b1510,
  },
  {
    id: 'neon',
    name: 'CYBER ARCADE',
    cost: 400,
    previewGrad: 'linear-gradient(135deg, #6214b8, #120933)',
    bgHex: 0x11072e,
    floorCenter: '#4b1699',
    floorMid: '#240b59',
    floorEdge: '#0c0424',
    rayColor: 'rgba(210, 110, 255, 0.06)',
    ringColor: 'rgba(90, 235, 255, 0.16)',
    pitBedHex: 0x110a29,
    collarHex: 0x261452,
  },
  {
    id: 'candy',
    name: 'CANDY POP',
    cost: 600,
    previewGrad: 'linear-gradient(135deg, #ff4d94, #5c166b)',
    bgHex: 0x2b0b3d,
    floorCenter: '#b82574',
    floorMid: '#681554',
    floorEdge: '#270833',
    rayColor: 'rgba(255, 190, 230, 0.07)',
    ringColor: 'rgba(255, 225, 140, 0.16)',
    pitBedHex: 0x210a30,
    collarHex: 0x451659,
  },
] as const;

export interface BallStyleConfig {
  id: BallStyleId;
  name: string;
  cost: number;
  desc: string;
}

export const BALL_STYLES: readonly BallStyleConfig[] = [
  { id: 'plastic', name: 'TOY GLOSS', cost: 0, desc: 'Classic glossy ball-pit spheres' },
  { id: 'chrome', name: 'CHROME PINBALL', cost: 250, desc: 'Metallic mirror-shine spheres' },
  { id: 'neon', name: 'NEON PULSE', cost: 450, desc: 'Electric arcade glow rims' },
  { id: 'billiard', name: 'POOL PRO', cost: 650, desc: 'Crisp white-ringed pool balls' },
] as const;

export type QuestKind = 'matches' | 'bombs' | 'streak' | 'wins' | 'sweeps';

export interface QuestItem {
  id: string;
  kind: QuestKind;
  label: string;
  target: number;
  progress: number;
  reward: number;
  claimed: boolean;
}

export interface MetaProfile {
  coins: number;
  trophies: number;
  wins: number;
  gamesPlayed: number;
  bestScore: number;
  selectedPit: PitId;
  selectedArena: ArenaThemeId;
  selectedBallStyle: BallStyleId;
  unlockedArenas: ArenaThemeId[];
  unlockedBallStyles: BallStyleId[];
  quests: QuestItem[];
}

export interface RoundRewardSummary {
  rank: number;
  baseCoins: number;
  trophyDelta: number;
  rankUpTo: LeagueTier | null;
  doubled: boolean;
}

const META_KEY = 'bbb_meta_profile_v2';

function validQuest(value: unknown): value is QuestItem {
  if (!value || typeof value !== 'object') return false;
  const q = value as Partial<QuestItem>;
  return typeof q.id === 'string' && q.id.length <= 100 && typeof q.label === 'string' && q.label.length <= 120
    && !/[<>&]/.test(q.label) && ['matches', 'bombs', 'streak', 'sweeps', 'wins'].includes(q.kind ?? '')
    && [q.target, q.progress, q.reward].every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0)
    && (q.target ?? 0) > 0 && typeof q.claimed === 'boolean';
}

function savedCounter(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;
}

function makeStarterQuests(): QuestItem[] {
  return [
    {
      id: 'q_matches',
      kind: 'matches',
      label: 'Score 20 colour matches',
      target: 20,
      progress: 0,
      reward: 120,
      claimed: false,
    },
    {
      id: 'q_bombs',
      kind: 'bombs',
      label: 'Pass 4 hot-potato bombs',
      target: 4,
      progress: 0,
      reward: 150,
      claimed: false,
    },
    {
      id: 'q_streak',
      kind: 'streak',
      label: 'Hit a 5+ match streak',
      target: 5,
      progress: 0,
      reward: 180,
      claimed: false,
    },
  ];
}

function makeNextQuest(kind: QuestKind, tier: number): QuestItem {
  const id = `q_${kind}_${Date.now()}_${Math.floor(Math.random() * 999)}`;
  if (kind === 'matches') {
    const target = 25 + tier * 10;
    return { id, kind, label: `Score ${target} colour matches`, target, progress: 0, reward: 140 + tier * 25, claimed: false };
  }
  if (kind === 'bombs') {
    const target = 5 + tier * 2;
    return { id, kind, label: `Pass ${target} hot-potato bombs`, target, progress: 0, reward: 160 + tier * 25, claimed: false };
  }
  if (kind === 'streak') {
    const target = Math.min(12, 6 + tier * 2);
    return { id, kind, label: `Hit a ${target}+ match streak`, target, progress: 0, reward: 190 + tier * 30, claimed: false };
  }
  if (kind === 'sweeps') {
    return { id, kind, label: 'Score a Clean Sweep', target: 1, progress: 0, reward: 220, claimed: false };
  }
  return { id, kind: 'wins', label: 'Win 1st Place in a Brawl', target: 1, progress: 0, reward: 250, claimed: false };
}

export function getLeagueForTrophies(trophies: number): {
  tier: LeagueTier;
  nextTier: LeagueTier | null;
  progressRatio: number;
} {
  let current = LEAGUE_TIERS[0];
  let next: LeagueTier | null = LEAGUE_TIERS[1];
  for (let i = 0; i < LEAGUE_TIERS.length; i++) {
    if (trophies >= LEAGUE_TIERS[i].minTrophies) {
      current = LEAGUE_TIERS[i];
      next = LEAGUE_TIERS[i + 1] ?? null;
    }
  }
  if (!next) {
    return { tier: current, nextTier: null, progressRatio: 1 };
  }
  const span = next.minTrophies - current.minTrophies;
  return {
    tier: current,
    nextTier: next,
    progressRatio: Math.max(0, Math.min(1, (trophies - current.minTrophies) / span)),
  };
}

export class MetaManager {
  public profile: MetaProfile;
  public readonly isPreviewMode: boolean;

  constructor() {
    this.isPreviewMode =
      import.meta.env.DEV && typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('preview') === '1';
    this.profile = this.load();
    if (this.isPreviewMode) {
      this.profile.unlockedArenas = ARENA_THEMES.map((a) => a.id);
      this.profile.unlockedBallStyles = BALL_STYLES.map((b) => b.id);
    }
  }

  private load(): MetaProfile {
    const raw = sdk.readStorage(META_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Partial<MetaProfile>;
        const arenas = ARENA_THEMES.map(a => a.id);
        const balls = BALL_STYLES.map(b => b.id);
        const unlockedArenas = [...new Set<ArenaThemeId>(['cobalt', ...(Array.isArray(parsed.unlockedArenas) ? parsed.unlockedArenas.filter(id => arenas.includes(id)) : [])])];
        const unlockedBallStyles = [...new Set<BallStyleId>(['plastic', ...(Array.isArray(parsed.unlockedBallStyles) ? parsed.unlockedBallStyles.filter(id => balls.includes(id)) : [])])];
        return {
          coins: savedCounter(parsed.coins, 100),
          trophies: savedCounter(parsed.trophies),
          wins: savedCounter(parsed.wins),
          gamesPlayed: savedCounter(parsed.gamesPlayed),
          bestScore: savedCounter(parsed.bestScore),
          selectedPit: Number.isInteger(parsed.selectedPit) && (parsed.selectedPit ?? -1) >= 0 && (parsed.selectedPit ?? 4) <= 3 ? parsed.selectedPit! : 2,
          selectedArena: parsed.selectedArena && unlockedArenas.includes(parsed.selectedArena) ? parsed.selectedArena : 'cobalt',
          selectedBallStyle: parsed.selectedBallStyle && unlockedBallStyles.includes(parsed.selectedBallStyle) ? parsed.selectedBallStyle : 'plastic',
          unlockedArenas,
          unlockedBallStyles,
          quests: Array.isArray(parsed.quests) && parsed.quests.length === 3 && parsed.quests.every(validQuest) ? parsed.quests : makeStarterQuests(),
        };
      } catch {
        // Corrupted storage fallback
      }
    }
    return {
      coins: 100,
      trophies: 0,
      wins: 0,
      gamesPlayed: 0,
      bestScore: 0,
      selectedPit: 2,
      selectedArena: 'cobalt',
      selectedBallStyle: 'plastic',
      unlockedArenas: ['cobalt'],
      unlockedBallStyles: ['plastic'],
      quests: makeStarterQuests(),
    };
  }

  public save(): void {
    if (this.isPreviewMode) return;
    sdk.writeStorage(META_KEY, JSON.stringify(this.profile));
  }

  public recordMatchResult(params: {
    rank: number;
    finalScore: number;
    matches: number;
    bombEscapes: number;
    maxStreak: number;
    cleanSweeps: number;
  }): RoundRewardSummary {
    const prevTier = getLeagueForTrophies(this.profile.trophies).tier;

    const coinTable = [0, 80, 50, 30, 20];
    const trophyTable = [0, 30, 15, 5, -5];
    const baseCoins = coinTable[params.rank] ?? 20;
    const trophyDelta = trophyTable[params.rank] ?? 0;

    this.profile.coins += baseCoins;
    this.profile.trophies = Math.max(0, this.profile.trophies + trophyDelta);
    this.profile.gamesPlayed++;
    if (params.rank === 1) this.profile.wins++;
    if (params.finalScore > this.profile.bestScore) {
      this.profile.bestScore = params.finalScore;
    }

    // Update live quests
    for (const q of this.profile.quests) {
      if (q.claimed) continue;
      if (q.kind === 'matches') q.progress = Math.min(q.target, q.progress + params.matches);
      else if (q.kind === 'bombs') q.progress = Math.min(q.target, q.progress + params.bombEscapes);
      else if (q.kind === 'streak') q.progress = Math.max(q.progress, Math.min(q.target, params.maxStreak));
      else if (q.kind === 'sweeps') q.progress = Math.min(q.target, q.progress + params.cleanSweeps);
      else if (q.kind === 'wins' && params.rank === 1) q.progress = Math.min(q.target, q.progress + 1);
    }

    const newTier = getLeagueForTrophies(this.profile.trophies).tier;
    const rankUpTo = newTier.minTrophies > prevTier.minTrophies ? newTier : null;

    this.save();
    return {
      rank: params.rank,
      baseCoins,
      trophyDelta,
      rankUpTo,
      doubled: false,
    };
  }

  public addBonusCoins(amount: number): void {
    this.profile.coins += amount;
    this.save();
  }

  public claimQuest(questId: string): number {
    const idx = this.profile.quests.findIndex((q) => q.id === questId);
    if (idx === -1) return 0;
    const q = this.profile.quests[idx];
    if (q.claimed || q.progress < q.target) return 0;

    const reward = q.reward;
    this.profile.coins += reward;
    // Rotate in a fresh quest whose kind isn't already active in another slot!
    const pool: QuestKind[] = ['matches', 'bombs', 'streak', 'wins', 'sweeps'];
    const otherKinds = new Set(
      this.profile.quests.filter((_, i) => i !== idx).map((item) => item.kind)
    );
    const available = pool.filter((k) => !otherKinds.has(k));
    const nextKind =
      available.length > 0
        ? available[(idx + this.profile.gamesPlayed) % available.length]
        : pool[(idx + this.profile.gamesPlayed + 1) % pool.length];
    this.profile.quests[idx] = makeNextQuest(nextKind, Math.min(4, Math.floor(this.profile.gamesPlayed / 4) + 1));
    this.save();
    return reward;
  }

  public countClaimableQuests(): number {
    return this.profile.quests.filter((q) => !q.claimed && q.progress >= q.target).length;
  }

  public selectPit(pitId: PitId): void {
    this.profile.selectedPit = pitId;
    this.save();
  }

  public selectOrBuyArena(id: ArenaThemeId): boolean {
    if (this.profile.selectedArena === id) return false;
    if (this.profile.unlockedArenas.includes(id)) {
      this.profile.selectedArena = id;
      this.save();
      return true;
    }
    const cfg = ARENA_THEMES.find((t) => t.id === id);
    if (!cfg || this.profile.coins < cfg.cost) return false;
    this.profile.coins -= cfg.cost;
    this.profile.unlockedArenas.push(id);
    this.profile.selectedArena = id;
    this.save();
    return true;
  }

  public selectOrBuyBallStyle(id: BallStyleId): boolean {
    if (this.profile.selectedBallStyle === id) return false;
    if (this.profile.unlockedBallStyles.includes(id)) {
      this.profile.selectedBallStyle = id;
      this.save();
      return true;
    }
    const cfg = BALL_STYLES.find((s) => s.id === id);
    if (!cfg || this.profile.coins < cfg.cost) return false;
    this.profile.coins -= cfg.cost;
    this.profile.unlockedBallStyles.push(id);
    this.profile.selectedBallStyle = id;
    this.save();
    return true;
  }
}
