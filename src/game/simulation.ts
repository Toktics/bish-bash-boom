import {
  ADJACENT_PITS,
  BALL_RADIUS,
  BOMB_RADIUS,
  DIAGONAL_PIT,
  INITIAL_DROP_COUNT,
  isDiagonalPair,
  MATCH_DURATION,
  MAX_PIT_CAPACITY,
  multiplierForStreak,
  PITS,
  PIT_RADIUS,
  REMAINING_BALL_PENALTY,
} from './constants';
import { packBall, unpackBall, type NetSnapshot } from './net';
import { SeededRNG } from './rng';
import { isPitId } from './protocol';
import type {
  BallEntity,
  BallKind,
  GameEvent,
  MatchConfig,
  PitId,
  PlayerRanking,
  PlayerState,
  RoundPhase,
} from './types';

export class BrawlSimulation {
  public config: MatchConfig;
  public rng: SeededRNG;

  public phase: RoundPhase = 'idle';
  public introTimer = 0;
  public elapsed = 0; // 0..60 during active match
  public diagonalsOpen = false;
  public ffaWarningSeconds = 0;
  /** Randomized Final Frenzy duration between 18 and 25 seconds for every match */
  public frenzyDuration = 20;

  public balls: BallEntity[] = [];
  public players: PlayerState[] = [];
  public events: GameEvent[] = [];
  /** Ball currently magnet-locked by the human player's pointer */
  public grabbedBallId: number | null = null;
  /** Currently selected human pit (supports playing as Red, Yellow, Green, or Blue!) */
  public humanPitId: PitId = 2;

  private nextBallId = 1;
  private dropTimer = 0;
  private initialDropsRemaining = 0;
  private initialDropInterval = 0;
  private lastWarningSec = -1;
  private lastEndSec = -1;
  private bombCooldown = 8;
  private waveIndex = 0;
  private introStepIndex = 0;
  private timesUpTimer = 0;
  public awaitingFirstFlick = false;

  constructor(config: MatchConfig) {
    this.config = config;
    this.humanPitId = config.humanPitId;
    this.rng = new SeededRNG(config.seed);
    this.resetPlayers();
  }

  private resetPlayers(): void {
    this.players = PITS.map((p) => ({
      pitId: p.id,
      score: 0,
      streak: 0,
      maxStreak: 0,
      multiplier: 1,
      correctDeliveries: 0,
      forwards: 0,
      sabotages: 0,
      bombEscapes: 0,
      closeCalls: 0,
      cleanSweeps: 0,
      bombsTaken: 0,
      overflows: 0,
      stunTimer: 0,
      throwCooldown: 0,
      rimFlash: 0,
      rimFlashColour: p.hex,
      rimRecoil: 0,
    }));
  }

  public startMatch(config: MatchConfig, requireFirstFlick = false): void {
    this.config = config;
    this.humanPitId = config.humanPitId;
    this.rng = new SeededRNG(config.seed);
    this.balls = [];
    this.events = [];
    this.grabbedBallId = null;
    this.awaitingFirstFlick = requireFirstFlick;
    this.nextBallId = 1;
    this.elapsed = 0;
    this.introTimer = 0;
    this.diagonalsOpen = false;
    this.ffaWarningSeconds = 0;
    this.frenzyDuration = this.rng.int(18, 25);
    this.dropTimer = 1.9;
    this.initialDropsRemaining = INITIAL_DROP_COUNT;
    this.initialDropInterval = 0;
    this.lastWarningSec = -1;
    this.lastEndSec = -1;
    this.bombCooldown = 0.6; // First bomb drops right as Pressure phase begins!
    this.waveIndex = 0;
    this.introStepIndex = 0;
    this.timesUpTimer = 0;
    this.resetPlayers();

    if (requireFirstFlick) {
      // Blumgi-Splash style interactive frame-1 tutorial: drop 1 single matching ball in your pit!
      const targetPit = ADJACENT_PITS[this.humanPitId][0];
      this.spawnBallInPit(this.humanPitId, 'normal', targetPit, 4.5);
      this.phase = 'warmup';
      return;
    }

    this.phase = 'intro_boingers';
    this.events.push({ type: 'intro_step', step: 'boingers' });
  }

  public isPlayable(): boolean {
    return (
      this.phase === 'warmup' ||
      this.phase === 'pressure' ||
      this.phase === 'ffa1' ||
      this.phase === 'chaos' ||
      this.phase === 'frenzy'
    );
  }

  public getTimeRemaining(): number {
    return Math.max(0, MATCH_DURATION - this.elapsed);
  }

  public getPitLoadCount(pitId: PitId): number {
    let count = 0;
    for (const b of this.balls) {
      if (b.pitId === pitId && b.state !== 'flying') {
        count += 1;
      }
    }
    return count;
  }

  public drainEvents(): GameEvent[] {
    const out = this.events;
    this.events = [];
    return out;
  }

  public step(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);

    for (const p of this.players) {
      if (p.stunTimer > 0) p.stunTimer = Math.max(0, p.stunTimer - clampedDt);
      if (p.throwCooldown > 0) p.throwCooldown = Math.max(0, p.throwCooldown - clampedDt);
      if (p.rimFlash > 0) p.rimFlash = Math.max(0, p.rimFlash - clampedDt * 2.2);
      if (p.rimRecoil > 0) p.rimRecoil = Math.max(0, p.rimRecoil - clampedDt * 5.5);
    }

    if (this.phase === 'idle' || this.phase === 'finished') {
      this.stepBallPhysics(clampedDt);
      return;
    }

    if (this.phase === 'times_up') {
      this.timesUpTimer += clampedDt;
      this.stepBallPhysics(clampedDt);
      if (this.timesUpTimer >= 1.8) {
        this.finishMatch();
      }
      return;
    }

    if (
      this.phase === 'intro_boingers' ||
      this.phase === 'intro_balls' ||
      this.phase === 'intro_brawl'
    ) {
      this.stepIntro(clampedDt);
      this.stepBallPhysics(clampedDt);
      return;
    }

    if (this.awaitingFirstFlick) {
      this.stepBallPhysics(clampedDt);
      return;
    }

    this.elapsed += clampedDt;
    if (this.elapsed >= MATCH_DURATION) {
      this.elapsed = MATCH_DURATION;
      this.phase = 'times_up';
      this.diagonalsOpen = false;
      this.ffaWarningSeconds = 0;
      this.timesUpTimer = 0;
      this.events.push({ type: 'times_up' });
      return;
    }

    this.updatePhaseAndWarnings();
    this.stepSpawning(clampedDt);
    this.stepBallPhysics(clampedDt);
    this.stepBombs(clampedDt);
  }

  private stepIntro(dt: number): void {
    this.introTimer += dt;

    // Drop initial 5 balls smoothly right from frame 0 while "BISH! -> BASH! -> BOOM!" counts in (~1.75s total!)
    if (this.initialDropsRemaining > 0) {
      this.initialDropInterval -= dt;
      if (this.initialDropInterval <= 0) {
        this.spawnSymmetricWave('normal');
        this.initialDropsRemaining--;
        this.initialDropInterval = 0.16;
      }
    }

    if (this.introStepIndex === 0 && this.introTimer >= 0.55) {
      this.introStepIndex = 1;
      this.phase = 'intro_balls';
      this.events.push({ type: 'intro_step', step: 'balls' });
    } else if (this.introStepIndex === 1 && this.introTimer >= 1.15) {
      this.introStepIndex = 2;
      this.phase = 'intro_brawl';
      this.events.push({ type: 'intro_step', step: 'brawl' });
    } else if (this.introStepIndex === 2 && this.introTimer >= 1.72) {
      this.setPhase('warmup', 'WARM-UP', false);
    }
  }

  /**
   * Tight 60-second rhythm:
   * 0-12s: Warm-up
   * 12-24s: Pressure Builds (Bombs enter!)
   * 24-33s: FREE FOR ALL! (Diagonals open)
   * 33s..(60 - frenzyDuration): Competitive Chaos (if frenzyDuration < 27)
   * (60 - frenzyDuration)..60s: FINAL FRENZY! (18-25s variable climax, diagonals open!)
   */
  private updatePhaseAndWarnings(): void {
    const ffa1Start = 24;
    const ffa1End = 33;
    const frenzyStart = MATCH_DURATION - this.frenzyDuration; // 35..42s

    let warning = 0;
    if (this.elapsed >= ffa1Start - 3 && this.elapsed < ffa1Start) {
      warning = Math.ceil(ffa1Start - this.elapsed);
    } else if (this.elapsed >= frenzyStart - 3 && this.elapsed < frenzyStart && frenzyStart > ffa1End) {
      warning = Math.ceil(frenzyStart - this.elapsed);
    }
    this.ffaWarningSeconds = warning;

    if (warning > 0 && warning !== this.lastWarningSec) {
      this.lastWarningSec = warning;
      this.events.push({ type: 'countdown_tick', seconds: warning, reason: 'ffa' });
    } else if (warning === 0) {
      this.lastWarningSec = -1;
    }

    const rem = Math.ceil(MATCH_DURATION - this.elapsed);
    if (rem <= 5 && rem >= 1 && rem !== this.lastEndSec) {
      this.lastEndSec = rem;
      this.events.push({ type: 'countdown_tick', seconds: rem, reason: 'end' });
    }

    if (this.elapsed < 12) {
      this.setPhase('warmup', 'WARM-UP', false);
    } else if (this.elapsed < ffa1Start) {
      this.setPhase('pressure', 'BOMBS LIVE', false);
    } else if (this.elapsed < ffa1End) {
      this.setPhase('ffa1', '⚡ FREE FOR ALL!', true);
    } else if (this.elapsed < frenzyStart) {
      this.setPhase('chaos', 'LOCKED!', false);
    } else {
      this.setPhase('frenzy', '🔥 FINAL FRENZY!', true);
    }
  }

  private setPhase(phase: RoundPhase, label: string, diagonalsOpen: boolean): void {
    if (this.phase === phase) return;
    this.phase = phase;
    this.diagonalsOpen = diagonalsOpen;
    this.events.push({ type: 'phase_change', phase, label, diagonalsOpen });
  }

  private stepSpawning(dt: number): void {
    let interval = 2.6;
    if (this.phase === 'pressure') interval = 2.2;
    else if (this.phase === 'ffa1') interval = 1.9;
    else if (this.phase === 'chaos') interval = 1.75;
    else if (this.phase === 'frenzy') interval = 1.45;

    this.dropTimer -= dt;
    if (this.dropTimer <= 0) {
      this.dropTimer = interval;
      const isGoldRush = this.config.twist.id === 'gold_rush';
      const goldChance = isGoldRush ? 0.24 : 0.10;
      const shouldSpawnGold = this.elapsed >= 10 && this.rng.next() < goldChance;
      this.spawnSymmetricWave(shouldSpawnGold ? 'golden' : 'normal');
    }

    if (this.elapsed >= 12) {
      this.bombCooldown -= dt;
      if (this.bombCooldown <= 0) {
        const isBlitz = this.config.twist.id === 'bomb_blitz';
        this.bombCooldown =
          this.phase === 'frenzy'
            ? isBlitz ? 6.5 : 8.5
            : isBlitz ? 8.5 : 11.5;
        this.spawnBombFair();
      }
    }
  }

  private spawnSymmetricWave(kind: BallKind): void {
    // Only spawn diagonal-target balls once Free-For-All is imminent/open so new players
    // NEVER suffer confusing locked-diagonal balls during the opening 22 seconds!
    const allowDiagonal = this.diagonalsOpen || this.elapsed >= 22;
    const relSlot =
      allowDiagonal && (this.waveIndex % 3 === 2 || this.rng.next() < 0.34)
        ? 2
        : this.rng.next() < 0.5
          ? 0
          : 1;
    this.waveIndex++;

    for (let i = 0; i < 4; i++) {
      const pitId = i as PitId;
      const targetPit: PitId | null =
        kind === 'normal'
          ? relSlot === 2
            ? DIAGONAL_PIT[pitId]
            : ADJACENT_PITS[pitId][relSlot]
          : null;
      this.spawnBallInPit(pitId, kind, targetPit, 7.2 + this.rng.range(0, 1.8));
    }
  }

  private spawnBombFair(): void {
    const count = this.phase === 'frenzy' ? 2 : 1;
    const firstPit = this.rng.int(0, 3) as PitId;
    const targets: PitId[] = count === 2 ? [firstPit, DIAGONAL_PIT[firstPit]] : [firstPit];

    for (const pitId of targets) {
      const alreadyHasBomb = this.balls.some(
        (b) => b.pitId === pitId && b.state !== 'flying' && b.kind === 'bomb'
      );
      if (!alreadyHasBomb) {
        this.spawnBallInPit(pitId, 'bomb', null, 8.2);
      }
    }
  }

  private spawnBallInPit(
    pitId: PitId,
    kind: BallKind,
    targetPit: PitId | null,
    dropHeight: number
  ): BallEntity {
    const angle = this.rng.range(0, Math.PI * 2);
    const dist = this.rng.range(0.15, PIT_RADIUS * 0.56);
    const radius = kind === 'bomb' ? BOMB_RADIUS : BALL_RADIUS;
    const mass = kind === 'bomb' ? 1.25 : 1.0;

    const ball: BallEntity = {
      id: this.nextBallId++,
      kind,
      targetPit,
      pitId,
      lx: Math.cos(angle) * dist,
      lz: Math.sin(angle) * dist,
      vx: this.rng.range(-3.8, 3.8),
      vz: this.rng.range(-3.8, 3.8),
      y: dropHeight,
      vy: 0,
      radius,
      mass,
      state: 'dropping',
      fuseRemaining: kind === 'bomb' ? 5.2 : 0,
      fuseMax: kind === 'bomb' ? 5.2 : 0,
      lastSenderPit: null,
      noReturnTimer: 0,
      squash: 0,
      rotX: this.rng.range(0, Math.PI * 2),
      rotZ: this.rng.range(0, Math.PI * 2),
      age: 0,
    };

    this.balls.push(ball);
    this.events.push({ type: 'ball_drop', pitId, ballId: ball.id, kind });
    this.checkOverflow(pitId);
    return ball;
  }

  public launchBall(ballId: number, fromPit: PitId, toPit: PitId): boolean {
    if (!Number.isInteger(ballId) || ballId < 1 || !isPitId(fromPit) || !isPitId(toPit)) return false;
    if (!this.isPlayable()) return false;
    if (fromPit === toPit) return false;

    const player = this.players[fromPit];
    if (player.stunTimer > 0 || player.throwCooldown > 0) return false;

    const isDiag = isDiagonalPair(fromPit, toPit);
    if (isDiag && !this.diagonalsOpen) return false;

    const ball = this.balls.find(
      (b) =>
        b.id === ballId &&
        b.pitId === fromPit &&
        (b.state === 'in_pit' || (b.state === 'dropping' && b.y <= 2.4))
    );
    if (!ball) return false;
    if (ball.state === 'dropping') {
      ball.state = 'in_pit';
      ball.y = ball.radius;
      ball.vy = 0;
    }

    if (ball.kind === 'bomb') {
      // Enforce 1.25s no-immediate-return rule so bombs circulate instead of instant ping-pong!
      if (ball.noReturnTimer > 0 && ball.lastSenderPit === toPit) {
        return false;
      }
      player.bombEscapes++;
      if (ball.fuseRemaining <= 1.15) {
        player.closeCalls++;
        const pts = 35;
        player.score += pts;
        this.events.push({
          type: 'score_popup',
          pitId: fromPit,
          worldX: PITS[fromPit].x,
          worldZ: PITS[fromPit].z,
          text: `+${pts}`,
          subtext: 'CLOSE CALL!',
          colour: '#ff9a3c',
          big: true,
        });
      }
      ball.fuseRemaining = Math.max(1.05, ball.fuseRemaining - 0.45);
      ball.lastSenderPit = fromPit;
      ball.noReturnTimer = 1.25;
    }

    player.rimRecoil = 0.75;
    player.throwCooldown = 0.075;
    if (this.grabbedBallId === ball.id) {
      this.grabbedBallId = null;
    }

    const fromCfg = PITS[fromPit];
    const toCfg = PITS[toPit];
    const landAngle = this.rng.range(0, Math.PI * 2);
    const landDist = this.rng.range(0.2, PIT_RADIUS * 0.48);

    ball.state = 'flying';
    ball.squash = -0.15;
    ball.flight = {
      fromPit,
      toPit,
      startX: fromCfg.x + ball.lx,
      startZ: fromCfg.z + ball.lz,
      endX: toCfg.x + Math.cos(landAngle) * landDist,
      endZ: toCfg.z + Math.sin(landAngle) * landDist,
      t: 0,
      duration: isDiag ? 0.4 : 0.32,
      arcHeight: isDiag ? 3.1 : 2.25,
      throwerPit: fromPit,
      isDiagonal: isDiag,
      diagonalsWereOpen: this.diagonalsOpen,
    };

    this.events.push({
      type: 'ball_launch',
      fromPit,
      toPit,
      ballId: ball.id,
      kind: ball.kind,
      isDiagonal: isDiag,
    });

    const remainingInPit = this.balls.filter(
      (b) => b.pitId === fromPit && b.state !== 'flying'
    ).length;
    const isValidClearMove =
      ball.kind === 'bomb' ||
      ball.kind === 'golden' ||
      ball.targetPit === toPit ||
      (!this.diagonalsOpen && ball.targetPit === DIAGONAL_PIT[fromPit]);
    if (remainingInPit === 0 && isValidClearMove && !this.awaitingFirstFlick) {
      player.cleanSweeps++;
      player.streak += 2;
      player.maxStreak = Math.max(player.maxStreak, player.streak);
      player.multiplier = multiplierForStreak(player.streak);
      player.score += 100;
      player.rimFlash = 1.0;
      player.rimFlashColour = '#ffffff';
      this.events.push({
        type: 'clean_sweep',
        pitId: fromPit,
        worldX: fromCfg.x,
        worldZ: fromCfg.z,
      });
      this.events.push({
        type: 'score_popup',
        pitId: fromPit,
        worldX: fromCfg.x,
        worldZ: fromCfg.z - 0.8,
        text: '+100',
        subtext: 'CLEAN SWEEP!',
        colour: '#7cffb2',
        big: true,
      });
    }

    // If we were in the interactive frame-1 first-flick hold, release the full match now!
    if (this.awaitingFirstFlick && fromPit === this.humanPitId) {
      this.awaitingFirstFlick = false;
      this.phase = 'intro_boingers';
      this.introTimer = 0;
      this.introStepIndex = 0;
      this.initialDropsRemaining = INITIAL_DROP_COUNT;
      this.initialDropInterval = 0.1;
      this.events.push({ type: 'intro_step', step: 'boingers' });
    }

    return true;
  }

  private resolveBallArrival(ball: BallEntity): void {
    const flight = ball.flight!;
    const thrower = this.players[flight.throwerPit];
    const destPit = flight.toPit;
    const destCfg = PITS[destPit];
    const wx = flight.endX;
    const wz = flight.endZ;

    if (ball.kind === 'bomb') {
      ball.state = 'in_pit';
      ball.pitId = destPit;
      ball.lx = wx - destCfg.x;
      ball.lz = wz - destCfg.z;
      ball.y = 0;
      ball.vy = 0;
      ball.vx = this.rng.range(-2.2, 2.2);
      ball.vz = this.rng.range(-2.2, 2.2);
      ball.squash = 0.2;
      ball.flight = undefined;
      this.checkOverflow(destPit);
      return;
    }

    const isGolden = ball.kind === 'golden';
    if (isGolden || ball.targetPit === destPit) {
      thrower.correctDeliveries++;
      thrower.streak++;
      thrower.maxStreak = Math.max(thrower.maxStreak, thrower.streak);
      thrower.multiplier = multiplierForStreak(thrower.streak);
      // Big, unmistakable reward for matching the right colour (+25 base, +40 on diagonal snipe, 2x on Golden!)
      const base = (flight.isDiagonal ? 40 : 25) * (isGolden ? 2 : 1);
      const pts = base * thrower.multiplier;
      thrower.score += pts;
      this.players[destPit].rimFlash = 0.85;
      this.players[destPit].rimFlashColour = isGolden ? '#ffe033' : destCfg.hex;

      this.removeBall(ball.id);
      this.events.push({
        type: 'ball_pop',
        worldX: wx,
        worldZ: wz,
        hex: isGolden ? '#ffe033' : destCfg.hex,
        isGolden,
      });
      this.events.push({
        type: 'score_popup',
        pitId: thrower.pitId,
        worldX: wx,
        worldZ: wz,
        text: `+${pts}`,
        subtext: isGolden
          ? '2× GOLDEN!'
          : thrower.multiplier > 1
            ? `×${thrower.multiplier}${flight.isDiagonal ? ' SNIPE!' : ''}`
            : flight.isDiagonal
              ? 'SNIPE!'
              : undefined,
        colour: isGolden ? '#ffe033' : destCfg.hex,
        big: isGolden || thrower.multiplier >= 3,
      });
      return;
    }

    const isForward =
      !flight.diagonalsWereOpen && ball.targetPit === DIAGONAL_PIT[flight.fromPit];

    if (isForward) {
      thrower.forwards++;
      thrower.score += 5;
      this.events.push({
        type: 'score_popup',
        pitId: thrower.pitId,
        worldX: wx,
        worldZ: wz,
        text: '+5',
        subtext: 'PASS',
        colour: '#a8d8ff',
      });
    } else {
      // Wrong-colour dump: 0 points (no negative deduction) + streak reset to ×1 so aiming always beats spamming!
      thrower.sabotages++;
      thrower.streak = 0;
      thrower.multiplier = 1;
      this.events.push({
        type: 'score_popup',
        pitId: thrower.pitId,
        worldX: wx,
        worldZ: wz,
        text: 'MISS!',
        subtext: 'STREAK RESET',
        colour: '#ff6b6b',
      });
    }

    ball.state = 'in_pit';
    ball.pitId = destPit;
    this.players[destPit].rimRecoil = 0.9;
    ball.lx = wx - destCfg.x;
    ball.lz = wz - destCfg.z;
    ball.y = 0.05;
    ball.vy = 2.8; // trampoline rebound hop on landing!
    ball.vx = this.rng.range(-4.2, 4.2);
    ball.vz = this.rng.range(-4.2, 4.2);
    ball.squash = 0.2;
    ball.flight = undefined;

    // Trampoline shockwave: jostle nearby balls in the receiving pit!
    for (const other of this.balls) {
      if (other.id !== ball.id && other.pitId === destPit && other.state === 'in_pit') {
        const dx = other.lx - ball.lx;
        const dz = other.lz - ball.lz;
        const len = Math.hypot(dx, dz) || 0.01;
        if (len < 2.6) {
          const push = (1 - len / 2.6) * 3.6;
          other.vx += (dx / len) * push;
          other.vz += (dz / len) * push;
          if (other.y < 0.05) other.vy = 1.4 + push * 0.45;
        }
      }
    }

    this.checkOverflow(destPit);
  }

  private checkOverflow(pitId: PitId): void {
    if (!this.isPlayable()) return;
    const load = this.getPitLoadCount(pitId);
    if (load < MAX_PIT_CAPACITY) return;

    const player = this.players[pitId];
    player.overflows++;
    player.streak = 0;
    player.multiplier = 1;
    player.stunTimer = 0.85;
    player.rimFlash = 1.0;
    player.rimFlashColour = '#ff2a4b';

    const cfg = PITS[pitId];
    this.events.push({ type: 'overflow', pitId, worldX: cfg.x, worldZ: cfg.z });
    this.events.push({
      type: 'score_popup',
      pitId,
      worldX: cfg.x,
      worldZ: cfg.z,
      text: 'OVERFLOW!',
      subtext: 'STUNNED',
      colour: '#ff3b4e',
      big: true,
    });

    const inPit = this.balls
      .filter((b) => b.pitId === pitId && b.state !== 'flying' && b.kind === 'normal')
      .sort((a, b) => b.age - a.age);
    for (let i = 0; i < Math.min(3, inPit.length); i++) {
      this.removeBall(inPit[i].id);
    }
  }

  private stepBombs(dt: number): void {
    const exploded: BallEntity[] = [];
    for (const b of this.balls) {
      if (b.kind !== 'bomb' || b.state === 'flying') continue;
      if (b.noReturnTimer > 0) {
        b.noReturnTimer = Math.max(0, b.noReturnTimer - dt);
      }
      b.fuseRemaining -= dt;
      if (b.fuseRemaining <= 0) {
        exploded.push(b);
      }
    }

    for (const bomb of exploded) {
      const pitId = bomb.pitId;
      const cfg = PITS[pitId];
      const wx = cfg.x + bomb.lx;
      const wz = cfg.z + bomb.lz;

      this.removeBall(bomb.id);

      const player = this.players[pitId];
      player.bombsTaken++;
      player.streak = 0;
      player.multiplier = 1;
      player.stunTimer = 0.9;
      player.rimFlash = 1.0;
      player.rimFlashColour = '#ff6a00';

      for (const other of this.balls) {
        if (other.pitId === pitId && other.state === 'in_pit') {
          const dx = other.lx - bomb.lx;
          const dz = other.lz - bomb.lz;
          const len = Math.hypot(dx, dz) || 0.01;
          other.vx += (dx / len) * 6.0;
          other.vz += (dz / len) * 6.0;
          other.vy = 2.4;
        }
      }

      this.events.push({ type: 'bomb_explode', pitId, worldX: wx, worldZ: wz });
      this.events.push({
        type: 'score_popup',
        pitId,
        worldX: wx,
        worldZ: wz,
        text: 'BOOM!',
        subtext: '+3 BALLS',
        colour: '#ff7b29',
        big: true,
      });

      const otherPits = ([0, 1, 2, 3] as PitId[]).filter((p) => p !== pitId);
      for (let i = 0; i < 3; i++) {
        this.spawnBallInPit(pitId, 'normal', this.rng.pick(otherPits), 5.5 + i * 0.8);
      }
    }
  }

  private stepBallPhysics(dt: number): void {
    const gravity = 28;
    const arrived: BallEntity[] = [];

    for (const b of this.balls) {
      b.age += dt;
      b.squash *= Math.pow(0.0004, dt);

      if (b.state === 'flying' && b.flight) {
        b.flight.t += dt / b.flight.duration;
        b.rotX += dt * 10;
        b.rotZ += dt * 6;
        if (b.flight.t >= 1) {
          arrived.push(b);
        }
        continue;
      }

      if (b.y > 0 || b.vy !== 0) {
        b.vy -= gravity * dt;
        b.y += b.vy * dt;
        if (b.y <= 0) {
          b.y = 0;
          if (Math.abs(b.vy) > 1.8) {
            const impact = Math.min(1, Math.abs(b.vy) / 14);
            b.vy = -b.vy * 0.56;
            b.squash = 0.14 + impact * 0.12;
            if (b.state === 'dropping') {
              b.state = 'in_pit';
            }
            const pitCfg = PITS[b.pitId];
            this.events.push({
              type: 'ball_bounce',
              pitId: b.pitId,
              worldX: pitCfg.x + b.lx,
              worldZ: pitCfg.z + b.lz,
              intensity: impact,
            });
          } else {
            b.vy = 0;
            if (b.state === 'dropping') {
              b.state = 'in_pit';
            }
          }
        }
      } else if (b.state === 'dropping') {
        b.state = 'in_pit';
      }

      // Magnet-lock grabbed ball so fast-moving balls never slip away under the player's cursor!
      if (b.id === this.grabbedBallId && b.state === 'in_pit') {
        b.vx *= Math.pow(0.002, dt);
        b.vz *= Math.pow(0.002, dt);
      } else {
        // Lively trampoline ball-pool motion: low friction + gentle jostle so balls stay tumbling!
        b.lx += b.vx * dt;
        b.lz += b.vz * dt;
        const damp = Math.pow(0.68, dt);
        b.vx *= damp;
        b.vz *= damp;

        // Keep a lively minimum ball-pool drift so balls never freeze dead still
        const speed = Math.hypot(b.vx, b.vz);
        if (speed < 0.85 && b.state === 'in_pit') {
          const swirlAngle = b.age * 1.4 + b.id * 1.7;
          b.vx += Math.cos(swirlAngle) * 2.4 * dt;
          b.vz += Math.sin(swirlAngle) * 2.4 * dt;
        }
      }

      // True rolling rotation matched to velocity
      b.rotX += (b.vz * dt * 1.35) / Math.max(0.2, b.radius);
      b.rotZ -= (b.vx * dt * 1.35) / Math.max(0.2, b.radius);

      const maxR = PIT_RADIUS - b.radius - 0.16;
      const dist = Math.hypot(b.lx, b.lz);
      if (dist > maxR && dist > 0.0001) {
        const nx = b.lx / dist;
        const nz = b.lz / dist;
        b.lx = nx * maxR;
        b.lz = nz * maxR;
        const vn = b.vx * nx + b.vz * nz;
        if (vn > 0) {
          // Bouncy trampoline rim ricochet!
          b.vx -= 1.88 * vn * nx;
          b.vz -= 1.88 * vn * nz;
          if (vn > 2.4 && b.y < 0.05) {
            b.vy = Math.min(2.4, vn * 0.35);
          }
          if (vn > 2.2) {
            const pCfg = PITS[b.pitId];
            this.events.push({
              type: 'rim_hit',
              pitId: b.pitId,
              worldX: pCfg.x + nx * PIT_RADIUS,
              worldZ: pCfg.z + nz * PIT_RADIUS,
              hex: pCfg.rimHex,
            });
          }
        }
      }
    }

    for (let iter = 0; iter < 2; iter++) {
      for (let pitId = 0; pitId < 4; pitId++) {
        const pitBalls = this.balls.filter(
          (b) => b.pitId === pitId && b.state !== 'flying' && b.y < 0.9
        );
        for (let i = 0; i < pitBalls.length; i++) {
          const a = pitBalls[i];
          for (let j = i + 1; j < pitBalls.length; j++) {
            const b = pitBalls[j];
            const dx = b.lx - a.lx;
            const dz = b.lz - a.lz;
            const distSq = dx * dx + dz * dz;
            const minDist = a.radius + b.radius + 0.02;
            if (distSq < minDist * minDist) {
              let nx = 1;
              let nz = 0;
              let dist = 0;
              if (distSq > 1e-8) {
                dist = Math.sqrt(distSq);
                nx = dx / dist;
                nz = dz / dist;
              }
              const overlap = minDist - dist;
              const totalMass = a.mass + b.mass;
              const aShare = b.mass / totalMass;
              const bShare = a.mass / totalMass;

              a.lx -= nx * overlap * aShare;
              a.lz -= nz * overlap * aShare;
              b.lx += nx * overlap * bShare;
              b.lz += nz * overlap * bShare;

              // Re-clamp both balls inside circular pit rim after separation so they never clip out!
              for (const ball of [a, b]) {
                const maxR = PIT_RADIUS - ball.radius - 0.16;
                const d2 = Math.hypot(ball.lx, ball.lz);
                if (d2 > maxR && d2 > 0.0001) {
                  ball.lx = (ball.lx / d2) * maxR;
                  ball.lz = (ball.lz / d2) * maxR;
                }
              }

              if (iter === 0) {
                const rvx = b.vx - a.vx;
                const rvz = b.vz - a.vz;
                const velAlongNormal = rvx * nx + rvz * nz;
                if (velAlongNormal < 0) {
                  const restitution = 0.92;
                  const jImpulse =
                    (-(1 + restitution) * velAlongNormal) / (1 / a.mass + 1 / b.mass);
                  a.vx -= (jImpulse / a.mass) * nx;
                  a.vz -= (jImpulse / a.mass) * nz;
                  b.vx += (jImpulse / b.mass) * nx;
                  b.vz += (jImpulse / b.mass) * nz;
                }
              }
            }
          }
        }
      }
    }

    for (const ball of arrived) {
      this.resolveBallArrival(ball);
    }
  }

  private removeBall(id: number): void {
    if (this.grabbedBallId === id) {
      this.grabbedBallId = null;
    }
    const idx = this.balls.findIndex((b) => b.id === id);
    if (idx !== -1) {
      this.balls.splice(idx, 1);
    }
  }

  private finishMatch(): void {
    this.phase = 'finished';
    this.diagonalsOpen = false;
    this.ffaWarningSeconds = 0;

    const rankings: PlayerRanking[] = this.players.map((p) => {
      const cfg = PITS[p.pitId];
      const remainingBalls = this.balls.filter(
        (b) => b.pitId === p.pitId && b.state !== 'flying'
      ).length;
      const ballPenalty = remainingBalls * REMAINING_BALL_PENALTY;
      const finalScore = Math.max(0, p.score - ballPenalty);
      const isHuman = p.pitId === this.humanPitId;
      return {
        pitId: p.pitId,
        name: isHuman ? 'YOU' : cfg.name === 'YOU' ? 'BOT' : cfg.name,
        colourName: cfg.colourName,
        hex: cfg.hex,
        isHuman,
        rawScore: p.score,
        remainingBalls,
        ballPenalty,
        finalScore,
        correctDeliveries: p.correctDeliveries,
        maxStreak: p.maxStreak,
        bombEscapes: p.bombEscapes,
        cleanSweeps: p.cleanSweeps,
        rank: 1,
      };
    });

    rankings.sort((a, b) => b.finalScore - a.finalScore);
    rankings.forEach((r, idx) => {
      r.rank = idx + 1;
    });

    this.events.push({ type: 'match_end', rankings });
  }

  /** Host: pack compact 20 Hz state snapshot for @poki/netlib unreliable broadcast */
  public buildNetworkSnapshot(): NetSnapshot {
    return {
      t: 'snap',
      phase: this.phase,
      time: Math.round(this.elapsed * 100) / 100,
      diag: this.diagonalsOpen,
      players: this.players.map((p) => [
        p.score,
        p.streak,
        p.multiplier,
        Math.round(p.stunTimer * 100) / 100,
        Math.round(p.rimRecoil * 100) / 100,
      ]),
      balls: this.balls.map(packBall),
    };
  }

  /** Remote Client: apply authoritative snapshot from Host while preserving local humanPitId */
  public applyNetworkSnapshot(snap: NetSnapshot): void {
    this.phase = snap.phase;
    this.elapsed = snap.time;
    this.diagonalsOpen = snap.diag;
    for (let i = 0; i < 4; i++) {
      const p = this.players[i];
      const sp = snap.players[i];
      if (!p || !sp) continue;
      p.score = sp[0];
      p.streak = sp[1];
      p.multiplier = sp[2];
      p.stunTimer = sp[3];
      p.rimRecoil = sp[4];
    }
    const previous = new Map(this.balls.map(ball => [ball.id, ball]));
    this.balls = snap.balls.map(compact => {
      const ball = unpackBall(compact);
      const old = previous.get(ball.id);
      const samePit = old?.pitId === ball.pitId && old.kind === ball.kind;
      const sameFlight = old?.flight && ball.flight && old.flight.fromPit === ball.flight.fromPit
        && old.flight.toPit === ball.flight.toPit;
      const pose = samePit && old ? (old.visual ?? old) : ball;
      ball.visual = {
        lx: pose.lx, lz: pose.lz, y: pose.y, rotX: pose.rotX, rotZ: pose.rotZ,
        flightT: sameFlight ? (old?.visual?.flightT ?? old?.flight?.t) : ball.flight?.t,
      };
      return ball;
    });
  }

  /** Remote Client: smoothly interpolate flying ball arcs between 20 Hz host snapshots */
  public stepClientVisuals(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    const blend = 1 - Math.exp(-clampedDt / 0.035);
    for (const p of this.players) {
      if (p.rimFlash > 0) p.rimFlash = Math.max(0, p.rimFlash - clampedDt * 2.2);
      if (p.rimRecoil > 0) p.rimRecoil = Math.max(0, p.rimRecoil - clampedDt * 3.6);
    }
    for (const b of this.balls) {
      if (b.state === 'flying' && b.flight) {
        b.flight.t = Math.min(1, b.flight.t + clampedDt / b.flight.duration);
      }
      if (b.visual && this.grabbedBallId !== b.id) {
        const pose = b.visual;
        pose.lx += (b.lx - pose.lx) * blend;
        pose.lz += (b.lz - pose.lz) * blend;
        pose.y += (b.y - pose.y) * blend;
        pose.rotX += (b.rotX - pose.rotX) * blend;
        pose.rotZ += (b.rotZ - pose.rotZ) * blend;
        if (b.flight) {
          const oldT = pose.flightT ?? b.flight.t;
          pose.flightT = Math.min(1, Math.max(oldT, oldT + (b.flight.t - oldT) * blend));
        }
      }
      if (b.kind === 'bomb') b.fuseRemaining = Math.max(0, b.fuseRemaining - clampedDt);
      if (Math.abs(b.squash) > 0.005) {
        b.squash *= Math.pow(0.06, clampedDt);
      }
    }
  }
}
