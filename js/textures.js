import * as THREE from "three";

function makeCanvas(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function configureTexture(tex, repeatX = 1, repeatY = 1, isColor = true) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createWoodTexture(baseHex = "#8c5e3c", grainHex = "#623d23", repeatX = 2, repeatY = 2) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle plank seams
  const planks = 6;
  const plankH = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * plankH;
    const shade = (Math.sin(p * 2.3) * 10) | 0;
    ctx.fillStyle = shade > 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.04)";
    ctx.fillRect(0, y0, 512, plankH);

    // Wood grain streaks
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = 0.22;
    for (let i = 0; i < 28; i++) {
      const gy = y0 + Math.random() * plankH;
      ctx.lineWidth = 0.6 + Math.random() * 1.6;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + (Math.random() - 0.5) * 6, 340, gy + (Math.random() - 0.5) * 6, 512, gy);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Plank seam
    ctx.fillStyle = "rgba(20,12,6,0.35)";
    ctx.fillRect(0, y0, 512, 2);
  }

  return configureTexture(new THREE.CanvasTexture(c), repeatX, repeatY, true);
}

export function createTileTexture(baseHex = "#ece6dc", groutHex = "#cfc6b8", tiles = 4, repeatX = 3, repeatY = 3) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const size = 512 / tiles;
  // Subtle marble veining
  ctx.strokeStyle = "rgba(180,168,152,0.22)";
  for (let i = 0; i < 24; i++) {
    ctx.lineWidth = 0.8 + Math.random() * 1.8;
    ctx.beginPath();
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      x += (Math.random() - 0.5) * 140;
      y += (Math.random() - 0.5) * 140;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Grout lines
  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 3;
  for (let i = 0; i <= tiles; i++) {
    const pos = i * size;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(512, pos);
    ctx.stroke();
  }

  return configureTexture(new THREE.CanvasTexture(c), repeatX, repeatY, true);
}

export function createStuccoTexture(baseHex = "#f5f1ea", speckHex = "#e2dbd0", repeatX = 4, repeatY = 2) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext("2d");
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = speckHex;
  for (let i = 0; i < 1800; i++) {
    ctx.globalAlpha = 0.08 + Math.random() * 0.12;
    const r = 0.6 + Math.random() * 1.6;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, r, r);
  }
  ctx.globalAlpha = 1;
  return configureTexture(new THREE.CanvasTexture(c), repeatX, repeatY, true);
}

export function createGrassTexture(repeatX = 6, repeatY = 6) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#4c7c38";
  ctx.fillRect(0, 0, 512, 512);

  const greens = ["#3d6b2b", "#5c8e43", "#6da14f", "#355e24"];
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = greens[i % greens.length];
    ctx.globalAlpha = 0.45;
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillRect(x, y, 2, 4 + Math.random() * 4);
  }
  ctx.globalAlpha = 1;
  return configureTexture(new THREE.CanvasTexture(c), repeatX, repeatY, true);
}

export function createStonePaverTexture(repeatX = 3, repeatY = 3) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#c9c1b4";
  ctx.fillRect(0, 0, 512, 512);

  const rows = 4;
  const cols = 2;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + offset;
      const y = r * rh;
      const v = 192 + ((Math.sin(r * 7 + col * 13) * 14) | 0);
      ctx.fillStyle = `rgb(${v}, ${v - 6}, ${v - 14})`;
      ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
    }
  }
  return configureTexture(new THREE.CanvasTexture(c), repeatX, repeatY, true);
}

export function createRugTexture(baseHex = "#d8cfc2", accentHex = "#9f8c76") {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven lines
  ctx.strokeStyle = "rgba(0,0,0,0.04)";
  ctx.lineWidth = 1;
  for (let y = 0; y < 512; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Modern geometric border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 464, 464);
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, 428, 428);

  return configureTexture(new THREE.CanvasTexture(c), 1, 1, true);
}
