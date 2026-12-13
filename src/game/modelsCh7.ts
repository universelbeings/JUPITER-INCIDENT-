import * as THREE from 'three';
import type { GameTextures } from './textures';
import { INITIAL_CH7_P1_TASKS, type ShuttleTaskId } from './types';
import { createAtmosphereHalo, type CabinStationRig } from './models';

export interface CityViewerRig {
  group: THREE.Group;
  upperBody: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  baseX: number;
  baseZ: number;
  baseYaw: number;
}

export interface Ch7CityTvRig {
  group: THREE.Group;
  tvGroup: THREE.Group;
  tvScreenCanvas: HTMLCanvasElement;
  tvScreenCtx: CanvasRenderingContext2D;
  tvScreenTex: THREE.CanvasTexture;
  tvScreenMat: THREE.MeshBasicMaterial;
  tvGlowLight: THREE.PointLight;
  crowd: CityViewerRig[];
  lastDrawTime: number;
}

export interface Ch7SpaceHqRig {
  group: THREE.Group;
  // Main HQ TV + 3D deep space telescope chamber
  hqTvGroup: THREE.Group;
  hqTvOverlayCanvas: HTMLCanvasElement;
  hqTvOverlayCtx: CanvasRenderingContext2D;
  hqTvOverlayTex: THREE.CanvasTexture;
  hqTvOverlayMat: THREE.MeshBasicMaterial;
  telescopeModel: THREE.Group;
  telescopeShards: THREE.Mesh[];
  nordicsShip: THREE.Group;
  nordicsBeam: THREE.Mesh;
  telescopeFlashLight: THREE.PointLight;
  // Task stations & interactive visual progressions
  stations: Partial<Record<ShuttleTaskId, CabinStationRig>>;
  holoBlueprintShip: THREE.Group;
  paperBlueprintCanvas: HTMLCanvasElement;
  paperBlueprintCtx: CanvasRenderingContext2D;
  paperBlueprintTex: THREE.CanvasTexture;
  partsRackItems: THREE.Group[];
  shipGroup: THREE.Group;
  shipAssemblyParts: THREE.Object3D[];
  shipThrusterPlumes: THREE.Mesh[];
  gravityRingOuter: THREE.Mesh;
  gravityRingInner: THREE.Mesh;
  gravityCore: THREE.Mesh;
  gravityTestSpheres: THREE.Mesh[];
  gravityFieldLight: THREE.PointLight;
  waterColumnLeft: THREE.Mesh;
  waterColumnRight: THREE.Mesh;
  waterPipeFlowMat: THREE.MeshStandardMaterial;
  waterBayLight: THREE.PointLight;
  earthViewport: THREE.Mesh;
  lastTvDrawTime: number;
  lastPaperProgress: number;
}

function createCityViewer(
  shirtHex: number,
  pantsHex: number,
  skinHex: number,
  hairHex: number,
  x: number,
  z: number,
  yaw: number,
): CityViewerRig {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = yaw;

  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.78 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.68 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.62 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.7 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.19), pantsMat);
  leftLeg.position.set(-0.11, 0.39, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.19), pantsMat);
  rightLeg.position.set(0.11, 0.39, 0);
  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.09, 0.27), shoeMat);
  leftShoe.position.set(-0.11, 0.045, 0.03);
  const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.09, 0.27), shoeMat);
  rightShoe.position.set(0.11, 0.045, 0.03);
  group.add(leftLeg, rightLeg, leftShoe, rightShoe);

  const upperBody = new THREE.Group();
  upperBody.position.y = 0.78;
  group.add(upperBody);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.56, 0.25), shirtMat);
  torso.position.y = 0.28;
  upperBody.add(torso);

  const head = new THREE.Group();
  head.position.y = 0.68;
  upperBody.add(head);

  const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.28), skinMat);
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.11, 0.3), hairMat);
  hair.position.y = 0.14;
  head.add(cranium, hair);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.29, 0.5, 0);
  const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.48, 0.14), shirtMat);
  lSleeve.position.y = -0.22;
  leftArm.add(lSleeve);
  upperBody.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.29, 0.5, 0);
  const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.48, 0.14), shirtMat);
  rSleeve.position.y = -0.22;
  rightArm.add(rSleeve);
  upperBody.add(rightArm);

  return { group, upperBody, head, leftArm, rightArm, baseX: x, baseZ: z, baseYaw: yaw };
}

export function drawCh7CityTvFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mode: 'normal' | 'flicker' | 'analog_horror',
  elapsed: number,
  storyTime: number,
): void {
  ctx.clearRect(0, 0, w, h);

  if (mode === 'normal') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0f254f');
    grad.addColorStop(0.6, '#1d4ed8');
    grad.addColorStop(1, '#0b1120');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Cheerful variety stage spotlights & spinning star
    for (let i = 0; i < 4; i++) {
      const sx = w * (0.2 + i * 0.2) + Math.sin(elapsed * 1.4 + i) * 18;
      ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx - 60, h);
      ctx.lineTo(sx + 60, h);
      ctx.closePath();
      ctx.fill();
    }

    // Center star emblem
    ctx.save();
    ctx.translate(w * 0.5, h * 0.46);
    ctx.rotate(elapsed * 0.65);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 48 : 22;
      const a = (i / 10) * Math.PI * 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Cheerful broadcast ticker
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.fillRect(0, h - 54, w, 54);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(16, 16, 118, 28);
    ctx.fillStyle = '#082F49';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('LIVE · CH 4', 25, 35);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('STARLIGHT EVENING VARIETY SHOW', 24, h - 22);
    ctx.fillStyle = '#FDE047';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(storyTime > 24 ? 'RECOVERED SIGNAL' : '02:00 BROADCAST OK', w - 182, 35);
    return;
  }

  if (mode === 'flicker') {
    ctx.fillStyle = Math.sin(elapsed * 55) > 0 ? '#05080b' : '#111827';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      const bar = Math.sin(y * 0.21 + elapsed * 38);
      if (bar > 0.25) {
        ctx.fillStyle = bar > 0.72 ? 'rgba(34,197,94,0.45)' : 'rgba(226,232,240,0.28)';
        ctx.fillRect(((bar * 90) % 40) - 20, y, w, 4);
      }
    }
    ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SIGNAL HIJACK DETECTED', w * 0.5, h * 0.48);
    ctx.fillStyle = '#86EFAC';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('SOURCE: PLANET MERICA // NORDICS', w * 0.5, h * 0.59);
    ctx.textAlign = 'left';
    return;
  }

  // ANALOG HORROR NORDICS HIJACK
  ctx.fillStyle = '#020403';
  ctx.fillRect(0, 0, w, h);

  // Subtle VHS green-gray grain bands
  for (let y = 0; y < h; y += 4) {
    const n = Math.sin(y * 0.47 + elapsed * 24) * 0.5 + 0.5;
    ctx.fillStyle = `rgba(34, 197, 94, ${0.03 + n * 0.07})`;
    ctx.fillRect(0, y, w, 2);
  }

  // Eerie tall Nordic Supreme Being Silhouette & Uncanny Eyes
  const jitterX = Math.sin(elapsed * 43) * 3.5;
  const jitterY = Math.cos(elapsed * 31) * 2.0;
  ctx.save();
  ctx.translate(w * 0.5 + jitterX, h * 0.44 + jitterY);

  // Outer aura
  const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 118);
  aura.addColorStop(0, 'rgba(34, 197, 94, 0.28)');
  aura.addColorStop(1, 'rgba(2, 4, 3, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 118, 0, Math.PI * 2);
  ctx.fill();

  // Elongated Nordic geometric head & collar
  ctx.fillStyle = '#0c1610';
  ctx.strokeStyle = '#4ADE80';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-48, 96);
  ctx.lineTo(-32, 36);
  ctx.lineTo(-38, -28);
  ctx.lineTo(0, -68);
  ctx.lineTo(38, -28);
  ctx.lineTo(32, 36);
  ctx.lineTo(48, 96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Uncanny glowing staring Nordic eyes
  ctx.fillStyle = '#DCFCE7';
  ctx.beginPath();
  ctx.ellipse(-15, -14, 9, 4.5, 0.14, 0, Math.PI * 2);
  ctx.ellipse(15, -14, 9, 4.5, -0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#052E16';
  ctx.beginPath();
  ctx.arc(-15, -14, 2.3, 0, Math.PI * 2);
  ctx.arc(15, -14, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Thin ominous slit line
  ctx.strokeStyle = '#86EFAC';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, 16);
  ctx.lineTo(14, 16);
  ctx.stroke();
  ctx.restore();

  // Analog Horror Broadcast Header & Footer
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(14, 14, 152, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('OVERRIDE // NORDICS', 22, 30);

  ctx.fillStyle = '#4ADE80';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('PLANER MERICA', w - 140, 30);

  ctx.fillStyle = 'rgba(2, 6, 4, 0.9)';
  ctx.fillRect(0, h - 56, w, 56);
  ctx.fillStyle = '#86EFAC';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('COUNT YOUR LAST DAYS.', w * 0.5, h - 24);
  ctx.textAlign = 'left';
}

export function createCh7CityTvScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch7CityTvRig {
  const group = new THREE.Group();

  const pavementMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0x111827,
    roughness: 0.72,
    metalness: 0.25,
  });
  const buildingMat = new THREE.MeshStandardMaterial({ color: 0x0b1222, roughness: 0.55, metalness: 0.35 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.65,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.75 });

  // City Plaza Floor
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(46, 0.4, 42), pavementMat);
  plaza.position.y = -0.2;
  group.add(plaza);

  // Nighttime City Skyline Surround
  const bldgPositions: Array<[number, number, number, number, number]> = [
    [-16, -15, 7, 16, 7],
    [-8, -18, 6.5, 22, 6],
    [8, -18, 7, 20, 6],
    [16, -15, 7.5, 17, 7],
    [-19, -4, 6, 14, 9],
    [19, -4, 6, 15, 9],
  ];
  bldgPositions.forEach(([bx, bz, bw, bh, bd], bi) => {
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), buildingMat);
    bldg.position.set(bx, bh * 0.5, bz);
    group.add(bldg);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 2; col++) {
        if ((bi + row + col) % 3 === 0) continue;
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.12), winMat);
        win.position.set(bx + (col - 0.5) * 1.9, 3.2 + row * 3.0, bz + bd * 0.5 + 0.06);
        group.add(win);
      }
    }
  });

  // Plaza Street Lamps
  for (const sx of [-7.5, 7.5]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.8, 8), frameMat);
    pole.position.set(sx, 2.4, -2.5);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xfde68a }),
    );
    bulb.position.set(sx, 4.9, -2.5);
    group.add(pole, bulb);
  }

  // City Plaza Giant Broadcast Television Stand at z = -6.5
  const tvGroup = new THREE.Group();
  tvGroup.position.set(0, 3.0, -6.5);
  group.add(tvGroup);

  const tvChassis = new THREE.Mesh(new THREE.BoxGeometry(7.6, 4.5, 0.45), frameMat);
  const tvPillarL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.0, 0.5), frameMat);
  tvPillarL.position.set(-2.5, -2.4, 0);
  const tvPillarR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.0, 0.5), frameMat);
  tvPillarR.position.set(2.5, -2.4, 0);
  tvGroup.add(tvChassis, tvPillarL, tvPillarR);

  const tvScreenCanvas = document.createElement('canvas');
  tvScreenCanvas.width = 512;
  tvScreenCanvas.height = 320;
  const tvScreenCtx = tvScreenCanvas.getContext('2d')!;
  drawCh7CityTvFrame(tvScreenCtx, 512, 320, 'normal', 0, 0);

  const tvScreenTex = new THREE.CanvasTexture(tvScreenCanvas);
  tvScreenTex.colorSpace = THREE.SRGBColorSpace;
  tvScreenTex.anisotropy = isSoftwareGl ? 1 : 4;
  const tvScreenMat = new THREE.MeshBasicMaterial({ map: tvScreenTex });

  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 4.0), tvScreenMat);
  tvScreen.position.z = 0.25;
  tvGroup.add(tvScreen);

  const tvGlowLight = new THREE.PointLight(0x38bdf8, 2.2, 18);
  tvGlowLight.position.set(0, 0, 2.4);
  tvGroup.add(tvGlowLight);

  // Crowd of normal city citizens watching TV
  const palette: Array<[number, number, number, number]> = [
    [0x3b82f6, 0x1e293b, 0xf1c27d, 0x292524],
    [0xef4444, 0x0f172a, 0xc68642, 0x1c1917],
    [0x10b981, 0x334155, 0xffdbac, 0x78350f],
    [0xf59e0b, 0x1e293b, 0x8d5524, 0x09090b],
    [0xa855f7, 0x0f172a, 0xe0ac69, 0x451a03],
    [0x06b6d4, 0x334155, 0xf1c27d, 0x713f12],
    [0xf43f5e, 0x1e293b, 0xc68642, 0x18181b],
    [0x84cc16, 0x0f172a, 0xffdbac, 0x3f2e1d],
    [0xeab308, 0x1e293b, 0x8d5524, 0x111827],
  ];
  const crowdSpots: Array<[number, number, number]> = [
    [-3.4, -2.0, Math.PI * 0.92],
    [-1.7, -2.5, Math.PI],
    [0.1, -2.3, Math.PI],
    [1.9, -2.4, -Math.PI * 0.94],
    [3.5, -1.9, -Math.PI * 0.88],
    [-2.7, -0.5, Math.PI * 0.95],
    [-0.8, -0.3, Math.PI],
    [1.1, -0.4, -Math.PI * 0.96],
    [2.9, -0.2, -Math.PI * 0.9],
  ];
  const crowd = crowdSpots.map(([cx, cz, cyaw], i) => {
    const [sh, pa, sk, ha] = palette[i % palette.length];
    const rig = createCityViewer(sh, pa, sk, ha, cx, cz, cyaw);
    group.add(rig.group);
    return rig;
  });

  return {
    group,
    tvGroup,
    tvScreenCanvas,
    tvScreenCtx,
    tvScreenTex,
    tvScreenMat,
    tvGlowLight,
    crowd,
    lastDrawTime: -1,
  };
}

export function drawCh7HqTelescopeOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mode: 'telescope_ok' | 'telescope_attack' | 'telescope_lost',
  elapsed: number,
): void {
  ctx.clearRect(0, 0, w, h);

  if (mode === 'telescope_lost') {
    // Broken analog static + chilling final message from the destroyed telescope
    ctx.fillStyle = 'rgba(8, 2, 4, 0.94)';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 5) {
      const staticVal = Math.sin(y * 0.63 + elapsed * 31) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(239, 68, 68, ${0.04 + staticVal * 0.08})`;
      ctx.fillRect(0, y, w, 2);
    }

    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    ctx.fillStyle = '#FCA5A5';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ORBITAL TELESCOPE DESTROYED · LAST MESSAGE:', w * 0.5, h * 0.34);

    ctx.fillStyle = '#EF4444';
    ctx.font = 'bold 34px monospace';
    ctx.fillText('MAYBE ITS OVER FOR US', w * 0.5, h * 0.54);

    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('CONNECTION TERMINATED // NORDICS WARSHIP DETECTED', w * 0.5, h * 0.72);
    ctx.textAlign = 'left';
    return;
  }

  // Translucent HUD targeting reticle over the live 3D telescope viewport
  ctx.strokeStyle = mode === 'telescope_attack' ? 'rgba(239,68,68,0.85)' : 'rgba(56,189,248,0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  // Corner brackets
  ctx.fillStyle = mode === 'telescope_attack' ? '#EF4444' : '#38BDF8';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(
    mode === 'telescope_attack' ? 'ALERT: UNKNOWN ADVANCED SHIP INBOUND' : 'SPACE HQ TELESCOPE · DEEP SPACE CAM',
    24,
    36,
  );
  ctx.fillStyle = '#22C55E';
  ctx.fillText('OPTICAL FEED LIVE', w - 168, 36);
}

export function drawCh7PaperBlueprint(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  completed: boolean,
): void {
  // Authentic engineering blueprint paper with red mistake markers that get corrected & stamped APPROVED
  ctx.fillStyle = '#0F294A';
  ctx.fillRect(0, 0, w, h);

  // Grid lines
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Blueprint hull schematic
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(70, h * 0.5);
  ctx.lineTo(180, h * 0.28);
  ctx.lineTo(310, h * 0.28);
  ctx.lineTo(350, h * 0.5);
  ctx.lineTo(310, h * 0.72);
  ctx.lineTo(180, h * 0.72);
  ctx.closePath();
  ctx.stroke();

  // Thruster & Gravity ring outline
  ctx.strokeRect(190, h * 0.4, 90, h * 0.2);

  ctx.fillStyle = '#BAE6FD';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('MK-VII ANTI-NORDIC SHIP BLUEPRINT', 18, 24);

  // 3 red mistake annotations that get fixed as progress rises
  const mistakes: Array<[number, number, string, number]> = [
    [135, h * 0.36, 'FIX SEAL', 25],
    [235, h * 0.5, 'GRAV COIL', 60],
    [325, h * 0.64, 'PIPE VALVE', 90],
  ];
  mistakes.forEach(([mx, my, label, threshold]) => {
    const fixed = progress >= threshold;
    ctx.strokeStyle = fixed ? '#22C55E' : '#EF4444';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(mx, my, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = fixed ? '#4ADE80' : '#FCA5A5';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(fixed ? 'OK' : label, mx - 18, my - 24);
  });

  if (completed) {
    ctx.save();
    ctx.translate(w * 0.62, h * 0.52);
    ctx.rotate(-0.18);
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 4;
    ctx.strokeRect(-78, -24, 156, 48);
    ctx.fillStyle = 'rgba(22, 163, 74, 0.25)';
    ctx.fillRect(-78, -24, 156, 48);
    ctx.fillStyle = '#4ADE80';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('APPROVED', 0, 9);
    ctx.restore();
    ctx.textAlign = 'left';
  }
}

function createCh7StationPedestal(
  id: ShuttleTaskId,
  pos: [number, number, number],
  accentHex: number,
  isSoftwareGl: boolean,
): CabinStationRig {
  const stGroup = new THREE.Group();
  stGroup.position.set(pos[0], pos[1] > 1.5 ? 0.65 : 0, pos[2]);

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.78 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.75 });
  const statusMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });

  const holoRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.04, 8, 28), statusMat);
  holoRing.rotation.x = Math.PI / 2;
  holoRing.position.y = 0.05;
  stGroup.add(holoRing);

  const beaconLight = new THREE.PointLight(accentHex, 1.35, 8.5);
  beaconLight.position.set(0, 2.0, 0);
  stGroup.add(beaconLight);

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.64, 0.92, 12), darkMat);
  pedestal.position.y = 0.46;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 0.12, 12), steelMat);
  collar.position.y = 0.96;
  const consolePane = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.4, 0.06),
    new THREE.MeshPhysicalMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: isSoftwareGl ? 0.6 : 0.78,
    }),
  );
  consolePane.position.set(0, 1.18, 0.36);
  consolePane.rotation.x = -0.42;
  stGroup.add(pedestal, collar, consolePane);

  const animParts: THREE.Object3D[] = [];
  const topOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), statusMat);
  topOrb.position.y = 1.62;
  stGroup.add(topOrb);
  animParts.push(topOrb);

  return { id, group: stGroup, holoRing, beaconLight, statusMat, animParts };
}

export function createCh7SpaceHqScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch7SpaceHqRig {
  const group = new THREE.Group();

  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0x162032,
    roughness: 0.48,
    metalness: 0.58,
  });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x0b1324, roughness: 0.46, metalness: 0.68 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.3, metalness: 0.85 });
  const shipHullMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0xdbeafe,
    roughness: 0.34,
    metalness: 0.72,
  });
  const neonGreenMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: 1.5,
  });

  // Main Space HQ & Construction Hangar Deck
  const floor = new THREE.Mesh(new THREE.BoxGeometry(32, 0.4, 28), floorMat);
  floor.position.y = -0.2;
  group.add(floor);

  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(32, 0.4, 28), wallMat);
  ceiling.position.y = 9.2;
  group.add(ceiling);

  // Side walls & structural hangar ribs
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 9.4, 28), wallMat);
  leftWall.position.set(-15.7, 4.5, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 9.4, 28), wallMat);
  rightWall.position.set(15.7, 4.5, 0);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(32, 9.4, 0.6), wallMat);
  backWall.position.set(0, 4.5, 13.7);
  group.add(leftWall, rightWall, backWall);

  for (let rz = -10; rz <= 10; rz += 5) {
    const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9.0, 0.65), trimMat);
    ribL.position.set(-15.1, 4.5, rz);
    const ribR = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9.0, 0.65), trimMat);
    ribR.position.set(15.1, 4.5, rz);
    group.add(ribL, ribR);
  }

  // Earth visible outside starboard viewport window
  const earthViewport = new THREE.Mesh(
    new THREE.SphereGeometry(18, 28, 22),
    new THREE.MeshStandardMaterial({ map: textures.earthMap, roughness: 0.62 }),
  );
  earthViewport.position.set(34, 4, -22);
  earthViewport.add(createAtmosphereHalo(19.2, 0x38bdf8));
  group.add(earthViewport);

  // Central HQ Discussion Holo-Table at z = -5.8
  const holoTable = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.3, 0.9, 20), trimMat);
  holoTable.position.set(0, 0.45, -5.8);
  const holoGrid = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.75, 0.04, 20),
    neonGreenMat,
  );
  holoGrid.position.set(0, 0.92, -5.8);
  group.add(holoTable, holoGrid);

  // =========================================================================
  // GIANT SPACE HQ TELESCOPE TELEVISION SCREEN AT z = -12.4
  // =========================================================================
  const hqTvGroup = new THREE.Group();
  hqTvGroup.position.set(0, 4.4, -12.2);
  group.add(hqTvGroup);

  const tvW = 11.0;
  const tvH = 5.4;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(tvW + 0.8, 0.36, 0.5), trimMat);
  topBar.position.y = tvH * 0.5;
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(tvW + 0.8, 0.44, 0.5), trimMat);
  botBar.position.y = -tvH * 0.5;
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, tvH, 0.5), trimMat);
  leftBar.position.x = -tvW * 0.5;
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, tvH, 0.5), trimMat);
  rightBar.position.x = tvW * 0.5;
  hqTvGroup.add(topBar, botBar, leftBar, rightBar);

  // Dark deep-space diorama chamber behind the TV screen glass
  const tvChamberBack = new THREE.Mesh(
    new THREE.PlaneGeometry(tvW, tvH),
    new THREE.MeshBasicMaterial({ color: 0x020612 }),
  );
  tvChamberBack.position.z = -5.5;
  hqTvGroup.add(tvChamberBack);

  // Mini stars inside the TV telescope feed
  const tvStarMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  const tvStarGeo = new THREE.SphereGeometry(0.05, 5, 5);
  for (let i = 0; i < 28; i++) {
    const s = new THREE.Mesh(tvStarGeo, tvStarMat);
    s.position.set(
      Math.sin(i * 4.7) * 4.9,
      Math.cos(i * 3.1) * 2.2,
      -4.8 + (i % 4) * 0.4,
    );
    hqTvGroup.add(s);
  }

  // 3D Orbital Space Telescope inside TV feed
  const telescopeModel = new THREE.Group();
  telescopeModel.position.set(-1.8, -0.2, -2.5);
  telescopeModel.rotation.y = 0.5;
  const goldFoilMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.88 });
  const solarMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, emissive: 0x0f172a, roughness: 0.25, metalness: 0.7 });
  const scopeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.2, 14), goldFoilMat);
  scopeBody.rotation.z = Math.PI / 2;
  const scopeLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.14, 14),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
  );
  scopeLens.rotation.z = Math.PI / 2;
  scopeLens.position.x = 1.12;
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.05, 2.5), solarMat);
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.05, 2.5), solarMat);
  wingL.position.z = -1.6;
  wingR.position.z = 1.6;
  telescopeModel.add(scopeBody, scopeLens, wingL, wingR);
  hqTvGroup.add(telescopeModel);

  // Shattered telescope debris shards (shown when Nordics warship destroys it)
  const telescopeShards: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const shard = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.18, 0.36),
      i % 2 === 0 ? goldFoilMat : solarMat,
    );
    shard.visible = false;
    shard.position.copy(telescopeModel.position);
    hqTvGroup.add(shard);
    telescopeShards.push(shard);
  }

  // Ultra-advanced Nordics Spaceship inside TV feed
  const nordicsShip = new THREE.Group();
  nordicsShip.position.set(3.2, 0.6, -2.2);
  const nordicHullMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.18, metalness: 0.92 });
  const nordicGlowMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x4ade80,
    emissiveIntensity: 2.0,
  });
  const mainSpire = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 1), nordicHullMat);
  mainSpire.scale.set(1.6, 0.45, 0.9);
  const halo1 = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.06, 8, 28), nordicGlowMat);
  halo1.rotation.x = Math.PI / 2;
  const halo2 = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 8, 24), nordicGlowMat);
  halo2.rotation.y = Math.PI / 3;
  const crownBladeL = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.5, 6), nordicHullMat);
  crownBladeL.rotation.z = Math.PI / 2;
  crownBladeL.position.set(-0.9, 0.25, 0.45);
  const crownBladeR = crownBladeL.clone();
  crownBladeR.position.z = -0.45;
  nordicsShip.add(mainSpire, halo1, halo2, crownBladeL, crownBladeR);
  nordicsShip.visible = false;
  hqTvGroup.add(nordicsShip);

  // Nordics destroyer laser beam hitting the telescope
  const nordicsBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.16, 4.8, 10),
    new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.92 }),
  );
  nordicsBeam.rotation.z = Math.PI / 2;
  nordicsBeam.position.set(0.6, 0.15, -2.35);
  nordicsBeam.visible = false;
  hqTvGroup.add(nordicsBeam);

  const telescopeFlashLight = new THREE.PointLight(0x4ade80, 0, 12);
  telescopeFlashLight.position.set(-1.5, 0.2, -1.6);
  hqTvGroup.add(telescopeFlashLight);

  // CRT / Static / "MAYBE ITS OVER FOR US" TV Overlay Canvas
  const hqTvOverlayCanvas = document.createElement('canvas');
  hqTvOverlayCanvas.width = 512;
  hqTvOverlayCanvas.height = 256;
  const hqTvOverlayCtx = hqTvOverlayCanvas.getContext('2d')!;
  drawCh7HqTelescopeOverlay(hqTvOverlayCtx, 512, 256, 'telescope_ok', 0);

  const hqTvOverlayTex = new THREE.CanvasTexture(hqTvOverlayCanvas);
  hqTvOverlayTex.colorSpace = THREE.SRGBColorSpace;
  hqTvOverlayTex.anisotropy = isSoftwareGl ? 1 : 4;
  const hqTvOverlayMat = new THREE.MeshBasicMaterial({
    map: hqTvOverlayTex,
    transparent: true,
    opacity: 0.94,
  });
  const hqTvOverlayPlane = new THREE.Mesh(new THREE.PlaneGeometry(tvW - 0.15, tvH - 0.15), hqTvOverlayMat);
  hqTvOverlayPlane.position.z = 0.05;
  hqTvGroup.add(hqTvOverlayPlane);

  // =========================================================================
  // 5 INTERACTIVE TASK PROPS + WALKABLE SPACESHIP CONSTRUCTION BAY
  // =========================================================================
  const stations: Partial<Record<ShuttleTaskId, CabinStationRig>> = {};
  for (const t of INITIAL_CH7_P1_TASKS) {
    const accent = parseInt(t.accentHex.replace('#', ''), 16);
    const st = createCh7StationPedestal(t.id, t.position, accent, isSoftwareGl);
    group.add(st.group);
    stations[t.id] = st;
  }

  // Task 1 Visual: Holographic mini spaceship above Holo-CAD Design Table ([-7.5, 0, -5.8])
  const holoBlueprintShip = new THREE.Group();
  holoBlueprintShip.position.set(-7.5, 1.9, -5.8);
  const holoMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, wireframe: true });
  const hBody = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.7, 8), holoMat);
  hBody.rotation.x = -Math.PI / 2;
  const hWings = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.06, 0.65), holoMat);
  hWings.position.z = 0.25;
  holoBlueprintShip.add(hBody, hWings);
  group.add(holoBlueprintShip);

  // Task 2 Visual: Paper Blueprint Inspection Table at [7.5, 0, -5.8]
  const paperDesk = new THREE.Group();
  paperDesk.position.set(7.5, 0, -5.8);
  const deskBoard = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.3), trimMat);
  deskBoard.position.set(0, 1.08, -0.7);
  deskBoard.rotation.x = 0.25;
  paperDesk.add(deskBoard);

  const paperBlueprintCanvas = document.createElement('canvas');
  paperBlueprintCanvas.width = 400;
  paperBlueprintCanvas.height = 240;
  const paperBlueprintCtx = paperBlueprintCanvas.getContext('2d')!;
  drawCh7PaperBlueprint(paperBlueprintCtx, 400, 240, 0, false);

  const paperBlueprintTex = new THREE.CanvasTexture(paperBlueprintCanvas);
  paperBlueprintTex.colorSpace = THREE.SRGBColorSpace;
  paperBlueprintTex.anisotropy = isSoftwareGl ? 1 : 4;
  const paperSheet = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.12),
    new THREE.MeshBasicMaterial({ map: paperBlueprintTex }),
  );
  paperSheet.position.set(0, 1.15, -0.7);
  paperSheet.rotation.x = -Math.PI * 0.5 + 0.25;
  paperDesk.add(paperSheet);
  group.add(paperDesk);

  // Task 3 Visual: Spare Parts Rack at [-7.5, 0, 1.4]
  const partsRack = new THREE.Group();
  partsRack.position.set(-9.6, 0, 1.4);
  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 3.6), trimMat);
  rackFrame.position.y = 1.1;
  partsRack.add(rackFrame);
  group.add(partsRack);

  const partsRackItems: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const part = new THREE.Group();
    part.position.set(-8.6, 0.75 + i * 0.55, 0.5 + i * 0.9);
    const engineNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.75, 10), shipHullMat);
    engineNozzle.rotation.z = Math.PI / 2;
    const glowRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 6, 16), neonGreenMat);
    glowRing.rotation.y = Math.PI / 2;
    part.add(engineNozzle, glowRing);
    group.add(part);
    partsRackItems.push(part);
  }

  // =========================================================================
  // NEW WALKABLE-INTERIOR SPACESHIP UNDER CONSTRUCTION (center z = 3.0..10.6)
  // =========================================================================
  const shipGroup = new THREE.Group();
  shipGroup.position.set(0, 0, 0);
  group.add(shipGroup);

  // Boarding Ramp connecting Space HQ floor (y=0, z=1.1) up to Ship Deck (y=0.65, z=3.0)
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.16, 2.15), trimMat);
  ramp.position.set(0, 0.26, 2.05);
  ramp.rotation.x = -0.32;
  shipGroup.add(ramp);

  // Spaceship Interior Deck Floor (y = 0.65, z = 3.0..10.6)
  const shipDeck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.35, 8.0), floorMat);
  shipDeck.position.set(0, 0.48, 6.9);
  shipGroup.add(shipDeck);

  // Support Landing Struts under ship
  for (const sx of [-2.8, 2.8]) {
    for (const sz of [3.8, 9.6]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.65, 8), trimMat);
      strut.position.set(sx, 0.32, sz);
      shipGroup.add(strut);
    }
  }

  // Curved / Angled Side Bulkheads with open forward entry
  const sideWallL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.2, 7.8), shipHullMat);
  sideWallL.position.set(-3.3, 2.1, 6.9);
  const sideWallR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.2, 7.8), shipHullMat);
  sideWallR.position.set(3.3, 2.1, 6.9);
  const aftWall = new THREE.Mesh(new THREE.BoxGeometry(6.9, 3.2, 0.36), shipHullMat);
  aftWall.position.set(0, 2.1, 10.75);
  const shipRoof = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.28, 8.0), wallMat);
  shipRoof.position.set(0, 3.75, 6.9);
  shipGroup.add(sideWallL, sideWallR, aftWall, shipRoof);

  // Exterior Wings & Thruster Pods that visibly attach during "Take Parts & Fix in Spaceship"
  const shipAssemblyParts: THREE.Object3D[] = [];
  const portWing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 4.2), shipHullMat);
  portWing.position.set(-5.2, 1.55, 7.4);
  portWing.visible = false;
  const stbdWing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 4.2), shipHullMat);
  stbdWing.position.set(5.2, 1.55, 7.4);
  stbdWing.visible = false;
  const thrusterPodL = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 2.4, 14), trimMat);
  thrusterPodL.rotation.x = Math.PI / 2;
  thrusterPodL.position.set(-4.3, 1.55, 9.6);
  thrusterPodL.visible = false;
  const thrusterPodR = thrusterPodL.clone();
  thrusterPodR.position.x = 4.3;
  thrusterPodR.visible = false;
  const noseCanopy = new THREE.Mesh(
    new THREE.ConeGeometry(1.5, 2.8, 6),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.4, transparent: true, opacity: 0.7 }),
  );
  noseCanopy.rotation.x = -Math.PI / 2;
  noseCanopy.position.set(0, 3.9, 4.2);
  noseCanopy.visible = false;
  shipGroup.add(portWing, stbdWing, thrusterPodL, thrusterPodR, noseCanopy);
  shipAssemblyParts.push(portWing, stbdWing, thrusterPodL, thrusterPodR, noseCanopy);

  const shipThrusterPlumes: THREE.Mesh[] = [];
  for (const px of [-4.3, 4.3]) {
    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 2.2, 10),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 }),
    );
    plume.rotation.x = Math.PI / 2;
    plume.position.set(px, 1.55, 11.8);
    plume.visible = false;
    shipGroup.add(plume);
    shipThrusterPlumes.push(plume);
  }

  // Task 4 Visual INSIDE SHIP (z = 5.2): Artificial Gravity Core & Floating Test Objects
  const gravMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0xa855f7,
    emissiveIntensity: 1.4,
  });
  const gravityRingOuter = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.07, 10, 28), gravMat);
  gravityRingOuter.position.set(-1.95, 2.15, 5.2);
  gravityRingOuter.rotation.y = Math.PI / 2;
  const gravityRingInner = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.05, 8, 24), neonGreenMat);
  gravityRingInner.position.set(-1.95, 2.15, 5.2);
  const gravityCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), gravMat);
  gravityCore.position.set(-1.95, 2.15, 5.2);
  shipGroup.add(gravityRingOuter, gravityRingInner, gravityCore);

  const gravityTestSpheres: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 }),
    );
    sp.position.set(1.9, 1.4 + i * 0.45, 4.7 + (i % 2) * 0.8);
    shipGroup.add(sp);
    gravityTestSpheres.push(sp);
  }
  const gravityFieldLight = new THREE.PointLight(0xa855f7, 1.4, 9);
  gravityFieldLight.position.set(0, 2.8, 5.2);
  shipGroup.add(gravityFieldLight);

  // Task 5 Visual INSIDE SHIP (z = 8.2): Pressurized Water Supply Tanks & Manifold Pipes
  const glassTankMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.1,
    transparent: true,
    opacity: 0.34,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0891b2,
    emissiveIntensity: 0.95,
    roughness: 0.18,
  });
  const waterPipeFlowMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.65,
  });

  const tankShellL = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.1, 16), glassTankMat);
  tankShellL.position.set(-2.1, 1.85, 8.6);
  const tankShellR = tankShellL.clone();
  tankShellR.position.x = 2.1;

  const waterColumnLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.9, 14), waterMat);
  waterColumnLeft.position.set(-2.1, 1.85, 8.6);
  waterColumnLeft.scale.y = 0.15;
  const waterColumnRight = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.9, 14), waterMat);
  waterColumnRight.position.set(2.1, 1.85, 8.6);
  waterColumnRight.scale.y = 0.15;

  const crossPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 4.2, 10), waterPipeFlowMat);
  crossPipe.rotation.z = Math.PI / 2;
  crossPipe.position.set(0, 2.85, 8.6);

  const waterBayLight = new THREE.PointLight(0x06b6d4, 1.2, 9);
  waterBayLight.position.set(0, 2.7, 8.4);

  shipGroup.add(tankShellL, tankShellR, waterColumnLeft, waterColumnRight, crossPipe, waterBayLight);

  return {
    group,
    hqTvGroup,
    hqTvOverlayCanvas,
    hqTvOverlayCtx,
    hqTvOverlayTex,
    hqTvOverlayMat,
    telescopeModel,
    telescopeShards,
    nordicsShip,
    nordicsBeam,
    telescopeFlashLight,
    stations,
    holoBlueprintShip,
    paperBlueprintCanvas,
    paperBlueprintCtx,
    paperBlueprintTex,
    partsRackItems,
    shipGroup,
    shipAssemblyParts,
    shipThrusterPlumes,
    gravityRingOuter,
    gravityRingInner,
    gravityCore,
    gravityTestSpheres,
    gravityFieldLight,
    waterColumnLeft,
    waterColumnRight,
    waterPipeFlowMat,
    waterBayLight,
    earthViewport,
    lastTvDrawTime: -1,
    lastPaperProgress: -1,
  };
}
