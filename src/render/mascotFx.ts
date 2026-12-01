import type { MascotMood } from '../game/types';
import { currentRenderBudget } from './budget';

export interface MascotAnchor {
  id: string;
  x: number;
  y: number;
  radius: number;
  mood: MascotMood;
}

interface SweatDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
}

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  grow: number;
  wobblePhase: number;
  life: number;
  maxLife: number;
  darkness: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rot: number;
  vRot: number;
  flip: number;
  vFlip: number;
  swayPhase: number;
  life: number;
  maxLife: number;
}

interface SparkleGlint {
  x: number;
  y: number;
  size: number;
  life: number;
  maxLife: number;
  rot: number;
}

const CONFETTI_COLORS = ['#ff3b4e', '#ffe814', '#00b4ff', '#72e014', '#ff66cc', '#ffffff'];

/**
 * Dedicated 60fps 2D Canvas AAA particle & cartoon FX renderer for the 4 brawlers
 * (both on the arena rim and on the end-of-round Podium).
 * Renders crisp vector teardrops, multi-lobe billowing smoke plumes, 3D-orbiting dizzy stars,
 * comic hype lines + diamond glints, and 3D-tumbling fluttering confetti ribbons.
 */
export class MascotFXCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private width = 0;
  private height = 0;
  private time = 0;

  private sweats: SweatDrop[] = [];
  private smokes: SmokePuff[] = [];
  private confetti: ConfettiPiece[] = [];
  private sparkles: SparkleGlint[] = [];
  private spawnAccum = new Map<string, number>();
  private wasIdle = true;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for MascotFXCanvas');
    this.ctx = ctx;

    window.addEventListener('resize', this.resize);
    this.resize();
  }

  private resize = (): void => {
    this.dpr = currentRenderBudget().pixelRatio;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  };

  public clear(): void {
    this.sweats.length = 0;
    this.smokes.length = 0;
    this.confetti.length = 0;
    this.sparkles.length = 0;
    this.spawnAccum.clear();
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  public updateAndDraw(anchors: MascotAnchor[], dt: number): void {
    const hasActiveMood = anchors.some((a) => a.mood !== 'idle');
    const hasParticles =
      this.sweats.length > 0 ||
      this.smokes.length > 0 ||
      this.confetti.length > 0 ||
      this.sparkles.length > 0;
    if (!hasActiveMood && !hasParticles) {
      if (!this.wasIdle) {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.wasIdle = true;
      }
      return;
    }
    this.wasIdle = false;

    const stepDt = Math.min(dt, 0.05);
    this.time += stepDt;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Spawn new particles & draw anchor-bound vector FX (orbiting stars, comic hype lines)
    for (const a of anchors) {
      if (a.mood === 'panic') {
        this.tickSpawner(a.id, stepDt, 0.24, () => this.spawnSweat(a));
      } else if (a.mood === 'soot') {
        this.tickSpawner(a.id, stepDt, 0.14, () => this.spawnSmoke(a));
      } else if (a.mood === 'cheer') {
        this.tickSpawner(a.id, stepDt, 0.065, () => this.spawnConfetti(a));
      } else if (a.mood === 'smug') {
        this.tickSpawner(a.id, stepDt, 0.34, () => this.spawnSparkle(a));
      }
    }

    // 2. Step & draw Smoke Plumes (behind stars & sparkles)
    this.updateSmoke(stepDt);

    // 3. Draw anchor-locked Cartoon Vector FX (3D orbiting dizzy stars + comic hype wedges)
    for (const a of anchors) {
      if (a.mood === 'soot') {
        this.drawOrbitingDizzyStars(a);
      } else if (a.mood === 'smug') {
        this.drawComicHypeLines(a);
      }
    }

    // 4. Step & draw Glossy Sweat Drops, Sparkle Glints, and 3D Tumbling Confetti
    this.updateSweat(stepDt);
    this.updateSparkles(stepDt);
    this.updateConfetti(stepDt);
  }

  private tickSpawner(id: string, dt: number, interval: number, fn: () => void): void {
    const next = (this.spawnAccum.get(id) ?? interval * 0.8) + dt;
    if (next >= interval) {
      this.spawnAccum.set(id, next - interval);
      fn();
    } else {
      this.spawnAccum.set(id, next);
    }
  }

  private spawnSweat(a: MascotAnchor): void {
    if (this.sweats.length > 40) return;
    const side = Math.random() < 0.5 ? -1 : 1;
    this.sweats.push({
      x: a.x + side * (a.radius * (0.62 + Math.random() * 0.22)),
      y: a.y - a.radius * (0.32 + Math.random() * 0.28),
      vx: side * (48 + Math.random() * 44),
      vy: -(52 + Math.random() * 42),
      size: 6.5 + Math.random() * 3.5,
      life: 0,
      maxLife: 0.62 + Math.random() * 0.2,
    });
  }

  private spawnSmoke(a: MascotAnchor): void {
    if (this.smokes.length > 60) return;
    const spread = (Math.random() - 0.5) * a.radius * 0.72;
    this.smokes.push({
      x: a.x + spread,
      y: a.y - a.radius * 0.68,
      vx: (Math.random() - 0.5) * 14,
      vy: -(42 + Math.random() * 26),
      radius: 8 + Math.random() * 5,
      grow: 18 + Math.random() * 10,
      wobblePhase: Math.random() * Math.PI * 2,
      life: 0,
      maxLife: 1.05 + Math.random() * 0.35,
      darkness: Math.random() * 0.35,
    });
  }

  private spawnConfetti(a: MascotAnchor): void {
    if (this.confetti.length > 140) return;
    for (let k = 0; k < 2; k++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
      const speed = 95 + Math.random() * 125;
      this.confetti.push({
        x: a.x + (Math.random() - 0.5) * a.radius * 0.8,
        y: a.y - a.radius * 0.45,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        w: 6 + Math.random() * 4.5,
        h: 9 + Math.random() * 5,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 9,
        flip: Math.random() * Math.PI * 2,
        vFlip: 7 + Math.random() * 8,
        swayPhase: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 1.15 + Math.random() * 0.45,
      });
    }
  }

  private spawnSparkle(a: MascotAnchor): void {
    if (this.sparkles.length > 32) return;
    const ang = -Math.PI * 0.75 + Math.random() * Math.PI * 0.9;
    const dist = a.radius * (0.9 + Math.random() * 0.38);
    this.sparkles.push({
      x: a.x + Math.cos(ang) * dist,
      y: a.y + Math.sin(ang) * dist,
      size: 7 + Math.random() * 5,
      life: 0,
      maxLife: 0.48 + Math.random() * 0.22,
      rot: Math.random() * 0.5,
    });
  }

  private updateSmoke(dt: number): void {
    const ctx = this.ctx;
    for (let i = this.smokes.length - 1; i >= 0; i--) {
      const s = this.smokes[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.smokes.splice(i, 1);
        continue;
      }
      const p = s.life / s.maxLife;
      s.x += (s.vx + Math.sin(this.time * 5 + s.wobblePhase) * 16) * dt;
      s.y += s.vy * dt;
      s.vy *= Math.pow(0.45, dt);
      const r = s.radius + s.grow * p;
      const alpha = p < 0.2 ? (p / 0.2) * 0.82 : (1 - (p - 0.2) / 0.8) * 0.82;

      // Multi-lobe billowing cartoon cloud puff
      const shade = Math.round(215 - s.darkness * 90 - (1 - p) * 45);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${Math.min(255, shade + 12)})`;

      ctx.beginPath();
      ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
      ctx.arc(s.x - r * 0.52, s.y + r * 0.16, r * 0.68, 0, Math.PI * 2);
      ctx.arc(s.x + r * 0.52, s.y + r * 0.14, r * 0.64, 0, Math.PI * 2);
      ctx.fill();

      // Soft top highlight dome
      ctx.fillStyle = `rgba(255, 255, 255, ${0.28 * (1 - p)})`;
      ctx.beginPath();
      ctx.arc(s.x - r * 0.18, s.y - r * 0.22, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawOrbitingDizzyStars(a: MascotAnchor): void {
    const ctx = this.ctx;
    const cx = a.x;
    const cy = a.y - a.radius * 0.86;
    const rx = a.radius * 0.92;
    const ry = a.radius * 0.26;
    const tilt = -0.08;

    // Rotate canvas around (cx, cy) so BOTH the dashed orbit ring AND the 3 stars
    // share the exact same tilted ellipse with zero drift!
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    ctx.strokeStyle = 'rgba(255, 218, 60, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -this.time * 42;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const count = 3;
    for (let i = 0; i < count; i++) {
      const ang = this.time * 4.4 + (i * Math.PI * 2) / count;
      const sx = Math.cos(ang) * rx;
      const sy = Math.sin(ang) * ry;
      const depth = 0.5 + 0.5 * Math.sin(ang);
      const starR = 7 + depth * 5.5;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(this.time * 3.5 + i);
      ctx.globalAlpha = 0.62 + depth * 0.38;
      this.drawCartoonStar(ctx, starR);
      ctx.restore();
    }
    ctx.restore();
  }

  private drawCartoonStar(ctx: CanvasRenderingContext2D, r: number): void {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.46;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffe442';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#18223d';
    ctx.stroke();
  }

  private drawComicHypeLines(a: MascotAnchor): void {
    const ctx = this.ctx;
    const pulse = 0.78 + 0.28 * Math.sin(this.time * 13);
    // Mirror to top-left for right-edge mascots so hype lines never clip off the viewport!
    const mirrorLeft = a.x > this.width * 0.65;
    const side = mirrorLeft ? -1 : 1;
    const originX = a.x + side * a.radius * 0.78;
    const originY = a.y - a.radius * 0.78;

    ctx.save();
    ctx.translate(originX, originY);
    if (mirrorLeft) ctx.scale(-1, 1);
    const angles = [-1.18, -0.78, -0.38];
    for (const ang of angles) {
      ctx.save();
      ctx.rotate(ang);
      const len = 14 * pulse;
      ctx.beginPath();
      ctx.moveTo(0, -1.8);
      ctx.lineTo(len, -4.2);
      ctx.lineTo(len + 2.5, 0);
      ctx.lineTo(len, 4.2);
      ctx.lineTo(0, 1.8);
      ctx.closePath();
      ctx.fillStyle = '#ffe033';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#151e38';
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  private updateSweat(dt: number): void {
    const ctx = this.ctx;
    for (let i = this.sweats.length - 1; i >= 0; i--) {
      const d = this.sweats[i];
      d.life += dt;
      if (d.life >= d.maxLife) {
        this.sweats.splice(i, 1);
        continue;
      }
      d.vy += 260 * dt; // crisp cartoon gravity arc
      d.x += d.vx * dt;
      d.y += d.vy * dt;

      const p = d.life / d.maxLife;
      const alpha = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85;
      const angle = Math.atan2(d.vy, d.vx) - Math.PI / 2;
      const s = d.size * (0.75 + 0.35 * Math.sin(p * Math.PI));

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(d.x, d.y);
      ctx.rotate(angle);

      // Glossy cartoon teardrop vector shape
      const grad = ctx.createRadialGradient(-s * 0.2, -s * 0.1, 1, 0, 0, s * 1.3);
      grad.addColorStop(0, '#c8f6ff');
      grad.addColorStop(0.45, '#29c4ff');
      grad.addColorStop(1, '#0072e6');

      ctx.beginPath();
      ctx.moveTo(0, -s * 1.45);
      ctx.bezierCurveTo(s * 0.95, -s * 0.1, s * 0.95, s * 0.9, 0, s * 0.9);
      ctx.bezierCurveTo(-s * 0.95, s * 0.9, -s * 0.95, -s * 0.1, 0, -s * 1.45);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#0a254d';
      ctx.stroke();

      // Tiny white specular glint inside teardrop
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-s * 0.24, s * 0.1, s * 0.18, s * 0.32, -0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  private updateSparkles(dt: number): void {
    const ctx = this.ctx;
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const sp = this.sparkles[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        this.sparkles.splice(i, 1);
        continue;
      }
      const p = sp.life / sp.maxLife;
      const scale = Math.sin(p * Math.PI);
      const r = sp.size * scale;

      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.rot + p * 0.8);
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const rad = k % 2 === 0 ? r : r * 0.28;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = '#fff9c4';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#ffb300';
      ctx.stroke();
      ctx.restore();
    }
  }

  private updateConfetti(dt: number): void {
    const ctx = this.ctx;
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life += dt;
      if (c.life >= c.maxLife) {
        this.confetti.splice(i, 1);
        continue;
      }
      c.vy += 210 * dt;
      c.vx *= Math.pow(0.32, dt);
      c.x += (c.vx + Math.sin(this.time * 7 + c.swayPhase) * 28) * dt;
      c.y += c.vy * dt;
      c.rot += c.vRot * dt;
      c.flip += c.vFlip * dt;

      const p = c.life / c.maxLife;
      const alpha = p > 0.72 ? (1 - p) / 0.28 : 1;
      const flipScale = Math.max(0.18, Math.abs(Math.cos(c.flip)));

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.scale(flipScale, 1);
      ctx.fillStyle = c.color;
      ctx.strokeStyle = 'rgba(14, 22, 46, 0.45)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(-c.w / 2, -c.h / 2, c.w, c.h, 2);
      } else {
        ctx.rect(-c.w / 2, -c.h / 2, c.w, c.h);
      }
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}
