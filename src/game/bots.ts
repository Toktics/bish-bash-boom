import { getValidTargets, PITS } from './constants';
import type { BrawlSimulation } from './simulation';
import type { BallEntity, PitId } from './types';

/**
 * Balanced, human-paced personality bots so matches feel tense and winnable
 * (not robotic 5,000-point machines!).
 */
export class BotController {
  private cooldowns: Record<PitId, number> = { 0: 1.2, 1: 1.35, 2: 1.25, 3: 1.15 };

  public reset(): void {
    this.cooldowns = { 0: 1.15, 1: 1.35, 2: 1.22, 3: 1.1 };
  }

  public update(sim: BrawlSimulation, dt: number, difficulty = 0.25, humanSeats?: Set<PitId>): void {
    if (!sim.isPlayable() || sim.awaitingFirstFlick) return;
    const diff = Math.max(0, Math.min(1, difficulty));

    for (const cfg of PITS) {
      if (cfg.id === sim.humanPitId) continue;
      if (humanSeats && humanSeats.has(cfg.id)) continue;
      const pitId = cfg.id;
      const player = sim.players[pitId];
      if (player.stunTimer > 0) continue;

      this.cooldowns[pitId] -= dt;
      if (this.cooldowns[pitId] > 0) continue;

      const pitBalls = sim.balls.filter((b) => b.pitId === pitId && b.state === 'in_pit');
      if (pitBalls.length === 0) {
        this.cooldowns[pitId] = 0.45;
        continue;
      }

      const decision = this.pickMove(sim, pitId, pitBalls, diff);
      if (decision) {
        sim.launchBall(decision.ball.id, pitId, decision.target);
      }

      // Scale bot speed smoothly with League difficulty (0=Bronze approachable -> 1=Legend sweaty!)
      const diffScale = 1.0 - diff * 0.34;
      const phaseSpeed = sim.phase === 'frenzy' ? 0.78 : sim.phase === 'ffa1' ? 0.86 : 1.0;
      const baseDelay =
        cfg.personality === 'chaos'
          ? sim.rng.range(1.08, 1.68)
          : cfg.personality === 'sniper'
            ? sim.rng.range(1.16, 1.78)
            : sim.rng.range(1.12, 1.72);

      const panicBoost = pitBalls.length >= 9 ? 0.8 : 1.0;
      this.cooldowns[pitId] = baseDelay * diffScale * phaseSpeed * panicBoost;
    }
  }

  private pickMove(
    sim: BrawlSimulation,
    pitId: PitId,
    balls: BallEntity[],
    diff: number
  ): { ball: BallEntity; target: PitId } | null {
    const validTargets = getValidTargets(pitId, sim.diagonalsOpen);
    const personality = PITS[pitId].personality;

    // 1. Pass bombs (respecting 1.25s no-immediate-return rule)!
    const bomb = balls.find((b) => b.kind === 'bomb');
    if (bomb) {
      const allowed =
        bomb.noReturnTimer > 0 && bomb.lastSenderPit !== null
          ? validTargets.filter((t) => t !== bomb.lastSenderPit)
          : validTargets;
      if (allowed.length > 0) {
        const target = this.pickLeaderOrRandom(sim, allowed, personality === 'bully' ? 0.85 : 0.55);
        return { ball: bomb, target };
      }
    }

    // 2. Prioritize Golden 2x balls!
    const golden = balls.find((b) => b.kind === 'golden');
    if (golden) {
      return { ball: golden, target: this.pickLeaderOrRandom(sim, validTargets, 0.5) };
    }

    // 3. Human-like occasional mis-flicks that tighten as you climb leagues
    const baseMiss = personality === 'bully' ? 0.22 : personality === 'chaos' ? 0.24 : 0.16;
    const missChance = baseMiss * (1.0 - diff * 0.65);
    if (sim.rng.next() < missChance) {
      const chosen = sim.rng.pick(balls);
      const wrongTargets = validTargets.filter((t) => t !== chosen.targetPit);
      if (wrongTargets.length > 0) {
        return { ball: chosen, target: sim.rng.pick(wrongTargets) };
      }
    }

    // 3. Direct colour match to an open pit
    const directMatches = balls.filter(
      (b) => b.targetPit !== null && validTargets.includes(b.targetPit)
    );
    if (directMatches.length > 0) {
      const chosen = sim.rng.pick(directMatches);
      return { ball: chosen, target: chosen.targetPit! };
    }

    // 4. Forward a diagonal ball to an adjacent pit
    const chosen = sim.rng.pick(balls);
    const target = this.pickLeaderOrRandom(sim, validTargets, 0.5);
    return { ball: chosen, target };
  }

  private pickLeaderOrRandom(
    sim: BrawlSimulation,
    validTargets: PitId[],
    leaderBias: number
  ): PitId {
    if (sim.rng.next() < leaderBias) {
      let best = validTargets[0];
      let bestScore = -1;
      for (const t of validTargets) {
        const s = sim.players[t].score;
        if (s > bestScore) {
          bestScore = s;
          best = t;
        }
      }
      return best;
    }
    return sim.rng.pick(validTargets);
  }
}
