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

  public update(sim: BrawlSimulation, dt: number): void {
    if (!sim.isPlayable()) return;

    for (const cfg of PITS) {
      if (cfg.id === sim.humanPitId) continue;
      const pitId = cfg.id;
      const player = sim.players[pitId];
      if (player.stunTimer > 0) continue;

      this.cooldowns[pitId] -= dt;
      if (this.cooldowns[pitId] > 0) continue;

      const pitBalls = sim.balls.filter((b) => b.pitId === pitId && b.state === 'in_pit');
      if (pitBalls.length === 0) {
        this.cooldowns[pitId] = 0.5;
        continue;
      }

      const decision = this.pickMove(sim, pitId, pitBalls);
      if (decision) {
        sim.launchBall(decision.ball.id, pitId, decision.target);
      }

      // Competitive sweet-spot bot pacing (tight, sweaty matches right to the buzzer!)
      const phaseSpeed = sim.phase === 'frenzy' ? 0.8 : sim.phase === 'ffa1' ? 0.88 : 1.0;
      const baseDelay =
        cfg.personality === 'chaos'
          ? sim.rng.range(1.18, 1.85)
          : cfg.personality === 'sniper'
            ? sim.rng.range(1.28, 1.95)
            : sim.rng.range(1.22, 1.9);

      const panicBoost = pitBalls.length >= 9 ? 0.82 : 1.0;
      this.cooldowns[pitId] = baseDelay * phaseSpeed * panicBoost;
    }
  }

  private pickMove(
    sim: BrawlSimulation,
    pitId: PitId,
    balls: BallEntity[]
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
        const target = this.pickLeaderOrRandom(sim, allowed, personality === 'bully' ? 0.8 : 0.45);
        return { ball: bomb, target };
      }
    }

    // 2. Realistic human-like occasional mis-flicks (targets a NON-matching pit so bot streaks
    // actually break like real human players instead of snowballing to ×6 all match!)
    const missChance = personality === 'bully' ? 0.28 : personality === 'chaos' ? 0.3 : 0.22;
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
