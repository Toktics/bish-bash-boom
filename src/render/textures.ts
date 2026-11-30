import * as THREE from 'three';
import type { ArenaThemeConfig, BallStyleId } from '../game/meta';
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
 * Generates distinct 3D ball textures for each unlocked Ball Style:
 * - plastic: vibrant arcade toy ball with molded seams & emblems
 * - chrome: high-contrast metallic sheen bands
 * - neon: dark obsidian core with blazing glowing neon-colour Tron rings & seams
 * - billiard: glossy pool ball with crisp white equatorial stripe & numbered white circles (1-4)
 */
export function createPlasticBallTextures(
  pit: PitConfig,
  styleId: BallStyleId = 'plastic'
): {
  map: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 256;

  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Canonical vivid ball paint colours (deepened electric blue #147eff matches the Blue brawler!)
  const ballHex = pit.colourName === 'BLUE' ? '#147eff' : pit.hex;

  if (styleId === 'billiard') {
    // Classic high-gloss pool ball: unmistakable from BOTH top-down poles AND rolling equator!
    ctx.fillStyle = ballHex;
    ctx.fillRect(0, 0, w, h);

    // Bold white equatorial pool stripe
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, h * 0.32, w, h * 0.36);
    ctx.fillStyle = '#09122e';
    ctx.fillRect(0, h * 0.32 - 4, w, 4);
    ctx.fillRect(0, h * 0.68, w, 4);

    // Crisp white polar caps (top & bottom of sphere — directly facing our top-down camera!)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, 48);
    ctx.fillRect(0, h - 48, w, 48);
    ctx.fillStyle = '#09122e';
    ctx.fillRect(0, 48, w, 5);
    ctx.fillRect(0, h - 53, w, 5);

    // 4 crisp white pool number circles around equator + bold numbers near poles
    const numLabel = String(pit.id + 1);
    ctx.font = '900 58px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const frac of [0.125, 0.375, 0.625, 0.875]) {
      const cx = w * frac;
      // Equator circle + number
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, h * 0.5, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#09122e';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#09122e';
      ctx.fillText(numLabel, cx, h * 0.5 + 3);
    }
  } else if (styleId === 'neon') {
    // Blazing Tron / Neon Pulse: jet-black obsidian core with vivid glowing neon rings on POLES & EQUATOR!
    ctx.fillStyle = '#070a14';
    ctx.fillRect(0, 0, w, h);

    // Glowing neon latitude rings (visible straight from top-down AND rolling!)
    for (const y of [28, 74, 128, 182, 228]) {
      ctx.strokeStyle = ballHex;
      ctx.lineWidth = y === 128 ? 22 : 14;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = y === 128 ? 6 : 3.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 4 glowing vertical longitude laser lines (form a crisp neon crosshair right on the top pole!)
    for (const x of [0, 128, 256, 384]) {
      ctx.strokeStyle = ballHex;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = ballHex;
    ctx.fillRect(0, 0, w, h);

    if (styleId === 'chrome') {
      // High-contrast liquid chrome metallic horizon bands
      const cg = ctx.createLinearGradient(0, 0, 0, h);
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      cg.addColorStop(0.22, 'rgba(255, 255, 255, 0.25)');
      cg.addColorStop(0.46, 'rgba(10, 14, 28, 0.55)');
      cg.addColorStop(0.54, 'rgba(255, 255, 255, 0.92)');
      cg.addColorStop(0.76, 'rgba(10, 14, 28, 0.45)');
      cg.addColorStop(1, 'rgba(255, 255, 255, 0.75)');
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle molded toy-ball panel grooves
    ctx.strokeStyle = styleId === 'chrome' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.18)';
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

  // Distinct per-theme visual patterns so every unlocked Arena pops immediately!
  if (theme?.id === 'neon') {
    // CYBER ARCADE: bright, unmistakable synthwave cyan & hot-magenta laser grid!
    const step = 64;
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.52)';
    ctx.lineWidth = 3.5;
    for (let x = 0; x <= size; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 56, 215, 0.48)';
    for (let y = 0; y <= size; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0, 250, 255, 0.85)';
    ctx.lineWidth = 5;
    for (const r of [140, 300, 440]) {
      ctx.beginPath();
      ctx.arc(half, half, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (theme?.id === 'lava') {
    // LAVA PIT: molten orange glow rings + ember speckles
    ctx.strokeStyle = 'rgba(255, 130, 30, 0.45)';
    ctx.lineWidth = 5;
    for (const r of [150, 295, 430]) {
      ctx.beginPath();
      ctx.arc(half, half, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 64; i++) {
      const a = (i * 2.39996) % (Math.PI * 2);
      const d = 100 + ((i * 73) % 380);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 210, 60, 0.45)' : 'rgba(255, 90, 20, 0.4)';
      ctx.beginPath();
      ctx.arc(half + Math.cos(a) * d, half + Math.sin(a) * d, 4 + (i % 5), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme?.id === 'candy') {
    // CANDY POP: bright pastel polka-dot arcade floor!
    const dotStep = 84;
    const dotCols = ['rgba(255, 224, 102, 0.26)', 'rgba(115, 245, 255, 0.24)', 'rgba(255, 165, 220, 0.28)'];
    let idx = 0;
    for (let y = 42; y < size; y += dotStep) {
      for (let x = 42; x < size; x += dotStep) {
        ctx.fillStyle = dotCols[idx++ % dotCols.length];
        ctx.beginPath();
        ctx.arc(x, y, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
