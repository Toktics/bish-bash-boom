import * as THREE from 'three';
import { getValidTargets, PITS, PIT_RADIUS } from '../game/constants';
import type { BrawlSimulation } from '../game/simulation';
import type { BallEntity, PitId } from '../game/types';
import type { ArenaScene } from './scene';

/**
 * Ultra-snappy Instant-Flick controller (supports playing as any of the 4 brawlers!):
 * - Multi-touch safe (tracks activePointerId & ignores non-primary mouse buttons)
 * - Generous magnetic grab + freezes grabbed ball so it never slips away
 * - Auto-fires IMMEDIATELY the moment your flick crosses the swipe threshold
 */
export class BrawlInput {
  private raycaster = new THREE.Raycaster();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.5);
  private pointerNDC = new THREE.Vector2();
  private hitPoint = new THREE.Vector3();

  private activePointerId: number | null = null;
  private grabbedBallId: number | null = null;
  private grabStartWorld = new THREE.Vector3();
  private currentTarget: PitId | null = null;

  constructor(
    private domElement: HTMLElement,
    private arena: ArenaScene,
    private sim: BrawlSimulation
  ) {
    domElement.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  private getWorldPoint(e: PointerEvent): THREE.Vector3 | null {
    const rect = this.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.arena.camera);
    return this.raycaster.ray.intersectPlane(this.groundPlane, this.hitPoint);
  }

  private resolveTarget(ball: BallEntity, dx: number, dz: number, minDist: number): PitId | null {
    const dragDist = Math.hypot(dx, dz);
    if (dragDist < minDist) return null;

    const humanId = this.sim.humanPitId;
    const dirX = dx / dragDist;
    const dirZ = dz / dragDist;
    const humanCfg = PITS[humanId];
    let validTargets = getValidTargets(humanId, this.sim.diagonalsOpen);

    if (ball.kind === 'bomb' && ball.noReturnTimer > 0 && ball.lastSenderPit !== null) {
      validTargets = validTargets.filter((t) => t !== ball.lastSenderPit);
    }

    let chosen: PitId | null = null;
    let bestDot = 0.3;
    for (const tId of validTargets) {
      const tCfg = PITS[tId];
      const tx = tCfg.x - humanCfg.x;
      const tz = tCfg.z - humanCfg.z;
      const tLen = Math.hypot(tx, tz) || 1;
      const dot = (dirX * tx + dirZ * tz) / tLen;
      if (dot > bestDot) {
        bestDot = dot;
        chosen = tId;
      }
    }
    return chosen;
  }

  private onPointerDown = (e: PointerEvent): void => {
    if (this.activePointerId !== null) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!this.sim.isPlayable()) return;
    const humanId = this.sim.humanPitId;
    if (this.sim.players[humanId].stunTimer > 0) return;

    const pt = this.getWorldPoint(e);
    if (!pt) return;

    const humanPit = PITS[humanId];
    const distFromPit = Math.hypot(pt.x - humanPit.x, pt.z - humanPit.z);
    if (distFromPit > PIT_RADIUS + 1.45) return;

    let bestBall: BallEntity | null = null;
    let bestScore = 2.45;
    for (const b of this.sim.balls) {
      if (b.pitId !== humanId || b.state !== 'in_pit') continue;
      const wx = humanPit.x + b.lx;
      const wz = humanPit.z + b.lz;
      const d = Math.hypot(pt.x - wx, pt.z - wz) - (b.kind === 'bomb' ? 0.25 : 0);
      if (d < bestScore) {
        bestScore = d;
        bestBall = b;
      }
    }

    if (bestBall) {
      this.activePointerId = e.pointerId;
      this.grabbedBallId = bestBall.id;
      this.sim.grabbedBallId = bestBall.id;
      this.grabStartWorld.copy(pt);
      this.currentTarget = null;
      this.arena.setAimPreview(bestBall, 0, 0);
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (this.grabbedBallId === null || e.pointerId !== this.activePointerId) return;
    const humanId = this.sim.humanPitId;
    if (!this.sim.isPlayable() || this.sim.players[humanId].stunTimer > 0) {
      this.clearGrab();
      return;
    }

    const ball = this.sim.balls.find(
      (b) => b.id === this.grabbedBallId && b.pitId === humanId && b.state === 'in_pit'
    );
    if (!ball) {
      this.clearGrab();
      return;
    }

    const pt = this.getWorldPoint(e);
    if (!pt) return;

    const dx = pt.x - this.grabStartWorld.x;
    const dz = pt.z - this.grabStartWorld.z;
    const dragDist = Math.hypot(dx, dz);

    const instantTarget = this.resolveTarget(ball, dx, dz, 0.62);
    if (instantTarget !== null) {
      if (this.sim.launchBall(ball.id, humanId, instantTarget)) {
        this.clearGrab();
        return;
      }
    }

    this.currentTarget = dragDist >= 0.24 ? this.resolveTarget(ball, dx, dz, 0.24) : null;
    this.arena.setAimPreview(ball, dx, dz);
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (this.grabbedBallId === null || e.pointerId !== this.activePointerId) return;
    if (this.currentTarget !== null) {
      this.sim.launchBall(this.grabbedBallId, this.sim.humanPitId, this.currentTarget);
    }
    this.clearGrab();
  };

  /** Called every frame to auto-clear stale grabs if ball exploded/removed or player stunned */
  public validateGrab(): void {
    if (this.grabbedBallId === null) return;
    const humanId = this.sim.humanPitId;
    if (!this.sim.isPlayable() || this.sim.players[humanId].stunTimer > 0) {
      this.clearGrab();
      return;
    }
    const ball = this.sim.balls.find(
      (b) => b.id === this.grabbedBallId && b.pitId === humanId && b.state === 'in_pit'
    );
    if (!ball) {
      this.clearGrab();
    }
  }

  public clearGrab(): void {
    this.activePointerId = null;
    this.grabbedBallId = null;
    this.sim.grabbedBallId = null;
    this.currentTarget = null;
    this.arena.setAimPreview(null);
  }
}
