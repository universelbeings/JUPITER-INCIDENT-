import * as THREE from 'three';

export interface GameTextures {
  jupiterMap: THREE.CanvasTexture;
  earthMap: THREE.CanvasTexture;
  europaMap: THREE.CanvasTexture;
  europaNormal: THREE.DataTexture;
  europaRoughness: THREE.CanvasTexture;
  rocketHull: THREE.CanvasTexture;
  rocketNormal: THREE.DataTexture;
  starshipHull: THREE.CanvasTexture;
  starshipNormal: THREE.DataTexture;
  launchpadMap: THREE.CanvasTexture;
  starbasePadMap: THREE.CanvasTexture;
  marsMap: THREE.CanvasTexture;
  marsNormal: THREE.DataTexture;
  marsRoughness: THREE.CanvasTexture;
  marsBaseDeckMap: THREE.CanvasTexture;
  futureCityMap: THREE.CanvasTexture;
  andromedaMap: THREE.CanvasTexture;
  andromedaNormal: THREE.DataTexture;
  stationHullMap: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  dispose: () => void;
}

export function createGameTextures(maxAnisotropy: number): GameTextures {
  const jupiterMap = buildJupiterTexture(maxAnisotropy);
  const earthMap = buildEarthTexture(maxAnisotropy);
  const { europaMap, europaNormal, europaRoughness } = buildEuropaTextures(maxAnisotropy);
  const { rocketHull, rocketNormal } = buildRocketTextures(maxAnisotropy);
  const { starshipHull, starshipNormal } = buildStarshipTextures(maxAnisotropy);
  const launchpadMap = buildLaunchpadTexture(maxAnisotropy);
  const starbasePadMap = buildStarbasePadTexture(maxAnisotropy);
  const { marsMap, marsNormal, marsRoughness } = buildMarsTextures(maxAnisotropy);
  const marsBaseDeckMap = buildMarsBaseDeckTexture(maxAnisotropy);
  const futureCityMap = buildFutureCityTexture(maxAnisotropy);
  const { andromedaMap, andromedaNormal } = buildAndromedaTextures(maxAnisotropy);
  const stationHullMap = buildStationHullTexture(maxAnisotropy);
  const contactShadow = buildContactShadowTexture();
  const glowSprite = buildGlowSpriteTexture();

  return {
    jupiterMap,
    earthMap,
    europaMap,
    europaNormal,
    europaRoughness,
    rocketHull,
    rocketNormal,
    starshipHull,
    starshipNormal,
    launchpadMap,
    starbasePadMap,
    marsMap,
    marsNormal,
    marsRoughness,
    marsBaseDeckMap,
    futureCityMap,
    andromedaMap,
    andromedaNormal,
    stationHullMap,
    contactShadow,
    glowSprite,
    dispose: () => {
      jupiterMap.dispose();
      earthMap.dispose();
      europaMap.dispose();
      europaNormal.dispose();
      europaRoughness.dispose();
      rocketHull.dispose();
      rocketNormal.dispose();
      starshipHull.dispose();
      starshipNormal.dispose();
      launchpadMap.dispose();
      starbasePadMap.dispose();
      marsMap.dispose();
      marsNormal.dispose();
      marsRoughness.dispose();
      marsBaseDeckMap.dispose();
      futureCityMap.dispose();
      andromedaMap.dispose();
      andromedaNormal.dispose();
      stationHullMap.dispose();
      contactShadow.dispose();
      glowSprite.dispose();
    },
  };
}

function heightCanvasToNormalTexture(
  canvas: HTMLCanvasElement,
  strength: number,
  repeat: number,
  anisotropy: number,
): THREE.DataTexture {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const src = ctx.getImageData(0, 0, w, h).data;
  const data = new Uint8Array(w * h * 4);

  const sample = (x: number, y: number) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      const idx = (y * w + x) * 4;
      data[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function buildJupiterTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const bands = [
    { y: 0.0, c: '#4b3d35' },
    { y: 0.08, c: '#8b6f5c' },
    { y: 0.14, c: '#d8c5ae' },
    { y: 0.21, c: '#a6603e' },
    { y: 0.29, c: '#efe3d2' },
    { y: 0.37, c: '#c98456' },
    { y: 0.45, c: '#f5ead9' },
    { y: 0.54, c: '#9e5034' },
    { y: 0.63, c: '#e3cbb0' },
    { y: 0.72, c: '#b87651' },
    { y: 0.81, c: '#907462' },
    { y: 0.91, c: '#54463d' },
    { y: 1.0, c: '#3d322c' },
  ];

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  for (const b of bands) {
    grad.addColorStop(b.y, b.c);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Turbulent eddies & jet-stream filaments
  for (let i = 0; i < 520; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const w = 35 + Math.random() * 190;
    const h = 2 + Math.random() * 9;
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(255, 245, 228, 0.14)'
        : i % 3 === 1
          ? 'rgba(118, 52, 28, 0.16)'
          : 'rgba(218, 152, 102, 0.12)';
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // White anticyclonic storm ovals
  for (let i = 0; i < 9; i++) {
    const ox = Math.random() * canvas.width;
    const oy = canvas.height * (0.25 + Math.random() * 0.55);
    ctx.fillStyle = 'rgba(255, 248, 238, 0.42)';
    ctx.beginPath();
    ctx.ellipse(ox, oy, 14 + Math.random() * 16, 6 + Math.random() * 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Great Red Spot
  const grsX = canvas.width * 0.62;
  const grsY = canvas.height * 0.61;
  const spotGrad = ctx.createRadialGradient(grsX, grsY, 8, grsX, grsY, 72);
  spotGrad.addColorStop(0, '#c84828');
  spotGrad.addColorStop(0.5, '#b63f26');
  spotGrad.addColorStop(0.82, 'rgba(232, 152, 104, 0.62)');
  spotGrad.addColorStop(1, 'rgba(232, 152, 104, 0)');
  ctx.fillStyle = spotGrad;
  ctx.beginPath();
  ctx.ellipse(grsX, grsY, 78, 44, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 224, 194, 0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(grsX, grsY, 48, 26, 0, 0, Math.PI * 1.7);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

function buildEuropaTextures(anisotropy: number): {
  europaMap: THREE.CanvasTexture;
  europaNormal: THREE.DataTexture;
  europaRoughness: THREE.CanvasTexture;
} {
  const size = 1024;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = 512;
  heightCanvas.height = 512;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;

  ctx.fillStyle = '#5c849e';
  ctx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#8a8a8a';
  hCtx.fillRect(0, 0, 512, 512);

  rCtx.fillStyle = '#7c7c7c'; // Balanced ice sheen (~0.48 roughness)
  rCtx.fillRect(0, 0, 512, 512);

  // Mottled glacial frost & dark subsurface ice sheets
  for (let i = 0; i < 540; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 18 + Math.random() * 88;
    const bright = Math.random() > 0.48;

    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, bright ? 'rgba(164, 206, 228, 0.28)' : 'rgba(34, 62, 88, 0.34)');
    g.addColorStop(1, 'rgba(92, 132, 158, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const hx = x * 0.5;
    const hy = y * 0.5;
    const hr = r * 0.5;
    hCtx.fillStyle = bright ? 'rgba(220,220,220,0.18)' : 'rgba(55,55,55,0.2)';
    hCtx.beginPath();
    hCtx.arc(hx, hy, hr, 0, Math.PI * 2);
    hCtx.fill();

    rCtx.fillStyle = bright ? 'rgba(185,185,185,0.24)' : 'rgba(42,42,42,0.28)';
    rCtx.beginPath();
    rCtx.arc(hx, hy, hr, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Signature Europa tectonic lineae cracks & deep glacial fractures
  for (let i = 0; i < 82; i++) {
    let x = Math.random() * size;
    let y = Math.random() * size;
    const angle = Math.random() * Math.PI * 2;
    const segs = 6 + Math.floor(Math.random() * 6);
    const pts: Array<[number, number]> = [[x, y]];
    for (let s = 0; s < segs; s++) {
      x += Math.cos(angle + (Math.random() - 0.5) * 0.42) * 82;
      y += Math.sin(angle + (Math.random() - 0.5) * 0.42) * 82;
      pts.push([x, y]);
    }

    ctx.beginPath();
    hCtx.beginPath();
    rCtx.beginPath();
    pts.forEach(([px, py], idx) => {
      if (idx === 0) {
        ctx.moveTo(px, py);
        hCtx.moveTo(px * 0.5, py * 0.5);
        rCtx.moveTo(px * 0.5, py * 0.5);
      } else {
        ctx.lineTo(px, py);
        hCtx.lineTo(px * 0.5, py * 0.5);
        rCtx.lineTo(px * 0.5, py * 0.5);
      }
    });

    ctx.strokeStyle = i % 3 === 0 ? 'rgba(104, 58, 44, 0.46)' : 'rgba(22, 52, 78, 0.54)';
    ctx.lineWidth = 1.6 + Math.random() * 3.8;
    ctx.stroke();

    hCtx.strokeStyle = 'rgba(10, 10, 10, 0.72)';
    hCtx.lineWidth = 2.4;
    hCtx.stroke();

    rCtx.strokeStyle = 'rgba(225, 225, 225, 0.55)';
    rCtx.lineWidth = 2.4;
    rCtx.stroke();
  }

  const europaMap = new THREE.CanvasTexture(albedoCanvas);
  europaMap.colorSpace = THREE.SRGBColorSpace;
  europaMap.wrapS = THREE.RepeatWrapping;
  europaMap.wrapT = THREE.RepeatWrapping;
  europaMap.repeat.set(8, 8);
  europaMap.anisotropy = anisotropy;

  const europaRoughness = new THREE.CanvasTexture(roughCanvas);
  europaRoughness.colorSpace = THREE.NoColorSpace;
  europaRoughness.wrapS = THREE.RepeatWrapping;
  europaRoughness.wrapT = THREE.RepeatWrapping;
  europaRoughness.repeat.set(8, 8);
  europaRoughness.anisotropy = anisotropy;

  const europaNormal = heightCanvasToNormalTexture(heightCanvas, 2.6, 8, anisotropy);

  return { europaMap, europaNormal, europaRoughness };
}

function buildRocketTextures(anisotropy: number): {
  rocketHull: THREE.CanvasTexture;
  rocketNormal: THREE.DataTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const hCanvas = document.createElement('canvas');
  hCanvas.width = 512;
  hCanvas.height = 512;
  const hCtx = hCanvas.getContext('2d')!;

  ctx.fillStyle = '#e7edf3';
  ctx.fillRect(0, 0, 512, 512);

  hCtx.fillStyle = '#909090';
  hCtx.fillRect(0, 0, 512, 512);

  // Subtle thermal tile shading
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 128) {
      if ((x / 128 + y / 64) % 2 === 0) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
        ctx.fillRect(x, y, 128, 64);
        hCtx.fillStyle = 'rgba(165, 165, 165, 0.25)';
        hCtx.fillRect(x + 2, y + 2, 124, 60);
      }
    }
  }

  // Panel seams
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.42)';
  ctx.lineWidth = 2;
  hCtx.strokeStyle = '#202020';
  hCtx.lineWidth = 3;
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    hCtx.beginPath();
    hCtx.moveTo(0, y);
    hCtx.lineTo(512, y);
    hCtx.stroke();
  }
  for (let x = 0; x <= 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
    hCtx.beginPath();
    hCtx.moveTo(x, 0);
    hCtx.lineTo(x, 512);
    hCtx.stroke();
  }

  // NASA Shuttle mission stripes & insignia
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 124, 512, 10);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 136, 512, 18);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 156, 512, 10);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 34px monospace';
  ctx.fillText('NASA', 44, 240);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillText('USA', 320, 240);

  const rocketHull = new THREE.CanvasTexture(canvas);
  rocketHull.colorSpace = THREE.SRGBColorSpace;
  rocketHull.wrapS = THREE.RepeatWrapping;
  rocketHull.wrapT = THREE.ClampToEdgeWrapping;
  rocketHull.anisotropy = anisotropy;

  const rocketNormal = heightCanvasToNormalTexture(hCanvas, 2.0, 1, anisotropy);
  return { rocketHull, rocketNormal };
}

function buildEarthTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const oceanGrad = ctx.createLinearGradient(0, 0, 0, 512);
  oceanGrad.addColorStop(0, '#bae6fd');
  oceanGrad.addColorStop(0.14, '#0c4a6e');
  oceanGrad.addColorStop(0.5, '#075985');
  oceanGrad.addColorStop(0.86, '#0c4a6e');
  oceanGrad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, 1024, 512);

  // Continents
  for (let i = 0; i < 24; i++) {
    const cx = 80 + Math.random() * 860;
    const cy = 90 + Math.random() * 330;
    const rx = 28 + Math.random() * 68;
    const ry = 18 + Math.random() * 44;
    ctx.fillStyle = i % 3 === 0 ? '#787148' : '#2e5f3e';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Swirling atmospheric cloud bands
  for (let i = 0; i < 210; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    const w = 30 + Math.random() * 130;
    const h = 4 + Math.random() * 14;
    ctx.fillStyle = `rgba(241, 245, 249, ${0.14 + Math.random() * 0.28})`;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, (Math.random() - 0.5) * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function buildLaunchpadTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 512, 512);

  const blast = ctx.createRadialGradient(256, 256, 18, 256, 256, 210);
  blast.addColorStop(0, 'rgba(15, 23, 42, 0.94)');
  blast.addColorStop(0.55, 'rgba(30, 41, 59, 0.65)');
  blast.addColorStop(1, 'rgba(51, 65, 85, 0)');
  ctx.fillStyle = blast;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 10;
  ctx.setLineDash([22, 16]);
  ctx.beginPath();
  ctx.arc(256, 256, 215, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function buildContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0, 4, 12, 0.68)');
  grad.addColorStop(0.6, 'rgba(0, 4, 12, 0.28)');
  grad.addColorStop(1, 'rgba(0, 4, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildGlowSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.65)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildStarshipTextures(anisotropy: number): {
  starshipHull: THREE.CanvasTexture;
  starshipNormal: THREE.DataTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const hCanvas = document.createElement('canvas');
  hCanvas.width = 512;
  hCanvas.height = 512;
  const hCtx = hCanvas.getContext('2d')!;

  // Brushed 304L stainless steel circumferential ring gradients
  const steelGrad = ctx.createLinearGradient(0, 0, 512, 0);
  steelGrad.addColorStop(0, '#cbd5e1');
  steelGrad.addColorStop(0.28, '#e2e8f0');
  steelGrad.addColorStop(0.55, '#94a3b8');
  steelGrad.addColorStop(0.82, '#f1f5f9');
  steelGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = steelGrad;
  ctx.fillRect(0, 0, 512, 512);

  hCtx.fillStyle = '#888888';
  hCtx.fillRect(0, 0, 512, 512);

  // Subtle stainless barrel ring sheen variation
  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.06)';
    ctx.fillRect(0, y, 512, 32);
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    hCtx.strokeStyle = '#383838';
    hCtx.lineWidth = 2;
    hCtx.beginPath();
    hCtx.moveTo(0, y);
    hCtx.lineTo(512, y);
    hCtx.stroke();
  }

  // Vertical weld stringer lines
  for (let x = 0; x <= 512; x += 64) {
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  // Rescue mission chevron & bold hull markings
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 178, 512, 8);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 188, 512, 12);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 202, 512, 8);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('STARSHIP', 186, 250);
  ctx.fillStyle = '#b45309';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('RESCUE-01', 196, 282);

  const starshipHull = new THREE.CanvasTexture(canvas);
  starshipHull.colorSpace = THREE.SRGBColorSpace;
  starshipHull.wrapS = THREE.RepeatWrapping;
  starshipHull.wrapT = THREE.ClampToEdgeWrapping;
  starshipHull.anisotropy = anisotropy;

  const starshipNormal = heightCanvasToNormalTexture(hCanvas, 1.8, 1, anisotropy);
  return { starshipHull, starshipNormal };
}

function buildStarbasePadTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 512);

  const scorch = ctx.createRadialGradient(256, 256, 16, 256, 256, 195);
  scorch.addColorStop(0, 'rgba(2, 6, 23, 0.95)');
  scorch.addColorStop(0.55, 'rgba(15, 23, 42, 0.72)');
  scorch.addColorStop(1, 'rgba(30, 41, 59, 0)');
  ctx.fillStyle = scorch;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.setLineDash([28, 14]);
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 6;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(256, 256, 152, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('STARBASE LZ-01', 256, 444);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function buildMarsTextures(anisotropy: number): {
  marsMap: THREE.CanvasTexture;
  marsNormal: THREE.DataTexture;
  marsRoughness: THREE.CanvasTexture;
} {
  const size = 1024;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = 512;
  heightCanvas.height = 512;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;

  ctx.fillStyle = '#a44a2a';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#848484';
  hCtx.fillRect(0, 0, 512, 512);
  rCtx.fillStyle = '#cfcfcf';
  rCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 480; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 16 + Math.random() * 84;
    const bright = Math.random() > 0.45;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, bright ? 'rgba(208, 108, 62, 0.32)' : 'rgba(92, 34, 22, 0.36)');
    g.addColorStop(1, 'rgba(164, 74, 42, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    hCtx.fillStyle = bright ? 'rgba(215,215,215,0.2)' : 'rgba(50,50,50,0.22)';
    hCtx.beginPath();
    hCtx.arc(x * 0.5, y * 0.5, r * 0.5, 0, Math.PI * 2);
    hCtx.fill();
  }

  // Wind-carved Martian dust dunes & basalt channels
  for (let i = 0; i < 65; i++) {
    const y = Math.random() * size;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(232, 134, 84, 0.26)' : 'rgba(66, 26, 18, 0.32)';
    ctx.lineWidth = 3 + Math.random() * 7;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.33, y + (Math.random() - 0.5) * 48, size * 0.66, y + (Math.random() - 0.5) * 48, size, y);
    ctx.stroke();

    hCtx.strokeStyle = 'rgba(40,40,40,0.4)';
    hCtx.lineWidth = 3;
    hCtx.beginPath();
    hCtx.moveTo(0, y * 0.5);
    hCtx.lineTo(512, y * 0.5);
    hCtx.stroke();
  }

  // Impact craters
  for (let i = 0; i < 24; i++) {
    const cx = Math.random() * size;
    const cy = Math.random() * size;
    const cr = 12 + Math.random() * 34;
    ctx.strokeStyle = 'rgba(224, 128, 78, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(62, 24, 16, 0.35)';
    ctx.beginPath();
    ctx.arc(cx, cy, cr * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  const marsMap = new THREE.CanvasTexture(albedoCanvas);
  marsMap.colorSpace = THREE.SRGBColorSpace;
  marsMap.wrapS = THREE.RepeatWrapping;
  marsMap.wrapT = THREE.RepeatWrapping;
  marsMap.repeat.set(8, 8);
  marsMap.anisotropy = anisotropy;

  const marsRoughness = new THREE.CanvasTexture(roughCanvas);
  marsRoughness.colorSpace = THREE.NoColorSpace;
  marsRoughness.wrapS = THREE.RepeatWrapping;
  marsRoughness.wrapT = THREE.RepeatWrapping;
  marsRoughness.repeat.set(8, 8);
  marsRoughness.anisotropy = anisotropy;

  const marsNormal = heightCanvasToNormalTexture(heightCanvas, 2.4, 8, anisotropy);
  return { marsMap, marsNormal, marsRoughness };
}

function buildMarsBaseDeckTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, 464, 464);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = anisotropy;
  return tex;
}

function buildFutureCityTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#09111f';
  ctx.fillRect(0, 0, 512, 512);

  // Structural futuristic steel facade mullions
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  // Illuminated sky-tower window bands (cyan, ice-white, amber tech)
  for (let y = 12; y < 500; y += 22) {
    for (let x = 8; x < 504; x += 32) {
      const lit = Math.random();
      if (lit > 0.28) {
        ctx.fillStyle =
          lit > 0.88 ? '#38bdf8' : lit > 0.72 ? '#bae6fd' : lit > 0.62 ? '#f59e0b' : 'rgba(56,189,248,0.35)';
        ctx.fillRect(x, y, 22, 9);
      }
    }
  }

  // Horizontal holographic trim band
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 248, 512, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  tex.anisotropy = anisotropy;
  return tex;
}

function buildAndromedaTextures(anisotropy: number): {
  andromedaMap: THREE.CanvasTexture;
  andromedaNormal: THREE.DataTexture;
} {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const hCanvas = document.createElement('canvas');
  hCanvas.width = 512;
  hCanvas.height = 512;
  const hCtx = hCanvas.getContext('2d')!;

  // Base glacial permafrost frost
  ctx.fillStyle = '#7db8d8';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, 512, 512);

  // Deep glacial snowdrifts & emerald-teal alien moss/greenery patches interwoven across the surface
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 24 + Math.random() * 96;
    const kind = Math.random();
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    if (kind < 0.48) {
      // Vibrant Andromeda greenery / moss patch protruding through frost
      g.addColorStop(0, kind < 0.24 ? 'rgba(16, 158, 96, 0.78)' : 'rgba(22, 163, 74, 0.72)');
      g.addColorStop(0.65, 'rgba(15, 118, 110, 0.42)');
      g.addColorStop(1, 'rgba(15, 118, 110, 0)');
    } else if (kind < 0.82) {
      // Crisp glacial white-blue snowpack
      g.addColorStop(0, 'rgba(224, 242, 254, 0.65)');
      g.addColorStop(1, 'rgba(186, 230, 253, 0)');
    } else {
      // Dark sapphire ice crevasse
      g.addColorStop(0, 'rgba(14, 65, 102, 0.48)');
      g.addColorStop(1, 'rgba(14, 65, 102, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    hCtx.fillStyle = kind < 0.48 ? 'rgba(205,205,205,0.2)' : 'rgba(70,70,70,0.22)';
    hCtx.beginPath();
    hCtx.arc(x * 0.5, y * 0.5, r * 0.5, 0, Math.PI * 2);
    hCtx.fill();
  }

  // Glacial crystal veins
  for (let i = 0; i < 46; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(186, 230, 253, 0.5)' : 'rgba(52, 211, 153, 0.35)';
    ctx.lineWidth = 2 + Math.random() * 2.5;
    ctx.beginPath();
    const x0 = Math.random() * size;
    const y0 = Math.random() * size;
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + (Math.random() - 0.5) * 180, y0 + (Math.random() - 0.5) * 180);
    ctx.stroke();
  }

  const andromedaMap = new THREE.CanvasTexture(canvas);
  andromedaMap.colorSpace = THREE.SRGBColorSpace;
  andromedaMap.wrapS = THREE.RepeatWrapping;
  andromedaMap.wrapT = THREE.RepeatWrapping;
  andromedaMap.repeat.set(8, 8);
  andromedaMap.anisotropy = anisotropy;

  const andromedaNormal = heightCanvasToNormalTexture(hCanvas, 2.2, 8, anisotropy);
  return { andromedaMap, andromedaNormal };
}

function buildStationHullTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#dce6f2';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 3;
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let x = 0; x <= 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 124, 512, 10);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('ANDROMEDA STATION-01', 90, 260);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}
