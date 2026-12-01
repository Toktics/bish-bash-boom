import * as THREE from 'three';
import { DIAGONAL_PIT, getValidTargets, PITS, PIT_RADIUS } from '../game/constants';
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
  private bounds: DOMRect | null = null;

  private activePointerId: number | null = null;
  private activePointerType: string = 'mouse';
  private grabbedBallId: number | null = null;
  private hoveredBallId: number | null = null;
  private grabStartWorld = new THREE.Vector3();
  private currentTarget: PitId | null = null;
  private blockedBombTarget: PitId | null = null;
  private cursorEl = document.getElementById('arcade-cursor');

  constructor(
    private domElement: HTMLElement,
    private arena: ArenaScene,
    private sim: BrawlSimulation,
    private onLaunchRequest?: (ballId: number, fromPit: PitId, toPit: PitId) => boolean,
    private isBlocked: () => boolean = () => false
  ) {
    domElement.addEventListener('pointerdown', this.onPointerDown);
    domElement.addEventListener('pointerleave', this.onPointerLeave);
    domElement.addEventListener('lostpointercapture', this.onLostPointerCapture);
    // Block iOS Safari elastic scroll / gesture delay so touch flicks stay 60fps silky!
    domElement.addEventListener('touchstart', this.preventTouchDefault, { passive: false });
    domElement.addEventListener('touchmove', this.preventTouchDefault, { passive: false });
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    window.addEventListener('keydown', this.onKeyDown);
    const clearBounds = () => { this.bounds = null; };
    window.addEventListener('resize', clearBounds);
    window.visualViewport?.addEventListener('resize', clearBounds);
    window.visualViewport?.addEventListener('scroll', clearBounds);
  }

  private requestLaunch(ballId: number, fromPit: PitId, toPit: PitId): boolean {
    if (this.onLaunchRequest) {
      return this.onLaunchRequest(ballId, fromPit, toPit);
    }
    return this.sim.launchBall(ballId, fromPit, toPit);
  }

  /**
   * Desktop Balance Assist: Hover over any ball in your pit (or auto-target a bomb / centre ball)
   * and tap WASD or Arrow keys to flick it straight toward that neighbour without trackpad fatigue!
   */
  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.isBlocked() || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (!this.sim.isPlayable()) return;
    const humanId = this.sim.humanPitId;
    if (this.sim.players[humanId].stunTimer > 0) return;

    let dx = 0;
    let dz = 0;
    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        dz = -1;
        break;
      case 'KeyS':
      case 'ArrowDown':
        dz = 1;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        dx = -1;
        break;
      case 'KeyD':
      case 'ArrowRight':
        dx = 1;
        break;
      default:
        return;
    }

    e.preventDefault();
    const candidates = this.sim.balls.filter((b) => this.isBallGrabbable(b, humanId));
    if (candidates.length === 0) return;

    let ball: BallEntity | undefined =
      this.hoveredBallId !== null ? candidates.find((b) => b.id === this.hoveredBallId) : undefined;
    if (!ball) {
      // Prefer bomb first, then ball closest to pit centre
      ball =
        candidates.find((b) => b.kind === 'bomb') ??
        candidates.sort((a, b) => Math.hypot(a.lx, a.lz) - Math.hypot(b.lx, b.lz))[0];
    }
    if (!ball) return;

    if (ball.state === 'dropping') {
      ball.state = 'in_pit';
      ball.y = ball.radius;
      ball.vy = 0;
    }

    const target = this.resolveTarget(ball, dx, dz, 0.5);
    if (target !== null) {
      this.requestLaunch(ball.id, humanId, target);
    }
  };

  private preventTouchDefault = (e: TouchEvent): void => {
    if (this.sim.isPlayable()) {
      e.preventDefault();
    }
  };

  private isBallGrabbable(b: BallEntity, humanId: PitId): boolean {
    if (b.pitId !== humanId) return false;
    if (b.state === 'in_pit') return true;
    // Allow grabbing bombs/balls finishing their drop bounce so freshly landed bombs NEVER ignore clicks!
    if (b.state === 'dropping' && b.y <= 2.4) return true;
    return false;
  }

  private findNearestGrabbableBall(pt: THREE.Vector3, humanId: PitId, isTouch = false): BallEntity | null {
    const humanPit = PITS[humanId];
    // Balanced generous grab on both desktop (1.85) & mobile (2.0)
    const grabRad = isTouch ? 2.0 : 1.85;
    const distFromPit = Math.hypot(pt.x - humanPit.x, pt.z - humanPit.z);
    if (distFromPit > PIT_RADIUS + grabRad) return null;

    let bestBall: BallEntity | null = null;
    let bestScore = grabRad;
    for (const b of this.sim.balls) {
      if (!this.isBallGrabbable(b, humanId)) continue;
      const pose = b.visual ?? b;
      const wx = humanPit.x + pose.lx;
      const wz = humanPit.z + pose.lz;
      // Give bombs a generous grab priority bonus so clicking near a bomb always grabs the bomb!
      const d = Math.hypot(pt.x - wx, pt.z - wz) - (b.kind === 'bomb' ? 0.45 : 0);
      if (d < bestScore) {
        bestScore = d;
        bestBall = b;
      }
    }
    return bestBall;
  }

  public hideCustomCursor(): void {
    this.domElement.classList.remove('custom-cursor-active');
    this.cursorEl?.classList.add('hidden');
    this.arena.setHoverBall(null);
  }

  private onPointerLeave = (): void => {
    if (this.grabbedBallId === null) {
      this.hideCustomCursor();
    }
  };

  private getWorldPoint(e: PointerEvent): THREE.Vector3 | null {
    const rect = this.bounds ??= this.domElement.getBoundingClientRect();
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

    // Prevent silent diagonal-swipe hijack: if diagonals are locked and the player
    // clearly aimed straight toward the diagonal corner pit, do NOT redirect sideways!
    if (!this.sim.diagonalsOpen) {
      const diagCfg = PITS[DIAGONAL_PIT[humanId]];
      const dtx = diagCfg.x - humanCfg.x;
      const dtz = diagCfg.z - humanCfg.z;
      const dtLen = Math.hypot(dtx, dtz) || 1;
      const diagDot = (dirX * dtx + dirZ * dtz) / dtLen;
      if (diagDot > 0.86) return null;
    }

    let validTargets = getValidTargets(humanId, this.sim.diagonalsOpen);

    if (ball.kind === 'bomb' && ball.noReturnTimer > 0 && ball.lastSenderPit !== null) {
      validTargets = validTargets.filter((t) => t !== ball.lastSenderPit);
    }

    let chosen: PitId | null = null;
    let bestDot = 0.35;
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
    if (this.isBlocked()) return;
    if (this.activePointerId !== null) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!this.sim.isPlayable()) return;
    const humanId = this.sim.humanPitId;
    if (this.sim.players[humanId].stunTimer > 0) return;

    // Refresh canvas bounds on pointerdown so iOS Safari visualViewport shifts never offset touch raycasts.
    this.bounds = this.domElement.getBoundingClientRect();
    const pt = this.getWorldPoint(e);
    if (!pt) return;

    const isTouch = e.pointerType === 'touch';
    const bestBall = this.findNearestGrabbableBall(pt, humanId, isTouch);

    if (bestBall) {
      // If caught right at the end of a drop bounce, settle it immediately so launchBall accepts it!
      if (bestBall.state === 'dropping') {
        bestBall.state = 'in_pit';
        bestBall.y = bestBall.radius;
        bestBall.vy = 0;
      }
      this.activePointerId = e.pointerId;
      this.activePointerType = e.pointerType;
      try {
        this.domElement.setPointerCapture(e.pointerId);
      } catch {
        // Safe fallback if browser declines capture
      }
      this.grabbedBallId = bestBall.id;
      this.sim.grabbedBallId = bestBall.id;
      this.grabStartWorld.copy(pt);
      this.currentTarget = null;
      this.blockedBombTarget = null;
      this.arena.setHoverBall(null);
      this.arena.setAimPreview(bestBall, 0, 0);
      if (e.pointerType === 'mouse' && this.cursorEl) {
        this.cursorEl.classList.add('grabbing');
      }
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    const humanId = this.sim.humanPitId;
    const playable = !this.isBlocked() && this.sim.isPlayable() && this.sim.players[humanId].stunTimer <= 0;

    // Update high-contrast desktop arcade reticle on mouse/trackpad movement
    if (e.pointerType === 'mouse') {
      const overCanvas = e.target === this.domElement || this.grabbedBallId !== null;
      if (playable && overCanvas && this.cursorEl) {
        this.domElement.classList.add('custom-cursor-active');
        this.cursorEl.classList.remove('hidden');
        this.cursorEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
        if (this.grabbedBallId === null) {
          const hoverPt = this.getWorldPoint(e);
          const hovered = hoverPt ? this.findNearestGrabbableBall(hoverPt, humanId) : null;
          this.hoveredBallId = hovered ? hovered.id : null;
          this.arena.setHoverBall(hovered);
          this.cursorEl.classList.toggle('locked', hovered !== null && hovered.kind !== 'bomb');
          this.cursorEl.classList.toggle('bomb-lock', hovered !== null && hovered.kind === 'bomb');
          this.cursorEl.classList.remove('grabbing');
        }
      } else if (this.grabbedBallId === null) {
        this.hideCustomCursor();
      }
    }

    if (this.grabbedBallId === null || e.pointerId !== this.activePointerId) return;
    if (!playable) {
      this.clearGrab();
      return;
    }

    const ball = this.sim.balls.find(
      (b) => b.id === this.grabbedBallId && this.isBallGrabbable(b, humanId)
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

    // Track if the player is actively flicking a bomb back at its blocked sender
    this.blockedBombTarget = null;
    if (ball.kind === 'bomb' && ball.noReturnTimer > 0 && ball.lastSenderPit !== null && dragDist >= 0.45) {
      const sCfg = PITS[ball.lastSenderPit];
      const hCfg = PITS[humanId];
      const sx = sCfg.x - hCfg.x;
      const sz = sCfg.z - hCfg.z;
      const sLen = Math.hypot(sx, sz) || 1;
      const dot = ((dx / dragDist) * sx + (dz / dragDist) * sz) / sLen;
      if (dot > 0.72) {
        this.blockedBombTarget = ball.lastSenderPit;
      }
    }

    // Equalised ultra-snappy flick threshold on BOTH desktop (0.52) and mobile (0.55) for cross-play parity!
    const instantDist = this.activePointerType === 'touch' ? 0.55 : 0.52;
    const instantTarget = this.resolveTarget(ball, dx, dz, instantDist);
    if (instantTarget !== null) {
      if (this.requestLaunch(ball.id, humanId, instantTarget)) {
        this.clearGrab();
        return;
      }
    }

    this.currentTarget = dragDist >= 0.14 ? this.resolveTarget(ball, dx, dz, 0.14) : null;
    this.arena.setAimPreview(ball, dx, dz);
  };

  private onLostPointerCapture = (e: PointerEvent): void => {
    if (this.activePointerId !== null && e.pointerId === this.activePointerId) {
      this.clearGrab();
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (this.isBlocked()) { this.clearGrab(); return; }
    if (this.activePointerId === null || e.pointerId !== this.activePointerId) return;
    if (e.type === 'pointercancel') { this.clearGrab(); return; }
    if (this.grabbedBallId === null) { this.clearGrab(); return; }
    const humanId = this.sim.humanPitId;
    const ball = this.sim.balls.find(
      (b) => b.id === this.grabbedBallId && this.isBallGrabbable(b, humanId)
    );

    // Evaluate final release point too (ultra-fast iOS Safari thumb flicks can jump straight to pointerup!)
    let releaseTarget = this.currentTarget;
    if (releaseTarget === null && ball) {
      const pt = this.getWorldPoint(e);
      if (pt) {
        const dx = pt.x - this.grabStartWorld.x;
        const dz = pt.z - this.grabStartWorld.z;
        releaseTarget = this.resolveTarget(ball, dx, dz, 0.14);
      }
    }

    if (releaseTarget !== null) {
      this.requestLaunch(this.grabbedBallId, humanId, releaseTarget);
    } else if (ball && ball.kind === 'bomb') {
      if (this.blockedBombTarget !== null) {
        const hCfg = PITS[humanId];
        this.sim.events.push({
          type: 'score_popup',
          pitId: humanId,
          worldX: hCfg.x,
          worldZ: hCfg.z - 0.5,
          text: 'NO RETURN!',
          colour: '#ff4759',
        });
      } else {
        // Panic-clicking (tap without dragging) a bomb immediately punts it to the best valid opponent!
        let validTargets = getValidTargets(humanId, this.sim.diagonalsOpen);
        if (ball.noReturnTimer > 0 && ball.lastSenderPit !== null) {
          validTargets = validTargets.filter((t) => t !== ball.lastSenderPit);
        }
        if (validTargets.length > 0) {
          validTargets.sort((a, b) => this.sim.players[b].score - this.sim.players[a].score);
          this.requestLaunch(ball.id, humanId, validTargets[0]);
        }
      }
    }
    this.clearGrab();
  };

  /** Called every frame to auto-clear stale grabs if ball exploded/removed or player stunned */
  public validateGrab(): void {
    const humanId = this.sim.humanPitId;
    if (!this.sim.isPlayable()) {
      this.hideCustomCursor();
      if (this.grabbedBallId !== null) this.clearGrab();
      return;
    }
    if (this.grabbedBallId === null) return;
    if (this.sim.players[humanId].stunTimer > 0) {
      this.clearGrab();
      return;
    }
    const ball = this.sim.balls.find(
      (b) => b.id === this.grabbedBallId && this.isBallGrabbable(b, humanId)
    );
    if (!ball) {
      this.clearGrab();
    }
  }

  public clearGrab(): void {
    if (this.activePointerId !== null) {
      try {
        if (this.domElement.hasPointerCapture?.(this.activePointerId)) {
          this.domElement.releasePointerCapture(this.activePointerId);
        }
      } catch {
        // Ignore if capture was already released by the browser
      }
    }
    this.activePointerId = null;
    this.grabbedBallId = null;
    this.sim.grabbedBallId = null;
    this.currentTarget = null;
    this.blockedBombTarget = null;
    this.arena.setAimPreview(null);
    this.cursorEl?.classList.remove('grabbing');
    if (!this.sim.isPlayable()) {
      this.hideCustomCursor();
    }
  }
}
