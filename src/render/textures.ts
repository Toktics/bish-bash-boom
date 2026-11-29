import * as THREE from 'three';
import type { ArenaThemeConfig } from '../game/meta';
import type { PitConfig } from '../game/types';

function drawEmblem(
  ctx: CanvasRenderingContext2D,
  emblem: PitConfig['emblem'],
  cx: number,
  cy: number,
  r: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();

  if (emblem === 'star') {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.45;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  } else if (emblem === 'bolt') {
    ctx.moveTo(r * 0.16, -r);
    ctx.lineTo(-r * 0.62, r * 0.08);
    ctx.lineTo(-r * 0.04, r * 0.08);
    ctx.lineTo(-r * 0.22, r);
    ctx.lineTo(r * 0.62, -r * 0.12);
    ctx.lineTo(r * 0.04, -r * 0.12);
    ctx.closePath();
    ctx.fill();
  } else if (emblem === 'crown') {
    ctx.moveTo(-r * 0.82, r * 0.55);
    ctx.lineTo(-r * 0.9, -r * 0.45);
    ctx.lineTo(-r * 0.38, r * 0.05);
    ctx.lineTo(0, -r * 0.72);
    ctx.lineTo(r * 0.38, r * 0.05);
    ctx.lineTo(r * 0.9, -r * 0.45);
    ctx.lineTo(r * 0.82, r * 0.55);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.arc(0, -r * 0.12, r * 0.66, Math.PI * 0.82, Math.PI * 2.18);
    ctx.lineTo(r * 0.4, r * 0.66);
    ctx.lineTo(-r * 0.4, r * 0.66);
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(-r * 0.24, -r * 0.06, r * 0.17, 0, Math.PI * 2);
    ctx.arc(r * 0.24, -r * 0.06, r * 0.17, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Generates vibrant toy-ball surface textures with clean molded panel seams
 * and 4 equatorial + polar emblem stamps so 3D spherical tumbling is unmistakably visible!
 */
export function createPlasticBallTextures(pit: PitConfig): {
  map: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 256;

  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = pit.hex;
  ctx.fillRect(0, 0, w, h);

  // Subtle molded toy-ball panel grooves (like the seams on the Boinger mascots!)
  // Makes 3D rolling & tumbling read immediately!
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 4;

  // Equatorial seam
  ctx.beginPath();
  ctx.moveTo(0, h * 0.5);
  ctx.lineTo(w, h * 0.5);
  ctx.stroke();

  // Two meridian seams
  for (const x of [0, w * 0.5]) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Crisp subtle emblem stamp on 4 sides around equator so rolling always reveals 3D rotation
  const stamp = document.createElement('canvas');
  stamp.width = 128;
  stamp.height = 128;
  const sctx = stamp.getContext('2d')!;
  sctx.fillStyle = pit.colourName === 'YELLOW' ? 'rgba(130, 88, 0, 0.28)' : 'rgba(255, 255, 255, 0.34)';
  drawEmblem(sctx, pit.emblem, 64, 64, 34);

  for (const frac of [0.125, 0.375, 0.625, 0.875]) {
    const cx = w * frac;
    const cy = h * 0.5;
    ctx.strokeStyle =
      pit.colourName === 'YELLOW' ? 'rgba(130, 88, 0, 0.22)' : 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.drawImage(stamp, cx - 54, cy - 54, 108, 108);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.needsUpdate = true;

  return { map };
}

export function createBombTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const paintBase = () => {
    ctx.fillStyle = '#1b202e';
    ctx.fillRect(0, 0, 512, 256);

    // Subtle molded toy seam
    ctx.strokeStyle = '#0e111a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 128);
    ctx.lineTo(512, 128);
    ctx.stroke();
  };

  paintBase();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;

  // Stamp the official high-res Bish Bash Boom! logo skull on all 4 equatorial sides
  // so Logo, Loader Bomb, and In-Game 3D Bomb are 100% identical!
  const skullImg = new Image();
  skullImg.onload = () => {
    paintBase();
    const size = 86;
    for (const frac of [0.125, 0.375, 0.625, 0.875]) {
      const cx = 512 * frac;
      ctx.drawImage(skullImg, cx - size * 0.5, 128 - size * 0.5, size, size);
    }
    tex.needsUpdate = true;
  };
  skullImg.src = './skull.webp';

  tex.needsUpdate = true;
  return tex;
}

/** Soft radial-gradient fire/spark sprite texture for realistic burning bomb sparks */
export function createSparkSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 2, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.22, 'rgba(255, 240, 120, 0.95)');
  grad.addColorStop(0.52, 'rgba(255, 115, 20, 0.65)');
  grad.addColorStop(1, 'rgba(255, 40, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle 4-point star flare inside the glow
  ctx.save();
  ctx.translate(half, half);
  ctx.fillStyle = 'rgba(255, 255, 230, 0.85)';
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createArenaFloorTexture(theme?: ArenaThemeConfig): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size / 2;

  const centerCol = theme?.floorCenter ?? '#224db8';
  const midCol = theme?.floorMid ?? '#14307c';
  const edgeCol = theme?.floorEdge ?? '#08143b';
  const rayCol = theme?.rayColor ?? 'rgba(130, 195, 255, 0.055)';
  const ringCol = theme?.ringColor ?? 'rgba(160, 212, 255, 0.12)';

  const bg = ctx.createRadialGradient(half, half, 30, half, half, size * 0.68);
  bg.addColorStop(0, centerCol);
  bg.addColorStop(0.55, midCol);
  bg.addColorStop(1, edgeCol);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(half, half);
  const rays = 16;
  for (let i = 0; i < rays; i++) {
    const a0 = (i * Math.PI * 2) / rays;
    const a1 = a0 + Math.PI / rays;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, size * 0.72, a0, a1);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? rayCol : 'rgba(0, 0, 0, 0)';
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = ringCol;
  ctx.lineWidth = 3;
  for (const r of [125, 270, 415]) {
    ctx.beginPath();
    ctx.arc(half, half, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255, 212, 38, 0.16)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(half, half, 138, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
